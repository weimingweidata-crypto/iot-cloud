package com.polardynamics.iot.common.util;

public final class PrivacyMasker {
    private PrivacyMasker() {}

    public static String maskPhone(String phone) {
        if (phone == null || phone.isBlank()) {
            return "—";
        }
        String digits = phone.trim();
        if (digits.length() < 7) {
            return "****";
        }
        return digits.substring(0, 3) + "****" + digits.substring(digits.length() - 4);
    }

    public static String maskName(String name) {
        if (name == null || name.isBlank()) {
            return "—";
        }
        String trimmed = name.trim();
        if (trimmed.length() == 1) {
            return "*";
        }
        if (trimmed.length() == 2) {
            return trimmed.charAt(0) + "*";
        }
        return trimmed.charAt(0) + "*" + trimmed.charAt(trimmed.length() - 1);
    }
}
