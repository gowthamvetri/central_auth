package com.auth.authservice.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.Instant;

/**
 * Session activity audit log for security and compliance.
 * Tracks all authentication-related events.
 */
@Entity
@Table(name = "session_activity_logs",
       indexes = {
           @Index(name = "idx_user_id", columnList = "user_id"),
           @Index(name = "idx_client_id", columnList = "client_id"),
           @Index(name = "idx_event_type", columnList = "event_type"),
           @Index(name = "idx_timestamp", columnList = "timestamp")
       })
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SessionActivityLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private User user;

    @Column(name = "client_id", length = 100)
    private String clientId;

    @Enumerated(EnumType.STRING)
    @Column(name = "event_type", nullable = false, length = 50)
    private EventType eventType;

    @Enumerated(EnumType.STRING)
    @Column(name = "result", nullable = false, length = 20)
    private EventResult result;

    @Column(name = "ip_address", length = 45) // IPv6 support
    private String ipAddress;

    @Column(name = "user_agent", length = 500)
    private String userAgent;

    @Column(name = "device_info", length = 200)
    private String deviceInfo;

    @Column(name = "failure_reason", length = 500)
    private String failureReason;

    @Column(name = "timestamp", nullable = false)
    private Instant timestamp;

    @Column(name = "session_id", length = 100)
    private String sessionId;

    @PrePersist
    protected void onCreate() {
        if (timestamp == null) {
            timestamp = Instant.now();
        }
    }

    public enum EventType {
        LOGIN_SUCCESS,
        LOGIN_FAILURE,
        TOKEN_REFRESH,
        TOKEN_REUSE_ATTEMPT,
        LOGOUT,
        LOGOUT_ALL_SESSIONS,
        TOKEN_INTROSPECTION,
        TOKEN_REVOKED,
        PASSWORD_CHANGE,
        CONCURRENT_SESSION_LIMIT_REACHED,
        IP_CHANGE_DETECTED,
        SUSPICIOUS_ACTIVITY
    }

    public enum EventResult {
        SUCCESS,
        FAILURE,
        WARNING
    }
}
