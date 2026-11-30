package com.example.taskmanager.exception;

public class InvalidSortException extends RuntimeException {

    public InvalidSortException() {
        super("Sort must use an allowed field and direction.");
    }
}
