-- CloudDynamics IoT Cloud - Stage 1 Mathematically Consistent Seed Data
-- Note: Default dev admin password for all seeded admin accounts is "Cloud@2026"
-- BCrypt hash generated with cost 10 for "Cloud@2026" will be verified/bootstrapped cleanly via PasswordSeed or standard BCrypt.

INSERT INTO sys_org (org_id, parent_org_id, name, level, region) VALUES
('org_hq', NULL, '物联网行业（总部）', 'HQ', '全国'),
('org_east', 'org_hq', '华东大区', 'REGION', '华东'),
('org_sh', 'org_east', '沪联经贸（省代）', 'DEALER', '上海'),
('org_zj', 'org_east', '浙江宏图（省代）', 'DEALER', '浙江'),
('org_south', 'org_hq', '华南大区', 'REGION', '华南'),
('org_gd', 'org_south', '粤通车业（省代）', 'DEALER', '广东'),
('org_sw', 'org_hq', '西南大区', 'REGION', '西南'),
('org_sc', 'org_sw', '蓉程商贸（省代）', 'DEALER', '四川');

INSERT INTO service_store (store_id, store_code, org_id, name, level, auth_scope, address, lat, lng, stock_count, monthly_activations, service_score, status) VALUES
('store_xz', 'ST-SH-0021', 'org_sh', '物联网·莘庄旗舰店', '旗舰店', '销售+服务+换电', '上海市闵行区沪闵公路 6088 号', 31.1118, 121.3852, 86, 142, 4.86, 'OPEN'),
('store_ja', 'ST-SH-0036', 'org_sh', '物联网·静安标准店', '标准店', '销售+服务', '上海市静安区延安中路 881 号', 31.2241, 121.4519, 42, 68, 4.72, 'OPEN'),
('store_xh', 'ST-SH-0058', 'org_sh', '物联网·徐汇标准店', '标准店', '销售+服务', '上海市徐汇区漕溪北路 558 号', 31.1920, 121.4375, 51, 74, 4.65, 'OPEN'),
('store_yp', 'ST-SH-0072', 'org_sh', '物联网·杨浦服务点', '服务点', '服务', '上海市杨浦区控江路 1677 号', 31.2784, 121.5228, 0, 0, 4.41, 'OPEN'),
('store_ns', 'ST-SZ-0203', 'org_gd', '物联网·深圳南山旗舰店', '旗舰店', '销售+服务+换电', '深圳市南山区科苑路 168 号', 22.5405, 113.9432, 64, 118, 4.79, 'OPEN'),
('store_gx', 'ST-CD-0088', 'org_sc', '物联网·成都高新标准店', '标准店', '销售+服务+换电', '成都市高新区天府五街 200 号', 30.5378, 104.0658, 39, 61, 4.62, 'OPEN');

INSERT INTO sys_role (role_code, role_name, role_type, permission_summary, data_scope, active) VALUES
('PLATFORM_ADMIN', '平台管理员', '内置', '全部模块 · 全国数据域 · 高危操作审批', 'ALL', TRUE),
('OPS_MANAGER', '运营经理', '业务', '驾驶舱/用户/活动/OTA 执行 · 全国', 'ALL', TRUE),
('CUSTOMER_SERVICE', '客服坐席', '业务', '车辆检索/监控/常规指令/工单创建 · 全国（脱敏）', 'CUSTOMER_SERVICE', TRUE),
('AFTERSALES_ENGINEER', '售后工程师', '业务', '工单处理/诊断 · 所属门店数据域', 'STORE', TRUE),
('STORE_MANAGER', '经销商店长', '渠道', '本店车辆/库存/工单/换电 · 门店数据域', 'STORE', TRUE),
('QUALITY_ANALYST', '质量分析员', '业务', '质量/电池分析 · 全国（只读）', 'ALL', TRUE),
('SECURITY_AUDITOR', '安全审计员', '内置', '全量审计日志只读 · 不可操作业务', 'AUDIT_ONLY', TRUE);

