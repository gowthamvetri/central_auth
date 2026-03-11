package com.auth.authservice.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Request to logout from all sessions across all applications
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class LogoutAllRequest {
    private String email;
}
