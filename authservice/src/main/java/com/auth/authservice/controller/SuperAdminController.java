package com.auth.authservice.controller;

import com.auth.authservice.model.User;
import com.auth.authservice.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

/**
 * Controller for super admin operations
 * Restricted to SUPER_ADMIN role only
 */
@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class SuperAdminController {

    private final UserRepository userRepository;

    /**
     * Grant ADMIN or SUPER_ADMIN privileges to a user
     * POST /api/admin/grant-admin
     * SUPER_ADMIN only
     */
    @PostMapping("/grant-admin")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<?> grantAdminPrivileges(
            @RequestBody Map<String, String> request) {
        
        String email = request.get("email");
        String role = request.get("role"); // ADMIN or SUPER_ADMIN
        
        if (email == null || role == null) {
            return ResponseEntity.badRequest()
                .body(Map.of("message", "Email and role are required"));
        }
        
        if (!role.equals("ADMIN") && !role.equals("SUPER_ADMIN")) {
            return ResponseEntity.badRequest()
                .body(Map.of("message", "Role must be ADMIN or SUPER_ADMIN"));
        }
        
        User user = userRepository.findByEmail(email)
            .orElse(null);
        
        if (user == null) {
            return ResponseEntity.badRequest()
                .body(Map.of("message", "User not found"));
        }
        
        user.setSystemRole(role);
        userRepository.save(user);
        
        return ResponseEntity.ok(Map.of(
            "message", "Admin privileges granted successfully",
            "email", email,
            "systemRole", role
        ));
    }

    /**
     * Revoke admin privileges from a user
     * POST /api/admin/revoke-admin
     * SUPER_ADMIN only
     */
    @PostMapping("/revoke-admin")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<?> revokeAdminPrivileges(
            @RequestBody Map<String, String> request) {
        
        String email = request.get("email");
        
        if (email == null) {
            return ResponseEntity.badRequest()
                .body(Map.of("message", "Email is required"));
        }
        
        User user = userRepository.findByEmail(email)
            .orElse(null);
        
        if (user == null) {
            return ResponseEntity.badRequest()
                .body(Map.of("message", "User not found"));
        }
        
        user.setSystemRole("USER");
        userRepository.save(user);
        
        return ResponseEntity.ok(Map.of(
            "message", "Admin privileges revoked successfully",
            "email", email,
            "systemRole", "USER"
        ));
    }
}
