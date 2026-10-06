package com.pawspath.common.security;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.junit.jupiter.api.Test;

import java.nio.charset.StandardCharsets;
import java.util.Date;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class JwtUtilTest {

    private static final String SECRET = "test-secret-key-that-is-long-enough-for-hs256-signing";
    private static final String OTHER_SECRET = "another-secret-key-that-is-long-enough-for-hs256-sign";

    private final JwtUtil jwtUtil = new JwtUtil(SECRET, 60_000, 120_000);

    @Test
    void accessToken_isAccessNotRefresh() {
        String token = jwtUtil.generateAccessToken("user-1", Map.of("role", "PARENT"));

        assertThat(jwtUtil.isAccessToken(token)).isTrue();
        assertThat(jwtUtil.isRefreshToken(token)).isFalse();
        assertThat(jwtUtil.extractSubject(token)).isEqualTo("user-1");
    }

    @Test
    void refreshToken_isRefreshNotAccess() {
        String token = jwtUtil.generateRefreshToken("user-1");

        assertThat(jwtUtil.isRefreshToken(token)).isTrue();
        assertThat(jwtUtil.isAccessToken(token)).isFalse();
    }

    @Test
    void legacyTokenWithoutType_isClassifiedByRoleClaim() {
        // Tokens issued before the "typ" claim: access tokens carry "role", refresh tokens do not
        String legacyAccess = legacyToken(Map.of("role", "TEACHER"));
        String legacyRefresh = legacyToken(Map.of());

        assertThat(jwtUtil.isAccessToken(legacyAccess)).isTrue();
        assertThat(jwtUtil.isRefreshToken(legacyAccess)).isFalse();
        assertThat(jwtUtil.isRefreshToken(legacyRefresh)).isTrue();
        assertThat(jwtUtil.isAccessToken(legacyRefresh)).isFalse();
    }

    @Test
    void expiredToken_isNeitherType() {
        JwtUtil expiring = new JwtUtil(SECRET, -1_000, -1_000);

        assertThat(jwtUtil.isAccessToken(expiring.generateAccessToken("u", Map.of("role", "PARENT")))).isFalse();
        assertThat(jwtUtil.isRefreshToken(expiring.generateRefreshToken("u"))).isFalse();
    }

    @Test
    void tokenSignedWithOtherKey_isNeitherType() {
        JwtUtil other = new JwtUtil(OTHER_SECRET, 60_000, 120_000);

        assertThat(jwtUtil.isAccessToken(other.generateAccessToken("u", Map.of("role", "ADMIN")))).isFalse();
        assertThat(jwtUtil.isRefreshToken(other.generateRefreshToken("u"))).isFalse();
    }

    @Test
    void garbageToken_isNeitherType() {
        assertThat(jwtUtil.isAccessToken("not-a-jwt")).isFalse();
        assertThat(jwtUtil.isRefreshToken("")).isFalse();
    }

    @Test
    void tokensIssuedInTheSameSecond_areUnique() {
        // iat/exp have one-second precision; without a unique id two tokens could be identical,
        // so a replaced refresh token would still match the one stored for the user
        assertThat(jwtUtil.generateRefreshToken("user-1")).isNotEqualTo(jwtUtil.generateRefreshToken("user-1"));
        assertThat(jwtUtil.generateAccessToken("user-1", Map.of("role", "PARENT")))
                .isNotEqualTo(jwtUtil.generateAccessToken("user-1", Map.of("role", "PARENT")));
    }

    @Test
    void missingSecret_failsAtStartup() {
        assertThatThrownBy(() -> new JwtUtil(null, 60_000, 120_000)).isInstanceOf(IllegalStateException.class);
        assertThatThrownBy(() -> new JwtUtil("  ", 60_000, 120_000)).isInstanceOf(IllegalStateException.class);
    }

    @Test
    void shortSecret_failsAtStartup() {
        assertThatThrownBy(() -> new JwtUtil("too-short-secret", 60_000, 120_000))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("at least 32 bytes");
    }

    @Test
    void oldPublicDefaultSecret_failsAtStartup() {
        assertThatThrownBy(() -> new JwtUtil(
                "pawspath-default-secret-key-must-change-in-production-256bits", 60_000, 120_000))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("old public default");
    }

    private static String legacyToken(Map<String, Object> claims) {
        return Jwts.builder()
                .claims(claims)
                .subject("user-1")
                .issuedAt(new Date())
                .expiration(new Date(System.currentTimeMillis() + 60_000))
                .signWith(Keys.hmacShaKeyFor(SECRET.getBytes(StandardCharsets.UTF_8)))
                .compact();
    }
}
