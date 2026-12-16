package com.polardynamics.iot.interfaces.common;

import com.polardynamics.iot.common.error.ErrorCode;
import org.slf4j.MDC;

import java.time.Instant;
import java.util.UUID;

public record ApiResponse<T>(
        String code,
        String message,
        T data,
        String traceId,
        Instant timestamp
) {
    public static <T> ApiResponse<T> ok(T data) {
        return new ApiResponse<>(ErrorCode.OK.code(), ErrorCode.OK.defaultMessage(), data, currentTraceId(), Instant.now());
    }

    public static <T> ApiResponse<T> error(ErrorCode errorCode, String message) {
        return new ApiResponse<>(errorCode.code(), message != null ? message : errorCode.defaultMessage(), null, currentTraceId(), Instant.now());
    }

    private static String currentTraceId() {
        String tid = MDC.get("traceId");
        return (tid != null && !tid.isBlank()) ? tid : "tr_" + UUID.randomUUID().toString().replace("-", "").substring(0, 12);
    }
}
