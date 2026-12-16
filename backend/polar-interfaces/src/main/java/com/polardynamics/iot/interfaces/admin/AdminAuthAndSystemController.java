package com.polardynamics.iot.interfaces.admin;

import com.polardynamics.iot.application.iam.AuthApplicationService;
import com.polardynamics.iot.interfaces.common.ApiResponse;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/admin")
public class AdminAuthAndSystemController {
    private final AuthApplicationService authService;

    public AdminAuthAndSystemController(AuthApplicationService authService) {
        this.authService = authService;
    }

    public record LoginReq(@NotBlank String username, @NotBlank String password) {}
    public record RefreshReq(@NotBlank String refreshToken) {}

    @PostMapping("/auth/login")
    public ApiResponse<AuthApplicationService.AdminLoginResult> login(@Valid @RequestBody LoginReq req, HttpServletRequest http) {
        return ApiResponse.ok(authService.loginAdmin(req.username(), req.password(), http.getRemoteAddr()));
    }

    @PostMapping("/auth/refresh")
    public ApiResponse<AuthApplicationService.AdminLoginResult> refresh(@Valid @RequestBody RefreshReq req) {
        return ApiResponse.ok(authService.refreshAdminToken(req.refreshToken()));
    }

    @GetMapping("/system/overview")
    public ApiResponse<Map<String, Object>> systemOverview() {
        return ApiResponse.ok(Map.of(
                "roles", authService.listRoles(),
                "accounts", authService.listAdmins(),
                "auditLogs", authService.listAuditLogs(50),
                "dataScopeRules", List.of(
                        Map.of("name", "全国全量域", "roles", "平台管理员 / 运营经理", "scope", "全国全部车辆、工单与配置", "masking", "默认手机号脱敏"),
                        Map.of("name", "门店数据域", "roles", "经销商店长 / 售后工程师", "scope", "仅本门店归属车辆与工单", "masking", "手机号脱敏 · 跨店不可见"),
                        Map.of("name", "客服查询域", "roles", "客服坐席", "scope", "全国车辆检索与常规指令", "masking", "手机号脱敏 · 全量操作留痕"),
                        Map.of("name", "审计只读域", "roles", "安全审计员", "scope", "全量审计日志只读", "masking", "保留来源 IP 与高危标记")
                )
        ));
    }
}
