package com.auth.authservice.service;

import com.auth.authservice.model.User;
import com.auth.authservice.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.UUID;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Service for handling email verification
 * Ensures users verify their email addresses before full account activation
 */
@Service
public class EmailVerificationService {

    private final UserRepository userRepository;
    
    // In-memory storage for verification codes (use Redis in production)
    private final Map<String, VerificationData> verificationCodes = new ConcurrentHashMap<>();
    
    public EmailVerificationService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }
    
    /**
     * Generate and send verification code
     * @param email User's email
     * @return Verification code (in production, send via email service)
     */
    public String generateVerificationCode(String email) {
        String code = UUID.randomUUID().toString();
        
        verificationCodes.put(email, new VerificationData(
            code,
            LocalDateTime.now().plusHours(24) // 24 hour expiry
        ));
        
        // TODO: In production, send email via SendGrid/AWS SES/etc
        // emailService.sendVerificationEmail(email, code);
        
        return code; // Return for testing/development
    }
    
    /**
     * Verify email with code
     * @param email User's email
     * @param code Verification code
     * @return true if verification successful
     */
    public boolean verifyEmail(String email, String code) {
        VerificationData data = verificationCodes.get(email);
        
        if (data == null) {
            return false;
        }
        
        // Check expiry
        if (LocalDateTime.now().isAfter(data.expiryTime)) {
            verificationCodes.remove(email);
            return false;
        }
        
        // Check code match
        if (!data.code.equals(code)) {
            return false;
        }
        
        // Mark user as verified
        userRepository.findByEmail(email).ifPresent(user -> {
            user.setEmailVerified(true);
            user.setEmailVerifiedAt(LocalDateTime.now());
            userRepository.save(user);
        });
        
        verificationCodes.remove(email);
        return true;
    }
    
    /**
     * Check if user's email is verified
     * @param email User's email
     * @return true if verified
     */
    public boolean isEmailVerified(String email) {
        return userRepository.findByEmail(email)
            .map(User::getEmailVerified)
            .orElse(false);
    }
    
    /**
     * Resend verification code
     * @param email User's email
     * @return New verification code
     */
    public String resendVerificationCode(String email) {
        verificationCodes.remove(email); // Remove old code
        return generateVerificationCode(email);
    }
    
    /**
     * Inner class to store verification data
     */
    private static class VerificationData {
        String code;
        LocalDateTime expiryTime;
        
        VerificationData(String code, LocalDateTime expiryTime) {
            this.code = code;
            this.expiryTime = expiryTime;
        }
    }
}
