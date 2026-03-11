package com.auth.authservice.model;

/**
 * System-level roles for authentication service access control
 * These roles control access to the authentication service itself,
 * separate from application-specific roles.
 */
public enum SystemRole {
    /**
     * Regular user - can use authentication services only
     */
    USER,
    
    /**
     * Admin - can manage applications, users, and view logs
     */
    ADMIN,
    
    /**
     * Super Admin - full system access including:
     * - Approve/register applications
     * - Grant admin privileges
     * - View all system logs
     * - System configuration
     */
    SUPER_ADMIN
}
