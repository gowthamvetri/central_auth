package com.auth.authservice.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.util.Map;

/**
 * Token introspection response (RFC 7662 compliant)
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class IntrospectionResponse {
    private boolean active; // Is token valid and active
    private String scope; // Token scope
    private String clientId; // Client ID the token was issued for
    private String username; // User email
    private String tokenType; // "Bearer"
    private Long exp; // Expiration timestamp (seconds since epoch)
    private Long iat; // Issued at timestamp
    private String sub; // Subject (user email)
    private String role; // User role for the application
    private Map<String, Object> additionalClaims; // Other claims
}
