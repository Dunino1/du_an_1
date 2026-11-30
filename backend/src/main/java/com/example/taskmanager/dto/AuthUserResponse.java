package com.example.taskmanager.dto;

import java.util.List;

public record AuthUserResponse(Long id, String email, String displayName, List<String> roles) {
}
