package com.example.taskmanager.service;

import com.example.taskmanager.entity.RevokedToken;
import com.example.taskmanager.repository.RevokedTokenRepository;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.LocalDateTime;
import java.time.ZoneOffset;

@Service
public class RevokedTokenService {

    private final RevokedTokenRepository revokedTokenRepository;

    public RevokedTokenService(RevokedTokenRepository revokedTokenRepository) {
        this.revokedTokenRepository = revokedTokenRepository;
    }

    public boolean isRevoked(String tokenId) {
        return revokedTokenRepository.existsById(tokenId);
    }

    @Transactional
    public void revoke(Jwt jwt) {
        if (jwt.getId() == null || jwt.getExpiresAt() == null) {
            throw new IllegalStateException("A revocable access token must have an ID and expiry.");
        }

        LocalDateTime expiresAt = LocalDateTime.ofInstant(jwt.getExpiresAt(), ZoneOffset.UTC);
        revokedTokenRepository.save(new RevokedToken(jwt.getId(), expiresAt));
    }

    @Scheduled(
        initialDelayString = "${app.jwt.revocation-cleanup-initial-delay}",
        fixedDelayString = "${app.jwt.revocation-cleanup-interval}"
    )
    @Transactional
    public void removeExpiredRevocations() {
        revokedTokenRepository.deleteByExpiresAtBefore(LocalDateTime.now(Clock.systemUTC()));
    }
}
