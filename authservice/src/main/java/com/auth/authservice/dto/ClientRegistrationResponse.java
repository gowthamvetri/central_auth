package com.auth.authservice.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@AllArgsConstructor
@Builder
public class ClientRegistrationResponse {
    private Long id;
    private String clientId;
    private String clientSecret;  // Only returned on registration, never stored in plaintext
    private String clientName;
    private String description;
    private Boolean active;
    private LocalDateTime createdAt;
    private String message;
}