-- Password hashes use {noop} prefix fallback or standard BCrypt verified by our PasswordVerifier;
-- here we seed with standard BCrypt hash of "Cloud@2026"
INSERT INTO sys_user (user_id, username, password_hash, display_name, role_code, org_id, store_id, mfa_enabled, active, last_login_at) VALUES
('usr_admin', 'admin', '$2a$10$gdH4OqRL/qVbL5PQvuzGzOUpfTj9G8P11TqttZLweozhqUW08omoK', '王工（平台管理员）', 'PLATFORM_ADMIN', 'org_hq', NULL, TRUE, TRUE, NOW() - INTERVAL '15 minutes'),
('usr_cs1', 'zhang.m', '$2a$10$gdH4OqRL/qVbL5PQvuzGzOUpfTj9G8P11TqttZLweozhqUW08omoK', '张敏（客服坐席）', 'CUSTOMER_SERVICE', 'org_hq', NULL, TRUE, TRUE, NOW() - INTERVAL '40 minutes'),
('usr_ops1', 'zhao.o', '$2a$10$gdH4OqRL/qVbL5PQvuzGzOUpfTj9G8P11TqttZLweozhqUW08omoK', '赵工（运营经理）', 'OPS_MANAGER', 'org_hq', NULL, TRUE, TRUE, NOW() - INTERVAL '3 hours'),
('usr_eng1', 'qian.fw', '$2a$10$gdH4OqRL/qVbL5PQvuzGzOUpfTj9G8P11TqttZLweozhqUW08omoK', '钱工（杨浦店售后）', 'AFTERSALES_ENGINEER', 'org_sh', 'store_yp', FALSE, TRUE, NOW() - INTERVAL '1 hour'),
('usr_store1', 'store.xz', '$2a$10$gdH4OqRL/qVbL5PQvuzGzOUpfTj9G8P11TqttZLweozhqUW08omoK', '李店长（莘庄旗舰店）', 'STORE_MANAGER', 'org_sh', 'store_xz', TRUE, TRUE, NOW() - INTERVAL '2 hours');

INSERT INTO rider_account (rider_id, phone, nickname, vip_level, growth_points, points_balance, wallet_balance, coupon_count, register_channel, active) VALUES
('rider_001', '13800136211', '峰行天下', '金卡', 2680, 4200, 86.50, 4, '门店扫码', TRUE),
('rider_002', '13700133345', '芳芳', '银卡', 1240, 1580, 42.00, 2, 'APP 自然量', TRUE),
('rider_003', '15000138821', '阿陈', '黑卡', 4120, 8640, 198.00, 6, '门店扫码', TRUE),
('rider_004', '18900134467', '军哥', '金卡', 2310, 3100, 55.00, 3, '换电柜扫码', TRUE),
('rider_005', '13500139910', '敏敏子', '普通', 420, 620, 18.00, 1, '老客转介绍', TRUE);

