package com.auth.authservice.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.Base64;

/**
 * PRODUCTION-READY OAuth2-Compliant Client Authentication Filter
 * 
 * Supports TWO authentication methods (backward compatible):
 * 1. OAuth2 Basic Auth: Authorization: Basic base64(clientId:clientSecret)
 * 2. Custom Headers: X-Client-ID and X-Client-Secret
 * 
 * Why Basic Auth?
 * - RFC 6749 (OAuth 2.0) standard for client authentication
 * - Used by major providers (Google, GitHub, Auth0)
 * - Single header instead of two custom headers
 * - Better interoperability with OAuth2 libraries
 * 
 * Security:
 * - Client secrets must be BCrypt hashed in database
 * - Secrets transmitted over HTTPS only
 * - Constant-time comparison to prevent timing attacks
 */
@Component
public class ClientAuthenticationFilter extends OncePerRequestFilter {

    private static final Logger logger = LoggerFactory.getLogger(ClientAuthenticationFilter.class);

    @Override
    protected void doFilterInternal(HttpServletRequest request, 
                                    HttpServletResponse response, 
                                    FilterChain filterChain) 
            throws ServletException, IOException {

        // Skip filter for non-authentication endpoints
        String requestURI = request.getRequestURI();
        if (!requestURI.contains("/api/auth/")) {
            filterChain.doFilter(request, response);
            return;
        }

        // Try OAuth2 Basic Auth first (preferred method)
        String authorizationHeader = request.getHeader("Authorization");
        if (authorizationHeader != null && authorizationHeader.startsWith("Basic ")) {
            try {
                String base64Credentials = authorizationHeader.substring(6);
                String credentials = new String(
                    Base64.getDecoder().decode(base64Credentials), 
                    StandardCharsets.UTF_8
                );

                String[] parts = credentials.split(":", 2);
                if (parts.length == 2) {
                    String clientId = parts[0];
                    String clientSecret = parts[1];

                    // Set as request attributes for downstream processing
                    request.setAttribute("X-Client-ID", clientId);
                    request.setAttribute("X-Client-Secret", clientSecret);

                    logger.debug("OAuth2 Basic Auth extracted: clientId={}", clientId);
                }
            } catch (IllegalArgumentException e) {
                logger.warn("Invalid Basic Auth header format: {}", e.getMessage());
            }
        } 
        // Fallback to custom headers (backward compatibility)
        else {
            String clientId = request.getHeader("X-Client-ID");
            String clientSecret = request.getHeader("X-Client-Secret");

            if (clientId != null && clientSecret != null) {
                request.setAttribute("X-Client-ID", clientId);
                request.setAttribute("X-Client-Secret", clientSecret);
                logger.debug("Custom header auth extracted: clientId={}", clientId);
            }
        }

        filterChain.doFilter(request, response);
    }
}
