package com.auth.authservice.controller;

import com.auth.authservice.dto.*;
import com.auth.authservice.service.ClientService;
import com.auth.authservice.service.UserClientService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Controller for managing client applications and user-client associations.
 * Restricted to ADMIN users only.
 * Client authentication required via X-Client-ID and X-Client-Secret headers.
 */

@RestController
@RequestMapping("/api/client")
@RequiredArgsConstructor
public class ClientController {

    private final ClientService clientService;
    private final UserClientService userClientService;
    private final com.auth.authservice.service.ClientAuthenticationService clientAuthService;

    /**
     * Validate client credentials from request headers
     */
    private void validateClientAuth(String clientId, String clientSecret) {
        if (!clientAuthService.validateClient(clientId, clientSecret)) {
            throw new RuntimeException("Invalid client credentials");
        }
    }

    /**
     * Register a new client application.
     * POST /api/client/register
     * SUPER_ADMIN only - prevents unauthorized application creation
     * 
     * In production:
     * - Only system administrators can register applications
     * - May include approval workflow
     * - Prevents DoS via infinite app creation
     */
    @PostMapping("/register")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<ClientRegistrationResponse> registerClient(
            @Valid @RequestBody ClientRegistrationRequest request) {
        
        ClientRegistrationResponse response = clientService.registerClient(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    /**
     * Associate a user with a client application.
     * POST /api/client/associate-user
     * Requires client authentication via headers
     */
    @PostMapping("/associate-user")
    public ResponseEntity<UserClientAssociationResponse> associateUser(
            @RequestHeader("X-Client-ID") String clientId,
            @RequestHeader("X-Client-Secret") String clientSecret,
            @Valid @RequestBody UserClientAssociationRequest request) {
        
        // 🛡️ SECURITY: Validate client credentials
        validateClientAuth(clientId, clientSecret);
        
        // Ensure request clientId matches authenticated client
        if (!clientId.equals(request.getClientId())) {
            throw new RuntimeException("Client ID mismatch");
        }
        
        UserClientAssociationResponse response = userClientService.associateUserWithClient(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    /**
     * Update user's role for a specific application.
     * PUT /api/client/update-role
     * Requires client authentication via headers
     */
    @PutMapping("/update-role")
    public ResponseEntity<UserClientAssociationResponse> updateUserRole(
            @RequestHeader("X-Client-ID") String clientId,
            @RequestHeader("X-Client-Secret") String clientSecret,
            @RequestParam String email,
            @RequestParam String targetClientId,
            @RequestParam String role) {
        
        // 🛡️ SECURITY: Validate client credentials
        validateClientAuth(clientId, clientSecret);
        
        // Ensure client can only manage their own users
        if (!clientAuthService.hasPermission(clientId, targetClientId)) {
            throw new RuntimeException("Permission denied: Cannot manage other applications");
        }
        
        UserClientAssociationResponse response = userClientService.updateUserRole(email, targetClientId, role);
        return ResponseEntity.ok(response);
    }

    /**
     * Revoke user's access to an application.
     * DELETE /api/client/revoke-access
     * Requires client authentication via headers
     */
    @DeleteMapping("/revoke-access")
    public ResponseEntity<String> revokeUserAccess(
            @RequestHeader("X-Client-ID") String clientId,
            @RequestHeader("X-Client-Secret") String clientSecret,
            @RequestParam String email,
            @RequestParam String targetClientId) {
        
        // 🛡️ SECURITY: Validate client credentials
        validateClientAuth(clientId, clientSecret);
        
        // Ensure client can only manage their own users
        if (!clientAuthService.hasPermission(clientId, targetClientId)) {
            throw new RuntimeException("Permission denied: Cannot manage other applications");
        }
        
        userClientService.revokeUserAccess(email, targetClientId);
        return ResponseEntity.ok("User access revoked successfully");
    }

    /**
     * Get all applications a user has access to.
     * GET /api/client/user-applications/{email}
     */
    @GetMapping("/user-applications/{email}")
    public ResponseEntity<List<UserClientAssociationResponse>> getUserApplications(
            @PathVariable String email) {
        
        List<UserClientAssociationResponse> applications = userClientService.getUserApplications(email);
        return ResponseEntity.ok(applications);
    }

    /**
     * Deactivate a client application.
     * POST /api/client/{clientId}/deactivate
     * Requires client authentication via headers
     */
    @PostMapping("/{clientId}/deactivate")
    public ResponseEntity<String> deactivateClient(
            @RequestHeader("X-Client-ID") String authClientId,
            @RequestHeader("X-Client-Secret") String clientSecret,
            @PathVariable String clientId) {
        
        // 🛡️ SECURITY: Validate client credentials
        validateClientAuth(authClientId, clientSecret);
        
        // Ensure client can only deactivate themselves
        if (!clientAuthService.hasPermission(authClientId, clientId)) {
            throw new RuntimeException("Permission denied: Cannot deactivate other applications");
        }
        
        clientService.deactivateClient(clientId);
        return ResponseEntity.ok("Client deactivated successfully");
    }

    /**
     * Activate a client application.
     * POST /api/client/{clientId}/activate
     * Requires client authentication via headers
     */
    @PostMapping("/{clientId}/activate")
    public ResponseEntity<String> activateClient(
            @RequestHeader("X-Client-ID") String authClientId,
            @RequestHeader("X-Client-Secret") String clientSecret,
            @PathVariable String clientId) {
        
        // 🛡️ SECURITY: Validate client credentials
        validateClientAuth(authClientId, clientSecret);
        
        // Ensure client can only activate themselves
        if (!clientAuthService.hasPermission(authClientId, clientId)) {
            throw new RuntimeException("Permission denied: Cannot activate other applications");
        }
        
        clientService.activateClient(clientId);
        return ResponseEntity.ok("Client activated successfully");
    }

    /**
     * Rotate client secret.
     * POST /api/client/{clientId}/rotate-secret
     * Requires client authentication via headers (old secret)
     * Returns new secret (shown once only)
     */
    @PostMapping("/{clientId}/rotate-secret")
    public ResponseEntity<ClientRegistrationResponse> rotateClientSecret(
            @RequestHeader("X-Client-ID") String authClientId,
            @RequestHeader("X-Client-Secret") String oldClientSecret,
            @PathVariable String clientId) {
        
        // 🛡️ SECURITY: Validate client credentials with OLD secret
        validateClientAuth(authClientId, oldClientSecret);
        
        // Ensure client can only rotate their own secret
        if (!clientAuthService.hasPermission(authClientId, clientId)) {
            throw new RuntimeException("Permission denied: Cannot rotate other application's secret");
        }
        
        ClientRegistrationResponse response = clientService.rotateClientSecret(clientId);
        return ResponseEntity.ok(response);
    }
    
    /**
     * Get client details by clientId.
     * GET /api/client/{clientId}
     * Public endpoint - no authentication required (for dashboard lookup)
     */
    @GetMapping("/{clientId}")
    public ResponseEntity<ClientRegistrationResponse> getClientDetails(
            @PathVariable String clientId) {
        
        ClientRegistrationResponse response = clientService.getClientDetails(clientId);
        return ResponseEntity.ok(response);
    }
    
    /**
     * Get all users associated with a specific client application.
     * GET /api/client/{clientId}/users
     * Supports both client authentication (X-Client-Secret) and user JWT authentication
     */
    @GetMapping("/{clientId}/users")
    public ResponseEntity<List<UserClientAssociationResponse>> getClientUsers(
            @RequestHeader(value = "X-Client-ID", required = false) String authClientId,
            @RequestHeader(value = "X-Client-Secret", required = false) String clientSecret,
            @PathVariable String clientId) {
        
        // 🛡️ SECURITY: Validate client credentials if provided (server-to-server)
        if (clientSecret != null && !clientSecret.isEmpty()) {
            validateClientAuth(authClientId, clientSecret);
            
            // Ensure client can only view their own users
            if (!clientAuthService.hasPermission(authClientId, clientId)) {
                throw new RuntimeException("Permission denied: Cannot view other application's users");
            }
        }
        // Otherwise, JWT authentication is validated by Spring Security
        // Any authenticated user can view application users
        
        List<UserClientAssociationResponse> users = userClientService.getClientUsers(clientId);
        return ResponseEntity.ok(users);
    }
}