INSERT INTO vehicle (vehicle_id, sn, vin, model_code, model_name, color, factory_batch, manufactured_date, plate_no, battery_sn, org_id, store_id, owner_rider_id, activated_date, warranty_expire_date, total_mileage_km, total_ride_count, lifecycle_status, tbox_model, tbox_imei, tbox_version, controller_version, dashboard_version, bms_version) VALUES
('veh_001', 'YD2026080012345', 'LVE8A2C30K9001234', 'V3PRO', '物联网 V3 Pro 冠航版', '星空灰', '2026-08-W1', '2026-07-26', '沪A·0821765', 'BT2608A01122', 'org_sh', 'store_xz', 'rider_001', '2026-08-02', '2029-08-01', 1286.4, 87, 'ACTIVE', 'TB-5A', '864123056700189', 'v5.0.7', 'v2.3.9', 'v2.4.0', 'v1.8.2'),
('veh_002', 'YD2026080012346', 'LVE8A2C30K9001235', 'S1',    '物联网 S1 新国标电自', '月光白', '2026-08-W1', '2026-07-25', '沪A·0821780', 'BT2608A01123', 'org_sh', 'store_xh', 'rider_002', '2026-08-01', '2029-07-31', 86.2,   12, 'ACTIVE', 'TB-5A', '864123056700190', 'v5.0.7', 'v2.3.9', 'v2.4.1', 'v1.8.3'),
('veh_003', 'YD2026080011902', 'LVE8A2C30K9001188', 'M2',    '物联网 M2 都市版',     '活力橙', '2026-07-W4', '2026-07-20', '粤B·9932104', 'BT2607B03108', 'org_gd', 'store_ns', 'rider_003', '2026-07-28', '2029-07-27', 342.8,  34, 'ACTIVE', 'TB-5A', '864123056700191', 'v5.0.7', 'v2.3.9', 'v2.4.0', 'v1.8.3'),
('veh_004', 'YD2026080099314', 'LVE8A2C30K9001312', 'T9',    '物联网 T9 电摩',       '曜石黑', '2026-08-W2', '2026-07-28', '川A·6612098', 'BT2608C00217', 'org_sc', 'store_gx', 'rider_004', '2026-08-05', '2029-08-04', 2108.6, 146,'ACTIVE', 'TB-5A', '864123056700192', 'v5.0.7', 'v2.4.0', 'v2.4.1', 'v1.8.3'),
('veh_005', 'YD2026080044219', 'LVE8A2C30K9001266', 'V3PRO', '物联网 V3 Pro 冠航版', '星空灰', '2026-08-W2', '2026-08-03', '沪A·0828812', 'BT2608A00891', 'org_sh', 'store_ja', 'rider_005', '2026-08-09', '2029-08-08', 45.2,   6,  'ACTIVE', 'TB-5A', '864123056700193', 'v5.0.7', 'v2.3.9', 'v2.4.0', 'v1.8.2'),
('veh_006', 'YD2026073012883', 'LVE8A2C30K9000677', 'M2',    '物联网 M2 都市版',     '湖光蓝', '2026-07-W2', '2026-07-10', '粤B·9910421', 'BT2607B02864', 'org_gd', 'store_ns', 'rider_003', '2026-07-15', '2029-07-14', 892.4,  68, 'IN_REPAIR','TB-5A','864123056700194', 'v5.0.7', 'v2.3.9', 'v2.4.0', 'v1.8.2'),
('veh_007', 'YD2026051773398', 'LVE8A2C30K8988213', 'V3PRO', '物联网 V3 Pro 冠航版', '橄榄绿', '2026-05-W3', '2026-05-15', '沪A·0798123', 'BT2605A10233', 'org_sh', 'store_yp', 'rider_002', '2026-05-20', '2029-05-19', 3286.1, 214,'IN_REPAIR','TB-5A','864123056700195', 'v5.0.7', 'v2.3.9', 'v2.4.0', 'v1.8.2'),
('veh_008', 'YD2026080123990', 'LVE8A2C30K9001422', 'S1',    '物联网 S1 新国标电自', '湖光蓝', '2026-08-W3', '2026-08-12', NULL,          'BT2608A01480', 'org_sh', 'store_xz', NULL,        NULL,         NULL,         0.0,    0,  'INACTIVE','TB-5A', '864123056700196', 'v5.0.8', 'v2.4.0', 'v2.4.0', 'v1.8.3');

