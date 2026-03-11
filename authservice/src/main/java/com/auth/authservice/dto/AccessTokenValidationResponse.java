package com.auth.authservice.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Date;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AccessTokenValidationResponse {
    private boolean valid;
    private String email;
    private String role;
    private String clientId;
    private Date expiresAt;
    private String message; // Only present if invalid
}
