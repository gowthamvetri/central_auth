package com.auth.authservice.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

/**
 * Per-application security policy configuration.
 * Allows each client to define custom security rules.
 */
@Entity
@Table(name = "client_security_policies")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ClientSecurityPolicy {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "application_id", nullable = false, unique = true)
    private Application application;

    // Token expiry settings (in seconds)
    @Builder.Default
    @Column(name = "access_token_ttl", nullable = false)
    private Integer accessTokenTtl = 3600; // 1 hour default

    @Builder.Default
    @Column(name = "refresh_token_ttl", nullable = false)
    private Integer refreshTokenTtl = 604800; // 7 days default

    // Session management
    @Builder.Default
    @Column(name = "max_concurrent_sessions", nullable = false)
    private Integer maxConcurrentSessions = 5;

    @Builder.Default
    @Column(name = "max_refresh_token_reuse", nullable = false)
    private Integer maxRefreshTokenReuse = 1; // One-time use by default

    // Security flags
    @Builder.Default
    @Column(name = "require_reauth_on_ip_change", nullable = false)
    private Boolean requireReauthOnIpChange = false;

    @Builder.Default
    @Column(name = "force_mfa", nullable = false)
    private Boolean forceMfa = false;

    @Builder.Default
    @Column(name = "allow_concurrent_logins", nullable = false)
    private Boolean allowConcurrentLogins = true;

    // Audit fields
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

    /**
     * Factory method to create default policy for new applications
     */
    public static ClientSecurityPolicy createDefault(Application application) {
        return ClientSecurityPolicy.builder()
                .application(application)
                .accessTokenTtl(3600) // 1 hour
                .refreshTokenTtl(604800) // 7 days
                .maxConcurrentSessions(5)
                .maxRefreshTokenReuse(1)
                .requireReauthOnIpChange(false)
                .forceMfa(false)
                .allowConcurrentLogins(true)
                .build();
    }
}