INSERT INTO vehicle_shadow (vehicle_id, vehicle_sn, lat, lng, location_label, soc_percent, estimated_range_km, speed_kmh, battery_temp_c, motion_status, lock_status, power_cut, headlight_on, sentry_enabled, active_fault_code, last_heartbeat_at) VALUES
('veh_001', 'YD2026080012345', 31.1124, 121.3856, '上海市闵行区 · 莘庄商务区地下车库 B2', 76, 68, 0.0,  31.0, 'IDLE',   'LOCKED',   FALSE, FALSE, TRUE,  NULL,  NOW() - INTERVAL '1 minute'),
('veh_002', 'YD2026080012346', 31.1928, 121.4381, '上海市徐汇区 · 漕溪北路美罗城',       88, 79, 18.5, 29.0, 'RIDING', 'UNLOCKED', FALSE, FALSE, FALSE, NULL,  NOW() - INTERVAL '20 seconds'),
('veh_003', 'YD2026080011902', 22.5412, 113.9448, '深圳市南山区 · 科技园科苑路',         64, 58, 21.0, 33.0, 'RIDING', 'UNLOCKED', FALSE, FALSE, FALSE, NULL,  NOW() - INTERVAL '35 seconds'),
('veh_004', 'YD2026080099314', 30.5382, 104.0664, '成都市高新区 · 天府大道软件园',       19, 17, 0.0,  28.0, 'IDLE',   'LOCKED',   FALSE, FALSE, TRUE,  NULL,  NOW() - INTERVAL '2 hours'),
('veh_005', 'YD2026080044219', 31.2248, 121.4522, '上海市静安区 · 延安中路静安寺',       92, 83, 0.0,  27.5, 'IDLE',   'LOCKED',   FALSE, FALSE, TRUE,  NULL,  NOW() - INTERVAL '2 minutes'),
('veh_006', 'YD2026073012883', 22.5405, 113.9432, '深圳市南山区 · 物联网南山旗舰店工位',   41, 37, 0.0,  58.0, 'IDLE',   'LOCKED',   FALSE, FALSE, TRUE,  'B07', NOW() - INTERVAL '3 minutes'),
('veh_007', 'YD2026051773398', 31.2784, 121.5228, '上海市杨浦区 · 控江路服务点',         52, 47, 0.0,  35.0, 'IDLE',   'LOCKED',   FALSE, FALSE, TRUE,  'P19', NOW() - INTERVAL '4 minutes'),
('veh_008', 'YD2026080123990', 31.1118, 121.3852, '上海市闵行区 · 莘庄旗舰店展厅（待激活）', 100, 90, 0.0, 25.0, 'IDLE', 'LOCKED',   FALSE, FALSE, TRUE,  NULL,  NOW() - INTERVAL '1 minute');

INSERT INTO riding_trip (trip_id, vehicle_id, vehicle_sn, rider_id, title, start_label, end_label, started_at, ended_at, duration_minutes, distance_km, avg_speed_kmh, max_speed_kmh, start_soc, end_soc, co2_saved_kg, event_tag, points_json) VALUES
('trip_001', 'veh_001', 'YD2026080012345', 'rider_001', '通勤 · 家 → 公司', '莘庄商务区', '徐家汇商圈', NOW() - INTERVAL '1 day' + INTERVAL '8 hours', NOW() - INTERVAL '1 day' + INTERVAL '8 hours 38 minutes', 38, 12.4, 19.6, 24.8, 92, 80, 0.62, '',
 '[{"lat":31.1118,"lng":121.3852,"speedKmh":16,"socPercent":92},{"lat":31.1240,"lng":121.3940,"speedKmh":21,"socPercent":90},{"lat":31.1420,"lng":121.4060,"speedKmh":23,"socPercent":88},{"lat":31.1610,"lng":121.4190,"speedKmh":20,"socPercent":85},{"lat":31.1780,"lng":121.4290,"speedKmh":22,"socPercent":82},{"lat":31.1920,"lng":121.4375,"speedKmh":14,"socPercent":80}]'),
('trip_002', 'veh_001', 'YD2026080012345', 'rider_001', '外出 · 徐家汇 → 陆家嘴', '徐家汇商圈', '陆家嘴金融区', NOW() - INTERVAL '1 day' + INTERVAL '14 hours', NOW() - INTERVAL '1 day' + INTERVAL '14 hours 31 minutes', 31, 9.8, 18.9, 25.0, 80, 72, 0.49, '',
 '[{"lat":31.1920,"lng":121.4375,"speedKmh":18,"socPercent":80},{"lat":31.2050,"lng":121.4560,"speedKmh":22,"socPercent":78},{"lat":31.2190,"lng":121.4780,"speedKmh":24,"socPercent":75},{"lat":31.2330,"lng":121.4990,"speedKmh":16,"socPercent":72}]'),
