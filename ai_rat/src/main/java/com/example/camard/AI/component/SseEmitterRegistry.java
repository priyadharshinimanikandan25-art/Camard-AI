package com.example.camard.AI.component;

import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.io.IOException;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Registry to manage SSE emitters for real-time notifications
 * Maps userId to SseEmitter for broadcasting notifications
 */
@Slf4j
@Component
public class SseEmitterRegistry {
    
    private final ConcurrentHashMap<Long, SseEmitter> emitters = new ConcurrentHashMap<>();
    
    /**
     * Register a new SSE emitter for a user
     */
    public void register(Long userId, SseEmitter emitter) {
        log.info("Registering SSE emitter for user: {}", userId);
        
        // Remove old emitter if exists
        SseEmitter oldEmitter = emitters.put(userId, emitter);
        if (oldEmitter != null) {
            try {
                oldEmitter.complete();
            } catch (Exception e) {
                log.debug("Error closing old emitter for user {}: {}", userId, e.getMessage());
            }
        }
        
        // Set callbacks to clean up on disconnect
        emitter.onCompletion(() -> {
            log.debug("SSE emitter completed for user: {}", userId);
            remove(userId);
        });
        
        emitter.onTimeout(() -> {
            log.debug("SSE emitter timeout for user: {}", userId);
            remove(userId);
        });
        
        emitter.onError(throwable -> {
            log.debug("SSE emitter error for user {}: {}", userId, throwable.getMessage());
            remove(userId);
        });
    }
    
    /**
     * Remove and close SSE emitter for a user
     */
    public void remove(Long userId) {
        log.debug("Removing SSE emitter for user: {}", userId);
        SseEmitter emitter = emitters.remove(userId);
        if (emitter != null) {
            try {
                emitter.complete();
            } catch (Exception e) {
                log.debug("Error closing emitter for user {}: {}", userId, e.getMessage());
            }
        }
    }
    
    /**
     * Send a notification to a specific user
     */
    public void sendToUser(Long userId, Object data) {
        SseEmitter emitter = emitters.get(userId);
        if (emitter != null) {
            try {
                emitter.send(SseEmitter.event()
                        .data(data)
                        .id(String.valueOf(System.currentTimeMillis()))
                        .name("notification"));
                log.debug("Sent notification to user: {}", userId);
            } catch (IOException e) {
                log.warn("Failed to send notification to user {}: {}", userId, e.getMessage());
                remove(userId);
            }
        } else {
            log.debug("No emitter connected for user: {}", userId);
        }
    }
    
    /**
     * Broadcast a notification to multiple users (by organization)
     */
    public void sendToUsers(Iterable<Long> userIds, Object data) {
        userIds.forEach(userId -> sendToUser(userId, data));
    }
    
    /**
     * Get count of active connections
     */
    public int getActiveConnections() {
        return emitters.size();
    }
}
