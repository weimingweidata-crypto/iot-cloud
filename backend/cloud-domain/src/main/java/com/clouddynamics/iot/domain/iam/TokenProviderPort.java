package com.clouddynamics.iot.domain.iam;

public interface TokenProviderPort {
    String generateToken(IamRepository.AuthPrincipal principal);
    String generateRefreshToken(IamRepository.AuthPrincipal principal);
    IamRepository.AuthPrincipal parseToken(String token);
    IamRepository.AuthPrincipal parseRefreshToken(String refreshToken);
}
