package com.auth.authservice.service;

import com.auth.authservice.dto.UserClientAssociationRequest;
import com.auth.authservice.dto.UserClientAssociationResponse;
import com.auth.authservice.exception.UserAlreadyAssociatedException;
import com.auth.authservice.exception.UserNotFoundException;
import com.auth.authservice.model.Application;
import com.auth.authservice.model.User;
import com.auth.authservice.model.UserApplicationRole;
import com.auth.authservice.repository.UserApplicationRoleRepository;
import com.auth.authservice.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

/**
 * Service for managing User-Client associations.
 * Handles linking users to applications with specific roles.
 */
@Service
@RequiredArgsConstructor
public class UserClientService {

    private final UserApplicationRoleRepository userApplicationRoleRepository;
    private final UserRepository userRepository;
    private final ClientService clientService;

    /**
     * Associate a user with a client application and assign a role.
     */
    @Transactional
    public UserClientAssociationResponse associateUserWithClient(UserClientAssociationRequest request) {
        
        // Get user
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new UserNotFoundException(request.getEmail()));

        // Get application
        Application application = clientService.getByClientId(request.getClientId());

        // Check if association already exists
        if (userApplicationRoleRepository.existsByUserAndApplication(user, application)) {
            throw new UserAlreadyAssociatedException(user.getEmail(), application.getClientName());
        }

        // Create association
        UserApplicationRole userAppRole = UserApplicationRole.builder()
                .user(user)
                .application(application)
                .role(request.getRole().toUpperCase())
                .active(true)
                .build();

        userApplicationRoleRepository.save(userAppRole);

        return UserClientAssociationResponse.builder()
                .email(user.getEmail())
                .clientId(application.getClientId())
                .clientName(application.getClientName())
                .role(userAppRole.getRole())
                .active(true)
                .message("User successfully associated with application")
                .build();
    }

    /**
     * Update user's role for a specific application.
     */
    @Transactional
    public UserClientAssociationResponse updateUserRole(String email, String clientId, String newRole) {
        
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found: " + email));

        Application application = clientService.getByClientId(clientId);

        UserApplicationRole userAppRole = userApplicationRoleRepository
                .findByUserAndApplication(user, application)
                .orElseThrow(() -> new RuntimeException("User not associated with this application"));

        userAppRole.setRole(newRole.toUpperCase());
        userApplicationRoleRepository.save(userAppRole);

        return UserClientAssociationResponse.builder()
                .email(user.getEmail())
                .clientId(application.getClientId())
                .clientName(application.getClientName())
                .role(userAppRole.getRole())
                .active(userAppRole.getActive())
                .message("User role updated successfully")
                .build();
    }

    /**
     * Revoke user's access to an application.
     */
    @Transactional
    public void revokeUserAccess(String email, String clientId) {
        
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found: " + email));

        Application application = clientService.getByClientId(clientId);

        UserApplicationRole userAppRole = userApplicationRoleRepository
                .findByUserAndApplication(user, application)
                .orElseThrow(() -> new RuntimeException("User not associated with this application"));

        userAppRole.setActive(false);
        userApplicationRoleRepository.save(userAppRole);
    }

    /**
     * Get all applications a user has access to.
     */
    public List<UserClientAssociationResponse> getUserApplications(String email) {
        
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found: " + email));

        return userApplicationRoleRepository.findByUser(user).stream()
                .filter(UserApplicationRole::getActive)
                .map(uar -> UserClientAssociationResponse.builder()
                        .email(user.getEmail())
                        .clientId(uar.getApplication().getClientId())
                        .clientName(uar.getApplication().getClientName())
                        .role(uar.getRole())
                        .active(uar.getActive())
                        .build())
                .collect(Collectors.toList());
    }
    
    /**
     * Get all users associated with a specific client application.
     */
    public List<UserClientAssociationResponse> getClientUsers(String clientId) {
        
        Application application = clientService.getByClientId(clientId);

        return userApplicationRoleRepository.findByApplication(application).stream()
                .map(uar -> UserClientAssociationResponse.builder()
                        .email(uar.getUser().getEmail())
                        .clientId(application.getClientId())
                        .clientName(application.getClientName())
                        .role(uar.getRole())
                        .active(uar.getActive())
                        .build())
                .collect(Collectors.toList());
    }

    /**
     * Validate user has access to specific application with optional role check.
     */
    public UserApplicationRole validateUserAccess(User user, Application application, String requiredRole) {
        
        UserApplicationRole userAppRole = userApplicationRoleRepository
                .findByUserAndApplication(user, application)
                .orElseThrow(() -> new RuntimeException(
                        "Access denied: User does not have access to application " + application.getClientId()));

        if (!userAppRole.getActive()) {
            throw new RuntimeException("User access to this application is disabled");
        }

        if (requiredRole != null && !userAppRole.getRole().equals(requiredRole)) {
            throw new RuntimeException("Insufficient permissions: Required role " + requiredRole);
        }

        return userAppRole;
    }
}
