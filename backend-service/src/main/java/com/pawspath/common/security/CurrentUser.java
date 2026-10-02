package com.pawspath.common.security;

import com.pawspath.common.exception.AppException;
import com.pawspath.features.auth.entity.User;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.UUID;

/** Helpers for endpoints that take a user id in the path but must only act on the caller. */
public final class CurrentUser {

    private CurrentUser() {}

    public static UUID id(UserDetails principal) {
        if (!(principal instanceof User user)) {
            throw AppException.unauthorized("Authentication required");
        }
        return user.getId();
    }

    public static boolean isAdmin(UserDetails principal) {
        return principal.getAuthorities().stream().anyMatch(a -> "ROLE_ADMIN".equals(a.getAuthority()));
    }

    /** Only the user themselves may act on {@code userId}. */
    public static void requireSelf(UserDetails principal, UUID userId) {
        if (!id(principal).equals(userId)) {
            throw AppException.forbidden("You can only access your own progress");
        }
    }

    /** The user themselves, or an admin, may read {@code userId}. */
    public static void requireSelfOrAdmin(UserDetails principal, UUID userId) {
        if (!id(principal).equals(userId) && !isAdmin(principal)) {
            throw AppException.forbidden("You can only access your own progress");
        }
    }
}
