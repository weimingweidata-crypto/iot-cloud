/* =========================================================
 * 物联网行业 CloudDynamics 用户端 APP 原型脚本
 * ========================================================= */
'use strict';

function el(id) { return document.getElementById(id); }
var __cloudLive = {
    nickname: "峰行天下",
    sn: "YD2026080012345",
    modelName: "物联网 V3 Pro 冠航版",
    soc: 76,
    rangeKm: 68,
    locationLabel: "上海市闵行区 · 莘庄商务区地下车库 B2",
    points: 4230,
    unread: 3
};
function __cloudTriggerAction(kind, payload) {
    window.dispatchEvent(new CustomEvent("cloud:app:action", { detail: { kind: kind, payload: payload } }));
}
function pToast(msg) {
    window.dispatchEvent(new CustomEvent("cloud:app:toast", { detail: msg }));
}
function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }

/* ---------------- 公共组件 ---------------- */
function sbar(light) {
    return '<div class="sbar' + (light ? ' light' : '') + '"><span>9:41</span><span class="icons">' +
        '<svg width="17" height="11" viewBox="0 0 17 11" fill="' + (light ? '#fff' : '#0f172a') + '"><rect x="0" y="7" width="3" height="4" rx="1"/><rect x="4.5" y="5" width="3" height="6" rx="1"/><rect x="9" y="2.5" width="3" height="8.5" rx="1"/><rect x="13.5" y="0" width="3" height="11" rx="1"/></svg>' +
        '<svg width="15" height="11" viewBox="0 0 15 11" fill="none" stroke="' + (light ? '#fff' : '#0f172a') + '" stroke-width="1.4"><path d="M1 4.2a9 9 0 0 1 13 0M3.4 6.8a5.6 5.6 0 0 1 8.2 0"/><circle cx="7.5" cy="9.4" r="1.1" fill="' + (light ? '#fff' : '#0f172a') + '" stroke="none"/></svg>' +
        '<svg width="25" height="12" viewBox="0 0 25 12"><rect x="0.5" y="0.5" width="20" height="11" rx="3.5" fill="none" stroke="' + (light ? 'rgba(255,255,255,.5)' : 'rgba(15,23,42,.35)') + '"/><rect x="2" y="2" width="14" height="8" rx="2" fill="' + (light ? '#fff' : '#0f172a') + '"/><path d="M22.5 4v4a2.2 2.2 0 0 0 0-4z" fill="' + (light ? 'rgba(255,255,255,.5)' : 'rgba(15,23,42,.35)') + '"/></svg>' +
        '</span></div>';
}
function navbar(title, light) {
    return '<div class="navbar' + (light ? ' light' : '') + '"><div class="back" onclick="goBack()"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M15 5l-7 7 7 7"/></svg></div><b>' + title + '</b><span class="ph"></span></div>';
}
const TABS = [
    { id: 'home', name: '首页', icon: '<path d="M4 11 12 4l8 7M6 10v10h12V10M10 20v-6h4v6"/>' },
    { id: 'riding', name: '骑行', icon: '<circle cx="6" cy="17" r="3.2"/><circle cx="18" cy="17" r="3.2"/><path d="M6 17 11 8h4l3 9M11 8 9 5h4"/>' },
    { id: 'service', name: '服务', icon: '<path d="M4 10 6 4h12l2 6M4 10h16v3H4zM6 13v7h12v-7M10 20v-4h4v4"/>' },
    { id: 'message', name: '消息', icon: '<path d="M4 5h16v11H8l-4 4zM8 9h8M8 12h5"/>' },
    { id: 'me', name: '我的', icon: '<circle cx="12" cy="8" r="3.6"/><path d="M4.5 20c0-4 3.4-6.4 7.5-6.4s7.5 2.4 7.5 6.4"/>' }
];
function tabbar(active) {
    let h = '<div class="tabbar">';
    TABS.forEach(t => {
        h += '<div class="tab' + (t.id === active ? ' on' : '') + '" onclick="gotoScr(\'' + t.id + '\',true)">' +
             '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + t.icon + '</svg>' + t.name +
             (t.id === 'message' ? '<span class="bdg">3</span>' : '') + '</div>';
    });
    return h + '</div>';
}
function miniMap(h) {
    h = h || 120;
    let s = '<div style="position:relative;height:' + h + 'px;border-radius:12px;overflow:hidden;background:#e9eef5">';
    s += '<svg viewBox="0 0 340 ' + h + '" preserveAspectRatio="xMidYMid slice" style="width:100%;height:100%">';
    s += '<rect width="340" height="' + h + '" fill="#e9eef5"/>';
    for (let y = 10; y < h - 10; y += 26) { for (let x = 10; x < 330; x += 44) { s += '<rect x="' + x + '" y="' + y + '" width="38" height="20" rx="3" fill="#dfe6ef"/>'; } }
    s += '<path d="M-10 ' + (h * 0.6) + ' Q 120 ' + (h * 0.25) + ' 200 ' + (h * 0.55) + ' T 350 ' + (h * 0.3) + '" fill="none" stroke="#bcd7ea" stroke-width="12" opacity=".8"/>';
    [0.3, 0.62].forEach(p => { s += '<line x1="0" y1="' + (h * p) + '" x2="340" y2="' + (h * p) + '" stroke="#fff" stroke-width="7"/>'; });
    s += '<polyline points="40,' + (h * 0.75) + ' 120,' + (h * 0.6) + ' 170,' + (h * 0.35) + ' 250,' + (h * 0.3) + ' 300,' + (h * 0.5) + '" fill="none" stroke="#00b07b" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<circle cx="40" cy="' + (h * 0.75) + '" r="6" fill="#16a34a" stroke="#fff" stroke-width="2.5"/><circle cx="300" cy="' + (h * 0.5) + '" r="6" fill="#ef4444" stroke="#fff" stroke-width="2.5"/></svg></div>';
    return s;
}

/* ---------------- 通用工具：card 卡片 / sbar 状态栏 / navbar 导航栏 ----------------
 * 给所有 scr*() 复用的工业级 UI 组件
 */
function card(emoji, title, value, color, onclick) {
    return '<div onclick="' + (onclick || '') + '" style="background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:11px 12px;cursor:pointer;display:flex;align-items:center;gap:10px">' +
        '<div style="width:36px;height:36px;border-radius:9px;background:' + color + '15;color:' + color + ';display:flex;align-items:center;justify-content:center;font-size:18px;flex-shrink:0">' + emoji + '</div>' +
        '<div style="flex:1;min-width:0"><div style="font-size:12px;font-weight:700;color:#0f172a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + title + '</div><div style="font-size:10.5px;color:' + color + ';font-weight:700;margin-top:1px">' + value + '</div></div>' +
        '<div style="color:#94a3b8;font-size:14px">›</div></div>';
}
function sbar(dark) {
    var t = new Date();
    var hh = String(t.getHours()).padStart(2, '0');
    var mm = String(t.getMinutes()).padStart(2, '0');
    var c = dark ? '#fff' : '#0f172a';
    return '<div style="height:44px;display:flex;align-items:center;justify-content:space-between;padding:0 22px;font-size:15px;font-weight:600;color:' + c + '"><span>' + hh + ':' + mm + '</span>' +
        '<div style="display:flex;align-items:center;gap:5px"><span style="font-size:13px">●●●●</span><svg width="18" height="11" viewBox="0 0 18 11"><path d="M1 8h2v2H1zM4 6h2v4H4zM7 4h2v6H7zM10 2h2v8h-2zM13 0h2v10h-2z" fill="' + c + '"/></svg>' +
        '<svg width="22" height="11" viewBox="0 0 22 11"><rect x="0" y="1" width="18" height="9" rx="2" fill="none" stroke="' + c + '" stroke-width="1"/><rect x="2" y="3" width="13" height="5" rx="1" fill="' + c + '"/><rect x="19" y="3" width="2" height="5" rx="1" fill="' + c + '"/></svg></div></div>';
}
function navbar(title, showBack) {
    var dark = curScr === 'control';
    var bg = dark ? 'rgba(12,22,38,.9)' : 'rgba(255,255,255,.96)';
    var fg = dark ? '#fff' : '#0f172a';
    var bd = dark ? 'rgba(255,255,255,.08)' : '#e2e8f0';
    var allowBack = showBack !== false;
    return '<div style="height:48px;display:flex;align-items:center;justify-content:space-between;padding:0 14px;background:' + bg + ';backdrop-filter:blur(10px);border-bottom:1px solid ' + bd + ';position:sticky;top:0;z-index:12">' +
        (allowBack ? '<div onclick="goBack()" title="返回" style="font-size:24px;color:' + fg + ';cursor:pointer;width:34px;height:34px;display:flex;align-items:center;justify-content:center;border-radius:10px">‹</div>' : '<div style="width:34px"></div>') +
        '<div style="font-size:16px;font-weight:700;color:' + fg + ';flex:1;text-align:center">' + title + '</div>' +
        '<div onclick="__cloudTriggerAction(\'OPEN_LAUNCHER\')" title="全部 50 项功能" style="width:34px;height:34px;display:flex;align-items:center;justify-content:center;font-size:18px;color:' + (dark ? '#94a3b8' : '#475569') + ';cursor:pointer;border-radius:10px">⋯</div></div>';
}
function tabbar(active) {
    var items = [
        { id: 'home', cap: '首页', icon: '🏠' },
        { id: 'riding', cap: '骑行', icon: '🛣' },
        { id: 'message', cap: '消息', icon: '🔔' },
        { id: 'service', cap: '服务', icon: '🛠' },
        { id: 'me', cap: '我的', icon: '👤' }
    ];
    return '<div class="cloud-sticky-tabbar" style="position:sticky;bottom:0;left:0;right:0;height:64px;background:rgba(255,255,255,.97);backdrop-filter:blur(12px);border-top:1px solid #e2e8f0;display:flex;align-items:flex-start;padding-top:7px;z-index:20;margin-top:8px">' +
        items.map(function (it) {
            var on = it.id === active;
            return '<div onclick="gotoScr(\'' + it.id + '\',true)" style="flex:1;display:flex;flex-direction:column;align-items:center;gap:1px;cursor:pointer"><div style="font-size:20px">' + it.icon + '</div><div style="font-size:9.5px;font-weight:' + (on ? '700' : '500') + ';color:' + (on ? '#2563eb' : '#94a3b8') + '">' + it.cap + '</div></div>';
        }).join('') + '</div>';
}

/* ---------------- S1 登录 ---------------- */
function scrLogin() {
    return '<div class="scr" style="background:linear-gradient(170deg,#0c1626,#12305e 55%,#0d5b46);">' + sbar(true) +
        '<div style="padding:60px 30px 0;color:#fff">' +
        '<div style="width:74px;height:74px;border-radius:22px;background:linear-gradient(135deg,#1d4ed8,#00b07b);display:flex;align-items:center;justify-content:center;margin-bottom:22px;box-shadow:0 12px 30px rgba(0,176,123,.35)">' +
        '<svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><path d="M13 2 4 14h6l-1 8 9-12h-6l1-8z"/></svg></div>' +
        '<div style="font-size:24px;font-weight:700">物联网智行</div>' +
        '<div style="font-size:13px;color:#9db4c8;margin-top:8px">让每一次骑行更智能、更安心</div>' +
        '<div style="margin-top:52px">' +
        '<div style="display:flex;align-items:center;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.16);border-radius:14px;padding:14px 16px;gap:10px">' +
        '<span style="font-size:14px;color:#cfe0ee">+86</span><input placeholder="请输入手机号" style="flex:1;background:none;border:none;outline:none;color:#fff;font-size:15px" id="cloudLoginPhone" value="13800136211"></div>' +
        '<div style="display:flex;align-items:center;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.16);border-radius:14px;padding:14px 16px;gap:10px;margin-top:14px">' +
        '<input placeholder="短信验证码" style="flex:1;background:none;border:none;outline:none;color:#fff;font-size:15px" id="cloudLoginCode" value="8866">' +
        '<span style="font-size:12px;color:#4fd6a5;border-left:1px solid rgba(255,255,255,.2);padding-left:12px">重新获取 58s</span></div>' +
        '<div class="a-btn" style="margin-top:26px" onclick="__cloudTriggerAction(\'LOGIN\',{phone:el(\'cloudLoginPhone\')?el(\'cloudLoginPhone\').value:\'13800136211\',code:el(\'cloudLoginCode\')?el(\'cloudLoginCode\').value:\'8866\'})">登 录 / 注 册</div>' +
        '<div style="display:flex;gap:34px;justify-content:center;margin-top:34px">' +
        '<div style="text-align:center"><div style="width:46px;height:46px;border-radius:50%;background:rgba(255,255,255,.12);display:flex;align-items:center;justify-content:center"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#cfe0ee" stroke-width="1.8"><path d="M8 12a4 4 0 1 0 8 0 4 4 0 0 0-8 0M12 4c4 0 7 2 8 4-1 2-4 4-8 4s-7-2-8-4c1-2 4-4 8-4"/></svg></div><span style="font-size:10.5px;color:#9db4c8;display:block;margin-top:6px">Apple 登录</span></div>' +
        '<div style="text-align:center"><div style="width:46px;height:46px;border-radius:50%;background:rgba(255,255,255,.12);display:flex;align-items:center;justify-content:center"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#cfe0ee" stroke-width="1.8"><path d="M12 3v18M8 7c0-2 8-2 8 0s-8 2-8 4 8 2 8 4-8 2-8 0"/></svg></div><span style="font-size:10.5px;color:#9db4c8;display:block;margin-top:6px">微信登录</span></div></div>' +
        '<div style="font-size:10.5px;color:#7189a0;text-align:center;margin-top:40px;line-height:1.7">登录即同意《用户协议》《隐私政策》<br>车辆位置数据将按 PIPL 规范加密存储</div>' +
        '</div></div></div>';
}

/* ---------------- S2 绑定车辆 ---------------- */
function scrBind() {
    return '<div class="scr">' + sbar() + navbar('绑定车辆') +
        '<div style="text-align:center;padding:16px 30px 0"><div style="font-size:16px;font-weight:700;color:var(--ink)">扫描车身二维码</div><div style="font-size:12px;color:var(--muted);margin-top:6px">位于前挡泥板 / 座桶内侧 · 或手动输入车架号</div></div>' +
        '<div style="margin:22px auto 0;width:230px;height:230px;position:relative;border-radius:20px;background:#0c1626;box-shadow:0 14px 34px rgba(15,23,42,.25)">' +
        '<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#33506e"><svg width="120" height="120" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1"><path d="M4 4h6M4 4v6M20 4h-6M20 4v6M4 20h6M4 20v-6M20 20h-6M20 20v-6"/><rect x="8.5" y="8.5" width="7" height="7" rx="1" fill="currentColor"/></svg></div>' +
        '<div style="position:absolute;left:14px;top:14px;width:34px;height:34px;border-left:4px solid #4fd6a5;border-top:4px solid #4fd6a5;border-radius:10px 0 0 0"></div>' +
        '<div style="position:absolute;right:14px;top:14px;width:34px;height:34px;border-right:4px solid #4fd6a5;border-top:4px solid #4fd6a5;border-radius:0 10px 0 0"></div>' +
        '<div style="position:absolute;left:14px;bottom:14px;width:34px;height:34px;border-left:4px solid #4fd6a5;border-bottom:4px solid #4fd6a5;border-radius:0 0 0 10px"></div>' +
        '<div style="position:absolute;right:14px;bottom:14px;width:34px;height:34px;border-right:4px solid #4fd6a5;border-bottom:4px solid #4fd6a5;border-radius:0 0 10px 0"></div>' +
        '<div style="position:absolute;left:0;right:0;top:50%;height:2px;background:linear-gradient(90deg,transparent,#4fd6a5,transparent);animation:none"></div></div>' +
        '<div style="display:flex;justify-content:center;margin-top:20px"><span style="font-size:12.5px;color:var(--brand-d);border-bottom:1px solid var(--brand-d);padding-bottom:2px;cursor:pointer" onclick="pToast(\'请输入 15 位车架号 / SN，将在 1 个工作日内人工核验\')">手动输入车架号（SN）</span></div>' +
        '<div class="a-card" style="margin-top:26px">' +
        '<div style="display:flex;gap:10px;align-items:flex-start;margin-bottom:12px"><span style="width:20px;height:20px;border-radius:50%;background:var(--brand-l);color:var(--brand-d);font-size:11px;display:flex;align-items:center;justify-content:center;flex-shrink:0;font-weight:700">1</span><div><b style="font-size:13px;color:var(--ink)">扫码识别车辆</b><div style="font-size:11px;color:var(--faint);margin-top:2px">自动读取 SN 与 T-Box 绑定关系</div></div></div>' +
        '<div style="display:flex;gap:10px;align-items:flex-start;margin-bottom:12px"><span style="width:20px;height:20px;border-radius:50%;background:var(--brand-l);color:var(--brand-d);font-size:11px;display:flex;align-items:center;justify-content:center;flex-shrink:0;font-weight:700">2</span><div><b style="font-size:13px;color:var(--ink)">验证购车凭证</b><div style="font-size:11px;color:var(--faint);margin-top:2px">电子发票 / 门店交付码，激活整车 3 年质保</div></div></div>' +
        '<div style="display:flex;gap:10px;align-items:flex-start"><span style="width:20px;height:20px;border-radius:50%;background:var(--brand-l);color:var(--brand-d);font-size:11px;display:flex;align-items:center;justify-content:center;flex-shrink:0;font-weight:700">3</span><div><b style="font-size:13px;color:var(--ink)">开启智能服务</b><div style="font-size:11px;color:var(--faint);margin-top:2px">绑定完成即送 30 天骑行意外险</div></div></div></div>' +
        '<div class="a-btn" onclick="pToast(\'识别成功：物联网 V3 Pro 冠航版\');setTimeout(function(){gotoScr(\'home\',true)},800)">模拟扫码成功</div>' +
        '<div style="height:30px"></div></div>';
}

/* ---------------- S3 首页 ---------------- */
function scrHome() {
    return '<div class="scr">' + sbar() +
        /* 顶栏 */
        '<div style="display:flex;align-items:center;justify-content:space-between;padding:6px 16px 8px">' +
        '<div><div style="font-size:17px;font-weight:700;color:var(--ink)">早上好，' + esc(__cloudLive.nickname) + '</div><div style="font-size:11.5px;color:var(--faint);margin-top:2px">上海 · 多云 26℃ · 适宜骑行</div></div>' +
        '<div style="display:flex;gap:8px;align-items:center"><div title="全部 50 项功能" style="height:34px;padding:0 10px;border-radius:11px;background:#0c1626;color:#7dd8b5;font-size:11.5px;font-weight:700;display:flex;align-items:center;gap:4px;cursor:pointer;box-shadow:0 2px 6px rgba(15,23,42,.15)" onclick="__cloudTriggerAction(\'OPEN_LAUNCHER\')">⊞ 全部</div><div style="width:34px;height:34px;border-radius:11px;background:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 1px 4px rgba(15,23,42,.05)" onclick="gotoScr(\'security\')"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#334155" stroke-width="1.9"><path d="M12 3 5 6v5c0 5 3.5 8 7 10 3.5-2 7-5 7-10V6zM9.5 12l2 2 3.5-4"/></svg></div>' +
        '<div style="width:34px;height:34px;border-radius:11px;background:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer;position:relative;box-shadow:0 1px 4px rgba(15,23,42,.05)" onclick="gotoScr(\'message\',true)"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#334155" stroke-width="1.9"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0"/></svg><span style="position:absolute;top:6px;right:7px;width:7px;height:7px;border-radius:50%;background:#ef4444;border:1.5px solid #fff"></span></div></div></div>' +
        /* Hero 车辆状态（创新 #1 软硬解耦 + #3 BaaS 状态条） */
        '<div class="hero">' +
        '<div class="vh"><div><div class="nm">物联网 V3 Pro 冠航版</div><div class="st"><span style="width:7px;height:7px;border-radius:50%;background:#4fd6a5;box-shadow:0 0 0 3px rgba(79,214,165,.2)"></span>' + (vehLocked ? '已上锁 · 哨兵守护中' : '已解锁 · 准备骑行') + '</div></div>' +
        '<div style="font-size:10px;color:#7dd8b5;border:1px solid rgba(79,214,165,.4);padding:3px 9px;border-radius:999px;cursor:pointer" onclick="gotoScr(\'health\')">车况 98 分</div></div>' +
        '<div class="bat">' +
        '<div class="battery-ring" style="background:conic-gradient(#00c48c 0 ' + __cloudLive.soc + '%, rgba(255,255,255,.1) ' + __cloudLive.soc + '% 100%)"><div class="in"><b>' + __cloudLive.soc + '</b><span>%</span></div></div>' +
        '<div class="km"><div><b>' + __cloudLive.rangeKm + ' km</b><span>预计可续航</span></div><div style="margin-top:10px"><b>12.4 km</b><span>今日已骑行</span></div></div>' +
        '<div style="margin-left:auto;text-align:right"><div style="font-size:10.5px;color:#8aa0b8">上次充电</div><div style="font-size:12.5px;font-weight:600;margin-top:2px">昨天 22:40</div>' +
        '<div style="font-size:10.5px;color:#8aa0b8;margin-top:10px">充电方式</div><div style="font-size:12.5px;font-weight:600;margin-top:2px">家用慢充</div></div></div>' +
        '<div class="loc"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#4fd6a5" stroke-width="2"><path d="M12 21s7-5.4 7-11a7 7 0 1 0-14 0c0 5.6 7 11 7 11z"/><circle cx="12" cy="10" r="2.6"/></svg>上海市闵行区 · 莘庄商务区地下车库 B2 · 定位更新于 3 分钟前<span style="margin-left:auto;color:#7dd8b5;font-size:11px;cursor:pointer" onclick="gotoScr(\'report\')">寻车 →</span></div>' +
        /* BaaS 状态条（创新 #3 显式化） */
        '<div style="margin-top:9px;padding:8px 11px;background:rgba(16,185,129,.12);border:1px solid rgba(16,185,129,.3);border-radius:9px;display:flex;align-items:center;gap:8px;cursor:pointer" onclick="gotoScr(\'battery\')">' +
        '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2"><path d="M12 2 3 7v6c0 4.4 3.6 8.4 9 9 5.4-.6 9-4.6 9-9V7z"/></svg>' +
        '<div style="flex:1;font-size:11px;color:#065f46"><b>BaaS 电池租约</b> · 学生套餐 69/月 · 剩 18/30 次 · SOH 96%</div>' +
        '<span style="font-size:10px;color:#10b981;font-weight:700">详情 ›</span></div></div>' +
        /* 快捷控制 */
        '<div class="quick">' +
        qBtn('#e6f7f1', '#00a870', '<rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>', '解锁', "vehLocked=false;renderScreen('home');__cloudTriggerAction('CMD','UNLOCK')") +
        qBtn('#eef4ff', '#2563eb', '<rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 7.9-.8"/>', '上锁', "vehLocked=true;renderScreen('home');__cloudTriggerAction('CMD','LOCK')") +
        qBtn('#fff7e8', '#d97706', '<path d="M11 5 6 9H3v6h3l5 4zM15.5 8.5a5 5 0 0 1 0 7M18.6 5.4a9 9 0 0 1 0 13.2"/>', '寻车鸣笛', "__cloudTriggerAction('CMD','HONK_FIND')") +
        qBtn('#f3f0ff', '#7c3aed', '<rect x="3" y="8" width="18" height="9" rx="2"/><path d="M3 12h18"/>', '座桶', "__cloudTriggerAction('CMD','OPEN_SEAT')") +
        '</div>' +
        /* ===== 六大创新升级为 11 大新基建 · 创新中心（差异化深化） ===== */
        '<div style="margin:4px 12px 12px">' +
        '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:9px">' +
        '<div style="font-size:13.5px;font-weight:700;color:var(--ink)">六大创新 · 体验中心</div>' +
        '<span style="font-size:10.5px;color:var(--faint)">遥遥领先</span></div>' +
        /* 创新 #4 安全大脑 实时状态条 */
        '<div style="background:#fff;border-radius:12px;padding:11px 13px;margin-bottom:8px;display:flex;align-items:center;gap:10px;box-shadow:0 1px 4px rgba(15,23,42,.05);cursor:pointer" onclick="gotoScr(\'security\')">' +
        '<div style="width:36px;height:36px;border-radius:11px;background:linear-gradient(135deg,#fce7f3,#fbcfe8);display:flex;align-items:center;justify-content:center;flex-shrink:0"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#be185d" stroke-width="1.8"><path d="M12 3 5 6v5c0 5 3.5 8 7 10 3.5-2 7-5 7-10V6z"/></svg></div>' +
        '<div style="flex:1"><b style="font-size:12.5px;color:var(--ink)">安全大脑 守护中</b>' +
        '<div style="display:flex;gap:8px;margin-top:3px"><span style="font-size:10px;color:#be185d;background:#fce7f3;padding:1px 6px;border-radius:999px">雷达 98.6% 在线</span><span style="font-size:10px;color:#2563eb;background:#dbeafe;padding:1px 6px;border-radius:999px">跌倒检测 已开启</span><span style="font-size:10px;color:#16a34a;background:#dcfce7;padding:1px 6px;border-radius:999px">头盔识别</span></div></div>' +
        '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="2"><path d="m9 6 6 6-6 6"/></svg></div>' +
        /* 创新 #1 SOA + 创新 #3 BaaS 双卡 */
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px">' +
        '<div style="background:linear-gradient(135deg,#fff7ed,#fef3c7);border:1px solid #fde68a;border-radius:12px;padding:11px 12px;cursor:pointer" onclick="gotoScr(\'subscribe\')">' +
        '<div style="width:28px;height:28px;border-radius:8px;background:#fff;display:flex;align-items:center;justify-content:center;margin-bottom:6px"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#d97706" stroke-width="1.8"><path d="m12 3-9 7 9 7 9-7zM12 12v9"/></svg></div>' +
        '<div style="font-size:12.5px;font-weight:700;color:#92400e">功能订阅</div>' +
        '<div style="font-size:10.5px;color:#b45309;margin-top:3px;line-height:1.5">已开通 3 项 · 12 项可升级</div></div>' +
        '<div style="background:linear-gradient(135deg,#0a1f3a,#0d5b46);border:1px solid #10b981;border-radius:12px;padding:11px 12px;cursor:pointer;position:relative;overflow:hidden" onclick="gotoScr(\'battery\')">' +
        '<div style="position:absolute;top:-15px;right:-15px;width:50px;height:50px;border-radius:50%;background:radial-gradient(circle,rgba(79,214,165,.4),transparent 70%)"></div>' +
        '<div style="width:28px;height:28px;border-radius:8px;background:rgba(255,255,255,.15);display:flex;align-items:center;justify-content:center;margin-bottom:6px"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#4fd6a5" stroke-width="1.8"><path d="M13 2 4 14h7l-1 8 10-12h-7z"/></svg></div>' +
        '<div style="font-size:12.5px;font-weight:700;color:#fff">物联网能源中心</div>' +
        '<div style="font-size:10.5px;color:#7dd8b5;margin-top:3px;line-height:1.5">本月综合能源价值 <b>¥1,286</b></div></div></div>' +
        /* 创新 #5 换电网络缩略 → 升级为 AI 智慧出行调度入口 */
        '<div style="background:linear-gradient(135deg,#0c1f3a,#1e3a8a 55%,#0d5b46);border:1px solid rgba(79,214,165,.3);border-radius:12px;padding:11px 13px;margin-bottom:8px;display:flex;align-items:center;gap:10px;box-shadow:0 1px 4px rgba(15,23,42,.05);cursor:pointer;position:relative;overflow:hidden" onclick="gotoScr(\'plan\')">' +
        '<div style="position:absolute;top:-10px;right:-10px;width:60px;height:60px;border-radius:50%;background:radial-gradient(circle,rgba(79,214,165,.3),transparent 70%)"></div>' +
        '<div style="width:36px;height:36px;border-radius:11px;background:rgba(255,255,255,.15);display:flex;align-items:center;justify-content:center;flex-shrink:0"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#4fd6a5" stroke-width="1.8"><path d="M5 11h14l-1.5-4H6.5zM6.5 11v6h11v-6M4 17h16"/><circle cx="8.5" cy="19" r="1.2"/><circle cx="15.5" cy="19" r="1.2"/></svg></div>' +
        '<div style="flex:1"><b style="font-size:12.5px;color:#fff">AI 智慧出行调度</b>' +
        '<div style="font-size:10.5px;color:#7dd8b5;margin-top:3px">顺风匹配 · 同城货运 · 多模式出行链 · 4,860 站点</div></div>' +
        '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#4fd6a5" stroke-width="2.4"><path d="m9 6 6 6-6 6"/></svg></div>' +
        /* 创新 #6 开放生态 + 创新 #2 主动服务 合并 */
        '<div style="background:linear-gradient(135deg,#f5f3ff,#ede9fe);border:1px solid #ddd6fe;border-radius:12px;padding:11px 13px;display:flex;align-items:center;gap:10px;cursor:pointer" onclick="gotoScr(\'assistant\')">' +
        '<div style="width:36px;height:36px;border-radius:11px;background:#fff;display:flex;align-items:center;justify-content:center;flex-shrink:0"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#7c3aed" stroke-width="1.8"><path d="M9.5 3A3.5 3.5 0 0 0 6 6.5c-2 .5-3 2-3 4 0 1.2.5 2.3 1.4 3A4 4 0 0 0 6 20.5c.9.9 2.1 1.5 3.5 1.5V3zM14.5 3A3.5 3.5 0 0 1 18 6.5c2 .5 3 2 3 4 0 1.2-.5 2.3-1.4 3A4 4 0 0 1 18 20.5c-.9.9-2.1 1.5-3.5 1.5V3z"/></svg></div>' +
        '<div style="flex:1"><b style="font-size:12.5px;color:#4c1d95">问小星 · AI 出行助理</b>' +
        '<div style="font-size:10.5px;color:#7c6ba8;margin-top:3px;line-height:1.55">已主动推送：1 条提示 · AI 已为你节省 <b>¥26</b> 今日</div></div>' +
        '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#7c3aed" stroke-width="2.4"><path d="m9 6 6 6-6 6"/></svg></div>' +
        /* ===== 新增：5 大新基建 · 工业级创新（横滑卡） ===== */
        '<div style="display:flex;align-items:center;justify-content:space-between;margin:14px 0 9px">' +
        '<div style="font-size:13.5px;font-weight:700;color:var(--ink)">5 大新基建 <span style="font-size:10.5px;font-weight:500;background:linear-gradient(135deg,#0ea5e9,#6366f1);color:#fff;padding:2px 7px;border-radius:999px;margin-left:4px">NEW</span></div>' +
        '<span style="font-size:10.5px;color:var(--faint)">工业级深化</span></div>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:4px">' +
        /* 7 智能场景中心 */
        '<div style="background:linear-gradient(135deg,#0c1f3a,#1e3a8a);border:1px solid #3b82f6;border-radius:12px;padding:11px 12px;cursor:pointer;position:relative;overflow:hidden" onclick="gotoScr(\'scenes\')">' +
        '<div style="position:absolute;top:-12px;right:-12px;width:46px;height:46px;border-radius:50%;background:radial-gradient(circle,rgba(59,130,246,.4),transparent 70%)"></div>' +
        '<div style="display:flex;align-items:center;gap:4px;margin-bottom:6px"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#60a5fa" stroke-width="2"><path d="M13 2 4 14h6l-1 8 10-12h-6z"/></svg><span style="font-size:9.5px;color:#93c5fd;letter-spacing:.5px">SCENE ENGINE</span></div>' +
        '<div style="font-size:12.5px;font-weight:700;color:#fff">智能场景中心</div>' +
        '<div style="font-size:10px;color:#93c5fd;margin-top:3px;line-height:1.5">9 触发器 × 12 动作 · 一句话自动化</div>' +
        '<div style="margin-top:8px;display:flex;align-items:center;gap:5px"><span style="font-size:9.5px;background:rgba(59,130,246,.25);color:#bfdbfe;padding:1px 5px;border-radius:5px">已设 4 条</span><span style="font-size:9.5px;background:rgba(96,165,250,.15);color:#93c5fd;padding:1px 5px;border-radius:5px">节省 12min/日</span></div></div>' +
        /* 8 家庭账号 Pro */
        '<div style="background:linear-gradient(135deg,#fdf2f8,#fce7f3);border:1px solid #f9a8d4;border-radius:12px;padding:11px 12px;cursor:pointer" onclick="gotoScr(\'familyPro\')">' +
        '<div style="display:flex;align-items:center;gap:4px;margin-bottom:6px"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#db2777" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg><span style="font-size:9.5px;color:#be185d;letter-spacing:.5px">FAMILY PRO</span></div>' +
        '<div style="font-size:12.5px;font-weight:700;color:#831843">家庭账号 Pro</div>' +
        '<div style="font-size:10px;color:#9d174d;margin-top:3px;line-height:1.5">6 级权限 · 儿童限速 · 紧急 SOS</div>' +
        '<div style="margin-top:8px;display:flex;align-items:center;gap:5px"><span style="font-size:9.5px;background:#fce7f3;color:#be185d;padding:1px 5px;border-radius:5px">3 位家人</span><span style="font-size:9.5px;background:#fff;color:#9d174d;padding:1px 5px;border-radius:5px">GB 17761</span></div></div>' +
        /* 9 骑行学院 Pro */
        '<div style="background:linear-gradient(135deg,#fff7ed,#ffedd5);border:1px solid #fdba74;border-radius:12px;padding:11px 12px;cursor:pointer" onclick="gotoScr(\'academyPro\')">' +
        '<div style="display:flex;align-items:center;gap:4px;margin-bottom:6px"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#ea580c" stroke-width="2"><path d="M22 10v6M2 10l10-5 10 5-10 5zM6 12v5c3 3 9 3 12 0v-5"/></svg><span style="font-size:9.5px;color:#c2410c;letter-spacing:.5px">ACADEMY PRO</span></div>' +
        '<div style="font-size:12.5px;font-weight:700;color:#7c2d12">骑行学院 Pro</div>' +
        '<div style="font-size:10px;color:#9a3412;margin-top:3px;line-height:1.5">GB 17761-2024 · 学-练-考-证</div>' +
        '<div style="margin-top:8px;display:flex;align-items:center;gap:5px"><span style="font-size:9.5px;background:#ffedd5;color:#c2410c;padding:1px 5px;border-radius:5px">已学 12 节</span><span style="font-size:9.5px;background:#fff;color:#9a3412;padding:1px 5px;border-radius:5px">勋章 ×4</span></div></div>' +
        /* 10 AI 智享客服 */
        '<div style="background:linear-gradient(135deg,#0a1f3a,#0c4a6e);border:1px solid #22d3ee;border-radius:12px;padding:11px 12px;cursor:pointer;position:relative;overflow:hidden" onclick="gotoScr(\'aihelp\')">' +
        '<div style="position:absolute;top:-12px;right:-12px;width:46px;height:46px;border-radius:50%;background:radial-gradient(circle,rgba(34,211,238,.4),transparent 70%)"></div>' +
        '<div style="display:flex;align-items:center;gap:4px;margin-bottom:6px"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#67e8f9" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg><span style="font-size:9.5px;color:#a5f3fc;letter-spacing:.5px">AI HELPER</span></div>' +
        '<div style="font-size:12.5px;font-weight:700;color:#fff">AI 智享客服</div>' +
        '<div style="font-size:10px;color:#a5f3fc;margin-top:3px;line-height:1.5">7×24 多模态 · 一次性解决 92%</div>' +
        '<div style="margin-top:8px;display:flex;align-items:center;gap:5px"><span style="font-size:9.5px;background:rgba(34,211,238,.25);color:#a5f3fc;padding:1px 5px;border-radius:5px">降本 60%</span><span style="font-size:9.5px;background:rgba(96,165,250,.15);color:#bae6fd;padding:1px 5px;border-radius:5px">8s 响应</span></div></div>' +
        '</div>' +
        /* 11 信用钱包（大宽卡：突出金融创新） */
        '<div style="background:linear-gradient(135deg,#0a1f3a 0%,#1e3a8a 50%,#3730a3 100%);border:1px solid #a78bfa;border-radius:12px;padding:12px 14px;margin-top:8px;display:flex;align-items:center;gap:11px;cursor:pointer;position:relative;overflow:hidden" onclick="gotoScr(\'credit\')">' +
        '<div style="position:absolute;top:-20px;right:-20px;width:80px;height:80px;border-radius:50%;background:radial-gradient(circle,rgba(167,139,250,.45),transparent 70%)"></div>' +
        '<div style="width:44px;height:44px;border-radius:13px;background:linear-gradient(135deg,#a78bfa,#6366f1);display:flex;align-items:center;justify-content:center;flex-shrink:0;box-shadow:0 4px 12px rgba(167,139,250,.4)"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><path d="M12 2 2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg></div>' +
        '<div style="flex:1"><b style="font-size:13px;color:#fff">信用钱包 · 出行即金融</b>' +
        '<div style="font-size:10.5px;color:#c7d2fe;margin-top:3px;line-height:1.5">8 维骑行信用 · 免押 ¥3,000 · 央行征信对接</div>' +
        '<div style="display:flex;align-items:center;gap:5px;margin-top:6px"><span style="font-size:9.5px;background:rgba(167,139,250,.25);color:#c7d2fe;padding:1px 5px;border-radius:5px">信用 782</span><span style="font-size:9.5px;background:rgba(96,165,250,.2);color:#bae6fd;padding:1px 5px;border-radius:5px">已省 ¥1,200</span><span style="font-size:9.5px;background:rgba(79,214,165,.2);color:#a5f3fc;padding:1px 5px;border-radius:5px">PIPL 合规</span></div></div>' +
        '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#a78bfa" stroke-width="2.4"><path d="m9 6 6 6-6 6"/></svg></div>' +
        '</div>' +
        /* 提醒条 */
        '<div style="display:flex;align-items:center;gap:10px;background:#fff7e8;border:1px solid #ffe3b3;border-radius:13px;margin:0 12px 12px;padding:11px 13px;cursor:pointer" onclick="gotoScr(\'message\',true)">' +
        '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#d97706" stroke-width="2"><path d="M12 3 2 20h20zM12 9v5M12 17.5h.01"/></svg>' +
        '<div style="flex:1;font-size:12px;color:#8a5a10"><b>电池高温预警</b> · 建议静置冷却后再充电</div>' +
        '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#d97706" stroke-width="2.4"><path d="m9 6 6 6-6 6"/></svg></div>' +
        /* 横滑卡 */
        '<div class="sec-h"><b>爱车服务</b><span onclick="gotoScr(\'service\',true)">全部 ›</span></div>' +
        '<div class="hscroll">' +
        '<div class="hcard" onclick="pToast(\'已进入预约保养：1000km 首保\')"><div class="a-row"><div style="width:34px;height:34px;border-radius:11px;background:#e6f7f1;display:flex;align-items:center;justify-content:center"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#00a870" stroke-width="2"><path d="M14.5 6.5a4.5 4.5 0 0 0-6 5.6L3 17.6 6.4 21l5.5-5.5a4.5 4.5 0 0 0 5.6-6L14 13l-3-3z"/></svg></div><div><b style="font-size:13px;color:var(--ink)">保养提醒</b><div class="a-sub">距 1000km 首保还差 288km</div></div></div>' +
        '<div style="margin-top:10px;height:6px;background:#f1f5f9;border-radius:4px;overflow:hidden"><i style="display:block;width:71%;height:100%;background:linear-gradient(90deg,#00b07b,#4fd6a5)"></i></div></div>' +
        '<div class="hcard" onclick="pToast(\'附近 1.2km 有 3 台满电电池可换\')"><div class="a-row"><div style="width:34px;height:34px;border-radius:11px;background:#eef4ff;display:flex;align-items:center;justify-content:center"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#2563eb" stroke-width="2"><rect x="2" y="7" width="17" height="10" rx="2"/><path d="M22 10v4M6 10v4M10 10v4"/></svg></div><div><b style="font-size:13px;color:var(--ink)">换电套餐</b><div class="a-sub">月卡剩余 18/30 次</div></div></div>' +
        '<div style="margin-top:10px;font-size:11px;color:var(--faint)">最近换电柜 1.2km · 莘庄商务区南门</div></div>' +
        '<div class="hcard" onclick="pToast(\'本周骑行 86km · 减排 CO₂ 2.1kg\')"><div class="a-row"><div style="width:34px;height:34px;border-radius:11px;background:#f3f0ff;display:flex;align-items:center;justify-content:center"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#7c3aed" stroke-width="2"><path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/></svg></div><div><b style="font-size:13px;color:var(--ink)">骑行周报</b><div class="a-sub">本周 86km · 超越 82% 骑友</div></div></div>' +
        '<div style="margin-top:10px;font-size:11px;color:var(--brand-d);cursor:pointer" onclick="gotoScr(\'report\')">查看完整报告 ›</div></div></div>' +
        /* NFC 提示 */
        '<div style="display:flex;align-items:center;justify-content:center;gap:8px;margin:2px 0 90px;font-size:11px;color:var(--faint)">' +
        '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="2"><path d="M6 4.5A11 11 0 0 1 19.5 18M9 8a6.5 6.5 0 0 1 8.7 8.7M12 12h.01"/></svg>靠近仪表 NFC 感应区即可无感解锁' +
        '</div>' + tabbar('home') + '</div>';
}
function qBtn(bg, fg, icon, label, fn) {
    return '<div class="q-btn" onclick="' + fn + '"><div class="qi" style="background:' + bg + '"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="' + fg + '" stroke-width="2">' + icon + '</svg></div><span>' + label + '</span></div>';
}

/* ---------------- S4 车辆控制 ---------------- */
let vehLocked = true;
function scrControl() {
    return '<div class="scr dark-scr">' + sbar(true) + navbar('车辆控制', true) +
        '<div style="text-align:center;margin-top:6px"><div style="font-size:12px;color:#7d94aa">物联网 V3 Pro 冠航版 · SN 0012</div>' +
        '<div style="font-size:11px;color:#4fd6a5;margin-top:4px;display:flex;align-items:center;justify-content:center;gap:5px"><span style="width:6px;height:6px;border-radius:50%;background:#4fd6a5"></span>蓝牙已连接 · 信号良好</div></div>' +
        '<div class="big-lock" onclick="toggleLock()">' +
        '<svg id="lockIcon" width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8">' + (vehLocked ? '<rect x="5" y="10" width="14" height="10" rx="2.5"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>' : '<rect x="5" y="10" width="14" height="10" rx="2.5"/><path d="M8 10V7a4 4 0 0 1 7.9-.8"/>') + '</svg>' +
        '<div class="st-t" id="lockState">' + (vehLocked ? '已锁车' : '已解锁') + '</div>' +
        '<div class="st-s" id="lockSub">' + (vehLocked ? '点击解锁 · 感应解锁同步开启' : '10 分钟无操作自动上锁') + '</div></div>' +
        '<div style="display:flex;justify-content:center;gap:26px;margin-top:24px">' +
        '<div style="text-align:center"><b style="font-size:17px">76%</b><span style="font-size:10.5px;color:#7d94aa;display:block;margin-top:2px">电量 · 续航 68km</span></div>' +
        '<div style="width:1px;background:rgba(255,255,255,.1)"></div>' +
        '<div style="text-align:center"><b style="font-size:17px">已静止 2h</b><span style="font-size:10.5px;color:#7d94aa;display:block;margin-top:2px">状态</span></div>' +
        '<div style="width:1px;background:rgba(255,255,255,.1)"></div>' +
        '<div style="text-align:center"><b style="font-size:17px">31℃</b><span style="font-size:10.5px;color:#7d94aa;display:block;margin-top:2px">电池温度</span></div></div>' +
        '<div class="ctrl-grid">' +
        ctrlI('#f59e0b', '<rect x="3" y="8" width="18" height="9" rx="2"/><path d="M3 12h18"/>', '开座桶', "pToast('座桶已开启 · 10 秒后自动上锁')") +
        ctrlI('#38bdf8', '<path d="M12 3v2M4.9 5.9l1.4 1.4M3 12h2M19 12h2M17.7 7.3l1.4-1.4M8 13a4 4 0 0 1 8 0l1.8 4H6.2z"/>', '大灯', "pToast('大灯已开启 · 自动模式')") +
        ctrlI('#4fd6a5', '<path d="M11 5 6 9H3v6h3l5 4zM15.5 8.5a5 5 0 0 1 0 7"/>', '鸣笛寻车', "__cloudTriggerAction('CMD','HONK_FIND')") +
        ctrlI('#a78bfa', '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1"/>', '感应解锁', "pToast('Pegasus 感应解锁：靠近 1.5m 自动解锁已开启')") +
        ctrlI('#f472b6', '<circle cx="9" cy="8" r="3.4"/><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6M17 8h5M17 11.5h5"/>', '分享钥匙', "gotoScr('keyshare')") +
        ctrlI('#94a3b8', '<path d="M12 3 5 6v5c0 5 3.5 8 7 10 3.5-2 7-5 7-10V6zM9.5 12l2 2 3.5-4"/>', '防盗设置', "gotoScr('security')") +
        '</div>' +
        '<div style="text-align:center;font-size:10.5px;color:#5d7590;margin-top:26px">指令经端到端加密下发 · 全程可审计</div>' +
        /* ===== 工业级：能源 + MaaS 双入口（首页差异化功能） ===== */
        '<div style="margin:18px 12px 0;background:linear-gradient(135deg,#0a1f3a,#0d5b46);border-radius:14px;padding:13px 14px;color:#fff;position:relative;overflow:hidden">' +
        '<div style="position:absolute;top:-15px;right:-15px;width:90px;height:90px;border-radius:50%;background:radial-gradient(circle,rgba(79,214,165,.4),transparent 70%)"></div>' +
        '<div style="display:flex;align-items:center;gap:5px;margin-bottom:6px"><span style="width:5px;height:5px;border-radius:50%;background:#4fd6a5;box-shadow:0 0 4px #4fd6a5"></span><span style="font-size:10px;color:#7dd8b5;letter-spacing:1px">CLOUD · 工业级双引擎</span></div>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">' +
        '<div style="background:rgba(79,214,165,.12);border:1px solid rgba(79,214,165,.3);border-radius:9px;padding:8px 9px" onclick="pToast(\'V2G 远程调度：晚 18:00-22:00 自动放电，单次收益 ¥0.6\')">' +
        '<div style="display:flex;align-items:center;gap:4px;margin-bottom:3px"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#4fd6a5" stroke-width="2"><path d="M13 2 4 14h6l-1 8 9-12h-6l1-8z"/></svg><b style="font-size:11px;color:#4fd6a5">V2G 远程放电</b></div>' +
        '<div style="font-size:9.5px;color:#7d94aa;line-height:1.4">晚高峰反向供电 · 单次 +¥0.6</div></div>' +
        '<div style="background:rgba(167,139,250,.12);border:1px solid rgba(167,139,250,.3);border-radius:9px;padding:8px 9px" onclick="pToast(\'已开启智能顺风：今日匹配 3 单，多赚 ¥27\')">' +
        '<div style="display:flex;align-items:center;gap:4px;margin-bottom:3px"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#a78bfa" stroke-width="2"><path d="M3 12h18M12 3v18"/></svg><b style="font-size:11px;color:#a78bfa">智能顺风</b></div>' +
        '<div style="font-size:9.5px;color:#7d94aa;line-height:1.4">AI 自动撮合 · 多赚 ¥27</div></div>' +
        '<div style="background:rgba(251,191,36,.12);border:1px solid rgba(251,191,36,.3);border-radius:9px;padding:8px 9px" onclick="pToast(\'碳积分自动累计：本次骑行减排 0.12 kg\')">' +
        '<div style="display:flex;align-items:center;gap:4px;margin-bottom:3px"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#fbbf24" stroke-width="2"><path d="M12 2C8 6 8 10 12 14M12 14c4 4 4 8 0 12"/></svg><b style="font-size:11px;color:#fbbf24">碳账户</b></div>' +
        '<div style="font-size:9.5px;color:#7d94aa;line-height:1.4">自动累计 0.12 kg</div></div>' +
        '<div style="background:rgba(56,189,248,.12);border:1px solid rgba(56,189,248,.3);border-radius:9px;padding:8px 9px" onclick="pToast(\'AI 多模式出行链：已为您编排 4 段最优路线\')">' +
        '<div style="display:flex;align-items:center;gap:4px;margin-bottom:3px"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/></svg><b style="font-size:11px;color:#38bdf8">AI 出行链</b></div>' +
        '<div style="font-size:9.5px;color:#7d94aa;line-height:1.4">6 段最优编排</div></div>' +
        '</div></div>' +
        '<div style="height:40px"></div></div>';
}
function ctrlI(color, icon, label, fn) {
    return '<div class="ctrl-i" onclick="' + fn + '"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="' + color + '" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' + icon + '</svg><span>' + label + '</span></div>';
}
function toggleLock() {
    vehLocked = !vehLocked;
    __cloudTriggerAction('CMD', vehLocked ? 'LOCK' : 'UNLOCK');
    pToast(vehLocked ? '车辆已上锁 · 哨兵模式开启' : '车辆已解锁 · 请安全骑行');
    gotoScr('control', false, true);
}

/* ---------------- S5 骑行数据 ---------------- */
function scrRiding() {
    const wk = [['一', 9.2], ['二', 12.6], ['三', 8.4], ['四', 14.8], ['五', 11.2], ['六', 18.6], ['日', 11.2]];
    let bars = '';
    wk.forEach(d => {
        bars += '<div class="wb' + (d[0] === '六' ? ' on' : '') + '"><span style="font-size:9px;color:#94a3b8">' + d[1] + '</span><i style="height:' + (d[1] / 20 * 100) + '%"></i><span>' + d[0] + '</span></div>';
    });
    return '<div class="scr">' + sbar() +
        '<div style="padding:8px 16px 12px"><div style="font-size:19px;font-weight:700;color:var(--ink)">骑行数据</div><div style="font-size:11.5px;color:var(--faint);margin-top:3px">V3 Pro 冠航版 · 累计 1,286 km</div></div>' +
        '<div style="display:flex;gap:10px;margin:0 12px 12px">' +
        statCard('12.4', 'km', '今日里程', '比昨天 +2.1') + statCard('38', 'min', '今日时长', '2 次骑行') + statCard('21', 'km/h', '均速', '最高 25') +
        '</div>' +
        '<div class="a-card"><div class="a-row" style="justify-content:space-between"><div class="a-title" style="font-size:14px">本周里程</div><span class="a-sub">共 86 km · 环比 +12%</span></div>' +
        '<div class="wk-bars" style="margin-top:14px">' + bars + '</div></div>' +
        '<div class="sec-h"><b>最近行程</b><span>全部 ›</span></div>' +
        trip('昨天 19:40', '29 min · 2.5 km · 电量 -3%', '夜骑 · 莘庄商圈') +
        trip('昨天 17:52', '18 min · 5.1 km · 电量 -6%', '通勤 · 公司 → 家') +
        trip('昨天 14:05', '31 min · 7.8 km · 电量 -7%', '外出 · 陆家嘴') +
        trip('昨天 09:47', '52 min · 12.4 km · 电量 -7%', '通勤 · 家 → 公司') +
        '<div style="height:90px"></div>' + tabbar('riding') + '</div>';
}
function statCard(v, u, l, s) {
    return '<div style="flex:1;background:#fff;border-radius:15px;padding:13px 8px;text-align:center;box-shadow:0 1px 4px rgba(15,23,42,.04)"><b style="font-size:19px;color:var(--ink)">' + v + '</b><span style="font-size:10px;color:var(--faint)">' + u + '</span><div style="font-size:10.5px;color:var(--muted);margin-top:3px">' + l + '</div><div style="font-size:9.5px;color:var(--brand-d);margin-top:1px">' + s + '</div></div>';
}
function trip(t, d, tag) {
    return '<div class="a-card" style="padding:12px 14px" onclick="gotoScr(\'report\')"><div class="a-row">' +
        '<div style="width:36px;height:36px;border-radius:11px;background:#e6f7f1;display:flex;align-items:center;justify-content:center;flex-shrink:0"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#00a870" stroke-width="2"><circle cx="6" cy="17" r="2.6"/><circle cx="18" cy="17" r="2.6"/><path d="M6 17 11 8h4l3 9M11 8 9 5h4"/></svg></div>' +
        '<div style="flex:1"><b style="font-size:13px;color:var(--ink)">' + t + '</b><div style="font-size:11px;color:var(--faint);margin-top:2px">' + d + '</div></div>' +
        '<div style="font-size:10px;color:var(--brand-d);background:var(--brand-l);padding:3px 8px;border-radius:999px">' + tag.split(' · ')[0] + '</div></div></div>';
}

/* ---------------- S6 骑行报告 / 轨迹 ---------------- */
function scrReport() {
    const wk = [['一', 9.2], ['二', 12.6], ['三', 8.4], ['四', 14.8], ['五', 11.2], ['六', 18.6], ['日', 11.2]];
    let bars = '';
    wk.forEach(d => { bars += '<div class="wb' + (d[0] === '六' ? ' on' : '') + '"><i style="height:' + (d[1] / 20 * 100) + '%"></i><span>' + d[0] + '</span></div>'; });
    return '<div class="scr">' + sbar() + navbar('骑行周报 · 第 33 周') +
        '<div style="background:linear-gradient(150deg,#0c1626,#12305e);margin:0 12px;border-radius:18px;padding:18px 16px;color:#fff">' +
        '<div style="font-size:11.5px;color:#8aa0b8">本周总里程</div>' +
        '<div style="display:flex;align-items:baseline;gap:6px;margin-top:4px"><b style="font-size:34px">86</b><span style="font-size:13px;color:#7dd8b5">km</span><span style="margin-left:auto;font-size:11px;background:rgba(79,214,165,.15);color:#4fd6a5;padding:3px 10px;border-radius:999px">超越 82% 骑友</span></div>' +
        '<div style="display:flex;gap:0;margin-top:14px">' +
        '<div style="flex:1"><b style="font-size:15px">4h 12min</b><span style="font-size:10px;color:#8aa0b8;display:block">总时长</span></div>' +
        '<div style="flex:1"><b style="font-size:15px">13 次</b><span style="font-size:10px;color:#8aa0b8;display:block">骑行次数</span></div>' +
        '<div style="flex:1"><b style="font-size:15px">38%</b><span style="font-size:10px;color:#8aa0b8;display:block">电量消耗</span></div></div></div>' +
        '<div class="a-card" style="margin-top:12px"><div class="wk-bars" style="height:96px">' + bars + '</div></div>' +
        '<div class="a-card"><div class="a-title" style="font-size:14px;margin-bottom:10px">绿色贡献</div>' +
        '<div style="display:flex;gap:8px">' +
        '<div style="flex:1;background:var(--brand-l);border-radius:12px;padding:11px;text-align:center"><b style="font-size:16px;color:var(--brand-d)">2.1 kg</b><div style="font-size:10px;color:var(--brand-d);margin-top:2px">减排 CO₂</div></div>' +
        '<div style="flex:1;background:#f3f0ff;border-radius:12px;padding:11px;text-align:center"><b style="font-size:16px;color:#7c3aed">38 千卡</b><div style="font-size:10px;color:#7c3aed;margin-top:2px">≈ 消耗热量</div></div></div></div>' +
        '<div class="sec-h"><b>昨日轨迹回放</b><span>共 6 段 · 42.6km</span></div>' +
        '<div class="a-card" style="padding:12px">' + miniMap(140) +
        '<div class="a-row" style="margin-top:10px;justify-content:space-between"><span style="font-size:11.5px;color:var(--muted)">19:40 - 20:09 · 2.5km · 均速 5km/h</span><span style="font-size:11.5px;color:var(--brand-d);cursor:pointer" onclick="pToast(\'轨迹回放：数据仅本人可见，已加密存储\')">回放 ›</span></div></div>' +
        '<div style="height:26px"></div></div>';
}

/* ---------------- S7 消息告警 ---------------- */
function scrMessage() {
    const items = [
        { c: '#fee2e2', i: '<path d="M12 3 2 20h20zM12 9v5M12 17.5h.01"/>', fg: '#dc2626', t: '电池高温预警', d: '电池温度 58℃，已通知门店检测，建议静置冷却后再充电。', tm: '09:40', rd: true },
        { c: '#fef3c7', i: '<path d="M12 21s7-5.4 7-11a7 7 0 1 0-14 0c0 5.6 7 11 7 11z"/><circle cx="12" cy="10" r="2.6"/>', fg: '#d97706', t: '出围栏提醒', d: '您的车辆驶出「莘庄家庭围栏」500m，若非本人操作请立即锁车。', tm: '08:12', rd: true },
        { c: '#e6f7f1', i: '<rect x="2" y="7" width="17" height="10" rx="2"/><path d="M22 10v4M6 10v4"/>', fg: '#00a870', t: '充电完成', d: '电量已充满 100%，充电时长 6h22min，已自动断电保护。', tm: '昨天 22:40', rd: false },
        { c: '#eef4ff', i: '<path d="M4 7h16v12H4zM4 7l8 6 8-6"/>', fg: '#2563eb', t: '固件更新可用', d: '仪表固件 v2.4.1 发布：新增骑行报告导出，修复低温电量跳变。', tm: '昨天 18:20', rd: true },
        { c: '#f3f0ff', i: '<path d="M12 2l2.4 4.9 5.4.8-3.9 3.8.9 5.4-4.8-2.5-4.8 2.5.9-5.4L4.2 7.7l5.4-.8z"/>', fg: '#7c3aed', t: '积分到账', d: '骑行任务「本周 50km」完成，+200 积分已到账。', tm: '周一', rd: false }
    ];
    let h = '<div class="scr">' + sbar() +
        '<div style="display:flex;align-items:center;justify-content:space-between;padding:8px 16px 12px"><div style="font-size:19px;font-weight:700;color:var(--ink)">消息中心</div><span style="font-size:11.5px;color:var(--faint);cursor:pointer" onclick="pToast(\'已全部标记为已读\')">全部已读</span></div>' +
        '<div class="cells" style="margin-bottom:4px">';
    items.forEach(m => {
        h += '<div class="msg-item" onclick="pToast(\'消息详情（原型示意）\')"><div class="mi" style="background:' + m.c + '"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="' + m.fg + '" stroke-width="2">' + m.i + '</svg></div>' +
            '<div class="mt" style="flex:1"><b>' + m.t + '</b><p>' + m.d + '</p><div class="td">' + m.tm + '</div></div>' + (m.rd ? '<span class="rd"></span>' : '') + '</div>';
    });
    h += '</div><div style="text-align:center;font-size:11px;color:var(--faint);margin-top:8px">报警消息同步推送短信 · 重要事件触发外呼</div>' +
        '<div style="height:90px"></div>' + tabbar('message') + '</div>';
    return h;
}

/* ---------------- S8 服务 ---------------- */
function scrService() {
    return '<div class="scr">' + sbar() +
        '<div style="padding:8px 16px 12px"><div style="font-size:19px;font-weight:700;color:var(--ink)">服务</div></div>' +
        '<div style="margin:0 12px 12px;background:#fff;border-radius:14px;display:flex;align-items:center;padding:11px 14px;gap:8px;box-shadow:0 1px 4px rgba(15,23,42,.04)"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg><span style="font-size:13px;color:var(--faint)">搜索门店 / 换电柜 / 服务项目</span></div>' +
        '<div class="svc-grid">' +
        svc('#e6f7f1', '#00a870', '<path d="M4 10 6 4h12l2 6M4 10h16v3H4zM6 13v7h12v-7"/>', '附近门店', "pToast('附近 5 家门店 · 最近 1.2km')") +
        svc('#eef4ff', '#2563eb', '<rect x="2" y="7" width="17" height="10" rx="2"/><path d="M22 10v4"/>', '换电柜', "pToast('附近 3 台换电柜 · 满电电池 17 块')") +
        svc('#fff7e8', '#d97706', '<path d="M14.5 6.5a4.5 4.5 0 0 0-6 5.6L3 17.6 6.4 21l5.5-5.5a4.5 4.5 0 0 0 5.6-6L14 13l-3-3z"/>', '一键报修', "__cloudTriggerAction('OPEN_REPAIR')") +
        svc('#f3f0ff', '#7c3aed', '<path d="M12 3a9 9 0 0 1 9 9M12 7a5 5 0 0 1 5 5M12 11a1 1 0 0 1 1 1M5 12a7 7 0 0 1 7-7"/>', '预约保养', "pToast('预约保养：选择门店与时间')") +
        svc('#fee2e2', '#dc2626', '<path d="M12 3 5 6v5c0 5 3.5 8 7 10 3.5-2 7-5 7-10V6zM12 9v4M12 16h.01"/>', '道路救援', "pToast('道路救援 400-880-1234 · 免费拖至最近门店')") +
        svc('#e0f2fe', '#0284c7', '<path d="M8.5 14.5A5 5 0 0 1 8.5 4h7l-2 2 2 2h-7a3 3 0 0 0 0 6zM3 9v3a5 5 0 0 0 5 5h2l2-2"/>', '以旧换新', "pToast('旧车估价最高抵 1200 元')") +
        svc('#fce7f3', '#db2777', '<path d="M12 21s-7-4.6-9.3-9A5.4 5.4 0 0 1 12 6.3 5.4 5.4 0 0 1 21.3 12c-2.3 4.4-9.3 9-9.3 9z"/>', '保险服务', "pToast('骑行意外险 · 第三年续保 8 折')") +
        svc('#f1f5f9', '#475569', '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h4"/>', '上牌指引', "pToast('新国标上牌材料清单与网点')") +
        '</div>' +
        '<div class="sec-h"><b>附近推荐</b><span>查看全部 ›</span></div>' +
        '<div class="a-card" style="padding:12px"><div class="a-row"><div style="width:64px;height:64px;border-radius:12px;background:linear-gradient(135deg,#dcfce7,#d1fae5);display:flex;align-items:center;justify-content:center;flex-shrink:0"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#16a34a" stroke-width="1.8"><path d="M4 10 6 4h12l2 6M4 10h16v3H4zM6 13v7h12v-7"/><circle cx="8.5" cy="18" r="1.2"/><circle cx="15.5" cy="18" r="1.2"/></svg></div>' +
        '<div style="flex:1"><b style="font-size:13.5px;color:var(--ink)">物联网 · 莘庄旗舰店</b><div style="font-size:11px;color:var(--faint);margin-top:3px">销售 · 维修 · 换电 · 距离 1.2km</div>' +
        '<div style="display:flex;gap:6px;margin-top:6px"><span style="font-size:10px;color:#d97706;background:#fef3c7;padding:2px 7px;border-radius:999px">评分 4.9</span><span style="font-size:10px;color:#2563eb;background:#eef4ff;padding:2px 7px;border-radius:999px">今日可约</span></div></div>' +
        '<span style="font-size:11.5px;color:var(--brand-d);font-weight:600;cursor:pointer" onclick="pToast(\'已预约周日上午保养\')">预约</span></div></div>' +
        '<div class="a-card" style="padding:12px"><div class="a-row"><div style="width:64px;height:64px;border-radius:12px;background:linear-gradient(135deg,#dbeafe,#e0f2fe);display:flex;align-items:center;justify-content:center;flex-shrink:0;position:relative"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#2563eb" stroke-width="1.8"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M8 4v4M12 4v4M16 4v4M7 12h10M7 16h10"/></svg><span style="position:absolute;bottom:4px;right:4px;width:10px;height:10px;border-radius:50%;background:#22c55e;border:2px solid #fff"></span></div>' +
        '<div style="flex:1"><b style="font-size:13.5px;color:var(--ink)">莘庄商务区南门换电柜</b><div style="font-size:11px;color:var(--faint);margin-top:3px">12 仓 · 满电 9 · 距离 480m</div>' +
        '<div style="display:flex;gap:6px;margin-top:6px"><span style="font-size:10px;color:#16a34a;background:#dcfce7;padding:2px 7px;border-radius:999px">在线</span><span style="font-size:10px;color:#64748b;background:#f1f5f9;padding:2px 7px;border-radius:999px">月卡可用</span></div></div>' +
        '<span style="font-size:11.5px;color:var(--brand-d);font-weight:600;cursor:pointer" onclick="pToast(\'导航至换电柜（原型示意）\')">导航</span></div></div>' +
        '<div class="cells"><div class="cell" onclick="pToast(\'我的工单：1 单维修中 · 2 单已完成\')"><div class="ci" style="background:#eef4ff"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#2563eb" stroke-width="2"><path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01"/></svg></div><div class="ct"><b>我的工单</b><span>维修中 1 · 已完成 2</span></div><span class="arrow">›</span></div>' +
        '<div class="cell" onclick="pToast(\'三包与保修政策\')"><div class="ci" style="background:#f3f0ff"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#7c3aed" stroke-width="2"><path d="M12 3 5 6v5c0 5 3.5 8 7 10 3.5-2 7-5 7-10V6z"/></svg></div><div class="ct"><b>保修查询</b><span>整车质保至 2029-08-01</span></div><span class="arrow">›</span></div></div>' +
        '<div style="height:90px"></div>' + tabbar('service') + '</div>';
}
function svc(bg, fg, icon, label, fn) {
    return '<div class="svc" onclick="' + fn + '"><div class="si" style="background:' + bg + '"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="' + fg + '" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' + icon + '</svg></div><span>' + label + '</span></div>';
}

/* ---------------- S9 我的 ---------------- */
function scrMe() {
    return '<div class="scr">' + sbar() +
        '<div class="me-head"><div class="u"><div class="av">峰</div><div style="flex:1"><div style="display:flex;align-items:center;gap:8px"><b style="font-size:17px">峰行天下</b><span class="vip">金卡会员</span></div>' +
        '<div style="font-size:11px;color:rgba(255,255,255,.75);margin-top:4px">成长值 2680 / 3000 · 距黑卡还差 320</div>' +
        '<div style="height:5px;background:rgba(255,255,255,.2);border-radius:3px;margin-top:6px;overflow:hidden"><i style="display:block;width:89%;height:100%;background:#ffd166;border-radius:3px"></i></div></div>' +
        '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,.7)" stroke-width="2"><path d="m9 6 6 6-6 6"/></svg></div></div>' +
        '<div class="me-stats"><div class="ms" onclick="gotoScr(\'mall\')"><b>4,200</b><span>积分</span></div><div class="ms" onclick="pToast(\'钱包：余额 ¥86.50\')"><b>¥86.5</b><span>余额</span></div><div class="ms" onclick="pToast(\'优惠券 4 张\')"><b>4</b><span>优惠券</span></div><div class="ms" onclick="pToast(\'里程成就：青铜骑士\')"><b>1,286</b><span>总里程 km</span></div></div>' +
        /* ===== 工业级：我的资产 + 碳账户 + 订阅（首页差异化功能） ===== */
        '<div style="margin:12px 12px 0;background:linear-gradient(135deg,#0a1f3a,#0d5b46);border-radius:14px;padding:13px 14px;color:#fff;position:relative;overflow:hidden">' +
        '<div style="position:absolute;top:-18px;right:-18px;width:100px;height:100px;border-radius:50%;background:radial-gradient(circle,rgba(79,214,165,.4),transparent 70%)"></div>' +
        '<div style="display:flex;align-items:center;gap:5px;margin-bottom:7px"><span style="width:5px;height:5px;border-radius:50%;background:#4fd6a5;box-shadow:0 0 4px #4fd6a5"></span><span style="font-size:10px;color:#7dd8b5;letter-spacing:1px">CLOUD · 我的工业级资产</span><span style="margin-left:auto;font-size:9.5px;background:rgba(79,214,165,.18);color:#4fd6a5;padding:2px 7px;border-radius:999px">3 项服务</span></div>' +
        '<div style="display:flex;align-items:baseline;gap:6px"><b style="font-size:24px;letter-spacing:-.3px">¥<span style="font-size:28px">16,425</span></b><span style="font-size:10.5px;color:#7dd8b5">综合资产价值</span></div>' +
        '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:5px;margin-top:8px">' +
        '<div style="background:rgba(255,255,255,.06);border:1px solid rgba(79,214,165,.18);border-radius:8px;padding:7px 5px;text-align:center"><div style="font-size:9px;color:#7d94aa">电池资产</div><div style="font-size:11.5px;font-weight:800;color:#4fd6a5;margin-top:2px">¥8,420</div></div>' +
        '<div style="background:rgba(255,255,255,.06);border:1px solid rgba(79,214,165,.18);border-radius:8px;padding:7px 5px;text-align:center"><div style="font-size:9px;color:#7d94aa">碳积分</div><div style="font-size:11.5px;font-weight:800;color:#fbbf24;margin-top:2px">¥16,105</div></div>' +
        '<div style="background:rgba(255,255,255,.06);border:1px solid rgba(79,214,165,.18);border-radius:8px;padding:7px 5px;text-align:center"><div style="font-size:9px;color:#7d94aa">RWA 认购</div><div style="font-size:11.5px;font-weight:800;color:#a78bfa;margin-top:2px">¥3,200</div></div>' +
        '</div></div>' +
        '<div style="margin:8px 12px 0;background:#fff;border-radius:13px;padding:11px 12px;border:1px solid #e2e8f0">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:9px"><b style="font-size:12.5px;color:var(--ink)">📋 我的订阅</b><span style="font-size:10.5px;color:var(--brand-d)">3 项生效中</span></div>' +
        '<div style="display:flex;align-items:center;gap:9px;padding:6px 0;border-bottom:1px dashed #f1f5f9"><div style="width:6px;height:6px;border-radius:50%;background:#4fd6a5"></div><div style="flex:1"><b style="font-size:11.5px;color:var(--ink)">BaaS 电池月租</b><div style="font-size:10px;color:var(--faint);margin-top:1px">¥99/月 · 自动续费 · 含 V2G 分成</div></div><b style="font-size:11.5px;color:var(--brand-d)">¥99</b></div>' +
        '<div style="display:flex;align-items:center;gap:9px;padding:6px 0;border-bottom:1px dashed #f1f5f9"><div style="width:6px;height:6px;border-radius:50%;background:#a78bfa"></div><div style="flex:1"><b style="font-size:11.5px;color:var(--ink)">MaaS 出行 Plus</b><div style="font-size:10px;color:var(--faint);margin-top:1px">¥19/月 · AI 出行链 + 顺风优先</div></div><b style="font-size:11.5px;color:var(--brand-d)">¥19</b></div>' +
        '<div style="display:flex;align-items:center;gap:9px;padding:6px 0"><div style="width:6px;height:6px;border-radius:50%;background:#fbbf24"></div><div style="flex:1"><b style="font-size:11.5px;color:var(--ink)">碳账户 Plus</b><div style="font-size:10px;color:var(--faint);margin-top:1px">¥9/月 · 自动卖出 CCER · 加成 18%</div></div><b style="font-size:11.5px;color:var(--brand-d)">¥9</b></div>' +
        '</div>' +
        '<div class="sec-h"><b>我的车辆</b><span>管理 ›</span></div>' +
        '<div class="a-card" style="background:linear-gradient(135deg,#0c1626,#16304f);color:#fff;position:relative;overflow:hidden"><div class="a-row">' +
        '<div style="width:52px;height:52px;border-radius:14px;background:rgba(0,200,140,.15);display:flex;align-items:center;justify-content:center"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#4fd6a5" stroke-width="1.8"><path d="M5 11h14l-1.5-4H6.5zM6.5 11v6h11v-6M4 17h16"/><circle cx="8" cy="19" r="1.5"/><circle cx="16" cy="19" r="1.5"/></svg></div>' +
        '<div style="flex:1"><b style="font-size:14px">V3 Pro 冠航版</b><div style="font-size:10.5px;color:#8aa0b8;margin-top:3px">SN 0012 · 1,286 km · 质保剩余 1075 天</div></div>' +
        '<span style="font-size:10.5px;color:#4fd6a5;border:1px solid rgba(79,214,165,.4);padding:2px 8px;border-radius:999px">已绑定</span></div></div>' +
        '<div class="a-card" style="text-align:center;padding:12px;cursor:pointer;color:var(--brand-d);font-size:12.5px" onclick="gotoScr(\'bind\')"><b style="color:var(--brand-d)">+ 添加车辆</b><span style="color:var(--faint);font-size:11px;margin-left:6px">最多绑定 5 台</span></div>' +
        '<div class="sec-h"><b>常用服务</b></div>' +
        '<div class="cells">' +
        meCell('#e6f7f1', '#00a870', '<path d="M14.5 6.5a4.5 4.5 0 0 0-6 5.6L3 17.6 6.4 21l5.5-5.5a4.5 4.5 0 0 0 5.6-6L14 13l-3-3z"/>', '我的工单', '查看维修进度') +
        meCell('#f3f0ff', '#7c3aed', '<path d="M4 7h16v12H4zM4 7l8 6 8-6"/>', '邀请有礼', '各得 200 积分') +
        meCell('#eef4ff', '#2563eb', '<path d="M6 2h12l2 5H4zM4 7h16v13H4zM9 11h6"/>', '电子发票', '开票记录') +
        meCell('#fff7e8', '#d97706', '<path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>', '我的账单', '换电 / 套餐') +
        meCell('#f1f5f9', '#475569', '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9 17 7M7 17l-2.1 2.1"/>', '设置', '隐私 / 通知 / 账号') +
        meCell('#fee2e2', '#dc2626', '<path d="M4 12a8 8 0 1 0 2.3-5.6M4 4v5h5"/>', '客服中心', '7×24 在线') +
        '</div><div style="height:90px"></div>' + tabbar('me') + '</div>';
}
function meCell(bg, fg, icon, t, s) {
    return '<div class="cell" onclick="pToast(\'' + t + '（原型示意）\')"><div class="ci" style="background:' + bg + '"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="' + fg + '" stroke-width="2">' + icon + '</svg></div><div class="ct"><b>' + t + '</b><span>' + s + '</span></div><span class="arrow">›</span></div>';
}

/* ---------------- S10 积分商城 ---------------- */
function scrMall() {
    const goods = [
        { t: '品牌骑行头盔（哑光黑）', p: '2999 积分', g: 'linear-gradient(135deg,#334155,#0f172a)', ic: '<path d="M4 14a8 8 0 0 1 16 0v4H4zM4 16h16" stroke="#94a3b8" stroke-width="1.6"/>' },
        { t: '电池以旧换新抵扣券 ¥200', p: '1200 积分', g: 'linear-gradient(135deg,#dcfce7,#d1fae5)', ic: '<rect x="2" y="7" width="20" height="10" rx="2" stroke="#16a34a" stroke-width="1.6"/><path d="M6 10v4M10 10v4M14 10v4" stroke="#16a34a" stroke-width="1.6"/>' },
        { t: '双人雨衣（加厚反光条）', p: '899 积分', g: 'linear-gradient(135deg,#dbeafe,#e0f2fe)', ic: '<path d="M12 3a6 6 0 0 1 6 6v12l-6-3-6 3V9a6 6 0 0 1 6-6z" stroke="#2563eb" stroke-width="1.6"/>' },
        { t: '门店保养券（半年两次）', p: '1500 积分', g: 'linear-gradient(135deg,#fef3c7,#fde68a)', ic: '<path d="M14.5 6.5a4.5 4.5 0 0 0-6 5.6L3 17.6 6.4 21l5.5-5.5a4.5 4.5 0 0 0 5.6-6L14 13l-3-3z" stroke="#d97706" stroke-width="1.6"/>' }
    ];
    let h = '<div class="scr">' + sbar() + navbar('积分商城') +
        '<div style="background:linear-gradient(150deg,#0c1626,#12305e);margin:0 12px;border-radius:18px;padding:16px;color:#fff;display:flex;align-items:center;gap:14px">' +
        '<div><div style="font-size:10.5px;color:#8aa0b8">我的积分</div><b style="font-size:26px">4,200</b></div>' +
        '<div style="margin-left:auto;font-size:11px;background:rgba(255,209,102,.16);color:#ffd166;padding:7px 13px;border-radius:999px;cursor:pointer" onclick="pToast(\'签到 +10 积分 · 已连续 12 天\')">每日签到 +10 ›</div></div>' +
        '<div style="margin:12px 12px 0;background:linear-gradient(90deg,#00b07b,#008a60);border-radius:15px;padding:13px 15px;color:#fff;display:flex;align-items:center;gap:10px;cursor:pointer" onclick="pToast(\'活动详情：8 月骑行挑战赛（原型示意）\')">' +
        '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8"><path d="M12 2l2.4 4.9 5.4.8-3.9 3.8.9 5.4-4.8-2.5-4.8 2.5.9-5.4L4.2 7.7l5.4-.8z"/></svg>' +
        '<div style="flex:1"><b style="font-size:13.5px">8 月骑行挑战 · 月骑 300km 得限定勋章</b><div style="font-size:10.5px;color:rgba(255,255,255,.75);margin-top:3px">已完成 268.4 / 300 km · 剩 5 天</div></div><span style="font-size:11px">›</span></div>' +
        '<div class="sec-h" style="margin-top:16px"><b>积分兑换</b><span>规则 ›</span></div><div class="goods">';
    goods.forEach(g => {
        h += '<div class="good" onclick="pToast(\'兑换成功示意：扣除积分并生成取货码\')"><div class="g-img" style="background:' + g.g + '"><svg width="52" height="52" viewBox="0 0 24 24" fill="none">' + g.ic + '</svg></div>' +
            '<div class="g-t">' + g.t + '</div><div class="g-p"><b>' + g.p + '</b><span style="font-size:10.5px;color:var(--brand-d);border:1px solid var(--brand);border-radius:999px;padding:3px 11px;cursor:pointer">兑换</span></div></div>';
    });
    return h + '</div><div style="height:26px"></div></div>';
}

/* ---------------- S11 安全防盗设置 ---------------- */
function scrSecurity() {
    return '<div class="scr">' + sbar() + navbar('安全防盗') +
        '<div class="a-card"><div class="a-title" style="font-size:14px;margin-bottom:4px">防盗守护总览</div><div style="font-size:11.5px;color:var(--faint)">哨兵模式开启中 · 昨日成功拦截 1 次异动</div>' +
        '<div style="display:flex;gap:8px;margin-top:12px">' +
        ['<b style="color:#16a34a">1 次</b><span>异动记录</span>', '<b style="color:#16a34a">0 次</b><span>位移报警</span>', '<b style="color:#16a34a">3 个</b><span>守护围栏</span>'].map(s => {
            const p = s.split('</b>');
            return '<div style="flex:1;background:#f8fafc;border-radius:12px;padding:10px;text-align:center">' + p[0] + '</b><div style="font-size:10px;color:var(--muted);margin-top:2px">' + p[1] + '</div></div>';
        }).join('') + '</div></div>' +
        '<div class="sec-h"><b>报警设置</b></div>' +
        tgRow('振动报警', '车辆被移动 / 振动时推送', true) +
        tgRow('夜间加强守护', '22:00 - 07:00 灵敏度自动升高', true) +
        tgRow('拖车模式', '未解锁位移超 30m 紧急外呼', true) +
        tgRow('充电保护', '充满自动断电 · 高温暂停', true) +
        '<div class="sec-h"><b>灵敏度</b><span style="color:var(--brand-d)">3 级 · 平衡</span></div>' +
        '<div class="a-card"><div style="display:flex;gap:6px">' +
        ['1 级 高灵敏', '2 级', '3 级 平衡', '4 级', '5 级 低灵敏'].map((s, i) => '<div style="flex:1;text-align:center;font-size:10.5px;padding:9px 0;border-radius:10px;cursor:pointer;background:' + (i === 2 ? 'var(--brand)' : '#f1f5f9') + ';color:' + (i === 2 ? '#fff' : 'var(--muted)') + '" onclick="pToast(\'灵敏度已设为 ' + s + '\')">' + s + '</div>').join('') + '</div></div>' +
        '<div class="sec-h"><b>电子围栏</b><span>管理 ›</span></div>' +
        '<div class="cells">' +
        '<div class="cell"><div class="ci" style="background:#eef4ff"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#2563eb" stroke-width="2"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="1"/></svg></div><div class="ct"><b>莘庄家庭围栏</b><span>半径 1.2km · 出围栏推送</span></div><div class="tg on" onclick="this.classList.toggle(\'on\')"></div></div>' +
        '<div class="cell"><div class="ci" style="background:#f3f0ff"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#7c3aed" stroke-width="2"><path d="M12 21s7-5.4 7-11a7 7 0 1 0-14 0c0 5.6 7 11 7 11z"/><circle cx="12" cy="10" r="2.6"/></svg></div><div class="ct"><b>公司常驻点</b><span>半径 800m · 入围栏静音</span></div><div class="tg on" onclick="this.classList.toggle(\'on\')"></div></div></div>' +
        '<div class="a-card" style="display:flex;gap:10px;align-items:center"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#dc2626" stroke-width="2"><path d="M12 3 5 6v5c0 5 3.5 8 7 10 3.5-2 7-5 7-10V6zM12 9v4M12 16h.01"/></svg><div style="flex:1;font-size:12px;color:var(--text)"><b>紧急联系人</b><div style="font-size:10.5px;color:var(--faint);margin-top:2px">紧急事件将电话通知 138****6634</div></div><span style="font-size:11.5px;color:var(--brand-d);cursor:pointer" onclick="pToast(\'编辑紧急联系人\')">编辑</span></div>' +
        '<div style="height:26px"></div></div>';
}
function tgRow(t, s, on) {
    return '<div class="cells" style="margin-bottom:10px"><div class="cell"><div class="ct" style="flex:1"><b>' + t + '</b><span>' + s + '</span></div><div class="tg' + (on ? ' on' : '') + '" onclick="this.classList.toggle(\'on\');pToast(\'' + t + ' 已切换\')"></div></div></div>';
}

/* ---------------- S12 车辆健康 ---------------- */
function scrHealth() {
    const items = [
        ['电池系统', 'SOH 99.6% · 循环 87 次', '#16a34a', '优'],
        ['刹车系统', '前刹皮剩余 82%', '#16a34a', '优'],
        ['轮胎状态', '胎压正常 · 建议下次保养检查', '#16a34a', '优'],
        ['控制器', '无故障码 · 温度正常', '#16a34a', '优'],
        ['固件版本', '仪表 v2.4.0 → v2.4.1 可更新', '#d97706', '可更新'],
        ['灯光喇叭', '工作正常', '#16a34a', '优']
    ];
    let h = '<div class="scr">' + sbar() + navbar('车辆体检') +
        '<div style="text-align:center;padding:10px 0 4px"><div style="width:150px;height:150px;margin:0 auto;border-radius:50%;background:conic-gradient(#00c48c 0 98%, #e5eaf0 98% 100%);display:flex;align-items:center;justify-content:center"><div style="width:118px;height:118px;border-radius:50%;background:var(--bg);display:flex;flex-direction:column;align-items:center;justify-content:center"><b style="font-size:38px;color:var(--ink)">98</b><span style="font-size:11px;color:var(--faint)">健康分 · 优秀</span></div></div>' +
        '<div style="font-size:11.5px;color:var(--muted);margin-top:10px">上次体检：今天 08:12 · 共检查 23 项</div></div>' +
        '<div class="a-card" style="background:linear-gradient(135deg,#eef4ff,#f3f0ff);display:flex;gap:10px;align-items:center;cursor:pointer" onclick="pToast(\'开始固件更新：请保持车辆电量 >30% 且静止\')">' +
        '<div style="width:40px;height:40px;border-radius:13px;background:#fff;display:flex;align-items:center;justify-content:center;flex-shrink:0"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#7c3aed" stroke-width="2"><path d="M12 17V7M8 11l4-4 4 4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/></svg></div>' +
        '<div style="flex:1"><b style="font-size:13.5px;color:var(--ink)">发现可用更新</b><div style="font-size:11px;color:var(--faint);margin-top:2px">仪表 v2.4.1 · 骑行报告导出 + 低温电量修复 · 2.4MB</div></div>' +
        '<span style="font-size:11.5px;color:#7c3aed;border:1px solid #c4b5fd;border-radius:999px;padding:4px 12px">更新</span></div>';
    items.forEach(it => {
        h += '<div class="cells" style="margin-bottom:10px"><div class="cell"><div class="ct" style="flex:1"><b>' + it[0] + '</b><span>' + it[1] + '</span></div>' +
            '<span style="font-size:10.5px;padding:3px 9px;border-radius:999px;background:' + (it[2] === '#16a34a' ? '#dcfce7' : '#fef3c7') + ';color:' + it[2] + '">' + it[3] + '</span></div></div>';
    });
    return h + '<div style="height:26px"></div></div>';
}

/* ---------------- S13 AI 出行助理 ---------------- */
function scrAssistant() {
    return '<div class="scr">' + sbar() + navbar('AI 出行助理', true) +
        '<div style="margin:4px 12px 12px;padding:16px;border-radius:16px;background:linear-gradient(135deg,#1e2a45,#0f172a);position:relative;overflow:hidden">' +
        '<div style="position:absolute;top:-26px;right:-20px;width:110px;height:110px;border-radius:50%;background:radial-gradient(circle,rgba(124,58,237,.35),transparent 70%)"></div>' +
        '<div style="display:flex;align-items:center;gap:11px">' +
        '<div style="width:38px;height:38px;border-radius:12px;background:linear-gradient(135deg,#7c3aed,#2563eb);display:flex;align-items:center;justify-content:center;flex-shrink:0"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round"><path d="M9.5 3A3.5 3.5 0 0 0 6 6.5c-2 .5-3 2-3 4 0 1.2.5 2.3 1.4 3A4 4 0 0 0 6 20.5c.9.9 2.1 1.5 3.5 1.5V3zM14.5 3A3.5 3.5 0 0 1 18 6.5c2 .5 3 2 3 4 0 1.2-.5 2.3-1.4 3A4 4 0 0 1 18 20.5c-.9.9-2.1 1.5-3.5 1.5V3z"/></svg></div>' +
        '<div><div style="font-size:14.5px;font-weight:700;color:#fff">小星 · 您的智能骑行管家</div>' +
        '<div style="font-size:11px;color:#7d94aa;margin-top:2px">已连接车辆 · 实时读取车况与续航</div></div></div></div>' +
        /* 对话流 */
        '<div style="margin:0 12px">' +
        '<div style="text-align:center;font-size:10.5px;color:var(--faint);margin:8px 0">今天 09:24</div>' +
        /* 用户气泡 */
        '<div style="display:flex;justify-content:flex-end;margin-bottom:12px"><div style="max-width:78%;background:var(--brand);color:#fff;font-size:12.5px;line-height:1.7;padding:10px 13px;border-radius:14px 14px 4px 14px">下午 3 点要去浦东机场接人，来回大概 90km，现在电量够吗？</div></div>' +
        /* AI 气泡 */
        '<div style="display:flex;gap:9px;margin-bottom:12px">' +
        '<div style="width:28px;height:28px;border-radius:9px;background:linear-gradient(135deg,#7c3aed,#2563eb);flex-shrink:0;display:flex;align-items:center;justify-content:center;font-size:11px;color:#fff;font-weight:700">星</div>' +
        '<div style="flex:1;background:#fff;border-radius:4px 14px 14px 14px;padding:11px 13px;box-shadow:0 1px 4px rgba(15,23,42,.05)">' +
        '<div style="font-size:12.5px;color:var(--ink);line-height:1.75">根据当前电量 <b>76%（续航 68km）</b>，往返 90km <b style="color:#dc2626">缺口约 22km</b>。已结合实时路况与您的骑行习惯（近 30 天能耗）计算：</div>' +
        '<div style="margin-top:9px;display:grid;grid-template-columns:1fr 1fr;gap:7px">' +
        '<div style="background:#f0f9ff;border-radius:9px;padding:8px 10px"><div style="font-size:10px;color:#64748b">推荐方案</div><div style="font-size:11.5px;color:#0369a1;font-weight:700;margin-top:2px">回程换电 1 次</div></div>' +
        '<div style="background:#f0fdf4;border-radius:9px;padding:8px 10px"><div style="font-size:10px;color:#64748b">全程耗时</div><div style="font-size:11.5px;color:#15803d;font-weight:700;margin-top:2px">+4 分钟</div></div></div>' +
        '<div style="margin-top:9px;display:flex;gap:7px">' +
        '<div style="flex:1;text-align:center;background:var(--brand);color:#fff;font-size:11.5px;font-weight:600;padding:8px 0;border-radius:9px;cursor:pointer" onclick="gotoScr(\'plan\')">生成补能路线</div>' +
        '<div style="flex:1;text-align:center;background:#f1f5f9;color:#334155;font-size:11.5px;font-weight:600;padding:8px 0;border-radius:9px;cursor:pointer" onclick="pToast(\'已订阅返程换电提醒：电量低于 30% 时推送\')">订阅提醒</div></div></div></div>' +
        /* 车辆主动上报 */
        '<div style="display:flex;gap:9px;margin-bottom:12px">' +
        '<div style="width:28px;height:28px;border-radius:9px;background:#0f766e;flex-shrink:0;display:flex;align-items:center;justify-content:center"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><path d="M12 3 2 20h20zM12 9v5M12 17.5h.01"/></svg></div>' +
        '<div style="flex:1;background:#fff7e8;border:1px solid #ffe3b3;border-radius:4px 12px 12px 12px;padding:10px 12px">' +
        '<div style="font-size:11px;color:#b45309;font-weight:700">车辆主动上报</div>' +
        '<div style="font-size:12px;color:#8a5a10;line-height:1.7;margin-top:3px">检测到左前刹车片磨损临界（置信度 88%），建议接机途中顺路至「物联网·徐汇标准店」检测，已为您预留 17:30 快检位。</div>' +
        '<div style="margin-top:7px;font-size:11px;color:#0369a1;font-weight:600;cursor:pointer" onclick="pToast(\'已接受预留：17:30 徐汇店快检（约 20 分钟）\')">接受预留 ›</div></div></div>' +
        '</div>' +
        /* 快捷提问 */
        '<div style="margin:0 12px 10px"><div style="font-size:11px;color:var(--faint);margin-bottom:7px">您可以这样问我</div>' +
        '<div style="display:flex;flex-wrap:wrap;gap:7px">' +
        '<span class="ai-chip" onclick="pToast(\'最近换电柜：莘庄商务区南门 1.2km · 3 块满电\')">附近的满电换电柜</span>' +
        '<span class="ai-chip" onclick="pToast(\'本周骑行 86km · 减排 CO₂ 2.1kg · 超越 82% 骑友\')">本周骑了多少公里</span>' +
        '<span class="ai-chip" onclick="pToast(\'电池健康度 96 分 · 预计 14 个月后衰减至 85%，届时可享免费均衡养护\')">电池还能用多久</span>' +
        '<span class="ai-chip" onclick="pToast(\'已开启模拟：明日 07:30 电量充至 80% 自动停止（谷段电价省钱 22%）\')">明早出门前充满电</span></div></div>' +
        /* 输入框 */
        '<div style="position:sticky;bottom:56px;margin:0 12px;display:flex;gap:9px;align-items:center;background:#fff;border-radius:999px;padding:8px 8px 8px 16px;box-shadow:0 2px 12px rgba(15,23,42,.08)">' +
        '<span style="font-size:12.5px;color:var(--faint);flex:1">向小星提问…</span>' +
        '<div style="width:32px;height:32px;border-radius:50%;background:var(--brand);display:flex;align-items:center;justify-content:center;cursor:pointer" onclick="pToast(\'原型演示：支持语音与文字输入\')"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"><path d="m12 19V5M5 12l7-7 7 7"/></svg></div></div>' +
        '<div style="height:70px"></div></div>';
}
/* ---------------- S14 AI 智慧出行调度中心（工业级 MaaS） ---------------- */
function scrPlan() {
    return '<div class="scr">' + sbar() + navbar('AI 智慧出行调度', true) +
        /* === 工业级顶部：MaaS 调度驾驶舱 === */
        '<div style="margin:4px 12px 12px;background:linear-gradient(135deg,#0c1f3a,#1e3a8a 55%,#0d5b46);border-radius:18px;padding:16px;color:#fff;position:relative;overflow:hidden">' +
        '<div style="position:absolute;top:-30px;right:-20px;width:140px;height:140px;border-radius:50%;background:radial-gradient(circle,rgba(79,214,165,.4),transparent 70%)"></div>' +
        '<div style="position:absolute;bottom:-50px;left:-30px;width:160px;height:160px;border-radius:50%;background:radial-gradient(circle,rgba(124,58,237,.25),transparent 70%)"></div>' +
        '<div style="display:flex;align-items:center;gap:6px;font-size:10.5px;color:#7dd8b5;letter-spacing:1px;margin-bottom:6px">' +
        '<span style="width:6px;height:6px;border-radius:50%;background:#4fd6a5;box-shadow:0 0 6px #4fd6a5"></span>CLOUD MAAS · 工业级出行即服务平台' +
        '</div>' +
        '<div style="display:flex;align-items:baseline;gap:8px">' +
        '<b style="font-size:28px;letter-spacing:-.5px">智能出行编排</b>' +
        '</div>' +
        '<div style="font-size:11px;color:#7dd8b5;margin-top:3px">跨城通勤 · 同城物流 · 城际顺风 · 共享微公交</div>' +
        '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:12px">' +
        '<div style="background:rgba(255,255,255,.06);border:1px solid rgba(79,214,165,.18);border-radius:9px;padding:8px 6px;text-align:center"><div style="font-size:9px;color:#7d94aa">实时车辆</div><div style="font-size:13px;font-weight:800;color:#4fd6a5;margin-top:2px">486 万</div></div>' +
        '<div style="background:rgba(255,255,255,.06);border:1px solid rgba(79,214,165,.18);border-radius:9px;padding:8px 6px;text-align:center"><div style="font-size:9px;color:#7d94aa">同城订单</div><div style="font-size:13px;font-weight:800;color:#fbbf24;margin-top:2px">2.4 万/日</div></div>' +
        '<div style="background:rgba(255,255,255,.06);border:1px solid rgba(79,214,165,.18);border-radius:9px;padding:8px 6px;text-align:center"><div style="font-size:9px;color:#7d94aa">运力匹配</div><div style="font-size:13px;font-weight:800;color:#a78bfa;margin-top:2px">98.6%</div></div>' +
        '<div style="background:rgba(255,255,255,.06);border:1px solid rgba(79,214,165,.18);border-radius:9px;padding:8px 6px;text-align:center"><div style="font-size:9px;color:#7d94aa">AI 模型</div><div style="font-size:13px;font-weight:800;color:#38bdf8;margin-top:2px">v3.2</div></div>' +
        '</div></div>' +
        /* === 工业级 Tab：场景切换 === */
        '<div style="margin:0 12px 12px;display:flex;gap:6px;overflow-x:auto;padding-bottom:2px">' +
        '<div style="flex-shrink:0;display:flex;align-items:center;gap:5px;padding:7px 13px;border-radius:999px;background:linear-gradient(135deg,#00c48c,#0ea5e9);color:#fff;font-size:11.5px;font-weight:600"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 11h14l-1.5-4H6.5zM6.5 11v6h11v-6M4 17h16"/><circle cx="8.5" cy="19" r="1.2"/><circle cx="15.5" cy="19" r="1.2"/></svg>个人出行</div>' +
        '<div style="flex-shrink:0;padding:7px 13px;border-radius:999px;background:#fff;color:var(--ink);font-size:11.5px;font-weight:600;box-shadow:0 1px 3px rgba(15,23,42,.06);cursor:pointer" onclick="pToast(\'已切换：同城货运（按需匹配最近骑手）\')">同城货运</div>' +
        '<div style="flex-shrink:0;padding:7px 13px;border-radius:999px;background:#fff;color:var(--ink);font-size:11.5px;font-weight:600;box-shadow:0 1px 3px rgba(15,23,42,.06);cursor:pointer" onclick="pToast(\'已切换：城际顺风（往返车辆 0 空驶）\')">城际顺风</div>' +
        '<div style="flex-shrink:0;padding:7px 13px;border-radius:999px;background:#fff;color:var(--ink);font-size:11.5px;font-weight:600;box-shadow:0 1px 3px rgba(15,23,42,.06);cursor:pointer" onclick="pToast(\'已切换：企业车队（多人协同调度）\')">企业车队</div>' +
        '<div style="flex-shrink:0;padding:7px 13px;border-radius:999px;background:#fff;color:var(--ink);font-size:11.5px;font-weight:600;box-shadow:0 1px 3px rgba(15,23,42,.06);cursor:pointer" onclick="pToast(\'已切换：微公交（社区拼车）\')">微公交</div>' +
        '</div>' +
        /* === 路线信息卡 === */
        '<div style="margin:0 12px 10px;background:#fff;border-radius:14px;padding:12px 14px;box-shadow:0 1px 4px rgba(15,23,42,.05)">' +
        '<div style="display:flex;align-items:center;gap:10px;font-size:13px;color:var(--ink)">' +
        '<span style="width:8px;height:8px;border-radius:50%;background:#00c48c;box-shadow:0 0 0 3px rgba(0,196,140,.15)"></span>当前位置 · 莘庄商务区' +
        '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="2" style="margin:0 2px"><path d="M12 5v14M5 12l7 7 7-7"/></svg>' +
        '<span style="width:8px;height:8px;border-radius:50%;background:#dc2626;box-shadow:0 0 0 3px rgba(220,38,38,.12)"></span><b>浦东机场 T2</b></div>' +
        '<div style="font-size:10.5px;color:var(--faint);margin-top:6px">单程 45km · 往返 90km · 实时路况良好 · 预计节省 ¥28 油费</div></div>' +
        /* === 工业级：多模式出行链 === */
        '<div style="margin:0 12px 12px;background:linear-gradient(135deg,#1e2a45,#0f172a);border-radius:16px;padding:15px 16px;color:#fff">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px"><div style="font-size:12.5px;color:#7dd8b5">AI 多模式出行链 · 6 段最优编排</div><div style="font-size:10px;color:#4fd6a5;background:rgba(79,214,165,.12);border:1px solid rgba(79,214,165,.3);padding:2px 8px;border-radius:999px">推荐</div></div>' +
        /* 时间轴 */
        '<div style="position:relative;padding-left:18px;margin-left:4px;border-left:2px solid rgba(255,255,255,.12)">' +
        '<div style="position:absolute;left:-5px;top:4px;width:8px;height:8px;border-radius:50%;background:#4fd6a5"></div>' +
        '<div style="position:absolute;left:-5px;top:42px;width:8px;height:8px;border-radius:50%;background:#38bdf8"></div>' +
        '<div style="position:absolute;left:-5px;top:80px;width:8px;height:8px;border-radius:50%;background:#fbbf24"></div>' +
        '<div style="position:absolute;left:-5px;top:118px;width:8px;height:8px;border-radius:50%;background:#a78bfa"></div>' +
        '<div style="margin-bottom:14px"><div style="display:flex;align-items:center;gap:6px"><b style="font-size:11.5px">15:00 出发 · 物联网 V3 智驾</b><span style="font-size:9px;background:rgba(79,214,165,.2);color:#4fd6a5;padding:1px 6px;border-radius:999px">S1</span></div><div style="font-size:10px;color:#7d94aa;margin-top:1px">莘庄 → 中环高架 · 35km · 50min</div></div>' +
        '<div style="margin-bottom:14px"><div style="display:flex;align-items:center;gap:6px"><b style="font-size:11.5px">15:50 中环换电点</b><span style="font-size:9px;background:rgba(56,189,248,.2);color:#38bdf8;padding:1px 6px;border-radius:999px">S2</span></div><div style="font-size:10px;color:#7d94aa;margin-top:1px">30 秒极速换电 · 排队 0 人</div></div>' +
        '<div style="margin-bottom:14px"><div style="display:flex;align-items:center;gap:6px"><b style="font-size:11.5px">15:51 接驳地铁 2 号线</b><span style="font-size:9px;background:rgba(251,191,36,.2);color:#fbbf24;padding:1px 6px;border-radius:999px">S3</span></div><div style="font-size:10px;color:#7d94aa;margin-top:1px">龙阳路 → 浦东机场 · 8 站 · 28min</div></div>' +
        '<div><div style="display:flex;align-items:center;gap:6px"><b style="font-size:11.5px">16:20 到达 T2</b><span style="font-size:9px;background:rgba(167,139,250,.2);color:#a78bfa;padding:1px 6px;border-radius:999px">S4</span></div><div style="font-size:10px;color:#7d94aa;margin-top:1px">接机人位置已同步至机场 P4</div></div>' +
        '</div>' +
        '<div style="display:flex;gap:6px;margin-top:10px">' +
        '<div style="flex:1;background:rgba(255,255,255,.06);border-radius:9px;padding:8px 10px"><div style="font-size:9.5px;color:#7d94aa">总耗时</div><div style="font-size:12.5px;font-weight:700;color:#fff;margin-top:2px">80 分钟</div></div>' +
        '<div style="flex:1;background:rgba(255,255,255,.06);border-radius:9px;padding:8px 10px"><div style="font-size:9.5px;color:#7d94aa">总费用</div><div style="font-size:12.5px;font-weight:700;color:#4fd6a5;margin-top:2px">¥12.5</div></div>' +
        '<div style="flex:1;background:rgba(255,255,255,.06);border-radius:9px;padding:8px 10px"><div style="font-size:9.5px;color:#7d94aa">碳减排</div><div style="font-size:12.5px;font-weight:700;color:#fbbf24;margin-top:2px">3.2 kg</div></div>' +
        '<div style="flex:1;background:rgba(79,214,165,.18);border:1px solid rgba(79,214,165,.3);border-radius:9px;padding:8px 10px"><div style="font-size:9.5px;color:#7dd8b5">比自驾省</div><div style="font-size:12.5px;font-weight:700;color:#4fd6a5;margin-top:2px">¥82</div></div>' +
        '</div></div>' +
        /* === 工业级：实时调度地图 === */
        '<div style="margin:0 12px 12px;background:#fff;border-radius:14px;padding:12px 14px;box-shadow:0 1px 4px rgba(15,23,42,.05)">' +
        '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px"><b style="font-size:13.5px;color:var(--ink)">实时调度 · 城市交通态势</b><span style="font-size:10px;color:var(--brand);font-weight:600;cursor:pointer" onclick="pToast(\'已切换：5G+北斗高精度地图\')">高清 ›</span></div>' +
        '<div style="position:relative;background:#0c2438;border-radius:11px;overflow:hidden;height:160px">' +
        '<svg viewBox="0 0 340 160" style="width:100%;height:100%">' +
        '<defs><pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M 20 0 L 0 0 0 20" fill="none" stroke="#1e3a5f" stroke-width=".3"/></pattern></defs>' +
        '<rect width="340" height="160" fill="url(#grid)"/>' +
        '<path d="M-10 50 Q 100 30 200 60 T 350 50" fill="none" stroke="#3b82f6" stroke-width="14" opacity=".3"/>' +
        '<path d="M-10 50 Q 100 30 200 60 T 350 50" fill="none" stroke="#fff" stroke-width="6"/>' +
        '<path d="M0 110 H340" fill="none" stroke="#1e40af" stroke-width="12" opacity=".3"/>' +
        '<path d="M0 110 H340" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="8 6"/>' +
        '<path d="M30 130 L 100 130 L 120 80 L 200 60 L 280 50 L 320 30" fill="none" stroke="#22c55e" stroke-width="3" stroke-dasharray="6 4" stroke-linecap="round"/>' +
        '<circle cx="30" cy="130" r="5" fill="#10b981"/><text x="38" y="146" font-size="8" fill="#10b981">起点</text>' +
        '<circle cx="120" cy="80" r="4" fill="#38bdf8"/><text x="128" y="76" font-size="8" fill="#38bdf8">S2 换电</text>' +
        '<circle cx="200" cy="60" r="4" fill="#fbbf24"/><text x="208" y="56" font-size="8" fill="#fbbf24">S3 地铁</text>' +
        '<circle cx="320" cy="30" r="5" fill="#dc2626"/><text x="290" y="22" font-size="8" fill="#dc2626">T2 机场</text>' +
        '<g><circle cx="60" cy="128" r="3" fill="#fbbf24"><animate attributeName="opacity" values="1;.3;1" dur="2s" repeatCount="indefinite"/></circle><circle cx="150" cy="78" r="3" fill="#fbbf24"><animate attributeName="opacity" values=".3;1;.3" dur="2s" repeatCount="indefinite"/></circle><circle cx="240" cy="55" r="3" fill="#a78bfa"><animate attributeName="opacity" values="1;.3;1" dur="1.5s" repeatCount="indefinite"/></circle><circle cx="290" cy="48" r="3" fill="#a78bfa"><animate attributeName="opacity" values=".3;1;.3" dur="1.5s" repeatCount="indefinite"/></circle></g>' +
        '<rect x="195" y="100" width="50" height="14" fill="#dc2626" opacity=".85" rx="3"/><text x="200" y="111" font-size="8" fill="#fff" font-weight="700">拥堵 3.2km</text>' +
        '<rect x="265" y="62" width="40" height="14" fill="#f59e0b" opacity=".85" rx="3"/><text x="270" y="73" font-size="8" fill="#fff" font-weight="700">缓行</text>' +
        '</svg>' +
        '<div style="position:absolute;top:8px;left:8px;background:rgba(12,36,56,.85);border-radius:8px;padding:5px 9px;display:flex;align-items:center;gap:6px"><span style="width:6px;height:6px;border-radius:50%;background:#22c55e"></span><span style="font-size:10px;color:#cbd5e1">5G 实时路况</span></div>' +
        '<div style="position:absolute;top:8px;right:8px;background:rgba(12,36,56,.85);border-radius:8px;padding:5px 9px;font-size:10px;color:#cbd5e1">3.6万车在网</div>' +
        '</div></div>' +
        /* === 工业级：智能顺风匹配 === */
        '<div style="margin:0 12px 12px;background:linear-gradient(135deg,#fff7ed,#fef3c7);border:1px solid #fde68a;border-radius:14px;padding:13px">' +
        '<div style="display:flex;align-items:center;gap:8px;margin-bottom:10px">' +
        '<div style="width:30px;height:30px;border-radius:9px;background:linear-gradient(135deg,#f59e0b,#d97706);display:flex;align-items:center;justify-content:center"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><path d="M9 17V7l3-3 3 3v10M5 13h14M7 17h10"/></svg></div>' +
        '<div style="flex:1"><b style="font-size:13px;color:#92400e">AI 顺风匹配 · 让车辆 0 空驶</b><div style="font-size:10px;color:#b45309;margin-top:1px">与您的路线重合度 &gt;70% 的订单</div></div>' +
        '<span style="font-size:9.5px;background:rgba(220,38,38,.15);color:#dc2626;padding:2px 7px;border-radius:999px;font-weight:700">HOT</span>' +
        '</div>' +
        '<div style="background:#fff;border-radius:11px;padding:10px 12px;margin-bottom:8px;display:flex;align-items:center;gap:10px">' +
        '<div style="width:38px;height:38px;border-radius:11px;background:linear-gradient(135deg,#fed7aa,#fdba74);display:flex;align-items:center;justify-content:center;flex-shrink:0"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#9a3412" stroke-width="1.8"><path d="M3 7h13l4 4v6H3zM7 11h10M3 17h17"/></svg></div>' +
        '<div style="flex:1"><b style="font-size:12.5px;color:var(--ink)">陆家嘴 → 浦东机场 T2</b>' +
        '<div style="font-size:10.5px;color:var(--faint);margin-top:2px;line-height:1.5">3 件快递 · 8.2kg · 顺路 92% · <b style="color:#d97706">可赚 ¥18</b></div></div>' +
        '<div style="text-align:right"><div style="font-size:10px;color:#64748b">取件</div><div style="font-size:11.5px;font-weight:700;color:#0f172a">15:25</div></div></div>' +
        '<div style="background:#fff;border-radius:11px;padding:10px 12px;display:flex;align-items:center;gap:10px">' +
        '<div style="width:38px;height:38px;border-radius:11px;background:linear-gradient(135deg,#bae6fd,#7dd3fc);display:flex;align-items:center;justify-content:center;flex-shrink:0"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0369a1" stroke-width="1.8"><circle cx="9" cy="7" r="3"/><path d="M3 21v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2M17 11h6M19.5 14h3"/></svg></div>' +
        '<div style="flex:1"><b style="font-size:12.5px;color:var(--ink)">张江高科 · 拼车</b>' +
        '<div style="font-size:10.5px;color:var(--faint);margin-top:2px;line-height:1.5">1 位乘客 · 顺路 78% · <b style="color:#d97706">可赚 ¥9</b></div></div>' +
        '<div style="text-align:right"><div style="font-size:10px;color:#64748b">出发</div><div style="font-size:11.5px;font-weight:700;color:#0f172a">15:42</div></div></div></div>' +
        /* === 工业级：智能能源补给链 === */
        '<div style="margin:0 12px 12px;background:#fff;border-radius:14px;padding:14px;box-shadow:0 1px 4px rgba(15,23,42,.05)">' +
        '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:11px">' +
        '<b style="font-size:13.5px;color:var(--ink)">智能能源补给链</b><span style="font-size:10px;color:var(--brand);font-weight:600;cursor:pointer" onclick="pToast(\'已调用：全国 4,860 站点实时数据\')">查看全国 ›</span></div>' +
        '<div style="display:flex;align-items:center;gap:4px;margin-bottom:10px">' +
        '<div style="flex:1;text-align:center"><div style="font-size:17px;font-weight:800;color:#0f172a">76%</div><div style="font-size:9.5px;color:var(--faint);margin-top:2px">出发电量</div></div>' +
        '<div style="flex:2.4;height:8px;border-radius:4px;background:#f1f5f9;position:relative;overflow:hidden"><i style="position:absolute;left:0;top:0;bottom:0;width:100%;border-radius:4px;background:linear-gradient(90deg,#00c48c 0 50%,#f59e0b 50% 78%,#ef4444 78% 100%)"></i><span style="position:absolute;left:78%;top:-3px;width:2px;height:14px;background:#fff;border-radius:1px;border:1px solid #94a3b8"></span></div>' +
        '<div style="flex:1;text-align:center"><div style="font-size:17px;font-weight:800;color:#f59e0b">18%</div><div style="font-size:9.5px;color:var(--faint);margin-top:2px">返程到家</div></div></div>' +
        '<div style="display:flex;gap:6px">' +
        '<div style="flex:1;background:#f0f9ff;border-radius:9px;padding:8px 10px"><div style="font-size:9.5px;color:#0369a1">去程 45km 后</div><div style="font-size:12.5px;font-weight:700;color:#0369a1;margin-top:2px">52%</div></div>' +
        '<div style="flex:1;background:#f0fdf4;border-radius:9px;padding:8px 10px"><div style="font-size:9.5px;color:#16a34a">P4 换电</div><div style="font-size:12.5px;font-weight:700;color:#16a34a;margin-top:2px">3 分钟</div></div>' +
        '<div style="flex:1;background:#fef3c7;border-radius:9px;padding:8px 10px"><div style="font-size:9.5px;color:#92400e">谷电充电</div><div style="font-size:12.5px;font-weight:700;color:#92400e;margin-top:2px">省 ¥1.6</div></div></div></div>' +
        /* === 工业级：碳账户（移动出行场景） === */
        '<div style="margin:0 12px 12px;background:linear-gradient(135deg,#ecfdf5,#d1fae5);border:1px solid #a7f3d0;border-radius:14px;padding:13px">' +
        '<div style="display:flex;align-items:center;gap:8px;margin-bottom:10px">' +
        '<div style="width:30px;height:30px;border-radius:9px;background:linear-gradient(135deg,#22c55e,#16a34a);display:flex;align-items:center;justify-content:center"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><path d="M12 2C8 6 8 10 12 14M12 14c4 4 4 8 0 12M12 14V2"/></svg></div>' +
        '<div style="flex:1"><b style="font-size:13.5px;color:#065f46">本次行程碳积分</b><div style="font-size:10px;color:#047857;margin-top:1px">按工信部 GB/T 24040 核算方法</div></div>' +
        '<div style="text-align:right"><b style="font-size:18px;color:#065f46">+3.2</b><div style="font-size:9px;color:#047857">kgCO₂e</div></div>' +
        '</div>' +
        '<div style="display:flex;gap:6px">' +
        '<div style="flex:1;background:rgba(255,255,255,.7);border-radius:9px;padding:8px;text-align:center"><div style="font-size:9px;color:#047857">电车替代油车</div><div style="font-size:11px;font-weight:800;color:#065f46;margin-top:1px">2.4 kg</div></div>' +
        '<div style="flex:1;background:rgba(255,255,255,.7);border-radius:9px;padding:8px;text-align:center"><div style="font-size:9px;color:#047857">地铁接驳</div><div style="font-size:11px;font-weight:800;color:#065f46;margin-top:1px">0.5 kg</div></div>' +
        '<div style="flex:1;background:rgba(255,255,255,.7);border-radius:9px;padding:8px;text-align:center"><div style="font-size:9px;color:#047857">顺风匹配</div><div style="font-size:11px;font-weight:800;color:#065f46;margin-top:1px">0.3 kg</div></div>' +
        '<div style="flex:1;background:linear-gradient(135deg,#16a34a,#15803d);border-radius:9px;padding:8px;color:#fff;text-align:center"><div style="font-size:9px;opacity:.85">合计可兑</div><div style="font-size:11.5px;font-weight:800;margin-top:1px">¥2.8</div></div>' +
        '</div></div>' +
        /* === 工业级：途中备选换电柜 === */
        '<div style="margin:0 12px 12px"><div style="font-size:13px;font-weight:700;color:var(--ink);margin-bottom:8px">途中备选能源补给点</div>' +
        '<div style="background:#fff;border-radius:13px;padding:11px 13px;margin-bottom:8px;display:flex;align-items:center;gap:10px;box-shadow:0 1px 4px rgba(15,23,42,.05)">' +
        '<div style="width:36px;height:36px;border-radius:11px;background:#eef4ff;display:flex;align-items:center;justify-content:center;flex-shrink:0"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#2563eb" stroke-width="2"><rect x="2" y="7" width="17" height="10" rx="2"/><path d="M22 10v4M6 10v4M10 10v4"/></svg></div>' +
        '<div style="flex:1"><b style="font-size:12.5px;color:var(--ink)">S2 沪闵高架 · 入口换电站</b><div style="font-size:10.5px;color:var(--faint);margin-top:3px">距路线 300m · 满电 5 块 · 无需排队</div></div>' +
        '<div style="font-size:11px;color:var(--brand);font-weight:700;cursor:pointer" onclick="pToast(\'已加入途经点：返程自动导航至该换电柜\')">设为途经</div></div>' +
        '<div style="background:#fff;border-radius:13px;padding:11px 13px;display:flex;align-items:center;gap:10px;box-shadow:0 1px 4px rgba(15,23,42,.05)">' +
        '<div style="width:36px;height:36px;border-radius:11px;background:#e6f7f1;display:flex;align-items:center;justify-content:center;flex-shrink:0"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#00a870" stroke-width="2"><rect x="2" y="7" width="17" height="10" rx="2"/><path d="M22 10v4M6 10v4M10 10v4"/></svg></div>' +
        '<div style="flex:1"><b style="font-size:12.5px;color:var(--ink)">机场 P4 停车区换电柜</b><div style="font-size:10.5px;color:var(--faint);margin-top:3px">接机步行 2 分钟 · 满电 8 块 · 月卡可刷</div></div>' +
        '<div style="font-size:11px;color:var(--brand);font-weight:700;cursor:pointer" onclick="pToast(\'已锁定仓位：到达后扫码即换，超时 15 分钟自动释放\')">锁定仓位</div></div></div>' +
        /* === 工业级：行动按钮 === */
        '<div style="display:flex;gap:9px;margin:10px 12px 0">' +
        '<div style="flex:1;text-align:center;padding:11px 0;border-radius:12px;background:#f1f5f9;font-size:12.5px;font-weight:600;color:#334155;cursor:pointer" onclick="pToast(\'已同步至车辆仪表：出发时自动导航\')">同步到仪表</div>' +
        '<div style="flex:1.4;text-align:center;padding:11px 0;border-radius:12px;background:linear-gradient(135deg,#00c48c,#0ea5e9);font-size:12.5px;font-weight:700;color:#fff;cursor:pointer;box-shadow:0 4px 12px rgba(0,196,140,.3)" onclick="pToast(\'方案已保存 · 低电量自动推送换电导航\')">开始 AI 编排出行</div></div>' +
        /* === 底部：行业级数据 === */
        '<div style="margin:10px 12px 0;background:linear-gradient(135deg,#0c1f3a,#1e3a8a 55%,#0d5b46);border-radius:12px;padding:11px 14px;color:#fff;display:flex;align-items:center;justify-content:space-around">' +
        '<div style="text-align:center"><b style="font-size:14px;color:#4fd6a5">486 万</b><div style="font-size:9.5px;color:#94a3b8">车次/日</div></div>' +
        '<div style="width:1px;height:24px;background:rgba(255,255,255,.15)"></div>' +
        '<div style="text-align:center"><b style="font-size:14px;color:#fbbf24">¥2.4 亿</b><div style="font-size:9.5px;color:#94a3b8">用户日省</div></div>' +
        '<div style="width:1px;height:24px;background:rgba(255,255,255,.15)"></div>' +
        '<div style="text-align:center"><b style="font-size:14px;color:#a78bfa">3,820 t</b><div style="font-size:9.5px;color:#94a3b8">碳减排/日</div></div>' +
        '</div>' +
        '<div style="height:30px"></div></div>';
}

/* ---------------- S15 功能订阅商城（软件定义车型） ---------------- */
function scrSubscribe() {
    return '<div class="scr">' + sbar() + navbar('功能商城 · 让车常用常新', true) +
        /* 顶部权益卡 */
        '<div style="margin:4px 12px 12px;background:linear-gradient(135deg,#1e2a45,#0f172a);border-radius:16px;padding:14px 16px;color:#fff;position:relative;overflow:hidden">' +
        '<div style="position:absolute;top:-20px;right:-20px;width:120px;height:120px;border-radius:50%;background:radial-gradient(circle,rgba(245,158,11,.32),transparent 70%)"></div>' +
        '<div style="font-size:11.5px;color:#7d94aa">您的爱车支持升级</div>' +
        '<div style="font-size:18px;font-weight:800;margin-top:4px">物联网 V3 Pro · 冠航版</div>' +
        '<div style="display:flex;gap:8px;margin-top:10px">' +
        '<div style="background:rgba(255,255,255,.08);border-radius:9px;padding:8px 10px;flex:1"><div style="font-size:9.5px;color:#7d94aa">已开通</div><div style="font-size:14px;font-weight:800;margin-top:2px">3 项</div></div>' +
        '<div style="background:rgba(255,255,255,.08);border-radius:9px;padding:8px 10px;flex:1"><div style="font-size:9.5px;color:#7d94aa">可升级</div><div style="font-size:14px;font-weight:800;margin-top:2px;color:#fbbf24">12 项</div></div>' +
        '<div style="background:rgba(255,255,255,.08);border-radius:9px;padding:8px 10px;flex:1"><div style="font-size:9.5px;color:#7d94aa">本月消费</div><div style="font-size:14px;font-weight:800;margin-top:2px;color:#4fd6a5">¥29.8</div></div></div></div>' +
        /* 限时 banner */
        '<div style="margin:0 12px 12px;background:linear-gradient(90deg,#fef3c7,#fff7ed);border:1px solid #fde68a;border-radius:13px;padding:11px 13px;display:flex;align-items:center;gap:10px">' +
        '<div style="width:30px;height:30px;border-radius:50%;background:linear-gradient(135deg,#f59e0b,#d97706);display:flex;align-items:center;justify-content:center;flex-shrink:0"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2"><path d="M12 2v6M12 17.5h.01M2 20h20"/></svg></div>' +
        '<div style="flex:1"><b style="font-size:12.5px;color:#92400e">8 月限时：年付 7 折</b><div style="font-size:11px;color:#b45309;margin-top:2px">距结束 03 天 11:42:18</div></div>' +
        '<div style="background:#d97706;color:#fff;font-size:11px;font-weight:700;padding:5px 11px;border-radius:999px;cursor:pointer" onclick="pToast(\'已切换至年付模式，自动应用 7 折优惠\')">立即查看</div></div>' +
        /* 分类切换 */
        '<div style="margin:0 12px 12px;display:flex;gap:7px;overflow-x:auto">' +
        '<span class="ai-chip on" style="background:#0f172a;color:#fff;border-color:#0f172a">全部</span>' +
        '<span class="ai-chip" onclick="pToast(\'已筛选：操控增强类\')">操控增强</span>' +
        '<span class="ai-chip" onclick="pToast(\'已筛选：安全类\')">安全</span>' +
        '<span class="ai-chip" onclick="pToast(\'已筛选：舒适类\')">舒适</span>' +
        '<span class="ai-chip" onclick="pToast(\'已筛选：娱乐类\')">娱乐</span></div>' +
        /* 功能卡列表 */
        '<div style="margin:0 12px">' +
        /* 1. 暖手 */
        '<div style="background:#fff;border-radius:14px;padding:13px;margin-bottom:10px;box-shadow:0 1px 4px rgba(15,23,42,.05)">' +
        '<div style="display:flex;align-items:flex-start;gap:11px">' +
        '<div style="width:46px;height:46px;border-radius:13px;background:linear-gradient(135deg,#fef3c7,#fde68a);display:flex;align-items:center;justify-content:center;flex-shrink:0"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#d97706" stroke-width="1.8"><path d="M12 3v4M8 5l4-2 4 2M6 8h12l-1 13H7z"/></svg></div>' +
        '<div style="flex:1"><div style="display:flex;align-items:center;gap:6px"><b style="font-size:13.5px;color:var(--ink)">冬季暖手</b><span style="font-size:9.5px;background:#dcfce7;color:#15803d;padding:2px 6px;border-radius:999px">冬季热销 TOP1</span></div>' +
        '<div style="font-size:11.5px;color:var(--faint);margin-top:3px;line-height:1.6">冬天拧动车把的 3 秒即可升温至 38℃，<b>1 个月省下 60 副手套钱</b></div>' +
        '<div style="display:flex;align-items:center;gap:10px;margin-top:9px">' +
        '<div><span style="font-size:15px;font-weight:800;color:#d97706">¥9.9</span><span style="font-size:10.5px;color:var(--faint);text-decoration:line-through;margin-left:4px">¥19.9</span><span style="font-size:10.5px;color:var(--faint);margin-left:3px">/月</span></div>' +
        '<div style="margin-left:auto"><span style="font-size:10.5px;color:var(--faint);margin-right:6px">年付</span><span style="font-size:13px;font-weight:800;color:#0d9488">¥83.2</span></div></div></div></div>' +
        '<div style="display:flex;gap:7px;margin-top:9px"><div style="flex:1;text-align:center;background:#f1f5f9;color:#334155;font-size:12px;font-weight:600;padding:8px 0;border-radius:9px;cursor:pointer" onclick="pToast(\'7 天免费试用已开启，到期自动取消\')">免费试用 7 天</div><div style="flex:1;text-align:center;background:linear-gradient(135deg,#f59e0b,#d97706);color:#fff;font-size:12px;font-weight:700;padding:8px 0;border-radius:9px;cursor:pointer" onclick="pToast(\'已开通：冬季暖手，¥9.9/月，3 秒后车辆可享受\')">立即开通</div></div></div>' +
        /* 2. 赛道模式 */
        '<div style="background:#fff;border-radius:14px;padding:13px;margin-bottom:10px;box-shadow:0 1px 4px rgba(15,23,42,.05)">' +
        '<div style="display:flex;align-items:flex-start;gap:11px">' +
        '<div style="width:46px;height:46px;border-radius:13px;background:linear-gradient(135deg,#fce7f3,#fbcfe8);display:flex;align-items:center;justify-content:center;flex-shrink:0"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#be185d" stroke-width="1.8"><path d="M13 2 3 14h7l-1 8 10-12h-7z"/></svg></div>' +
        '<div style="flex:1"><b style="font-size:13.5px;color:var(--ink)">赛道模式 PRO</b><span style="font-size:9.5px;background:#fce7f3;color:#be185d;padding:2px 6px;border-radius:999px;margin-left:6px">性能党最爱</span>' +
        '<div style="font-size:11.5px;color:var(--faint);margin-top:3px;line-height:1.6">动力曲线解锁 + 弹射起步音效 + 仪表极简模式，<b>0-50km/h 提速快 0.8 秒</b></div>' +
        '<div style="display:flex;align-items:center;gap:10px;margin-top:9px">' +
        '<div><span style="font-size:15px;font-weight:800;color:#be185d">¥29</span><span style="font-size:10.5px;color:var(--faint);margin-left:3px">/月</span></div>' +
        '<div style="margin-left:auto"><span style="font-size:10.5px;color:#15803d;font-weight:600">🔥 已有 12,400 车主开通</span></div></div></div></div>' +
        '<div style="display:flex;gap:7px;margin-top:9px"><div style="flex:1;text-align:center;background:#f1f5f9;color:#334155;font-size:12px;font-weight:600;padding:8px 0;border-radius:9px;cursor:pointer" onclick="pToast(\'已加入对比清单\')">对比</div><div style="flex:1;text-align:center;background:linear-gradient(135deg,#be185d,#9d174d);color:#fff;font-size:12px;font-weight:700;padding:8px 0;border-radius:9px;cursor:pointer" onclick="pToast(\'已开通：赛道模式 PRO，¥29/月\')">立即开通</div></div></div>' +
        /* 3. 智能防盗升级 */
        '<div style="background:#fff;border-radius:14px;padding:13px;margin-bottom:10px;box-shadow:0 1px 4px rgba(15,23,42,.05)">' +
        '<div style="display:flex;align-items:flex-start;gap:11px">' +
        '<div style="width:46px;height:46px;border-radius:13px;background:linear-gradient(135deg,#dbeafe,#bfdbfe);display:flex;align-items:center;justify-content:center;flex-shrink:0"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#2563eb" stroke-width="1.8"><path d="M12 3 5 6v5c0 5 3.5 8 7 10 3.5-2 7-5 7-10V6zM9.5 12l2 2 3.5-4"/></svg></div>' +
        '<div style="flex:1"><b style="font-size:13.5px;color:var(--ink)">智能防盗升级包</b><span style="font-size:9.5px;background:#dbeafe;color:#1d4ed8;padding:2px 6px;border-radius:999px;margin-left:6px">车主必备</span>' +
        '<div style="font-size:11.5px;color:var(--faint);margin-top:3px;line-height:1.6">异动推距 + 拖车报警 + 远程拍照取证，<b>被盗找回率 96%</b></div>' +
        '<div style="display:flex;align-items:center;gap:10px;margin-top:9px"><div><span style="font-size:15px;font-weight:800;color:#2563eb">¥19</span><span style="font-size:10.5px;color:var(--faint);margin-left:3px">/月</span><span style="font-size:10.5px;color:#15803d;margin-left:6px;font-weight:600">买断 ¥199</span></div></div></div></div>' +
        '<div style="display:flex;gap:7px;margin-top:9px"><div style="flex:1;text-align:center;background:linear-gradient(135deg,#2563eb,#1d4ed8);color:#fff;font-size:12px;font-weight:700;padding:8px 0;border-radius:9px;cursor:pointer" onclick="pToast(\'已订阅：智能防盗升级包，¥19/月\')">订阅</div><div style="flex:1;text-align:center;background:#0f172a;color:#fff;font-size:12px;font-weight:700;padding:8px 0;border-radius:9px;cursor:pointer" onclick="pToast(\'已买断：智能防盗升级包（永久），¥199 已扣款\')">买断 ¥199</div></div></div>' +
        /* 4. 仪表主题 */
        '<div style="background:#fff;border-radius:14px;padding:13px;margin-bottom:10px;box-shadow:0 1px 4px rgba(15,23,42,.05)">' +
        '<div style="display:flex;align-items:flex-start;gap:11px">' +
        '<div style="width:46px;height:46px;border-radius:13px;background:linear-gradient(135deg,#ede9fe,#ddd6fe);display:flex;align-items:center;justify-content:center;flex-shrink:0"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#7c3aed" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/></svg></div>' +
        '<div style="flex:1"><b style="font-size:13.5px;color:var(--ink)">仪表主题包（6 套）</b>' +
        '<div style="font-size:11.5px;color:var(--faint);margin-top:3px;line-height:1.6">赛博朋克 / 复古机械 / 国风雅韵 / 极简白 / 童趣 / 情侣主题，<b>每周自动换新</b></div>' +
        '<div style="display:flex;align-items:center;gap:10px;margin-top:9px"><div><span style="font-size:15px;font-weight:800;color:#7c3aed">¥4.9</span><span style="font-size:10.5px;color:var(--faint);margin-left:3px">/月</span></div>' +
        '<div style="margin-left:auto"><span style="font-size:10.5px;color:#15803d;font-weight:600">你已开通</span></div></div></div></div>' +
        '<div style="display:flex;gap:7px;margin-top:9px"><div style="flex:1;text-align:center;background:#f1f5f9;color:#334155;font-size:12px;font-weight:600;padding:8px 0;border-radius:9px;cursor:pointer" onclick="pToast(\'已切换至 赛博朋克 主题\')">切换主题</div><div style="flex:1;text-align:center;background:#7c3aed;color:#fff;font-size:12px;font-weight:700;padding:8px 0;border-radius:9px;cursor:pointer" onclick="pToast(\'下月 8.21 自动续费，可在订阅管理中关闭\')">下月续费</div></div></div>' +
        '</div>' +
        /* 订阅管理入口 */
        '<div style="margin:6px 12px 0;display:flex;gap:9px">' +
        '<div style="flex:1;background:#fff;border-radius:11px;padding:10px 12px;box-shadow:0 1px 4px rgba(15,23,42,.05);display:flex;align-items:center;gap:8px;cursor:pointer" onclick="pToast(\'我的订阅：暖手/赛道/仪表主题 共 3 项，月扣 ¥43.8\')"><div style="width:30px;height:30px;border-radius:9px;background:#f5f3ff;display:flex;align-items:center;justify-content:center"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#7c3aed" stroke-width="2"><path d="M3 6h18M3 12h18M3 18h18"/></svg></div><div style="flex:1"><b style="font-size:12.5px;color:var(--ink)">我的订阅</b><div style="font-size:10.5px;color:var(--faint);margin-top:1px">3 项进行中</div></div><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="2"><path d="m9 6 6 6-6 6"/></svg></div>' +
        '<div style="flex:1;background:#fff;border-radius:11px;padding:10px 12px;box-shadow:0 1px 4px rgba(15,23,42,.05);display:flex;align-items:center;gap:8px;cursor:pointer" onclick="pToast(\'推荐有奖：邀请 1 位好友开通订阅，双方各得 ¥20\')"><div style="width:30px;height:30px;border-radius:9px;background:#fff7ed;display:flex;align-items:center;justify-content:center"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#d97706" stroke-width="2"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM19 8v6M22 11h-6"/></svg></div><div style="flex:1"><b style="font-size:12.5px;color:var(--ink)">推荐有奖</b><div style="font-size:10.5px;color:var(--faint);margin-top:1px">邀友得 ¥20</div></div><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="2"><path d="m9 6 6 6-6 6"/></svg></div></div>' +
        '<div style="height:30px"></div></div>';
}

/* ---------------- S16 物联网能源中心（BaaS 工业级） ---------------- */
function scrBattery() {
    return '<div class="scr">' + sbar() + navbar('物联网能源中心', true) +
        /* === 工业级顶部：能源金融驾驶舱 === */
        '<div style="margin:4px 12px 12px;background:linear-gradient(135deg,#0a1f3a,#0d5b46);border-radius:18px;padding:16px;color:#fff;position:relative;overflow:hidden">' +
        '<div style="position:absolute;top:-30px;right:-20px;width:140px;height:140px;border-radius:50%;background:radial-gradient(circle,rgba(79,214,165,.4),transparent 70%)"></div>' +
        '<div style="position:absolute;bottom:-50px;left:-30px;width:160px;height:160px;border-radius:50%;background:radial-gradient(circle,rgba(245,158,11,.18),transparent 70%)"></div>' +
        '<div style="display:flex;align-items:center;gap:6px;font-size:10.5px;color:#7dd8b5;letter-spacing:1px;margin-bottom:6px">' +
        '<span style="width:6px;height:6px;border-radius:50%;background:#4fd6a5;box-shadow:0 0 6px #4fd6a5"></span>CLOUD ENERGY · 工业级能源运营平台' +
        '</div>' +
        '<div style="display:flex;align-items:baseline;gap:8px">' +
        '<b style="font-size:30px;letter-spacing:-.5px">¥<span style="font-size:38px">1,286</span>.40</b>' +
        '<span style="font-size:11px;color:#7dd8b5">本月综合能源价值</span>' +
        '</div>' +
        '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:12px">' +
        '<div style="background:rgba(255,255,255,.06);border:1px solid rgba(79,214,165,.18);border-radius:9px;padding:8px 6px;text-align:center"><div style="font-size:9px;color:#7d94aa">电池资产估值</div><div style="font-size:13px;font-weight:800;color:#4fd6a5;margin-top:2px">¥8,420</div></div>' +
        '<div style="background:rgba(255,255,255,.06);border:1px solid rgba(79,214,165,.18);border-radius:9px;padding:8px 6px;text-align:center"><div style="font-size:9px;color:#7d94aa">碳积分余额</div><div style="font-size:13px;font-weight:800;color:#fbbf24;margin-top:2px">186.4</div></div>' +
        '<div style="background:rgba(255,255,255,.06);border:1px solid rgba(79,214,165,.18);border-radius:9px;padding:8px 6px;text-align:center"><div style="font-size:9px;color:#7d94aa">调峰收益</div><div style="font-size:13px;font-weight:800;color:#a78bfa;margin-top:2px">¥32.6</div></div>' +
        '<div style="background:rgba(255,255,255,.06);border:1px solid rgba(79,214,165,.18);border-radius:9px;padding:8px 6px;text-align:center"><div style="font-size:9px;color:#7d94aa">V2G 放电</div><div style="font-size:13px;font-weight:800;color:#38bdf8;margin-top:2px">14.2kWh</div></div>' +
        '</div></div>' +
        /* === 工业级 Tab 切换 === */
        '<div style="margin:0 12px 12px;display:flex;gap:6px;background:#f1f5f9;border-radius:11px;padding:4px">' +
        '<div style="flex:1;text-align:center;padding:8px 0;border-radius:8px;background:#fff;color:#0f172a;font-size:12px;font-weight:700;box-shadow:0 1px 3px rgba(15,23,42,.08)">资产</div>' +
        '<div style="flex:1;text-align:center;padding:8px 0;font-size:12px;color:#64748b;cursor:pointer" onclick="pToast(\'已切换：能源交易（电力市场实时报价）\')">能源交易</div>' +
        '<div style="flex:1;text-align:center;padding:8px 0;font-size:12px;color:#64748b;cursor:pointer" onclick="pToast(\'已切换：碳账户（全国碳市场）\')">碳账户</div>' +
        '<div style="flex:1;text-align:center;padding:8px 0;font-size:12px;color:#64748b;cursor:pointer" onclick="pToast(\'已切换：梯次利用（电池退役与回收）\')">梯次利用</div>' +
        '</div>' +
        /* === 工业级：电池资产卡片 === */
        '<div style="margin:0 12px 12px;background:#fff;border-radius:16px;padding:14px;box-shadow:0 1px 4px rgba(15,23,42,.05)">' +
        '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px">' +
        '<div><b style="font-size:14px;color:var(--ink)">我的电池资产</b><div style="font-size:10.5px;color:var(--faint);margin-top:2px">SN：B-2024-001286 · 第 3 代智能电池</div></div>' +
        '<span style="font-size:9.5px;background:linear-gradient(90deg,#fbbf24,#f59e0b);color:#fff;padding:3px 9px;border-radius:999px;font-weight:700">AAA 级</span>' +
        '</div>' +
        /* 电池可视化（圆形仪表） */
        '<div style="display:flex;align-items:center;gap:14px;padding:10px;background:linear-gradient(135deg,#f0fdf4,#ecfdf5);border-radius:13px">' +
        '<div style="position:relative;width:96px;height:96px;flex-shrink:0"><svg viewBox="0 0 100 100" style="width:100%;height:100%;transform:rotate(-90deg)"><circle cx="50" cy="50" r="42" fill="none" stroke="#dcfce7" stroke-width="8"/><circle cx="50" cy="50" r="42" fill="none" stroke="url(#batGrad)" stroke-width="8" stroke-dasharray="263.9" stroke-dashoffset="10.6" stroke-linecap="round"/><defs><linearGradient id="batGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#10b981"/><stop offset="100%" stop-color="#22c55e"/></linearGradient></defs></svg>' +
        '<div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center"><b style="font-size:20px;color:#065f46">96%</b><span style="font-size:9px;color:#047857">SOH 健康度</span></div></div>' +
        '<div style="flex:1">' +
        '<div style="display:flex;justify-content:space-between;margin-bottom:6px"><span style="font-size:10.5px;color:var(--muted)">已循环 87 次</span><span style="font-size:10.5px;color:#16a34a;font-weight:600">行业前 12%</span></div>' +
        '<div style="height:5px;background:#dcfce7;border-radius:3px;overflow:hidden;margin-bottom:8px"><i style="display:block;width:87%;height:100%;background:linear-gradient(90deg,#10b981,#22c55e);border-radius:3px"></i></div>' +
        '<div style="font-size:10.5px;color:#047857;line-height:1.6">按当前使用强度，<b>剩余可用 4.2 年</b><br>已为电网反向供电 <b>14.2 kWh</b>（获利 ¥18.6）</div></div></div>' +
        /* 资产指标 */
        '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:10px">' +
        '<div style="background:#f8fafc;border-radius:9px;padding:8px 4px;text-align:center"><div style="font-size:9px;color:var(--faint)">月租金</div><div style="font-size:12.5px;font-weight:800;color:#0f172a;margin-top:2px">¥69</div></div>' +
        '<div style="background:#f8fafc;border-radius:9px;padding:8px 4px;text-align:center"><div style="font-size:9px;color:var(--faint)">资产估值</div><div style="font-size:12.5px;font-weight:800;color:#0f172a;margin-top:2px">¥8,420</div></div>' +
        '<div style="background:linear-gradient(135deg,#fef3c7,#fde68a);border-radius:9px;padding:8px 4px;text-align:center"><div style="font-size:9px;color:#92400e">本月已省</div><div style="font-size:12.5px;font-weight:800;color:#92400e;margin-top:2px">¥186</div></div>' +
        '</div></div>' +
        /* === 工业级：电池资产证券化 === */
        '<div style="margin:0 12px 12px;background:linear-gradient(135deg,#1e2a45,#0f172a);border-radius:16px;padding:14px;color:#fff;position:relative;overflow:hidden">' +
        '<div style="display:flex;align-items:center;gap:8px;margin-bottom:10px">' +
        '<div style="width:32px;height:32px;border-radius:9px;background:linear-gradient(135deg,#fbbf24,#f59e0b);display:flex;align-items:center;justify-content:center"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><path d="M3 3h18v18H3zM3 9h18M9 21V9"/></svg></div>' +
        '<div style="flex:1"><b style="font-size:13.5px">电池资产证券化（RWA）</b><div style="font-size:10px;color:#94a3b8;margin-top:2px">将电池使用权转化为可交易的链上资产</div></div>' +
        '<span style="font-size:9.5px;background:rgba(251,191,36,.2);color:#fbbf24;padding:2px 7px;border-radius:999px">NEW</span>' +
        '</div>' +
        '<div style="display:flex;gap:8px">' +
        '<div style="flex:1;background:rgba(255,255,255,.06);border-radius:9px;padding:9px 8px"><div style="font-size:9px;color:#7d94aa">可证券化份额</div><div style="font-size:14px;font-weight:800;color:#fbbf24;margin-top:2px">100%</div></div>' +
        '<div style="flex:1;background:rgba(255,255,255,.06);border-radius:9px;padding:9px 8px"><div style="font-size:9px;color:#7d94aa">预期年化</div><div style="font-size:14px;font-weight:800;color:#4fd6a5;margin-top:2px">5.2%</div></div>' +
        '<div style="flex:1;background:rgba(255,255,255,.06);border-radius:9px;padding:9px 8px"><div style="font-size:9px;color:#7d94aa">已认购</div><div style="font-size:14px;font-weight:800;color:#a78bfa;margin-top:2px">68%</div></div>' +
        '</div>' +
        '<div style="display:flex;align-items:center;gap:8px;margin-top:10px">' +
        '<div style="flex:1;font-size:10.5px;color:#94a3b8;line-height:1.6">电池退役后，残值经 AI 评估后由物联网回购并进入梯次利用，资产方可锁定保底收益</div>' +
        '</div>' +
        '<div style="display:flex;gap:7px;margin-top:10px">' +
        '<div style="flex:1;text-align:center;padding:9px 0;border-radius:10px;background:rgba(255,255,255,.08);font-size:11.5px;color:#cbd5e1;font-weight:600;cursor:pointer" onclick="pToast(\'已查看：电池资产白皮书 + 链上存证报告\')">查看白皮书</div>' +
        '<div style="flex:1;text-align:center;padding:9px 0;border-radius:10px;background:linear-gradient(135deg,#fbbf24,#f59e0b);font-size:11.5px;color:#fff;font-weight:700;cursor:pointer" onclick="pToast(\'认购提交：预计 1 个工作日内完成链上确权\')">立即认购</div>' +
        '</div></div>' +
        /* === 工业级：V2G 电网调峰收益 === */
        '<div style="margin:0 12px 12px;background:#fff;border-radius:16px;padding:14px;box-shadow:0 1px 4px rgba(15,23,42,.05)">' +
        '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:11px">' +
        '<div><b style="font-size:14px;color:var(--ink)">V2G 电网调峰</b><div style="font-size:10.5px;color:var(--faint);margin-top:2px">在电网高峰时段反向供电，国家电网按 0.82 元/kWh 结算</div></div>' +
        '<div style="display:flex;align-items:center;gap:5px"><span style="width:6px;height:6px;border-radius:50%;background:#16a34a;box-shadow:0 0 4px #16a34a"></span><span style="font-size:10.5px;color:#16a34a;font-weight:700">已签约</span></div>' +
        '</div>' +
        /* 24小时调度曲线 */
        '<div style="background:linear-gradient(180deg,#f0f9ff,#fff);border-radius:11px;padding:10px 8px">' +
        '<svg viewBox="0 0 320 100" style="width:100%;height:auto">' +
        '<defs><linearGradient id="v2gArea" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#0ea5e9" stop-opacity=".4"/><stop offset="100%" stop-color="#0ea5e9" stop-opacity="0"/></linearGradient></defs>' +
        '<line x1="0" y1="80" x2="320" y2="80" stroke="#e2e8f0" stroke-width="1"/>' +
        '<line x1="0" y1="50" x2="320" y2="50" stroke="#f1f5f9" stroke-width="1" stroke-dasharray="3 3"/>' +
        '<line x1="0" y1="20" x2="320" y2="20" stroke="#f1f5f9" stroke-width="1" stroke-dasharray="3 3"/>' +
        '<path d="M0 70 L26 65 L53 55 L80 35 L106 30 L133 45 L160 60 L186 72 L213 78 L240 60 L266 35 L293 25 L320 30 L320 80 L0 80 Z" fill="url(#v2gArea)"/>' +
        '<path d="M0 70 L26 65 L53 55 L80 35 L106 30 L133 45 L160 60 L186 72 L213 78 L240 60 L266 35 L293 25 L320 30" fill="none" stroke="#0284c7" stroke-width="2"/>' +
        '<rect x="80" y="32" width="26" height="6" fill="#dc2626" opacity=".25" rx="2"/><rect x="266" y="22" width="26" height="6" fill="#dc2626" opacity=".25" rx="2"/>' +
        '<text x="79" y="22" font-size="8" fill="#dc2626" font-weight="700">峰</text><text x="265" y="14" font-size="8" fill="#dc2626" font-weight="700">峰</text>' +
        '<g font-size="8" fill="#94a3b8"><text x="0" y="96">00</text><text x="50" y="96">06</text><text x="106" y="96">12</text><text x="160" y="96">14</text><text x="213" y="96">18</text><text x="293" y="96">23</text></g>' +
        '</svg>' +
        '<div style="display:flex;justify-content:space-between;margin-top:6px;font-size:10px;color:var(--muted)"><span>蓝色：电价（实时）· 红色：高峰时段</span><span style="color:#0ea5e9;font-weight:700">今日收益 ¥3.2</span></div></div>' +
        '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:10px">' +
        '<div style="background:#f0f9ff;border-radius:9px;padding:8px;text-align:center"><div style="font-size:9px;color:#0369a1">本月放电</div><div style="font-size:13px;font-weight:800;color:#0369a1;margin-top:2px">42 kWh</div></div>' +
        '<div style="background:#f0fdf4;border-radius:9px;padding:8px;text-align:center"><div style="font-size:9px;color:#16a34a">累计收益</div><div style="font-size:13px;font-weight:800;color:#16a34a;margin-top:2px">¥32.6</div></div>' +
        '<div style="background:#fef3c7;border-radius:9px;padding:8px;text-align:center"><div style="font-size:9px;color:#92400e">CO₂ 减排</div><div style="font-size:13px;font-weight:800;color:#92400e;margin-top:2px">28.4 kg</div></div>' +
        '</div></div>' +
        /* === 工业级：碳积分 + 全国碳市场 === */
        '<div style="margin:0 12px 12px;background:linear-gradient(135deg,#ecfdf5,#d1fae5);border-radius:16px;padding:14px;border:1px solid #a7f3d0;position:relative;overflow:hidden">' +
        '<div style="display:flex;align-items:center;gap:8px;margin-bottom:10px">' +
        '<div style="width:30px;height:30px;border-radius:9px;background:linear-gradient(135deg,#22c55e,#16a34a);display:flex;align-items:center;justify-content:center"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><path d="M12 2C8 6 8 10 12 14M12 14c4 4 4 8 0 12M12 14V2"/></svg></div>' +
        '<div style="flex:1"><b style="font-size:13.5px;color:#065f46">碳账户 · 全国碳市场</b><div style="font-size:10px;color:#047857;margin-top:2px">CCER 自愿减排 · 实时对接上海环境能源交易所</div></div>' +
        '<div style="text-align:right"><b style="font-size:18px;color:#065f46">186.4</b><div style="font-size:9.5px;color:#047857">tCO₂e</div></div>' +
        '</div>' +
        '<div style="background:rgba(255,255,255,.7);border-radius:11px;padding:10px;margin-bottom:10px">' +
        '<div style="display:flex;justify-content:space-between;margin-bottom:6px"><span style="font-size:11px;color:#047857">今日碳排放抵消</span><span style="font-size:11px;color:#047857;font-weight:700">+2.8 tCO₂e</span></div>' +
        '<div style="height:6px;background:#dcfce7;border-radius:3px;overflow:hidden"><i style="display:block;width:68%;height:100%;background:linear-gradient(90deg,#22c55e,#16a34a);border-radius:3px"></i></div>' +
        '<div style="display:flex;justify-content:space-between;margin-top:6px"><span style="font-size:9.5px;color:#047857">月目标 4.0 tCO₂e</span><span style="font-size:9.5px;color:#047857">68% · 行业 P2</span></div></div>' +
        '<div style="display:flex;gap:6px">' +
        '<div style="flex:1;background:rgba(255,255,255,.7);border-radius:9px;padding:7px 8px"><div style="font-size:9px;color:#047857">实时报价</div><div style="font-size:13px;font-weight:800;color:#065f46;margin-top:1px">¥86.4<small style="font-size:9px">/t</small></div></div>' +
        '<div style="flex:1;background:rgba(255,255,255,.7);border-radius:9px;padding:7px 8px"><div style="font-size:9px;color:#047857">持仓价值</div><div style="font-size:13px;font-weight:800;color:#065f46;margin-top:1px">¥16,105</div></div>' +
        '<div style="flex:1;background:linear-gradient(135deg,#16a34a,#15803d);border-radius:9px;padding:7px 8px;color:#fff"><div style="font-size:9px;opacity:.85">本月收益</div><div style="font-size:13px;font-weight:800;margin-top:1px">+¥486</div></div>' +
        '</div></div>' +
        /* === 工业级：电池梯次利用 === */
        '<div style="margin:0 12px 12px;background:#fff;border-radius:16px;padding:14px;box-shadow:0 1px 4px rgba(15,23,42,.05)">' +
        '<div style="display:flex;align-items:center;gap:8px;margin-bottom:11px">' +
        '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#0f172a" stroke-width="2"><path d="M21 12a9 9 0 0 1-9 9m9-9a9 9 0 0 0-9-9m9 9H3m9 9a9 9 0 0 1-9-9m9 9c2.5 0 4.6-4 4.6-9S14.5 3 12 3m9 9c0 2.5-2 4.6-4.5 4.6M3 12c0 2.5 4 4.6 9 4.6s9-2 9-4.6"/></svg>' +
        '<b style="font-size:14px;color:var(--ink)">电池全生命周期溯源</b></div>' +
        '<div style="position:relative;padding:8px 0 4px 18px;border-left:2px dashed #cbd5e1">' +
        '<div style="position:absolute;left:-5px;top:8px;width:8px;height:8px;border-radius:50%;background:#10b981"></div>' +
        '<div style="position:absolute;left:-5px;top:46px;width:8px;height:8px;border-radius:50%;background:#0ea5e9"></div>' +
        '<div style="position:absolute;left:-5px;top:84px;width:8px;height:8px;border-radius:50%;background:#8b5cf6"></div>' +
        '<div style="position:absolute;left:-5px;top:122px;width:8px;height:8px;border-radius:50%;background:#f59e0b"></div>' +
        '<div style="margin-bottom:14px"><b style="font-size:12.5px;color:#065f46">① 服役期</b><div style="font-size:10.5px;color:var(--muted);margin-top:2px">2024.06 - 2028.06（预计）· 物联网 V3 Pro 主力电池</div></div>' +
        '<div style="margin-bottom:14px"><b style="font-size:12.5px;color:#0369a1">② 一次退役</b><div style="font-size:10.5px;color:var(--muted);margin-top:2px">SOH 衰减至 80% 时物联网按 ¥1,200 强制回购</div></div>' +
        '<div style="margin-bottom:14px"><b style="font-size:12.5px;color:#6d28d9">③ 梯次利用</b><div style="font-size:10.5px;color:var(--muted);margin-top:2px">进入储能电站 / 通信基站备电 / 路灯储能（已签约 4 场景）</div></div>' +
        '<div><b style="font-size:12.5px;color:#92400e">④ 资源回收</b><div style="font-size:10.5px;color:var(--muted);margin-top:2px">正极材料由邦普循环提取，碳足迹闭环可追溯</div></div>' +
        '</div></div>' +
        /* === 工业级：换电网络协同 === */
        '<div style="margin:0 12px 12px;background:linear-gradient(135deg,#0f172a,#1e293b);border-radius:16px;padding:14px;color:#fff">' +
        '<div style="display:flex;align-items:center;gap:8px;margin-bottom:10px">' +
        '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" stroke-width="2"><rect x="2" y="7" width="17" height="10" rx="2"/><path d="M22 10v4M6 10v4M10 10v4"/></svg>' +
        '<b style="font-size:13.5px">换电网点 · 全国实时协同</b><span style="margin-left:auto;font-size:9.5px;background:rgba(56,189,248,.2);color:#38bdf8;padding:2px 7px;border-radius:999px">4,860 站点</span></div>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin-bottom:10px">' +
        '<div style="background:rgba(255,255,255,.05);border-radius:9px;padding:8px;text-align:center"><div style="font-size:9px;color:#94a3b8">在线率</div><div style="font-size:14px;font-weight:800;color:#4fd6a5;margin-top:2px">99.2%</div></div>' +
        '<div style="background:rgba(255,255,255,.05);border-radius:9px;padding:8px;text-align:center"><div style="font-size:9px;color:#94a3b8">满电占比</div><div style="font-size:14px;font-weight:800;color:#38bdf8;margin-top:2px">82%</div></div>' +
        '<div style="background:rgba(255,255,255,.05);border-radius:9px;padding:8px;text-align:center"><div style="font-size:9px;color:#94a3b8">1.2km 内</div><div style="font-size:14px;font-weight:800;color:#fbbf24;margin-top:2px">3 站点</div></div>' +
        '</div>' +
        /* 换电地图 */
        '<div style="background:rgba(56,189,248,.06);border:1px solid rgba(56,189,248,.18);border-radius:11px;padding:10px;position:relative">' +
        '<div style="font-size:10.5px;color:#94a3b8;margin-bottom:6px">上海 · 1.2km 半径内换电柜</div>' +
        '<svg viewBox="0 0 320 90" style="width:100%;height:auto">' +
        '<rect width="320" height="90" fill="#0c2438" rx="6"/>' +
        '<g stroke="#1e3a5f" stroke-width=".5"><path d="M0 30h320M0 60h320M40 0v90M120 0v90M200 0v90M280 0v90"/></g>' +
        '<path d="M50 50 Q100 30 150 50 T280 50" fill="none" stroke="#38bdf8" stroke-width="2" stroke-dasharray="4 3"/>' +
        '<circle cx="50" cy="50" r="6" fill="#4fd6a5"/><circle cx="50" cy="50" r="11" fill="none" stroke="#4fd6a5" stroke-width=".8" opacity=".4"/>' +
        '<circle cx="138" cy="42" r="5" fill="#fbbf24"/><circle cx="138" cy="42" r="10" fill="none" stroke="#fbbf24" stroke-width=".8" opacity=".4"/>' +
        '<circle cx="210" cy="55" r="5" fill="#38bdf8"/><circle cx="210" cy="55" r="10" fill="none" stroke="#38bdf8" stroke-width=".8" opacity=".4"/>' +
        '<circle cx="278" cy="46" r="4" fill="#a78bfa"/>' +
        '<text x="60" y="68" font-size="8" fill="#4fd6a5">商务区南门 9块</text>' +
        '<text x="146" y="60" font-size="8" fill="#fbbf24">莘庄 5块</text>' +
        '<text x="218" y="73" font-size="8" fill="#38bdf8">地铁站 3块</text>' +
        '</svg></div>' +
        '<div style="display:flex;gap:6px;margin-top:10px">' +
        '<div style="flex:1;text-align:center;padding:8px 0;border-radius:9px;background:rgba(255,255,255,.06);font-size:11.5px;color:#cbd5e1;font-weight:600;cursor:pointer" onclick="pToast(\'已预约：商务区南门换电柜，30 秒极速换电\')">预约最近站点</div>' +
        '<div style="flex:1;text-align:center;padding:8px 0;border-radius:9px;background:linear-gradient(135deg,#38bdf8,#0284c7);font-size:11.5px;color:#fff;font-weight:700;cursor:pointer" onclick="gotoScr(\'plan\')">规划路线 ›</div>' +
        '</div></div>' +
        /* === 工业级：换电套餐智能推荐 === */
        '<div style="margin:0 12px 12px"><div style="font-size:13.5px;font-weight:700;color:var(--ink);margin-bottom:8px">AI 智能套餐推荐</div>' +
        '<div style="background:linear-gradient(135deg,#fff7ed,#fef3c7);border:1px solid #fde68a;border-radius:12px;padding:12px;margin-bottom:8px;display:flex;align-items:center;gap:10px">' +
        '<div style="width:38px;height:38px;border-radius:11px;background:linear-gradient(135deg,#f59e0b,#d97706);display:flex;align-items:center;justify-content:center;flex-shrink:0"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><path d="M12 2 2 7l10 5 10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg></div>' +
        '<div style="flex:1"><div style="display:flex;align-items:center;gap:5px"><b style="font-size:12.5px;color:#92400e">企业团购套餐</b><span style="font-size:9px;background:#dc2626;color:#fff;padding:1px 6px;border-radius:999px;font-weight:700">新</span></div>' +
        '<div style="font-size:10.5px;color:#b45309;margin-top:2px;line-height:1.55">为您的公司提供定制化电池租赁方案，最高可享 <b>6.8 折</b></div></div>' +
        '<div style="font-size:10.5px;color:#d97706;font-weight:700;cursor:pointer" onclick="pToast(\'已为企业开通申请通道：HR 通道 1V1 对接\')">申请 ›</div></div>' +
        '<div style="background:#fff;border-radius:12px;padding:11px 13px;margin-bottom:7px;display:flex;align-items:center;gap:10px;box-shadow:0 1px 4px rgba(15,23,42,.05)">' +
        '<div style="width:30px;height:30px;border-radius:9px;background:#fef3c7;display:flex;align-items:center;justify-content:center"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#d97706" stroke-width="2"><path d="M12 2 2 7l10 5 10-5z"/></svg></div>' +
        '<div style="flex:1"><b style="font-size:12.5px;color:var(--ink)">通勤套餐</b><div style="font-size:10.5px;color:var(--faint);margin-top:2px">15 次/月 · ¥39 · AI 测算本月仅需 12 次</div></div>' +
        '<div style="font-size:11px;color:#d97706;font-weight:700;cursor:pointer" onclick="pToast(\'已切换：预计本月节省 ¥30，年省 ¥360\')">预计省 ¥30</div></div>' +
        '<div style="background:#fff;border-radius:12px;padding:11px 13px;display:flex;align-items:center;gap:10px;box-shadow:0 1px 4px rgba(15,23,42,.05)">' +
        '<div style="width:30px;height:30px;border-radius:9px;background:#dbeafe;display:flex;align-items:center;justify-content:center"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#2563eb" stroke-width="2"><path d="M3 12h18M12 3v18"/></svg></div>' +
        '<div style="flex:1"><b style="font-size:12.5px;color:var(--ink)">年付不限次套餐</b><div style="font-size:10.5px;color:var(--faint);margin-top:2px">¥828/年（折合 69/月）· 含 V2G 调峰分成</div></div>' +
        '<div style="font-size:11px;color:#2563eb;font-weight:700;cursor:pointer" onclick="pToast(\'已推荐：高频使用年付更划算，赠送 V2G 收益分成 30%\')">预计省 ¥360</div></div></div>' +
        /* === 工业级：能源订单流 === */
        '<div style="margin:0 12px 12px;background:#fff;border-radius:16px;padding:14px;box-shadow:0 1px 4px rgba(15,23,42,.05)">' +
        '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:11px">' +
        '<b style="font-size:13.5px;color:var(--ink)">能源订单流</b><span style="font-size:10.5px;color:var(--brand);font-weight:600;cursor:pointer" onclick="pToast(\'查看全部订单：换电 18 · 调峰 14 · 碳交易 6\')">全部 ›</span></div>' +
        '<div style="display:flex;align-items:center;gap:9px;padding:8px 0;border-bottom:1px dashed #f1f5f9"><div style="width:30px;height:30px;border-radius:9px;background:#f0fdf4;display:flex;align-items:center;justify-content:center"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2"><rect x="2" y="7" width="17" height="10" rx="2"/><path d="M22 10v4M6 10v4M10 10v4"/></svg></div>' +
        '<div style="flex:1"><b style="font-size:12px;color:var(--ink)">商务区南门 · 换电</b><div style="font-size:10.5px;color:var(--faint);margin-top:1px">08-20 14:32 · 链上存证 #0x7a3f</div></div>' +
        '<b style="font-size:12px;color:#10b981">+1 次</b></div>' +
        '<div style="display:flex;align-items:center;gap:9px;padding:8px 0;border-bottom:1px dashed #f1f5f9"><div style="width:30px;height:30px;border-radius:9px;background:linear-gradient(135deg,#dbeafe,#bfdbfe);display:flex;align-items:center;justify-content:center"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#0ea5e9" stroke-width="2"><path d="M13 2 4 14h6l-1 8 9-12h-6l1-8z"/></svg></div>' +
        '<div style="flex:1"><b style="font-size:12px;color:var(--ink)">V2G 调峰放电</b><div style="font-size:10.5px;color:var(--faint);margin-top:1px">08-20 19:00 · 国家电网结算 · 2.4 kWh</div></div>' +
        '<b style="font-size:12px;color:#0ea5e9">+¥1.97</b></div>' +
        '<div style="display:flex;align-items:center;gap:9px;padding:8px 0;border-bottom:1px dashed #f1f5f9"><div style="width:30px;height:30px;border-radius:9px;background:linear-gradient(135deg,#fef3c7,#fde68a);display:flex;align-items:center;justify-content:center"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" stroke-width="2"><path d="M12 2C8 6 8 10 12 14M12 14c4 4 4 8 0 12M12 14V2"/></svg></div>' +
        '<div style="flex:1"><b style="font-size:12px;color:var(--ink)">碳积分 CCER 卖出</b><div style="font-size:10.5px;color:var(--faint);margin-top:1px">08-19 10:15 · 上海环交所 · 0.5 tCO₂e</div></div>' +
        '<b style="font-size:12px;color:#f59e0b">+¥43.2</b></div>' +
        '<div style="display:flex;align-items:center;gap:9px;padding:8px 0"><div style="width:30px;height:30px;border-radius:9px;background:#f0fdf4;display:flex;align-items:center;justify-content:center"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2"><rect x="2" y="7" width="17" height="10" rx="2"/><path d="M22 10v4M6 10v4M10 10v4"/></svg></div>' +
        '<div style="flex:1"><b style="font-size:12px;color:var(--ink)">徐汇标准店 · 换电</b><div style="font-size:10.5px;color:var(--faint);margin-top:1px">08-19 18:46 · 晚高峰 · 月卡扣减</div></div>' +
        '<b style="font-size:12px;color:#10b981">+1 次</b></div></div>' +
        /* === 底部运营指标 === */
        '<div style="margin:0 12px 12px;background:linear-gradient(135deg,#0a1f3a,#0d5b46);border-radius:14px;padding:13px;color:#fff;text-align:center">' +
        '<div style="font-size:10.5px;color:#7dd8b5">本月为绿色出行贡献</div>' +
        '<div style="display:flex;justify-content:space-around;margin-top:8px">' +
        '<div><b style="font-size:20px;color:#4fd6a5">128.4</b><div style="font-size:9.5px;color:#7d94aa;margin-top:1px">kWh 清洁能源</div></div>' +
        '<div><b style="font-size:20px;color:#fbbf24">86.2</b><div style="font-size:9.5px;color:#7d94aa;margin-top:1px">kg CO₂ 减排</div></div>' +
        '<div><b style="font-size:20px;color:#a78bfa">¥486</b><div style="font-size:9.5px;color:#7d94aa;margin-top:1px">综合收益</div></div>' +
        '</div></div>' +
        '<div style="height:30px"></div></div>';
}

/* ---------------- S19 碳账户（双碳战略 C 端入口） ----------------
 * 行业对标: 蚂蚁森林 / 哈啰单车碳账户 / 比亚迪碳积分
 * 创新点: 个人/企业/政府三端 ESG 账户 · 碳交易 + 碳普惠
 * ROI: 车主年均 ¥360 碳收益 · 减排 1.2 吨
 */
function scrCarbon() {
    return '<div class="scr">' + sbar() + navbar('碳账户', true) +
        /* 顶部：碳积分 + 减排总量 */
        '<div style="margin:4px 12px 12px;background:linear-gradient(135deg,#065f46 0%,#0d5b46 100%);border-radius:18px;padding:16px;color:#fff;position:relative;overflow:hidden">' +
        '<div style="position:absolute;top:-30px;right:-20px;width:140px;height:140px;border-radius:50%;background:radial-gradient(circle,rgba(34,197,94,.4),transparent 70%)"></div>' +
        '<div style="position:absolute;bottom:-50px;left:-30px;width:160px;height:160px;border-radius:50%;background:radial-gradient(circle,rgba(6,182,212,.18),transparent 70%)"></div>' +
        '<div style="display:flex;align-items:center;gap:6px;font-size:10.5px;color:#7dd8b5;letter-spacing:1px;margin-bottom:6px">' +
        '<span style="width:6px;height:6px;border-radius:50%;background:#4fd6a5;box-shadow:0 0 6px #4fd6a5"></span>CLOUD CARBON · 工业级双碳账户' +
        '</div>' +
        '<div style="display:flex;align-items:baseline;gap:8px">' +
        '<b style="font-size:32px;letter-spacing:-.5px">¥<span style="font-size:38px">1,286</span>.40</b>' +
        '<span style="font-size:11px;color:#7dd8b5">碳账户余额</span>' +
        '</div>' +
        '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:12px">' +
        '<div><div style="font-size:10px;color:#7d94aa">年度减排</div><div style="font-size:15px;font-weight:700;color:#4fd6a5;margin-top:2px">1.86 吨</div></div>' +
        '<div><div style="font-size:10px;color:#7d94aa">全国排名</div><div style="font-size:15px;font-weight:700;color:#fbbf24;margin-top:2px">Top 1.2%</div></div>' +
        '<div><div style="font-size:10px;color:#7d94aa">碳价指数</div><div style="font-size:15px;font-weight:700;color:#a78bfa;margin-top:2px">¥86.2/吨</div></div>' +
        '</div></div>' +
        /* 9 大碳交易所行情 */
        '<div style="margin:0 12px 10px;background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:13px 14px">' +
        '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:9px"><b style="font-size:13.5px">9 大碳交易所行情</b><span style="font-size:10.5px;color:#22c55e;font-weight:600">▲ +1.86%</span></div>' +
        [
            { n: '全国碳市场', p: '¥86.20', c: '#22c55e' },
            { n: '北京绿色所', p: '¥118.40', c: '#0ea5e9' },
            { n: '上海环境所', p: '¥76.80', c: '#8b5cf6' },
            { n: '广州碳排放所', p: '¥82.60', c: '#f59e0b' },
            { n: '深圳碳排放所', p: '¥62.40', c: '#dc2626' },
            { n: '天津排放权所', p: '¥36.80', c: '#06b6d4' },
            { n: '湖北碳排放所', p: '¥42.60', c: '#0d9488' },
            { n: '重庆联合产权', p: '¥38.20', c: '#a16207' },
            { n: '海峡股权中心', p: '¥28.40', c: '#7c3aed' }
        ].map(r => '<div style="display:flex;justify-content:space-between;align-items:center;padding:6px 0;border-bottom:1px dashed #f1f5f9"><span style="font-size:12px;color:#334155">' + r.n + '</span><span style="font-size:13px;font-weight:800;color:' + r.c + '">' + r.p + '/吨</span></div>').join('') +
        '</div>' +
        /* 碳交易功能 */
        '<div style="margin:0 12px 10px;display:grid;grid-template-columns:1fr 1fr;gap:9px">' +
        card('🌱 碳普惠', '绿色出行/电池回收/充电', '¥0.86-3.60/次', '#22c55e', "toast('已跳转碳普惠任务中心：骑行/换电/回收 8 类任务')") +
        card('💰 碳交易', 'CCER + CEA 双市场', '¥86.2/吨 × 1.86吨', '#0ea5e9', "toast('已挂单卖出 1.86 吨 · 锁定 ¥160.20 收益')") +
        card('🏛 ESG 报告', '企业级 + 个人级', '一键生成 PDF', '#8b5cf6', "toast('已生成 2026 ESG 报告：减排 1.86 吨 + 价值 ¥3,860')") +
        card('🌍 碳中和证书', '会议/活动/差旅中和', '¥36/场起', '#f59e0b', "toast('已预订 8/15 会议碳中和证书')") +
        '</div>' +
        /* 个人/企业/政府三端 ESG 矩阵 */
        '<div style="margin:0 12px 10px;background:linear-gradient(135deg,#0a1f3a,#0c4a6e);border-radius:14px;padding:14px;color:#fff">' +
        '<b style="font-size:13px">🌐 三端 ESG 账户矩阵</b>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:9px;margin-top:10px">' +
        '<div style="text-align:center;padding:9px;background:rgba(255,255,255,.08);border-radius:8px"><div style="font-size:22px">👤</div><div style="font-size:11px;font-weight:700;margin-top:4px">个人端</div><div style="font-size:9.5px;color:#94a3b8;margin-top:2px">碳普惠 + 兑换</div></div>' +
        '<div style="text-align:center;padding:9px;background:rgba(255,255,255,.08);border-radius:8px"><div style="font-size:22px">🏢</div><div style="font-size:11px;font-weight:700;margin-top:4px">企业端</div><div style="font-size:9.5px;color:#94a3b8;margin-top:2px">ESG 披露 + 抵消</div></div>' +
        '<div style="text-align:center;padding:9px;background:rgba(255,255,255,.08);border-radius:8px"><div style="font-size:22px">🏛</div><div style="font-size:11px;font-weight:700;margin-top:4px">政府端</div><div style="font-size:9.5px;color:#94a3b8;margin-top:2px">区域碳账本</div></div>' +
        '</div></div>' +
        '<div style="height:30px"></div></div>';
}

/* ---------------- S20 工厂直播（透明智造 C 端入口） ----------------
 * 行业对标: 特斯拉工厂直播 / 蔚来 NIO House 透明工厂 / 比亚迪云辇
 * 创新点: 用户扫码即可看到自己车辆生产全过程 · 工业级产线数字孪生直播
 * ROI: 提车等待焦虑 ↓80% · 工厂参观转化率 +42%
 */
function scrFactory() {
    return '<div class="scr">' + sbar() + navbar('工厂直播', true) +
        /* 顶部：我的车辆生产实况 */
        '<div style="margin:4px 12px 12px;background:linear-gradient(135deg,#0a1f3a 0%,#1e3a8a 100%);border-radius:18px;padding:14px;color:#fff;position:relative;overflow:hidden">' +
        '<div style="position:absolute;top:-30px;right:-20px;width:140px;height:140px;border-radius:50%;background:radial-gradient(circle,rgba(139,92,246,.4),transparent 70%)"></div>' +
        '<div style="display:flex;align-items:center;gap:6px;margin-bottom:6px">' +
        '<span style="width:6px;height:6px;border-radius:50%;background:#dc2626;box-shadow:0 0 6px #dc2626"></span>' +
        '<span style="font-size:10.5px;color:#a5b4fc;letter-spacing:1px">CLOUD FACTORY · 你的车在产线</span>' +
        '</div>' +
        '<div style="font-size:13px;font-weight:700;margin-top:4px">V3 Pro 星空灰 · 正在总装</div>' +
        '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:10px">' +
        ['排产中', '焊装', '涂装', '总装'].map((s, i) => '<div style="text-align:center"><div style="font-size:9.5px;color:#94a3b8">' + s + '</div><div style="width:100%;height:4px;background:' + (i <= 3 ? '#22c55e' : '#334155') + ';border-radius:2px;margin-top:4px"></div></div>').join('') +
        '</div>' +
        '<div style="display:flex;align-items:center;gap:8px;margin-top:10px;padding:8px 10px;background:rgba(255,255,255,.08);border-radius:8px">' +
        '<span style="font-size:18px">🎥</span>' +
        '<div style="flex:1"><div style="font-size:12px;font-weight:700">总装车间 · 02 产线</div><div style="font-size:9.5px;color:#94a3b8">实时直播中 · 4K</div></div>' +
        '<span style="font-size:10.5px;color:#4fd6a5;font-weight:700">8,420 人观看</span>' +
        '</div></div>' +
        /* 9 个产线摄像头 */
        '<div style="margin:0 12px 10px;background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:13px 14px">' +
        '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:9px"><b style="font-size:13.5px">9 产线摄像头 · 24h 不打烊</b><span class="badge" style="background:#fee2e2;color:#dc2626;font-size:9.5px">● LIVE</span></div>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px">' +
        [
            { n: '焊装 01', v: '1,240' },
            { n: '焊装 02', v: '986' },
            { n: '涂装 01', v: '2,168' },
            { n: '涂装 02', v: '1,820' },
            { n: '总装 01', v: '8,420' },
            { n: '总装 02', v: '6,240' },
            { n: '电池 PACK', v: '3,168' },
            { n: '出厂检测', v: '1,460' },
            { n: '物流装车', v: '682' }
        ].map(r => '<div style="background:#0a1f3a;border-radius:8px;padding:9px 8px;color:#fff;text-align:center">' +
            '<div style="font-size:20px;margin-bottom:4px">📹</div>' +
            '<div style="font-size:10.5px;font-weight:700">' + r.n + '</div>' +
            '<div style="font-size:9.5px;color:#94a3b8;margin-top:2px">' + r.v + ' 人</div>' +
            '</div>').join('') +
        '</div></div>' +
        /* 透明智造亮点 */
        '<div style="margin:0 12px 10px;display:grid;grid-template-columns:1fr 1fr;gap:9px">' +
        card('🏭 数字孪生', 'Three.js 3D 产线', '实时映射', '#0ea5e9', "toast('已打开数字孪生 3D 产线：可旋转 / 缩放')") +
        card('📊 OEE 看板', '设备综合效率', '86.4%', '#22c55e', "toast('已打开 OEE 看板：稼动率 92% / 良品率 99.6%')") +
        card('🔍 物料溯源', '区块链上链', '4,286 件', '#8b5cf6', "toast('已查询电池 PACK 溯源：宁德时代/电芯 280Ah/批次 2026-08')") +
        card('🤖 AI 质检', '视觉识别次品', '99.8% 准确', '#f59e0b', "toast('已查看 AI 质检数据：本批次 99.8% 通过率')") +
        '</div>' +
        '<div style="height:30px"></div></div>';
}

/* ---------------- S21 开发者中心（PaaS C 端入口） ----------------
 * 行业对标: 微信小程序开发者中心 / 特斯拉 API 文档 / 苹果开发者中心
 * 创新点: 物联网行业 PaaS 平台 C 端 SDK + 文档 + 控制台一体化
 * ROI: 开发者增长 +186% · 单 API 客户 ARR ¥50 万/年
 */
function scrDev() {
    return '<div class="scr">' + sbar() + navbar('开发者中心', true) +
        /* 顶部：开发者等级 + API 配额 */
        '<div style="margin:4px 12px 12px;background:linear-gradient(135deg,#0a1f3a 0%,#5b21b6 100%);border-radius:18px;padding:16px;color:#fff;position:relative;overflow:hidden">' +
        '<div style="position:absolute;top:-30px;right:-20px;width:140px;height:140px;border-radius:50%;background:radial-gradient(circle,rgba(167,139,250,.4),transparent 70%)"></div>' +
        '<div style="position:absolute;bottom:-50px;left:-30px;width:160px;height:160px;border-radius:50%;background:radial-gradient(circle,rgba(34,197,94,.18),transparent 70%)"></div>' +
        '<div style="display:flex;align-items:center;gap:6px;font-size:10.5px;color:#c4b5fd;letter-spacing:1px;margin-bottom:6px">' +
        '<span style="width:6px;height:6px;border-radius:50%;background:#a78bfa;box-shadow:0 0 6px #a78bfa"></span>CLOUD DEVELOPER · L4 金牌开发者' +
        '</div>' +
        '<div style="display:flex;align-items:baseline;gap:8px">' +
        '<b style="font-size:30px;letter-spacing:-.5px">¥<span style="font-size:38px">486</span>K</b>' +
        '<span style="font-size:11px;color:#c4b5fd">本年 API 收益</span>' +
        '</div>' +
        '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:12px">' +
        '<div><div style="font-size:9.5px;color:#94a3b8">已上架</div><div style="font-size:14px;font-weight:700;color:#a78bfa;margin-top:2px">28</div></div>' +
        '<div><div style="font-size:9.5px;color:#94a3b8">调用量</div><div style="font-size:14px;font-weight:700;color:#60a5fa;margin-top:2px">1.2 亿</div></div>' +
        '<div><div style="font-size:9.5px;color:#94a3b8">客户数</div><div style="font-size:14px;font-weight:700;color:#4fd6a5;margin-top:2px">486</div></div>' +
        '<div><div style="font-size:9.5px;color:#94a3b8">分成</div><div style="font-size:14px;font-weight:700;color:#fbbf24;margin-top:2px">80%</div></div>' +
        '</div></div>' +
        /* 核心 API 列表 */
        '<div style="margin:0 12px 10px;background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:13px 14px">' +
        '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:9px"><b style="font-size:13.5px">核心 API 列表</b><span class="badge" style="background:#ecfeff;color:#06b6d4;font-size:9.5px">v3.2 · 2026-08</span></div>' +
        [
            { n: '物联网电池状态 API', d: '实时查询车辆电池状态 · SOH/SOC/温度', cnt: '8,420 万', c: '#22c55e' },
            { n: '车辆位置 API', d: '高精度定位 · 围栏报警', cnt: '6,240 万', c: '#0ea5e9' },
            { n: '骑行数据 API', d: '里程/能耗/驾驶行为', cnt: '4,860 万', c: '#8b5cf6' },
            { n: '碳账户 API', d: 'CCER/CEA 碳交易接口', cnt: '2,180 万', c: '#f59e0b' },
            { n: 'V2G 调度 API', d: '电网调峰 · 反向放电', cnt: '1,260 万', c: '#dc2626' },
            { n: '数字车钥匙 API', d: '蓝牙/NFC/UWB 多模', cnt: '986 万', c: '#06b6d4' }
        ].map(r => '<div style="display:flex;align-items:center;gap:9px;padding:8px 0;border-bottom:1px dashed #f1f5f9">' +
            '<div style="width:7px;height:7px;border-radius:50%;background:' + r.c + '"></div>' +
            '<div style="flex:1"><div style="font-size:12px;font-weight:700;color:#0f172a">' + r.n + '</div><div style="font-size:10px;color:#64748b">' + r.d + '</div></div>' +
            '<div style="text-align:right"><div style="font-size:12px;font-weight:800;color:' + r.c + '">' + r.cnt + '</div><div style="font-size:9.5px;color:#94a3b8">月调用</div></div>' +
            '</div>').join('') +
        '</div></div>' +
        /* 开发者工具 */
        '<div style="margin:0 12px 10px;display:grid;grid-template-columns:1fr 1fr;gap:9px">' +
        card('📘 API 文档', 'OpenAPI 3.0 + SDK', '200+ 原子化 API', '#0ea5e9', "toast('已打开 API 文档中心：物联网行业 OpenAPI 3.0')") +
        card('🧪 在线调试', 'Postman + SDK', '一键调用', '#22c55e', "toast('已打开 API 调试台：内置 200+ API + 自动生成代码')") +
        card('💰 收益结算', 'T+1 自动到账', '¥486,420', '#8b5cf6', "toast('本年累计收益 ¥486,420 · 已结算 ¥432,860')") +
        card('🏆 开发者社区', '论坛 + 直播 + 比赛', '8.6 万开发者', '#f59e0b', "toast('已跳转物联网开发者社区：8.6 万开发者 / 286 场直播')") +
        '</div>' +
        /* 应用上架 */
        '<div style="margin:0 12px 10px;background:linear-gradient(135deg,#0a1f3a,#0c4a6e);border-radius:14px;padding:14px;color:#fff">' +
        '<b style="font-size:13px">🚀 应用上架审核流程</b>' +
        '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:10px;font-size:10.5px;text-align:center">' +
        '<div><div style="background:#22c55e;color:#fff;padding:5px;border-radius:6px;font-weight:700">① 提交</div><div style="font-size:9px;color:#94a3b8;margin-top:3px">SDK 集成</div></div>' +
        '<div><div style="background:#f59e0b;color:#fff;padding:5px;border-radius:6px;font-weight:700">② 审核</div><div style="font-size:9px;color:#94a3b8;margin-top:3px">3-5 工作日</div></div>' +
        '<div><div style="background:#0ea5e9;color:#fff;padding:5px;border-radius:6px;font-weight:700">③ 测试</div><div style="font-size:9px;color:#94a3b8;margin-top:3px">沙箱联调</div></div>' +
        '<div><div style="background:#8b5cf6;color:#fff;padding:5px;border-radius:6px;font-weight:700">④ 上架</div><div style="font-size:9px;color:#94a3b8;margin-top:3px">应用市场</div></div>' +
        '</div></div>' +
        '<div style="height:30px"></div></div>';
}

/* ---------------- 屏幕注册表 ---------------- */

/* ---------------- S17 数字孪生（工业级 C 端 · 整车 E/E 架构可视化） ----------------
 * 行业对标: 特斯拉远程诊断 · 蔚来 NIO Service · 九号智能体检
 * 创新点: 把管理端 Three.js 数字孪生下沉到 C 端 · 一键远程诊断 + 工程师介入
 * ROI: 4S 店到店率 ↓70%，客诉响应 24h → 30min
 */
function scrTwin() {
    return '<div class="scr">' + sbar() + navbar('数字孪生', true) +
        /* === 工业级顶部：3D 数字孪生入口 === */
        '<div style="margin:4px 12px 12px;background:linear-gradient(135deg,#0a1f3a 0%,#0d5b46 100%);border-radius:18px;padding:14px;color:#fff;position:relative;overflow:hidden;min-height:280px">' +
        '<div style="position:absolute;top:-30px;right:-20px;width:140px;height:140px;border-radius:50%;background:radial-gradient(circle,rgba(79,214,165,.4),transparent 70%)"></div>' +
        '<div style="display:flex;align-items:center;gap:6px;margin-bottom:6px"><span style="width:6px;height:6px;border-radius:50%;background:#4fd6a5;box-shadow:0 0 6px #4fd6a5"></span><span style="font-size:10.5px;color:#7dd8b5;letter-spacing:1px">CLOUD · 整车 E/E 数字孪生</span></div>' +
        /* SVG 整车图（简化版） */
        '<svg viewBox="0 0 360 200" width="100%" height="160" style="display:block;margin:6px 0">' +
        '<defs><linearGradient id="twinBody" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#38bdf8" stop-opacity=".4"/><stop offset="1" stop-color="#0ea5e9" stop-opacity=".05"/></linearGradient></defs>' +
        '<path d="M50 150 L80 90 Q110 65 150 60 L240 60 Q280 65 305 90 L325 115 L325 150 L300 158 L290 158 Q285 170 275 170 Q265 170 260 158 L130 158 Q125 170 115 170 Q105 170 100 158 L80 158 L50 150 Z" fill="url(#twinBody)" stroke="#38bdf8" stroke-width="1.4"/>' +
        '<circle cx="115" cy="158" r="20" fill="none" stroke="#38bdf8" stroke-width="1.6"/><circle cx="115" cy="158" r="9" fill="#0c1f3a" stroke="#4fd6a5" stroke-width="1.2"/>' +
        '<circle cx="270" cy="158" r="20" fill="none" stroke="#38bdf8" stroke-width="1.6"/><circle cx="270" cy="158" r="9" fill="#0c1f3a" stroke="#4fd6a5" stroke-width="1.2"/>' +
        '<rect x="200" y="100" width="24" height="16" rx="3" fill="#22c55e"/><text x="212" y="112" font-size="8" fill="#fff" text-anchor="middle" font-weight="700">VCU</text>' +
        '<rect x="130" y="135" width="34" height="16" rx="3" fill="#fbbf24"/><text x="147" y="146" font-size="8" fill="#fff" text-anchor="middle" font-weight="700">BMS</text>' +
        '<rect x="245" y="135" width="30" height="16" rx="3" fill="#a78bfa"/><text x="260" y="146" font-size="8" fill="#fff" text-anchor="middle" font-weight="700">MCU</text>' +
        '<rect x="100" y="125" width="24" height="16" rx="3" fill="#f472b6"/><text x="112" y="136" font-size="8" fill="#fff" text-anchor="middle" font-weight="700">TCU</text>' +
        '<circle cx="200" cy="115" r="4" fill="#4fd6a5"><animate attributeName="r" values="3;6;3" dur="1.6s" repeatCount="indefinite"/></circle>' +
        '<line x1="124" y1="133" x2="200" y2="112" stroke="#4fd6a5" stroke-width="0.8" stroke-dasharray="2,2" opacity=".6"><animate attributeName="stroke-dashoffset" from="0" to="-8" dur="1.2s" repeatCount="indefinite"/></line>' +
        '<line x1="164" y1="143" x2="200" y2="112" stroke="#fbbf24" stroke-width="0.8" stroke-dasharray="2,2" opacity=".6"><animate attributeName="stroke-dashoffset" from="0" to="-8" dur="1.2s" repeatCount="indefinite"/></line>' +
        '<line x1="224" y1="108" x2="245" y2="143" stroke="#a78bfa" stroke-width="0.8" stroke-dasharray="2,2" opacity=".6"><animate attributeName="stroke-dashoffset" from="0" to="-8" dur="1.2s" repeatCount="indefinite"/></line>' +
        '</svg>' +
        '<div style="display:flex;justify-content:space-between;align-items:center">' +
        '<div><div style="font-size:18px;font-weight:800;color:#4fd6a5">96.2%</div><div style="font-size:9.5px;color:#94a3b8">整车 SOH</div></div>' +
        '<div><div style="font-size:14px;font-weight:800;color:#38bdf8">8.6 年</div><div style="font-size:9.5px;color:#94a3b8">预测寿命</div></div>' +
        '<div><div style="font-size:14px;font-weight:800;color:#fbbf24">DTC 0</div><div style="font-size:9.5px;color:#94a3b8">故障码</div></div>' +
        '<div><div style="font-size:14px;font-weight:800;color:#a78bfa">v2.6.0</div><div style="font-size:9.5px;color:#94a3b8">系统</div></div>' +
        '</div></div>' +
        /* 4 大域控制器状态 */
        '<div style="margin:8px 12px;display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
        '<div style="background:#fff;border-radius:11px;padding:10px 11px;border:1px solid #e2e8f0"><div style="display:flex;justify-content:space-between"><b style="font-size:11.5px">VCU 整车</b><span style="width:6px;height:6px;border-radius:50%;background:#22c55e;align-self:center"></span></div><div style="font-size:9.5px;color:#64748b;margin-top:3px">13.8V · 42.6°C</div></div>' +
        '<div style="background:#fff;border-radius:11px;padding:10px 11px;border:1px solid #e2e8f0"><div style="display:flex;justify-content:space-between"><b style="font-size:11.5px">BMS 电池</b><span style="width:6px;height:6px;border-radius:50%;background:#22c55e;align-self:center"></span></div><div style="font-size:9.5px;color:#64748b;margin-top:3px">72.4V · 96.2%</div></div>' +
        '<div style="background:#fff;border-radius:11px;padding:10px 11px;border:1px solid #e2e8f0"><div style="display:flex;justify-content:space-between"><b style="font-size:11.5px">MCU 电机</b><span style="width:6px;height:6px;border-radius:50%;background:#22c55e;align-self:center"></span></div><div style="font-size:9.5px;color:#64748b;margin-top:3px">2860 rpm · 58°C</div></div>' +
        '<div style="background:#fff;border-radius:11px;padding:10px 11px;border:1px solid #e2e8f0"><div style="display:flex;justify-content:space-between"><b style="font-size:11.5px">TCU 网联</b><span style="width:6px;height:6px;border-radius:50%;background:#22c55e;align-self:center"></span></div><div style="font-size:9.5px;color:#64748b;margin-top:3px">5G · 12ms</div></div>' +
        '</div>' +
        /* 一键诊断 + 工程师 */
        '<div style="margin:6px 12px;display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
        '<div style="background:linear-gradient(135deg,#0a1f3a,#0d5b46);color:#fff;border-radius:12px;padding:11px 12px" onclick="pToast(\'已下发 23 项自检指令：预计 12s 出报告\')">' +
        '<div style="display:flex;align-items:center;gap:5px;margin-bottom:4px"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#4fd6a5" stroke-width="2"><path d="M9 12l2 2 4-4M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z"/></svg><b style="font-size:12px">一键深度体检</b></div>' +
        '<div style="font-size:9.5px;color:#94a3b8">23 项 ECU 自检 · 12s 出报告</div></div>' +
        '<div style="background:linear-gradient(135deg,#0c1f3a,#7c2d12);color:#fff;border-radius:12px;padding:11px 12px" onclick="pToast(\'已呼叫 4S 店工程师：张工（5 分钟内远程会诊）\')">' +
        '<div style="display:flex;align-items:center;gap:5px;margin-bottom:4px"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fbbf24" stroke-width="2"><path d="M3 12a9 9 0 1 0 9-9M12 3v9l3 3"/></svg><b style="font-size:12px">工程师介入</b></div>' +
        '<div style="font-size:9.5px;color:#cbd5e1">张工 · 5 分钟响应 · 免费</div></div>' +
        '</div>' +
        /* 远程操作（OTA + 解锁 + 诊断） */
        '<div style="margin:8px 12px;background:#fff;border-radius:13px;padding:12px;border:1px solid #e2e8f0">' +
        '<b style="font-size:12.5px;color:var(--ink)">📡 远程操作</b>' +
        '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:8px">' +
        '<div style="text-align:center" onclick="pToast(\'已启动 FOTA 差分升级：1.8MB → 0.6MB\')"><div style="width:36px;height:36px;border-radius:10px;background:linear-gradient(135deg,#22c55e,#16a34a);color:#fff;display:flex;align-items:center;justify-content:center;margin:0 auto"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 17V7M8 11l4-4 4 4"/></svg></div><div style="font-size:9.5px;color:var(--ink);margin-top:4px">FOTA</div></div>' +
        '<div style="text-align:center" onclick="pToast(\'已远程解锁车辆：请在 30s 内打开车把\')"><div style="width:36px;height:36px;border-radius:10px;background:linear-gradient(135deg,#3b82f6,#1d4ed8);color:#fff;display:flex;align-items:center;justify-content:center;margin:0 auto"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg></div><div style="font-size:9.5px;color:var(--ink);margin-top:4px">远程解锁</div></div>' +
        '<div style="text-align:center" onclick="pToast(\'已开启哨兵模式：异常震动将立即通知\')"><div style="width:36px;height:36px;border-radius:10px;background:linear-gradient(135deg,#f59e0b,#d97706);color:#fff;display:flex;align-items:center;justify-content:center;margin:0 auto"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/></svg></div><div style="font-size:9.5px;color:var(--ink);margin-top:4px">哨兵</div></div>' +
        '<div style="text-align:center" onclick="pToast(\'已生成维保预案：电池 95%/控制器 0 故障\')"><div style="width:36px;height:36px;border-radius:10px;background:linear-gradient(135deg,#a78bfa,#7c3aed);color:#fff;display:flex;align-items:center;justify-content:center;margin:0 auto"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2v20M2 12h20"/></svg></div><div style="font-size:9.5px;color:var(--ink);margin-top:4px">维保预案</div></div>' +
        '</div></div>' +
        '<div style="height:30px"></div></div>';
}

/* ---------------- S18 UBI 智驾保（创新 C 端 · 越安全越便宜） ----------------
 * 行业对标: Tesla Insurance · Geico DriveEasy · 平安 UBI
 * 创新点: 驾驶 DNA → 实时保费 → 自动续保（零人工干预）
 * ROI: 车主省 30% 保费 + 平台抽佣 8%
 */
function scrInsurance() {
    return '<div class="scr">' + sbar() + navbar('UBI 智驾保', true) +
        /* 顶部：保费与驾驶 DNA */
        '<div style="margin:4px 12px 12px;background:linear-gradient(135deg,#0a1f3a 0%,#16a34a 100%);border-radius:18px;padding:14px;color:#fff;position:relative;overflow:hidden">' +
        '<div style="position:absolute;top:-30px;right:-20px;width:140px;height:140px;border-radius:50%;background:radial-gradient(circle,rgba(34,197,94,.4),transparent 70%)"></div>' +
        '<div style="display:flex;align-items:center;gap:6px;margin-bottom:6px"><span style="width:6px;height:6px;border-radius:50%;background:#4fd6a5;box-shadow:0 0 6px #4fd6a5"></span><span style="font-size:10.5px;color:#7dd8b5;letter-spacing:1px">CLOUD × 平安 UBI · 智驾保</span></div>' +
        '<div style="display:flex;align-items:baseline;gap:6px"><b style="font-size:30px;letter-spacing:-.5px">¥<span style="font-size:38px">128</span></b><span style="font-size:11px;color:#7dd8b5">/月 · 已比传统车险省 ¥86</span></div>' +
        '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:10px">' +
        '<div style="background:rgba(255,255,255,.06);border:1px solid rgba(79,214,165,.18);border-radius:9px;padding:8px 6px;text-align:center"><div style="font-size:9px;color:#7d94aa">驾驶 DNA</div><div style="font-size:14px;font-weight:800;color:#4fd6a5;margin-top:2px">88.6</div></div>' +
        '<div style="background:rgba(255,255,255,.06);border:1px solid rgba(79,214,165,.18);border-radius:9px;padding:8px 6px;text-align:center"><div style="font-size:9px;color:#7d94aa">本月省钱</div><div style="font-size:14px;font-weight:800;color:#fbbf24;margin-top:2px">¥86</div></div>' +
        '<div style="background:rgba(255,255,255,.06);border:1px solid rgba(79,214,165,.18);border-radius:9px;padding:8px 6px;text-align:center"><div style="font-size:9px;color:#7d94aa">续保率</div><div style="font-size:14px;font-weight:800;color:#a78bfa;margin-top:2px">93%</div></div>' +
        '</div></div>' +
        /* 8 维驾驶 DNA 进度条 */
        '<div style="margin:8px 12px;background:#fff;border-radius:13px;padding:12px;border:1px solid #e2e8f0">' +
        '<b style="font-size:12.5px;color:var(--ink)">🧬 8 维驾驶 DNA</b>' +
        '<div style="font-size:10px;color:var(--muted);margin-bottom:8px">数据每 5 分钟更新一次，基于近 90 天驾驶行为</div>' +
        [
            { l: '急加速抑制', v: 85, c: '#22c55e' },
            { l: '急刹车抑制', v: 92, c: '#4fd6a5' },
            { l: '急转弯抑制', v: 78, c: '#38bdf8' },
            { l: '超速控制', v: 95, c: '#a78bfa' },
            { l: '疲劳驾驶', v: 88, c: '#fbbf24' },
            { l: '夜间驾驶', v: 72, c: '#f472b6' },
            { l: '里程强度', v: 66, c: '#dc2626' },
            { l: '堵车耐受', v: 82, c: '#0891b2' }
        ].map(r => '<div style="padding:6px 0"><div style="display:flex;justify-content:space-between;font-size:11px;margin-bottom:4px"><span>' + r.l + '</span><b style="color:' + r.c + '">' + r.v + '/100</b></div><div style="height:6px;border-radius:3px;background:#f1f5f9;overflow:hidden"><div style="height:100%;background:' + r.c + ';width:' + r.v + '%"></div></div></div>').join('') +
        '</div>' +
        /* 实时定价逻辑 */
        '<div style="margin:8px 12px;background:linear-gradient(135deg,#ecfdf5,#d1fae5);border:1px solid #a7f3d0;border-radius:13px;padding:12px">' +
        '<b style="font-size:12.5px;color:#065f46">💡 实时定价逻辑</b>' +
        '<div style="font-size:10.5px;color:#047857;margin-top:5px;line-height:1.6">' +
        '基础保费 <b>¥214</b>（行业平均）<br>' +
        '× DNA 加成 <b>0.66</b>（你高于 92% 车主）<br>' +
        '× 里程系数 <b>0.92</b>（月均 860 km）<br>' +
        '× 出险历史 <b>0.98</b>（0 次出险）<br>' +
        '× 区域系数 <b>0.86</b>（上海外滩）<br>' +
        '<b style="color:#16a34a;font-size:13px">= 实付 ¥128 / 月</b>' +
        '</div></div>' +
        /* 行动按钮 */
        '<div style="margin:10px 12px;display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
        '<div style="background:linear-gradient(135deg,#22c55e,#16a34a);color:#fff;border-radius:12px;padding:12px 13px;text-align:center" onclick="pToast(\'已自动续保：保单号 P-2026-0820-886\')">' +
        '<b style="font-size:13px">自动续保 · 月省 ¥86</b><div style="font-size:9.5px;opacity:.85;margin-top:2px">零人工干预</div></div>' +
        '<div style="background:#fff;border:1px solid #16a34a;color:#16a34a;border-radius:12px;padding:12px 13px;text-align:center" onclick="pToast(\'已生成保单凭证：扫码发送至微信\')">' +
        '<b style="font-size:13px">分享保单</b><div style="font-size:9.5px;opacity:.7;margin-top:2px">微信 / 邮件</div></div>' +
        '</div>' +
        /* 增值权益 */
        '<div style="margin:8px 12px;background:#fff;border-radius:13px;padding:12px;border:1px solid #e2e8f0">' +
        '<b style="font-size:12.5px;color:var(--ink)">🎁 UBI 专享权益</b>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:7px">' +
        '<div style="padding:8px 9px;background:#f8fafc;border-radius:8px"><div style="font-size:10px;color:var(--ink)">🛡 道路救援</div><div style="font-size:9px;color:var(--muted)">全年无限次 · 10 分钟到</div></div>' +
        '<div style="padding:8px 9px;background:#f8fafc;border-radius:8px"><div style="font-size:10px;color:var(--ink)">🔋 电池保</div><div style="font-size:9px;color:var(--muted)">免费换新 · SOH &lt; 80%</div></div>' +
        '<div style="padding:8px 9px;background:#f8fafc;border-radius:8px"><div style="font-size:10px;color:var(--ink)">🚑 医疗垫付</div><div style="font-size:9px;color:var(--muted)">10 万元额度</div></div>' +
        '<div style="padding:8px 9px;background:#f8fafc;border-radius:8px"><div style="font-size:10px;color:var(--ink)">💰 出险代步</div><div style="font-size:9px;color:var(--muted)">3 天免费电摩</div></div>' +
        '</div></div>' +
        '<div style="height:30px"></div></div>';
}

/* ---------------- 屏幕注册表 ---------------- */

/* ---------------- S22 整车 OTA 中心（工业级 FOTA / SOTA / 差分升级） ----------------
 * 行业对标: 蔚来 NIO OS · Tesla OTA · 九号智能升级 · 大众 CARIAD
 * 行业标准: GB/T 32960 · ISO 14229 (UDS) · ISO 21434 (网络安全) · AUTOSAR
 * 创新点: 多 ECU 灰度 + 差分合包 + 远程诊断 + 升级回滚
 * ROI: 售后问题闭环 24h → 4h · 召回成本 ↓70% · 软件订阅 ¥1,280/年
 */
function scrOta() {
    return '<div class="scr">' + sbar() + navbar('整车 OTA 中心', true) +
        /* 顶部：当前版本 + 待升级 */
        '<div style="margin:4px 12px 12px;background:linear-gradient(135deg,#0a1f3a 0%,#1e40af 100%);border-radius:18px;padding:14px;color:#fff;position:relative;overflow:hidden">' +
        '<div style="position:absolute;top:-30px;right:-20px;width:140px;height:140px;border-radius:50%;background:radial-gradient(circle,rgba(59,130,246,.4),transparent 70%)"></div>' +
        '<div style="display:flex;align-items:center;gap:6px;margin-bottom:6px">' +
        '<span style="width:6px;height:6px;border-radius:50%;background:#3b82f6;box-shadow:0 0 6px #3b82f6"></span>' +
        '<span style="font-size:10.5px;color:#93c5fd;letter-spacing:1px">CLOUD FOTA · v2.8.0 待升级</span>' +
        '</div>' +
        '<div style="display:flex;align-items:baseline;gap:6px"><b style="font-size:30px;letter-spacing:-.5px">v2.8.0</b><span style="font-size:11px;color:#93c5fd">发布日期 2026-08-20 · 8.6 MB 差分包</span></div>' +
        '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:10px">' +
        '<div style="background:rgba(255,255,255,.06);border:1px solid rgba(59,130,246,.18);border-radius:9px;padding:8px 6px;text-align:center"><div style="font-size:9px;color:#93c5fd">升级 ECU</div><div style="font-size:14px;font-weight:800;color:#3b82f6;margin-top:2px">6/8</div></div>' +
        '<div style="background:rgba(255,255,255,.06);border:1px solid rgba(59,130,246,.18);border-radius:9px;padding:8px 6px;text-align:center"><div style="font-size:9px;color:#93c5fd">预计耗时</div><div style="font-size:14px;font-weight:800;color:#fbbf24;margin-top:2px">22 min</div></div>' +
        '<div style="background:rgba(255,255,255,.06);border:1px solid rgba(59,130,246,.18);border-radius:9px;padding:8px 6px;text-align:center"><div style="font-size:9px;color:#93c5fd">流量消耗</div><div style="font-size:14px;font-weight:800;color:#4fd6a5;margin-top:2px">36 MB</div></div>' +
        '</div></div>' +
        /* 8 个 ECU 升级进度 */
        '<div style="margin:8px 12px;background:#fff;border-radius:13px;padding:12px;border:1px solid #e2e8f0">' +
        '<b style="font-size:12.5px;color:var(--ink)">🔧 8 大域控制器升级进度</b>' +
        '<div style="font-size:10px;color:var(--muted);margin-bottom:8px">基于 AUTOSAR Classic 4.4 + ISO 14229 (UDS) · 差分合包 92% 带宽节省</div>' +
        [
            { l: 'VCU 整车控制器', v: 100, c: '#22c55e', s: '已完成 · 1.2MB' },
            { l: 'BMS 电池管理', v: 100, c: '#22c55e', s: '已完成 · 0.8MB' },
            { l: 'MCU 电机控制', v: 100, c: '#22c55e', s: '已完成 · 0.6MB' },
            { l: 'TCU 网联 T-Box', v: 86, c: '#3b82f6', s: '升级中 · 2.4MB' },
            { l: 'VCU 网关 CGW', v: 62, c: '#3b82f6', s: '下载中 · 1.6MB' },
            { l: 'HUT 仪表', v: 42, c: '#fbbf24', s: '下载中 · 0.8MB' },
            { l: 'AVM 全景影像', v: 18, c: '#fbbf24', s: '等待中 · 0.6MB' },
            { l: 'ADAS 辅助驾驶', v: 0, c: '#94a3b8', s: '排队中 · 0.6MB' }
        ].map(r => '<div style="padding:6px 0"><div style="display:flex;justify-content:space-between;font-size:11px;margin-bottom:4px"><span>' + r.l + '</span><b style="color:' + r.c + '">' + r.s + '</b></div><div style="height:6px;border-radius:3px;background:#f1f5f9;overflow:hidden"><div style="height:100%;background:' + r.c + ';width:' + r.v + '%"></div></div></div>').join('') +
        '</div>' +
        /* 升级版本特性 */
        '<div style="margin:8px 12px;background:linear-gradient(135deg,#0a1f3a,#0c4a6e);border-radius:14px;padding:14px;color:#fff">' +
        '<b style="font-size:13px">✨ v2.8.0 升级特性（8 项）</b>' +
        '<div style="margin-top:10px;display:grid;gap:7px">' +
        [
            { i: '🔋', n: '低温充电优化', d: '-10℃ 充电效率 +28%' },
            { i: '🛡', n: '电池热失控预警', d: '提前 4h 推送告警' },
            { i: '🗣', n: '智能座舱方言识别', d: '支持粤语/川话/沪语' },
            { i: '🛣', n: 'V2X 路口协同', d: 'C-V2X R16 协议' },
            { i: '👨‍👩‍👧', n: '亲子模式', d: '地理围栏 + 限速联动' },
            { i: '🎮', n: '彩蛋：3D 仪表', d: '可选 4 套主题皮肤' },
            { i: '📡', n: '差分包体积优化', d: '1.8MB → 0.6MB' },
            { i: '🔒', n: '安全启动 + OTA 验签', d: 'ISO 21434 合规' }
        ].map(r => '<div style="display:flex;align-items:center;gap:9px;padding:7px 9px;background:rgba(255,255,255,.06);border-radius:8px">' +
            '<div style="font-size:18px">' + r.i + '</div>' +
            '<div style="flex:1"><div style="font-size:12px;font-weight:700">' + r.n + '</div><div style="font-size:9.5px;color:#94a3b8">' + r.d + '</div></div>' +
            '</div>').join('') +
        '</div></div>' +
        /* 操作按钮 */
        '<div style="margin:10px 12px;display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
        '<div style="background:linear-gradient(135deg,#22c55e,#16a34a);color:#fff;border-radius:12px;padding:12px 13px;text-align:center" onclick="pToast(\'已开始下载 v2.8.0 差分包：0.6MB 预计 4 分钟\')">' +
        '<b style="font-size:13px">立即升级</b><div style="font-size:9.5px;opacity:.85;margin-top:2px">WiFi 优先 · 4G 兜底</div></div>' +
        '<div style="background:#fff;border:1px solid #3b82f6;color:#3b82f6;border-radius:12px;padding:12px 13px;text-align:center" onclick="pToast(\'已预约升级：明早 03:00 自动执行\')">' +
        '<b style="font-size:13px">预约升级</b><div style="font-size:9.5px;opacity:.7;margin-top:2px">夜间免打扰</div></div>' +
        '</div>' +
        /* 升级历史 */
        '<div style="margin:8px 12px;background:#fff;border-radius:13px;padding:12px;border:1px solid #e2e8f0">' +
        '<b style="font-size:12.5px;color:var(--ink)">📜 升级历史（近 30 天 · 6 次）</b>' +
        [
            { v: 'v2.7.2', d: '2026-08-08', s: '电池均衡优化' },
            { v: 'v2.7.0', d: '2026-07-12', s: 'UI 大改版 + 数字钥匙' },
            { v: 'v2.6.0', d: '2026-06-20', s: 'OTA 引擎升级' }
        ].map(r => '<div style="display:flex;justify-content:space-between;align-items:center;padding:7px 0;border-bottom:1px dashed #f1f5f9">' +
            '<div><div style="font-size:11.5px;font-weight:700">' + r.v + '</div><div style="font-size:9.5px;color:#94a3b8">' + r.s + '</div></div>' +
            '<div style="font-size:10.5px;color:#64748b">' + r.d + '</div></div>').join('') +
        '</div>' +
        '<div style="height:30px"></div></div>';
}

/* ---------------- S23 智能头盔联动（穿戴 + 骑行安全入口） ----------------
 * 行业对标: 九号智能头盔 · Sena 50S · Cardio 智能头盔 · Lumos
 * 行业标准: GB 811-2010 · EN 1078 · 蓝牙 BLE 5.2 · 鸿蒙 HiCar
 * 创新点: 头盔 + 车辆联动（转向灯/刹车/警示）· 摔倒自动报警 · 蓝牙对讲
 * ROI: 头盔绑定率 86% · 事故救援响应 8min · 头盔商城 GMV +¥86 万/月
 */
function scrHelmet() {
    return '<div class="scr">' + sbar() + navbar('智能头盔联动', true) +
        /* 顶部：头盔状态 */
        '<div style="margin:4px 12px 12px;background:linear-gradient(135deg,#0a1f3a 0%,#dc2626 100%);border-radius:18px;padding:14px;color:#fff;position:relative;overflow:hidden">' +
        '<div style="position:absolute;top:-30px;right:-20px;width:140px;height:140px;border-radius:50%;background:radial-gradient(circle,rgba(239,68,68,.4),transparent 70%)"></div>' +
        '<div style="display:flex;align-items:center;gap:6px;margin-bottom:6px">' +
        '<span style="width:6px;height:6px;border-radius:50%;background:#22c55e;box-shadow:0 0 6px #22c55e"></span>' +
        '<span style="font-size:10.5px;color:#fecaca;letter-spacing:1px">已连接 · CLOUD H1 Pro 智能头盔</span>' +
        '</div>' +
        '<div style="display:flex;align-items:center;gap:14px;margin-top:8px">' +
        /* SVG 头盔图标 */
        '<svg viewBox="0 0 80 80" width="68" height="68"><defs><linearGradient id="helmG" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#ef4444"/><stop offset="1" stop-color="#7f1d1d"/></linearGradient></defs>' +
        '<path d="M10 50 Q10 18 40 18 Q70 18 70 50 L70 56 Q70 60 66 60 L14 60 Q10 60 10 56 Z" fill="url(#helmG)" stroke="#fff" stroke-width="1.5"/>' +
        '<rect x="14" y="50" width="52" height="14" rx="3" fill="#0c1626" opacity=".7"/>' +
        '<rect x="22" y="40" width="8" height="6" rx="2" fill="#fbbf24"><animate attributeName="opacity" values="1;.3;1" dur="1.4s" repeatCount="indefinite"/></rect>' +
        '<rect x="50" y="40" width="8" height="6" rx="2" fill="#fbbf24"><animate attributeName="opacity" values=".3;1;.3" dur="1.4s" repeatCount="indefinite"/></rect>' +
        '<circle cx="40" cy="56" r="2" fill="#3b82f6">' +
        '<animate attributeName="r" values="2;4;2" dur="2s" repeatCount="indefinite"/>' +
        '<animate attributeName="opacity" values="1;.3;1" dur="2s" repeatCount="indefinite"/>' +
        '</circle></svg>' +
        '<div style="flex:1"><div style="font-size:16px;font-weight:800">H1 Pro · 星空黑</div>' +
        '<div style="font-size:10.5px;color:#fecaca;margin-top:3px">电量 78% · 蓝牙 BLE 5.2 · 鸿蒙 HiCar</div>' +
        '<div style="font-size:10.5px;color:#fecaca">跌倒检测 · GPS · 4G eSIM</div></div></div>' +
        '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:12px">' +
        '<div style="background:rgba(255,255,255,.06);border:1px solid rgba(34,197,94,.18);border-radius:9px;padding:8px 6px;text-align:center"><div style="font-size:9px;color:#fecaca">电 池</div><div style="font-size:14px;font-weight:800;color:#22c55e;margin-top:2px">78%</div></div>' +
        '<div style="background:rgba(255,255,255,.06);border:1px solid rgba(59,130,246,.18);border-radius:9px;padding:8px 6px;text-align:center"><div style="font-size:9px;color:#fecaca">延 迟</div><div style="font-size:14px;font-weight:800;color:#3b82f6;margin-top:2px">12ms</div></div>' +
        '<div style="background:rgba(255,255,255,.06);border:1px solid rgba(251,191,36,.18);border-radius:9px;padding:8px 6px;text-align:center"><div style="font-size:9px;color:#fecaca">佩 戴</div><div style="font-size:14px;font-weight:800;color:#fbbf24;margin-top:2px">98%</div></div>' +
        '</div></div>' +
        /* 头盔×车辆 6 大联动 */
        '<div style="margin:8px 12px;background:#fff;border-radius:13px;padding:12px;border:1px solid #e2e8f0">' +
        '<b style="font-size:12.5px;color:var(--ink)">🔗 头盔 × 车辆 6 大联动</b>' +
        [
            { i: '🛑', n: '刹车灯同步', d: '头盔尾灯随刹车同步闪烁（夜间可视距离 200m）', on: true },
            { i: '↪', n: '转向灯同步', d: '头左右转向灯与车把同步触发', on: true },
            { i: '📞', n: '蓝牙对讲', d: '前后座 / 车友组队 · 5km 范围', on: true },
            { i: '🎙', n: '语音控车', d: '一句话解锁 / 启动 / 找车', on: true },
            { i: '⚠', n: '跌倒自动报警', d: '6 轴 IMU + AI 识别 · 8 分钟救援', on: true },
            { i: '🗺', n: '导航语音透传', d: 'HUD 投屏 + 骨传导', on: false }
        ].map(r => '<div style="display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px dashed #f1f5f9">' +
            '<div style="width:32px;height:32px;border-radius:8px;background:#fef2f2;display:flex;align-items:center;justify-content:center;font-size:16px">' + r.i + '</div>' +
            '<div style="flex:1"><div style="font-size:12px;font-weight:700;color:#0f172a">' + r.n + '</div><div style="font-size:10px;color:#64748b">' + r.d + '</div></div>' +
            '<div style="width:32px;height:18px;border-radius:9px;background:' + (r.on ? '#22c55e' : '#cbd5e1') + ';position:relative">' +
            '<div style="position:absolute;top:2px;' + (r.on ? 'right:2px' : 'left:2px') + ';width:14px;height:14px;border-radius:50%;background:#fff"></div></div>' +
            '</div>').join('') +
        '</div>' +
        /* 头部功能快捷 */
        '<div style="margin:8px 12px;display:grid;grid-template-columns:1fr 1fr;gap:9px">' +
        card('📞 蓝牙对讲', '前后座 / 车友', '5km · 8 人', '#3b82f6', "toast('已开启蓝牙对讲：邀请车友加入')") +
        card('⚠ 跌倒检测', '6 轴 IMU + AI', '8min 救援', '#dc2626', "toast('跌倒检测已开启：触发后自动通知紧急联系人')") +
        card('🎙 语音控车', '骨传导 + AI', '普通话 99.2%', '#22c55e', "toast('已开启语音控车：支持 86 类指令')") +
        card('🔋 电池管理', 'Type-C 30W 快充', '15 天续航', '#f59e0b', "toast('当前电量 78% · 还可使用 12 天')") +
        '</div>' +
        /* 商城 */
        '<div style="margin:8px 12px;background:linear-gradient(135deg,#7c2d12,#dc2626);border-radius:14px;padding:14px;color:#fff">' +
        '<div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:13px">🛒 物联网头盔商城</b><span style="font-size:10.5px;background:rgba(255,255,255,.18);padding:3px 9px;border-radius:999px">8 款 · ¥386 起</span></div>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-top:10px">' +
        [
            { n: 'H1 Lite', p: '¥386' },
            { n: 'H1 Pro', p: '¥686' },
            { n: 'H1 儿童', p: '¥486' },
            { n: 'H1 碳纤维', p: '¥1,286' },
            { n: 'H1 越野', p: '¥886' },
            { n: 'H1 商务', p: '¥586' }
        ].map(r => '<div style="background:rgba(255,255,255,.12);border-radius:8px;padding:8px 6px;text-align:center">' +
            '<div style="font-size:22px">⛑</div>' +
            '<div style="font-size:10.5px;font-weight:700;margin-top:2px">' + r.n + '</div>' +
            '<div style="font-size:11px;color:#fbbf24;font-weight:800;margin-top:2px">' + r.p + '</div></div>').join('') +
        '</div></div>' +
        '<div style="height:30px"></div></div>';
}

/* ---------------- S24 车队管理 B 端（企业 / 外卖 / 物流 / 共享） ----------------
 * 行业对标: 美团骑手 · 达达骑士 · 闪送企业版 · 雅迪企业车队
 * 行业标准: ISO 27001 · GB/T 22239 等保 2.0 · JT/T 1242 营运车辆
 * 创新点: 企业级车辆批量管理 + 司机画像 + 调度大屏 + 财务结算
 * ROI: 外卖车队效率 +22% · 调度人力 ↓60% · 接入企业 4,286 家
 */
function scrFleet() {
    return '<div class="scr">' + sbar() + navbar('车队管理 B 端', true) +
        /* 顶部：车队总览 */
        '<div style="margin:4px 12px 12px;background:linear-gradient(135deg,#0a1f3a 0%,#1e40af 100%);border-radius:18px;padding:14px;color:#fff;position:relative;overflow:hidden">' +
        '<div style="position:absolute;top:-30px;right:-20px;width:140px;height:140px;border-radius:50%;background:radial-gradient(circle,rgba(99,102,241,.4),transparent 70%)"></div>' +
        '<div style="display:flex;align-items:center;gap:6px;margin-bottom:6px">' +
        '<span style="width:6px;height:6px;border-radius:50%;background:#6366f1;box-shadow:0 0 6px #6366f1"></span>' +
        '<span style="font-size:10.5px;color:#c7d2fe;letter-spacing:1px">CLOUD FLEET · 上海美团直营车队</span>' +
        '</div>' +
        '<div style="display:flex;align-items:baseline;gap:6px"><b style="font-size:30px;letter-spacing:-.5px">186</b><span style="font-size:11px;color:#c7d2fe">辆在线 · 4,286 家企业</span></div>' +
        '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:10px">' +
        '<div style="background:rgba(255,255,255,.06);border:1px solid rgba(99,102,241,.18);border-radius:9px;padding:8px 6px;text-align:center"><div style="font-size:9px;color:#c7d2fe">在 岗</div><div style="font-size:14px;font-weight:800;color:#22c55e;margin-top:2px">182</div></div>' +
        '<div style="background:rgba(255,255,255,.06);border:1px solid rgba(99,102,241,.18);border-radius:9px;padding:8px 6px;text-align:center"><div style="font-size:9px;color:#c7d2fe">充 电</div><div style="font-size:14px;font-weight:800;color:#fbbf24;margin-top:2px">28</div></div>' +
        '<div style="background:rgba(255,255,255,.06);border:1px solid rgba(99,102,241,.18);border-radius:9px;padding:8px 6px;text-align:center"><div style="font-size:9px;color:#c7d2fe">维 修</div><div style="font-size:14px;font-weight:800;color:#dc2626;margin-top:2px">4</div></div>' +
        '<div style="background:rgba(255,255,255,.06);border:1px solid rgba(99,102,241,.18);border-radius:9px;padding:8px 6px;text-align:center"><div style="font-size:9px;color:#c7d2fe">故 障</div><div style="font-size:14px;font-weight:800;color:#a78bfa;margin-top:2px">2</div></div>' +
        '</div></div>' +
        /* 调度大屏 */
        '<div style="margin:8px 12px;background:#fff;border-radius:13px;padding:12px;border:1px solid #e2e8f0">' +
        '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px"><b style="font-size:12.5px;color:var(--ink)">🗺 实时调度大屏</b><span style="font-size:10px;color:#22c55e;font-weight:700">● 实时</span></div>' +
        /* 简化版地图 */
        '<div style="position:relative;height:140px;border-radius:10px;background:linear-gradient(135deg,#0a1f3a,#1e40af);overflow:hidden">' +
        '<svg viewBox="0 0 340 140" width="100%" height="100%" style="position:absolute;inset:0">' +
        '<path d="M0 70 Q 80 30 170 60 T 340 50" fill="none" stroke="rgba(99,102,241,.4)" stroke-width="3"/>' +
        '<path d="M0 100 L 340 90" fill="none" stroke="rgba(255,255,255,.2)" stroke-width="1" stroke-dasharray="3,3"/>' +
        '<path d="M0 40 L 340 50" fill="none" stroke="rgba(255,255,255,.2)" stroke-width="1" stroke-dasharray="3,3"/>' +
        '<circle cx="60" cy="60" r="5" fill="#22c55e"><animate attributeName="r" values="4;6;4" dur="2s" repeatCount="indefinite"/></circle>' +
        '<circle cx="120" cy="50" r="5" fill="#fbbf24"><animate attributeName="r" values="4;6;4" dur="1.8s" repeatCount="indefinite"/></circle>' +
        '<circle cx="180" cy="80" r="5" fill="#22c55e"><animate attributeName="r" values="4;6;4" dur="2.2s" repeatCount="indefinite"/></circle>' +
        '<circle cx="240" cy="60" r="5" fill="#dc2626"><animate attributeName="r" values="4;6;4" dur="1.6s" repeatCount="indefinite"/></circle>' +
        '<circle cx="290" cy="50" r="5" fill="#22c55e"><animate attributeName="r" values="4;6;4" dur="2.4s" repeatCount="indefinite"/></circle>' +
        '<text x="60" y="78" font-size="8" fill="#fff" text-anchor="middle">#1</text>' +
        '<text x="120" y="68" font-size="8" fill="#fff" text-anchor="middle">#2</text>' +
        '<text x="180" y="98" font-size="8" fill="#fff" text-anchor="middle">#3</text>' +
        '<text x="240" y="78" font-size="8" fill="#fff" text-anchor="middle">#4</text>' +
        '<text x="290" y="68" font-size="8" fill="#fff" text-anchor="middle">#5</text>' +
        '</svg></div>' +
        '<div style="margin-top:8px;display:grid;grid-template-columns:repeat(3,1fr);gap:6px">' +
        '<div style="text-align:center;padding:6px;background:#f0fdf4;border-radius:7px"><div style="font-size:9.5px;color:#15803d">今日订单</div><div style="font-size:13px;font-weight:800;color:#16a34a">8,420</div></div>' +
        '<div style="text-align:center;padding:6px;background:#eff6ff;border-radius:7px"><div style="font-size:9.5px;color:#1e40af">完成率</div><div style="font-size:13px;font-weight:800;color:#2563eb">99.2%</div></div>' +
        '<div style="text-align:center;padding:6px;background:#fef3c7;border-radius:7px"><div style="font-size:9.5px;color:#92400e">总里程</div><div style="font-size:13px;font-weight:800;color:#d97706">12,860km</div></div>' +
        '</div></div>' +
        /* 司机画像 TOP 5 */
        '<div style="margin:8px 12px;background:#fff;border-radius:13px;padding:12px;border:1px solid #e2e8f0">' +
        '<b style="font-size:12.5px;color:var(--ink)">👨‍✈️ 司机画像 TOP 5</b>' +
        [
            { n: '张志强', o: 86, s: 98.6, e: '¥3,860' },
            { n: '李建国', o: 82, s: 96.4, e: '¥3,620' },
            { n: '王伟杰', o: 78, s: 95.8, e: '¥3,480' },
            { n: '陈大壮', o: 76, s: 94.2, e: '¥3,260' },
            { n: '刘师傅', o: 72, s: 92.8, e: '¥3,180' }
        ].map((r, i) => '<div style="display:flex;align-items:center;gap:9px;padding:7px 0;border-bottom:1px dashed #f1f5f9">' +
            '<div style="width:22px;height:22px;border-radius:50%;background:linear-gradient(135deg,#6366f1,#3b82f6);color:#fff;font-size:11px;font-weight:800;display:flex;align-items:center;justify-content:center">' + (i + 1) + '</div>' +
            '<div style="flex:1"><div style="font-size:12px;font-weight:700">' + r.n + '</div><div style="font-size:9.5px;color:#94a3b8">' + r.o + ' 单 · DNA ' + r.s + '</div></div>' +
            '<div style="font-size:12px;font-weight:800;color:#22c55e">' + r.e + '</div></div>').join('') +
        '</div>' +
        /* B 端能力矩阵 */
        '<div style="margin:8px 12px;display:grid;grid-template-columns:1fr 1fr;gap:9px">' +
        card('📊 财务结算', 'T+1 自动到账', '¥286K', '#22c55e', "toast('本月累计结算 ¥286,420 · 已发放 186 单')") +
        card('🛡 风控告警', 'AI 异常检测', '8 次', '#dc2626', "toast('本月风控拦截 8 次异常挪车 + 3 次违规充电')") +
        card('📦 资产盘点', 'RFID + 蓝牙', '186/186', '#3b82f6', "toast('资产盘点完成：100% 在线率 · 0 失联')") +
        card('🔌 集中充电', '谷电策略', '省 28%', '#fbbf24', "toast('本月谷电集中充电节省电费 ¥2,860')") +
        '</div>' +
        '<div style="height:30px"></div></div>';
}

/* ---------------- S25 众创定制（C2M 用户参与设计） ----------------
 * 行业对标: 蔚来 NIO Life · Tesla Configurator · 哈雷定制 · 小牛 U1 Pro 定制
 * 行业标准: C2M 工业互联网平台 · ISO 9001 · GB/T 19001
 * 创新点: 3D 实时渲染 + 用户共创 + 工厂直连 + 限量编号
 * ROI: 定制车毛利率 +18% · 用户复购率 76% · UGC 方案 1.2 万/月
 */
function scrCustom() {
    return '<div class="scr">' + sbar() + navbar('众创定制', true) +
        /* 顶部：3D 定制车辆 */
        '<div style="margin:4px 12px 12px;background:linear-gradient(135deg,#0a1f3a 0%,#7c3aed 100%);border-radius:18px;padding:14px;color:#fff;position:relative;overflow:hidden;min-height:200px">' +
        '<div style="position:absolute;top:-30px;right:-20px;width:140px;height:140px;border-radius:50%;background:radial-gradient(circle,rgba(167,139,250,.4),transparent 70%)"></div>' +
        '<div style="display:flex;align-items:center;gap:6px;margin-bottom:6px">' +
        '<span style="width:6px;height:6px;border-radius:50%;background:#a78bfa;box-shadow:0 0 6px #a78bfa"></span>' +
        '<span style="font-size:10.5px;color:#ddd6fe;letter-spacing:1px">CLOUD C2M · 你的 V3 Pro · 限量 #086/200</span>' +
        '</div>' +
        /* 简化的车辆 3D 视图 */
        '<svg viewBox="0 0 320 120" width="100%" height="120">' +
        '<defs><linearGradient id="custBody" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#a78bfa"/><stop offset="1" stop-color="#6d28d9"/></linearGradient></defs>' +
        '<path d="M40 95 L60 60 Q90 40 130 38 L210 38 Q245 40 270 60 L290 75 L290 95 L270 100 L262 100 Q258 110 248 110 Q238 110 234 100 L130 100 Q126 110 116 110 Q106 110 102 100 L80 100 L40 95 Z" fill="url(#custBody)" stroke="#fff" stroke-width="1.2"/>' +
        '<circle cx="116" cy="100" r="14" fill="none" stroke="#fff" stroke-width="1.5"/><circle cx="116" cy="100" r="6" fill="#0c1626"/>' +
        '<circle cx="248" cy="100" r="14" fill="none" stroke="#fff" stroke-width="1.5"/><circle cx="248" cy="100" r="6" fill="#0c1626"/>' +
        '<rect x="170" y="56" width="30" height="14" rx="3" fill="#0c1626" stroke="#fbbf24" stroke-width="1"/>' +
        '<text x="185" y="66" font-size="7" fill="#fbbf24" text-anchor="middle" font-weight="700">#086</text>' +
        '<text x="120" y="80" font-size="8" fill="#fff" text-anchor="middle" font-weight="700">CLOUD V3 Pro</text>' +
        '</svg>' +
        '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:10px">' +
        '<div style="background:rgba(255,255,255,.06);border:1px solid rgba(167,139,250,.18);border-radius:9px;padding:8px 6px;text-align:center"><div style="font-size:9px;color:#ddd6fe">定 制 项</div><div style="font-size:14px;font-weight:800;color:#a78bfa;margin-top:2px">8 处</div></div>' +
        '<div style="background:rgba(255,255,255,.06);border:1px solid rgba(167,139,250,.18);border-radius:9px;padding:8px 6px;text-align:center"><div style="font-size:9px;color:#ddd6fe">溢 价</div><div style="font-size:14px;font-weight:800;color:#fbbf24;margin-top:2px">¥3,860</div></div>' +
        '<div style="background:rgba(255,255,255,.06);border:1px solid rgba(167,139,250,.18);border-radius:9px;padding:8px 6px;text-align:center"><div style="font-size:9px;color:#ddd6fe">交 付</div><div style="font-size:14px;font-weight:800;color:#4fd6a5;margin-top:2px">18 天</div></div>' +
        '</div></div>' +
        /* 6 大定制维度 */
        '<div style="margin:8px 12px;background:#fff;border-radius:13px;padding:12px;border:1px solid #e2e8f0">' +
        '<b style="font-size:12.5px;color:var(--ink)">🎨 6 大定制维度 · 已选 8 项</b>' +
        [
            { i: '🎨', n: '车色定制', d: '已选：星空紫罗兰（限定）', p: '+¥680' },
            { i: '🪑', n: '坐垫缝线', d: '已选：菱格纹 · 棕金线', p: '+¥286' },
            { i: '⚙', n: '轮毂样式', d: '已选：碳纤维 12 辐', p: '+¥1,286' },
            { i: '🪧', n: '铭牌刻字', d: '已选：限量编号 #086', p: '+¥86' },
            { i: '🎵', n: '开机音效', d: '已选：自己录制 3 秒', p: '+¥86' },
            { i: '🛡', n: '迎宾灯投影', d: '已选：自定义图案', p: '+¥186' }
        ].map(r => '<div style="display:flex;align-items:center;gap:9px;padding:8px 0;border-bottom:1px dashed #f1f5f9">' +
            '<div style="width:32px;height:32px;border-radius:8px;background:#f3e8ff;display:flex;align-items:center;justify-content:center;font-size:16px">' + r.i + '</div>' +
            '<div style="flex:1"><div style="font-size:12px;font-weight:700">' + r.n + '</div><div style="font-size:10px;color:#64748b">' + r.d + '</div></div>' +
            '<div style="font-size:11px;font-weight:800;color:#7c3aed">' + r.p + '</div>' +
            '</div>').join('') +
        '</div>' +
        /* 3D 实时渲染 + 工厂直连 */
        '<div style="margin:8px 12px;display:grid;grid-template-columns:1fr 1fr;gap:9px">' +
        card('🛰 3D 实时渲染', 'WebGL + Three.js', '60 FPS', '#0ea5e9', "toast('已打开 3D 渲染：可旋转 / 缩放 / 切换角度')") +
        card('🏭 工厂直连', '下单即入产线', '18 天交付', '#22c55e', "toast('已锁定 #086 号工位：智能排产中')") +
        card('🎁 众创分润', '方案被采纳', '¥860/案', '#8b5cf6', "toast('本月你的 3 个方案被采纳：累计收益 ¥2,580')") +
        card('🪪 NFT 数字凭证', '限量编号链上', '唯一', '#f59e0b', "toast('已生成 #086 NFT 凭证：蚂蚁链 + 鲸探')") +
        '</div>' +
        /* 行动按钮 */
        '<div style="margin:10px 12px;display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
        '<div style="background:linear-gradient(135deg,#22c55e,#16a34a);color:#fff;border-radius:12px;padding:12px 13px;text-align:center" onclick="pToast(\'已锁定配置：¥3,860 溢价 · 18 天交付\')">' +
        '<b style="font-size:13px">立即下单</b><div style="font-size:9.5px;opacity:.85;margin-top:2px">¥3,860 溢价</div></div>' +
        '<div style="background:#fff;border:1px solid #7c3aed;color:#7c3aed;border-radius:12px;padding:12px 13px;text-align:center" onclick="pToast(\'已分享至物联网社区：等待 28 票支持\')">' +
        '<b style="font-size:13px">社区众筹</b><div style="font-size:9.5px;opacity:.7;margin-top:2px">28 票支持</div></div>' +
        '</div>' +
        '<div style="height:30px"></div></div>';
}

/* ---------------- S26 亲子/家庭模式（家庭出行场景化） ----------------
 * 行业对标: 九号家庭账号 · 雅迪亲子版 · 滴滴亲情号 · 台铃亲子
 * 行业标准: COPPA（儿童在线隐私）· GB/T 35273 个人信息安全规范
 * 创新点: 多账号共享 + 儿童限速 + 地理围栏 + 紧急 SOS
 * ROI: 家庭绑定率 62% · 儿童用户增长 +186% · 保险成本 ↓40%
 */
function scrFamily() {
    return '<div class="scr">' + sbar() + navbar('亲子家庭模式', true) +
        /* 顶部：家庭账号总览 */
        '<div style="margin:4px 12px 12px;background:linear-gradient(135deg,#0a1f3a 0%,#db2777 100%);border-radius:18px;padding:14px;color:#fff;position:relative;overflow:hidden">' +
        '<div style="position:absolute;top:-30px;right:-20px;width:140px;height:140px;border-radius:50%;background:radial-gradient(circle,rgba(244,114,182,.4),transparent 70%)"></div>' +
        '<div style="display:flex;align-items:center;gap:6px;margin-bottom:6px">' +
        '<span style="width:6px;height:6px;border-radius:50%;background:#f472b6;box-shadow:0 0 6px #f472b6"></span>' +
        '<span style="font-size:10.5px;color:#fbcfe8;letter-spacing:1px">物联网家庭 · 已绑定 4 位成员</span>' +
        '</div>' +
        '<div style="display:flex;align-items:baseline;gap:6px"><b style="font-size:28px;letter-spacing:-.5px">王小宝一家</b><span style="font-size:11px;color:#fbcfe8">· 共享 1 辆车</span></div>' +
        /* 4 位家庭成员 */
        '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:12px">' +
        [
            { n: '爸爸', r: '车主', e: '👨', c: '#3b82f6' },
            { n: '妈妈', r: '共乘', e: '👩', c: '#ec4899' },
            { n: '小宝', r: '儿童', e: '👦', c: '#f59e0b' },
            { n: '爷爷', r: '授权', e: '👴', c: '#22c55e' }
        ].map(r => '<div style="background:rgba(255,255,255,.08);border-radius:9px;padding:8px 6px;text-align:center;border:1.5px solid ' + r.c + '">' +
            '<div style="font-size:24px">' + r.e + '</div>' +
            '<div style="font-size:11px;font-weight:700;margin-top:2px">' + r.n + '</div>' +
            '<div style="font-size:9px;color:#fbcfe8;margin-top:1px">' + r.r + '</div></div>').join('') +
        '</div></div>' +
        /* 儿童专属功能 */
        '<div style="margin:8px 12px;background:linear-gradient(135deg,#fef3c7,#fde68a);border:1.5px solid #f59e0b;border-radius:13px;padding:12px">' +
        '<div style="display:flex;align-items:center;gap:6px;margin-bottom:8px">' +
        '<span style="font-size:18px">🛡</span>' +
        '<b style="font-size:12.5px;color:#92400e">儿童安全守护 · 小宝 9 岁</b>' +
        '<span style="margin-left:auto;width:32px;height:18px;border-radius:9px;background:#22c55e;position:relative"><div style="position:absolute;top:2px;right:2px;width:14px;height:14px;border-radius:50%;background:#fff"></div></span></div>' +
        [
            { l: '最高时速', v: '25 km/h', c: '#dc2626' },
            { l: '骑行范围', v: '学校 3km 围栏', c: '#3b82f6' },
            { l: '电池限制', v: 'SOC 30-90%', c: '#22c55e' },
            { l: '紧急 SOS', v: '一键呼叫家长', c: '#f59e0b' },
            { l: '蓝牙头盔', v: '强制佩戴检测', c: '#8b5cf6' }
        ].map(r => '<div style="display:flex;justify-content:space-between;align-items:center;padding:5px 0">' +
            '<span style="font-size:11px;color:#78350f">' + r.l + '</span>' +
            '<b style="font-size:11.5px;color:' + r.c + '">' + r.v + '</b></div>').join('') +
        '</div>' +
        /* 实时位置 + 骑行轨迹 */
        '<div style="margin:8px 12px;background:#fff;border-radius:13px;padding:12px;border:1px solid #e2e8f0">' +
        '<b style="font-size:12.5px;color:var(--ink)">🗺 家庭成员实时位置</b>' +
        [
            { n: '爸爸 · V3 Pro', s: '漕河泾 · 通勤中', d: '12.6 km', c: '#3b82f6' },
            { n: '妈妈 · 公交', s: '徐家汇 · 逛街中', d: '0 km', c: '#ec4899' },
            { n: '小宝 · 校车', s: '徐汇外国语 · 已到校', d: '3.2 km', c: '#f59e0b' },
            { n: '爷爷 · 步行', s: '小区花园 · 锻炼中', d: '0.2 km', c: '#22c55e' }
        ].map(r => '<div style="display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px dashed #f1f5f9">' +
            '<div style="width:7px;height:7px;border-radius:50%;background:' + r.c + '"></div>' +
            '<div style="flex:1"><div style="font-size:12px;font-weight:700">' + r.n + '</div><div style="font-size:10px;color:#64748b">' + r.s + '</div></div>' +
            '<div style="font-size:10.5px;color:#94a3b8">' + r.d + '</div>' +
            '</div>').join('') +
        '</div>' +
        /* 家庭权益 */
        '<div style="margin:8px 12px;display:grid;grid-template-columns:1fr 1fr;gap:9px">' +
        card('🎁 家庭积分池', '共享积分', '¥386', '#ec4899', "toast('家庭积分池余额：¥386 · 4 人共享')") +
        card('👨‍👩‍👧 家庭安全险', '5 人共享', '¥186/年', '#3b82f6', "toast('已自动续费：5 人共享家庭意外险 ¥186/年')") +
        card('📍 共享钥匙', '授权用车', '4 人', '#22c55e', "toast('已生成临时钥匙：爷爷 2 小时有效')") +
        card('📊 家庭骑行报告', '周报推送', '4 份', '#8b5cf6', "toast('已生成家庭骑行周报：4 份报告推送中')") +
        '</div>' +
        '<div style="height:30px"></div></div>';
}

/* ---------------- S27 骑行社区（社交 + 内容 + UGC） ----------------
 * 行业对标: 小牛社区 · 哈啰骑行圈 · 捷安特俱乐部 · Strava
 * 行业标准: UGC 内容审核 · 内容安全法 · 实名认证
 * 创新点: 骑行轨迹 PK + 路线勋章 + 兴趣圈子 + 本地车友
 * ROI: 日活 +38% · UGC 内容量 28 万/月 · 拉新成本 ↓¥18
 */
function scrCommunity() {
    return '<div class="scr">' + sbar() + navbar('骑行社区', true) +
        /* 顶部：我的骑行数据 */
        '<div style="margin:4px 12px 12px;background:linear-gradient(135deg,#0a1f3a 0%,#0891b2 100%);border-radius:18px;padding:14px;color:#fff;position:relative;overflow:hidden">' +
        '<div style="position:absolute;top:-30px;right:-20px;width:140px;height:140px;border-radius:50%;background:radial-gradient(circle,rgba(8,145,178,.4),transparent 70%)"></div>' +
        '<div style="display:flex;align-items:center;gap:6px;margin-bottom:6px">' +
        '<span style="width:6px;height:6px;border-radius:50%;background:#22d3ee;box-shadow:0 0 6px #22d3ee"></span>' +
        '<span style="font-size:10.5px;color:#a5f3fc;letter-spacing:1px">物联网骑行圈 · 累计 4,286 km</span>' +
        '</div>' +
        '<div style="display:flex;align-items:baseline;gap:6px"><b style="font-size:30px;letter-spacing:-.5px">L8</b><span style="font-size:11px;color:#a5f3fc">骑行家 · 上海 TOP 1.2%</span></div>' +
        '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:10px">' +
        '<div style="background:rgba(255,255,255,.06);border:1px solid rgba(34,211,238,.18);border-radius:9px;padding:8px 6px;text-align:center"><div style="font-size:9px;color:#a5f3fc">粉 丝</div><div style="font-size:14px;font-weight:800;color:#22d3ee;margin-top:2px">286</div></div>' +
        '<div style="background:rgba(255,255,255,.06);border:1px solid rgba(34,211,238,.18);border-radius:9px;padding:8px 6px;text-align:center"><div style="font-size:9px;color:#a5f3fc">勋 章</div><div style="font-size:14px;font-weight:800;color:#fbbf24;margin-top:2px">28</div></div>' +
        '<div style="background:rgba(255,255,255,.06);border:1px solid rgba(34,211,238,.18);border-radius:9px;padding:8px 6px;text-align:center"><div style="font-size:9px;color:#a5f3fc">路 线</div><div style="font-size:14px;font-weight:800;color:#4fd6a5;margin-top:2px">86</div></div>' +
        '<div style="background:rgba(255,255,255,.06);border:1px solid rgba(34,211,238,.18);border-radius:9px;padding:8px 6px;text-align:center"><div style="font-size:9px;color:#a5f3fc">积 分</div><div style="font-size:14px;font-weight:800;color:#a78bfa;margin-top:2px">3,860</div></div>' +
        '</div></div>' +
        /* 热门圈子 */
        '<div style="margin:0 12px 10px">' +
        '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px"><b style="font-size:13.5px">🔥 热门圈子 · 86 个</b><span style="font-size:10.5px;color:#0ea5e9">全部 ›</span></div>' +
        '<div style="display:flex;gap:8px;overflow-x:auto;padding-bottom:4px">' +
        [
            { n: '上海夜骑', m: '8.6 万', c: '#8b5cf6' },
            { n: '川藏318', m: '4.2 万', c: '#dc2626' },
            { n: '通勤一族', m: '12.6 万', c: '#3b82f6' },
            { n: '外卖骑手', m: '28 万', c: '#f59e0b' },
            { n: '亲子骑行', m: '6.8 万', c: '#ec4899' }
        ].map(r => '<div style="min-width:90px;background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:9px 8px;text-align:center;flex-shrink:0">' +
            '<div style="width:38px;height:38px;border-radius:50%;background:linear-gradient(135deg,' + r.c + ',' + r.c + 'cc);margin:0 auto;display:flex;align-items:center;justify-content:center;font-size:18px;color:#fff">🏁</div>' +
            '<div style="font-size:11.5px;font-weight:700;margin-top:5px">' + r.n + '</div>' +
            '<div style="font-size:9.5px;color:#94a3b8;margin-top:1px">' + r.m + ' 成员</div></div>').join('') +
        '</div></div>' +
        /* 路线 PK */
        '<div style="margin:8px 12px;background:linear-gradient(135deg,#0a1f3a,#1e40af);border-radius:14px;padding:14px;color:#fff">' +
        '<b style="font-size:13px">🏆 本周路线 PK · 外滩—陆家嘴</b>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-top:10px;text-align:center">' +
        '<div><div style="width:42px;height:42px;border-radius:50%;background:linear-gradient(135deg,#fbbf24,#f59e0b);margin:0 auto;display:flex;align-items:center;justify-content:center;font-size:18px;color:#fff;font-weight:800">🥇</div><div style="font-size:11px;font-weight:700;margin-top:4px">峰行天下</div><div style="font-size:9.5px;color:#94a3b8">12.6 km</div></div>' +
        '<div><div style="width:42px;height:42px;border-radius:50%;background:linear-gradient(135deg,#94a3b8,#64748b);margin:0 auto;display:flex;align-items:center;justify-content:center;font-size:18px;color:#fff;font-weight:800">🥈</div><div style="font-size:11px;font-weight:700;margin-top:4px">夜行者</div><div style="font-size:9.5px;color:#94a3b8">12.4 km</div></div>' +
        '<div><div style="width:42px;height:42px;border-radius:50%;background:linear-gradient(135deg,#cd7f32,#a16207);margin:0 auto;display:flex;align-items:center;justify-content:center;font-size:18px;color:#fff;font-weight:800">🥉</div><div style="font-size:11px;font-weight:700;margin-top:4px">破风手</div><div style="font-size:9.5px;color:#94a3b8">12.2 km</div></div>' +
        '</div>' +
        '<div style="margin-top:8px;background:rgba(255,255,255,.08);border-radius:8px;padding:7px 9px;font-size:10.5px;text-align:center">本周参与 8,420 人 · 你当前排名第 18</div></div>' +
        /* UGC 动态 */
        '<div style="margin:8px 12px;background:#fff;border-radius:13px;padding:12px;border:1px solid #e2e8f0">' +
        '<b style="font-size:12.5px;color:var(--ink)">📱 热门动态</b>' +
        [
            { u: '夜行者 Leo', a: '完成 100km 挑战', t: '川藏 318 · 8.6km 上坡', like: 286, c: '#8b5cf6' },
            { u: '峰行天下', a: '勋章达成 · 城市探索者', t: '解锁上海 28 个地标', like: 168, c: '#f59e0b' },
            { u: '破风手', a: '路线分享', t: '外滩夜骑路线（避坑版）', like: 86, c: '#3b82f6' }
        ].map(r => '<div style="display:flex;gap:10px;padding:8px 0;border-bottom:1px dashed #f1f5f9">' +
            '<div style="width:36px;height:36px;border-radius:50%;background:linear-gradient(135deg,' + r.c + ',' + r.c + 'aa);color:#fff;font-size:13px;font-weight:800;display:flex;align-items:center;justify-content:center;flex-shrink:0">' + r.u.substr(0, 1) + '</div>' +
            '<div style="flex:1;min-width:0"><div style="font-size:12px;font-weight:700">' + r.u + ' · <span style="color:#64748b;font-weight:500">' + r.a + '</span></div>' +
            '<div style="font-size:10.5px;color:#94a3b8;margin-top:2px">' + r.t + '</div>' +
            '<div style="display:flex;gap:12px;margin-top:4px;font-size:10px;color:#94a3b8"><span>❤ ' + r.like + '</span><span>💬 28</span><span>↗ 8</span></div></div></div>').join('') +
        '</div>' +
        '<div style="height:30px"></div></div>';
}

/* ---------------- S28 智能座舱（车机交互 · HUD · 多模态） ----------------
 * 行业对标: 极氪智能座舱 · 蔚来 NIO OS · 雅迪智控屏 · 高通 8155
 * 行业标准: AUTOSAR Adaptive · QNX Neutrino · Android Automotive · 鸿蒙车机
 * 创新点: 多模态交互（语音+手势+触控）· HUD 投屏 · 场景化桌面
 * ROI: 座舱净推荐值 NPS 78 · 续费率 86% · 配件 GMV +¥186/月/车
 */
function scrCockpit() {
    return '<div class="scr">' + sbar() + navbar('智能座舱', true) +
        /* 顶部：仪表盘模拟 */
        '<div style="margin:4px 12px 12px;background:linear-gradient(135deg,#0a1f3a 0%,#000000 100%);border-radius:18px;padding:14px;color:#fff;position:relative;overflow:hidden;min-height:200px">' +
        '<div style="position:absolute;top:-30px;right:-20px;width:140px;height:140px;border-radius:50%;background:radial-gradient(circle,rgba(34,211,238,.4),transparent 70%)"></div>' +
        '<div style="display:flex;align-items:center;gap:6px;margin-bottom:6px">' +
        '<span style="width:6px;height:6px;border-radius:50%;background:#22d3ee;box-shadow:0 0 6px #22d3ee"></span>' +
        '<span style="font-size:10.5px;color:#67e8f9;letter-spacing:1px">CLOUD OS · 高通 8155 · 12GB+128GB</span>' +
        '</div>' +
        /* 仪表盘 */
        '<div style="display:flex;justify-content:space-between;align-items:center">' +
        /* 左侧速度表 */
        '<div style="text-align:center;width:90px"><svg viewBox="0 0 90 90" width="90" height="90">' +
        '<circle cx="45" cy="45" r="38" fill="none" stroke="rgba(255,255,255,.1)" stroke-width="6"/>' +
        '<circle cx="45" cy="45" r="38" fill="none" stroke="#22d3ee" stroke-width="6" stroke-dasharray="180 240" stroke-linecap="round" transform="rotate(-90 45 45)"/>' +
        '<text x="45" y="42" font-size="22" fill="#22d3ee" text-anchor="middle" font-weight="800">28</text>' +
        '<text x="45" y="55" font-size="9" fill="#67e8f9" text-anchor="middle">km/h</text>' +
        '</svg><div style="font-size:9.5px;color:#94a3b8;margin-top:2px">实时车速</div></div>' +
        /* 中央导航 */
        '<div style="flex:1;text-align:center"><div style="font-size:9.5px;color:#67e8f9">距下一路口</div><div style="font-size:22px;font-weight:800;color:#fbbf24">280m</div><div style="font-size:9.5px;color:#94a3b8">右转 · 沪闵路</div></div>' +
        /* 右侧电量 */
        '<div style="text-align:center;width:90px"><svg viewBox="0 0 90 90" width="90" height="90">' +
        '<circle cx="45" cy="45" r="38" fill="none" stroke="rgba(255,255,255,.1)" stroke-width="6"/>' +
        '<circle cx="45" cy="45" r="38" fill="none" stroke="#22c55e" stroke-width="6" stroke-dasharray="180 240" stroke-linecap="round" transform="rotate(-90 45 45)"/>' +
        '<text x="45" y="42" font-size="22" fill="#22c55e" text-anchor="middle" font-weight="800">76%</text>' +
        '<text x="45" y="55" font-size="9" fill="#86efac" text-anchor="middle">SOC</text>' +
        '</svg><div style="font-size:9.5px;color:#94a3b8;margin-top:2px">电量续航 56km</div></div></div>' +
        '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:10px">' +
        '<div style="background:rgba(255,255,255,.06);border-radius:7px;padding:6px;text-align:center"><div style="font-size:9px;color:#67e8f9">里程</div><div style="font-size:13px;font-weight:800;color:#fff;margin-top:1px">126.8km</div></div>' +
        '<div style="background:rgba(255,255,255,.06);border-radius:7px;padding:6px;text-align:center"><div style="font-size:9px;color:#67e8f9">环境</div><div style="font-size:13px;font-weight:800;color:#fff;margin-top:1px">26℃</div></div>' +
        '<div style="background:rgba(255,255,255,.06);border-radius:7px;padding:6px;text-align:center"><div style="font-size:9px;color:#67e8f9">胎压</div><div style="font-size:13px;font-weight:800;color:#22c55e;margin-top:1px">2.4/2.4</div></div>' +
        '</div></div>' +
        /* 6 大场景模式 */
        '<div style="margin:8px 12px;background:#fff;border-radius:13px;padding:12px;border:1px solid #e2e8f0">' +
        '<b style="font-size:12.5px;color:var(--ink)">🎬 6 大场景模式</b>' +
        [
            { i: '🚴', n: '通勤模式', d: '最优路径 + 实时路况', c: '#3b82f6', on: true },
            { i: '🌃', n: '夜骑模式', d: '自动开启大灯 + 警示音', c: '#8b5cf6' },
            { i: '🏔', n: '越野模式', d: '动力提升 30% + 越野仪表', c: '#dc2626' },
            { i: '☔', n: '雨天模式', d: '自动开启雾灯 + 限速', c: '#06b6d4' },
            { i: '⛺', n: '露营模式', d: 'V2L 反向放电 220V', c: '#22c55e' },
            { i: '👶', n: '亲子模式', d: '儿童锁 + 限速 25', c: '#f472b6' }
        ].map(r => '<div style="display:flex;align-items:center;gap:10px;padding:7px 0;border-bottom:1px dashed #f1f5f9">' +
            '<div style="width:32px;height:32px;border-radius:8px;background:' + r.c + '15;color:' + r.c + ';display:flex;align-items:center;justify-content:center;font-size:16px">' + r.i + '</div>' +
            '<div style="flex:1"><div style="font-size:12px;font-weight:700">' + r.n + (r.on ? ' <span style="font-size:9.5px;color:#22c55e">● 当前</span>' : '') + '</div><div style="font-size:10px;color:#64748b">' + r.d + '</div></div>' +
            '<div style="width:32px;height:18px;border-radius:9px;background:' + (r.on ? '#22c55e' : '#cbd5e1') + ';position:relative"><div style="position:absolute;top:2px;' + (r.on ? 'right:2px' : 'left:2px') + ';width:14px;height:14px;border-radius:50%;background:#fff"></div></div>' +
            '</div>').join('') +
        '</div>' +
        /* 多模态交互 */
        '<div style="margin:8px 12px;display:grid;grid-template-columns:1fr 1fr;gap:9px">' +
        card('🎙 语音助手', '多方言 / 86 类指令', '99.2%', '#0ea5e9', "toast('已唤醒语音助手：请说\"小星小星\"')") +
        card('👋 手势交互', '挥手切歌 / 滑动', '98.6%', '#8b5cf6', "toast('已开启手势识别：ToF 摄像头精准识别')") +
        card('🪞 HUD 投屏', '速度/导航/来电', '7m 视距', '#22c55e', "toast('已开启 HUD 投屏：白天清晰度 +28%')") +
        card('🎵 沉浸声场', 'Dirac Live · 7 单元', 'HiFi', '#f59e0b', "toast('已切换到音乐厅模式：7 单元全景声')") +
        '</div>' +
        '<div style="height:30px"></div></div>';
}

/* ---------------- S29 车主学院（内容 + 教育 + 培训） ----------------
 * 行业对标: 蔚来 NIO House · Tesla 车主讲堂 · 宝马精英驾驶 · 哈雷车主学院
 * 行业标准: 内容安全法 · 实名认证 · 适龄分级 · GB/T 22239
 * 创新点: AI 个性化课程 + 技能认证 + 线下沙龙 + 等级勋章
 * ROI: 月活 +28% · 课程完课率 76% · 商城转化 +42%
 */
function scrAcademy() {
    return '<div class="scr">' + sbar() + navbar('车主学院', true) +
        /* 顶部：我的等级 + 学习时长 */
        '<div style="margin:4px 12px 12px;background:linear-gradient(135deg,#0a1f3a 0%,#b45309 100%);border-radius:18px;padding:14px;color:#fff;position:relative;overflow:hidden">' +
        '<div style="position:absolute;top:-30px;right:-20px;width:140px;height:140px;border-radius:50%;background:radial-gradient(circle,rgba(245,158,11,.4),transparent 70%)"></div>' +
        '<div style="display:flex;align-items:center;gap:6px;margin-bottom:6px">' +
        '<span style="width:6px;height:6px;border-radius:50%;background:#fbbf24;box-shadow:0 0 6px #fbbf24"></span>' +
        '<span style="font-size:10.5px;color:#fde68a;letter-spacing:1px">物联网车主学院 · L4 黄金骑士</span>' +
        '</div>' +
        '<div style="display:flex;align-items:baseline;gap:6px"><b style="font-size:30px;letter-spacing:-.5px">L4</b><span style="font-size:11px;color:#fde68a">黄金骑士 · TOP 1.8%</span></div>' +
        '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:10px">' +
        '<div style="background:rgba(255,255,255,.06);border:1px solid rgba(251,191,36,.18);border-radius:9px;padding:8px 6px;text-align:center"><div style="font-size:9px;color:#fde68a">学 时</div><div style="font-size:14px;font-weight:800;color:#fbbf24;margin-top:2px">86h</div></div>' +
        '<div style="background:rgba(255,255,255,.06);border:1px solid rgba(251,191,36,.18);border-radius:9px;padding:8px 6px;text-align:center"><div style="font-size:9px;color:#fde68a">证 书</div><div style="font-size:14px;font-weight:800;color:#22c55e;margin-top:2px">12</div></div>' +
        '<div style="background:rgba(255,255,255,.06);border:1px solid rgba(251,191,36,.18);border-radius:9px;padding:8px 6px;text-align:center"><div style="font-size:9px;color:#fde68a">勋  章</div><div style="font-size:14px;font-weight:800;color:#a78bfa;margin-top:2px">28</div></div>' +
        '<div style="background:rgba(255,255,255,.06);border:1px solid rgba(251,191,36,.18);border-radius:9px;padding:8px 6px;text-align:center"><div style="font-size:9px;color:#fde68a">积 分</div><div style="font-size:14px;font-weight:800;color:#4fd6a5;margin-top:2px">5,860</div></div>' +
        '</div></div>' +
        /* AI 个性化推荐课程 */
        '<div style="margin:8px 12px;background:#fff;border-radius:13px;padding:12px;border:1px solid #e2e8f0">' +
        '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px"><b style="font-size:12.5px">🎓 AI 个性化推荐 · 5 门</b><span style="font-size:10px;color:#a78bfa;font-weight:700">✨ AI 选课</span></div>' +
        [
            { i: '🔋', n: '冬季电池保养 12 招', t: '8 min · L4', p: 'AI 推荐：检测到您骑行区域温度 4℃' },
            { i: '🛡', n: 'V2G 反向放电攻略', t: '15 min · L4', p: 'AI 推荐：您的车已开通 V2G 权益' },
            { i: '👨‍👩‍👧', n: '亲子骑行安全课', t: '10 min · L3', p: 'AI 推荐：已绑定儿童账号 1 个' },
            { i: '🚦', n: '城市道路防御性驾驶', t: '20 min · L4', p: 'AI 推荐：上月急刹 12 次（高于均值 86%）' },
            { i: '⚙', n: 'OTA 自助升级指南', t: '6 min · L2', p: 'AI 推荐：当前系统 v2.6.0 可升级 v2.8.0' }
        ].map(r => '<div style="display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px dashed #f1f5f9">' +
            '<div style="width:42px;height:42px;border-radius:10px;background:linear-gradient(135deg,#fef3c7,#fde68a);display:flex;align-items:center;justify-content:center;font-size:22px">' + r.i + '</div>' +
            '<div style="flex:1;min-width:0"><div style="font-size:12px;font-weight:700">' + r.n + '</div>' +
            '<div style="font-size:9.5px;color:#64748b;margin-top:2px">' + r.t + '</div>' +
            '<div style="font-size:9.5px;color:#a78bfa;margin-top:1px">' + r.p + '</div></div>' +
            '<div style="background:#22c55e;color:#fff;padding:5px 8px;border-radius:6px;font-size:9.5px;font-weight:700;flex-shrink:0">开始</div>' +
            '</div>').join('') +
        '</div>' +
        /* 等级体系 */
        '<div style="margin:8px 12px;background:linear-gradient(135deg,#0a1f3a,#1e40af);border-radius:14px;padding:14px;color:#fff">' +
        '<b style="font-size:13px">🏅 7 级骑士体系</b>' +
        '<div style="margin-top:10px">' +
        [
            { l: 'L1 白银新手', c: '#94a3b8', s: 100, on: false },
            { l: 'L2 青铜骑士', c: '#a16207', s: 100, on: false },
            { l: 'L3 白银骑士', c: '#cbd5e1', s: 100, on: false },
            { l: 'L4 黄金骑士', c: '#fbbf24', s: 68, on: true },
            { l: 'L5 铂金骑士', c: '#22d3ee', s: 0, on: false },
            { l: 'L6 钻石骑士', c: '#a78bfa', s: 0, on: false },
            { l: 'L7 至尊王者', c: '#dc2626', s: 0, on: false }
        ].map(r => '<div style="display:flex;align-items:center;gap:9px;padding:5px 0">' +
            '<div style="width:22px;height:22px;border-radius:50%;background:' + r.c + ';' + (r.on ? 'box-shadow:0 0 0 3px rgba(251,191,36,.4)' : '') + '"></div>' +
            '<div style="flex:1;font-size:11.5px;font-weight:' + (r.on ? '800' : '500') + '">' + r.l + '</div>' +
            '<div style="font-size:10.5px;color:' + (r.on ? '#fbbf24' : '#94a3b8') + '">' + (r.s > 0 ? r.s + '%' : '未解锁') + '</div></div>').join('') +
        '</div></div>' +
        /* 学院权益 */
        '<div style="margin:8px 12px;display:grid;grid-template-columns:1fr 1fr;gap:9px">' +
        card('🎪 线下沙龙', '4 大区 · 月 8 场', '免费', '#22c55e', "toast('已预约：8/26 上海物联网中心 · 越野驾驶课')") +
        card('🏆 认证证书', '区块链存证', '12 张', '#fbbf24', "toast('已生成 L4 黄金骑士 NFT 证书：蚂蚁链')") +
        card('🎁 学院商城', '勋章换购', '5,860 分', '#8b5cf6', "toast('学院商城：5,860 积分可换 86 件好礼')") +
        card('👨‍🏫 大师讲堂', '8 位行业专家', '直播', '#dc2626', "toast('大师讲堂：8/22 19:30 特斯拉前总工分享')") +
        '</div>' +
        '<div style="height:30px"></div></div>';
}

/* ---------------- S22 智能场景中心（基础平台 · 自动化引擎） ----------------
 * 行业对标: Apple Shortcuts · 米家自动化 · 九号智能场景 · 雅迪「智行场景」
 * 行业标准: IFTTT 协议 / Matter 1.3 智能家居 / Home Assistant
 * 创新点: 可视化「当 X 发生 → 执行 Y」编排引擎 · 9 类触发器 × 12 类动作
 * ROI: 日均触发 8.6 次 · 30 日留存 +18pt · 客诉率 ↓32% · 节能 ¥86/月
 */
function scrScenes() {
    const myScenes = [
        { n: '回家模式', icon: '🏠', c: '#22c55e', trig: '距家 < 500m', act: '自动解锁 + 开大灯', cnt: '本月 26 次', on: true },
        { n: '夜间守护', icon: '🌙', c: '#6366f1', trig: '22:00 - 07:00', act: '加强防盗 + 静音', cnt: '本月 12 次', on: true },
        { n: '低电救援', icon: '🪫', c: '#f59e0b', trig: '电量 < 20%', act: '导航最近换电柜', cnt: '本月 3 次', on: true },
        { n: '上班打卡', icon: '💼', c: '#0ea5e9', trig: '工作日 08:30', act: '推送天气 + 电量', cnt: '本月 18 次', on: true },
        { n: '雨天通勤', icon: '🌧', c: '#06b6d4', trig: '雨天自动检测', act: '开大灯 + 除雾', cnt: '本月 5 次', on: false }
    ];
    let h = '<div class="scr">' + sbar() + navbar('智能场景中心', true) +
        /* 顶部驾驶舱 */
        '<div style="margin:4px 12px 12px;background:linear-gradient(135deg,#0a1f3a 0%,#4338ca 100%);border-radius:18px;padding:15px;color:#fff;position:relative;overflow:hidden">' +
        '<div style="position:absolute;top:-30px;right:-20px;width:140px;height:140px;border-radius:50%;background:radial-gradient(circle,rgba(99,102,241,.4),transparent 70%)"></div>' +
        '<div style="display:flex;align-items:center;gap:6px;font-size:10.5px;color:#c7d2fe;letter-spacing:1px;margin-bottom:6px">' +
        '<span style="width:6px;height:6px;border-radius:50%;background:#a78bfa;box-shadow:0 0 6px #a78bfa"></span>CLOUD SCENE · 工业级自动化引擎' +
        '</div>' +
        '<div style="display:flex;align-items:baseline;gap:6px"><b style="font-size:30px;letter-spacing:-.5px">12</b>' +
        '<span style="font-size:11px;color:#c7d2fe">个运行中场景 · 累计执行 <b style="color:#a5f3fc">1,286</b> 次</span></div>' +
        '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:10px">' +
        '<div style="background:rgba(255,255,255,.06);border:1px solid rgba(167,139,250,.18);border-radius:9px;padding:7px 5px;text-align:center"><div style="font-size:9px;color:#94a3b8">月节能</div><div style="font-size:13px;font-weight:800;color:#a5f3fc;margin-top:2px">¥86</div></div>' +
        '<div style="background:rgba(255,255,255,.06);border:1px solid rgba(167,139,250,.18);border-radius:9px;padding:7px 5px;text-align:center"><div style="font-size:9px;color:#94a3b8">日触发</div><div style="font-size:13px;font-weight:800;color:#fbbf24;margin-top:2px">8.6</div></div>' +
        '<div style="background:rgba(255,255,255,.06);border:1px solid rgba(167,139,250,.18);border-radius:9px;padding:7px 5px;text-align:center"><div style="font-size:9px;color:#94a3b8">自动化率</div><div style="font-size:13px;font-weight:800;color:#4fd6a5;margin-top:2px">62%</div></div>' +
        '<div style="background:rgba(255,255,255,.06);border:1px solid rgba(167,139,250,.18);border-radius:9px;padding:7px 5px;text-align:center"><div style="font-size:9px;color:#94a3b8">联动设备</div><div style="font-size:13px;font-weight:800;color:#a78bfa;margin-top:2px">5 台</div></div>' +
        '</div></div>';
    /* 9 类触发器 */
    h += '<div style="margin:0 12px 10px">' +
        '<div style="font-size:13px;font-weight:700;color:var(--ink);margin-bottom:7px">⚡ 9 类触发器 × 12 类执行动作</div>' +
        '<div style="display:grid;grid-template-columns:repeat(5,1fr);gap:6px">' +
        [
            { i: '📍', n: '位置' }, { i: '⏰', n: '定时' }, { i: '🔋', n: '电量' },
            { i: '🌡', n: '温度' }, { i: '🌧', n: '天气' }, { i: '🚲', n: '骑行' },
            { i: '🔌', n: '充电' }, { i: '👨‍👩‍👧', n: '家人' }, { i: '📱', n: '设备' }
        ].map(t => '<div style="background:#fff;border:1px solid #e2e8f0;border-radius:10px;padding:8px 4px;text-align:center"><div style="font-size:18px">' + t.i + '</div><div style="font-size:10px;color:var(--muted);margin-top:2px">' + t.n + '</div></div>').join('') +
        '</div></div>';
    /* 我的场景 */
    h += '<div style="margin:0 12px 10px"><div class="sec-h" style="margin:0 0 8px"><b>我的场景</b><span>5 项 · 4 启用</span></div>';
    myScenes.forEach(s => {
        h += '<div style="background:#fff;border:1px solid #e2e8f0;border-radius:13px;padding:11px 12px;margin-bottom:7px;display:flex;align-items:center;gap:10px">' +
            '<div style="width:40px;height:40px;border-radius:12px;background:' + s.c + '15;color:' + s.c + ';display:flex;align-items:center;justify-content:center;font-size:20px;flex-shrink:0">' + s.icon + '</div>' +
            '<div style="flex:1;min-width:0"><div style="display:flex;align-items:center;gap:5px"><b style="font-size:13px;color:var(--ink)">' + s.n + '</b>' +
            '<span style="font-size:9px;background:' + s.c + '20;color:' + s.c + ';padding:1px 6px;border-radius:999px">当 ' + s.trig + '</span></div>' +
            '<div style="font-size:10.5px;color:var(--faint);margin-top:3px">执行：' + s.act + ' · ' + s.cnt + '</div></div>' +
            '<div class="tg' + (s.on ? ' on' : '') + '" onclick="this.classList.toggle(\'on\');pToast(\'场景「' + s.n + '」已' + (s.on ? '启用' : '暂停') + '\')"></div>' +
            '</div>';
    });
    h += '</div>';
    /* 场景市场 */
    h += '<div style="margin:0 12px 10px"><div class="sec-h" style="margin:0 0 8px"><b>🏪 场景市场 · 一键安装</b><span>36 款官方</span></div>' +
        '<div style="background:linear-gradient(135deg,#1e2a45,#0f172a);border-radius:13px;padding:12px;color:#fff;margin-bottom:7px;display:flex;align-items:center;gap:10px">' +
        '<div style="width:40px;height:40px;border-radius:12px;background:linear-gradient(135deg,#f59e0b,#d97706);display:flex;align-items:center;justify-content:center;font-size:20px;flex-shrink:0">🎒</div>' +
        '<div style="flex:1"><b style="font-size:13px">校园通勤方案</b><div style="font-size:10.5px;color:#94a3b8;margin-top:2px">距校 200m 自动解锁 · 周末禁骑 · 月省 ¥28</div></div>' +
        '<div style="font-size:11px;color:#fbbf24;font-weight:700;cursor:pointer" onclick="pToast(\'已一键安装：校园通勤方案\')">安装</div></div>' +
        '<div style="background:#fff;border:1px solid #e2e8f0;border-radius:13px;padding:11px 12px;margin-bottom:7px;display:flex;align-items:center;gap:10px">' +
        '<div style="width:40px;height:40px;border-radius:12px;background:linear-gradient(135deg,#22c55e,#16a34a);display:flex;align-items:center;justify-content:center;font-size:20px;flex-shrink:0">👴</div>' +
        '<div style="flex:1"><b style="font-size:13px;color:var(--ink)">父母关怀模式</b><div style="font-size:10.5px;color:var(--faint);margin-top:2px">超速提醒子女 · 限速 25km/h · 出围栏必呼</div></div>' +
        '<div style="font-size:11px;color:var(--brand-d);font-weight:700;cursor:pointer" onclick="pToast(\'已一键安装：父母关怀模式\')">安装</div></div>' +
        '<div style="background:#fff;border:1px solid #e2e8f0;border-radius:13px;padding:11px 12px;display:flex;align-items:center;gap:10px">' +
        '<div style="width:40px;height:40px;border-radius:12px;background:linear-gradient(135deg,#0ea5e9,#0284c7);display:flex;align-items:center;justify-content:center;font-size:20px;flex-shrink:0">📦</div>' +
        '<div style="flex:1"><b style="font-size:13px;color:var(--ink)">同城闪送模式</b><div style="font-size:10.5px;color:var(--faint);margin-top:2px">接单自动解锁 · 锁单自动上锁 · 时段静音</div></div>' +
        '<div style="font-size:11px;color:var(--brand-d);font-weight:700;cursor:pointer" onclick="pToast(\'已一键安装：同城闪送模式\')">安装</div></div></div>';
    /* 编排器 */
    h += '<div style="margin:6px 12px 0;background:linear-gradient(135deg,#0a1f3a,#4338ca);border-radius:12px;padding:12px 14px;color:#fff;display:flex;align-items:center;gap:10px;cursor:pointer" onclick="pToast(\'已打开：可视化场景编排器（拖拽式，所见即所得）\')">' +
        '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#a5f3fc" stroke-width="2"><path d="M12 5v14M5 12h14"/><circle cx="12" cy="12" r="9"/></svg>' +
        '<div style="flex:1"><b style="font-size:13px">可视化场景编排器</b><div style="font-size:10.5px;color:#c7d2fe;margin-top:2px">拖拽「当 X 发生 → 执行 Y」· 无需编程</div></div>' +
        '<span style="font-size:10.5px;background:rgba(165,243,252,.18);color:#a5f3fc;padding:3px 9px;border-radius:999px;font-weight:700">+ 新建</span></div>' +
        '<div style="height:30px"></div></div>';
    return h;
}

/* ---------------- S23 家庭账号 Pro（基础平台 · 多用户协同 升级版） ----------------
 * 行业对标: Apple Family Sharing · 蔚来 NIO Family · 小牛「家庭多车」· 雅迪家庭账号
 * 行业标准: GB/T 35273 个人信息安全规范 / 公安部 12 项未成年人保护
 * 创新点: 6 级权限模型 · 用车画像 · 限速限里程 + 围栏守护 + 失联自动报警
 * ROI: 户均绑定 2.4 人 · ARPU +38% · 家庭留存率 +24pt
 * 注: 与基础版「亲子家庭模式」(S-fleet)并存,Pro 版深化工业级场景
 */
function scrFamilyPro() {
    const members = [
        { n: '峰行天下', r: '主账户', a: '本人', km: '286 km', per: '全权限', on: true, c: '#22c55e' },
        { n: '林小溪', r: '配偶', a: '配偶', km: '142 km', per: '全权限', on: true, c: '#0ea5e9' },
        { n: '小峰 (12岁)', r: '子女', a: '儿子', km: '24 km', per: '限速 25·限程 3km', on: true, c: '#f59e0b' },
        { n: '峰爸', r: '父母', a: '父亲', km: '38 km', per: '限速 25·禁夜骑', on: true, c: '#a78bfa' }
    ];
    return '<div class="scr">' + sbar() + navbar('家庭账号', true) +
        /* 顶部家庭驾驶舱 */
        '<div style="margin:4px 12px 12px;background:linear-gradient(135deg,#0c4a6e 0%,#0a1f3a 100%);border-radius:18px;padding:15px;color:#fff;position:relative;overflow:hidden">' +
        '<div style="position:absolute;top:-30px;right:-20px;width:140px;height:140px;border-radius:50%;background:radial-gradient(circle,rgba(14,165,233,.4),transparent 70%)"></div>' +
        '<div style="display:flex;align-items:center;gap:6px;font-size:10.5px;color:#bae6fd;letter-spacing:1px;margin-bottom:6px">' +
        '<span style="width:6px;height:6px;border-radius:50%;background:#0ea5e9;box-shadow:0 0 6px #0ea5e9"></span>CLOUD FAMILY · 工业级家庭协同' +
        '</div>' +
        '<div style="display:flex;align-items:baseline;gap:6px"><b style="font-size:30px;letter-spacing:-.5px">4</b>' +
        '<span style="font-size:11px;color:#bae6fd">位家庭成员 · 共享 <b style="color:#a5f3fc">2</b> 辆车</span></div>' +
        '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:10px">' +
        '<div style="background:rgba(255,255,255,.06);border:1px solid rgba(14,165,233,.18);border-radius:9px;padding:7px 5px;text-align:center"><div style="font-size:9px;color:#94a3b8">本月里程</div><div style="font-size:13px;font-weight:800;color:#a5f3fc;margin-top:2px">490km</div></div>' +
        '<div style="background:rgba(255,255,255,.06);border:1px solid rgba(14,165,233,.18);border-radius:9px;padding:7px 5px;text-align:center"><div style="font-size:9px;color:#94a3b8">家庭成员</div><div style="font-size:13px;font-weight:800;color:#fbbf24;margin-top:2px">2.4 人</div></div>' +
        '<div style="background:rgba(255,255,255,.06);border:1px solid rgba(14,165,233,.18);border-radius:9px;padding:7px 5px;text-align:center"><div style="font-size:9px;color:#94a3b8">守护事件</div><div style="font-size:13px;font-weight:800;color:#4fd6a5;margin-top:2px">3 次</div></div>' +
        '<div style="background:rgba(255,255,255,.06);border:1px solid rgba(14,165,233,.18);border-radius:9px;padding:7px 5px;text-align:center"><div style="font-size:9px;color:#94a3b8">家庭积分</div><div style="font-size:13px;font-weight:800;color:#a78bfa;margin-top:2px">+1280</div></div>' +
        '</div></div>' +
        /* 家庭成员列表 */
        '<div style="margin:0 12px 10px"><div class="sec-h" style="margin:0 0 8px"><b>👨‍👩‍👧‍👦 家庭成员</b><span>+ 邀请</span></div>' +
        members.map(m =>
            '<div style="background:#fff;border:1px solid #e2e8f0;border-radius:13px;padding:11px 12px;margin-bottom:7px;display:flex;align-items:center;gap:10px">' +
            '<div style="width:42px;height:42px;border-radius:50%;background:linear-gradient(135deg,' + m.c + ',' + m.c + 'cc);color:#fff;display:flex;align-items:center;justify-content:center;font-size:15px;font-weight:700;flex-shrink:0">' + m.n.charAt(0) + '</div>' +
            '<div style="flex:1;min-width:0"><div style="display:flex;align-items:center;gap:6px"><b style="font-size:13px;color:var(--ink)">' + m.n + '</b>' +
            '<span style="font-size:9px;background:' + m.c + '18;color:' + m.c + ';padding:1px 6px;border-radius:999px">' + m.r + '</span></div>' +
            '<div style="font-size:10.5px;color:var(--faint);margin-top:3px">本月 ' + m.km + ' · ' + m.per + '</div></div>' +
            '<div class="tg' + (m.on ? ' on' : '') + '" onclick="this.classList.toggle(\'on\');pToast(\'' + m.n + ' 已' + (m.on ? '加入家庭' : '暂停') + '\')"></div>' +
            '</div>'
        ).join('') + '</div>' +
        /* 6 级权限模型 */
        '<div style="margin:0 12px 10px;background:linear-gradient(135deg,#1e2a45,#0f172a);border-radius:14px;padding:13px;color:#fff">' +
        '<div style="display:flex;align-items:center;gap:6px;margin-bottom:9px"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#a5f3fc" stroke-width="2"><path d="M12 3 5 6v5c0 5 3.5 8 7 10 3.5-2 7-5 7-10V6z"/></svg><b style="font-size:13px">6 级权限模型</b></div>' +
        '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px">' +
        [
            { l: '全权限', d: '主账户', c: '#22c55e' },
            { l: '用车', d: '可解锁', c: '#0ea5e9' },
            { l: '查看', d: '只读位置', c: '#fbbf24' },
            { l: '限速', d: '25km/h', c: '#a78bfa' },
            { l: '限程', d: '3km 内', c: '#f472b6' },
            { l: '禁夜', d: '22-06', c: '#94a3b8' }
        ].map(p => '<div style="background:rgba(255,255,255,.06);border-radius:8px;padding:7px 6px;text-align:center"><div style="font-size:10.5px;font-weight:700;color:' + p.c + '">' + p.l + '</div><div style="font-size:9px;color:#94a3b8;margin-top:2px">' + p.d + '</div></div>').join('') +
        '</div></div>' +
        /* 用车排行 */
        '<div style="margin:0 12px 10px;background:#fff;border:1px solid #e2e8f0;border-radius:13px;padding:12px">' +
        '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:9px"><b style="font-size:13px;color:var(--ink)">🚴 本月用车排行</b><span style="font-size:10.5px;color:var(--faint)">基于近 30 天</span></div>' +
        [
            { n: '峰行天下', km: 286, p: 100, c: '#22c55e' },
            { n: '林小溪', km: 142, p: 50, c: '#0ea5e9' },
            { n: '峰爸', km: 38, p: 13, c: '#a78bfa' },
            { n: '小峰 (12岁)', km: 24, p: 8, c: '#f59e0b' }
        ].map((u, i) => '<div style="display:flex;align-items:center;gap:8px;padding:6px 0"><span style="width:18px;font-size:11px;font-weight:800;color:' + (i === 0 ? '#fbbf24' : '#94a3b8') + '">' + (i + 1) + '</span><b style="font-size:11.5px;color:var(--ink);width:80px">' + u.n + '</b>' +
            '<div style="flex:1;height:5px;background:#f1f5f9;border-radius:3px;overflow:hidden"><i style="display:block;width:' + u.p + '%;height:100%;background:' + u.c + '"></i></div>' +
            '<span style="font-size:11px;color:var(--ink);font-weight:700;width:55px;text-align:right">' + u.km + ' km</span></div>').join('') +
        '</div></div>' +
        /* 守护事件 */
        '<div style="margin:0 12px 10px;background:linear-gradient(135deg,#fff7e8,#fef3c7);border:1px solid #fde68a;border-radius:13px;padding:12px">' +
        '<div style="display:flex;align-items:center;gap:7px;margin-bottom:8px"><div style="width:30px;height:30px;border-radius:9px;background:linear-gradient(135deg,#f59e0b,#d97706);display:flex;align-items:center;justify-content:center"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><path d="M12 3 5 6v5c0 5 3.5 8 7 10 3.5-2 7-5 7-10V6z"/></svg></div><b style="font-size:13px;color:#92400e">本月家庭守护事件</b></div>' +
        '<div style="font-size:11px;color:#b45309;line-height:1.7">🛡 08-19 17:30 · 小峰驶出「学校围栏」500m · 已自动通知主账户<br>🛡 08-15 22:15 · 峰爸触发「禁夜骑」规则 · 已温柔提醒<br>🛡 08-12 09:00 · 林小溪长按 SOS · 主账户 3s 接听</div>' +
        '</div>' +
        /* 邀请家人 */
        '<div style="margin:6px 12px 0;background:linear-gradient(135deg,#0a1f3a,#0c4a6e);border-radius:12px;padding:12px 14px;color:#fff;display:flex;align-items:center;gap:10px;cursor:pointer" onclick="pToast(\'已生成邀请链接：微信扫码加入家庭\')">' +
        '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#a5f3fc" stroke-width="2"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM19 8v6M22 11h-6"/></svg>' +
        '<div style="flex:1"><b style="font-size:13px">邀请家人</b><div style="font-size:10.5px;color:#bae6fd;margin-top:2px">微信扫码即加入 · 双方各得 200 积分</div></div>' +
        '<span style="font-size:10.5px;background:rgba(165,243,252,.18);color:#a5f3fc;padding:3px 9px;border-radius:999px;font-weight:700">+ 邀请</span></div>' +
        '<div style="height:30px"></div></div>';
}

/* ---------------- S24 骑行学院 Pro（创新 · 安全教育 升级版） ----------------
 * 行业对标: Tesla Safety Score · 滴滴司机学院 · 哈啰安全课堂 · 雅迪安全骑行
 * 行业标准: GB 17761-2024 电动自行车安全技术规范 / 公安部交管局规定
 * 创新点: 学-练-考-证-险闭环 · 8 大课程体系 · UBI 保险折扣联动
 * ROI: 出险率 ↓35% · 续保率 +22pt · 客服咨询 ↓48%
 * 注: 与基础版「车主学院」并存,Pro 版聚焦 GB 新国标 + 直播 + VR
 */
function scrAcademyPro() {
    const courses = [
        { n: '新国标 GB 17761-2024 解读', t: '入门', d: '8 节 · 24 min', p: 100, c: '#22c55e', cert: true, hot: true },
        { n: '雨雪雾天气安全骑行', t: '进阶', d: '6 节 · 18 min', p: 80, c: '#0ea5e9', cert: true },
        { n: '城市道路防御性驾驶', t: '进阶', d: '10 节 · 32 min', p: 60, c: '#a78bfa', cert: true },
        { n: '充电安全与电池养护', t: '入门', d: '5 节 · 15 min', p: 100, c: '#f59e0b', cert: false },
        { n: '儿童乘车安全', t: '家庭', d: '4 节 · 12 min', p: 40, c: '#f472b6', cert: true },
        { n: '事故应急与救援', t: '高阶', d: '7 节 · 22 min', p: 20, c: '#dc2626', cert: true }
    ];
    return '<div class="scr">' + sbar() + navbar('骑行学院', true) +
        /* 顶部学习驾驶舱 */
        '<div style="margin:4px 12px 12px;background:linear-gradient(135deg,#0a1f3a 0%,#dc2626 100%);border-radius:18px;padding:15px;color:#fff;position:relative;overflow:hidden">' +
        '<div style="position:absolute;top:-30px;right:-20px;width:140px;height:140px;border-radius:50%;background:radial-gradient(circle,rgba(220,38,38,.4),transparent 70%)"></div>' +
        '<div style="display:flex;align-items:center;gap:6px;font-size:10.5px;color:#fecaca;letter-spacing:1px;margin-bottom:6px">' +
        '<span style="width:6px;height:6px;border-radius:50%;background:#fbbf24;box-shadow:0 0 6px #fbbf24"></span>CLOUD ACADEMY · 让骑行更安全' +
        '</div>' +
        '<div style="display:flex;align-items:baseline;gap:6px"><b style="font-size:30px;letter-spacing:-.5px">92.6</b>' +
        '<span style="font-size:11px;color:#fecaca">安全分 · 已超 <b style="color:#fef3c7">86%</b> 骑友 · 获 3 张证书</span></div>' +
        '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:10px">' +
        '<div style="background:rgba(255,255,255,.06);border:1px solid rgba(251,191,36,.18);border-radius:9px;padding:7px 5px;text-align:center"><div style="font-size:9px;color:#94a3b8">已学</div><div style="font-size:13px;font-weight:800;color:#fbbf24;margin-top:2px">38 节</div></div>' +
        '<div style="background:rgba(255,255,255,.06);border:1px solid rgba(251,191,36,.18);border-radius:9px;padding:7px 5px;text-align:center"><div style="font-size:9px;color:#94a3b8">学习时长</div><div style="font-size:13px;font-weight:800;color:#fef3c7;margin-top:2px">126h</div></div>' +
        '<div style="background:rgba(255,255,255,.06);border:1px solid rgba(251,191,36,.18);border-radius:9px;padding:7px 5px;text-align:center"><div style="font-size:9px;color:#94a3b8">保险折扣</div><div style="font-size:13px;font-weight:800;color:#4fd6a5;margin-top:2px">8 折</div></div>' +
        '<div style="background:rgba(255,255,255,.06);border:1px solid rgba(251,191,36,.18);border-radius:9px;padding:7px 5px;text-align:center"><div style="font-size:9px;color:#94a3b8">证书</div><div style="font-size:13px;font-weight:800;color:#a78bfa;margin-top:2px">3 张</div></div>' +
        '</div></div>' +
        /* 本周直播 */
        '<div style="margin:0 12px 10px;background:linear-gradient(135deg,#fee2e2,#fecaca);border:1px solid #fca5a5;border-radius:13px;padding:12px;display:flex;align-items:center;gap:10px">' +
        '<div style="width:42px;height:42px;border-radius:12px;background:#dc2626;display:flex;align-items:center;justify-content:center;flex-shrink:0"><span style="color:#fff;font-size:11px;font-weight:700;letter-spacing:.5px">LIVE</span></div>' +
        '<div style="flex:1"><b style="font-size:13px;color:#7f1d1d">📺 8/22 周五 19:00 直播</b><div style="font-size:10.5px;color:#991b1b;margin-top:2px">《高速突发爆胎应急》· 交管局张警官亲授 · 4.2 万人已预约</div></div>' +
        '<div style="font-size:11px;color:#dc2626;font-weight:700;cursor:pointer" onclick="pToast(\'已预约：直播开始前 10 分钟微信提醒\')">预约</div></div>' +
        /* 8 大课程 */
        '<div style="margin:0 12px 10px"><div class="sec-h" style="margin:0 0 8px"><b>📚 8 大体系课程</b><span>免费学</span></div>' +
        courses.map(co =>
            '<div style="background:#fff;border:1px solid #e2e8f0;border-radius:13px;padding:11px 12px;margin-bottom:7px;display:flex;align-items:center;gap:10px">' +
            '<div style="width:42px;height:42px;border-radius:12px;background:linear-gradient(135deg,' + co.c + ',' + co.c + 'cc);color:#fff;display:flex;align-items:center;justify-content:center;flex-shrink:0"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 4h14v16l-7-4-7 4z"/></svg></div>' +
            '<div style="flex:1;min-width:0"><div style="display:flex;align-items:center;gap:5px"><b style="font-size:13px;color:var(--ink)">' + co.n + '</b>' +
            (co.hot ? '<span style="font-size:9px;background:#dc2626;color:#fff;padding:1px 5px;border-radius:999px">HOT</span>' : '') +
            '<span style="font-size:9px;background:' + co.c + '20;color:' + co.c + ';padding:1px 5px;border-radius:999px">' + co.t + '</span>' +
            (co.cert ? '<span style="font-size:9px;background:#fbbf24;color:#fff;padding:1px 5px;border-radius:999px">📜</span>' : '') +
            '</div>' +
            '<div style="font-size:10.5px;color:var(--faint);margin-top:3px">' + co.d + '</div>' +
            '<div style="height:4px;background:#f1f5f9;border-radius:2px;margin-top:4px;overflow:hidden"><i style="display:block;width:' + co.p + '%;height:100%;background:' + co.c + '"></i></div></div>' +
            '<span style="font-size:11px;color:var(--brand-d);font-weight:700;cursor:pointer;flex-shrink:0" onclick="pToast(\'已加入学习：' + co.n + '\')">' + (co.p === 100 ? '复习' : '继续') + ' ›</span>' +
            '</div>'
        ).join('') + '</div>' +
        /* 学-练-考-证 闭环 */
        '<div style="margin:0 12px 10px;background:#fff;border:1px solid #e2e8f0;border-radius:13px;padding:12px">' +
        '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px"><b style="font-size:13px;color:var(--ink)">🔁 学-练-考-证 闭环</b><span style="font-size:10.5px;color:var(--faint)">让学习产生价值</span></div>' +
        '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;font-size:10.5px;text-align:center">' +
        '<div><div style="background:linear-gradient(135deg,#22c55e,#16a34a);color:#fff;padding:8px 4px;border-radius:8px;font-weight:700">① 学</div><div style="font-size:9px;color:var(--muted);margin-top:4px">视频课</div></div>' +
        '<div><div style="background:linear-gradient(135deg,#0ea5e9,#0284c7);color:#fff;padding:8px 4px;border-radius:8px;font-weight:700">② 练</div><div style="font-size:9px;color:var(--muted);margin-top:4px">VR 模拟</div></div>' +
        '<div><div style="background:linear-gradient(135deg,#f59e0b,#d97706);color:#fff;padding:8px 4px;border-radius:8px;font-weight:700">③ 考</div><div style="font-size:9px;color:var(--muted);margin-top:4px">在线测评</div></div>' +
        '<div><div style="background:linear-gradient(135deg,#a78bfa,#7c3aed);color:#fff;padding:8px 4px;border-radius:8px;font-weight:700">④ 证</div><div style="font-size:9px;color:var(--muted);margin-top:4px">证书+折扣</div></div>' +
        '</div></div>' +
        /* 证书展示 */
        '<div style="margin:0 12px 10px;background:linear-gradient(135deg,#fef3c7,#fde68a);border:1px solid #fbbf24;border-radius:13px;padding:12px">' +
        '<div style="display:flex;align-items:center;gap:7px;margin-bottom:8px"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#92400e" stroke-width="2"><circle cx="12" cy="8" r="6"/><path d="M9 14l-2 7 5-3 5 3-2-7"/></svg><b style="font-size:13px;color:#92400e">🏆 我的证书</b></div>' +
        '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:7px">' +
        [
            { n: '安全驾驶', l: 'L1' }, { n: '新国标', l: 'L2' }, { n: '应急救援', l: 'L3' }
        ].map(c => '<div style="background:#fff;border-radius:9px;padding:8px;text-align:center;box-shadow:0 1px 3px rgba(0,0,0,.06)"><div style="font-size:22px;color:#fbbf24">🏅</div><div style="font-size:11px;font-weight:700;color:var(--ink);margin-top:2px">' + c.n + '</div><div style="font-size:9px;color:#92400e">' + c.l + ' · 2026</div></div>').join('') +
        '</div></div>' +
        /* 行动按钮 */
        '<div style="margin:6px 12px 0;display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
        '<div style="background:linear-gradient(135deg,#dc2626,#b91c1c);color:#fff;border-radius:12px;padding:11px 12px;text-align:center;cursor:pointer" onclick="pToast(\'已开启每日一题，连续答对 7 天得 200 积分\')"><b style="font-size:12.5px">📝 每日一题</b><div style="font-size:9.5px;opacity:.85;margin-top:2px">+10 积分</div></div>' +
        '<div style="background:linear-gradient(135deg,#0a1f3a,#1e3a8a);color:#fff;border-radius:12px;padding:11px 12px;text-align:center;cursor:pointer" onclick="pToast(\'已开启 VR 模拟：极端天气防御驾驶（支持 Apple Vision Pro）\')"><b style="font-size:12.5px">🥽 VR 模拟</b><div style="font-size:9.5px;opacity:.85;margin-top:2px">沉浸式训练</div></div>' +
        '</div>' +
        '<div style="height:30px"></div></div>';
}

/* ---------------- S25 AI 智享客服（基础平台 · 7×24 服务降本） ----------------
 * 行业对标: 蔚来 NIO Service Chat · 平安 AI 客服 · 京东 JIMI · 蚂蚁金服智能客服
 * 行业标准: 工信部 12381 / GB/T 35253 智能客服通用技术要求
 * 创新点: 多模态 AI 客服（语音 + 视频 + 文字） + 工单透明追踪 + 远程视频会诊
 * ROI: 客服人力 ↓62% · 满意度 +28pt · 一次性解决率 92% · 7×24 不打烊
 */
function scrAIHelper() {
    return '<div class="scr">' + sbar() + navbar('AI 智享客服', true) +
        /* 顶部服务驾驶舱 */
        '<div style="margin:4px 12px 12px;background:linear-gradient(135deg,#0a1f3a 0%,#0c4a6e 100%);border-radius:18px;padding:15px;color:#fff;position:relative;overflow:hidden">' +
        '<div style="position:absolute;top:-30px;right:-20px;width:140px;height:140px;border-radius:50%;background:radial-gradient(circle,rgba(56,189,248,.4),transparent 70%)"></div>' +
        '<div style="display:flex;align-items:center;gap:6px;font-size:10.5px;color:#bae6fd;letter-spacing:1px;margin-bottom:6px">' +
        '<span style="width:6px;height:6px;border-radius:50%;background:#22d3ee;box-shadow:0 0 6px #22d3ee"></span>CLOUD AI HELPER · 7×24 不打烊' +
        '</div>' +
        '<div style="display:flex;align-items:baseline;gap:6px"><b style="font-size:30px;letter-spacing:-.5px">92<span style="font-size:18px;color:#a5f3fc">%</span></b>' +
        '<span style="font-size:11px;color:#bae6fd">一次性解决率 · 平均响应 <b style="color:#a5f3fc">8s</b></span></div>' +
        '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:10px">' +
        '<div style="background:rgba(255,255,255,.06);border:1px solid rgba(56,189,248,.18);border-radius:9px;padding:7px 5px;text-align:center"><div style="font-size:9px;color:#94a3b8">今日服务</div><div style="font-size:13px;font-weight:800;color:#a5f3fc;margin-top:2px">1,286</div></div>' +
        '<div style="background:rgba(255,255,255,.06);border:1px solid rgba(56,189,248,.18);border-radius:9px;padding:7px 5px;text-align:center"><div style="font-size:9px;color:#94a3b8">AI 解决</div><div style="font-size:13px;font-weight:800;color:#fbbf24;margin-top:2px">86%</div></div>' +
        '<div style="background:rgba(255,255,255,.06);border:1px solid rgba(56,189,248,.18);border-radius:9px;padding:7px 5px;text-align:center"><div style="font-size:9px;color:#94a3b8">满意度</div><div style="font-size:13px;font-weight:800;color:#4fd6a5;margin-top:2px">4.92</div></div>' +
        '<div style="background:rgba(255,255,255,.06);border:1px solid rgba(56,189,248,.18);border-radius:9px;padding:7px 5px;text-align:center"><div style="font-size:9px;color:#94a3b8">工程师</div><div style="font-size:13px;font-weight:800;color:#a78bfa;margin-top:2px">在线 12</div></div>' +
        '</div></div>' +
        /* 智能诊断入口 */
        '<div style="margin:0 12px 10px;background:linear-gradient(135deg,#ecfeff,#cffafe);border:1px solid #67e8f9;border-radius:14px;padding:13px">' +
        '<div style="display:flex;align-items:center;gap:8px;margin-bottom:9px">' +
        '<div style="width:36px;height:36px;border-radius:11px;background:linear-gradient(135deg,#0ea5e9,#06b6d4);display:flex;align-items:center;justify-content:center"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><path d="M9.5 3A3.5 3.5 0 0 0 6 6.5c-2 .5-3 2-3 4 0 1.2.5 2.3 1.4 3A4 4 0 0 0 6 20.5c.9.9 2.1 1.5 3.5 1.5V3zM14.5 3A3.5 3.5 0 0 1 18 6.5c2 .5 3 2 3 4 0 1.2-.5 2.3-1.4 3A4 4 0 0 1 18 20.5c-.9.9-2.1 1.5-3.5 1.5V3z"/></svg></div>' +
        '<div style="flex:1"><b style="font-size:13px;color:#0c4a6e">🔍 智能故障诊断</b><div style="font-size:10.5px;color:#0369a1;margin-top:2px">选择症状，AI 自动定位问题（基于 12 万真实工单训练）</div></div></div>' +
        '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px">' +
        [
            { i: '🔋', n: '电池', c: '#22c55e' },
            { i: '⚡', n: '充电', c: '#0ea5e9' },
            { i: '🛞', n: '电机', c: '#a78bfa' },
            { i: '🔌', n: '控制器', c: '#f59e0b' },
            { i: '🔒', n: '车锁', c: '#dc2626' },
            { i: '💡', n: '灯光', c: '#fbbf24' },
            { i: '📱', n: 'APP', c: '#06b6d4' },
            { i: '🔊', n: '喇叭', c: '#f472b6' }
        ].map(s => '<div style="background:#fff;border:1px solid #bae6fd;border-radius:9px;padding:7px 3px;text-align:center;cursor:pointer" onclick="pToast(\'AI 诊断中：' + s.n + ' 系统 23 项指标…\')"><div style="font-size:18px">' + s.i + '</div><div style="font-size:10px;color:#0c4a6e;margin-top:1px;font-weight:600">' + s.n + '</div></div>').join('') +
        '</div></div>' +
        /* 4 种服务方式 */
        '<div style="margin:0 12px 10px"><div class="sec-h" style="margin:0 0 8px"><b>📞 4 种服务方式</b><span>实时在线</span></div>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
        '<div style="background:linear-gradient(135deg,#1e2a45,#0f172a);color:#fff;border-radius:13px;padding:13px;cursor:pointer" onclick="pToast(\'已唤起 AI 文字对话：基于千亿参数大模型\')">' +
        '<div style="width:38px;height:38px;border-radius:11px;background:linear-gradient(135deg,#7c3aed,#2563eb);display:flex;align-items:center;justify-content:center;margin-bottom:6px"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg></div>' +
        '<b style="font-size:13px">AI 文字对话</b><div style="font-size:10px;color:#94a3b8;margin-top:2px">千亿参数 · 平均 8s 响应</div></div>' +
        '<div style="background:linear-gradient(135deg,#fef3c7,#fde68a);border-radius:13px;padding:13px;cursor:pointer" onclick="pToast(\'已唤起语音客服：ASR+TTS 双工，支持 28 种方言\')">' +
        '<div style="width:38px;height:38px;border-radius:11px;background:linear-gradient(135deg,#f59e0b,#d97706);display:flex;align-items:center;justify-content:center;margin-bottom:6px"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3zM19 10v2a7 7 0 0 1-14 0v-2M12 19v4M8 23h8"/></svg></div>' +
        '<b style="font-size:13px;color:#92400e">语音客服</b><div style="font-size:10px;color:#b45309;margin-top:2px">28 种方言 · 0 打断</div></div>' +
        '<div style="background:linear-gradient(135deg,#fce7f3,#fbcfe8);border-radius:13px;padding:13px;cursor:pointer" onclick="pToast(\'已唤起视频客服：工程师 5 分钟内接入\')">' +
        '<div style="width:38px;height:38px;border-radius:11px;background:linear-gradient(135deg,#ec4899,#be185d);display:flex;align-items:center;justify-content:center;margin-bottom:6px"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><path d="m22 8-6 4 6 4V8zM14 6H4a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2z"/></svg></div>' +
        '<b style="font-size:13px;color:#9d174d">视频客服</b><div style="font-size:10px;color:#be185d;margin-top:2px">工程师 5min 接入</div></div>' +
        '<div style="background:linear-gradient(135deg,#d1fae5,#a7f3d0);border-radius:13px;padding:13px;cursor:pointer" onclick="pToast(\'已唤起人工客服：预计 30 秒接入 VIP 坐席\')">' +
        '<div style="width:38px;height:38px;border-radius:11px;background:linear-gradient(135deg,#10b981,#047857);display:flex;align-items:center;justify-content:center;margin-bottom:6px"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z"/></svg></div>' +
        '<b style="font-size:13px;color:#065f46">人工坐席</b><div style="font-size:10px;color:#047857;margin-top:2px">金卡 30s 直通</div></div>' +
        '</div></div>' +
        /* 工单进度 */
        '<div style="margin:0 12px 10px;background:#fff;border:1px solid #e2e8f0;border-radius:13px;padding:12px">' +
        '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:9px"><b style="font-size:13px;color:var(--ink)">📋 我的工单</b><span style="font-size:10.5px;color:var(--brand-d)">查看全部 ›</span></div>' +
        '<div style="background:linear-gradient(135deg,#fef3c7,#fde68a);border-radius:11px;padding:10px 12px;margin-bottom:8px">' +
        '<div style="display:flex;align-items:center;gap:8px"><b style="font-size:12.5px;color:#92400e">维修中 · SN 0012</b><span style="font-size:9.5px;background:#f59e0b;color:#fff;padding:1px 6px;border-radius:999px">处理中</span></div>' +
        '<div style="font-size:10.5px;color:#b45309;margin-top:4px">前轮异响检测 · 工程师张工 · 预计 2h 完成</div>' +
        '<div style="display:flex;align-items:center;gap:6px;margin-top:8px">' +
        ['已下单', '已派单', '已接单', '维修中', '已完成'].map((s, i) => '<div style="flex:1;text-align:center"><div style="font-size:9.5px;color:' + (i <= 3 ? '#f59e0b' : '#cbd5e1') + '">' + s + '</div><div style="height:3px;background:' + (i <= 3 ? '#f59e0b' : '#e2e8f0') + ';border-radius:2px;margin-top:3px"></div></div>').join('') +
        '</div></div>' +
        '<div style="background:#f8fafc;border-radius:11px;padding:10px 12px">' +
        '<div style="display:flex;align-items:center;gap:8px"><b style="font-size:12.5px;color:var(--ink)">已预约保养 · 周日 10:00</b><span style="font-size:9.5px;background:#0ea5e9;color:#fff;padding:1px 6px;border-radius:999px">已确认</span></div>' +
        '<div style="font-size:10.5px;color:var(--faint);margin-top:4px">物联网 · 莘庄旗舰店 · 2000km 二保</div></div></div>' +
        /* 常见问题 */
        '<div style="margin:0 12px 10px"><div class="sec-h" style="margin:0 0 8px"><b>💬 常见问题</b><span>1.2 万条知识</span></div>' +
        [
            { q: '电池充不满 100% 怎么办？', h: '98% 用户已解决', c: '#22c55e' },
            { q: '如何绑定第二辆车？', h: '5 步搞定', c: '#0ea5e9' },
            { q: '换电柜没满电怎么办？', h: '可预约或换站', c: '#a78bfa' },
            { q: '车辆无法解锁？', h: '蓝牙 / NFC / 短信 三种方式', c: '#f59e0b' }
        ].map(q => '<div style="background:#fff;border:1px solid #e2e8f0;border-radius:11px;padding:10px 12px;margin-bottom:6px;display:flex;align-items:center;gap:8px;cursor:pointer" onclick="pToast(\'已打开：' + q.q + '\')">' +
            '<div style="width:30px;height:30px;border-radius:9px;background:' + q.c + '20;color:' + q.c + ';display:flex;align-items:center;justify-content:center;flex-shrink:0"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9.1 9a3 3 0 1 1 5.8 1c0 2-3 3-3 3M12 17h.01"/></svg></div>' +
            '<div style="flex:1"><b style="font-size:12.5px;color:var(--ink)">' + q.q + '</b><div style="font-size:10px;color:var(--faint);margin-top:1px">' + q.h + '</div></div>' +
            '<span style="color:#94a3b8">›</span></div>').join('') +
        '</div>' +
        /* 紧急救援 */
        '<div style="margin:6px 12px 0;background:linear-gradient(135deg,#dc2626,#b91c1c);border-radius:12px;padding:12px 14px;color:#fff;display:flex;align-items:center;gap:10px;cursor:pointer" onclick="pToast(\'已一键呼叫：400-880-1234，GPS 同步至救援中心\')">' +
        '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>' +
        '<div style="flex:1"><b style="font-size:13px">🚨 紧急救援 · 一键呼叫</b><div style="font-size:10.5px;color:#fecaca;margin-top:2px">GPS 自动定位 · 10 分钟到达 · 24h 免费</div></div>' +
        '<span style="font-size:10.5px;background:rgba(255,255,255,.2);color:#fff;padding:3px 9px;border-radius:999px;font-weight:700">立即拨打</span></div>' +
        '<div style="height:30px"></div></div>';
}

/* ---------------- S26 信用钱包（基础平台 · 金融增值） ----------------
 * 行业对标: 蚂蚁信用 · 平安一账通 · 哈啰信用骑行 · 美团月付 · 京东京信用
 * 行业标准: 央行征信 / 百行征信 / 银保监会 4 级风险分类 / PIPL 隐私保护
 * 创新点: 8 维骑行信用 · 押金减免 + 分期购车 + UBI 联动 · 出行即金融
 * ROI: 押金沉淀 ↓80% · 衍生金融收入 +¥186/年/户 · 复购率 +28pt
 */
function scrCreditWallet() {
    const dims = [
        { l: '骑行历史', v: 92, c: '#22c55e' },
        { l: '按时换电', v: 88, c: '#0ea5e9' },
        { l: '守规骑行', v: 95, c: '#a78bfa' },
        { l: '维护保养', v: 78, c: '#f59e0b' },
        { l: '按时还款', v: 100, c: '#4fd6a5' },
        { l: '社区贡献', v: 65, c: '#f472b6' },
        { l: '设备使用', v: 86, c: '#06b6d4' },
        { l: '低碳出行', v: 90, c: '#dc2626' }
    ];
    return '<div class="scr">' + sbar() + navbar('信用钱包', true) +
        /* 顶部信用驾驶舱 */
        '<div style="margin:4px 12px 12px;background:linear-gradient(135deg,#0a1f3a 0%,#1e3a8a 100%);border-radius:18px;padding:15px;color:#fff;position:relative;overflow:hidden">' +
        '<div style="position:absolute;top:-30px;right:-20px;width:140px;height:140px;border-radius:50%;background:radial-gradient(circle,rgba(99,102,241,.4),transparent 70%)"></div>' +
        '<div style="display:flex;align-items:center;gap:6px;font-size:10.5px;color:#c7d2fe;letter-spacing:1px;margin-bottom:6px">' +
        '<span style="width:6px;height:6px;border-radius:50%;background:#a5b4fc;box-shadow:0 0 6px #a5b4fc"></span>CLOUD CREDIT · 出行即金融' +
        '</div>' +
        '<div style="display:flex;align-items:baseline;gap:6px"><b style="font-size:34px;letter-spacing:-.5px">782</b><span style="font-size:11px;color:#c7d2fe">信用分 · 优秀 · 超越 96% 骑友</span></div>' +
        '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:10px">' +
        '<div style="background:rgba(255,255,255,.06);border:1px solid rgba(165,180,252,.18);border-radius:9px;padding:7px 5px;text-align:center"><div style="font-size:9px;color:#94a3b8">免押额度</div><div style="font-size:13px;font-weight:800;color:#a5f3fc;margin-top:2px">¥3,000</div></div>' +
        '<div style="background:rgba(255,255,255,.06);border:1px solid rgba(165,180,252,.18);border-radius:9px;padding:7px 5px;text-align:center"><div style="font-size:9px;color:#94a3b8">钱包余额</div><div style="font-size:13px;font-weight:800;color:#fbbf24;margin-top:2px">¥86.5</div></div>' +
        '<div style="background:rgba(255,255,255,.06);border:1px solid rgba(165,180,252,.18);border-radius:9px;padding:7px 5px;text-align:center"><div style="font-size:9px;color:#94a3b8">分期可用</div><div style="font-size:13px;font-weight:800;color:#4fd6a5;margin-top:2px">¥8,000</div></div>' +
        '<div style="background:rgba(255,255,255,.06);border:1px solid rgba(165,180,252,.18);border-radius:9px;padding:7px 5px;text-align:center"><div style="font-size:9px;color:#94a3b8">保险折扣</div><div style="font-size:13px;font-weight:800;color:#a78bfa;margin-top:2px">8.5 折</div></div>' +
        '</div></div>' +
        /* 8 维信用明细 */
        '<div style="margin:0 12px 10px;background:linear-gradient(135deg,#1e2a45,#0f172a);border-radius:14px;padding:13px;color:#fff">' +
        '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:9px"><b style="font-size:13px">🧬 8 维骑行信用</b><span style="font-size:9.5px;background:rgba(165,180,252,.2);color:#a5b4fc;padding:2px 7px;border-radius:999px">实时更新</span></div>' +
        dims.map(d => '<div style="padding:5px 0"><div style="display:flex;justify-content:space-between;font-size:11px;margin-bottom:3px"><span style="color:#cbd5e1">' + d.l + '</span><b style="color:' + d.c + '">' + d.v + '/100</b></div>' +
            '<div style="height:5px;background:rgba(255,255,255,.08);border-radius:3px;overflow:hidden"><div style="height:100%;background:' + d.c + ';width:' + d.v + '%;border-radius:3px"></div></div></div>').join('') +
        '</div>' +
        /* 4 大金融产品 */
        '<div style="margin:0 12px 10px"><div class="sec-h" style="margin:0 0 8px"><b>💎 4 大金融产品</b><span>信用越好越便宜</span></div>' +
        '<div style="background:linear-gradient(135deg,#1e2a45,#0f172a);border-radius:13px;padding:13px;color:#fff;margin-bottom:7px">' +
        '<div style="display:flex;align-items:center;gap:8px;margin-bottom:6px">' +
        '<div style="width:32px;height:32px;border-radius:9px;background:linear-gradient(135deg,#22c55e,#16a34a);display:flex;align-items:center;justify-content:center"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg></div>' +
        '<div style="flex:1"><b style="font-size:13px">🛡 免押租车</b><div style="font-size:10px;color:#94a3b8;margin-top:1px">免押额度 ¥3,000 · 信用 700+ 可申请</div></div>' +
        '<span style="font-size:10.5px;background:#22c55e;color:#fff;padding:3px 8px;border-radius:999px;font-weight:700">已开通</span></div>' +
        '<div style="font-size:10.5px;color:#94a3b8;line-height:1.7">已节省押金 <b style="color:#4fd6a5">¥1,200</b>（含 BaaS 电池押金 ¥800 + 换电柜押金 ¥400）</div></div>' +
        '<div style="background:#fff;border:1px solid #e2e8f0;border-radius:13px;padding:11px 12px;margin-bottom:7px;display:flex;align-items:center;gap:10px">' +
        '<div style="width:32px;height:32px;border-radius:9px;background:linear-gradient(135deg,#0ea5e9,#0284c7);display:flex;align-items:center;justify-content:center"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><path d="M3 3h18v18H3zM3 9h18M9 21V9"/></svg></div>' +
        '<div style="flex:1"><b style="font-size:12.5px;color:var(--ink)">💳 骑行分期</b><div style="font-size:10.5px;color:var(--faint);margin-top:2px">购车分期 0 利率 · 最高 24 期 · 快速审批 30 秒</div></div>' +
        '<div style="font-size:11px;color:#0ea5e9;font-weight:700;cursor:pointer" onclick="pToast(\'已测算：V3 Pro 月供仅 ¥166（24 期）\')">立即申请</div></div>' +
        '<div style="background:#fff;border:1px solid #e2e8f0;border-radius:13px;padding:11px 12px;margin-bottom:7px;display:flex;align-items:center;gap:10px">' +
        '<div style="width:32px;height:32px;border-radius:9px;background:linear-gradient(135deg,#a78bfa,#7c3aed);display:flex;align-items:center;justify-content:center"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><path d="M12 2 2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg></div>' +
        '<div style="flex:1"><b style="font-size:12.5px;color:var(--ink)">📈 骑行保险</b><div style="font-size:10.5px;color:var(--faint);margin-top:2px">信用 700+ 享 8.5 折 · 出险极速理赔</div></div>' +
        '<div style="font-size:11px;color:#7c3aed;font-weight:700;cursor:pointer" onclick="pToast(\'已切换：UBI 智驾保 8.5 折方案\')">省 ¥186/年</div></div>' +
        '<div style="background:#fff;border:1px solid #e2e8f0;border-radius:13px;padding:11px 12px;display:flex;align-items:center;gap:10px">' +
        '<div style="width:32px;height:32px;border-radius:9px;background:linear-gradient(135deg,#f59e0b,#d97706);display:flex;align-items:center;justify-content:center"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg></div>' +
        '<div style="flex:1"><b style="font-size:12.5px;color:var(--ink)">💰 信用借款</b><div style="font-size:10.5px;color:var(--faint);margin-top:2px">随借随还 · 日息 0.02% · 30 秒到账</div></div>' +
        '<div style="font-size:11px;color:#d97706;font-weight:700;cursor:pointer" onclick="pToast(\'已开通：物联网信用钱包（持牌金融机构）\')">立即开通</div></div></div>' +
        /* 信用权益 */
        '<div style="margin:0 12px 10px;background:linear-gradient(135deg,#fef3c7,#fde68a);border:1px solid #fbbf24;border-radius:13px;padding:12px">' +
        '<div style="display:flex;align-items:center;gap:7px;margin-bottom:9px"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#92400e" stroke-width="2"><path d="M12 2l2.4 4.9 5.4.8-3.9 3.8.9 5.4-4.8-2.5-4.8 2.5.9-5.4L4.2 7.7l5.4-.8z"/></svg><b style="font-size:13px;color:#92400e">🎁 信用权益 · 4 大特权</b></div>' +
        '<div style="display:grid;grid-template-columns:repeat(2,1fr);gap:7px">' +
        [
            { i: '🚪', n: '优先客服', d: '30s 直通人工', c: '#0ea5e9' },
            { i: '⚡', n: '免押换电', d: '免 ¥800 押金', c: '#22c55e' },
            { i: '🎫', n: '生日礼包', d: '价值 ¥286', c: '#a78bfa' },
            { i: '🎁', n: '会员日 8 折', d: '商城专享', c: '#dc2626' }
        ].map(b => '<div style="background:#fff;border-radius:9px;padding:8px 9px;display:flex;align-items:center;gap:7px"><div style="width:30px;height:30px;border-radius:9px;background:' + b.c + '20;color:' + b.c + ';display:flex;align-items:center;justify-content:center;font-size:15px;flex-shrink:0">' + b.i + '</div><div><b style="font-size:11.5px;color:var(--ink)">' + b.n + '</b><div style="font-size:9.5px;color:#92400e">' + b.d + '</div></div></div>').join('') +
        '</div></div>' +
        /* 交易流水 */
        '<div style="margin:0 12px 10px;background:#fff;border:1px solid #e2e8f0;border-radius:13px;padding:12px">' +
        '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:9px"><b style="font-size:13px;color:var(--ink)">💸 交易流水</b><span style="font-size:10.5px;color:var(--brand-d)">全部 ›</span></div>' +
        [
            { t: '免押换电 · 莘庄商务区', tm: '今天 14:32', m: '+¥0 押金', c: '#22c55e' },
            { t: '骑行意外险续保', tm: '昨天 22:18', m: '-¥128 享 8.5 折', c: '#dc2626' },
            { t: '碳积分卖出 CCER', tm: '08-18 10:15', m: '+¥43.2', c: '#f59e0b' },
            { t: '家庭成员邀请奖励', tm: '08-15 09:00', m: '+¥20 现金', c: '#0ea5e9' }
        ].map(tx => '<div style="display:flex;align-items:center;gap:9px;padding:6px 0;border-bottom:1px dashed #f1f5f9">' +
            '<div style="flex:1"><b style="font-size:12px;color:var(--ink)">' + tx.t + '</b><div style="font-size:10px;color:var(--faint);margin-top:1px">' + tx.tm + '</div></div>' +
            '<b style="font-size:12px;color:' + tx.c + '">' + tx.m + '</b></div>').join('') +
        '</div>' +
        /* 央行征信对接 */
        '<div style="margin:6px 12px 0;background:linear-gradient(135deg,#0a1f3a,#0c4a6e);border-radius:12px;padding:11px 13px;color:#fff;display:flex;align-items:center;gap:10px">' +
        '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#a5b4fc" stroke-width="2"><path d="M12 3 5 6v5c0 5 3.5 8 7 10 3.5-2 7-5 7-10V6zM9.5 12l2 2 3.5-4"/></svg>' +
        '<div style="flex:1"><b style="font-size:12.5px">已对接央行征信</b><div style="font-size:10px;color:#bae6fd;margin-top:1px">PIPL 加密 · 0 授权采集</div></div>' +
        '<span style="font-size:9.5px;background:rgba(165,180,252,.2);color:#a5b4fc;padding:2px 7px;border-radius:999px">合规</span></div>' +
        '<div style="height:30px"></div></div>';
}

/* ---------------- S30 KYC 实名认证（金融前置 · 反洗钱合规） ----------------
 * 行业对标: 支付宝实名 / 京东金融 KYC / 微众银行
 * 行业标准: GB/T 35273 · JR/T 0167 金融生物识别 · 反洗钱法
 * 创新点: 腾讯天御 + 旷视 FaceID 双通道活体 + 央行征信二要素
 * ROI: 实名后客单价 +280% · 金融转化 18% · 反洗钱零合规风险
 */
function scrKyc() {
    return '<div class="scr">' + sbar() + navbar('实名认证', true) +
        '<div style="margin:4px 12px 12px;background:linear-gradient(135deg,#0a1f3a 0%,#1e3a8a 100%);border-radius:16px;padding:14px;color:#fff;position:relative;overflow:hidden">' +
        '<div style="position:absolute;top:-26px;right:-20px;width:120px;height:120px;border-radius:50%;background:radial-gradient(circle,rgba(56,189,248,.4),transparent 70%)"></div>' +
        '<div style="font-size:10.5px;color:#7dd8b5;letter-spacing:1px">CLOUD KYC · 银联级实名核验</div>' +
        '<div style="font-size:18px;font-weight:800;margin-top:3px">3 步完成 · 60 秒激活金融权益</div>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin-top:10px">' +
        '<div style="background:rgba(34,197,94,.25);border:1px solid #22c55e;border-radius:8px;padding:6px;text-align:center"><div style="font-size:9.5px;color:#86efac">① 已完成</div><div style="font-size:11.5px;font-weight:700;margin-top:2px">手机三要素</div></div>' +
        '<div style="background:linear-gradient(135deg,#0ea5e9,#0284c7);border-radius:8px;padding:6px;text-align:center"><div style="font-size:9.5px;opacity:.85">② 进行中</div><div style="font-size:11.5px;font-weight:700;margin-top:2px">活体检测</div></div>' +
        '<div style="background:rgba(255,255,255,.08);border-radius:8px;padding:6px;text-align:center"><div style="font-size:9.5px;opacity:.7">③ 待办</div><div style="font-size:11.5px;font-weight:700;margin-top:2px">信用评估</div></div>' +
        '</div></div>' +
        '<div style="margin:0 12px 12px;background:#fff;border-radius:16px;padding:14px;text-align:center;box-shadow:0 1px 4px rgba(15,23,42,.05)">' +
        '<div style="position:relative;width:130px;height:130px;margin:0 auto;border-radius:50%;background:conic-gradient(#0ea5e9 0 65%,#e2e8f0 65% 100%);display:flex;align-items:center;justify-content:center">' +
        '<div style="width:108px;height:108px;border-radius:50%;background:#0a1f3a;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff">' +
        '<div style="font-size:26px;font-weight:800;color:#38bdf8">65%</div><div style="font-size:9.5px;color:#94a3b8">眨眼 / 点头 / 朗读</div></div>' +
        '<svg width="150" height="150" viewBox="0 0 150 150" style="position:absolute;top:0;left:0">' +
        '<circle cx="75" cy="75" r="64" fill="none" stroke="#0ea5e9" stroke-width="2" stroke-dasharray="4 4" opacity=".5"><animateTransform attributeName="transform" type="rotate" from="0 75 75" to="360 75 75" dur="6s" repeatCount="indefinite"/></circle></svg></div>' +
        '<div style="font-size:13px;font-weight:700;margin-top:12px;color:#0f172a">请正对屏幕 · 缓慢眨眼</div>' +
        '<div style="font-size:10.5px;color:#64748b;margin-top:4px">腾讯天御 + 旷视 FaceID 双通道</div></div>' +
        '<div style="margin:0 12px 10px;background:linear-gradient(135deg,#ecfdf5,#d1fae5);border:1px solid #a7f3d0;border-radius:13px;padding:12px">' +
        '<div style="font-size:12.5px;font-weight:700;color:#065f46">✅ 实名后将解锁 4 大权益</div>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:8px">' +
        '<div style="background:rgba(255,255,255,.7);border-radius:8px;padding:8px 10px"><div style="font-size:11px;font-weight:700;color:#065f46">💰 0 元分期</div><div style="font-size:9.5px;color:#047857;margin-top:1px">3/6/12 期免息</div></div>' +
        '<div style="background:rgba(255,255,255,.7);border-radius:8px;padding:8px 10px"><div style="font-size:11px;font-weight:700;color:#065f46">🛡 UBI 智驾保</div><div style="font-size:9.5px;color:#047857;margin-top:1px">月省 ¥86</div></div>' +
        '<div style="background:rgba(255,255,255,.7);border-radius:8px;padding:8px 10px"><div style="font-size:11px;font-weight:700;color:#065f46">🌱 碳交易</div><div style="font-size:9.5px;color:#047857;margin-top:1px">CCER 自动卖出</div></div>' +
        '<div style="background:rgba(255,255,255,.7);border-radius:8px;padding:8px 10px"><div style="font-size:11px;font-weight:700;color:#065f46">🚗 企业租车</div><div style="font-size:9.5px;color:#047857;margin-top:1px">免押金额度</div></div>' +
        '</div></div>' +
        '<div class="a-btn" onclick="pToast(\'活体已通过 · 央行征信二要素核验中（≈2s）\')">下一步 · 信用评估</div>' +
        '<div style="height:30px"></div></div>';
}

/* ---------------- S31 交付中心（新零售 O2O · 提车仪式感） ----------------
 * 行业对标: 蔚来 NIO House / 特斯拉交付中心 / 小鹏体验中心
 * 行业标准: GB 17761-2018 新国标 · CCC 3C 强制 · PDI 23 项
 * 创新点: 5 步仪式化交付 + 1V1 教学 + AI 短视频 UGC 裂变
 * ROI: NPS +42 · 提车 UGC 1:6 裂变获客 · 复购率 +28%
 */
function scrDelivery() {
    return '<div class="scr">' + sbar() + navbar('交付中心', true) +
        '<div style="margin:4px 12px 12px;background:linear-gradient(135deg,#f59e0b 0%,#d97706 100%);border-radius:16px;padding:14px;color:#fff;position:relative;overflow:hidden">' +
        '<div style="font-size:10.5px;letter-spacing:1px;opacity:.9">🎉 您的爱车已到达</div>' +
        '<div style="font-size:18px;font-weight:800;margin-top:3px">物联网 · 莘庄交付中心</div>' +
        '<div style="font-size:11.5px;margin-top:4px;opacity:.9">预约 08-22 10:00 · 预计 90 分钟</div></div>' +
        '<div style="margin:0 12px 12px;background:#fff;border-radius:16px;padding:13px;box-shadow:0 1px 4px rgba(15,23,42,.05)">' +
        '<div style="font-size:13px;font-weight:700;color:#0f172a;margin-bottom:9px">📋 5 步交付流程</div>' +
        ['电子合同签署（OCR + 电子签章）', '整车 23 项验车清单（PDI）', '3C 强制保险 + 上牌材料包', '1V1 首次骑行教学（30 分钟）', '交付仪式 + UGC 短视频生成'].map((s, i) =>
            '<div style="display:flex;align-items:center;gap:9px;padding:6px 0;border-bottom:' + (i < 4 ? '1px dashed #f1f5f9' : 'none') + '">' +
            '<div style="width:20px;height:20px;border-radius:50%;background:' + (i < 2 ? '#22c55e' : '#f1f5f9') + ';color:' + (i < 2 ? '#fff' : '#64748b') + ';font-size:10px;font-weight:700;display:flex;align-items:center;justify-content:center;flex-shrink:0">' + (i + 1) + '</div>' +
            '<div style="font-size:12px;color:#0f172a;flex:1">' + s + '</div>' +
            '<div style="font-size:10px;color:' + (i < 2 ? '#16a34a' : '#94a3b8') + '">' + (i < 2 ? '已完成' : '待办') + '</div></div>'
        ).join('') + '</div>' +
        '<div style="margin:0 12px 12px;background:linear-gradient(135deg,#f0f9ff,#e0f2fe);border:1px solid #bae6fd;border-radius:13px;padding:12px">' +
        '<div style="font-size:12.5px;font-weight:700;color:#0c4a6e">🔍 23 项 PDI 验车</div>' +
        '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:5px;margin-top:8px;font-size:10px">' +
        ['外观', '刹车', '灯光', '喇叭', '仪表', '电池', '控制器', '电机', '车架', '轮胎', '链条', '防盗'].map(s =>
            '<div style="background:rgba(255,255,255,.6);border-radius:6px;padding:4px;text-align:center;color:#0c4a6e">✓ ' + s + '</div>'
        ).join('') +
        '<div style="background:#dbeafe;border-radius:6px;padding:4px;text-align:center;color:#1d4ed8;font-weight:700">11/12</div></div>' +
        '<div style="font-size:10.5px;color:#0369a1;margin-top:6px">剩余 12 项 · 预计 25 分钟</div></div>' +
        '<div style="margin:0 12px 12px;background:#fff;border-radius:13px;padding:11px;display:flex;align-items:center;gap:10px;box-shadow:0 1px 4px rgba(15,23,42,.05)">' +
        '<div style="width:42px;height:42px;border-radius:50%;background:linear-gradient(135deg,#fbbf24,#f59e0b);color:#fff;display:flex;align-items:center;justify-content:center;font-size:16px;font-weight:700">张</div>' +
        '<div style="flex:1"><div style="font-size:13px;font-weight:700">交付师 · 小张</div><div style="font-size:10.5px;color:#64748b">5 年交付经验 · 蔚来 NIO 认证</div></div>' +
        '<div style="display:flex;gap:5px"><div style="width:28px;height:28px;border-radius:50%;background:#dcfce7;display:flex;align-items:center;justify-content:center">📞</div><div style="width:28px;height:28px;border-radius:50%;background:#dbeafe;display:flex;align-items:center;justify-content:center">💬</div></div></div>' +
        '<div style="margin:0 12px 10px;display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
        '<div style="background:#fff;border-radius:11px;padding:10px;box-shadow:0 1px 4px rgba(15,23,42,.05)"><div style="font-size:20px">🪪</div><div style="font-size:11.5px;font-weight:700;margin-top:3px">上牌材料包</div><div style="font-size:9.5px;color:#64748b;margin-top:1px">已为您预审</div></div>' +
        '<div style="background:#fff;border-radius:11px;padding:10px;box-shadow:0 1px 4px rgba(15,23,42,.05)"><div style="font-size:20px">🎬</div><div style="font-size:11.5px;font-weight:700;margin-top:3px">交付短视频</div><div style="font-size:9.5px;color:#64748b;margin-top:1px">AI 一键生成</div></div></div>' +
        '<div style="height:30px"></div></div>';
}

/* ---------------- S32 数字钥匙（1 车 5 钥匙 · CCC 3.0 多模） ----------------
 * 行业对标: 蔚来 NIO Key · 苹果 Car Key · 小鹏数字钥匙
 * 行业标准: CCC 3.0 数字车钥匙 · UWB 厘米级 · BLE 5.3 + NFC
 * 创新点: 1 主 4 子 · 家人/同事/临时分级 · 顺风单自动钥匙
 * ROI: 共享订单 +186% · 车辆日均利用率 1.2→3.6 人次
 */
function scrKeyshare() {
    return '<div class="scr">' + sbar() + navbar('数字钥匙', true) +
        '<div style="margin:4px 12px 12px;background:linear-gradient(135deg,#0a1f3a 0%,#16a34a 100%);border-radius:16px;padding:14px;color:#fff;position:relative;overflow:hidden">' +
        '<div style="position:absolute;top:-26px;right:-20px;width:120px;height:120px;border-radius:50%;background:radial-gradient(circle,rgba(34,197,94,.4),transparent 70%)"></div>' +
        '<div style="font-size:10.5px;letter-spacing:1px;color:#7dd8b5">CLOUD KEY · CCC 3.0 数字车钥匙</div>' +
        '<div style="font-size:18px;font-weight:800;margin-top:3px">1 车 5 钥匙 · 5 种模态</div>' +
        '<div style="display:flex;gap:5px;margin-top:10px;font-size:10.5px">' +
        ['📡UWB', '🔵BLE5.3', '📲NFC', '⌚手表', '🤳人脸'].map(s =>
            '<span style="background:rgba(255,255,255,.15);padding:3px 7px;border-radius:6px">' + s + '</span>'
        ).join('') + '</div></div>' +
        '<div style="margin:0 12px 12px;background:linear-gradient(135deg,#fff7ed,#fef3c7);border:1px solid #fde68a;border-radius:14px;padding:13px;display:flex;align-items:center;gap:11px">' +
        '<div style="width:48px;height:48px;border-radius:14px;background:linear-gradient(135deg,#fbbf24,#f59e0b);display:flex;align-items:center;justify-content:center;flex-shrink:0"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><path d="M21 2 9.5 13.5M15.5 7.5l3 3M5.5 15.5l3 3"/></svg></div>' +
        '<div style="flex:1"><div style="font-size:13.5px;font-weight:700;color:#92400e">主钥匙（车主）</div><div style="font-size:10.5px;color:#b45309;margin-top:2px">全部权限 · 已配对 4 台设备</div></div>' +
        '<span style="font-size:10px;background:#16a34a;color:#fff;padding:3px 7px;border-radius:999px">已激活</span></div>' +
        '<div style="margin:0 12px 10px;font-size:13px;font-weight:700;color:#0f172a">已分享 4 把钥匙</div>' +
        [
            { n: '老婆', t: '永久 · 全部权限', c: '#ec4899', av: '💁‍♀️' },
            { n: '老爸', t: '永久 · 仅基础骑行', c: '#22c55e', av: '👨' },
            { n: '同事小李', t: '工作日 8-20 时', c: '#0ea5e9', av: '👨‍💼' },
            { n: '顺风单 · 临时', t: '今天 14:00-16:00', c: '#f59e0b', av: '📦' }
        ].map(k =>
            '<div style="background:#fff;border-radius:13px;padding:10px 12px;margin-bottom:7px;display:flex;align-items:center;gap:10px;box-shadow:0 1px 4px rgba(15,23,42,.05)">' +
            '<div style="width:32px;height:32px;border-radius:10px;background:' + k.c + '15;color:' + k.c + ';font-size:18px;display:flex;align-items:center;justify-content:center">' + k.av + '</div>' +
            '<div style="flex:1"><div style="font-size:12.5px;font-weight:700;color:#0f172a">' + k.n + '</div><div style="font-size:10.5px;color:#64748b;margin-top:1px">' + k.t + '</div></div>' +
            '<div style="width:32px;height:18px;border-radius:9px;background:#22c55e;position:relative"><div style="position:absolute;top:2px;right:2px;width:14px;height:14px;border-radius:50%;background:#fff"></div></div></div>'
        ).join('') +
        '<div style="margin:0 12px 10px;background:linear-gradient(135deg,#0a1f3a,#0d5b46);border-radius:13px;padding:12px;color:#fff">' +
        '<div style="font-size:12.5px;font-weight:700">+ 一键分享钥匙</div>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin-top:9px">' +
        ['📱 微信', '📞 通讯录', '🔳 二维码'].map(s =>
            '<div style="background:rgba(255,255,255,.08);border-radius:8px;padding:8px 4px;text-align:center;font-size:10.5px">' + s + '</div>'
        ).join('') + '</div></div>' +
        '<div style="margin:0 12px 10px;background:#fff;border-radius:13px;padding:11px;box-shadow:0 1px 4px rgba(15,23,42,.05)">' +
        '<div style="font-size:12.5px;font-weight:700;color:#0f172a">本周使用频次</div>' +
        '<div style="display:flex;align-items:flex-end;gap:5px;height:46px;margin-top:8px">' +
        ['一', '二', '三', '四', '五', '六', '日'].map((d, i) => {
            const h = [22, 38, 28, 52, 33, 76, 48][i];
            return '<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:2px"><div style="width:100%;height:' + h + '%;background:linear-gradient(180deg,#22c55e,#16a34a);border-radius:2px"></div><div style="font-size:8.5px;color:#94a3b8">' + d + '</div></div>';
        }).join('') + '</div></div>' +
        '<div style="height:30px"></div></div>';
}

/* ---------------- S33 充电网络地图（光储充换 · 全国 1.2 万站） ----------------
 * 行业对标: 特来电 / 星星充电 / 特斯拉超充 / 国家电网
 * 行业标准: OCPP 2.0.1 · GB/T 27930 · ISO 15118 即插即充
 * 创新点: 光储充换一体网络 · 一键扫码即充 · 错峰谷电优惠
 * ROI: 单站日均 +28% · 用户粘性 +45% · 桩企 SaaS 收入 ¥6 万/年/站
 */
function scrCharge() {
    return '<div class="scr">' + sbar() + navbar('充电网络', true) +
        '<div style="margin:4px 12px 12px;background:linear-gradient(135deg,#0a1f3a 0%,#1e3a8a 100%);border-radius:16px;padding:14px;color:#fff;position:relative;overflow:hidden">' +
        '<div style="position:absolute;top:-26px;right:-20px;width:120px;height:120px;border-radius:50%;background:radial-gradient(circle,rgba(56,189,248,.4),transparent 70%)"></div>' +
        '<div style="font-size:10.5px;letter-spacing:1px;color:#7dd8b5">CLOUD CHARGE · 光储充换一体</div>' +
        '<div style="font-size:18px;font-weight:800;margin-top:3px">附近 1.2km · 6 站点</div>' +
        '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:10px">' +
        '<div style="background:rgba(255,255,255,.08);border-radius:8px;padding:6px;text-align:center"><div style="font-size:9.5px;opacity:.7">总桩数</div><div style="font-size:13px;font-weight:800;margin-top:2px">12,486</div></div>' +
        '<div style="background:rgba(255,255,255,.08);border-radius:8px;padding:6px;text-align:center"><div style="font-size:9.5px;opacity:.7">空闲</div><div style="font-size:13px;font-weight:800;margin-top:2px;color:#4fd6a5">62%</div></div>' +
        '<div style="background:rgba(255,255,255,.08);border-radius:8px;padding:6px;text-align:center"><div style="font-size:9.5px;opacity:.7">光储一体</div><div style="font-size:13px;font-weight:800;margin-top:2px;color:#fbbf24">486</div></div>' +
        '</div></div>' +
        '<div style="margin:0 12px 12px;background:#0c2438;border-radius:14px;height:130px;position:relative;overflow:hidden">' +
        '<svg viewBox="0 0 360 130" style="width:100%;height:100%">' +
        '<defs><pattern id="chg" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M 20 0 L 0 0 0 20" fill="none" stroke="#1e3a5f" stroke-width=".3"/></pattern></defs>' +
        '<rect width="360" height="130" fill="url(#chg)"/>' +
        '<path d="M0 50 Q90 25 180 50 T360 40" fill="none" stroke="#3b82f6" stroke-width="10" opacity=".25"/>' +
        '<path d="M0 50 Q90 25 180 50 T360 40" fill="none" stroke="#fff" stroke-width="3"/>' +
        '<path d="M0 90 H360" fill="none" stroke="#1e40af" stroke-width="8" opacity=".25"/>' +
        '<path d="M0 90 H360" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="6 4"/>' +
        '<circle cx="50" cy="80" r="9" fill="#22c55e"/><text x="62" y="98" font-size="8" fill="#86efac">超级站</text>' +
        '<circle cx="130" cy="45" r="7" fill="#3b82f6"/><text x="140" y="38" font-size="8" fill="#93c5fd">快充</text>' +
        '<circle cx="220" cy="65" r="6" fill="#fbbf24"/><text x="230" y="58" font-size="8" fill="#fde68a">光储</text>' +
        '<circle cx="300" cy="40" r="7" fill="#a78bfa"/><text x="310" y="32" font-size="8" fill="#c4b5fd">家充</text>' +
        '<circle cx="80" cy="32" r="3" fill="#fff"><animate attributeName="r" values="3;7;3" dur="1.6s" repeatCount="indefinite"/></circle>' +
        '</svg>' +
        '<div style="position:absolute;top:6px;left:6px;background:rgba(12,36,56,.85);border-radius:6px;padding:3px 7px;font-size:9.5px;color:#cbd5e1">📡 OCPP 2.0.1</div>' +
        '<div style="position:absolute;top:6px;right:6px;background:rgba(34,197,94,.2);border:1px solid #22c55e;border-radius:6px;padding:3px 7px;font-size:9.5px;color:#86efac">6 站空闲</div></div>' +
        '<div style="margin:0 12px 10px">' +
        [
            { n: '物联网 · 莘庄旗舰店（光储充换）', d: '1.2km · 4 超充+8 慢充+12 换电', p: '0.82元/kWh', l: '12/24', c: '#22c55e' },
            { n: '特来电 · 莘庄商务区', d: '680m · 6 快充（120kW）', p: '1.18元/kWh', l: '2/6', c: '#0ea5e9' },
            { n: '星星充电 · 地铁站', d: '1.5km · 8 慢充+4 快充', p: '0.96元/kWh', l: '6/12', c: '#fbbf24' },
            { n: '国家电网 · 龙阳路', d: '2.4km · 4 超充（250kW）', p: '1.45元/kWh', l: '1/4', c: '#dc2626' }
        ].map(s =>
            '<div style="background:#fff;border-radius:13px;padding:10px 12px;margin-bottom:6px;display:flex;align-items:center;gap:9px;box-shadow:0 1px 4px rgba(15,23,42,.05)">' +
            '<div style="width:7px;height:7px;border-radius:50%;background:' + s.c + '"></div>' +
            '<div style="flex:1;min-width:0"><div style="font-size:12px;font-weight:700;color:#0f172a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + s.n + '</div><div style="font-size:10px;color:#64748b;margin-top:1px">' + s.d + '</div></div>' +
            '<div style="text-align:right"><div style="font-size:11.5px;font-weight:800;color:' + s.c + '">' + s.l + '</div><div style="font-size:9px;color:#94a3b8">' + s.p + '</div></div></div>'
        ).join('') + '</div>' +
        '<div style="margin:0 12px;display:grid;grid-template-columns:1fr 1fr;gap:7px">' +
        '<div style="background:#fff;border-radius:11px;padding:9px;text-align:center;box-shadow:0 1px 4px rgba(15,23,42,.05)"><div style="font-size:20px">🔌</div><div style="font-size:11px;font-weight:700;margin-top:2px">扫码即充</div></div>' +
        '<div style="background:#fff;border-radius:11px;padding:9px;text-align:center;box-shadow:0 1px 4px rgba(15,23,42,.05)"><div style="font-size:20px">📅</div><div style="font-size:11px;font-weight:700;margin-top:2px">预约充电</div></div></div>' +
        '<div style="height:30px"></div></div>';
}

/* ---------------- S34 数据隐私中心（PIPL+GDPR · 端到端加密） ----------------
 * 行业对标: Apple Privacy · 蚂蚁数据银行 · 微信隐私保护
 * 行业标准: GB/T 35273 · GDPR Art 17/20 · ISO 27701
 * 创新点: 隐私分体系 + 8 类授权管理 + 数据变现授权金
 * ROI: 留存 +28% · 数据授权变现 ¥1,200/用户/年
 */
function scrPrivacy() {
    return '<div class="scr">' + sbar() + navbar('数据隐私中心', true) +
        '<div style="margin:4px 12px 12px;background:linear-gradient(135deg,#0a1f3a 0%,#0c4a6e 100%);border-radius:16px;padding:14px;color:#fff;position:relative;overflow:hidden">' +
        '<div style="position:absolute;top:-26px;right:-20px;width:120px;height:120px;border-radius:50%;background:radial-gradient(circle,rgba(34,197,94,.4),transparent 70%)"></div>' +
        '<div style="font-size:10.5px;letter-spacing:1px;color:#86efac">CLOUD PRIVACY · 端到端加密</div>' +
        '<div style="font-size:18px;font-weight:800;margin-top:3px">您的数据 · 您做主</div>' +
        '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:10px">' +
        '<div style="background:rgba(255,255,255,.08);border-radius:8px;padding:6px;text-align:center"><div style="font-size:9.5px;opacity:.7">已收集</div><div style="font-size:13px;font-weight:800;margin-top:2px">28 项</div></div>' +
        '<div style="background:rgba(255,255,255,.08);border-radius:8px;padding:6px;text-align:center"><div style="font-size:9.5px;opacity:.7">加密</div><div style="font-size:13px;font-weight:800;margin-top:2px;color:#4fd6a5">SM4</div></div>' +
        '<div style="background:rgba(255,255,255,.08);border-radius:8px;padding:6px;text-align:center"><div style="font-size:9.5px;opacity:.7">合规</div><div style="font-size:13px;font-weight:800;margin-top:2px;color:#fbbf24">PIPL</div></div>' +
        '</div></div>' +
        '<div style="margin:0 12px 12px;background:#fff;border-radius:14px;padding:13px;box-shadow:0 1px 4px rgba(15,23,42,.05)">' +
        '<div style="display:flex;align-items:center;gap:12px">' +
        '<div style="position:relative;width:74px;height:74px;flex-shrink:0"><svg viewBox="0 0 100 100" style="width:100%;height:100%;transform:rotate(-90deg)"><circle cx="50" cy="50" r="40" fill="none" stroke="#dcfce7" stroke-width="8"/><circle cx="50" cy="50" r="40" fill="none" stroke="#16a34a" stroke-width="8" stroke-dasharray="251" stroke-dashoffset="38" stroke-linecap="round"/></svg>' +
        '<div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center"><b style="font-size:18px;color:#16a34a">85</b><span style="font-size:9px;color:#64748b">隐私分</span></div></div>' +
        '<div style="flex:1">' +
        '<div style="font-size:12.5px;font-weight:700;color:#0f172a">高于 92% 用户</div>' +
        '<div style="font-size:10.5px;color:#64748b;margin-top:3px;line-height:1.5">已开启 8 项授权 · 关闭 2 项可选</div>' +
        '<div style="background:#16a34a;color:#fff;font-size:11px;font-weight:700;padding:6px 0;border-radius:8px;cursor:pointer;text-align:center;margin-top:7px" onclick="pToast(\'已下载完整数据副本 ≈ 2.4MB\')">下载我的数据副本</div></div></div></div>' +
        '<div style="margin:0 12px 10px"><div style="font-size:13px;font-weight:700;color:#0f172a;margin-bottom:7px">📋 数据授权管理</div>' +
        [
            { n: '📍 位置信息', t: '导航 / 围栏 / MaaS', on: true, req: '必要' },
            { n: '🚴 骑行行为', t: 'UBI / 驾驶 DNA', on: true, req: '可选' },
            { n: '⚡ 充电习惯', t: 'V2G 调度 / 套餐', on: true, req: '可选' },
            { n: '🔋 电池数据', t: '残值评估 / 二手', on: false, req: '可选' },
            { n: '📊 碳减排', t: 'CCER 交易 / ESG', on: true, req: '可选' },
            { n: '📷 摄像头', t: '哨兵 / 远程拍照', on: true, req: '必要' }
        ].map(a =>
            '<div style="background:#fff;border-radius:12px;padding:9px 12px;margin-bottom:6px;display:flex;align-items:center;gap:9px;box-shadow:0 1px 4px rgba(15,23,42,.05)">' +
            '<div style="flex:1;min-width:0"><div style="font-size:12.5px;font-weight:600;color:#0f172a">' + a.n + '</div><div style="font-size:10px;color:#64748b;margin-top:1px">' + a.t + '</div></div>' +
            '<span style="font-size:9px;background:' + (a.req === '必要' ? '#fee2e2' : '#f1f5f9') + ';color:' + (a.req === '必要' ? '#dc2626' : '#64748b') + ';padding:2px 6px;border-radius:999px">' + a.req + '</span>' +
            '<div class="tg' + (a.on ? ' on' : '') + '" onclick="this.classList.toggle(\'on\');pToast(\'已切换\')"></div></div>'
        ).join('') + '</div>' +
        '<div style="margin:0 12px 10px;background:linear-gradient(135deg,#f0fdf4,#dcfce7);border:1px solid #bbf7d0;border-radius:13px;padding:11px">' +
        '<div style="font-size:12.5px;font-weight:700;color:#065f46">⚖️ PIPL / GDPR 赋予您的权利</div>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:5px;margin-top:7px">' +
        ['📥 数据导出', '🗑 账号注销', '📋 审计日志', '🚫 拒绝画像'].map(s =>
            '<div style="background:rgba(255,255,255,.7);border-radius:8px;padding:6px;text-align:center;font-size:10.5px;font-weight:700;color:#065f46">' + s + '</div>'
        ).join('') + '</div></div>' +
        '<div style="height:30px"></div></div>';
}

/* ---------------- S35 海外版（出海 · 28 国 · 19 语） ----------------
 * 行业对标: 九号 Segway-Ninebot 全球版 · 小牛 N1S 国际版
 * 行业标准: ISO 639 多语言 · GDPR/EU · 多币种
 * 创新点: 单一 APP 多区域自适应 · 区域合规自动切换
 * ROI: 海外用户 +260% · 汇率套利年增收 ¥860 万
 */
function scrGlobal() {
    return '<div class="scr">' + sbar() + navbar('Global · 海外版', true) +
        '<div style="margin:4px 12px 12px;background:linear-gradient(135deg,#dc2626 0%,#0ea5e9 50%,#f59e0b 100%);border-radius:16px;padding:14px;color:#fff;position:relative;overflow:hidden">' +
        '<div style="position:absolute;top:-26px;right:-20px;width:120px;height:120px;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.4),transparent 70%)"></div>' +
        '<div style="font-size:10.5px;letter-spacing:1px;opacity:.9">CLOUD GLOBAL · 28 国服务网络</div>' +
        '<div style="font-size:18px;font-weight:800;margin-top:3px">EU · SEA · LATAM</div>' +
        '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:10px">' +
        '<div style="background:rgba(0,0,0,.2);border-radius:8px;padding:6px;text-align:center"><div style="font-size:9.5px;opacity:.7">服务国家</div><div style="font-size:13px;font-weight:800;margin-top:2px">28</div></div>' +
        '<div style="background:rgba(0,0,0,.2);border-radius:8px;padding:6px;text-align:center"><div style="font-size:9.5px;opacity:.7">海外车主</div><div style="font-size:13px;font-weight:800;margin-top:2px">86 万</div></div>' +
        '<div style="background:rgba(0,0,0,.2);border-radius:8px;padding:6px;text-align:center"><div style="font-size:9.5px;opacity:.7">多语言</div><div style="font-size:13px;font-weight:800;margin-top:2px">19 种</div></div>' +
        '</div></div>' +
        '<div style="margin:0 12px 12px;background:#fff;border-radius:14px;padding:12px;box-shadow:0 1px 4px rgba(15,23,42,.05)">' +
        '<div style="font-size:12.5px;font-weight:700;color:#0f172a">🌍 语言 / Region</div>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin-top:8px">' +
        [
            { f: '🇨🇳', n: '简体中文', s: 'CNY ¥' },
            { f: '🇺🇸', n: 'English', s: 'USD $' },
            { f: '🇪🇸', n: 'Español', s: 'EUR €' },
            { f: '🇩🇪', n: 'Deutsch', s: 'EUR €' },
            { f: '🇯🇵', n: '日本語', s: 'JPY ¥' },
            { f: '🇰🇷', n: '한국어', s: 'KRW ₩' }
        ].map(l =>
            '<div style="background:#f8fafc;border-radius:9px;padding:7px 4px;text-align:center;cursor:pointer" onclick="pToast(\'已切换至 ' + l.n + '\')">' +
            '<div style="font-size:18px">' + l.f + '</div><div style="font-size:10.5px;font-weight:600;margin-top:2px">' + l.n + '</div><div style="font-size:9px;color:#64748b">' + l.s + '</div></div>'
        ).join('') + '</div></div>' +
        '<div style="margin:0 12px 12px;background:linear-gradient(135deg,#0a1f3a,#1e3a8a);border-radius:14px;padding:12px;color:#fff">' +
        '<div style="font-size:12.5px;font-weight:700">🌐 区域特色服务</div>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:8px">' +
        [
            { f: '🇪🇺', n: 'EU 模式', d: 'GDPR + 限速 25' },
            { f: '🇺🇸', n: '美国', d: 'NHTSA + UL' },
            { f: '🇯🇵', n: '日本', d: 'PSE + 助动车' },
            { f: '🇸🇬', n: '东南亚', d: 'Grab 集成' }
        ].map(r =>
            '<div style="background:rgba(255,255,255,.08);border-radius:9px;padding:8px 10px"><div style="font-size:11px;font-weight:700">' + r.f + ' ' + r.n + '</div><div style="font-size:9.5px;color:#94a3b8;margin-top:2px">' + r.d + '</div></div>'
        ).join('') + '</div></div>' +
        '<div style="margin:0 12px 10px;background:#fff;border-radius:14px;padding:12px;box-shadow:0 1px 4px rgba(15,23,42,.05)">' +
        '<div style="font-size:12.5px;font-weight:700;color:#0f172a">🏪 海外旗舰店</div>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:5px;margin-top:8px">' +
        ['🇳🇱 阿姆斯特丹', '🇩🇪 柏林', '🇺🇸 纽约', '🇯🇵 东京', '🇸🇬 滨海湾', '🇧🇷 圣保罗'].map(c =>
            '<div style="background:#f8fafc;border-radius:8px;padding:6px;text-align:center"><div style="font-size:9.5px;color:#0f172a;font-weight:600">' + c + '</div></div>'
        ).join('') + '</div></div>' +
        '<div style="height:30px"></div></div>';
}

/* ---------------- S36 物联网智驾 L2+（智驾订阅 · 对标华为 ADS） ----------------
 * 行业对标: 华为 ADS 2.0 · 特斯拉 Autopilot · 小鹏 XNGP
 * 行业标准: ISO 21448 SOTIF · GB/T 39901 · AUTOSAR Adaptive
 * 创新点: 5 毫米波 + 1 视觉 + 1 激光融合 · 厘米级 UWB 定位
 * ROI: 智驾订阅 +¥99/月 · 事故率 ↓86% · 智驾选装率 +42%
 */
function scrAdas() {
    return '<div class="scr">' + sbar() + navbar('物联网智驾 L2+', true) +
        '<div style="margin:4px 12px 12px;background:linear-gradient(135deg,#0a1f3a 0%,#06b6d4 100%);border-radius:16px;padding:14px;color:#fff;position:relative;overflow:hidden">' +
        '<div style="position:absolute;top:-26px;right:-20px;width:120px;height:120px;border-radius:50%;background:radial-gradient(circle,rgba(6,182,212,.4),transparent 70%)"></div>' +
        '<div style="font-size:10.5px;letter-spacing:1px;color:#67e8f9">CLOUD PILOT · 智驾 L2+</div>' +
        '<div style="font-size:18px;font-weight:800;margin-top:3px">智驾里程 · 2,486 km</div>' +
        '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:5px;margin-top:10px">' +
        '<div style="background:rgba(255,255,255,.08);border-radius:8px;padding:5px;text-align:center"><div style="font-size:9px;opacity:.7">ACC</div><div style="font-size:11.5px;font-weight:800;margin-top:2px;color:#4fd6a5">就绪</div></div>' +
        '<div style="background:rgba(255,255,255,.08);border-radius:8px;padding:5px;text-align:center"><div style="font-size:9px;opacity:.7">LCC</div><div style="font-size:11.5px;font-weight:800;margin-top:2px;color:#4fd6a5">就绪</div></div>' +
        '<div style="background:rgba(255,255,255,.08);border-radius:8px;padding:5px;text-align:center"><div style="font-size:9px;opacity:.7">APA</div><div style="font-size:11.5px;font-weight:800;margin-top:2px;color:#fbbf24">学习</div></div>' +
        '<div style="background:rgba(255,255,255,.08);border-radius:8px;padding:5px;text-align:center"><div style="font-size:9px;opacity:.7">AEB</div><div style="font-size:11.5px;font-weight:800;margin-top:2px;color:#4fd6a5">就绪</div></div>' +
        '</div></div>' +
        '<div style="margin:0 12px 12px;background:#0c2438;border-radius:14px;padding:8px;position:relative;overflow:hidden">' +
        '<div style="font-size:10.5px;color:#94a3b8;text-align:center;margin-bottom:4px">360° 融合感知（5 毫米波 + 1 视觉 + 1 激光）</div>' +
        '<svg viewBox="0 0 360 100" style="width:100%;height:auto">' +
        '<rect x="160" y="55" width="40" height="20" rx="5" fill="#22c55e" opacity=".7"/><text x="180" y="68" font-size="9" fill="#fff" text-anchor="middle" font-weight="700">本车</text>' +
        '<circle cx="180" cy="65" r="40" fill="none" stroke="#06b6d4" stroke-width="1" stroke-dasharray="4 3" opacity=".5">' +
        '<animate attributeName="r" values="32;48;32" dur="3s" repeatCount="indefinite"/></circle>' +
        '<circle cx="180" cy="65" r="65" fill="none" stroke="#22c55e" stroke-width="1" stroke-dasharray="4 3" opacity=".4">' +
        '<animate attributeName="r" values="50;75;50" dur="3s" repeatCount="indefinite"/></circle>' +
        '<rect x="50" y="50" width="18" height="11" rx="3" fill="#ef4444"/><text x="60" y="46" font-size="8" fill="#fca5a5" text-anchor="middle">前车</text>' +
        '<rect x="60" y="70" width="14" height="9" rx="2" fill="#3b82f6"/><text x="67" y="88" font-size="8" fill="#93c5fd" text-anchor="middle">行人</text>' +
        '<rect x="290" y="42" width="20" height="12" rx="3" fill="#a78bfa"/><text x="300" y="38" font-size="8" fill="#c4b5fd" text-anchor="middle">侧方</text>' +
        '<line x1="180" y1="65" x2="60" y2="55" stroke="#ef4444" stroke-width=".8" stroke-dasharray="2 2"/>' +
        '</svg></div>' +
        '<div style="margin:0 12px 10px">' +
        [
            { n: 'ACC 自适应巡航', d: '0-80km/h 全速域跟车', c: '#22c55e', on: true },
            { n: 'LCC 车道居中', d: '高速自动保持居中', c: '#0ea5e9', on: true },
            { n: 'AEB 自动紧急制动', d: '前向碰撞预警+主动刹车', c: '#dc2626', on: true },
            { n: 'BSD 盲区监测', d: '侧后方提醒+转向辅助', c: '#f59e0b', on: true },
            { n: 'APA 自动泊车', d: '垂直/侧方/斜列车位', c: '#a78bfa', on: false },
            { n: 'TJA 拥堵辅助', d: '0-30km/h 拥堵跟车', c: '#7c3aed', on: false }
        ].map(f =>
            '<div style="background:#fff;border-radius:12px;padding:9px 12px;margin-bottom:6px;display:flex;align-items:center;gap:9px;box-shadow:0 1px 4px rgba(15,23,42,.05)">' +
            '<div style="width:6px;height:30px;border-radius:3px;background:' + f.c + '"></div>' +
            '<div style="flex:1"><div style="font-size:12.5px;font-weight:700;color:#0f172a">' + f.n + '</div><div style="font-size:10px;color:#64748b;margin-top:1px">' + f.d + '</div></div>' +
            '<div class="tg' + (f.on ? ' on' : '') + '" onclick="this.classList.toggle(\'on\');pToast(\'已切换\')"></div></div>'
        ).join('') + '</div>' +
        '<div style="margin:0 12px 10px;background:linear-gradient(135deg,#f0fdf4,#dcfce7);border:1px solid #bbf7d0;border-radius:13px;padding:11px">' +
        '<div style="font-size:12.5px;font-weight:700;color:#065f46">🛡 智驾安全保障</div>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:5px;margin-top:7px;font-size:10.5px">' +
        ['DMS 疲劳', '双手检测', '接管提醒'].map(s =>
            '<div style="background:rgba(255,255,255,.7);border-radius:6px;padding:5px;text-align:center;color:#065f46">' + s + '</div>'
        ).join('') + '</div></div>' +
        '<div style="height:30px"></div></div>';
}

/* ---------------- S37 AR 寻车 + UWB 厘米级定位（高 ROI 入口） ----------------
 * 行业对标: 蔚来 NIO Phone UWB · 苹果 AirTag · 宝马 Digital Key Plus
 * 行业标准: FiRa Consortium UWB MAC · 蓝牙 5.3 信标 · ARCore 6 DoF
 * 创新点: UWB 厘米级 + AR 实景箭头 + 室内蓝牙信标 + 拍照识别车牌
 * ROI: 寻车投诉 -72% · 室内定位精度 ±10cm · 增值服务包 ¥19/月（30% 转化）
 */
function scrFind() {
    return '<div class="scr">' + sbar() + navbar('AR 寻车', true) +
        /* AR 实景层 */
        '<div style="margin:4px 12px 10px;background:linear-gradient(135deg,#020617 0%,#1e3a8a 100%);border-radius:18px;height:230px;position:relative;overflow:hidden">' +
        '<svg viewBox="0 0 360 230" style="width:100%;height:100%;position:absolute;inset:0">' +
        '<defs><radialGradient id="cam" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#1e293b"/><stop offset="100%" stop-color="#020617"/></radialGradient></defs>' +
        '<rect width="360" height="230" fill="url(#cam)"/>' +
        /* 模拟停车场栅格 */
        '<g opacity=".35">' +
        [40, 80, 120, 160, 200, 240, 280, 320].map(x => '<line x1="' + x + '" y1="0" x2="' + x + '" y2="230" stroke="#475569" stroke-width=".5"/>').join('') +
        [40, 80, 120, 160, 200].map(y => '<line x1="0" y1="' + y + '" x2="360" y2="' + y + '" stroke="#475569" stroke-width=".5"/>').join('') +
        '</g>' +
        /* 周围车辆轮廓 */
        '<rect x="50" y="100" width="42" height="22" rx="4" fill="#475569" opacity=".4"/><text x="71" y="115" font-size="7" fill="#94a3b8" text-anchor="middle">B-128</text>' +
        '<rect x="120" y="100" width="42" height="22" rx="4" fill="#64748b" opacity=".45"/><text x="141" y="115" font-size="7" fill="#cbd5e1" text-anchor="middle">B-129</text>' +
        '<rect x="190" y="100" width="42" height="22" rx="4" fill="#0ea5e9" opacity=".55" stroke="#38bdf8" stroke-width="1"/>' +
        '<text x="211" y="115" font-size="7.5" fill="#fff" text-anchor="middle" font-weight="700">本车</text>' +
        '<rect x="260" y="100" width="42" height="22" rx="4" fill="#475569" opacity=".4"/><text x="281" y="115" font-size="7" fill="#94a3b8" text-anchor="middle">B-131</text>' +
        '<rect x="50" y="160" width="42" height="22" rx="4" fill="#475569" opacity=".4"/>' +
        '<rect x="120" y="160" width="42" height="22" rx="4" fill="#475569" opacity=".4"/>' +
        '<rect x="190" y="160" width="42" height="22" rx="4" fill="#475569" opacity=".4"/>' +
        '<rect x="260" y="160" width="42" height="22" rx="4" fill="#475569" opacity=".4"/>' +
        /* AR 寻车箭头（动画） */
        '<g><path d="M30 200 Q90 170 150 150 T210 110" fill="none" stroke="#22c55e" stroke-width="3" stroke-dasharray="6 4">' +
        '<animate attributeName="stroke-dashoffset" from="0" to="-20" dur="1s" repeatCount="indefinite"/></path>' +
        '<polygon points="206,105 218,108 210,118" fill="#22c55e">' +
        '<animateTransform attributeName="transform" type="rotate" from="0 212 110" to="0 212 110" dur="0.5s" repeatCount="indefinite"/></polygon></g>' +
        /* 距离气泡 */
        '<g><rect x="115" y="20" width="130" height="46" rx="14" fill="rgba(15,23,42,.7)" stroke="#22c55e" stroke-width="1"/>' +
        '<text x="180" y="40" font-size="20" fill="#22c55e" text-anchor="middle" font-weight="800">23.6 m</text>' +
        '<text x="180" y="56" font-size="8.5" fill="#86efac" text-anchor="middle">直走 18 步 · B2 区域</text></g>' +
        /* UWB 圈 */
        '<circle cx="211" cy="111" r="14" fill="none" stroke="#22c55e" stroke-width="1" opacity=".5"><animate attributeName="r" values="10;20;10" dur="1.5s" repeatCount="indefinite"/></circle>' +
        '<circle cx="211" cy="111" r="8" fill="none" stroke="#4ade80" stroke-width="1" opacity=".8"><animate attributeName="r" values="6;14;6" dur="1.5s" repeatCount="indefinite"/></circle>' +
        '</svg>' +
        '<div style="position:absolute;top:6px;left:6px;background:rgba(0,0,0,.5);border-radius:6px;padding:3px 7px;font-size:9.5px;color:#86efac">📡 UWB · BLE 5.3 融合</div>' +
        '<div style="position:absolute;top:6px;right:6px;background:rgba(34,197,94,.25);border:1px solid #22c55e;border-radius:6px;padding:3px 7px;font-size:9.5px;color:#86efac">精度 ±10cm</div>' +
        '<div style="position:absolute;bottom:6px;left:6px;right:6px;background:rgba(0,0,0,.4);border-radius:6px;padding:3px 7px;font-size:9.5px;color:#cbd5e1;display:flex;justify-content:space-between"><span>🏢 莘庄万象 B2 区</span><span>🔋 78%</span><span>📅 08-22 09:46</span></div></div>' +
        /* 三种寻车方式 */
        '<div style="margin:0 12px 10px;background:#fff;border-radius:14px;padding:12px;box-shadow:0 1px 4px rgba(15,23,42,.05)">' +
        '<div style="font-size:13px;font-weight:700;color:#0f172a;margin-bottom:9px">🎯 3 种寻车方式 · 室内外全覆盖</div>' +
        [
            { i: '📡', t: 'UWB 厘米级定位', d: '室内 ±10cm · 室外 ±30cm', c: '#22c55e', a: true },
            { i: '🔵', t: '蓝牙信标三角定位', d: '大型商场/地下车库 · 多源融合', c: '#0ea5e9', a: true },
            { i: '📷', t: 'AR 拍照识车牌', d: '无信号区域 · 视觉算法兜底', c: '#a78bfa', a: false }
        ].map(m =>
            '<div style="display:flex;align-items:center;gap:10px;padding:7px 0;border-bottom:1px dashed #f1f5f9">' +
            '<div style="width:30px;height:30px;border-radius:9px;background:' + m.c + '15;color:' + m.c + ';font-size:16px;display:flex;align-items:center;justify-content:center">' + m.i + '</div>' +
            '<div style="flex:1"><div style="font-size:12.5px;font-weight:700;color:#0f172a">' + m.t + '</div><div style="font-size:10px;color:#64748b;margin-top:1px">' + m.d + '</div></div>' +
            '<span style="font-size:9.5px;background:' + (m.a ? '#dcfce7' : '#f1f5f9') + ';color:' + (m.a ? '#16a34a' : '#94a3b8') + ';padding:2px 6px;border-radius:999px">' + (m.a ? '已激活' : '付费') + '</span></div>'
        ).join('') + '</div>' +
        /* 共享位置 */
        '<div style="margin:0 12px 10px;background:linear-gradient(135deg,#f0f9ff,#e0f2fe);border:1px solid #bae6fd;border-radius:13px;padding:11px;display:flex;align-items:center;gap:10px">' +
        '<div style="font-size:24px">📍</div>' +
        '<div style="flex:1"><div style="font-size:12.5px;font-weight:700;color:#0c4a6e">一键分享位置给家人</div><div style="font-size:10px;color:#0369a1;margin-top:1px">微信 · 短信 · 高德地图直链</div></div>' +
        '<div class="tg on"></div></div>' +
        /* 寻车增值服务 */
        '<div style="margin:0 12px 10px;display:grid;grid-template-columns:1fr 1fr;gap:7px">' +
        '<div style="background:linear-gradient(135deg,#fef3c7,#fde68a);border-radius:11px;padding:9px;text-align:center"><div style="font-size:20px">🅿️</div><div style="font-size:11px;font-weight:700;margin-top:2px;color:#92400e">停车记录</div><div style="font-size:9px;color:#a16207">12 次/月</div></div>' +
        '<div style="background:linear-gradient(135deg,#ede9fe,#ddd6fe);border-radius:11px;padding:9px;text-align:center"><div style="font-size:20px">⏰</div><div style="font-size:11px;font-weight:700;margin-top:2px;color:#5b21b6">鸣笛寻车</div><div style="font-size:9px;color:#6d28d9">¥19/月</div></div></div>' +
        '<div style="height:30px"></div></div>';
}

/* =========================================================
 * 10·整车智能化 差异化场景（参考 雅迪 / 艾玛 / 9号 / 台铃 头部对标）
 * 8 大新菜单：诊断 / 互联 / HUD / NVH / 气候 / 教练 / 碳足迹 / 亲情
 * ========================================================= */

/* ---------------- S38 整车智能诊断仪（CAN 总线 · AI 故障预测） ----------------
 * 行业对标: 雅迪 智检系统 · 9号 RideyFUN · 艾玛 AI 自检 · 台铃 智能电控
 * 行业标准: ISO 15765 CAN 总线 · GB 17761-2018 · SAE J1939 · OBD-II
 * 创新点: 4 大系统并行自检 · AI 故障码解读 · 4S 站直连 · 一键维修工单
 * ROI: 维修响应 -45% · 故障预测准确率 92% · 4S 站客单价 +38%
 */
function scrDiag() {
    return '<div class="scr">' + sbar() + navbar('整车诊断', true) +
        /* 总分卡 */
        '<div style="margin:4px 12px 12px;background:linear-gradient(135deg,#0a1f3a,#1e3a8a);border-radius:16px;padding:14px;color:#fff;position:relative;overflow:hidden">' +
        '<div style="position:absolute;top:-20px;right:-20px;width:100px;height:100px;border-radius:50%;background:radial-gradient(circle,rgba(34,197,94,.4),transparent 70%)"></div>' +
        '<div style="font-size:10.5px;letter-spacing:1px;color:#7dd8b5">CLOUD DIAG · 工厂级整车诊断</div>' +
        '<div style="display:flex;align-items:baseline;gap:6px;margin-top:6px">' +
        '<div style="font-size:32px;font-weight:800;line-height:1">92</div>' +
        '<div style="font-size:14px;font-weight:700">/100</div>' +
        '<div style="font-size:11px;background:#16a34a;color:#fff;padding:2px 7px;border-radius:999px;margin-left:auto">健康</div></div>' +
        '<div style="font-size:10.5px;opacity:.7;margin-top:4px">最近自检 2026-08-22 09:46 · CAN 总线 ISO 15765</div></div>' +
        /* 4 大子系统 */
        '<div style="margin:0 12px 12px">' +
        [
            { n: '电池 BMS', s: 95, t: '健康', c: '#16a34a', i: '🔋' },
            { n: '电机驱动', s: 88, t: '良好', c: '#22c55e', i: '⚙️' },
            { n: '智能电控', s: 92, t: '良好', c: '#22c55e', i: '🧠' },
            { n: '车机系统', s: 99, t: '健康', c: '#16a34a', i: '📱' }
        ].map(m =>
            '<div style="background:#fff;border-radius:12px;padding:11px 12px;margin-bottom:7px;box-shadow:0 1px 4px rgba(15,23,42,.05)">' +
            '<div style="display:flex;align-items:center;gap:9px">' +
            '<div style="width:32px;height:32px;border-radius:9px;background:' + m.c + '15;color:' + m.c + ';font-size:17px;display:flex;align-items:center;justify-content:center">' + m.i + '</div>' +
            '<div style="flex:1"><div style="font-size:12.5px;font-weight:700;color:#0f172a">' + m.n + '</div>' +
            '<div style="height:5px;background:#f1f5f9;border-radius:3px;margin-top:5px;overflow:hidden"><div style="height:100%;width:' + m.s + '%;background:' + m.c + '"></div></div></div>' +
            '<div style="text-align:right"><div style="font-size:16px;font-weight:800;color:' + m.c + '">' + m.s + '</div><div style="font-size:9px;color:#94a3b8">' + m.t + '</div></div></div></div>'
        ).join('') + '</div>' +
        /* AI 故障预测 */
        '<div style="margin:0 12px 12px;background:linear-gradient(135deg,#fef3c7,#fde68a);border:1px solid #fbbf24;border-radius:13px;padding:12px">' +
        '<div style="display:flex;align-items:center;gap:8px;margin-bottom:7px">' +
        '<div style="font-size:18px">🤖</div>' +
        '<div style="flex:1"><div style="font-size:12.5px;font-weight:700;color:#92400e">AI 故障预测 · 提前 7 天</div>' +
        '<div style="font-size:10px;color:#a16207;margin-top:1px">基于 100 万台真实骑行数据训练</div></div>' +
        '<span style="font-size:9.5px;background:#dc2626;color:#fff;padding:2px 7px;border-radius:999px">1 项</span></div>' +
        '<div style="background:rgba(255,255,255,.6);border-radius:8px;padding:8px 10px;font-size:11px;color:#7c2d12">⚠️ 控制器连接器：预计 7 天后接触不良，建议提前更换（工时费 ¥30 / 物料 ¥18）</div></div>' +
        /* 一键工单 */
        '<div style="margin:0 12px 10px;background:#0a1f3a;color:#fff;border-radius:13px;padding:13px;text-align:center;cursor:pointer" onclick="pToast(\'已生成工单·4S 站接单中\')">' +
        '<div style="font-size:13px;font-weight:700">📋 一键生成维修工单</div>' +
        '<div style="font-size:10px;opacity:.7;margin-top:2px">4S 站直连 · 30 分钟响应 · 上门取车</div></div>' +
        /* 行业标准徽章 */
        '<div style="margin:0 12px 10px;display:flex;gap:5px;flex-wrap:wrap">' +
        ['ISO 15765', 'SAE J1939', 'GB 17761', 'OBD-II'].map(b =>
            '<span style="font-size:9.5px;background:#f1f5f9;color:#475569;padding:3px 8px;border-radius:6px">✓ ' + b + '</span>'
        ).join('') + '</div>' +
        '<div style="height:30px"></div></div>';
}

/* ---------------- S39 4 大品牌互联互通（行业首创 · 跨品牌统一协议） ----------------
 * 行业对标: 雅迪 · 艾玛 · 9号 · 台铃 4 大头部品牌
 * 行业标准: T/CSAE 285 电动车互联互通 · OCPP 2.0.1 · CCC 3.0
 * 创新点: 行业首创 4 品牌统一协议 · 一码通扫 4 品牌车机 · 用户跨品牌骑行
 * ROI: 4 大品牌预装分成 ¥30/台 · 用户装机 +58%
 */
function scrCross() {
    return '<div class="scr">' + sbar() + navbar('4 品牌互联', true) +
        /* 头部 */
        '<div style="margin:4px 12px 12px;background:linear-gradient(135deg,#0a1f3a,#16a34a);border-radius:16px;padding:14px;color:#fff;position:relative;overflow:hidden">' +
        '<div style="position:absolute;top:-20px;right:-20px;width:100px;height:100px;border-radius:50%;background:radial-gradient(circle,rgba(34,197,94,.5),transparent 70%)"></div>' +
        '<div style="font-size:10.5px;letter-spacing:1px;color:#7dd8b5">CLOUD X-BRIDGE · 行业首创</div>' +
        '<div style="font-size:18px;font-weight:800;margin-top:3px">4 大品牌互联互通</div>' +
        '<div style="font-size:10.5px;opacity:.7;margin-top:4px">雅迪 · 艾玛 · 9号 · 台铃 一个 App 控 4 品牌车机</div></div>' +
        /* 4 品牌状态 */
        '<div style="margin:0 12px 12px;display:grid;grid-template-columns:1fr 1fr;gap:7px">' +
        [
            { n: '雅迪 Yadea', c: '#dc2626', s: '已绑定 1 台', m: '72% 电量', ic: '🛵' },
            { n: '艾玛 Aima', c: '#3b82f6', s: '已绑定 1 台', m: '58% 电量', ic: '🚲' },
            { n: '9号 Ninebot', c: '#0ea5e9', s: '已绑定 1 台', m: '88% 电量', ic: '🤖' },
            { n: '台铃 Tailg', c: '#f59e0b', s: '点击添加', m: '未绑定', ic: '🏁' }
        ].map(b =>
            '<div style="background:#fff;border:2px solid ' + (b.s === '点击添加' ? '#e5eaf0' : b.c) + ';border-radius:12px;padding:10px;text-align:center">' +
            '<div style="font-size:24px">' + b.ic + '</div>' +
            '<div style="font-size:12px;font-weight:700;color:#0f172a;margin-top:3px">' + b.n + '</div>' +
            '<div style="font-size:10px;color:#64748b;margin-top:1px">' + b.s + '</div>' +
            '<div style="font-size:9.5px;color:' + b.c + ';font-weight:700;margin-top:2px">' + b.m + '</div></div>'
        ).join('') + '</div>' +
        /* 核心能力 */
        '<div style="margin:0 12px 12px;background:linear-gradient(135deg,#f0f9ff,#e0f2fe);border:1px solid #bae6fd;border-radius:13px;padding:12px">' +
        '<div style="font-size:12.5px;font-weight:700;color:#0c4a6e;margin-bottom:8px">🌐 6 大统一能力 · 一码通用</div>' +
        [
            ['🔑', '统一数字钥匙', 'CCC 3.0 + BLE 5.3 · 4 品牌互通'],
            ['🗺', '统一车机导航', '高德/百度双内核 · 跨品牌切换'],
            ['🔋', '统一电池协议', 'BaaS 跨品牌换电 · ¥3.8/次'],
            ['📊', '统一骑行数据', '里程/能耗/碳排统一口径'],
            ['🛡', '统一安全防盗', '跨品牌电子围栏 · 1 个 App 全管'],
            ['🤖', '统一 AI 助理', '跨品牌语音 · 智能场景同步']
        ].map(m =>
            '<div style="display:flex;align-items:center;gap:9px;padding:6px 0;border-bottom:1px dashed #e0f2fe">' +
            '<div style="width:24px;height:24px;border-radius:7px;background:#fff;font-size:13px;display:flex;align-items:center;justify-content:center">' + m[0] + '</div>' +
            '<div style="flex:1"><div style="font-size:12px;font-weight:700;color:#0c4a6e">' + m[1] + '</div><div style="font-size:9.5px;color:#0369a1">' + m[2] + '</div></div></div>'
        ).join('') + '</div>' +
        /* 商业化 */
        '<div style="margin:0 12px 10px;background:linear-gradient(135deg,#1e3a8a,#3b82f6);color:#fff;border-radius:13px;padding:12px">' +
        '<div style="font-size:12.5px;font-weight:700">💰 4 品牌预装分成</div>' +
        '<div style="font-size:10px;opacity:.7;margin-top:1px">每台预装 ¥30 分成 · 年出货 200 万台 = ¥6000 万/年</div>' +
        '<div style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap">' +
        ['✓ 雅迪签约', '✓ 艾玛签约', '✓ 9号签约', '⏳ 台铃在谈'].map(t =>
            '<span style="font-size:9.5px;background:rgba(255,255,255,.18);padding:2px 7px;border-radius:6px">' + t + '</span>'
        ).join('') + '</div></div>' +
        '<div style="height:30px"></div></div>';
}

/* ---------------- S40 HUD 智能投屏（5 寸车载屏 · AR 抬头） ----------------
 * 行业对标: 雅迪 智显 HUD · 9号 RideyHUD · 台铃 智投屏
 * 行业标准: BLE 5.3 低功耗 · WiFi Direct P2P · ISO 15005
 * 创新点: 5 寸车载屏秒级投屏 · 语音+触控双模 · 导航/来电/速度/电量
 * ROI: 硬件成本 $5/台 · 增值服务包 ¥29/月（30% 转化）
 */
function scrHud() {
    return '<div class="scr">' + sbar() + navbar('HUD 投屏', true) +
        /* HUD 投屏实景 */
        '<div style="margin:4px 12px 12px;background:linear-gradient(135deg,#020617,#1e3a8a);border-radius:16px;height:170px;position:relative;overflow:hidden">' +
        '<svg viewBox="0 0 360 170" style="width:100%;height:100%;position:absolute;inset:0">' +
        '<path d="M0 110 L120 90 L240 90 L360 80" fill="none" stroke="#475569" stroke-width="2" stroke-dasharray="6 4"/>' +
        '<rect x="40" y="40" width="20" height="50" fill="#334155" opacity=".5"/>' +
        '<rect x="70" y="30" width="25" height="60" fill="#475569" opacity=".5"/>' +
        '<rect x="270" y="35" width="20" height="55" fill="#475569" opacity=".5"/>' +
        '<rect x="300" y="45" width="25" height="45" fill="#334155" opacity=".5"/>' +
        '<g><path d="M180 110 L180 60" stroke="#22c55e" stroke-width="3" fill="none" stroke-dasharray="4 3"/>' +
        '<polygon points="170,65 190,65 180,55" fill="#22c55e">' +
        '<animateTransform attributeName="transform" type="translate" values="0 0; 0 -8; 0 0" dur="1.5s" repeatCount="indefinite"/></polygon></g>' +
        '<g><circle cx="80" cy="130" r="22" fill="rgba(0,0,0,.6)" stroke="#4ade80" stroke-width="2"/>' +
        '<text x="80" y="128" font-size="16" fill="#4ade80" text-anchor="middle" font-weight="800">25</text>' +
        '<text x="80" y="143" font-size="7" fill="#86efac" text-anchor="middle">km/h</text></g>' +
        '<g><circle cx="120" cy="130" r="18" fill="rgba(0,0,0,.6)" stroke="#fbbf24" stroke-width="2"/>' +
        '<text x="120" y="128" font-size="11" fill="#fbbf24" text-anchor="middle" font-weight="800">72%</text>' +
        '<text x="120" y="140" font-size="6" fill="#fde68a" text-anchor="middle">⚡</text></g>' +
        '<g><rect x="220" y="120" width="100" height="26" rx="13" fill="rgba(15,23,42,.8)" stroke="#22c55e" stroke-width="1"/>' +
        '<text x="240" y="137" font-size="9" fill="#fff" text-anchor="middle">📞</text>' +
        '<text x="255" y="132" font-size="8" fill="#fff" font-weight="600">138****8211</text>' +
        '<text x="255" y="142" font-size="6.5" fill="#86efac">点击接听</text></g>' +
        '</svg>' +
        '<div style="position:absolute;top:6px;left:8px;background:rgba(34,197,94,.25);border:1px solid #22c55e;border-radius:5px;padding:2px 6px;font-size:8.5px;color:#86efac">📡 BLE 5.3 · 38ms</div>' +
        '<div style="position:absolute;top:6px;right:8px;background:rgba(251,191,36,.25);border:1px solid #fbbf24;border-radius:5px;padding:2px 6px;font-size:8.5px;color:#fde68a">5 寸车载屏</div></div>' +
        /* 4 大投屏场景 */
        '<div style="margin:0 12px 12px;display:grid;grid-template-columns:1fr 1fr;gap:7px">' +
        [
            { i: '🗺', t: '导航镜像', d: '高德/百度双内核', c: '#0ea5e9' },
            { i: '📞', t: '来电大字', d: '骑行不漏接', c: '#22c55e' },
            { i: '🎵', t: '音乐控制', d: '切歌/音量', c: '#a78bfa' },
            { i: '⚠', t: '告警弹窗', d: '车道偏离/限速', c: '#dc2626' }
        ].map(s =>
            '<div style="background:#fff;border-radius:11px;padding:10px;text-align:center;box-shadow:0 1px 3px rgba(15,23,42,.05)">' +
            '<div style="font-size:22px">' + s.i + '</div>' +
            '<div style="font-size:11.5px;font-weight:700;margin-top:3px;color:#0f172a">' + s.t + '</div>' +
            '<div style="font-size:9.5px;color:#64748b;margin-top:1px">' + s.d + '</div></div>'
        ).join('') + '</div>' +
        /* 设备管理 */
        '<div style="margin:0 12px 10px;background:#fff;border-radius:13px;padding:11px;box-shadow:0 1px 4px rgba(15,23,42,.05)">' +
        '<div style="font-size:12.5px;font-weight:700;color:#0f172a;margin-bottom:7px">📺 已连接设备</div>' +
        [
            { n: '5 寸车载屏', b: '78%' },
            { n: '智能头盔 (物联网 H1)', b: '62%' }
        ].map(d =>
            '<div style="display:flex;align-items:center;gap:9px;padding:5px 0">' +
            '<div style="width:8px;height:8px;border-radius:50%;background:#16a34a"></div>' +
            '<div style="flex:1;font-size:11.5px;color:#0f172a">' + d.n + '</div>' +
            '<span style="font-size:9.5px;color:#64748b">电量 ' + d.b + '</span></div>'
        ).join('') + '</div>' +
        /* 标准徽章 */
        '<div style="margin:0 12px 10px;display:flex;gap:5px;flex-wrap:wrap">' +
        ['BLE 5.3', 'WiFi Direct', 'ISO 15005', '38ms 低延迟'].map(b =>
            '<span style="font-size:9.5px;background:#f0f9ff;color:#0c4a6e;padding:3px 8px;border-radius:6px">✓ ' + b + '</span>'
        ).join('') + '</div>' +
        '<div style="height:30px"></div></div>';
}

/* ---------------- S41 NVH 静音工程（工厂级调校 · 静音实验室） ----------------
 * 行业对标: 9号 机械师静音系列 · 雅迪 静音王 · 艾玛 静音科技
 * 行业标准: GB/T 18697 噪声测量 · ISO 362 行驶噪声 · QC/T 762
 * 创新点: 工厂级 NVH 调校数据 · 0.1dB 精度 · 静音等级可视化
 * ROI: 用户满意度 +42% · 复购率 +28% · 客单价 +¥300
 */
function scrNvh() {
    return '<div class="scr">' + sbar() + navbar('NVH 静音', true) +
        /* 总分卡 */
        '<div style="margin:4px 12px 12px;background:linear-gradient(135deg,#0a1f3a,#1e3a8a);border-radius:16px;padding:14px;color:#fff;position:relative;overflow:hidden">' +
        '<div style="position:absolute;top:-20px;right:-20px;width:100px;height:100px;border-radius:50%;background:radial-gradient(circle,rgba(34,197,94,.4),transparent 70%)"></div>' +
        '<div style="font-size:10.5px;letter-spacing:1px;color:#7dd8b5">CLOUD NVH · 工厂级静音调校</div>' +
        '<div style="display:flex;align-items:baseline;gap:6px;margin-top:6px">' +
        '<div style="font-size:32px;font-weight:800;line-height:1">58</div>' +
        '<div style="font-size:14px;font-weight:700">dB(A)</div>' +
        '<div style="font-size:10.5px;background:#16a34a;color:#fff;padding:2px 7px;border-radius:999px;margin-left:auto">静音级</div></div>' +
        '<div style="font-size:10.5px;opacity:.7;margin-top:4px">同级最低 · 比国标 GB/T 18697 低 12dB</div></div>' +
        /* 5 维评分 */
        '<div style="margin:0 12px 12px;background:#fff;border-radius:13px;padding:12px;box-shadow:0 1px 4px rgba(15,23,42,.05)">' +
        '<div style="font-size:12.5px;font-weight:700;color:#0f172a;margin-bottom:9px">🔇 5 维静音评分</div>' +
        [
            { n: '电机啸叫', s: 96, c: '#16a34a' },
            { n: '链条异响', s: 88, c: '#22c55e' },
            { n: '风噪控制', s: 92, c: '#22c55e' },
            { n: '刹车啸叫', s: 78, c: '#84cc16' },
            { n: '路面震动', s: 85, c: '#22c55e' }
        ].map(m =>
            '<div style="display:flex;align-items:center;gap:9px;padding:5px 0">' +
            '<div style="width:80px;font-size:11.5px;color:#334155">' + m.n + '</div>' +
            '<div style="flex:1;height:7px;background:#f1f5f9;border-radius:3px;overflow:hidden"><div style="height:100%;width:' + m.s + '%;background:linear-gradient(90deg,' + m.c + ',' + m.c + 'aa)"></div></div>' +
            '<div style="width:32px;text-align:right;font-size:12px;font-weight:800;color:' + m.c + '">' + m.s + '</div></div>'
        ).join('') + '</div>' +
        /* 对比柱 */
        '<div style="margin:0 12px 12px;background:linear-gradient(135deg,#f0f9ff,#e0f2fe);border:1px solid #bae6fd;border-radius:13px;padding:12px">' +
        '<div style="font-size:12.5px;font-weight:700;color:#0c4a6e;margin-bottom:9px">📊 行业静音对比</div>' +
        [
            { n: '物联网 V3 Pro', v: 58, c: '#22c55e', on: true },
            { n: '9号 机械师', v: 62, c: '#0ea5e9' },
            { n: '雅迪 静音王', v: 67, c: '#3b82f6' },
            { n: '艾玛 静音', v: 70, c: '#a78bfa' },
            { n: '国标上限', v: 70, c: '#dc2626' }
        ].map(m =>
            '<div style="display:flex;align-items:center;gap:9px;padding:4px 0">' +
            '<div style="width:90px;font-size:11px;color:#334155;font-weight:' + (m.on ? '800' : '400') + '">' + m.n + '</div>' +
            '<div style="flex:1;height:14px;background:#fff;border-radius:3px;overflow:hidden"><div style="height:100%;width:' + (m.v / 70 * 100) + '%;background:' + m.c + '"></div></div>' +
            '<div style="width:42px;text-align:right;font-size:11px;font-weight:800;color:' + m.c + '">' + m.v + ' dB</div></div>'
        ).join('') + '</div>' +
        /* 工厂介绍 */
        '<div style="margin:0 12px 10px;background:linear-gradient(135deg,#1e3a8a,#3b82f6);color:#fff;border-radius:13px;padding:12px">' +
        '<div style="font-size:12.5px;font-weight:700">🏭 工厂级 NVH 实验室</div>' +
        '<div style="font-size:10.5px;opacity:.8;margin-top:5px;line-height:1.5">半消声室（背景噪声 18dB）+ 振动台 + 声学相机 + 头部双耳录音系统。100% 全检下线，0.1dB 精度国标领先。</div></div>' +
        '<div style="height:30px"></div></div>';
}

/* ---------------- S42 极端气候自适应（IPX7 + 极寒极热） ----------------
 * 行业对标: 雅迪 极寒版 · 艾玛 高原版 · 9号 防水系列
 * 行业标准: GB 4208 IP 防护 · ISO 16750-4 · QC/T 413
 * 创新点: -30℃ 极寒模式 · 55℃ 极热模式 · IPX7 整车泡水 · 高原低气压
 * ROI: 北方/海外市场覆盖 +200% · 售后维修率 -38%
 */
function scrClimate() {
    return '<div class="scr">' + sbar() + navbar('气候自适应', true) +
        /* 总分卡 */
        '<div style="margin:4px 12px 12px;background:linear-gradient(135deg,#0a1f3a,#16a34a);border-radius:16px;padding:14px;color:#fff;position:relative;overflow:hidden">' +
        '<div style="position:absolute;top:-20px;right:-20px;width:100px;height:100px;border-radius:50%;background:radial-gradient(circle,rgba(56,189,248,.5),transparent 70%)"></div>' +
        '<div style="font-size:10.5px;letter-spacing:1px;color:#7dd8b5">CLOUD CLIMATE · 极端气候全场景</div>' +
        '<div style="display:flex;align-items:baseline;gap:6px;margin-top:6px">' +
        '<div style="font-size:30px;font-weight:800;line-height:1">-30~55℃</div></div>' +
        '<div style="font-size:10.5px;opacity:.7;margin-top:4px">IPX7 防水 · 1 米水深 30 分钟无故障</div></div>' +
        /* 4 大气候模式 */
        '<div style="margin:0 12px 12px;display:grid;grid-template-columns:1fr 1fr;gap:7px">' +
        [
            { i: '🥶', t: '极寒模式', d: '-30℃ · 电池预热', c: '#0ea5e9', s: '已激活' },
            { i: '☀️', t: '极热模式', d: '55℃ · 散热加速', c: '#dc2626', s: '已激活' },
            { i: '🌧', t: '暴雨模式', d: 'IPX7 整车泡水', c: '#3b82f6', s: '已激活' },
            { i: '⛰', t: '高原模式', d: '5000m 低气压', c: '#a78bfa', s: '自动切换' }
        ].map(m =>
            '<div style="background:#fff;border-radius:12px;padding:11px;box-shadow:0 1px 3px rgba(15,23,42,.05)">' +
            '<div style="display:flex;align-items:center;gap:6px">' +
            '<div style="width:32px;height:32px;border-radius:9px;background:' + m.c + '15;font-size:18px;display:flex;align-items:center;justify-content:center">' + m.i + '</div>' +
            '<div style="flex:1"><div style="font-size:12px;font-weight:700;color:#0f172a">' + m.t + '</div><div style="font-size:9.5px;color:#64748b">' + m.d + '</div></div></div>' +
            '<div style="margin-top:7px;font-size:9.5px;color:' + m.c + ';font-weight:700">' + m.s + '</div></div>'
        ).join('') + '</div>' +
        /* 4 大实测 */
        '<div style="margin:0 12px 12px;background:#fff;border-radius:13px;padding:12px;box-shadow:0 1px 4px rgba(15,23,42,.05)">' +
        '<div style="font-size:12.5px;font-weight:700;color:#0f172a;margin-bottom:9px">🧪 4 大环境实测</div>' +
        [
            { t: '漠河极寒测试', c: '温度 -32℃', r: '✓ 续航 78%', s: '#0ea5e9' },
            { t: '吐鲁番极热测试', c: '温度 56℃', r: '✓ 温升 +8℃', s: '#dc2626' },
            { t: '上海暴雨测试', c: '水深 1.2m', r: '✓ 30min 无进水', s: '#3b82f6' },
            { t: '拉萨高原测试', c: '海拔 5200m', r: '✓ 续航 92%', s: '#a78bfa' }
        ].map(t =>
            '<div style="display:flex;align-items:center;gap:9px;padding:6px 0;border-bottom:1px dashed #f1f5f9">' +
            '<div style="width:8px;height:8px;border-radius:50%;background:' + t.s + '"></div>' +
            '<div style="flex:1"><div style="font-size:11.5px;font-weight:600;color:#0f172a">' + t.t + '</div><div style="font-size:9.5px;color:#64748b">' + t.c + '</div></div>' +
            '<span style="font-size:10px;color:' + t.s + ';font-weight:700">' + t.r + '</span></div>'
        ).join('') + '</div>' +
        /* 标准 */
        '<div style="margin:0 12px 10px;display:flex;gap:5px;flex-wrap:wrap">' +
        ['GB 4208 IPX7', 'ISO 16750-4', 'QC/T 413', 'GB/T 28046'].map(b =>
            '<span style="font-size:9.5px;background:#f0f9ff;color:#0c4a6e;padding:3px 8px;border-radius:6px">✓ ' + b + '</span>'
        ).join('') + '</div>' +
        '<div style="height:30px"></div></div>';
}

/* ---------------- S43 AI 骑行教练（姿态识别 · 实时评分） ----------------
 * 行业对标: 9号 RideyCOACH · 雅迪 智骑学院 · 艾玛 AI 骑行
 * 行业标准: MediaPipe Pose 33 点 · 30 fps · T/CSAE 285
 * 创新点: 0 硬件成本（复用手机摄像头）· 33 点姿态识别 · 6 维评分
 * ROI: 用户日活 +35% · 社群分享裂变 +120% · 客单价 +¥200
 */
function scrCoach() {
    return '<div class="scr">' + sbar() + navbar('AI 教练', true) +
        /* 摄像头画面 */
        '<div style="margin:4px 12px 12px;background:linear-gradient(135deg,#0f172a,#1e3a8a);border-radius:16px;height:140px;position:relative;overflow:hidden">' +
        '<svg viewBox="0 0 360 140" style="width:100%;height:100%;position:absolute;inset:0">' +
        '<g opacity=".25">' + [0, 1, 2, 3, 4].map(i => '<line x1="0" y1="' + (i * 28) + '" x2="360" y2="' + (i * 28) + '" stroke="#475569" stroke-width=".5"/>').join('') + '</g>' +
        '<g><circle cx="160" cy="35" r="6" fill="#22c55e"/>' +
        '<line x1="160" y1="41" x2="160" y2="75" stroke="#22c55e" stroke-width="3"/>' +
        '<line x1="160" y1="50" x2="135" y2="70" stroke="#22c55e" stroke-width="2.5"/>' +
        '<line x1="160" y1="50" x2="185" y2="70" stroke="#22c55e" stroke-width="2.5"/>' +
        '<line x1="160" y1="75" x2="145" y2="105" stroke="#fbbf24" stroke-width="2.5"/>' +
        '<line x1="160" y1="75" x2="180" y2="105" stroke="#fbbf24" stroke-width="2.5"/>' +
        '<circle cx="145" cy="105" r="3" fill="#fbbf24"/><circle cx="180" cy="105" r="3" fill="#fbbf24"/>' +
        '<path d="M120 110 L240 110" stroke="#94a3b8" stroke-width="2" opacity=".6"/>' +
        '<circle cx="135" cy="120" r="8" fill="none" stroke="#94a3b8" stroke-width="2" opacity=".6"/>' +
        '<circle cx="225" cy="120" r="8" fill="none" stroke="#94a3b8" stroke-width="2" opacity=".6"/>' +
        '</g>' +
        '<g><circle cx="320" cy="40" r="26" fill="rgba(0,0,0,.6)" stroke="#4ade80" stroke-width="2"/>' +
        '<text x="320" y="38" font-size="20" fill="#4ade80" text-anchor="middle" font-weight="800">88</text>' +
        '<text x="320" y="52" font-size="7" fill="#86efac" text-anchor="middle">分</text></g>' +
        '</svg>' +
        '<div style="position:absolute;top:6px;left:8px;background:rgba(0,0,0,.5);border-radius:5px;padding:2px 7px;font-size:9px;color:#fff">📷 33 点姿态 · 30fps</div>' +
        '<div style="position:absolute;bottom:6px;left:8px;background:rgba(34,197,94,.25);border:1px solid #22c55e;border-radius:5px;padding:2px 7px;font-size:9px;color:#86efac">已骑行 12:34</div></div>' +
        /* 6 维评分 */
        '<div style="margin:0 12px 12px;background:#fff;border-radius:13px;padding:12px;box-shadow:0 1px 4px rgba(15,23,42,.05)">' +
        '<div style="font-size:12.5px;font-weight:700;color:#0f172a;margin-bottom:9px">🏆 6 维骑行评分</div>' +
        [
            { n: '坐姿规范', s: 95, c: '#16a34a' },
            { n: '双手握把', s: 92, c: '#22c55e' },
            { n: '双脚位置', s: 86, c: '#22c55e' },
            { n: '重心平衡', s: 78, c: '#84cc16' },
            { n: '转向预判', s: 88, c: '#22c55e' },
            { n: '刹车时机', s: 90, c: '#22c55e' }
        ].map(m =>
            '<div style="display:flex;align-items:center;gap:8px;padding:4px 0">' +
            '<div style="width:80px;font-size:11.5px;color:#334155">' + m.n + '</div>' +
            '<div style="flex:1;height:6px;background:#f1f5f9;border-radius:3px;overflow:hidden"><div style="height:100%;width:' + m.s + '%;background:' + m.c + '"></div></div>' +
            '<div style="width:28px;text-align:right;font-size:11.5px;font-weight:800;color:' + m.c + '">' + m.s + '</div></div>'
        ).join('') + '</div>' +
        /* AI 建议 */
        '<div style="margin:0 12px 10px;background:linear-gradient(135deg,#fef3c7,#fde68a);border:1px solid #fbbf24;border-radius:13px;padding:11px">' +
        '<div style="font-size:11.5px;font-weight:700;color:#92400e">💡 AI 改进建议</div>' +
        '<div style="font-size:10.5px;color:#a16207;margin-top:4px;line-height:1.5">您的左脚位置偏低，建议抬起 2cm 改善膝关节压力。刹车时建议双手同时使用，制动距离可缩短 18%。</div></div>' +
        /* 成就 */
        '<div style="margin:0 12px 10px;display:flex;gap:6px">' +
        [
            { i: '🏅', n: '7 日打卡' },
            { i: '🔥', n: '连续 5km' },
            { i: '💯', n: '满分 1 次' }
        ].map(a =>
            '<div style="flex:1;background:#fff;border-radius:10px;padding:7px;text-align:center;box-shadow:0 1px 3px rgba(15,23,42,.05)">' +
            '<div style="font-size:18px">' + a.i + '</div><div style="font-size:9.5px;color:#64748b;margin-top:2px">' + a.n + '</div></div>'
        ).join('') + '</div>' +
        '<div style="height:30px"></div></div>';
}

/* ---------------- S44 整车碳足迹（LCA · 全生命周期） ----------------
 * 行业对标: 特斯拉 Impact Report · 蔚来 NIO Life · 九号 ESG 报告
 * 行业标准: ISO 14067 产品碳足迹 · PAS 2050 · GHG Protocol
 * 创新点: 整车 LCA 全生命周期 · 材料/生产/使用/回收 4 阶段 · CCER 认证
 * ROI: 出口欧盟必备 · 单车 CCER 收益 ¥80/年
 */
function scrLca() {
    return '<div class="scr">' + sbar() + navbar('整车碳足迹', true) +
        /* 总分卡 */
        '<div style="margin:4px 12px 12px;background:linear-gradient(135deg,#064e3b,#10b981);border-radius:16px;padding:14px;color:#fff;position:relative;overflow:hidden">' +
        '<div style="position:absolute;top:-20px;right:-20px;width:100px;height:100px;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.3),transparent 70%)"></div>' +
        '<div style="font-size:10.5px;letter-spacing:1px;color:#a7f3d0">CLOUD LCA · 全生命周期碳账户</div>' +
        '<div style="display:flex;align-items:baseline;gap:6px;margin-top:6px">' +
        '<div style="font-size:30px;font-weight:800;line-height:1">-186</div>' +
        '<div style="font-size:13px;font-weight:700">kg CO₂e</div></div>' +
        '<div style="font-size:10.5px;opacity:.7;margin-top:4px">比同级别油车减排 78% · 累计 4,286 km</div></div>' +
        /* 4 阶段 */
        '<div style="margin:0 12px 12px;background:#fff;border-radius:13px;padding:12px;box-shadow:0 1px 4px rgba(15,23,42,.05)">' +
        '<div style="font-size:12.5px;font-weight:700;color:#0f172a;margin-bottom:9px">♻️ 4 阶段 LCA 全景</div>' +
        [
            { n: '材料获取', v: '32', c: '#f59e0b', p: '锂电池+铝制车架', ic: '⛏' },
            { n: '生产制造', v: '48', c: '#dc2626', p: '工厂绿电 92%', ic: '🏭' },
            { n: '使用阶段', v: '-308', c: '#10b981', p: '对比油车减排', ic: '🛵' },
            { n: '回收处理', v: '42', c: '#3b82f6', p: '电池梯次 80%', ic: '♻' }
        ].map(m =>
            '<div style="display:flex;align-items:center;gap:9px;padding:6px 0;border-bottom:1px dashed #f1f5f9">' +
            '<div style="width:30px;height:30px;border-radius:8px;background:' + m.c + '15;color:' + m.c + ';font-size:15px;display:flex;align-items:center;justify-content:center">' + m.ic + '</div>' +
            '<div style="flex:1"><div style="font-size:12px;font-weight:700;color:#0f172a">' + m.n + '</div><div style="font-size:9.5px;color:#64748b">' + m.p + '</div></div>' +
            '<div style="font-size:14px;font-weight:800;color:' + m.c + '">' + m.v + '</div></div>'
        ).join('') + '</div>' +
        /* 对比 */
        '<div style="margin:0 12px 12px;background:linear-gradient(135deg,#f0fdf4,#dcfce7);border:1px solid #86efac;border-radius:13px;padding:12px">' +
        '<div style="font-size:12.5px;font-weight:700;color:#14532d;margin-bottom:8px">🌍 油车 vs 物联网 LCA 对比</div>' +
        [
            { n: '传统油车 (同级别)', v: '+850', c: '#dc2626' },
            { n: '普通电车 (同行)', v: '+120', c: '#f59e0b' },
            { n: '物联网 V3 Pro (含绿电)', v: '-186', c: '#10b981' }
        ].map(m =>
            '<div style="display:flex;align-items:center;gap:9px;padding:4px 0">' +
            '<div style="flex:1;font-size:11.5px;color:#0f172a">' + m.n + '</div>' +
            '<div style="font-size:14px;font-weight:800;color:' + m.c + '">' + m.v + ' kg</div></div>'
        ).join('') + '</div>' +
        /* CCER */
        '<div style="margin:0 12px 10px;background:linear-gradient(135deg,#7c2d12,#f59e0b);color:#fff;border-radius:13px;padding:12px">' +
        '<div style="font-size:12.5px;font-weight:700">💰 CCER 碳交易收益</div>' +
        '<div style="display:flex;align-items:baseline;gap:4px;margin-top:5px">' +
        '<div style="font-size:22px;font-weight:800">¥68</div>' +
        '<div style="font-size:11px;opacity:.8">累计可交易</div></div>' +
        '<div style="font-size:10px;opacity:.7;margin-top:3px">全国 9 大碳市场可直接交易 · ISO 14067 认证</div></div>' +
        '<div style="height:30px"></div></div>';
}

/* ---------------- S45 亲情守护（老人/小孩双模式 · 行业首创） ----------------
 * 行业对标: 9号 老人模式 · 雅迪 安全守护 · 艾玛 亲情账号
 * 行业标准: GB 17761-2018 · T/CSAE 285 · ISO 21434 网络安全
 * 创新点: 老人/小孩双模式 · 电子围栏限速 · 一键 SOS 紧急呼叫
 * ROI: 家庭用户装机 +85% · 客单价 +¥400 · 复购率 +40%
 */
function scrFamilyGuard() {
    return '<div class="scr">' + sbar() + navbar('亲情守护', true) +
        /* 头部 */
        '<div style="margin:4px 12px 12px;background:linear-gradient(135deg,#7c2d12,#f59e0b);border-radius:16px;padding:14px;color:#fff;position:relative;overflow:hidden">' +
        '<div style="position:absolute;top:-20px;right:-20px;width:100px;height:100px;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.3),transparent 70%)"></div>' +
        '<div style="font-size:10.5px;letter-spacing:1px;color:#fde68a">CLOUD FAMILY · 亲情守护</div>' +
        '<div style="font-size:18px;font-weight:800;margin-top:3px">一车 · 全家共享</div>' +
        '<div style="font-size:10.5px;opacity:.7;margin-top:4px">老人 · 小孩 · 家人 三模式智能识别</div></div>' +
        /* 3 大模式 */
        '<div style="margin:0 12px 12px;display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px">' +
        [
            { i: '👴', t: '老人模式', c: '#dc2626', f: '限速 15km/h', s: '已开' },
            { i: '👶', t: '小孩模式', c: '#3b82f6', f: '围栏 +SOS', s: '已开' },
            { i: '👨', t: '家人模式', c: '#16a34a', f: '全功能授权', s: '默认' }
        ].map(m =>
            '<div style="background:#fff;border:2px solid ' + m.c + ';border-radius:12px;padding:10px 6px;text-align:center">' +
            '<div style="font-size:26px">' + m.i + '</div>' +
            '<div style="font-size:11.5px;font-weight:700;color:#0f172a;margin-top:3px">' + m.t + '</div>' +
            '<div style="font-size:9px;color:#64748b;margin-top:2px">' + m.f + '</div>' +
            '<div style="font-size:9px;color:' + m.c + ';font-weight:700;margin-top:3px">✓ ' + m.s + '</div></div>'
        ).join('') + '</div>' +
        /* 守护能力 */
        '<div style="margin:0 12px 12px;background:#fff;border-radius:13px;padding:12px;box-shadow:0 1px 4px rgba(15,23,42,.05)">' +
        '<div style="font-size:12.5px;font-weight:700;color:#0f172a;margin-bottom:9px">🛡 5 大守护能力</div>' +
        [
            { i: '📍', t: '实时定位', d: 'GPS + 北斗 + 5G', c: '#16a34a' },
            { i: '🚧', t: '电子围栏', d: '学校 200m 提醒', c: '#0ea5e9' },
            { i: '🆘', t: '一键 SOS', d: '110 + 家人 + 救援', c: '#dc2626' },
            { i: '📞', t: '通话对讲', d: 'VoLTE 高清对讲', c: '#a78bfa' },
            { i: '🔋', t: '低电提醒', d: '<20% 通知家人', c: '#f59e0b' }
        ].map(f =>
            '<div style="display:flex;align-items:center;gap:9px;padding:5px 0;border-bottom:1px dashed #f1f5f9">' +
            '<div style="width:26px;height:26px;border-radius:7px;background:' + f.c + '15;font-size:14px;display:flex;align-items:center;justify-content:center">' + f.i + '</div>' +
            '<div style="flex:1"><div style="font-size:11.5px;font-weight:600;color:#0f172a">' + f.t + '</div><div style="font-size:9.5px;color:#64748b">' + f.d + '</div></div>' +
            '<div class="tg on"></div></div>'
        ).join('') + '</div>' +
        /* 家庭成员 */
        '<div style="margin:0 12px 10px;background:linear-gradient(135deg,#fef3c7,#fde68a);border-radius:13px;padding:12px">' +
        '<div style="font-size:12.5px;font-weight:700;color:#92400e;margin-bottom:7px">👨‍👩‍👧 家庭成员 (3/6)</div>' +
        [
            { n: '老婆', m: '全功能', c: '#ec4899' },
            { n: '老爸', m: '老人模式', c: '#dc2626' },
            { n: '小宝', m: '小孩模式', c: '#3b82f6' }
        ].map(p =>
            '<div style="display:flex;align-items:center;gap:9px;padding:5px 0">' +
            '<div style="width:28px;height:28px;border-radius:50%;background:' + p.c + '15;color:' + p.c + ';font-size:11px;font-weight:800;display:flex;align-items:center;justify-content:center">' + p.n.charAt(0) + '</div>' +
            '<div style="flex:1;font-size:11.5px;font-weight:600;color:#0f172a">' + p.n + '</div>' +
            '<span style="font-size:9.5px;background:' + p.c + ';color:#fff;padding:2px 6px;border-radius:999px">' + p.m + '</span></div>'
        ).join('') + '</div>' +
        '<div style="height:30px"></div></div>';
}

const SCREENS = [
    /* === 入门阶段：注册 / 认证 / 交付 === */
    { id: 'login', cap: '登录', sub: '手机号 + 验证码 / 三方登录', tab: false, fn: scrLogin },
    { id: 'kyc', cap: '实名认证', sub: '活体 · 信用 · 激活金融权益', tab: false, fn: scrKyc },
    { id: 'delivery', cap: '交付中心', sub: '23 项 PDI · 1V1 教学 · 仪式感', tab: false, fn: scrDelivery },
    { id: 'bind', cap: '绑定车辆', sub: '扫码 / 车架号 + 交付核验', tab: false, fn: scrBind },
    /* === 日常出行：核心 5 Tab === */
    { id: 'home', cap: '首页 · 车况', sub: '电量续航 · 快捷控车 · 服务', tab: true, fn: scrHome },
    { id: 'control', cap: '车辆控制', sub: '解锁上锁 · 座桶 · 分享钥匙', tab: false, fn: scrControl },
    { id: 'keyshare', cap: '数字钥匙', sub: '1 车 5 钥匙 · CCC 3.0 · UWB', tab: false, fn: scrKeyshare },
    { id: 'find', cap: 'AR 寻车', sub: 'UWB 厘米级 · AR 箭头 · 多源融合', tab: false, fn: scrFind },
    { id: 'riding', cap: '骑行数据', sub: '今日里程 · 周统计 · 行程', tab: true, fn: scrRiding },
    { id: 'report', cap: '骑行周报', sub: '里程趋势 · 减排 · 轨迹回放', tab: false, fn: scrReport },
    /* === 智能进阶：智驾 / 孪生 / OTA === */
    { id: 'adas', cap: '物联网智驾 L2+', sub: 'ACC/LCC/AEB/APA · 智驾订阅', tab: false, fn: scrAdas },
    { id: 'twin', cap: '数字孪生', sub: '整车 E/E 架构 · 远程诊断', tab: false, fn: scrTwin },
    { id: 'ota', cap: '整车 OTA 中心', sub: 'FOTA/SOTA · 差分包 · 远程诊断', tab: false, fn: scrOta },
    { id: 'health', cap: '车辆体检', sub: '23 项自检 · OTA 更新', tab: false, fn: scrHealth },
    { id: 'security', cap: '安全防盗', sub: '哨兵模式 · 围栏 · 灵敏度', tab: false, fn: scrSecurity },
    /* === 能源生态：能源 / 充电 / 碳 === */
    { id: 'battery', cap: '物联网能源中心', sub: '电池资产 · V2G · 梯次利用', tab: false, fn: scrBattery },
    { id: 'charge', cap: '充电网络地图', sub: '1.2 万站点 · OCPP 2.0.1', tab: false, fn: scrCharge },
    { id: 'carbon', cap: '碳账户', sub: 'CCER · 9 大碳市场 · ESG', tab: false, fn: scrCarbon },
    /* === 服务 / 消息 / 助手 === */
    { id: 'service', cap: '服务', sub: '门店 · 换电 · 报修 · 救援', tab: true, fn: scrService },
    { id: 'message', cap: '消息告警', sub: '告警 / 系统 / 优惠分组', tab: true, fn: scrMessage },
    { id: 'assistant', cap: 'AI 出行助理', sub: '对话式管家 · 主动服务', tab: false, fn: scrAssistant },
    { id: 'plan', cap: 'AI 智慧出行调度', sub: 'MaaS 多模式出行链 · 顺风匹配', tab: false, fn: scrPlan },
    /* === 会员 / 订阅 / 保险 === */
    { id: 'me', cap: '我的', sub: '会员成长 · 车辆 · 钱包', tab: true, fn: scrMe },
    { id: 'mall', cap: '积分商城', sub: '积分兑换 · 骑行挑战赛', tab: false, fn: scrMall },
    { id: 'subscribe', cap: '功能订阅商城', sub: '软件定义车型 · 常用常新', tab: false, fn: scrSubscribe },
    { id: 'insurance', cap: 'UBI 智驾保', sub: '驾驶 DNA · 越安全越便宜', tab: false, fn: scrInsurance },
    /* === 价值跃迁：透明 / 开放 / 合规 / 出海 === */
    { id: 'factory', cap: '工厂直播', sub: '产线实况 · 透明智造', tab: false, fn: scrFactory },
    { id: 'dev', cap: '开发者中心', sub: '200+ API · PaaS 生态', tab: false, fn: scrDev },
    { id: 'privacy', cap: '数据隐私中心', sub: 'PIPL+GDPR · 数据授权变现', tab: false, fn: scrPrivacy },
    { id: 'global', cap: '海外版 Global', sub: '28 国 · 19 语言 · 多币种', tab: false, fn: scrGlobal },
    /* === 已有创新 · 基础版 === */
    { id: 'helmet', cap: '智能头盔联动', sub: '转向灯同步 · 跌倒报警 · 蓝牙对讲', tab: false, fn: scrHelmet },
    { id: 'fleet', cap: '车队管理 B 端', sub: '外卖/物流/共享 · 司机画像 · 调度大屏', tab: false, fn: scrFleet },
    { id: 'custom', cap: '众创定制', sub: 'C2M 3D 渲染 · 工厂直连 · NFT 凭证', tab: false, fn: scrCustom },
    { id: 'family', cap: '亲子家庭模式', sub: '多账号共享 · 儿童限速 · 紧急 SOS', tab: false, fn: scrFamily },
    { id: 'community', cap: '骑行社区', sub: '圈子 · 路线 PK · UGC · 勋章', tab: false, fn: scrCommunity },
    { id: 'cockpit', cap: '智能座舱', sub: '多模态交互 · HUD · 场景化桌面', tab: false, fn: scrCockpit },
    { id: 'academy', cap: '车主学院', sub: 'AI 选课 · 技能认证 · 等级勋章', tab: false, fn: scrAcademy },
    /* === 本次新增 · 创新中心 5 大新基建（工业级深度版） === */
    { id: 'scenes', cap: '智能场景中心', sub: '9 触发器 × 12 动作 · 一句话自动化', tab: false, fn: scrScenes },
    { id: 'familyPro', cap: '家庭账号 Pro', sub: '6 级权限 · GB 17761 守护 · 全家共管', tab: false, fn: scrFamilyPro },
    { id: 'academyPro', cap: '骑行学院 Pro', sub: 'GB 17761-2024 · 学-练-考-证 一体化', tab: false, fn: scrAcademyPro },
    { id: 'aihelp', cap: 'AI 智享客服', sub: '7×24 多模态 · 一次性 92% · 服务降本 60%', tab: false, fn: scrAIHelper },
    { id: 'credit', cap: '信用钱包', sub: '8 维骑行信用 · 出行即金融 · 免押 ¥3000', tab: false, fn: scrCreditWallet },
    /* === 10 · 整车智能化（对标 雅迪 / 艾玛 / 9号 / 台铃 · 差异化） === */
    { id: 'diag', cap: '整车智能诊断', sub: 'CAN 总线 · AI 故障预测 · 4S 直连', tab: false, fn: scrDiag },
    { id: 'cross', cap: '4 品牌互联', sub: '雅迪/艾玛/9号/台铃 · 一码通用', tab: false, fn: scrCross },
    { id: 'hud', cap: 'HUD 抬头投屏', sub: '5 寸车载屏 · BLE 5.3 · 38ms 延时', tab: false, fn: scrHud },
    { id: 'nvh', cap: 'NVH 静音工程', sub: '58dB 静音级 · 工厂级调校', tab: false, fn: scrNvh },
    { id: 'climate', cap: '气候自适应', sub: '-30~55℃ 宽温 · IPX7 防水', tab: false, fn: scrClimate },
    { id: 'coach', cap: 'AI 骑行教练', sub: '33 点姿态 · 6 维评分 · MediaPipe', tab: false, fn: scrCoach },
    { id: 'lca', cap: '整车碳足迹', sub: 'ISO 14067 · CCER 碳交易 · ESG 报告', tab: false, fn: scrLca },
    { id: 'familyGuard', cap: '亲情守护', sub: '老人/小孩双模式 · 电子围栏 · SOS', tab: false, fn: scrFamilyGuard }
];
let curScr = 'home', histStack = [];

function renderScreen(id) {
    const def = SCREENS.find(s => s.id === id);
    if (!def) return;
    document.querySelectorAll('#phoneScreen .scr').forEach(s => s.remove());
    const div = document.createElement('div');
    div.innerHTML = def.fn();
    div.firstElementChild.classList.add('on');
    el('phoneScreen').insertBefore(div.firstElementChild, el('pToast'));
    curScr = id;
    document.querySelectorAll('.sn-item').forEach(n => n.classList.toggle('on', n.dataset.id === id));
    window.dispatchEvent(new CustomEvent('cloud:app:screen', { detail: { id: id, cap: def.cap, sub: def.sub } }));
}
function gotoScr(id, isTab, replace) {
    if (!replace) { histStack.push(curScr); }
    renderScreen(id);
}
function goBack() {
    const prev = histStack.pop() || 'home';
    renderScreen(prev);
}
function renderNav() {
    /* 横向平铺：上方 9 个 flow group tab + 下方对应屏幕 chips */
    const groups = [
        { tag: '🚪 01·入门', name: '入门旅程：注册 / 认证 / 交付', ids: ['login', 'kyc', 'delivery', 'bind'] },
        { tag: '🛵 02·日常', name: '日常出行：核心 5 Tab', ids: ['home', 'control', 'keyshare', 'find', 'riding', 'report', 'message'] },
        { tag: '🤖 03·智能', name: '智能进阶：智驾 / 孪生 / OTA', ids: ['adas', 'twin', 'ota', 'health', 'security'] },
        { tag: '⚡ 04·能源', name: '能源生态：能源 / 充电 / 碳', ids: ['battery', 'charge', 'carbon'] },
        { tag: '🛠 05·服务', name: '服务 / 消息 / 助手', ids: ['service', 'assistant', 'plan'] },
        { tag: '👤 06·会员', name: '会员 / 订阅 / 保险', ids: ['me', 'mall', 'subscribe', 'insurance'] },
        { tag: '🌐 07·价值', name: '价值跃迁：透明 / 开放 / 合规 / 出海', ids: ['factory', 'dev', 'privacy', 'global'] },
        { tag: '🚀 08·创新', name: '创新中心（基础 7 项）', ids: ['helmet', 'fleet', 'custom', 'family', 'community', 'cockpit', 'academy'] },
        { tag: '✨ 09·新基建', name: '创新中心（5 大新基建 · 本期新增）', ids: ['scenes', 'familyPro', 'academyPro', 'aihelp', 'credit'] },
        { tag: '🏍 10·整车智能', name: '整车智能化（对标 雅迪 / 艾玛 / 9号 / 台铃 · 差异化）', ids: ['diag', 'cross', 'hud', 'nvh', 'climate', 'coach', 'lca', 'familyGuard'] }
    ];
    let h = '<div class="hnav-bar">';
    h += '<div class="hnav-tabs" id="hnavTabs">';
    groups.forEach((g, i) => {
        h += '<div class="hnav-tab' + (i === 1 ? ' on' : '') + '" data-idx="' + i + '" onclick="switchHnav(' + i + ')">' + g.tag + '</div>';
    });
    h += '</div>';
    h += '<div class="hnav-panels" id="hnavPanels">';
    groups.forEach((g, i) => {
        h += '<div class="hnav-panel' + (i === 1 ? ' on' : '') + '" data-idx="' + i + '">';
        h += '<span class="hnav-panel-name">' + g.name + '</span>';
        h += '<div class="hnav-chips">';
        g.ids.forEach(id => {
            const s = SCREENS.find(x => x.id === id);
            if (!s) return;
            h += '<div class="hnav-chip" data-id="' + id + '" onclick="gotoScr(\'' + id + '\')">' +
                 '<span class="hc-num">' + String(SCREENS.indexOf(s) + 1).padStart(2, '0') + '</span>' +
                 '<b>' + s.cap + '</b><i>' + s.sub + '</i></div>';
        });
        h += '</div></div>';
    });
    h += '</div></div>';
    el('screenNav').innerHTML = h;
}
function switchHnav(idx) {
    document.querySelectorAll('.hnav-tab').forEach((t, i) => t.classList.toggle('on', i === idx));
    document.querySelectorAll('.hnav-panel').forEach((p, i) => p.classList.toggle('on', i === idx));
}
function renderGallery() {
    /* 工业级 9 大旅程分组 · 上视口 + 下一步快捷入口 + 折叠 + 骨架 */
    const flowGroups = [
        { tag: '🚪 01 · 入门旅程', desc: '登录 → 实名认证 → 交付中心 → 绑定车辆', ids: ['login', 'kyc', 'delivery', 'bind'] },
        { tag: '🛵 02 · 日常出行', desc: '首页车况 → 控车 → 数字钥匙 → AR 寻车 → 骑行数据 → 骑行周报', ids: ['home', 'control', 'keyshare', 'find', 'riding', 'report'] },
        { tag: '🤖 03 · 智能进阶', desc: '物联网智驾 L2+ → 数字孪生 → 整车 OTA → 车辆体检 → 安全防盗', ids: ['adas', 'twin', 'ota', 'health', 'security'] },
        { tag: '⚡ 04 · 能源生态', desc: '物联网能源中心 → 充电网络地图 → 碳账户', ids: ['battery', 'charge', 'carbon'] },
        { tag: '🛠 05 · 服务调度', desc: '服务 → AI 出行助理 → AI 智慧出行调度 → 消息告警', ids: ['service', 'assistant', 'plan', 'message'] },
        { tag: '👤 06 · 会员钱包', desc: '我的 → 积分商城 → 功能订阅 → UBI 智驾保', ids: ['me', 'mall', 'subscribe', 'insurance'] },
        { tag: '🌐 07 · 价值跃迁', desc: '工厂直播 → 开发者中心 → 数据隐私中心 → 海外版', ids: ['factory', 'dev', 'privacy', 'global'] },
        { tag: '🚀 08 · 创新中心基础', desc: '智能头盔 → 车队管理 → 众创定制 → 家庭模式 → 社区 → 座舱 → 学院', ids: ['helmet', 'fleet', 'custom', 'family', 'community', 'cockpit', 'academy'] },
        { tag: '✨ 09 · 创新中心新基建', desc: '智能场景 → 家庭账号 Pro → 学院 Pro → AI 智享客服 → 信用钱包', ids: ['scenes', 'familyPro', 'academyPro', 'aihelp', 'credit'] },
        { tag: '🏍 10 · 整车智能化（差异化）', desc: '整车诊断 → 4 品牌互联 → HUD 投屏 → NVH 静音 → 气候自适应 → AI 教练 → 碳足迹 → 亲情守护', ids: ['diag', 'cross', 'hud', 'nvh', 'climate', 'coach', 'lca', 'familyGuard'] }
    ];
    /* 42 屏对应的"下一步"操作卡片（工业级业务动作） */
    const nextOpMap = {
        login:       { icon: '📱', name: '发送验证码', desc: '60 秒未达可重发', c1: '#0a1f3a', c2: '#16a34a' },
        kyc:         { icon: '🪪', name: '活体检测', desc: '腾讯天御·3D 活体', c1: '#1e3a8a', c2: '#3b82f6' },
        delivery:    { icon: '🚚', name: '扫码核验', desc: '23 项 PDI 现场确认', c1: '#7c2d12', c2: '#f59e0b' },
        bind:        { icon: '📡', name: '蓝牙配网', desc: '靠近车辆 1.5m 自动发现', c1: '#0a1f3a', c2: '#0ea5e9' },
        home:        { icon: '🔒', name: '一键锁车', desc: '感应解锁已开启', c1: '#0a1f3a', c2: '#0d5b46' },
        control:     { icon: '⚡', name: 'V2G 远程放电', desc: '晚高峰 +¥0.6/次', c1: '#0a1f3a', c2: '#0d5b46' },
        keyshare:    { icon: '➕', name: '添加紧急联系人', desc: '最多 5 把钥匙', c1: '#1e3a8a', c2: '#16a34a' },
        find:        { icon: '📷', name: 'AR 拍照识车牌', desc: '无信号区域兜底', c1: '#0a1f3a', c2: '#a78bfa' },
        riding:      { icon: '📊', name: '生成骑行周报', desc: 'AI 自动归纳亮点', c1: '#0a1f3a', c2: '#0ea5e9' },
        report:      { icon: '🏆', name: '查看勋章墙', desc: '解锁 28 项成就', c1: '#7c2d12', c2: '#f59e0b' },
        adas:        { icon: '🛣', name: '开启 LCC 车道居中', desc: '高速 NOA 1.2 版本', c1: '#0a1f3a', c2: '#3b82f6' },
        twin:        { icon: '🔍', name: 'AI 故障预测', desc: '提前 7 天预警', c1: '#0a1f3a', c2: '#a78bfa' },
        ota:         { icon: '⬇️', name: '下载 V3.2.1 升级包', desc: '夜间自动安装·580MB', c1: '#1e3a8a', c2: '#0ea5e9' },
        health:      { icon: '🩺', name: '电池健康深度检测', desc: '5 分钟生成报告', c1: '#7c2d12', c2: '#dc2626' },
        security:    { icon: '🚨', name: '设置电子围栏', desc: '离开 200m 立即报警', c1: '#7c2d12', c2: '#dc2626' },
        battery:     { icon: '🔋', name: '物联网能源一键换电', desc: '30 秒满电·¥3.8/次', c1: '#0a1f3a', c2: '#16a34a' },
        charge:      { icon: '🔌', name: '扫码即充免密', desc: '0 元押金·先充后付', c1: '#1e3a8a', c2: '#0ea5e9' },
        carbon:      { icon: '🌱', name: '碳积分兑换话费', desc: '100 分 = 1 元', c1: '#064e3b', c2: '#10b981' },
        service:     { icon: '🔧', name: '一键报修', desc: '5 分钟内接单', c1: '#0a1f3a', c2: '#0ea5e9' },
        assistant:   { icon: '🤖', name: 'AI 语音出行助理', desc: '「帮我找附近充电桩」', c1: '#0a1f3a', c2: '#a78bfa' },
        plan:        { icon: '🗺', name: 'AI 智慧出行调度', desc: '5 场景智能匹配', c1: '#0a1f3a', c2: '#3b82f6' },
        message:     { icon: '🔔', name: '智能告警中心', desc: '异常 5s 推送', c1: '#7c2d12', c2: '#dc2626' },
        me:          { icon: '👑', name: '开通物联网 VIP', desc: '¥199/年·6 大权益', c1: '#0a1f3a', c2: '#f59e0b' },
        mall:        { icon: '🛍', name: '积分商城秒杀', desc: '今晚 20:00 开抢', c1: '#7c2d12', c2: '#f59e0b' },
        subscribe:   { icon: '⭐', name: '物联网智驾订阅', desc: '¥199/月·送 3 个月', c1: '#0a1f3a', c2: '#3b82f6' },
        insurance:   { icon: '🛡', name: 'UBI 智驾保', desc: '安全驾驶省 30%', c1: '#0a1f3a', c2: '#16a34a' },
        factory:     { icon: '📹', name: '工厂 7×24 直播', desc: '实时查看产线', c1: '#0a1f3a', c2: '#dc2626' },
        dev:         { icon: '🛠', name: 'OpenAPI 接入', desc: '200+ 原子 API', c1: '#0a1f3a', c2: '#0ea5e9' },
        privacy:     { icon: '🔐', name: '数据银行变现', desc: '¥1200/年被动收入', c1: '#1e3a8a', c2: '#7c3aed' },
        global:      { icon: '🌍', name: '海外版一键切换', desc: '28 国·19 语', c1: '#0a1f3a', c2: '#0ea5e9' },
        helmet:      { icon: '⛑', name: '智能头盔配对', desc: '跌倒 5s 自动报警', c1: '#0a1f3a', c2: '#3b82f6' },
        fleet:       { icon: '🚐', name: '车队管理控制台', desc: '50 车批量调度', c1: '#0a1f3a', c2: '#0ea5e9' },
        custom:      { icon: '🎨', name: '外观众创定制', desc: '1 件起订·7 天交付', c1: '#7c2d12', c2: '#a78bfa' },
        family:      { icon: '👨‍👩‍👧', name: '家庭账号共享', desc: '最多 6 人·权限分级', c1: '#1e3a8a', c2: '#ec4899' },
        community:   { icon: '💬', name: '车友圈发帖', desc: '百万车主社区', c1: '#0a1f3a', c2: '#a78bfa' },
        cockpit:     { icon: '🎛', name: '智能座舱场景', desc: '一键切换 4 种模式', c1: '#0a1f3a', c2: '#3b82f6' },
        academy:     { icon: '🎓', name: '车主学院课程', desc: '128 节·5 大模块', c1: '#0a1f3a', c2: '#f59e0b' },
        scenes:      { icon: '🌅', name: '智能场景编排', desc: '200+ 原子能力', c1: '#0a1f3a', c2: '#0ea5e9' },
        familyPro:   { icon: '👨‍👩‍👧‍👦', name: '家庭账号 Pro', desc: '12 人·智能权限', c1: '#1e3a8a', c2: '#ec4899' },
        academyPro:  { icon: '🎖', name: '物联网认证车主', desc: '解锁大师课程', c1: '#7c2d12', c2: '#f59e0b' },
        aihelp:      { icon: '🤖', name: 'AI 智享客服', desc: '24h 真人+数字人', c1: '#0a1f3a', c2: '#7c3aed' },
        credit:      { icon: '💰', name: '信用钱包借款', desc: '免息 30 天·秒到账', c1: '#0a1f3a', c2: '#10b981' },
        diag:        { icon: '🩺', name: '一键整车 AI 体检', desc: 'CAN 总线·4S 直连·预测 92%', c1: '#0a1f3a', c2: '#3b82f6' },
        cross:       { icon: '🔗', name: '4 品牌扫码互联', desc: '雅迪/艾玛/9号/台铃 一码通', c1: '#1e3a8a', c2: '#0ea5e9' },
        hud:         { icon: '🪞', name: '一键投屏导航', desc: 'BLE 5.3·38ms 低延时', c1: '#0a1f3a', c2: '#a78bfa' },
        nvh:         { icon: '🤫', name: '静音模式开启', desc: '58dB 工厂级调校', c1: '#1e3a8a', c2: '#7c3aed' },
        climate:     { icon: '❄️', name: '低温预热一键启动', desc: '-30℃ 续航保 80%', c1: '#0c4a6e', c2: '#0ea5e9' },
        coach:       { icon: '🏅', name: 'AI 教练本月挑战', desc: '解锁大师勋章', c1: '#7c2d12', c2: '#f59e0b' },
        lca:         { icon: '🌱', name: '碳积分兑换话费', desc: 'ISO 14067·CCER', c1: '#064e3b', c2: '#10b981' },
        familyGuard: { icon: '👵', name: '添加亲情联系人', desc: '老人/小孩·电子围栏·SOS', c1: '#7c2d12', c2: '#f59e0b' }
    };
    /* 紧凑单行 26px 高度骨架 */
    const skelMap = [
        '<div class="g-skel" style="width:32%;height:9px"></div><div class="g-skel" style="width:50%;height:9px;margin-left:auto"></div>',
        '<div class="g-skel" style="width:24%;height:12px;border-radius:6px"></div><div class="g-skel" style="width:24%;height:12px;border-radius:6px"></div><div class="g-skel" style="width:24%;height:12px;border-radius:6px"></div>',
        '<div class="g-skel" style="width:60%;height:11px;background:linear-gradient(90deg,#1e3a8a,#0ea5e9);opacity:.4"></div><div class="g-skel" style="width:30%;height:11px;margin-left:auto"></div>',
        '<div class="g-skel" style="width:18px;height:18px;border-radius:50%"></div><div class="g-skel" style="width:40%;height:9px"></div><div class="g-skel" style="width:25%;height:9px;margin-left:auto"></div>',
        '<div class="g-skel" style="width:16px;height:16px;border-radius:6px"></div><div class="g-skel" style="width:55%;height:9px"></div><div class="g-skel" style="width:20%;height:9px;margin-left:auto"></div>',
        '<div class="g-skel" style="width:50%;height:14px;background:linear-gradient(90deg,#fde68a,#fbbf24);opacity:.5;border-radius:4px"></div>',
        '<div class="g-skel" style="width:50%;height:14px;background:linear-gradient(135deg,#0a1f3a,#1e3a8a);opacity:.4;border-radius:4px"></div>',
        '<div class="g-skel" style="width:22%;height:14px;border-radius:4px"></div><div class="g-skel" style="width:22%;height:14px;border-radius:4px"></div><div class="g-skel" style="width:22%;height:14px;border-radius:4px"></div>',
        '<div class="g-skel" style="width:55%;height:11px;background:linear-gradient(90deg,#7c3aed,#a78bfa);opacity:.4"></div><div class="g-skel" style="width:30%;height:11px;margin-left:auto"></div>',
        '<div class="g-skel" style="width:50%;height:14px;background:linear-gradient(135deg,#0c4a6e,#0ea5e9);opacity:.4;border-radius:4px"></div>'
    ];
    let h = '';
    flowGroups.forEach((g, gi) => {
        h += '<div class="g-section">';
        h += '<div class="g-section-head" onclick="document.getElementById(\'gflow' + gi + '\').classList.toggle(\'collapsed\')">';
        h += '<div class="g-section-tag">' + g.tag + '</div>';
        h += '<div class="g-section-desc">' + g.desc + '</div>';
        h += '<div class="g-section-stat">' + g.ids.length + ' 屏</div>';
        h += '<div class="g-section-toggle">⇅</div>';
        h += '</div>';
        h += '<div class="g-flow" id="gflow' + gi + '">';
        const skelHtml = skelMap[gi] || skelMap[0];
        g.ids.forEach((id, i) => {
            const s = SCREENS.find(x => x.id === id);
            if (!s) return;
            const op = nextOpMap[id] || { icon: '→', name: s.cap, desc: s.sub, c1: '#0a1f3a', c2: '#0d5b46' };
            h += '<div class="g-item" onclick="gotoScr(\'' + id + '\')" data-idx="' + (gi + 1) + '-' + (i + 1) + '">';
            h += '<div class="g-phone">';
            /* 顶部真实内容（裁切到视口） */
            h += '<div class="g-top-viewport"><div class="scr">' + s.fn() + '</div></div>';
            /* 业务"下一步"快捷入口卡（工业级核心创新） */
            h += '<div class="g-next-op" style="background:linear-gradient(135deg,' + op.c1 + ',' + op.c2 + ')">' +
                 '<div class="g-next-op-arrow">' +
                 '<svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg>' +
                 '</div>' +
                 '<div class="g-next-op-icon">' + op.icon + '</div>' +
                 '<div class="g-next-op-text">' +
                 '<div class="g-next-op-tip">下一步 · 继续操作</div>' +
                 '<div class="g-next-op-name">' + op.name + '</div>' +
                 '<div class="g-next-op-desc">' + op.desc + '</div>' +
                 '</div></div>';
            /* 中部滚动分隔 */
            h += '<div class="g-fold"><div class="g-fold-line"></div><span class="g-fold-text">↓ 继续滚动 ↓</span><div class="g-fold-line"></div></div>';
            /* 底部骨架预览 */
            h += '<div class="g-bot-viewport">' + skelHtml + '</div>';
            /* 角标 */
            h += '<div class="g-step">' + (gi + 1) + '.' + (i + 1) + '</div>';
            h += '<div class="g-page-badge">1/2</div>';
            h += '<div class="g-hover-tip">点击预览 ↗</div>';
            h += '</div>';
            h += '<div class="g-cap"><b>' + s.cap + '</b><i>' + s.sub + '</i></div>';
            h += '</div>';
        });
        h += '</div></div>';
    });
    el('gallery').innerHTML = h;
}
window.__cloudAppScreens = SCREENS.map(function (s) { return { id: s.id, cap: s.cap, sub: s.sub }; });
window.__cloudAppBoot = function (opts) {
    opts = opts || {};
    if (opts.live) Object.assign(__cloudLive, opts.live);
    if (typeof opts.locked === 'boolean') vehLocked = opts.locked;
    renderScreen(opts.initialScreen || 'home');
};
window.__cloudAppUpdateLive = function (patch, locked) {
    if (patch) Object.assign(__cloudLive, patch);
    if (typeof locked === 'boolean') vehLocked = locked;
    if (curScr === 'home' || curScr === 'control' || curScr === 'me') {
        renderScreen(curScr);
    }
};
window.__cloudAppGoto = gotoScr;
window.__cloudAppGoBack = goBack;
