package com.clouddynamics.iot.domain.iam;

public interface PasswordVerifierPort {
    boolean matches(String rawPassword, String encodedHash);
    String encode(String rawPassword);
}
