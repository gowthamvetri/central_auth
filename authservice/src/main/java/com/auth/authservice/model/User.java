package com.auth.authservice.model;

import jakarta.persistence.*;
import lombok.*;
import java.util.List;


@Entity
@Table(name = "users")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String email;

    @Column(nullable = false)
    private String password;

    @Column(nullable = false)
    private String role; // Application-specific role (backward compatibility)
    
    // System-level role for authentication service access control
    @Column(name = "system_role")
    private String systemRole; // ADMIN, USER, SUPER_ADMIN
    
    // Account lockout fields for security
    @Column(name = "failed_login_attempts")
    private Integer failedLoginAttempts = 0;
    
    @Column(name = "account_locked_until")
    private java.time.LocalDateTime accountLockedUntil;
    
    @Column(name = "account_enabled")
    private Boolean accountEnabled = true;
    
    // Email verification fields
    @Column(name = "email_verified")
    private Boolean emailVerified = false;
    
    @Column(name = "email_verified_at")
    private java.time.LocalDateTime emailVerifiedAt;
    
    // Cascade delete child records when user is deleted
    @OneToMany(mappedBy = "user", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<UserApplicationRole> applicationRoles;
    
    @OneToMany(mappedBy = "user", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<RefreshToken> refreshTokens;
}
