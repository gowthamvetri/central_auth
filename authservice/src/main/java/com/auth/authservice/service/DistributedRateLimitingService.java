package com.auth.authservice.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * PRODUCTION-READY Distributed Rate Limiting Service
 * 
 * Features:
 * 1. Redis-based distributed rate limiting (works across multiple instances)
 * 2. Fallback to in-memory if Redis is unavailable (resilience)
 * 3. Atomic increment operations
 * 4. Automatic TTL management
 * 
 * Why Redis?
 * - Shared state across Kubernetes pods/Docker Swarm instances
 * - Atomic INCR operations prevent race conditions
 * - TTL automatically expires counters
 * - Production-tested in high-traffic environments
 */
@Service
public class DistributedRateLimitingService {

    private static final Logger logger = LoggerFactory.getLogger(DistributedRateLimitingService.class);

    @Autowired(required = false)
    private RedisTemplate<String, String> redisTemplate;

    // Fallback in-memory storage (used only if Redis is unavailable)
    private final Map<String, RateLimitEntry> inMemoryStorage = new ConcurrentHashMap<>();

    @Value("${rate.limit.login.max:5}")
    private int loginMaxAttempts;

    @Value("${rate.limit.login.window.seconds:300}")
    private int loginWindowSeconds;

    @Value("${rate.limit.refresh.max:10}")
    private int refreshMaxAttempts;

    @Value("${rate.limit.refresh.window.seconds:60}")
    private int refreshWindowSeconds;

    private boolean isRedisAvailable() {
        if (redisTemplate == null) {
            return false;
        }
        try {
            redisTemplate.getConnectionFactory().getConnection().ping();
            return true;
        } catch (Exception e) {
            logger.warn("Redis unavailable, falling back to in-memory rate limiting: {}", e.getMessage());
            return false;
        }
    }

    /**
     * Check if login rate limit is exceeded
     * @param identifier IP address or user identifier
     * @return true if rate limit exceeded
     */
    public boolean isLoginRateLimitExceeded(String identifier) {
        String key = "rate:login:" + identifier;
        return isRateLimitExceeded(key, loginMaxAttempts, loginWindowSeconds);
    }

    /**
     * Check if refresh token rate limit is exceeded
     * @param identifier User ID or session identifier
     * @return true if rate limit exceeded
     */
    public boolean isRefreshRateLimitExceeded(String identifier) {
        String key = "rate:refresh:" + identifier;
        return isRateLimitExceeded(key, refreshMaxAttempts, refreshWindowSeconds);
    }

    /**
     * Reset rate limit counter for identifier
     */
    public void resetRateLimit(String identifier, String type) {
        String key = "rate:" + type + ":" + identifier;
        
        if (isRedisAvailable()) {
            try {
                redisTemplate.delete(key);
                logger.debug("Reset Redis rate limit: {}", key);
            } catch (Exception e) {
                logger.error("Failed to reset Redis rate limit: {}", e.getMessage());
            }
        } else {
            inMemoryStorage.remove(key);
            logger.debug("Reset in-memory rate limit: {}", key);
        }
    }

    /**
     * Core rate limiting logic with Redis or in-memory fallback
     */
    private boolean isRateLimitExceeded(String key, int maxAttempts, int windowSeconds) {
        if (isRedisAvailable()) {
            return isRedisRateLimitExceeded(key, maxAttempts, windowSeconds);
        } else {
            return isInMemoryRateLimitExceeded(key, maxAttempts, windowSeconds);
        }
    }

    /**
     * Redis-based rate limiting (PRODUCTION)
     * Uses atomic INCR operation and TTL
     */
    private boolean isRedisRateLimitExceeded(String key, int maxAttempts, int windowSeconds) {
        try {
            // Atomic increment
            Long currentCount = redisTemplate.opsForValue().increment(key);
            
            if (currentCount == null) {
                logger.error("Redis increment returned null for key: {}", key);
                return false; // Fail open (allow request) on error
            }

            // Set TTL only on first request (when count = 1)
            if (currentCount == 1) {
                redisTemplate.expire(key, Duration.ofSeconds(windowSeconds));
            }

            boolean exceeded = currentCount > maxAttempts;
            
            if (exceeded) {
                Long ttl = redisTemplate.getExpire(key);
                logger.warn("Rate limit exceeded - Key: {}, Count: {}/{}, TTL: {}s", 
                    key, currentCount, maxAttempts, ttl);
            }

            return exceeded;

        } catch (Exception e) {
            logger.error("Redis rate limiting failed, failing open: {}", e.getMessage());
            return false; // Fail open on Redis errors
        }
    }

    /**
     * In-memory rate limiting (FALLBACK - single instance only)
     */
    private boolean isInMemoryRateLimitExceeded(String key, int maxAttempts, int windowSeconds) {
        long currentTime = System.currentTimeMillis();
        
        inMemoryStorage.compute(key, (k, entry) -> {
            if (entry == null || currentTime - entry.timestamp > windowSeconds * 1000L) {
                // Create new entry or reset expired entry
                return new RateLimitEntry(1, currentTime);
            } else {
                // Increment existing entry
                return new RateLimitEntry(entry.count + 1, entry.timestamp);
            }
        });

        RateLimitEntry entry = inMemoryStorage.get(key);
        boolean exceeded = entry.count > maxAttempts;

        if (exceeded) {
            logger.warn("In-memory rate limit exceeded - Key: {}, Count: {}/{}", 
                key, entry.count, maxAttempts);
        }

        return exceeded;
    }

    /**
     * Clean up expired in-memory entries (scheduled task)
     */
    public void cleanupInMemoryStorage() {
        if (isRedisAvailable()) {
            return; // No cleanup needed for Redis
        }

        long currentTime = System.currentTimeMillis();
        int removed = 0;

        for (Map.Entry<String, RateLimitEntry> entry : inMemoryStorage.entrySet()) {
            long age = currentTime - entry.getValue().timestamp;
            if (age > Math.max(loginWindowSeconds, refreshWindowSeconds) * 1000L) {
                inMemoryStorage.remove(entry.getKey());
                removed++;
            }
        }

        if (removed > 0) {
            logger.debug("Cleaned up {} expired in-memory rate limit entries", removed);
        }
    }

    /**
     * In-memory storage entry
     */
    private static class RateLimitEntry {
        final int count;
        final long timestamp;

        RateLimitEntry(int count, long timestamp) {
            this.count = count;
            this.timestamp = timestamp;
        }
    }
}
