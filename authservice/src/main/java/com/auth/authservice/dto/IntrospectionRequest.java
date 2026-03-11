package com.auth.authservice.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Token introspection request (service-to-service validation)
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class IntrospectionRequest {
    private String token;
    private String clientId; // Requesting client
}
