package com.example.taskmanager.dto;

import java.util.Map;

public record ApiError(String code, String message, Map<String, String> details) {

    public ApiError {
        details = Map.copyOf(details);
    }
}
