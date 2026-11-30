package com.example.taskmanager.security;

import com.example.taskmanager.exception.AuthenticatedUserNotFoundException;
import com.example.taskmanager.exception.UnauthenticatedRequestException;
import com.example.taskmanager.repository.AppUserRepository;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

@Component
public class CurrentUserProvider {

    private final AppUserRepository appUserRepository;

    public CurrentUserProvider(AppUserRepository appUserRepository) {
        this.appUserRepository = appUserRepository;
    }

    public Long requireUserId() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null
            || !authentication.isAuthenticated()
            || authentication instanceof AnonymousAuthenticationToken) {
            throw new UnauthenticatedRequestException();
        }

        return appUserRepository.findByEmailIgnoreCase(authentication.getName())
            .map(user -> user.getId())
            .orElseThrow(AuthenticatedUserNotFoundException::new);
    }
}
