package com.auth.authservice.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Response for refresh token validation (checking if token is still valid)
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RefreshTokenValidationResponse {
    private boolean valid; // Is the refresh token valid
    private String message; // Status message
    private String userEmail; // Email of the token owner (if valid)
    private String clientId; // Application the token belongs to (if valid)
    private Long expiresAt; // Expiration timestamp in seconds (if valid)
}
