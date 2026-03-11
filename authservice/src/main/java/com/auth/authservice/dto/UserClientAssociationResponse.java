package com.auth.authservice.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;

@Getter
@AllArgsConstructor
@Builder
public class UserClientAssociationResponse {
    private String email;
    private String clientId;
    private String clientName;
    private String role;
    private Boolean active;
    private String message;
}
