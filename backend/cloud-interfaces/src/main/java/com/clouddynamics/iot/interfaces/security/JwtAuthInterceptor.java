package com.clouddynamics.iot.interfaces.security;

import com.clouddynamics.iot.common.error.DomainException;
import com.clouddynamics.iot.common.error.ErrorCode;
import com.clouddynamics.iot.domain.iam.IamRepository.AuthPrincipal;
import com.clouddynamics.iot.domain.iam.IamRepository.PrincipalType;
import com.clouddynamics.iot.domain.iam.TokenProviderPort;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.slf4j.MDC;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;

import java.util.UUID;

@Component
public class JwtAuthInterceptor implements HandlerInterceptor {
    public static final String ATTR_PRINCIPAL = "CLOUD_PRINCIPAL";
    private final TokenProviderPort tokenProvider;

    public JwtAuthInterceptor(TokenProviderPort tokenProvider) {
        this.tokenProvider = tokenProvider;
    }

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) {
        String traceId = "tr_" + UUID.randomUUID().toString().replace("-", "").substring(0, 12);
        MDC.put("traceId", traceId);
        response.setHeader("X-Trace-Id", traceId);

        if ("OPTIONS".equalsIgnoreCase(request.getMethod())) {
            return true;
        }
        String path = request.getRequestURI();
        if (path.startsWith("/api/v1/admin/auth/")
                || path.startsWith("/api/v1/app/auth/")
                || path.startsWith("/api/v1/iot/")
                || path.startsWith("/api/v1/stream/")
                || path.startsWith("/actuator")
                || path.startsWith("/swagger-ui")
                || path.startsWith("/v3/api-docs")) {
            return true;
        }

        String header = request.getHeader("Authorization");
        if (header == null || !header.startsWith("Bearer ")) {
            throw new DomainException(ErrorCode.AUTH_TOKEN_EXPIRED, "缺少 Authorization Bearer Token");
        }
        AuthPrincipal principal = tokenProvider.parseToken(header.substring(7).trim());
        if (path.startsWith("/api/v1/admin/") && principal.type() != PrincipalType.ADMIN) {
            throw new DomainException(ErrorCode.AUTH_FORBIDDEN_ROLE, "仅管理端账号可访问此接口");
        }
        if (path.startsWith("/api/v1/app/") && principal.type() != PrincipalType.RIDER) {
            throw new DomainException(ErrorCode.AUTH_FORBIDDEN_ROLE, "仅车主账号可访问此接口");
        }
        request.setAttribute(ATTR_PRINCIPAL, principal);
        MDC.put("userId", principal.principalId());
        return true;
    }

    @Override
    public void afterCompletion(HttpServletRequest request, HttpServletResponse response, Object handler, Exception ex) {
        MDC.clear();
    }

    public static AuthPrincipal requirePrincipal(HttpServletRequest req) {
        AuthPrincipal p = (AuthPrincipal) req.getAttribute(ATTR_PRINCIPAL);
        if (p == null) {
            throw new DomainException(ErrorCode.AUTH_TOKEN_EXPIRED);
        }
        return p;
    }
}
