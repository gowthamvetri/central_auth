package com.auth.authservice.security;

import jakarta.servlet.http.HttpServletRequest;
import lombok.Getter;
import org.springframework.security.web.authentication.WebAuthenticationDetails;

/**
 * Custom authentication details to store client-specific information.
 */
@Getter
public class ClientAuthenticationDetails extends WebAuthenticationDetails {
    
    private final String clientId;
    private final String role;

    public ClientAuthenticationDetails(HttpServletRequest request, String clientId, String role) {
        super(request);
        this.clientId = clientId;
        this.role = role;
    }
}
