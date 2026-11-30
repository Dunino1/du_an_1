package com.example.taskmanager.dto;

import java.time.Instant;

public record AuthResponse(
    String accessToken,
    String tokenType,
    Instant expiresAt,
    AuthUserResponse user
) {
}
