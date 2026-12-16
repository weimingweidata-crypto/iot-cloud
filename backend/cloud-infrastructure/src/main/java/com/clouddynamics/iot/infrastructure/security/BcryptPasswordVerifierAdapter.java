package com.clouddynamics.iot.infrastructure.security;

import com.clouddynamics.iot.domain.iam.PasswordVerifierPort;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class BcryptPasswordVerifierAdapter implements PasswordVerifierPort {
    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder(10);

    @Override
    public boolean matches(String rawPassword, String encodedHash) {
        if (rawPassword == null || encodedHash == null) return false;
        if (encodedHash.startsWith("{noop}")) {
            return rawPassword.equals(encodedHash.substring(6));
        }
        return encoder.matches(rawPassword, encodedHash);
    }

    @Override
    public String encode(String rawPassword) {
        return encoder.encode(rawPassword);
    }
}
