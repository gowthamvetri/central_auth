package com.auth.authservice.controller;

import com.auth.authservice.config.CookieManager;
import com.auth.authservice.dto.*;
import com.auth.authservice.security.JwtUtil;
import com.auth.authservice.service.AuthService;
import com.auth.authservice.service.TokenIntrospectionService;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;
    private final TokenIntrospectionService introspectionService;
    private final CookieManager cookieManager;
    private final JwtUtil jwtUtil;

    @PostMapping("/register")
    public AuthResponse register(@RequestBody RegisterRequest request) {
        return new AuthResponse(authService.register(request));
    }

    /**
     * PRODUCTION-READY Login Endpoint
     * - Access token returned in response body (short-lived, safe for localStorage)
     * - Refresh token set in HTTPOnly cookie (long-lived, XSS-protected)
     */
    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(
            @RequestBody LoginRequest request,
            HttpServletResponse httpResponse) {

        LoginResponse loginResponse = authService.login(request);
        
        // 🔒 CRITICAL SECURITY FIX: Set refresh token in HTTPOnly cookie
        // This prevents XSS attacks from stealing long-lived refresh tokens
        cookieManager.addRefreshTokenCookie(loginResponse.getRefreshToken(), httpResponse);
        
        // Remove refresh token from response body (only send access token)
        LoginResponse safeResponse = new LoginResponse(
            loginResponse.getAccessToken(),
            null, // Don't send refresh token in response body
            loginResponse.getRole(),
            loginResponse.getClientId()
        );
        
        return ResponseEntity.ok(safeResponse);
    }

    /**
     * PRODUCTION-READY Token Refresh Endpoint
     * - Reads refresh token from HTTPOnly cookie (not request body)
     * - Returns new access token in response body
     * - Rotates refresh token in HTTPOnly cookie
     */
    @PostMapping("/refresh")
    public ResponseEntity<RefreshResponse> refresh(
            HttpServletRequest httpRequest,
            HttpServletResponse httpResponse) {
        
        // Extract refresh token from HTTPOnly cookie
        String refreshToken = cookieManager.getRefreshTokenFromCookies(httpRequest.getCookies());
        
        if (refreshToken == null || refreshToken.isEmpty()) {
            return ResponseEntity.status(401).body(
                new RefreshResponse(null, "No refresh token found in cookies")
            );
        }
        
        // Create request object for service
        RefreshRequest request = new RefreshRequest();
        request.setRefreshToken(refreshToken);
        
        RefreshResponse refreshResponse = authService.refreshToken(request);
        
        // 🔒 CRITICAL SECURITY FIX: Rotate refresh token in HTTPOnly cookie
        cookieManager.addRefreshTokenCookie(refreshResponse.getRefreshToken(), httpResponse);
        
        // Remove refresh token from response body (only send new access token)
        RefreshResponse safeResponse = new RefreshResponse(
            refreshResponse.getAccessToken(),
            null // Don't send refresh token in response body
        );
        
        return ResponseEntity.ok(safeResponse);
    }

    /**
     * PRODUCTION-READY Logout Endpoint
     * - Clears HTTPOnly cookie
     * - Invalidates refresh token in database
     */
    @PostMapping("/logout")
    public ResponseEntity<?> logout(
            HttpServletRequest httpRequest,
            HttpServletResponse httpResponse) {
        
        // Extract refresh token from cookie
        String refreshToken = cookieManager.getRefreshTokenFromCookies(httpRequest.getCookies());
        
        if (refreshToken != null && !refreshToken.isEmpty()) {
            LogoutRequest request = new LogoutRequest();
            request.setRefreshToken(refreshToken);
            authService.logout(request);
        }
        
        // Clear HTTPOnly cookie
        cookieManager.clearRefreshTokenCookie(httpResponse);
        
        return ResponseEntity.ok("Logged out successfully");
    }

    /**
     * Cross-application logout - invalidates all user sessions across all applications.
     * Enterprise Feature #3: Global session termination.
     */
    @PostMapping("/logout-all")
    public ResponseEntity<?> logoutAll(
            @RequestBody LogoutAllRequest request,
            HttpServletResponse httpResponse) {
        
        authService.logoutAllSessions(request.getEmail());
        
        // Clear HTTPOnly cookie
        cookieManager.clearRefreshTokenCookie(httpResponse);
        
        return ResponseEntity.ok("Logged out from all sessions successfully");
    }

    /**
     * Token introspection endpoint for service-to-service validation.
     * Enterprise Feature #2: RFC 7662 compliant token introspection.
     */
    @PostMapping("/introspect")
    public ResponseEntity<IntrospectionResponse> introspect(
            @RequestBody IntrospectionRequest request,
            HttpServletRequest httpRequest) {
        return ResponseEntity.ok(introspectionService.introspectToken(request, httpRequest));
    }

    /**
     * Validate refresh token endpoint.
     * Checks if refresh token is still valid without consuming it.
     * Reads refresh token from HTTPOnly cookie.
     */
    @GetMapping("/validate-refresh-token")
    public ResponseEntity<RefreshTokenValidationResponse> validateRefreshToken(
            HttpServletRequest httpRequest) {
        
        // Extract refresh token from HTTPOnly cookie
        String refreshToken = cookieManager.getRefreshTokenFromCookies(httpRequest.getCookies());
        
        if (refreshToken == null || refreshToken.isEmpty()) {
            return ResponseEntity.ok(
                RefreshTokenValidationResponse.builder()
                    .valid(false)
                    .message("No refresh token found in cookies")
                    .build()
            );
        }
        
        return ResponseEntity.ok(authService.validateRefreshToken(refreshToken));
    }

    /**
     * Validate access token endpoint.
     * Checks if access token is valid and returns decoded claims.
     * Accepts token via Authorization header (Bearer token) or query parameter.
     * 
     * @param authHeader Authorization header with Bearer token
     * @param tokenParam Access token from query parameter (alternative)
     * @return Validation response with token claims or error message
     */
    @GetMapping("/validate-token")
    public ResponseEntity<AccessTokenValidationResponse> validateAccessToken(
            @RequestHeader(value = "Authorization", required = false) String authHeader,
            @RequestParam(value = "token", required = false) String tokenParam) {
        
        // Extract token from Authorization header or query parameter
        String token = null;
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            token = authHeader.substring(7);
        } else if (tokenParam != null && !tokenParam.isEmpty()) {
            token = tokenParam;
        }
        
        // No token provided
        if (token == null || token.isEmpty()) {
            return ResponseEntity.ok(
                AccessTokenValidationResponse.builder()
                    .valid(false)
                    .message("No access token provided. Use Authorization header (Bearer token) or 'token' query parameter")
                    .build()
            );
        }
        
        // Validate token and extract claims
        try {
            if (!jwtUtil.validateToken(token)) {
                return ResponseEntity.ok(
                    AccessTokenValidationResponse.builder()
                        .valid(false)
                        .message("Invalid or expired access token")
                        .build()
                );
            }
            
            // Extract claims from valid token
            String email = jwtUtil.extractEmail(token);
            String role = jwtUtil.extractRole(token);
            String clientId = jwtUtil.extractClientId(token);
            
            // Get expiration date
            Claims claims = Jwts.parserBuilder()
                .setSigningKey(jwtUtil.getKey())
                .build()
                .parseClaimsJws(token)
                .getBody();
            
            return ResponseEntity.ok(
                AccessTokenValidationResponse.builder()
                    .valid(true)
                    .email(email)
                    .role(role)
                    .clientId(clientId)
                    .expiresAt(claims.getExpiration())
                    .build()
            );
            
        } catch (Exception e) {
            return ResponseEntity.ok(
                AccessTokenValidationResponse.builder()
                    .valid(false)
                    .message("Token validation failed: " + e.getMessage())
                    .build()
            );
        }
    }


}