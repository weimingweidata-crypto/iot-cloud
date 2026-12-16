package com.polardynamics.iot.common.util;

import java.util.List;

public record PageResult<T>(
        List<T> items,
        long total,
        int page,
        int pageSize
) {
    public static <T> PageResult<T> of(List<T> items, long total, int page, int pageSize) {
        return new PageResult<>(items == null ? List.of() : List.copyOf(items), total, page, pageSize);
    }
}
