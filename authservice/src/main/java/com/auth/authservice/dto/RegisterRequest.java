package com.auth.authservice.dto;

import lombok.*;

@Getter
@Setter
public class RegisterRequest {
    private String email;
    private String password;
    private String clientId; // Optional: Auto-grant access to this application
}
