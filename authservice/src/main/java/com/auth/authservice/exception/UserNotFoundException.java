package com.auth.authservice.exception;

public class UserNotFoundException extends RuntimeException {
    public UserNotFoundException(String email) {
        super("User with email '" + email + "' not found. Please register this user first at /api/auth/register");
    }
}
