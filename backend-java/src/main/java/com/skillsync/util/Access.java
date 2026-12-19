package com.skillsync.util;

import com.skillsync.security.AppUser;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.Arrays;

public final class Access {
    private Access() {}

    public static void requireRole(AppUser user, String... allowed) {
        if (user == null || Arrays.stream(allowed).noneMatch(r -> r.equals(user.role()))) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You do not have permission to perform this action");
        }
    }

    public static void requireSelfOrRole(AppUser user, Long targetId, String... allowedRoles) {
        if (user == null) throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication required");
        if (user.id().equals(targetId)) return;
        requireRole(user, allowedRoles);
    }
}
