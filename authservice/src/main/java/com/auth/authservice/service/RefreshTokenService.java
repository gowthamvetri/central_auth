package com.auth.authservice.service;

import com.auth.authservice.model.Application;
import com.auth.authservice.model.RefreshToken;
import com.auth.authservice.model.User;
import com.auth.authservice.repository.RefreshTokenRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.UUID;
import java.util.Optional;

/**
 * Service for managing client-aware refresh tokens.
 * Each refresh token is now tied to a specific user AND application.
 */
@Transactional
@Service
public class RefreshTokenService {

    private static final long REFRESH_TOKEN_DURATION_MS = 1000L * 60 * 60 * 24 * 7; // 7 days

    private final RefreshTokenRepository refreshTokenRepository;

    public RefreshTokenService(RefreshTokenRepository refreshTokenRepository) {
        this.refreshTokenRepository = refreshTokenRepository;
    }

    /* ================= CREATE ================= */

    /**
     * Create a client-scoped refresh token.
     * Token is unique per user-application combination.
     */
    public RefreshToken createRefreshToken(User user, Application application) {

        // Delete existing refresh token for this user-application pair
        refreshTokenRepository.deleteByUserAndApplication(user, application);

        RefreshToken refreshToken = RefreshToken.builder()
                .user(user)
                .application(application)
                .token(UUID.randomUUID().toString())
                .expiryDate(Instant.now().plusMillis(REFRESH_TOKEN_DURATION_MS))
                .build();

        return refreshTokenRepository.save(refreshToken);
    }

    /**
     * Create a client-scoped refresh token with custom expiry.
     */
    public RefreshToken createRefreshTokenWithCustomExpiry(User user, Application application, int expiryInSeconds) {

        // Delete existing refresh token for this user-application pair
        refreshTokenRepository.deleteByUserAndApplication(user, application);

        long expiryMillis = expiryInSeconds * 1000L;
        RefreshToken refreshToken = RefreshToken.builder()
                .user(user)
                .application(application)
                .token(UUID.randomUUID().toString())
                .expiryDate(Instant.now().plusMillis(expiryMillis))
                .build();

        return refreshTokenRepository.save(refreshToken);
    }

    /* ================= FIND ================= */

    public Optional<RefreshToken> findByToken(String token) {
        return refreshTokenRepository.findByToken(token);
    }

    /* ================= VERIFY ================= */

    public RefreshToken verifyExpiration(RefreshToken token) {

        if (token.getExpiryDate().isBefore(Instant.now())) {
            refreshTokenRepository.delete(token);
            throw new RuntimeException("Refresh token expired. Please login again.");
        }

        return token;
    }

    /**
     * Check if refresh token is valid without consuming it.
     * Used for validation checks.
     */
    public boolean isTokenValid(String token) {
        Optional<RefreshToken> refreshTokenOpt = refreshTokenRepository.findByToken(token);
        
        if (refreshTokenOpt.isEmpty()) {
            return false;
        }
        
        RefreshToken refreshToken = refreshTokenOpt.get();
        
        // Check if expired
        if (refreshToken.getExpiryDate().isBefore(Instant.now())) {
            return false;
        }
        
        return true;
    }

    /* ================= DELETE ================= */
    
    @Transactional
    public void deleteByUser(User user) {
        refreshTokenRepository.deleteByUser(user);
    }

    @Transactional
    public void deleteAllByUser(User user) {
        refreshTokenRepository.deleteByUser(user);
    }

    @Transactional
    public void deleteByUserAndApplication(User user, Application application) {
        refreshTokenRepository.deleteByUserAndApplication(user, application);
    }
}