('trip_003', 'veh_001', 'YD2026080012345', 'rider_001', '通勤 · 公司 → 家', '陆家嘴金融区', '莘庄商务区', NOW() - INTERVAL '18 hours', NOW() - INTERVAL '17 hours 25 minutes', 35, 11.6, 19.9, 26.2, 88, 76, 0.58, '超速 1 次',
 '[{"lat":31.2330,"lng":121.4990,"speedKmh":19,"socPercent":88},{"lat":31.2040,"lng":121.4620,"speedKmh":26.2,"socPercent":84},{"lat":31.1620,"lng":121.4210,"speedKmh":21,"socPercent":80},{"lat":31.1124,"lng":121.3856,"speedKmh":12,"socPercent":76}]'),
('trip_004', 'veh_001', 'YD2026080012345', 'rider_001', '夜骑 · 莘庄商圈', '莘庄商务区', '仲盛世界商城', NOW() - INTERVAL '4 hours', NOW() - INTERVAL '3 hours 42 minutes', 18, 4.6, 15.3, 21.0, 80, 76, 0.23, '',
 '[{"lat":31.1124,"lng":121.3856,"speedKmh":14,"socPercent":80},{"lat":31.1092,"lng":121.3812,"speedKmh":18,"socPercent":78},{"lat":31.1065,"lng":121.3788,"speedKmh":12,"socPercent":76}]');

INSERT INTO remote_command (command_id, vehicle_id, vehicle_sn, command_type, risk_level, idempotency_key, issuer_id, issuer_name, approval_code, status, ack_message, created_at, ack_at) VALUES
('cmd_001', 'veh_001', 'YD2026080012345', 'HONK_FIND',  'P3', 'seed-idem-001', 'usr_cs1',  '客服·张敏', NULL, 'ACK_SUCCESS', '设备 ACK 成功：鸣笛闪光 30s', NOW() - INTERVAL '25 minutes', NOW() - INTERVAL '25 minutes'),
('cmd_002', 'veh_007', 'YD2026051773398', 'READ_FAULT', 'P2', 'seed-idem-002', 'usr_cs1',  '客服·张敏', NULL, 'ACK_SUCCESS', '读取故障码成功：P19 控制器过流', NOW() - INTERVAL '45 minutes', NOW() - INTERVAL '45 minutes'),
('cmd_003', 'veh_005', 'YD2026080044219', 'OPEN_SEAT',  'P3', 'seed-idem-003', 'rider_005','车主·敏敏子', NULL, 'ACK_SUCCESS', '座桶锁已开启', NOW() - INTERVAL '65 minutes', NOW() - INTERVAL '65 minutes'),
('cmd_004', 'veh_001', 'YD2026080012345', 'LOCK',       'P3', 'seed-idem-004', 'rider_001','车主·峰行天下', NULL, 'ACK_SUCCESS', '车辆已上锁并启用哨兵模式', NOW() - INTERVAL '2 hours', NOW() - INTERVAL '2 hours');

INSERT INTO geofence (fence_id, name, fence_type, trigger_mode, center_lat, center_lng, radius_meters, polygon_json, active_window, owner_scope_label, bound_vehicle_id, bound_rider_id, enabled, alert_count_7d) VALUES
('fen_001', '莘庄家庭围栏', 'CIRCLE', 'EXIT', 31.1120, 121.3850, 1200, '[]', '全天', '个人车辆 · YD2026080012345', 'veh_001', 'rider_001', TRUE, 2),
('fen_002', '公司常驻点围栏', 'CIRCLE', 'EXIT', 31.1920, 121.4375, 800, '[]', '08:00-20:00', '个人车辆 · YD2026080012345', 'veh_001', 'rider_001', TRUE, 0),
('fen_003', '莘庄旗舰店库存区围栏', 'CIRCLE', 'MOVE_ANY', 31.1118, 121.3852, 500, '[]', '22:00-07:00', '沪联经贸·莘庄旗舰店', 'veh_008', NULL, TRUE, 0),
('fen_004', '南山科技园配送车队围栏', 'POLYGON', 'EXIT', NULL, NULL, 0, '[{"lat":22.530,"lng":113.930},{"lat":22.530,"lng":113.960},{"lat":22.555,"lng":113.960},{"lat":22.555,"lng":113.930}]', '全天', '深圳南山配送组', 'veh_003', NULL, TRUE, 5);

