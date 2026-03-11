package com.auth.authservice.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class UserClientAssociationRequest {
    
    @NotBlank(message = "Email is required")
    @Email(message = "Invalid email format")
    private String email;

    @NotBlank(message = "Client ID is required")
    private String clientId;

    @NotBlank(message = "Role is required")
    private String role; // USER, ADMIN, MANAGER, etc.
}
