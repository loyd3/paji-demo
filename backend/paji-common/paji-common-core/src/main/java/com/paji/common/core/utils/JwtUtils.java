package com.paji.common.core.utils;

import com.paji.common.core.constant.SecurityConstants;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;
import java.util.Map;

public final class JwtUtils {

    private static final String SECRET = "paji-cloud-secret-key-ruoyi-style-demo-2026";
    private static final long EXPIRE_MS = 24 * 60 * 60 * 1000L;

    private JwtUtils() {
    }

    private static SecretKey key() {
        return Keys.hmacShaKeyFor(SECRET.getBytes(StandardCharsets.UTF_8));
    }

    public static String createToken(Long userId, String username, String role) {
        Date now = new Date();
        return Jwts.builder()
                .claims(Map.of(
                        SecurityConstants.USER_ID, userId,
                        SecurityConstants.USERNAME, username,
                        SecurityConstants.ROLE, role))
                .subject(username)
                .issuedAt(now)
                .expiration(new Date(now.getTime() + EXPIRE_MS))
                .signWith(key())
                .compact();
    }

    public static Claims parseToken(String token) {
        return Jwts.parser()
                .verifyWith(key())
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }

    public static boolean isExpired(Claims claims) {
        return claims.getExpiration().before(new Date());
    }
}