INSERT INTO vehicle_security_setting (vehicle_id, sentry_enabled, vibration_alert_enabled, night_boost_enabled, tow_mode_enabled, charge_protect_enabled, sensitivity_level, emergency_contact_phone) VALUES
('veh_001', TRUE, TRUE, TRUE, TRUE, TRUE, 3, '13800136634'),
('veh_002', TRUE, TRUE, FALSE, TRUE, TRUE, 3, '13700138800');

INSERT INTO vehicle_alarm (alarm_id, alarm_no, vehicle_id, vehicle_sn, rider_id, alarm_type, severity, detail, location_label, status, handler_name, linked_ticket_no, resolution_note, rider_read, occurred_at, resolved_at) VALUES
('alm_001', 'AL-20260820-001', 'veh_006', 'YD2026073012883', 'rider_003', 'BMS_OVERHEAT',    'IMPORTANT', 'BMS 高温 58.0℃，建议静置冷却后再充电', '深圳·南山 科苑路', 'DOING', '客服·张敏', 'WO-20260820-002', NULL, FALSE, NOW() - INTERVAL '18 minutes', NULL),
('alm_002', 'AL-20260820-002', 'veh_007', 'YD2026051773398', 'rider_002', 'FAULT_CODE',      'CRITICAL',  '故障码 P19 控制器过流保护', '上海·杨浦 控江路', 'WAIT',  NULL,        NULL,              NULL, FALSE, NOW() - INTERVAL '32 minutes', NULL),
('alm_003', 'AL-20260820-003', 'veh_001', 'YD2026080012345', 'rider_001', 'GEOFENCE_BREACH', 'CRITICAL',  '车辆驶出「莘庄家庭围栏」500m，请确认是否本人操作', '上海·闵行 沪闵公路', 'WAIT', NULL, NULL, NULL, FALSE, NOW() - INTERVAL '55 minutes', NULL),
('alm_004', 'AL-20260820-004', 'veh_004', 'YD2026080099314', 'rider_004', 'LOW_BATTERY',     'NORMAL',    '低电量 19%，建议尽快补能', '成都·高新区 天府大道', 'DONE',  '系统自动',  NULL, '已推送补能提醒', TRUE,  NOW() - INTERVAL '2 hours', NOW() - INTERVAL '1 hour 50 minutes'),
('alm_005', 'AL-20260820-005', 'veh_001', 'YD2026080012345', 'rider_001', 'OVERSPEED',       'IMPORTANT', '超速 26.2 km/h（超过新国标阈值）', '上海·徐汇 肇嘉浜路', 'DONE',  '系统自动',  NULL, '车速恢复正常', TRUE,  NOW() - INTERVAL '17 hours', NOW() - INTERVAL '16 hours');

INSERT INTO battery_asset (battery_id, battery_sn, spec, bound_target, soh_percent, cycle_count, full_charge_count, latest_temp_c, status) VALUES
('bat_001', 'BT2608A01122', '48V 24Ah 磷酸铁锂', 'YD2026080012345', 99.6, 87,   12,  31.0, 'NORMAL'),
('bat_002', 'BT2607B02864', '60V 20Ah 三元锂电', 'YD2026073012883', 88.2, 412,  96,  58.0, 'OVERHEAT_WARN'),
('bat_003', 'BT2605A10233', '48V 24Ah 磷酸铁锂', 'YD2026051773398', 91.4, 286,  61,  35.0, 'NORMAL'),
('bat_004', 'BT2608C00217', '72V 32Ah 磷酸铁锂', 'YD2026080099314', 68.7, 1043, 302, 28.0, 'RETIRING'),
('bat_005', 'BT2608A01123', '48V 24Ah 磷酸铁锂', 'YD2026080012346', 98.9, 24,   4,   29.0, 'NORMAL'),
('bat_006', 'BT2607B03108', '60V 20Ah 三元锂电', 'YD2026080011902', 95.4, 118,  28,  33.0, 'NORMAL'),
('bat_007', 'BT2608A01480', '48V 24Ah 磷酸铁锂', 'YD2026080123990', 100.0, 0,   0,   25.0, 'IN_STOCK'),
('bat_008', 'SW2608X09221', '48V 24Ah 换电专供', '柜机 SH-MH-0042',  97.2, 165,  44,  30.0, 'NORMAL');

