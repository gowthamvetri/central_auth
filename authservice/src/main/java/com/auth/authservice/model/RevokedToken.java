package com.auth.authservice.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.Instant;

/**
 * Tracks revoked tokens for cross-application logout and security.
 * Enables stateless JWT invalidation through database tracking.
 */
@Entity
@Table(name = "revoked_tokens",
       indexes = {
           @Index(name = "idx_token_hash", columnList = "token_hash"),
           @Index(name = "idx_revoked_user_id", columnList = "user_id"),
           @Index(name = "idx_expiry", columnList = "expiry_date")
       })
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RevokedToken {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "token_hash", nullable = false, unique = true, length = 64)
    private String tokenHash; // SHA-256 hash of the JWT

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "client_id", length = 100)
    private String clientId;

    @Enumerated(EnumType.STRING)
    @Column(name = "revocation_type", nullable = false, length = 50)
    private RevocationType revocationType;

    @Column(name = "revoked_at", nullable = false)
    private Instant revokedAt;

    @Column(name = "expiry_date", nullable = false)
    private Instant expiryDate; // Original token expiry for cleanup

    @Column(name = "reason", length = 500)
    private String reason;

    @PrePersist
    protected void onCreate() {
        if (revokedAt == null) {
            revokedAt = Instant.now();
        }
    }

    public enum RevocationType {
        LOGOUT_SINGLE_APP,
        LOGOUT_ALL_APPS,
        SECURITY_POLICY_VIOLATION,
        ADMIN_REVOCATION,
        TOKEN_REUSE_DETECTED,
        CONCURRENT_SESSION_LIMIT
    }
}
