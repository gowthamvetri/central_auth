package com.auth.authservice.dto;

import com.auth.authservice.model.SessionActivityLog;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

/**
 * DTO for session activity log responses.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ActivityLogResponse {
    private Long id;
    private String userEmail;
    private String clientId;
    private String eventType;
    private String result;
    private String ipAddress;
    private String userAgent;
    private String deviceInfo;
    private String failureReason;
    private Instant timestamp;
    private String sessionId;

    public static ActivityLogResponse fromEntity(SessionActivityLog log) {
        return ActivityLogResponse.builder()
                .id(log.getId())
                .userEmail(log.getUser() != null ? log.getUser().getEmail() : null)
                .clientId(log.getClientId())
                .eventType(log.getEventType().toString())
                .result(log.getResult().toString())
                .ipAddress(log.getIpAddress())
                .userAgent(log.getUserAgent())
                .deviceInfo(log.getDeviceInfo())
                .failureReason(log.getFailureReason())
                .timestamp(log.getTimestamp())
                .sessionId(log.getSessionId())
                .build();
    }
}
