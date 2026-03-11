package com.auth.authservice.service;

import com.auth.authservice.model.Application;
import com.auth.authservice.repository.ApplicationRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

/**
 * Service for authenticating client applications
 * Prevents unauthorized access to client management endpoints
 */
@Service
public class ClientAuthenticationService {

    private final ApplicationRepository applicationRepository;
    private final PasswordEncoder passwordEncoder;
    
    public ClientAuthenticationService(
        ApplicationRepository applicationRepository,
        PasswordEncoder passwordEncoder
    ) {
        this.applicationRepository = applicationRepository;
        this.passwordEncoder = passwordEncoder;
    }
    
    /**
     * Validate client credentials (clientId + clientSecret)
     * @param clientId Application client ID
     * @param clientSecret Application secret key
     * @return true if credentials are valid
     */
    public boolean validateClient(String clientId, String clientSecret) {
        if (clientId == null || clientSecret == null) {
            return false;
        }
        
        Application app = applicationRepository.findByClientId(clientId)
            .orElse(null);
        
        if (app == null) {
            return false;
        }
        
        // Compare provided secret with stored hashed secret
        return passwordEncoder.matches(clientSecret, app.getClientSecret());
    }
    
    /**
     * Get application by client ID (after validation)
     * @param clientId Application client ID
     * @return Application entity or null
     */
    public Application getApplicationByClientId(String clientId) {
        return applicationRepository.findByClientId(clientId).orElse(null);
    }
    
    /**
     * Verify client has permission to perform operation
     * @param clientId Application client ID
     * @param targetClientId Target application ID (for operations on other apps)
     * @return true if client can perform operation
     */
    public boolean hasPermission(String clientId, String targetClientId) {
        // For now, clients can only manage themselves
        // In future, implement SUPER_ADMIN clients that can manage others
        return clientId.equals(targetClientId);
    }
}
