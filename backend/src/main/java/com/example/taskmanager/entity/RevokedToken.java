package com.example.taskmanager.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;

import java.time.Clock;
import java.time.LocalDateTime;

@Entity
@Table(name = "revoked_tokens")
public class RevokedToken {

    @Id
    @Column(name = "jti", nullable = false, length = 36)
    private String id;

    @Column(name = "expires_at", nullable = false, columnDefinition = "DATETIME2(6)")
    private LocalDateTime expiresAt;

    @Column(name = "revoked_at", nullable = false, columnDefinition = "DATETIME2(6)")
    private LocalDateTime revokedAt;

    protected RevokedToken() {
    }

    public RevokedToken(String id, LocalDateTime expiresAt) {
        this.id = id;
        this.expiresAt = expiresAt;
    }

    @PrePersist
    protected void onCreate() {
        revokedAt = LocalDateTime.now(Clock.systemUTC());
    }
}
