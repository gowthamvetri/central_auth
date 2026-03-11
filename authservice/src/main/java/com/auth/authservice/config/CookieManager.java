package com.auth.authservice.config;

import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

/**
 * PRODUCTION-READY HTTPOnly Cookie Manager for Refresh Tokens
 * 
 * Security Features:
 * 1. HTTPOnly: Prevents JavaScript access (XSS protection)
 * 2. Secure: Only transmitted over HTTPS in production
 * 3. SameSite=Strict: CSRF protection
 * 4. Domain and Path restrictions
 * 
 * Why HTTPOnly Cookies for Refresh Tokens?
 * - localStorage/sessionStorage are vulnerable to XSS attacks
 * - If attacker injects JS, they can steal tokens from localStorage
 * - HTTPOnly cookies are inaccessible to JavaScript
 * - Even if XSS exists, refresh tokens remain safe
 * 
 * Real-world impact:
 * - Without HTTPOnly: XSS = full account takeover
 * - With HTTPOnly: XSS limited to current session only
 */
@Component
public class CookieManager {

    @Value("${app.cookie.domain:}")
    private String cookieDomain;

    @Value("${app.cookie.secure:true}")
    private boolean secureCookie;

    @Value("${app.cookie.same-site:Strict}")
    private String sameSite;

    @Value("${jwt.refresh-token.expiration:604800000}")
    private long refreshTokenExpiration; // 7 days in milliseconds

    public static final String REFRESH_TOKEN_COOKIE_NAME = "refresh_token";

    /**
     * Create HTTPOnly cookie for refresh token
     * @param refreshToken The JWT refresh token
     * @param response HTTP response to add cookie to
     */
    public void addRefreshTokenCookie(String refreshToken, HttpServletResponse response) {
        Cookie cookie = new Cookie(REFRESH_TOKEN_COOKIE_NAME, refreshToken);
        
        // HTTPOnly: Prevents JavaScript access (XSS protection)
        cookie.setHttpOnly(true);
        
        // Secure: Only sent over HTTPS (set to false for local development)
        cookie.setSecure(secureCookie);
        
        // Path: Available on all authentication endpoints
        cookie.setPath("/");
        
        // Domain: Restrict to your domain
        if (cookieDomain != null && !cookieDomain.isEmpty()) {
            cookie.setDomain(cookieDomain);
        }
        
        // Max age: Same as refresh token expiration (7 days)
        cookie.setMaxAge((int) (refreshTokenExpiration / 1000));
        
        // SameSite: CSRF protection
        // Note: Servlet API doesn't support SameSite directly, set via header
        response.addCookie(cookie);
        
        // Add SameSite attribute via Set-Cookie header
        String cookieHeader = String.format(
            "%s=%s; Path=/; Max-Age=%d; HttpOnly; %s SameSite=%s",
            REFRESH_TOKEN_COOKIE_NAME,
            refreshToken,
            (int) (refreshTokenExpiration / 1000),
            secureCookie ? "Secure;" : "",
            sameSite
        );
        response.addHeader("Set-Cookie", cookieHeader);
    }

    /**
     * Clear refresh token cookie (logout)
     * @param response HTTP response
     */
    public void clearRefreshTokenCookie(HttpServletResponse response) {
        Cookie cookie = new Cookie(REFRESH_TOKEN_COOKIE_NAME, "");
        cookie.setHttpOnly(true);
        cookie.setSecure(secureCookie);
        cookie.setPath("/");
        cookie.setMaxAge(0); // Delete immediately
        
        if (cookieDomain != null && !cookieDomain.isEmpty()) {
            cookie.setDomain(cookieDomain);
        }
        
        response.addCookie(cookie);
        
        // Also clear via header
        String cookieHeader = String.format(
            "%s=; Path=/; Max-Age=0; HttpOnly; %s SameSite=%s",
            REFRESH_TOKEN_COOKIE_NAME,
            secureCookie ? "Secure;" : "",
            sameSite
        );
        response.addHeader("Set-Cookie", cookieHeader);
    }

    /**
     * Extract refresh token from cookies
     * @param cookies Array of cookies from request
     * @return Refresh token or null if not found
     */
    public String getRefreshTokenFromCookies(Cookie[] cookies) {
        if (cookies == null) {
            return null;
        }
        
        for (Cookie cookie : cookies) {
            if (REFRESH_TOKEN_COOKIE_NAME.equals(cookie.getName())) {
                return cookie.getValue();
            }
        }
        
        return null;
    }
}
