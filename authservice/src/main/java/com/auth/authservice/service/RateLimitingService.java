package com.auth.authservice.service;

import com.auth.authservice.model.User;
import com.auth.authservice.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Service for handling rate limiting and account lockout
 * Prevents brute force attacks on authentication endpoints
 */
@Service
public class RateLimitingService {

    private final UserRepository userRepository;
    
    @Value("${rate.limit.login.max-attempts:5}")
    private int maxLoginAttempts;
    
    @Value("${rate.limit.account.lockout-minutes:30}")
    private int lockoutMinutes;
    
    // IP-based rate limiting (in-memory for now, use Redis for distributed systems)
    private final Map<String, LoginAttemptInfo> ipAttempts = new ConcurrentHashMap<>();
    
    public RateLimitingService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }
    
    /**
     * Check if an IP address is rate limited
     * @param ipAddress Client IP address
     * @return true if too many attempts from this IP
     */
    public boolean isIpRateLimited(String ipAddress) {
        LoginAttemptInfo info = ipAttempts.get(ipAddress);
        if (info == null) {
            return false;
        }
        
        // Reset if duration expired
        if (LocalDateTime.now().isAfter(info.resetTime)) {
            ipAttempts.remove(ipAddress);
            return false;
        }
        
        return info.attempts >= maxLoginAttempts;
    }
    
    /**
     * Check if a user account is locked
     * @param email User email
     * @return true if account is locked
     */
    public boolean isAccountLocked(String email) {
        User user = userRepository.findByEmail(email).orElse(null);
        if (user == null) {
            return false;
        }
        
        if (user.getAccountLockedUntil() != null && 
            LocalDateTime.now().isBefore(user.getAccountLockedUntil())) {
            return true;
        }
        
        // Auto-unlock if lockout period expired
        if (user.getAccountLockedUntil() != null && 
            LocalDateTime.now().isAfter(user.getAccountLockedUntil())) {
            user.setAccountLockedUntil(null);
            user.setFailedLoginAttempts(0);
            userRepository.save(user);
        }
        
        return false;
    }
    
    /**
     * Record a failed login attempt
     * @param email User email
     * @param ipAddress Client IP address
     */
    public void recordFailedLogin(String email, String ipAddress) {
        // Track IP attempts
        ipAttempts.compute(ipAddress, (key, info) -> {
            if (info == null || LocalDateTime.now().isAfter(info.resetTime)) {
                return new LoginAttemptInfo(1, LocalDateTime.now().plusMinutes(15));
            }
            info.attempts++;
            return info;
        });
        
        // Track user account attempts
        userRepository.findByEmail(email).ifPresent(user -> {
            int attempts = user.getFailedLoginAttempts() != null ? 
                user.getFailedLoginAttempts() + 1 : 1;
            user.setFailedLoginAttempts(attempts);
            
            // Lock account after max attempts
            if (attempts >= maxLoginAttempts) {
                user.setAccountLockedUntil(LocalDateTime.now().plusMinutes(lockoutMinutes));
            }
            
            userRepository.save(user);
        });
    }
    
    /**
     * Reset login attempts on successful login
     * @param email User email
     */
    public void resetFailedAttempts(String email) {
        userRepository.findByEmail(email).ifPresent(user -> {
            user.setFailedLoginAttempts(0);
            user.setAccountLockedUntil(null);
            userRepository.save(user);
        });
    }
    
    /**
     * Reset IP rate limit (for testing or admin actions)
     * @param ipAddress Client IP address
     */
    public void resetIpLimit(String ipAddress) {
        ipAttempts.remove(ipAddress);
    }
    
    /**
     * Get remaining attempts for an IP
     * @param ipAddress Client IP address
     * @return Number of attempts remaining
     */
    public int getRemainingAttempts(String ipAddress) {
        LoginAttemptInfo info = ipAttempts.get(ipAddress);
        if (info == null || LocalDateTime.now().isAfter(info.resetTime)) {
            return maxLoginAttempts;
        }
        return Math.max(0, maxLoginAttempts - info.attempts);
    }
    
    /**
     * Inner class to track login attempts
     */
    private static class LoginAttemptInfo {
        int attempts;
        LocalDateTime resetTime;
        
        LoginAttemptInfo(int attempts, LocalDateTime resetTime) {
            this.attempts = attempts;
            this.resetTime = resetTime;
        }
    }
}
