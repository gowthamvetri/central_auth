package com.auth.authservice.dto;

import lombok.Data;

@Data
public class RefreshRequest {
    private String refreshToken;
}