INSERT INTO swap_cabinet (cabinet_id, cabinet_code, site_name, city, lat, lng, total_slots, empty_slots, full_slots, today_swap_count, status, operator_name) VALUES
('cab_001', 'SH-MH-0042', '莘庄商务区南门换电柜', '上海', 31.1102, 121.3865, 12, 2, 9,  94,  'ONLINE', '物联网自营'),
('cab_002', 'SH-PD-0187', '张江路地铁站 A 口换电柜', '上海', 31.2060, 121.6012, 12, 3, 7,  68,  'FAULT',  '物联网自营'),
('cab_003', 'SZ-NS-0203', '南山科技园科苑路换电柜', '深圳', 22.5420, 113.9460, 14, 1, 12, 122, 'ONLINE', '物联网自营'),
('cab_004', 'CD-GX-0088', '天府五街地铁口换电柜',   '成都', 30.5390, 104.0672, 10, 1, 8,  87,  'ONLINE', '合作·铁塔');

INSERT INTO swap_order (order_id, order_no, rider_id, rider_name_masked, vehicle_sn, cabinet_code, in_battery_sn, out_battery_sn, soc_delta_percent, fee_display, status, created_at) VALUES
('swo_001', 'SW202608200941', 'rider_001', '李*峰', 'YD2026080012345', 'SH-MH-0042', 'SW2608X09221', 'BT2608A01122', 61, '套餐·月卡 1/30', 'COMPLETED', NOW() - INTERVAL '3 hours'),
('swo_002', 'SW202608200938', 'rider_003', '阿*',   'YD2026080011902', 'SZ-NS-0203', 'SW2608X00317', 'BT2607B03108', 54, '¥4.50',          'COMPLETED', NOW() - INTERVAL '4 hours'),
('swo_003', 'SW202608200933', 'rider_004', '军*',   'YD2026080099314', 'CD-GX-0088', 'SW2608X00298', 'BT2608C00217', 48, '套餐·次卡 1/10', 'COMPLETED', NOW() - INTERVAL '5 hours');

INSERT INTO firmware_package (firmware_id, file_name, target_component, target_model, version, baseline_version, file_size_display, signature_verified, release_notes, status) VALUES
('fw_001', 'dash_v3pro_2.4.1.bin', 'DASHBOARD',  '物联网 V3 Pro 冠航版', 'v2.4.1', 'v2.4.0', '2.4 MB', TRUE,  '新增骑行报告导出；修复低温电量跳变', 'GRAY_RELEASING'),
('fw_002', 'tbox5a_5.0.8.bin',     'TBOX',       'T-Box TB-5A',        'v5.0.8', 'v5.0.7', '5.1 MB', TRUE,  '优化弱网重连；北斗/GPS 双模切换',   'GRAY_RELEASING'),
('fw_003', 'bms_l49_1.8.3.bin',    'BMS',        'BMS L49',            'v1.8.3', 'v1.8.2', '860 KB', TRUE,  '均衡策略优化，降低单体压差',         'RELEASED'),
('fw_004', 'dash_m2_2.4.1.bin',    'DASHBOARD',  '物联网 M2 都市版',     'v2.4.1', 'v2.4.0', '2.3 MB', FALSE, '待 SM2 签名审核（未签名拦截演示）',  'DRAFT');

