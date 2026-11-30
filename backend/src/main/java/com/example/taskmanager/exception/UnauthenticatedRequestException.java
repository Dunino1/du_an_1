package com.example.taskmanager.exception;

public class UnauthenticatedRequestException extends RuntimeException {

    public UnauthenticatedRequestException() {
        super("Authentication is required.");
    }
}
