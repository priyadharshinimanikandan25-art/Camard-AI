package com.example.camard.AI.service.impl;

import com.example.camard.AI.entity.Camera;
import com.example.camard.AI.repository.CameraRepository;
import com.example.camard.AI.service.VideoRecordingService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.bytedeco.ffmpeg.global.avcodec;
import org.bytedeco.javacv.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/**
 * Implementation of video recording service
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class VideoRecordingServiceImpl implements VideoRecordingService {
    
    @Value("${storage.video.path:./storage/videos}")
    private String videoStoragePath;
    
    private final CameraRepository cameraRepository;
    private final Map<String, RecordingContext> activeRecordings = new ConcurrentHashMap<>();
    private final ExecutorService executorService = Executors.newCachedThreadPool();
    
    @Override
    public String startRecording(Long cameraId, int durationSeconds) {
        log.info("Starting recording for camera ID: {}, duration: {}s", cameraId, durationSeconds);
        
        Camera camera = cameraRepository.findById(cameraId)
                .orElseThrow(() -> new RuntimeException("Camera not found"));
        
        // Generate recording ID
        String recordingId = generateRecordingId(cameraId);
        
        // Create storage directory if not exists
        createStorageDirectory();
        
        // Start recording in background thread
        executorService.execute(() -> recordVideo(camera, recordingId, durationSeconds));
        
        return recordingId;
    }
    
    private void recordVideo(Camera camera, String recordingId, int durationSeconds) {
        FrameGrabber grabber = null;
        FrameRecorder recorder = null;
        
        try {
            // Get camera source
            String source = getCameraSource(camera);
            log.info("Recording from source: {}", source);
            
            // Create grabber
            if (source.startsWith("rtsp://") || source.startsWith("http://")) {
                grabber = new FFmpegFrameGrabber(source);
            } else if (source.matches("\\d+")) {
                grabber = new OpenCVFrameGrabber(Integer.parseInt(source));
            } else {
                grabber = new FFmpegFrameGrabber(source);
            }
            
            grabber.start();
            
            // Create output file path
            String outputPath = getVideoFilePath(recordingId);
            
            // Create recorder
            recorder = new FFmpegFrameRecorder(outputPath, grabber.getImageWidth(), grabber.getImageHeight());
            recorder.setVideoCodec(avcodec.AV_CODEC_ID_H264);
            recorder.setFormat("mp4");
            recorder.setFrameRate(30);
            recorder.setVideoBitrate(2000000); // 2 Mbps
            recorder.start();
            
            // Store recording context
            RecordingContext context = new RecordingContext(
                    recordingId, 
                    camera.getId(), 
                    outputPath,
                    LocalDateTime.now(),
                    grabber,
                    recorder
            );
            activeRecordings.put(recordingId, context);
            
            // Record frames
            long startTime = System.currentTimeMillis();
            long endTime = durationSeconds > 0 ? startTime + (durationSeconds * 1000L) : Long.MAX_VALUE;
            
            while (System.currentTimeMillis() < endTime && activeRecordings.containsKey(recordingId)) {
                Frame frame = grabber.grab();
                
                if (frame == null) {
                    log.warn("No frame grabbed, waiting...");
                    Thread.sleep(100);
                    continue;
                }
                
                if (frame.image != null) {
                    recorder.record(frame);
                }
            }
            
            log.info("Recording completed: {}", recordingId);
            
        } catch (Exception e) {
            log.error("Error recording video: {}", e.getMessage());
        } finally {
            // Cleanup
            if (recorder != null) {
                try {
                    recorder.stop();
                    recorder.release();
                } catch (Exception e) {
                    log.error("Error stopping recorder: {}", e.getMessage());
                }
            }
            
            if (grabber != null) {
                try {
                    grabber.stop();
                    grabber.release();
                } catch (Exception e) {
                    log.error("Error stopping grabber: {}", e.getMessage());
                }
            }
            
            // Update recording context
            RecordingContext context = activeRecordings.get(recordingId);
            if (context != null) {
                context.setEndTime(LocalDateTime.now());
                context.setCompleted(true);
            }
        }
    }
    
    @Override
    public String stopRecording(String recordingId) {
        log.info("Stopping recording: {}", recordingId);
        
        RecordingContext context = activeRecordings.remove(recordingId);
        
        if (context != null) {
            context.setCompleted(true);
            return context.getFilePath();
        }
        
        throw new RuntimeException("Recording not found: " + recordingId);
    }
    
    @Override
    public boolean isRecording(Long cameraId) {
        return activeRecordings.values().stream()
                .anyMatch(ctx -> ctx.getCameraId().equals(cameraId) && !ctx.isCompleted());
    }
    
    @Override
    public List<Map<String, Object>> getRecordings(Long cameraId) {
        List<Map<String, Object>> recordings = new ArrayList<>();
        
        File videoDir = new File(videoStoragePath);
        if (!videoDir.exists()) {
            return recordings;
        }
        
        File[] files = videoDir.listFiles((dir, name) -> 
                name.startsWith("camera_" + cameraId + "_") && name.endsWith(".mp4"));
        
        if (files != null) {
            for (File file : files) {
                Map<String, Object> metadata = new HashMap<>();
                metadata.put("recordingId", file.getName().replace(".mp4", ""));
                metadata.put("fileName", file.getName());
                metadata.put("filePath", file.getAbsolutePath());
                metadata.put("fileSize", file.length());
                metadata.put("createdAt", new Date(file.lastModified()));
                
                recordings.add(metadata);
            }
        }
        
        return recordings;
    }
    
    @Override
    public byte[] getVideoFile(String recordingId) {
        try {
            String filePath = getVideoFilePath(recordingId);
            Path path = Paths.get(filePath);
            
            if (Files.exists(path)) {
                return Files.readAllBytes(path);
            }
            
            throw new RuntimeException("Video file not found");
            
        } catch (IOException e) {
            log.error("Error reading video file: {}", e.getMessage());
            throw new RuntimeException("Failed to read video file");
        }
    }
    
    @Override
    public void deleteRecording(String recordingId) {
        try {
            String filePath = getVideoFilePath(recordingId);
            Path path = Paths.get(filePath);
            
            if (Files.exists(path)) {
                Files.delete(path);
                log.info("Deleted recording: {}", recordingId);
            }
            
        } catch (IOException e) {
            log.error("Error deleting recording: {}", e.getMessage());
            throw new RuntimeException("Failed to delete recording");
        }
    }
    
    @Override
    public Map<String, Object> getRecordingMetadata(String recordingId) {
        RecordingContext context = activeRecordings.get(recordingId);
        
        Map<String, Object> metadata = new HashMap<>();
        metadata.put("recordingId", recordingId);
        
        if (context != null) {
            metadata.put("cameraId", context.getCameraId());
            metadata.put("startTime", context.getStartTime().toString());
            metadata.put("endTime", context.getEndTime() != null ? context.getEndTime().toString() : null);
            metadata.put("isRecording", !context.isCompleted());
            metadata.put("filePath", context.getFilePath());
        }
        
        // Check file info
        String filePath = getVideoFilePath(recordingId);
        File file = new File(filePath);
        
        if (file.exists()) {
            metadata.put("fileSize", file.length());
            metadata.put("fileExists", true);
        } else {
            metadata.put("fileExists", false);
        }
        
        return metadata;
    }
    
    private String generateRecordingId(Long cameraId) {
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyyMMdd_HHmmss");
        String timestamp = LocalDateTime.now().format(formatter);
        return String.format("camera_%d_%s", cameraId, timestamp);
    }
    
    private String getVideoFilePath(String recordingId) {
        return videoStoragePath + File.separator + recordingId + ".mp4";
    }
    
    private void createStorageDirectory() {
        File dir = new File(videoStoragePath);
        if (!dir.exists()) {
            dir.mkdirs();
            log.info("Created video storage directory: {}", videoStoragePath);
        }
    }
    
    private String getCameraSource(Camera camera) {
        if (camera.getCameraUrl() != null && !camera.getCameraUrl().isEmpty()) {
            return camera.getCameraUrl();
        }
        
        if (camera.getDeviceIndex() != null) {
            return String.valueOf(camera.getDeviceIndex());
        }
        
        return "0";
    }
    
    /**
     * Recording context holder
     */
    private static class RecordingContext {
        private final String recordingId;
        private final Long cameraId;
        private final String filePath;
        private final LocalDateTime startTime;
        private LocalDateTime endTime;
        private boolean completed;
        private final FrameGrabber grabber;
        private final FrameRecorder recorder;
        
        public RecordingContext(String recordingId, Long cameraId, String filePath, 
                                LocalDateTime startTime, FrameGrabber grabber, FrameRecorder recorder) {
            this.recordingId = recordingId;
            this.cameraId = cameraId;
            this.filePath = filePath;
            this.startTime = startTime;
            this.grabber = grabber;
            this.recorder = recorder;
            this.completed = false;
        }
        
        public String getRecordingId() { return recordingId; }
        public Long getCameraId() { return cameraId; }
        public String getFilePath() { return filePath; }
        public LocalDateTime getStartTime() { return startTime; }
        public LocalDateTime getEndTime() { return endTime; }
        public void setEndTime(LocalDateTime endTime) { this.endTime = endTime; }
        public boolean isCompleted() { return completed; }
        public void setCompleted(boolean completed) { this.completed = completed; }
    }
}
