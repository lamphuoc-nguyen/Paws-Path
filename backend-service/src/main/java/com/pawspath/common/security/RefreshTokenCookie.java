package com.pawspath.common.security;

import com.pawspath.features.auth.dto.AuthResponse;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import org.springframework.stereotype.Component;

import java.time.Duration;
import java.util.Arrays;
import java.util.Optional;

/**
 * The refresh token lives only in an httpOnly cookie, so page JavaScript (and any XSS) can't read it.
 * It is scoped to /api/auth: the browser sends it to /auth/refresh and /auth/logout and nowhere else.
 * SameSite=Strict keeps other sites from triggering a refresh or logout with it.
 */
@Component
public class RefreshTokenCookie {

    public static final String NAME = "pp_refresh";
    private static final String PATH = "/api/auth";

    private final Duration maxAge;
    private final boolean secure;

    public RefreshTokenCookie(
            @Value("${jwt.refresh-expiration-ms}") long refreshExpirationMs,
            @Value("${auth.refresh-cookie.secure:true}") boolean secure) {
        this.maxAge = Duration.ofMillis(refreshExpirationMs);
        this.secure = secure;
    }

    /** Puts the refresh token in the cookie and returns the response without it in the body. */
    public AuthResponse issue(HttpServletResponse response, AuthResponse auth) {
        response.addHeader(HttpHeaders.SET_COOKIE, build(auth.getRefreshToken(), maxAge).toString());
        return new AuthResponse(auth.getAccessToken(), null, auth.getUser());
    }

    public void clear(HttpServletResponse response) {
        response.addHeader(HttpHeaders.SET_COOKIE, build("", Duration.ZERO).toString());
    }

    public Optional<String> read(HttpServletRequest request) {
        Cookie[] cookies = request.getCookies();
        if (cookies == null) return Optional.empty();
        return Arrays.stream(cookies)
                .filter(c -> NAME.equals(c.getName()) && c.getValue() != null && !c.getValue().isBlank())
                .map(Cookie::getValue)
                .findFirst();
    }

    private ResponseCookie build(String value, Duration age) {
        return ResponseCookie.from(NAME, value)
                .httpOnly(true)
                .secure(secure)
                .sameSite("Strict")
                .path(PATH)
                .maxAge(age)
                .build();
    }
}