INSERT INTO ota_campaign (campaign_id, campaign_no, firmware_id, firmware_display, target_scope, rollout_strategy, total_count, success_count, failed_count, creator_name, status) VALUES
('ota_001', 'T-20260820-01', 'fw_001', 'DASHBOARD v2.4.1', 'V3 Pro 冠航版（灰度组）', '灰度 10%→50%→100%', 100, 48, 2, '赵工（运营经理）', 'RUNNING'),
('ota_002', 'T-20260820-02', 'fw_002', 'TBOX v5.0.8',      '白名单验证车辆',          '白名单验证',        20,  6,  0, '赵工（运营经理）', 'RUNNING'),
('ota_003', 'T-20260818-07', 'fw_003', 'BMS v1.8.3',       '48V 铁锂全量',            '夜间窗口 01-05 点', 120, 120,1, '钱工（OTA 运维）', 'COMPLETED');

INSERT INTO ota_upgrade_log (campaign_id, vehicle_id, vehicle_sn, status, failure_reason) VALUES
('ota_001', 'veh_004', 'YD2026080099314', 'REJECTED', '电量不足 30% 拦截'),
('ota_001', 'veh_002', 'YD2026080012346', 'REJECTED', '车辆处于骑行中拦截'),
('ota_003', 'veh_002', 'YD2026080012346', 'SUCCESS',  NULL);

INSERT INTO service_ticket (ticket_id, ticket_no, type, vehicle_id, vehicle_sn, rider_id, description, store_id, store_name, engineer_name, linked_alarm_no, status, diagnosis_note, rating, sla_deadline, created_at, closed_at) VALUES
('tkt_001', 'WO-20260820-001', 'REPAIR',         'veh_007', 'YD2026051773398', 'rider_002', '故障码 P19 · 控制器过流保护',          'store_yp', '物联网·杨浦服务点',     '钱工', 'AL-20260820-002', 'REPAIRING',     '检测中：准备更换 V2.2 控制器', NULL, NOW() + INTERVAL '2 hours', NOW() - INTERVAL '4 hours', NULL),
('tkt_002', 'WO-20260820-002', 'WARRANTY_CLAIM', 'veh_006', 'YD2026073012883', 'rider_003', 'BMS 高温 58℃ · 电池检测换新评估',      'store_ns', '物联网·深圳南山旗舰店', '孙工', 'AL-20260820-001', 'REPAIRING',     'BMS 单体压差偏大，已申请三包换新', NULL, NOW() + INTERVAL '5 hours', NOW() - INTERVAL '1 hour', NULL),
('tkt_003', 'WO-20260820-003', 'MAINTENANCE',    'veh_005', 'YD2026080044219', 'rider_005', '1000km 首保 · 刹车片调整与胎压检测',   'store_ja', '物联网·静安标准店',     NULL,   NULL,              'WAIT_DISPATCH', NULL, NULL, NOW() + INTERVAL '20 hours', NOW() - INTERVAL '2 hours', NULL),
('tkt_004', 'WO-20260819-004', 'MAINTENANCE',    'veh_001', 'YD2026080012345', 'rider_001', '首保检测 · 全车紧固与胎压校准',        'store_xz', '物联网·莘庄旗舰店',     '周工', NULL,              'CLOSED',        '首保已完成，车况 98 分', 5, NOW() - INTERVAL '1 day', NOW() - INTERVAL '2 days', NOW() - INTERVAL '1 day');

INSERT INTO audit_log (audit_id, occurred_at, operator_name, module, action, target_object, success, high_risk, source_ip) VALUES
('aud_001', NOW() - INTERVAL '25 minutes', '张敏（客服坐席）',   '远程指令', '寻车鸣笛 (HONK_FIND)', 'YD2026080012345', TRUE, FALSE, '10.20.8.31'),
('aud_002', NOW() - INTERVAL '45 minutes', '赵工（运营经理）',   'OTA 升级', '启动灰度任务',         'T-20260820-01',   TRUE, FALSE, '10.30.4.22'),
('aud_003', NOW() - INTERVAL '1 hour',     '王工（平台管理员）', '系统设置', '配置门店数据权限域',   'STORE_SCOPE',     TRUE, TRUE,  '10.20.1.8');
