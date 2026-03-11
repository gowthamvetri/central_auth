package com.auth.authservice.service;
import com.auth.authservice.dto.*;
import com.auth.authservice.model.Application;
import com.auth.authservice.model.ClientSecurityPolicy;
import com.auth.authservice.model.User;
import com.auth.authservice.model.UserApplicationRole;
import com.auth.authservice.repository.ApplicationRepository;
import com.auth.authservice.repository.UserApplicationRoleRepository;
import com.auth.authservice.repository.UserRepository;
import com.auth.authservice.security.JwtUtil;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import com.auth.authservice.model.RefreshToken;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

import java.util.UUID;


@Service
public class AuthService {
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final RefreshTokenService refreshTokenService;
    private final ApplicationRepository applicationRepository;
    private final UserApplicationRoleRepository userApplicationRoleRepository;
    private final SecurityPolicyService securityPolicyService;
    private final SessionActivityService activityService;
    private final RateLimitingService rateLimitingService;
    private final EmailVerificationService emailVerificationService;


    public AuthService(UserRepository userRepository,
                       PasswordEncoder passwordEncoder,
                       JwtUtil jwtUtil,
                       RefreshTokenService refreshTokenService,
                       ApplicationRepository applicationRepository,
                       UserApplicationRoleRepository userApplicationRoleRepository,
                       SecurityPolicyService securityPolicyService,
                       SessionActivityService activityService,
                       RateLimitingService rateLimitingService,
                       EmailVerificationService emailVerificationService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
        this.refreshTokenService = refreshTokenService;
        this.applicationRepository = applicationRepository;
        this.userApplicationRoleRepository = userApplicationRoleRepository;
        this.securityPolicyService = securityPolicyService;
        this.activityService = activityService;
        this.rateLimitingService = rateLimitingService;
        this.emailVerificationService = emailVerificationService;
    }

    /**
     * Register a new user (single registration for all applications)
     * Generates email verification code for production readiness
     * Optionally grants access to specified application
     */
    public String register(RegisterRequest request) {

        if (userRepository.existsByEmail(request.getEmail())) {
            return "Email already registered";
        }

        User user = User.builder()
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .role("USER") // Default role (kept for backward compatibility)
                .systemRole("USER") // Default system role
                .emailVerified(false) // Require email verification
                .accountEnabled(true)
                .failedLoginAttempts(0)
                .build();

        userRepository.save(user);
        
        // Auto-grant access to application if clientId provided
        if (request.getClientId() != null && !request.getClientId().isBlank()) {
            try {
                Application application = applicationRepository.findByClientId(request.getClientId())
                        .orElseThrow(() -> new RuntimeException("Application not found: " + request.getClientId()));
                
                UserApplicationRole userAppRole = UserApplicationRole.builder()
                        .user(user)
                        .application(application)
                        .role("USER") // Default role for self-registered users
                        .active(true)
                        .build();
                userApplicationRoleRepository.save(userAppRole);
                
                System.out.println("✅ Granted USER access to application: " + request.getClientId());
            } catch (Exception e) {
                System.err.println("⚠️  Failed to grant application access: " + e.getMessage());
            }
        }
        
        // Generate verification code (in production, send via email)
        String verificationCode = emailVerificationService.generateVerificationCode(request.getEmail());
        
        // TODO: In production, send email
        // For development/testing, log the code
        System.out.println("[EMAIL VERIFICATION] Code for " + request.getEmail() + ": " + verificationCode);
        
        return "User registered successfully. Please verify your email.";
    }

