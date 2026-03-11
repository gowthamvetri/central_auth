package com.auth.authservice.exception;

public class UserAlreadyAssociatedException extends RuntimeException {
    public UserAlreadyAssociatedException(String email, String clientName) {
        super("User '" + email + "' is already associated with application '" + clientName + "'");
    }
}
