package com.auth.authservice.service;

import com.auth.authservice.model.SessionActivityLog;
import com.auth.authservice.model.SessionActivityLog.EventResult;
import com.auth.authservice.model.SessionActivityLog.EventType;
import com.auth.authservice.model.User;
import com.auth.authservice.repository.SessionActivityLogRepository;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;

/**
 * Asynchronous session activity logging service.
 * Logs authentication events without blocking the main request flow.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class SessionActivityService {

    private final SessionActivityLogRepository activityLogRepository;

    @Async
    @Transactional
    public void logLoginSuccess(User user, String clientId, HttpServletRequest request, String sessionId) {
        log.debug("Logging successful login for user: {}, client: {}", user.getEmail(), clientId);
        
        SessionActivityLog logEntry = SessionActivityLog.builder()
                .user(user)
                .clientId(clientId)
                .eventType(EventType.LOGIN_SUCCESS)
                .result(EventResult.SUCCESS)
                .ipAddress(getClientIp(request))
                .userAgent(getUserAgent(request))
                .deviceInfo(extractDeviceInfo(request))
                .sessionId(sessionId)
                .timestamp(Instant.now())
                .build();
        
        activityLogRepository.save(logEntry);
    }

    @Async
    @Transactional
    public void logLoginFailure(String email, String clientId, HttpServletRequest request, String reason) {
        log.debug("Logging failed login attempt for email: {}, client: {}", email, clientId);
        
        SessionActivityLog logEntry = SessionActivityLog.builder()
                .clientId(clientId)
                .eventType(EventType.LOGIN_FAILURE)
                .result(EventResult.FAILURE)
                .ipAddress(getClientIp(request))
                .userAgent(getUserAgent(request))
                .deviceInfo(extractDeviceInfo(request))
                .failureReason(reason)
                .timestamp(Instant.now())
                .build();
        
        activityLogRepository.save(logEntry);
    }

    @Async
    @Transactional
    public void logTokenRefresh(User user, String clientId, String sessionId) {
        log.debug("Logging token refresh for user: {}, client: {}", user.getEmail(), clientId);
        
        SessionActivityLog logEntry = SessionActivityLog.builder()
                .user(user)
                .clientId(clientId)
                .eventType(EventType.TOKEN_REFRESH)
                .result(EventResult.SUCCESS)
                .sessionId(sessionId)
                .timestamp(Instant.now())
                .build();
        
        activityLogRepository.save(logEntry);
    }

    @Async
    @Transactional
    public void logTokenReuseAttempt(User user, String clientId, String reason) {
        log.warn("Token reuse detected for user: {}, client: {}", user.getEmail(), clientId);
        
        SessionActivityLog logEntry = SessionActivityLog.builder()
                .user(user)
                .clientId(clientId)
                .eventType(EventType.TOKEN_REUSE_ATTEMPT)
                .result(EventResult.WARNING)
                .failureReason(reason)
                .timestamp(Instant.now())
                .build();
        
        activityLogRepository.save(logEntry);
    }

    @Async
    @Transactional
    public void logLogout(User user, String clientId, String sessionId) {
        log.debug("Logging logout for user: {}, client: {}", user.getEmail(), clientId);
        
        SessionActivityLog logEntry = SessionActivityLog.builder()
                .user(user)
                .clientId(clientId)
                .eventType(EventType.LOGOUT)
                .result(EventResult.SUCCESS)
                .sessionId(sessionId)
                .timestamp(Instant.now())
                .build();
        
        activityLogRepository.save(logEntry);
    }

    @Async
    @Transactional
    public void logLogoutAllSessions(User user) {
        log.debug("Logging logout all sessions for user: {}", user.getEmail());
        
        SessionActivityLog logEntry = SessionActivityLog.builder()
                .user(user)
                .eventType(EventType.LOGOUT_ALL_SESSIONS)
                .result(EventResult.SUCCESS)
                .timestamp(Instant.now())
                .build();
        
        activityLogRepository.save(logEntry);
    }

    @Async
    @Transactional
    public void logTokenIntrospection(User user, String clientId, HttpServletRequest request) {
        log.debug("Logging token introspection for client: {}", clientId);
        
        SessionActivityLog logEntry = SessionActivityLog.builder()
                .user(user)
                .clientId(clientId)
                .eventType(EventType.TOKEN_INTROSPECTION)
                .result(EventResult.SUCCESS)
                .ipAddress(getClientIp(request))
                .timestamp(Instant.now())
                .build();
        
        activityLogRepository.save(logEntry);
    }

    @Async
    @Transactional
    public void logTokenRevoked(User user, String clientId, String reason) {
        log.debug("Logging token revocation for user: {}, client: {}", user.getEmail(), clientId);
        
        SessionActivityLog logEntry = SessionActivityLog.builder()
                .user(user)
                .clientId(clientId)
                .eventType(EventType.TOKEN_REVOKED)
                .result(EventResult.SUCCESS)
                .failureReason(reason)
                .timestamp(Instant.now())
                .build();
        
        activityLogRepository.save(logEntry);
    }

    @Async
    @Transactional
    public void logConcurrentSessionLimitReached(User user, String clientId) {
        log.warn("Concurrent session limit reached for user: {}, client: {}", user.getEmail(), clientId);
        
        SessionActivityLog logEntry = SessionActivityLog.builder()
                .user(user)
                .clientId(clientId)
                .eventType(EventType.CONCURRENT_SESSION_LIMIT_REACHED)
                .result(EventResult.WARNING)
                .timestamp(Instant.now())
                .build();
        
        activityLogRepository.save(logEntry);
    }

    @Async
    @Transactional
    public void logIpChangeDetected(User user, String clientId, String previousIp, String currentIp) {
        log.warn("IP change detected for user: {}, client: {}, from {} to {}", 
                 user.getEmail(), clientId, previousIp, currentIp);
        
        SessionActivityLog logEntry = SessionActivityLog.builder()
                .user(user)
                .clientId(clientId)
                .eventType(EventType.IP_CHANGE_DETECTED)
                .result(EventResult.WARNING)
                .ipAddress(currentIp)
                .failureReason("IP changed from " + previousIp + " to " + currentIp)
                .timestamp(Instant.now())
                .build();
        
        activityLogRepository.save(logEntry);
    }

    @Async
    @Transactional
    public void logSuspiciousActivity(User user, String clientId, String reason) {
        log.error("Suspicious activity detected for user: {}, client: {}", user.getEmail(), clientId);
        
        SessionActivityLog logEntry = SessionActivityLog.builder()
                .user(user)
                .clientId(clientId)
                .eventType(EventType.SUSPICIOUS_ACTIVITY)
                .result(EventResult.FAILURE)
                .failureReason(reason)
                .timestamp(Instant.now())
                .build();
        
        activityLogRepository.save(logEntry);
    }

    /**
     * Extract client IP address from request.
     * Handles proxy headers (X-Forwarded-For, X-Real-IP).
     */
    private String getClientIp(HttpServletRequest request) {
        if (request == null) {
            return null;
        }
        
        String ip = request.getHeader("X-Forwarded-For");
        if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
            ip = request.getHeader("X-Real-IP");
        }
        if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
            ip = request.getRemoteAddr();
        }
        
        // X-Forwarded-For can contain multiple IPs, take the first one
        if (ip != null && ip.contains(",")) {
            ip = ip.split(",")[0].trim();
        }
        
        return ip;
    }

    /**
     * Extract User-Agent header.
     */
    private String getUserAgent(HttpServletRequest request) {
        if (request == null) {
            return null;
        }
        
        String userAgent = request.getHeader("User-Agent");
        if (userAgent != null && userAgent.length() > 500) {
            userAgent = userAgent.substring(0, 500);
        }
        return userAgent;
    }

    /**
     * Extract device information from User-Agent.
     * Simplified device detection.
     */
    private String extractDeviceInfo(HttpServletRequest request) {
        if (request == null) {
            return null;
        }
        
        String userAgent = request.getHeader("User-Agent");
        if (userAgent == null) {
            return "Unknown";
        }
        
        String deviceInfo;
        if (userAgent.contains("Mobile")) {
            deviceInfo = "Mobile";
        } else if (userAgent.contains("Tablet")) {
            deviceInfo = "Tablet";
        } else {
            deviceInfo = "Desktop";
        }
        
        // Add OS info
        if (userAgent.contains("Windows")) {
            deviceInfo += " - Windows";
        } else if (userAgent.contains("Mac OS")) {
            deviceInfo += " - macOS";
        } else if (userAgent.contains("Linux")) {
            deviceInfo += " - Linux";
        } else if (userAgent.contains("Android")) {
            deviceInfo += " - Android";
        } else if (userAgent.contains("iOS") || userAgent.contains("iPhone") || userAgent.contains("iPad")) {
            deviceInfo += " - iOS";
        }
        
        return deviceInfo;
    }
}
