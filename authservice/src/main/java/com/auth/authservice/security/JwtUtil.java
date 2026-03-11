package com.auth.authservice.security;

import io.jsonwebtoken.*;
import io.jsonwebtoken.security.Keys;
import org.springframework.stereotype.Component;

import java.nio.charset.StandardCharsets;
import java.security.Key;
import java.util.Date;

@Component
public class JwtUtil {

    private final Key key;
    private final long expirationTime;
    private final long refreshExpirationTime;

    /**
     * Constructor that reads JWT configuration from application.properties
     * This ensures the secret key persists across server restarts.
     */
    public JwtUtil(
            @org.springframework.beans.factory.annotation.Value("${jwt.secret}") String secretKey,
            @org.springframework.beans.factory.annotation.Value("${jwt.expiration:900000}") long expiration,
            @org.springframework.beans.factory.annotation.Value("${jwt.refresh-expiration:604800000}") long refreshExpiration
    ) {
        // Validate secret key length (must be at least 256 bits for HS256)
        if (secretKey.length() < 32) {
            throw new IllegalArgumentException("JWT secret must be at least 32 characters long for HS256");
        }
        this.key = Keys.hmacShaKeyFor(secretKey.getBytes(StandardCharsets.UTF_8));
        this.expirationTime = expiration;
        this.refreshExpirationTime = refreshExpiration;
    }

    /* ================= TOKEN CREATION ================= */

    /**
     * Generate application-scoped JWT token
     * @param email User's email
     * @param role User's role in the specific application
     * @param clientId Application identifier for token scope
     * @return JWT token
     */
    public String generateToken(String email, String role, String clientId) {
        return Jwts.builder()
                .setSubject(email)
                .claim("role", role)
                .claim("clientId", clientId) // Application-specific scope
                .setIssuedAt(new Date())
                .setExpiration(new Date(System.currentTimeMillis() + expirationTime))
                .signWith(key, SignatureAlgorithm.HS256)
                .compact();
    }
    
    /**
     * Generate refresh token
     */
    public String generateRefreshToken(String email) {
        return Jwts.builder()
                .setSubject(email)
                .setIssuedAt(new Date())
                .setExpiration(new Date(System.currentTimeMillis() + refreshExpirationTime))
                .signWith(key, SignatureAlgorithm.HS256)
                .compact();
    }

    /**
     * Generate application-scoped JWT token with custom expiry
     * @param email User's email
     * @param role User's role in the specific application
     * @param clientId Application identifier for token scope
     * @param expiryInSeconds Custom expiry time in seconds
     * @return JWT token
     */
    public String generateTokenWithCustomExpiry(String email, String role, String clientId, int expiryInSeconds) {
        long expiryMillis = expiryInSeconds * 1000L;
        return Jwts.builder()
                .setSubject(email)
                .claim("role", role)
                .claim("clientId", clientId) // Application-specific scope
                .setIssuedAt(new Date())
                .setExpiration(new Date(System.currentTimeMillis() + expiryMillis))
                .signWith(key, SignatureAlgorithm.HS256)
                .compact();
    }

    /* ================= TOKEN EXTRACTION ================= */

    public String extractEmail(String token) {
        return extractAllClaims(token).getSubject();
    }

    public String extractRole(String token) {
        return extractAllClaims(token).get("role", String.class);
    }

    public String extractClientId(String token) {
        return extractAllClaims(token).get("clientId", String.class);
    }

    /* ================= TOKEN VALIDATION ================= */

    public boolean validateToken(String token) {
        try {
            extractAllClaims(token);
            return true;
        } catch (JwtException | IllegalArgumentException e) {
            return false;
        }
    }

    public Key getKey() {
        return key;
    }

    /* ================= INTERNAL ================= */

    private Claims extractAllClaims(String token) {
        return Jwts.parserBuilder()
                .setSigningKey(key)
                .build()
                .parseClaimsJws(token)
                .getBody();
    }
}
