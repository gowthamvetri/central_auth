package com.auth.authservice.service;

import com.auth.authservice.dto.IntrospectionRequest;
import com.auth.authservice.dto.IntrospectionResponse;
import com.auth.authservice.model.User;
import com.auth.authservice.repository.RevokedTokenRepository;
import com.auth.authservice.repository.UserRepository;
import com.auth.authservice.security.JwtUtil;
import io.jsonwebtoken.Claims;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.Date;
import java.util.HashMap;
import java.util.Map;

/**
 * Token introspection service for service-to-service token validation.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class TokenIntrospectionService {

    private final JwtUtil jwtUtil;
    private final RevokedTokenRepository revokedTokenRepository;
    private final UserRepository userRepository;
    private final SessionActivityService activityService;

    /**
     * Introspect a JWT token and return detailed information.
     * Implements RFC 7662 token introspection.
     */
    public IntrospectionResponse introspectToken(IntrospectionRequest request, HttpServletRequest httpRequest) {
        String token = request.getToken();
        String requestingClientId = request.getClientId();

        try {
            // Validate token signature and structure
            if (!jwtUtil.validateToken(token)) {
                return buildInactiveResponse();
            }

            // Extract claims
            String email = jwtUtil.extractEmail(token);
            String role = jwtUtil.extractRole(token);
            String tokenClientId = jwtUtil.extractClientId(token);

            // Check if token is revoked
            String tokenHash = hashToken(token);
            if (revokedTokenRepository.existsByTokenHash(tokenHash)) {
                log.warn("Token introspection for revoked token from client: {}", requestingClientId);
                return buildInactiveResponse();
            }

            // Log introspection
            User user = userRepository.findByEmail(email).orElse(null);
            if (user != null) {
                activityService.logTokenIntrospection(user, requestingClientId, httpRequest);
            }

            // Build active response with token details
            return IntrospectionResponse.builder()
                    .active(true)
                    .scope("application:" + tokenClientId)
                    .clientId(tokenClientId)
                    .username(email)
                    .tokenType("Bearer")
                    .sub(email)
                    .role(role)
                    .additionalClaims(buildAdditionalClaims(tokenClientId, role))
                    .build();

        } catch (Exception e) {
            log.error("Token introspection failed", e);
            return buildInactiveResponse();
        }
    }

    /**
     * Build inactive token response.
     */
    private IntrospectionResponse buildInactiveResponse() {
        return IntrospectionResponse.builder()
                .active(false)
                .build();
    }

    /**
     * Build additional claims map.
     */
    private Map<String, Object> buildAdditionalClaims(String clientId, String role) {
        Map<String, Object> claims = new HashMap<>();
        claims.put("application_id", clientId);
        claims.put("user_role", role);
        return claims;
    }

    /**
     * Hash token using SHA-256 for revocation checking.
     */
    private String hashToken(String token) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hash = digest.digest(token.getBytes(StandardCharsets.UTF_8));
            StringBuilder hexString = new StringBuilder();
            for (byte b : hash) {
                String hex = Integer.toHexString(0xff & b);
                if (hex.length() == 1) hexString.append('0');
                hexString.append(hex);
            }
            return hexString.toString();
        } catch (NoSuchAlgorithmException e) {
            throw new RuntimeException("SHA-256 algorithm not found", e);
        }
    }
}
