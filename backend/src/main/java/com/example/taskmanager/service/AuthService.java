package com.example.taskmanager.service;

import com.example.taskmanager.dto.AuthResponse;
import com.example.taskmanager.dto.AuthUserResponse;
import com.example.taskmanager.dto.LoginRequest;
import com.example.taskmanager.dto.RegisterRequest;
import com.example.taskmanager.entity.AppUser;
import com.example.taskmanager.enums.RoleName;
import com.example.taskmanager.exception.EmailAlreadyRegisteredException;
import com.example.taskmanager.exception.PasswordTooLongException;
import com.example.taskmanager.repository.AppUserRepository;
import com.example.taskmanager.repository.RoleRepository;
import com.example.taskmanager.security.AppUserDetails;
import com.example.taskmanager.security.IssuedAccessToken;
import com.example.taskmanager.security.JwtTokenService;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.util.Locale;

@Service
public class AuthService {

    private final AuthenticationManager authenticationManager;
    private final AppUserRepository appUserRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenService jwtTokenService;
    private final RevokedTokenService revokedTokenService;

    public AuthService(
        AuthenticationManager authenticationManager,
        AppUserRepository appUserRepository,
        RoleRepository roleRepository,
        PasswordEncoder passwordEncoder,
        JwtTokenService jwtTokenService,
        RevokedTokenService revokedTokenService
    ) {
        this.authenticationManager = authenticationManager;
        this.appUserRepository = appUserRepository;
        this.roleRepository = roleRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtTokenService = jwtTokenService;
        this.revokedTokenService = revokedTokenService;
    }

    @Transactional
    public AuthUserResponse register(RegisterRequest request) {
        validateBcryptPasswordLength(request.password());
        String email = normalizeEmail(request.email());
        if (appUserRepository.findByEmailIgnoreCase(email).isPresent()) {
            throw new EmailAlreadyRegisteredException();
        }

        var userRole = roleRepository.findByName(RoleName.USER)
            .orElseThrow(() -> new IllegalStateException("Default USER role is missing."));
        var user = new AppUser(
            email,
            passwordEncoder.encode(request.password()),
            request.displayName().trim()
        );
        user.addRole(userRole);

        try {
            return toUserResponse(appUserRepository.saveAndFlush(user));
        } catch (DataIntegrityViolationException exception) {
            throw new EmailAlreadyRegisteredException();
        }
    }

    public AuthResponse login(LoginRequest request) {
        validateBcryptPasswordLength(request.password());
        Authentication authentication = authenticationManager.authenticate(
            UsernamePasswordAuthenticationToken.unauthenticated(
                normalizeEmail(request.email()),
                request.password()
            )
        );
        if (!(authentication.getPrincipal() instanceof AppUserDetails userDetails)) {
            throw new IllegalStateException("Authentication returned an unsupported principal.");
        }

        IssuedAccessToken issuedToken = jwtTokenService.issue(userDetails);
        return new AuthResponse(
            issuedToken.value(),
            "Bearer",
            issuedToken.expiresAt(),
            toUserResponse(userDetails)
        );
    }

    public void logout(Jwt jwt) {
        revokedTokenService.revoke(jwt);
    }

    private void validateBcryptPasswordLength(String password) {
        if (password.getBytes(StandardCharsets.UTF_8).length > 72) {
            throw new PasswordTooLongException();
        }
    }

    private String normalizeEmail(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }

    private AuthUserResponse toUserResponse(AppUser user) {
        return new AuthUserResponse(
            user.getId(),
            user.getEmail(),
            user.getDisplayName(),
            user.getRoles().stream().map(role -> role.getName().name()).sorted().toList()
        );
    }

    private AuthUserResponse toUserResponse(AppUserDetails user) {
        return new AuthUserResponse(
            user.getId(),
            user.getUsername(),
            user.getDisplayName(),
            user.getAuthorities().stream()
                .map(authority -> authority.getAuthority().substring("ROLE_".length()))
                .sorted()
                .toList()
        );
    }
}
