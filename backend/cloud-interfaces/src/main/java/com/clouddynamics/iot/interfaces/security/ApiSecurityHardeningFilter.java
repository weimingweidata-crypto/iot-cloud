package com.clouddynamics.iot.interfaces.security;

import jakarta.servlet.*;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;

/**
 * Stage 2 Engineering Hardening:
 * - Security response headers (X-Content-Type-Options, X-Frame-Options, Referrer-Policy)
 * - Sliding-minute per-IP rate limiting (generous 600 req/min so UI & smoke tests never trip, protects against abuse)
 */
@Component
@Order(Ordered.HIGHEST_PRECEDENCE)
public class ApiSecurityHardeningFilter implements Filter {
    private static final int MAX_REQ_PER_MINUTE = 600;
    private final Map<String, WindowCounter> counters = new ConcurrentHashMap<>();

    private record WindowCounter(long minuteBucket, AtomicInteger count) {}

    @Override
    public void doFilter(ServletRequest request, ServletResponse response, FilterChain chain)
            throws IOException, ServletException {
        HttpServletRequest req = (HttpServletRequest) request;
        HttpServletResponse res = (HttpServletResponse) response;

        res.setHeader("X-Content-Type-Options", "nosniff");
        res.setHeader("X-Frame-Options", "SAMEORIGIN");
        res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");

        if (!"OPTIONS".equalsIgnoreCase(req.getMethod()) && req.getRequestURI().startsWith("/api/")) {
            long bucket = System.currentTimeMillis() / 60000L;
            String key = req.getRemoteAddr();
            WindowCounter current = counters.compute(key, (k, existing) -> {
                if (existing == null || existing.minuteBucket() != bucket) {
                    return new WindowCounter(bucket, new AtomicInteger(1));
                }
                existing.count().incrementAndGet();
                return existing;
            });
            res.setHeader("X-RateLimit-Limit", String.valueOf(MAX_REQ_PER_MINUTE));
            res.setHeader("X-RateLimit-Remaining", String.valueOf(Math.max(0, MAX_REQ_PER_MINUTE - current.count().get())));
            if (current.count().get() > MAX_REQ_PER_MINUTE) {
                res.setStatus(429);
                res.setContentType("application/json;charset=UTF-8");
                res.getWriter().write("{\"code\":\"RATE_LIMIT_EXCEEDED\",\"message\":\"请求过于频繁，请稍后重试\"}");
                return;
            }
        }
        chain.doFilter(request, response);
    }
}
