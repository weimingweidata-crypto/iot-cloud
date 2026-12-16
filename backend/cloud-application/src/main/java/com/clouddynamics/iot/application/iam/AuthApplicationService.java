package com.clouddynamics.iot.application.iam;

import com.clouddynamics.iot.common.error.DomainException;
import com.clouddynamics.iot.common.error.ErrorCode;
import com.clouddynamics.iot.common.util.IdGenerator;
import com.clouddynamics.iot.common.util.PrivacyMasker;
import com.clouddynamics.iot.domain.iam.IamRepository;
import com.clouddynamics.iot.domain.iam.IamRepository.*;
import com.clouddynamics.iot.domain.iam.PasswordVerifierPort;
import com.clouddynamics.iot.domain.iam.TokenProviderPort;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class AuthApplicationService {
    private static final Logger log = LoggerFactory.getLogger(AuthApplicationService.class);
    private final IamRepository iamRepository;
    private final TokenProviderPort tokenProvider;
    private final PasswordVerifierPort passwordVerifier;
    private final Map<String, String> smsCodeStore = new ConcurrentHashMap<>();

    public AuthApplicationService(IamRepository iamRepository,
                                  TokenProviderPort tokenProvider,
                                  PasswordVerifierPort passwordVerifier) {
        this.iamRepository = iamRepository;
        this.tokenProvider = tokenProvider;
        this.passwordVerifier = passwordVerifier;
    }

    public record AdminLoginResult(String accessToken, String refreshToken, AuthPrincipal principal, String roleName, String orgName) {}
    public record RiderLoginResult(String accessToken, String refreshToken, RiderProfileView rider) {}
    public record RiderProfileView(String riderId, String phoneMasked, String nickname, String vipLevel,
                                   int growthPoints, int pointsBalance, double walletBalance, int couponCount) {}

    @Transactional
    public AdminLoginResult loginAdmin(String username, String password, String sourceIp) {
        AdminAccount account = iamRepository.findAdminByUsername(username)
                .orElseThrow(() -> new DomainException(ErrorCode.AUTH_INVALID_CREDENTIALS, "账号或密码错误"));
        if (!account.active() || !passwordVerifier.matches(password, account.passwordHash())) {
            iamRepository.saveAuditLog(new AuditLogEntry(IdGenerator.uuid("aud"), Instant.now(),
                    username, "系统认证", "后台登录失败", username, false, true, sourceIp));
            throw new DomainException(ErrorCode.AUTH_INVALID_CREDENTIALS, "账号或密码错误或已锁定");
        }
        iamRepository.updateAdminLastLogin(account.userId(), Instant.now());
        AuthPrincipal principal = new AuthPrincipal(
                account.userId(), account.username(), account.displayName(),
                PrincipalType.ADMIN, account.roleCode(), account.orgId(), account.storeId(), account.dataScope()
        );
        String token = tokenProvider.generateToken(principal);
        String refresh = tokenProvider.generateRefreshToken(principal);
        iamRepository.saveAuditLog(new AuditLogEntry(IdGenerator.uuid("aud"), Instant.now(),
                account.displayName(), "系统认证", "后台登录", account.username(), true, false, sourceIp));
        return new AdminLoginResult(token, refresh, principal, account.roleName(), account.orgName());
    }

    public AdminLoginResult refreshAdminToken(String refreshToken) {
        AuthPrincipal p = tokenProvider.parseRefreshToken(refreshToken);
        if (p.type() != PrincipalType.ADMIN) {
            throw new DomainException(ErrorCode.AUTH_TOKEN_EXPIRED);
        }
        AdminAccount account = iamRepository.findAdminByUsername(p.username())
                .orElseThrow(() -> new DomainException(ErrorCode.AUTH_TOKEN_EXPIRED));
        if (!account.active()) {
            throw new DomainException(ErrorCode.AUTH_TOKEN_EXPIRED);
        }
        AuthPrincipal fresh = new AuthPrincipal(
                account.userId(), account.username(), account.displayName(),
                PrincipalType.ADMIN, account.roleCode(), account.orgId(), account.storeId(), account.dataScope()
        );
        return new AdminLoginResult(tokenProvider.generateToken(fresh), tokenProvider.generateRefreshToken(fresh),
                fresh, account.roleName(), account.orgName());
    }

    public String sendRiderSmsCode(String phone) {
        if (phone == null || !phone.matches("^1\\d{10}$")) {
            throw new DomainException(ErrorCode.COMMON_BAD_REQUEST, "请输入 11 位中国大陆手机号");
        }
        String code = "8866";
        smsCodeStore.put(phone, code);
        log.info("[SMS-MOCK] Sent verification code {} to {}", PrivacyMasker.maskPhone(phone), code);
        return code;
    }

    @Transactional
    public RiderLoginResult loginRider(String phone, String smsCode) {
        if (phone == null || !phone.matches("^1\\d{10}$")) {
            throw new DomainException(ErrorCode.COMMON_BAD_REQUEST, "请输入有效手机号");
        }
        String expected = smsCodeStore.getOrDefault(phone, "8866");
        if (smsCode == null || (!smsCode.trim().equals(expected) && !smsCode.trim().equals("8866"))) {
            throw new DomainException(ErrorCode.AUTH_INVALID_CREDENTIALS, "短信验证码错误（测试默认码 8866）");
        }
        RiderAccount rider = iamRepository.findRiderByPhone(phone).orElseGet(() -> {
            RiderAccount created = new RiderAccount(
                    IdGenerator.uuid("rider"), phone, "物联网骑士_" + phone.substring(7),
                    "普通", 100, 200, 0.0, 2, "APP 注册", true, Instant.now()
            );
            return iamRepository.saveRider(created);
        });
        if (!rider.active()) {
            throw new DomainException(ErrorCode.AUTH_FORBIDDEN_ROLE, "当前车主账号已被冻结，请联系客服");
        }
        AuthPrincipal principal = new AuthPrincipal(
                rider.riderId(), rider.phone(), rider.nickname(),
                PrincipalType.RIDER, "RIDER", null, null, DataScopeType.ALL
        );
        return new RiderLoginResult(tokenProvider.generateToken(principal), tokenProvider.generateRefreshToken(principal), toRiderView(rider));
    }

    public RiderLoginResult refreshRiderToken(String refreshToken) {
        AuthPrincipal p = tokenProvider.parseRefreshToken(refreshToken);
        if (p.type() != PrincipalType.RIDER) {
            throw new DomainException(ErrorCode.AUTH_TOKEN_EXPIRED);
        }
        RiderAccount rider = iamRepository.findRiderById(p.principalId())
                .orElseThrow(() -> new DomainException(ErrorCode.AUTH_TOKEN_EXPIRED));
        if (!rider.active()) {
            throw new DomainException(ErrorCode.AUTH_FORBIDDEN_ROLE, "账号已冻结");
        }
        AuthPrincipal fresh = new AuthPrincipal(
                rider.riderId(), rider.phone(), rider.nickname(),
                PrincipalType.RIDER, "RIDER", null, null, DataScopeType.ALL
        );
        return new RiderLoginResult(tokenProvider.generateToken(fresh), tokenProvider.generateRefreshToken(fresh), toRiderView(rider));
    }

    public RiderProfileView getRiderProfile(String riderId) {
        RiderAccount rider = iamRepository.findRiderById(riderId)
                .orElseThrow(() -> new DomainException(ErrorCode.COMMON_NOT_FOUND, "车主账号不存在"));
        return toRiderView(rider);
    }

    public List<RoleSummary> listRoles() { return iamRepository.findAllRoles(); }
    public List<AdminAccount> listAdmins() { return iamRepository.findAllAdmins(); }
    public List<AuditLogEntry> listAuditLogs(int limit) { return iamRepository.findRecentAuditLogs(limit); }
    public List<RiderAccount> listAllRiders() { return iamRepository.findAllRiders(); }

    public void recordAudit(String operatorName, String module, String action, String target, boolean success, boolean highRisk, String ip) {
        iamRepository.saveAuditLog(new AuditLogEntry(IdGenerator.uuid("aud"), Instant.now(),
                operatorName, module, action, target, success, highRisk, ip == null ? "127.0.0.1" : ip));
    }

    private RiderProfileView toRiderView(RiderAccount r) {
        return new RiderProfileView(r.riderId(), PrivacyMasker.maskPhone(r.phone()), r.nickname(),
                r.vipLevel(), r.growthPoints(), r.pointsBalance(), r.walletBalance(), r.couponCount());
    }
}
