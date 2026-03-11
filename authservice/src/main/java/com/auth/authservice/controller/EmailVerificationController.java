package com.auth.authservice.controller;

import com.auth.authservice.service.EmailVerificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

/**
 * Controller for email verification operations
 * Handles email verification codes and validation
 */
@RestController
@RequestMapping("/api/auth/email")
@RequiredArgsConstructor
public class EmailVerificationController {

    private final EmailVerificationService emailVerificationService;

    /**
     * Verify email with code sent during registration
     * POST /api/auth/email/verify
     */
    @PostMapping("/verify")
    public ResponseEntity<?> verifyEmail(
            @RequestBody Map<String, String> request) {
        
        String email = request.get("email");
        String code = request.get("code");
        
        if (email == null || code == null) {
            return ResponseEntity.badRequest()
                .body(Map.of("message", "Email and code are required"));
        }
        
        boolean verified = emailVerificationService.verifyEmail(email, code);
        
        if (verified) {
            return ResponseEntity.ok(Map.of(
                "message", "Email verified successfully",
                "verified", true
            ));
        } else {
            return ResponseEntity.badRequest()
                .body(Map.of(
                    "message", "Invalid or expired verification code",
                    "verified", false
                ));
        }
    }

    /**
     * Resend verification code
     * POST /api/auth/email/resend
     */
    @PostMapping("/resend")
    public ResponseEntity<?> resendVerificationCode(
            @RequestBody Map<String, String> request) {
        
        String email = request.get("email");
        
        if (email == null) {
            return ResponseEntity.badRequest()
                .body(Map.of("message", "Email is required"));
        }
        
        String code = emailVerificationService.resendVerificationCode(email);
        
        // TODO: In production, send email instead of returning code
        System.out.println("[EMAIL VERIFICATION] Resend code for " + email + ": " + code);
        
        return ResponseEntity.ok(Map.of(
            "message", "Verification code sent to your email",
            "devOnly_code", code // Remove in production
        ));
    }

    /**
     * Check if email is verified
     * GET /api/auth/email/status/{email}
     */
    @GetMapping("/status/{email}")
    public ResponseEntity<?> checkVerificationStatus(@PathVariable String email) {
        boolean verified = emailVerificationService.isEmailVerified(email);
        
        return ResponseEntity.ok(Map.of(
            "email", email,
            "verified", verified
        ));
    }
}
