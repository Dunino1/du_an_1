package com.example.taskmanager.exception;

public class AuthenticatedUserNotFoundException extends RuntimeException {

    public AuthenticatedUserNotFoundException() {
        super("The authenticated account no longer exists.");
    }
}