    /**
     * Login with application-scoped authentication
     * Validates user has access to the specified application
     * Enforces per-application security policies
     * Implements rate limiting and account lockout for security
     */
    public LoginResponse login(LoginRequest request) {
        HttpServletRequest httpRequest = getCurrentHttpRequest();
        String sessionId = UUID.randomUUID().toString();
        String ipAddress = getClientIpAddress(httpRequest);

        try {
            // 🛡️ SECURITY: Check IP-based rate limiting
            if (rateLimitingService.isIpRateLimited(ipAddress)) {
                int remaining = rateLimitingService.getRemainingAttempts(ipAddress);
                activityService.logLoginFailure(request.getEmail(), request.getClientId(), 
                                                httpRequest, "IP rate limited");
                throw new RuntimeException("Too many login attempts from this IP. Please try again later.");
            }
            
            // 🛡️ SECURITY: Check account lockout
            if (rateLimitingService.isAccountLocked(request.getEmail())) {
                activityService.logLoginFailure(request.getEmail(), request.getClientId(), 
                                                httpRequest, "Account locked");
                throw new RuntimeException("Account is temporarily locked due to multiple failed login attempts.");
            }
            
            // Validate user credentials
            User user = userRepository.findByEmail(request.getEmail())
                    .orElseThrow(() -> {
                        rateLimitingService.recordFailedLogin(request.getEmail(), ipAddress);
                        return new RuntimeException("User not found");
                    });

            if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
                // 🛡️ SECURITY: Record failed login attempt
                rateLimitingService.recordFailedLogin(request.getEmail(), ipAddress);
                
                // Log failed login attempt
                activityService.logLoginFailure(request.getEmail(), request.getClientId(), 
                                                httpRequest, "Invalid password");
                throw new RuntimeException("Invalid credentials");
            }
            
            // 🛡️ SECURITY: Reset failed attempts on successful credential validation
            rateLimitingService.resetFailedAttempts(request.getEmail());

            // Validate application exists
            String clientId = request.getClientId();
            if (clientId == null || clientId.trim().isEmpty()) {
                activityService.logLoginFailure(request.getEmail(), null, 
                                                httpRequest, "Missing clientId");
                throw new RuntimeException("Client ID is required");
            }

            Application application = applicationRepository.findByClientId(clientId)
                    .orElseThrow(() -> {
                        activityService.logLoginFailure(request.getEmail(), clientId, 
                                                        httpRequest, "Application not found");
                        return new RuntimeException("Application not found: " + clientId);
                    });

            if (!application.getActive()) {
                activityService.logLoginFailure(request.getEmail(), clientId, 
                                                httpRequest, "Application inactive");
                throw new RuntimeException("Application is inactive: " + clientId);
            }

            // Check if user has access to this application
            UserApplicationRole userAppRole = userApplicationRoleRepository
                    .findByUserAndApplication(user, application)
                    .orElseThrow(() -> {
                        activityService.logLoginFailure(request.getEmail(), clientId, 
                                                        httpRequest, "No application access");
                        return new RuntimeException(
                                "Access denied: User does not have access to application " + clientId);
                    });

            if (!userAppRole.getActive()) {
                activityService.logLoginFailure(request.getEmail(), clientId, 
                                                httpRequest, "User access disabled");
                throw new RuntimeException("User access to this application is disabled");
            }

            // Get security policy for this application
            ClientSecurityPolicy policy = securityPolicyService.getPolicyForClient(clientId);

            // Check MFA requirement (placeholder for future MFA implementation)
            if (securityPolicyService.requiresMfa(policy)) {
                // TODO: Implement MFA verification
                // For now, we'll allow it but log a warning
                activityService.logSuspiciousActivity(user, clientId, 
                                                      "MFA required but not yet implemented");
            }

            // 🔑 Generate application-scoped JWT token with custom TTL from policy
            String accessToken = jwtUtil.generateTokenWithCustomExpiry(
                    user.getEmail(),
                    userAppRole.getRole(), // Role specific to this application
                    clientId, // Application identifier for strict isolation
                    policy.getAccessTokenTtl() // Custom TTL from policy
            );

            // ♻ Refresh Token (DB) - Client-aware with custom expiry
            RefreshToken refreshToken = refreshTokenService
                    .createRefreshTokenWithCustomExpiry(user, application, 
                                                        policy.getRefreshTokenTtl());

            // Log successful login
            activityService.logLoginSuccess(user, clientId, httpRequest, sessionId);

            return new LoginResponse(
                    accessToken,
                    refreshToken.getToken(),
                    userAppRole.getRole(),
                    clientId
            );
        } catch (RuntimeException e) {
            // Ensure failure is logged
            if (!e.getMessage().contains("logged")) {
                activityService.logLoginFailure(request.getEmail(), request.getClientId(), 
                                                httpRequest, e.getMessage());
            }
            throw e;
        }
    }

    public RefreshResponse refreshToken(RefreshRequest request) {
        String sessionId = UUID.randomUUID().toString();

        try {
            RefreshToken refreshToken = refreshTokenService
                    .findByToken(request.getRefreshToken())
                    .map(refreshTokenService::verifyExpiration)
                    .orElseThrow(() -> new RuntimeException("Invalid refresh token"));

            User user = refreshToken.getUser();
            Application application = refreshToken.getApplication();
            String clientId = application.getClientId();

            // Get user's role for this application
            UserApplicationRole userAppRole = userApplicationRoleRepository
                    .findByUserAndApplication(user, application)
                    .orElseThrow(() -> new RuntimeException("User no longer has access to this application"));

            // Get security policy
            ClientSecurityPolicy policy = securityPolicyService.getPolicyForClient(clientId);

            // 🔑 New access token with application scope and custom TTL
            String newAccessToken = jwtUtil.generateTokenWithCustomExpiry(
                    user.getEmail(),
                    userAppRole.getRole(),
                    clientId,
                    policy.getAccessTokenTtl()
            );

            // ♻ Rotate refresh token (BEST PRACTICE)
            refreshTokenService.deleteByUserAndApplication(user, application);
            RefreshToken newRefreshTokenObj = refreshTokenService
                    .createRefreshTokenWithCustomExpiry(user, application, policy.getRefreshTokenTtl());

            // Log token refresh
            activityService.logTokenRefresh(user, clientId, sessionId);

            return new RefreshResponse(newAccessToken, newRefreshTokenObj.getToken());
        } catch (RuntimeException e) {
            throw e;
        }
    }

    public void logout(LogoutRequest request) {
        RefreshToken refreshToken = refreshTokenService
                .findByToken(request.getRefreshToken())
                .orElseThrow(() -> new RuntimeException("Invalid refresh token"));

        User user = refreshToken.getUser();
        Application application = refreshToken.getApplication();

        // Delete only the refresh token for this specific user-application pair
        refreshTokenService.deleteByUserAndApplication(user, application);

        // Log logout
        activityService.logLogout(user, application.getClientId(), null);
    }

    /**
     * Logout from all applications (cross-application logout)
     */
    public void logoutAllSessions(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        // Delete all refresh tokens for this user across all applications
        refreshTokenService.deleteAllByUser(user);

        // Log global logout
        activityService.logLogoutAllSessions(user);
    }

    /**
     * Validate refresh token without consuming it.
     */
    public RefreshTokenValidationResponse validateRefreshToken(String tokenString) {
        try {
            RefreshToken refreshToken = refreshTokenService.findByToken(tokenString)
                    .orElseThrow(() -> new RuntimeException("Refresh token not found"));
            
            // Verify not expired
            refreshTokenService.verifyExpiration(refreshToken);
            
            return RefreshTokenValidationResponse.builder()
                    .valid(true)
                    .message("Refresh token is valid")
                    .userEmail(refreshToken.getUser().getEmail())
                    .clientId(refreshToken.getApplication().getClientId())
                    .expiresAt(refreshToken.getExpiryDate().getEpochSecond())
                    .build();
        } catch (Exception e) {
            return RefreshTokenValidationResponse.builder()
                    .valid(false)
                    .message(e.getMessage())
                    .build();
        }
    }

    /**
     * Helper method to get current HTTP request
     */
    private HttpServletRequest getCurrentHttpRequest() {
        ServletRequestAttributes attributes = 
            (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();
        return attributes != null ? attributes.getRequest() : null;
    }
    
    /**
     * Helper method to extract client IP address
     */
    private String getClientIpAddress(HttpServletRequest request) {
        if (request == null) {
            return "unknown";
        }
        
        String ip = request.getHeader("X-Forwarded-For");
        if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
            ip = request.getHeader("X-Real-IP");
        }
        if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
            ip = request.getRemoteAddr();
        }
        
        // If multiple IPs (proxy chain), take the first one
        if (ip != null && ip.contains(",")) {
            ip = ip.split(",")[0].trim();
        }
        
        return ip != null ? ip : "unknown";
    }

}
