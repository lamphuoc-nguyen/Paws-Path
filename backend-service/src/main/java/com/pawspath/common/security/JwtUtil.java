package com.pawspath.common.security;

import io.jsonwebtoken.*;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.util.Date;
import java.util.HashMap;
import java.util.Map;

@Component
public class JwtUtil {

    private static final Logger log = LoggerFactory.getLogger(JwtUtil.class);

    // Claim phân biệt access/refresh — refresh token không được dùng làm Bearer
    private static final String TYPE_CLAIM = "typ";
    private static final String TYPE_ACCESS = "access";
    private static final String TYPE_REFRESH = "refresh";
    private static final String ROLE_CLAIM = "role";

    private final SecretKey secretKey;
    private final long expirationMs;
    private final long refreshExpirationMs;

    public JwtUtil(
            @Value("${jwt.secret}") String secret,
            @Value("${jwt.expiration-ms}") long expirationMs,
            @Value("${jwt.refresh-expiration-ms}") long refreshExpirationMs) {

        this.secretKey = Keys.hmacShaKeyFor(secret.getBytes(java.nio.charset.StandardCharsets.UTF_8));
        this.expirationMs = expirationMs;
        this.refreshExpirationMs = refreshExpirationMs;
    }

    // ── Generate access token ────────────────────────────────────────────────
    public String generateAccessToken(String email, Map<String, Object> extraClaims) {
        Map<String, Object> claims = new HashMap<>(extraClaims);
        claims.put(TYPE_CLAIM, TYPE_ACCESS);
        return buildToken(email, claims, expirationMs);
    }

    // ── Generate refresh token ───────────────────────────────────────────────
    public String generateRefreshToken(String email) {
        return buildToken(email, Map.of(TYPE_CLAIM, TYPE_REFRESH), refreshExpirationMs);
    }

    private String buildToken(String subject, Map<String, Object> claims, long expiration) {
        return Jwts.builder()
                .setClaims(claims)
                .setSubject(subject)
                .setIssuedAt(new Date())
                .setExpiration(new Date(System.currentTimeMillis() + expiration))
                .signWith(secretKey)
                .compact();
    }

    // ── Extract email ────────────────────────────────────────────────────────
    public String extractSubject(String token) {
        return parseClaims(token).getSubject();
    }

    // ── Validate token ───────────────────────────────────────────────────────
    public boolean isValid(String token) {
        try {
            parseClaims(token);
            return true;
        } catch (ExpiredJwtException e) {
            log.warn("JWT expired: {}", e.getMessage());
        } catch (JwtException e) {
            log.warn("JWT invalid: {}", e.getMessage());
        }
        return false;
    }

    // ── Token type ───────────────────────────────────────────────────────────
    // Token cũ (trước khi có claim "typ"): access token luôn mang claim "role",
    // refresh token thì không — dùng để phân loại cho tới khi token cũ hết hạn.

    /** Valid signature, not expired, and an access token. */
    public boolean isAccessToken(String token) {
        return TYPE_ACCESS.equals(tokenType(token));
    }

    /** Valid signature, not expired, and a refresh token. */
    public boolean isRefreshToken(String token) {
        return TYPE_REFRESH.equals(tokenType(token));
    }

    private String tokenType(String token) {
        try {
            Claims claims = parseClaims(token);
            String type = claims.get(TYPE_CLAIM, String.class);
            if (type != null) return type;
            return claims.get(ROLE_CLAIM) != null ? TYPE_ACCESS : TYPE_REFRESH;
        } catch (ExpiredJwtException e) {
            log.warn("JWT expired: {}", e.getMessage());
        } catch (JwtException | IllegalArgumentException e) {
            log.warn("JWT invalid: {}", e.getMessage());
        }
        return null;
    }

    public boolean isExpired(String token) {
        try {
            return parseClaims(token).getExpiration().before(new Date());
        } catch (ExpiredJwtException e) {
            return true;
        }
    }

    private Claims parseClaims(String token) {
        return Jwts.parser()
                .verifyWith(secretKey)
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }
}
