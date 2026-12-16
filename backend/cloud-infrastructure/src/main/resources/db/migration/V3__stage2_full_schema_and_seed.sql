-- Stage 2 (1 -> 2): Full Prototype Parity Tables & Rich Realistic Test Data

-- Refresh seeded vehicle heartbeats so demo vehicles are immediately ONLINE
UPDATE vehicle_shadow SET last_heartbeat_at = NOW() - INTERVAL '30 seconds' WHERE vehicle_id <> 'veh_004';

CREATE TABLE marketing_campaign (
    campaign_id     VARCHAR(64) PRIMARY KEY,
    title           VARCHAR(128) NOT NULL,
    channel         VARCHAR(64) NOT NULL,
    period          VARCHAR(64) NOT NULL,
    target_audience VARCHAR(128) NOT NULL,
    reached_count   INT NOT NULL DEFAULT 0,
    converted_count INT NOT NULL DEFAULT 0,
    status          VARCHAR(32) NOT NULL DEFAULT 'RUNNING',
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE mall_product (
    product_id   VARCHAR(64) PRIMARY KEY,
    title        VARCHAR(128) NOT NULL,
    points_cost  INT NOT NULL,
    category     VARCHAR(64) NOT NULL,
    stock        INT NOT NULL DEFAULT 100,
    badge        VARCHAR(32) NOT NULL DEFAULT '热兑'
);

CREATE TABLE mall_order (
    order_id      VARCHAR(64) PRIMARY KEY,
    rider_id      VARCHAR(64) NOT NULL,
    product_id    VARCHAR(64) NOT NULL,
    product_title VARCHAR(128) NOT NULL,
    points_cost   INT NOT NULL,
    pickup_code   VARCHAR(64) NOT NULL,
    created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE digital_key (
    key_id           VARCHAR(64) PRIMARY KEY,
    vehicle_id       VARCHAR(64) NOT NULL,
    vehicle_sn       VARCHAR(64) NOT NULL,
    owner_rider_id   VARCHAR(64) NOT NULL,
    grantee_name     VARCHAR(64) NOT NULL,
    grantee_phone    VARCHAR(32),
    permission_level VARCHAR(32) NOT NULL,
    expires_at       TIMESTAMPTZ NOT NULL,
    status           VARCHAR(32) NOT NULL,
    created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    row_version      BIGINT NOT NULL DEFAULT 0
);

CREATE TABLE sdv_feature (
    feature_code       VARCHAR(64) PRIMARY KEY,
    name               VARCHAR(128) NOT NULL,
    category           VARCHAR(64) NOT NULL,
    ecu_domain         VARCHAR(64) NOT NULL,
    monthly_price      DOUBLE PRECISION NOT NULL,
    description        VARCHAR(256) NOT NULL,
    active_subscribers INT NOT NULL DEFAULT 0,
    enabled            BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE rider_subscription (
    rider_id      VARCHAR(64) NOT NULL,
    vehicle_id    VARCHAR(64),
    feature_code  VARCHAR(64) NOT NULL REFERENCES sdv_feature(feature_code),
    subscribed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (rider_id, feature_code)
);

CREATE TABLE smart_scene (
    scene_id        VARCHAR(64) PRIMARY KEY,
    rider_id        VARCHAR(64) NOT NULL,
    name            VARCHAR(128) NOT NULL,
    trigger_expr    VARCHAR(256) NOT NULL,
    action_expr     VARCHAR(256) NOT NULL,
    enabled         BOOLEAN NOT NULL DEFAULT TRUE,
    triggered_count INT NOT NULL DEFAULT 0
);

CREATE TABLE family_member (
    member_id              VARCHAR(64) PRIMARY KEY,
    owner_rider_id         VARCHAR(64) NOT NULL,
    member_name            VARCHAR(64) NOT NULL,
    relation_role          VARCHAR(32) NOT NULL,
    permission_tier        INT NOT NULL DEFAULT 3,
    max_speed_limit_kmh    INT NOT NULL DEFAULT 25,
    geofence_guard_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    sos_auto_call_enabled  BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE community_post (
    post_id     VARCHAR(64) PRIMARY KEY,
    rider_id    VARCHAR(64) NOT NULL,
    author_name VARCHAR(64) NOT NULL,
    tag         VARCHAR(64) NOT NULL,
    content     VARCHAR(512) NOT NULL,
    likes       INT NOT NULL DEFAULT 0,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE carbon_trade (
    trade_id      VARCHAR(64) PRIMARY KEY,
    rider_id      VARCHAR(64) NOT NULL,
    tons_co2      DOUBLE PRECISION NOT NULL,
    unit_price_cny DOUBLE PRECISION NOT NULL,
    total_cny     DOUBLE PRECISION NOT NULL,
    exchange_name VARCHAR(64) NOT NULL,
    status        VARCHAR(32) NOT NULL DEFAULT 'SETTLED',
    created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE rider_extension_state (
    rider_id   VARCHAR(64) PRIMARY KEY,
    state_json TEXT NOT NULL DEFAULT '{}'
);

CREATE TABLE paas_open_app (
    app_id       VARCHAR(64) PRIMARY KEY,
    app_name     VARCHAR(128) NOT NULL,
    partner_type VARCHAR(64) NOT NULL,
    app_key      VARCHAR(64) UNIQUE NOT NULL,
    app_secret   VARCHAR(128) NOT NULL,
    webhook_url  VARCHAR(256),
    daily_quota  INT NOT NULL DEFAULT 100000,
    today_calls  INT NOT NULL DEFAULT 0,
    active       BOOLEAN NOT NULL DEFAULT TRUE,
    created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    row_version  BIGINT NOT NULL DEFAULT 0
);

CREATE TABLE innovation_module_item (
    item_id      VARCHAR(64) PRIMARY KEY,
    module_key   VARCHAR(32) NOT NULL,
    payload_json TEXT NOT NULL,
    updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_innov_module ON innovation_module_item(module_key, updated_at DESC);

-- === SEED DATA ===

INSERT INTO marketing_campaign (campaign_id, title, channel, period, target_audience, reached_count, converted_count, status) VALUES
('cmp_001', '开学季 · 骑行换电月卡 5 折', 'APP Push + 短信', '08-25 ~ 09-10', '在校学生与通勤车主 (42.6万)', 12480, 3210, 'RUNNING'),
('cmp_002', '老推新 · 邀请购车各得 200 积分', '微信分享 + 小程序', '长期有效', '全部已绑车活跃车主', 8421, 1892, 'RUNNING'),
('cmp_003', '冬季暖手把 SDV 订阅首月 ¥9.9', '车机弹窗 + APP', '11-01 ~ 02-28', 'V3 Pro / T9 硬件预埋车型', 6840, 2140, 'PREHEAT');

INSERT INTO mall_product (product_id, title, points_cost, category, stock, badge) VALUES
('mp_001', '物联网智能蓝牙骑行头盔（哑光黑）', 2999, '安全装备', 86, '爆款'),
('mp_002', '电池以旧换新抵扣券 ¥200',       1200, '能源权益', 500, '超值'),
('mp_003', '双人加厚反光雨衣（IPX7级）',     899,  '骑行配件', 210, '热兑'),
('mp_004', '授权门店半年保养券 ×2 次',       1500, '维保服务', 320, '推荐');

INSERT INTO digital_key (key_id, vehicle_id, vehicle_sn, owner_rider_id, grantee_name, grantee_phone, permission_level, expires_at, status) VALUES
('dkey_001', 'veh_001', 'YD2026080012345', 'rider_001', '家人·林女士', '13900138812', 'FULL',      NOW() + INTERVAL '30 days', 'ACTIVE'),
('dkey_002', 'veh_001', 'YD2026080012345', 'rider_001', '同事·小周',   '15800136634', 'RIDE_ONLY', NOW() + INTERVAL '48 hours', 'ACTIVE');

INSERT INTO sdv_feature (feature_code, name, category, ecu_domain, monthly_price, description, active_subscribers, enabled) VALUES
('SDV_HEATED_GRIP', '冬季暖手把加热',       '舒适座舱', 'BODY_ECU',  9.9,  '3 档恒温加热，低温自动预热，随开随停', 48620, TRUE),
('SDV_SPORT_SOUND', '超跑声浪运动音效',     '个性交互', 'AUDIO_ECU', 6.9,  '随拧把开度实时合成电机运动声浪',       31240, TRUE),
('SDV_L2_ADAS',     '物联网智驾 L2+ 辅助包',  '主动安全', 'ADAS_ECU',  29.9, '毫米波雷达 BSD 盲区预警 + AEB 急刹提醒', 64180, TRUE),
('SDV_BAAS_RENT',   'BaaS 电池租约月卡',    '能源服务', 'BMS_ECU',   69.0, '每月 30 次不限站点极速换电 + V2G 分成', 92400, TRUE),
('SDV_MAAS_PLUS',   'MaaS 出行调度 Plus',   '智慧出行', 'CLOUD_AI',  19.0, 'AI 6 段多模式出行链 + 顺风优先撮合',   28450, TRUE),
('SDV_CARBON_PLUS', '碳账户自动交易 Plus',  '绿色金融', 'CLOUD_ESG', 9.0,  'CCER 碳价高点自动挂单结算 + 收益加成',  19620, TRUE);

INSERT INTO rider_subscription (rider_id, vehicle_id, feature_code) VALUES
('rider_001', 'veh_001', 'SDV_BAAS_RENT'),
('rider_001', 'veh_001', 'SDV_L2_ADAS'),
('rider_001', 'veh_001', 'SDV_HEATED_GRIP');

INSERT INTO smart_scene (scene_id, rider_id, name, trigger_expr, action_expr, enabled, triggered_count) VALUES
('scn_001', 'rider_001', '离车自动上锁与哨兵', '蓝牙断开 > 3m 且车速 = 0', '自动上锁 + 开启哨兵模式 + 推送手机通知', TRUE, 142),
('scn_002', 'rider_001', '雨天低温自动暖手',   '气温 < 10℃ 或降水概率 > 60%', '开启暖手把 2 档 + 切换湿地防滑扭矩曲线', TRUE, 28),
('scn_003', 'rider_001', '低电量推荐换电柜',   '电池 SOC < 25% 且处于通勤时段', '导航推荐沿途满电 ≥ 3 仓换电柜', TRUE, 19),
('scn_004', 'rider_001', '夜间回家自动照明',   '20:00 后驶入莘庄家庭围栏', '大灯延时 30s 伴我回家 + 推送家人已到家', TRUE, 64);

INSERT INTO family_member (member_id, owner_rider_id, member_name, relation_role, permission_tier, max_speed_limit_kmh, geofence_guard_enabled, sos_auto_call_enabled) VALUES
('fm_001', 'rider_001', '林女士（配偶）', 'SPOUSE', 5, 25, TRUE, TRUE),
('fm_002', 'rider_001', '小宇（初中生）', 'CHILD',  2, 15, TRUE, TRUE),
('fm_003', 'rider_001', '李大爷（父亲）', 'ELDER',  3, 18, TRUE, TRUE);

INSERT INTO community_post (post_id, rider_id, author_name, tag, content, likes, created_at) VALUES
('pst_001', 'rider_001', '峰行天下', '能耗挑战', 'V3 Pro 早高峰莘庄到陆家嘴 12.4km 仅耗电 12%，换电柜 30 秒满电出发太香了！', 86, NOW() - INTERVAL '3 hours'),
('pst_002', 'rider_003', '阿陈',     '安全实测', '昨晚雨天转弯毫米波雷达提前震动提醒右后方来车，直接躲过一次剐蹭！', 142, NOW() - INTERVAL '8 hours'),
('pst_003', 'rider_002', '芳芳',     '车友打卡', '周末徐汇滨江 20km 骑行打卡完成，本周减排 CO₂ 2.1kg，拿到了限定勋章！', 54, NOW() - INTERVAL '1 day');

INSERT INTO carbon_trade (trade_id, rider_id, tons_co2, unit_price_cny, total_cny, exchange_name, status, created_at) VALUES
('ct_001', 'rider_001', 0.42, 86.4, 36.29, '上海环交所 CCER', 'SETTLED', NOW() - INTERVAL '5 days'),
('ct_002', 'rider_001', 0.35, 85.8, 30.03, '北京绿交所 CCER', 'SETTLED', NOW() - INTERVAL '18 days');

INSERT INTO rider_extension_state (rider_id, state_json) VALUES
('rider_001', '{"kycVerified":true,"kycName":"李*峰","creditScore":782,"depositWaiverLimit":3000,"pdiChecked":[1,2,3,4,5,6],"adas":{"acc":true,"lcc":true,"aeb":true,"bsd":true},"climate":{"preheat":true,"rainMode":true,"tempMin":-30,"tempMax":55},"hud":{"enabled":true,"brightness":80,"navOverlay":true},"nvh":{"quietMode":true,"activeNoiseCancel":true},"helmet":{"paired":true,"model":"Cloud Helmet Pro","turnSignalSync":true,"fallSos":true},"privacy":{"ubiAuth":true,"carbonAuth":true,"trackEncrypted":true},"global":{"lang":"zh-CN","currency":"CNY","region":"CN"},"academy":{"completedLessons":["GB 17761-2024 新国标安全","雨雪路面防滑制动","电池热安全规范"],"certified":true},"v2gAutoEnabled":true,"v2gMonthlyIncome":32.6,"carbonBalanceTons":1.86,"rwaSubscribedCny":3200}');

INSERT INTO paas_open_app (app_id, app_name, partner_type, app_key, app_secret, webhook_url, daily_quota, today_calls, active) VALUES
('oapp_001', '沪联经贸经销商 SaaS',     'DEALER_SAAS',   'pk_hljm_20260801a', 'sk_demo_hljm_secret_9a8f7c', 'https://dealer-saas.example.com/webhooks/cloud', 500000, 142860, TRUE),
('oapp_002', '美团/顺丰同城配送车队',    'FLEET_API',     'pk_fleet_20260802b','sk_demo_fleet_secret_4e2d1a','https://fleet-ops.example.com/callbacks/ev',    1000000, 486210, TRUE),
('oapp_003', '众安保险 UBI 数据通道',    'INSURANCE_UBI', 'pk_ubi_20260803c',  'sk_demo_ubi_secret_7b3c9e',  'https://ubi-gateway.example.com/cloud/score',    300000,  89420, TRUE),
('oapp_004', '长三角交管新国标监管上报', 'GOV_REGULATOR', 'pk_gov_20260804d',  'sk_demo_gov_secret_1f6a5d',  'https://gov-ev-reg.example.com/v1/report',       200000,  64100, TRUE);

-- Innovation Hub Module Items (all 13 innovation + AI modules backed by PostgreSQL)
INSERT INTO innovation_module_item (item_id, module_key, payload_json) VALUES
('ai_001', 'ai', '{"vehicleId":"veh_007","vehicleSn":"YD2026051773398","riskItem":"控制器过流保护 (P19)","confidence":96.4,"daysToFailure":3,"recommendedStore":"物联网·杨浦服务点","status":"PENDING_DISPATCH"}'),
('ai_002', 'ai', '{"vehicleId":"veh_006","vehicleSn":"YD2026073012883","riskItem":"BMS 单体压差与高温衰减","confidence":94.8,"daysToFailure":5,"recommendedStore":"物联网·深圳南山旗舰店","status":"PENDING_DISPATCH"}'),
('ai_003', 'ai', '{"vehicleId":"veh_004","vehicleSn":"YD2026080099314","riskItem":"电池 SOH 跌破 70% 退役临界","confidence":92.1,"daysToFailure":7,"recommendedStore":"物联网·成都高新标准店","status":"DISPATCHED"}'),
('ai_004', 'ai', '{"vehicleId":"veh_001","vehicleSn":"YD2026080012345","riskItem":"前刹车片磨损预警（剩余 18%）","confidence":88.5,"daysToFailure":12,"recommendedStore":"物联网·莘庄旗舰店","status":"PENDING_DISPATCH"}'),

('twin_001', 'twin', '{"vehicleSn":"YD2026080012345","ecuCount":14,"healthIndex":98.2,"soh":99.6,"motorTempC":41.2,"ctrlVoltageV":49.8,"digitalThreadStage":"运营维保阶段","syncLatencyMs":18}'),
('twin_002', 'twin', '{"vehicleSn":"YD2026073012883","ecuCount":14,"healthIndex":74.5,"soh":88.2,"motorTempC":56.4,"ctrlVoltageV":48.1,"digitalThreadStage":"售后维修阶段","syncLatencyMs":22}'),
('twin_003', 'twin', '{"vehicleSn":"YD2026080011902","ecuCount":12,"healthIndex":94.8,"soh":95.4,"motorTempC":44.0,"ctrlVoltageV":61.2,"digitalThreadStage":"运营使用阶段","syncLatencyMs":16}'),

('v2x_001', 'v2x', '{"rsuCode":"RSU-SH-XZ-01","location":"上海·莘庄沪闵路路口","connectedVehicles":342,"latencyMs":12,"scene":"绿波车速引导 + 盲区碰撞预警","status":"ONLINE"}'),
('v2x_002', 'v2x', '{"rsuCode":"RSU-SH-LJZ-08","location":"上海·陆家嘴世纪大道","connectedVehicles":618,"latencyMs":14,"scene":"弱势交通参与者 VRU 协同避让","status":"ONLINE"}'),
('v2x_003', 'v2x', '{"rsuCode":"RSU-SZ-NS-05","location":"深圳·南山科苑路高新园","connectedVehicles":495,"latencyMs":11,"scene":"外卖骑手潮汐绿波通行","status":"ONLINE"}'),

('ubi_001', 'ubi', '{"policyNo":"UBI-2026-8801","riderName":"李*峰","vehicleSn":"YD2026080012345","safetyScore":94,"insurer":"众安保险","basePremium":260,"discountPct":28,"finalPremium":187.2,"status":"ACTIVE"}'),
('ubi_002', 'ubi', '{"policyNo":"UBI-2026-8802","riderName":"阿*","vehicleSn":"YD2026080011902","safetyScore":91,"insurer":"平安产险","basePremium":260,"discountPct":22,"finalPremium":202.8,"status":"ACTIVE"}'),
('ubi_003', 'ubi', '{"policyNo":"UBI-2026-8803","riderName":"军*","vehicleSn":"YD2026080099314","safetyScore":78,"insurer":"人保财险","basePremium":320,"discountPct":8,"finalPremium":294.4,"status":"ACTIVE"}'),

('carbon_001', 'carbon', '{"exchange":"上海环交所 CCER","priceCny":86.4,"changePct":"+2.4%","poolTons":18420,"status":"TRADING"}'),
('carbon_002', 'carbon', '{"exchange":"北京绿交所 CCER","priceCny":85.8,"changePct":"+1.8%","poolTons":9640,"status":"TRADING"}'),
('carbon_003', 'carbon', '{"exchange":"欧盟碳市场 EU-ETS","priceCny":512.0,"changePct":"+0.9%","poolTons":2180,"status":"TRADING"}'),

('edge_001', 'edge', '{"nodeId":"EDGE-SH-01","region":"华东·上海 MEC","gpuUtil":68,"qps":42800,"modelVersion":"CloudPHM-v3.2","latencyMs":14,"status":"HEALTHY"}'),
('edge_002', 'edge', '{"nodeId":"EDGE-SZ-02","region":"华南·深圳 MEC","gpuUtil":74,"qps":39200,"modelVersion":"CloudPHM-v3.2","latencyMs":16,"status":"HEALTHY"}'),
('edge_003', 'edge', '{"nodeId":"EDGE-CD-03","region":"西南·成都 MEC","gpuUtil":51,"qps":24600,"modelVersion":"CloudPHM-v3.1","latencyMs":19,"status":"GRAY_UPDATING"}'),

('factory_001', 'factory', '{"lineCode":"WX-LINE-02","factory":"无锡智能超级工厂 2 号线","model":"物联网 V3 Pro","dailyOutput":1860,"yieldRate":99.82,"agvOnline":42,"energyKwhPerUnit":11.4,"status":"RUNNING"}'),
('factory_002', 'factory', '{"lineCode":"WX-LINE-04","factory":"无锡智能超级工厂 4 号线","model":"物联网 S1 电自","dailyOutput":2420,"yieldRate":99.91,"agvOnline":38,"energyKwhPerUnit":8.9,"status":"RUNNING"}'),
('factory_003', 'factory', '{"lineCode":"TH-RAYONG-01","factory":"泰国罗勇府海外工厂","model":"Cloud V3 Global","dailyOutput":620,"yieldRate":99.64,"agvOnline":18,"energyKwhPerUnit":12.1,"status":"RUNNING"}'),

('data_001', 'data', '{"tableName":"dwd_vehicle_telemetry_1s","domain":"车联网时序域","dailyRows":"8.6亿/日","qualityScore":99.96,"freshness":"实时 <500ms","owner":"数据工程组"}'),
('data_002', 'data', '{"tableName":"dws_battery_soh_cohort","domain":"电池资产域","dailyRows":"38.6万/日","qualityScore":99.88,"freshness":"T+0 每小时","owner":"能源算法组"}'),
('data_003', 'data', '{"tableName":"ads_dealer_activation_kpi","domain":"渠道经营域","dailyRows":"1.2万/日","qualityScore":100.0,"freshness":"准实时 5min","owner":"商业分析组"}'),

('charge_001', 'charge', '{"pileCode":"CHG-SH-XZ-01","site":"上海莘庄光储充示范站","protocol":"OCPP 2.0.1 + ISO 15118","powerKw":7.2,"v2gEnabled":true,"solarPct":46,"status":"CHARGING"}'),
('charge_002', 'charge', '{"pileCode":"CHG-SZ-NS-09","site":"深圳南山科技园微电网","protocol":"OCPP 2.0.1 + GB/T","powerKw":11.0,"v2gEnabled":true,"solarPct":58,"status":"IDLE"}'),
('charge_003', 'charge', '{"pileCode":"CHG-CD-GX-03","site":"成都高新共享私桩群","protocol":"OCPP 2.0.1","powerKw":3.5,"v2gEnabled":false,"solarPct":22,"status":"IDLE"}'),

('human_001', 'human', '{"agentId":"DH-XIAOXING","name":"小星 · 7×24 全渠道售后客服","scene":"APP 客服 + 400 语音","sessionsToday":18420,"resolveRate":92.4,"liveStatus":"ONLINE"}'),
('human_002', 'human', '{"agentId":"DH-LIVE-01","name":"物联网超能主播 · 抖音 1 号间","scene":"7×24 无人直播带货","sessionsToday":86400,"gmvTodayCny":428600,"liveStatus":"LIVE"}'),
('human_003', 'human', '{"agentId":"DH-STORE-03","name":"旗舰店 AR 展厅导购员","scene":"线下 4S 门店大屏","sessionsToday":3120,"resolveRate":95.1,"liveStatus":"ONLINE"}'),

('compliance_001', 'compliance', '{"standard":"PIPL 个保法 + 等保 2.0 三级","scope":"车主位置轨迹与手机号加密","evidenceHash":"0x9f86d081884c7d659a2feaa0c55ad015","auditStatus":"COMPLIANT","lastVerified":"2026-12-15"}'),
('compliance_002', 'compliance', '{"standard":"欧盟新电池法 EU Battery Passport","scope":"电池全生命周期碳足迹溯源","evidenceHash":"0x4b227777d4dd1fc61c6f884f48641d02","auditStatus":"COMPLIANT","lastVerified":"2026-12-14"}'),
('compliance_003', 'compliance', '{"standard":"联邦学习保司 UBI 联合建模","scope":"数据不出域 MPC 隐私计算","evidenceHash":"0xef2d127de37b942baad06145e54b0c61","auditStatus":"COMPLIANT","lastVerified":"2026-12-15"}'),

('global_001', 'global', '{"region":"欧洲大区 (EU)","hub":"鹿特丹海外仓","currency":"EUR","languages":"EN/DE/FR/NL","compliance":"CE-RED + EU 电池护照","activeVehicles":48600,"status":"ACTIVE"}'),
('global_002', 'global', '{"region":"东南亚大区 (SEA)","hub":"雅加达/罗勇府基地","currency":"IDR/THB","languages":"ID/TH/VN/EN","compliance":"东盟型式认证","activeVehicles":124200,"status":"ACTIVE"}'),
('global_003', 'global', '{"region":"北美大区 (NA)","hub":"洛杉矶海外仓","currency":"USD","languages":"EN/ES","compliance":"UL 2849 + FCC","activeVehicles":31800,"status":"EXPANDING"}');
