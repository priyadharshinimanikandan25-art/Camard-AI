package com.example.camard.AI.service.impl;

import com.example.camard.AI.entity.Camera;
import com.example.camard.AI.repository.CameraRepository;
import com.example.camard.AI.service.CameraStreamService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.bytedeco.javacv.*;
import org.bytedeco.opencv.opencv_core.Mat;
import org.springframework.stereotype.Service;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/**
 * Implementation of camera streaming service
 * Handles RTSP streams, webcams, and IP cameras
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class CameraStreamServiceImpl implements CameraStreamService {
    
    private final CameraRepository cameraRepository;
    private final Map<Long, FrameGrabber> activeGrabbers = new ConcurrentHashMap<>();
    private final Map<Long, Boolean> streamingStatus = new ConcurrentHashMap<>();
    private final ExecutorService executorService = Executors.newCachedThreadPool();
    
    @Override
    public SseEmitter startStream(Long cameraId) {
        log.info("Starting stream for camera ID: {}", cameraId);
        
        Camera camera = cameraRepository.findById(cameraId)
                .orElseThrow(() -> new RuntimeException("Camera not found"));
        
        SseEmitter emitter = new SseEmitter(Long.MAX_VALUE);
        
        executorService.execute(() -> {
            try {
                streamVideo(camera, emitter);
            } catch (Exception e) {
                log.error("Error streaming camera {}: {}", cameraId, e.getMessage());
                emitter.completeWithError(e);
            }
        });
        
        return emitter;
    }
    
    private void streamVideo(Camera camera, SseEmitter emitter) {
        FrameGrabber grabber = null;
        
        try {
            // Determine camera source
            String source = getCameraSource(camera);
            log.info("Camera source: {}", source);
            
            // Create appropriate grabber
            if (source.startsWith("rtsp://") || source.startsWith("http://")) {
                grabber = new FFmpegFrameGrabber(source);
            } else if (source.matches("\\d+")) {
                // Webcam by index (0, 1, 2, etc.)
                grabber = new OpenCVFrameGrabber(Integer.parseInt(source));
            } else {
                // Try as video file or other source
                grabber = new FFmpegFrameGrabber(source);
            }
            
            grabber.start();
            activeGrabbers.put(camera.getId(), grabber);
            streamingStatus.put(camera.getId(), true);
            
            Java2DFrameConverter converter = new Java2DFrameConverter();
            
            while (streamingStatus.getOrDefault(camera.getId(), false)) {
                Frame frame = grabber.grab();
                
                if (frame == null) {
                    log.warn("No frame grabbed from camera {}", camera.getId());
                    Thread.sleep(100);
                    continue;
                }
                
                if (frame.image != null) {
                    // Convert frame to JPEG
                    BufferedImage bufferedImage = converter.convert(frame);
                    ByteArrayOutputStream baos = new ByteArrayOutputStream();
                    ImageIO.write(bufferedImage, "jpg", baos);
                    byte[] imageBytes = baos.toByteArray();
                    
                    // Send frame via SSE
                    emitter.send(SseEmitter.event()
                            .name("frame")
                            .data(imageBytes));
                }
                
                // Control frame rate (e.g., 30 FPS = ~33ms per frame)
                Thread.sleep(33);
            }
            
            emitter.complete();
            
        } catch (Exception e) {
            log.error("Error in video stream for camera {}: {}", camera.getId(), e.getMessage());
            emitter.completeWithError(e);
        } finally {
            if (grabber != null) {
                try {
                    grabber.stop();
                    grabber.release();
                } catch (Exception e) {
                    log.error("Error stopping grabber: {}", e.getMessage());
                }
            }
            activeGrabbers.remove(camera.getId());
            streamingStatus.remove(camera.getId());
        }
    }
    
    @Override
    public void stopStream(Long cameraId) {
        log.info("Stopping stream for camera ID: {}", cameraId);
        streamingStatus.put(cameraId, false);
        
        FrameGrabber grabber = activeGrabbers.get(cameraId);
        if (grabber != null) {
            try {
                grabber.stop();
                grabber.release();
            } catch (Exception e) {
                log.error("Error stopping camera stream: {}", e.getMessage());
            }
        }
    }
    
    @Override
    public boolean isStreaming(Long cameraId) {
        return streamingStatus.getOrDefault(cameraId, false);
    }
    
    @Override
    public Map<Long, Boolean> getAllStreamStatus() {
        return new ConcurrentHashMap<>(streamingStatus);
    }
    
    @Override
    public byte[] captureSnapshot(Long cameraId) {
        log.info("Capturing snapshot for camera ID: {}", cameraId);
        
        Camera camera = cameraRepository.findById(cameraId)
                .orElseThrow(() -> new RuntimeException("Camera not found"));
        
        FrameGrabber grabber = null;
        
        try {
            String source = getCameraSource(camera);
            
            if (source.startsWith("rtsp://") || source.startsWith("http://")) {
                grabber = new FFmpegFrameGrabber(source);
            } else if (source.matches("\\d+")) {
                grabber = new OpenCVFrameGrabber(Integer.parseInt(source));
            } else {
                grabber = new FFmpegFrameGrabber(source);
            }
            
            grabber.start();
            Frame frame = grabber.grab();
            
            if (frame != null && frame.image != null) {
                Java2DFrameConverter converter = new Java2DFrameConverter();
                BufferedImage bufferedImage = converter.convert(frame);
                
                ByteArrayOutputStream baos = new ByteArrayOutputStream();
                ImageIO.write(bufferedImage, "jpg", baos);
                
                return baos.toByteArray();
            }
            
            throw new RuntimeException("Failed to capture frame");
            
        } catch (Exception e) {
            log.error("Error capturing snapshot: {}", e.getMessage());
            throw new RuntimeException("Failed to capture snapshot: " + e.getMessage());
        } finally {
            if (grabber != null) {
                try {
                    grabber.stop();
                    grabber.release();
                } catch (Exception e) {
                    log.error("Error releasing grabber: {}", e.getMessage());
                }
            }
        }
    }
    
    @Override
    public boolean testCameraConnection(String rtspUrl) {
        log.info("Testing camera connection: {}", rtspUrl);
        
        FrameGrabber grabber = null;
        
        try {
            if (rtspUrl.startsWith("rtsp://") || rtspUrl.startsWith("http://")) {
                grabber = new FFmpegFrameGrabber(rtspUrl);
            } else if (rtspUrl.matches("\\d+")) {
                grabber = new OpenCVFrameGrabber(Integer.parseInt(rtspUrl));
            } else {
                grabber = new FFmpegFrameGrabber(rtspUrl);
            }
            
            grabber.start();
            Frame frame = grabber.grab();
            
            boolean success = frame != null && frame.image != null;
            log.info("Camera connection test result: {}", success);
            
            return success;
            
        } catch (Exception e) {
            log.error("Camera connection test failed: {}", e.getMessage());
            return false;
        } finally {
            if (grabber != null) {
                try {
                    grabber.stop();
                    grabber.release();
                } catch (Exception e) {
                    log.error("Error releasing test grabber: {}", e.getMessage());
                }
            }
        }
    }
    
    /**
     * Get camera source based on camera configuration
     * Priority: RTSP URL > IP address > Webcam index
     */
    private String getCameraSource(Camera camera) {
        // If camera URL is configured, use it
        if (camera.getCameraUrl() != null && !camera.getCameraUrl().isEmpty()) {
            return camera.getCameraUrl();
        }
        
        // If device index is configured, use webcam
        if (camera.getDeviceIndex() != null) {
            return String.valueOf(camera.getDeviceIndex());
        }
        
        // Default to webcam 0
        return "0";
    }
}
