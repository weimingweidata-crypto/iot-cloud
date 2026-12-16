package com.polardynamics.iot.infrastructure.security;

import com.polardynamics.iot.common.error.DomainException;
import com.polardynamics.iot.common.error.ErrorCode;
import com.polardynamics.iot.domain.iam.IamRepository.*;
import com.polardynamics.iot.domain.iam.TokenProviderPort;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.env.Environment;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Arrays;
import java.util.Date;

@Component
public class JwtTokenProviderAdapter implements TokenProviderPort {
    private static final String DEV_FALLBACK_SECRET = "PolarDynamicsDevOnlyJwtSecretKeyChangeInProd2026!";

    private final SecretKey signingKey;
    private final long accessTtlSeconds;
    private final long refreshTtlSeconds;

    public JwtTokenProviderAdapter(
            @Value("${polar.jwt.secret:}") String configuredSecret,
            @Value("${polar.jwt.access-ttl-seconds:86400}") long accessTtlSeconds,
            @Value("${polar.jwt.refresh-ttl-seconds:2592000}") long refreshTtlSeconds,
            Environment env) {
        boolean isProd = Arrays.asList(env.getActiveProfiles()).contains("prod");
        String effective = (configuredSecret == null || configuredSecret.isBlank()) ? DEV_FALLBACK_SECRET : configuredSecret;
        if (isProd && (effective.equals(DEV_FALLBACK_SECRET) || effective.length() < 32)) {
            throw new IllegalStateException("SECURITY BLOCK: Production profile requires JWT_SECRET env var (>= 32 chars) and forbids dev fallback.");
        }
        String padded = effective.length() >= 32 ? effective : (effective + "00000000000000000000000000000000");
        this.signingKey = Keys.hmacShaKeyFor(padded.getBytes(StandardCharsets.UTF_8));
        this.accessTtlSeconds = accessTtlSeconds;
        this.refreshTtlSeconds = refreshTtlSeconds;
    }

    @Override
    public String generateToken(AuthPrincipal principal) {
        return buildJwt(principal, "access", accessTtlSeconds);
    }

    @Override
    public String generateRefreshToken(AuthPrincipal principal) {
        return buildJwt(principal, "refresh", refreshTtlSeconds);
    }

    @Override
    public AuthPrincipal parseToken(String token) {
        return parseInternal(token, "access");
    }

    @Override
    public AuthPrincipal parseRefreshToken(String refreshToken) {
        return parseInternal(refreshToken, "refresh");
    }

    private String buildJwt(AuthPrincipal principal, String tokenType, long ttlSeconds) {
        Instant now = Instant.now();
        return Jwts.builder()
                .subject(principal.principalId())
                .claim("tokenType", tokenType)
                .claim("username", principal.username())
                .claim("displayName", principal.displayName())
                .claim("type", principal.type().name())
                .claim("roleCode", principal.roleCode())
                .claim("orgId", principal.orgId())
                .claim("storeId", principal.storeId())
                .claim("dataScope", principal.dataScope() != null ? principal.dataScope().name() : DataScopeType.ALL.name())
                .issuedAt(Date.from(now))
                .expiration(Date.from(now.plusSeconds(ttlSeconds)))
                .signWith(signingKey)
                .compact();
    }

    private AuthPrincipal parseInternal(String token, String expectedType) {
        try {
            Claims claims = Jwts.parser()
                    .verifyWith(signingKey)
                    .build()
                    .parseSignedClaims(token)
                    .getPayload();
            String tokenType = claims.get("tokenType", String.class);
            if (tokenType != null && !tokenType.equals(expectedType)) {
                throw new DomainException(ErrorCode.AUTH_TOKEN_EXPIRED, "Token 类型不匹配");
            }
            return new AuthPrincipal(
                    claims.getSubject(),
                    claims.get("username", String.class),
                    claims.get("displayName", String.class),
                    PrincipalType.valueOf(claims.get("type", String.class)),
                    claims.get("roleCode", String.class),
                    claims.get("orgId", String.class),
                    claims.get("storeId", String.class),
                    DataScopeType.valueOf(claims.get("dataScope", String.class))
            );
        } catch (DomainException ex) {
            throw ex;
        } catch (JwtException | IllegalArgumentException ex) {
            throw new DomainException(ErrorCode.AUTH_TOKEN_EXPIRED, "Token 无效或已过期，请重新登录");
        }
    }
}
