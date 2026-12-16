package com.clouddynamics.iot.common.util;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.UUID;
import java.util.concurrent.ThreadLocalRandom;

public final class IdGenerator {
    private static final DateTimeFormatter DAY_FMT = DateTimeFormatter.ofPattern("yyyyMMdd");

    private IdGenerator() {}

    public static String uuid(String prefix) {
        return prefix + "_" + UUID.randomUUID().toString().replace("-", "");
    }

    public static String datedNo(String prefix) {
        int rand = ThreadLocalRandom.current().nextInt(100000, 999999);
        return prefix + "-" + LocalDate.now().format(DAY_FMT) + "-" + rand;
    }
}
