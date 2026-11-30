CREATE TABLE revoked_tokens (
    jti VARCHAR(36) NOT NULL,
    expires_at DATETIME2(6) NOT NULL,
    revoked_at DATETIME2(6) NOT NULL,
    CONSTRAINT pk_revoked_tokens PRIMARY KEY (jti)
);

CREATE INDEX idx_revoked_tokens_expires_at ON revoked_tokens (expires_at);
