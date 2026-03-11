package com.auth.authservice.service;

import com.auth.authservice.dto.ClientRegistrationRequest;
import com.auth.authservice.dto.ClientRegistrationResponse;
import com.auth.authservice.model.Application;
import com.auth.authservice.repository.ApplicationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.util.Base64;
import java.util.UUID;

/**
 * Service for managing client applications.
 * Handles client registration, validation, and lifecycle management.
 */
@Service
@RequiredArgsConstructor
public class ClientService {

    private final ApplicationRepository applicationRepository;
    private final PasswordEncoder passwordEncoder;
    private static final SecureRandom secureRandom = new SecureRandom();

    /**
     * Register a new client application.
     * Auto-generates clientId and clientSecret.
     * ClientSecret is hashed using BCrypt for secure storage.
     */
    @Transactional
    public ClientRegistrationResponse registerClient(ClientRegistrationRequest request) {
        
        // Auto-generate clientId if not provided
        String clientId = request.getClientId();
        if (clientId == null || clientId.isBlank()) {
            clientId = generateClientId(request.getClientName());
        }
        
        // Validate uniqueness
        if (applicationRepository.existsByClientId(clientId)) {
            // If collision, generate UUID-based clientId
            clientId = "client_" + UUID.randomUUID().toString().replace("-", "").substring(0, 16);
        }
        
        // Auto-generate secure clientSecret
        String plaintextSecret = generateClientSecret();
        
        // Create and save application
        Application application = Application.builder()
                .clientId(clientId)
                .clientSecret(passwordEncoder.encode(plaintextSecret))
                .clientName(request.getClientName())
                .description(request.getDescription())
                .active(true)
                .build();

        application = applicationRepository.save(application);

        return ClientRegistrationResponse.builder()
                .id(application.getId())
                .clientId(application.getClientId())
                .clientSecret(plaintextSecret)  // Return plaintext secret (only time it's visible)
                .clientName(application.getClientName())
                .description(application.getDescription())
                .active(application.getActive())
                .createdAt(application.getCreatedAt())
                .message("Client registered successfully. IMPORTANT: Save your client secret - it cannot be recovered.")
                .build();
    }
    
    /**
     * Generate a client ID from client name (kebab-case + random suffix)
     */
    private String generateClientId(String clientName) {
        String base = clientName
                .toLowerCase()
                .replaceAll("[^a-z0-9]+", "-")
                .replaceAll("^-+|-+$", "")
                .substring(0, Math.min(clientName.length(), 20));
        
        String randomSuffix = UUID.randomUUID().toString().substring(0, 8);
        return base + "-" + randomSuffix;
    }
    
    /**
     * Generate a cryptographically secure client secret (32 bytes = 43 base64 chars)
     */
    private String generateClientSecret() {
        byte[] randomBytes = new byte[32];
        secureRandom.nextBytes(randomBytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(randomBytes);
    }

    /**
     * Validate client credentials during authentication.
     * Verifies clientId exists and optional clientSecret matches.
     */
    public Application validateClient(String clientId, String clientSecret) {
        Application application = applicationRepository.findByClientId(clientId)
                .orElseThrow(() -> new RuntimeException("Invalid client: " + clientId));

        if (!application.getActive()) {
            throw new RuntimeException("Client is inactive: " + clientId);
        }

        // Validate clientSecret if provided (optional for backward compatibility)
        if (clientSecret != null && !clientSecret.isEmpty()) {
            if (!passwordEncoder.matches(clientSecret, application.getClientSecret())) {
                throw new RuntimeException("Invalid client credentials");
            }
        }

        return application;
    }

    /**
     * Get application by clientId
     */
    public Application getByClientId(String clientId) {
        return applicationRepository.findByClientId(clientId)
                .orElseThrow(() -> new RuntimeException("Application not found: " + clientId));
    }

    /**
     * Deactivate a client application
     */
    @Transactional
    public void deactivateClient(String clientId) {
        Application application = getByClientId(clientId);
        application.setActive(false);
        applicationRepository.save(application);
    }

    /**
     * Activate a client application
     */
    @Transactional
    public void activateClient(String clientId) {
        Application application = getByClientId(clientId);
        application.setActive(true);
        applicationRepository.save(application);
    }
    
    /**
     * Rotate client secret - generates new secret and invalidates old one
     */
    @Transactional
    public ClientRegistrationResponse rotateClientSecret(String clientId) {
        Application application = getByClientId(clientId);
        
        // Generate new secret
        String newPlaintextSecret = generateClientSecret();
        application.setClientSecret(passwordEncoder.encode(newPlaintextSecret));
        
        application = applicationRepository.save(application);
        
        return ClientRegistrationResponse.builder()
                .id(application.getId())
                .clientId(application.getClientId())
                .clientSecret(newPlaintextSecret)  // Return plaintext (only time visible)
                .clientName(application.getClientName())
                .description(application.getDescription())
                .active(application.getActive())
                .createdAt(application.getCreatedAt())
                .message("Secret rotated successfully. Old secret is now invalid.")
                .build();
    }
    
    /**
     * Get client details (without secret)
     */
    public ClientRegistrationResponse getClientDetails(String clientId) {
        Application application = getByClientId(clientId);
        
        return ClientRegistrationResponse.builder()
                .id(application.getId())
                .clientId(application.getClientId())
                .clientSecret(null)  // Never return stored secret
                .clientName(application.getClientName())
                .description(application.getDescription())
                .active(application.getActive())
                .createdAt(application.getCreatedAt())
                .message("Client details retrieved successfully")
                .build();
    }
}
