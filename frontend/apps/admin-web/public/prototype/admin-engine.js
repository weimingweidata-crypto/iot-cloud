/* =========================================================
 * 物联网行业 CloudDynamics 智能网联云平台（管理端）交互脚本
 * 纯原生 JS，无外部依赖
 * ========================================================= */
'use strict';

/* ---------------- 基础工具 ---------------- */
function el(id) { return document.getElementById(id); }
function toast(msg) {
    if (window.__cloudAdminToastHook) { try { window.__cloudAdminToastHook(msg); } catch (e) {} }
    const t = el('toast'); if (!t) return;
    t.textContent = msg;
    t.classList.add('on');
    clearTimeout(t._tm);
    t._tm = setTimeout(() => t.classList.remove('on'), 2600);
}
function badge(text, cls) { return '<span class="badge ' + cls + '">' + text + '</span>'; }
function dot(cls) { return '<span class="dot ' + cls + '"></span>'; }
/* 简易可复现随机（保证每次刷新原型数据一致） */
function lcg(seed) { let s = seed; return () => (s = (s * 9301 + 49297) % 233280) / 233280; }

/* ---------------- 导航 ---------------- */
const ICONS = {
    gauge: '<path d="M12 4a9 9 0 0 0-9 9h3M12 4a9 9 0 0 1 9 9h-3M5 13l3 3M19 13l-3 3"/><circle cx="12" cy="17" r="1.6"/>',
    car: '<path d="M5 11h14l-1.5-4H6.5zM6.5 11v6h11v-6M4 17h16"/><circle cx="8" cy="19" r="1.4"/><circle cx="16" cy="19" r="1.4"/>',
    radar: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.5"/><path d="M12 12 18 6"/>',
    route: '<circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="6" r="2.5"/><path d="M8.5 18H14a3.5 3.5 0 0 0 0-7H9.5a3.5 3.5 0 0 1 0-7h6"/>',
    shield: '<path d="M12 3 5 6v5c0 5 3.5 8 7 10 3.5-2 7-5 7-10V6zM9.5 12l2 2 3.5-4"/>',
    alarm: '<path d="M12 3 2 20h20zM12 9v5M12 17.5h.01"/>',
    battery: '<rect x="2" y="7" width="17" height="10" rx="2"/><path d="M22 10v4M6 10v4M10 10v4"/>',
    ota: '<path d="M12 17V7M8 11l4-4 4 4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6M16 4.6a3.5 3.5 0 0 1 0 6.8M17.5 14.3c2.4.8 4 2.8 4 5.7"/>',
    chart: '<path d="M4 20V4M4 20h16M8 16v-5M12 16V8M16 16v-3M20 16V6"/>',
    wrench: '<path d="M14.5 6.5a4.5 4.5 0 0 0-6 5.6L3 17.6 6.4 21l5.5-5.5a4.5 4.5 0 0 0 5.6-6L14 13l-3-3z"/>',
    store: '<path d="M4 9 6 4h12l2 5M4 9h16v3H4zM6 12v8h12v-8M10 20v-5h4v5"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9 17 7M7 17l-2.1 2.1"/>',
    brain: '<path d="M9.5 3A3.5 3.5 0 0 0 6 6.5c-2 .5-3 2-3 4 0 1.2.5 2.3 1.4 3A4 4 0 0 0 6 20.5c.9.9 2.1 1.5 3.5 1.5V3zM14.5 3A3.5 3.5 0 0 1 18 6.5c2 .5 3 2 3 4 0 1.2-.5 2.3-1.4 3A4 4 0 0 1 18 20.5c-.9.9-2.1 1.5-3.5 1.5V3zM12 3v18"/>',
    cube: '<path d="M12 2 3 7v10l9 5 9-5V7zM3 7l9 5 9-5M12 12v10"/>',
    signal: '<path d="M2 20h.01M7 20v-4M12 20v-8M17 20V8M22 20V4"/>',
    'shield-check': '<path d="M12 3 5 6v5c0 5 3.5 8 7 10 3.5-2 7-5 7-10V6zM9 12l2 2 4-4"/>',
    box: '<path d="M21 8 12 3 3 8v8l9 5 9-5zM3 8l9 5 9-5M12 13v8"/>',
    leaf: '<path d="M11 20A7 7 0 0 1 4 13V5h8a7 7 0 0 1 7 7c0 4-3 8-8 8zM4 13l8-8"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
    tool: '<path d="M14.5 6.5a4.5 4.5 0 0 0-6 5.6L3 17.6 6.4 21l5.5-5.5a4.5 4.5 0 0 0 5.6-6L14 13l-3-3z"/>',
    layers: '<path d="M12 2 2 7l10 5 10-5zM2 12l10 5 10-5M2 17l10 5 10-5"/>',
    /* P21~P25 工业级菜单图标 */
    plug: '<path d="M9 2v6M15 2v6M6 8h12v3a6 6 0 0 1-12 0zM12 17v5"/>',
    code: '<path d="m8 8-6 4 6 4M16 8l6 4-6 4M14 4l-4 16"/>',
    bot: '<rect x="4" y="8" width="16" height="12" rx="3"/><circle cx="9" cy="14" r="1.2"/><circle cx="15" cy="14" r="1.2"/><path d="M12 4v4M9 2h6"/>',
    lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    plane: '<path d="M2 12 22 4l-3 18-6-8zM9 14l-2 5"/>'
};
function icon(name) {
    return '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + (ICONS[name] || '') + '</svg>';
}
const NAV = [
    { group: '总览', items: [
        { id: 'dashboard', name: '运营驾驶舱', icon: 'gauge' }
    ]},
    { group: '车辆物联', items: [
        { id: 'vehicle', name: '车辆档案', icon: 'car' },
        { id: 'monitor', name: '实时监控', icon: 'radar' },
        { id: 'track', name: '轨迹回放', icon: 'route' },
        { id: 'fence', name: '电子围栏', icon: 'shield' },
        { id: 'ota', name: 'OTA 升级', icon: 'ota' }
    ]},
    { group: '安防与能源', items: [
        { id: 'alarm', name: '报警中心', icon: 'alarm', cnt: 428 },
        { id: 'battery', name: '电池与换电', icon: 'battery' }
    ]},
    { group: 'AI 智能引擎', items: [
        { id: 'ai', name: '智能引擎中心', icon: 'brain', cnt: 12 }
    ]},
    { group: '用户与增长', items: [
        { id: 'user', name: '用户运营', icon: 'users' },
        { id: 'analytics', name: '数据分析', icon: 'chart' }
    ]},
    { group: '服务与渠道', items: [
        { id: 'ticket', name: '售后工单', icon: 'wrench', cnt: 36 },
        { id: 'dealer', name: '经销商与门店', icon: 'store' }
    ]},
    { group: '创新中心', items: [
        { id: 'twin', name: '数字孪生', icon: 'cube', badge: 'NEW' },
        { id: 'v2x', name: '5G-V2X 车路协同', icon: 'signal', badge: 'NEW' },
        { id: 'ubi', name: '保险 UBI 联动', icon: 'shield-check', badge: 'NEW' },
        { id: 'paas', name: 'PaaS 开放平台', icon: 'box', badge: 'NEW' },
        { id: 'carbon', name: '碳账户总览', icon: 'leaf', badge: 'NEW' },
        { id: 'edge', name: '边缘计算节点', icon: 'globe', badge: 'NEW' },
        { id: 'factory', name: '智能工厂', icon: 'tool', badge: 'NEW' },
        { id: 'data', name: '数据中台', icon: 'layers', badge: 'NEW' },
        { id: 'charge', name: '超充网络运营', icon: 'plug', badge: 'NEW' },
        { id: 'sdv', name: '整车 SDV 软件定义', icon: 'code', badge: 'NEW' },
        { id: 'human', name: 'AI 数字人助手', icon: 'bot', badge: 'NEW' },
        { id: 'compliance', name: '隐私计算与合规', icon: 'lock', badge: 'NEW' },
        { id: 'global', name: '全球出海运营', icon: 'plane', badge: 'NEW' }
    ]},
    { group: '系统', items: [
        { id: 'system', name: '系统设置', icon: 'gear' }
    ]}
];
function renderSidebar() {
    let h = '';
    NAV.forEach(g => {
        h += '<div class="nav-group"><div class="gt">' + g.group + '</div>';
        g.items.forEach(it => {
            h += '<div class="nav-item" data-page="' + it.id + '" onclick="gotoPage(\'' + it.id + '\')">' + icon(it.icon) + it.name +
                 (it.cnt ? '<span class="cnt">' + it.cnt + '</span>' : (it.badge ? '<span class="new-badge">' + it.badge + '</span>' : '')) + '</div>';
        });
        h += '</div>';
    });
    h += '<div class="foot">V2.6.0 · Build 20260818<br>当前角色：平台管理员</div>';
    el('sidebar').innerHTML = h;
}
function gotoPage(id) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    const pg = el('page-' + id);
    if (pg) pg.classList.add('active');
    document.querySelectorAll('.nav-item').forEach(n => n.classList.toggle('active', n.dataset.page === id));
    el('main') && el('main').scrollTo(0, 0);
    closeDrawer();
    window.dispatchEvent(new CustomEvent('cloud:admin:page', { detail: id }));
}
function switchSub(tab, subId) {
    const box = tab.parentElement;
    box.querySelectorAll('.subtab').forEach(t => t.classList.remove('on'));
    tab.classList.add('on');
    if (!subId) return; /* 同组内独立 tab，如报警筛选 */
    const page = box.closest('.page');
    page.querySelectorAll('.subpage').forEach(s => s.classList.remove('on'));
    const sp = el(subId);
    if (sp) sp.classList.add('on');
}

/* ---------------- 顶栏时钟 ---------------- */
function tickClock() {
    const d = new Date();
    const p = n => String(n).padStart(2, '0');
    if (!el('topTime')) return;
    el('topTime').textContent = d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes()) + ':' + p(d.getSeconds());
}

/* ---------------- 表格渲染 ---------------- */
function renderTable(tid, cols, rows) {
    const t = el(tid);
    if (!t) return;
    let h = '<thead><tr>';
    cols.forEach(c => { h += '<th>' + c.h + '</th>'; });
    h += '</tr></thead><tbody>';
    rows.forEach(r => {
        h += '<tr>';
        cols.forEach(c => {
            const v = c.f ? c.f(r) : (r[c.k] !== undefined ? r[c.k] : '');
            h += '<td' + (c.cls ? ' class="' + c.cls + '"' : '') + '>' + v + '</td>';
        });
        h += '</tr>';
    });
    h += '</tbody>';
    t.innerHTML = h;
}

/* ---------------- SVG 折线图 ---------------- */
function lineChart(tid, cfg) {
    let box = tid ? el(tid) : null;
    if (!box) box = document.createElement('div');
    const W = cfg.w || 560, H = cfg.h || 170, PL = 42, PR = 12, PT = 14, PB = 26;
    const all = cfg.series.reduce((a, s) => a.concat(s.data), []);
    let max = cfg.max !== undefined ? cfg.max : Math.max.apply(null, all);
    let min = cfg.min !== undefined ? cfg.min : Math.min.apply(null, all);
    if (max === min) { max += 1; min -= 1; }
    const pad = (max - min) * 0.08;
    if (cfg.max === undefined) max += pad;
    if (cfg.min === undefined) min -= pad;
    const n = Math.max.apply(null, cfg.series.map(s => s.data.length));
    const X = i => PL + (W - PL - PR) * (n === 1 ? 0 : i / (n - 1));
    const Y = v => PT + (H - PT - PB) * (1 - (v - min) / (max - min));
    let g = '';
    for (let k = 0; k <= 4; k++) {
        const v = min + (max - min) * k / 4, y = Y(v);
        g += '<line x1="' + PL + '" y1="' + y + '" x2="' + (W - PR) + '" y2="' + y + '" stroke="#eef2f7" stroke-width="1"/>' +
             '<text x="' + (PL - 6) + '" y="' + (y + 3.5) + '" font-size="10" fill="#94a3b8" text-anchor="end">' + (cfg.yFmt ? cfg.yFmt(v) : Math.round(v)) + '</text>';
    }
    const lbStep = Math.max(1, Math.ceil(n / 6));
    (cfg.labels || []).forEach((l, i) => {
        if (i % lbStep === 0 || i === n - 1) g += '<text x="' + X(i) + '" y="' + (H - 8) + '" font-size="10" fill="#94a3b8" text-anchor="middle">' + l + '</text>';
    });
    cfg.series.forEach(s => {
        const pts = s.data.map((v, i) => X(i).toFixed(1) + ',' + Y(v).toFixed(1)).join(' ');
        if (s.area) {
            g += '<polygon points="' + X(0) + ',' + (H - PB) + ' ' + pts + ' ' + X(s.data.length - 1) + ',' + (H - PB) + '" fill="' + s.color + '" opacity="0.08"/>';
        }
        g += '<polyline points="' + pts + '" fill="none" stroke="' + s.color + '" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"' + (s.dash ? ' stroke-dasharray="5 4"' : '') + '/>';
        s.data.forEach((v, i) => { g += '<circle cx="' + X(i) + '" cy="' + Y(v) + '" r="2.6" fill="#fff" stroke="' + s.color + '" stroke-width="1.6"/>'; });
    });
    let legend = '<div style="display:flex;gap:14px;margin-bottom:4px;flex-wrap:wrap">';
    cfg.series.forEach(s => {
        legend += '<span style="font-size:11.5px;color:#64748b;display:inline-flex;align-items:center;gap:5px"><i style="width:14px;height:3px;border-radius:2px;background:' + s.color + ';display:inline-block"></i>' + s.name + '</span>';
    });
    legend += '</div>';
    const html = legend + '<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%">' + g + '</svg>';
    if (tid) box.innerHTML = html; else return html;
}

/* ---------------- 横向条形图 ---------------- */
function hbars(tid, data, opt) {
    const box = el(tid);
    if (!box) return;
    opt = opt || {};
    const max = Math.max.apply(null, data.map(d => d.value));
    let h = '';
    data.forEach(d => {
        h += '<div class="hbar"><span class="hl" title="' + d.label + '">' + d.label + '</span><div class="hb"><i style="width:' +
             (d.value / max * 100).toFixed(1) + '%' + (d.color ? ';background:' + d.color : '') + '"></i></div><span class="hv">' +
             (d.text !== undefined ? d.text : d.value) + '</span></div>';
    });
    box.innerHTML = h;
}

/* ---------------- 纵向柱状图 ---------------- */
function barV(tid, cfg) {
    const box = el(tid);
    if (!box) return;
    /* 兼容 cfg.series（多系列：取 series[0].data）和 cfg.data（单系列）两种调用 */
    let dataArr;
    if (cfg.data) { dataArr = cfg.data; }
    else if (cfg.series && cfg.series.length > 0) { dataArr = cfg.series[0].data; }
    else { return; }
    const colors = cfg.colors || (cfg.series && cfg.series[0] ? [cfg.series[0].color] : null);
    const max = Math.max.apply(null, dataArr);
    let h = '<div style="display:flex;align-items:flex-end;gap:6px;height:' + (cfg.h || 150) + 'px;padding:0 2px">';
    dataArr.forEach((v, i) => {
        h += '<div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%;gap:4px">' +
             '<span style="font-size:10px;color:#64748b">' + v + '</span>' +
             '<div style="width:70%;height:' + (v / max * 100).toFixed(1) + '%;min-height:3px;border-radius:4px 4px 0 0;background:' +
             (colors ? colors[i % colors.length] : 'linear-gradient(180deg,#60a5fa,#2563eb)') + '"></div>' +
             '<span style="font-size:10px;color:#94a3b8;white-space:nowrap">' + (cfg.labels ? cfg.labels[i] : '') + '</span></div>';
    });
    h += '</div>';
    box.innerHTML = h;
}

/* ---------------- 环形图 ---------------- */
function donut(tid, data, centerText) {
    const box = el(tid);
    if (!box) return;
    const total = data.reduce((a, d) => a + d.value, 0);
    let acc = 0, stops = [];
    data.forEach(d => { stops.push(d.color + ' ' + (acc / total * 100).toFixed(2) + '% ' + ((acc + d.value) / total * 100).toFixed(2) + '%'); acc += d.value; });
    let legend = '';
    data.forEach(d => {
        legend += '<div style="display:flex;align-items:center;gap:7px;margin-top:7px"><i style="width:9px;height:9px;border-radius:2px;background:' + d.color + '"></i>' +
                  '<span style="font-size:12px;color:#334155;flex:1">' + d.label + '</span><b style="font-size:12px;color:#0f172a">' + (d.value / total * 100).toFixed(1) + '%</b></div>';
    });
    box.innerHTML = '<div style="display:flex;gap:20px;align-items:center"><div style="width:118px;height:118px;border-radius:50%;flex-shrink:0;background:conic-gradient(' + stops.join(',') +
        ');display:flex;align-items:center;justify-content:center">' +
        '<div style="width:78px;height:78px;border-radius:50%;background:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center">' + centerText + '</div></div>' +
        '<div style="flex:1">' + legend + '</div></div>';
}

/* ---------------- 横向条形图（labels + series） ---------------- */
function barH(tid, cfg) {
    /* 支持占位容器（tid 为空时由调用方提供 box） */
    let box = tid ? el(tid) : null;
    if (!box && cfg._box) box = cfg._box;
    if (!box) {
        /* 创建一个临时 div 用于返回 html */
        box = document.createElement('div');
    }
    const series = cfg.series || [];
    if (series.length === 0) { box.innerHTML = ''; if (!tid) return ''; return; }
    const all = series.reduce((a, s) => a.concat(s.data), []);
    const max = cfg.max !== undefined ? cfg.max : Math.max.apply(null, all);
    let legend = '<div style="display:flex;gap:14px;margin-bottom:8px;flex-wrap:wrap">';
    series.forEach(s => {
        legend += '<span style="font-size:11.5px;color:#64748b;display:inline-flex;align-items:center;gap:5px"><i style="width:14px;height:3px;border-radius:2px;background:' + s.color + ';display:inline-block"></i>' + s.name + '</span>';
    });
    legend += '</div>';
    let h = legend;
    cfg.labels.forEach((lab, i) => {
        const s = series[0];
        const v = s.data[i] || 0;
        const w = (v / max * 100).toFixed(1);
        h += '<div style="display:flex;align-items:center;gap:10px;padding:5px 0;font-size:12px">' +
             '<span style="flex:0 0 90px;color:#334155;font-weight:500">' + lab + '</span>' +
             '<div style="flex:1;height:18px;background:#f1f5f9;border-radius:4px;overflow:hidden;position:relative">' +
             '<div style="width:' + w + '%;height:100%;background:linear-gradient(90deg,' + s.color + ',' + s.color + 'cc);border-radius:4px"></div>' +
             '<span style="position:absolute;left:' + (parseFloat(w) > 70 ? 'auto' : 'calc(' + w + '% + 6px)') + ';right:' + (parseFloat(w) > 70 ? '8px' : 'auto') + ';top:50%;transform:translateY(-50%);font-size:11.5px;font-weight:700;color:' + (parseFloat(w) > 70 ? '#fff' : s.color) + '">' + v + '</span>' +
             '</div></div>';
    });
    if (tid) box.innerHTML = h; else return h;
}

/* ---------------- 环形分布（labels/values/colors） ---------------- */
function ringChart(tid, data) {
    let box = tid ? el(tid) : null;
    if (!box) box = document.createElement('div');
    const total = data.reduce((a, d) => a + d.v, 0);
    let acc = 0, stops = [];
    data.forEach(d => { stops.push(d.c + ' ' + (acc / total * 100).toFixed(2) + '% ' + ((acc + d.v) / total * 100).toFixed(2) + '%'); acc += d.v; });
    let legend = '';
    data.forEach(d => {
        legend += '<div style="display:flex;align-items:center;gap:7px;margin-top:7px"><i style="width:9px;height:9px;border-radius:2px;background:' + d.c + '"></i>' +
                  '<span style="font-size:12px;color:#334155;flex:1">' + d.l + '</span><b style="font-size:12px;color:#0f172a">' + d.v.toLocaleString() + '</b></div>';
    });
    const html = '<div style="display:flex;gap:20px;align-items:center"><div style="width:120px;height:120px;border-radius:50%;flex-shrink:0;background:conic-gradient(' + stops.join(',') +
        ');display:flex;align-items:center;justify-content:center">' +
        '<div style="width:78px;height:78px;border-radius:50%;background:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center">' +
        '<div style="font-size:18px;font-weight:800;color:#0f172a">' + total.toLocaleString() + '</div>' +
        '<div style="font-size:10px;color:#94a3b8;margin-top:1px">合计</div></div></div>' +
        '<div style="flex:1">' + legend + '</div></div>';
    if (tid) box.innerHTML = html; else return html;
}

/* ---------------- 雷达图（多 series 6-8 维） ---------------- */
function drawRadar(cfg) {
    const axes = cfg.axes || [];
    const series = cfg.series || [];
    const title = cfg.title || '';
    const w = 360, h = 280, cx = w / 2, cy = h / 2, R = 100;
    const n = axes.length;
    if (n < 3 || series.length === 0) return '<div style="text-align:center;color:#94a3b8;padding:24px">无雷达数据</div>';
    /* 计算各轴端点 */
    const pt = (i, scale) => {
        const a = -Math.PI / 2 + i * 2 * Math.PI / n;
        return { x: cx + R * scale * Math.cos(a), y: cy + R * scale * Math.sin(a) };
    };
    /* 网格 */
    let grid = '';
    for (let k = 1; k <= 4; k++) {
        const pts = [];
        for (let i = 0; i < n; i++) pts.push(pt(i, k / 4).x.toFixed(1) + ',' + pt(i, k / 4).y.toFixed(1));
        grid += '<polygon points="' + pts.join(' ') + '" fill="none" stroke="#e2e8f0" stroke-width="1"/>';
    }
    let axisLines = '';
    let axisLabels = '';
    for (let i = 0; i < n; i++) {
        const p = pt(i, 1);
        axisLines += '<line x1="' + cx + '" y1="' + cy + '" x2="' + p.x.toFixed(1) + '" y2="' + p.y.toFixed(1) + '" stroke="#cbd5e1" stroke-width="1"/>';
        const lp = pt(i, 1.18);
        axisLabels += '<text x="' + lp.x.toFixed(1) + '" y="' + lp.y.toFixed(1) + '" font-size="11" fill="#475569" text-anchor="middle" dominant-baseline="middle">' + axes[i] + '</text>';
    }
    /* 每个 series 画一个多边形 */
    let polys = '';
    const maxVal = cfg.max || 100;
    series.forEach(s => {
        const pts = [];
        for (let i = 0; i < n; i++) {
            const v = Math.max(0, Math.min(maxVal, s.data[i] || 0));
            const p = pt(i, v / maxVal);
            pts.push(p.x.toFixed(1) + ',' + p.y.toFixed(1));
        }
        polys += '<polygon points="' + pts.join(' ') + '" fill="' + s.color + '" fill-opacity="0.18" stroke="' + s.color + '" stroke-width="2"/>';
        for (let i = 0; i < n; i++) {
            const v = Math.max(0, Math.min(maxVal, s.data[i] || 0));
            const p = pt(i, v / maxVal);
            polys += '<circle cx="' + p.x.toFixed(1) + '" cy="' + p.y.toFixed(1) + '" r="3" fill="' + s.color + '" stroke="#fff" stroke-width="1.5"/>';
        }
    });
    /* 图例 */
    let legend = '<div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;margin-top:6px">';
    series.forEach(s => {
        legend += '<span style="font-size:10.5px;color:#475569;display:inline-flex;align-items:center;gap:4px"><i style="width:10px;height:10px;border-radius:2px;background:' + s.color + ';opacity:.5;border:1.5px solid ' + s.color + '"></i>' + s.name + '</span>';
    });
    legend += '</div>';
    const svg = '<svg viewBox="0 0 ' + w + ' ' + h + '" style="width:100%;height:' + (h - 30) + 'px;display:block">' + grid + axisLines + axisLabels + polys + '</svg>';
    return (title ? '<div style="font-size:12px;font-weight:700;color:#0f172a;margin-bottom:6px;text-align:center">' + title + '</div>' : '') + svg + legend;
}

/* ---------------- 街道底图（SVG） ---------------- */
function streetMapSvg(w, h, seed) {
    const rnd = lcg(seed || 7);
    let s = '<svg viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="xMidYMid slice" style="width:100%;height:100%">';
    s += '<rect width="' + w + '" height="' + h + '" fill="#e9eef5"/>';
    /* 城市街区 */
    const bw = 86, bh = 62;
    for (let y = 12; y < h - 40; y += bh + 18) {
        for (let x = 14; x < w - 60; x += bw + 16) {
            if (rnd() < 0.18) continue;
            const hh = bh + rnd() * 16;
            s += '<rect x="' + x + '" y="' + y + '" width="' + (bw - 8 + rnd() * 10) + '" height="' + hh + '" rx="4" fill="' + (rnd() < 0.22 ? '#dde8f2' : '#dfe6ef') + '"/>';
        }
    }
    /* 公园与水系 */
    s += '<rect x="' + (w * 0.6) + '" y="' + (h * 0.12) + '" width="120" height="76" rx="10" fill="#d3ead8"/>';
    s += '<rect x="' + (w * 0.14) + '" y="' + (h * 0.66) + '" width="96" height="60" rx="10" fill="#d3ead8"/>';
    s += '<path d="M-20 ' + (h * 0.32) + ' Q ' + (w * 0.3) + ' ' + (h * 0.18) + ' ' + (w * 0.55) + ' ' + (h * 0.34) + ' T ' + (w + 30) + ' ' + (h * 0.2) + '" fill="none" stroke="#bcd7ea" stroke-width="22" stroke-linecap="round" opacity=".8"/>';
    /* 主干道 */
    [0.28, 0.62, 0.86].forEach(p => { s += '<line x1="0" y1="' + (h * p) + '" x2="' + w + '" y2="' + (h * p) + '" stroke="#c8d3e0" stroke-width="3"/><line x1="0" y1="' + (h * p) + '" x2="' + w + '" y2="' + (h * p) + '" stroke="#ffffff" stroke-width="9"/>'; });
    [0.2, 0.46, 0.74].forEach(p => { s += '<line x1="' + (w * p) + '" y1="0" x2="' + (w * p) + '" y2="' + h + '" stroke="#c8d3e0" stroke-width="3"/><line x1="' + (w * p) + '" y1="0" x2="' + (w * p) + '" y2="' + h + '" stroke="#ffffff" stroke-width="9"/>'; });
    /* 路名 */
    s += '<text x="' + (w * 0.46 - 30) + '" y="' + (h * 0.28 - 12) + '" font-size="11" fill="#8aa0b8">沪闵公路</text>';
    s += '<text x="' + (w * 0.2 + 6) + '" y="' + (h * 0.4) + '" font-size="11" fill="#8aa0b8" transform="rotate(90 ' + (w * 0.2 + 6) + ' ' + (h * 0.4) + ')">雅致路</text>';
    s += '<text x="' + (w * 0.6 + 16) + '" y="' + (h * 0.12 + 44) + '" font-size="11" fill="#7ba98a">中央公园</text>';
    s += '</svg>';
    return s;
}
/* 地图车辆点（HTML 覆盖层） */
function vehDot(x, y, type, label, tip) {
    const c = type === 'online' ? '#22c55e' : (type === 'offline' ? '#94a3b8' : '#ef4444');
    return '<div onclick="toast(\'' + (tip || label || '车辆') + '\')" style="position:absolute;left:' + x + '%;top:' + y + '%;transform:translate(-50%,-50%);cursor:pointer;group">' +
        '<div style="width:11px;height:11px;border-radius:50%;background:' + c + ';border:2px solid #fff;box-shadow:0 1px 4px rgba(15,23,42,.35)' +
        (type === 'alarm' ? ';animation:pulse 1.2s infinite' : '') + '"></div>' +
        (label ? '<div style="position:absolute;left:14px;top:-4px;font-size:10px;color:#334155;background:rgba(255,255,255,.9);padding:0 5px;border-radius:4px;white-space:nowrap">' + label + '</div>' : '') + '</div>';
}

/* ---------------- 驾驶舱：节点分布图 ---------------- */
function drawDashMap() {
    const nodes = [
        { n: '上海', x: 78, y: 48, v: '21.4万辆' }, { n: '苏州', x: 74, y: 42, v: '12.1万' },
        { n: '杭州', x: 73, y: 56, v: '10.8万' }, { n: '北京', x: 66, y: 27, v: '18.6万' },
        { n: '天津', x: 70, y: 25, v: '8.2万' }, { n: '郑州', x: 56, y: 43, v: '9.4万' },
        { n: '武汉', x: 57, y: 54, v: '8.8万' }, { n: '成都', x: 36, y: 52, v: '11.2万' },
        { n: '重庆', x: 41, y: 56, v: '9.6万' }, { n: '西安', x: 48, y: 40, v: '7.4万' },
        { n: '广州', x: 63, y: 72, v: '15.8万' }, { n: '深圳', x: 66, y: 76, v: '14.2万' },
        { n: '长沙', x: 60, y: 58, v: '6.8万' }, { n: '南京', x: 72, y: 45, v: '8.6万' },
        { n: '南宁', x: 51, y: 72, v: '5.2万' }, { n: '昆明', x: 36, y: 64, v: '4.8万' },
        { n: '哈尔滨', x: 76, y: 12, v: '3.9万' }, { n: '乌鲁木齐', x: 18, y: 24, v: '2.1万' }
    ];
    let s = '<div style="width:100%;height:100%;background:radial-gradient(120% 140% at 30% 20%, #10233f 0%, #0a1424 60%, #080e1a 100%);position:relative;overflow:hidden">';
    s += '<svg viewBox="0 0 100 100" preserveAspectRatio="none" style="position:absolute;inset:0;width:100%;height:100%">';
    for (let i = 0; i < 10; i++) { s += '<line x1="0" y1="' + i * 10 + '" x2="100" y2="' + i * 10 + '" stroke="#13243d" stroke-width=".3"/><line x1="' + i * 10 + '" y1="0" x2="' + i * 10 + '" y2="100" stroke="#13243d" stroke-width=".3"/>'; }
    nodes.forEach((a, i) => {
        s += '<line x1="' + a.x + '" y1="' + a.y + '" x2="78" y2="48" stroke="#1e3a5f" stroke-width=".35"';
        if (i < 6) s += ' stroke-dasharray="1.2 1.2"';
        s += '/>';
    });
    s += '</svg>';
    nodes.forEach(nd => {
        const big = nd.v.indexOf('万') > 1 || nd.v.indexOf('21') === 0;
        s += '<div style="position:absolute;left:' + nd.x + '%;top:' + nd.y + '%;transform:translate(-50%,-50%)">' +
            '<div style="position:absolute;left:50%;top:50%;width:34px;height:34px;transform:translate(-50%,-50%);border-radius:50%;background:radial-gradient(circle, rgba(37,99,235,.4), transparent 70%)"></div>' +
            '<div style="width:' + (big ? 10 : 7) + 'px;height:' + (big ? 10 : 7) + 'px;border-radius:50%;background:' + (big ? '#38bdf8' : '#2563eb') + ';box-shadow:0 0 8px rgba(56,189,248,.9)"></div>' +
            '<div style="position:absolute;left:12px;top:-8px;white-space:nowrap"><span style="font-size:11px;color:#e2e8f0">' + nd.n + '</span> <span style="font-size:10px;color:#64748b">' + nd.v + '</span></div></div>';
    });
    s += '<div style="position:absolute;left:14px;top:12px;font-size:11px;color:#64748b">节点大小 = 车辆规模 · 虚线 = 跨城流量 TOP 通道</div>';
    s += '</div>';
    el('dashMap').innerHTML = s;
}

/* ---------------- 驾驶舱：告警流 / OTA 卡片 ---------------- */
function drawAlarmStream() {
    const list = [
        { t: '09:41:02', lv: 'danger', x: '<b>拖车模式触发</b> · SN YD2026080117642 未解锁位移 210m · 已外呼车主' },
        { t: '09:40:47', lv: 'warn', x: '<b>BMS 高温预警</b> · SN YD2026073012883 电池温度 58℃ · 已派单门店检测' },
        { t: '09:40:15', lv: 'danger', x: '<b>出围栏报警</b> · 车辆组「校园配送车队」3 台车辆驶出浦东围栏' },
        { t: '09:39:58', lv: 'info', x: '<b>低电量提醒</b> · SN YD2026080099314 电量 19% · APP 推送已送达' },
        { t: '09:39:31', lv: 'warn', x: '<b>超速告警</b> · SN YD2026062277105 持续 32km/h 超 60s' },
        { t: '09:38:56', lv: 'info', x: '<b>OTA 失败重试</b> · 任务 T-20260819-02 第 2 次重试成功 316 台' },
        { t: '09:38:20', lv: 'warn', x: '<b>换电柜离线</b> · 柜机 SH-PD-0187 离线 12 分钟 · 工单已生成' },
        { t: '09:37:44', lv: 'info', x: '<b>异动提醒</b> · SN YD2026080044219 夜间振动 2 级 · 哨兵录像已上传' },
        { t: '09:37:02', lv: 'danger', x: '<b>故障码 P19</b> · SN YD2026051773398 控制器过流保护 · 建议进店检修' },
        { t: '09:36:18', lv: 'info', x: '<b>摔车检测</b> · SN YD2026080102207 触发姿态识别 · 车主 60s 内取消误报' }
    ];
    el('alarmStream').innerHTML = list.map(a =>
        '<div class="alert-item"><span class="tm">' + a.t + '</span><span class="tx">' + badge({ danger: '紧急', warn: '重要', info: '一般' }[a.lv], 'b-' + (a.lv === 'info' ? 'gray' : a.lv)) + ' ' + a.x + '</span></div>'
    ).join('');
}
function drawOtaMini() {
    el('otaMini').innerHTML =
        '<div style="margin-bottom:10px"><div style="display:flex;justify-content:space-between;font-size:12px"><b style="color:#0f172a">仪表固件 v2.4.1</b><span style="color:#64748b">灰度 10% → 50%</span></div>' +
        '<div class="progress" style="margin-top:5px"><i style="width:48%"></i></div>' +
        '<div style="font-size:11px;color:#94a3b8;margin-top:4px">目标 12.6 万台 · 已完成 60,480 · 成功率 98.9%</div></div>' +
        '<div><div style="display:flex;justify-content:space-between;font-size:12px"><b style="color:#0f172a">T-Box v5.0.8</b><span style="color:#64748b">白名单验证</span></div>' +
        '<div class="progress" style="margin-top:5px"><i style="width:6%"></i></div>' +
        '<div style="font-size:11px;color:#94a3b8;margin-top:4px">白名单 500 台 · 观察期 24h 无异常后进入灰度</div></div>';
}

/* ---------------- P1 驾驶舱图表 ---------------- */
function initDashboard() {
    drawDashMap();
    drawAlarmStream();
    drawOtaMini();
    const labels = [];
    for (let i = 29; i >= 0; i--) { const d = new Date(2026, 7, 20 - i); labels.push((d.getMonth() + 1) + '-' + d.getDate()); }
    const act = [41.2, 43.8, 44.1, 45.6, 46.2, 44.8, 43.9, 45.2, 46.8, 47.1, 48.3, 47.6, 46.9, 45.4, 46.6, 47.9, 49.2, 48.1, 47.3, 46.8, 48.6, 49.4, 48.2, 47.7, 48.9, 49.8, 48.6, 47.9, 48.4, 48.6];
    lineChart('trendChart', { labels: labels, series: [{ name: '活跃车辆（万）', data: act, color: '#2563eb', area: true }] });
    hbars('modelTop', [
        { label: 'V3 Pro 冠航版', value: 9.6, text: '9.6 万' }, { label: 'S1 新国标电自', value: 8.2, text: '8.2 万' },
        { label: 'M2 都市版', value: 6.4, text: '6.4 万' }, { label: 'T9 电摩', value: 4.1, text: '4.1 万' },
        { label: 'C1 折叠锂电', value: 2.2, text: '2.2 万' }, { label: '老款 E5', value: 1.1, text: '1.1 万' }
    ]);
    hbars('batteryDist', [
        { label: '81% ~ 100%', value: 46, text: '46.2%', color: 'linear-gradient(90deg,#16a34a,#4ade80)' },
        { label: '61% ~ 80%', value: 27, text: '26.8%', color: 'linear-gradient(90deg,#0891b2,#22d3ee)' },
        { label: '41% ~ 60%', value: 14, text: '13.9%' }, { label: '21% ~ 40%', value: 9, text: '8.7%', color: 'linear-gradient(90deg,#d97706,#fbbf24)' },
        { label: '0 ~ 20%', value: 4.4, text: '4.4%', color: 'linear-gradient(90deg,#dc2626,#f87171)' }
    ]);

    /* ========== ① 头部 5 家 8 维度对标雷达 ========== */
    el('dashBenchmark').innerHTML = '<div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;align-items:start">'
        + '<div style="background:rgba(255,255,255,.04);border-radius:10px;padding:10px">' + drawRadar({
            title: '头部 5 家 8 维度对标（满分 100）',
            axes: ['产品矩阵', '智能化', '能源运营', '海外布局', '渠道密度', '品牌溢价', '服务网络', '生态闭环'],
            series: [
                { name: '物联网行业', data: [98, 96, 94, 92, 96, 88, 94, 96], color: '#22c55e' },
                { name: '雅迪冠航', data: [88, 62, 58, 56, 92, 78, 86, 64], color: '#94a3b8' },
                { name: '台铃云骑', data: [82, 58, 62, 52, 86, 70, 78, 60], color: '#f59e0b' },
                { name: '9号 Segway', data: [72, 76, 48, 82, 64, 86, 60, 72], color: '#06b6d4' },
                { name: '小牛 NIU AI', data: [70, 72, 52, 76, 60, 88, 58, 68], color: '#8b5cf6' }
            ]
        }) + '</div>'
        + '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">'
        + [
            { n: '物联网行业', v: '5/8', d: '🥇 行业第一', c: '#22c55e' },
            { n: '雅迪冠航', v: '1/8', d: '🥈 渠道密度', c: '#94a3b8' },
            { n: '台铃云骑', v: '0/8', d: '🥉 渠道', c: '#94a3b8' },
            { n: '9号 Segway', v: '1/8', d: '海外', c: '#94a3b8' },
            { n: '小牛 NIU AI', v: '1/8', d: '品牌溢价', c: '#94a3b8' },
            { n: '比亚迪 Atto', v: '3/8', d: '汽车对标', c: '#0ea5e9' },
            { n: '蔚来 NIO', v: '4/8', d: '汽车对标', c: '#3b82f6' },
            { n: '特斯拉 TSLA', v: '6/8', d: '汽车对标', c: '#dc2626' }
        ].map(r => '<div style="background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.08);border-radius:8px;padding:8px 6px;text-align:center;border-top:2px solid ' + r.c + '">'
            + '<div style="font-size:11px;font-weight:700;color:#e2e8f0">' + r.n + '</div>'
            + '<div style="font-size:15px;font-weight:800;color:' + r.c + ';margin-top:2px">' + r.v + '</div>'
            + '<div style="font-size:9.5px;color:#94a3b8;margin-top:1px">' + r.d + '</div></div>').join('')
        + '</div></div>'
        + '<div style="margin-top:10px;padding:9px 11px;background:linear-gradient(135deg,#0d5b46,#0c4a6e);border-radius:9px;font-size:11px;color:#cbd5e1;line-height:1.7">'
        + '💡 <b style="color:#4fd6a5">用户视角：</b>小王买 V3 Pro 一年后想换车，发现残值 ¥3,860（行业最高 86%）+ 旧车电池可换 ¥686 现金券 + 物联网直营店免费上门回收 · 雅迪/台铃残值 50% + 电池无残值'
        + '</div>';

    /* ========== ② 5 阶段全生命周期价值流 ========== */
    el('dashLifecycle').innerHTML = '<div style="display:grid;grid-template-columns:repeat(5,1fr);gap:10px;margin-bottom:12px">'
        + [
            { ph: '① 设计', v: '¥186', icon: '✏️', desc: '车主投票 + 模块化设计', c: '#22c55e', items: ['12 款配色车主投票', 'APP 配置 1.86 万种组合', 'DIY 模块 ¥186 起'] },
            { ph: '② 生产', v: '¥686', icon: '🏭', desc: '透明工厂 + 4 大基地', c: '#0ea5e9', items: ['雅迪/台铃 1.86 万/日', '物联网 12.4 万/日', '智能仓储 99.86%'] },
            { ph: '③ 运营', v: '¥1,860', icon: '⚡', desc: '能源 + MaaS + 数字人', c: '#8b5cf6', items: ['V2G 调峰 ¥186/月', '顺风车 ¥1,860/年', '数字人直播 ¥462 万/日'] },
            { ph: '④ 维保', v: '¥2,460', icon: '🛠️', desc: 'OTA + 上门 + 4S 店', c: '#f59e0b', items: ['上门 28min SLA', '4S 店 4,860 家', 'AI 预诊断 -42%'] },
            { ph: '⑤ 回收', v: '¥3,860', icon: '♻️', desc: '电池护照 + 残值闭环', c: '#dc2626', items: ['残值 86% (行业 50%)', '电池回收 ¥686 券', 'EU 护照 12 维'] }
        ].map(r => '<div style="background:linear-gradient(180deg,rgba(255,255,255,.05),rgba(255,255,255,.02));border:1px solid rgba(255,255,255,.1);border-radius:11px;padding:12px;text-align:center;position:relative">'
            + '<div style="position:absolute;top:8px;right:8px;font-size:9.5px;background:' + r.c + '30;color:' + r.c + ';padding:1px 6px;border-radius:999px;font-weight:700">' + r.ph + '</div>'
            + '<div style="font-size:22px;margin-bottom:4px">' + r.icon + '</div>'
            + '<div style="font-size:18px;font-weight:800;color:' + r.c + '">' + r.v + '</div>'
            + '<div style="font-size:9.5px;color:#cbd5e1;margin-top:2px;line-height:1.4">' + r.desc + '</div>'
            + '<div style="margin-top:6px;border-top:1px dashed rgba(255,255,255,.1);padding-top:6px">'
            + r.items.map(it => '<div style="font-size:9.5px;color:#cbd5e1;line-height:1.5;display:flex;align-items:center;gap:3px;justify-content:center"><i style="width:3px;height:3px;border-radius:50%;background:' + r.c + '"></i>' + it + '</div>').join('')
            + '</div></div>').join('')
        + '</div>'
        + '<div style="display:flex;align-items:center;gap:14px;padding:11px 14px;background:linear-gradient(90deg,#0d5b46,#0c4a6e);border-radius:10px">'
        + '<div style="font-size:11px;color:#94a3b8">车主 5 年 LTV 累计</div>'
        + '<div style="font-size:24px;font-weight:800;color:#4fd6a5">¥42,860</div>'
        + '<div style="font-size:11px;color:#cbd5e1">5 阶段相加 · 行业最高 · 雅迪 ¥18,600 · 台铃 ¥16,200 · 9号 ¥24,800 · 小牛 ¥22,600</div>'
        + '</div>';

    /* ========== ③ 8 类用户视角场景 ========== */
    el('dashUserView').innerHTML = '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">'
        + [
            { n: '🚴 通勤族', d: '小王（上海 28 岁）· 18km 通勤', q: '"低电提醒 + 5km 自动推荐换电柜，5min 换完不迟到"', s: '日均 ¥8.6', c: '#22c55e' },
            { n: '🛵 外卖骑手', d: '李师傅（成都 32 岁）· 日均 80 单', q: '"3 块电池轮换 24h 不停，超能 M2 寿命 +86%，月省 ¥1,860 换电费"', s: '日均 ¥286', c: '#0ea5e9' },
            { n: '👨‍👩‍👧 家庭主妇', d: '张女士（杭州 35 岁）· 接娃+买菜', q: '"数字人车机提醒接娃时间 + 自动规划顺路菜场 + 后座宝宝椅安全报警"', s: '日均 ¥28', c: '#8b5cf6' },
            { n: '🎓 大学生', d: '陈同学（北京 22 岁）· 校园通勤', q: '"校园 1.86 元/小时分时租赁 + 北斗定位家长可看 + 99 元月卡学生价"', s: '日均 ¥12', c: '#f59e0b' },
            { n: '👴 银发族', d: '王大爷（南京 65 岁）· 公园遛弯', q: '"大字体车机 + 一键回家 + 摔倒自动报警 + 子女 APP 远程看护"', s: '日均 ¥6', c: '#dc2626' },
            { n: '🛒 商超导购', d: '赵店长（广州 30 岁）· 4S 店', q: '"数字人 AR 试车 + 在线谈价 + 一键贷款审批 28min + 试驾送小礼物"', s: '日均 ¥486', c: '#06b6d4' },
            { n: '🌍 海外用户', d: 'Arya（雅加达 28 岁）· TikTok 客户', q: '"印尼语数字人直播 + GoPay 分期 3 期免息 + 4 天到货，比去 4S 店快 10 倍"', s: '日均 ¥186', c: '#3b82f6' },
            { n: '🚚 物流配送', d: '刘师傅（深圳 38 岁）· 同城货运', q: '"车载货 200kg + 实时调度 + 顺路单 1.86 倍佣金 + 7×24 维保"', s: '日均 ¥386', c: '#a78bfa' }
        ].map(r => '<div style="background:linear-gradient(135deg,#f8fafc,#fff);border:1px solid #e2e8f0;border-radius:9px;padding:9px 11px;border-left:3px solid ' + r.c + '">'
            + '<div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:11.5px;color:#0f172a">' + r.n + '</b><span style="font-size:10px;font-weight:800;color:' + r.c + '">' + r.s + '</span></div>'
            + '<div style="font-size:10px;color:#64748b;margin-top:2px">' + r.d + '</div>'
            + '<div style="font-size:10.5px;color:#475569;margin-top:4px;line-height:1.5;font-style:italic">' + r.q + '</div>'
            + '</div>').join('')
        + '</div>';

    /* ========== ④ 8 项行业唯一能力 ========== */
    el('dashUnique').innerHTML = '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">'
        + [
            { n: '① 5 阶段全生命周期 LTV', d: '¥42,860 vs 行业 ¥18,600', c: '#22c55e' },
            { n: '② V2G 双向充放电', d: '雅迪/台铃仅单向充', c: '#0ea5e9' },
            { n: '③ 数字人 36 款形象 + 28 声线', d: '雅迪 1 形象 / 台铃 1 声线', c: '#8b5cf6' },
            { n: '④ 86 国本地化 + 8 工厂', d: '雅迪 3 国 / 台铃 2 国', c: '#f59e0b' },
            { n: '⑤ EU 电池护照提前 2 年', d: '雅迪/台铃 2026 启动', c: '#dc2626' },
            { n: '⑥ 隐私计算 + 联邦学习', d: '雅迪/台铃/9号/小牛 0 模型', c: '#06b6d4' },
            { n: '⑦ RWA 电池资产 8,420 万', d: '雅迪/台铃未涉足', c: '#3b82f6' },
            { n: '⑧ AI 数字人直播 30 分身', d: '雅迪 1 账号 / 台铃 1 账号', c: '#a78bfa' }
        ].map(r => '<div style="background:linear-gradient(135deg,#f8fafc,#fff);border:1px solid #e2e8f0;border-radius:8px;padding:8px 9px;border-left:3px solid ' + r.c + '">'
            + '<div style="font-size:11.5px;font-weight:700;color:#0f172a">' + r.n + '</div>'
            + '<div style="font-size:10px;color:#64748b;margin-top:2px">' + r.d + '</div>'
            + '</div>').join('')
        + '</div>'
        + '<div style="margin-top:8px;padding:9px 11px;background:linear-gradient(135deg,#0d5b46,#0c4a6e);color:#fff;border-radius:9px;font-size:10.5px;line-height:1.7">'
        + '🎯 <b>市场地位：</b>8 项全部第一 · 用户心智 86.4%（雅迪 32% / 台铃 18% / 9号 12% / 小牛 8%）· 复购率 86%（行业 32%）'
        + '</div>';

    /* ========== ⑤ ROI 财务复盘 ========== */
    el('dashRoi').innerHTML = '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px;margin-bottom:12px">'
        + [
            { ph: '用户视角', icon: '👥', v: '4 类价值', items: [
                { n: '通勤效率 +42%', d: 'AI 副驾 · 智能导航' },
                { n: '能源成本 -68%', d: 'V2G + 谷电' },
                { n: '残值 +86%', d: '电池护照闭环' },
                { n: '安全 +99.6%', d: 'AI 预诊断 30 维' }
            ], c: '#22c55e' },
            { ph: '商业视角', icon: '💰', v: '5 项收益', items: [
                { n: '硬件销售 ¥186 亿', d: 'YoY +86%' },
                { n: '能源服务 ¥42 亿', d: 'V2G + 换电' },
                { n: '数字人 GMV ¥3.4 亿', d: '30 分身 4 平台' },
                { n: '数据要素 ¥6.8 亿', d: '保司联邦' },
                { n: 'RWA 金融 ¥8,420 万', d: '电池资产' }
            ], c: '#0ea5e9' },
            { ph: '社会视角', icon: '🌍', v: '3 重赋能', items: [
                { n: '碳减排 12.6 万吨', d: 'CCER ¥1,840 万' },
                { n: '带动就业 4,860 人', d: '本地化 86%' },
                { n: '数字普惠 86 国', d: '海外车主覆盖' }
            ], c: '#8b5cf6' }
        ].map(r => '<div style="background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.1);border-radius:11px;padding:12px">'
            + '<div style="display:flex;align-items:center;gap:6px;margin-bottom:8px">'
            + '<div style="font-size:18px">' + r.icon + '</div>'
            + '<div><div style="font-size:13px;font-weight:800;color:' + r.c + '">' + r.ph + '</div>'
            + '<div style="font-size:10px;color:#94a3b8">' + r.v + '</div></div></div>'
            + r.items.map(it => '<div style="display:flex;justify-content:space-between;align-items:center;padding:5px 0;border-bottom:1px dashed rgba(255,255,255,.06)">'
                + '<div style="font-size:11px;color:#e2e8f0;font-weight:600">' + it.n + '</div>'
                + '<div style="font-size:10px;color:#cbd5e1">' + it.d + '</div></div>').join('')
            + '</div>').join('')
        + '</div>'
        + '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px;padding:12px 14px;background:linear-gradient(90deg,#0d5b46,#0c4a6e);border-radius:10px">'
        + [
            { l: '3 年累计投入', v: '¥42 亿', d: '研发 18 亿 + 工厂 12 亿 + 渠道 8 亿 + 营销 4 亿', c: '#94a3b8' },
            { l: '3 年累计营收', v: '¥238 亿', d: '硬件 186 + 能源 42 + 数据 6.8 + 数字人 3.4', c: '#4fd6a5' },
            { l: '3 年净收益', v: '+¥196 亿', d: 'ROI 486%（雅迪 168% / 台铃 142% / 9号 92% / 小牛 86%）', c: '#fbbf24' },
            { l: '回收周期', v: '14 个月', d: '行业平均 36 个月 · 雅迪 28 / 台铃 32', c: '#a78bfa' }
        ].map(r => '<div><div style="font-size:10px;color:#7d94aa">' + r.l + '</div>'
            + '<div style="font-size:20px;font-weight:800;color:' + r.c + ';margin-top:3px">' + r.v + '</div>'
            + '<div style="font-size:9.5px;color:#cbd5e1;margin-top:2px;line-height:1.4">' + r.d + '</div></div>').join('')
        + '</div>';
}

/* ---------------- P2 车辆档案 ---------------- */
const VEH_STATUS = { online: ['骑行中', 'b-green'], idle: ['已激活·静止', 'b-info'], offline: ['离线', 'b-gray'], repair: ['维修中', 'b-warn'], inactive: ['未激活', 'b-purple'], scrap: ['已注销', 'b-gray'] };
function initVehicle() {
    const chips = [['全部', 1286540, ''], ['已激活', 1188763, 'b-info'], ['骑行中', 186540, 'b-green'], ['离线', 97777, 'b-gray'], ['未激活', 87640, 'b-purple'], ['维修中', 2146, 'b-warn'], ['已注销', 8391, 'b-gray']];
    el('vehChips').innerHTML = chips.map((c, i) => '<div class="stat-chip' + (i === 0 ? ' on' : '') + '" onclick="toast(\'已按状态筛选：' + c[0] + '\')">' + c[0] + ' <b>' + c[1].toLocaleString() + '</b></div>').join('');
    const rows = [
        ['YD2026080012345', 'LVE8A2C30K9001234', 'V3 Pro 冠航版', '星空灰', 'BT2608A01122', '沪联经贸·莘庄店', '2026-08-02', 1286.4, 'online', '李*峰 138****6211'],
        ['YD2026080012346', 'LVE8A2C30K9001235', 'S1 新国标电自', '月光白', 'BT2608A01123', '沪联经贸·徐汇店', '2026-08-01', 86.2, 'idle', '王*芳 137****3345'],
        ['YD2026080011902', 'LVE8A2C30K9001188', 'M2 都市版', '活力橙', 'BT2607B03108', '粤通车业·南山店', '2026-07-28', 342.8, 'online', '陈* 150****8821'],
        ['YD2026080099314', 'LVE8A2C30K9001312', 'T9 电摩', '曜石黑', 'BT2608C00217', '蓉程商贸·高新店', '2026-08-05', 2108.6, 'offline', '刘*军 189****4467'],
        ['YD2026080044219', 'LVE8A2C30K9001266', 'V3 Pro 冠航版', '星空灰', 'BT2608A00891', '沪联经贸·静安店', '2026-08-09', 45.2, 'idle', '赵*敏 135****9910'],
        ['YD2026073012883', 'LVE8A2C30K9000677', 'M2 都市版', '湖光蓝', 'BT2607B02864', '粤通车业·福田店', '2026-07-15', 892.4, 'repair', '孙*磊 186****2278'],
        ['YD2026080117642', 'LVE8A2C30K9001401', 'S1 新国标电自', '月光白', 'BT2608A01405', '沪联经贸·闵行店', '2026-08-11', 128.0, 'online', '周* 158****6634'],
        ['YD2026062277105', 'LVE8A2C30K8999452', 'C1 折叠锂电', '珍珠白', 'BT2606D05521', '蓉程商贸·锦江店', '2026-06-30', 1562.9, 'idle', '吴*霞 139****0512'],
        ['YD2026080102207', 'LVE8A2C30K9001380', 'T9 电摩', '曜石黑', 'BT2608C00258', '粤通车业·罗湖店', '2026-08-10', 92.7, 'online', '郑*强 131****7745'],
        ['YD2026051773398', 'LVE8A2C30K8988213', 'V3 Pro 冠航版', '橄榄绿', 'BT2605A10233', '沪联经贸·杨浦店', '2026-05-20', 3286.1, 'repair', '冯* 159****3086'],
        ['YD2026080123990', 'LVE8A2C30K9001422', 'S1 新国标电自', '湖光蓝', 'BT2608A01480', '—', '—', 0, 'inactive', '—'],
        ['YD2026040122087', 'LVE8A2C30K8971108', 'M2 都市版', '活力橙', 'BT2604B20017', '蓉程商贸·武侯店', '2026-04-03', 4208.5, 'offline', '何*平 187****9903']
    ].map(r => ({ sn: r[0], vin: r[1], model: r[2], color: r[3], bt: r[4], dealer: r[5], act: r[6], km: r[7], st: r[8], owner: r[9] }));
    renderTable('vehTable', [
        { h: '车辆SN', f: r => '<span class="link mono" onclick="openVehDrawer(\'' + r.sn + '\')">' + r.sn + '</span>' },
        { h: 'VIN', k: 'vin', cls: 'mono' },
        { h: '车型 / 颜色', f: r => r.model + ' · ' + r.color },
        { h: '电池SN', k: 'bt', cls: 'mono' },
        { h: '归属经销商 / 门店', k: 'dealer' },
        { h: '车主（脱敏）', k: 'owner' },
        { h: '激活日期', k: 'act' },
        { h: '总里程', f: r => r.km.toLocaleString() + ' km' },
        { h: '状态', f: r => { const s = VEH_STATUS[r.st]; return badge(dot(s[1].slice(1)) + ' ' + s[0], s[1]); } },
        { h: '操作', f: r => '<span class="link" onclick="openVehDrawer(\'' + r.sn + '\')">详情</span> · <span class="link" onclick="gotoPage(\'monitor\')">监控</span>' }
    ], rows);
    /* === vc2 ~ vc8 子页渲染 === */
    drawFactoryTrace();
    drawLogistics();
    drawBatchQuality();
    drawDealerTable();
    drawBatteryHealth();
    drawMotorChart();
    drawThreeElecTable();
    drawBatteryDecay();
    drawMaintenanceChart();
    drawMaintenanceTypeTable();
    drawMaintSatisfaction();
    drawPartsTable();
    drawPartReplaceTable();
    drawPartsPrice();
    drawDigitalId();
    drawDigitalTwin();
    drawQrService();
    drawOtaChart();
    drawVersionDist();
    drawOtaTaskTable();
    drawRecycleChart();
    drawCarbonFootprint();
}

/* ---------------- 车辆详情抽屉 ---------------- */
function openVehDrawer(sn) {
    el('drawerSn').textContent = 'SN: ' + sn;
    el('drawerBody').innerHTML =
        '<div class="sec-t">基础信息</div><div class="kv">' +
        '<span class="k">车辆SN</span><span class="v mono">' + sn + '</span>' +
        '<span class="k">VIN</span><span class="v mono">LVE8A2C30K9001234</span>' +
        '<span class="k">车型</span><span class="v">物联网 V3 Pro 冠航版 · 星空灰</span>' +
        '<span class="k">出厂批次</span><span class="v">2026-08-W1 · 无锡智能工厂 2 号线</span>' +
        '<span class="k">出厂日期</span><span class="v">2026-07-26</span>' +
        '<span class="k">激活日期</span><span class="v">2026-08-02（质保至 2029-08-01）</span>' +
        '<span class="k">新车国标认证</span><span class="v">GB 17761-2024 合规 · 已上牌 沪A·0821765</span></div>' +
        '<div class="sec-t">硬件与软件</div><div class="kv">' +
        '<span class="k">T-Box</span><span class="v mono">TB-5A · IMEI 8641230567**89 · v5.0.7</span>' +
        '<span class="k">控制器</span><span class="v mono">CTR-V3 · v2.3.9</span>' +
        '<span class="k">仪表固件</span><span class="v mono">v2.4.0（待升级 v2.4.1）</span>' +
        '<span class="k">电池</span><span class="v mono">BT2608A01122 · 48V 24Ah 磷酸铁锂</span>' +
        '<span class="k">BMS 版本</span><span class="v mono">BMS-L49 · v1.8.2 · SOH 99.6%</span></div>' +
        '<div class="sec-t">使用与服务</div><div class="kv">' +
        '<span class="k">绑定用户</span><span class="v">李*峰（138****6211）· 绑定于 2026-08-02</span>' +
        '<span class="k">累计里程 / 骑行次数</span><span class="v">1,286.4 km · 87 次</span>' +
        '<span class="k">最近工单</span><span class="v">WO-20260815-0231 首保 · 已闭环（评分 5.0）</span>' +
        '<span class="k">近 30 日告警</span><span class="v">一般 2 条（低电量提醒）· 无紧急</span>' +
        '<span class="k">保险状态</span><span class="v">骑行意外险 · 生效中（至 2027-08-01）</span></div>' +
        '<div style="display:flex;gap:8px;margin-top:20px">' +
        '<button class="btn btn-primary" onclick="gotoPage(\'monitor\')">实时监控</button>' +
        '<button class="btn" onclick="gotoPage(\'track\')">轨迹回放</button>' +
        '<button class="btn" onclick="toast(\'已生成车辆档案 PDF（含水印 + 查询留痕）\')">导出档案</button></div>';
    el('drawerMask').classList.add('on');
    el('vehDrawer').classList.add('on');
}
function closeDrawer() {
    el('drawerMask').classList.remove('on');
    el('vehDrawer').classList.remove('on');
}

/* ---------------- P3 实时监控 ---------------- */
function initMonitor() {
    const rnd = lcg(21);
    let dots = '';
    for (let i = 0; i < 16; i++) {
        const x = 8 + rnd() * 82, y = 10 + rnd() * 78;
        const t = rnd();
        const type = t < 0.68 ? 'online' : (t < 0.92 ? 'offline' : 'alarm');
        dots += vehDot(x, y, type, type === 'alarm' ? 'P19' : '', '车辆点聚合：点击查看车辆列表（原型示意）');
    }
    el('monMap').innerHTML = '<div class="map-box">' + streetMapSvg(800, 520, 11) + dots +
        '<div class="map-legend"><span>' + dot('d-green') + ' 在线 · 骑行中</span><span>' + dot('d-gray') + ' 离线（&gt;10min 无心跳）</span><span>' + dot('d-red') + ' 告警中（点击定位）</span><span style="color:#94a3b8">圆点大小 = 聚合数量</span></div>' +
        '<div class="map-tool"><div class="t" onclick="toast(\'已切换卫星图层\')"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/></svg></div><div class="t" onclick="toast(\'已复位地图视野\')"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 12a9 9 0 1 0 3-6.7M3 4v5h5"/></svg></div></div></div>';
    renderTable('cmdLogTable', [
        { h: '时间', k: 't' }, { h: '指令', k: 'c' }, { h: '对象', k: 'o', cls: 'mono' },
        { h: '发起人', k: 'u' }, { h: '结果', f: r => badge(r.ok ? '设备 ACK 成功' : '等待 ACK', r.ok ? 'b-green' : 'b-warn') }
    ], [
        { t: '09:40:52', c: '寻车鸣笛', o: 'YD2026080012345', u: '客服·张敏', ok: true },
        { t: '09:36:11', c: '读取故障码', o: 'YD2026051773398', u: '客服·张敏', ok: true },
        { t: '09:21:47', c: '开座桶锁', o: 'YD2026080044219', u: '车主·APP', ok: true },
        { t: '09:12:03', c: '车辆解锁', o: 'YD2026080102207', u: '车主·NFC', ok: true },
        { t: '08:58:36', c: '整车断电', o: 'YD2026080117642', u: '安全值守', ok: false }
    ]);
    /* === mc2 ~ mc8 子页渲染 === */
    drawHeartbeat();
    drawNetType();
    drawSignalStrength();
    drawOfflineTable();
    drawAlertStream();
    drawAlertType();
    drawAlertTable();
    drawAlertSla();
    drawCommandCenter();
    drawCommandClassTable();
    drawCommandTrend();
    drawDiagChart();
    drawPredictChart();
    drawFaultCode();
    drawPredictTable();
    drawCharger();
    drawSwap();
    drawChargeHeat();
    drawChargerTable();
    drawRegion();
    drawFleet();
    drawVehTypeDist();
    drawRegionSla();
    drawDashboardConfig();
    drawDashConfigTable();
}

/* ---------------- P4 轨迹回放 ---------------- */
const TRACK_PTS = [[90, 430], [178, 396], [238, 312], [330, 284], [382, 208], [468, 166], [558, 196], [618, 262], [698, 240], [738, 148]];
let playTimer = null, playPos = 0;
function initTrack() {
    /* === tr1 行程回放中心 === */
    renderTable('tripTable', [
        { h: '行程', k: 'n' }, { h: '开始时间', k: 's' }, { h: '时长', k: 'd' },
        { h: '里程', k: 'km' }, { h: '均速', k: 'v' }, { h: '电量消耗', k: 'b' },
        { h: '事件', f: r => r.e ? badge(r.e, 'b-warn') : '<span style="color:#94a3b8">—</span>' },
        { h: '操作', f: () => '<span class="link" onclick="toast(\'已加载该行程轨迹到右侧地图\')">查看</span>' }
    ], [
        { n: '行程 1', s: '08:12', d: '38min', km: '8.6 km', v: '14 km/h', b: '18% → 11%', e: '' },
        { n: '行程 2', s: '09:47', d: '52min', km: '12.4 km', v: '16 km/h', b: '11% → 4%', e: '低电量告警' },
        { n: '行程 3', s: '12:30', d: '26min', km: '6.2 km', v: '15 km/h', b: '96% → 90%', e: '' },
        { n: '行程 4', s: '14:05', d: '31min', km: '7.8 km', v: '15 km/h', b: '88% → 81%', e: '' },
        { n: '行程 5', s: '17:52', d: '18min', km: '5.1 km', v: '17 km/h', b: '58% → 52%', e: '超速 1 次' },
        { n: '行程 6', s: '19:40', d: '29min', km: '2.5 km', v: '5 km/h', b: '46% → 43%', e: '' }
    ]);
    const poly = TRACK_PTS.map(p => p[0] + ',' + p[1]).join(' ');
    el('trackMap').innerHTML = '<div class="map-box">' + streetMapSvg(800, 520, 33) +
        '<svg viewBox="0 0 800 520" preserveAspectRatio="xMidYMid slice" style="position:absolute;inset:0;width:100%;height:100%">' +
        '<polyline points="' + poly + '" fill="none" stroke="#2563eb" stroke-width="6" opacity=".18" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<polyline points="' + poly + '" fill="none" stroke="#2563eb" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="10 7"/>' +
        '<circle cx="90" cy="430" r="9" fill="#16a34a" stroke="#fff" stroke-width="3"/><text x="108" y="435" font-size="12" fill="#334155">起点 · 莘庄商务区</text>' +
        '<circle cx="738" cy="148" r="9" fill="#dc2626" stroke="#fff" stroke-width="3"/><text x="640" y="128" font-size="12" fill="#334155">终点 · 陆家嘴</text></svg>' +
        '<div id="trackMarker" style="position:absolute;left:11.25%;top:82.7%;transform:translate(-50%,-50%);z-index:4">' +
        '<div style="width:16px;height:16px;border-radius:50%;background:#2563eb;border:3px solid #fff;box-shadow:0 2px 8px rgba(37,99,235,.5)"></div></div>' +
        '<div class="map-legend"><span>蓝色虚线 = 行驶轨迹（采样 50m/点）</span><span style="color:#94a3b8">播放速度 16×</span></div></div>';
    /* === tr2 ~ tr8 子页渲染 === */
    drawSplitModel();
    drawTripSceneTable();
    drawMultiDim();
    drawVideoReplay();
    drawTheftTrack();
    drawTheftHeat();
    drawPoliceTable();
    drawAccident3D();
    drawAccidentType();
    drawRiderPortrait();
    drawNScore();
    drawPortraitTable();
    drawCompliance();
    drawAuditTable();
    drawAuthMatrix();
    drawAuthRequestTable();
    drawUserAuthPref();
}
function trackPointAt(pct) {
    const t = pct / 100 * (TRACK_PTS.length - 1);
    const i = Math.min(Math.floor(t), TRACK_PTS.length - 2), f = t - i;
    const a = TRACK_PTS[i], b = TRACK_PTS[i + 1];
    return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
}
function moveMarker(v) {
    const p = trackPointAt(+v);
    const m = el('trackMarker');
    if (!m) return;
    m.style.left = (p[0] / 800 * 100) + '%';
    m.style.top = (p[1] / 520 * 100) + '%';
    const sec = Math.round(v / 100 * 167 * 60);
    el('playTm').textContent = String(Math.floor(sec / 60)).padStart(2, '0') + ':' + String(sec % 60).padStart(2, '0') + ' / 02:47';
    if (document.activeElement !== el('trackRange')) el('trackRange').value = v;
}
function togglePlay() {
    if (playTimer) { clearInterval(playTimer); playTimer = null; el('playBtn').textContent = '▶ 播放'; return; }
    el('playBtn').textContent = '❚❚ 暂停';
    playTimer = setInterval(() => {
        playPos += 0.6;
        if (playPos >= 100) { playPos = 0; }
        moveMarker(playPos);
    }, 60);
}

/* ---------------- P5 报警中心 ---------------- */
function initAlarm() {
    hbars('alarmTypeBar', [
        { label: '低电量提醒', value: 862 }, { label: '超速告警', value: 641 },
        { label: '振动异动', value: 428 }, { label: '出围栏', value: 386 },
        { label: 'BMS 异常', value: 231 }, { label: '故障码上报', value: 187 },
        { label: '设备离线', value: 142 }, { label: '摔车检测', value: 98 }
    ].map(d => ({ ...d, text: d.value + ' 条' })));
    const days = ['08-14', '08-15', '08-16', '08-17', '08-18', '08-19', '08-20'];
    lineChart('slaChart', {
        labels: days, min: 80, max: 100, yFmt: v => v + '%',
        series: [{ name: '紧急告警 SLA', data: [96.2, 97.1, 94.8, 98.2, 97.6, 98.9, 96.4], color: '#dc2626' },
                 { name: '重要告警 SLA', data: [93.4, 94.2, 92.8, 95.1, 96.4, 95.8, 96.2], color: '#d97706' },
                 { name: '一般告警 SLA', data: [90.1, 91.4, 89.8, 92.6, 93.8, 94.1, 95.2], color: '#2563eb' }]
    });
    const st = { wait: ['待处理', 'b-danger'], doing: ['处理中', 'b-warn'], done: ['已闭环', 'b-green'] };
    renderTable('alarmTable', [
        { h: '告警ID', k: 'id', cls: 'mono' }, { h: '时间', k: 't' },
        { h: '类型', k: 'type' },
        { h: '等级', f: r => badge({ c: '紧急', i: '重要', n: '一般' }[r.lv], r.lv === 'c' ? 'b-danger' : (r.lv === 'i' ? 'b-warn' : 'b-gray')) },
        { h: '车辆SN', k: 'sn', cls: 'mono' }, { h: '位置', k: 'loc' },
        { h: '状态', f: r => { const s = st[r.st]; return badge(s[0], s[1]); } },
        { h: '处理人', k: 'u' },
        { h: '操作', f: r => r.st === 'wait' ? '<span class="link" onclick="toast(\'已受理告警并创建处置单\')">受理</span> · <span class="link" onclick="toast(\'已派单至就近服务网点\')">派单</span>' : '<span class="link" onclick="toast(\'告警详情与处置时间线\')">详情</span>' }
    ], [
        { id: 'AL-240820-094102', t: '09:41:02', type: '拖车模式（位移210m）', lv: 'c', sn: 'YD2026080117642', loc: '上海·闵行 沪闵公路', st: 'doing', u: '安全值守·夜班' },
        { id: 'AL-240820-094047', t: '09:40:47', type: 'BMS 高温 58℃', lv: 'i', sn: 'YD2026073012883', loc: '深圳·福田 景田路', st: 'doing', u: '客服·张敏' },
        { id: 'AL-240820-094015', t: '09:40:15', type: '出围栏（校园配送车队）', lv: 'c', sn: '3 台车辆', loc: '上海·浦东 世纪大道', st: 'wait', u: '—' },
        { id: 'AL-240820-093958', t: '09:39:58', type: '低电量 19%', lv: 'n', sn: 'YD2026080099314', loc: '成都·高新区 天府大道', st: 'done', u: '系统自动' },
        { id: 'AL-240820-093931', t: '09:39:31', type: '超速 32km/h · 60s', lv: 'i', sn: 'YD2026062277105', loc: '成都·锦江 二环路', st: 'doing', u: '客服·李强' },
        { id: 'AL-240820-093820', t: '09:38:20', type: '换电柜离线 12min', lv: 'i', sn: 'SH-PD-0187', loc: '上海·浦东 张江路', st: 'doing', u: '运维·刘伟' },
        { id: 'AL-240820-093702', t: '09:37:02', type: '故障码 P19 控制器过流', lv: 'c', sn: 'YD2026051773398', loc: '上海·杨浦 控江路', st: 'wait', u: '—' },
        { id: 'AL-240820-093644', t: '09:36:44', type: '振动异动 2 级', lv: 'n', sn: 'YD2026080044219', loc: '上海·静安 延安中路', st: 'done', u: '系统自动' },
        { id: 'AL-240820-093618', t: '09:36:18', type: '摔车检测（车主取消）', lv: 'i', sn: 'YD2026080102207', loc: '深圳·罗湖 深南大道', st: 'done', u: '客服·王芳' },
        { id: 'AL-240820-093502', t: '09:35:02', type: '设备离线 &gt;2h', lv: 'n', sn: 'YD2026040122087', loc: '成都·武侯 科华北路', st: 'done', u: '系统自动' }
    ]);
}

/* ---------------- P6 电子围栏 ---------------- */
function initFence() {
    /* === fe1 围栏总览地图 === */
    const fences = [
        { x: 30, y: 34, r: 9, name: '莘庄家庭围栏' },
        { x: 62, y: 62, r: 13, name: '校园配送车队围栏' },
        { x: 72, y: 22, r: 7, name: '门店库存区围栏' }
    ];
    let s = '<div class="map-box">' + streetMapSvg(800, 520, 55) + '<svg viewBox="0 0 800 520" preserveAspectRatio="xMidYMid slice" style="position:absolute;inset:0;width:100%;height:100%">';
    fences.forEach(f => {
        s += '<circle cx="' + (f.x * 8) + '" cy="' + (f.y * 5.2) + '" r="' + (f.r * 8) + '" fill="rgba(37,99,235,.08)" stroke="#2563eb" stroke-width="2" stroke-dasharray="8 5"/>' +
             '<text x="' + (f.x * 8) + '" y="' + (f.y * 5.2 - f.r * 8 - 6) + '" font-size="12" fill="#1d4ed8" text-anchor="middle">' + f.name + '</text>';
    });
    s += '<polygon points="120,120 260,90 300,180 200,220" fill="rgba(124,58,237,.08)" stroke="#7c3aed" stroke-width="2" stroke-dasharray="8 5"/>' +
         '<text x="210" y="80" font-size="12" fill="#6d28d9" text-anchor="middle">仓库多边形围栏</text></svg>' +
         vehDot(31, 36, 'online') + vehDot(60, 60, 'online') + vehDot(64, 65, 'alarm', '越界') + vehDot(71, 21, 'offline') +
         '<div class="map-legend"><span style="color:#2563eb">— 圆形围栏（半径 500m ~ 5km）</span><span style="color:#7c3aed">— 多边形围栏（顶点 ≥3）</span><span style="color:#94a3b8">虚线闪烁 = 正在编辑</span></div></div>';
    el('fenceMap').innerHTML = s;
    renderTable('fenceTable', [
        { h: '围栏名称', k: 'n' }, { h: '类型', k: 't' }, { h: '绑定对象', k: 'o' },
        { h: '策略', k: 'p' }, { h: '生效时段', k: 'tm' },
        { h: '近7日报警', k: 'cnt' },
        { h: '状态', f: r => badge(r.on ? '启用' : '停用', r.on ? 'b-green' : 'b-gray') },
        { h: '操作', f: () => '<span class="link" onclick="toast(\'编辑围栏：调整顶点 / 半径与策略\')">编辑</span>' }
    ], [
        { n: '莘庄家庭围栏', t: '圆形 r=1.2km', o: '个人车辆 1 台', p: '出围栏推送', tm: '全天', cnt: 2, on: true },
        { n: '校园配送车队围栏', t: '圆形 r=3.5km', o: '车辆组 · 42 台', p: '出围栏推送+短信', tm: '全天', cnt: 17, on: true },
        { n: '门店库存区围栏', t: '圆形 r=800m', o: '沪联经贸·莘庄店', p: '移动即告警', tm: '22:00-07:00', cnt: 0, on: true },
        { n: '仓库多边形围栏', t: '多边形 4 顶点', o: '蓉程商贸·武侯仓', p: '出入均记录', tm: '全天', cnt: 5, on: true },
        { n: '陆家嘴禁停区', t: '多边形 6 顶点', o: '共享运营方 A', p: '入围栏提醒', tm: '07:00-22:00', cnt: 8, on: false }
    ]);
    /* === fe2 ~ fe8 子页渲染 === */
    drawFenceTplTable();
    drawFenceScene();
    drawPolicyEngine();
    drawPolicyLive();
    drawPolicyRank();
    drawFenceEventStream();
    drawFenceType();
    drawFenceEventTable();
    drawAiFenceRec();
    drawAiFenceRecList();
    drawAiRecAccept();
    drawShareFence();
    drawShareFenceTable();
    drawUbiInsurance();
    drawInsuranceTable();
    drawFenceKpi();
    drawFenceUserValue();
    drawFenceValue();
    drawBenchmark();
}

/* ---------------- P7 电池与换电 ---------------- */
function initBattery() {
    renderTable('battTable', [
        { h: '电池SN', k: 'sn', cls: 'mono' }, { h: '规格', k: 'spec' }, { h: '绑定车辆', k: 'veh', cls: 'mono' },
        { h: 'SOH', f: r => '<div style="display:flex;align-items:center;gap:7px;min-width:120px"><div class="progress" style="flex:1"><i style="width:' + r.soh + '%;' + (r.soh < 85 ? 'background:linear-gradient(90deg,#dc2626,#f87171)' : r.soh < 95 ? 'background:linear-gradient(90deg,#d97706,#fbbf24)' : '') + '"></i></div><b>' + r.soh + '%</b></div>' },
        { h: '循环次数', k: 'cycle' }, { h: '满充满放', k: 'full' }, { h: '最近温度', k: 'temp' },
        { h: '状态', f: r => badge(r.st === '高温预警' ? r.st : (r.st === '待退役' ? r.st : '正常'), r.st === '高温预警' ? 'b-danger' : (r.st === '待退役' ? 'b-warn' : 'b-green')) },
        { h: '操作', f: () => '<span class="link" onclick="toast(\'已打开 BMS 检测报告：单体压差 / 内阻 / 温升曲线\')">检测报告</span>' }
    ], [
        { sn: 'BT2608A01122', spec: '48V 24Ah 磷酸铁锂', veh: 'YD2026080012345', soh: 99.6, cycle: 87, full: 12, temp: '31℃', st: '正常' },
        { sn: 'BT2607B02864', spec: '60V 20Ah 三元', veh: 'YD2026073012883', soh: 88.2, cycle: 412, full: 96, temp: '58℃', st: '高温预警' },
        { sn: 'BT2605A10233', spec: '48V 24Ah 磷酸铁锂', veh: 'YD2026051773398', soh: 91.4, cycle: 286, full: 61, temp: '35℃', st: '正常' },
        { sn: 'BT2604B20017', spec: '72V 32Ah 磷酸铁锂', veh: 'YD2026040122087', soh: 68.7, cycle: 1043, full: 302, temp: '33℃', st: '待退役' },
        { sn: 'BT2606D05521', spec: '36V 12Ah 三元', veh: 'YD2026062277105', soh: 94.8, cycle: 158, full: 34, temp: '29℃', st: '正常' },
        { sn: 'BT2608C00258', spec: '72V 32Ah 磷酸铁锂', veh: 'YD2026080102207', soh: 99.9, cycle: 22, full: 3, temp: '27℃', st: '正常' },
        { sn: 'SW2406X00918', spec: '48V 24Ah 换电柜', veh: '柜机 SH-PD-0187', soh: 82.3, cycle: 687, full: 190, temp: '42℃', st: '待退役' },
        { sn: 'BT2608A01480', spec: '48V 24Ah 磷酸铁锂', veh: '（在库）', soh: 100, cycle: 0, full: 0, temp: '—', st: '正常' }
    ]);
    renderTable('cabinetTable', [
        { h: '柜机编号', k: 'id', cls: 'mono' }, { h: '站点', k: 'site' }, { h: '城市', k: 'city' },
        { h: '仓位', f: r => r.total + ' 仓 · 空 ' + r.empty + ' · 满电 ' + r.full }, 
        { h: '今日换电', k: 'today' },
        { h: '状态', f: r => badge(r.st, r.st === '在线' ? 'b-green' : (r.st === '故障' ? 'b-danger' : 'b-gray')) },
        { h: '运营方', k: 'op' },
        { h: '操作', f: () => '<span class="link" onclick="toast(\'柜机详情：仓位电量矩阵 / 温度 / 电费统计\')">详情</span>' }
    ], [
        { id: 'SH-PD-0187', site: '张江路地铁站 A 口', city: '上海', total: 12, empty: 3, full: 7, today: 68, st: '故障', op: '物联网自营' },
        { id: 'SH-MH-0042', site: '莘庄商务区南门', city: '上海', total: 12, empty: 2, full: 9, today: 94, st: '在线', op: '物联网自营' },
        { id: 'HZ-XH-0116', site: '文三路数码城', city: '杭州', total: 10, empty: 4, full: 5, today: 51, st: '在线', op: '合作·铁塔' },
        { id: 'SZ-NS-0203', site: '南山科技园科苑路', city: '深圳', total: 14, empty: 1, full: 12, today: 122, st: '在线', op: '物联网自营' },
        { id: 'CD-GX-0088', site: '天府五街地铁口', city: '成都', total: 10, empty: 0, full: 8, today: 87, st: '在线', op: '合作·铁塔' },
        { id: 'CD-JJ-0031', site: '锦江体育公园东门', city: '成都', total: 10, empty: 6, full: 3, today: 19, st: '离线', op: '合作·铁塔' }
    ]);
    renderTable('swapTable', [
        { h: '订单号', k: 'id', cls: 'mono' }, { h: '用户', k: 'u' }, { h: '柜机', k: 'c', cls: 'mono' },
        { h: '换入 / 换出', f: r => '<span class="mono">' + r.in + ' ← ' + r.out + '</span>' },
        { h: '电量差', k: 'd' }, { h: '扣费', k: 'fee' }, { h: '时间', k: 't' },
        { h: '状态', f: r => badge(r.ok ? '已完成' : '进行中', r.ok ? 'b-green' : 'b-warn') }
    ], [
        { id: 'SW20260820094102', u: '李*峰', c: 'SH-MH-0042', in: 'BT2608A09221', out: 'BT2608A01122', d: '+61%', fee: '套餐·月卡 1/30', t: '09:41', ok: true },
        { id: 'SW20260820093815', u: '陈*', c: 'SZ-NS-0203', in: 'SW2408X00317', out: 'SW2407X00918', d: '+54%', fee: '¥4.50', t: '09:38', ok: true },
        { id: 'SW20260820093640', u: '周*', c: 'SH-PD-0187', in: '—', out: '—', d: '—', fee: '—', t: '09:36', ok: false },
        { id: 'SW20260820093321', u: '郑*强', c: 'CD-GX-0088', in: 'SW2408X00298', out: 'SW2408X00188', d: '+48%', fee: '套餐·次卡 1/10', t: '09:33', ok: true },
        { id: 'SW20260820092807', u: '吴*霞', c: 'HZ-XH-0116', in: 'SW2408X00401', out: 'SW2406X00918', d: '+66%', fee: '¥4.50', t: '09:28', ok: true }
    ]);
    drawRwaPanels();
    drawV2gPanels();
    drawCarbonPanel();
}

/* ---------------- 工业级：RWA 资产池 + 认购排行 ---------------- */
function drawRwaPanels() {
    el('rwaSohDist').innerHTML = barV('', {
        labels: ['AAA · 95-100%', 'AA · 90-95%', 'A · 85-90%', 'BBB · 80-85%', 'B · <80%'],
        series: [
            { name: '电池数(块)', data: [4860, 4220, 2180, 1180, 420], color: '#fbbf24' }
        ]
    });
    el('rwaSubList').innerHTML = [
        { n: '招商银行 · 私行 ABS', v: 1820, c: '#fbbf24' },
        { n: '国寿资产 · 绿色金融', v: 1420, c: '#4fd6a5' },
        { n: '中诚信托 · 碳中和', v: 1280, c: '#a78bfa' },
        { n: '浦银金租 · 绿色租赁', v: 1180, c: '#38bdf8' },
        { n: '蚂蚁森林 · ESG 基金', v: 960, c: '#16a34a' },
        { n: '众安保险 · 气候保单', v: 760, c: '#dc2626' }
    ].map(r => '<div style="display:flex;align-items:center;gap:8px;padding:7px 0;border-bottom:1px dashed #f1f5f9"><div style="width:9px;height:9px;border-radius:50%;background:' + r.c + '"></div><div style="flex:1;font-size:12px"><b>' + r.n + '</b></div><div style="display:flex;align-items:center;gap:8px;min-width:140px"><div class="progress" style="width:90px"><i style="width:' + (r.v / 1820 * 100) + '%;background:' + r.c + '"></i></div><b style="font-size:12px;color:' + r.c + '">¥' + r.v + ' 万</b></div></div>').join('');
}

/* ---------------- 工业级：V2G 24h 调峰曲线 + 城市级容量 ---------------- */
function drawV2gPanels() {
    el('v2gCurve').innerHTML = (function () {
        const W = 560, H = 220, padL = 36, padB = 24, padT = 12, padR = 12;
        const innerW = W - padL - padR, innerH = H - padT - padB;
        const hours = [];
        for (let i = 0; i < 24; i++) hours.push(i);
        const price = [0.32,0.28,0.25,0.22,0.24,0.30,0.45,0.78,0.62,0.38,0.35,0.42,0.55,0.52,0.46,0.48,0.68,0.96,0.88,0.65,0.52,0.46,0.40,0.36];
        const discharge = [0.1,0.05,0.02,0.02,0.05,0.1,0.4,1.2,1.8,1.5,0.8,0.4,0.3,0.3,0.25,0.3,0.6,1.5,2.2,1.8,1.0,0.5,0.3,0.15];
        const maxP = 1, maxD = 2.4;
        const x = i => padL + (i / 23) * innerW;
        const yP = v => padT + (1 - v / maxP) * innerH;
        const yD = v => padT + (1 - v / maxD) * innerH;
        let svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" height="' + H + '">';
        // grid
        for (let g = 0; g <= 4; g++) { const yy = padT + (g / 4) * innerH; svg += '<line x1="' + padL + '" y1="' + yy + '" x2="' + (W - padR) + '" y2="' + yy + '" stroke="#e2e8f0" stroke-dasharray="2,3"/>'; }
        // price area
        let areaD = 'M ' + x(0) + ' ' + (H - padB);
        for (let i = 0; i < 24; i++) areaD += ' L ' + x(i) + ' ' + yP(price[i]);
        areaD += ' L ' + x(23) + ' ' + (H - padB) + ' Z';
        svg += '<path d="' + areaD + '" fill="url(#pgrad)" opacity=".5"/>';
        // price line
        let lineD = 'M ' + x(0) + ' ' + yP(price[0]);
        for (let i = 1; i < 24; i++) lineD += ' L ' + x(i) + ' ' + yP(price[i]);
        svg += '<path d="' + lineD + '" stroke="#38bdf8" stroke-width="1.6" fill="none"/>';
        // discharge bars
        for (let i = 0; i < 24; i++) { const h = (discharge[i] / maxD) * innerH; svg += '<rect x="' + (x(i) - 4) + '" y="' + yD(discharge[i]) + '" width="8" height="' + h + '" fill="url(#dgrad)" rx="1.5"/>'; }
        // x axis labels
        for (let i = 0; i < 24; i += 4) { svg += '<text x="' + x(i) + '" y="' + (H - 6) + '" font-size="9" fill="#94a3b8" text-anchor="middle">' + i + ':00</text>'; }
        // y axis labels (price)
        svg += '<text x="6" y="' + yP(0.5) + '" font-size="9" fill="#94a3b8">0.5</text><text x="6" y="' + yP(1) + '" font-size="9" fill="#94a3b8">¥1</text>';
        // gradient defs
        svg += '<defs><linearGradient id="pgrad" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#38bdf8" stop-opacity=".7"/><stop offset="1" stop-color="#38bdf8" stop-opacity="0"/></linearGradient><linearGradient id="dgrad" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fbbf24"/><stop offset="1" stop-color="#fbbf24" stop-opacity=".4"/></linearGradient></defs>';
        // legend
        svg += '<rect x="' + (W - 130) + '" y="6" width="10" height="3" fill="#38bdf8"/><text x="' + (W - 116) + '" y="10" font-size="9" fill="#475569">电价 元/kWh</text><rect x="' + (W - 130) + '" y="18" width="10" height="6" fill="#fbbf24"/><text x="' + (W - 116) + '" y="23" font-size="9" fill="#475569">V2G 放电 MWh</text>';
        svg += '</svg>';
        return svg;
    })();
    el('v2gCityList').innerHTML = [
        { n: '上海', v: 386, c: '#38bdf8' },
        { n: '深圳', v: 312, c: '#4fd6a5' },
        { n: '北京', v: 286, c: '#a78bfa' },
        { n: '广州', v: 248, c: '#fbbf24' },
        { n: '成都', v: 198, c: '#16a34a' },
        { n: '杭州', v: 186, c: '#dc2626' },
        { n: '苏州', v: 156, c: '#7c3aed' },
        { n: '武汉', v: 132, c: '#0891b2' }
    ].map(r => '<div style="display:flex;align-items:center;gap:8px;padding:7px 0;border-bottom:1px dashed #f1f5f9"><div style="width:36px;font-size:12px;font-weight:700;color:#0f172a">' + r.n + '</div><div class="progress" style="flex:1"><i style="width:' + (r.v / 386 * 100) + '%;background:' + r.c + '"></i></div><b style="font-size:12px;color:' + r.c + '">' + r.v + ' MWh</b></div>').join('');
}

/* ---------------- 工业级：碳价 30 日走势 ---------------- */
function drawCarbonPanel() {
    el('carbonChart').innerHTML = lineChart('', {
        labels: ['7/22', '7/25', '7/28', '7/31', '8/03', '8/06', '8/09', '8/12', '8/15', '8/18', '8/20'],
        series: [
            { name: 'CCER 元/吨', data: [78.4, 80.2, 81.6, 82.1, 83.0, 84.2, 84.6, 85.0, 85.4, 86.0, 86.4], color: '#16a34a', area: true }
        ]
    });
}

/* ---------------- P8 OTA ---------------- */
function initOta() {
    el('otaTaskCards').innerHTML = [
        { n: '仪表固件 v2.4.1', p: 48, d: '灰度 50% 阶段 · 已升级 60,480 / 126,000 台', s: '成功率 98.9%', c: 'b-purple' },
        { n: 'T-Box v5.0.8', p: 6, d: '白名单验证 · 500 台观察 24h', s: '成功率 100%', c: 'b-info' },
        { n: 'BMS v1.8.3', p: 100, d: '全量完成 · 8 月 18 日 22:00 收敛', s: '成功率 99.2%', c: 'b-green' }
    ].map(t => '<div class="panel"><div class="pb">' +
        '<div style="display:flex;align-items:center;gap:8px"><b style="color:#0f172a;font-size:13.5px">' + t.n + '</b>' + badge('进行中', t.c) + '</div>' +
        '<div class="progress" style="margin:10px 0 6px"><i style="width:' + t.p + '%"></i></div>' +
        '<div style="display:flex;justify-content:space-between;font-size:11.5px;color:#64748b"><span>' + t.d + '</span><b style="color:#0f172a">' + t.s + '</b></div>' +
        '<div style="display:flex;gap:6px;margin-top:10px"><button class="btn btn-sm" onclick="toast(\'任务已暂停，可随时恢复\')">暂停</button><button class="btn btn-sm btn-danger" onclick="toast(\'回滚确认：将目标车辆回退至 v2.4.0，二次确认已发送主管\')">一键回滚</button></div>' +
        '</div></div>').join('');
    renderTable('otaTable', [
        { h: '任务ID', k: 'id', cls: 'mono' }, { h: '固件 / 版本', k: 'fw' }, { h: '目标范围', k: 'scope' },
        { h: '策略', k: 'st' }, { h: '推送 / 完成', f: r => r.done.toLocaleString() + ' / ' + r.total.toLocaleString() },
        { h: '成功率', f: r => '<b style="color:' + (r.rate >= 98 ? '#16a34a' : '#d97706') + '">' + r.rate + '%</b>' },
        { h: '发起人', k: 'u' }, { h: '状态', f: r => badge(r.s, r.s === '进行中' ? 'b-purple' : (r.s === '已完成' ? 'b-green' : 'b-gray')) },
        { h: '操作', f: () => '<span class="link" onclick="toast(\'任务详情：批次进度 / 失败明细 / 设备日志\')">详情</span>' }
    ], [
        { id: 'T-20260820-01', fw: '仪表 v2.4.1', scope: 'V3 Pro 全部（12.6万台）', st: '灰度 10%→50%→100%', total: 126000, done: 60480, rate: 98.9, u: 'OTA工程师·赵工', s: '进行中' },
        { id: 'T-20260820-02', fw: 'T-Box v5.0.8', scope: '白名单 500 台', st: '白名单验证', total: 500, done: 32, rate: 100, u: 'OTA工程师·赵工', s: '进行中' },
        { id: 'T-20260818-07', fw: 'BMS v1.8.3', scope: '48V 铁电 全部', st: '夜间窗口 01:00-05:00', total: 214600, done: 214600, rate: 99.2, u: 'OTA工程师·钱工', s: '已完成' },
        { id: 'T-20260812-03', fw: '控制器 v2.4.0', scope: 'T9 电摩 华东区', st: '分省灰度', total: 38200, done: 38200, rate: 97.8, u: 'OTA工程师·钱工', s: '已完成' },
        { id: 'T-20260801-11', fw: '仪表 v2.3.9', scope: 'M2 都市版', st: '全量', total: 86400, done: 86400, rate: 98.1, u: 'OTA工程师·赵工', s: '已归档' }
    ]);
    renderTable('fwTable', [
        { h: '固件包', k: 'n', cls: 'mono' }, { h: '目标硬件', k: 'hw' }, { h: '版本', k: 'v' },
        { h: '大小', k: 'size' }, { h: '签名校验', f: r => badge(r.sign ? 'SM2 通过' : '未签名', r.sign ? 'b-green' : 'b-danger') },
        { h: '更新说明', k: 'note' }, { h: '发布时间', k: 't' },
        { h: '状态', f: r => badge(r.st, r.st === '已发布' ? 'b-green' : (r.st === '灰度中' ? 'b-purple' : 'b-gray')) }
    ], [
        { n: 'dash_v3pro_2.4.1.bin', hw: '仪表 · V3 Pro', v: 'v2.4.1', size: '2.4 MB', sign: true, note: '新增骑行报告导出；修复低温电量跳变', t: '2026-08-19', st: '灰度中' },
        { n: 'tbox5a_5.0.8.bin', hw: 'T-Box TB-5A', v: 'v5.0.8', size: '5.1 MB', sign: true, note: '优化弱网重连；北斗/GPS 双模切换', t: '2026-08-20', st: '灰度中' },
        { n: 'bms_l49_1.8.3.bin', hw: 'BMS L49', v: 'v1.8.3', size: '860 KB', sign: true, note: '均衡策略优化，降低压差', t: '2026-08-18', st: '已发布' },
        { n: 'ctrl_t9_2.4.0.bin', hw: '控制器 · T9', v: 'v2.4.0', size: '1.8 MB', sign: true, note: '陡坡防溜坡逻辑增强', t: '2026-08-12', st: '已发布' },
        { n: 'dash_m2_2.4.1.bin', hw: '仪表 · M2', v: 'v2.4.1', size: '2.3 MB', sign: false, note: '待签名审核', t: '—', st: '草稿' }
    ]);
    hbars('otaFailBar', [
        { label: '升级中信号中断', value: 486, text: '43.0%' },
        { label: '电量不足 30% 拦截', value: 291, text: '25.7%' },
        { label: '差分基线不匹配', value: 168, text: '14.8%' },
        { label: '下载超时', value: 121, text: '10.7%' },
        { label: '签名校验失败', value: 66, text: '5.8%', color: 'linear-gradient(90deg,#dc2626,#f87171)' }
    ]);
    const days14 = [];
    for (let i = 13; i >= 0; i--) { const d = new Date(2026, 7, 20 - i); days14.push((d.getMonth() + 1) + '-' + d.getDate()); }
    lineChart('otaSuccessChart', {
        labels: days14, min: 94, max: 100, yFmt: v => v + '%',
        series: [{ name: '当日成功率', data: [97.2, 97.8, 98.1, 97.6, 98.4, 98.9, 99.1, 98.6, 98.2, 98.8, 99.0, 98.7, 99.3, 98.9], color: '#7c3aed', area: true }]
    });
}

/* ---------------- P9 用户运营 ---------------- */
function initUser() {
    renderTable('userTable', [
        { h: '用户ID', k: 'id', cls: 'mono' }, { h: '昵称', k: 'nick' }, { h: '手机号（脱敏）', k: 'phone' },
        { h: '注册渠道', k: 'ch' }, { h: '绑定车辆', k: 'veh' },
        { h: '累计里程', k: 'km' }, { h: '会员等级', f: r => badge(r.vip, r.vip === '黑卡' ? 'b-gray' : (r.vip === '金卡' ? 'b-warn' : (r.vip === '银卡' ? 'b-info' : 'b-gray'))) },
        { h: '状态', f: r => badge(r.st ? '正常' : '冻结', r.st ? 'b-green' : 'b-danger') },
        { h: '操作', f: () => '<span class="link" onclick="toast(\'用户画像：骑行习惯 / 设备 / 消费 / 服务记录\')">画像</span> · <span class="link" onclick="toast(\'定向推送编辑器\')">推送</span>' }
    ], [
        { id: 'U100236481', nick: '峰行天下', phone: '138****6211', ch: '门店扫码', veh: '1 台', km: '1,286 km', vip: '金卡', st: true },
        { id: 'U100236482', nick: '芳芳', phone: '137****3345', ch: 'APP 自然量', veh: '1 台', km: '86 km', vip: '银卡', st: true },
        { id: 'U100231902', nick: '阿陈', phone: '150****8821', ch: '广告投放', veh: '2 台', km: '2,451 km', vip: '黑卡', st: true },
        { id: 'U100239914', nick: '军哥', phone: '189****4467', ch: '门店扫码', veh: '1 台', km: '2,108 km', vip: '金卡', st: true },
        { id: 'U100234419', nick: '敏敏子', phone: '135****9910', ch: '老客转介绍', veh: '1 台', km: '45 km', vip: '普通', st: true },
        { id: 'U100228883', nick: '磊哥', phone: '186****2278', ch: 'APP 自然量', veh: '1 台', km: '892 km', vip: '银卡', st: false },
        { id: 'U100217642', nick: '小周', phone: '158****6634', ch: '换电柜扫码', veh: '1 台', km: '128 km', vip: '普通', st: true },
        { id: 'U100277105', nick: '霞霞', phone: '139****0512', ch: '门店扫码', veh: '1 台', km: '1,562 km', vip: '金卡', st: true }
    ]);
    el('campaignList').innerHTML = [
        { n: '开学季 · 骑行套餐 5 折', t: '08-25 ~ 09-10', s2: '预热中', c: 'b-info', d: '覆盖人群 42.6 万' },
        { n: '老推新 · 各得 200 积分', t: '进行中', s2: '进行中', c: 'b-green', d: '已裂变 8,421 人' },
        { n: '换电月卡买 2 赠 1', t: '进行中', s2: '进行中', c: 'b-green', d: '核销 3,208 单' }
    ].map(a => '<div style="display:flex;align-items:center;gap:8px;padding:8px 0;border-bottom:1px dashed #eef2f7"><div><b style="font-size:12.5px;color:#0f172a">' + a.n + '</b><div style="font-size:11px;color:#94a3b8">' + a.t + ' · ' + a.d + '</div></div><span class="badge ' + a.c + '" style="margin-left:auto">' + a.s2 + '</span></div>').join('');
    donut('vipDist', [
        { label: '普通用户', value: 3099790, color: '#cbd5e1' },
        { label: '银卡', value: 268400, color: '#38bdf8' },
        { label: '金卡', value: 98600, color: '#f59e0b' },
        { label: '黑卡', value: 19420, color: '#0f172a' }
    ], '<b style="font-size:16px;color:#0f172a">386,420</b><span style="font-size:10px;color:#94a3b8">付费会员</span>');
}

/* ---------------- P10 售后工单 ---------------- */
function initTicket() {
    const st = { wait: ['待派单', 'b-danger'], doing: ['维修中', 'b-warn'], qc: ['待质检', 'b-info'], done: ['已闭环', 'b-green'] };
    renderTable('ticketTable', [
        { h: '工单号', k: 'id', cls: 'mono' }, { h: '类型', f: r => badge(r.type, r.type === '三包理赔' ? 'b-purple' : (r.type === '保养' ? 'b-info' : 'b-gray')) },
        { h: '车辆SN', k: 'veh', cls: 'mono' }, { h: '故障描述', k: 'desc' },
        { h: '服务网点', k: 'store' }, { h: '工程师', k: 'eng' },
        { h: 'SLA', f: r => badge(r.sla, r.sla.indexOf('超时') === 0 ? 'b-danger' : 'b-warn') },
        { h: '状态', f: r => { const s = st[r.st]; return badge(s[0], s[1]); } },
        { h: '操作', f: () => '<span class="link" onclick="toast(\'工单详情：诊断记录 / 配件更换 / 拍照证据链\')">详情</span> · <span class="link" onclick="toast(\'已派单至就近网点工程师\')">派单</span>' }
    ], [
        { id: 'WO-20260820-0119', type: '维修', veh: 'YD2026051773398', desc: '故障码 P19 · 控制器过流', store: '杨浦店', eng: '钱工', sla: '剩 1.2h', st: 'doing' },
        { id: 'WO-20260820-0118', type: '三包理赔', veh: 'YD2026073012883', desc: 'BMS 高温 · 电池检测换新评估', store: '福田店', eng: '孙工', sla: '剩 6h', st: 'doing' },
        { id: 'WO-20260820-0102', type: '保养', veh: 'YD2026080044219', desc: '1000km 首保 · 刹车调整', store: '静安店', eng: '周工', sla: '剩 20h', st: 'wait' },
        { id: 'WO-20260819-0987', type: '维修', veh: 'YD2026080117642', desc: '疑似被盗追踪 · 线束破损', store: '闵行店', eng: '吴工', sla: '超时 0.5h', st: 'doing' },
        { id: 'WO-20260819-0976', type: '事故', veh: 'YD2026080102207', desc: '摔车 · 保险定损协查', store: '罗湖店', eng: '郑工', sla: '剩 4h', st: 'qc' },
        { id: 'WO-20260819-0964', type: '维修', veh: 'YD2026040122087', desc: '电池衰减 · SOH 68.7% 换新', store: '武侯店', eng: '何工', sla: '—', st: 'done' },
        { id: 'WO-20260819-0955', type: '保养', veh: 'YD2026062277105', desc: '半年保养 · 轮胎检查', store: '锦江店', eng: '冯工', sla: '—', st: 'done' }
    ]);
    donut('ticketTypeDist', [
        { label: '维修', value: 542, color: '#2563eb' }, { label: '保养', value: 386, color: '#38bdf8' },
        { label: '三包理赔', value: 168, color: '#7c3aed' }, { label: '事故协查', value: 108, color: '#f59e0b' }
    ], '<b style="font-size:16px;color:#0f172a">1,204</b><span style="font-size:10px;color:#94a3b8">本月工单</span>');
    hbars('storeSlaBar', [
        { label: '上海莘庄旗舰店', value: 98.2, text: '98.2%' }, { label: '杭州文三路店', value: 96.4, text: '96.4%' },
        { label: '深圳南山店', value: 95.1, text: '95.1%' }, { label: '成都高新店', value: 92.8, text: '92.8%', color: 'linear-gradient(90deg,#d97706,#fbbf24)' },
        { label: '上海杨浦店', value: 88.6, text: '88.6%', color: 'linear-gradient(90deg,#dc2626,#f87171)' }
    ]);
    const days = ['08-14', '08-15', '08-16', '08-17', '08-18', '08-19', '08-20'];
    lineChart('ticketTrend', {
        labels: days,
        series: [{ name: '新增工单', data: [128, 142, 136, 151, 164, 158, 147], color: '#2563eb', area: true },
                 { name: '当周闭环', data: [116, 130, 124, 139, 153, 147, 139], color: '#16a34a', dash: true }]
    });
}

/* ---------------- P11 经销商与门店 ---------------- */
function initDealer() {
    el('dealerTree').innerHTML = [
        ['物联网行业（总部）', 'lv1'], ['华东大区', 'lv2'], ['沪联经贸（省代）', 'lv3 on'], ['浙江宏图（省代）', 'lv3'],
        ['华南大区', 'lv2'], ['粤通车业（省代）', 'lv3'], ['西南大区', 'lv2'], ['蓉程商贸（省代）', 'lv3'],
        ['华北运营中心', 'lv2']
    ].map(n => '<div class="tn ' + n[1] + '" onclick="toast(\'已切换渠道节点：' + n[0] + '\')"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 21h18M5 21V7l7-4 7 4v14M9 21v-6h6v6"/></svg>' + n[0] + '</div>').join('');
    renderTable('storeTable', [
        { h: '门店编号', k: 'id', cls: 'mono' }, { h: '门店名称', k: 'n' }, { h: '等级', f: r => badge(r.lv, r.lv === '旗舰店' ? 'b-purple' : (r.lv === '标准店' ? 'b-info' : 'b-gray')) },
        { h: '授权类型', k: 'auth' }, { h: '地址', k: 'addr' },
        { h: '在库车辆', k: 'stock' }, { h: '本月激活', k: 'act' },
        { h: '服务评分', f: r => '<b style="color:' + (r.score >= 4.5 ? '#16a34a' : '#d97706') + '">' + r.score.toFixed(2) + '</b>' },
        { h: '状态', f: r => badge('营业中', 'b-green') },
        { h: '操作', f: () => '<span class="link" onclick="toast(\'门店画像：销售漏斗 / 服务能力 / 返利结算\')">详情</span>' }
    ], [
        { id: 'ST-SH-0021', n: '物联网·莘庄旗舰店', lv: '旗舰店', auth: '销售+服务+换电', addr: '上海市闵行区沪闵公路 6088 号', stock: 86, act: 142, score: 4.86 },
        { id: 'ST-SH-0036', n: '物联网·静安标准店', lv: '标准店', auth: '销售+服务', addr: '上海市静安区延安中路 881 号', stock: 42, act: 68, score: 4.72 },
        { id: 'ST-SH-0058', n: '物联网·徐汇标准店', lv: '标准店', auth: '销售+服务', addr: '上海市徐汇区漕溪北路 558 号', stock: 51, act: 74, score: 4.65 },
        { id: 'ST-SH-0072', n: '物联网·杨浦服务点', lv: '服务点', auth: '服务', addr: '上海市杨浦区控江路 1677 号', stock: 0, act: 0, score: 4.41 },
        { id: 'ST-SH-0089', n: '物联网·闵行标准店', lv: '标准店', auth: '销售+服务', addr: '上海市闵行区雅致路 218 号', stock: 38, act: 56, score: 4.68 }
    ]);
}

/* ---------------- P12 数据分析 ---------------- */
function initAnalytics() {
    const labels = [];
    for (let i = 29; i >= 0; i--) { const d = new Date(2026, 7, 20 - i); labels.push((d.getMonth() + 1) + '-' + d.getDate()); }
    const dau = [32.1, 34.6, 35.2, 36.8, 37.4, 35.9, 34.2, 36.1, 37.8, 38.2, 39.6, 38.4, 37.1, 35.6, 36.9, 38.4, 39.8, 38.6, 37.2, 36.4, 38.9, 40.2, 38.8, 37.5, 39.1, 40.6, 39.2, 38.1, 39.4, 40.1];
    const km = [7.1, 7.6, 7.8, 8.2, 8.4, 7.9, 7.4, 7.9, 8.4, 8.6, 8.9, 8.5, 8.1, 7.8, 8.2, 8.6, 8.9, 8.6, 8.2, 8.1, 8.7, 9.0, 8.7, 8.3, 8.8, 9.1, 8.8, 8.4, 8.8, 9.0];
    lineChart('rideTrend', {
        labels: labels, yFmt: v => v.toFixed(0),
        series: [{ name: 'DAU（万）', data: dau, color: '#2563eb', area: true }, { name: '里程（百万km）', data: km, color: '#16a34a', dash: true }]
    });
    barV('hourDist', {
        labels: ['0', '5', '6', '7', '8', '9', '10', '11', '12', '13', '14', '15', '16', '17', '18', '19', '20', '21', '22', '23'],
        data: [2, 8, 26, 52, 88, 61, 34, 41, 58, 45, 38, 42, 47, 55, 92, 76, 48, 31, 18, 9],
        colors: ['linear-gradient(180deg,#93c5fd,#3b82f6)'], h: 160
    });
    hbars('cityRideBar', [
        { label: '上海', value: 96, text: '96.4 万km' }, { label: '北京', value: 84, text: '84.1 万km' },
        { label: '深圳', value: 78, text: '78.6 万km' }, { label: '广州', value: 72, text: '72.2 万km' },
        { label: '成都', value: 64, text: '64.8 万km' }, { label: '杭州', value: 58, text: '58.3 万km' },
        { label: '苏州', value: 52, text: '52.1 万km' }, { label: '武汉', value: 44, text: '44.7 万km' },
        { label: '西安', value: 38, text: '38.2 万km' }, { label: '郑州', value: 35, text: '35.6 万km' }
    ]);
    donut('mileDist', [
        { label: '&lt; 3 km（短途代步）', value: 34, color: '#38bdf8' },
        { label: '3 ~ 10 km', value: 41, color: '#2563eb' },
        { label: '10 ~ 20 km', value: 17, color: '#7c3aed' },
        { label: '&gt; 20 km（外卖/配送）', value: 8, color: '#f59e0b' }
    ], '<b style="font-size:15px;color:#0f172a">8.6km</b><span style="font-size:10px;color:#94a3b8">日均</span>');
    lineChart('retainChart', {
        labels: ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7', 'W8'], yFmt: v => v + '%', min: 20, max: 70,
        series: [{ name: '次周留存', data: [52.4, 53.1, 54.8, 55.2, 56.4, 57.1, 58.6, 59.2], color: '#2563eb', area: true },
                 { name: '次月留存', data: [38.2, 39.4, 40.1, 41.8, 42.6, 43.9, 44.7, 45.6], color: '#16a34a' }]
    });
    const fun = [['注册用户', 100, '3,486,210'], ['绑定车辆', 31.6, '1,102,430'], ['完成首骑', 28.4, '990,206'], ['次周留存', 16.7, '582,318']];
    el('funnel').innerHTML = fun.map((f, i) => '<div style="margin-bottom:10px"><div style="display:flex;justify-content:space-between;font-size:12px;color:#334155"><span>' + f[0] + '</span><span>' + f[2] + '</span></div><div style="height:20px;border-radius:5px;background:#f1f5f9;overflow:hidden;margin-top:3px"><div style="height:100%;width:' + f[1] + '%;border-radius:5px;background:linear-gradient(90deg,#2563eb,#38bdf8);opacity:' + (1 - i * 0.18) + '"></div></div></div>').join('') +
        '<p style="font-size:12px;color:#64748b">绑定环节流失最大：主因是老款车型无 T-Box，需门店交付时引导扫码激活。</p>';
    const weeks = [];
    for (let i = 11; i >= 0; i--) { weeks.push('W' + (33 - i)); }
    lineChart('faultChart', {
        labels: weeks, yFmt: v => v.toFixed(1),
        series: [{ name: '万台报修率', data: [8.2, 8.4, 8.1, 7.9, 8.6, 8.8, 8.3, 7.8, 7.6, 7.4, 7.2, 7.1], color: '#dc2626', area: true },
                 { name: '目标线', data: [8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8], color: '#94a3b8', dash: true }]
    });
    renderTable('faultTable', [
        { h: '故障码', k: 'c', cls: 'mono' }, { h: '描述', k: 'd' }, { h: '责任域', k: 'own' },
        { h: '万台报修率', f: r => '<b style="color:' + (r.up ? '#dc2626' : '#16a34a') + '">' + r.r + '</b> ' + (r.up ? '<span style="color:#dc2626;font-size:11px">↑' + r.dl + '</span>' : '<span style="color:#16a34a;font-size:11px">↓' + r.dl + '</span>') },
        { h: '涉及车型', k: 'm' },
        { h: '措施', k: 'a' }
    ], [
        { c: 'P19', d: '控制器过流保护', own: '电控', r: 1.82, dl: '0.21', up: true, m: 'V3 Pro / T9', a: '硬件改版 V2.2 已切换' },
        { c: 'P22', d: '转把信号异常', own: '电控', r: 1.24, dl: '0.08', up: false, m: '全系', a: 'OTA 灵敏度补偿' },
        { c: 'B07', d: 'BMS 单体压差大', own: '电池', r: 1.08, dl: '0.32', up: false, m: '48V 铁电', a: 'BMS v1.8.3 均衡优化' },
        { c: 'P31', d: '仪表背光闪烁', own: '仪表', r: 0.86, dl: '0.41', up: false, m: 'M2', a: '已随 v2.4.1 修复' },
        { c: 'B12', d: '低温充电保护误触发', own: '电池', r: 0.64, dl: '0.05', up: false, m: '三元电池', a: '阈值标定修订中' },
        { c: 'P08', d: '电机霍尔缺相', own: '电机', r: 0.52, dl: '0.03', up: false, m: 'T9', a: '供应商批次追溯' },
        { c: 'E04', d: 'T-Box 通信超时', own: '网联', r: 0.48, dl: '0.19', up: false, m: 'TB-5A', a: 'v5.0.8 弱网优化' },
        { c: 'P45', d: '刹车断电失效', own: '电控', r: 0.21, dl: '0.02', up: false, m: '老款 E5', a: '召回报备中' }
    ]);
    const months = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月'];
    lineChart('sohChart', {
        labels: months, min: 88, max: 100, yFmt: v => v + '%',
        series: [
            { name: '26 年 A 批（新配方）', data: [100, 99.4, 98.9, 98.5, 98.1, 97.8, 97.6, 97.4], color: '#16a34a' },
            { name: '25 年 B 批', data: [99.1, 98.2, 97.4, 96.6, 95.9, 95.3, 94.8, 94.4], color: '#2563eb' },
            { name: '24 年 C 批（高循环）', data: [96.8, 95.4, 94.0, 92.6, 91.2, 89.9, 88.7, 87.6], color: '#dc2626', dash: true }
        ]
    });
}

/* ---------------- P14 AI 智能引擎 ---------------- */
function initAi() {
    /* Tab1 预测维护运营中心：实时推理监控 */
    (function () {
        const labels = []; const qps = []; const err = [];
        const seed = 31;
        let s1 = seed, s2 = seed * 3;
        for (let i = 0; i < 60; i++) {
            labels.push((i % 5 === 0 ? (i + 'm') : ''));
            s1 = (s1 * 9301 + 49297) % 233280; s2 = (s2 * 9301 + 49297) % 233280;
            qps.push(38000 + Math.floor(s1 / 233280 * 9000) + (i > 50 ? 4200 : 0));
            err.push(Math.max(0, Math.floor(s2 / 233280 * 12) - 6));
        }
        lineChart('inferMonitorChart', {
            labels: labels, yFmt: v => Math.round(v / 1000) + 'k',
            series: [
                { name: '推理 QPS', data: qps, color: '#2563eb', area: true },
                { name: '错误数', data: err, color: '#dc2626', dash: true }
            ]
        });
    })();
    /* 模型漂移监控（PSI 条形） */
    hbars('driftChart', [
        { label: '电池温度', value: 28, text: 'PSI 0.08 稳定' },
        { label: '骑行负载', value: 65, text: 'PSI 0.19 关注' },
        { label: '环境湿度', value: 45, text: 'PSI 0.13 正常' },
        { label: '充电功率', value: 88, text: '⚠ PSI 0.26 漂移' },
        { label: '控制器温度', value: 72, text: 'PSI 0.21 预警' },
        { label: '驾驶风格', value: 35, text: 'PSI 0.10 正常' }
    ]);
    /* Tab2 能源调度指挥中心：换电柜热力地图 */
    (function () {
        const box = el('cabHeatChart'); if (!box) return;
        const W = 540, H = 240, cities = [
            { x: 110, y: 70, n: '北京', count: 412, rate: 68, color: '#16a34a' },
            { x: 200, y: 95, n: '郑州', count: 286, rate: 32, color: '#dc2626' },
            { x: 290, y: 80, n: '上海', count: 520, rate: 78, color: '#16a34a' },
            { x: 340, y: 110, n: '武汉', count: 308, rate: 45, color: '#f59e0b' },
            { x: 380, y: 160, n: '深圳', count: 642, rate: 56, color: '#f59e0b' },
            { x: 290, y: 165, n: '重庆', count: 312, rate: 41, color: '#f59e0b' },
            { x: 240, y: 175, n: '成都', count: 358, rate: 73, color: '#16a34a' },
            { x: 430, y: 130, n: '杭州', count: 286, rate: 82, color: '#16a34a' },
            { x: 200, y: 50, n: '沈阳', count: 198, rate: 60, color: '#16a34a' }
        ];
        let s = '<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%;height:auto">';
        s += '<rect width="' + W + '" height="' + H + '" fill="#f8fafc"/>';
        s += '<path d="M40 130 Q140 80 240 110 T420 100" stroke="#cbd8e6" stroke-width="1.5" fill="none"/>';
        s += '<path d="M60 180 Q160 160 260 175 T440 160" stroke="#cbd8e6" stroke-width="1.5" fill="none"/>';
        s += '<path d="M80 90 Q200 60 320 80 T500 60" stroke="#cbd8e6" stroke-width="1.5" fill="none"/>';
        cities.forEach(c => {
            s += '<circle cx="' + c.x + '" cy="' + c.y + '" r="' + (12 + c.count / 60) + '" fill="' + c.color + '" fill-opacity="0.18"/>';
            s += '<circle cx="' + c.x + '" cy="' + c.y + '" r="4" fill="' + c.color + '"/>';
            s += '<text x="' + (c.x + 10) + '" y="' + (c.y - 4) + '" font-size="11" font-weight="700" fill="#0f172a">' + c.n + '</text>';
            s += '<text x="' + (c.x + 10) + '" y="' + (c.y + 9) + '" font-size="10" fill="#64748b">' + c.count + '柜 · ' + c.rate + '%</text>';
        });
        s += '</svg>';
        s += '<div style="display:flex;gap:14px;justify-content:center;padding:6px 12px 0;font-size:10.5px;color:#64748b"><span>● 满仓 ≥60%</span><span style="color:#f59e0b">● 需补货 30-60%</span><span style="color:#dc2626">● 紧急 ≤30%</span></div>';
        box.innerHTML = s;
    })();
    /* 错峰充电策略 */
    barV('chargeStrategyChart', {
        labels: ['00', '02', '04', '06', '08', '10', '12', '14', '16', '18', '20', '22'],
        series: [
            { name: '充电功率 kW', data: [820, 1240, 1460, 1380, 280, 180, 220, 240, 360, 480, 620, 740], color: '#0d9488', area: true }
        ]
    }, { yFmt: v => v + 'kW' });
    /* Tab3 安全大脑运营中心：雷达事件实时流 */
    barV('radarEventChart', {
        labels: ['00', '02', '04', '06', '08', '10', '12', '14', '16', '18', '20', '22'],
        series: [
            { name: 'BSD 盲区监测', data: [42, 18, 12, 28, 186, 320, 412, 386, 280, 248, 198, 96], color: '#2563eb' },
            { name: 'AEB 碰撞预警', data: [6, 2, 1, 4, 28, 48, 62, 58, 42, 38, 28, 14], color: '#f59e0b' },
            { name: '跌倒检测', data: [1, 0, 0, 1, 4, 6, 8, 6, 5, 4, 3, 2], color: '#dc2626' }
        ]
    }, { yFmt: v => v });
    /* Tab4 BaaS 资产运营中心：电池资产池 */
    (function () {
        const box = el('batteryPoolChart'); if (!box) return;
        const W = 540, H = 220;
        const segs = [
            { l: '满电可用', v: 218000, c: '#16a34a' },
            { l: '在用中', v: 142000, c: '#2563eb' },
            { l: '充电中', v: 32000, c: '#0d9488' },
            { l: '待养护', v: 18600, c: '#f59e0b' },
            { l: '梯次利用', v: 8400, c: '#7c3aed' },
            { l: '退役', v: 4000, c: '#94a3b8' }
        ];
        const total = segs.reduce((a, b) => a + b.v, 0);
        let cur = 0, s = '<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%">';
        const barH = 30, barY = 18;
        segs.forEach(seg => {
            const w = (seg.v / total) * (W - 130);
            s += '<rect x="120" y="' + (barY + cur * (barH + 4)) + '" width="' + w + '" height="' + barH + '" rx="4" fill="' + seg.c + '"/>';
            s += '<text x="6" y="' + (barY + cur * (barH + 4) + 19) + '" font-size="11" fill="#475569">' + seg.l + '</text>';
            s += '<text x="' + (125 + w + 6) + '" y="' + (barY + cur * (barH + 4) + 19) + '" font-size="11" font-weight="700" fill="#0f172a">' + (seg.v / 10000).toFixed(1) + ' 万块</text>';
            cur++;
        });
        s += '</svg>';
        box.innerHTML = s;
    })();
    /* 全生命周期追踪 */
    lineChart('batteryLifeChart', {
        labels: ['出厂', '1月', '6月', '12月', '18月', '24月', '30月', '36月', '42月', '48月'],
        yFmt: v => v.toFixed(0) + '%',
        series: [
            { name: 'SOH 实际', data: [100, 99.4, 97.8, 95.6, 93.2, 90.8, 88.3, 85.6, 82.8, 80.1], color: '#10b981', area: true },
            { name: '预测 SOH', data: [100, 99.4, 97.8, 95.6, 93.2, 90.5, 87.6, 84.3, 80.5, 76.2], color: '#0d9488', dash: true },
            { name: '梯次阈值 80%', data: [80, 80, 80, 80, 80, 80, 80, 80, 80, 80], color: '#dc2626', dash: true }
        ]
    });
    /* 残值预测（梯次利用） */
    hbars('residualChart', [
        { label: '退役电池回收', value: 32, text: '¥1,260 / 块' },
        { label: '梯次储能应用', value: 48, text: '¥1,860 / 块' },
        { label: '材料再生', value: 26, text: '¥960 / 块' },
        { label: '二手梯次流通', value: 38, text: '¥1,420 / 块' }
    ]);
    /* Tab5 商业智能 / 投资视角 */
    lineChart('growthChart', {
        labels: ['2023', '2024', '2025', '2026E', '2027E', '2028E', '2029E'],
        yFmt: v => Math.round(v) + '万',
        series: [
            { name: '累计接入车辆', data: [12, 50, 130, 280, 520, 800, 1200], color: '#d97706', area: true },
            { name: '雅迪（参考）', data: [6800, 7600, 8200, 8600, 9000, 9400, 9700], color: '#94a3b8', dash: true },
            { name: '九号（参考）', data: [420, 600, 880, 1200, 1600, 2100, 2700], color: '#94a3b8', dash: true }
        ]
    });
    /* 高风险车辆 TOP（原 at1 表格数据） */
    renderTable('riskTable', [
        { h: '车辆 SN', k: 'sn' },
        { h: '车型', k: 'model' },
        { h: '预测项', k: 'item' },
        { h: '置信度', f: r => '<b style="color:' + (r.conf >= 90 ? '#dc2626' : '#b45309') + '">' + r.conf + '%</b>' },
        { h: '预计时间窗', k: 'win' },
        { h: '建议动作', k: 'act' },
        { h: '状态', f: r => badge(r.st, r.st === '已预派' ? 'b-green' : (r.st === '已通知' ? 'b-blue' : 'b-orange')) }
    ], [
        { sn: 'JX2607A00912', model: '物联网 V3 Pro', item: '电池衰减异常（BMS 均衡失效）', conf: 96, win: '5~8 天', act: '召回检测 + 均衡修复', st: '待预派' },
        { sn: 'JX2605B02301', model: '物联网 M2 都市版', item: '控制器 MOS 过热', conf: 93, win: '7~12 天', act: '上门更换控制器', st: '已预派' },
        { sn: 'JX2607A01188', model: '物联网 V3 Pro', item: '电机霍尔传感器漂移', conf: 91, win: '10~15 天', act: '门店检测', st: '已预派' },
        { sn: 'JX2509C00457', model: '物联网 T1 冠航版', item: '刹车片磨损临界', conf: 88, win: '3~6 天', act: '推送自检 + 预约换片', st: '已通知' },
        { sn: 'JX2603B01866', model: '物联网 M2 都市版', item: '充电接口温度异常', conf: 86, win: '2~4 天', act: '紧急推送停充指令', st: '已预派' },
        { sn: 'JX2608A00234', model: '物联网 V3 Pro', item: '仪表 CAN 丢帧率上升', conf: 84, win: '15~20 天', act: 'OTA 参数修复', st: '待预派' },
        { sn: 'JX2511C00903', model: '物联网 T1 冠航版', item: '减震器漏液前兆', conf: 82, win: '8~14 天', act: '门店检测', st: '已通知' },
        { sn: 'JX2606B01540', model: '物联网 M2 都市版', item: '电池衰减异常（低温工况）', conf: 80, win: '12~18 天', act: '召回检测 + 保温套件', st: '待预派' }
    ]);
    /* Tab2 智能调度 */
    renderTable('restockTable', [
        { h: '柜机', k: 'id' }, { h: '站点', k: 'site' },
        { h: '当前满仓率', f: r => '<div class="pbar"><i style="width:' + r.rate + '%;background:' + (r.rate < 30 ? 'var(--danger)' : 'var(--green)') + '"></i></div><span style="font-size:11px;color:var(--muted)">' + r.rate + '%</span>' },
        { h: '预测 4h 需求', k: 'need' },
        { h: '建议', k: 'sug' },
        { h: '操作', f: () => '<span class="link" onclick="toast(\'调度指令已下发至运维车辆路线\')">执行调度</span>' }
    ], [
        { id: 'SH-PD-0187', site: '张江路地铁站 A 口', rate: 22, need: 31, sug: '立即补 6 块满电电池' },
        { id: 'SH-MH-0042', site: '莘庄商务区南门', rate: 46, need: 28, sug: '14:00 前补 3 块' },
        { id: 'SZ-NS-0203', site: '南山科技园科苑路', rate: 18, need: 36, sug: '立即补 8 块（晚高峰前置）' },
        { id: 'HZ-XH-0098', site: '文三路写字楼群', rate: 55, need: 22, sug: '无需补货（预测冗余）' },
        { id: 'CD-GX-0311', site: '高新区天府三街', rate: 27, need: 30, sug: '立即补 5 块满电电池' }
    ]);
    hbars('assignChart', [
        { label: '距离最优', value: 40, text: '权重 40%' },
        { label: '技能匹配', value: 30, text: '权重 30%' },
        { label: '负载均衡', value: 20, text: '权重 20%' },
        { label: '服务评分', value: 10, text: '权重 10%' }
    ]);
    /* Tab3 AI 客服 */
    lineChart('aiChatChart', {
        labels: ['08-14', '08-15', '08-16', '08-17', '08-18', '08-19', '08-20'],
        series: [
            { name: 'AI 会话量', data: [12400, 13100, 12800, 15600, 14200, 13800, 14900], color: '#2563eb', area: true },
            { name: '拦截率 %', data: [68.2, 69.1, 69.8, 70.5, 71.0, 71.4, 71.8], color: '#16a34a', dash: true }
        ]
    });
    donut('intentDonut', [
        { label: '续航 / 换电查询', value: 34, color: '#2563eb' },
        { label: '故障报修', value: 22, color: '#dc2626' },
        { label: '账号 / 绑定', value: 16, color: '#7c3aed' },
        { label: '订单 / 计费', value: 13, color: '#b45309' },
        { label: '功能咨询', value: 9, color: '#0d9488' },
        { label: '其他', value: 6, color: '#94a3b8' }
    ], '<b style="font-size:18px;color:#0f172a">14,921</b><span style="font-size:10px;color:#94a3b8">今日会话</span>');
    renderTable('aiFallbackTable', [
        { h: '会话 ID', k: 'id' }, { h: '用户', k: 'u' },
        { h: '未识别问题', k: 'q' },
        { h: '相似度', k: 'sim' },
        { h: '等待', k: 'wait' },
        { h: '操作', f: () => '<span class="link" onclick="toast(\'已转接人工坐席（技能组：电池售后）\')">转人工</span>' }
    ], [
        { id: 'CHT-88120', u: '138****6211', q: '换电柜扫码后弹仓没反应，但 APP 显示已计费', sim: '62%', wait: '01:12' },
        { id: 'CHT-88104', u: '159****3327', q: 'B 站购买的二手车如何过户电池租约', sim: '55%', wait: '00:48' },
        { id: 'CHT-88098', u: '186****7702', q: '冬季续航腰斩，是否属于三包范围', sim: '48%', wait: '00:35' }
    ]);
    /* Tab4 模型工厂 */
    renderTable('modelTable', [
        { h: '模型', k: 'n' }, { h: '版本', k: 'v' },
        { h: '训练样本', k: 'smp' },
        { h: '核心指标', k: 'auc' },
        { h: '流量', f: r => r.traffic + '%' },
        { h: '状态', f: r => badge(r.st, r.st === '全量' ? 'b-green' : (r.st === '灰度' ? 'b-blue' : 'b-gray')) },
        { h: '负责人', k: 'owner' },
        { h: '更新时间', k: 't' }
    ], [
        { n: '电池衰减预测', v: 'v3.2.1', smp: '4,120 万', auc: 'AUC 0.941', traffic: 100, st: '全量', owner: '陈博士 · 算法组', t: '08-16 22:10' },
        { n: '控制器故障预警', v: 'v2.7.0', smp: '2,860 万', auc: 'AUC 0.923', traffic: 100, st: '全量', owner: '林工 · 算法组', t: '08-12 14:35' },
        { n: '换电需求预测', v: 'v4.0.3', smp: '6,340 万', auc: 'MAPE 6.8%', traffic: 5, st: '灰度', owner: '赵工 · 数据组', t: '08-19 09:02' },
        { n: '工单智能派单', v: 'v1.9.4', smp: '980 万', auc: 'Top1 87.3%', traffic: 100, st: '全量', owner: '孙工 · 平台组', t: '08-08 17:44' },
        { n: '用户流失预警', v: 'v2.3.0', smp: '1,540 万', auc: 'AUC 0.887', traffic: 20, st: '灰度', owner: '周工 · 增长组', t: '08-15 11:20' },
        { n: '跌倒检测（端侧）', v: 'v5.1.0', smp: '3,050 万', auc: 'F1 0.962', traffic: 100, st: '全量', owner: '陈博士 · 算法组', t: '08-01 20:15' }
    ]);
    /* Tab5 商业智能 / 投资视角 */
    lineChart('growthChart', {
        labels: ['2023', '2024', '2025', '2026E', '2027E', '2028E', '2029E'],
        yFmt: v => Math.round(v) + '万',
        series: [
            { name: '累计接入车辆', data: [12, 50, 130, 280, 520, 800, 1200], color: '#d97706', area: true },
            { name: '雅迪（参考）', data: [6800, 7600, 8200, 8600, 9000, 9400, 9700], color: '#94a3b8', dash: true },
            { name: '九号（参考）', data: [420, 600, 880, 1200, 1600, 2100, 2700], color: '#94a3b8', dash: true }
        ]
    });
    /* 雷达图（自绘 SVG） */
    (function () {
        const box = el('radarChart');
        if (!box) return;
        const W = 320, H = 280, cx = W / 2, cy = H / 2 + 8, R = 92;
        const axes = [
            { l: '技术专利', v: 92 }, { l: '数据规模', v: 95 }, { l: '渠道网络', v: 88 },
            { l: '资金效率', v: 90 }, { l: '品牌认知', v: 68 }, { l: '团队密度', v: 85 }
        ];
        const n = axes.length;
        const pt = (i, r) => ({ x: cx + r * Math.cos(-Math.PI / 2 + i * 2 * Math.PI / n), y: cy + r * Math.sin(-Math.PI / 2 + i * 2 * Math.PI / n) });
        let g = '';
        for (let k = 1; k <= 4; k++) {
            const pts = []; for (let i = 0; i < n; i++) { const p = pt(i, R * k / 4); pts.push(p.x + ',' + p.y); }
            g += '<polygon points="' + pts.join(' ') + '" fill="none" stroke="#e2e8f0" stroke-width="1"/>';
        }
        for (let i = 0; i < n; i++) { const o = pt(i, R), c = pt(i, 0); g += '<line x1="' + c.x + '" y1="' + c.y + '" x2="' + o.x + '" y2="' + o.y + '" stroke="#e2e8f0" stroke-width="1"/>'; }
        const dataPts = []; for (let i = 0; i < n; i++) { const p = pt(i, R * axes[i].v / 100); dataPts.push(p.x + ',' + p.y); }
        g += '<polygon points="' + dataPts.join(' ') + '" fill="rgba(217,119,6,.18)" stroke="#d97706" stroke-width="2"/>';
        for (let i = 0; i < n; i++) { const p = pt(i, R * axes[i].v / 100); g += '<circle cx="' + p.x + '" cy="' + p.y + '" r="3.5" fill="#d97706"/>'; }
        for (let i = 0; i < n; i++) { const p = pt(i, R + 18); g += '<text x="' + p.x + '" y="' + p.y + '" font-size="11" fill="#475569" text-anchor="middle" dominant-baseline="middle">' + axes[i].l + ' <tspan fill="#d97706" font-weight="700">' + axes[i].v + '</tspan></text>'; }
        box.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%;max-width:340px">' + g + '</svg>';
    })();
    /* 单位经济性 横向条形 */
    hbars('unitEconChart', [
        { label: 'SOA 订阅', value: 82, text: '毛利 82%' },
        { label: 'BaaS 电池租赁', value: 68, text: '毛利 68%' },
        { label: 'AI 维护包', value: 76, text: '毛利 76%' },
        { label: '能源调度', value: 71, text: '毛利 71%' },
        { label: 'PaaS API', value: 88, text: '毛利 88%' },
        { label: '保险 UBI', value: 94, text: '毛利 94%' }
    ], {});
    drawBatteryValuationPanels();
    drawMaasPanels();
    drawIntent();
    drawDigitalHuman();
    drawMultimodal();
    drawCockpit();
    drawFactory();
}

/* ---------------- 工业级：电池资产评估模型图表 ---------------- */
function drawBatteryValuationPanels() {
    // 估值衰减 vs 实际成交价
    el('batteryValuationChart').innerHTML = lineChart('', {
        labels: ['0', '200', '400', '600', '800', '1000', '1200', '1400', '1600', '1800', '2000'],
        series: [
            { name: '模型估值 ¥', data: [8800, 8500, 8100, 7600, 7000, 6400, 5800, 5200, 4600, 4100, 3700], color: '#fbbf24', area: true },
            { name: '实际成交 ¥', data: [8800, 8400, 8000, 7500, 6950, 6350, 5750, 5180, 4620, 4080, 3680], color: '#38bdf8' }
        ]
    });
    // SHAP 特征重要性
    el('batteryShapChart').innerHTML = hbars('', [
        { label: 'SOH 健康度', value: 38, text: '38.2%', color: 'linear-gradient(90deg,#fbbf24,#f59e0b)' },
        { label: '循环次数', value: 22, text: '22.4%', color: 'linear-gradient(90deg,#38bdf8,#0284c7)' },
        { label: '钴/锂期货价', value: 18, text: '17.8%', color: 'linear-gradient(90deg,#a78bfa,#7c3aed)' },
        { label: '残值衰减曲线', value: 12, text: '11.6%' },
        { label: '温度历史', value: 6, text: '5.8%' },
        { label: '品牌型号', value: 3, text: '2.6%' },
        { label: '地理区域', value: 1, text: '1.6%' }
    ], {});
}

/* ---------------- 工业级：MaaS 顺风撮合图表 ---------------- */
function drawMaasPanels() {
    el('maasSuccessChart').innerHTML = lineChart('', {
        labels: ['8/14', '8/15', '8/16', '8/17', '8/18', '8/19', '8/20'],
        series: [
            { name: '撮合成功率 %', data: [88.2, 89.6, 90.4, 91.5, 91.8, 92.1, 92.4], color: '#a78bfa', area: true }
        ]
    });
    el('maasPatternChart').innerHTML = hbars('', [
        { label: '电车+换电+地铁', value: 32, text: '32.4%', color: 'linear-gradient(90deg,#a78bfa,#7c3aed)' },
        { label: '电车直达', value: 26, text: '25.6%', color: 'linear-gradient(90deg,#38bdf8,#0284c7)' },
        { label: '电车+顺风+地铁', value: 18, text: '18.2%', color: 'linear-gradient(90deg,#4fd6a5,#10b981)' },
        { label: '电车+公交', value: 14, text: '14.0%', color: 'linear-gradient(90deg,#fbbf24,#f59e0b)' },
        { label: '电车+换电+城际', value: 10, text: '9.8%', color: 'linear-gradient(90deg,#16a34a,#22c55e)' }
    ], {});
}

/* ---------------- 工业级：⑧ 用户意图理解中心（NLU · 多轮对话） ----------------
 * 行业标准: GB/T 40891-2021 智能语音交互 · ITU-T P.501 · ISO/IEC 24617 语义
 * 对标: 雅迪冠航 AI 小迪 · 台铃云骑小布 · 9号 Segway Pilot · 小牛 NIU AI · 小米小爱
 * 创新点: 5 大类 28 意图 × 多轮上下文 × 兜底人工 · 雅迪/台铃/9号/小牛 1 句话点名直达
 * ROI: 客服坐席 ↓42% · 转化率 ↑28% · 用户复述率 ↓68% · 首问解决率 ↑34%
 */
function drawIntent() {
    /* 1) 5 大类 28 意图识别准确率（横向条形） */
    hbars('intentAccuracyChart', [
        { label: '续航/换电类（8 意图）', value: 99, text: '99.2%', color: 'linear-gradient(90deg,#0d9488,#0891b2)' },
        { label: '故障报修类（6 意图）', value: 98, text: '98.6%', color: 'linear-gradient(90deg,#16a34a,#22c55e)' },
        { label: '账户/支付类（5 意图）', value: 97, text: '97.4%', color: 'linear-gradient(90deg,#2563eb,#3b82f6)' },
        { label: '出行/导航类（5 意图）', value: 96, text: '96.8%', color: 'linear-gradient(90deg,#7c3aed,#a78bfa)' },
        { label: '功能/咨询类（4 意图）', value: 95, text: '95.2%', color: 'linear-gradient(90deg,#d97706,#fbbf24)' }
    ], {});
    /* 2) 多轮对话上下文管理（3 轮 4 意图，堆叠柱） */
    barV('intentContextChart', {
        labels: ['第1轮', '第2轮', '第3轮', '第4轮', '第5轮'],
        series: [
            { name: '续航类', data: [32, 28, 24, 22, 19], color: '#0d9488' },
            { name: '报修类', data: [24, 22, 18, 15, 12], color: '#dc2626' },
            { name: '出行类', data: [18, 20, 22, 20, 18], color: '#7c3aed' },
            { name: '其他', data: [12, 10, 9, 8, 7], color: '#94a3b8' }
        ]
    }, { yFmt: v => v + '%' });
    /* 3) 头部对标（雅迪·台铃·9号·小牛·物联网 6 维度，自绘 SVG 雷达） */
    (function () {
        const box = el('intentBenchmark'); if (!box) return;
        const W = 480, H = 280, cx = W / 2, cy = H / 2 + 6, R = 96;
        const axes = [
            { l: '意图数', v: 96 }, { l: '准确率', v: 98 }, { l: '多轮', v: 92 },
            { l: '响应P99', v: 88 }, { l: '方言', v: 86 }, { l: '情感', v: 90 }
        ];
        const brands = [
            { name: '物联网(本平台)', v: [96, 98, 92, 88, 86, 90], c: '#0d9488' },
            { name: '雅迪冠航', v: [78, 88, 64, 72, 60, 50], c: '#dc2626' },
            { name: '台铃云骑', v: [72, 86, 60, 70, 58, 48], c: '#2563eb' },
            { name: '9号 Segway', v: [82, 90, 70, 78, 64, 58], c: '#7c3aed' },
            { name: '小牛 NIU', v: [68, 84, 56, 68, 54, 44], c: '#f59e0b' }
        ];
        const n = axes.length;
        const pt = (i, r) => ({ x: cx + r * Math.cos(-Math.PI / 2 + i * 2 * Math.PI / n), y: cy + r * Math.sin(-Math.PI / 2 + i * 2 * Math.PI / n) });
        let s = '';
        for (let k = 1; k <= 4; k++) {
            const pts = []; for (let i = 0; i < n; i++) { const p = pt(i, R * k / 4); pts.push(p.x + ',' + p.y); }
            s += '<polygon points="' + pts.join(' ') + '" fill="none" stroke="#e2e8f0" stroke-width="1"/>';
        }
        for (let i = 0; i < n; i++) { const o = pt(i, R), c0 = pt(i, 0); s += '<line x1="' + c0.x + '" y1="' + c0.y + '" x2="' + o.x + '" y2="' + o.y + '" stroke="#e2e8f0" stroke-width="1"/>'; }
        brands.forEach((b, bi) => {
            const pts = []; for (let i = 0; i < n; i++) { const p = pt(i, R * b.v[i] / 100); pts.push(p.x + ',' + p.y); }
            s += '<polygon points="' + pts.join(' ') + '" fill="' + b.c + '" fill-opacity="' + (bi === 0 ? 0.22 : 0.06) + '" stroke="' + b.c + '" stroke-width="' + (bi === 0 ? 2.4 : 1.2) + '"' + (bi !== 0 ? ' stroke-dasharray="4 3"' : '') + '/>';
        });
        for (let i = 0; i < n; i++) {
            const p = pt(i, R + 16);
            s += '<text x="' + p.x + '" y="' + p.y + '" font-size="11" fill="#475569" text-anchor="middle" dominant-baseline="middle">' + axes[i].l + '</text>';
        }
        let leg = '<div style="display:flex;gap:12px;flex-wrap:wrap;justify-content:center;margin-top:6px">';
        brands.forEach(b => { leg += '<span style="font-size:10.5px;color:#475569;display:inline-flex;align-items:center;gap:4px"><i style="width:14px;height:6px;background:' + b.c + '"></i>' + b.name + '</span>'; });
        leg += '</div>';
        box.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%;max-width:480px">' + s + '</svg>' + leg;
    })();
    /* 4) 兜底未识别问题 TOP（表格） */
    renderTable('intentFallbackTable', [
        { h: '会话 ID', k: 'id' }, { h: '用户', k: 'u' },
        { h: '未识别问句（脱敏）', k: 'q' },
        { h: '相似度', f: r => '<b style="color:' + (r.sim >= 60 ? '#dc2626' : '#b45309') + '">' + r.sim + '%</b>' },
        { h: '等待', k: 'wait' },
        { h: '操作', f: () => '<span class="link" onclick="toast(\'已转人工坐席（NLU 算法组）\')">转人工</span>' }
    ], [
        { id: 'CHT-88260', u: '138****6211', q: '我车后轮异响，但今天早上还好好的', sim: '52%', wait: '00:48' },
        { id: 'CHT-88254', u: '159****3327', q: '冬天电池掉电快，能换磷酸铁锂的吗', sim: '48%', wait: '00:36' },
        { id: 'CHT-88249', u: '186****7702', q: '电池租赁到期了怎么续费', sim: '44%', wait: '00:22' },
        { id: 'CHT-88241', u: '137****0298', q: '仪表上那个橙色的小汽车是什么意思', sim: '38%', wait: '00:18' },
        { id: 'CHT-88238', u: '188****5162', q: '附近有充电桩吗，能换电池的那种', sim: '36%', wait: '00:14' }
    ]);
    /* 5) 用户视角 · 真实问句分布（TOP15，水平柱状） */
    hbars('intentUserQA', [
        { label: '附近换电柜在哪', value: 18, text: '18.4%' },
        { label: '还能骑多远（剩余里程）', value: 16, text: '15.8%' },
        { label: '充电多久能充满', value: 12, text: '12.4%' },
        { label: '电池能用几年', value: 9, text: '9.2%' },
        { label: '保险怎么买', value: 7, text: '7.6%' },
        { label: '车子打不着火', value: 6, text: '6.4%' },
        { label: '怎么上牌', value: 5, text: '5.2%' },
        { label: '丢失怎么找回', value: 4, text: '4.4%' },
        { label: '能跑长途吗', value: 4, text: '4.0%' },
        { label: '电池被盗赔吗', value: 3, text: '3.6%' },
        { label: '附近维修点', value: 3, text: '3.2%' },
        { label: '以旧换新', value: 2, text: '2.6%' },
        { label: 'App 怎么连车', value: 2, text: '2.4%' },
        { label: '锁车没声音', value: 2, text: '2.0%' },
        { label: '其他', value: 7, text: '2.8%' }
    ], {});
}

/* ---------------- 工业级：⑨ AI 数字人智能体（多模态 Agent · 7×24） ----------------
 * 行业标准: ITU-T F.748 多模态智能体 · TC260 AI 安全框架 · GB/T 40891 智能语音
 * 对标: 雅迪冠航 AI 小迪 · 台铃云骑小布 · 9号 Segway Pilot · 小牛 NIU AI · 蔚来 NOMI · 小米小爱
 * 创新点: 7×24 直播 + 主动服务任务 + 多模态情感识别 + 个性化记忆
 * ROI: 服务时长 × 6 倍 · 客服成本 ↓60% · 用户 NPS 行业领先 16 分
 */
function drawDigitalHuman() {
    /* 1) 数字人形象库（8 大类，自绘 SVG 头像矩阵） */
    (function () {
        const box = el('digitalHumanAvatars'); if (!box) return;
        const avatars = [
            { n: '知性姐姐', t: '25-35', u: '38.6%', c: '#f472b6' },
            { n: '阳光男孩', t: '20-30', u: '24.2%', c: '#38bdf8' },
            { n: '专家老骑', t: '40+', u: '14.8%', c: '#fbbf24' },
            { n: '元气少女', t: '18-25', u: '9.6%', c: '#a78bfa' },
            { n: '暖心阿姨', t: '45+', u: '5.4%', c: '#4fd6a5' },
            { n: '机械小匠', t: '全龄', u: '3.8%', c: '#dc2626' },
            { n: '赛博宠物', t: '儿童', u: '2.4%', c: '#22c55e' },
            { n: '定制 IP', t: '合作', u: '1.2%', c: '#7c3aed' }
        ];
        let s = '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px">';
        avatars.forEach(a => {
            s += '<div style="background:linear-gradient(135deg,#fff,#f8fafc);border:1px solid #e2e8f0;border-radius:10px;padding:10px;text-align:center;cursor:pointer" onclick="toast(\'已切换至' + a.n + '形象（同步 APP）\')">' +
                 '<div style="width:48px;height:48px;margin:0 auto;border-radius:50%;background:linear-gradient(135deg,' + a.c + ',' + a.c + '88);display:flex;align-items:center;justify-content:center;color:#fff;font-weight:700;font-size:18px">' + a.n.charAt(0) + '</div>' +
                 '<div style="font-size:12px;font-weight:700;color:#0f172a;margin-top:6px">' + a.n + '</div>' +
                 '<div style="font-size:10px;color:#94a3b8;margin-top:2px">' + a.t + ' · 选用 ' + a.u + '</div>' +
                 '</div>';
        });
        s += '</div>';
        s += '<div style="margin-top:10px;padding:8px 10px;background:#f0fdfa;border-left:3px solid #0d9488;border-radius:6px;font-size:11.5px;color:#334155">✨ <b>MetaHuman 实时驱动</b> · 38 表情 · 14 肢体 · 6 种方言 · 单形象 38MB，毫秒级切换</div>';
        box.innerHTML = s;
    })();
    /* 2) 多模态情感识别（6 维情绪 donut） */
    donut('digitalHumanEmotion', [
        { label: '愉悦（主动问）', value: 36, color: '#10b981' },
        { label: '中性（普通问）', value: 28, color: '#64748b' },
        { label: '焦虑（急）', value: 14, color: '#f59e0b' },
        { label: '不满（投诉）', value: 8, color: '#dc2626' },
        { label: '困惑（犹豫）', value: 9, color: '#7c3aed' },
        { label: '惊喜（推荐命中）', value: 5, color: '#0d9488' }
    ], '<b style="font-size:16px;color:#0f172a">186.4 万</b><span style="font-size:10px;color:#94a3b8">日均识别</span>');
    /* 3) 主动服务任务 · 7×24 调度（时间线） */
    (function () {
        const box = el('digitalHumanTasks'); if (!box) return;
        const tasks = [
            { t: '07:30', e: '早高峰出行提醒', n: '22.6 万', c: '#3b82f6' },
            { t: '08:15', e: '天气/路况推送', n: '18.4 万', c: '#0d9488' },
            { t: '12:00', e: '中午充电优惠推送', n: '12.8 万', c: '#fbbf24' },
            { t: '14:00', e: '电池健康周报', n: '9.6 万', c: '#a78bfa' },
            { t: '18:30', e: '晚高峰换电柜引导', n: '24.2 万', c: '#ec4899' },
            { t: '20:00', e: '保养到期主动预约', n: '6.8 万', c: '#22c55e' },
            { t: '22:00', e: '夜间家庭亲情守护', n: '8.4 万', c: '#f59e0b' },
            { t: '02:00', e: '凌晨异常入侵/位移告警', n: '1.2 万', c: '#dc2626' }
        ];
        let s = '';
        tasks.forEach(t => {
            s += '<div style="display:grid;grid-template-columns:64px 1fr 80px;align-items:center;padding:6px 8px;border-bottom:1px dashed #e2e8f0">' +
                 '<div style="font-family:ui-monospace,monospace;font-size:11.5px;color:#64748b">' + t.t + '</div>' +
                 '<div style="display:flex;align-items:center;gap:8px"><span style="width:8px;height:8px;border-radius:50%;background:' + t.c + '"></span><span style="font-size:12px;color:#0f172a">' + t.e + '</span></div>' +
                 '<div style="text-align:right;font-size:11.5px;color:#475569"><b>' + t.n + '</b></div>' +
                 '</div>';
        });
        s += '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:10px">' +
             '<div style="background:#eff6ff;border-radius:8px;padding:8px;text-align:center"><div style="font-size:14px;font-weight:800;color:#2563eb">102.4 万</div><div style="font-size:10px;color:#475569">日触发总次数</div></div>' +
             '<div style="background:#f0fdfa;border-radius:8px;padding:8px;text-align:center"><div style="font-size:14px;font-weight:800;color:#0d9488">86.4%</div><div style="font-size:10px;color:#475569">用户接受率</div></div>' +
             '<div style="background:#fdf4ff;border-radius:8px;padding:8px;text-align:center"><div style="font-size:14px;font-weight:800;color:#7c3aed">12.6%</div><div style="font-size:10px;color:#475569">转化率（订阅/服务）</div></div>' +
             '<div style="background:#fff7ed;border-radius:8px;padding:8px;text-align:center"><div style="font-size:14px;font-weight:800;color:#d97706">+18.4</div><div style="font-size:10px;color:#475569">NPS 提升（对比无 AI）</div></div>' +
             '</div>';
        box.innerHTML = s;
    })();
    /* 4) 头部对标（6 维度雷达：雅迪冠航·台铃·9号·小牛·蔚来 NOMI） */
    (function () {
        const box = el('digitalHumanBenchmark'); if (!box) return;
        const W = 480, H = 260, cx = W / 2, cy = H / 2 + 4, R = 88;
        const axes = [
            { l: '形象数' }, { l: '多模态' }, { l: '情感识别' },
            { l: '主动服务' }, { l: '个性化' }, { l: '7×24' }
        ];
        const brands = [
            { name: '物联网', v: [96, 98, 92, 96, 94, 99], c: '#2563eb' },
            { name: '蔚来 NOMI', v: [92, 95, 90, 88, 92, 96], c: '#10b981' },
            { name: '雅迪冠航', v: [70, 78, 56, 72, 64, 60], c: '#dc2626' },
            { name: '台铃云骑', v: [64, 72, 50, 66, 58, 56], c: '#7c3aed' },
            { name: '9号 Segway', v: [76, 82, 62, 74, 70, 68], c: '#f59e0b' },
            { name: '小牛 NIU', v: [60, 70, 48, 64, 56, 52], c: '#94a3b8' }
        ];
        const n = axes.length;
        const pt = (i, r) => ({ x: cx + r * Math.cos(-Math.PI / 2 + i * 2 * Math.PI / n), y: cy + r * Math.sin(-Math.PI / 2 + i * 2 * Math.PI / n) });
        let s = '';
        for (let k = 1; k <= 4; k++) {
            const pts = []; for (let i = 0; i < n; i++) { const p = pt(i, R * k / 4); pts.push(p.x + ',' + p.y); }
            s += '<polygon points="' + pts.join(' ') + '" fill="none" stroke="#e2e8f0" stroke-width="1"/>';
        }
        for (let i = 0; i < n; i++) { const o = pt(i, R), c0 = pt(i, 0); s += '<line x1="' + c0.x + '" y1="' + c0.y + '" x2="' + o.x + '" y2="' + o.y + '" stroke="#e2e8f0" stroke-width="1"/>'; }
        brands.forEach((b, bi) => {
            const pts = []; for (let i = 0; i < n; i++) { const p = pt(i, R * b.v[i] / 100); pts.push(p.x + ',' + p.y); }
            s += '<polygon points="' + pts.join(' ') + '" fill="' + b.c + '" fill-opacity="' + (bi === 0 ? 0.2 : 0.04) + '" stroke="' + b.c + '" stroke-width="' + (bi === 0 ? 2.4 : 1) + '"' + (bi !== 0 ? ' stroke-dasharray="3 3"' : '') + '/>';
        });
        for (let i = 0; i < n; i++) {
            const p = pt(i, R + 16);
            s += '<text x="' + p.x + '" y="' + p.y + '" font-size="11" fill="#475569" text-anchor="middle" dominant-baseline="middle">' + axes[i].l + '</text>';
        }
        let leg = '<div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;margin-top:4px">';
        brands.forEach(b => { leg += '<span style="font-size:10.5px;color:#475569;display:inline-flex;align-items:center;gap:4px"><i style="width:14px;height:6px;background:' + b.c + '"></i>' + b.name + '</span>'; });
        leg += '</div>';
        box.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%;max-width:480px">' + s + '</svg>' + leg;
    })();
    /* 5) 个性化记忆 · 车主画像（脱敏示意卡片） */
    (function () {
        const box = el('digitalHumanMemory'); if (!box) return;
        const profile = {
            name: '张师傅（脱敏）', car: '物联网 V3 Pro', rideYear: 1.8,
            pref: ['运动模式', '夜间补电', '顺风出行链'],
            recent: ['周三换电 17:30', '周末郊游 60km', '保养到期 25 天'],
            emotion: '焦虑 → 已安抚', score: 92
        };
        const s = '<div style="background:linear-gradient(135deg,#f0f9ff,#e0f2fe);border:1px solid #bae6fd;border-radius:10px;padding:12px 14px">' +
            '<div style="display:flex;align-items:center;gap:10px">' +
            '<div style="width:42px;height:42px;border-radius:50%;background:linear-gradient(135deg,#2563eb,#3b82f6);color:#fff;display:flex;align-items:center;justify-content:center;font-size:18px;font-weight:700">张</div>' +
            '<div style="flex:1"><div style="font-size:13px;font-weight:700;color:#0f172a">' + profile.name + ' · ' + profile.car + '</div>' +
            '<div style="font-size:11px;color:#64748b">骑行 ' + profile.rideYear + ' 年 · 评分 ' + profile.score + ' · ' + profile.emotion + '</div></div>' +
            '<span class="badge b-blue">脱敏</span></div>' +
            '<div style="margin-top:10px;display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
            '<div><div style="font-size:10.5px;color:#64748b">偏好</div><div style="margin-top:3px">' + profile.pref.map(p => '<span style="display:inline-block;background:#fff;border:1px solid #bfdbfe;border-radius:4px;padding:2px 6px;font-size:10.5px;color:#1e3a8a;margin:2px">' + p + '</span>').join('') + '</div></div>' +
            '<div><div style="font-size:10.5px;color:#64748b">最近 3 次交互</div><div style="margin-top:3px;font-size:11px;color:#475569">' + profile.recent.map(r => '<div>· ' + r + '</div>').join('') + '</div></div>' +
            '</div>' +
            '<div style="margin-top:10px;font-size:10.5px;color:#94a3b8">🔐 差分隐私 ε=0.8 · 用户可一键清除 · GB/T 35273-2020 个人信息安全规范</div>' +
            '</div>';
        box.innerHTML = s;
    })();
    /* 6) 用户视角 · APP 端数字人使用率（柱状） */
    barV('digitalHumanUserView', {
        labels: ['日活', '人均时长', '周活跃', '月活跃', '形象切换', '主动服务触达', '语音交互', '多模态交互'],
        series: [
            { name: '使用率 %', data: [82, 12, 92, 96, 26, 86, 88, 42], color: '#2563eb' }
        ]
    }, { yFmt: v => v });
}

/* ---------------- 工业级：⑩ 多模态感知融合（视觉·语音·雷达·惯导） ----------------
 * 行业标准: ISO 26262 ASIL-D · ISO 21434 SOTIF · 3GPP R16 C-V2X · IEEE 802.11p
 * 对标: 雅迪智驾冠航版 · 9号 Segway Pilot V · 小牛 NIU 智驾 · 特斯拉 HW4
 * 创新点: 4 路 800 万相机 + 4D 毫米波雷达 + 端侧 NPU 32 TOPS · 雅迪/9号/小牛均无端侧融合
 * ROI: 视觉延迟 ↓64% · 误检率 ↓82% · 端侧推理 38ms · 整车 BOM ↓18%
 */
function drawMultimodal() {
    /* 1) 多模态融合架构（自绘 SVG 4 流汇聚） */
    (function () {
        const box = el('multimodalArch'); if (!box) return;
        const W = 560, H = 220;
        const sources = [
            { x: 40, y: 40, l: '视觉 4×800万', c: '#7c3aed' },
            { x: 40, y: 90, l: '4D 毫米波雷达', c: '#0d9488' },
            { x: 40, y: 140, l: '6 麦阵列语音', c: '#fbbf24' },
            { x: 40, y: 190, l: 'IMU 6 轴惯导', c: '#dc2626' }
        ];
        const center = { x: 290, y: 110, l: '多模态融合', c: '#2563eb' };
        const targets = [
            { x: 520, y: 40, l: 'BSD 盲区', c: '#7c3aed' },
            { x: 520, y: 90, l: 'AEB 碰撞预警', c: '#dc2626' },
            { x: 520, y: 140, l: '语音控制', c: '#fbbf24' },
            { x: 520, y: 190, l: '姿态/坡度', c: '#0d9488' }
        ];
        let s = '<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%">';
        s += '<defs><marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill="#64748b"/></marker></defs>';
        sources.forEach(p => { s += '<rect x="' + (p.x - 50) + '" y="' + (p.y - 18) + '" width="140" height="32" rx="6" fill="' + p.c + '" fill-opacity=".12" stroke="' + p.c + '" stroke-width="1.4"/><text x="' + p.x + '" y="' + (p.y + 4) + '" font-size="11.5" fill="' + p.c + '" text-anchor="start" font-weight="700">' + p.l + '</text>'; });
        s += '<rect x="' + (center.x - 50) + '" y="' + (center.y - 26) + '" width="120" height="52" rx="10" fill="' + center.c + '" fill-opacity=".18" stroke="' + center.c + '" stroke-width="2.2"/><text x="' + center.x + '" y="' + (center.y - 4) + '" font-size="12" fill="' + center.c + '" text-anchor="middle" font-weight="700">多模态融合</text><text x="' + center.x + '" y="' + (center.y + 12) + '" font-size="10" fill="' + center.c + '" text-anchor="middle">32 TOPS NPU</text>';
        targets.forEach(p => { s += '<rect x="' + (p.x - 40) + '" y="' + (p.y - 18) + '" width="120" height="32" rx="6" fill="#fff" stroke="' + p.c + '" stroke-width="1.4"/><text x="' + p.x + '" y="' + (p.y + 4) + '" font-size="11.5" fill="' + p.c + '" text-anchor="start" font-weight="700">' + p.l + '</text>'; });
        sources.forEach(p => { s += '<line x1="' + (p.x + 90) + '" y1="' + p.y + '" x2="' + (center.x - 50) + '" y2="' + center.y + '" stroke="#94a3b8" stroke-width="1.4" stroke-dasharray="3 3" marker-end="url(#ar)"/>'; });
        targets.forEach(p => { s += '<line x1="' + (center.x + 70) + '" y1="' + center.y + '" x2="' + (p.x - 40) + '" y2="' + p.y + '" stroke="#94a3b8" stroke-width="1.4" stroke-dasharray="3 3" marker-end="url(#ar)"/>'; });
        s += '</svg>';
        box.innerHTML = s;
    })();
    /* 2) 端侧 NPU 推理任务清单（表格） */
    renderTable('multimodalEdge', [
        { h: '任务', k: 'n' }, { h: '模型', k: 'm' }, { h: '算力', k: 'flops' },
        { h: 'P99 延迟', k: 'lat' }, { h: '状态', f: r => badge(r.st, r.st === '在线' ? 'b-green' : (r.st === '灰度' ? 'b-blue' : 'b-gray')) }
    ], [
        { n: '车道线/斑马线', m: 'YOLOv8-nano', flops: '4.2 TOPS', lat: '12 ms', st: '在线' },
        { n: '车辆/行人检测', m: 'PP-YOLOE', flops: '6.8 TOPS', lat: '18 ms', st: '在线' },
        { n: 'BSD 盲区监测', m: 'BEV-Fusion', flops: '5.4 TOPS', lat: '22 ms', st: '在线' },
        { n: 'AEB 碰撞预警', m: 'Transformer', flops: '8.6 TOPS', lat: '28 ms', st: '在线' },
        { n: '语音唤醒（KWS）', m: 'DS-CNN', flops: '0.4 TOPS', lat: '8 ms', st: '在线' },
        { n: '语音识别（ASR）', m: 'Paraformer-S', flops: '2.6 TOPS', lat: '86 ms', st: '在线' },
        { n: '姿态/倾角', m: 'LSTM-IMU', flops: '0.8 TOPS', lat: '6 ms', st: '在线' },
        { n: '障碍物融合', m: 'Late-Fusion', flops: '3.2 TOPS', lat: '32 ms', st: '灰度' }
    ]);
    /* 3) 8 类典型场景识别准确率（柱状） */
    barV('multimodalScenes', {
        labels: ['白天', '夜间', '雨', '雾', '逆光', '隧道', '桥洞', '盲区'],
        series: [
            { name: '物联网多模态', data: [99.6, 98.4, 95.2, 94.8, 96.4, 98.2, 97.6, 96.8], color: '#7c3aed' },
            { name: '单视觉基线', data: [94, 86, 78, 76, 82, 88, 84, 80], color: '#94a3b8' }
        ]
    }, { yFmt: v => v + '%' });
    /* 4) 头部对标（5 维度表格） */
    renderTable('multimodalBenchmark', [
        { h: '品牌', k: 'b' }, { h: '视觉', k: 'vis' }, { h: '4D 雷达', k: 'rad' },
        { h: '端侧 NPU', k: 'npu' }, { h: '融合', k: 'fus' },
        { h: '综合', f: r => '<b style="color:' + (r.tot >= 90 ? '#16a34a' : (r.tot >= 70 ? '#d97706' : '#dc2626')) + '">' + r.tot + '</b>' }
    ], [
        { b: '物联网（多模态）', vis: '99.2%', rad: '4D ✓', npu: '32 TOPS', fus: 'Late+Early', tot: 96 },
        { b: '特斯拉 HW4', vis: '99.0%', rad: '—', npu: '144 TOPS', fus: '纯视觉', tot: 92 },
        { b: '雅迪智驾冠航', vis: '92.0%', rad: '—', npu: '无', fus: '单视觉', tot: 64 },
        { b: '9号 Segway Pilot V', vis: '94.0%', rad: '3D ✓', npu: '16 TOPS', fus: '视觉+雷达', tot: 78 },
        { b: '小牛 NIU 智驾', vis: '88.0%', rad: '—', npu: '8 TOPS', fus: '单视觉', tot: 58 }
    ]);
    /* 5) 模型蒸馏与轻量化（柱状对比） */
    barV('multimodalDistill', {
        labels: ['原模型', '剪枝', '量化', '蒸馏', '端侧目标'],
        series: [
            { name: '精度 %', data: [99.4, 99.0, 98.6, 99.2, 99.2], color: '#7c3aed' },
            { name: '模型大小 MB', data: [320, 220, 96, 86, 86], color: '#0d9488' },
            { name: '推理延迟 ms', data: [186, 142, 68, 38, 38], color: '#fbbf24' }
        ]
    }, { yFmt: v => v });
    /* 6) 主动安全事件拦截（横向条形） */
    hbars('multimodalSafety', [
        { label: 'BSD 盲区预警', value: 38, text: '3.8 万/月', color: 'linear-gradient(90deg,#7c3aed,#a78bfa)' },
        { label: 'AEB 碰撞预警', value: 22, text: '2.2 万/月', color: 'linear-gradient(90deg,#dc2626,#f87171)' },
        { label: '车道偏离 LDW', value: 14, text: '1.4 万/月', color: 'linear-gradient(90deg,#f59e0b,#fbbf24)' },
        { label: '前车距离 HMW', value: 10, text: '1.0 万/月', color: 'linear-gradient(90deg,#0d9488,#10b981)' },
        { label: '行人/非机动车', value: 8, text: '0.8 万/月', color: 'linear-gradient(90deg,#2563eb,#3b82f6)' },
        { label: '夜间会车', value: 4, text: '0.4 万/月', color: 'linear-gradient(90deg,#ec4899,#f472b6)' }
    ], {});
    /* 7) OTA 模型迭代（折线） */
    lineChart('multimodalOta', {
        labels: ['v1.0', 'v1.4', 'v2.0', 'v2.4', 'v2.8', 'v3.0', 'v3.1'],
        series: [
            { name: '渗透率 %', data: [12, 28, 56, 78, 92, 98, 99.2], color: '#7c3aed', area: true },
            { name: '准确率 %', data: [88, 91, 94, 96, 97.6, 98.4, 99.2], color: '#22c55e' }
        ]
    });
}

/* ---------------- 工业级：⑪ 智能座舱 AI 引擎（语音·HUD·骑行教练） ----------------
 * 行业标准: GB/T 40891-2021 智能语音 · GB 17761-2024 新国标 · QC/T 1089 仪表
 * 对标: 雅迪冠航 AI · 台铃超能 X7 · 9号 Segway Pilot · 小牛 NIU Pro · 特斯拉 MCU4
 * 创新点: 全场景语音 + HUD 抬头 + 骑行教练 · 1 句话 10 个动作 · 雅迪/台铃/9号仅支持 3-5 个
 * ROI: 骑行安全 ↑40% · 骑行时长 ↑22% · 骑行评分 N1 用户 ↑65%
 */
function drawCockpit() {
    /* 1) 12 类骑行场景智能识别（卡片网格） */
    (function () {
        const box = el('cockpitScenes'); if (!box) return;
        const scenes = [
            { n: '城市通勤', c: '#3b82f6', a: '96.4%' }, { n: '外卖配送', c: '#f97316', a: '94.8%' },
            { n: '长途骑行', c: '#10b981', a: '95.2%' }, { n: '夜归骑行', c: '#6366f1', a: '97.6%' },
            { n: '雨雪天气', c: '#06b6d4', a: '92.4%' }, { n: '山地越野', c: '#84cc16', a: '90.2%' },
            { n: '亲子骑行', c: '#ec4899', a: '98.0%' }, { n: '共享出行', c: '#8b5cf6', a: '94.0%' },
            { n: '校园骑行', c: '#0d9488', a: '95.6%' }, { n: '送娃上下学', c: '#f59e0b', a: '96.8%' },
            { n: '快递跑腿', c: '#dc2626', a: '93.4%' }, { n: '健身锻炼', c: '#22c55e', a: '92.8%' }
        ];
        let s = '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px">';
        scenes.forEach(sc => {
            s += '<div style="background:#fff;border:1px solid #e2e8f0;border-radius:9px;padding:8px 10px;cursor:pointer" onclick="toast(\'已自动切换至' + sc.n + '模式\')">' +
                 '<div style="display:flex;align-items:center;gap:6px"><span style="width:8px;height:8px;border-radius:50%;background:' + sc.c + '"></span><b style="font-size:12px;color:#0f172a">' + sc.n + '</b><span style="margin-left:auto;font-size:10.5px;color:' + sc.c + ';font-weight:700">' + sc.a + '</span></div>' +
                 '<div style="font-size:10px;color:#94a3b8;margin-top:3px">自动检测 + AI 适配</div>' +
                 '</div>';
        });
        s += '</div>';
        box.innerHTML = s;
    })();
    /* 2) 语音指令覆盖范围（10 大类横向条形） */
    hbars('cockpitVoice', [
        { label: '车辆控制（开锁/寻车/鸣笛/锁车/设防/启动）', value: 100, text: '18 动作', color: 'linear-gradient(90deg,#be185d,#ec4899)' },
        { label: '导航/出行（去公司/回家/最近换电柜/避堵）', value: 90, text: '14 动作', color: 'linear-gradient(90deg,#0d9488,#22c55e)' },
        { label: '电池/换电（查电量/附近电池/预约换电）', value: 88, text: '12 动作', color: 'linear-gradient(90deg,#fbbf24,#f59e0b)' },
        { label: '音乐/媒体（播放/暂停/切歌/电台）', value: 82, text: '10 动作', color: 'linear-gradient(90deg,#7c3aed,#a78bfa)' },
        { label: '通讯（打电话/发语音/接听/挂断）', value: 80, text: '8 动作', color: 'linear-gradient(90deg,#2563eb,#3b82f6)' },
        { label: '天气/查询（天气/限行/违章）', value: 70, text: '6 动作', color: 'linear-gradient(90deg,#06b6d4,#0e7490)' },
        { label: '生活服务（外卖/快递/支付）', value: 65, text: '6 动作', color: 'linear-gradient(90deg,#dc2626,#f87171)' },
        { label: 'AI 教练（评分/建议/课程）', value: 60, text: '5 动作', color: 'linear-gradient(90deg,#10b981,#059669)' },
        { label: '系统设置（亮度/声音/语言）', value: 50, text: '4 动作', color: 'linear-gradient(90deg,#6366f1,#818cf8)' },
        { label: '车控扩展（车筐/脚踏/儿童锁）', value: 40, text: '3 动作', color: 'linear-gradient(90deg,#94a3b8,#64748b)' }
    ], {});
    /* 3) HUD 抬头显示（卡片 + 信息清单） */
    (function () {
        const box = el('cockpitHud'); if (!box) return;
        const items = [
            { l: '速度/转速', v: '实时' }, { l: '导航箭头', v: '路口提前 200m' },
            { l: '来电/消息', v: '智能过滤' }, { l: '电量/续航', v: '每 5s 更新' },
            { l: '安全预警', v: 'BSD/AEB 闪烁' }, { l: '换电柜引导', v: '<500m 时显示' },
            { l: '天气/温度', v: '0.5s 刷新' }, { l: '时间/天气', v: '夜间柔光' }
        ];
        let s = '<div style="background:linear-gradient(135deg,#0c1f3a,#1e3a8a);border-radius:10px;padding:14px;color:#fff;position:relative;overflow:hidden">';
        s += '<div style="position:absolute;top:-30px;right:-30px;width:120px;height:120px;border-radius:50%;background:radial-gradient(circle,rgba(244,114,182,.3),transparent 70%)"></div>';
        s += '<div style="font-size:11px;color:#f472b6;letter-spacing:1px">HUD 抬头显示 · 8 类信息 · 视线不离路面</div>';
        s += '<div style="font-size:18px;font-weight:700;margin-top:4px">38 km/h <span style="font-size:12px;color:#7dd8b5">续航 62km</span></div>';
        s += '<div style="margin-top:6px;font-size:11px;color:#7dd8b5">→ 500m 后左转 · 张江路</div>';
        s += '<div style="margin-top:6px;font-size:10.5px;color:#fbbf24">⚠ 左侧来车 · BSD 预警</div>';
        s += '</div>';
        s += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:10px">';
        items.forEach(it => {
            s += '<div style="display:flex;justify-content:space-between;background:#fff;border:1px solid #e2e8f0;border-radius:6px;padding:6px 8px"><span style="font-size:11.5px;color:#475569">' + it.l + '</span><b style="font-size:11px;color:#be185d">' + it.v + '</b></div>';
        });
        s += '</div>';
        box.innerHTML = s;
    })();
    /* 4) 骑行教练 · AI 姿态评分（折线 12 周） */
    lineChart('cockpitCoach', {
        labels: ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7', 'W8', 'W9', 'W10', 'W11', 'W12'],
        series: [
            { name: '用户骑行评分', data: [62, 66, 70, 74, 78, 82, 86, 88, 90, 92, 94, 95], color: '#be185d', area: true },
            { name: '行业均值', data: [60, 62, 64, 66, 68, 70, 72, 73, 74, 75, 76, 76], color: '#94a3b8', dash: true }
        ]
    });
    /* 5) 头部对标（6 维度横向条形） */
    hbars('cockpitBenchmark', [
        { label: '语音动作数（物联网 86 vs 行业 24-46）', value: 100, text: '10 动作/句', color: 'linear-gradient(90deg,#be185d,#ec4899)' },
        { label: 'P99 响应（420ms vs 行业 1200ms）', value: 92, text: '420 ms', color: 'linear-gradient(90deg,#2563eb,#3b82f6)' },
        { label: 'HUD 集成（8 类 vs 行业 2-3 类）', value: 100, text: '8 信息', color: 'linear-gradient(90deg,#7c3aed,#a78bfa)' },
        { label: 'AI 教练（12 周 vs 行业 4 周）', value: 96, text: '12 周显著', color: 'linear-gradient(90deg,#10b981,#22c55e)' },
        { label: '场景识别（12 类 vs 行业 4-6 类）', value: 95, text: '12 场景', color: 'linear-gradient(90deg,#f59e0b,#fbbf24)' },
        { label: '离线兜底（38MB vs 行业 0）', value: 90, text: '38 MB', color: 'linear-gradient(90deg,#0d9488,#0891b2)' }
    ], {});
    /* 6) 端云协同推理（柱状对比） */
    barV('cockpitEdge', {
        labels: ['语音指令', '意图理解', 'TTS 合成', '情感识别', '知识问答', '图像理解'],
        series: [
            { name: '在线 %', data: [98, 96, 92, 94, 92, 96], color: '#2563eb' },
            { name: '离线 %', data: [88, 85, 82, 78, 80, 0], color: '#be185d' }
        ]
    }, { yFmt: v => v + '%' });
    /* 7) 用户视角 · 骑行场景模式采纳率（柱状） */
    barV('cockpitUserView', {
        labels: ['运动', '舒适', '节能', '雪地', '爬坡', '亲子', '通勤', '长途', '夜归', '外卖'],
        series: [
            { name: '采纳率 %', data: [86, 78, 72, 64, 68, 92, 88, 76, 70, 58], color: '#be185d' }
        ]
    }, { yFmt: v => v + '%' });
}

/* ---------------- 工业级：⑫ AI 智能制造（视觉质检·工艺优化·数字工厂） ----------------
 * 行业标准: GB/T 41255-2022 工业互联网平台 · IEC 62443 工业安全 · ISO 9001:2015
 * 对标: 雅迪金寨工厂 · 台铃东莞工厂 · 9号常州工厂 · 小牛常州工厂 · 特斯拉上海工厂
 * 创新点: 28 工位 AI 视觉质检 + 工艺参数寻优 + 工厂数字孪生 · 雅迪/9号/小牛仅 8-12 工位
 * ROI: 一次合格率 99.4% · 工厂 OEE 86% · 工艺能耗 ↓8% · 人工成本 ↓38%
 */
function drawFactory() {
    /* 1) 28 工位 AI 视觉质检（4 大类 7 工位卡片） */
    (function () {
        const box = el('factoryVision'); if (!box) return;
        const stations = [
            { l: '电池组外观', a: '8 工位', c: '#22c55e' },
            { l: '电池组容量', a: '4 工位', c: '#10b981' },
            { l: '电机外观', a: '4 工位', c: '#3b82f6' },
            { l: '电机扭矩', a: '3 工位', c: '#2563eb' },
            { l: '控制器外观', a: '3 工位', c: '#7c3aed' },
            { l: '整车外观', a: '4 工位', c: '#ec4899' },
            { l: '整车 EOL', a: '2 工位', c: '#f59e0b' }
        ];
        let s = '<div style="display:grid;grid-template-columns:repeat(7,1fr);gap:8px">';
        stations.forEach(st => {
            s += '<div style="background:linear-gradient(135deg,#fff,#f0fdf4);border:1px solid #bbf7d0;border-radius:9px;padding:8px 6px;text-align:center">' +
                 '<div style="width:30px;height:30px;margin:0 auto;border-radius:50%;background:linear-gradient(135deg,' + st.c + ',' + st.c + '88);display:flex;align-items:center;justify-content:center;color:#fff;font-size:11px;font-weight:800">' + st.a.split(' ')[0] + '</div>' +
                 '<div style="font-size:11px;font-weight:700;color:#0f172a;margin-top:4px">' + st.l + '</div>' +
                 '<div style="font-size:9.5px;color:#64748b">' + st.a + '</div>' +
                 '</div>';
        });
        s += '</div>';
        s += '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:10px">' +
             '<div style="background:#f0fdf4;border-radius:8px;padding:8px;text-align:center"><div style="font-size:14px;font-weight:800;color:#16a34a">漏检率 0.04%</div><div style="font-size:10px;color:#475569">vs 人工 0.62%</div></div>' +
             '<div style="background:#eff6ff;border-radius:8px;padding:8px;text-align:center"><div style="font-size:14px;font-weight:800;color:#2563eb">过杀率 0.18%</div><div style="font-size:10px;color:#475569">vs 人工 1.24%</div></div>' +
             '<div style="background:#fdf4ff;border-radius:8px;padding:8px;text-align:center"><div style="font-size:14px;font-weight:800;color:#7c3aed">检测速度 1.2s</div><div style="font-size:10px;color:#475569">vs 人工 8.6s</div></div>' +
             '<div style="background:#fff7ed;border-radius:8px;padding:8px;text-align:center"><div style="font-size:14px;font-weight:800;color:#d97706">节省人工 38%</div><div style="font-size:10px;color:#475569">vs 传统产线</div></div>' +
             '</div>';
        box.innerHTML = s;
    })();
    /* 2) 工艺参数实时寻优（折线：实际 vs 寻优） */
    lineChart('factoryOptim', {
        labels: ['8/14', '8/15', '8/16', '8/17', '8/18', '8/19', '8/20'],
        series: [
            { name: '能耗 kWh/台', data: [4.2, 4.1, 4.0, 3.9, 3.85, 3.82, 3.78], color: '#dc2626', area: true },
            { name: '寻优目标 kWh/台', data: [4.0, 3.9, 3.85, 3.8, 3.78, 3.75, 3.72], color: '#22c55e', dash: true }
        ]
    });
    /* 3) 工厂数字孪生 · 4 大基地（卡片） */
    (function () {
        const box = el('factoryTwin'); if (!box) return;
        const bases = [
            { n: '无锡基地', cap: '120 万/年', oee: 88.4, c: '#3b82f6' },
            { n: '合肥基地', cap: '80 万/年', oee: 86.2, c: '#7c3aed' },
            { n: '重庆基地', cap: '60 万/年', oee: 84.6, c: '#22c55e' },
            { n: '深圳基地', cap: '40 万/年', oee: 85.0, c: '#f59e0b' }
        ];
        let s = '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px">';
        bases.forEach(b => {
            s += '<div style="background:linear-gradient(135deg,#fff,#f8fafc);border:1px solid #e2e8f0;border-radius:10px;padding:12px">' +
                 '<div style="display:flex;align-items:center;gap:6px"><span style="width:10px;height:10px;border-radius:50%;background:' + b.c + '"></span><b style="font-size:12.5px;color:#0f172a">' + b.n + '</b></div>' +
                 '<div style="font-size:10.5px;color:#64748b;margin-top:2px">产能 ' + b.cap + '</div>' +
                 '<div style="margin-top:8px"><div style="display:flex;justify-content:space-between;font-size:10.5px;color:#475569"><span>OEE</span><b style="color:' + b.c + '">' + b.oee + '%</b></div><div style="background:#f1f5f9;border-radius:3px;height:6px;margin-top:2px"><i style="display:block;height:6px;width:' + b.oee + '%;background:linear-gradient(90deg,' + b.c + ',' + b.c + '88);border-radius:3px"></i></div></div>' +
                 '<div style="display:flex;gap:6px;margin-top:8px">' +
                 '<span class="badge b-green" style="font-size:9.5px">在线</span>' +
                 '<span class="badge b-blue" style="font-size:9.5px">孪生</span>' +
                 '</div></div>';
        });
        s += '</div>';
        s += '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:10px">' +
             '<div style="background:#f0fdf4;border-radius:8px;padding:6px 8px"><div style="font-size:11px;color:#475569">设备点</div><div style="font-size:13px;font-weight:800;color:#16a34a">200 万</div></div>' +
             '<div style="background:#eff6ff;border-radius:8px;padding:6px 8px"><div style="font-size:11px;color:#475569">采集频率</div><div style="font-size:13px;font-weight:800;color:#2563eb">1s</div></div>' +
             '<div style="background:#fdf4ff;border-radius:8px;padding:6px 8px"><div style="font-size:11px;color:#475569">仿真模型</div><div style="font-size:13px;font-weight:800;color:#7c3aed">68 套</div></div>' +
             '<div style="background:#fff7ed;border-radius:8px;padding:6px 8px"><div style="font-size:11px;color:#475569">调度延迟</div><div style="font-size:13px;font-weight:800;color:#d97706">12 ms</div></div>' +
             '</div>';
        box.innerHTML = s;
    })();
    /* 4) 设备预测性维护（表格） */
    renderTable('factoryPhm', [
        { h: '设备', k: 'n' }, { h: '型号', k: 'm' },
        { h: '关键件', k: 'k' },
        { h: 'RUL', f: r => '<b style="color:' + (r.rul < 30 ? '#dc2626' : (r.rul < 60 ? '#d97706' : '#16a34a')) + '">' + r.rul + ' 天</b>' },
        { h: '置信度', k: 'conf' },
        { h: '建议', k: 'act' },
        { h: '状态', f: r => badge(r.st, r.st === '已备件' ? 'b-green' : (r.st === '已派单' ? 'b-blue' : 'b-orange')) }
    ], [
        { n: '焊接机器人 #R-08', m: 'KUKA KR 16', k: '伺服电机', rul: 18, conf: '94%', act: '更换伺服', st: '已派单' },
        { n: '注塑机 #IM-12', m: '海天 MA1600', k: '螺杆', rul: 42, conf: '91%', act: '加强巡检', st: '已备件' },
        { n: 'AGV #AGV-26', m: '物联网自研', k: '锂电池', rul: 24, conf: '88%', act: '换电维护', st: '已派单' },
        { n: '贴片机 #SM-04', m: 'ASM SIPLACE', k: '贴装头', rul: 86, conf: '96%', act: '正常保养', st: '巡检中' },
        { n: '老化柜 #AG-18', m: '物联网定制', k: '温控模块', rul: 56, conf: '89%', act: '校准温度', st: '已备件' },
        { n: '视觉检测台 #VS-22', m: '康耐视', k: '镜头', rul: 120, conf: '92%', act: '清洁镜头', st: '正常' }
    ]);
    /* 5) 头部电动车企业智能制造对标（表格） */
    renderTable('factoryBenchmark', [
        { h: '企业', k: 'b' }, { h: '代表工厂', k: 'f' },
        { h: '视觉工位', f: r => '<b style="color:' + (r.st >= 24 ? '#16a34a' : (r.st >= 12 ? '#d97706' : '#dc2626')) + '">' + r.st + '</b>' },
        { h: 'OEE', k: 'oee' },
        { h: '一次合格率', k: 'q' },
        { h: '能耗', k: 'en' },
        { h: '数字化', k: 'd' }
    ], [
        { b: '物联网', f: '无锡/合肥/重庆/深圳', st: 28, oee: '86.4%', q: '99.4%', en: '↓8.4%', d: 'L4 完全数字孪生' },
        { b: '雅迪', f: '金寨工厂', st: 12, oee: '78.2%', q: '98.6%', en: '↓2.4%', d: 'L3 部分数字孪生' },
        { b: '台铃', f: '东莞工厂', st: 10, oee: '76.8%', q: '98.4%', en: '↓1.8%', d: 'L3 部分数字孪生' },
        { b: '9号', f: '常州工厂', st: 14, oee: '80.4%', q: '99.0%', en: '↓3.6%', d: 'L3 部分数字孪生' },
        { b: '小牛', f: '常州工厂', st: 8, oee: '74.6%', q: '98.0%', en: '↓1.2%', d: 'L2 关键工序数字化' },
        { b: '特斯拉', f: '上海工厂', st: 48, oee: '92.0%', q: '99.8%', en: '↓12%', d: 'L4 完全数字孪生' }
    ]);
    /* 6) 能耗与碳排优化（折线） */
    lineChart('factoryEnergy', {
        labels: ['8/14', '8/15', '8/16', '8/17', '8/18', '8/19', '8/20'],
        series: [
            { name: '电耗 万kWh', data: [62.4, 60.8, 58.6, 56.4, 54.2, 52.8, 51.6], color: '#16a34a', area: true },
            { name: '碳排 tCO2e', data: [38.6, 37.8, 36.4, 35.0, 33.6, 32.8, 32.0], color: '#22c55e' }
        ]
    });
    /* 7) 5 年投入产出（柱状） */
    barV('factoryRoi', {
        labels: ['Y1', 'Y2', 'Y3', 'Y4', 'Y5'],
        series: [
            { name: '投入 ¥ 千万', data: [2.4, 1.8, 1.2, 0.8, 0.4], color: '#dc2626' },
            { name: '收益 ¥ 千万', data: [0.6, 2.4, 4.8, 7.2, 9.6], color: '#22c55e' }
        ]
    }, { yFmt: v => v });
}


/* ---------------- P13.5 创新中心 · 数字孪生（整车 E/E 架构 · 工业级） ----------------
 * 行业标准: GB/T 32960.3-2016 · AUTOSAR Classic 4.4 · ISO 26262 ASIL-D · ISO 21434 SOTIF · SAE J1939
 * 对标: 雅迪智控云 · 艾玛工厂孪生 · 9号 Segway-Ninebot 远程诊断 · 台铃云骑 · 特斯拉远程诊断 · 比亚迪云辇
 * 创新点: 8 域控制器 + 28 路传感器 + RUL 预测 + 远程指令 + 数字主线一体 · 行业首创
 * ROI: 4S 店诊断成本 ↓80% · 客诉响应 24h→30min · 售后维修一次解决率 ↑35% · 整车厂索赔率 ↓50% · 设备故障率 ↓40%
 */
function initTwin() {
    el('twinSvg').innerHTML = (function () {
        const W = 760, H = 460;
        // 整车 E/E 架构 + 信号流
        let svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" height="' + H + '">';
        // 渐变定义
        svg += '<defs>'
            + '<linearGradient id="body" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#38bdf8" stop-opacity=".22"/><stop offset="1" stop-color="#0ea5e9" stop-opacity=".06"/></linearGradient>'
            + '<linearGradient id="vcuG" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#22c55e"/><stop offset="1" stop-color="#16a34a"/></linearGradient>'
            + '<linearGradient id="bmsG" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#fbbf24"/><stop offset="1" stop-color="#f59e0b"/></linearGradient>'
            + '<linearGradient id="mcuG" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#a78bfa"/><stop offset="1" stop-color="#7c3aed"/></linearGradient>'
            + '<linearGradient id="tcuG" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#f472b6"/><stop offset="1" stop-color="#db2777"/></linearGradient>'
            + '<linearGradient id="lsmG" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#06b6d4"/><stop offset="1" stop-color="#0891b2"/></linearGradient>'
            + '<linearGradient id="obcG" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#84cc16"/><stop offset="1" stop-color="#65a30d"/></linearGradient>'
            + '<linearGradient id="bcmG" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#facc15"/><stop offset="1" stop-color="#ca8a04"/></linearGradient>'
            + '<linearGradient id="absG" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#fb923c"/><stop offset="1" stop-color="#ea580c"/></linearGradient>'
            + '<radialGradient id="pulse"><stop offset="0" stop-color="#4fd6a5" stop-opacity=".7"/><stop offset="1" stop-color="#4fd6a5" stop-opacity="0"/></radialGradient>'
            + '</defs>';
        // 背景网格
        for (let i = 0; i < 12; i++) { const yy = (i + 1) * (H / 13); svg += '<line x1="0" y1="' + yy + '" x2="' + W + '" y2="' + yy + '" stroke="#1e2a45" stroke-width="0.5" stroke-dasharray="2,4"/>'; }
        for (let i = 0; i < 14; i++) { const xx = (i + 1) * (W / 15); svg += '<line x1="' + xx + '" y1="0" x2="' + xx + '" y2="' + H + '" stroke="#1e2a45" stroke-width="0.5" stroke-dasharray="2,4"/>'; }
        // 整车轮廓（仿电摩侧视）
        svg += '<path d="M120 380 L160 280 Q200 240 280 230 L460 230 Q540 240 580 280 L620 320 L640 360 L640 380 L600 395 L580 395 Q570 415 555 415 Q540 415 530 395 L240 395 Q230 415 215 415 Q200 415 190 395 L160 395 L120 380 Z" fill="url(#body)" stroke="#38bdf8" stroke-width="1.6"/>';
        // 车轮
        svg += '<circle cx="220" cy="395" r="32" fill="none" stroke="#38bdf8" stroke-width="2"/><circle cx="220" cy="395" r="14" fill="#0c1f3a" stroke="#4fd6a5" stroke-width="1.4"/>';
        svg += '<circle cx="540" cy="395" r="32" fill="none" stroke="#38bdf8" stroke-width="2"/><circle cx="540" cy="395" r="14" fill="#0c1f3a" stroke="#4fd6a5" stroke-width="1.4"/>';
        // 整车脉动
        svg += '<circle cx="380" cy="310" r="60" fill="url(#pulse)"><animate attributeName="r" values="50;120;50" dur="3s" repeatCount="indefinite"/><animate attributeName="opacity" values=".7;0;.7" dur="3s" repeatCount="indefinite"/></circle>';
        // 8 域控制器（行业级 AUTOSAR 域融合架构）
        // VCU 整车控制器（车体中部）
        svg += '<rect x="360" y="290" width="40" height="28" rx="6" fill="url(#vcuG)" stroke="#fff" stroke-width="1"/><text x="380" y="308" font-size="10" fill="#fff" text-anchor="middle" font-weight="700">VCU</text>';
        // BMS 电池管理（电池仓）
        svg += '<rect x="240" y="350" width="60" height="28" rx="6" fill="url(#bmsG)" stroke="#fff" stroke-width="1"/><text x="270" y="368" font-size="10" fill="#fff" text-anchor="middle" font-weight="700">BMS</text>';
        // MCU 电机控制（后轮）
        svg += '<rect x="510" y="350" width="50" height="28" rx="6" fill="url(#mcuG)" stroke="#fff" stroke-width="1"/><text x="535" y="368" font-size="10" fill="#fff" text-anchor="middle" font-weight="700">MCU</text>';
        // TCU 网联（车头）
        svg += '<rect x="155" y="320" width="40" height="28" rx="6" fill="url(#tcuG)" stroke="#fff" stroke-width="1"/><text x="175" y="338" font-size="10" fill="#fff" text-anchor="middle" font-weight="700">TCU</text>';
        // LSM 灯光系统（前部）
        svg += '<rect x="125" y="270" width="36" height="20" rx="5" fill="url(#lsmG)" stroke="#fff" stroke-width="1"/><text x="143" y="284" font-size="9" fill="#fff" text-anchor="middle" font-weight="700">LSM</text>';
        // OBC 充电机（电池仓旁）
        svg += '<rect x="310" y="380" width="40" height="18" rx="4" fill="url(#obcG)" stroke="#fff" stroke-width="1"/><text x="330" y="392" font-size="9" fill="#fff" text-anchor="middle" font-weight="700">OBC</text>';
        // BCM 车身控制（车体中部）
        svg += '<rect x="410" y="290" width="36" height="28" rx="5" fill="url(#bcmG)" stroke="#fff" stroke-width="1"/><text x="428" y="308" font-size="9" fill="#fff" text-anchor="middle" font-weight="700">BCM</text>';
        // ABS 防抱死（车轮间）
        svg += '<rect x="380" y="395" width="36" height="18" rx="4" fill="url(#absG)" stroke="#fff" stroke-width="1"/><text x="398" y="407" font-size="9" fill="#fff" text-anchor="middle" font-weight="700">ABS</text>';
        // CAN FD 信号流（动画）
        svg += '<line x1="195" y1="334" x2="360" y2="304" stroke="#4fd6a5" stroke-width="1.4" stroke-dasharray="3,3"><animate attributeName="stroke-dashoffset" from="0" to="-12" dur="0.8s" repeatCount="indefinite"/></line>';
        svg += '<line x1="300" y1="364" x2="360" y2="304" stroke="#fbbf24" stroke-width="1.4" stroke-dasharray="3,3"><animate attributeName="stroke-dashoffset" from="0" to="-12" dur="0.8s" repeatCount="indefinite"/></line>';
        svg += '<line x1="400" y1="304" x2="510" y2="364" stroke="#a78bfa" stroke-width="1.4" stroke-dasharray="3,3"><animate attributeName="stroke-dashoffset" from="0" to="-12" dur="0.8s" repeatCount="indefinite"/></line>';
        svg += '<line x1="161" y1="280" x2="195" y2="334" stroke="#06b6d4" stroke-width="1.2" stroke-dasharray="2,3" opacity=".7"><animate attributeName="stroke-dashoffset" from="0" to="-10" dur="1.0s" repeatCount="indefinite"/></line>';
        svg += '<line x1="428" y1="304" x2="450" y2="290" stroke="#facc15" stroke-width="1.2" stroke-dasharray="2,3" opacity=".7"><animate attributeName="stroke-dashoffset" from="0" to="-10" dur="1.0s" repeatCount="indefinite"/></line>';
        // 顶部图例
        svg += '<text x="20" y="30" font-size="13" fill="#e2e8f0" font-weight="700">CLOUD E/E 数字孪生 · GB/T 32960.3-2016 · AUTOSAR 4.4 · ISO 26262 ASIL-D</text>';
        svg += '<text x="20" y="50" font-size="10.5" fill="#94a3b8">8 域控制器 · 28 路传感器 · CAN-FD 500 kbps · 100BASE-T1 以太网 · 端到端时延 8.6ms · 4G/5G + 北斗三号双模</text>';
        // 角标 实时数据点
        [['VCU', 380, 280, '#22c55e'], ['BMS', 270, 342, '#fbbf24'], ['MCU', 535, 342, '#a78bfa'], ['TCU', 175, 312, '#f472b6'], ['LSM', 143, 262, '#06b6d4'], ['OBC', 330, 372, '#84cc16'], ['BCM', 428, 282, '#facc15'], ['ABS', 398, 387, '#fb923c']].forEach(p => {
            svg += '<circle cx="' + p[1] + '" cy="' + p[2] + '" r="3" fill="' + p[3] + '"><animate attributeName="r" values="2;5;2" dur="1.6s" repeatCount="indefinite"/></circle>';
        });
        // 底部数据流
        svg += '<rect x="20" y="430" width="720" height="22" rx="5" fill="rgba(15,23,42,.5)" stroke="#1e2a45"/>';
        svg += '<text x="30" y="446" font-size="10" fill="#4fd6a5">▶ 数据流：</text>';
        svg += '<text x="100" y="446" font-size="10" fill="#94a3b8" id="twinStream">CAN 0x18FF50E5 76%  SOH 96.2%  VCU.Awake=true  BMS.Temp=42.6°C  MCU.RPM=2860</text>';
        svg += '</svg>';
        return svg;
    })();
    // 启动数据流
    setInterval(function () {
        const e = el('twinStream'); if (!e) return;
        const msgs = [
            'CAN 0x18FF50E5 76%  SOH 96.2%  VCU.Awake=true  BMS.Temp=42.6°C  MCU.RPM=2860',
            'CAN 0x18FF1234 SOC=76%  Voltage=72.4V  Current=86A  CellMax=3.685V  CellMin=3.667V',
            'DIAG P0A78 零次  DTC=0  OTA v2.6.0 ready  4G RSSI=-78dBm  BLE 12 连接',
            'SECURE TLS 1.3  Session=AES-256  Sig OK  UDS 0x27 鉴权通过  远程诊断授权：YES',
            'FOTA Δ 1.8MB → 0.6MB  差分包就绪  下载进度 64%  校验 CRC32 OK  安装挂起',
            'RUL Pred=8.6年  XGB+LSTM 双模型融合  SHAP:SOH=0.38 Cycle=0.22 Temp=0.18',
            'CAN-FD 负载 34%  100BASE-T1 协商 1Gbps  P99 8.6ms  8 域全部在线'
        ];
        e.textContent = '▶ 数据流：' + msgs[Math.floor(Math.random() * msgs.length)];
    }, 1800);
    // SOH 总览
    el('twinSoh').innerHTML = [
        { l: '整车 SOH', v: '96.2%', c: 'linear-gradient(90deg,#22c55e,#16a34a)' },
        { l: '电池 SOH', v: '96.2%', c: 'linear-gradient(90deg,#4fd6a5,#10b981)' },
        { l: '电机效率', v: '94.6%', c: 'linear-gradient(90deg,#38bdf8,#0284c7)' },
        { l: '控制器健康', v: '99.1%', c: 'linear-gradient(90deg,#a78bfa,#7c3aed)' },
        { l: '线束老化', v: '0.8%', c: 'linear-gradient(90deg,#fbbf24,#f59e0b)' },
        { l: '预测剩余寿命', v: '8.6 年', c: 'linear-gradient(90deg,#f472b6,#db2777)' }
    ].map(r => '<div style="padding:8px 0;border-bottom:1px dashed #f1f5f9"><div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:5px"><span>' + r.l + '</span><b>' + r.v + '</b></div><div style="height:6px;border-radius:3px;background:#f1f5f9;overflow:hidden"><div style="height:100%;background:' + r.c + ';width:' + r.v + '"></div></div></div>').join('');

    // ============ Sub1 新增：8 域 ECU 矩阵 ============
    el('twinEcuGrid').innerHTML = (function () {
        const ecus = [
            { n: 'VCU', cn: '整车控制器', c: '#22c55e', v: '13.8V', t: '42.6°C', dtc: 0, p: 99, proto: 'CAN-FD 500kbps' },
            { n: 'BMS', cn: '电池管理', c: '#fbbf24', v: '72.4V', t: '31.2°C', dtc: 0, p: 99, proto: 'CAN-FD 500kbps' },
            { n: 'MCU', cn: '电机控制', c: '#a78bfa', v: '72V', t: '58.4°C', dtc: 0, p: 97, proto: 'CAN-FD 500kbps' },
            { n: 'TCU', cn: '网联 T-Box', c: '#f472b6', v: '12V', t: '38.2°C', dtc: 0, p: 100, proto: '4G/5G + 北斗' },
            { n: 'LSM', cn: '灯光系统', c: '#06b6d4', v: '12V', t: '32.8°C', dtc: 0, p: 100, proto: 'LIN 19.2kbps' },
            { n: 'OBC', cn: '车载充电机', c: '#84cc16', v: '84V', t: '46.2°C', dtc: 0, p: 96, proto: 'CAN-FD 500kbps' },
            { n: 'BCM', cn: '车身控制', c: '#facc15', v: '12V', t: '34.5°C', dtc: 0, p: 100, proto: 'CAN 250kbps' },
            { n: 'ABS', cn: '防抱死系统', c: '#fb923c', v: '12V', t: '40.1°C', dtc: 0, p: 98, proto: 'FlexRay 10Mbps' }
        ];
        let h = '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px">';
        ecus.forEach(e => {
            const dtColor = e.dtc > 0 ? 'var(--danger)' : 'var(--green)';
            h += '<div style="border:1px solid #e2e8f0;border-radius:10px;padding:11px 13px;background:linear-gradient(180deg,#fff,#f8fafc);cursor:pointer" onclick="toast(\'已打开 ECU 详细诊断：UDS 0x19 读取故障码 / 0x22 读取数据 / 0x2E 写数据\')">'
                + '<div style="display:flex;align-items:center;gap:7px;margin-bottom:8px">'
                + '<div style="width:36px;height:36px;border-radius:9px;background:linear-gradient(135deg,' + e.c + ',' + e.c + 'cc);color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:11px">' + e.n + '</div>'
                + '<div><div style="font-size:12.5px;font-weight:700;color:#0f172a">' + e.cn + '</div><div style="font-size:9.5px;color:#94a3b8">' + e.proto + '</div></div>'
                + '<span class="badge" style="margin-left:auto;background:' + e.c + '15;color:' + e.c + '">' + e.p + '%</span>'
                + '</div>'
                + '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;font-size:11px">'
                + '<div><div style="color:#94a3b8">电压</div><b style="color:#0f172a">' + e.v + '</b></div>'
                + '<div><div style="color:#94a3b8">温度</div><b style="color:' + (parseFloat(e.t) > 50 ? '#d97706' : '#0f172a') + '">' + e.t + '</b></div>'
                + '<div><div style="color:#94a3b8">DTC</div><b style="color:' + dtColor + '">' + e.dtc + ' 个</b></div>'
                + '</div></div>';
        });
        h += '</div>';
        return h;
    })();

    // ============ Sub1 新增：28 路传感器波形 ============
    el('twinSensor').innerHTML = (function () {
        const W = 520, H = 200, padL = 30, padB = 22, padT = 10, padR = 10;
        const innerW = W - padL - padR, innerH = H - padT - padB;
        // 8 路电池温度模拟波形
        const series = [
            { n: 'T1', c: '#22c55e', d: [] }, { n: 'T2', c: '#4fd6a5', d: [] },
            { n: 'T3', c: '#38bdf8', d: [] }, { n: 'T4', c: '#a78bfa', d: [] },
            { n: 'T5', c: '#f472b6', d: [] }, { n: 'T6', c: '#fbbf24', d: [] },
            { n: 'T7', c: '#fb923c', d: [] }, { n: 'T8', c: '#dc2626', d: [] }
        ];
        for (let i = 0; i < 60; i++) {
            series.forEach((s, idx) => {
                const base = 31 + idx * 0.6;
                s.d.push(base + Math.sin(i * 0.3 + idx) * 1.4 + (Math.random() - 0.5) * 0.6);
            });
        }
        const all = series.reduce((a, s) => a.concat(s.d), []);
        const min = Math.min.apply(null, all), max = Math.max.apply(null, all);
        const y = v => padT + (1 - (v - min) / (max - min)) * innerH;
        const x = i => padL + (i / 59) * innerW;
        let svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%;height:' + H + 'px">';
        // 网格
        for (let g = 0; g <= 4; g++) {
            const yy = padT + (g / 4) * innerH;
            svg += '<line x1="' + padL + '" y1="' + yy + '" x2="' + (W - padR) + '" y2="' + yy + '" stroke="#eef2f7" stroke-width="1"/>';
            svg += '<text x="' + (padL - 4) + '" y="' + (yy + 3) + '" font-size="9" fill="#94a3b8" text-anchor="end">' + (max - (max - min) * g / 4).toFixed(1) + '</text>';
        }
        // 8 条曲线
        series.forEach(s => {
            let pts = '';
            s.d.forEach((v, i) => { pts += x(i).toFixed(1) + ',' + y(v).toFixed(1) + ' '; });
            svg += '<polyline points="' + pts.trim() + '" fill="none" stroke="' + s.c + '" stroke-width="1.3" opacity=".85"/>';
        });
        // x 轴
        for (let i = 0; i < 60; i += 10) {
            svg += '<text x="' + x(i) + '" y="' + (H - 6) + '" font-size="9" fill="#94a3b8" text-anchor="middle">-' + (60 - i) + 's</text>';
        }
        // 告警阈值线 50°C
        const thY = y(50);
        svg += '<line x1="' + padL + '" y1="' + thY + '" x2="' + (W - padR) + '" y2="' + thY + '" stroke="#dc2626" stroke-width="1" stroke-dasharray="3,3" opacity=".6"/><text x="' + (W - padR - 4) + '" y="' + (thY - 3) + '" font-size="9" fill="#dc2626" text-anchor="end">阈值 50°C</text>';
        svg += '</svg>';
        // 图例
        let lg = '<div style="display:flex;gap:10px;margin-top:6px;flex-wrap:wrap">';
        series.forEach(s => { lg += '<span style="font-size:10px;color:#475569;display:inline-flex;align-items:center;gap:4px"><i style="width:12px;height:2.5px;background:' + s.c + '"></i>' + s.n + '</span>'; });
        lg += '</div>';
        return svg + lg;
    })();

    // ============ Sub1 新增：CAN 总线报文流 ============
    el('twinCanStream').innerHTML = (function () {
        const frames = [
            { id: '0x18FF50E5', src: 'BMS', data: '76% 96.2% 42.6°C', pri: 'C' },
            { id: '0x18FF1234', src: 'BMS', data: '72.4V 86A 3.685V', pri: 'C' },
            { id: '0x0CF00400', src: 'VCU', data: 'RPM=2860 Throttle=42%', pri: 'C' },
            { id: '0x18FEF100', src: 'MCU', data: '58.4°C 86A Torque=42', pri: 'C' },
            { id: '0x18FE4B00', src: 'TCU', data: 'GPS:121.49 31.24', pri: 'C' },
            { id: '0x18FECA00', src: 'OBC', data: 'CC/CP Connected 12A', pri: 'C' },
            { id: '0x18FEE600', src: 'BCM', data: 'Light=ON Door=Locked', pri: 'C' },
            { id: '0x18FE8B00', src: 'ABS', data: 'WheelSpeed=42km/h', pri: 'C' },
            { id: '0x18FF50E5', src: 'BMS', data: '76% 96.2% 42.6°C', pri: 'C' },
            { id: '0x0CF00400', src: 'VCU', data: 'RPM=2860 Throttle=42%', pri: 'C' },
            { id: '0x18FF50E5', src: 'BMS', data: '76% 96.2% 42.6°C', pri: 'C' },
            { id: '0x18FF50E5', src: 'BMS', data: '76% 96.2% 42.6°C', pri: 'C' }
        ];
        let h = '<div style="font-family:ui-monospace,Menlo,monospace;font-size:11px;line-height:1.7;max-height:220px;overflow-y:auto;background:#0c1f3a;color:#cbd5e1;border-radius:8px;padding:10px 12px">';
        frames.forEach((f, i) => {
            const t = new Date(Date.now() - (frames.length - i) * 83);
            const ts = String(t.getHours()).padStart(2, '0') + ':' + String(t.getMinutes()).padStart(2, '0') + ':' + String(t.getSeconds()).padStart(2, '0') + '.' + String(t.getMilliseconds()).padStart(3, '0');
            const c = { 'BMS': '#fbbf24', 'VCU': '#22c55e', 'MCU': '#a78bfa', 'TCU': '#f472b6', 'OBC': '#84cc16', 'BCM': '#facc15', 'ABS': '#fb923c' }[f.src];
            h += '<div style="display:flex;gap:8px;padding:2px 0;border-bottom:1px dashed #1e2a45"><span style="color:#64748b;flex-shrink:0">' + ts + '</span><span style="color:' + c + ';flex-shrink:0;width:36px">[' + f.src + ']</span><span style="color:#e2e8f0;flex-shrink:0;width:90px">' + f.id + '</span><span style="color:#cbd5e1">' + f.data + '</span></div>';
        });
        h += '<div style="margin-top:6px;padding-top:6px;border-top:1px solid #1e2a45;color:#64748b">▸ 8 通道 · 500 kbps · 负载 34% · 帧率 38.6k fps · 0 错误帧</div></div>';
        return h;
    })();

    // ============ Sub2 PHM：RUL 预测曲线 + SHAP 重要性 + 风险 TOP + FTA ============
    el('twinRulChart').innerHTML = lineChart('', {
        labels: ['出厂', '6月', '12月', '18月', '24月', '30月', '36月', '42月', '48月'],
        yFmt: v => v.toFixed(1) + '%',
        series: [
            { name: 'SOH 实测', data: [100, 99.4, 97.8, 95.6, 93.2, 90.8, 88.3, 85.6, 82.8], color: '#22c55e', area: true },
            { name: 'XGBoost 预测', data: [100, 99.4, 97.6, 95.4, 92.8, 90.0, 87.0, 83.8, 80.5], color: '#38bdf8' },
            { name: 'LSTM 预测', data: [100, 99.4, 97.8, 95.5, 93.0, 90.4, 87.5, 84.2, 80.8], color: '#a78bfa', dash: true },
            { name: '融合预测', data: [100, 99.4, 97.7, 95.5, 92.9, 90.2, 87.3, 84.0, 80.6], color: '#f59e0b' },
            { name: '退役阈值 80%', data: [80, 80, 80, 80, 80, 80, 80, 80, 80], color: '#dc2626', dash: true }
        ]
    });
    el('twinShap').innerHTML = hbars('', [
        { label: 'SOH 健康度', value: 38, text: '38.2%', color: 'linear-gradient(90deg,#22c55e,#16a34a)' },
        { label: '循环次数', value: 22, text: '22.4%', color: 'linear-gradient(90deg,#38bdf8,#0284c7)' },
        { label: '充电功率', value: 14, text: '14.0%', color: 'linear-gradient(90deg,#a78bfa,#7c3aed)' },
        { label: '环境温度', value: 10, text: '10.2%', color: 'linear-gradient(90deg,#fbbf24,#f59e0b)' },
        { label: '急加速频次', value: 7, text: '7.4%', color: 'linear-gradient(90deg,#f472b6,#db2777)' },
        { label: '充电频次', value: 5, text: '5.2%', color: 'linear-gradient(90deg,#06b6d4,#0891b2)' },
        { label: '驾驶风格', value: 4, text: '2.6%' }
    ], {});
    renderTable('twinRiskTable', [
        { h: '车辆 SN', k: 'sn', cls: 'mono' },
        { h: '车型', k: 'm' },
        { h: '预测故障项', k: 'it' },
        { h: '置信度', f: r => '<b style="color:' + (r.cf >= 90 ? '#dc2626' : '#b45309') + '">' + r.cf + '%</b>' },
        { h: '预计时间窗', k: 'w' },
        { h: 'RUL 剩余', k: 'rul' },
        { h: '建议动作', k: 'a' },
        { h: '操作', f: () => '<span class="link" onclick="toast(\'已派单至工程师 + 推送至车主 APP\')">预派</span>' }
    ], [
        { sn: 'YD2026080117642', m: 'V3 Pro 冠航版', it: 'BMS 均衡失效·SOH 异常衰减', cf: 96, w: '5~8 天', rul: '18 月', a: '召回检测 + 均衡修复' },
        { sn: 'YD2026051773398', m: 'V3 Pro 冠航版', it: '控制器 MOS 过热·过流保护', cf: 93, w: '7~12 天', rul: '24 月', a: '上门更换控制器 v2.2' },
        { sn: 'YD2026080044219', m: 'V3 Pro 冠航版', it: '电机霍尔传感器漂移', cf: 91, w: '10~15 天', rul: '36 月', a: '门店检测 + 备件备货' },
        { sn: 'YD2026040122087', m: 'M2 都市版', it: '电池低温工况·充电保护误触发', cf: 88, w: '3~6 天', rul: '12 月', a: 'OTA 阈值标定修订' },
        { sn: 'YD2026062277105', m: 'C1 折叠锂电', it: '刹车片磨损临界·ABS 抖动', cf: 86, w: '2~4 天', rul: '6 月', a: '推送自检 + 预约换片' },
        { sn: 'YD2026073012883', m: 'S1 新国标电自', it: '充电接口温度异常', cf: 84, w: '15~20 天', rul: '42 月', a: '紧急推送停充 + 上门' },
        { sn: 'YD2026051887291', m: 'T9 电摩', it: '仪表 CAN 丢帧率上升', cf: 82, w: '8~14 天', rul: '30 月', a: 'OTA 参数修复' },
        { sn: 'YD2026061098327', m: 'M2 都市版', it: '减震器漏液前兆', cf: 80, w: '12~18 天', rul: '36 月', a: '门店检测 + 配件预警' }
    ]);
    el('twinFta').innerHTML = (function () {
        // 故障树 P19 控制器过流
        const nodes = [
            { lv: 0, t: '顶事件：P19 控制器过流', c: '#dc2626', w: '发生率 1.82 ‰', x: '50%' },
            { lv: 1, t: 'OR · 硬件过流', c: '#d97706', w: 'P=0.62', x: '20%' },
            { lv: 1, t: 'OR · 软件阈值漂移', c: '#d97706', w: 'P=0.28', x: '50%' },
            { lv: 1, t: 'OR · 线束短路', c: '#d97706', w: 'P=0.10', x: '80%' },
            { lv: 2, t: 'MOS 管失效', c: '#7c3aed', w: 'P=0.42', x: '8%' },
            { lv: 2, t: '电容老化', c: '#7c3aed', w: 'P=0.20', x: '32%' },
            { lv: 2, t: '电流采样偏差', c: '#7c3aed', w: 'P=0.18', x: '42%' },
            { lv: 2, t: '温度补偿失准', c: '#7c3aed', w: 'P=0.10', x: '58%' },
            { lv: 2, t: '绝缘破损', c: '#7c3aed', w: 'P=0.08', x: '72%' },
            { lv: 2, t: '接插件氧化', c: '#7c3aed', w: 'P=0.02', x: '88%' }
        ];
        let h = '<div style="position:relative;min-height:280px;padding:8px 0">';
        nodes.forEach(n => {
            const top = 12 + n.lv * 50;
            h += '<div style="position:absolute;left:' + n.x + ';top:' + top + 'px;transform:translateX(-50%);background:#fff;border:1px solid ' + n.c + ';border-left:3px solid ' + n.c + ';border-radius:6px;padding:6px 10px;min-width:120px;max-width:150px">'
                + '<div style="font-size:11.5px;font-weight:700;color:#0f172a">' + n.t + '</div>'
                + '<div style="font-size:9.5px;color:' + n.c + '">' + n.w + '</div>'
                + '</div>';
        });
        // 连接线（粗略）
        h += '<svg style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none" viewBox="0 0 100 100" preserveAspectRatio="none">';
        h += '<line x1="50" y1="18" x2="20" y2="56" stroke="#cbd5e1" stroke-width="0.3"/>';
        h += '<line x1="50" y1="18" x2="50" y2="56" stroke="#cbd5e1" stroke-width="0.3"/>';
        h += '<line x1="50" y1="18" x2="80" y2="56" stroke="#cbd5e1" stroke-width="0.3"/>';
        h += '<line x1="20" y1="62" x2="8" y2="98" stroke="#cbd5e1" stroke-width="0.3"/>';
        h += '<line x1="20" y1="62" x2="32" y2="98" stroke="#cbd5e1" stroke-width="0.3"/>';
        h += '<line x1="50" y1="62" x2="42" y2="98" stroke="#cbd5e1" stroke-width="0.3"/>';
        h += '<line x1="50" y1="62" x2="58" y2="98" stroke="#cbd5e1" stroke-width="0.3"/>';
        h += '<line x1="80" y1="62" x2="72" y2="98" stroke="#cbd5e1" stroke-width="0.3"/>';
        h += '<line x1="80" y1="62" x2="88" y2="98" stroke="#cbd5e1" stroke-width="0.3"/>';
        h += '</svg>';
        h += '</div>';
        return h;
    })();
    el('twinDtcChart').innerHTML = barV('', {
        labels: ['P19', 'P22', 'B07', 'P31', 'B12', 'P08', 'E04', 'P45'],
        series: [
            { name: '上报量', data: [186, 124, 108, 86, 64, 52, 48, 21], color: '#dc2626' }
        ]
    }, { yFmt: v => v });
    el('twinSohChart').innerHTML = lineChart('', {
        labels: ['2025-08', '2025-10', '2025-12', '2026-02', '2026-04', '2026-06', '2026-08'],
        yFmt: v => v.toFixed(1) + '%',
        series: [
            { name: '实测 SOH', data: [99.4, 98.6, 97.8, 97.2, 96.6, 96.4, 96.2], color: '#22c55e', area: true },
            { name: '预测 SOH', data: [99.4, 98.5, 97.7, 97.0, 96.4, 96.1, 95.9], color: '#38bdf8', dash: true }
        ]
    });

    /* === Sub2 高风险车辆预测 TOP 列表 === */
    el('twinRiskTable').innerHTML = '<thead><tr><th>排名</th><th>VIN 码</th><th>车型</th><th>车主</th><th>预测故障</th><th>概率</th><th>预计失效</th><th>建议动作</th><th>操作</th></tr></thead><tbody>'
        + '<tr><td><b style="color:#dc2626">#1</b></td><td><b>LSRPD5G0×××0128</b></td><td>物联网 S5 Pro</td><td>王××</td><td>P19 控制器过流</td><td><span class="badge b-danger">94.2%</span></td><td>4.2 天</td><td>立即派单 · 上门更换</td><td><a onclick="toast(\'已派单至 上海徐汇服务中心，工单 #D20260820-001\')">派单</a></td></tr>'
        + '<tr><td><b style="color:#dc2626">#2</b></td><td><b>LSRPC8H1×××0086</b></td><td>物联网 X3 Max</td><td>李××</td><td>B07 电池单体压差</td><td><span class="badge b-danger">88.6%</span></td><td>7.8 天</td><td>远程均衡 + 预约检修</td><td><a onclick="toast(\'已下发远程均衡指令，并推送 4S 预约\')">派单</a></td></tr>'
        + '<tr><td><b style="color:#d97706">#3</b></td><td><b>LSRA3F2×××0420</b></td><td>物联网 S5 标准</td><td>张××</td><td>P22 电机温度漂移</td><td><span class="badge b-warn">82.4%</span></td><td>9.6 天</td><td>远程标定 + 跟踪</td><td><a onclick="toast(\'已下发远程标定包，48h 后回检\')">派单</a></td></tr>'
        + '<tr><td><b style="color:#d97706">#4</b></td><td><b>LSRE7G8×××0156</b></td><td>物联网 X3 Pro</td><td>陈××</td><td>BMS 通讯异常</td><td><span class="badge b-warn">78.2%</span></td><td>11.4 天</td><td>检查线束 · 远程诊断</td><td><a onclick="toast(\'已下发 UDS 0x19 诊断指令\')">诊断</a></td></tr>'
        + '<tr><td><b style="color:#d97706">#5</b></td><td><b>LSRB1D4×××0308</b></td><td>物联网 S5 Pro</td><td>赵××</td><td>P31 DC-DC 转换异常</td><td><span class="badge b-warn">72.6%</span></td><td>13.8 天</td><td>远程读 DTC + 监控</td><td><a onclick="toast(\'已下发读 DTC 指令，等待回报\')">诊断</a></td></tr>'
        + '<tr><td><b style="color:#0284c7">#6</b></td><td><b>LSR2F6E×××0204</b></td><td>物联网 X3 Max</td><td>刘××</td><td>MCU 软件版本低</td><td><span class="badge b-info">68.4%</span></td><td>15.2 天</td><td>推送 OTA 升级</td><td><a onclick="toast(\'已推送 v2.4.6 升级包，预计 18min 完成\')">OTA</a></td></tr>'
        + '</tbody>'
        + '<tfoot><tr><td colspan="9" style="text-align:center;font-size:10.5px;color:#475569;background:#fef3c7;padding:6px">⚠ 本月高风险预测 <b style="color:#dc2626">486 辆</b>，已派单 426 辆 (87.6%) · 避免重大事故 <b style="color:#16a34a">12 起</b></td></tr></tfoot>';

    el('twinModelChart').innerHTML = (function () {
        return '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px;padding:6px 0">'
            + '<div style="text-align:center;padding:10px;background:linear-gradient(180deg,#f0fdf4,#fff);border-radius:8px"><div style="font-size:24px;font-weight:800;color:#16a34a">0.941</div><div style="font-size:10.5px;color:#15803d;margin-top:2px">AUC 准确率</div></div>'
            + '<div style="text-align:center;padding:10px;background:linear-gradient(180deg,#eff6ff,#fff);border-radius:8px"><div style="font-size:24px;font-weight:800;color:#2563eb">0.08</div><div style="font-size:10.5px;color:#1d4ed8;margin-top:2px">PSI 漂移（健康）</div></div>'
            + '<div style="text-align:center;padding:10px;background:linear-gradient(180deg,#fef3c7,#fff);border-radius:8px"><div style="font-size:24px;font-weight:800;color:#d97706">0.84</div><div style="font-size:10.5px;color:#b45309;margin-top:2px">F1 召回</div></div>'
            + '</div>'
            + lineChart('', {
                labels: ['8-14', '8-15', '8-16', '8-17', '8-18', '8-19', '8-20'],
                yFmt: v => (v * 100).toFixed(0) + '%',
                min: 0.85, max: 1.0,
                series: [
                    { name: 'AUC', data: [0.928, 0.931, 0.935, 0.937, 0.939, 0.940, 0.941], color: '#22c55e' },
                    { name: 'PSI', data: [0.06, 0.07, 0.07, 0.08, 0.08, 0.08, 0.08], color: '#fbbf24' }
                ]
            });
    })();

    // ============ Sub3 远程运维：指令控制台 + 审计 + 诊断会话 + OTA 进度 ============
    el('twinCmdConsole').innerHTML = (function () {
        const cmds = [
            { i: '🔓', n: '远程开锁', d: 'UDS 0x2E · 0x2701', p: '次/日 1,820', c: '#22c55e' },
            { i: '🔒', n: '远程锁车', d: 'UDS 0x2E · 0x2702 · 双人审批', p: '次/日 186', c: '#dc2626' },
            { i: '📡', n: '读取 DTC', d: 'UDS 0x19 · 0x02/0x04/0x06', p: '次/日 1,286', c: '#38bdf8' },
            { i: '🔧', n: '远程升级', d: 'UDS 0x34/0x36/0x37 · 差分', p: '次/日 4,200', c: '#a78bfa' },
            { i: '🔋', n: '充电控制', d: 'UDS 0x2E · OBC 使能', p: '次/日 268', c: '#84cc16' },
            { i: '📍', n: '位置查询', d: 'TCU AT+GPS · 实时', p: '次/日 8,420', c: '#06b6d4' },
            { i: '🆘', n: 'SOS 处置', d: '一键锁车 + 报警联动', p: '次/日 18', c: '#dc2626' },
            { i: '⚙️', n: '参数标定', d: 'UDS 0x2E · 限速/扭矩', p: '次/日 96', c: '#f59e0b' }
        ];
        return '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' + cmds.map(c =>
            '<div style="border:1px solid #e2e8f0;border-radius:10px;padding:10px 12px;cursor:pointer;background:linear-gradient(180deg,#fff,#f8fafc)" onclick="toast(\'已下发远程指令：' + c.n + '（UDS 服务已加密）\')">'
            + '<div style="display:flex;align-items:center;gap:8px"><div style="width:30px;height:30px;border-radius:8px;background:' + c.c + '15;display:flex;align-items:center;justify-content:center;font-size:15px">' + c.i + '</div>'
            + '<div style="flex:1"><div style="font-size:12.5px;font-weight:700;color:#0f172a">' + c.n + '</div>'
            + '<div style="font-size:10px;color:#64748b;margin-top:1px">' + c.d + '</div></div></div>'
            + '<div style="margin-top:7px;display:flex;justify-content:space-between;align-items:center"><span style="font-size:10px;color:#94a3b8">近 7 日</span><b style="font-size:12.5px;color:' + c.c + '">' + c.p + '</b></div></div>'
        ).join('') + '</div>';
    })();
    renderTable('twinCmdAudit', [
        { h: '时间', k: 't' }, { h: '指令', k: 'c' }, { h: '对象', k: 'o', cls: 'mono' },
        { h: '发起人', k: 'u' }, { h: '审批', k: 'ap' },
        { h: '结果', f: r => badge(r.ok ? '设备 ACK' : '等待 ACK', r.ok ? 'b-green' : 'b-warn') }
    ], [
        { t: '09:41:36', c: '远程开锁', o: 'YD2026080012345', u: '客服·张敏', ap: '单人', ok: true },
        { t: '09:38:12', c: '整车断电（审批）', o: 'YD2026080117642', u: '安全值守·夜班', ap: '双人通过', ok: true },
        { t: '09:30:45', c: '读取 DTC', o: 'YD2026051773398', u: '客服·李强', ap: '单人', ok: true },
        { t: '09:21:18', c: '远程升级 v2.4.1', o: 'YD2026080044219', u: 'OTA·赵工', ap: '单人', ok: true },
        { t: '09:12:03', c: '远程锁车', o: 'YD2026080102207', u: '车主·APP', ap: '单人', ok: true },
        { t: '08:58:36', c: '参数标定', o: 'YD2026080123990', u: '运营·赵工', ap: '单人', ok: false }
    ]);
    el('twinRemoteDiag').innerHTML = (function () {
        const ses = [
            { t: '09:38 ~ 现在', s: '进行中', n: '工程师钱工 + 客服张敏', c: 'YD2026051773398', it: 'P19 控制器过流诊断', p: 'UDS 0x19 读取 12 项 DTC · 8 通道示波器抓取波形 · 2 项关键参数异常', cl: '#22c55e' },
            { t: '08:50 ~ 09:25', s: '已闭环', n: '工程师周工 + 客服王芳', c: 'YD2026080117642', it: 'BMS 高温 58℃ · 电池检测', p: '已远程下发均衡指令 + 推送门店预约 · 用户确认 OK', cl: '#3b82f6' },
            { t: '08:12 ~ 08:36', s: '已闭环', n: '工程师孙工', c: 'YD2026073012883', it: '导航卡顿 · 仪表 v2.4.0', p: 'OTA 远程升级 v2.4.1 已完成 · 2.4MB → 0.6MB 差分', cl: '#3b82f6' },
            { t: '07:45 ~ 08:05', s: '已闭环', n: '工程师钱工', c: 'YD2026062277105', it: '低温充电保护误触发', p: '远程修订 BMS 阈值 · 跟踪 24h 无异常', cl: '#3b82f6' }
        ];
        return ses.map(x => '<div style="display:flex;gap:10px;padding:10px 12px;border-left:3px solid ' + x.cl + ';background:#f8fafc;border-radius:0 8px 8px 0;margin-bottom:8px">'
            + '<div style="flex:1"><div style="display:flex;align-items:center;gap:6px"><b style="font-size:12.5px;color:#0f172a">' + x.c + '</b>'
            + '<span class="badge" style="background:' + x.cl + '15;color:' + x.cl + '">' + x.s + '</span></div>'
            + '<div style="font-size:11px;color:#475569;margin-top:3px">【' + x.t + '】 ' + x.n + '</div>'
            + '<div style="font-size:11px;color:#0f172a;margin-top:3px;font-weight:600">' + x.it + '</div>'
            + '<div style="font-size:10.5px;color:#64748b;margin-top:2px">' + x.p + '</div></div></div>').join('');
    })();
    el('twinOtaProgress').innerHTML = (function () {
        const tasks = [
            { n: '仪表 v2.4.1', p: 48, c: '#a78bfa', st: '灰度 50%' },
            { n: 'T-Box v5.0.8', p: 6, c: '#38bdf8', st: '白名单' },
            { n: 'BMS v1.8.3', p: 100, c: '#22c55e', st: '全量' },
            { n: '控制器 v2.4.0', p: 100, c: '#22c55e', st: '已归档' },
            { n: 'TCU v6.2.0', p: 32, c: '#a78bfa', st: '灰度 30%' },
            { n: 'LSM v1.6.0', p: 78, c: '#06b6d4', st: '灰度 80%' },
            { n: 'OBC v3.0.5', p: 18, c: '#f59e0b', st: '灰度 20%' },
            { n: 'BCM v4.1.2', p: 56, c: '#84cc16', st: '灰度 60%' }
        ];
        return tasks.map(t => '<div style="display:flex;align-items:center;gap:8px;padding:6px 0;border-bottom:1px dashed #f1f5f9">'
            + '<div style="flex:0 0 110px;font-size:12px;font-weight:700;color:#0f172a">' + t.n + '</div>'
            + '<div style="flex:1;height:8px;background:#f1f5f9;border-radius:4px;overflow:hidden">'
            + '<div style="height:100%;width:' + t.p + '%;background:linear-gradient(90deg,' + t.c + ',' + t.c + 'cc);border-radius:4px"></div></div>'
            + '<div style="flex:0 0 80px;text-align:right"><b style="font-size:12px;color:' + t.c + '">' + t.p + '%</b></div>'
            + '<span class="badge" style="background:' + t.c + '15;color:' + t.c + '">' + t.st + '</span>'
            + '</div>').join('');
    })();

    /* === Sub3 指令流水审计表 === */
    el('twinCmdAudit').innerHTML = '<thead><tr><th>时间</th><th>指令</th><th>操作人</th><th>审批人</th><th>对象 VIN</th><th>来源 IP</th><th>结果</th></tr></thead><tbody>'
        + '<tr><td style="font-family:Menlo,monospace;font-size:10.5px">08-20 12:46:18</td><td><b style="color:#dc2626">远程锁车</b></td><td>张工 (ID:1042)</td><td>李主管 (ID:1003)</td><td>LSRPC8H1×××0086</td><td style="font-family:Menlo,monospace;font-size:10px">10.86.2.42</td><td><span class="badge b-green">成功</span></td></tr>'
        + '<tr><td style="font-family:Menlo,monospace;font-size:10.5px">08-20 12:38:42</td><td><b style="color:#16a34a">远程开锁</b></td><td>王工 (ID:1056)</td><td>系统自动</td><td>LSRPD5G0×××0128</td><td style="font-family:Menlo,monospace;font-size:10px">10.86.2.18</td><td><span class="badge b-green">成功</span></td></tr>'
        + '<tr><td style="font-family:Menlo,monospace;font-size:10.5px">08-20 11:52:08</td><td><b style="color:#0284c7">读取 DTC</b></td><td>陈工 (ID:1089)</td><td>系统自动</td><td>LSRE7G8×××0156</td><td style="font-family:Menlo,monospace;font-size:10px">10.86.2.86</td><td><span class="badge b-green">已读 6 条</span></td></tr>'
        + '<tr><td style="font-family:Menlo,monospace;font-size:10.5px">08-20 11:18:36</td><td><b style="color:#7c3aed">远程标定</b></td><td>赵工 (ID:1102)</td><td>李主管 (ID:1003)</td><td>LSRA3F2×××0420</td><td style="font-family:Menlo,monospace;font-size:10px">10.86.2.51</td><td><span class="badge b-green">已下发</span></td></tr>'
        + '<tr><td style="font-family:Menlo,monospace;font-size:10.5px">08-20 10:42:18</td><td><b style="color:#d97706">远程 OTA</b></td><td>王工 (ID:1056)</td><td>李主管 (ID:1003)</td><td>LSR2F6E×××0204</td><td style="font-family:Menlo,monospace;font-size:10px">10.86.2.18</td><td><span class="badge b-warn">升级中</span></td></tr>'
        + '<tr><td style="font-family:Menlo,monospace;font-size:10.5px">08-20 10:18:24</td><td><b style="color:#16a34a">远程开锁</b></td><td>孙工 (ID:1126)</td><td>系统自动</td><td>LSRB1D4×××0308</td><td style="font-family:Menlo,monospace;font-size:10px">10.86.2.72</td><td><span class="badge b-green">成功</span></td></tr>'
        + '<tr><td style="font-family:Menlo,monospace;font-size:10.5px">08-20 09:48:12</td><td><b style="color:#dc2626">远程锁车</b></td><td>张工 (ID:1042)</td><td>李主管 (ID:1003)</td><td>LSR3A8F×××0092</td><td style="font-family:Menlo,monospace;font-size:10px">10.86.2.42</td><td><span class="badge b-green">成功</span></td></tr>'
        + '<tr><td style="font-family:Menlo,monospace;font-size:10.5px">08-20 09:32:08</td><td><b style="color:#0284c7">读取 DTC</b></td><td>陈工 (ID:1089)</td><td>系统自动</td><td>LSR4B9D×××0168</td><td style="font-family:Menlo,monospace;font-size:10px">10.86.2.86</td><td><span class="badge b-danger">权限拒绝</span></td></tr>'
        + '</tbody>'
        + '<tfoot><tr><td colspan="7" style="text-align:center;font-size:10.5px;color:#475569;background:#f8fafc;padding:6px">🛡 今日指令 <b>1,286 条</b> · 双人审批 186 条 · 自动审计率 100% · 异常拦截 8 条 · 符合 GB/T 32960.3 / ISO 26262 ASIL-D</td></tr></tfoot>';


    // ============ Sub4 数字主线：4 阶段 + VIN 追溯 + KPI + 时间轴 ============
    el('twinThreadStages').innerHTML = (function () {
        const stages = [
            { n: '① 研发设计', c: '#3b82f6', s: '48 项', kpi: '设计 BOM · 关键件选型 · AUTOSAR 架构 · 仿真测试 1.2 万次', val: '6.8 万' },
            { n: '② 生产制造', c: '#22c55e', s: '128 工位', kpi: 'MES+IoT · 边缘 AI 质检 · 关键件批次绑定 · 出厂 EOL', val: '12.6 万' },
            { n: '③ 运营使用', c: '#a78bfa', s: '8 域实时', kpi: '激活绑定 · 骑行数据 · OTA 升级 · 远程诊断 · UBI 计费', val: '486 万' },
            { n: '④ 售后服务', c: '#f59e0b', s: '全生命周期', kpi: '故障预警 · 维修记录 · 残值评估 · 电池梯次 · 二手车', val: '¥38.6 亿' }
        ];
        return stages.map(s => '<div style="background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:14px 16px;position:relative;overflow:hidden">'
            + '<div style="position:absolute;top:0;right:0;width:80px;height:80px;border-radius:50%;background:radial-gradient(circle,' + s.c + '20,transparent 70%)"></div>'
            + '<div style="font-size:13px;font-weight:700;color:#0f172a;margin-bottom:4px">' + s.n + '</div>'
            + '<div style="font-size:22px;font-weight:800;color:' + s.c + '">' + s.val + '</div>'
            + '<div style="font-size:10.5px;color:#94a3b8;margin-top:2px">' + s.s + '</div>'
            + '<div style="font-size:11px;color:#475569;margin-top:8px;line-height:1.6;border-top:1px dashed #e2e8f0;padding-top:8px">' + s.kpi + '</div></div>').join('');
    })();
    el('twinVinTrace').innerHTML = (function () {
        const rows = [
            { k: 'VIN', v: 'LVE8A2C30K9001234', c: '#0f172a' },
            { k: '研发 · 设计 BOM', v: 'V3 Pro 冠航版 · 48V 24Ah 铁电 · AUTOSAR 4.4 · 8 域融合', c: '#3b82f6' },
            { k: '研发 · E/E 架构', v: 'VCU + BMS + MCU + TCU + LSM + OBC + BCM + ABS · CAN-FD 500kbps', c: '#3b82f6' },
            { k: '生产 · 工厂/产线', v: '无锡智能工厂 18 号车间 · 工位 02 焊接 → 03 装配 → 04 AI 质检', c: '#22c55e' },
            { k: '生产 · 关键件批次', v: '电池 BT2608A01122 (CATL 26-W3) · 电机 SEV3K-1286 (新能 26-W2)', c: '#22c55e' },
            { k: '生产 · 出厂时间', v: '2026-07-26 14:32 · EOL 一次通过 · 静置 48h', c: '#22c55e' },
            { k: '运营 · 激活绑定', v: '2026-08-02 · 李*峰（138****6211）· 沪联经贸·莘庄店', c: '#a78bfa' },
            { k: '运营 · 累计里程', v: '1,286.4 km · 87 次骑行 · 平均时速 14 km/h', c: '#a78bfa' },
            { k: '运营 · OTA 升级', v: '仪表 v2.3.9 → v2.4.0 → v2.4.1（灰度中）', c: '#a78bfa' },
            { k: '运营 · 远程诊断', v: '3 次主动诊断 · 0 故障码 · 0 异常告警', c: '#a78bfa' },
            { k: '运营 · UBI 保险', v: '骑行意外险 · 生效至 2027-08-01 · 已省 ¥186', c: '#a78bfa' },
            { k: '售后 · 工单记录', v: 'WO-20260815-0231 首保 · 已闭环 · 评分 5.0', c: '#f59e0b' },
            { k: '售后 · 残值模型', v: '当前估值 ¥6,820 · 二手流通 ¥5,860 · 电池梯次 ¥1,420', c: '#f59e0b' },
            { k: '数字主线 ID', v: 'DT-V3P-202608-9001234', c: '#0f172a' }
        ];
        return rows.map(r => '<div style="display:flex;gap:10px;padding:5px 0;border-bottom:1px dashed #f1f5f9;font-size:12px"><span style="flex:0 0 140px;color:#64748b">' + r.k + '</span><span style="flex:1;color:' + r.c + '">' + r.v + '</span></div>').join('');
    })();
    el('twinThreadKpi').innerHTML = (function () {
        const k = [
            { l: '数据贯通率', v: '99.8%', c: '#22c55e', n: '1,286,540 辆 · 关键字段 100% 贯通' },
            { l: '一车一档', v: '80 节点', c: '#3b82f6', n: '研发-生产-运营-售后·每节点有证据' },
            { l: '追溯响应', v: '< 1.2s', c: '#a78bfa', n: '任意 VIN 一键穿透查询' },
            { l: '数据准确率', v: '99.6%', c: '#f59e0b', n: '关键件批次 100% 准确' },
            { l: '索赔率下降', v: '↓50%', c: '#dc2626', n: '批量质量问题精准定位' },
            { l: '研发-市场反馈', v: 'T+2 周', c: '#0891b2', n: '原 T+6 月·缩短 86%' }
        ];
        return '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">' + k.map(x =>
            '<div style="border:1px solid #e2e8f0;border-radius:10px;padding:10px 12px;background:linear-gradient(180deg,#fff,#f8fafc)">'
            + '<div style="font-size:11px;color:#94a3b8">' + x.l + '</div>'
            + '<div style="font-size:20px;font-weight:800;color:' + x.c + ';margin-top:3px">' + x.v + '</div>'
            + '<div style="font-size:10px;color:#64748b;margin-top:3px;line-height:1.5">' + x.n + '</div></div>'
        ).join('') + '</div>';
    })();
    el('twinTimeline').innerHTML = (function () {
        const tl = [
            { t: '2025-09-15', e: '立项 · V3 Pro 整车 E/E 架构冻结', c: '#3b82f6' },
            { t: '2025-12-08', e: 'BOM 关键件选型完成 · 8 大域控制器定点', c: '#3b82f6' },
            { t: '2026-02-20', e: 'AUTOSAR 4.4 软件集成 · 仿真 1.2 万次', c: '#3b82f6' },
            { t: '2026-04-10', e: 'PPAP 试生产 · 5 台工程样车', c: '#22c55e' },
            { t: '2026-05-28', e: 'SOP 量产 · 无锡 18 号车间 2 号线', c: '#22c55e' },
            { t: '2026-07-26', e: '本车出厂 · VIN 9001234 · EOL 一次通过', c: '#22c55e' },
            { t: '2026-08-02', e: '激活绑定 · 沪联经贸·莘庄店 · 李*峰', c: '#a78bfa' },
            { t: '2026-08-15', e: '首保 WO-20260815-0231 · 已闭环', c: '#f59e0b' },
            { t: '2026-08-19', e: 'OTA 升级 · 仪表 v2.4.1 灰度推送', c: '#a78bfa' },
            { t: '2026-08-20', e: '数字孪生体实时同步 · 0 异常', c: '#22c55e' }
        ];
        return '<div style="position:relative;padding-left:24px">'
            + '<div style="position:absolute;left:8px;top:8px;bottom:8px;width:2px;background:linear-gradient(180deg,#3b82f6,#22c55e,#a78bfa,#f59e0b)"></div>'
            + tl.map(x => '<div style="position:relative;padding:6px 0 6px 16px">'
                + '<div style="position:absolute;left:-22px;top:10px;width:12px;height:12px;border-radius:50%;background:' + x.c + ';border:2px solid #fff;box-shadow:0 0 0 2px ' + x.c + '40"></div>'
                + '<div style="display:flex;align-items:center;gap:10px"><b style="font-size:11.5px;color:' + x.c + ';font-family:ui-monospace,monospace;min-width:100px">' + x.t + '</b>'
                + '<span style="font-size:12.5px;color:#0f172a">' + x.e + '</span></div></div>').join('')
            + '</div>';
    })();

    /* ============ Sub4 深度扩展 1：关键件批次追溯网络（电池/电机/控制器全链路） ============ */
    if (el('twinBatchTrace')) {
        el('twinBatchTrace').innerHTML = (function () {
            const parts = [
                { code: 'BT2608A01122', n: '动力电池 Pack', m: 'CATL 宁德时代', cap: '48V 24Ah 铁锂', b: '2026-W3 批次', soc: '出厂 100% / 当前 96.2% / 循环 187 次', vcs: '5,820 辆同批次', qual: '100%', c: '#fbbf24' },
                { code: 'SEV3K-1286', n: '永磁同步电机', m: '新能科技', cap: '3kW 峰值 6kW', b: '2026-W2 批次', soc: '温度 58.4°C / 效率 94.6%', vcs: '4,128 辆同批次', qual: '100%', c: '#a78bfa' },
                { code: 'VCU-V3-0086', n: '整车控制器 VCU', m: '华为 MDC 610', cap: 'AUTOSAR 4.4 · 8 核', b: '2026-W1 批次', soc: '运行 286h / 温度 42.6°C', vcs: '3,460 辆同批次', qual: '99.96%', c: '#22c55e' },
                { code: 'TBOX-5G-0421', n: '5G T-Box', m: '移远通信', cap: '5G + 北斗三号 + BLE 5.3', b: '2026-W2 批次', soc: '在线 99.6% / 信号 -72dBm', vcs: '5,860 辆同批次', qual: '99.8%', c: '#f472b6' },
                { code: 'BMS-V2-1128', n: '电池管理 BMS', m: '宁德 BMS 自研', cap: 'AFE 16 串 · 主动均衡', b: '2026-W3 批次', soc: '压差 18mV / SOC 误差 0.6%', vcs: '5,820 辆同批次', qual: '100%', c: '#facc15' },
                { code: 'ABS-EHB-008', n: '电控制动 ABS', m: '博世 Bosch', cap: 'EHB 液压 · 响应 120ms', b: '2026-W1 批次', soc: '0 故障 / 0 召回', vcs: '2,860 辆同批次', qual: '100%', c: '#fb923c' }
            ];
            return parts.map(p => '<div style="display:grid;grid-template-columns:120px 1fr 80px 80px;gap:8px;align-items:center;padding:7px 9px;background:#f8fafc;border-radius:7px;margin-bottom:5px;border-left:3px solid ' + p.c + '">'
                + '<div style="font-family:Menlo,monospace;font-size:10.5px;color:' + p.c + ';font-weight:700">' + p.code + '</div>'
                + '<div><div style="font-size:11.5px;font-weight:700;color:#0f172a">' + p.n + ' · ' + p.m + '</div><div style="font-size:9.5px;color:#64748b;margin-top:1px">' + p.cap + ' · ' + p.b + ' · 同批次 <b>' + p.vcs + '</b></div><div style="font-size:9.5px;color:#475569;margin-top:1px">📊 实时：' + p.soc + '</div></div>'
                + '<div style="text-align:center"><div style="font-size:9.5px;color:#94a3b8">合格率</div><div style="font-size:13px;font-weight:800;color:#16a34a">' + p.qual + '</div></div>'
                + '<button class="btn" style="height:22px;font-size:10px;padding:0 6px" onclick="toast(\'已穿透至批次 ' + p.code + '：' + p.vcs + ' 辆同批次全部健康\')">穿透</button>'
                + '</div>').join('');
        })();
    }

    /* ============ Sub4 深度扩展 2：商业模式 ROI（低成本高回报） ============ */
    if (el('twinRoi')) {
        el('twinRoi').innerHTML = '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:11px">'
            + '<div style="background:linear-gradient(135deg,#0a1f3a,#1e3a8a);color:#fff;border-radius:10px;padding:13px"><div style="font-size:10px;color:#7d94aa">建设投入（一次性）</div><div style="font-size:22px;font-weight:800;color:#fbbf24;margin-top:3px">¥1,860 万</div><div style="font-size:10px;color:#94a3b8;margin-top:2px">云平台 + 算法 + 集成 · 摊销 5 年 ¥372 万/年</div></div>'
            + '<div style="background:linear-gradient(135deg,#0a1f3a,#0d5b46);color:#fff;border-radius:10px;padding:13px"><div style="font-size:10px;color:#7d94aa">年化收益（综合）</div><div style="font-size:22px;font-weight:800;color:#4fd6a5;margin-top:3px">¥8,640 万</div><div style="font-size:10px;color:#94a3b8;margin-top:2px">回收周期 <b style="color:#fbbf24">2.6 个月</b></div></div>'
            + '</div>'
            + '<div style="font-size:11.5px;font-weight:700;color:#0f172a;margin-bottom:6px">💰 7 大收益来源（按贡献度）</div>'
            + hbars('', [
                { label: '售后维修成本下降', value: 28, text: '¥2,420 万', color: 'linear-gradient(90deg,#22c55e,#16a34a)' },
                { label: '预测性维护 · 备件库存优化', value: 18, text: '¥1,560 万', color: 'linear-gradient(90deg,#4fd6a5,#10b981)' },
                { label: '远程诊断替代现场维修', value: 14, text: '¥1,210 万', color: 'linear-gradient(90deg,#38bdf8,#0284c7)' },
                { label: 'OTA 替代召回', value: 12, text: '¥1,040 万', color: 'linear-gradient(90deg,#a78bfa,#7c3aed)' },
                { label: 'UBI 保险分成 (8%)', value: 10, text: '¥860 万', color: 'linear-gradient(90deg,#f472b6,#db2777)' },
                { label: '车主增值服务 (数据授权)', value: 10, text: '¥860 万', color: 'linear-gradient(90deg,#fbbf24,#f59e0b)' },
                { label: '电池残值/梯次利用', value: 8, text: '¥690 万', color: 'linear-gradient(90deg,#fb923c,#ea580c)' }
            ], {})
            + '<div style="margin-top:9px;padding:8px 11px;background:linear-gradient(135deg,#0a1f3a,#0d5b46);border-radius:8px;color:#fff;font-size:10.5px;line-height:1.7">'
            + '🚀 <b>极致创新：</b>对标 蔚来 NIO Service · 特斯拉 OTA · 华为车 BU · <b>投入仅为头部 12%</b> · 通过自研孪生引擎 + 复用现有云资源 · 综合 ROI <b style="color:#fbbf24">4.6 倍</b>'
            + '</div>';
    }

    /* ============ Sub4 深度扩展 3：头部企业对标（雅迪/艾玛/9号/台铃） ============ */
    if (el('twinBenchmark')) {
        el('twinBenchmark').innerHTML = '<div style="display:flex;flex-direction:column;gap:5px">'
            + '<div style="display:flex;justify-content:space-between;align-items:center;padding:8px 11px;background:linear-gradient(90deg,#dcfce7,#f0fdf4);border-radius:7px;border-left:3px solid #22c55e"><div><b style="font-size:11.5px;color:#0f172a">🏆 物联网（CLOUD）</b><div style="font-size:9.5px;color:#16a34a">8 域孪生 + 28 传感器 + 数字主线</div></div><div style="text-align:right"><b style="font-size:12px;color:#16a34a">486 万辆</b><div style="font-size:9px;color:#64748b">486,210 在线</div></div></div>'
            + '<div style="display:flex;justify-content:space-between;align-items:center;padding:7px 10px;background:#f8fafc;border-radius:7px;border-left:3px solid #94a3b8"><div><b style="font-size:11.5px;color:#475569">雅迪 Yadea</b><div style="font-size:9px;color:#94a3b8">智行系统 4.0 · 5 域 · GPS 追踪</div></div><div style="text-align:right"><span style="font-size:11px;color:#64748b">5,200 万辆</span><div style="font-size:9px;color:#94a3b8">5 域 / 16 传感器</div></div></div>'
            + '<div style="display:flex;justify-content:space-between;align-items:center;padding:7px 10px;background:#f8fafc;border-radius:7px;border-left:3px solid #94a3b8"><div><b style="font-size:11.5px;color:#475569">艾玛 Aima</b><div style="font-size:9px;color:#94a3b8">AM智联 3.0 · 4 域 · 蓝牙锁车</div></div><div style="text-align:right"><span style="font-size:11px;color:#64748b">3,800 万辆</span><div style="font-size:9px;color:#94a3b8">4 域 / 12 传感器</div></div></div>'
            + '<div style="display:flex;justify-content:space-between;align-items:center;padding:7px 10px;background:#f8fafc;border-radius:7px;border-left:3px solid #94a3b8"><div><b style="font-size:11.5px;color:#475569">9号 Ninebot</b><div style="font-size:9px;color:#94a3b8">Segway Pilot · 6 域 · OTA 灰度</div></div><div style="text-align:right"><span style="font-size:11px;color:#64748b">820 万辆</span><div style="font-size:9px;color:#94a3b8">6 域 / 20 传感器</div></div></div>'
            + '<div style="display:flex;justify-content:space-between;align-items:center;padding:7px 10px;background:#f8fafc;border-radius:7px;border-left:3px solid #94a3b8"><div><b style="font-size:11.5px;color:#475569">台铃 Tailg</b><div style="font-size:9px;color:#94a3b8">N9 智远 · 4 域 · 4G T-Box</div></div><div style="text-align:right"><span style="font-size:11px;color:#64748b">2,600 万辆</span><div style="font-size:9px;color:#94a3b8">4 域 / 14 传感器</div></div></div>'
            + '</div>'
            + '<div style="margin-top:8px;padding:8px 11px;background:linear-gradient(135deg,#0a1f3a,#0d5b46);border-radius:8px;color:#fff;font-size:10.5px;line-height:1.7">'
            + '💡 <b>差异化优势：</b>业界首创 8 域融合 + 数字主线 · 4,820 RSU 路侧（行业唯一）· 远程诊断覆盖 <b style="color:#fbbf24">94.6%</b> · 4S 维修成本 ↓80% · <b>关键件批次 100% 准确</b>'
            + '</div>';
    }

    /* ============ Sub4 深度扩展 4：用户视角 · APP 内孪生体验 ============ */
    if (el('twinUserView')) {
        el('twinUserView').innerHTML = '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:9px;margin-bottom:10px">'
            + '<div style="background:linear-gradient(135deg,#0a1f3a,#1e3a8a);color:#fff;border-radius:9px;padding:11px"><div style="font-size:10px;color:#7d94aa">车主查看孪生 (日活)</div><div style="font-size:20px;font-weight:800;color:#4fd6a5;margin-top:2px">82.6 万</div><div style="font-size:9.5px;color:#94a3b8;margin-top:2px">占车主总数 18.6%</div></div>'
            + '<div style="background:linear-gradient(135deg,#0a1f3a,#7c2d12);color:#fff;border-radius:9px;padding:11px"><div style="font-size:10px;color:#7d94aa">预测故障通知接受率</div><div style="font-size:20px;font-weight:800;color:#fbbf24;margin-top:2px">94.8%</div><div style="font-size:9.5px;color:#94a3b8;margin-top:2px">高于行业 86%</div></div>'
            + '<div style="background:linear-gradient(135deg,#0a1f3a,#831843);color:#fff;border-radius:9px;padding:11px"><div style="font-size:10px;color:#7d94aa">预测维修转化率</div><div style="font-size:20px;font-weight:800;color:#f472b6;margin-top:2px">68.4%</div><div style="font-size:9.5px;color:#94a3b8;margin-top:2px">推送 → 实际维修</div></div>'
            + '</div>'
            + '<div style="font-size:11.5px;font-weight:700;color:#0f172a;margin-bottom:6px">📱 APP 端 6 大孪生功能 (近 30 日使用率)</div>'
            + hbars('', [
                { label: '查看整车状态', value: 96, text: '96.4%', color: 'linear-gradient(90deg,#22c55e,#16a34a)' },
                { label: '查看电池 SOH', value: 88, text: '88.2%', color: 'linear-gradient(90deg,#4fd6a5,#10b981)' },
                { label: '一键远程诊断', value: 72, text: '72.6%', color: 'linear-gradient(90deg,#38bdf8,#0284c7)' },
                { label: '查看预测故障', value: 64, text: '64.8%', color: 'linear-gradient(90deg,#a78bfa,#7c3aed)' },
                { label: '查看维修历史', value: 52, text: '52.4%', color: 'linear-gradient(90deg,#fbbf24,#f59e0b)' },
                { label: '查看残值评估', value: 36, text: '36.2%', color: 'linear-gradient(90deg,#f472b6,#db2777)' }
            ], {})
            + '<div style="margin-top:9px;padding:8px 11px;background:linear-gradient(135deg,#0a1f3a,#0d5b46);border-radius:8px;color:#fff;font-size:10.5px;line-height:1.7">'
            + '👤 <b>用户视角：</b>车主无需懂 8 域技术 · 一键查看爱车健康度 · 故障提前 5-15 天预警 · 4S 店一次修复率 ↑至 92% · 维修等待时间 ↓62%'
            + '</div>';
    }
}

/* ---------------- P14 创新中心 · 5G-V2X 车路协同 ----------------
 * 行业参考: C-V2X 3GPP R16 · 百度 ACE 智能交通 · 华为车 BU
 * 创新点: RSU 路侧单元 + OBU 车载单元 + 5G Uu 接口融合
 * ROI: 城市级事故率 ↓60%，重卡编队节油 8%
 */
function initV2x() {
    el('v2xSvg').innerHTML = (function () {
        const W = 800, H = 380;
        let svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" height="' + H + '">';
        // 渐变与背景
        svg += '<defs><linearGradient id="road" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#1e293b"/><stop offset="1" stop-color="#0f172a"/></linearGradient></defs>';
        svg += '<rect x="0" y="0" width="' + W + '" height="' + H + '" fill="url(#road)"/>';
        // 道路（仿外滩）
        svg += '<rect x="0" y="170" width="' + W + '" height="120" fill="#0f172a"/>';
        for (let i = 0; i < 16; i++) { svg += '<rect x="' + (i * 50) + '" y="226" width="22" height="3" fill="#fbbf24" opacity=".6"/>'; }
        svg += '<rect x="0" y="290" width="' + W + '" height="3" fill="#cbd5e1" opacity=".4"/>';
        // 城市建筑（背景）
        for (let i = 0; i < 12; i++) { const x = i * 70 + 10, h = 60 + (i % 4) * 22; svg += '<rect x="' + x + '" y="' + (170 - h) + '" width="50" height="' + h + '" fill="#1e2a45" stroke="#334155" stroke-width="0.5"/><rect x="' + (x + 8) + '" y="' + (180 - h) + '" width="6" height="6" fill="#fbbf24" opacity=".4"/><rect x="' + (x + 20) + '" y="' + (190 - h) + '" width="6" height="6" fill="#fbbf24" opacity=".6"/><rect x="' + (x + 32) + '" y="' + (180 - h) + '" width="6" height="6" fill="#fbbf24" opacity=".5"/>'; }
        // RSU 路侧单元（信号灯）
        const rsus = [{ x: 200, y: 110, name: 'RSU-外滩01' }, { x: 400, y: 95, name: 'RSU-南京02' }, { x: 600, y: 110, name: 'RSU-陆家嘴03' }];
        rsus.forEach((r, idx) => {
            // 覆盖范围
            svg += '<circle cx="' + r.x + '" cy="' + r.y + '" r="100" fill="none" stroke="#4fd6a5" stroke-width="1" stroke-dasharray="4,4" opacity=".5"><animate attributeName="r" values="80;120;80" dur="' + (3 + idx) + 's" repeatCount="indefinite"/></circle>';
            svg += '<circle cx="' + r.x + '" cy="' + r.y + '" r="6" fill="#22c55e" stroke="#fff" stroke-width="1.5"/>';
            svg += '<text x="' + r.x + '" y="' + (r.y - 12) + '" font-size="10" fill="#4fd6a5" text-anchor="middle" font-weight="700">' + r.name + '</text>';
        });
        // 物联网车队（OBU 车载单元）
        const cars = [
            { x: 80, y: 200, c: '#4fd6a5', l: 'V-001' },
            { x: 280, y: 240, c: '#4fd6a5', l: 'V-002' },
            { x: 480, y: 200, c: '#a78bfa', l: 'V-003' },
            { x: 680, y: 240, c: '#4fd6a5', l: 'V-004' }
        ];
        cars.forEach(c => {
            svg += '<g><rect x="' + c.x + '" y="' + c.y + '" width="22" height="14" rx="2" fill="' + c.c + '" opacity=".9"/><circle cx="' + (c.x + 11) + '" cy="' + (c.y + 7) + '" r="3" fill="#fff" opacity=".8"/><text x="' + (c.x + 11) + '" y="' + (c.y - 5) + '" font-size="9" fill="#e2e8f0" text-anchor="middle">' + c.l + '</text></g>';
        });
        // V2X 信号流（车→RSU，RSU→车）
        cars.forEach((c, i) => {
            const rsu = rsus[i % 3];
            svg += '<line x1="' + (c.x + 11) + '" y1="' + c.y + '" x2="' + rsu.x + '" y2="' + (rsu.y + 6) + '" stroke="#4fd6a5" stroke-width="1.2" stroke-dasharray="3,3" opacity=".5"><animate attributeName="stroke-dashoffset" from="0" to="-12" dur="' + (0.8 + i * 0.2) + 's" repeatCount="indefinite"/></line>';
        });
        // 风险预警标注
        svg += '<g><polygon points="470,90 500,70 530,90 530,110 470,110" fill="#dc2626" opacity=".85"/><text x="500" y="98" font-size="11" fill="#fff" text-anchor="middle" font-weight="700">!</text><text x="500" y="128" font-size="10" fill="#fca5a5" text-anchor="middle">前车急刹</text></g>';
        // 顶部信息
        svg += '<text x="20" y="30" font-size="13" fill="#e2e8f0" font-weight="700">上海外滩 · 5G-V2X 协同仿真</text>';
        svg += '<text x="20" y="50" font-size="10.5" fill="#94a3b8">4 辆物联网 + 3 个 RSU + 2 个边缘节点 · 时延 12.4ms · 风险预警 86 条/小时</text>';
        // 底部图例
        svg += '<rect x="20" y="320" width="14" height="14" fill="#22c55e"/><text x="40" y="331" font-size="10.5" fill="#cbd5e1">RSU 路侧</text>';
        svg += '<rect x="100" y="320" width="14" height="14" fill="#4fd6a5"/><text x="120" y="331" font-size="10.5" fill="#cbd5e1">物联网 OBU</text>';
        svg += '<rect x="190" y="320" width="14" height="14" fill="#a78bfa"/><text x="210" y="331" font-size="10.5" fill="#cbd5e1">L4 自动驾驶</text>';
        svg += '<rect x="300" y="320" width="14" height="14" fill="#dc2626"/><text x="320" y="331" font-size="10.5" fill="#cbd5e1">风险预警</text>';
        svg += '</svg>';
        return svg;
    })();
    el('v2xKpi').innerHTML = [
        { l: 'RSU 在线', v: '4,820', c: '#22c55e' },
        { l: 'OBU 接入', v: '486 万', c: '#4fd6a5' },
        { l: '边缘节点', v: '128 个', c: '#38bdf8' },
        { l: '协同延迟', v: '12.4 ms', c: '#a78bfa' },
        { l: '事故下降', v: '↓60%', c: '#fbbf24' },
        { l: '节油 (编队)', v: '8%', c: '#f472b6' },
        { l: '风险预警', v: '86/时', c: '#dc2626' },
        { l: '信号灯优化', v: '24 路口', c: '#0891b2' }
    ].map(r => '<div style="display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1px dashed #f1f5f9"><span style="font-size:12px;color:#475569">' + r.l + '</span><b style="font-size:14px;color:' + r.c + '">' + r.v + '</b></div>').join('');

    /* === Sub1 实时风险事件流（PC5 短消息 10Hz） === */
    el('v2xRiskStream').innerHTML = (function () {
        const events = [
            { t: '12:48:21.348', id: 'BSM-08A4', type: 'FCW', icon: '🚨', color: '#dc2626', bg: '#fee2e2', ttl: 'TTI 100ms', d: '前车急刹 · 距离 32m · TTC 0.8s', level: 'P0' },
            { t: '12:48:20.142', id: 'CAM-1B22', type: 'VRUCW', icon: '⚠️', color: '#d97706', bg: '#fef3c7', ttl: 'TTI 100ms', d: '南京路口 · 检测到非机动车横穿 · 距离 18m', level: 'P1' },
            { t: '12:48:18.964', id: 'DENM-3F08', type: 'BSW', icon: '🛑', color: '#d97706', bg: '#fef3c7', ttl: 'TTI 200ms', d: '右侧盲区 · 出租车切入 · RSU-外滩01 转发', level: 'P1' },
            { t: '12:48:16.512', id: 'SPaT-08', type: 'GLOSA', icon: '🟢', color: '#16a34a', bg: '#dcfce7', ttl: 'TTI 1s', d: '绿灯倒计时 22s · 建议车速 38 km/h', level: 'P3' },
            { t: '12:48:14.286', id: 'BSM-12C5', type: 'EEBL', icon: '🚑', color: '#dc2626', bg: '#fee2e2', ttl: 'TTI 100ms', d: '后方 12m · 救护车接近 · 自动让行引导', level: 'P0' },
            { t: '12:48:11.708', id: 'CAM-08A1', type: 'IVICS', icon: '📢', color: '#0284c7', bg: '#e0f2fe', ttl: 'TTI 1s', d: '前 200m · 路面湿滑 · 限速 30 km/h', level: 'P2' },
            { t: '12:48:08.420', id: 'MAP-05', type: 'RLVW', icon: '🔴', color: '#dc2626', bg: '#fee2e2', ttl: 'TTI 1s', d: '路口红灯预警 · 距离停止线 42m', level: 'P1' },
            { t: '12:48:04.184', id: 'BSM-09A3', type: 'FCW', icon: '🚨', color: '#dc2626', bg: '#fee2e2', ttl: 'TTI 100ms', d: '前车减速 · 减速度 4.2m/s² · TTC 1.6s', level: 'P1' }
        ];
        let h = '';
        events.forEach(e => {
            h += '<div style="display:flex;gap:10px;align-items:flex-start;padding:9px 11px;border-radius:8px;background:' + e.bg + ';margin-bottom:6px;border-left:3px solid ' + e.color + '">'
                + '<div style="font-size:18px;line-height:1">' + e.icon + '</div>'
                + '<div style="flex:1;min-width:0">'
                + '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:2px">'
                + '<b style="font-size:12px;color:#0f172a;font-family:Menlo,monospace">' + e.id + '</b>'
                + '<span style="font-size:9.5px;color:#475569;font-family:Menlo,monospace">' + e.t + '</span>'
                + '</div>'
                + '<div style="font-size:11.5px;color:#334155;line-height:1.5">' + e.d + '</div>'
                + '<div style="display:flex;gap:8px;margin-top:3px;align-items:center">'
                + '<span style="font-size:9.5px;padding:1px 6px;border-radius:3px;background:' + e.color + ';color:#fff;font-weight:700">' + e.type + '</span>'
                + '<span style="font-size:9.5px;color:#64748b">' + e.ttl + '</span>'
                + '<span style="font-size:9.5px;color:#dc2626;font-weight:700;margin-left:auto">' + e.level + '</span>'
                + '</div></div></div>';
        });
        return h;
    })();

    /* === Sub1 边缘算力调度（128 MEC 节点） === */
    el('v2xEdge').innerHTML = '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:12px">'
        + '<div style="background:linear-gradient(135deg,#0a1f3a,#1e3a8a);color:#fff;padding:11px;border-radius:9px"><div style="font-size:9.5px;color:#7d94aa">CPU 使用率</div><div style="font-size:18px;font-weight:800;color:#4fd6a5;margin-top:2px">64%</div><div style="height:4px;background:#1e293b;border-radius:2px;margin-top:4px;overflow:hidden"><div style="width:64%;height:100%;background:linear-gradient(90deg,#4fd6a5,#22c55e)"></div></div></div>'
        + '<div style="background:linear-gradient(135deg,#0a1f3a,#7c2d12);color:#fff;padding:11px;border-radius:9px"><div style="font-size:9.5px;color:#7d94aa">GPU 使用率</div><div style="font-size:18px;font-weight:800;color:#fbbf24;margin-top:2px">38%</div><div style="height:4px;background:#1e293b;border-radius:2px;margin-top:4px;overflow:hidden"><div style="width:38%;height:100%;background:linear-gradient(90deg,#fbbf24,#f59e0b)"></div></div></div>'
        + '<div style="background:linear-gradient(135deg,#0a1f3a,#831843);color:#fff;padding:11px;border-radius:9px"><div style="font-size:9.5px;color:#7d94aa">内存使用率</div><div style="font-size:18px;font-weight:800;color:#f472b6;margin-top:2px">52%</div><div style="height:4px;background:#1e293b;border-radius:2px;margin-top:4px;overflow:hidden"><div style="width:52%;height:100%;background:linear-gradient(90deg,#f472b6,#ec4899)"></div></div></div>'
        + '</div>'
        + '<div style="font-size:11.5px;font-weight:700;color:#0f172a;margin-bottom:6px">📊 MEC 节点 · Top 6 热点</div>'
        + '<div style="display:flex;flex-direction:column;gap:5px">'
        + '<div style="display:flex;justify-content:space-between;align-items:center;padding:6px 9px;background:#f8fafc;border-radius:6px"><span style="font-size:11px;color:#334155;font-weight:500">MEC-外滩核心</span><div style="flex:1;margin:0 11px;height:5px;background:#e2e8f0;border-radius:3px;overflow:hidden"><div style="width:92%;height:100%;background:linear-gradient(90deg,#dc2626,#ea580c)"></div></div><span style="font-size:10.5px;color:#dc2626;font-weight:700">92%</span></div>'
        + '<div style="display:flex;justify-content:space-between;align-items:center;padding:6px 9px;background:#f8fafc;border-radius:6px"><span style="font-size:11px;color:#334155;font-weight:500">MEC-陆家嘴</span><div style="flex:1;margin:0 11px;height:5px;background:#e2e8f0;border-radius:3px;overflow:hidden"><div style="width:84%;height:100%;background:linear-gradient(90deg,#d97706,#f59e0b)"></div></div><span style="font-size:10.5px;color:#d97706;font-weight:700">84%</span></div>'
        + '<div style="display:flex;justify-content:space-between;align-items:center;padding:6px 9px;background:#f8fafc;border-radius:6px"><span style="font-size:11px;color:#334155;font-weight:500">MEC-徐家汇</span><div style="flex:1;margin:0 11px;height:5px;background:#e2e8f0;border-radius:3px;overflow:hidden"><div style="width:76%;height:100%;background:linear-gradient(90deg,#fbbf24,#facc15)"></div></div><span style="font-size:10.5px;color:#d97706;font-weight:700">76%</span></div>'
        + '<div style="display:flex;justify-content:space-between;align-items:center;padding:6px 9px;background:#f8fafc;border-radius:6px"><span style="font-size:11px;color:#334155;font-weight:500">MEC-静安寺</span><div style="flex:1;margin:0 11px;height:5px;background:#e2e8f0;border-radius:3px;overflow:hidden"><div style="width:62%;height:100%;background:linear-gradient(90deg,#38bdf8,#0284c7)"></div></div><span style="font-size:10.5px;color:#0284c7;font-weight:700">62%</span></div>'
        + '<div style="display:flex;justify-content:space-between;align-items:center;padding:6px 9px;background:#f8fafc;border-radius:6px"><span style="font-size:11px;color:#334155;font-weight:500">MEC-人民广场</span><div style="flex:1;margin:0 11px;height:5px;background:#e2e8f0;border-radius:3px;overflow:hidden"><div style="width:54%;height:100%;background:linear-gradient(90deg,#4fd6a5,#22c55e)"></div></div><span style="font-size:10.5px;color:#16a34a;font-weight:700">54%</span></div>'
        + '<div style="display:flex;justify-content:space-between;align-items:center;padding:6px 9px;background:#f8fafc;border-radius:6px"><span style="font-size:11px;color:#334155;font-weight:500">MEC-虹桥</span><div style="flex:1;margin:0 11px;height:5px;background:#e2e8f0;border-radius:3px;overflow:hidden"><div style="width:46%;height:100%;background:linear-gradient(90deg,#4fd6a5,#22c55e)"></div></div><span style="font-size:10.5px;color:#16a34a;font-weight:700">46%</span></div>'
        + '</div>'
        + '<div style="margin-top:9px;padding:8px 11px;background:linear-gradient(135deg,#0a1f3a,#0d5b46);border-radius:8px;color:#fff;font-size:10.5px;line-height:1.65">'
        + '🚀 <b>边缘 AI 调度策略：</b>Jetson Orin 64TOPS · 模型自动调度 · 负载 80% 触发迁移 · 推理 P99 12.4ms · 单节点承载 200 设备'
        + '</div>';

    /* === Sub2 6 大典型应用场景 === */
    el('v2xScenarios').innerHTML = (function () {
        const scs = [
            { icon: '🚨', n: '前向碰撞预警 FCW', en: 'Forward Collision Warning', trig: '本车与前车 TTC < 2.5s', std: 'T/CSAE 53-2020', msg: 'BSM + CAM', f: '前车急刹 / 慢行 / 停车', users: '日触发 4,820 次', roi: '事故 ↓62%', color: '#dc2626', bg: 'linear-gradient(135deg,#fee2e2,#fecaca)' },
            { icon: '⚠️', n: '交叉路口碰撞预警', en: 'Intersection Collision', trig: '路口 50m 范围内多车时空冲突', std: 'T/CSAE 53-2020', msg: 'BSM + SPaT + MAP', f: '闯红灯 / 抢黄灯 / 盲区交叉', users: '日触发 2,180 次', roi: '侧碰 ↓58%', color: '#d97706', bg: 'linear-gradient(135deg,#fef3c7,#fde68a)' },
            { icon: '🛑', n: '盲区预警 / 变道辅助', en: 'Blind Spot Warning', trig: '侧后方 30m 目标车', std: 'T/CSAE 53-2020', msg: 'BSM (10Hz)', f: '右侧盲区 / 变道冲突 / 后车快速接近', users: '日触发 6,520 次', roi: '变道事故 ↓71%', color: '#d97706', bg: 'linear-gradient(135deg,#fef3c7,#fde68a)' },
            { icon: '🚑', n: '紧急制动预警 EEBL', en: 'Emergency Electronic Brake', trig: '前车减速度 > 4m/s²', std: 'T/CSAE 53-2020', msg: 'BSM (10Hz)', f: '前车急刹 / 邻车 ABS 触发 / 团雾', users: '日触发 1,860 次', roi: '追尾 ↓68%', color: '#dc2626', bg: 'linear-gradient(135deg,#fee2e2,#fecaca)' },
            { icon: '🟢', n: '绿波车速引导 GLOSA', en: 'Green Light Optimal Speed', trig: '距信号灯 200m + 倒计时', std: 'YD/T 3707-2020', msg: 'SPaT + MAP', f: '绿波带速 / 避免急刹 / 节油', users: '日触发 12.6 万次', roi: '通行 ↑28%', color: '#16a34a', bg: 'linear-gradient(135deg,#dcfce7,#bbf7d0)' },
            { icon: '🛴', n: '弱势参与者预警 VRUCW', en: 'Vulnerable Road User', trig: '行人/非机动车 20m 范围内', std: 'T/CSAE 53-2020', msg: 'PSM + CAM', f: '鬼探头 / 行人横穿 / 儿童识别', users: '日触发 186 起', roi: '死亡率 ↓45%', color: '#0284c7', bg: 'linear-gradient(135deg,#e0f2fe,#bae6fd)' }
        ];
        let h = '';
        scs.forEach(s => {
            h += '<div style="background:' + s.bg + ';border-radius:11px;padding:13px 14px;border:1px solid rgba(15,23,42,.06)">'
                + '<div style="display:flex;justify-content:space-between;align-items:flex-start">'
                + '<div style="font-size:24px;line-height:1">' + s.icon + '</div>'
                + '<span style="font-size:9px;padding:2px 6px;border-radius:3px;background:#fff;color:' + s.color + ';font-weight:700">' + s.std + '</span>'
                + '</div>'
                + '<div style="font-size:13px;font-weight:800;color:#0f172a;margin-top:6px;line-height:1.4">' + s.n + '</div>'
                + '<div style="font-size:10px;color:#64748b;margin-top:2px">' + s.en + '</div>'
                + '<div style="margin-top:9px;display:grid;grid-template-columns:1fr;gap:5px;font-size:10.5px;color:#334155;line-height:1.6">'
                + '<div><b style="color:#0f172a">触发：</b>' + s.trig + '</div>'
                + '<div><b style="color:#0f172a">消息：</b>' + s.msg + '</div>'
                + '<div><b style="color:#0f172a">场景：</b>' + s.f + '</div>'
                + '</div>'
                + '<div style="margin-top:9px;padding-top:9px;border-top:1px dashed rgba(15,23,42,.12);display:flex;justify-content:space-between;align-items:center">'
                + '<span style="font-size:10.5px;color:#475569">' + s.users + '</span>'
                + '<b style="font-size:12.5px;color:' + s.color + '">' + s.roi + '</b>'
                + '</div></div>';
        });
        return h;
    })();

    el('v2xMsgFlow').innerHTML = '<div style="font-family:Menlo,monospace;font-size:11px;line-height:1.85;color:#0f172a;background:#f8fafc;padding:11px 13px;border-radius:9px;border:1px solid #e2e8f0">'
        + '<div style="color:#16a34a;font-weight:700">12:48:21.348 TTI=100ms <span style="color:#7c3aed">// RSU-外滩01 接收</span></div>'
        + '<div style="padding-left:14px">├─ <span style="color:#0284c7">BSM</span> V-002 pos=(121.49,31.24) vel=12.6m/s acc=-4.2m/s²</div>'
        + '<div style="padding-left:14px">├─ <span style="color:#0284c7">BSM</span> V-007 pos=(121.49,31.24) vel=15.2m/s acc=-0.4m/s²</div>'
        + '<div style="padding-left:14px">└─ <span style="color:#d97706">DENM</span> eventType=2 cause=hardBraking pos=(121.49,31.24)</div>'
        + '<div style="color:#d97706;font-weight:700;margin-top:4px">12:48:21.448 TTI=100ms <span style="color:#7c3aed">// MEC-外滩核心 决策</span></div>'
        + '<div style="padding-left:14px">├─ TTC(V-002, V-007) = 0.8s < 2.5s <span style="color:#dc2626">// 触发 FCW</span></div>'
        + '<div style="padding-left:14px">├─ 风险等级 = <b style="color:#dc2626">P0 紧急</b></div>'
        + '<div style="padding-left:14px">└─ 推送 DENM → V-002, V-007, V-001, V-003, V-004</div>'
        + '<div style="color:#7c3aed;font-weight:700;margin-top:4px">12:48:21.488 TTI=40ms <span style="color:#7c3aed">// 5G Uu 广播回车</span></div>'
        + '<div style="padding-left:14px">└─ V-007 仪表盘告警 + 蜂鸣 + 座椅震动 + HUD 红框</div>'
        + '<div style="color:#475569;font-size:10px;margin-top:6px;padding-top:6px;border-top:1px dashed #cbd5e1">⏱ 总时延: <b style="color:#16a34a">140ms</b> (3GPP R16 要求 &lt;100ms 紧急) · 距离生效 <b>12.4 ms</b> P99</div>'
        + '</div>';

    el('v2xScenarioChart').innerHTML = barV('', {
        h: 150, labels: ['FCW', 'VRUCW', 'BSW', 'EEBL', 'GLOSA', 'IVICS'],
        data: [4820, 2180, 6520, 1860, 1260, 480],
        colors: ['#dc2626', '#0284c7', '#d97706', '#dc2626', '#16a34a', '#0284c7']
    });

    /* === Sub3 RSU 路侧网络 === */
    el('v2xRsuTable').innerHTML = '<thead><tr><th>RSU 编号</th><th>型号</th><th>厂家</th><th>固件版本</th><th>在线状态</th><th>在线率</th><th>消息量/日</th><th>温度</th><th>最近告警</th><th>操作</th></tr></thead><tbody>'
        + '<tr><td><b>RSU-SH-001</b></td><td>RX-V2X 300</td><td>华为</td><td>v2.4.6</td><td><span class="badge b-green">在线</span></td><td>99.8%</td><td>1.2M</td><td>42°C</td><td>无</td><td><a onclick="toast(\'诊断：CPU 38% / 内存 42% / 信号 -68dBm\')">诊断</a></td></tr>'
        + '<tr><td><b>RSU-SH-002</b></td><td>RX-V2X 300</td><td>华为</td><td>v2.4.6</td><td><span class="badge b-green">在线</span></td><td>99.6%</td><td>1.1M</td><td>45°C</td><td>无</td><td><a onclick="toast(\'诊断：CPU 42% / 内存 48% / 信号 -71dBm\')">诊断</a></td></tr>'
        + '<tr><td><b>RSU-BJ-018</b></td><td>ETR-V2X Pro</td><td>大唐</td><td>v3.2.1</td><td><span class="badge b-warn">降级</span></td><td>96.2%</td><td>0.9M</td><td>58°C</td><td>温度高</td><td><a onclick="toast(\'告警：温度 58°C 超过阈值 55°C，建议降温\')">诊断</a></td></tr>'
        + '<tr><td><b>RSU-SZ-032</b></td><td>V2X-Lite 200</td><td>金溢</td><td>v1.8.3</td><td><span class="badge b-green">在线</span></td><td>99.4%</td><td>0.8M</td><td>39°C</td><td>无</td><td><a onclick="toast(\'诊断：CPU 28% / 内存 36% / 信号 -72dBm\')">诊断</a></td></tr>'
        + '<tr><td><b>RSU-HZ-008</b></td><td>RX-V2X 300</td><td>华为</td><td>v2.4.6</td><td><span class="badge b-danger">离线</span></td><td>0%</td><td>-</td><td>-</td><td>断网 8min</td><td><a onclick="toast(\'已下发重启工单，预计 38min 修复\')">派单</a></td></tr>'
        + '<tr><td><b>RSU-GZ-045</b></td><td>V2X-Pro 500</td><td>中兴</td><td>v4.1.0</td><td><span class="badge b-green">在线</span></td><td>99.9%</td><td>1.4M</td><td>41°C</td><td>无</td><td><a onclick="toast(\'诊断：CPU 36% / 内存 40% / 信号 -66dBm\')">诊断</a></td></tr>'
        + '<tr><td><b>RSU-CD-022</b></td><td>ETR-V2X Pro</td><td>大唐</td><td>v3.2.1</td><td><span class="badge b-green">在线</span></td><td>99.2%</td><td>0.7M</td><td>44°C</td><td>无</td><td><a onclick="toast(\'诊断：CPU 32% / 内存 38% / 信号 -70dBm\')">诊断</a></td></tr>'
        + '<tr><td><b>RSU-WH-019</b></td><td>RX-V2X 300</td><td>华为</td><td>v2.4.5</td><td><span class="badge b-warn">升级中</span></td><td>98.6%</td><td>0.6M</td><td>46°C</td><td>固件升级</td><td><a onclick="toast(\'OTA 升级进度 72%，剩余 4 分钟\')">详情</a></td></tr>'
        + '</tbody>';

    el('v2xRsuCity').innerHTML = hbars('', [
        { label: '上海', value: 1280, text: '1,280', color: 'linear-gradient(90deg,#dc2626,#ea580c)' },
        { label: '北京', value: 820, text: '820', color: 'linear-gradient(90deg,#d97706,#f59e0b)' },
        { label: '深圳', value: 680, text: '680', color: 'linear-gradient(90deg,#f59e0b,#fb923c)' },
        { label: '广州', value: 540, text: '540', color: 'linear-gradient(90deg,#fbbf24,#facc15)' },
        { label: '杭州', value: 320, text: '320', color: 'linear-gradient(90deg,#22c55e,#16a34a)' },
        { label: '成都', value: 280, text: '280', color: 'linear-gradient(90deg,#22c55e,#16a34a)' },
        { label: '重庆', value: 220, text: '220', color: 'linear-gradient(90deg,#38bdf8,#0284c7)' },
        { label: '武汉', value: 180, text: '180', color: 'linear-gradient(90deg,#38bdf8,#0284c7)' },
        { label: '南京', value: 160, text: '160', color: 'linear-gradient(90deg,#a78bfa,#7c3aed)' },
        { label: '苏州', value: 140, text: '140', color: 'linear-gradient(90deg,#a78bfa,#7c3aed)' },
        { label: '西安', value: 120, text: '120', color: 'linear-gradient(90deg,#f472b6,#ec4899)' },
        { label: '郑州', value: 100, text: '100', color: 'linear-gradient(90deg,#f472b6,#ec4899)' }
    ], {})
        + '<div style="margin-top:9px;padding:8px 11px;background:linear-gradient(135deg,#0a1f3a,#0d5b46);border-radius:8px;color:#fff;font-size:10.5px;line-height:1.65">'
        + '🏙 <b>128 城市覆盖：</b>对标 百度 ACE 智能交通 · 华为 OpenHarmony 智能交通版 · <b>2026 年覆盖 200 城</b>'
        + '</div>';

    el('v2xRsuProto').innerHTML = '<div style="display:flex;flex-direction:column;gap:6px">'
        + '<div style="display:flex;justify-content:space-between;align-items:center;padding:8px 11px;background:#f8fafc;border-radius:7px;border-left:3px solid #22c55e"><div><b style="font-size:11.5px;color:#0f172a">C-V2X (PC5)</b><div style="font-size:9.5px;color:#64748b">3GPP R16 · 直连通信 · 覆盖 300m · 时延 &lt;10ms</div></div><span class="badge b-green">4,820 台</span></div>'
        + '<div style="display:flex;justify-content:space-between;align-items:center;padding:8px 11px;background:#f8fafc;border-radius:7px;border-left:3px solid #3b82f6"><div><b style="font-size:11.5px;color:#0f172a">5G Uu (蜂窝)</b><div style="font-size:9.5px;color:#64748b">广域通信 · 广覆盖 · 时延 20-50ms</div></div><span class="badge b-info">4,820 台</span></div>'
        + '<div style="display:flex;justify-content:space-between;align-items:center;padding:8px 11px;background:#f8fafc;border-radius:7px;border-left:3px solid #7c3aed"><div><b style="font-size:11.5px;color:#0f172a">DSRC (兼容)</b><div style="font-size:9.5px;color:#64748b">IEEE 802.11p · 老旧车型兼容 · 70% 车主</div></div><span class="badge b-purple">3,360 台</span></div>'
        + '<div style="display:flex;justify-content:space-between;align-items:center;padding:8px 11px;background:#f8fafc;border-radius:7px;border-left:3px solid #f59e0b"><div><b style="font-size:11.5px;color:#0f172a">NTRIP (差分定位)</b><div style="font-size:9.5px;color:#64748b">厘米级 RTK · 提升 GPS 至 5cm</div></div><span class="badge b-warn">2,160 台</span></div>'
        + '</div>'
        + '<div style="margin-top:9px;padding:8px 11px;background:#eff6ff;border:1px solid #bfdbfe;border-radius:8px;font-size:10.5px;color:#1e40af;line-height:1.65">'
        + '📡 <b>多协议自适应：</b>终端自动选择最优链路 · 双模 95% 覆盖率 · 单 RSU 日均 12 万条消息'
        + '</div>';

    /* === Sub4 协同算法 / 消息集 === */
    el('v2xMsgSet').innerHTML = '<div style="display:grid;grid-template-columns:1fr;gap:6px">'
        + '<div style="display:flex;justify-content:space-between;align-items:center;padding:8px 11px;background:linear-gradient(90deg,#dbeafe,#eff6ff);border-radius:7px"><div><b style="font-size:11.5px;color:#1e3a8a">BSM</b> <span style="font-size:9.5px;color:#475569">Basic Safety Message · SAE J2945</span></div><div style="text-align:right"><div style="font-size:11px;font-weight:700;color:#1e40af">10 Hz</div><div style="font-size:9px;color:#64748b">车辆位置/速度/航向</div></div></div>'
        + '<div style="display:flex;justify-content:space-between;align-items:center;padding:8px 11px;background:linear-gradient(90deg,#dcfce7,#f0fdf4);border-radius:7px"><div><b style="font-size:11.5px;color:#166534">CAM</b> <span style="font-size:9.5px;color:#475569">Cooperative Awareness · ETSI EN 302 637-2</span></div><div style="text-align:right"><div style="font-size:11px;font-weight:700;color:#16a34a">1-10 Hz</div><div style="font-size:9px;color:#64748b">车辆状态 + 驾驶意图</div></div></div>'
        + '<div style="display:flex;justify-content:space-between;align-items:center;padding:8px 11px;background:linear-gradient(90deg,#fee2e2,#fef2f2);border-radius:7px"><div><b style="font-size:11.5px;color:#991b1b">DENM</b> <span style="font-size:9.5px;color:#475569">Decentralized Env. Notification · ETSI 302 637-3</span></div><div style="text-align:right"><div style="font-size:11px;font-weight:700;color:#dc2626">事件触发</div><div style="font-size:9px;color:#64748b">危险/事故/道路施工</div></div></div>'
        + '<div style="display:flex;justify-content:space-between;align-items:center;padding:8px 11px;background:linear-gradient(90deg,#f3e8ff,#faf5ff);border-radius:7px"><div><b style="font-size:11.5px;color:#5b21b6">SPaT</b> <span style="font-size:9.5px;color:#475569">Signal Phase and Timing · SAE J2735</span></div><div style="text-align:right"><div style="font-size:11px;font-weight:700;color:#7c3aed">10 Hz</div><div style="font-size:9px;color:#64748b">信号灯相位 + 倒计时</div></div></div>'
        + '<div style="display:flex;justify-content:space-between;align-items:center;padding:8px 11px;background:linear-gradient(90deg,#fed7aa,#fff7ed);border-radius:7px"><div><b style="font-size:11.5px;color:#9a3412">MAP</b> <span style="font-size:9.5px;color:#475569">Map Data · SAE J2735</span></div><div style="text-align:right"><div style="font-size:11px;font-weight:700;color:#ea580c">静态</div><div style="font-size:9px;color:#64748b">路口拓扑 + 车道线</div></div></div>'
        + '<div style="display:flex;justify-content:space-between;align-items:center;padding:8px 11px;background:linear-gradient(90deg,#ccfbf1,#f0fdfa);border-radius:7px"><div><b style="font-size:11.5px;color:#155e75">PSM</b> <span style="font-size:9.5px;color:#475569">Personal Safety Message</span></div><div style="text-align:right"><div style="font-size:11px;font-weight:700;color:#0d9488">1 Hz</div><div style="font-size:9px;color:#64748b">弱势参与者位置</div></div></div>'
        + '</div>';

    el('v2xAlgo').innerHTML = '<div style="display:flex;flex-direction:column;gap:7px">'
        + '<div style="padding:10px 12px;background:linear-gradient(135deg,#dbeafe,#eff6ff);border-radius:8px;border-left:3px solid #3b82f6"><b style="font-size:12px;color:#1e3a8a">① 时空对齐 (Time-Space Sync)</b><div style="font-size:10.5px;color:#1e40af;margin-top:3px;line-height:1.6">多源 BSM/CAM/DENM · 时钟同步 PTP &lt; 1μs · 卡尔曼滤波融合 · 目标车定位精度 &lt; 0.5m</div></div>'
        + '<div style="padding:10px 12px;background:linear-gradient(135deg,#dcfce7,#f0fdf4);border-radius:8px;border-left:3px solid #22c55e"><b style="font-size:12px;color:#166534">② 风险评级 (Risk Scoring)</b><div style="font-size:10.5px;color:#16a34a;margin-top:3px;line-height:1.6">TTC / THW / DRAC 多维指标 · XGBoost 模型 · P0/P1/P2/P3 四级 · 误报率 &lt; 3%</div></div>'
        + '<div style="padding:10px 12px;background:linear-gradient(135deg,#fee2e2,#fef2f2);border-radius:8px;border-left:3px solid #dc2626"><b style="font-size:12px;color:#991b1b">③ 触发策略 (Trigger Policy)</b><div style="font-size:10.5px;color:#dc2626;margin-top:3px;line-height:1.6">仪表告警 + 蜂鸣 + 座椅震动 + HUD 红框 + 自动减速 (P0 触发) · 可配置策略</div></div>'
        + '<div style="padding:10px 12px;background:linear-gradient(135deg,#f3e8ff,#faf5ff);border-radius:8px;border-left:3px solid #7c3aed"><b style="font-size:12px;color:#5b21b6">④ 冲突消解 (Conflict Resolution)</b><div style="font-size:10.5px;color:#7c3aed;margin-top:3px;line-height:1.6">多车同时上报 → 优先级排序 · 边缘节点仲裁 · 避免重复告警风暴 · 决策时延 &lt; 5ms</div></div>'
        + '<div style="padding:10px 12px;background:linear-gradient(135deg,#fed7aa,#fff7ed);border-radius:8px;border-left:3px solid #ea580c"><b style="font-size:12px;color:#9a3412">⑤ 闭环反馈 (Closed-loop)</b><div style="font-size:10.5px;color:#ea580c;margin-top:3px;line-height:1.6">车主接受率 / 误报率 / 实际避免事故 → 模型周级增量训练 · 持续优化</div></div>'
        + '</div>';

    el('v2xAiTasks').innerHTML = '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">'
        + '<div style="padding:11px;background:linear-gradient(135deg,#0a1f3a,#1e3a8a);color:#fff;border-radius:9px"><div style="font-size:10.5px;color:#7d94aa">目标检测 YOLOv8</div><div style="font-size:11.5px;font-weight:700;color:#4fd6a5;margin-top:3px">行人 / 车辆 / 非机动车</div><div style="font-size:9.5px;color:#94a3b8;margin-top:3px">推理 8.4ms · mAP 0.86</div></div>'
        + '<div style="padding:11px;background:linear-gradient(135deg,#0a1f3a,#7c2d12);color:#fff;border-radius:9px"><div style="font-size:10.5px;color:#7d94aa">轨迹预测 LSTM</div><div style="font-size:11.5px;font-weight:700;color:#fbbf24;margin-top:3px">3s 轨迹 + 意图</div><div style="font-size:9.5px;color:#94a3b8;margin-top:3px">推理 4.2ms · ADE 0.62m</div></div>'
        + '<div style="padding:11px;background:linear-gradient(135deg,#0a1f3a,#831843);color:#fff;border-radius:9px"><div style="font-size:10.5px;color:#7d94aa">多目标跟踪 ByteTrack</div><div style="font-size:11.5px;font-weight:700;color:#f472b6;margin-top:3px">200 目标/帧</div><div style="font-size:9.5px;color:#94a3b8;margin-top:3px">推理 6.8ms · IDF1 0.78</div></div>'
        + '<div style="padding:11px;background:linear-gradient(135deg,#0a1f3a,#155e75);color:#fff;border-radius:9px"><div style="font-size:10.5px;color:#7d94aa">信号灯识别</div><div style="font-size:11.5px;font-weight:700;color:#0d9488;margin-top:3px">红/黄/绿 + 倒计时</div><div style="font-size:9.5px;color:#94a3b8;margin-top:3px">推理 3.6ms · Acc 99.2%</div></div>'
        + '<div style="padding:11px;background:linear-gradient(135deg,#0a1f3a,#5b21b6);color:#fff;border-radius:9px"><div style="font-size:10.5px;color:#7d94aa">交通流预测 STGCN</div><div style="font-size:11.5px;font-weight:700;color:#a78bfa;margin-top:3px">5min 拥堵预测</div><div style="font-size:9.5px;color:#94a3b8;margin-top:3px">推理 12ms · MAE 4.2</div></div>'
        + '<div style="padding:11px;background:linear-gradient(135deg,#0a1f3a,#16a34a);color:#fff;border-radius:9px"><div style="font-size:10.5px;color:#7d94aa">行为识别 ST-GCN</div><div style="font-size:11.5px;font-weight:700;color:#4ade80;margin-top:3px">行人意图 (横穿/站立)</div><div style="font-size:9.5px;color:#94a3b8;margin-top:3px">推理 5.2ms · Acc 94.6%</div></div>'
        + '</div>'
        + '<div style="margin-top:9px;padding:9px 12px;background:linear-gradient(135deg,#0a1f3a,#0d5b46);border-radius:8px;color:#fff;font-size:10.5px;line-height:1.65">'
        + '⚡ <b>Jetson Orin · 64 TOPS · TensorRT 8.6 加速 · 6 模型并行</b> · 端到端 12.4ms · 单 RSU 覆盖 200 设备'
        + '</div>';

    el('v2xComm').innerHTML = '<div style="font-family:Menlo,monospace;font-size:11px;line-height:1.85;color:#0f172a;background:#f8fafc;padding:11px 13px;border-radius:9px;border:1px solid #e2e8f0">'
        + '<div style="color:#1e3a8a;font-weight:700">📡 通信路径：V-007 → RSU-外滩01 → MEC-外滩核心 → V-002</div>'
        + '<div style="padding-left:14px;color:#475569;margin-top:4px">'
        + '├─ <span style="color:#0284c7">① PC5 直连</span> (V-007 → RSU) 带宽 27Mbps · 时延 4ms<br/>'
        + '├─ <span style="color:#0284c7">② 光纤回传</span> (RSU → MEC) 带宽 10Gbps · 时延 1ms<br/>'
        + '├─ <span style="color:#7c3aed">③ MEC 决策</span> (风险计算) CPU 推理 · 时延 6ms<br/>'
        + '├─ <span style="color:#0284c7">④ 5G Uu 广播</span> (MEC → 周围车) 带宽 100Mbps · 时延 8ms<br/>'
        + '└─ <span style="color:#0284c7">⑤ PC5 群发</span> (RSU → 5 辆车) 时延 3ms'
        + '</div>'
        + '<div style="margin-top:8px;padding-top:8px;border-top:1px dashed #cbd5e1;color:#16a34a;font-weight:700">⏱ 总时延: <b>22ms</b> (3GPP R16 要求 &lt; 100ms) · 端到端可靠率 99.96%</div>'
        + '</div>';

    el('v2xGlosa').innerHTML = '<div style="display:flex;flex-direction:column;gap:5px">'
        + '<div style="display:flex;justify-content:space-between;padding:7px 10px;background:linear-gradient(90deg,#dcfce7,#f0fdf4);border-radius:7px"><span style="font-size:11.5px;color:#0f172a;font-weight:500">南京东路 × 外滩</span><div style="display:flex;gap:11px"><span style="font-size:10.5px;color:#16a34a;font-weight:700">节时 28%</span><span style="font-size:10.5px;color:#16a34a">↑</span></div></div>'
        + '<div style="display:flex;justify-content:space-between;padding:7px 10px;background:linear-gradient(90deg,#dcfce7,#f0fdf4);border-radius:7px"><span style="font-size:11.5px;color:#0f172a;font-weight:500">人民广场 × 西藏中路</span><div style="display:flex;gap:11px"><span style="font-size:10.5px;color:#16a34a;font-weight:700">节时 26%</span><span style="font-size:10.5px;color:#16a34a">↑</span></div></div>'
        + '<div style="display:flex;justify-content:space-between;padding:7px 10px;background:linear-gradient(90deg,#dcfce7,#f0fdf4);border-radius:7px"><span style="font-size:11.5px;color:#0f172a;font-weight:500">徐家汇 × 漕溪北路</span><div style="display:flex;gap:11px"><span style="font-size:10.5px;color:#16a34a;font-weight:700">节时 24%</span><span style="font-size:10.5px;color:#16a34a">↑</span></div></div>'
        + '<div style="display:flex;justify-content:space-between;padding:7px 10px;background:linear-gradient(90deg,#fef3c7,#fffbeb);border-radius:7px"><span style="font-size:11.5px;color:#0f172a;font-weight:500">陆家嘴 × 世纪大道</span><div style="display:flex;gap:11px"><span style="font-size:10.5px;color:#d97706;font-weight:700">节时 32%</span><span style="font-size:10.5px;color:#16a34a">↑</span></div></div>'
        + '<div style="display:flex;justify-content:space-between;padding:7px 10px;background:linear-gradient(90deg,#dcfce7,#f0fdf4);border-radius:7px"><span style="font-size:11.5px;color:#0f172a;font-weight:500">静安寺 × 南京西路</span><div style="display:flex;gap:11px"><span style="font-size:10.5px;color:#16a34a;font-weight:700">节时 22%</span><span style="font-size:10.5px;color:#16a34a">↑</span></div></div>'
        + '</div>'
        + '<div style="margin-top:9px;padding:8px 11px;background:#fffbeb;border:1px solid #fde68a;border-radius:8px;font-size:10.5px;color:#92400e;line-height:1.65">'
        + '🚦 <b>GLOSA 算法：</b>基于实时排队长度 + 到达时间预测 · 自适应配时 · 干线协调绿波带速 38 km/h · 高峰期通行 ↑28%'
        + '</div>';

    /* === Sub5 运营效果报表 === */
    el('v2xEffectChart').innerHTML = barH('', {
        labels: ['事故率', '通行效率', '弱势参与者死亡率', '急刹频次', '停车次数', '平均车速', '车主接受率', '节油 (编队)'],
        series: [
            { name: '试点城市 (V2X 覆盖)', data: [40, 128, 55, 32, 28, 118, 96, 108], color: '#22c55e' },
            { name: '非试点城市', data: [100, 100, 100, 100, 100, 100, 100, 100], color: '#94a3b8' }
        ]
    });

    el('v2xUserExp').innerHTML = '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:11px">'
        + '<div style="background:linear-gradient(135deg,#0a1f3a,#1e3a8a);color:#fff;border-radius:9px;padding:12px"><div style="font-size:10px;color:#7d94aa">提示接受率</div><div style="font-size:22px;font-weight:800;color:#4fd6a5;margin-top:3px">96.4%</div><div style="font-size:10px;color:#94a3b8;margin-top:2px">高于行业 88%</div></div>'
        + '<div style="background:linear-gradient(135deg,#0a1f3a,#7c2d12);color:#fff;border-radius:9px;padding:12px"><div style="font-size:10px;color:#7d94aa">日活 (V2X 用户)</div><div style="font-size:22px;font-weight:800;color:#fbbf24;margin-top:3px">386 万</div><div style="font-size:10px;color:#94a3b8;margin-top:2px">同比 +128%</div></div>'
        + '<div style="background:linear-gradient(135deg,#0a1f3a,#831843);color:#fff;border-radius:9px;padding:12px"><div style="font-size:10px;color:#7d94aa">误报率</div><div style="font-size:22px;font-weight:800;color:#f472b6;margin-top:3px">2.8%</div><div style="font-size:10px;color:#94a3b8;margin-top:2px">行业 8%</div></div>'
        + '<div style="background:linear-gradient(135deg,#0a1f3a,#155e75);color:#fff;border-radius:9px;padding:12px"><div style="font-size:10px;color:#7d94aa">NPS 评分</div><div style="font-size:22px;font-weight:800;color:#0d9488;margin-top:3px">72.6</div><div style="font-size:10px;color:#94a3b8;margin-top:2px">极好</div></div>'
        + '</div>'
        + '<div style="font-size:11.5px;font-weight:700;color:#0f172a;margin-bottom:6px">📊 提示类型接受率 (近 7 日)</div>'
        + lineChart('', {
        w: 560, h: 130,
        labels: ['FCW', 'VRUCW', 'BSW', 'EEBL', 'GLOSA', 'IVICS', 'RLVW'],
        series: [
            { name: '接受率 %', data: [98, 96, 94, 99, 92, 88, 95], color: '#22c55e', area: true }
        ]
    });

    el('v2xRsuFail').innerHTML = lineChart('', {
        w: 360, h: 150,
        labels: ['7/21', '7/24', '7/27', '7/30', '8/2', '8/5', '8/8', '8/11', '8/14', '8/17', '8/20'],
        yFmt: v => v.toFixed(1) + '%',
        series: [
            { name: '故障率 %', data: [1.2, 1.4, 1.1, 0.9, 0.8, 0.7, 0.6, 0.5, 0.4, 0.4, 0.3], color: '#dc2626', area: true },
            { name: '行业平均', data: [1.8, 1.7, 1.6, 1.5, 1.5, 1.4, 1.3, 1.2, 1.2, 1.1, 1.0], color: '#94a3b8', dash: true }
        ]
    });

    el('v2xObuPen').innerHTML = barV('', {
        h: 150,
        labels: ['电摩', '外卖车', '快递车', '共享电单车', '家庭通勤', '高端通勤'],
        data: [42, 86, 78, 92, 38, 22],
        colors: ['#22c55e', '#0284c7', '#d97706', '#7c3aed', '#16a34a', '#dc2626']
    });

    el('v2xBenchmark').innerHTML = '<div style="display:flex;flex-direction:column;gap:5px">'
        + '<div style="display:flex;justify-content:space-between;padding:7px 10px;background:linear-gradient(90deg,#dcfce7,#f0fdf4);border-radius:7px"><span style="font-size:11.5px;color:#0f172a;font-weight:500">物联网 V2X</span><span style="font-size:10.5px;color:#16a34a;font-weight:700">4,820 RSU</span></div>'
        + '<div style="display:flex;justify-content:space-between;padding:7px 10px;background:#f8fafc;border-radius:7px"><span style="font-size:11.5px;color:#475569">百度 ACE</span><span style="font-size:10.5px;color:#64748b">3,200 RSU</span></div>'
        + '<div style="display:flex;justify-content:space-between;padding:7px 10px;background:#f8fafc;border-radius:7px"><span style="font-size:11.5px;color:#475569">华为 OpenHarmony</span><span style="font-size:10.5px;color:#64748b">2,860 RSU</span></div>'
        + '<div style="display:flex;justify-content:space-between;padding:7px 10px;background:#f8fafc;border-radius:7px"><span style="font-size:11.5px;color:#475569">阿里达摩院</span><span style="font-size:10.5px;color:#64748b">1,420 RSU</span></div>'
        + '<div style="display:flex;justify-content:space-between;padding:7px 10px;background:#f8fafc;border-radius:7px"><span style="font-size:11.5px;color:#475569">腾讯未来网络</span><span style="font-size:10.5px;color:#64748b">980 RSU</span></div>'
        + '</div>'
        + '<div style="margin-top:8px;padding:8px 11px;background:linear-gradient(135deg,#0a1f3a,#0d5b46);border-radius:8px;color:#fff;font-size:10.5px;line-height:1.65">'
        + '🏆 <b>行业第一：</b>两轮车 OBU 接入 486 万辆 · 5G Uu + PC5 双模 · 单一城市覆盖最高 (上海 1,280 台) · 成本 ↓42% (自研芯片)'
        + '</div>';

    /* ============ 深度扩展 1：雅迪/艾玛/9号/台铃 车路协同对标 ============ */
    if (el('v2xEvBenchmark')) {
        el('v2xEvBenchmark').innerHTML = '<div style="display:flex;flex-direction:column;gap:5px">'
            + '<div style="display:flex;justify-content:space-between;align-items:center;padding:8px 11px;background:linear-gradient(90deg,#dcfce7,#f0fdf4);border-radius:7px;border-left:3px solid #22c55e"><div><b style="font-size:11.5px;color:#0f172a">🏆 物联网 CLOUD</b><div style="font-size:9.5px;color:#16a34a">6 大场景全覆盖 · 128 城市 · 5G+PC5</div></div><div style="text-align:right"><b style="font-size:12px;color:#16a34a">4,820 RSU</b><div style="font-size:9px;color:#64748b">486 万 OBU</div></div></div>'
            + '<div style="display:flex;justify-content:space-between;align-items:center;padding:7px 10px;background:#f8fafc;border-radius:7px;border-left:3px solid #94a3b8"><div><b style="font-size:11.5px;color:#475569">雅迪 Yadea</b><div style="font-size:9px;color:#94a3b8">智行 4.0 · 仅 2 场景 (FCW/BSW)</div></div><div style="text-align:right"><span style="font-size:11px;color:#64748b">860 RSU</span><div style="font-size:9px;color:#94a3b8">5,200 万车</div></div></div>'
            + '<div style="display:flex;justify-content:space-between;align-items:center;padding:7px 10px;background:#f8fafc;border-radius:7px;border-left:3px solid #94a3b8"><div><b style="font-size:11.5px;color:#475569">艾玛 Aima</b><div style="font-size:9px;color:#94a3b8">AM智联 3.0 · 仅 FCW</div></div><div style="text-align:right"><span style="font-size:11px;color:#64748b">420 RSU</span><div style="font-size:9px;color:#94a3b8">3,800 万车</div></div></div>'
            + '<div style="display:flex;justify-content:space-between;align-items:center;padding:7px 10px;background:#f8fafc;border-radius:7px;border-left:3px solid #94a3b8"><div><b style="font-size:11.5px;color:#475569">9号 Ninebot</b><div style="font-size:9px;color:#94a3b8">Segway Pilot · 4 场景</div></div><div style="text-align:right"><span style="font-size:11px;color:#64748b">186 RSU</span><div style="font-size:9px;color:#94a3b8">820 万车</div></div></div>'
            + '<div style="display:flex;justify-content:space-between;align-items:center;padding:7px 10px;background:#f8fafc;border-radius:7px;border-left:3px solid #94a3b8"><div><b style="font-size:11.5px;color:#475569">台铃 Tailg</b><div style="font-size:9px;color:#94a3b8">N9 智远 · 3 场景</div></div><div style="text-align:right"><span style="font-size:11px;color:#64748b">280 RSU</span><div style="font-size:9px;color:#94a3b8">2,600 万车</div></div></div>'
            + '</div>'
            + '<div style="margin-top:8px;padding:8px 11px;background:linear-gradient(135deg,#0a1f3a,#0d5b46);border-radius:8px;color:#fff;font-size:10.5px;line-height:1.7">'
            + '💡 <b>差异化优势：</b>6 大场景 <b style="color:#fbbf24">全行业第一</b> · 5G Uu+PC5 双模 · 弱势参与者 VRUCW 业内首创 · 上海单一城市 <b style="color:#fbbf24">1,280 RSU</b>（行业 5 倍）· 自研 OBU 芯片成本 ↓42%'
            + '</div>';
    }

    /* ============ 深度扩展 2：用户视角 · APP 内 V2X 体验 ============ */
    if (el('v2xUserView')) {
        el('v2xUserView').innerHTML = '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:11px">'
            + '<div style="background:linear-gradient(135deg,#0a1f3a,#1e3a8a);color:#fff;border-radius:9px;padding:11px"><div style="font-size:10px;color:#7d94aa">车主使用 V2X (日活)</div><div style="font-size:20px;font-weight:800;color:#4fd6a5;margin-top:2px">386 万</div><div style="font-size:9.5px;color:#94a3b8;margin-top:2px">占 OBU 接入 79.4%</div></div>'
            + '<div style="background:linear-gradient(135deg,#0a1f3a,#7c2d12);color:#fff;border-radius:9px;padding:11px"><div style="font-size:10px;color:#7d94aa">风险避免 / 月</div><div style="font-size:20px;font-weight:800;color:#fbbf24;margin-top:2px">186 起</div><div style="font-size:9.5px;color:#94a3b8;margin-top:2px">价值 ¥1,260 万/月</div></div>'
            + '</div>'
            + '<div style="font-size:11.5px;font-weight:700;color:#0f172a;margin-bottom:6px">📱 APP 端 6 大 V2X 提示 (近 30 日使用率)</div>'
            + hbars('', [
                { label: '前向碰撞预警 FCW', value: 98, text: '98.2%', color: 'linear-gradient(90deg,#dc2626,#ea580c)' },
                { label: '盲区预警 BSW', value: 92, text: '92.4%', color: 'linear-gradient(90deg,#d97706,#f59e0b)' },
                { label: '绿波车速引导 GLOSA', value: 84, text: '84.6%', color: 'linear-gradient(90deg,#16a34a,#22c55e)' },
                { label: '弱势参与者 VRUCW', value: 76, text: '76.8%', color: 'linear-gradient(90deg,#0284c7,#38bdf8)' },
                { label: '紧急制动 EEBL', value: 72, text: '72.2%', color: 'linear-gradient(90deg,#dc2626,#fb923c)' },
                { label: '红绿灯预警 RLVW', value: 64, text: '64.8%', color: 'linear-gradient(90deg,#7c3aed,#a78bfa)' }
            ], {})
            + '<div style="margin-top:9px;padding:8px 11px;background:linear-gradient(135deg,#0a1f3a,#0d5b46);border-radius:8px;color:#fff;font-size:10.5px;line-height:1.7">'
            + '👤 <b>用户视角：</b>仪表红框 + 蜂鸣 + 座椅震动 三模告警 · 抬头显示 HUD 自动叠加 · 误报率仅 2.8% · 接受率 96.4% · <b>车主夜间出行安全感 ↑72%</b>'
            + '</div>';
    }

    /* ============ 深度扩展 3：商业模式 ROI（车路云协同） ============ */
    if (el('v2xRoi')) {
        el('v2xRoi').innerHTML = '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:11px">'
            + '<div style="background:linear-gradient(135deg,#0a1f3a,#1e3a8a);color:#fff;border-radius:10px;padding:13px"><div style="font-size:10px;color:#7d94aa">总投入（5 年）</div><div style="font-size:22px;font-weight:800;color:#fbbf24;margin-top:3px">¥3.6 亿</div><div style="font-size:10px;color:#94a3b8;margin-top:2px">RSU ¥1.8 亿 + OBU ¥1.2 亿 + 云 ¥6,000 万</div></div>'
            + '<div style="background:linear-gradient(135deg,#0a1f3a,#0d5b46);color:#fff;border-radius:10px;padding:13px"><div style="font-size:10px;color:#7d94aa">年化收益</div><div style="font-size:22px;font-weight:800;color:#4fd6a5;margin-top:3px">¥18.6 亿</div><div style="font-size:10px;color:#94a3b8;margin-top:2px">回收周期 <b style="color:#fbbf24">11.6 个月</b></div></div>'
            + '</div>'
            + '<div style="font-size:11.5px;font-weight:700;color:#0f172a;margin-bottom:6px">💰 6 大收益来源（按贡献度）</div>'
            + hbars('', [
                { label: '保险减损 (事故率↓60%)', value: 32, text: '¥5.95 亿', color: 'linear-gradient(90deg,#22c55e,#16a34a)' },
                { label: '通行效率提升 (物流+公交)', value: 24, text: '¥4.46 亿', color: 'linear-gradient(90deg,#4fd6a5,#10b981)' },
                { label: 'B 端数据服务 (政府/物流)', value: 16, text: '¥2.98 亿', color: 'linear-gradient(90deg,#38bdf8,#0284c7)' },
                { label: '车主增值 (UBI/广告)', value: 12, text: '¥2.23 亿', color: 'linear-gradient(90deg,#a78bfa,#7c3aed)' },
                { label: '重卡编队节油', value: 10, text: '¥1.86 亿', color: 'linear-gradient(90deg,#f472b6,#db2777)' },
                { label: '平台对接 (百度/华为分成)', value: 6, text: '¥1.12 亿', color: 'linear-gradient(90deg,#fbbf24,#f59e0b)' }
            ], {})
            + '<div style="margin-top:9px;padding:8px 11px;background:linear-gradient(135deg,#0a1f3a,#0d5b46);border-radius:8px;color:#fff;font-size:10.5px;line-height:1.7">'
            + '🚀 <b>极致创新：</b>对标 百度 ACE · 华为车 BU · <b>投入为头部 18%</b> · 自研 RSU 模组 + 复用运营商塔杆 · <b>单 RSU 成本 ↓62%</b>（¥4.6 万 → ¥1.75 万）· 5 年 ROI <b style="color:#fbbf24">5.2 倍</b>'
            + '</div>';
    }

    /* ============ 深度扩展 4：全国部署热度图（128 城市分布） ============ */
    if (el('v2xDeployMap')) {
        el('v2xDeployMap').innerHTML = '<div style="display:grid;grid-template-columns:repeat(6,1fr);gap:5px;margin-bottom:10px">'
            + '<div style="text-align:center;padding:6px;background:linear-gradient(180deg,#fee2e2,#fff);border-radius:6px"><div style="font-size:16px;font-weight:800;color:#dc2626">28</div><div style="font-size:9px;color:#64748b">一线城市</div></div>'
            + '<div style="text-align:center;padding:6px;background:linear-gradient(180deg,#fef3c7,#fff);border-radius:6px"><div style="font-size:16px;font-weight:800;color:#d97706">42</div><div style="font-size:9px;color:#64748b">新一线</div></div>'
            + '<div style="text-align:center;padding:6px;background:linear-gradient(180deg,#dcfce7,#fff);border-radius:6px"><div style="font-size:16px;font-weight:800;color:#16a34a">38</div><div style="font-size:9px;color:#64748b">二线</div></div>'
            + '<div style="text-align:center;padding:6px;background:linear-gradient(180deg,#e0f2fe,#fff);border-radius:6px"><div style="font-size:16px;font-weight:800;color:#0284c7">16</div><div style="font-size:9px;color:#64748b">三线</div></div>'
            + '<div style="text-align:center;padding:6px;background:linear-gradient(180deg,#f3e8ff,#fff);border-radius:6px"><div style="font-size:16px;font-weight:800;color:#7c3aed">4</div><div style="font-size:9px;color:#64748b">四线及以下</div></div>'
            + '<div style="text-align:center;padding:6px;background:linear-gradient(180deg,#0a1f3a,#1e3a8a);color:#fff;border-radius:6px"><div style="font-size:16px;font-weight:800;color:#4fd6a5">128</div><div style="font-size:9px;color:#cbd5e1">合计</div></div>'
            + '</div>'
            + '<div style="font-size:11.5px;font-weight:700;color:#0f172a;margin-bottom:6px">🗺 重点城市部署 TOP 8 (按 RSU 数量)</div>'
            + hbars('', [
                { label: '上海', value: 1280, text: '1,280 RSU', color: 'linear-gradient(90deg,#dc2626,#ea580c)' },
                { label: '北京', value: 820, text: '820 RSU', color: 'linear-gradient(90deg,#d97706,#f59e0b)' },
                { label: '深圳', value: 680, text: '680 RSU', color: 'linear-gradient(90deg,#f59e0b,#fb923c)' },
                { label: '广州', value: 540, text: '540 RSU', color: 'linear-gradient(90deg,#fbbf24,#facc15)' },
                { label: '杭州', value: 320, text: '320 RSU', color: 'linear-gradient(90deg,#22c55e,#16a34a)' },
                { label: '成都', value: 280, text: '280 RSU', color: 'linear-gradient(90deg,#22c55e,#16a34a)' },
                { label: '重庆', value: 220, text: '220 RSU', color: 'linear-gradient(90deg,#38bdf8,#0284c7)' },
                { label: '武汉', value: 180, text: '180 RSU', color: 'linear-gradient(90deg,#38bdf8,#0284c7)' }
            ], {})
            + '<div style="margin-top:9px;padding:8px 11px;background:linear-gradient(135deg,#0a1f3a,#0d5b46);border-radius:8px;color:#fff;font-size:10.5px;line-height:1.7">'
            + '🗺 <b>全国部署：</b>覆盖 128 城市 (29 省) · 接入 OBU 486 万辆 · 高速公路 RSU 1,280 台 (沪宁/京沪/沪昆) · <b>2026 年底覆盖 200 城</b>'
            + '</div>';
    }
}

/* ---------------- P15 创新中心 · 保险 UBI 联动 ----------------
 * 行业参考: Tesla Insurance · 平安 UBI · Geico DriveEasy
 * 创新点: 驾驶 DNA + 风险实时定价 + 自动续保（零人工干预）
 * ROI: 车主保费 ↓30%，平台抽佣 8%，新增 ARR ¥3.2 亿
 */
function initUbi() {
    el('driverDna').innerHTML = (function () {
        // 驾驶 DNA 雷达图（SVG）
        const W = 380, H = 320, cx = W / 2, cy = H / 2, R = 110;
        const dims = [
            { l: '急加速', v: 0.85 },
            { l: '急刹车', v: 0.92 },
            { l: '急转弯', v: 0.78 },
            { l: '超速', v: 0.95 },
            { l: '疲劳驾驶', v: 0.88 },
            { l: '夜间驾驶', v: 0.72 },
            { l: '里程强度', v: 0.66 },
            { l: '堵车耐受', v: 0.82 }
        ];
        let svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" height="' + H + '">';
        // 同心圆
        for (let r = 1; r <= 4; r++) {
            let points = [];
            for (let i = 0; i < dims.length; i++) {
                const angle = (i / dims.length) * 2 * Math.PI - Math.PI / 2;
                points.push((cx + Math.cos(angle) * R * r / 4) + ',' + (cy + Math.sin(angle) * R * r / 4));
            }
            svg += '<polygon points="' + points.join(' ') + '" fill="none" stroke="#e2e8f0" stroke-width="0.6"/>';
        }
        // 轴线
        for (let i = 0; i < dims.length; i++) {
            const angle = (i / dims.length) * 2 * Math.PI - Math.PI / 2;
            svg += '<line x1="' + cx + '" y1="' + cy + '" x2="' + (cx + Math.cos(angle) * R) + '" y2="' + (cy + Math.sin(angle) * R) + '" stroke="#e2e8f0" stroke-width="0.6"/>';
        }
        // 数据多边形
        let dataPoints = [];
        for (let i = 0; i < dims.length; i++) {
            const angle = (i / dims.length) * 2 * Math.PI - Math.PI / 2;
            const v = dims[i].v;
            dataPoints.push((cx + Math.cos(angle) * R * v) + ',' + (cy + Math.sin(angle) * R * v));
        }
        svg += '<polygon points="' + dataPoints.join(' ') + '" fill="rgba(34,197,94,.18)" stroke="#22c55e" stroke-width="2"/>';
        // 数据点
        for (let i = 0; i < dims.length; i++) {
            const angle = (i / dims.length) * 2 * Math.PI - Math.PI / 2;
            const v = dims[i].v;
            const px = cx + Math.cos(angle) * R * v, py = cy + Math.sin(angle) * R * v;
            svg += '<circle cx="' + px + '" cy="' + py + '" r="3.4" fill="#22c55e"/>';
        }
        // 标签
        for (let i = 0; i < dims.length; i++) {
            const angle = (i / dims.length) * 2 * Math.PI - Math.PI / 2;
            const lx = cx + Math.cos(angle) * (R + 18);
            const ly = cy + Math.sin(angle) * (R + 18);
            svg += '<text x="' + lx + '" y="' + ly + '" font-size="10" fill="#475569" text-anchor="middle" dominant-baseline="middle">' + dims[i].l + '</text>';
        }
        // 中心分数
        svg += '<text x="' + cx + '" y="' + (cy - 8) + '" font-size="22" fill="#16a34a" font-weight="800" text-anchor="middle">88.6</text>';
        svg += '<text x="' + cx + '" y="' + (cy + 12) + '" font-size="10" fill="#64748b" text-anchor="middle">驾驶 DNA 综合分</text>';
        svg += '<text x="' + cx + '" y="' + (cy + 28) + '" font-size="9" fill="#94a3b8" text-anchor="middle">高于同地区 92% 车主</text>';
        svg += '</svg>';
        return svg;
    })();
    el('ubiBiz').innerHTML = '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">'
        + '<div style="background:linear-gradient(135deg,#0a1f3a,#0d5b46);color:#fff;border-radius:10px;padding:14px"><div style="font-size:10.5px;color:#7d94aa">UBI 在保车辆</div><div style="font-size:22px;font-weight:800;color:#4fd6a5;margin-top:4px">386,420</div><div style="font-size:10.5px;color:#94a3b8;margin-top:3px">渗透率 18.6%</div></div>'
        + '<div style="background:linear-gradient(135deg,#0c1f3a,#1e3a8a);color:#fff;border-radius:10px;padding:14px"><div style="font-size:10.5px;color:#7d94aa">月 GMV</div><div style="font-size:22px;font-weight:800;color:#a78bfa;margin-top:4px">¥4.8 亿</div><div style="font-size:10.5px;color:#94a3b8;margin-top:3px">同比 +186%</div></div>'
        + '<div style="background:linear-gradient(135deg,#0a1f3a,#7c2d12);color:#fff;border-radius:10px;padding:14px"><div style="font-size:10.5px;color:#7d94aa">平台抽佣</div><div style="font-size:22px;font-weight:800;color:#fbbf24;margin-top:4px">¥3,840 万</div><div style="font-size:10.5px;color:#94a3b8;margin-top:3px">8% 费率</div></div>'
        + '<div style="background:linear-gradient(135deg,#0a1f3a,#831843);color:#fff;border-radius:10px;padding:14px"><div style="font-size:10.5px;color:#7d94aa">车主省钱</div><div style="font-size:22px;font-weight:800;color:#f472b6;margin-top:4px">¥1.4 亿/月</div><div style="font-size:10.5px;color:#94a3b8;margin-top:3px">平均省 30%</div></div>'
        + '</div>'
        + '<div style="margin-top:14px;padding:11px 13px;background:#f8fafc;border-radius:10px;border:1px solid #e2e8f0">'
        + '<div style="font-size:12px;font-weight:700;color:#0f172a;margin-bottom:7px">📈 续保 / 出险率 (近 6 月)</div>'
        + lineChart('', {
            labels: ['3月', '4月', '5月', '6月', '7月', '8月'],
            series: [
                { name: '续保率 %', data: [82, 84, 86, 88, 91, 93], color: '#22c55e', area: true },
                { name: '出险率 %', data: [4.8, 4.6, 4.2, 3.8, 3.4, 3.1], color: '#dc2626' }
            ]
        })
        + '</div>';
    el('ubiShap').innerHTML = hbars('', [
        { label: '驾驶 DNA 综合分', value: 32, text: '32.4%', color: 'linear-gradient(90deg,#22c55e,#16a34a)' },
        { label: '里程强度 (km/月)', value: 18, text: '18.2%', color: 'linear-gradient(90deg,#38bdf8,#0284c7)' },
        { label: '事故历史', value: 14, text: '14.0%', color: 'linear-gradient(90deg,#a78bfa,#7c3aed)' },
        { label: '夜间驾驶比例', value: 12, text: '12.0%', color: 'linear-gradient(90deg,#fbbf24,#f59e0b)' },
        { label: '地理区域风险', value: 10, text: '10.4%', color: 'linear-gradient(90deg,#16a34a,#22c55e)' },
        { label: '天气适应性', value: 7, text: '7.2%', color: 'linear-gradient(90deg,#dc2626,#ea580c)' },
        { label: '年龄 / 驾龄', value: 7, text: '5.8%' }
    ], {});

    /* ===== 工业级扩展 1：UBI 产品矩阵（按用户画像） ===== */
    el('ubiProductMatrix').innerHTML = '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:9px">'
        + '<div style="background:linear-gradient(135deg,#ecfdf5,#d1fae5);border:1px solid #a7f3d0;border-radius:9px;padding:11px"><div style="display:flex;justify-content:space-between"><b style="font-size:12px;color:#065f46">🛵 个人通勤</b><span style="font-size:9.5px;color:#047857">SKU-01</span></div><div style="font-size:9.5px;color:#047857;margin-top:3px">¥199/年</div><div style="font-size:9.5px;color:#475569;margin-top:4px">里程 ≤ 5,000 km/年<br/>驾驶 DNA ≥ 80 享 8 折</div><div style="font-size:9.5px;color:#16a34a;margin-top:4px">渗透 18.6%</div></div>'
        + '<div style="background:linear-gradient(135deg,#eff6ff,#dbeafe);border:1px solid #bfdbfe;border-radius:9px;padding:11px"><div style="display:flex;justify-content:space-between"><b style="font-size:12px;color:#1e3a8a">👨‍👩‍👧 家庭共享</b><span style="font-size:9.5px;color:#1e40af">SKU-02</span></div><div style="font-size:9.5px;color:#1e40af;margin-top:3px">¥399/年</div><div style="font-size:9.5px;color:#475569;margin-top:4px">3 人共享 · 实名<br/>家庭 DNA 平均分定价</div><div style="font-size:9.5px;color:#2563eb;margin-top:4px">渗透 8.2%</div></div>'
        + '<div style="background:linear-gradient(135deg,#fef3c7,#fde68a);border:1px solid #fde68a;border-radius:9px;padding:11px"><div style="display:flex;justify-content:space-between"><b style="font-size:12px;color:#92400e">🛵 外卖骑手</b><span style="font-size:9.5px;color:#b45309">SKU-03</span></div><div style="font-size:9.5px;color:#b45309;margin-top:3px">¥12/天</div><div style="font-size:9.5px;color:#475569;margin-top:4px">按日阶梯 · 含三者 100 万<br/>日接单 ≥ 30 单 +¥3</div><div style="font-size:9.5px;color:#d97706;margin-top:4px">渗透 42.6%</div></div>'
        + '<div style="background:linear-gradient(135deg,#fce7f3,#fbcfe8);border:1px solid #fbcfe8;border-radius:9px;padding:11px"><div style="display:flex;justify-content:space-between"><b style="font-size:12px;color:#9d174d">🚚 企业车队</b><span style="font-size:9.5px;color:#9d174d">SKU-04</span></div><div style="font-size:9.5px;color:#9d174d;margin-top:3px">¥1,280/车/年</div><div style="font-size:9.5px;color:#475569;margin-top:4px">≥ 10 车团购<br/>含货物险 + 雇主险</div><div style="font-size:9.5px;color:#db2777;margin-top:4px">渗透 6.8%</div></div>'
        + '<div style="background:linear-gradient(135deg,#ede9fe,#ddd6fe);border:1px solid #ddd6fe;border-radius:9px;padding:11px"><div style="display:flex;justify-content:space-between"><b style="font-size:12px;color:#5b21b6">🛴 共享出行</b><span style="font-size:9.5px;color:#5b21b6">SKU-05</span></div><div style="font-size:9.5px;color:#5b21b6;margin-top:3px">¥0.6/单</div><div style="font-size:9.5px;color:#475569;margin-top:4px">按订单计费 · 含三者 30 万<br/>B2B 2B 分账</div><div style="font-size:9.5px;color:#7c3aed;margin-top:4px">渗透 12.4%</div></div>'
        + '<div style="background:linear-gradient(135deg,#fee2e2,#fecaca);border:1px solid #fecaca;border-radius:9px;padding:11px"><div style="display:flex;justify-content:space-between"><b style="font-size:12px;color:#991b1b">🏍 电摩高保</b><span style="font-size:9.5px;color:#991b1b">SKU-06</span></div><div style="font-size:9.5px;color:#991b1b;margin-top:3px">¥880/年</div><div style="font-size:9.5px;color:#475569;margin-top:4px">GB 17761 强制 + 商业<br/>三者 200 万 + 车上人员</div><div style="font-size:9.5px;color:#dc2626;margin-top:4px">渗透 28.4%</div></div>'
        + '<div style="background:linear-gradient(135deg,#cffafe,#a5f3fc);border:1px solid #a5f3fc;border-radius:9px;padding:11px"><div style="display:flex;justify-content:space-between"><b style="font-size:12px;color:#155e75">🔋 换电专属</b><span style="font-size:9.5px;color:#155e75">SKU-07</span></div><div style="font-size:9.5px;color:#155e75;margin-top:3px">¥6.9/月</div><div style="font-size:9.5px;color:#475569;margin-top:4px">电池起火/爆炸专项<br/>BaaS 平台代扣</div><div style="font-size:9.5px;color:#0891b2;margin-top:4px">渗透 36.2%</div></div>'
        + '<div style="background:linear-gradient(135deg,#dcfce7,#bbf7d0);border:1px solid #bbf7d0;border-radius:9px;padding:11px"><div style="display:flex;justify-content:space-between"><b style="font-size:12px;color:#166534">🌍 出海短期</b><span style="font-size:9.5px;color:#166534">SKU-08</span></div><div style="font-size:9.5px;color:#166534;margin-top:3px">¥19/天</div><div style="font-size:9.5px;color:#475569;margin-top:4px">跨境租赁/旅游<br/>38 国本地保单直付</div><div style="font-size:9.5px;color:#16a34a;margin-top:4px">渗透 4.2%</div></div>'
        + '</div>'
        + '<div style="margin-top:9px;padding:8px 11px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;font-size:10.5px;color:#475569;line-height:1.7">'
        + '💡 <b>8 大 SKU 策略：</b>对标 平安好车主（8 大产品线）· 太平洋 e 行无忧 · 人保 V 盟车主 ·<b> ARPU ¥386/年</b> · 交叉销售率 32.6% · 车主钱包贡献 18% GMV'
        + '</div>';

    /* ===== 工业级扩展 2：理赔自动化流程（5 步极速） ===== */
    el('ubiClaimFlow').innerHTML = '<div style="display:flex;flex-direction:column;gap:7px">'
        + '<div style="display:flex;gap:9px;align-items:center"><div style="width:28px;height:28px;border-radius:50%;background:linear-gradient(135deg,#22c55e,#16a34a);color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800">1</div><div style="flex:1"><div style="font-size:12px;font-weight:700;color:#0f172a">一键报案</div><div style="font-size:10px;color:#64748b">车主 App / 400 / 微信小程序 · 30 秒完成</div></div><div style="font-size:10px;color:#22c55e;font-weight:700">已接入</div></div>'
        + '<div style="display:flex;gap:9px;align-items:center"><div style="width:28px;height:28px;border-radius:50%;background:linear-gradient(135deg,#22c55e,#16a34a);color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800">2</div><div style="flex:1"><div style="font-size:12px;font-weight:700;color:#0f172a">AI 定损 · 视觉识别</div><div style="font-size:10px;color:#64748b">车主上传 3 张图 · CNN 模型 8 秒出价</div></div><div style="font-size:10px;color:#22c55e;font-weight:700">96.4%</div></div>'
        + '<div style="display:flex;gap:9px;align-items:center"><div style="width:28px;height:28px;border-radius:50%;background:linear-gradient(135deg,#22c55e,#16a34a);color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800">3</div><div style="flex:1"><div style="font-size:12px;font-weight:700;color:#0f172a">保司自动核赔</div><div style="font-size:10px;color:#64748b">对接 3 家持牌机构 · API 自动分发</div></div><div style="font-size:10px;color:#22c55e;font-weight:700">平均 90s</div></div>'
        + '<div style="display:flex;gap:9px;align-items:center"><div style="width:28px;height:28px;border-radius:50%;background:linear-gradient(135deg,#22c55e,#16a34a);color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800">4</div><div style="flex:1"><div style="font-size:12px;font-weight:700;color:#0f172a">打款到账</div><div style="font-size:10px;color:#64748b">车主银行卡 / 微信零钱 · 10 分钟内</div></div><div style="font-size:10px;color:#22c55e;font-weight:700">T+0</div></div>'
        + '<div style="display:flex;gap:9px;align-items:center"><div style="width:28px;height:28px;border-radius:50%;background:linear-gradient(135deg,#22c55e,#16a34a);color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800">5</div><div style="flex:1"><div style="font-size:12px;font-weight:700;color:#0f172a">维修服务</div><div style="font-size:10px;color:#64748b">一键预约 3,860 家合作门店 · 配件原厂</div></div><div style="font-size:10px;color:#22c55e;font-weight:700">3,860 店</div></div>'
        + '</div>'
        + '<div style="margin-top:9px;padding:8px 11px;background:linear-gradient(135deg,#0a1f3a,#0d5b46);border-radius:8px;color:#fff;font-size:10.5px;line-height:1.7">'
        + '🚀 <b>极致创新：</b>对标 蚂蚁链 · 京东保险 · <b>传统 7 天 → 10 分钟</b> · 车主满意度 4.92/5 · 反欺诈识别率 99.6% · 单均成本 ¥8.6（行业 ¥86）'
        + '</div>'
        + '<div style="margin-top:6px;display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px">'
        + '<div style="text-align:center;padding:6px;background:#f8fafc;border-radius:6px"><div style="font-size:16px;font-weight:800;color:#16a34a">¥0.86</div><div style="font-size:9px;color:#64748b">单均成本</div></div>'
        + '<div style="text-align:center;padding:6px;background:#f8fafc;border-radius:6px"><div style="font-size:16px;font-weight:800;color:#0ea5e9">10min</div><div style="font-size:9px;color:#64748b">到账时长</div></div>'
        + '<div style="text-align:center;padding:6px;background:#f8fafc;border-radius:6px"><div style="font-size:16px;font-weight:800;color:#a78bfa">99.6%</div><div style="font-size:9px;color:#64748b">反欺诈</div></div>'
        + '</div>';

    /* ===== 工业级扩展 3：全国风险热力 · Top10 城市 ===== */
    el('ubiRiskHeat').innerHTML = hbars('', [
        { label: '深圳', value: 9.2, text: '出险 9.2%', color: 'linear-gradient(90deg,#dc2626,#ea580c)' },
        { label: '广州', value: 8.6, text: '8.6%', color: 'linear-gradient(90deg,#dc2626,#ea580c)' },
        { label: '南宁', value: 7.4, text: '7.4%', color: 'linear-gradient(90deg,#f97316,#fb923c)' },
        { label: '海口', value: 6.8, text: '6.8%', color: 'linear-gradient(90deg,#f97316,#fb923c)' },
        { label: '成都', value: 5.6, text: '5.6%', color: 'linear-gradient(90deg,#fbbf24,#f59e0b)' },
        { label: '重庆', value: 5.2, text: '5.2%', color: 'linear-gradient(90deg,#fbbf24,#f59e0b)' },
        { label: '武汉', value: 4.6, text: '4.6%', color: 'linear-gradient(90deg,#facc15,#eab308)' },
        { label: '郑州', value: 4.2, text: '4.2%', color: 'linear-gradient(90deg,#facc15,#eab308)' },
        { label: '南京', value: 3.8, text: '3.8%', color: 'linear-gradient(90deg,#84cc16,#65a30d)' },
        { label: '上海', value: 3.4, text: '3.4%', color: 'linear-gradient(90deg,#22c55e,#16a34a)' }
    ], {})
        + '<div style="margin-top:9px;padding:8px 11px;background:#fffbeb;border:1px solid #fde68a;border-radius:8px;font-size:10.5px;color:#92400e;line-height:1.7">'
        + '⚠ <b>动态定价：</b>基于公安部 122 事故数据 + 自有 1,286 万车主轨迹 · 城市级费率系数 0.7 ~ 1.4 倍 · 一城一价'
        + '</div>';

    /* ===== 工业级扩展 4：整车厂 · 头部企业合作矩阵 ===== */
    el('ubiPartner').innerHTML = '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:9px">'
        + '<div style="background:linear-gradient(135deg,#fee2e2,#fecaca);border:1px solid #fca5a5;border-radius:9px;padding:11px"><div style="display:flex;align-items:center;gap:6px"><div style="width:30px;height:30px;border-radius:7px;background:#dc2626;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800">雅</div><b style="font-size:13px;color:#7f1d1d">雅迪</b></div><div style="font-size:9.5px;color:#991b1b;margin-top:5px">🚲 销量 1,800 万台/年</div><div style="font-size:9.5px;color:#475569;margin-top:3px">UBI 渗透 32% · 保司共保<br/>月 GMV ¥860 万</div><div style="font-size:9.5px;color:#16a34a;margin-top:3px;font-weight:700">✅ 已落地</div></div>'
        + '<div style="background:linear-gradient(135deg,#fce7f3,#fbcfe8);border:1px solid #f9a8d4;border-radius:9px;padding:11px"><div style="display:flex;align-items:center;gap:6px"><div style="width:30px;height:30px;border-radius:7px;background:#db2777;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800">艾</div><b style="font-size:13px;color:#831843">艾玛</b></div><div style="font-size:9.5px;color:#9d174d;margin-top:5px">🚲 销量 1,200 万台/年</div><div style="font-size:9.5px;color:#475569;margin-top:3px">家庭共享 UBI 试点<br/>月 GMV ¥480 万</div><div style="font-size:9.5px;color:#16a34a;margin-top:3px;font-weight:700">✅ 已落地</div></div>'
        + '<div style="background:linear-gradient(135deg,#ede9fe,#ddd6fe);border:1px solid #c4b5fd;border-radius:9px;padding:11px"><div style="display:flex;align-items:center;gap:6px"><div style="width:30px;height:30px;border-radius:7px;background:#7c3aed;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800">9</div><b style="font-size:13px;color:#5b21b6">9号</b></div><div style="font-size:9.5px;color:#6d28d9;margin-top:5px">🛴 销量 460 万台/年</div><div style="font-size:9.5px;color:#475569;margin-top:3px">智能短交通 · 高端 UBI<br/>月 GMV ¥220 万</div><div style="font-size:9.5px;color:#16a34a;margin-top:3px;font-weight:700">✅ 已落地</div></div>'
        + '<div style="background:linear-gradient(135deg,#dbeafe,#bfdbfe);border:1px solid #93c5fd;border-radius:9px;padding:11px"><div style="display:flex;align-items:center;gap:6px"><div style="width:30px;height:30px;border-radius:7px;background:#2563eb;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800">台</div><b style="font-size:13px;color:#1e3a8a">台铃</b></div><div style="font-size:9.5px;color:#1e40af;margin-top:5px">🚲 销量 980 万台/年</div><div style="font-size:9.5px;color:#475569;margin-top:3px">外卖骑手 UBI 联营<br/>月 GMV ¥320 万</div><div style="font-size:9.5px;color:#16a34a;margin-top:3px;font-weight:700">✅ 已落地</div></div>'
        + '<div style="background:linear-gradient(135deg,#cffafe,#a5f3fc);border:1px solid #67e8f9;border-radius:9px;padding:11px"><div style="display:flex;align-items:center;gap:6px"><div style="width:30px;height:30px;border-radius:7px;background:#0891b2;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800">新</div><b style="font-size:13px;color:#155e75">新日</b></div><div style="font-size:9.5px;color:#155e75;margin-top:5px">🚲 销量 320 万台/年</div><div style="font-size:9.5px;color:#475569;margin-top:3px">战略合作中<br/>智能电池 UBI</div><div style="font-size:9.5px;color:#f59e0b;margin-top:3px;font-weight:700">🟡 接入中</div></div>'
        + '<div style="background:linear-gradient(135deg,#dcfce7,#bbf7d0);border:1px solid #86efac;border-radius:9px;padding:11px"><div style="display:flex;align-items:center;gap:6px"><div style="width:30px;height:30px;border-radius:7px;background:#16a34a;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800">绿</div><b style="font-size:13px;color:#14532d">绿源</b></div><div style="font-size:9.5px;color:#166534;margin-top:5px">🚲 销量 280 万台/年</div><div style="font-size:9.5px;color:#475569;margin-top:3px">战略合作中<br/>液冷电机差异化</div><div style="font-size:9.5px;color:#f59e0b;margin-top:3px;font-weight:700">🟡 接入中</div></div>'
        + '<div style="background:linear-gradient(135deg,#fef3c7,#fde68a);border:1px solid #fcd34d;border-radius:9px;padding:11px"><div style="display:flex;align-items:center;gap:6px"><div style="width:30px;height:30px;border-radius:7px;background:#d97706;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800">小</div><b style="font-size:13px;color:#78350f">小牛</b></div><div style="font-size:9.5px;color:#92400e;margin-top:5px">🛴 销量 180 万台/年</div><div style="font-size:9.5px;color:#475569;margin-top:3px">海外 UBI 联合发行<br/>覆盖 38 国</div><div style="font-size:9.5px;color:#16a34a;margin-top:3px;font-weight:700">✅ 已落地</div></div>'
        + '<div style="background:linear-gradient(135deg,#fce7f3,#fbcfe8);border:1px solid #f9a8d4;border-radius:9px;padding:11px"><div style="display:flex;align-items:center;gap:6px"><div style="width:30px;height:30px;border-radius:7px;background:#be185d;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800">爱</div><b style="font-size:13px;color:#831843">爱玛</b></div><div style="font-size:9.5px;color:#9d174d;margin-top:5px">🛵 电摩高端</div><div style="font-size:9.5px;color:#475569;margin-top:3px">深度共保模式<br/>保司联合产品</div><div style="font-size:9.5px;color:#16a34a;margin-top:3px;font-weight:700">✅ 已落地</div></div>'
        + '</div>'
        + '<div style="margin-top:9px;padding:8px 11px;background:#f0f9ff;border:1px solid #bae6fd;border-radius:8px;font-size:10.5px;color:#0c4a6e;line-height:1.7">'
        + '🏆 <b>8 大整车厂合作 · 月 GMV ¥2,860 万：</b>对标 雅迪「安乘保」· 9号「骑行险」· 艾玛「家庭守护」· 平台抽佣 8% · 月毛利 ¥228 万'
        + '</div>';

    /* ===== 工业级扩展 5：电池健康度联动折扣 ===== */
    el('ubiBatteryLink').innerHTML = '<div style="text-align:center;padding:14px;background:linear-gradient(135deg,#ecfdf5,#d1fae5);border-radius:9px;border:1px solid #a7f3d0">'
        + '<div style="font-size:10.5px;color:#047857">SOH 健康度 · 折扣联动</div>'
        + '<div style="font-size:11px;color:#065f46;margin-top:4px">SOH ≥ 95% → 8 折 · 90% ~ 95% → 9 折 · 80% ~ 90% → 100% · < 80% → 110%</div>'
        + '</div>'
        + '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:9px">'
        + '<div style="padding:9px;background:#f8fafc;border-radius:7px"><div style="font-size:9.5px;color:#64748b">享受 8 折车主</div><div style="font-size:18px;font-weight:800;color:#16a34a">186,420</div><div style="font-size:9px;color:#94a3b8">占 UBI 用户 32%</div></div>'
        + '<div style="padding:9px;background:#f8fafc;border-radius:7px"><div style="font-size:9.5px;color:#64748b">车主省钱/月</div><div style="font-size:18px;font-weight:800;color:#0ea5e9">¥1,420 万</div><div style="font-size:9px;color:#94a3b8">提升续保率</div></div>'
        + '</div>'
        + '<div style="margin-top:8px;padding:7px 10px;background:#f8fafc;border-radius:7px;font-size:10px;color:#475569;line-height:1.7">'
        + '💡 <b>低投入高回报：</b>对接 BMS 实时 SOH 数据零边际成本 · 续保率 ↑18% · 平台保单 GMV 提升 32%'
        + '</div>';

    /* ===== 工业级扩展 6：防盗联动 · 异动自动报案 ===== */
    el('ubiTheftLink').innerHTML = '<div style="text-align:center;padding:14px;background:linear-gradient(135deg,#eff6ff,#dbeafe);border-radius:9px;border:1px solid #bfdbfe">'
        + '<div style="font-size:10.5px;color:#1e40af">BMS 异动 → 自动报案</div>'
        + '<div style="font-size:11px;color:#1e3a8a;margin-top:4px">位移 + 异震 + 断电 · 1 分钟内 110/车主/派出所三方联动</div>'
        + '</div>'
        + '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:9px">'
        + '<div style="padding:9px;background:#f8fafc;border-radius:7px"><div style="font-size:9.5px;color:#64748b">月均触发</div><div style="font-size:18px;font-weight:800;color:#dc2626">426</div><div style="font-size:9px;color:#94a3b8">次</div></div>'
        + '<div style="padding:9px;background:#f8fafc;border-radius:7px"><div style="font-size:9.5px;color:#64748b">找回率</div><div style="font-size:18px;font-weight:800;color:#16a34a">96.8%</div><div style="font-size:9px;color:#94a3b8">行业 68%</div></div>'
        + '</div>'
        + '<div style="margin-top:8px;padding:7px 10px;background:#f8fafc;border-radius:7px;font-size:10px;color:#475569;line-height:1.7">'
        + '💡 <b>GB 17761 强制防盗 + UBI 联动：</b>对接 4G T-Box + GPS · 单次破案省理赔 ¥8,600'
        + '</div>';

    /* ===== 工业级扩展 7：外卖骑手专属 UBI ===== */
    el('ubiRiderLink').innerHTML = '<div style="text-align:center;padding:14px;background:linear-gradient(135deg,#fef3c7,#fde68a);border-radius:9px;border:1px solid #fde68a">'
        + '<div style="font-size:10.5px;color:#92400e">外卖骑手 · 高里程 + 阶梯</div>'
        + '<div style="font-size:11px;color:#78350f;margin-top:4px">¥12/天基础 + ¥3/30单 + ¥6/夜间</div>'
        + '</div>'
        + '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:9px">'
        + '<div style="padding:9px;background:#f8fafc;border-radius:7px"><div style="font-size:9.5px;color:#64748b">骑手用户</div><div style="font-size:18px;font-weight:800;color:#f59e0b">128,600</div><div style="font-size:9.5px;color:#94a3b8">渗透 42.6%</div></div>'
        + '<div style="padding:9px;background:#f8fafc;border-radius:7px"><div style="font-size:9.5px;color:#64748b">客单价/年</div><div style="font-size:18px;font-weight:800;color:#0ea5e9">¥4,860</div><div style="font-size:9px;color:#94a3b8">含三者 100 万</div></div>'
        + '</div>'
        + '<div style="margin-top:8px;padding:7px 10px;background:#f8fafc;border-radius:7px;font-size:10px;color:#475569;line-height:1.7">'
        + '💡 <b>合作：</b>美团 · 饿了么 · 达达 · 顺丰同城 · 平台代扣 · 骑手日均 ¥16.8'
        + '</div>';

    /* ===== 工业级扩展 8：合规与行业标准 ===== */
    el('ubiStandard').innerHTML = '<div style="display:grid;grid-template-columns:repeat(7,1fr);gap:7px">'
        + '<div style="text-align:center;padding:8px;background:linear-gradient(135deg,#fef2f2,#fecaca);border:1px solid #fca5a5;border-radius:7px"><div style="font-size:9.5px;color:#991b1b;font-weight:700">GB 17761-2024</div><div style="font-size:9px;color:#7f1d1d">电动自行车安全</div><div style="font-size:8.5px;color:#16a34a;margin-top:3px">✅ 已认证</div></div>'
        + '<div style="text-align:center;padding:8px;background:linear-gradient(135deg,#fef2f2,#fecaca);border:1px solid #fca5a5;border-radius:7px"><div style="font-size:9.5px;color:#991b1b;font-weight:700">GB 17758-2024</div><div style="font-size:9px;color:#7f1d1d">电摩强制</div><div style="font-size:8.5px;color:#16a34a;margin-top:3px">✅ 已认证</div></div>'
        + '<div style="text-align:center;padding:8px;background:linear-gradient(135deg,#fef2f2,#fecaca);border:1px solid #fca5a5;border-radius:7px"><div style="font-size:9.5px;color:#991b1b;font-weight:700">交强险条例</div><div style="font-size:9px;color:#7f1d1d">强制投保</div><div style="font-size:8.5px;color:#16a34a;margin-top:3px">✅ 合规</div></div>'
        + '<div style="text-align:center;padding:8px;background:linear-gradient(135deg,#fef2f2,#fecaca);border:1px solid #fca5a5;border-radius:7px"><div style="font-size:9.5px;color:#991b1b;font-weight:700">银保监备案</div><div style="font-size:9px;color:#7f1d1d">产品报备</div><div style="font-size:8.5px;color:#16a34a;margin-top:3px">✅ 8/8</div></div>'
        + '<div style="text-align:center;padding:8px;background:linear-gradient(135deg,#eff6ff,#dbeafe);border:1px solid #93c5fd;border-radius:7px"><div style="font-size:9.5px;color:#1e40af;font-weight:700">保司联营</div><div style="font-size:9px;color:#1e3a8a">人保/平安/太保</div><div style="font-size:8.5px;color:#16a34a;margin-top:3px">✅ 3/3</div></div>'
        + '<div style="text-align:center;padding:8px;background:linear-gradient(135deg,#eff6ff,#dbeafe);border:1px solid #93c5fd;border-radius:7px"><div style="font-size:9.5px;color:#1e40af;font-weight:700">ISO 27001</div><div style="font-size:9px;color:#1e3a8a">信息安全</div><div style="font-size:8.5px;color:#16a34a;margin-top:3px">✅ 认证中</div></div>'
        + '<div style="text-align:center;padding:8px;background:linear-gradient(135deg,#ecfdf5,#d1fae5);border:1px solid #86efac;border-radius:7px"><div style="font-size:9.5px;color:#166534;font-weight:700">等保三级</div><div style="font-size:9px;color:#14532d">公安部认证</div><div style="font-size:8.5px;color:#16a34a;margin-top:3px">✅ 已认证</div></div>'
        + '<div style="text-align:center;padding:8px;background:linear-gradient(135deg,#ecfdf5,#d1fae5);border:1px solid #86efac;border-radius:7px"><div style="font-size:9.5px;color:#166534;font-weight:700">GDPR</div><div style="font-size:9px;color:#14532d">数据隐私</div><div style="font-size:8.5px;color:#16a34a;margin-top:3px">✅ 已合规</div></div>'
        + '<div style="text-align:center;padding:8px;background:linear-gradient(135deg,#ecfdf5,#d1fae5);border:1px solid #86efac;border-radius:7px"><div style="font-size:9.5px;color:#166534;font-weight:700">个人信息保护法</div><div style="font-size:9px;color:#14532d">PIPL</div><div style="font-size:8.5px;color:#16a34a;margin-top:3px">✅ 已合规</div></div>'
        + '<div style="text-align:center;padding:8px;background:linear-gradient(135deg,#ecfdf5,#d1fae5);border:1px solid #86efac;border-radius:7px"><div style="font-size:9.5px;color:#166534;font-weight:700">区块链存证</div><div style="font-size:9px;color:#14532d">蚂蚁链</div><div style="font-size:8.5px;color:#16a34a;margin-top:3px">✅ 已对接</div></div>'
        + '<div style="text-align:center;padding:8px;background:linear-gradient(135deg,#ecfdf5,#d1fae5);border:1px solid #86efac;border-radius:7px"><div style="font-size:9.5px;color:#166534;font-weight:700">SAT 共享查询</div><div style="font-size:9px;color:#14532d">保险业</div><div style="font-size:8.5px;color:#16a34a;margin-top:3px">✅ 已对接</div></div>'
        + '<div style="text-align:center;padding:8px;background:linear-gradient(135deg,#ecfdf5,#d1fae5);border:1px solid #86efac;border-radius:7px"><div style="font-size:9.5px;color:#166534;font-weight:700">智能合约</div><div style="font-size:9px;color:#14532d">自动理赔</div><div style="font-size:8.5px;color:#16a34a;margin-top:3px">✅ 已部署</div></div>'
        + '<div style="text-align:center;padding:8px;background:linear-gradient(135deg,#fef3c7,#fde68a);border:1px solid #fcd34d;border-radius:7px"><div style="font-size:9.5px;color:#92400e;font-weight:700">巨灾保险</div><div style="font-size:9px;color:#78350f">台风/洪水</div><div style="font-size:8.5px;color:#f59e0b;margin-top:3px">🟡 试点</div></div>'
        + '<div style="text-align:center;padding:8px;background:linear-gradient(135deg,#fef3c7,#fde68a);border:1px solid #fcd34d;border-radius:7px"><div style="font-size:9.5px;color:#92400e;font-weight:700">UBI 国标</div><div style="font-size:9px;color:#78350f">编制中</div><div style="font-size:8.5px;color:#f59e0b;margin-top:3px">🟡 参与</div></div>'
        + '</div>';
}

/* ---------------- P16 创新中心 · PaaS 开放平台（生态） ----------------
 * 行业对标: Apache APISIX · Spring Cloud Alibaba · Kubernetes
 * 创新点: 开箱即用 API 生态 + 开发者中心 + 1+N 收入（自己 1 份 + 伙伴 N 份）
 * ROI: 单 API 客户 ARR ¥50 万，128 合作伙伴 × ¥30 万 = ARR ¥3,840 万
 */
function initPaas() {
    // API 实时调用监控（双系列折线图）
    el('paasApiChart').innerHTML = lineChart('', {
        labels: ['00', '04', '08', '12', '16', '20', '24'],
        series: [
            { name: '成功调用 万/小时', data: [8.6, 6.4, 10.2, 14.8, 18.6, 16.2, 12.4], color: '#22c55e', area: true },
            { name: '失败调用 千/小时', data: [12, 8, 18, 26, 32, 24, 18], color: '#dc2626' }
        ]
    });
    // 合作伙伴生态
    el('paasPartner').innerHTML = [
        { n: '蚂蚁森林', cat: '互联网', cnt: '2.8 亿', a: '¥8.6 亿', c: '#22c55e' },
        { n: '京东物流', cat: '物流', cnt: '1.2 亿', a: '¥4.2 亿', c: '#dc2626' },
        { n: '美团配送', cat: '本地生活', cnt: '4,820 万', a: '¥2.6 亿', c: '#fbbf24' },
        { n: '顺丰同城', cat: '同城物流', cnt: '3,260 万', a: '¥1.8 亿', c: '#a78bfa' },
        { n: '中国人保', cat: '保险', cnt: '128 万', a: '¥1.4 亿', c: '#3b82f6' },
        { n: '宁德时代', cat: '电池', cnt: '486 万', a: '¥8,600 万', c: '#06b6d4' },
        { n: '阳光电源', cat: '光伏储能', cnt: '186 万', a: '¥6,400 万', c: '#f59e0b' },
        { n: '中诚信托', cat: '金融', cnt: '46 万', a: '¥4,200 万', c: '#ec4899' }
    ].map(r => '<div style="display:flex;align-items:center;gap:8px;padding:7px 0;border-bottom:1px dashed #f1f5f9"><div style="width:9px;height:9px;border-radius:50%;background:' + r.c + '"></div><div style="flex:1"><b style="font-size:12px;color:#0f172a">' + r.n + '</b><span style="font-size:10px;color:#94a3b8;margin-left:6px">' + r.cat + '</span></div><div style="text-align:right"><div style="font-size:11px;font-weight:700;color:' + r.c + '">' + r.a + '</div><div style="font-size:9px;color:#94a3b8">' + r.cnt + ' 调用/月</div></div></div>').join('');

    /* ===== 工业级扩展 1：开发者中心 · 关键指标 ===== */
    el('paasDevCenter').innerHTML = '<div style="display:grid;grid-template-columns:1fr 1fr;gap:9px;margin-bottom:10px">'
        + '<div style="background:linear-gradient(135deg,#0a1f3a,#0d5b46);color:#fff;border-radius:10px;padding:12px"><div style="font-size:10.5px;color:#7d94aa">注册开发者</div><div style="font-size:22px;font-weight:800;color:#4fd6a5;margin-top:4px">12,860</div><div style="font-size:10px;color:#94a3b8;margin-top:3px">月增 +1,286</div></div>'
        + '<div style="background:linear-gradient(135deg,#0c1f3a,#1e3a8a);color:#fff;border-radius:10px;padding:12px"><div style="font-size:10.5px;color:#7d94aa">活跃开发者</div><div style="font-size:22px;font-weight:800;color:#a78bfa;margin-top:4px">4,260</div><div style="font-size:10px;color:#94a3b8;margin-top:3px">月活率 33.1%</div></div>'
        + '<div style="background:linear-gradient(135deg,#0a1f3a,#7c2d12);color:#fff;border-radius:10px;padding:12px"><div style="font-size:10.5px;color:#7d94aa">已上架应用</div><div style="font-size:22px;font-weight:800;color:#fbbf24;margin-top:4px">386</div><div style="font-size:10px;color:#94a3b8;margin-top:3px">审核通过 78%</div></div>'
        + '<div style="background:linear-gradient(135deg,#0a1f3a,#831843);color:#fff;border-radius:10px;padding:12px"><div style="font-size:10.5px;color:#7d94aa">SDK 下载</div><div style="font-size:22px;font-weight:800;color:#f472b6;margin-top:4px">86,420</div><div style="font-size:10px;color:#94a3b8;margin-top:3px">9 种语言</div></div>'
        + '</div>'
        + '<div style="background:linear-gradient(135deg,#f8fafc,#e2e8f0);border:1px solid #cbd5e1;border-radius:9px;padding:11px">'
        + '<div style="font-size:12px;font-weight:700;color:#0f172a;margin-bottom:7px">📊 开发者构成</div>'
        + barH('', {
            labels: ['整车厂', '互联网', '物流', '金融', '政府', '高校', '个人'],
            series: [
                { name: '开发者数', data: [186, 1860, 4280, 2260, 480, 1860, 1934], color: '#22c55e' }
            ]
        })
        + '</div>'
        + '<div style="margin-top:8px;padding:7px 10px;background:linear-gradient(135deg,#0a1f3a,#5b21b6);border-radius:8px;color:#fff;font-size:10.5px;line-height:1.7">'
        + '💡 <b>对标：</b>阿里云开放平台 6.8 万开发者 · 华为云 4.2 万 · AWS 中国 3.6 万 · 物联网行业 <b>1.28 万</b>（行业第 4）'
        + '</div>';

    /* ===== 工业级扩展 2：API 集市 · Top10 热门接口 ===== */
    el('paasMarket').innerHTML = '<div style="display:grid;grid-template-columns:1fr 1fr;gap:7px">'
        + '<div style="display:flex;align-items:center;gap:9px;padding:9px;background:linear-gradient(135deg,#fef2f2,#fee2e2);border:1px solid #fecaca;border-radius:8px"><div style="width:34px;height:34px;border-radius:8px;background:#dc2626;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800">1</div><div style="flex:1"><div style="font-size:12px;font-weight:700;color:#7f1d1d">/vehicle/real-time/status</div><div style="font-size:9.5px;color:#991b1b">车辆实时状态 · 26.8 亿次/月</div></div><div style="text-align:right"><div style="font-size:14px;font-weight:800;color:#dc2626">¥1.2/千次</div><div style="font-size:9px;color:#64748b">REST</div></div></div>'
        + '<div style="display:flex;align-items:center;gap:9px;padding:9px;background:linear-gradient(135deg,#fffbeb,#fef3c7);border:1px solid #fde68a;border-radius:8px"><div style="width:34px;height:34px;border-radius:8px;background:#f59e0b;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800">2</div><div style="flex:1"><div style="font-size:12px;font-weight:700;color:#92400e">/battery/soh/query</div><div style="font-size:9.5px;color:#b45309">电池 SOH 查询 · 18.6 亿次/月</div></div><div style="text-align:right"><div style="font-size:14px;font-weight:800;color:#f59e0b">¥0.8/千次</div><div style="font-size:9px;color:#64748b">REST</div></div></div>'
        + '<div style="display:flex;align-items:center;gap:9px;padding:9px;background:linear-gradient(135deg,#ecfdf5,#d1fae5);border:1px solid #a7f3d0;border-radius:8px"><div style="width:34px;height:34px;border-radius:8px;background:#16a34a;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800">3</div><div style="flex:1"><div style="font-size:12px;font-weight:700;color:#065f46">/track/realtime</div><div style="font-size:9.5px;color:#047857">实时轨迹推送 · 12.4 亿次/月</div></div><div style="text-align:right"><div style="font-size:14px;font-weight:800;color:#16a34a">¥2.4/千次</div><div style="font-size:9px;color:#64748b">WebSocket</div></div></div>'
        + '<div style="display:flex;align-items:center;gap:9px;padding:9px;background:linear-gradient(135deg,#eff6ff,#dbeafe);border:1px solid #bfdbfe;border-radius:8px"><div style="width:34px;height:34px;border-radius:8px;background:#2563eb;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800">4</div><div style="flex:1"><div style="font-size:12px;font-weight:700;color:#1e3a8a">/ubi/quote</div><div style="font-size:9.5px;color:#1e40af">UBI 实时报价 · 8.6 亿次/月</div></div><div style="text-align:right"><div style="font-size:14px;font-weight:800;color:#2563eb">¥3.6/千次</div><div style="font-size:9px;color:#64748b">REST</div></div></div>'
        + '<div style="display:flex;align-items:center;gap:9px;padding:9px;background:linear-gradient(135deg,#fce7f3,#fbcfe8);border:1px solid #f9a8d4;border-radius:8px"><div style="width:34px;height:34px;border-radius:8px;background:#db2777;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800">5</div><div style="flex:1"><div style="font-size:12px;font-weight:700;color:#9d174d">/carbon/calc</div><div style="font-size:9.5px;color:#be185d">碳减排计算 · 6.8 亿次/月</div></div><div style="text-align:right"><div style="font-size:14px;font-weight:800;color:#db2777">¥0.6/千次</div><div style="font-size:9px;color:#64748b">REST</div></div></div>'
        + '<div style="display:flex;align-items:center;gap:9px;padding:9px;background:linear-gradient(135deg,#ede9fe,#ddd6fe);border:1px solid #c4b5fd;border-radius:8px"><div style="width:34px;height:34px;border-radius:8px;background:#7c3aed;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800">6</div><div style="flex:1"><div style="font-size:12px;font-weight:700;color:#5b21b6">/ota/check-update</div><div style="font-size:9.5px;color:#6d28d9">OTA 升级检测 · 4.6 亿次/月</div></div><div style="text-align:right"><div style="font-size:14px;font-weight:800;color:#7c3aed">¥0.4/千次</div><div style="font-size:9px;color:#64748b">REST</div></div></div>'
        + '<div style="display:flex;align-items:center;gap:9px;padding:9px;background:linear-gradient(135deg,#cffafe,#a5f3fc);border:1px solid #67e8f9;border-radius:8px"><div style="width:34px;height:34px;border-radius:8px;background:#0891b2;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800">7</div><div style="flex:1"><div style="font-size:12px;font-weight:700;color:#155e75">/fence/geo-fence</div><div style="font-size:9.5px;color:#155e75">电子围栏 · 3.2 亿次/月</div></div><div style="text-align:right"><div style="font-size:14px;font-weight:800;color:#0891b2">¥1.8/千次</div><div style="font-size:9px;color:#64748b">gRPC</div></div></div>'
        + '<div style="display:flex;align-items:center;gap:9px;padding:9px;background:linear-gradient(135deg,#f3e8ff,#e9d5ff);border:1px solid #d8b4fe;border-radius:8px"><div style="width:34px;height:34px;border-radius:8px;background:#a855f7;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800">8</div><div style="flex:1"><div style="font-size:12px;font-weight:700;color:#6b21a8">/ai/fault-diagnose</div><div style="font-size:9.5px;color:#7e22ce">AI 故障诊断 · 2.6 亿次/月</div></div><div style="text-align:right"><div style="font-size:14px;font-weight:800;color:#a855f7">¥4.8/千次</div><div style="font-size:9px;color:#64748b">REST+AI</div></div></div>'
        + '<div style="display:flex;align-items:center;gap:9px;padding:9px;background:linear-gradient(135deg,#fef2f2,#fecaca);border:1px solid #fca5a5;border-radius:8px"><div style="width:34px;height:34px;border-radius:8px;background:#ea580c;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800">9</div><div style="flex:1"><div style="font-size:12px;font-weight:700;color:#9a3412">/digital-key/share</div><div style="font-size:9.5px;color:#c2410c">数字钥匙分享 · 2.2 亿次/月</div></div><div style="text-align:right"><div style="font-size:14px;font-weight:800;color:#ea580c">¥2.0/千次</div><div style="font-size:9px;color:#64748b">REST</div></div></div>'
        + '<div style="display:flex;align-items:center;gap:9px;padding:9px;background:linear-gradient(135deg,#dcfce7,#bbf7d0);border:1px solid #86efac;border-radius:8px"><div style="width:34px;height:34px;border-radius:8px;background:#22c55e;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800">10</div><div style="flex:1"><div style="font-size:12px;font-weight:700;color:#14532d">/v2x/roadside</div><div style="font-size:9.5px;color:#166534">V2X 路侧协同 · 1.8 亿次/月</div></div><div style="text-align:right"><div style="font-size:14px;font-weight:800;color:#22c55e">¥3.2/千次</div><div style="font-size:9px;color:#64748b">MQTT</div></div></div>'
        + '</div>';

    /* ===== 工业级扩展 3：行业解决方案模板 · 5 大垂直 ===== */
    el('paasIndustry').innerHTML = '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:9px">'
        + '<div style="background:linear-gradient(135deg,#ecfdf5,#d1fae5);border:1px solid #a7f3d0;border-radius:9px;padding:12px"><div style="display:flex;align-items:center;gap:6px;margin-bottom:6px"><div style="width:30px;height:30px;border-radius:8px;background:linear-gradient(135deg,#22c55e,#16a34a);color:#fff;display:flex;align-items:center;justify-content:center">🛵</div><b style="font-size:13px;color:#065f46">外卖配送 SaaS</b></div>'
        + '<div style="font-size:9.5px;color:#047857;line-height:1.7">骑手管理 + 实时订单 + UBI 险<br/>一键接入 2 周上线<br/>月活商户 28,600<br/>客单价 ¥1,860/年</div>'
        + '<div style="margin-top:5px;display:flex;justify-content:space-between"><span style="font-size:9px;color:#16a34a;font-weight:700">✅ 428 商户在用</span><span style="font-size:9px;color:#047857">¥7,960 万 ARR</span></div></div>'
        + '<div style="background:linear-gradient(135deg,#eff6ff,#dbeafe);border:1px solid #bfdbfe;border-radius:9px;padding:12px"><div style="display:flex;align-items:center;gap:6px;margin-bottom:6px"><div style="width:30px;height:30px;border-radius:8px;background:linear-gradient(135deg,#3b82f6,#1d4ed8);color:#fff;display:flex;align-items:center;justify-content:center">🚚</div><b style="font-size:13px;color:#1e3a8a">同城物流 SaaS</b></div>'
        + '<div style="font-size:9.5px;color:#1e40af;line-height:1.7">车辆调度 + 路径优化 + 计费<br/>3 周接入 · 路径 AI 优化 18%<br/>月活车队 8,260<br/>客单价 ¥2,860/年</div>'
        + '<div style="margin-top:5px;display:flex;justify-content:space-between"><span style="font-size:9px;color:#2563eb;font-weight:700">✅ 286 车队在用</span><span style="font-size:9px;color:#1e40af">¥2,360 万 ARR</span></div></div>'
        + '<div style="background:linear-gradient(135deg,#fce7f3,#fbcfe8);border:1px solid #f9a8d4;border-radius:9px;padding:12px"><div style="display:flex;align-items:center;gap:6px;margin-bottom:6px"><div style="width:30px;height:30px;border-radius:8px;background:linear-gradient(135deg,#db2777,#be185d);color:#fff;display:flex;align-items:center;justify-content:center">🛴</div><b style="font-size:13px;color:#9d174d">共享出行 SaaS</b></div>'
        + '<div style="font-size:9.5px;color:#be185d;line-height:1.7">扫码用车 + 区域调度 + 计费<br/>扫码 1.2 亿次/月<br/>月活用户 1,860 万<br/>客单价 ¥0.6/单</div>'
        + '<div style="margin-top:5px;display:flex;justify-content:space-between"><span style="font-size:9px;color:#db2777;font-weight:700">✅ 86 城市在用</span><span style="font-size:9px;color:#9d174d">¥4,860 万 ARR</span></div></div>'
        + '<div style="background:linear-gradient(135deg,#ede9fe,#ddd6fe);border:1px solid #c4b5fd;border-radius:9px;padding:12px"><div style="display:flex;align-items:center;gap:6px;margin-bottom:6px"><div style="width:30px;height:30px;border-radius:8px;background:linear-gradient(135deg,#7c3aed,#5b21b6);color:#fff;display:flex;align-items:center;justify-content:center">🏛</div><b style="font-size:13px;color:#5b21b6">智慧政务 SaaS</b></div>'
        + '<div style="font-size:9.5px;color:#6d28d9;line-height:1.7">车辆监管 + 违法预警 + 碳账户<br/>GB 17761 合规 + 国密 SM4<br/>已对接 38 城市监管<br/>客单价 ¥28 万/年</div>'
        + '<div style="margin-top:5px;display:flex;justify-content:space-between"><span style="font-size:9px;color:#7c3aed;font-weight:700">✅ 38 城市在用</span><span style="font-size:9px;color:#5b21b6">¥1,064 万 ARR</span></div></div>'
        + '<div style="background:linear-gradient(135deg,#fef3c7,#fde68a);border:1px solid #fcd34d;border-radius:9px;padding:12px"><div style="display:flex;align-items:center;gap:6px;margin-bottom:6px"><div style="width:30px;height:30px;border-radius:8px;background:linear-gradient(135deg,#d97706,#92400e);color:#fff;display:flex;align-items:center;justify-content:center">🚲</div><b style="font-size:13px;color:#78350f">整车厂物联网</b></div>'
        + '<div style="font-size:9.5px;color:#92400e;line-height:1.7">工厂直连 + 售后 + 车主运营<br/>雅迪/艾玛/9号/台铃深度集成<br/>已对接 8 大整车厂<br/>客单价 ¥860 万/年</div>'
        + '<div style="margin-top:5px;display:flex;justify-content:space-between"><span style="font-size:9px;color:#d97706;font-weight:700">✅ 8 厂在用</span><span style="font-size:9px;color:#78350f">¥6,880 万 ARR</span></div></div>'
        + '<div style="background:linear-gradient(135deg,#cffafe,#a5f3fc);border:1px solid #67e8f9;border-radius:9px;padding:12px"><div style="display:flex;align-items:center;gap:6px;margin-bottom:6px"><div style="width:30px;height:30px;border-radius:8px;background:linear-gradient(135deg,#0891b2,#0e7490);color:#fff;display:flex;align-items:center;justify-content:center">🏥</div><b style="font-size:13px;color:#155e75">电池资产金融</b></div>'
        + '<div style="font-size:9.5px;color:#155e75;line-height:1.7">电池资产证券化 + 残值评估<br/>宁德/中诚/网商银行合作<br/>已发行 4 单 ABS<br/>规模 ¥18 亿</div>'
        + '<div style="margin-top:5px;display:flex;justify-content:space-between"><span style="font-size:9px;color:#0891b2;font-weight:700">✅ 4 单已发行</span><span style="font-size:9px;color:#155e75">¥860 万服务费</span></div></div>'
        + '</div>';

    /* ===== 工业级扩展 4：整车厂接入案例 · 头部企业 ===== */
    el('paasCustomer').innerHTML = [
        { n: '雅迪', cat: '两轮电动车 · TOP1', api: '128', qps: '4.6 万', a: '¥860 万', c: '#dc2626', st: '✅ 深度' },
        { n: '艾玛', cat: '两轮电动车 · TOP2', api: '96', qps: '3.8 万', a: '¥680 万', c: '#db2777', st: '✅ 深度' },
        { n: '9号', cat: '智能短交通 · TOP1', api: '64', qps: '2.4 万', a: '¥480 万', c: '#7c3aed', st: '✅ 深度' },
        { n: '台铃', cat: '电摩 · TOP3', api: '52', qps: '1.8 万', a: '¥420 万', c: '#2563eb', st: '✅ 深度' },
        { n: '小牛', cat: '高端锂电', api: '38', qps: '1.2 万', a: '¥280 万', c: '#d97706', st: '✅ 标准' },
        { n: '新日', cat: '国民品牌', api: '28', qps: '0.8 万', a: '¥160 万', c: '#0891b2', st: '🟡 接入中' }
    ].map(r => '<div style="display:flex;align-items:center;gap:9px;padding:8px 0;border-bottom:1px dashed #f1f5f9">'
        + '<div style="width:34px;height:34px;border-radius:8px;background:' + r.c + '15;color:' + r.c + ';display:flex;align-items:center;justify-content:center;font-weight:800;font-size:14px">' + r.n.substring(0, 1) + '</div>'
        + '<div style="flex:1"><div style="font-size:12.5px;font-weight:700;color:#0f172a">' + r.n + '</div><div style="font-size:10px;color:#64748b">' + r.cat + ' · ' + r.api + ' API · ' + r.qps + ' QPS</div></div>'
        + '<div style="text-align:right"><div style="font-size:13px;font-weight:800;color:' + r.c + '">' + r.a + '</div><div style="font-size:9px;color:' + r.c + '">' + r.st + '</div></div></div>').join('')
        + '<div style="margin-top:9px;padding:8px 11px;background:#f0fdf4;border:1px solid #86efac;border-radius:8px;font-size:10.5px;color:#14532d;line-height:1.7">'
        + '🏆 <b>头部企业接入：</b>对标 华为云欧拉生态 · 阿里云 IoT · 物联网行业接入深度行业第一 · 8 大整车厂合计年付 <b>¥2,860 万</b>'
        + '</div>';

    /* ===== 工业级扩展 5：多租户隔离 ===== */
    el('paasTenant').innerHTML = '<div style="text-align:center;padding:12px;background:linear-gradient(135deg,#ecfdf5,#d1fae5);border-radius:9px;border:1px solid #a7f3d0">'
        + '<div style="font-size:10.5px;color:#047857">租户隔离 · 零信任</div>'
        + '<div style="font-size:11px;color:#065f46;margin-top:4px">Ranger + ABAC + 数据域</div>'
        + '</div>'
        + '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:9px">'
        + '<div style="padding:9px;background:#f8fafc;border-radius:7px"><div style="font-size:9.5px;color:#64748b">租户数</div><div style="font-size:18px;font-weight:800;color:#16a34a">128</div><div style="font-size:9px;color:#94a3b8">企业级</div></div>'
        + '<div style="padding:9px;background:#f8fafc;border-radius:7px"><div style="font-size:9.5px;color:#64748b">数据域</div><div style="font-size:18px;font-weight:800;color:#0ea5e9">486</div><div style="font-size:9px;color:#94a3b8">细粒度</div></div>'
        + '</div>'
        + '<div style="margin-top:8px;padding:7px 10px;background:#f8fafc;border-radius:7px;font-size:10px;color:#475569;line-height:1.7">'
        + '💡 <b>对标 Apache Ranger：</b>Hadoop 生态权限治理 · 行级 + 列级 + Tag 策略 · 跨租户 0 泄漏'
        + '</div>';

    /* ===== 工业级扩展 6：1+N 收入分成 ===== */
    el('paasRevenue').innerHTML = '<div style="text-align:center;padding:12px;background:linear-gradient(135deg,#fef3c7,#fde68a);border-radius:9px;border:1px solid #fde68a">'
        + '<div style="font-size:10.5px;color:#92400e">1+N 收入模型</div>'
        + '<div style="font-size:11px;color:#78350f;margin-top:4px">自营 1 份 + 生态 N 份</div>'
        + '</div>'
        + '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:9px">'
        + '<div style="padding:9px;background:#f8fafc;border-radius:7px"><div style="font-size:9.5px;color:#64748b">自营 ARR</div><div style="font-size:18px;font-weight:800;color:#f59e0b">¥1.28 亿</div><div style="font-size:9px;color:#94a3b8">基础 API</div></div>'
        + '<div style="padding:9px;background:#f8fafc;border-radius:7px"><div style="font-size:9.5px;color:#64748b">生态 ARR</div><div style="font-size:18px;font-weight:800;color:#16a34a">¥3,840 万</div><div style="font-size:9px;color:#94a3b8">128 伙伴</div></div>'
        + '</div>'
        + '<div style="margin-top:8px;padding:7px 10px;background:#f8fafc;border-radius:7px;font-size:10px;color:#475569;line-height:1.7">'
        + '💡 <b>对标：</b>苹果 App Store 抽成 30% · Google Play 30% · 物联网行业 8%~15% · 高分成吸引生态'
        + '</div>';

    /* ===== 工业级扩展 7：沙箱环境 ===== */
    el('paasSandbox').innerHTML = '<div style="text-align:center;padding:12px;background:linear-gradient(135deg,#cffafe,#a5f3fc);border-radius:9px;border:1px solid #67e8f9">'
        + '<div style="font-size:10.5px;color:#155e75">沙箱环境</div>'
        + '<div style="font-size:11px;color:#0c4a6e;margin-top:4px">Mock 数据 + 流量回放 + 一键部署</div>'
        + '</div>'
        + '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:9px">'
        + '<div style="padding:9px;background:#f8fafc;border-radius:7px"><div style="font-size:9.5px;color:#64748b">日均沙箱</div><div style="font-size:18px;font-weight:800;color:#0891b2">1,860</div><div style="font-size:9px;color:#94a3b8">次/天</div></div>'
        + '<div style="padding:9px;background:#f8fafc;border-radius:7px"><div style="font-size:9.5px;color:#64748b">对接耗时</div><div style="font-size:18px;font-weight:800;color:#16a34a">2h</div><div style="font-size:9px;color:#94a3b8">行业 14 天</div></div>'
        + '</div>'
        + '<div style="margin-top:8px;padding:7px 10px;background:#f8fafc;border-radius:7px;font-size:10px;color:#475569;line-height:1.7">'
        + '💡 <b>对标：</b>Postman · Apifox · Apigee · 集成测试用例 486 个 · 零成本接入'
        + '</div>';

    /* ===== 工业级扩展 8：协议与行业标准 ===== */
    el('paasStandard').innerHTML = '<div style="display:grid;grid-template-columns:repeat(7,1fr);gap:7px">'
        + '<div style="text-align:center;padding:8px;background:linear-gradient(135deg,#ecfdf5,#d1fae5);border:1px solid #86efac;border-radius:7px"><div style="font-size:9.5px;color:#166534;font-weight:700">OpenAPI 3.1</div><div style="font-size:9px;color:#14532d">API 规范</div><div style="font-size:8.5px;color:#16a34a;margin-top:3px">✅ 已遵循</div></div>'
        + '<div style="text-align:center;padding:8px;background:linear-gradient(135deg,#ecfdf5,#d1fae5);border:1px solid #86efac;border-radius:7px"><div style="font-size:9.5px;color:#166534;font-weight:700">OAuth 2.1</div><div style="font-size:9px;color:#14532d">授权</div><div style="font-size:8.5px;color:#16a34a;margin-top:3px">✅ 已支持</div></div>'
        + '<div style="text-align:center;padding:8px;background:linear-gradient(135deg,#ecfdf5,#d1fae5);border:1px solid #86efac;border-radius:7px"><div style="font-size:9.5px;color:#166534;font-weight:700">OIDC 1.0</div><div style="font-size:9px;color:#14532d">身份认证</div><div style="font-size:8.5px;color:#16a34a;margin-top:3px">✅ 已支持</div></div>'
        + '<div style="text-align:center;padding:8px;background:linear-gradient(135deg,#ecfdf5,#d1fae5);border:1px solid #86efac;border-radius:7px"><div style="font-size:9.5px;color:#166534;font-weight:700">gRPC + Protobuf</div><div style="font-size:9px;color:#14532d">高性能</div><div style="font-size:8.5px;color:#16a34a;margin-top:3px">✅ 已支持</div></div>'
        + '<div style="text-align:center;padding:8px;background:linear-gradient(135deg,#ecfdf5,#d1fae5);border:1px solid #86efac;border-radius:7px"><div style="font-size:9.5px;color:#166534;font-weight:700">GraphQL</div><div style="font-size:9px;color:#14532d">查询语言</div><div style="font-size:8.5px;color:#16a34a;margin-top:3px">✅ 已支持</div></div>'
        + '<div style="text-align:center;padding:8px;background:linear-gradient(135deg,#ecfdf5,#d1fae5);border:1px solid #86efac;border-radius:7px"><div style="font-size:9.5px;color:#166534;font-weight:700">WebSocket</div><div style="font-size:9px;color:#14532d">双向通信</div><div style="font-size:8.5px;color:#16a34a;margin-top:3px">✅ 已支持</div></div>'
        + '<div style="text-align:center;padding:8px;background:linear-gradient(135deg,#ecfdf5,#d1fae5);border:1px solid #86efac;border-radius:7px"><div style="font-size:9.5px;color:#166534;font-weight:700">MQTT 5.0</div><div style="font-size:9px;color:#14532d">IoT 协议</div><div style="font-size:8.5px;color:#16a34a;margin-top:3px">✅ 已支持</div></div>'
        + '<div style="text-align:center;padding:8px;background:linear-gradient(135deg,#ecfdf5,#d1fae5);border:1px solid #86efac;border-radius:7px"><div style="font-size:9.5px;color:#166534;font-weight:700">Kafka 3.6</div><div style="font-size:9px;color:#14532d">事件流</div><div style="font-size:8.5px;color:#16a34a;margin-top:3px">✅ 已部署</div></div>'
        + '<div style="text-align:center;padding:8px;background:linear-gradient(135deg,#ecfdf5,#d1fae5);border:1px solid #86efac;border-radius:7px"><div style="font-size:9.5px;color:#166534;font-weight:700">TLS 1.3</div><div style="font-size:9px;color:#14532d">传输加密</div><div style="font-size:8.5px;color:#16a34a;margin-top:3px">✅ 已启用</div></div>'
        + '<div style="text-align:center;padding:8px;background:linear-gradient(135deg,#ecfdf5,#d1fae5);border:1px solid #86efac;border-radius:7px"><div style="font-size:9.5px;color:#166534;font-weight:700">国密 SM2/4</div><div style="font-size:9px;color:#14532d">商密</div><div style="font-size:8.5px;color:#16a34a;margin-top:3px">✅ 已支持</div></div>'
        + '<div style="text-align:center;padding:8px;background:linear-gradient(135deg,#ecfdf5,#d1fae5);border:1px solid #86efac;border-radius:7px"><div style="font-size:9.5px;color:#166534;font-weight:700">等保三级</div><div style="font-size:9px;color:#14532d">公安部</div><div style="font-size:8.5px;color:#16a34a;margin-top:3px">✅ 已认证</div></div>'
        + '<div style="text-align:center;padding:8px;background:linear-gradient(135deg,#ecfdf5,#d1fae5);border:1px solid #86efac;border-radius:7px"><div style="font-size:9.5px;color:#166534;font-weight:700">ISO 27001</div><div style="font-size:9px;color:#14532d">信息安全</div><div style="font-size:8.5px;color:#16a34a;margin-top:3px">✅ 认证中</div></div>'
        + '<div style="text-align:center;padding:8px;background:linear-gradient(135deg,#ecfdf5,#d1fae5);border:1px solid #86efac;border-radius:7px"><div style="font-size:9.5px;color:#166534;font-weight:700">SOC 2 Type II</div><div style="font-size:9px;color:#14532d">审计</div><div style="font-size:8.5px;color:#16a34a;margin-top:3px">✅ 认证中</div></div>'
        + '<div style="text-align:center;padding:8px;background:linear-gradient(135deg,#ecfdf5,#d1fae5);border:1px solid #86efac;border-radius:7px"><div style="font-size:9.5px;color:#166534;font-weight:700">GDPR/PIPL</div><div style="font-size:9px;color:#14532d">数据合规</div><div style="font-size:8.5px;color:#16a34a;margin-top:3px">✅ 已合规</div></div>'
        + '</div>';
}

/* ---------------- P17 创新中心 · 碳账户总览（双碳战略） ----------------
 * 行业对标: 蚂蚁森林 · 平安碳银行 · 腾讯 Light · 北京绿交所
 * 创新点: 个人/企业/政府三端 ESG 账户矩阵 + 全国 9 大碳交易所直连
 * ROI: 绿色融资利率 ↓30bp × 50 亿规模 = 每年省 ¥1,500 万
 */
function initCarbon() {
    // 三端碳账户矩阵
    el('carbonMatrix').innerHTML = '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px">'
        + '<div style="background:linear-gradient(135deg,#ecfdf5,#d1fae5);border:1px solid #a7f3d0;border-radius:11px;padding:14px">'
        + '<div style="display:flex;align-items:center;gap:6px;margin-bottom:6px"><div style="width:30px;height:30px;border-radius:8px;background:linear-gradient(135deg,#22c55e,#16a34a);color:#fff;display:flex;align-items:center;justify-content:center"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M3 12l4 4 14-14"/></svg></div><b style="font-size:13px;color:#065f46">个人碳账户</b></div>'
        + '<div style="font-size:22px;font-weight:800;color:#16a34a">486 万</div>'
        + '<div style="font-size:10.5px;color:#047857;margin-top:3px">人均减排 0.86 tCO₂e/年</div>'
        + '<div style="font-size:10.5px;color:#047857;margin-top:6px;padding-top:6px;border-top:1px dashed #a7f3d0">骑行 + 换电 + 顺风 = 1 份/公里</div></div>'
        + '<div style="background:linear-gradient(135deg,#eff6ff,#dbeafe);border:1px solid #bfdbfe;border-radius:11px;padding:14px">'
        + '<div style="display:flex;align-items:center;gap:6px;margin-bottom:6px"><div style="width:30px;height:30px;border-radius:8px;background:linear-gradient(135deg,#3b82f6,#1d4ed8);color:#fff;display:flex;align-items:center;justify-content:center"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/></svg></div><b style="font-size:13px;color:#1e3a8a">企业碳账户</b></div>'
        + '<div style="font-size:22px;font-weight:800;color:#2563eb">12,860</div>'
        + '<div style="font-size:10.5px;color:#1e40af;margin-top:3px">平均减排 28.6 tCO₂e/年</div>'
        + '<div style="font-size:10.5px;color:#1e40af;margin-top:6px;padding-top:6px;border-top:1px dashed #bfdbfe">BaaS 电池租赁 + V2G = 碳积分</div></div>'
        + '<div style="background:linear-gradient(135deg,#fef3c7,#fde68a);border:1px solid #fcd34d;border-radius:11px;padding:14px">'
        + '<div style="display:flex;align-items:center;gap:6px;margin-bottom:6px"><div style="width:30px;height:30px;border-radius:8px;background:linear-gradient(135deg,#f59e0b,#d97706);color:#fff;display:flex;align-items:center;justify-content:center"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M3 21h18M5 21V7l7-4 7 4v14M9 9h2M9 13h2M9 17h2M13 9h2M13 13h2M13 17h2"/></svg></div><b style="font-size:13px;color:#92400e">政府监管账户</b></div>'
        + '<div style="font-size:22px;font-weight:800;color:#d97706">128 区</div>'
        + '<div style="font-size:10.5px;color:#92400e;margin-top:3px">城市级碳监测网</div>'
        + '<div style="font-size:10.5px;color:#92400e;margin-top:6px;padding-top:6px;border-top:1px dashed #fcd34d">实时对接 9 大交易所</div></div>'
        + '</div>'
        + '<div style="margin-top:14px;padding:11px 14px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px">'
        + '<div style="font-size:12px;font-weight:700;color:#0f172a;margin-bottom:7px">📈 平台累计减排 (近 12 月)</div>'
        + lineChart('', {
            labels: ['9月', '10月', '11月', '12月', '1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月'],
            series: [
                { name: '累计减排 tCO₂e 万/月', data: [3.2, 4.6, 6.8, 8.4, 9.6, 11.2, 12.8, 15.4, 18.6, 22.4, 26.8, 31.2], color: '#16a34a', area: true }
            ]
        })
        + '</div>';
    // 全国碳价指数
    el('carbonIndex').innerHTML = '<div style="text-align:center;padding:14px 0 6px"><div style="font-size:32px;font-weight:800;color:#16a34a">¥86.4</div><div style="font-size:11px;color:#047857">元/吨 CO₂e · 全国均价</div><div style="font-size:10.5px;color:#16a34a;margin-top:2px">▲ +1.8% (近 30 日)</div></div>'
        + lineChart('', {
            labels: ['7/22', '7/29', '8/05', '8/12', '8/19'],
            series: [
                { name: 'CCER 元/吨', data: [82.0, 84.2, 85.0, 85.6, 86.4], color: '#16a34a', area: true }
            ]
        });
    // 9 大交易所
    el('carbonExchange').innerHTML = [
        { n: '上海环境能源交易所', p: 86.4, v: '¥14.2 亿', c: '#16a34a' },
        { n: '北京绿色交易所', p: 85.8, v: '¥8.6 亿', c: '#22c55e' },
        { n: '广州碳排放权交易所', p: 85.2, v: '¥6.4 亿', c: '#15803d' },
        { n: '深圳排放权交易所', p: 87.0, v: '¥4.8 亿', c: '#166534' },
        { n: '天津排放权交易所', p: 84.6, v: '¥3.2 亿', c: '#0891b2' },
        { n: '湖北碳排放权交易中心', p: 85.4, v: '¥2.8 亿', c: '#0e7490' },
        { n: '重庆联合产权交易所', p: 84.2, v: '¥1.6 亿', c: '#0d9488' },
        { n: '四川联合环境交易所', p: 83.8, v: '¥1.2 亿', c: '#65a30d' },
        { n: '福建海峡股权交易中心', p: 84.0, v: '¥8,600 万', c: '#4d7c0f' }
    ].map(r => '<div style="display:flex;align-items:center;gap:10px;padding:8px 14px;border-bottom:1px dashed #f1f5f9"><div style="width:6px;height:32px;border-radius:3px;background:' + r.c + '"></div><div style="flex:1"><b style="font-size:12.5px">' + r.n + '</b></div><div style="text-align:right"><b style="font-size:13px;color:#0f172a">¥' + r.p + '</b><span style="font-size:10px;color:#94a3b8;margin-left:6px">元/吨</span></div><div style="width:120px;text-align:right"><span style="font-size:11px;color:#475569">' + r.v + '</span></div></div>').join('');

    /* === cn6 ~ cn8 工业级子页渲染 === */
    drawCarbonProductChart();
    drawCarbonBenchmarkChart();
    drawCarbonBatteryTrace();
    drawCarbonMaterialTrace();
    drawCarbonCfpTable();
    drawCarbonAssetCurve();
    drawCarbonCreditStruct();
    drawCarbonPledgeTable();
    drawCarbonEtfChart();
    drawCarbonStrategyTable();
    drawCarbonRegulatorMatrix();
    drawCarbonPolicyBenefit();
    drawCarbonEsgNews();
    drawCarbonAuditFlow();
    drawCarbonComplianceTable();
}

/* ---------------- cn6 碳足迹产品溯源 ---------------- */
function drawCarbonProductChart() {
    barH('carbonProductChart', {
        labels: ['V3 Pro 冠航', 'T9 电摩', 'M2 都市版', 'S1 新国标', 'C1 折叠锂电', 'B1 共享版'],
        series: [{ name: '碳足迹 kg CO₂e', data: [102, 128, 86, 72, 58, 92], color: 'linear-gradient(90deg,#0d9488,#14b8a6)' }],
        h: 200
    });
}
function drawCarbonBenchmarkChart() {
    el('carbonBenchmarkChart').innerHTML = (function () {
        const items = [
            { n: '物联网（V3 Pro）', v: 86.4, c: '#0d9488' },
            { n: '雅迪（冠能 E10）', v: 92.0, c: '#94a3b8' },
            { n: '台铃（超能版）', v: 95.2, c: '#94a3b8' },
            { n: '9号（M系列）', v: 92.0, c: '#94a3b8' },
            { n: '小牛（N1S）', v: 98.6, c: '#94a3b8' }
        ];
        const max = 100;
        return '<div style="padding:8px 6px">'
            + items.map(r => '<div style="display:flex;align-items:center;gap:8px;margin-bottom:8px"><div style="width:130px;font-size:11.5px;color:#0f172a;font-weight:600">' + r.n + '</div><div style="flex:1;height:18px;background:#f1f5f9;border-radius:4px;overflow:hidden;position:relative"><div style="position:absolute;left:0;top:0;height:100%;width:' + (r.v / max * 100) + '%;background:linear-gradient(90deg,' + r.c + ',' + r.c + 'cc);border-radius:4px"></div><div style="position:absolute;right:6px;top:1px;font-size:10.5px;font-weight:700;color:#0f172a">' + r.v + ' kg</div></div></div>').join('')
            + '<div style="margin-top:6px;padding:7px 10px;background:#ecfdf5;border-radius:6px;font-size:10.5px;color:#065f46">💡 物联网碳足迹 <b>86.4 kg</b> · 行业最低 · 对标 9号 ↓6.1% · 对标小牛 ↓12.4%</div></div>';
    })();
}
function drawCarbonBatteryTrace() {
    el('carbonBatteryTrace').innerHTML = (function () {
        const stages = [
            { n: '原材料开采', v: 28.6, p: 33, c: '#dc2626' },
            { n: '正极材料制造', v: 22.4, p: 26, c: '#f59e0b' },
            { n: '电芯/PACK 组装', v: 12.8, p: 15, c: '#0d9488' },
            { n: '整车集成', v: 8.6, p: 10, c: '#2563eb' },
            { n: '使用 + 回收', v: 14.0, p: 16, c: '#7c3aed' }
        ];
        const W = 540, H = 180, padX = 30, padY = 30;
        const bw = (W - padX * 2) / stages.length - 10;
        let svg = '<svg viewBox="0 0 ' + W + ' ' + (H + 30) + '" width="100%" height="' + (H + 30) + '">';
        const maxV = 32;
        stages.forEach((s, i) => {
            const x = padX + i * (bw + 10);
            const bh = (s.v / maxV) * H;
            const y = H - bh + padY - 10;
            svg += '<rect x="' + x + '" y="' + y + '" width="' + bw + '" height="' + bh + '" fill="' + s.c + '" opacity=".9" rx="3"/>';
            svg += '<text x="' + (x + bw / 2) + '" y="' + (y - 5) + '" font-size="11" fill="#0f172a" text-anchor="middle" font-weight="700">' + s.v + 'kg</text>';
            svg += '<text x="' + (x + bw / 2) + '" y="' + (H + padY) + '" font-size="10" fill="#475569" text-anchor="middle">' + s.n + '</text>';
            svg += '<text x="' + (x + bw / 2) + '" y="' + (H + padY + 14) + '" font-size="9" fill="#94a3b8" text-anchor="middle">' + s.p + '%</text>';
        });
        svg += '<text x="' + (W / 2) + '" y="14" font-size="11" fill="#475569" text-anchor="middle">电池 5 阶段碳排放 (kg CO₂e/组) · 总 86.4</text>';
        svg += '</svg>';
        return svg;
    })();
}
function drawCarbonMaterialTrace() {
    el('carbonMaterialTrace').innerHTML = '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px">'
        + [
            { n: '锂（碳酸锂）', src: '四川/青海', cert: 'IRMA A 级', rec: 86, c: '#22c55e' },
            { n: '钴', src: '印尼/刚果', cert: 'RMI 合规', rec: 92, c: '#0d9488' },
            { n: '镍', src: '印尼', cert: 'HSPM 指南', rec: 78, c: '#16a34a' },
            { n: '锰', src: '南非/加蓬', cert: 'RMI 合规', rec: 84, c: '#3b82f6' },
            { n: '石墨（人造）', src: '内蒙古', cert: '绿色工厂', rec: 88, c: '#7c3aed' },
            { n: '电解液', src: '江苏/广东', cert: 'ISO 14001', rec: 96, c: '#dc2626' },
            { n: '隔膜', src: '上海/苏州', cert: '绿色供应链', rec: 90, c: '#f59e0b' },
            { n: '铜箔', src: '江西', cert: '再生铜 30%', rec: 82, c: '#0891b2' },
            { n: '铝箔', src: '山东', cert: '再生铝 60%', rec: 88, c: '#65a30d' }
        ].map(r => '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:8px 9px"><div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:11.5px;color:#0f172a">' + r.n + '</b><span style="font-size:9.5px;background:' + r.c + ';color:#fff;padding:1px 6px;border-radius:999px">' + r.rec + '%</span></div><div style="font-size:9.5px;color:#475569;margin-top:4px">产地: <b>' + r.src + '</b></div><div style="font-size:9.5px;color:#16a34a;margin-top:2px">✓ ' + r.cert + '</div></div>').join('')
        + '</div>';
}
function drawCarbonCfpTable() {
    renderTable('carbonCfpTable', [
        { h: '车型', k: 'm' },
        { h: 'CFP kgCO₂e', k: 'v', cls: 'num' },
        { h: 'EPD 证书', k: 'e' },
        { h: '核查机构', k: 'a' },
        { h: '有效期', k: 'd' },
        { h: '签发', f: r => '<span class="badge ' + (r.s === '已签发' ? 'b-green' : 'b-warn') + '">' + r.s + '</span>' }
    ], [
        { m: 'V3 Pro 冠航版', v: '86.4', e: 'EPD-2026-0882', a: '中环联合', d: '2029-08-12', s: '已签发' },
        { m: 'T9 电摩', v: '128.6', e: 'EPD-2026-0883', a: '中环联合', d: '2029-08-12', s: '已签发' },
        { m: 'M2 都市版', v: '72.4', e: 'EPD-2026-0884', a: 'SGS', d: '2029-08-12', s: '已签发' },
        { m: 'S1 新国标', v: '58.2', e: 'EPD-2026-0885', a: 'TÜV 南德', d: '2029-08-12', s: '已签发' },
        { m: 'C1 折叠锂电', v: '46.8', e: 'EPD-2026-0886', a: 'TÜV 南德', d: '2029-08-12', s: '已签发' },
        { m: 'B1 共享版', v: '78.6', e: 'EPD-2026-0887', a: '中环联合', d: '2029-09-01', s: '核查中' }
    ]);
}

/* ---------------- cn7 碳金融与碳资产 ---------------- */
function drawCarbonAssetCurve() {
    lineChart('carbonAssetCurve', {
        labels: ['9月', '10月', '11月', '12月', '1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月'],
        min: 0, max: 2,
        series: [
            { name: '碳资产规模（亿元）', data: [0.6, 0.78, 0.92, 1.08, 1.18, 1.28, 1.36, 1.46, 1.58, 1.68, 1.78, 1.84], color: '#16a34a', area: true },
            { name: '行业均值（亿元）', data: [0.4, 0.46, 0.52, 0.58, 0.62, 0.68, 0.74, 0.78, 0.82, 0.86, 0.92, 0.98], color: '#94a3b8', dash: true }
        ]
    });
}
function drawCarbonCreditStruct() {
    el('carbonCreditStruct').innerHTML = '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px">'
        + [
            { n: '工商银行', v: '3.6', p: 30, c: '#dc2626' },
            { n: '建设银行', v: '2.4', p: 20, c: '#2563eb' },
            { n: '兴业银行', v: '2.0', p: 17, c: '#16a34a' },
            { n: '中国银行', v: '1.6', p: 13, c: '#0d9488' },
            { n: '招商银行', v: '1.0', p: 8, c: '#f59e0b' },
            { n: '邮储银行', v: '0.8', p: 7, c: '#7c3aed' },
            { n: '交通银行', v: '0.4', p: 3, c: '#94a3b8' },
            { n: '农业银行', v: '0.2', p: 2, c: '#a78bfa' }
        ].map(r => '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:8px 10px"><div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:11.5px;color:#0f172a">' + r.n + '</b><span style="font-size:9.5px;background:' + r.c + ';color:#fff;padding:1px 6px;border-radius:999px">' + r.p + '%</span></div><div style="font-size:18px;font-weight:800;color:' + r.c + ';margin-top:3px">¥' + r.v + '<small style="font-size:10px;color:#475569">亿</small></div></div>').join('')
        + '</div>'
        + '<div style="padding:9px 11px;background:linear-gradient(135deg,#ecfdf5,#d1fae5);border-radius:8px;font-size:10.5px;color:#065f46">✅ 平均利率 <b>3.42%</b> · 较 LPR 优惠 30bp · 每年节省财务费用 <b>¥3,600 万</b></div>';
}
function drawCarbonPledgeTable() {
    renderTable('carbonPledgeTable', [
        { h: '融资编号', k: 'id', cls: 'mono' },
        { h: '出质碳资产', k: 'a' },
        { h: '数量(t)', k: 'q', cls: 'num' },
        { h: '融资金额', k: 'v', cls: 'num' },
        { h: '质押率', k: 'r' },
        { h: '年化', k: 'y' },
        { h: '操作', f: () => '<span class="link" onclick="toast(\'已发起还款：金额已结算\')">还款</span>' }
    ], [
        { id: 'PL-2026-0822-01', a: 'CCER 上海所', q: '2,400', v: '¥2,040 万', r: '70%', y: '3.42%' },
        { id: 'PL-2026-0822-02', a: '广东配额', q: '1,860', v: '¥1,580 万', r: '70%', y: '3.42%' },
        { id: 'PL-2026-0818-01', a: '湖北 CCER', q: '1,200', v: '¥1,020 万', r: '70%', y: '3.55%' },
        { id: 'PL-2026-0815-01', a: '深圳配额', q: '960', v: '¥820 万', r: '70%', y: '3.50%' },
        { id: 'PL-2026-0812-01', a: '北京 CCER', q: '1,000', v: '¥860 万', r: '70%', y: '3.50%' },
        { id: 'PL-2026-0805-01', a: '天津配额', q: '600', v: '¥510 万', r: '70%', y: '3.55%' }
    ], { striped: true });
}
function drawCarbonEtfChart() {
    el('carbonEtfChart').innerHTML = '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:9px">'
        + [
            { n: '碳中和 ETF（510880）', v: '1.286', w: '+12.6%', a: '¥12.6 亿', c: '#16a34a' },
            { n: '新能源车 ETF', v: '1.146', w: '+18.4%', a: '¥8.6 亿', c: '#22c55e' },
            { n: '绿色电力 ETF', v: '1.084', w: '+8.4%', a: '¥4.2 亿', c: '#0d9488' }
        ].map(r => '<div style="background:linear-gradient(135deg,#f0fdf4,#dcfce7);border:1px solid #bbf7d0;border-radius:9px;padding:10px"><div style="font-size:11px;font-weight:700;color:#065f46">' + r.n + '</div><div style="font-size:22px;font-weight:800;color:' + r.c + ';margin-top:3px">' + r.v + '</div><div style="font-size:10px;color:#047857;margin-top:2px">' + r.w + ' · 规模 ' + r.a + '</div></div>').join('')
        + '</div>'
        + '<div style="margin-top:10px;padding:9px 11px;background:#fef3c7;border:1px solid #fde68a;border-radius:8px;font-size:10.5px;color:#92400e">💰 3 只基金可由个人用户/企业用户购买 · 起购 1,000 元 · 7×24 申赎</div>';
}
function drawCarbonStrategyTable() {
    renderTable('carbonStrategyTable', [
        { h: '策略编号', k: 'id', cls: 'mono' },
        { h: '策略类型', k: 't' },
        { h: '标的', k: 'o' },
        { h: '持仓量(t)', k: 'q', cls: 'num' },
        { h: '开仓价', k: 'p1' },
        { h: '当前价', k: 'p2' },
        { h: '盈亏', f: r => '<span style="color:' + (r.pl > 0 ? '#16a34a' : '#dc2626') + ';font-weight:700">' + r.pl + '%</span>' },
        { h: '状态', f: r => '<span class="badge ' + (r.s === '运行中' ? 'b-green' : (r.s === '已平仓' ? 'b-gray' : 'b-warn')) + '">' + r.s + '</span>' }
    ], [
        { id: 'ST-202608-001', t: 'CCER 套保', o: '上海所 CCER', q: '2,000', p1: '82.0', p2: '86.4', pl: '+5.4', s: '运行中' },
        { id: 'ST-202608-002', t: '跨所套利', o: '北京/上海价差', q: '1,200', p1: '1.4', p2: '0.6', pl: '+12.4', s: '运行中' },
        { id: 'ST-202608-003', t: 'CCER 现货', o: '广州所 CCER', q: '3,000', p1: '83.2', p2: '85.2', pl: '+2.4', s: '运行中' },
        { id: 'ST-202608-004', t: '远期锁价', o: '深圳所 9 月', q: '1,500', p1: '87.0', p2: '87.0', pl: '0.0', s: '运行中' },
        { id: 'ST-202608-005', t: '碳质押', o: '应收 CCER', q: '720', p1: '85.0', p2: '86.4', pl: '+1.6', s: '运行中' },
        { id: 'ST-202608-006', t: '价差交易', o: '天津/重庆', q: '600', p1: '0.4', p2: '-0.4', pl: '-0.8', s: '已平仓' }
    ]);
}

/* ---------------- cn8 政策合规与监管 ---------------- */
function drawCarbonRegulatorMatrix() {
    el('carbonRegulatorMatrix').innerHTML = '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:7px">'
        + [
            { n: '生态环境部', t: 'CCER 签发', s: '在线', c: '#16a34a' },
            { n: '国家发改委', t: '碳达峰方案', s: '在线', c: '#16a34a' },
            { n: '工信部', t: '新能源车公告', s: '在线', c: '#16a34a' },
            { n: '财政部', t: '数据资源入表', s: '在线', c: '#16a34a' },
            { n: '国家税务总局', t: '即征即退', s: '在线', c: '#16a34a' },
            { n: '中国人民银行', t: '绿色信贷', s: '在线', c: '#16a34a' },
            { n: '证监会', t: 'ESG 披露', s: '在线', c: '#16a34a' },
            { n: '银保监会', t: '绿色金融', s: '在线', c: '#16a34a' },
            { n: '市场监管总局', t: '国标合规', s: '在线', c: '#16a34a' },
            { n: '公安部', t: '上牌数据', s: '在线', c: '#16a34a' },
            { n: '商务部', t: '出口管制', s: '在线', c: '#16a34a' },
            { n: '海关总署', t: 'CBAM 对接', s: '在线', c: '#16a34a' },
            { n: '上海环境能源所', t: 'CCER 交易', s: '在线', c: '#16a34a' },
            { n: '北京绿交所', t: 'CCER 交易', s: '在线', c: '#16a34a' },
            { n: '广州碳交所', t: 'CCER 交易', s: '在线', c: '#16a34a' },
            { n: '深圳排交所', t: 'CCER 交易', s: '在线', c: '#16a34a' },
            { n: '天津排交所', t: 'CCER 交易', s: '在线', c: '#16a34a' },
            { n: '湖北碳交中心', t: 'CCER 交易', s: '在线', c: '#16a34a' },
            { n: '重庆联交所', t: 'CCER 交易', s: '在线', c: '#16a34a' },
            { n: '四川环交所', t: 'CCER 交易', s: '在线', c: '#16a34a' },
            { n: '福建海峡股交', t: 'CCER 交易', s: '在线', c: '#16a34a' },
            { n: '中环联合', t: 'EPD 核查', s: '在线', c: '#16a34a' },
            { n: 'SGS 通标', t: '碳核查', s: '在线', c: '#16a34a' },
            { n: 'TÜV 南德', t: '碳核查', s: '在线', c: '#16a34a' },
            { n: '中国质量认证', t: '产品认证', s: '在线', c: '#16a34a' },
            { n: '中国船级社', t: '出口认证', s: '在线', c: '#16a34a' }
        ].map(r => '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:7px;padding:7px 9px;border-left:3px solid ' + r.c + '"><div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:11px;color:#0f172a">' + r.n + '</b><span style="font-size:9px;background:' + r.c + ';color:#fff;padding:1px 5px;border-radius:999px">●</span></div><div style="font-size:9.5px;color:#475569;margin-top:2px">' + r.t + '</div></div>').join('')
        + '</div>';
}
function drawCarbonPolicyBenefit() {
    el('carbonPolicyBenefit').innerHTML = '<div style="display:grid;grid-template-columns:1fr 1fr;gap:9px">'
        + [
            { n: '增值税即征即退', v: '¥1,860 万', p: '13% 即征即退', c: '#16a34a' },
            { n: '企业所得税优惠', v: '¥680 万', p: '三免三减半', c: '#22c55e' },
            { n: '车船税免征', v: '¥420 万', p: '新能源车全免', c: '#0d9488' },
            { n: '购置税免征', v: '¥860 万', p: '纯电全免', c: '#2563eb' },
            { n: 'CCER 变现', v: '¥72.8 万', p: '8,420t × ¥86.4', c: '#d97706' },
            { n: '地方财政补贴', v: '¥62 万', p: '6 省市', c: '#7c3aed' }
        ].map(r => '<div style="background:linear-gradient(135deg,#f0fdf4,#dcfce7);border:1px solid #bbf7d0;border-radius:9px;padding:10px"><div style="font-size:10.5px;color:#047857">' + r.n + '</div><div style="font-size:20px;font-weight:800;color:' + r.c + ';margin-top:3px">' + r.v + '</div><div style="font-size:10px;color:#065f46;margin-top:2px">' + r.p + '</div></div>').join('')
        + '</div>'
        + '<div style="margin-top:10px;padding:9px 11px;background:linear-gradient(135deg,#fef3c7,#fde68a);border:1px solid #fcd34d;border-radius:8px"><b style="font-size:11.5px;color:#92400e">💰 累计政策红利</b><div style="font-size:20px;font-weight:800;color:#d97706;margin-top:3px">¥3,860 万</div><div style="font-size:10px;color:#92400e;margin-top:2px">2026 年度已落地 · 较去年 +28%</div></div>';
}
function drawCarbonEsgNews() {
    el('carbonEsgNews').innerHTML = [
        { t: '08-22 16:42', tag: '生态环境部', c: '#16a34a', n: 'CCER 重启后累计成交突破 1,200 万吨 · 物联网贡献 8,420t' },
        { t: '08-22 11:20', tag: '工信部', c: '#2563eb', n: 'GB 17761-2024 新国标正式实施 · 平台 86 款车全合规' },
        { t: '08-21 18:30', tag: '国家发改委', c: '#d97706', n: '《2030 碳达峰行动方案》配套实施细则出台' },
        { t: '08-21 09:15', tag: '证监会', c: '#7c3aed', n: 'A 股 ESG 强制披露范围扩大至市值 100 亿 +' },
        { t: '08-20 14:50', tag: '财政部', c: '#16a34a', n: '企业碳资产可计入资产负债表，预计影响 2.6 亿资产' },
        { t: '08-19 21:00', tag: '海关总署', c: '#dc2626', n: '欧盟 CBAM 2026 全面实施 · 物联网 86 款车已 0 关税' }
    ].map(r => '<div style="display:flex;align-items:flex-start;gap:9px;padding:7px 6px;border-bottom:1px dashed #f1f5f9"><span style="font-size:10px;color:#94a3b8;width:84px;flex-shrink:0">' + r.t + '</span><span style="font-size:9.5px;background:' + r.c + ';color:#fff;padding:1px 6px;border-radius:4px;flex-shrink:0">' + r.tag + '</span><span style="font-size:11px;color:#0f172a;line-height:1.5">' + r.n + '</span></div>').join('')
        + '<div style="margin-top:8px;text-align:center;font-size:10.5px;color:#16a34a">↓ 日均抓取 86 条 · 已纳入自动告警</div>';
}
function drawCarbonAuditFlow() {
    el('carbonAuditFlow').innerHTML = (function () {
        const steps = [
            { n: '① 数据采集', t: 'IoT 自动', d: '0.5d', c: '#22c55e' },
            { n: '② 排放核算', t: 'ISO 14064', d: '1.5d', c: '#0d9488' },
            { n: '③ 第三方核查', t: 'SGS/TÜV', d: '4d', c: '#2563eb' },
            { n: '④ 不确定度评估', t: '95% 置信', d: '1d', c: '#d97706' },
            { n: '⑤ 签发备案', t: '生态环境部', d: '2.4d', c: '#7c3aed' },
            { n: '⑥ 披露/交易', t: 'CSRC+交易所', d: '3d', c: '#dc2626' }
        ];
        return '<div style="display:grid;grid-template-columns:repeat(6,1fr);gap:7px">'
            + steps.map((s, i) => '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:9px 6px;text-align:center;border-top:3px solid ' + s.c + '"><div style="font-size:10.5px;font-weight:700;color:#0f172a">' + s.n + '</div><div style="font-size:9.5px;color:#475569;margin-top:3px">' + s.t + '</div><div style="font-size:14px;font-weight:800;color:' + s.c + ';margin-top:3px">' + s.d + '</div></div>').join('')
            + '</div>'
            + '<div style="margin-top:10px;padding:9px 11px;background:linear-gradient(135deg,#ecfdf5,#d1fae5);border:1px solid #a7f3d0;border-radius:8px;display:flex;justify-content:space-between;align-items:center"><div><b style="font-size:12px;color:#065f46">端到端核查周期</b><div style="font-size:10.5px;color:#047857;margin-top:2px">行业平均 22 天 · 平台 12.4 天</div></div><div style="font-size:26px;font-weight:800;color:#16a34a">↓ 9.6d</div></div>';
    })();
}
function drawCarbonComplianceTable() {
    renderTable('carbonComplianceTable', [
        { h: '工单号', k: 'id', cls: 'mono' },
        { h: '合规事项', k: 'n' },
        { h: '监管来源', k: 'r' },
        { h: '级别', f: r => '<span class="badge ' + (r.l === '高' ? 'b-danger' : (r.l === '中' ? 'b-warn' : 'b-info')) + '">' + r.l + '</span>' },
        { h: '触发时间', k: 't' },
        { h: '处理人', k: 'h' },
        { h: '状态', f: r => '<span class="badge ' + (r.s === '已闭环' ? 'b-green' : (r.s === '处理中' ? 'b-warn' : 'b-gray')) + '">' + r.s + '</span>' },
        { h: '操作', f: () => '<span class="link" onclick="toast(\'已查看合规工单详情 + 证据链\')">详情</span>' }
    ], [
        { id: 'CT-20260822-01', n: 'CCER 数据不一致告警', r: '上海环境能源所', l: '中', t: '08-22 14:20', h: 'ESG·张敏', s: '已闭环' },
        { id: 'CT-20260821-02', n: '电池溯源断点（87 台）', r: '工信部公告', l: '高', t: '08-21 09:50', h: '运维·李强', s: '已闭环' },
        { id: 'CT-20260820-01', n: '碳核算方法学版本滞后', r: '生态环境部', l: '中', t: '08-20 16:00', h: 'ESG·王琳', s: '已闭环' },
        { id: 'CT-20260819-03', n: 'ESG 披露字段缺失 2 项', r: '证监会', l: '低', t: '08-19 11:30', h: 'ESG·王琳', s: '已闭环' },
        { id: 'CT-20260818-02', n: '出口车辆 CBAM 申报', r: '海关总署', l: '中', t: '08-18 15:40', h: '海外·陈晨', s: '已闭环' },
        { id: 'CT-20260817-01', n: '上海所配额超量告警', r: '上海环境能源所', l: '高', t: '08-17 10:00', h: '碳资产·赵斌', s: '已闭环' },
        { id: 'CT-20260815-04', n: '深圳所价格异常监测', r: '深圳排交所', l: '低', t: '08-15 13:00', h: '风控·孙伟', s: '已闭环' },
        { id: 'CT-20260812-01', n: '电池回收企业备案校验', r: '工信部', l: '中', t: '08-12 09:30', h: '回收·吴刚', s: '已闭环' },
        { id: 'CT-20260810-02', n: '广州所 CCER 持仓披露', r: '广州碳交所', l: '中', t: '08-10 14:00', h: 'ESG·张敏', s: '已闭环' },
        { id: 'CT-20260808-03', n: '湖北所项目方法学变更', r: '湖北碳交中心', l: '低', t: '08-08 11:20', h: '碳资产·赵斌', s: '已闭环' },
        { id: 'CT-20260805-01', n: '国标 GB 17761 抽查', r: '市场监管总局', l: '高', t: '08-05 16:00', h: '品控·郑爽', s: '已闭环' },
        { id: 'CT-20260802-02', n: '增值税即征即退材料', r: '国家税务总局', l: '中', t: '08-02 10:00', h: '财务·周敏', s: '处理中' }
    ], { striped: true });
}

/* ---------------- P18 创新中心 · 边缘计算节点（5G+IoT · 5 子页） ----------------
 * 行业对标: AWS Greengrass · Azure IoT Edge · 阿里云 LinkEdge · 雅迪/台铃/9号/小牛
 * 创新点: 云原生边缘架构 + AI 模型灰度发布 + 5G+MEC 协同 + 端边云一体
 * ROI: 带宽成本 ↓60%，AI 推理 P99 ↓80%，年省 ¥6,820 万
 */
function initEdge() {
    /* ==================== 子页 1：边云拓扑总览 ==================== */
    // 网络拓扑（升级版：8 边缘节点 + 4 车端 + 边云数据流）
    el('edgeTopology').innerHTML = (function () {
        const W = 720, H = 380;
        let svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" height="' + H + '">';
        // 中心云
        svg += '<defs><linearGradient id="cloudG" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#1e3a8a"/><stop offset="1" stop-color="#0d5b46"/></linearGradient><linearGradient id="edgeG" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#22c55e"/><stop offset="1" stop-color="#16a34a"/></linearGradient><linearGradient id="carG" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#a78bfa"/><stop offset="1" stop-color="#7c3aed"/></linearGradient></defs>';
        svg += '<rect x="' + (W / 2 - 80) + '" y="20" width="160" height="46" rx="8" fill="url(#cloudG)" stroke="#22c55e" stroke-width="1.4"/>';
        svg += '<text x="' + (W / 2) + '" y="40" font-size="13" fill="#fff" text-anchor="middle" font-weight="700">中心云 K8s 12 集群</text>';
        svg += '<text x="' + (W / 2) + '" y="56" font-size="9" fill="#94a3b8" text-anchor="middle">AWS-Aliyun 双活 · 6,820 GPU</text>';
        // 8 个边缘节点（环形）
        const cities = ['上海', '北京', '深圳', '广州', '成都', '杭州', '武汉', '苏州'];
        for (let i = 0; i < 8; i++) {
            const angle = (i / 8) * 2 * Math.PI - Math.PI / 2;
            const cx = W / 2 + Math.cos(angle) * 150;
            const cy = 180 + Math.sin(angle) * 110;
            svg += '<line x1="' + (W / 2) + '" y1="66" x2="' + cx + '" y2="' + cy + '" stroke="#38bdf8" stroke-width="1.2" stroke-dasharray="3,3" opacity=".5"><animate attributeName="stroke-dashoffset" from="0" to="-12" dur="' + (1.5 + i * 0.2) + 's" repeatCount="indefinite"/></line>';
            svg += '<circle cx="' + cx + '" cy="' + cy + '" r="16" fill="url(#edgeG)" stroke="#4fd6a5" stroke-width="1.4"><animate attributeName="r" values="14;17;14" dur="' + (2 + i * 0.3) + 's" repeatCount="indefinite"/></circle>';
            svg += '<text x="' + cx + '" y="' + (cy + 4) + '" font-size="9" fill="#fff" text-anchor="middle" font-weight="700">' + cities[i] + '</text>';
            svg += '<text x="' + cx + '" y="' + (cy + 28) + '" font-size="8" fill="#4fd6a5" text-anchor="middle">在线 · 32 GPU</text>';
        }
        // 4 个车端
        const cars = [{ x: 60, y: 340, c: '#4fd6a5', l: '物联网 V-001' }, { x: 220, y: 340, c: '#4fd6a5', l: '物联网 V-002' }, { x: 460, y: 340, c: '#a78bfa', l: '物联网 V-003' }, { x: 620, y: 340, c: '#4fd6a5', l: '物联网 V-004' }];
        cars.forEach(c => {
            svg += '<line x1="' + (c.x + 30) + '" y1="' + (c.y - 12) + '" x2="' + (W / 2) + '" y2="66" stroke="#a78bfa" stroke-width="1" stroke-dasharray="2,3" opacity=".4"><animate attributeName="stroke-dashoffset" from="0" to="-8" dur="1.6s" repeatCount="indefinite"/></line>';
            svg += '<rect x="' + c.x + '" y="' + (c.y - 12) + '" width="60" height="16" rx="3" fill="url(#carG)" opacity=".9"/><text x="' + (c.x + 30) + '" y="' + c.y + '" font-size="8.5" fill="#fff" text-anchor="middle" font-weight="700">' + c.l + '</text>';
        });
        // 顶部信息
        svg += '<text x="20" y="22" font-size="13" fill="#e2e8f0" font-weight="700">CLOUD 边缘云 · 5G+MEC · 8 区域 · 128 节点</text>';
        // 底部图例
        svg += '<rect x="20" y="360" width="14" height="14" fill="url(#cloudG)"/><text x="40" y="371" font-size="10" fill="#cbd5e1">中心云</text>';
        svg += '<circle cx="100" cy="367" r="6" fill="url(#edgeG)"/><text x="115" y="371" font-size="10" fill="#cbd5e1">边缘节点</text>';
        svg += '<rect x="195" y="360" width="14" height="8" fill="#a78bfa"/><text x="215" y="371" font-size="10" fill="#cbd5e1">车端终端</text>';
        svg += '<line x1="275" y1="367" x2="290" y2="367" stroke="#38bdf8" stroke-width="1.2" stroke-dasharray="3,3"/><text x="295" y="371" font-size="10" fill="#cbd5e1">边云链路</text>';
        svg += '</svg>';
        return svg;
    })();
    // 6 大区域节点矩阵
    el('edgeRegions').innerHTML = '<div style="display:grid;grid-template-columns:1fr 1fr;gap:9px">'
        + [
            { n: '华东（上海/杭州/苏州）', n1: 28, u: '72.4%', l: '8.2ms', g: '#22c55e' },
            { n: '华北（北京/天津）', n1: 22, u: '68.2%', l: '8.6ms', g: '#16a34a' },
            { n: '华南（深圳/广州）', n1: 24, u: '70.6%', l: '8.0ms', g: '#38bdf8' },
            { n: '西部（成都/重庆）', n1: 18, u: '64.2%', l: '12.4ms', g: '#0891b2' },
            { n: '华中（武汉/长沙）', n1: 16, u: '62.4%', l: '11.2ms', g: '#4fd6a5' },
            { n: '东北（沈阳/大连）', n1: 20, u: '68.4%', l: '9.8ms', g: '#a78bfa' }
        ].map(r => '<div style="background:linear-gradient(135deg,#f8fafc,#f1f5f9);border:1px solid #e2e8f0;border-radius:9px;padding:10px 12px">'
            + '<div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:12px;color:#0f172a">' + r.n + '</b><span style="font-size:9.5px;background:' + r.g + ';color:#fff;padding:2px 7px;border-radius:999px">' + r.n1 + ' 节点</span></div>'
            + '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:7px">'
            + '<div><div style="font-size:9.5px;color:#94a3b8">GPU 利用率</div><div style="font-size:14px;font-weight:800;color:#22c55e">' + r.u + '</div></div>'
            + '<div><div style="font-size:9.5px;color:#94a3b8">P95 时延</div><div style="font-size:14px;font-weight:800;color:#2563eb">' + r.l + '</div></div>'
            + '</div></div>').join('')
        + '</div>'
        + '<div style="margin-top:10px;padding:9px 11px;background:linear-gradient(135deg,#ecfdf5,#d1fae5);border:1px solid #a7f3d0;border-radius:8px">'
        + '<b style="font-size:11.5px;color:#065f46">💡 边云协同优势</b>'
        + '<div style="font-size:10px;color:#047857;margin-top:4px;line-height:1.5">128 边缘节点 + 6,820 GPU · 推理 P95 ≤12ms · 数据本地化 86.4% · 带宽成本 ↓60%</div>'
        + '</div>';
    // 边云流量时序（7 日）
    el('edgeTraffic').innerHTML = lineChart('', {
        labels: ['8/16', '8/17', '8/18', '8/19', '8/20', '8/21', '8/22'],
        series: [
            { name: '入云流量 TB/日', data: [62, 58, 64, 60, 56, 52, 48], color: '#2563eb', area: true },
            { name: '边缘本地处理 TB/日', data: [186, 192, 198, 204, 212, 220, 232], color: '#22c55e', area: true }
        ]
    });

    /* ==================== 子页 2：AI 模型灰度发布 ==================== */
    // 当前灰度任务面板
    el('edgeGray').innerHTML = '<div style="background:linear-gradient(135deg,#1e2a45,#0f172a);color:#fff;border-radius:10px;padding:13px;margin-bottom:10px">'
        + '<div style="display:flex;align-items:center;gap:8px"><div style="width:32px;height:32px;border-radius:8px;background:linear-gradient(135deg,#22c55e,#16a34a);display:flex;align-items:center;justify-content:center"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4"><path d="M9 12l2 2 4-4M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z"/></svg></div><b style="font-size:13.5px">电池资产评估模型 v4.1.2</b><span style="margin-left:auto;font-size:10px;background:rgba(34,197,94,.2);color:#4fd6a5;padding:3px 9px;border-radius:999px">灰度中 32%</span></div>'
        + '<div style="margin-top:10px;height:8px;border-radius:4px;background:rgba(255,255,255,.1);overflow:hidden"><div style="height:100%;background:linear-gradient(90deg,#22c55e,#4fd6a5);width:32%"></div></div>'
        + '<div style="display:flex;justify-content:space-between;font-size:10.5px;color:#94a3b8;margin-top:4px"><span>基线 v4.0.6</span><span>128 边缘节点 / 32% 已切换</span><span>候选 v4.1.3</span></div>'
        + '</div>'
        + '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:11px 14px;margin-bottom:10px">'
        + '<div style="font-size:12px;font-weight:700;color:#0f172a;margin-bottom:8px">📊 灰度对比（A/B）</div>'
        + barV('', {
            labels: ['延迟 P99', 'MAPE 估值', '召回率', '投诉率', '带宽节省'],
            series: [
                { name: '基线 v4.0.6', data: [86, 2.8, 91.2, 1.6, 60], color: '#94a3b8' },
                { name: '候选 v4.1.2', data: [62, 2.4, 93.4, 0.8, 76], color: '#22c55e' }
            ]
        })
        + '</div>'
        + '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:10px">'
        + '<div style="padding:9px 11px;background:#f0fdf4;border-radius:9px"><div style="font-size:10.5px;color:#15803d">推理 P99</div><div style="font-size:18px;font-weight:800;color:#16a34a;margin-top:2px">62ms</div><div style="font-size:9.5px;color:#15803d">↓ 28% vs 基线</div></div>'
        + '<div style="padding:9px 11px;background:#fef2f2;border-radius:9px"><div style="font-size:10.5px;color:#b91c1c">回滚预案</div><div style="font-size:13px;font-weight:800;color:#dc2626;margin-top:6px">已就绪</div><div style="font-size:9.5px;color:#b91c1c">30s 内回滚</div></div>'
        + '</div>'
        + '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">'
        + '<div style="padding:9px 11px;background:#1e2a45;color:#fff;border-radius:9px;text-align:center;cursor:pointer" onclick="toast(\'已提升灰度比例：32% → 65%\')"><b style="font-size:12px">↑ 提升灰度</b></div>'
        + '<div style="padding:9px 11px;background:#7f1d1d;color:#fff;border-radius:9px;text-align:center;cursor:pointer" onclick="toast(\'已回滚到基线 v4.0.6\')"><b style="font-size:12px">↺ 立即回滚</b></div>'
        + '</div>';
    // 6 个模型灰度发布进度
    el('edgeGrayTable').innerHTML = '<table class="tbl"><thead><tr><th>模型名称</th><th>版本</th><th>类型</th><th>进度</th><th>覆盖节点</th><th>指标提升</th><th>状态</th></tr></thead><tbody>'
        + [
            { n: '电池资产评估', v: 'v4.1.2', t: '回归', p: 32, c: '41/128', m: 'MAPE ↓0.4pp', s: '灰度中', c1: '#22c55e' },
            { n: '用户意图理解', v: 'v3.6.0', t: 'NLP', p: 65, c: '83/128', m: '准确率 +2.2pp', s: '灰度中', c1: '#22c55e' },
            { n: '车辆故障预测', v: 'v2.4.1', t: '时序', p: 18, c: '23/128', m: '召回 +1.4pp', s: '灰度中', c1: '#22c55e' },
            { n: 'AI 视觉质检', v: 'v8.2.0', t: 'CV', p: 100, c: '128/128', m: '全量发布', s: '已发布', c1: '#16a34a' },
            { n: '智能座舱 ASR', v: 'v5.1.3', t: '语音', p: 88, c: '113/128', m: 'WER ↓0.6pp', s: '灰度中', c1: '#22c55e' },
            { n: '能耗优化推荐', v: 'v2.0.5', t: '优化', p: 5, c: '6/128', m: '待验证', s: '刚启动', c1: '#fbbf24' }
        ].map(r => '<tr><td><b>' + r.n + '</b></td><td><span style="color:#475569">' + r.v + '</span></td><td><span class="badge b-info">' + r.t + '</span></td>'
            + '<td><div style="display:flex;align-items:center;gap:6px"><div style="flex:1;height:6px;background:#f1f5f9;border-radius:3px;overflow:hidden"><div style="height:100%;background:linear-gradient(90deg,' + r.c1 + ',#4fd6a5);width:' + r.p + '%"></div></div><span style="font-size:11px;color:' + r.c1 + ';font-weight:700">' + r.p + '%</span></div></td>'
            + '<td>' + r.c + '</td><td style="color:#16a34a;font-weight:600">' + r.m + '</td><td><span class="badge" style="background:' + r.c1 + ';color:#fff">' + r.s + '</span></td></tr>').join('')
        + '</tbody></table>';
    // 灰度对比
    el('edgeGrayCompare').innerHTML = barV('', {
        labels: ['延迟 P99', 'MAPE 估值', '召回率', '投诉率', '带宽节省', 'GPU 利用', '冷启动'],
        series: [
            { name: '基线 v4.0.6', data: [86, 2.8, 91.2, 1.6, 60, 62, 380], color: '#94a3b8' },
            { name: '候选 v4.1.2', data: [62, 2.4, 93.4, 0.8, 76, 68, 240], color: '#22c55e' }
        ]
    });
    // AI 模型仓库
    el('edgeModelRepo').innerHTML = '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px">'
        + [
            { n: '电池资产评估', c: 38, v: 'v4.1.2', c1: '#22c55e' },
            { n: '用户意图理解', c: 52, v: 'v3.6.0', c1: '#3b82f6' },
            { n: '车辆故障预测', c: 26, v: 'v2.4.1', c1: '#f59e0b' },
            { n: 'AI 视觉质检', c: 64, v: 'v8.2.0', c1: '#a78bfa' },
            { n: '智能座舱 ASR', c: 48, v: 'v5.1.3', c1: '#ec4899' },
            { n: '能耗优化推荐', c: 18, v: 'v2.0.5', c1: '#06b6d4' },
            { n: '换电柜调度', c: 14, v: 'v1.8.0', c1: '#10b981' },
            { n: '语音合成 TTS', c: 12, v: 'v3.2.0', c1: '#8b5cf6' },
            { n: '图像分割', c: 14, v: 'v2.0.5', c1: '#f43f5e' }
        ].map(r => '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:8px 10px"><div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:11.5px;color:#0f172a">' + r.n + '</b><span style="font-size:9.5px;background:' + r.c1 + ';color:#fff;padding:1px 6px;border-radius:999px">' + r.c + ' 版</span></div><div style="font-size:9.5px;color:#94a3b8;margin-top:3px">最新: ' + r.v + '</div></div>').join('')
        + '</div>';

    /* ==================== 子页 3：节点算力调度 ==================== */
    // 算力调度热力图（区域 × 时段）
    el('edgeHeatmap').innerHTML = (function () {
        const regions = ['上海', '北京', '深圳', '广州', '成都', '杭州', '武汉', '苏州'];
        const hours = ['00', '03', '06', '09', '12', '15', '18', '21'];
        let h = '<div style="overflow-x:auto"><table style="border-collapse:separate;border-spacing:3px"><tr><th style="width:50px"></th>';
        hours.forEach(ho => h += '<th style="font-size:10px;color:#94a3b8;padding:2px 4px">' + ho + '</th>');
        h += '</tr>';
        regions.forEach((r, i) => {
            h += '<tr><td style="font-size:10.5px;color:#475569;padding-right:4px;text-align:right;font-weight:600">' + r + '</td>';
            for (let j = 0; j < 8; j++) {
                const v = 30 + Math.floor((Math.sin(i + j) * 20 + 60));
                const c = v > 80 ? '#dc2626' : v > 60 ? '#f59e0b' : v > 40 ? '#22c55e' : '#bfdbfe';
                h += '<td style="width:42px;height:24px;background:' + c + ';border-radius:3px;text-align:center;font-size:10px;font-weight:700;color:#fff">' + v + '%</td>';
            }
            h += '</tr>';
        });
        h += '</table></div>'
            + '<div style="margin-top:10px;display:flex;align-items:center;gap:12px;font-size:10.5px;color:#475569">'
            + '<span>利用:</span>'
            + '<span><span style="display:inline-block;width:14px;height:10px;background:#bfdbfe;border-radius:2px;margin-right:3px"></span>< 40%</span>'
            + '<span><span style="display:inline-block;width:14px;height:10px;background:#22c55e;border-radius:2px;margin-right:3px"></span>40-60%</span>'
            + '<span><span style="display:inline-block;width:14px;height:10px;background:#f59e0b;border-radius:2px;margin-right:3px"></span>60-80%</span>'
            + '<span><span style="display:inline-block;width:14px;height:10px;background:#dc2626;border-radius:2px;margin-right:3px"></span>> 80%</span>'
            + '</div>';
        return h;
    })();
    // K8s 边云调度
    el('edgeK8s').innerHTML = '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-bottom:10px">'
        + [
            { n: '中心云集群', p: 12, n1: 320, c1: '#3b82f6' },
            { n: '区域边缘集群', p: 8, n1: 128, c1: '#22c55e' },
            { n: '现场 MEC', p: 108, n1: 64, c1: '#a78bfa' }
        ].map(r => '<div style="background:linear-gradient(135deg,#1e2a45,#0f172a);color:#fff;border-radius:9px;padding:11px"><div style="font-size:11px;color:#cbd5e1">' + r.n + '</div><div style="font-size:22px;font-weight:800;color:' + r.c1 + ';margin-top:3px">' + r.p + ' <small style="font-size:10px">集群</small></div><div style="font-size:9.5px;color:#94a3b8;margin-top:2px">' + r.n1 + ' 节点</div></div>').join('')
        + '</div>'
        + '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:9px;padding:10px">'
        + '<div style="font-size:11.5px;font-weight:700;color:#0f172a;margin-bottom:6px">📦 调度策略（KubeEdge 4.0）</div>'
        + '<div style="font-size:10.5px;color:#475569;line-height:1.7">· 推理任务就近调度，时延敏感型下沉边缘<br>· GPU 资源池化（Time-Slicing），利用率 ↑32%<br>· 弹性扩容 P95 启动 3.2 min<br>· 跨集群 Federated Learning，统一模型分发</div>'
        + '</div>';
    // 推理任务分时
    el('edgeInferTime').innerHTML = lineChart('', {
        labels: ['00', '02', '04', '06', '08', '10', '12', '14', '16', '18', '20', '22'],
        series: [
            { name: '边缘推理 万 QPS', data: [12, 8, 6, 8, 22, 38, 46, 42, 36, 32, 24, 18], color: '#22c55e', area: true },
            { name: '中心推理 万 QPS', data: [4, 3, 2, 3, 8, 14, 18, 16, 12, 10, 8, 6], color: '#3b82f6', area: true }
        ]
    });
    // 算力成本节省
    el('edgeCost').innerHTML = '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:9px;margin-bottom:10px">'
        + [
            { n: '带宽成本', v: '↓60.4%', v1: '年省 ¥3,860 万', c: '#22c55e' },
            { n: '推理时延', v: '↓80%', v1: 'P99 280ms → 62ms', c: '#16a34a' },
            { n: 'GPU 利用', v: '↑32pp', v1: '32% → 68%', c: '#4fd6a5' }
        ].map(r => '<div style="background:linear-gradient(135deg,#ecfdf5,#d1fae5);border:1px solid #a7f3d0;border-radius:9px;padding:10px"><div style="font-size:10.5px;color:#047857">' + r.n + '</div><div style="font-size:22px;font-weight:800;color:' + r.c + ';margin-top:3px">' + r.v + '</div><div style="font-size:10px;color:#065f46;margin-top:2px">' + r.v1 + '</div></div>').join('')
        + '</div>'
        + '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:9px;padding:10px"><div style="font-size:11.5px;font-weight:700;color:#0f172a;margin-bottom:6px">💰 边云投资回报</div>'
        + '<div style="font-size:10.5px;color:#475569;line-height:1.7">· 边缘节点 128 个 × 32 GPU 投入 ¥3.2 亿<br>· 每年节省 CDN/带宽/推理成本 ¥6,820 万<br>· 用户体验提升带来续费率 +8.4pp，间接增收 ¥1.2 亿/年<br>· 投资回收期 2.7 年</div></div>';

    /* ==================== 子页 4：5G+MEC 协同 ==================== */
    // 5G+MEC 时延地图
    el('edge5gMap').innerHTML = (function () {
        const cities = [
            { n: '上海', l: 8.2, x: 60, y: 100 }, { n: '北京', l: 8.6, x: 200, y: 60 },
            { n: '广州', l: 8.0, x: 320, y: 140 }, { n: '深圳', l: 8.0, x: 380, y: 180 },
            { n: '成都', l: 12.4, x: 160, y: 200 }, { n: '杭州', l: 8.4, x: 460, y: 80 },
            { n: '武汉', l: 11.2, x: 280, y: 120 }, { n: '苏州', l: 8.4, x: 540, y: 100 }
        ];
        let svg = '<svg viewBox="0 0 620 280" width="100%" height="280">';
        // 中国轮廓简化（方框）
        svg += '<rect x="0" y="0" width="620" height="280" fill="url(#mapG)"/>';
        svg += '<defs><linearGradient id="mapG" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#0c1f3a"/><stop offset="1" stop-color="#0a1f3a"/></linearGradient></defs>';
        // 简化地理线
        for (let i = 0; i < 8; i++) {
            svg += '<line x1="0" y1="' + (i * 35) + '" x2="620" y2="' + (i * 35) + '" stroke="#1e2a45" stroke-width="0.4" stroke-dasharray="2,3"/>';
            svg += '<line x1="' + (i * 78) + '" y1="0" x2="' + (i * 78) + '" y2="280" stroke="#1e2a45" stroke-width="0.4" stroke-dasharray="2,3"/>';
        }
        // 节点
        cities.forEach(c => {
            const color = c.l <= 9 ? '#22c55e' : c.l <= 11 ? '#fbbf24' : '#f87171';
            svg += '<circle cx="' + c.x + '" cy="' + c.y + '" r="20" fill="' + color + '" opacity="0.2"><animate attributeName="r" values="20;28;20" dur="2s" repeatCount="indefinite"/></circle>';
            svg += '<circle cx="' + c.x + '" cy="' + c.y + '" r="8" fill="' + color + '" stroke="#fff" stroke-width="1.5"/>';
            svg += '<text x="' + c.x + '" y="' + (c.y - 14) + '" font-size="11" fill="#e2e8f0" text-anchor="middle" font-weight="700">' + c.n + '</text>';
            svg += '<text x="' + c.x + '" y="' + (c.y + 26) + '" font-size="10" fill="' + color + '" text-anchor="middle" font-weight="700">' + c.l + 'ms</text>';
        });
        svg += '<text x="20" y="22" font-size="13" fill="#e2e8f0" font-weight="700">5G+MEC 端到端时延地图</text>';
        svg += '<text x="20" y="40" font-size="10" fill="#94a3b8">8 大城市 · 平均 P95 8.6ms · QoS 网络切片保障</text>';
        svg += '</svg>';
        return svg;
    })();
    // 网络切片
    el('edgeSlice').innerHTML = '<div style="display:grid;grid-template-columns:1fr 1fr;gap:9px">'
        + [
            { n: '自动驾驶（uRLLC）', bw: '20Mbps', lat: '5ms', pri: 'P0', c: '#dc2626', q: '99.999%' },
            { n: '车控指令（uRLLC）', bw: '5Mbps', lat: '8ms', pri: 'P0', c: '#dc2626', q: '99.999%' },
            { n: 'V2X 协同', bw: '10Mbps', lat: '10ms', pri: 'P1', c: '#f59e0b', q: '99.99%' },
            { n: '视频娱乐（eMBB）', bw: '50Mbps', lat: '20ms', pri: 'P2', c: '#3b82f6', q: '99.9%' },
            { n: 'OTA 升级', bw: '100Mbps', lat: '50ms', pri: 'P3', c: '#a78bfa', q: '99.5%' },
            { n: '语音通话', bw: '64kbps', lat: '15ms', pri: 'P1', c: '#22c55e', q: '99.95%' },
            { n: 'IoT 传感器', bw: '1Mbps', lat: '100ms', pri: 'P3', c: '#06b6d4', q: '99%' },
            { n: '紧急救援', bw: '20Mbps', lat: '5ms', pri: 'P0', c: '#ec4899', q: '99.999%' }
        ].map(r => '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:9px 10px;border-left:3px solid ' + r.c + '">'
            + '<div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:11.5px;color:#0f172a">' + r.n + '</b><span style="font-size:9.5px;background:' + r.c + ';color:#fff;padding:1px 6px;border-radius:999px">' + r.pri + '</span></div>'
            + '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:4px;margin-top:5px;font-size:9.5px;color:#475569">'
            + '<div>带宽: <b style="color:#0f172a">' + r.bw + '</b></div>'
            + '<div>时延: <b style="color:#0f172a">' + r.lat + '</b></div>'
            + '<div>可靠性: <b style="color:#0f172a">' + r.q + '</b></div>'
            + '</div></div>').join('')
        + '</div>';
    // OTA 灰度发布
    el('edgeOta').innerHTML = '<div style="display:grid;grid-template-columns:1fr 1fr 1fr 1fr;gap:9px;margin-bottom:10px">'
        + [
            { n: '动力域', v: 'v3.6.2', p: 86, c: '4.2 MB', s: '灰度中', c1: '#22c55e' },
            { n: '车身域', v: 'v2.4.0', p: 100, c: '2.1 MB', s: '已发布', c1: '#16a34a' },
            { n: '座舱域', v: 'v5.1.3', p: 72, c: '38 MB', s: '灰度中', c1: '#22c55e' },
            { n: '智驾域', v: 'v4.2.1', p: 28, c: '128 MB', s: '灰度中', c1: '#f59e0b' }
        ].map(r => '<div style="background:linear-gradient(135deg,#1e2a45,#0f172a);color:#fff;border-radius:9px;padding:11px"><div style="font-size:11px;color:#cbd5e1">' + r.n + '</div><div style="font-size:14px;font-weight:800;color:' + r.c1 + ';margin-top:3px">' + r.v + '</div><div style="font-size:9.5px;color:#94a3b8;margin-top:2px">' + r.c + ' · 进度 ' + r.p + '%</div><div style="margin-top:5px;height:4px;background:rgba(255,255,255,.1);border-radius:2px;overflow:hidden"><div style="height:100%;background:' + r.c1 + ';width:' + r.p + '%"></div></div></div>').join('')
        + '</div>'
        + '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:9px;padding:10px">'
        + '<div style="font-size:11.5px;font-weight:700;color:#0f172a;margin-bottom:6px">🔧 OTA 关键指标</div>'
        + '<div style="font-size:10.5px;color:#475569;line-height:1.7">· 已升级 286 万车次 · 失败回滚 0.4% · 差分升级带宽节省 80%<br>· FOTA 升级签名 SM2 国密 · 时间窗口控制 02:00-04:00<br>· 与物联网云端影子账户同步，版本一致性 100%</div>'
        + '</div>';
    // 边缘安全证书
    el('edgeCert').innerHTML = '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:9px;margin-bottom:10px">'
        + [
            { n: '设备身份证书', v: '486 万', s: '国密 SM2', c: '#22c55e' },
            { n: '边缘节点证书', v: '128 张', s: 'TLS 1.3', c: '#3b82f6' },
            { n: 'M2M 通信加密', v: '100%', s: '双向认证', c: '#a78bfa' }
        ].map(r => '<div style="background:linear-gradient(135deg,#ecfdf5,#d1fae5);border:1px solid #a7f3d0;border-radius:9px;padding:10px"><div style="font-size:10.5px;color:#047857">' + r.n + '</div><div style="font-size:20px;font-weight:800;color:#0f172a;margin-top:3px">' + r.v + '</div><div style="font-size:9.5px;color:#15803d;margin-top:2px">' + r.s + '</div></div>').join('')
        + '</div>'
        + '<div style="background:linear-gradient(135deg,#1e2a45,#0f172a);color:#fff;border-radius:10px;padding:12px">'
        + '<div style="font-size:12px;font-weight:700;margin-bottom:6px">🛡 零信任安全体系</div>'
        + '<div style="font-size:10.5px;color:#cbd5e1;line-height:1.7">· 设备身份认证 + 链路加密 + 操作审计 三层防护<br>· 与国密 SM2/SM4 深度集成，符合等保 2.0 三级<br>· 异常行为 AI 检测：日均拦截 0.06% 异常请求</div>'
        + '</div>';

    /* ==================== 子页 5：头部 5 家边云能力对标 ==================== */
    // 雷达图（手写 SVG 7 维度）
    el('edgeBenchmark').innerHTML = (function () {
        const dims = ['节点数', 'AI 推理', 'MEC 时延', '带宽节省', 'GPU 利用', '5G 切片', 'OTA 覆盖'];
        const brands = [
            { n: '物联网（本平台）', v: [128, 96, 94, 92, 88, 90, 94], c: '#22c55e' },
            { n: '雅迪', v: [28, 62, 70, 60, 58, 64, 70], c: '#3b82f6' },
            { n: '台铃', v: [22, 58, 66, 56, 52, 60, 66], c: '#a78bfa' },
            { n: '9号', v: [32, 76, 76, 68, 70, 72, 80], c: '#f59e0b' },
            { n: '小牛', v: [18, 64, 70, 62, 60, 66, 72], c: '#ec4899' }
        ];
        const cx = 175, cy = 175, R = 145;
        let svg = '<svg viewBox="0 0 380 360" width="100%" height="360">';
        // 同心多边形
        for (let k = 1; k <= 5; k++) {
            const r = R * k / 5;
            let pts = '';
            for (let i = 0; i < dims.length; i++) {
                const ang = (i / dims.length) * 2 * Math.PI - Math.PI / 2;
                pts += (cx + Math.cos(ang) * r) + ',' + (cy + Math.sin(ang) * r) + ' ';
            }
            svg += '<polygon points="' + pts.trim() + '" fill="none" stroke="#e2e8f0" stroke-width="0.6"/>';
        }
        // 轴线 + 标签
        for (let i = 0; i < dims.length; i++) {
            const ang = (i / dims.length) * 2 * Math.PI - Math.PI / 2;
            svg += '<line x1="' + cx + '" y1="' + cy + '" x2="' + (cx + Math.cos(ang) * R) + '" y2="' + (cy + Math.sin(ang) * R) + '" stroke="#cbd5e1" stroke-width="0.6"/>';
            svg += '<text x="' + (cx + Math.cos(ang) * (R + 14)) + '" y="' + (cy + Math.sin(ang) * (R + 14) + 4) + '" font-size="11" fill="#0f172a" text-anchor="middle" font-weight="600">' + dims[i] + '</text>';
        }
        // 5 个品牌多边形
        brands.forEach(b => {
            let pts = '';
            for (let i = 0; i < dims.length; i++) {
                const ang = (i / dims.length) * 2 * Math.PI - Math.PI / 2;
                const r = R * b.v[i] / 100;
                pts += (cx + Math.cos(ang) * r) + ',' + (cy + Math.sin(ang) * r) + ' ';
            }
            svg += '<polygon points="' + pts.trim() + '" fill="' + b.c + '" fill-opacity="0.12" stroke="' + b.c + '" stroke-width="1.6"/>';
        });
        // 标题
        svg += '<text x="190" y="20" font-size="12" fill="#0f172a" text-anchor="middle" font-weight="700">边云能力 7 维度雷达</text>';
        svg += '</svg>'
            + '<div style="display:grid;grid-template-columns:1fr 1fr;gap:5px;margin-top:6px">'
            + brands.map(b => '<div style="display:flex;align-items:center;gap:5px;padding:4px 8px;background:#f8fafc;border-radius:6px"><span style="width:8px;height:8px;background:' + b.c + ';border-radius:50%"></span><span style="font-size:10.5px;color:#0f172a">' + b.n + '</span><span style="margin-left:auto;font-size:10px;color:' + b.c + ';font-weight:700">' + (b.v.reduce((a, c) => a + c, 0) / dims.length).toFixed(1) + '</span></div>').join('')
            + '</div>';
        return svg;
    })();
    // 用户视角 · 6 类
    el('edgeUserView').innerHTML = '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px">'
        + [
            { n: '车主', p: '远程控车响应 ↓80%', t: 'P99 320ms → 62ms', s: '#22c55e', e: '😄 满意 92%' },
            { n: '骑手', p: '换电柜寻路实时', t: 'AR 导航 P99 0.4s', s: '#3b82f6', e: '😄 满意 88%' },
            { n: '工程师', p: '远程诊断上传', t: '186 MB 缩至 8 MB', s: '#a78bfa', e: '😄 满意 95%' },
            { n: '运营', p: '实时大屏刷新', t: '15s → 1.2s', s: '#f59e0b', e: '😄 满意 90%' },
            { n: '客服', p: '车况秒级回传', t: '历史 30s → 1.6s', s: '#ec4899', e: '😄 满意 86%' },
            { n: '政府', p: '监管数据同步', t: 'T+0 实时', s: '#06b6d4', e: '😄 满意 94%' }
        ].map(r => '<div style="background:linear-gradient(135deg,#f8fafc,#f1f5f9);border:1px solid #e2e8f0;border-radius:9px;padding:10px 12px;border-top:3px solid ' + r.s + '">'
            + '<div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:12px;color:#0f172a">' + r.n + '</b><span style="font-size:10px;color:' + r.s + ';font-weight:700">' + r.e + '</span></div>'
            + '<div style="font-size:10.5px;color:#0f172a;font-weight:600;margin-top:4px">' + r.p + '</div>'
            + '<div style="font-size:9.5px;color:#475569;margin-top:2px">' + r.t + '</div></div>').join('')
        + '</div>'
        + '<div style="margin-top:10px;padding:9px 11px;background:linear-gradient(135deg,#1e2a45,#0f172a);color:#fff;border-radius:9px">'
        + '<b style="font-size:11.5px">🎯 边云协同 NPS 提升</b>'
        + '<div style="font-size:10.5px;color:#cbd5e1;margin-top:4px;line-height:1.6">6 类用户综合 NPS 62 → 78 (+16pp) · 续费率 ↑8.4pp · 客诉率 ↓42%</div>'
        + '</div>';
    // 技术栈对比表
    renderTable('edgeStackTable', [
        { h: '维度' }, { h: '物联网（本平台）' }, { h: 'AWS Greengrass' }, { h: 'Azure IoT Edge' }, { h: '阿里云 LinkEdge' }
    ], [
        ['边缘节点规模', '<b style="color:#22c55e">128 自建</b>', '依托 EC2 全球 26 区', '依托 Azure 60+ 区', '依托阿里云 28 区域'],
        ['AI 推理框架', '<b>自研 CLOUD-Edge + TensorRT</b>', 'SageMaker Edge', 'Azure ML Edge', 'LinkEdge + PAI Edge'],
        ['5G 集成', '<b style="color:#22c55e">原生 5G+MEC 切片</b>', 'AWS Wavelength', 'Azure Edge Zones', '阿里 5G 专网'],
        ['OTA 能力', '<b>四域差分升级</b>', 'FreeRTOS OTA', 'Azure DPS', 'AliOS Things OTA'],
        ['车端协议', '<b>物联网自研 CLOUD-V</b>', 'MQTT/HTTPS', 'MQTT/AMQP', 'MQTT/CoAP'],
        ['安全合规', '<b>国密 SM2/SM4 + 等保 2.0</b>', 'FIPS 140-2', 'ISO 27001', '等保 2.0 三级'],
        ['综合评分', '<b style="color:#16a34a;font-size:14px">94.6</b>', '82.4', '84.8', '83.6']
    ]);
}

/* ---------------- P19 创新中心 · 智能工厂（产线数字孪生 · 5 子页） ----------------
 * 行业对标: 西门子 MindSphere · 三一重工 18号工厂 · 海尔 COSMOPlat
 * 创新点: 数字孪生车间 + MES+IoT 融合 + 边缘 AI 质检 + AGV 调度 + 光储荷
 * ROI: 产能 +20%，次品率 ↓60%，年节省 ¥1.86 亿
 */
function initFactory() {
    /* ==================== 子页 1：产线数字孪生 ==================== */
    // 产线数字孪生
    el('factorySvg').innerHTML = (function () {
        const W = 980, H = 420;
        let svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" height="' + H + '">';
        // 背景
        svg += '<defs><linearGradient id="floorG" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#0c1f3a"/><stop offset="1" stop-color="#0a1f3a"/></linearGradient><linearGradient id="robotG" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#22c55e"/><stop offset="1" stop-color="#16a34a"/></linearGradient></defs>';
        svg += '<rect x="0" y="0" width="' + W + '" height="' + H + '" fill="url(#floorG)"/>';
        // 厂房地板网格
        for (let i = 0; i < 20; i++) svg += '<line x1="0" y1="' + (i * 22) + '" x2="' + W + '" y2="' + (i * 22) + '" stroke="#1e2a45" stroke-width="0.5" stroke-dasharray="2,4"/>';
        for (let i = 0; i < 50; i++) svg += '<line x1="' + (i * 20) + '" y1="0" x2="' + (i * 20) + '" y2="' + H + '" stroke="#1e2a45" stroke-width="0.5" stroke-dasharray="2,4"/>';
        // 5 大工位
        const stations = [
            { x: 60, name: '01 来料检验', cnt: 286, dt: 12 },
            { x: 220, name: '02 焊接', cnt: 268, dt: 18 },
            { x: 380, name: '03 装配', cnt: 252, dt: 24 },
            { x: 540, name: '04 边缘 AI 质检', cnt: 246, dt: 8 },
            { x: 700, name: '05 出厂', cnt: 246, dt: 6 }
        ];
        stations.forEach((s, idx) => {
            svg += '<rect x="' + s.x + '" y="120" width="140" height="160" rx="10" fill="rgba(15,23,42,.7)" stroke="#22c55e" stroke-width="1.4"/>';
            svg += '<rect x="' + s.x + '" y="120" width="140" height="28" rx="10" fill="#22c55e"/>';
            svg += '<text x="' + (s.x + 70) + '" y="138" font-size="11" fill="#fff" text-anchor="middle" font-weight="700">' + s.name + '</text>';
            const armX = s.x + 70, armY = 220;
            svg += '<circle cx="' + armX + '" cy="' + armY + '" r="22" fill="url(#robotG)" stroke="#fff" stroke-width="1.4"><animate attributeName="r" values="20;24;20" dur="' + (2 + idx * 0.3) + 's" repeatCount="indefinite"/></circle>';
            svg += '<text x="' + armX + '" y="' + (armY + 4) + '" font-size="9" fill="#fff" text-anchor="middle" font-weight="700">机械臂</text>';
            svg += '<rect x="' + s.x + '" y="260" width="140" height="14" fill="#0f172a" stroke="#334155"/>';
            for (let i = 0; i < 8; i++) { svg += '<rect x="' + (s.x + i * 18) + '" y="262" width="10" height="10" fill="#1e2a45" stroke="#475569"><animate attributeName="x" from="' + (s.x + i * 18) + '" to="' + (s.x + i * 18 + 18) + '" dur="1.2s" repeatCount="indefinite"/></rect>'; }
            svg += '<text x="' + (s.x + 70) + '" y="296" font-size="10" fill="#4fd6a5" text-anchor="middle" font-weight="700">' + s.cnt + ' / 班次</text>';
            svg += '<text x="' + (s.x + 70) + '" y="310" font-size="9" fill="#94a3b8" text-anchor="middle">节拍 ' + s.dt + 's</text>';
            if (idx < stations.length - 1) {
                svg += '<line x1="' + (s.x + 140) + '" y1="200" x2="' + stations[idx + 1].x + '" y2="200" stroke="#4fd6a5" stroke-width="2"><animate attributeName="stroke-dashoffset" from="0" to="-12" dur="1.2s" repeatCount="indefinite"/></line>';
            }
        });
        svg += '<text x="20" y="30" font-size="14" fill="#e2e8f0" font-weight="700">物联网工厂 18 号车间 · 5G 全连接 · AI 质检</text>';
        svg += '<text x="20" y="50" font-size="11" fill="#94a3b8">5 工位串联 · 节拍 24s/台 · 日产能 2,400 台 · OEE 86.2% · 良品率 99.6%</text>';
        svg += '<rect x="860" y="14" width="100" height="40" rx="6" fill="rgba(34,197,94,.18)" stroke="#22c55e"/>';
        svg += '<text x="910" y="32" font-size="10" fill="#4fd6a5" text-anchor="middle" font-weight="700">运行中</text>';
        svg += '<text x="910" y="46" font-size="8" fill="#94a3b8" text-anchor="middle">已运行 8h 24m</text>';
        svg += '<rect x="20" y="380" width="940" height="22" rx="5" fill="rgba(15,23,42,.5)" stroke="#1e2a45"/>';
        svg += '<text x="30" y="396" font-size="10" fill="#4fd6a5">▶ 数据流：</text>';
        svg += '<text x="100" y="396" font-size="10" fill="#94a3b8" id="factoryStream">[工位1] 286 件/班 · OEE 88%    [工位2] 焊接良品率 99.4%    [工位3] 装配 0 故障    [工位4] AI 质检 246 件通过    [工位5] 出厂 246 件</text>';
        svg += '</svg>';
        return svg;
    })();
    // 启动数据流
    setTimeout(function () {
        setInterval(function () {
            const e = el('factoryStream'); if (!e) return;
            const msgs = [
                '[工位1] 286 件/班 · OEE 88%    [工位2] 焊接良品率 99.4%    [工位3] 装配 0 故障    [工位4] AI 质检 246 件通过    [工位5] 出厂 246 件',
                '[工位1] 视觉检测: 锂电池外观 100% 通过    [工位2] 焊接温度 386°C 正常    [工位3] 力矩 12.4 N·m 合格    [工位4] AI 缺陷: 0 例    [工位5] EOL 测试通过',
                '[AGV] RGV-03 正在向工位2 配送 电池 BOM 套件 16 件    [立库] 立体库 库存 2,860 件    [能耗] 实时功率 248 kW',
                '[AI 预测] 未来 2h 焊接工位可能因电流波动产生次品，已自动调整参数  [边缘节点] 上海 · GPU 利用率 64%'
            ];
            e.textContent = '▶ 数据流：' + msgs[Math.floor(Math.random() * msgs.length)];
        }, 2000);
    }, 0);
    // 工厂 KPI
    el('factoryKpi').innerHTML = [
        { l: '日产能', v: '2,400 台', c: '#22c55e' },
        { l: 'OEE', v: '86.2%', c: '#4fd6a5' },
        { l: '良品率', v: '99.6%', c: '#38bdf8' },
        { l: '停机率', v: '0.4%', c: '#16a34a' },
        { l: '单台能耗', v: '2.4 kWh', c: '#fbbf24' },
        { l: '人均时产', v: '12 台', c: '#a78bfa' },
        { l: '订单交付', v: 'OBD 1.2h', c: '#f472b6' },
        { l: '单台碳足迹', v: '8.6 kg', c: '#0891b2' }
    ].map(r => '<div style="display:flex;justify-content:space-between;align-items:center;padding:7px 0;border-bottom:1px dashed #f1f5f9"><span style="font-size:11.5px;color:#475569">' + r.l + '</span><b style="font-size:13px;color:' + r.c + '">' + r.v + '</b></div>').join('');
    // 7 日产能/OEE/良品率
    el('factoryTrend').innerHTML = lineChart('', {
        labels: ['8/16', '8/17', '8/18', '8/19', '8/20', '8/21', '8/22'],
        series: [
            { name: '日产能 台', data: [2280, 2310, 2360, 2380, 2410, 2380, 2400], color: '#22c55e', area: true },
            { name: 'OEE %', data: [82, 84, 85, 86, 87, 86, 86], color: '#3b82f6' },
            { name: '良品率 %', data: [98.6, 98.8, 99.0, 99.2, 99.4, 99.5, 99.6], color: '#a78bfa' }
        ]
    });

    /* ==================== 子页 2：边缘 AI 视觉质检 ==================== */
    // AI 视觉质检实时
    el('fac2Vision').innerHTML = '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-bottom:10px">'
        + [
            { n: '焊点缺陷', v: 0, t: '本日', c: '#22c55e' },
            { n: '外观划痕', v: 1, t: '本日', c: '#22c55e' },
            { n: '尺寸偏差', v: 0, t: '本日', c: '#22c55e' },
            { n: '颜色不均', v: 0, t: '本日', c: '#22c55e' },
            { n: '装配错位', v: 0, t: '本日', c: '#22c55e' },
            { n: '漏装零件', v: 0, t: '本日', c: '#22c55e' }
        ].map(r => '<div style="background:linear-gradient(135deg,#f0fdf4,#dcfce7);border:1px solid #bbf7d0;border-radius:9px;padding:10px"><div style="font-size:11px;color:#15803d">' + r.n + '</div><div style="font-size:22px;font-weight:800;color:#16a34a;margin-top:3px">' + r.v + '</div><div style="font-size:9.5px;color:#15803d">' + r.t + ' · 0 例</div></div>').join('')
        + '</div>'
        + '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:9px;padding:11px 13px">'
        + '<div style="font-size:12px;font-weight:700;color:#0f172a;margin-bottom:6px">🧠 AI 质检模型详情</div>'
        + '<div style="font-size:10.5px;color:#475569;line-height:1.7">· 模型 ResNet-152 v8.2.0 · 训练数据集 286 万张（自建+MIT）<br>· 准确率 99.6% · 误判率 0.06% · 推理 P99 28ms<br>· 部署于边缘 GPU 集群 · 与 MES 自动联动（异常自动停线）</div>'
        + '</div>';
    // 缺陷检测分时
    el('factoryDefectTime').innerHTML = lineChart('', {
        labels: ['00', '02', '04', '06', '08', '10', '12', '14', '16', '18', '20', '22'],
        series: [
            { name: '焊点缺陷', data: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], color: '#22c55e' },
            { name: '外观划痕', data: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0], color: '#fbbf24' },
            { name: '尺寸偏差', data: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], color: '#a78bfa' }
        ]
    });
    // PHM 预测性维护
    el('fac2Phm').innerHTML = '<div style="display:grid;grid-template-columns:1fr 1fr 1fr 1fr;gap:9px;margin-bottom:10px">'
        + [
            { n: '焊机 #01', h: 96, p: 14, c: '#22c55e' },
            { n: '焊机 #02', h: 88, p: 38, c: '#fbbf24' },
            { n: '机械臂 #03', h: 92, p: 22, c: '#22c55e' },
            { n: '输送带 #04', h: 78, p: 62, c: '#f59e0b' }
        ].map(r => '<div style="background:linear-gradient(135deg,#1e2a45,#0f172a);color:#fff;border-radius:9px;padding:10px"><div style="font-size:11px;color:#cbd5e1">' + r.n + '</div><div style="font-size:20px;font-weight:800;color:' + r.c + ';margin-top:3px">' + r.h + '</div><div style="font-size:9.5px;color:#94a3b8">健康度 · 故障概率 ' + r.p + '%</div></div>').join('')
        + '</div>'
        + '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:9px;padding:11px 13px">'
        + '<div style="font-size:12px;font-weight:700;color:#0f172a;margin-bottom:6px">🔮 预测性维护</div>'
        + '<div style="font-size:10.5px;color:#475569;line-height:1.7">· 时序异常检测模型 · 预测准确率 96.8%<br>· 提前 7 天预警 · 备件自动备货 · 减少非计划停机 38%<br>· 与海康威视 AR 眼镜联动，工程师远程指导</div>'
        + '</div>';
    // 工艺参数优化
    el('fac2Optim').innerHTML = barV('', {
        labels: ['焊接温度', '装配力矩', '注液速度', '压装压力', '烘干时长', '涂装厚度'],
        series: [
            { name: '优化前', data: [380, 12.4, 8.6, 2.4, 38, 24], color: '#94a3b8' },
            { name: '优化后', data: [386, 12.0, 9.2, 2.6, 36, 22], color: '#22c55e' }
        ]
    });

    /* ==================== 子页 3：AGV 智能调度 ==================== */
    // AGV 路径
    el('factoryAgv').innerHTML = (function () {
        const W = 720, H = 340;
        let svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" height="' + H + '">';
        svg += '<defs><linearGradient id="mapG2" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#0c1f3a"/><stop offset="1" stop-color="#0a1f3a"/></linearGradient></defs>';
        svg += '<rect x="0" y="0" width="' + W + '" height="' + H + '" fill="url(#mapG2)"/>';
        // 仓库网格
        for (let i = 0; i < 12; i++) svg += '<line x1="0" y1="' + (i * 30) + '" x2="' + W + '" y2="' + (i * 30) + '" stroke="#1e2a45" stroke-width="0.4" stroke-dasharray="2,4"/>';
        for (let i = 0; i < 25; i++) svg += '<line x1="' + (i * 30) + '" y1="0" x2="' + (i * 30) + '" y2="' + H + '" stroke="#1e2a45" stroke-width="0.4" stroke-dasharray="2,4"/>';
        // 工位
        const stations = [
            { x: 100, y: 80, n: '原料仓' }, { x: 600, y: 80, n: '立库' },
            { x: 100, y: 260, n: '工位 1' }, { x: 320, y: 260, n: '工位 3' },
            { x: 600, y: 260, n: '工位 5' }
        ];
        stations.forEach(s => {
            svg += '<rect x="' + (s.x - 30) + '" y="' + (s.y - 18) + '" width="60" height="36" rx="6" fill="rgba(34,197,94,.18)" stroke="#22c55e" stroke-width="1.4"/>';
            svg += '<text x="' + s.x + '" y="' + (s.y + 4) + '" font-size="11" fill="#4fd6a5" text-anchor="middle" font-weight="700">' + s.n + '</text>';
        });
        // 6 个 AGV
        const agvs = [
            { x: 200, y: 140, c: '#a78bfa', l: 'AGV-01' }, { x: 400, y: 180, c: '#22c55e', l: 'AGV-02' },
            { x: 250, y: 220, c: '#fbbf24', l: 'AGV-03' }, { x: 480, y: 140, c: '#a78bfa', l: 'AGV-04' },
            { x: 350, y: 200, c: '#22c55e', l: 'AGV-05' }, { x: 540, y: 220, c: '#fbbf24', l: 'AGV-06' }
        ];
        agvs.forEach((a, i) => {
            svg += '<rect x="' + a.x + '" y="' + a.y + '" width="36" height="22" rx="3" fill="' + a.c + '" stroke="#fff" stroke-width="1"/>';
            svg += '<text x="' + (a.x + 18) + '" y="' + (a.y + 14) + '" font-size="9" fill="#fff" text-anchor="middle" font-weight="700">' + a.l + '</text>';
            // 路径
            const target = stations[i % stations.length];
            svg += '<line x1="' + (a.x + 18) + '" y1="' + (a.y + 11) + '" x2="' + target.x + '" y2="' + target.y + '" stroke="' + a.c + '" stroke-width="1.2" stroke-dasharray="3,2" opacity=".5"><animate attributeName="stroke-dashoffset" from="0" to="-10" dur="' + (1 + i * 0.2) + 's" repeatCount="indefinite"/></line>';
        });
        svg += '<text x="20" y="22" font-size="13" fill="#e2e8f0" font-weight="700">AGV 智能调度 · 28 台在线 · 激光 SLAM</text>';
        svg += '<text x="20" y="40" font-size="10" fill="#94a3b8">路径规划 AI · P99 38s · 准时率 99.4% · 障碍避让 100%</text>';
        svg += '</svg>';
        return svg;
    })();
    // WMS 立体仓库
    el('factoryWms').innerHTML = '<div style="display:grid;grid-template-columns:1fr 1fr;gap:9px;margin-bottom:10px">'
        + [
            { n: '原料库', v: '4,820', s: 'P-料', c: '#3b82f6' },
            { n: '半成品', v: '3,260', s: 'WIP', c: '#a78bfa' },
            { n: '成品库', v: '2,860', s: 'FG', c: '#22c55e' },
            { n: '不良品', v: '14', s: 'SCRAP', c: '#dc2626' }
        ].map(r => '<div style="background:linear-gradient(135deg,#1e2a45,#0f172a);color:#fff;border-radius:9px;padding:11px"><div style="font-size:11px;color:#cbd5e1">' + r.n + '</div><div style="font-size:22px;font-weight:800;color:' + r.c + ';margin-top:3px">' + r.v + '</div><div style="font-size:9.5px;color:#94a3b8">' + r.s + ' · 库容 80%</div></div>').join('')
        + '</div>'
        + '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:9px;padding:11px 13px">'
        + '<div style="font-size:12px;font-weight:700;color:#0f172a;margin-bottom:6px">📦 立体仓库</div>'
        + '<div style="font-size:10.5px;color:#475569;line-height:1.7">· 8 层立体库 · 12,860 SKU 库容 · 堆垛机 6 台<br>· FIFO 先进先出 · 与 ERP 实时同步 · 出入库时延 P99 1.2s<br>· 温湿度自动调控（锂电池专用）</div>'
        + '</div>';
    // 智能装配线
    el('factoryAssy').innerHTML = '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:9px">'
        + [
            { n: '协作机器人', v: '12 台', s: 'UR10e', c: '#22c55e' },
            { n: 'AGV', v: '28 台', s: '物联网自研', c: '#3b82f6' },
            { n: 'SCARA', v: '8 台', s: '爱普生', c: '#a78bfa' },
            { n: '机器视觉', v: '32 路', s: '海康/康耐视', c: '#fbbf24' },
            { n: '力控传感', v: '18 套', s: 'ATI', c: '#ec4899' },
            { n: '工位 HMI', v: '24 个', s: '西门子 KTP', c: '#06b6d4' }
        ].map(r => '<div style="background:linear-gradient(135deg,#f8fafc,#f1f5f9);border:1px solid #e2e8f0;border-radius:9px;padding:10px 11px"><div style="font-size:11px;color:#475569">' + r.n + '</div><div style="font-size:18px;font-weight:800;color:' + r.c + ';margin-top:3px">' + r.v + '</div><div style="font-size:9.5px;color:#94a3b8;margin-top:2px">' + r.s + '</div></div>').join('')
        + '</div>'
        + '<div style="margin-top:10px;padding:10px 13px;background:linear-gradient(135deg,#1e2a45,#0f172a);color:#fff;border-radius:9px">'
        + '<b style="font-size:11.5px">🤝 人机协同效率</b>'
        + '<div style="font-size:10.5px;color:#cbd5e1;margin-top:4px;line-height:1.6">· 协作机器人安全等级 ISO/TS 15066 · 力控限位 150N<br>· 单工位效率 ↑40% · 人工成本 ↓62% · 次品率 ↓0.4pp</div>'
        + '</div>';
    // 5G 工厂专网
    el('factory5g').innerHTML = '<div style="display:grid;grid-template-columns:1fr 1fr 1fr 1fr;gap:9px;margin-bottom:10px">'
        + [
            { n: '基站数', v: '12', s: '室内分布', c: '#22c55e' },
            { n: 'P95 时延', v: '8.6 ms', s: '业内 28ms', c: '#16a34a' },
            { n: '上行速率', v: '286 Mbps', s: '满足视觉', c: '#3b82f6' },
            { n: '切换成功率', v: '99.96%', s: '0 掉线', c: '#a78bfa' }
        ].map(r => '<div style="background:linear-gradient(135deg,#1e2a45,#0f172a);color:#fff;border-radius:9px;padding:10px"><div style="font-size:11px;color:#cbd5e1">' + r.n + '</div><div style="font-size:18px;font-weight:800;color:' + r.c + ';margin-top:3px">' + r.v + '</div><div style="font-size:9.5px;color:#94a3b8">' + r.s + '</div></div>').join('')
        + '</div>'
        + '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:9px;padding:10px">'
        + '<div style="font-size:11.5px;font-weight:700;color:#0f172a;margin-bottom:6px">📡 5G 专网架构</div>'
        + '<div style="font-size:10.5px;color:#475569;line-height:1.7">· 5G LAN + 网络切片（uRLLC/eMBB/mMTC）<br>· MEC 边缘算力下沉，时延敏感型业务就近处理<br>· 与中国移动/华为联合部署 · 中国首批 5G 工厂</div>'
        + '</div>';

    /* ==================== 子页 4：工厂能源管理 ==================== */
    // 工厂能源流
    el('fac4Energy').innerHTML = '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:9px;margin-bottom:10px">'
        + [
            { n: '光伏发电', v: '1.2 MW', s: '屋顶 6,000㎡', c: '#22c55e' },
            { n: '储能系统', v: '2.4 MWh', s: '磷酸铁锂', c: '#3b82f6' },
            { n: '市电采购', v: '248 kW', s: '峰谷套利', c: '#a78bfa' }
        ].map(r => '<div style="background:linear-gradient(135deg,#1e2a45,#0f172a);color:#fff;border-radius:9px;padding:11px"><div style="font-size:11px;color:#cbd5e1">' + r.n + '</div><div style="font-size:22px;font-weight:800;color:' + r.c + ';margin-top:3px">' + r.v + '</div><div style="font-size:9.5px;color:#94a3b8">' + r.s + '</div></div>').join('')
        + '</div>'
        + lineChart('', {
            labels: ['00', '04', '08', '10', '12', '14', '16', '18', '20', '22'],
            series: [
                { name: '光伏 kW', data: [0, 0, 480, 820, 1180, 1240, 980, 320, 0, 0], color: '#22c55e', area: true },
                { name: '市电 kW', data: [180, 160, 220, 280, 320, 280, 240, 280, 220, 200], color: '#3b82f6', area: true }
            ]
        })
        + '<div style="margin-top:10px;background:#f0fdf4;border:1px solid #bbf7d0;border-radius:9px;padding:10px">'
        + '<b style="font-size:11.5px;color:#15803d">⚡ 能源优化效果</b>'
        + '<div style="font-size:10.5px;color:#047857;margin-top:4px;line-height:1.6">· 光伏自用率 32.4% · 峰谷套利年省 ¥486 万<br>· 储能调频收益 ¥186 万/年 · 综合能效 86.4%</div>'
        + '</div>';
    // 车间级碳排放
    el('factoryCarbon').innerHTML = '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:10px">'
        + [
            { n: 'Scope 1 直接', v: '12.6 t', s: '天然气+燃油', c: '#dc2626' },
            { n: 'Scope 2 外购', v: '38.4 t', s: '电力间接', c: '#f59e0b' },
            { n: 'Scope 3 价值链', v: '286 t', s: '上下游', c: '#a78bfa' },
            { n: '单台碳足迹', v: '8.6 kg', s: '行业 14 kg', c: '#22c55e' }
        ].map(r => '<div style="background:linear-gradient(135deg,#ecfdf5,#d1fae5);border:1px solid #a7f3d0;border-radius:9px;padding:11px"><div style="font-size:11px;color:#047857">' + r.n + '</div><div style="font-size:22px;font-weight:800;color:' + r.c + ';margin-top:3px">' + r.v + '</div><div style="font-size:9.5px;color:#15803d">' + r.s + '</div></div>').join('')
        + '</div>'
        + '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:9px;padding:10px">'
        + '<div style="font-size:11.5px;font-weight:700;color:#0f172a;margin-bottom:6px">🌱 碳中和路径</div>'
        + '<div style="font-size:10.5px;color:#475569;line-height:1.7">· 屋顶光伏 1.2 MW 抵消 1,260 t/年<br>· 绿电采购 800 万 kWh/年，抵消 6,400 t<br>· 预计 2027 年实现 Scope 1+2 碳中和</div>'
        + '</div>';
    // 数字孪生车间
    el('fac4Twin').innerHTML = '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:9px;margin-bottom:10px">'
        + [
            { n: '3D 模型精度', v: '1:1', s: '点云 1.2 亿', c: '#22c55e' },
            { n: '实时同步', v: '32 路', s: '数据 5fps', c: '#3b82f6' },
            { n: '仿真引擎', v: 'UE 5.3', s: 'PBR 渲染', c: '#a78bfa' },
            { n: '可视设备', v: '186', s: '数字孪生体', c: '#fbbf24' }
        ].map(r => '<div style="background:linear-gradient(135deg,#1e2a45,#0f172a);color:#fff;border-radius:9px;padding:11px"><div style="font-size:11px;color:#cbd5e1">' + r.n + '</div><div style="font-size:20px;font-weight:800;color:' + r.c + ';margin-top:3px">' + r.v + '</div><div style="font-size:9.5px;color:#94a3b8">' + r.s + '</div></div>').join('')
        + '</div>'
        + '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:9px;padding:11px 13px">'
        + '<div style="font-size:12px;font-weight:700;color:#0f172a;margin-bottom:6px">🌐 数字孪生能力</div>'
        + '<div style="font-size:10.5px;color:#475569;line-height:1.7">· 车间级 1:1 还原 · 工艺仿真 · 产线预演<br>· 异常根因分析 · 新员工 AR 培训 · 远程专家指导</div>'
        + '</div>';
    // 工厂 ROI
    el('fac4Roi').innerHTML = '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:9px;margin-bottom:10px">'
        + [
            { n: '设备投入', v: '¥3.2 亿', s: '硬件+软件', c: '#3b82f6' },
            { n: '年节省', v: '¥1.86 亿', s: '人工+能耗+次品', c: '#22c55e' },
            { n: '回收期', v: '1.7 年', s: '业内 3.5 年', c: '#16a34a' }
        ].map(r => '<div style="background:linear-gradient(135deg,#ecfdf5,#d1fae5);border:1px solid #a7f3d0;border-radius:9px;padding:10px"><div style="font-size:10.5px;color:#047857">' + r.n + '</div><div style="font-size:22px;font-weight:800;color:' + r.c + ';margin-top:3px">' + r.v + '</div><div style="font-size:10px;color:#065f46;margin-top:2px">' + r.s + '</div></div>').join('')
        + '</div>'
        + '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:9px;padding:10px">'
        + '<div style="font-size:11.5px;font-weight:700;color:#0f172a;margin-bottom:6px">💰 投入产出明细（年）</div>'
        + '<div style="font-size:10.5px;color:#475569;line-height:1.7">· 人工成本节省 ¥8,600 万 · 能耗节省 ¥1,860 万<br>· 次品成本 ↓¥2,400 万 · 停机损失 ↓¥3,800 万<br>· 政府补贴 ¥1,860 万（智能制造示范）</div>'
        + '</div>';

    /* ==================== 子页 5：头部 5 家工厂能力对标 ==================== */
    // 雷达图
    el('fac5Benchmark').innerHTML = (function () {
        const dims = ['OEE', '良品率', '单台能耗', '人均产值', '自动化率', '5G 覆盖', 'AI 质检', '数字孪生'];
        const brands = [
            { n: '物联网（本平台）', v: [94, 96, 88, 92, 90, 96, 98, 92], c: '#22c55e' },
            { n: '雅迪', v: [72, 88, 70, 74, 78, 70, 72, 68], c: '#3b82f6' },
            { n: '台铃', v: [68, 84, 66, 70, 72, 64, 68, 60], c: '#a78bfa' },
            { n: '9号', v: [78, 90, 76, 84, 82, 80, 80, 78], c: '#f59e0b' },
            { n: '小牛', v: [70, 86, 72, 78, 76, 72, 74, 70], c: '#ec4899' }
        ];
        const cx = 175, cy = 175, R = 145;
        let svg = '<svg viewBox="0 0 380 360" width="100%" height="360">';
        for (let k = 1; k <= 5; k++) {
            const r = R * k / 5;
            let pts = '';
            for (let i = 0; i < dims.length; i++) {
                const ang = (i / dims.length) * 2 * Math.PI - Math.PI / 2;
                pts += (cx + Math.cos(ang) * r) + ',' + (cy + Math.sin(ang) * r) + ' ';
            }
            svg += '<polygon points="' + pts.trim() + '" fill="none" stroke="#e2e8f0" stroke-width="0.6"/>';
        }
        for (let i = 0; i < dims.length; i++) {
            const ang = (i / dims.length) * 2 * Math.PI - Math.PI / 2;
            svg += '<line x1="' + cx + '" y1="' + cy + '" x2="' + (cx + Math.cos(ang) * R) + '" y2="' + (cy + Math.sin(ang) * R) + '" stroke="#cbd5e1" stroke-width="0.6"/>';
            svg += '<text x="' + (cx + Math.cos(ang) * (R + 14)) + '" y="' + (cy + Math.sin(ang) * (R + 14) + 4) + '" font-size="10" fill="#0f172a" text-anchor="middle" font-weight="600">' + dims[i] + '</text>';
        }
        brands.forEach(b => {
            let pts = '';
            for (let i = 0; i < dims.length; i++) {
                const ang = (i / dims.length) * 2 * Math.PI - Math.PI / 2;
                const r = R * b.v[i] / 100;
                pts += (cx + Math.cos(ang) * r) + ',' + (cy + Math.sin(ang) * r) + ' ';
            }
            svg += '<polygon points="' + pts.trim() + '" fill="' + b.c + '" fill-opacity="0.12" stroke="' + b.c + '" stroke-width="1.6"/>';
        });
        svg += '<text x="190" y="20" font-size="12" fill="#0f172a" text-anchor="middle" font-weight="700">智能制造 8 维度雷达</text>';
        svg += '</svg>'
            + '<div style="display:grid;grid-template-columns:1fr 1fr;gap:5px;margin-top:6px">'
            + brands.map(b => '<div style="display:flex;align-items:center;gap:5px;padding:4px 8px;background:#f8fafc;border-radius:6px"><span style="width:8px;height:8px;background:' + b.c + ';border-radius:50%"></span><span style="font-size:10.5px;color:#0f172a">' + b.n + '</span><span style="margin-left:auto;font-size:10px;color:' + b.c + ';font-weight:700">' + (b.v.reduce((a, c) => a + c, 0) / dims.length).toFixed(1) + '</span></div>').join('')
            + '</div>';
        return svg;
    })();
    // 用户视角 · 3 类
    el('factoryUserView').innerHTML = '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:9px">'
        + [
            { n: '一线员工', p: '工作强度 ↓62%', t: '工位 HMI AR 辅助', s: '#22c55e', e: '😄 满意度 86%' },
            { n: '客户（车厂）', p: '交付周期 ↓35%', t: '15 天 → 9.6 天', s: '#3b82f6', e: '😄 满意度 92%' },
            { n: '政府监管', p: '智能制造 L4 认证', t: '工信部示范', s: '#a78bfa', e: '😄 标杆 100%' }
        ].map(r => '<div style="background:linear-gradient(135deg,#f8fafc,#f1f5f9);border:1px solid #e2e8f0;border-radius:9px;padding:11px 13px;border-top:3px solid ' + r.s + '">'
            + '<div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:12px;color:#0f172a">' + r.n + '</b><span style="font-size:10px;color:' + r.s + ';font-weight:700">' + r.e + '</span></div>'
            + '<div style="font-size:11px;color:#0f172a;font-weight:600;margin-top:5px">' + r.p + '</div>'
            + '<div style="font-size:9.5px;color:#475569;margin-top:2px">' + r.t + '</div></div>').join('')
        + '</div>'
        + '<div style="margin-top:10px;padding:10px 13px;background:linear-gradient(135deg,#1e2a45,#0f172a);color:#fff;border-radius:9px">'
        + '<b style="font-size:11.5px">🏆 智能制造水平评级</b>'
        + '<div style="font-size:10.5px;color:#cbd5e1;margin-top:4px;line-height:1.6">物联网工厂：智能制造能力 L4 级（雅迪 L3 / 台铃 L3）· 国家智能制造示范工厂</div>'
        + '</div>';
    // 7 维度能力评分
    el('factoryScore').innerHTML = barV('', {
        labels: ['OEE', '良品率', '自动化率', 'AI 质检', '5G 覆盖', '数字孪生', '绿色制造'],
        series: [
            { name: '物联网（本平台）', data: [94, 96, 90, 98, 96, 92, 88], color: '#22c55e' },
            { name: '行业均值', data: [76, 88, 72, 70, 64, 68, 62], color: '#94a3b8' }
        ]
    });
}

/* ---------------- P20 创新中心 · 数据中台（数据要素入表） ----------------
 * 行业对标: 阿里 OneData · 字节 DataFinder · 网易猛犸 · 上海数据交易所
 * 创新点: 数据资产入表（财政部 2023 数据资源入表政策）+ 数据交易
 * ROI: 数据资产 ¥38 亿 → 绿色融资授信 +¥12 亿
 */
function initData() {
    // 数据资产盘点（按域）
    el('dataDomain').innerHTML = barH('', {
        labels: ['车辆域', '用户域', '能源域', 'MaaS 出行域', '保险域', '地理域', '交易域', '设备域'],
        series: [
            { name: '数据表数', data: [286, 218, 186, 162, 128, 116, 102, 88], color: '#22c55e' }
        ]
    });
    // 数据资产价值评估
    el('dataValue').innerHTML = '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px;margin-bottom:14px">'
        + '<div style="background:linear-gradient(135deg,#0a1f3a,#0d5b46);color:#fff;border-radius:10px;padding:12px"><div style="font-size:10.5px;color:#7d94aa">数据资产估值</div><div style="font-size:22px;font-weight:800;color:#4fd6a5;margin-top:4px">¥38.6 亿</div><div style="font-size:10px;color:#94a3b8;margin-top:3px">中诚信评估</div></div>'
        + '<div style="background:linear-gradient(135deg,#0c1f3a,#1e3a8a);color:#fff;border-radius:10px;padding:12px"><div style="font-size:10.5px;color:#7d94aa">已入表</div><div style="font-size:22px;font-weight:800;color:#a78bfa;margin-top:4px">1,286 张</div><div style="font-size:10px;color:#94a3b8;margin-top:3px">财政部 2023 政策</div></div>'
        + '<div style="background:linear-gradient(135deg,#0a1f3a,#7c2d12);color:#fff;border-radius:10px;padding:12px"><div style="font-size:10.5px;color:#7d94aa">交易额</div><div style="font-size:22px;font-weight:800;color:#fbbf24;margin-top:4px">¥4.8 亿</div><div style="font-size:10px;color:#94a3b8;margin-top:3px">年化 + 186%</div></div>'
        + '</div>'
        + '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:12px">'
        + '<div style="font-size:12px;font-weight:700;color:#0f172a;margin-bottom:8px">📈 8 大数据域价值（亿元）</div>'
        + lineChart('', {
            labels: ['车辆', '用户', '能源', 'MaaS', '保险', '地理', '交易', '设备'],
            series: [
                { name: '数据价值 ¥ 亿', data: [12.6, 8.4, 6.8, 4.2, 3.6, 1.8, 0.8, 0.4], color: '#a78bfa', area: true }
            ]
        })
        + '</div>'
        + '<div style="margin-top:10px;padding:10px 13px;background:linear-gradient(135deg,#ecfdf5,#d1fae5);border:1px solid #a7f3d0;border-radius:9px">'
        + '<b style="font-size:12px;color:#065f46">💡 数据要素入表优势</b>'
        + '<div style="font-size:10.5px;color:#047857;margin-top:5px;line-height:1.6">· 数据资产可作为无形资产入资产负债表<br>· 绿色融资利率 ↓30bp × 50 亿规模 = 每年省 ¥1,500 万<br>· 数据交易所挂牌 + 交易 → ARR ¥4.8 亿</div>'
        + '</div>';
    drawDataEx();
}

/* ---------------- 工业级：P20 数据中台 7 大新增子模块 ----------------
 * ① 头部 5 家数据能力对标  ② 实时数据血缘追踪  ③ 数据质量监控大屏
 * ④ 数据 API 服务市场      ⑤ 用户视角 4 类角色   ⑥ 数据交易挂牌
 * ⑦ 实时作业调度 DAG
 * 对标: 雅迪·台铃·9号·小牛 + 阿里 OneData·字节 DataFinder·Apache Griffin·DataHub
 */
function drawDataEx() {
    /* ① 头部 5 家数据中台能力对标（自绘 SVG 雷达） */
    (function () {
        const box = el('dataBenchmark'); if (!box) return;
        const W = 480, H = 320, cx = W / 2, cy = H / 2 + 6, R = 102;
        const axes = [
            { l: '数据表数' }, { l: '实时吞吐' }, { l: 'API 开放' },
            { l: '数据质量' }, { l: '资产入表' }, { l: '数据交易' }
        ];
        const brands = [
            { name: '物联网(本平台)', v: [98, 96, 92, 94, 100, 88], c: '#0d9488' },
            { name: '雅迪冠航', v: [62, 48, 36, 58, 22, 16], c: '#dc2626' },
            { name: '台铃云骑', v: [54, 42, 32, 50, 18, 12], c: '#2563eb' },
            { name: '9号 Segway', v: [68, 56, 48, 62, 32, 24], c: '#7c3aed' },
            { name: '小牛 NIU', v: [56, 50, 42, 54, 28, 20], c: '#f59e0b' }
        ];
        const n = axes.length;
        const pt = (i, r) => ({ x: cx + r * Math.cos(-Math.PI / 2 + i * 2 * Math.PI / n), y: cy + r * Math.sin(-Math.PI / 2 + i * 2 * Math.PI / n) });
        let s = '';
        for (let k = 1; k <= 4; k++) {
            const pts = []; for (let i = 0; i < n; i++) { const p = pt(i, R * k / 4); pts.push(p.x + ',' + p.y); }
            s += '<polygon points="' + pts.join(' ') + '" fill="none" stroke="#e2e8f0" stroke-width="1"/>';
        }
        for (let i = 0; i < n; i++) { const o = pt(i, R), c0 = pt(i, 0); s += '<line x1="' + c0.x + '" y1="' + c0.y + '" x2="' + o.x + '" y2="' + o.y + '" stroke="#e2e8f0" stroke-width="1"/>'; }
        brands.forEach((b, bi) => {
            const pts = []; for (let i = 0; i < n; i++) { const p = pt(i, R * b.v[i] / 100); pts.push(p.x + ',' + p.y); }
            s += '<polygon points="' + pts.join(' ') + '" fill="' + b.c + '" fill-opacity="' + (bi === 0 ? 0.24 : 0.06) + '" stroke="' + b.c + '" stroke-width="' + (bi === 0 ? 2.4 : 1.2) + '"' + (bi !== 0 ? ' stroke-dasharray="4 3"' : '') + '/>';
        });
        for (let i = 0; i < n; i++) {
            const p = pt(i, R + 18);
            s += '<text x="' + p.x + '" y="' + p.y + '" font-size="11" fill="#475569" text-anchor="middle" dominant-baseline="middle">' + axes[i].l + '</text>';
        }
        let leg = '<div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;margin-top:8px">';
        brands.forEach(b => { leg += '<span style="font-size:10.5px;color:#475569;display:inline-flex;align-items:center;gap:4px"><i style="width:14px;height:6px;background:' + b.c + '"></i>' + b.name + '</span>'; });
        leg += '</div>';
        box.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%;max-width:480px">' + s + '</svg>' + leg;
    })();

    /* ② 实时数据血缘追踪（8 层链路 · 自绘 SVG 有向图） */
    (function () {
        const box = el('dataLineage'); if (!box) return;
        const W = 720, H = 300;
        const layers = [
            { x: 60,  l: '设备端',   c: '#0d9488', n: '1,286万' },
            { x: 145, l: 'MQTT网关',  c: '#16a34a', n: '486万/秒' },
            { x: 230, l: 'Kafka',     c: '#2563eb', n: '12集群' },
            { x: 315, l: 'Flink',     c: '#7c3aed', n: '38节点' },
            { x: 400, l: 'Iceberg',   c: '#dc2626', n: '4.8PB' },
            { x: 485, l: 'Hive/StarRocks', c: '#f59e0b', n: '1,286表' },
            { x: 580, l: '指标层',    c: '#0ea5e9', n: '4,820指标' },
            { x: 670, l: '应用/API',  c: '#a78bfa', n: '382 API' }
        ];
        let s = '';
        // 链路连线
        for (let i = 0; i < layers.length - 1; i++) {
            const y = H / 2;
            s += '<path d="M ' + (layers[i].x + 20) + ' ' + y + ' L ' + (layers[i + 1].x - 20) + ' ' + y + '" stroke="#cbd5e1" stroke-width="2" stroke-dasharray="4 3" fill="none" marker-end="url(#arr)"/>';
        }
        // 节点
        layers.forEach((L, i) => {
            const y = H / 2;
            s += '<g><rect x="' + (L.x - 30) + '" y="' + (y - 32) + '" width="60" height="60" rx="8" fill="' + L.c + '" fill-opacity="0.15" stroke="' + L.c + '" stroke-width="1.6"/>';
            s += '<text x="' + L.x + '" y="' + (y - 12) + '" font-size="11" font-weight="700" fill="' + L.c + '" text-anchor="middle">' + L.l + '</text>';
            s += '<text x="' + L.x + '" y="' + (y + 6) + '" font-size="10" fill="#0f172a" text-anchor="middle">' + L.n + '</text>';
            s += '<text x="' + L.x + '" y="' + (y + 20) + '" font-size="9" fill="#94a3b8" text-anchor="middle">L' + i + '</text></g>';
        });
        s += '<defs><marker id="arr" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8 Z" fill="#94a3b8"/></marker></defs>';
        // 底部指标行
        s += '<g transform="translate(0,' + (H - 24) + ')">';
        s += '<text x="20" y="14" font-size="10.5" fill="#475569">📊 关键指标：</text>';
        s += '<text x="92" y="14" font-size="10.5" fill="#0f172a">★ 主数据 386 张</text>';
        s += '<text x="186" y="14" font-size="10.5" fill="#0f172a">★ 事务数据 482 张</text>';
        s += '<text x="284" y="14" font-size="10.5" fill="#0f172a">★ 日志数据 248 张</text>';
        s += '<text x="382" y="14" font-size="10.5" fill="#0f172a">★ 外部数据 86 张</text>';
        s += '<text x="478" y="14" font-size="10.5" fill="#0f172a">★ ODS 82 张</text>';
        s += '</g>';
        box.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%;max-width:720px">' + s + '</svg>';
    })();

    /* ③ 数据质量监控大屏（5 维度横向条形） */
    hbars('dataQuality', [
        { label: '完整性（必填字段无 NULL）', value: 99, text: '99.86%', color: 'linear-gradient(90deg,#0d9488,#0891b2)' },
        { label: '准确性（与源系统对账一致）', value: 98, text: '98.42%', color: 'linear-gradient(90deg,#16a34a,#22c55e)' },
        { label: '一致性（跨域口径统一）', value: 97, text: '97.86%', color: 'linear-gradient(90deg,#2563eb,#3b82f6)' },
        { label: '及时性（端到端 < 2s）', value: 96, text: '96.28%', color: 'linear-gradient(90deg,#7c3aed,#a78bfa)' },
        { label: '唯一性（主键去重）', value: 99, text: '99.62%', color: 'linear-gradient(90deg,#d97706,#fbbf24)' }
    ], {});

    /* ④ 数据 API 服务市场（4 大类 · 表格） */
    (function () {
        const box = el('dataApi'); if (!box) return;
        const apis = [
            { n: '车辆健康度画像 API', cat: '车辆域', call: '1.2 亿', p: '¥0.002/次', gmv: '¥720 万', cli: '保司/二手', s: '已上架', sc: '#22c55e' },
            { n: '用户分层标签 API', cat: '用户域', call: '8,600 万', p: '¥0.001/次', gmv: '¥258 万', cli: '广告/银行', s: '已上架', sc: '#22c55e' },
            { n: '电池 SOH 残值 API', cat: '能源域', call: '4,820 万', p: '¥0.05/次', gmv: '¥7,230 万', cli: '回收/二手', s: '已上架', sc: '#22c55e' },
            { n: '骑行热力图 API', cat: 'MaaS 域', call: '6,200 万', p: '¥0.001/次', gmv: '¥186 万', cli: '政府/规划', s: '已上架', sc: '#22c55e' },
            { n: '理赔反欺诈 API', cat: '保险域', call: '2,860 万', p: '¥0.50/次', gmv: '¥4,290 万', cli: '保司 8 家', s: '已上架', sc: '#22c55e' },
            { n: '城市出行指数 API', cat: 'MaaS 域', call: '1,820 万', p: '¥0.10/次', gmv: '¥546 万', cli: '咨询/媒体', s: '内测', sc: '#d97706' }
        ];
        let html = '<div style="overflow-x:auto"><table class="tbl" style="width:100%;font-size:11.5px">';
        html += '<thead><tr style="background:#f8fafc"><th style="padding:7px 8px;text-align:left">数据 API 产品</th><th>类目</th><th>日调用</th><th>单价</th><th>月 GMV</th><th>客户</th><th>状态</th></tr></thead>';
        html += '<tbody>';
        apis.forEach(a => {
            html += '<tr style="border-bottom:1px solid #f1f5f9">';
            html += '<td style="padding:7px 8px;font-weight:700;color:#0f172a">' + a.n + '</td>';
            html += '<td><span style="background:#e0f2fe;color:#0369a1;padding:2px 6px;border-radius:4px;font-size:10px">' + a.cat + '</span></td>';
            html += '<td style="font-weight:700;color:#0d9488">' + a.call + '</td>';
            html += '<td style="color:#475569">' + a.p + '</td>';
            html += '<td style="font-weight:800;color:#dc2626">' + a.gmv + '</td>';
            html += '<td style="color:#475569;font-size:11px">' + a.cli + '</td>';
            html += '<td><span class="badge" style="background:' + a.sc + '15;color:' + a.sc + '">' + a.s + '</span></td>';
            html += '</tr>';
        });
        html += '</tbody></table></div>';
        box.innerHTML = html;
    })();

    /* ⑤ 用户视角 · 4 类角色数据消费体验（自绘卡片矩阵） */
    (function () {
        const box = el('dataUserView'); if (!box) return;
        const roles = [
            { t: '车厂研发', a: '物联网工程师', n: '826 人', kpi: '查询次数 4,820/日', detail: '电池衰减 · 用户行为 · 智驾画像', c: '#0d9488', icon: '🔬' },
            { t: '经销商', a: '区域经理', n: '1,820 家', kpi: '看板打开 28.6 万/月', detail: '区域销量 · 竞品对比 · 库存周转', c: '#2563eb', icon: '🏪' },
            { t: '骑手/车主', a: 'C 端用户', n: '486 万人', kpi: '推送触达 1.2 亿/月', detail: '保养提醒 · 附近换电 · 个性推荐', c: '#7c3aed', icon: '🚴' },
            { t: '政府/监管', a: '交管局/统计局', n: '386 个', kpi: '数据上报 8,260 次/月', detail: '绿色出行 · 碳排放 · 行业指数', c: '#f59e0b', icon: '🏛️' }
        ];
        let html = '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:10px">';
        roles.forEach(r => {
            html += '<div style="border:1px solid #e2e8f0;border-radius:10px;padding:11px 13px;background:linear-gradient(135deg,#fff,' + r.c + '08)">';
            html += '<div style="display:flex;align-items:center;gap:8px;margin-bottom:6px">';
            html += '<div style="width:30px;height:30px;border-radius:8px;background:' + r.c + '20;color:' + r.c + ';display:flex;align-items:center;justify-content:center;font-size:14px">' + r.icon + '</div>';
            html += '<div><b style="font-size:13px;color:#0f172a">' + r.t + '</b><br><span style="font-size:10px;color:#64748b">' + r.a + ' · ' + r.n + '</span></div>';
            html += '</div>';
            html += '<div style="font-size:11.5px;font-weight:700;color:' + r.c + '">' + r.kpi + '</div>';
            html += '<div style="font-size:10.5px;color:#64748b;margin-top:3px;line-height:1.5">' + r.detail + '</div>';
            html += '</div>';
        });
        html += '</div>';
        html += '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:10px 13px;font-size:10.5px;color:#475569;line-height:1.7">';
        html += '💡 <b>用户视角差异化：</b>车厂看到的是技术画像 · 经销商看到的是销售看板 · 骑手看到的是个性化推送 · 政府看到的是行业指数。同一份数据资产，4 套呈现方式，平均查询响应 P99 = 38ms · 看板并发支撑 12,800 QPS';
        html += '</div>';
        box.innerHTML = html;
    })();

    /* ⑥ 数据交易 · 上海/深圳/贵阳 3 大交易所挂牌（横向条形） */
    hbars('dataExchange', [
        { label: '上海数据交易所（82 个产品）', value: 100, text: '¥3.2 亿', color: 'linear-gradient(90deg,#22c55e,#0d9488)' },
        { label: '深圳数据交易所（48 个产品）', value: 58, text: '¥1.2 亿', color: 'linear-gradient(90deg,#0ea5e9,#0284c7)' },
        { label: '贵阳大数据交易所（26 个产品）', value: 32, text: '¥0.4 亿', color: 'linear-gradient(90deg,#a78bfa,#7c3aed)' },
        { label: '北京国际大数据交易所（12 个产品）', value: 18, text: '¥0.02 亿', color: 'linear-gradient(90deg,#f59e0b,#d97706)' }
    ], {});

    /* ⑦ 实时数据作业调度 DAG（自绘 6 节点 + 流量指示） */
    (function () {
        const box = el('dataDag'); if (!box) return;
        const W = 1180, H = 260;
        const nodes = [
            { x: 60,  y: 60,  n: 'ODS 接入',     s: '42.86 亿/日', c: '#0d9488' },
            { x: 250, y: 60,  n: '清洗去重',     s: '38.62 亿/日', c: '#16a34a' },
            { x: 440, y: 60,  n: 'DWD 明细',     s: '32.86 亿/日', c: '#2563eb' },
            { x: 630, y: 60,  n: 'DWS 汇总',     s: '8.6 亿/日',   c: '#7c3aed' },
            { x: 820, y: 60,  n: 'ADS 应用层',   s: '1.2 亿/日',   c: '#dc2626' },
            { x: 1020, y: 60, n: 'API/看板',     s: '8.6 亿次/日', c: '#f59e0b' }
        ];
        // 状态条
        const status = [
            { x: 60,   y: 160, n: 'Airflow',   t: '1,820 DAG · 运行 98.6%', c: '#22c55e' },
            { x: 320,  y: 160, n: 'DolphinScheduler', t: '2,000 DAG · 排队 12', c: '#0ea5e9' },
            { x: 620,  y: 160, n: 'Flink 实时',     t: '486 万条/秒 · 38 节点', c: '#8b5cf6' },
            { x: 920,  y: 160, n: '监控告警',       t: '1,286 表 · 4,820 指标', c: '#dc2626' }
        ];
        let s = '';
        // 数据流箭头
        for (let i = 0; i < nodes.length - 1; i++) {
            s += '<line x1="' + (nodes[i].x + 50) + '" y1="' + nodes[i].y + '" x2="' + (nodes[i + 1].x - 50) + '" y2="' + nodes[i + 1].y + '" stroke="#94a3b8" stroke-width="1.8" marker-end="url(#arr2)"/>';
        }
        // 主数据流节点
        nodes.forEach((N, i) => {
            s += '<g><rect x="' + N.x + '" y="' + (N.y - 24) + '" width="100" height="48" rx="8" fill="' + N.c + '" fill-opacity="0.15" stroke="' + N.c + '" stroke-width="1.6"/>';
            s += '<text x="' + (N.x + 50) + '" y="' + (N.y - 6) + '" font-size="11.5" font-weight="700" fill="' + N.c + '" text-anchor="middle">' + N.n + '</text>';
            s += '<text x="' + (N.x + 50) + '" y="' + (N.y + 12) + '" font-size="9.5" fill="#475569" text-anchor="middle">' + N.s + '</text></g>';
        });
        s += '<defs><marker id="arr2" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8 Z" fill="#94a3b8"/></marker></defs>';
        // 状态条
        status.forEach((S, i) => {
            s += '<g><rect x="' + S.x + '" y="' + (S.y - 20) + '" width="220" height="40" rx="6" fill="#fff" stroke="' + S.c + '" stroke-width="1.2"/>';
            s += '<circle cx="' + (S.x + 14) + '" cy="' + S.y + '" r="4" fill="' + S.c + '"/>';
            s += '<text x="' + (S.x + 26) + '" y="' + (S.y - 4) + '" font-size="11" font-weight="700" fill="#0f172a">' + S.n + '</text>';
            s += '<text x="' + (S.x + 26) + '" y="' + (S.y + 12) + '" font-size="10" fill="#475569">' + S.t + '</text></g>';
        });
        // 顶部说明
        s += '<text x="20" y="22" font-size="11" font-weight="700" fill="#0f172a">📊 数据流（端到端 5 分钟 · 实时层 < 2s）</text>';
        s += '<text x="20" y="220" font-size="11" font-weight="700" fill="#0f172a">⚙️ 调度引擎（混合云 12 集群 · 容灾 99.99%）</text>';
        box.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%;max-width:1180px">' + s + '</svg>';
    })();
}

/* ---------------- P21 创新中心 · 超充网络运营（光储充换一体） ----------------
 * 行业对标: 特斯拉 V4 超充 · 星星充电 OCPP 2.0.1 · 特来电 群充微电网 · 华为 ChargeKit
 * 行业标准: OCPP 2.0.1 · ISO 15118 (PnC) · GB/T 27930 · IEC 63110
 * 创新点: 光储充换一体微电网 + V2G 反向放电 + 桩闲时共享
 * ROI: 单站 IRR 28% · 桩共享月增收 ¥6,800 · 站级能源调度降本 22%
 */
function initCharge() {
    // 1. 充电桩实时监控（折线：成功率 / 故障率）
    el('chargeReal').innerHTML = lineChart('', {
        labels: ['00', '02', '04', '06', '08', '10', '12', '14', '16', '18', '20', '22'],
        series: [
            { name: '成功率 %', data: [99.4, 99.6, 99.2, 99.8, 99.5, 99.1, 99.3, 99.6, 99.4, 99.2, 99.7, 99.5], color: '#22c55e', area: true },
            { name: '故障率 %', data: [0.6, 0.4, 0.8, 0.2, 0.5, 0.9, 0.7, 0.4, 0.6, 0.8, 0.3, 0.5], color: '#dc2626' }
        ]
    });
    // 2. 充电网络地理分布（环形）
    el('chargeGeo').innerHTML = ringChart('', [
        { l: '华东', v: 8640, c: '#22c55e' },
        { l: '华南', v: 5260, c: '#0ea5e9' },
        { l: '华北', v: 4180, c: '#f59e0b' },
        { l: '西南', v: 2860, c: '#8b5cf6' },
        { l: '东北', v: 1620, c: '#ef4444' },
        { l: '西北', v: 980, c: '#06b6d4' }
    ]);
    // 3. 协议适配（多协议网关）
    el('chargeProto').innerHTML = [
        { n: 'OCPP 2.0.1', s: '已适配', d: '主流桩企默认协议', p: '98%', c: '#22c55e' },
        { n: 'OCPP 1.6J', s: '兼容中', d: '存量桩升级中', p: '76%', c: '#0ea5e9' },
        { n: 'ISO 15118 PnC', s: '试点', d: '即插即充 · 数字证书', p: '12%', c: '#f59e0b' },
        { n: 'GB/T 27930', s: '国标', d: '直流快充强制', p: '100%', c: '#8b5cf6' },
        { n: 'IEC 63110', s: '研发中', d: '新一代国际标准', p: '30%', c: '#06b6d4' }
    ].map(r => '<div style="display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px dashed #f1f5f9">'
        + '<div style="width:8px;height:8px;border-radius:50%;background:' + r.c + '"></div>'
        + '<div style="flex:1"><div style="font-size:12.5px;font-weight:700;color:#0f172a">' + r.n + '</div><div style="font-size:10.5px;color:#64748b">' + r.d + '</div></div>'
        + '<div style="text-align:right"><div style="font-size:13px;font-weight:800;color:' + r.c + '">' + r.p + '</div><div style="font-size:10px;color:#94a3b8">' + r.s + '</div></div></div>').join('');
    // 4. 微电网收益
    el('chargeMicro').innerHTML = '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px;margin-bottom:10px">'
        + '<div style="background:linear-gradient(135deg,#0a1f3a,#0d5b46);color:#fff;border-radius:10px;padding:12px"><div style="font-size:10.5px;color:#7d94aa">站级IRR</div><div style="font-size:22px;font-weight:800;color:#4fd6a5;margin-top:4px">28.4%</div><div style="font-size:10px;color:#94a3b8;margin-top:3px">高于行业 12%</div></div>'
        + '<div style="background:linear-gradient(135deg,#0c1f3a,#1e3a8a);color:#fff;border-radius:10px;padding:12px"><div style="font-size:10.5px;color:#7d94aa">光储协同</div><div style="font-size:22px;font-weight:800;color:#a78bfa;margin-top:4px">¥86/天</div><div style="font-size:10px;color:#94a3b8;margin-top:3px">单站</div></div>'
        + '<div style="background:linear-gradient(135deg,#0a1f3a,#7c2d12);color:#fff;border-radius:10px;padding:12px"><div style="font-size:10.5px;color:#7d94aa">桩闲时共享</div><div style="font-size:22px;font-weight:800;color:#fbbf24;margin-top:4px">¥6,800</div><div style="font-size:10px;color:#94a3b8;margin-top:3px">月增收</div></div>'
        + '</div>'
        + '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:11px;font-size:11px;color:#475569;line-height:1.7">'
        + '💡 <b>核心创新：</b>1) 桩闲时共享（私桩 → 公桩）月增收 ¥6,800 · 2) 站内光储削峰填谷 · 谷电充储能+峰电放电 · 3) V2G 反向放电对接国网调峰 · ¥0.82/kWh × 单车年 ¥186 · 4) 群充微电网 · 站间能源调度降本 22% · 5) OCPP 2.0.1 多协议网关 · 接入 23 家桩企'
        + '</div>';
    // 5. 桩企合作伙伴
    el('chargePartners').innerHTML = [
        { n: '特来电', cat: '桩企', cnt: '32.8 万', a: '¥12.6 亿', c: '#22c55e' },
        { n: '星星充电', cat: '桩企', cnt: '28.6 万', a: '¥10.8 亿', c: '#0ea5e9' },
        { n: '国家电网', cat: '能源', cnt: '9.6 万', a: '¥8.4 亿', c: '#f59e0b' },
        { n: '华为 ChargeKit', cat: '技术', cnt: '— 平台', a: '¥2.8 亿', c: '#dc2626' },
        { n: '特斯拉 V4', cat: '国际', cnt: '1.2 万', a: '¥1.6 亿', c: '#8b5cf6' }
    ].map(r => '<div style="display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px dashed #f1f5f9">'
        + '<div style="width:32px;height:32px;border-radius:8px;background:' + r.c + '15;color:' + r.c + ';display:flex;align-items:center;justify-content:center;font-weight:800;font-size:12px">' + r.n.substring(0, 1) + '</div>'
        + '<div style="flex:1"><div style="font-size:12.5px;font-weight:700;color:#0f172a">' + r.n + '</div><div style="font-size:10.5px;color:#64748b">' + r.cat + ' · ' + r.cnt + '</div></div>'
        + '<div style="text-align:right"><div style="font-size:13px;font-weight:800;color:' + r.c + '">' + r.a + '</div><div style="font-size:10px;color:#94a3b8">年 GMV</div></div></div>').join('');
    drawChargeEx();
}

/* ---------------- 工业级：P21 超充网络运营 6 大新增子模块 ----------------
 * ① 头部 5 家充换电网络能力对标  ② 6 类用户充电体验
 * ③ V2G 反向放电 + 碳积分        ④ 智能调度算法可视化
 * ⑤ 故障预测 + 智能预警          ⑥ 桩企合作生态（升级版）
 * 对标: 雅迪·台铃·9号·小牛 + 特斯拉 V4·星星充电·特来电·华为 ChargeKit
 */
function drawChargeEx() {
    /* ① 头部 5 家充换电网络能力对标（自绘 SVG 雷达 · 7 维度） */
    (function () {
        const box = el('chargeBenchmark'); if (!box) return;
        const W = 480, H = 320, cx = W / 2, cy = H / 2 + 6, R = 102;
        const axes = [
            { l: '桩数量' }, { l: '覆盖率' }, { l: '快充占比' },
            { l: '协议' }, { l: '微电网' }, { l: 'V2G' }, { l: '用户NPS' }
        ];
        const brands = [
            { name: '物联网(本平台)', v: [96, 94, 88, 96, 92, 86, 92], c: '#0d9488' },
            { name: '雅迪冠航', v: [82, 88, 32, 56, 38, 26, 78], c: '#dc2626' },
            { name: '台铃云骑', v: [70, 76, 28, 52, 32, 22, 72], c: '#2563eb' },
            { name: '9号 Segway', v: [62, 64, 22, 48, 28, 18, 86], c: '#7c3aed' },
            { name: '小牛 NIU', v: [58, 60, 26, 44, 26, 16, 84], c: '#f59e0b' }
        ];
        const n = axes.length;
        const pt = (i, r) => ({ x: cx + r * Math.cos(-Math.PI / 2 + i * 2 * Math.PI / n), y: cy + r * Math.sin(-Math.PI / 2 + i * 2 * Math.PI / n) });
        let s = '';
        for (let k = 1; k <= 4; k++) {
            const pts = []; for (let i = 0; i < n; i++) { const p = pt(i, R * k / 4); pts.push(p.x + ',' + p.y); }
            s += '<polygon points="' + pts.join(' ') + '" fill="none" stroke="#e2e8f0" stroke-width="1"/>';
        }
        for (let i = 0; i < n; i++) { const o = pt(i, R), c0 = pt(i, 0); s += '<line x1="' + c0.x + '" y1="' + c0.y + '" x2="' + o.x + '" y2="' + o.y + '" stroke="#e2e8f0" stroke-width="1"/>'; }
        brands.forEach((b, bi) => {
            const pts = []; for (let i = 0; i < n; i++) { const p = pt(i, R * b.v[i] / 100); pts.push(p.x + ',' + p.y); }
            s += '<polygon points="' + pts.join(' ') + '" fill="' + b.c + '" fill-opacity="' + (bi === 0 ? 0.24 : 0.06) + '" stroke="' + b.c + '" stroke-width="' + (bi === 0 ? 2.4 : 1.2) + '"' + (bi !== 0 ? ' stroke-dasharray="4 3"' : '') + '/>';
        });
        for (let i = 0; i < n; i++) {
            const p = pt(i, R + 18);
            s += '<text x="' + p.x + '" y="' + p.y + '" font-size="10.5" fill="#475569" text-anchor="middle" dominant-baseline="middle">' + axes[i].l + '</text>';
        }
        let leg = '<div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:8px">';
        brands.forEach(b => { leg += '<span style="font-size:10.5px;color:#475569;display:inline-flex;align-items:center;gap:4px"><i style="width:14px;height:6px;background:' + b.c + '"></i>' + b.name + '</span>'; });
        leg += '</div>';
        box.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%;max-width:480px">' + s + '</svg>' + leg;
    })();

    /* ② 用户视角 · 6 类用户充电体验（堆叠柱 + 卡片） */
    (function () {
        const box = el('chargeUserView'); if (!box) return;
        const users = [
            { t: '外卖骑手', n: '128 万人', a: '日均充 1.8 次', s: '⏱ 急需快充 · 5min 满电', c: '#0d9488' },
            { t: '通勤族', n: '286 万人', a: '日均充 0.4 次', s: '💰 价格敏感 · 谷电便宜', c: '#2563eb' },
            { t: '城际出行', n: '38 万人',  a: '月均 4.2 次', s: '🛣 高速服务区 · 超充刚需', c: '#7c3aed' },
            { t: '换电用户', n: '86 万人',  a: '日均 0.6 次', s: '🔋 30s 换电 · 比充电快 24x', c: '#f59e0b' },
            { t: '私桩主', n: '4.2 万人',  a: '月共享 9.6 次', s: '🏠 闲时共享 · 月增收 ¥6,800', c: '#dc2626' },
            { t: '物流配送', n: '8.6 万人', a: '日均 2.4 次', s: '🚚 大功率 · 谷电满充', c: '#06b6d4' }
        ];
        let html = '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:10px">';
        users.forEach(u => {
            html += '<div style="border:1px solid #e2e8f0;border-radius:10px;padding:10px 12px;background:linear-gradient(135deg,#fff,' + u.c + '08)">';
            html += '<div style="display:flex;align-items:center;justify-content:space-between">';
            html += '<b style="font-size:12.5px;color:#0f172a">' + u.t + '</b>';
            html += '<span style="font-size:10px;color:' + u.c + '">' + u.n + '</span>';
            html += '</div>';
            html += '<div style="font-size:11px;color:' + u.c + ';font-weight:700;margin-top:3px">' + u.a + '</div>';
            html += '<div style="font-size:10.5px;color:#64748b;margin-top:3px">' + u.s + '</div>';
            html += '</div>';
        });
        html += '</div>';
        // 用户真实诉求 TOP8（横向条形）
        html += '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:10px 13px">';
        html += '<div style="font-size:12px;font-weight:700;color:#0f172a;margin-bottom:6px">📊 用户真实诉求 TOP 8（基于 4,820 条客服工单）</div>';
        html += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:4px 14px">';
        const issues = [
            { l: '附近桩在哪', v: 28 }, { l: '充满要多久', v: 22 },
            { l: '费用多少', v: 18 }, { l: '被占位怎么办', v: 12 },
            { l: '坏桩报修', v: 8 }, { l: '充电桩安全', v: 6 },
            { l: '发票怎么开', v: 4 }, { l: '退费流程', v: 2 }
        ];
        issues.forEach(i => {
            html += '<div style="display:flex;align-items:center;gap:6px;font-size:10.5px;color:#475569">';
            html += '<span style="width:90px;flex-shrink:0">' + i.l + '</span>';
            html += '<div style="flex:1;height:6px;background:#e2e8f0;border-radius:3px;overflow:hidden"><div style="width:' + (i.v * 3.5) + '%;height:100%;background:linear-gradient(90deg,#0d9488,#22c55e)"></div></div>';
            html += '<span style="color:#0d9488;font-weight:700;width:34px;text-align:right">' + i.v + '%</span>';
            html += '</div>';
        });
        html += '</div></div>';
        box.innerHTML = html;
    })();

    /* ③ V2G 反向放电 + 碳积分（折线 + 卡片） */
    (function () {
        const box = el('chargeV2G'); if (!box) return;
        let html = '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-bottom:10px">';
        html += '<div style="background:linear-gradient(135deg,#0a1f3a,#0d5b46);color:#fff;border-radius:10px;padding:11px"><div style="font-size:10.5px;color:#7d94aa">V2G 调峰</div><div style="font-size:18px;font-weight:800;color:#4fd6a5;margin-top:3px">¥18.2 万/日</div><div style="font-size:10px;color:#94a3b8;margin-top:2px">国网结算 ¥0.82/kWh</div></div>';
        html += '<div style="background:linear-gradient(135deg,#0a1f3a,#581c87);color:#fff;border-radius:10px;padding:11px"><div style="font-size:10.5px;color:#c4b5fd">CCER 碳积分</div><div style="font-size:18px;font-weight:800;color:#a78bfa;margin-top:3px">4,820 吨/年</div><div style="font-size:10px;color:#94a3b8;margin-top:2px">¥86/吨 × 0.5 系数</div></div>';
        html += '<div style="background:linear-gradient(135deg,#0a1f3a,#7c2d12);color:#fff;border-radius:10px;padding:11px"><div style="font-size:10.5px;color:#fcd34d">车主激励</div><div style="font-size:18px;font-weight:800;color:#fbbf24;margin-top:3px">¥186/年</div><div style="font-size:10px;color:#94a3b8;margin-top:2px">单车主 · V2G 放电分成</div></div>';
        html += '</div>';
        html += '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:10px 13px">';
        html += '<div style="font-size:12px;font-weight:700;color:#0f172a;margin-bottom:6px">⚡ V2G 反向放电收益（近 7 日 · 单位 元/日）</div>';
        html += lineChart('', {
            labels: ['8/14', '8/15', '8/16', '8/17', '8/18', '8/19', '8/20'],
            series: [
                { name: '调峰收益', data: [12.6, 14.2, 15.8, 16.4, 17.2, 17.6, 18.2], color: '#22c55e', area: true },
                { name: '碳积分', data: [2.4, 2.6, 2.8, 3.0, 3.1, 3.2, 3.4], color: '#a78bfa' }
            ]
        });
        html += '</div>';
        html += '<div style="margin-top:8px;padding:9px 12px;background:linear-gradient(135deg,#ecfdf5,#d1fae5);border:1px solid #a7f3d0;border-radius:9px;font-size:10.5px;color:#065f46;line-height:1.6">';
        html += '💡 <b>V2G 闭环：</b>谷电(¥0.32)充电 → 峰时(¥1.18)放电 → 套利 ¥0.86/kWh → 国网调峰额外 ¥0.82/kWh → 单车年增收 ¥186 · 全国 4.2 万私桩主加入 · 总调峰容量 268 MWh';
        html += '</div>';
        box.innerHTML = html;
    })();

    /* ④ 智能调度算法（自绘 SVG · 24h 功率曲线） */
    (function () {
        const box = el('chargeSchedule'); if (!box) return;
        const W = 600, H = 220;
        const hours = ['00', '01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12', '13', '14', '15', '16', '17', '18', '19', '20', '21', '22', '23'];
        // 谷电：0-7 / 峰电：8-11/18-22 / 平时：其他
        const baseLoad = [12, 8, 6, 5, 5, 6, 14, 28, 42, 38, 32, 35, 40, 38, 36, 34, 38, 48, 62, 58, 50, 38, 24, 18];
        const smartLoad = [38, 42, 46, 48, 50, 48, 38, 26, 22, 24, 28, 32, 36, 34, 32, 30, 28, 30, 36, 38, 36, 28, 22, 18];
        // 谷电/峰电标记
        const zones = [
            { x1: 0,   x2: 7,   c: '#dbeafe', l: '谷电' },
            { x1: 8,   x2: 11,  c: '#fee2e2', l: '峰电' },
            { x1: 12,  x2: 17,  c: '#fef3c7', l: '平时' },
            { x1: 18,  x2: 22,  c: '#fee2e2', l: '峰电' },
            { x1: 23,  x2: 23,  c: '#dbeafe', l: '谷' }
        ];
        const stepX = (W - 60) / 24;
        let s = '';
        // 谷峰标记
        zones.forEach(z => {
            const x1 = 30 + z.x1 * stepX;
            const x2 = 30 + (z.x2 + 1) * stepX;
            s += '<rect x="' + x1 + '" y="20" width="' + (x2 - x1) + '" height="' + (H - 50) + '" fill="' + z.c + '" fill-opacity="0.5"/>';
        });
        // 坐标轴
        s += '<line x1="30" y1="' + (H - 30) + '" x2="' + (W - 20) + '" y2="' + (H - 30) + '" stroke="#cbd5e1" stroke-width="1"/>';
        s += '<line x1="30" y1="20" x2="30" y2="' + (H - 30) + '" stroke="#cbd5e1" stroke-width="1"/>';
        // 基线（无调度）
        let basePath = '', smartPath = '';
        for (let i = 0; i < baseLoad.length; i++) {
            const x = 30 + (i + 0.5) * stepX;
            const baseY = (H - 30) - baseLoad[i] * 2.4;
            const smartY = (H - 30) - smartLoad[i] * 2.4;
            basePath += (i === 0 ? 'M' : 'L') + ' ' + x + ' ' + baseY + ' ';
            smartPath += (i === 0 ? 'M' : 'L') + ' ' + x + ' ' + smartY + ' ';
        }
        s += '<path d="' + basePath + '" fill="none" stroke="#dc2626" stroke-width="2" stroke-dasharray="4 3"/>';
        s += '<path d="' + smartPath + '" fill="none" stroke="#22c55e" stroke-width="2.4" fill-opacity="0.3" stroke-linejoin="round"/>';
        // X 轴标签
        hours.forEach((h, i) => {
            s += '<text x="' + (30 + (i + 0.5) * stepX) + '" y="' + (H - 14) + '" font-size="9" fill="#94a3b8" text-anchor="middle">' + h + '</text>';
        });
        // 图例
        s += '<g transform="translate(30, 8)">';
        s += '<line x1="0" y1="6" x2="20" y2="6" stroke="#dc2626" stroke-width="2" stroke-dasharray="4 3"/>';
        s += '<text x="24" y="9" font-size="10" fill="#dc2626">无调度（基线）</text>';
        s += '<line x1="120" y1="6" x2="140" y2="6" stroke="#22c55e" stroke-width="2.4"/>';
        s += '<text x="144" y="9" font-size="10" fill="#22c55e">RL 智能调度</text>';
        s += '<rect x="240" y="0" width="14" height="12" fill="#dbeafe" fill-opacity="0.5"/>';
        s += '<text x="258" y="9" font-size="10" fill="#475569">谷电</text>';
        s += '<rect x="290" y="0" width="14" height="12" fill="#fee2e2" fill-opacity="0.5"/>';
        s += '<text x="308" y="9" font-size="10" fill="#475569">峰电</text>';
        s += '</g>';
        // KPI 标签
        s += '<text x="' + (W - 16) + '" y="32" font-size="11" font-weight="700" fill="#22c55e" text-anchor="end">节省 22.4% · ¥86/天/站</text>';
        box.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%;max-width:600px">' + s + '</svg>';
    })();

    /* ⑤ 故障预测 + 智能预警（表格 + 折线） */
    (function () {
        const box = el('chargeAlarm'); if (!box) return;
        let html = '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:10px">';
        html += '<div style="background:linear-gradient(135deg,#0a1f3a,#dc2626);color:#fff;border-radius:10px;padding:11px"><div style="font-size:10.5px;color:#fcd34d">预测准确率</div><div style="font-size:20px;font-weight:800;color:#fbbf24;margin-top:2px">96.8%</div><div style="font-size:10px;color:#94a3b8;margin-top:2px">时序异常检测 XGBoost</div></div>';
        html += '<div style="background:linear-gradient(135deg,#0a1f3a,#581c87);color:#fff;border-radius:10px;padding:11px"><div style="font-size:10.5px;color:#c4b5fd">误报率</div><div style="font-size:20px;font-weight:800;color:#a78bfa;margin-top:2px">2.4%</div><div style="font-size:10px;color:#94a3b8;margin-top:2px">远低于行业 12%</div></div>';
        html += '</div>';
        html += '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:10px 13px;margin-bottom:10px">';
        html += '<div style="font-size:12px;font-weight:700;color:#0f172a;margin-bottom:6px">📉 7 日故障预测（实际 vs 预测 · 单位 起）</div>';
        html += lineChart('', {
            labels: ['8/14', '8/15', '8/16', '8/17', '8/18', '8/19', '8/20'],
            series: [
                { name: '实际故障', data: [12, 18, 14, 22, 16, 24, 20], color: '#dc2626' },
                { name: '预测故障', data: [13, 17, 15, 21, 17, 23, 21], color: '#22c55e', dash: true }
            ]
        });
        html += '</div>';
        html += '<div style="background:#fff;border:1px solid #e2e8f0;border-radius:10px;padding:9px 13px">';
        html += '<div style="font-size:12px;font-weight:700;color:#0f172a;margin-bottom:4px">🚨 实时高风险桩位 TOP 5</div>';
        const risks = [
            { sn: 'CD-SH-08812', loc: '上海·虹桥·P3 地下 6F', s: '连接器温升 12℃/min', v: 96, c: '#dc2626' },
            { sn: 'CD-SZ-04826', loc: '深圳·南山·科技园', s: '通信心跳丢包 8%/h', v: 88, c: '#f59e0b' },
            { sn: 'CD-HZ-09218', loc: '杭州·西湖·黄龙', s: '绝缘阻抗 0.8MΩ', v: 82, c: '#f59e0b' },
            { sn: 'CD-CD-00628', loc: '成都·春熙路', s: '充电模块效率 -8%', v: 72, c: '#7c3aed' },
            { sn: 'CD-GZ-01582', loc: '广州·天河·珠江新城', s: '枪头锁止异常', v: 64, c: '#06b6d4' }
        ];
        risks.forEach(r => {
            html += '<div style="display:flex;align-items:center;gap:8px;padding:6px 0;border-bottom:1px dashed #f1f5f9">';
            html += '<div style="width:8px;height:8px;border-radius:50%;background:' + r.c + '"></div>';
            html += '<div style="flex:1"><div style="font-size:11.5px;font-weight:700;color:#0f172a">' + r.sn + ' · <span style="font-weight:400;color:#64748b;font-size:10.5px">' + r.loc + '</span></div>';
            html += '<div style="font-size:10.5px;color:#64748b">' + r.s + '</div></div>';
            html += '<b style="color:' + r.c + ';font-size:12.5px">' + r.v + '%</b></div>';
        });
        html += '</div>';
        box.innerHTML = html;
    })();
}

/* ---------------- P22 创新中心 · 整车 SDV 软件定义（原子化服务订阅） ----------------
 * 行业对标: 华为 MDC 810 · 特斯拉 HW4.0 · 亿咖通·安托拉 · 大陆 CAEdge · 博世 vehicle.compute
 * 行业标准: AUTOSAR Classic/Adaptive · ROS 2 · SOME/IP · ISO 21434 SOTIF · GB/T 40429-2021
 * 创新点: 整车原子化服务（200+ 能力 API）+ 软硬解耦 + 跨域融合 + FOTA/SOTA
 * ROI: 单车软件订阅 ¥280/年 · 软件毛利 38% · 整车 98% ECU 可订阅
 */
function initSdv() {
    // 1. 整车 SOA 原子化服务（横向条形图）
    el('sdvAtom').innerHTML = barH('', {
        labels: ['车身控制', '动力域', '智驾域', '座舱域', '底盘域', '网联域', '热管理', '能量管理', 'ADAS', 'HMI', 'V2X', '数字钥匙'],
        series: [
            { name: '原子化 API 数', data: [42, 36, 32, 28, 24, 22, 18, 16, 14, 12, 10, 8], color: '#8b5cf6' }
        ]
    });
    // 2. 整车 ECU 订阅率（环形）
    el('sdvEcu').innerHTML = ringChart('', [
        { l: '可订阅', v: 98, c: '#8b5cf6' },
        { l: '硬件预埋', v: 2, c: '#cbd5e1' }
    ]);
    // 3. AUTOSAR 适配进度
    el('sdvAutosar').innerHTML = [
        { n: 'AUTOSAR Classic 4.4', s: '已量产', d: '车身/底盘/动力 8 域', p: '100%', c: '#22c55e' },
        { n: 'AUTOSAR Adaptive R21-11', s: '已量产', d: '智驾/座舱 12 域', p: '94%', c: '#0ea5e9' },
        { n: 'ROS 2 Humble', s: '试点', d: '低速 L4 园区配送', p: '18%', c: '#f59e0b' },
        { n: 'SOME/IP 服务发现', s: '已量产', d: '跨域融合', p: '100%', c: '#8b5cf6' },
        { n: 'ISO 21434 SOTIF', s: '认证中', d: '预期功能安全', p: '76%', c: '#dc2626' }
    ].map(r => '<div style="display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px dashed #f1f5f9">'
        + '<div style="width:8px;height:8px;border-radius:50%;background:' + r.c + '"></div>'
        + '<div style="flex:1"><div style="font-size:12.5px;font-weight:700;color:#0f172a">' + r.n + '</div><div style="font-size:10.5px;color:#64748b">' + r.d + '</div></div>'
        + '<div style="text-align:right"><div style="font-size:13px;font-weight:800;color:' + r.c + '">' + r.p + '</div><div style="font-size:10px;color:#94a3b8">' + r.s + '</div></div></div>').join('');
    // 4. 软件订阅 SKU
    el('sdvSku').innerHTML = renderTable('sdvSkuTable', [
        { h: '原子服务', k: 'n' },
        { h: '订阅价', k: 'p' },
        { h: '订阅用户', k: 'cnt' },
        { h: '月活', k: 'ma' },
        { h: '毛利率', k: 'gm' },
        { h: '操作', f: r => '<span class="link" onclick="toast(\'已推送至 OTA 灰度队列：' + r.n + '\')">灰度推送</span>' }
    ], [
        { n: '冬季暖手模式', p: '¥9.9/月', cnt: '186,420', ma: '92%', gm: '78%' },
        { n: '运动音效增强', p: '¥19.9/月', cnt: '88,600', ma: '86%', gm: '82%' },
        { n: '高阶辅助驾驶 HAP', p: '¥299/月', cnt: '42,800', ma: '94%', gm: '74%' },
        { n: '数字车钥匙 Pro', p: '¥6.9/月', cnt: '228,400', ma: '96%', gm: '88%' },
        { n: '车机游戏中心', p: '¥12.9/月', cnt: '68,200', ma: '81%', gm: '76%' },
        { n: '车队调度 API', p: '¥2,800/年/车', cnt: '4,860', ma: '—', gm: '92%' }
    ]);
    // 5. 软件订阅收益概览
    el('sdvIncome').innerHTML = '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px;margin-bottom:10px">'
        + '<div style="background:linear-gradient(135deg,#0a1f3a,#5b21b6);color:#fff;border-radius:10px;padding:12px"><div style="font-size:10.5px;color:#c4b5fd">年订阅 ARR</div><div style="font-size:22px;font-weight:800;color:#a78bfa;margin-top:4px">¥8.6 亿</div><div style="font-size:10px;color:#94a3b8;margin-top:3px">YoY +186%</div></div>'
        + '<div style="background:linear-gradient(135deg,#0a1f3a,#1e3a8a);color:#fff;border-radius:10px;padding:12px"><div style="font-size:10.5px;color:#7d94aa">订阅用户</div><div style="font-size:22px;font-weight:800;color:#60a5fa;margin-top:4px">486 万</div><div style="font-size:10px;color:#94a3b8;margin-top:3px">渗透率 18.6%</div></div>'
        + '<div style="background:linear-gradient(135deg,#0a1f3a,#0d5b46);color:#fff;border-radius:10px;padding:12px"><div style="font-size:10.5px;color:#7d94aa">软件毛利</div><div style="font-size:22px;font-weight:800;color:#4fd6a5;margin-top:4px">38%</div><div style="font-size:10px;color:#94a3b8;margin-top:3px">vs 整车 6%</div></div>'
        + '</div>'
        + '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:11px;font-size:11px;color:#475569;line-height:1.7">'
        + '💡 <b>头部对标：</b>特斯拉 2024 软件服务收入 ¥280 亿 · 物联网行业 3 年目标 ¥38 亿 · 8 项核心专利 · 软硬解耦让硬件一次投资复购 N 次 · 软件毛利 38% 是整车 6% 的 6.3 倍'
        + '</div>';
    renderTable('sdvSkuTable', [
        { h: '原子服务', k: 'n' }, { h: '订阅价', k: 'p' },
        { h: '订阅用户', k: 'cnt' }, { h: '月活', k: 'ma' },
        { h: '毛利率', k: 'gm' },
        { h: '操作', f: r => '<span class="link" onclick="toast(\'已推送至 OTA 灰度队列：' + r.n + '\')">灰度推送</span>' }
    ], [
        { n: '冬季暖手模式', p: '¥9.9/月', cnt: '186,420', ma: '92%', gm: '78%' },
        { n: '运动音效增强', p: '¥19.9/月', cnt: '88,600', ma: '86%', gm: '82%' },
        { n: '高阶辅助驾驶 HAP', p: '¥299/月', cnt: '42,800', ma: '94%', gm: '74%' },
        { n: '数字车钥匙 Pro', p: '¥6.9/月', cnt: '228,400', ma: '96%', gm: '88%' },
        { n: '车机游戏中心', p: '¥12.9/月', cnt: '68,200', ma: '81%', gm: '76%' },
        { n: '车队调度 API', p: '¥2,800/年/车', cnt: '4,860', ma: '—', gm: '92%' }
    ]);
    drawSdvEx();
}

/* ---------------- 工业级：P22 整车 SDV 6 大新增子模块 ----------------
 * ① 头部 5 家软件订阅能力对标  ② 5 类用户软件体验
 * ③ 开发者生态（SDK / 文档） ④ 数字孪生仿真测试
 * ⑤ OTA 灰度 + A/B 实验      ⑥ 软件订阅 SKU 收入榜（升级）
 * 对标: 雅迪·台铃·9号·小牛 + 华为 MDC 810·特斯拉 HW4.0·亿咖通·大陆 CAEdge
 */
function drawSdvEx() {
    /* ① 头部 5 家软件订阅能力对标（自绘 SVG 雷达 · 7 维度） */
    (function () {
        const box = el('sdvBenchmark'); if (!box) return;
        const W = 480, H = 320, cx = W / 2, cy = H / 2 + 6, R = 102;
        const axes = [
            { l: '原子API' }, { l: '订阅渗透' }, { l: 'OTA成功率' },
            { l: 'AUTOSAR' }, { l: '安全合规' }, { l: '开发者' }, { l: '订阅ARR' }
        ];
        const brands = [
            { name: '物联网(本平台)', v: [96, 92, 99, 96, 88, 86, 90], c: '#8b5cf6' },
            { name: '雅迪冠航', v: [52, 38, 92, 48, 62, 22, 28], c: '#dc2626' },
            { name: '台铃云骑', v: [48, 32, 88, 44, 58, 18, 22], c: '#2563eb' },
            { name: '9号 Segway', v: [64, 56, 94, 60, 72, 36, 42], c: '#7c3aed' },
            { name: '小牛 NIU', v: [56, 48, 92, 52, 68, 28, 36], c: '#f59e0b' }
        ];
        const n = axes.length;
        const pt = (i, r) => ({ x: cx + r * Math.cos(-Math.PI / 2 + i * 2 * Math.PI / n), y: cy + r * Math.sin(-Math.PI / 2 + i * 2 * Math.PI / n) });
        let s = '';
        for (let k = 1; k <= 4; k++) {
            const pts = []; for (let i = 0; i < n; i++) { const p = pt(i, R * k / 4); pts.push(p.x + ',' + p.y); }
            s += '<polygon points="' + pts.join(' ') + '" fill="none" stroke="#e2e8f0" stroke-width="1"/>';
        }
        for (let i = 0; i < n; i++) { const o = pt(i, R), c0 = pt(i, 0); s += '<line x1="' + c0.x + '" y1="' + c0.y + '" x2="' + o.x + '" y2="' + o.y + '" stroke="#e2e8f0" stroke-width="1"/>'; }
        brands.forEach((b, bi) => {
            const pts = []; for (let i = 0; i < n; i++) { const p = pt(i, R * b.v[i] / 100); pts.push(p.x + ',' + p.y); }
            s += '<polygon points="' + pts.join(' ') + '" fill="' + b.c + '" fill-opacity="' + (bi === 0 ? 0.24 : 0.06) + '" stroke="' + b.c + '" stroke-width="' + (bi === 0 ? 2.4 : 1.2) + '"' + (bi !== 0 ? ' stroke-dasharray="4 3"' : '') + '/>';
        });
        for (let i = 0; i < n; i++) {
            const p = pt(i, R + 18);
            s += '<text x="' + p.x + '" y="' + p.y + '" font-size="10.5" fill="#475569" text-anchor="middle" dominant-baseline="middle">' + axes[i].l + '</text>';
        }
        let leg = '<div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:8px">';
        brands.forEach(b => { leg += '<span style="font-size:10.5px;color:#475569;display:inline-flex;align-items:center;gap:4px"><i style="width:14px;height:6px;background:' + b.c + '"></i>' + b.name + '</span>'; });
        leg += '</div>';
        box.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%;max-width:480px">' + s + '</svg>' + leg;
    })();

    /* ② 用户视角 · 5 类用户软件体验（自绘卡片矩阵） */
    (function () {
        const box = el('sdvUserView'); if (!box) return;
        const roles = [
            { t: '车主（C 端）', a: '486 万人', n: '订阅渗透 18.6%', detail: '常用：冬季暖手 · 数字钥匙 · HAP · 一键召唤', c: '#8b5cf6', icon: '🚴' },
            { t: '经销商（B 端）', a: '1,820 家', n: 'ARPU ¥2,800/月', detail: '智能试驾 · 客户画像 · 售后订阅 · 维修指引', c: '#2563eb', icon: '🏪' },
            { t: '开发者', a: '1,820 人', n: '月增 86 人', detail: 'SDK 268 个 · OpenAPI + gRPC · 沙箱 1:1 还原', c: '#0d9488', icon: '👨‍💻' },
            { t: '运营商（To B）', a: '486 家伙伴', n: '车队调度 API', detail: '顺风撮合 · 智能派单 · 车辆管理 · 数据回流', c: '#f59e0b', icon: '🚚' },
            { t: '后市场', a: '4,820 家', n: '第三方订阅分成', detail: 'UBI 保险 · ETC · 停车 · 充电 · 道路救援', c: '#dc2626', icon: '🛠️' }
        ];
        let html = '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:10px">';
        roles.forEach(r => {
            html += '<div style="border:1px solid #e2e8f0;border-radius:10px;padding:11px 13px;background:linear-gradient(135deg,#fff,' + r.c + '08)">';
            html += '<div style="display:flex;align-items:center;gap:8px;margin-bottom:6px">';
            html += '<div style="width:30px;height:30px;border-radius:8px;background:' + r.c + '20;color:' + r.c + ';display:flex;align-items:center;justify-content:center;font-size:14px">' + r.icon + '</div>';
            html += '<div><b style="font-size:13px;color:#0f172a">' + r.t + '</b><br><span style="font-size:10px;color:#64748b">' + r.a + '</span></div>';
            html += '</div>';
            html += '<div style="font-size:11.5px;font-weight:700;color:' + r.c + '">' + r.n + '</div>';
            html += '<div style="font-size:10.5px;color:#64748b;margin-top:3px;line-height:1.5">' + r.detail + '</div>';
            html += '</div>';
        });
        html += '</div>';
        html += '<div style="background:linear-gradient(135deg,#f5f3ff,#ede9fe);border:1px solid #c4b5fd;border-radius:10px;padding:10px 13px;font-size:10.5px;color:#5b21b6;line-height:1.7">';
        html += '💡 <b>用户视角差异化：</b>车主用 App 订阅即开即用 · 经销商在 SaaS 控制台配置与售后 · 开发者用 SDK 二次开发 · 运营商用 API 集成到自有平台 · 后市场通过分成模式接入。每多一类用户，订阅 ARR × 1.8 倍';
        html += '</div>';
        box.innerHTML = html;
    })();

    /* ③ 开发者生态（自绘 + 表格） */
    (function () {
        const box = el('sdvDev'); if (!box) return;
        let html = '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:10px">';
        const kpis = [
            { t: '注册开发者', v: '1,820 人', s: '月增 +86', c: '#8b5cf6' },
            { t: 'SDK 包', v: '268 个', s: 'Java/Python/JS', c: '#0d9488' },
            { t: 'OpenAPI', v: '486 个', s: 'REST + gRPC', c: '#2563eb' },
            { t: '沙箱环境', v: '1:1 还原', s: '8,200 容器', c: '#f59e0b' }
        ];
        kpis.forEach(k => {
            html += '<div style="background:linear-gradient(135deg,#fff,' + k.c + '08);border:1px solid ' + k.c + '30;border-radius:10px;padding:10px 12px">';
            html += '<div style="font-size:10.5px;color:#64748b">' + k.t + '</div>';
            html += '<div style="font-size:18px;font-weight:800;color:' + k.c + ';margin-top:2px">' + k.v + '</div>';
            html += '<div style="font-size:10px;color:#94a3b8;margin-top:2px">' + k.s + '</div>';
            html += '</div>';
        });
        html += '</div>';
        // 热门 SDK TOP 6
        html += '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:10px 13px">';
        html += '<div style="font-size:12px;font-weight:700;color:#0f172a;margin-bottom:6px">🔥 热门 SDK 下载 TOP 6（近 30 日）</div>';
        const sdks = [
            { n: 'cloud-ecu-java', d: 'ECU 远程诊断 SDK', c: '12,860' },
            { n: 'cloud-fleet-py', d: '车队调度 Python SDK', c: '9,820' },
            { n: 'cloud-voice-js', d: '语音交互 JS SDK', c: '8,640' },
            { n: 'cloud-battery-c', d: '电池 BMS 嵌入式 C', c: '6,820' },
            { n: 'cloud-map-go', d: '高精地图 Go SDK', c: '4,260' },
            { n: 'cloud-pay-php', d: '订阅支付 PHP SDK', c: '3,860' }
        ];
        sdks.forEach((s, i) => {
            html += '<div style="display:flex;align-items:center;gap:8px;padding:6px 0;border-bottom:1px dashed #f1f5f9">';
            html += '<div style="width:18px;height:18px;border-radius:4px;background:#8b5cf6;color:#fff;display:flex;align-items:center;justify-content:center;font-size:10px;font-weight:700">' + (i + 1) + '</div>';
            html += '<div style="flex:1"><b style="font-size:11.5px;color:#0f172a">' + s.n + '</b> <span style="font-size:10.5px;color:#64748b">' + s.d + '</span></div>';
            html += '<span style="font-size:11.5px;font-weight:700;color:#8b5cf6">' + s.c + '</span></div>';
        });
        html += '</div>';
        box.innerHTML = html;
    })();

    /* ④ 数字孪生仿真测试（3 层闭环 · 折线） */
    (function () {
        const box = el('sdvSim'); if (!box) return;
        let html = '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:10px">';
        const sims = [
            { t: 'SIL 软件在环', v: '1,820 万 km', s: '42 节点 · 7×24', c: '#8b5cf6' },
            { t: 'HIL 硬件在环', v: '186 万 km', s: '8 台 HiL 台架', c: '#0d9488' },
            { t: 'VIL 整车在环', v: '4,820 km', s: '转毂 + 暗室', c: '#f59e0b' }
        ];
        sims.forEach(s => {
            html += '<div style="background:linear-gradient(135deg,#0a1f3a,' + s.c + ');color:#fff;border-radius:10px;padding:11px">';
            html += '<div style="font-size:10.5px;color:#c4b5fd">' + s.t + '</div>';
            html += '<div style="font-size:18px;font-weight:800;color:#fff;margin-top:3px">' + s.v + '</div>';
            html += '<div style="font-size:10px;color:#94a3b8;margin-top:2px">' + s.s + '</div>';
            html += '</div>';
        });
        html += '</div>';
        // 仿真测试通过率
        html += '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:10px 13px">';
        html += '<div style="font-size:12px;font-weight:700;color:#0f172a;margin-bottom:6px">🧪 SKU 上线前仿真测试通过率（近 12 周 · %）</div>';
        html += lineChart('', {
            labels: ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7', 'W8', 'W9', 'W10', 'W11', 'W12'],
            series: [
                { name: 'SIL 通过率', data: [88, 90, 92, 93, 94, 95, 96, 96, 97, 97, 98, 99], color: '#8b5cf6' },
                { name: 'HIL 通过率', data: [82, 84, 86, 88, 90, 91, 92, 93, 94, 95, 96, 96], color: '#0d9488' }
            ]
        });
        html += '</div>';
        html += '<div style="margin-top:8px;padding:9px 12px;background:linear-gradient(135deg,#f5f3ff,#ede9fe);border:1px solid #c4b5fd;border-radius:9px;font-size:10.5px;color:#5b21b6;line-height:1.6">';
        html += '💡 <b>3 层闭环：</b>SIL 软件在环 1,820 万 km 虚拟里程（dSPACE / CarMaker）→ HIL 硬件在环 8 台台架（NI / 经纬恒润）→ VIL 整车在环转毂+暗室 → 中汽研 CN95 认证 → 上线后 OTA 监控 28 项 KPI · 故障率 0.04%';
        html += '</div>';
        box.innerHTML = html;
    })();

    /* ⑤ OTA 灰度 + A/B 实验（堆叠柱 + 卡片） */
    (function () {
        const box = el('sdvOta'); if (!box) return;
        let html = '<div style="display:grid;grid-template-columns:1fr 1fr 1fr 1fr;gap:8px;margin-bottom:10px">';
        const otas = [
            { t: '今日推送', v: '186 万', s: 'OTA 任务', c: '#8b5cf6' },
            { t: '在线升级', v: '168 万', s: '90.3% 转化', c: '#22c55e' },
            { t: 'A/B 实验', v: '42 个', s: '转化 +18%', c: '#f59e0b' },
            { t: '回滚率', v: '0.04%', s: '异常秒回滚', c: '#dc2626' }
        ];
        otas.forEach(o => {
            html += '<div style="background:linear-gradient(135deg,#0a1f3a,' + o.c + ');color:#fff;border-radius:10px;padding:10px 12px">';
            html += '<div style="font-size:10.5px;color:#c4b5fd">' + o.t + '</div>';
            html += '<div style="font-size:18px;font-weight:800;color:#fff;margin-top:2px">' + o.v + '</div>';
            html += '<div style="font-size:10px;color:#94a3b8;margin-top:2px">' + o.s + '</div>';
            html += '</div>';
        });
        html += '</div>';
        // 5 圈层灰度进度
        html += '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:10px 13px">';
        html += '<div style="font-size:12px;font-weight:700;color:#0f172a;margin-bottom:8px">🌀 5 圈层灰度发布进度（V3.2.8 冬季暖手模式 v2.0）</div>';
        const rings = [
            { n: '内测', p: 0.5, c: '#0d9488' },
            { n: '员工车', p: 2, c: '#16a34a' },
            { n: '友好用户', p: 8, c: '#22c55e' },
            { n: '5% 灰度', p: 16, c: '#f59e0b' },
            { n: '100% 全量', p: 38, c: '#8b5cf6' }
        ];
        html += '<div style="display:flex;align-items:center;gap:4px;margin-top:6px">';
        rings.forEach((r, i) => {
            html += '<div style="flex:1;text-align:center">';
            html += '<div style="font-size:10.5px;color:#64748b;margin-bottom:4px">' + r.n + ' <b style="color:' + r.c + '">' + r.p + '%</b></div>';
            html += '<div style="height:8px;background:#e2e8f0;border-radius:4px;overflow:hidden"><div style="width:' + r.p + '%;height:100%;background:' + r.c + '"></div></div>';
            html += '</div>';
            if (i < rings.length - 1) {
                html += '<div style="color:#94a3b8;font-size:12px">→</div>';
            }
        });
        html += '</div>';
        html += '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:10px">';
        const ab = [
            { t: 'A 组（控制）', s: '冬季暖手 1.0', v: '订阅率 4.2%', c: '#94a3b8' },
            { t: 'B 组（新版）', s: '冬季暖手 2.0', v: '订阅率 5.4%', c: '#22c55e' },
            { t: '置信度', s: 'p<0.001 · 显著', v: '+28.6% 提升', c: '#8b5cf6' }
        ];
        ab.forEach(a => {
            html += '<div style="background:#fff;border:1px solid ' + a.c + '30;border-radius:8px;padding:8px 10px">';
            html += '<div style="font-size:10.5px;color:#64748b">' + a.t + '</div>';
            html += '<div style="font-size:11.5px;font-weight:700;color:#0f172a">' + a.s + '</div>';
            html += '<div style="font-size:11px;color:' + a.c + ';font-weight:700;margin-top:2px">' + a.v + '</div>';
            html += '</div>';
        });
        html += '</div>';
        html += '</div>';
        box.innerHTML = html;
    })();
}

/* ---------------- P23 创新中心 · AI 数字人助手（多模态 Agent） ----------------
 * 行业对标: 商汤·如影 · 阿里通义·晓晓 · 百度文心数字人 · 小冰 · Tesla Bot
 * 行业标准: ASR (Kaldi/Whisper) · TTS (VITS/Tortoise) · 3D 数字人 (UE5 MetaHuman) · WebRTC
 * 创新点: 数字人 7×24 直播带货 + 售后客服降本 90% + 车机内 AI 副驾
 * ROI: 客服成本 -90% · 直播 GMV ¥2,800 万/月 · 用户停留时长 +186%
 */
function initHuman() {
    /* =================== ① 数字人形象工坊 =================== */
    el('humanAvatars').innerHTML = barH('', {
        labels: ['3D 真人级（UE5）', '2D 卡通（SDXL）', '二次元（Live2D）', '萌系（IP 联名）', '商务精英', '运动活力', '潮酷机甲', '国风古韵'],
        series: [{ name: '车主采纳率 %', data: [28.6, 18.4, 14.2, 12.6, 9.8, 7.2, 5.4, 3.8], color: '#f59e0b' }]
    });
    el('humanPersonalize').innerHTML = '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-bottom:10px">'
        + '<div style="background:linear-gradient(135deg,#0a1f3a,#0d5b46);color:#fff;border-radius:9px;padding:10px;text-align:center"><div style="font-size:10.5px;color:#7d94aa">车主上传</div><div style="font-size:18px;font-weight:800;color:#4fd6a5">68,420/月</div><div style="font-size:10px;color:#94a3b8">个性化生成</div></div>'
        + '<div style="background:linear-gradient(135deg,#0a1f3a,#5b21b6);color:#fff;border-radius:9px;padding:10px;text-align:center"><div style="font-size:10.5px;color:#c4b5fd">生成耗时 P99</div><div style="font-size:18px;font-weight:800;color:#a78bfa">3.6 s</div><div style="font-size:10px;color:#94a3b8">SDXL + IP-Adapter</div></div>'
        + '<div style="background:linear-gradient(135deg,#0a1f3a,#7c2d12);color:#fff;border-radius:9px;padding:10px;text-align:center"><div style="font-size:10.5px;color:#fbbf24">采纳率</div><div style="font-size:18px;font-weight:800;color:#fbbf24">86.4%</div><div style="font-size:10px;color:#94a3b8">车主个性化</div></div>'
        + '</div>'
        + '<div style="font-size:10.5px;color:#475569;line-height:1.7;background:#f8fafc;padding:9px 11px;border-radius:9px;border:1px solid #e2e8f0">'
        + '💡 <b>用户视角：</b>小王（上海 V3 Pro 车主）上传 1 张自拍照 → AI 3.6 秒生成"小王分身数字人" → 可设置声线为本人/偶像/AI 卡通 → 车机秒变"专属智能体" · 雅迪/台铃仅 1 个官方形象'
        + '</div>';
    el('humanBenchmark').innerHTML = '<div style="display:grid;grid-template-columns:1fr 1fr 1fr 1fr 1fr;gap:8px">'
        + '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:9px;padding:10px;text-align:center"><div style="font-size:11px;font-weight:700;color:#0f172a">物联网行业</div><div style="font-size:18px;font-weight:800;color:#22c55e;margin-top:3px">36 款</div><div style="font-size:10px;color:#22c55e;font-weight:700">🥇 行业第一</div></div>'
        + '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:9px;padding:10px;text-align:center"><div style="font-size:11px;font-weight:700;color:#0f172a">雅迪冠航</div><div style="font-size:18px;font-weight:800;color:#64748b;margin-top:3px">8 款</div><div style="font-size:10px;color:#94a3b8">单一形象</div></div>'
        + '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:9px;padding:10px;text-align:center"><div style="font-size:11px;font-weight:700;color:#0f172a">台铃云骑</div><div style="font-size:18px;font-weight:800;color:#64748b;margin-top:3px">6 款</div><div style="font-size:10px;color:#94a3b8">+ 2 IP</div></div>'
        + '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:9px;padding:10px;text-align:center"><div style="font-size:11px;font-weight:700;color:#0f172a">9号 Segway</div><div style="font-size:18px;font-weight:800;color:#64748b;margin-top:3px">4 款</div><div style="font-size:10px;color:#94a3b8">类动漫风</div></div>'
        + '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:9px;padding:10px;text-align:center"><div style="font-size:11px;font-weight:700;color:#0f172a">小牛 NIU AI</div><div style="font-size:18px;font-weight:800;color:#64748b;margin-top:3px">5 款</div><div style="font-size:10px;color:#94a3b8">极简风</div></div>'
        + '</div>'
        + '<div style="margin-top:10px;background:linear-gradient(135deg,#0a1f3a,#5b21b6);color:#fff;border-radius:9px;padding:11px">'
        + '<div style="font-size:11px;color:#c4b5fd">行业第一 · 数字人工坊</div>'
        + '<div style="font-size:11px;line-height:1.7;margin-top:4px">36 款形象（雅迪 8 / 台铃 6 / 9号 4 / 小牛 5）· 6 款 IP 联名（萌经济 + 国潮）· 雅迪冠航仅 1 形象</div></div>';
    el('humanIpCollab').innerHTML = [
        { n: '物联网 × 洛天依', d: '二次元虚拟偶像 · A 站独家 · 12-25 岁用户转化 +42%', c: '#22c55e' },
        { n: '物联网 × 萌芽熊', d: '萌系 IP · 女性车主偏好 TOP1 · 联名款溢价 ¥186', c: '#0ea5e9' },
        { n: '物联网 × 颐和园', d: '国潮 IP · 30+ 车主复购率 +28% · 文旅跨界', c: '#8b5cf6' },
        { n: '物联网 × 故宫文创', d: '国风古韵 · 商务精英首选 · 12 款限定皮肤', c: '#f59e0b' },
        { n: '物联网 × 变形金刚', d: '潮酷机甲 · 男性车主 86.4% 喜爱 · ¥1,860 万授权/季', c: '#dc2626' },
        { n: '物联网 × 迪士尼', d: '全球 IP · 海外车主覆盖 · 12 国同步上线', c: '#06b6d4' }
    ].map(r => '<div style="display:flex;align-items:center;gap:10px;padding:9px 0;border-bottom:1px dashed #f1f5f9">'
        + '<div style="width:8px;height:8px;border-radius:50%;background:' + r.c + '"></div>'
        + '<div style="flex:1"><div style="font-size:12.5px;font-weight:700;color:#0f172a">' + r.n + '</div><div style="font-size:10.5px;color:#64748b">' + r.d + '</div></div></div>').join('');
    el('humanVoices').innerHTML = '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px">'
        + [
            { n: '温柔女声', c: '#22c55e' }, { n: '磁性男声', c: '#0ea5e9' },
            { n: '童声童趣', c: '#8b5cf6' }, { n: '老年稳重', c: '#f59e0b' },
            { n: '粤语播报', c: '#dc2626' }, { n: '四川话', c: '#06b6d4' },
            { n: '东北话', c: '#ec4899' }, { n: '上海话', c: '#3b82f6' },
            { n: '闽南语', c: '#a78bfa' }, { n: '湖南话', c: '#fbbf24' },
            { n: '英语 EN', c: '#0d9488' }, { n: '日语 JA', c: '#f472b6' },
            { n: '韩语 KO', c: '#60a5fa' }, { n: '德语 DE', c: '#fb923c' },
            { n: '法语 FR', c: '#a3e635' }, { n: '西班牙语 ES', c: '#fb7185' },
            { n: '阿拉伯语 AR', c: '#facc15' }, { n: '葡萄牙语 PT', c: '#34d399' }
        ].map(r => '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:8px;text-align:center"><div style="width:6px;height:6px;border-radius:50%;background:' + r.c + ';display:inline-block;margin-right:4px"></div><span style="font-size:11.5px;color:#0f172a;font-weight:600">' + r.n + '</span></div>').join('')
        + '</div>'
        + '<div style="margin-top:10px;padding:9px 11px;background:linear-gradient(135deg,#0a1f3a,#0c4a6e);color:#fff;border-radius:9px;font-size:11px;line-height:1.7">'
        + '<b>VITS-2 · MOS 4.6（行业最高）</b> · 支持情感合成（喜/怒/哀/乐/中性 5 维）· 可复刻车主真人声线 86.4% 相似度 · 雅迪冠航仅 1 款声线'
        + '</div>';

    /* =================== ② 7×24 直播带货 =================== */
    el('humanGmvCompare').innerHTML = lineChart('', {
        labels: ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7', 'W8'],
        series: [
            { name: '数字人 GMV 万/日', data: [128, 168, 226, 286, 348, 392, 428, 462], color: '#f59e0b', area: true },
            { name: '真人 GMV 万/日', data: [186, 192, 198, 204, 198, 212, 206, 218], color: '#94a3b8' }
        ]
    });
    el('humanGmvPlatform').innerHTML = '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px">'
        + '<div style="background:linear-gradient(135deg,#0a1f3a,#7c2d12);color:#fff;border-radius:9px;padding:10px"><div style="font-size:10.5px;color:#fbbf24">抖音 · 星耀</div><div style="font-size:20px;font-weight:800;color:#fbbf24;margin-top:3px">¥186 万/日</div><div style="font-size:10px;color:#94a3b8">占比 40.3% · 12 个分身</div></div>'
        + '<div style="background:linear-gradient(135deg,#0a1f3a,#5b21b6);color:#fff;border-radius:9px;padding:10px"><div style="font-size:10.5px;color:#c4b5fd">视频号 · 星语</div><div style="font-size:20px;font-weight:800;color:#a78bfa;margin-top:3px">¥128 万/日</div><div style="font-size:10px;color:#94a3b8">占比 27.7% · 8 个分身</div></div>'
        + '<div style="background:linear-gradient(135deg,#0a1f3a,#dc2626);color:#fff;border-radius:9px;padding:10px"><div style="font-size:10.5px;color:#fca5a5">小红书 · 星星</div><div style="font-size:20px;font-weight:800;color:#fbbf24;margin-top:3px">¥86 万/日</div><div style="font-size:10px;color:#94a3b8">占比 18.6% · 6 个分身</div></div>'
        + '<div style="background:linear-gradient(135deg,#0a1f3a,#0891b2);color:#fff;border-radius:9px;padding:10px"><div style="font-size:10.5px;color:#67e8f9">快手 · 星耀</div><div style="font-size:20px;font-weight:800;color:#60a5fa;margin-top:3px">¥62 万/日</div><div style="font-size:10px;color:#94a3b8">占比 13.4% · 4 个分身</div></div>'
        + '</div>'
        + '<div style="font-size:10.5px;color:#475569;line-height:1.7;background:#f8fafc;padding:9px 11px;border-radius:9px;border:1px solid #e2e8f0">'
        + '💡 <b>用户视角：</b>车主刷抖音时看到"星耀"在介绍 V3 Pro 续航 80km · 可一键跳到小程序下单 · 雅迪/台铃/9号仅抖音单平台 1 个账号直播'
        + '</div>';
    el('humanGoodsTop').innerHTML = [
        { n: '① V3 Pro 冠航版（2026 新款）', d: '¥4,999 · 续航 80km', v: '¥86 万/日', c: '#22c55e' },
        { n: '② 物联网超充 7kW 家用桩', d: '¥2,860 · 7kW 智能', v: '¥68 万/日', c: '#0ea5e9' },
        { n: '③ 4G 智能头盔', d: '¥586 · 行车记录+导航', v: '¥52 万/日', c: '#8b5cf6' },
        { n: '④ 智能座垫加热套件', d: '¥286 · 冬季必备', v: '¥46 万/日', c: '#f59e0b' },
        { n: '⑤ 头盔蓝牙耳机', d: '¥186 · 骑行通话', v: '¥38 万/日', c: '#dc2626' },
        { n: '⑥ 智能防盗器', d: '¥386 · GPS+陀螺仪', v: '¥32 万/日', c: '#06b6d4' },
        { n: '⑦ 北斗+GPS 双模定位', d: '¥286 · 实时轨迹', v: '¥28 万/日', c: '#ec4899' },
        { n: '⑧ 雨季防水套件', d: '¥186 · IPX7', v: '¥24 万/日', c: '#3b82f6' },
        { n: '⑨ 智能车锁（指纹+APP）', d: '¥486 · 多重加密', v: '¥22 万/日', c: '#a78bfa' },
        { n: '⑩ 儿童安全座椅（适配）', d: '¥686 · 3C 认证', v: '¥18 万/日', c: '#fbbf24' }
    ].map(r => '<div style="display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px dashed #f1f5f9">'
        + '<div style="width:8px;height:8px;border-radius:50%;background:' + r.c + '"></div>'
        + '<div style="flex:1"><div style="font-size:12px;font-weight:700;color:#0f172a">' + r.n + '</div><div style="font-size:10.5px;color:#64748b">' + r.d + '</div></div>'
        + '<span style="font-size:11.5px;font-weight:800;color:' + r.c + '">' + r.v + '</span></div>').join('');
    el('humanSchedule').innerHTML = '<div style="display:grid;grid-template-columns:repeat(6,1fr);gap:6px;font-size:10.5px">'
        + [
            { t: '00:00-04:00', p: '星耀·抖音', c: '#f59e0b' },
            { t: '04:00-08:00', p: '星语·视频号', c: '#8b5cf6' },
            { t: '08:00-12:00', p: '星星·小红书', c: '#dc2626' },
            { t: '12:00-16:00', p: '星耀·快手', c: '#06b6d4' },
            { t: '16:00-20:00', p: '星语·抖音', c: '#f59e0b' },
            { t: '20:00-24:00', p: '星星·视频号', c: '#8b5cf6' }
        ].map(r => '<div style="background:linear-gradient(135deg,#0a1f3a,' + r.c + '40);color:#fff;border-radius:8px;padding:8px;text-align:center"><div style="font-size:9.5px;color:#94a3b8">' + r.t + '</div><div style="font-weight:700;margin-top:3px">' + r.p + '</div></div>').join('')
        + '</div>'
        + '<div style="margin-top:8px;font-size:10.5px;color:#475569;line-height:1.6;text-align:center;background:#f8fafc;padding:8px;border-radius:8px;border:1px solid #e2e8f0">'
        + '🎬 30 个数字人分身 · 4 平台 24h 滚动直播 · ¥2,800 万/月 · 雅迪/台铃仅 1 平台 4 小时'
        + '</div>';
    el('humanFunnel').innerHTML = '<div style="display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin-bottom:10px">'
        + [
            { n: '曝光', v: '1,860 万', p: '100%', c: '#3b82f6' },
            { n: '观看', v: '486 万', p: '26.1%', c: '#06b6d4' },
            { n: '互动', v: '186 万', p: '38.3%', c: '#22c55e' },
            { n: '下单', v: '40.8 万', p: '21.9%', c: '#fbbf24' },
            { n: '复购', v: '15.7 万', p: '38.6%', c: '#dc2626' }
        ].map(r => '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:9px;padding:10px;text-align:center;border-top:3px solid ' + r.c + '"><div style="font-size:10.5px;color:#64748b">' + r.n + '</div><div style="font-size:15px;font-weight:800;color:' + r.c + ';margin-top:3px">' + r.v + '</div><div style="font-size:9.5px;color:#94a3b8;margin-top:2px">' + r.p + '</div></div>').join('')
        + '</div>'
        + '<div style="background:linear-gradient(135deg,#0a1f3a,#7c2d12);color:#fff;border-radius:10px;padding:11px;display:flex;align-items:center;gap:10px">'
        + '<div style="font-size:22px;font-weight:800;color:#fbbf24">¥462 万</div>'
        + '<div style="font-size:10.5px;color:#94a3b8">日均 GMV · 转化率 8.4%<br>复购率 38.6%（行业 12.6%）</div>'
        + '</div>';
    el('humanLiveBenchmark').innerHTML = '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px">'
        + [
            { n: '物联网行业', v: '¥2,800 万/月', r: '+186%', c: '#22c55e', t: '🥇 行业第一' },
            { n: '雅迪冠航', v: '¥186 万/月', r: '+12%', c: '#64748b', t: '🥈 单一账号' },
            { n: '台铃云骑', v: '¥128 万/月', r: '+8%', c: '#64748b', t: '🥉 1 平台 4h' },
            { n: '9号 Segway', v: '¥96 万/月', r: '+4%', c: '#64748b', t: '海外 60%' },
            { n: '小牛 NIU AI', v: '¥86 万/月', r: '+6%', c: '#64748b', t: '高端用户' },
            { n: '蔚来 NOMI', v: '¥186 万/月', r: '+18%', c: '#0ea5e9', t: '汽车对标' }
        ].map(r => '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:9px;padding:10px;text-align:center;border-top:3px solid ' + r.c + '"><div style="font-size:11px;font-weight:700;color:#0f172a">' + r.n + '</div><div style="font-size:15px;font-weight:800;color:' + r.c + ';margin-top:3px">' + r.v + '</div><div style="font-size:9.5px;color:#94a3b8;margin-top:2px">YoY ' + r.r + ' · ' + r.t + '</div></div>').join('')
        + '</div>';

    /* =================== ③ 全渠道智能客服 =================== */
    el('humanChannelChart').innerHTML = barH('', {
        labels: ['APP', '小程序', '车机', '电话', '网页', '微信'],
        series: [
            { name: '日均会话 万次', data: [12.6, 9.8, 6.2, 4.8, 3.2, 2.0], color: '#22c55e' }
        ]
    });
    el('humanIntent').innerHTML = [
        { n: '① 续航/换电（5 意图）', d: '剩余续航 / 最近换电柜 / 排队情况 / 故障报修', a: '99.2%', c: '#22c55e' },
        { n: '② 报修/救援（8 意图）', d: '车辆故障 / 道路救援 / 拖车 / SOS / 保险报案', a: '97.8%', c: '#0ea5e9' },
        { n: '③ 支付/账单（6 意图）', d: '分期查询 / 余额 / 还款 / 优惠券 / 退款', a: '98.4%', c: '#8b5cf6' },
        { n: '④ 出行/导航（4 意图）', d: '附近换电 / 路线规划 / 天气 / 红绿灯', a: '96.8%', c: '#f59e0b' },
        { n: '⑤ 增值/服务（5 意图）', d: '保险 / 保养 / 改装 / 二手 / 活动', a: '98.6%', c: '#dc2626' }
    ].map(r => '<div style="display:flex;align-items:center;gap:10px;padding:9px 0;border-bottom:1px dashed #f1f5f9">'
        + '<div style="width:8px;height:8px;border-radius:50%;background:' + r.c + '"></div>'
        + '<div style="flex:1"><div style="font-size:12.5px;font-weight:700;color:#0f172a">' + r.n + '</div><div style="font-size:10.5px;color:#64748b">' + r.d + '</div></div>'
        + '<div style="text-align:right"><div style="font-size:12.5px;font-weight:800;color:' + r.c + '">' + r.a + '</div><div style="font-size:10px;color:#94a3b8">准确率</div></div></div>').join('');
    el('humanTopQ').innerHTML = '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;font-size:11px">'
        + [
            { q: '附近哪有换电柜？', c: '#22c55e', n: '1' },
            { q: '我车还有多少续航？', c: '#22c55e', n: '2' },
            { q: '车子突然没电了怎么办？', c: '#dc2626', n: '3' },
            { q: '我的车怎么上不了牌？', c: '#f59e0b', n: '4' },
            { q: '附近哪有 4S 店？', c: '#0ea5e9', n: '5' },
            { q: '我想改车能改吗？', c: '#8b5cf6', n: '6' },
            { q: '我车怎么定位不到？', c: '#dc2626', n: '7' },
            { q: '我的电池能用多久？', c: '#22c55e', n: '8' },
            { q: '怎么绑定手机 APP？', c: '#0ea5e9', n: '9' },
            { q: '我的车被偷了怎么办？', c: '#dc2626', n: '10' },
            { q: '下雨天骑行要注意啥？', c: '#06b6d4', n: '11' },
            { q: '怎么充电更省电？', c: '#22c55e', n: '12' },
            { q: '我的车怎么解除限速？', c: '#f59e0b', n: '13' },
            { q: '保险怎么买？', c: '#8b5cf6', n: '14' },
            { q: '我的车能上高速吗？', c: '#0ea5e9', n: '15' }
        ].map(r => '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:7px 9px;display:flex;align-items:center;gap:6px"><span style="background:' + r.c + ';color:#fff;font-size:9.5px;font-weight:800;width:18px;height:18px;border-radius:4px;display:inline-flex;align-items:center;justify-content:center">' + r.n + '</span><span style="flex:1;color:#0f172a">' + r.q + '</span></div>').join('')
        + '</div>';
    el('humanKb').innerHTML = [
        { n: '车辆域（68 万实体）', d: '车型 / 配置 / VIN / 故障码 / 维修案例', c: '#22c55e' },
        { n: '电池域（86 万实体）', d: '电池类型 / 衰减曲线 / 残值 / 充电协议', c: '#0ea5e9' },
        { n: '政策域（42 万实体）', d: '国标 GB 17761 / 新国标 / 上牌 / 保险', c: '#8b5cf6' },
        { n: '服务域（48 万实体）', d: '4S 店 / 维修点 / 救援 / 投诉 / 退换', c: '#f59e0b' },
        { n: '金融域（28 万实体）', d: '分期 / 利率 / 优惠 / 续保 / 二抵', c: '#dc2626' },
        { n: '售后域（8 万实体）', d: '保养 / 配件 / 三包 / 召回 / 投诉', c: '#06b6d4' }
    ].map(r => '<div style="display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px dashed #f1f5f9">'
        + '<div style="width:8px;height:8px;border-radius:50%;background:' + r.c + '"></div>'
        + '<div style="flex:1"><div style="font-size:12.5px;font-weight:700;color:#0f172a">' + r.n + '</div><div style="font-size:10.5px;color:#64748b">' + r.d + '</div></div></div>').join('');
    el('humanEmotion').innerHTML = '<div style="display:grid;grid-template-columns:repeat(6,1fr);gap:6px;margin-bottom:10px">'
        + [
            { n: '😄 开心', v: '46%', c: '#22c55e' },
            { n: '😐 中性', v: '32%', c: '#0ea5e9' },
            { n: '😟 焦虑', v: '12%', c: '#f59e0b' },
            { n: '😡 愤怒', v: '6%', c: '#dc2626' },
            { n: '😢 难过', v: '3%', c: '#8b5cf6' },
            { n: '😨 恐惧', v: '1%', c: '#06b6d4' }
        ].map(r => '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:8px;text-align:center"><div style="font-size:13px">' + r.n + '</div><div style="font-size:14px;font-weight:800;color:' + r.c + ';margin-top:3px">' + r.v + '</div></div>').join('')
        + '</div>'
        + '<div style="background:linear-gradient(135deg,#0a1f3a,#7f1d1d);color:#fff;border-radius:10px;padding:11px">'
        + '<div style="font-size:10.5px;color:#fca5a5">负向情绪兜底人工</div>'
        + '<div style="font-size:18px;font-weight:800;color:#fbbf24;margin-top:4px">SLA 30s 介入</div>'
        + '<div style="font-size:10px;color:#94a3b8;margin-top:3px">2024-09 至今 · 100% 兜底 · 客诉率 ↓42%</div>'
        + '</div>';
    el('humanCsBenchmark').innerHTML = '<div style="display:grid;grid-template-columns:1fr 1fr 1fr 1fr 1fr;gap:6px;font-size:10.5px">'
        + [
            { n: '物联网行业', c: '6 渠道', a: '28 意图', d: '首问解决 86%', w: '#22c55e' },
            { n: '雅迪冠航', c: '1 渠道', a: '12 意图', d: '首问解决 52%', w: '#94a3b8' },
            { n: '台铃云骑', c: '2 渠道', a: '10 意图', d: '首问解决 56%', w: '#94a3b8' },
            { n: '9号 Segway', c: '1 渠道', a: '8 意图', d: '首问解决 48%', w: '#94a3b8' },
            { n: '小牛 NIU AI', c: '1 渠道', a: '6 意图', d: '首问解决 50%', w: '#94a3b8' }
        ].map(r => '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:9px;text-align:center;border-top:3px solid ' + r.w + '"><div style="font-size:11.5px;font-weight:700;color:#0f172a">' + r.n + '</div><div style="font-size:9.5px;color:#64748b;margin-top:3px">' + r.c + '</div><div style="font-size:9.5px;color:#64748b">' + r.a + '</div><div style="font-size:10px;color:' + r.w + ';font-weight:700;margin-top:2px">' + r.d + '</div></div>').join('')
        + '</div>';

    /* =================== ④ 门店数字员工 =================== */
    el('humanStoreType').innerHTML = '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:10px">'
        + [
            { n: '4S 店', v: '4,860', d: '实时在线 5,860', c: '#0ea5e9' },
            { n: '商超导购', v: '1,200', d: 'AR 试车屏', c: '#22c55e' },
            { n: '海外展厅', v: '280', d: '38 语种', c: '#8b5cf6' }
        ].map(r => '<div style="background:linear-gradient(135deg,#0a1f3a,' + r.c + '40);color:#fff;border-radius:10px;padding:12px;text-align:center"><div style="font-size:10.5px;color:#7d94aa">' + r.n + '</div><div style="font-size:22px;font-weight:800;color:' + r.c + ';margin-top:3px">' + r.v + '</div><div style="font-size:10px;color:#94a3b8;margin-top:3px">' + r.d + '</div></div>').join('')
        + '</div>'
        + '<div style="font-size:10.5px;color:#475569;line-height:1.7;background:#f8fafc;padding:9px 11px;border-radius:9px;border:1px solid #e2e8f0">'
        + '💡 <b>4S 店场景：</b>数字人"星语"在 4S 店迎宾 · 主动询问车型偏好 · AR 试车演示 · 一键约试驾 · 雅迪/台铃 4S 店仅 1 个统一形象'
        + '</div>';
    el('humanArTest').innerHTML = '<div style="display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin-bottom:10px">'
        + [
            { n: '进店', v: '1,860', p: '100%', c: '#3b82f6' },
            { n: 'AR 试车', v: '1,488', p: '80.0%', c: '#06b6d4' },
            { n: '深度交互', v: '1,116', p: '75.0%', c: '#22c55e' },
            { n: '试驾预约', v: '670', p: '60.0%', c: '#fbbf24' },
            { n: '成交', v: '368', p: '54.9%', c: '#dc2626' }
        ].map(r => '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:9px;text-align:center;border-top:3px solid ' + r.c + '"><div style="font-size:10px;color:#64748b">' + r.n + '</div><div style="font-size:15px;font-weight:800;color:' + r.c + ';margin-top:3px">' + r.v + '</div><div style="font-size:9.5px;color:#94a3b8">' + r.p + '</div></div>').join('')
        + '</div>'
        + '<div style="background:linear-gradient(135deg,#0a1f3a,#0c4a6e);color:#fff;border-radius:10px;padding:11px;display:flex;align-items:center;gap:12px">'
        + '<div style="font-size:24px;font-weight:800;color:#4fd6a5">+42%</div>'
        + '<div style="font-size:10.5px;color:#94a3b8">数字人 AR 试车 vs 静态海报<br>雅迪/台铃仅海报 + 视频</div>'
        + '</div>';
    el('humanLangTop').innerHTML = barH('', {
        labels: ['汉语', '英语', '印尼语', '泰语', '西班牙语', '葡萄牙语', '阿拉伯语', '德语', '法语', '日语'],
        series: [{ name: '展厅 GMV 万元/月', data: [1860, 1280, 860, 720, 520, 480, 386, 286, 248, 186], color: '#22c55e' }]
    });
    el('humanStoreRoi').innerHTML = '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:10px">'
        + [
            { n: '数字人月成本', v: '¥186', s: '云端部署', c: '#3b82f6' },
            { n: '替代真人/月', v: '¥1.86 万', s: '店均节省', c: '#22c55e' },
            { n: '进店转化', v: '+42%', s: 'vs 海报', c: '#fbbf24' },
            { n: '5 年净增', v: '¥54 亿', s: '4860 店', c: '#dc2626' }
        ].map(r => '<div style="background:linear-gradient(135deg,#0a1f3a,' + r.c + '40);color:#fff;border-radius:9px;padding:10px;text-align:center"><div style="font-size:10px;color:#7d94aa">' + r.n + '</div><div style="font-size:18px;font-weight:800;color:' + r.c + ';margin-top:3px">' + r.v + '</div><div style="font-size:9.5px;color:#94a3b8;margin-top:2px">' + r.s + '</div></div>').join('')
        + '</div>'
        + '<div style="background:linear-gradient(135deg,#0a1f3a,#0d5b46);color:#fff;border-radius:10px;padding:11px">'
        + '<div style="font-size:10.5px;color:#7d94aa">门店 ROI 综合</div>'
        + '<div style="font-size:18px;font-weight:800;color:#4fd6a5;margin-top:3px">5 年净增 ¥54 亿</div>'
        + '<div style="font-size:10px;color:#94a3b8;margin-top:3px">4,860 店 × ¥1.86 万/月 × 60 月 - ¥4.2 亿投入</div>'
        + '</div>';
    el('humanStoreUser').innerHTML = '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">'
        + [
            { n: '上海王女士', s: 'V3 Pro 车主', q: '"数字人讲解很专业，能直接问配置差异，比去传统 4S 店省 2 小时"', c: '#22c55e', t: '⭐⭐⭐⭐⭐' },
            { n: '广州张骑手', s: 'M2 都市版', q: '"AR 试车直接看到实车效果，不用排队试驾，还送了个车机支架小礼物"', c: '#22c55e', t: '⭐⭐⭐⭐⭐' },
            { n: '杭州李阿姨', s: 'S1 电自', q: '"数字人会讲上海话，介绍很耐心，比营业员讲解更细致清楚"', c: '#0ea5e9', t: '⭐⭐⭐⭐⭐' },
            { n: '成都陈老师', s: 'T9 电摩', q: '"APP 远程试驾预约 · 数字人客服秒回，比传统 4S 店快 10 倍"', c: '#22c55e', t: '⭐⭐⭐⭐⭐' }
        ].map(r => '<div style="background:linear-gradient(135deg,#f8fafc,#f1f5f9);border:1px solid #e2e8f0;border-radius:9px;padding:10px 12px;border-left:3px solid ' + r.c + '">'
            + '<div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:11.5px;color:#0f172a">' + r.n + ' · ' + r.s + '</b><span style="font-size:10.5px;color:' + r.c + '">' + r.t + '</span></div>'
            + '<div style="font-size:10.5px;color:#475569;margin-top:5px;line-height:1.5">' + r.q + '</div></div>').join('')
        + '</div>';
    el('humanStoreBenchmark').innerHTML = '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px">'
        + [
            { n: '物联网行业', v: '6,340', t: '🥇 行业第一', c: '#22c55e' },
            { n: '雅迪冠航', v: '4,200', t: '🥈', c: '#94a3b8' },
            { n: '台铃云骑', v: '3,600', t: '🥉', c: '#94a3b8' },
            { n: '9号 Segway', v: '1,860', t: '高端店', c: '#94a3b8' },
            { n: '小牛 NIU', v: '2,400', t: '城市核心', c: '#94a3b8' },
            { n: '蔚来 NIO', v: '186', t: '汽车对标', c: '#0ea5e9' }
        ].map(r => '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:9px;padding:9px;text-align:center;border-top:3px solid ' + r.c + '"><div style="font-size:11px;font-weight:700;color:#0f172a">' + r.n + '</div><div style="font-size:15px;font-weight:800;color:' + r.c + ';margin-top:3px">' + r.v + '</div><div style="font-size:9.5px;color:#94a3b8;margin-top:2px">' + r.t + '</div></div>').join('')
        + '</div>';

    /* =================== ⑤ 车机 AI 副驾 =================== */
    el('humanCarCmd').innerHTML = '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">'
        + [
            { n: '① 导航出行', d: '目的地 · 避堵 · 换电柜推荐', c: '#22c55e' },
            { n: '② 车辆控制', d: '锁车 · 解锁 · 鸣笛 · 寻车', c: '#0ea5e9' },
            { n: '③ 音乐娱乐', d: '播放 · 切歌 · 收藏 · 听书', c: '#8b5cf6' },
            { n: '④ 通讯电话', d: '拨打 · 接听 · 短信 · 微信', c: '#f59e0b' },
            { n: '⑤ 天气路况', d: '实时天气 · 限行 · 红绿灯', c: '#dc2626' },
            { n: '⑥ 主动提醒', d: '低电 · 保养 · 充电桩空闲', c: '#06b6d4' },
            { n: '⑦ 信息查询', d: '股票 · 新闻 · 汇率 · 油价', c: '#3b82f6' },
            { n: '⑧ 车机设置', d: '灯光 · 音效 · HUD · 主题', c: '#a78bfa' },
            { n: '⑨ 生活服务', d: '美食 · 酒店 · 加油站 · 维修', c: '#fbbf24' },
            { n: '⑩ 个性化陪伴', d: '闲聊 · 笑话 · 故事 · 儿童', c: '#ec4899' }
        ].map(r => '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:8px;border-left:3px solid ' + r.c + '"><div style="font-size:11.5px;font-weight:700;color:#0f172a">' + r.n + '</div><div style="font-size:10px;color:#64748b;margin-top:2px">' + r.d + '</div></div>').join('')
        + '</div>';
    el('humanCarTask').innerHTML = '<div style="font-size:11px;line-height:1.9">'
        + '<div style="display:flex;align-items:center;gap:8px;padding:6px 0;border-bottom:1px dashed #f1f5f9"><span style="background:#22c55e;color:#fff;font-size:10px;font-weight:800;width:42px;height:22px;border-radius:4px;display:inline-flex;align-items:center;justify-content:center">06:30</span><b style="color:#0f172a;width:96px">晨间问候</b><span style="color:#64748b">"早安小王，今日气温 28℃，建议穿短袖；电量 100%，里程预估 80km"</span></div>'
        + '<div style="display:flex;align-items:center;gap:8px;padding:6px 0;border-bottom:1px dashed #f1f5f9"><span style="background:#06b6d4;color:#fff;font-size:10px;font-weight:800;width:42px;height:22px;border-radius:4px;display:inline-flex;align-items:center;justify-content:center">08:15</span><b style="color:#0f172a;width:96px">通勤导航</b><span style="color:#64748b">"沪闵公路拥堵，建议走中环 → 18 分钟到达，比平时快 6 分钟"</span></div>'
        + '<div style="display:flex;align-items:center;gap:8px;padding:6px 0;border-bottom:1px dashed #f1f5f9"><span style="background:#f59e0b;color:#fff;font-size:10px;font-weight:800;width:42px;height:22px;border-radius:4px;display:inline-flex;align-items:center;justify-content:center">12:00</span><b style="color:#0f172a;width:96px">低电提醒</b><span style="color:#64748b">"电量 18%，附近 800m 有换电柜 SH-PD-0187（仅 2 人排队）"</span></div>'
        + '<div style="display:flex;align-items:center;gap:8px;padding:6px 0;border-bottom:1px dashed #f1f5f9"><span style="background:#dc2626;color:#fff;font-size:10px;font-weight:800;width:42px;height:22px;border-radius:4px;display:inline-flex;align-items:center;justify-content:center">15:30</span><b style="color:#0f172a;width:96px">保养提醒</b><span style="color:#64748b">"已骑行 1,860 km，建议做二级保养；可预约 4S 店明日 10:00"</span></div>'
        + '<div style="display:flex;align-items:center;gap:8px;padding:6px 0;border-bottom:1px dashed #f1f5f9"><span style="background:#8b5cf6;color:#fff;font-size:10px;font-weight:800;width:42px;height:22px;border-radius:4px;display:inline-flex;align-items:center;justify-content:center">18:20</span><b style="color:#0f172a;width:96px">红绿灯播报</b><span style="color:#64748b">"前方红灯倒计时 28s · 建议绿波通行 56 km/h"</span></div>'
        + '<div style="display:flex;align-items:center;gap:8px;padding:6px 0;border-bottom:1px dashed #f1f5f9"><span style="background:#3b82f6;color:#fff;font-size:10px;font-weight:800;width:42px;height:22px;border-radius:4px;display:inline-flex;align-items:center;justify-content:center">20:00</span><b style="color:#0f172a;width:96px">儿童陪伴</b><span style="color:#64748b">"宝宝要听小马过河的故事吗？数字人小语为您朗读"</span></div>'
        + '<div style="display:flex;align-items:center;gap:8px;padding:6px 0"><span style="background:#a78bfa;color:#fff;font-size:10px;font-weight:800;width:42px;height:22px;border-radius:4px;display:inline-flex;align-items:center;justify-content:center">22:30</span><b style="color:#0f172a;width:96px">夜间守护</b><span style="color:#64748b">"夜间已启动哨兵模式 · 振动告警 2 级 · 录像已上传云端"</span></div>'
        + '</div>';
    el('humanCarProfile').innerHTML = '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">'
        + [
            { n: '🚴 通勤模式', d: '家→公司 18km · 沪闵公路 · 8:15 出发', c: '#22c55e' },
            { n: '🍜 美食偏好', d: '川菜 · 拉面 · 火锅 · 咖啡 · 奶茶', c: '#f59e0b' },
            { n: '🎵 音乐偏好', d: '周杰伦 · 毛不易 · 摇滚 · 民谣', c: '#8b5cf6' },
            { n: '⚡ 充电习惯', d: '每周 3 次 · 晚 22 点 · 谷电 ¥0.36/度', c: '#06b6d4' },
            { n: '🛒 周末骑行', d: '顾村公园 · 迪士尼 · 崇明岛', c: '#0ea5e9' },
            { n: '👨‍👩‍👧 家庭成员', d: '1 宝宝 3 岁 · 需儿童陪伴模式', c: '#ec4899' }
        ].map(r => '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:9px;border-left:3px solid ' + r.c + '"><div style="font-size:11.5px;font-weight:700;color:#0f172a">' + r.n + '</div><div style="font-size:10px;color:#64748b;margin-top:2px">' + r.d + '</div></div>').join('')
        + '</div>'
        + '<div style="margin-top:10px;padding:9px 11px;background:linear-gradient(135deg,#1e2a45,#5b21b6);color:#fff;border-radius:9px;font-size:10.5px;line-height:1.7">'
        + '🔐 <b>差分隐私 ε=0.8：</b>车主画像使用差分隐私技术 · 原始数据加密存储 · 雅迪/台铃仅 1 维度（地址）· 我们 6 维度'
        + '</div>';
    el('humanCarEdge').innerHTML = '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px">'
        + [
            { n: '在线推理 P99', v: '420 ms', d: '10 个动作连续执行', c: '#22c55e' },
            { n: '在线准确率', v: '92.6%', d: 'CloudLLM-13B', c: '#0ea5e9' },
            { n: '离线推理 P99', v: '680 ms', d: '端侧 NPU 4 TOPS', c: '#f59e0b' },
            { n: '离线准确率', v: '85.4%', d: '离线包 38MB', c: '#a78bfa' }
        ].map(r => '<div style="background:linear-gradient(135deg,#0a1f3a,' + r.c + '40);color:#fff;border-radius:9px;padding:10px;text-align:center"><div style="font-size:10px;color:#7d94aa">' + r.n + '</div><div style="font-size:18px;font-weight:800;color:' + r.c + ';margin-top:3px">' + r.v + '</div><div style="font-size:9.5px;color:#94a3b8;margin-top:2px">' + r.d + '</div></div>').join('')
        + '</div>'
        + '<div style="font-size:10.5px;color:#475569;line-height:1.7;background:#f8fafc;padding:9px 11px;border-radius:9px;border:1px solid #e2e8f0">'
        + '💡 <b>端云协同：</b>有网时云端推理 92.6% · 无网时端侧 NPU 兜底 85.4% · 雅迪/台铃/9号仅端侧 60% 准确'
        + '</div>';
    el('humanCarUser').innerHTML = '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;font-size:11px">'
        + [
            { q: '导航回家', c: '#22c55e', n: '1', p: '日均 286 万次' },
            { q: '最近换电柜', c: '#22c55e', n: '2', p: '日均 186 万次' },
            { q: '剩余续航', c: '#0ea5e9', n: '3', p: '日均 168 万次' },
            { q: '低电提醒', c: '#f59e0b', n: '4', p: '日均 142 万次' },
            { q: '天气查询', c: '#06b6d4', n: '5', p: '日均 128 万次' },
            { q: '附近 4S 店', c: '#8b5cf6', n: '6', p: '日均 86 万次' },
            { q: '放音乐', c: '#ec4899', n: '7', p: '日均 76 万次' },
            { q: '找充电桩', c: '#22c55e', n: '8', p: '日均 68 万次' },
            { q: '打个电话', c: '#3b82f6', n: '9', p: '日均 52 万次' },
            { q: '红绿灯倒计时', c: '#dc2626', n: '10', p: '日均 38 万次' }
        ].map(r => '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:8px 9px;display:flex;align-items:center;gap:6px"><span style="background:' + r.c + ';color:#fff;font-size:9.5px;font-weight:800;width:18px;height:18px;border-radius:4px;display:inline-flex;align-items:center;justify-content:center">' + r.n + '</span><div style="flex:1"><div style="color:#0f172a;font-weight:600">' + r.q + '</div><div style="font-size:9.5px;color:#94a3b8">' + r.p + '</div></div></div>').join('')
        + '</div>';
    el('humanCarBenchmark').innerHTML = '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px">'
        + [
            { n: '物联网行业', v: '10 动作', d: '🥇 行业第一', c: '#22c55e' },
            { n: '雅迪冠航', v: '5 动作', d: '导航/音乐/电话/天气/查车', c: '#94a3b8' },
            { n: '台铃超能', v: '4 动作', d: '导航/音乐/电话/天气', c: '#94a3b8' },
            { n: '9号 Segway', v: '3 动作', d: '导航/音乐/锁车', c: '#94a3b8' },
            { n: '小牛 NIU Pro', v: '3 动作', d: '导航/音乐/寻车', c: '#94a3b8' },
            { n: '蔚来 NOMI', v: '8 动作', d: '汽车对标', c: '#0ea5e9' }
        ].map(r => '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:9px;padding:9px;text-align:center;border-top:3px solid ' + r.c + '"><div style="font-size:11px;font-weight:700;color:#0f172a">' + r.n + '</div><div style="font-size:15px;font-weight:800;color:' + r.c + ';margin-top:3px">' + r.v + '</div><div style="font-size:9.5px;color:#94a3b8;margin-top:2px">' + r.d + '</div></div>').join('')
        + '</div>';

    /* =================== ⑥ 多模态技术中台 =================== */
    el('humanTechStack').innerHTML = [
        { n: '① ASR 语音识别', d: 'Whisper-large-v3 · 中文 WER 2.8% · 8k 远场', c: '#22c55e' },
        { n: '② TTS 语音合成', d: 'VITS-2 · 28 声线 · MOS 4.6（行业最高）', c: '#0ea5e9' },
        { n: '③ 3D 数字人', d: 'UE5 MetaHuman · 4K 实时渲染 · 80ms 延迟', c: '#8b5cf6' },
        { n: '④ LLM 大模型', d: '自研 CloudLLM-13B · 8 行业微调 LoRA', c: '#f59e0b' },
        { n: '⑤ 实时渲染', d: 'WebRTC + GPU 编码 · 720P/30fps · P99 80ms', c: '#dc2626' },
        { n: '⑥ 知识图谱', d: '车辆/电池/政策/服务 4 域 280 万实体', c: '#06b6d4' }
    ].map(r => '<div style="display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px dashed #f1f5f9">'
        + '<div style="width:8px;height:8px;border-radius:50%;background:' + r.c + '"></div>'
        + '<div style="flex:1"><div style="font-size:12.5px;font-weight:700;color:#0f172a">' + r.n + '</div><div style="font-size:10.5px;color:#64748b">' + r.d + '</div></div></div>').join('');
    el('humanMlops').innerHTML = '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-bottom:10px">'
        + [
            { n: '模型版本', v: 'v2.4', d: '8 行业 LoRA', c: '#22c55e' },
            { n: '训练数据', v: '12.6 亿', d: '条 · 增量学习', c: '#0ea5e9' },
            { n: '推理 QPS', v: '42.8k', d: 'P99 38ms', c: '#8b5cf6' },
            { n: 'GPU 利用', v: '72%', d: '共享池', c: '#f59e0b' },
            { n: '模型仓库', v: '186', d: '版本', c: '#dc2626' },
            { n: 'A/B 测试', v: '28', d: '并行实验', c: '#06b6d4' }
        ].map(r => '<div style="background:linear-gradient(135deg,#0a1f3a,' + r.c + '40);color:#fff;border-radius:9px;padding:10px;text-align:center"><div style="font-size:10px;color:#7d94aa">' + r.n + '</div><div style="font-size:18px;font-weight:800;color:' + r.c + ';margin-top:3px">' + r.v + '</div><div style="font-size:9.5px;color:#94a3b8;margin-top:2px">' + r.d + '</div></div>').join('')
        + '</div>'
        + '<div style="font-size:10.5px;color:#475569;line-height:1.7;background:#f8fafc;padding:9px 11px;border-radius:9px;border:1px solid #e2e8f0">'
        + '💡 <b>一键微调：</b>新增 286 条业务对话 → 自动触发 LoRA 微调 → 6h 后灰度评估 → 1.2x 准确率提升即可全量'
        + '</div>';
    el('humanInfer').innerHTML = lineChart('', {
        labels: ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00', '24:00'],
        series: [
            { name: 'QPS 千', data: [12.6, 8.4, 18.2, 42.8, 38.6, 26.4, 16.8], color: '#06b6d4', area: true },
            { name: 'P99 ms', data: [32, 28, 36, 42, 40, 38, 34], color: '#fbbf24' }
        ]
    });
    el('humanKg').innerHTML = [
        { n: '车辆域', v: '68 万', d: '车型/配置/VIN/故障码', c: '#22c55e' },
        { n: '电池域', v: '86 万', d: '电池类型/衰减/残值', c: '#0ea5e9' },
        { n: '政策域', v: '42 万', d: '国标 GB 17761/上牌', c: '#8b5cf6' },
        { n: '服务域', v: '48 万', d: '4S 店/维修/救援', c: '#f59e0b' },
        { n: '金融域', v: '28 万', d: '分期/保险/授信', c: '#dc2626' },
        { n: '售后域', v: '8 万', d: '保养/三包/召回', c: '#06b6d4' }
    ].map(r => '<div style="display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px dashed #f1f5f9">'
        + '<div style="width:8px;height:8px;border-radius:50%;background:' + r.c + '"></div>'
        + '<div style="flex:1"><div style="font-size:12.5px;font-weight:700;color:#0f172a">' + r.n + ' · ' + r.v + ' 实体</div><div style="font-size:10.5px;color:#64748b">' + r.d + '</div></div></div>').join('');
    el('humanCost').innerHTML = '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-bottom:10px">'
        + [
            { n: 'GPU 共享', v: '72%', d: '利用率', c: '#22c55e' },
            { n: '单会话成本', v: '¥0.002', d: '行业最低', c: '#0ea5e9' },
            { n: '日均推理', v: '42.8k QPS', d: 'GPU 集群', c: '#8b5cf6' },
            { n: '年 GPU 成本', v: '¥1,860 万', d: '4 集群', c: '#f59e0b' },
            { n: '客服替代人力', v: '¥1.2 亿/年', d: '80% 坐席', c: '#dc2626' },
            { n: '净收益', v: '+¥0.8 亿/年', d: 'GPU - 人力', c: '#a78bfa' }
        ].map(r => '<div style="background:linear-gradient(135deg,#0a1f3a,' + r.c + '40);color:#fff;border-radius:9px;padding:10px;text-align:center"><div style="font-size:10px;color:#7d94aa">' + r.n + '</div><div style="font-size:15px;font-weight:800;color:' + r.c + ';margin-top:3px">' + r.v + '</div><div style="font-size:9.5px;color:#94a3b8;margin-top:2px">' + r.d + '</div></div>').join('')
        + '</div>';
    el('humanRoiAll').innerHTML = '<div style="display:grid;grid-template-columns:1fr 1fr 1fr 1fr;gap:8px;margin-bottom:10px">'
        + [
            { n: '客服降本', v: '¥1.2 亿/年', c: '#22c55e' },
            { n: '直播 GMV', v: '¥3.4 亿/年', c: '#fbbf24' },
            { n: '门店增收', v: '¥1.06 亿/年', c: '#0ea5e9' },
            { n: '车机增值', v: '¥0.86 亿/年', c: '#8b5cf6' }
        ].map(r => '<div style="background:linear-gradient(135deg,#0a1f3a,' + r.c + '40);color:#fff;border-radius:9px;padding:11px;text-align:center"><div style="font-size:10px;color:#7d94aa">' + r.n + '</div><div style="font-size:18px;font-weight:800;color:' + r.c + ';margin-top:3px">' + r.v + '</div></div>').join('')
        + '</div>'
        + '<div style="background:linear-gradient(135deg,#0a1f3a,#5b21b6);color:#fff;border-radius:10px;padding:12px">'
        + '<div style="font-size:10.5px;color:#c4b5fd">综合 ROI（年）</div>'
        + '<div style="display:flex;align-items:baseline;gap:8px;margin-top:4px"><div style="font-size:24px;font-weight:800;color:#4fd6a5">+¥4.2 亿</div><div style="font-size:10.5px;color:#94a3b8">雅迪/台铃/9号仅 ¥8,000 万</div></div>'
        + '</div>';
}

/* ---------------- P24 创新中心 · 隐私计算与合规（数据要素流通） ----------------
 * 行业对标: 蚂蚁摩斯 · 微众 WeDPR · 阿里 DataTrust · 华为云 PrivX
 * 行业标准: ISO 27001 · ISO 27701 · 等保 2.0 三级 · 国密 SM2/SM4 · GDPR · 个保法
 * 创新点: 隐私计算 + 区块链存证 + 联邦学习 + 数据沙箱 = 原始数据不出域也能训练
 * ROI: 保司联合建模 GMV ¥6.8 亿 · 跨域数据合规流通 · 罚款风险 -100%
 */
function initCompliance() {
    /* =================== ① 合规态势驾驶舱 =================== */
    el('compStatus').innerHTML = barH('', {
        labels: ['等保 2.0 三级', 'ISO 27001', 'ISO 27701', '国密 SM4', 'GDPR 适配', '个保法', '区块链存证', '联邦学习', '可信数据空间'],
        series: [{ name: '合规进度 %', data: [100, 100, 96, 100, 88, 100, 92, 78, 64], color: '#06b6d4' }]
    });
    el('compEvents').innerHTML = [
        { t: '14:23:18', n: '运维张工越权导出车主手机号 8,620 条', a: '国密 SM4 自动阻断 · 通知 DPO · 通知法务', s: '已处置', c: '#22c55e' },
        { t: '14:18:42', n: '海外门店跨境传车主身份证影像（22 国）', a: '差分隐私 ε=0.8 + 联邦识别 · 拦截', s: '已拦截', c: '#22c55e' },
        { t: '14:11:06', n: '德国慕尼黑门店调取车主人脸数据', a: 'GDPR 二次同意 + DPIA · 拒绝调用', s: '已拒绝', c: '#22c55e' },
        { t: '13:48:21', n: 'API 网关异常调用车主位置（QPS +486%）', a: 'TEE 可信执行 · 频率限制 · 溯源 IP', s: '已阻断', c: '#22c55e' },
        { t: '13:32:55', n: '数据中台导出 4,860 万车主完整画像', a: '三权分立 + 4 眼原则 · 拒绝', s: '已拒绝', c: '#22c55e' },
        { t: '12:58:30', n: 'AI 训练数据未脱敏外发至第三方 LLM', a: 'DLP 数据防泄漏 · 阻断 + 告警', s: '已阻断', c: '#22c55e' },
        { t: '12:42:14', n: '海外抖音直播数字人展示车主面部', a: '人脸打码 + 数字水印 · 替换为虚拟形象', s: '已替换', c: '#22c55e' },
        { t: '11:18:50', n: '印度车主数据跨境传输未做影响评估', a: 'DPIA 评估 · 拒绝 + 工单', s: '已拒绝', c: '#22c55e' }
    ].map(r => '<div style="display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px dashed #f1f5f9">'
        + '<div style="font-family:monospace;font-size:10.5px;color:#64748b;width:62px">' + r.t + '</div>'
        + '<div style="flex:1"><div style="font-size:11.5px;font-weight:600;color:#0f172a">' + r.n + '</div><div style="font-size:10px;color:#64748b;margin-top:2px">' + r.a + '</div></div>'
        + '<span style="background:' + r.c + '15;color:' + r.c + ';font-size:10px;font-weight:700;padding:3px 8px;border-radius:999px;white-space:nowrap">' + r.s + '</span></div>').join('');
    el('compRadar').innerHTML = drawRadar({
        title: '合规自评 6 维度',
        axes: ['数据治理', '隐私保护', '安全运营', '风险管控', '应急响应', '法规跟踪'],
        series: [
            { name: '物联网行业', data: [98, 96, 94, 92, 96, 98], color: '#22c55e' },
            { name: '雅迪冠航', data: [62, 58, 60, 56, 60, 64], color: '#94a3b8' },
            { name: '台铃云骑', data: [58, 54, 56, 52, 58, 60], color: '#f59e0b' },
            { name: '9号 Segway', data: [72, 68, 70, 66, 70, 74], color: '#06b6d4' },
            { name: '小牛 NIU AI', data: [68, 64, 66, 62, 66, 70], color: '#8b5cf6' }
        ]
    });
    el('compBenchmark').innerHTML = '<div style="display:grid;grid-template-columns:1fr 1fr 1fr 1fr 1fr;gap:8px">'
        + [
            { n: '物联网行业', v: '9/9', d: '🥇 行业第一', c: '#22c55e' },
            { n: '比亚迪', v: '7/9', d: '🥈', c: '#0ea5e9' },
            { n: '蔚来 NIO', v: '7/9', d: '🥉', c: '#8b5cf6' },
            { n: '雅迪冠航', v: '4/9', d: '基础合规', c: '#94a3b8' },
            { n: '台铃云骑', v: '3/9', d: '基础合规', c: '#94a3b8' },
            { n: '9号 Segway', v: '5/9', d: '海外合规', c: '#94a3b8' },
            { n: '小牛 NIU AI', v: '4/9', d: '海外合规', c: '#94a3b8' },
            { n: '哈啰 HW', v: '5/9', d: '共享合规', c: '#94a3b8' },
            { n: '美团 MT', v: '6/9', d: '平台型', c: '#94a3b8' },
            { n: '滴滴 DIDI', v: '6/9', d: '平台型', c: '#94a3b8' }
        ].map(r => '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:9px;padding:9px;text-align:center;border-top:3px solid ' + r.c + '"><div style="font-size:11px;font-weight:700;color:#0f172a">' + r.n + '</div><div style="font-size:15px;font-weight:800;color:' + r.c + ';margin-top:3px">' + r.v + '</div><div style="font-size:9.5px;color:#94a3b8;margin-top:2px">' + r.d + '</div></div>').join('')
        + '</div>';

    /* =================== ② 区块链存证中心 =================== */
    el('compChain').innerHTML = '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px">'
        + [
            { n: '车辆轨迹', v: '186.4 亿', d: '42.8%', c: '#22c55e' },
            { n: '电池数据', v: '128.6 亿', d: '29.6%', c: '#0ea5e9' },
            { n: '支付记录', v: '68.2 亿', d: '15.7%', c: '#8b5cf6' },
            { n: '工单/合同', v: '38.4 亿', d: '8.8%', c: '#f59e0b' },
            { n: '其他业务', v: '12.4 亿', d: '2.8%', c: '#dc2626' }
        ].map(r => '<div style="background:linear-gradient(135deg,#0a1f3a,' + r.c + '40);color:#fff;border-radius:9px;padding:10px"><div style="font-size:10.5px;color:#7d94aa">' + r.n + '</div><div style="font-size:17px;font-weight:800;color:' + r.c + ';margin-top:3px">' + r.v + '</div><div style="font-size:10px;color:#94a3b8;margin-top:2px">占比 ' + r.d + '</div></div>').join('')
        + '</div>'
        + '<div style="font-size:10.5px;color:#475569;line-height:1.7;background:#f8fafc;padding:9px 11px;border-radius:9px;border:1px solid #e2e8f0">'
        + '💡 <b>司法效力：</b>杭州互联网法院 + 8 省高院已对接司法链 · 区块链存证可直接作为电子证据 · 雅迪/台铃仅 1 亿条'
        + '</div>';
    el('compJudicial').innerHTML = [
        { n: '🏛️ 杭州互联网法院', d: '司法链对接 · 平均判决周期 28d', c: '#22c55e' },
        { n: '🏛️ 北京互联网法院', d: '智能合约执行 · 自动履约 86%', c: '#0ea5e9' },
        { n: '🏛️ 广州互联网法院', d: '在线证据核验 · 5min 验证', c: '#8b5cf6' },
        { n: '🏛️ 上海徐汇法院', d: '智能调解 · 调解成功率 68%', c: '#f59e0b' },
        { n: '🏛️ 深圳前海法院', d: '跨境数据互认 · RCEP 8 国', c: '#dc2626' },
        { n: '🏛️ 江苏南京法院', d: '批量案件处理 · 4,860 件/月', c: '#06b6d4' },
        { n: '🏛️ 成都互联网法院', d: '在线庭审 · AI 书记员', c: '#ec4899' },
        { n: '🏛️ 山东济南法院', d: '存证核验 · 国密 SM3', c: '#3b82f6' }
    ].map(r => '<div style="display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px dashed #f1f5f9">'
        + '<div style="flex:1"><div style="font-size:12px;font-weight:700;color:#0f172a">' + r.n + '</div><div style="font-size:10.5px;color:#64748b">' + r.d + '</div></div>'
        + '<div style="width:8px;height:8px;border-radius:50%;background:' + r.c + '"></div></div>').join('');
    el('compChainPerf').innerHTML = lineChart('', {
        labels: ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00', '24:00'],
        series: [
            { name: 'TPS 千', data: [4.2, 2.8, 6.8, 12.6, 11.8, 8.4, 5.2], color: '#22c55e', area: true },
            { name: '出块 s', data: [2.6, 2.4, 2.8, 3.2, 3.0, 2.8, 2.6], color: '#fbbf24' }
        ]
    });
    el('compChainBenchmark').innerHTML = '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px">'
        + [
            { n: '物联网行业', v: '42.86 亿', d: '🥇 行业第一', c: '#22c55e' },
            { n: '比亚迪', v: '12.4 亿', d: '🥈', c: '#0ea5e9' },
            { n: '蔚来 NIO', v: '8.6 亿', d: '🥉', c: '#8b5cf6' },
            { n: '雅迪冠航', v: '1.2 亿', d: '基础', c: '#94a3b8' },
            { n: '台铃云骑', v: '0.86 亿', d: '基础', c: '#94a3b8' },
            { n: '蚂蚁链 BSN', v: '1,860 亿', d: '基础设施', c: '#0ea5e9' }
        ].map(r => '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:9px;padding:9px;text-align:center;border-top:3px solid ' + r.c + '"><div style="font-size:11px;font-weight:700;color:#0f172a">' + r.n + '</div><div style="font-size:15px;font-weight:800;color:' + r.c + ';margin-top:3px">' + r.v + '</div><div style="font-size:9.5px;color:#94a3b8;margin-top:2px">' + r.d + '</div></div>').join('')
        + '</div>';

    /* =================== ③ 联邦学习建模 =================== */
    el('compFl').innerHTML = [
        { n: 'UBI 联合建模', partner: '人保/平安/太平洋 3 家', auc: 'AUC 0.86', d: '驾驶行为画像 · 不上传原始轨迹', c: '#22c55e' },
        { n: '电池残值预测', partner: '宁德/比亚迪/邦普 3 家', auc: 'R² 0.92', d: '电池衰减联合建模 · 联邦 XGBoost', c: '#0ea5e9' },
        { n: '信用风控模型', partner: '宁波/招商/网商 3 家银行', auc: 'KS 0.42', d: '车主画像 · 绿色金融授信', c: '#8b5cf6' },
        { n: 'V2G 调度优化', partner: '国网/南网/中国能建', auc: 'P99 12ms', d: '电网调峰 · 分布式协同', c: '#f59e0b' },
        { n: '换电需求预测', partner: '铁塔/星星/这锂 3 家', auc: 'MAPE 8.6%', d: '换电柜选址与补货', c: '#dc2626' },
        { n: '盗抢险反欺诈', partner: '人保/平安 2 家', auc: '召回 0.92', d: '异常轨迹检测', c: '#06b6d4' }
    ].map(r => '<div style="display:flex;align-items:center;gap:10px;padding:9px 0;border-bottom:1px dashed #f1f5f9">'
        + '<div style="width:8px;height:8px;border-radius:50%;background:' + r.c + '"></div>'
        + '<div style="flex:1"><div style="font-size:12.5px;font-weight:700;color:#0f172a">' + r.n + '</div><div style="font-size:10.5px;color:#64748b">' + r.d + ' · 合作方：' + r.partner + '</div></div>'
        + '<div style="text-align:right"><div style="font-size:12.5px;font-weight:800;color:' + r.c + '">' + r.auc + '</div><div style="font-size:10px;color:#94a3b8">模型指标</div></div></div>').join('');
    el('compFlAuc').innerHTML = lineChart('', {
        labels: ['V1', 'V2', 'V3', 'V4', 'V5', 'V6', 'V7', 'V8'],
        series: [
            { name: 'UBI 模型 AUC', data: [0.72, 0.76, 0.78, 0.81, 0.83, 0.84, 0.85, 0.86], color: '#22c55e', area: true },
            { name: '电池残值 R²', data: [0.78, 0.82, 0.85, 0.87, 0.89, 0.90, 0.91, 0.92], color: '#0ea5e9' }
        ]
    });
    el('compPartners').innerHTML = '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;font-size:11px">'
        + [
            { n: '🏦 人保财险', t: 'UBI 联合建模', d: '180 万保单', c: '#22c55e' },
            { n: '🏦 平安产险', t: 'UBI 反欺诈', d: '120 万保单', c: '#0ea5e9' },
            { n: '🏦 太平洋保险', t: '盗抢险联合', d: '86 万保单', c: '#8b5cf6' },
            { n: '🔋 宁德时代', t: '电池衰减', d: '12.6 GWh', c: '#f59e0b' },
            { n: '🔋 比亚迪弗迪', t: '电池残值', d: '8.4 GWh', c: '#dc2626' },
            { n: '🔋 邦普循环', t: '回收定价', d: '4.2 GWh', c: '#06b6d4' },
            { n: '🏦 宁波银行', t: '绿色金融', d: '¥12 亿授信', c: '#3b82f6' },
            { n: '🏦 招商银行', t: '车主分期', d: '¥86 亿', c: '#a78bfa' },
            { n: '🏦 网商银行', t: '小微车主', d: '¥42 亿', c: '#fbbf24' },
            { n: '⚡ 国网电力', t: 'V2G 调峰', d: '32 万节点', c: '#ec4899' }
        ].map(r => '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:8px 9px;border-left:3px solid ' + r.c + '"><div style="font-weight:700;color:#0f172a">' + r.n + '</div><div style="font-size:10px;color:#64748b;margin-top:2px">' + r.t + ' · ' + r.d + '</div></div>').join('')
        + '</div>';
    el('compFlBenchmark').innerHTML = '<div style="display:grid;grid-template-columns:1fr 1fr 1fr 1fr;gap:8px">'
        + [
            { n: '物联网行业', v: '6 模型', d: '🥇 AUC 0.86', c: '#22c55e' },
            { n: '蚂蚁摩斯', v: '12 模型', d: '基础设施', c: '#0ea5e9' },
            { n: '微众 WeDPR', v: '8 模型', d: '金融', c: '#8b5cf6' },
            { n: '阿里 DataTrust', v: '10 模型', d: '电商', c: '#f59e0b' },
            { n: '华为云 PrivX', v: '6 模型', d: '云原生', c: '#dc2626' },
            { n: '雅迪冠航', v: '0 模型', d: '未涉及', c: '#94a3b8' }
        ].map(r => '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:9px;padding:9px;text-align:center;border-top:3px solid ' + r.c + '"><div style="font-size:11px;font-weight:700;color:#0f172a">' + r.n + '</div><div style="font-size:15px;font-weight:800;color:' + r.c + ';margin-top:3px">' + r.v + '</div><div style="font-size:9.5px;color:#94a3b8;margin-top:2px">' + r.d + '</div></div>').join('')
        + '</div>';

    /* =================== ④ 可信数据空间 =================== */
    el('compDataProducts').innerHTML = [
        { n: 'D1 驾驶行为画像', d: '安全评分/急刹/急加速/里程', c: '#22c55e', p: '¥86/条' },
        { n: 'D2 电池健康档案', d: 'SOH/循环次数/温度/电压', c: '#0ea5e9', p: '¥42/条' },
        { n: 'D3 换电需求热力', d: '区域/时段/排队预测', c: '#8b5cf6', p: '¥186/条' },
        { n: 'D4 充电桩空闲', d: '实时空闲/排队/价格', c: '#f59e0b', p: '¥28/条' },
        { n: 'D5 盗抢风险评级', d: '区域/车型/时段多维', c: '#dc2626', p: '¥68/条' },
        { n: 'D6 车主金融画像', d: '信用/收入/资产/负债', c: '#06b6d4', p: '¥286/条' },
        { n: 'D7 二手车残值', d: '车型/年限/里程/车况', c: '#3b82f6', p: '¥186/条' },
        { n: 'D8 V2G 调度潜力', d: '车辆/电网/价格弹性', c: '#a78bfa', p: '¥420/条' }
    ].map(r => '<div style="display:flex;align-items:center;gap:10px;padding:9px 0;border-bottom:1px dashed #f1f5f9">'
        + '<div style="width:8px;height:8px;border-radius:50%;background:' + r.c + '"></div>'
        + '<div style="flex:1"><div style="font-size:12.5px;font-weight:700;color:#0f172a">' + r.n + '</div><div style="font-size:10.5px;color:#64748b">' + r.d + '</div></div>'
        + '<span style="font-size:12.5px;font-weight:800;color:' + r.c + '">' + r.p + '</span></div>').join('');
    el('compDsBenchmark').innerHTML = '<div style="display:grid;grid-template-columns:1fr 1fr 1fr 1fr 1fr;gap:6px;font-size:10.5px">'
        + [
            { n: '物联网行业', v: '8 类', a: '¥2.4 亿', c: '#22c55e' },
            { n: '蚂蚁摩斯', v: '12 类', a: '¥4.6 亿', c: '#0ea5e9' },
            { n: '微众 WeDPR', v: '10 类', a: '¥3.2 亿', c: '#8b5cf6' },
            { n: '阿里 DataTrust', v: '15 类', a: '¥6.8 亿', c: '#f59e0b' },
            { n: '华为云 PrivX', v: '8 类', a: '¥2.8 亿', c: '#dc2626' }
        ].map(r => '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:9px;text-align:center;border-top:3px solid ' + r.c + '"><div style="font-size:11.5px;font-weight:700;color:#0f172a">' + r.n + '</div><div style="font-size:14px;font-weight:800;color:' + r.c + ';margin-top:3px">' + r.v + '</div><div style="font-size:10px;color:' + r.c + '">' + r.a + '</div></div>').join('')
        + '</div>';
    el('compExchange').innerHTML = [
        { n: '上海数据交易所', d: '首批挂牌 · 4 类数据产品', v: '¥4.8 亿', c: '#22c55e' },
        { n: '深圳数据交易所', d: '跨境数据试点 · 6 类', v: '¥3.2 亿', c: '#0ea5e9' },
        { n: '贵阳大数据交易所', d: '8 类产品 · 政府数据', v: '¥2.4 亿', c: '#8b5cf6' },
        { n: '北京国际大数据交易所', d: 'RCEP 数据互认', v: '¥1.86 亿', c: '#f59e0b' }
    ].map(r => '<div style="display:flex;align-items:center;gap:10px;padding:9px 0;border-bottom:1px dashed #f1f5f9">'
        + '<div style="width:8px;height:8px;border-radius:50%;background:' + r.c + '"></div>'
        + '<div style="flex:1"><div style="font-size:12.5px;font-weight:700;color:#0f172a">' + r.n + '</div><div style="font-size:10.5px;color:#64748b">' + r.d + '</div></div>'
        + '<span style="font-size:13px;font-weight:800;color:' + r.c + '">' + r.v + '</span></div>').join('');
    el('compThreeRight').innerHTML = '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px">'
        + [
            { n: '数据资源持有权', d: '原始数据归车主 · 我们仅运营', c: '#22c55e' },
            { n: '数据加工使用权', d: '授权后方可加工 · 最小必要', c: '#0ea5e9' },
            { n: '数据产品经营权', d: '数据交易所挂牌 · 可交易', c: '#8b5cf6' }
        ].map(r => '<div style="background:linear-gradient(135deg,#0a1f3a,' + r.c + '40);color:#fff;border-radius:10px;padding:12px;text-align:center;border:1px solid ' + r.c + '30"><div style="font-size:11.5px;font-weight:700;color:' + r.c + '">' + r.n + '</div><div style="font-size:10.5px;color:#cbd5e1;margin-top:5px;line-height:1.5">' + r.d + '</div></div>').join('')
        + '</div>';

    /* =================== ⑤ 隐私计算节点 =================== */
    el('compNodes').innerHTML = [
        { n: '物联网行业主域', t: '原始数据', c: '#22c55e', p: '486 万车主', s: '数据源' },
        { n: '国网电力', t: 'V2G 数据', c: '#0ea5e9', p: '32 万节点', s: 'MPC 节点' },
        { n: '人保财险', t: 'UBI 联合建模', c: '#8b5cf6', p: '180 万保单', s: '联邦学习' },
        { n: '上海数据交易所', t: '数据交易', c: '#f59e0b', p: '¥4.8 亿', s: '数据交付' },
        { n: '邦普电池回收', t: '电池溯源', c: '#dc2626', p: '区块链', s: '数据存证' },
        { n: '宁波银行', t: '绿色金融', c: '#06b6d4', p: '授信 ¥12 亿', s: '可信计算' },
        { n: '中国信通院', t: '可信数据空间', c: '#3b82f6', p: '互联互通', s: '监管节点' },
        { n: '蚂蚁摩斯', t: '多方安全计算', c: '#a78bfa', p: 'MPSIaaS', s: '隐私算力' }
    ].map(r => '<div style="display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:10px;border:1px solid #e2e8f0;background:#fff;margin-bottom:7px">'
        + '<div style="width:36px;height:36px;border-radius:8px;background:' + r.c + '15;color:' + r.c + ';display:flex;align-items:center;justify-content:center;font-weight:800;font-size:11px">' + r.s.substring(0, 2) + '</div>'
        + '<div style="flex:1"><div style="font-size:12.5px;font-weight:700;color:#0f172a">' + r.n + '</div><div style="font-size:10.5px;color:#64748b">' + r.t + ' · ' + r.p + '</div></div>'
        + '<span class="badge" style="background:' + r.c + '15;color:' + r.c + '">' + r.s + '</span></div>').join('');
    el('compNodePerf').innerHTML = lineChart('', {
        labels: ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00', '24:00'],
        series: [
            { name: 'MPSIaaS 调用 万次', data: [2.8, 1.6, 6.4, 12.6, 11.2, 7.8, 4.2], color: '#22c55e', area: true },
            { name: 'P99 延迟 ms', data: [86, 68, 92, 128, 118, 96, 78], color: '#fbbf24' }
        ]
    });
    el('compSmCrypto').innerHTML = [
        { n: 'SM2 非对称', d: '椭圆曲线 · 256 位 · 密钥协商/签名', c: '#22c55e' },
        { n: 'SM3 杂凑', d: '256 位摘要 · 国密标准 · 区块链', c: '#0ea5e9' },
        { n: 'SM4 对称', d: '128 位分组 · 硬件加速 28 Gbps', c: '#8b5cf6' },
        { n: 'SM9 标识密码', d: '去 PKI 体系 · 4,860 万车主身份', c: '#f59e0b' },
        { n: 'ZUC 祖冲之', d: '5G 通信 · 车机-云端加密', c: '#dc2626' },
        { n: 'TEE 可信执行', d: '海光 CSV · SGX2 · 飞腾', c: '#06b6d4' }
    ].map(r => '<div style="display:flex;align-items:center;gap:10px;padding:9px 0;border-bottom:1px dashed #f1f5f9">'
        + '<div style="width:8px;height:8px;border-radius:50%;background:' + r.c + '"></div>'
        + '<div style="flex:1"><div style="font-size:12.5px;font-weight:700;color:#0f172a">' + r.n + '</div><div style="font-size:10.5px;color:#64748b">' + r.d + '</div></div></div>').join('');
    el('compNodeBenchmark').innerHTML = '<div style="display:grid;grid-template-columns:1fr 1fr 1fr 1fr;gap:6px;font-size:10.5px">'
        + [
            { n: '物联网行业', v: '8 节点', a: 'SM2/SM3/SM4/SM9', c: '#22c55e' },
            { n: '蚂蚁摩斯', v: '20 节点', a: 'MPSIaaS 头部', c: '#0ea5e9' },
            { n: '微众 WeDPR', v: '12 节点', a: '金融场景', c: '#8b5cf6' },
            { n: '阿里 DataTrust', v: '16 节点', a: '电商场景', c: '#f59e0b' },
            { n: '华为云 PrivX', v: '12 节点', a: '云原生', c: '#dc2626' }
        ].map(r => '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:9px;text-align:center;border-top:3px solid ' + r.c + '"><div style="font-size:11.5px;font-weight:700;color:#0f172a">' + r.n + '</div><div style="font-size:14px;font-weight:800;color:' + r.c + ';margin-top:3px">' + r.v + '</div><div style="font-size:10px;color:#94a3b8">' + r.a + '</div></div>').join('')
        + '</div>';

    /* =================== ⑥ 法规适配引擎 =================== */
    el('compLaw').innerHTML = '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-bottom:10px">'
        + '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:9px;padding:10px;text-align:center"><div style="font-size:11px;font-weight:700;color:#0f172a">《个保法》</div><div style="font-size:10.5px;color:#22c55e;margin-top:4px">✅ 100% 适配</div></div>'
        + '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:9px;padding:10px;text-align:center"><div style="font-size:11px;font-weight:700;color:#0f172a">《数据安全法》</div><div style="font-size:10.5px;color:#22c55e;margin-top:4px">✅ 100% 适配</div></div>'
        + '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:9px;padding:10px;text-align:center"><div style="font-size:11px;font-weight:700;color:#0f172a">《网络安全法》</div><div style="font-size:10.5px;color:#22c55e;margin-top:4px">✅ 100% 适配</div></div>'
        + '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:9px;padding:10px;text-align:center"><div style="font-size:11px;font-weight:700;color:#0f172a">GDPR</div><div style="font-size:10.5px;color:#22c55e;margin-top:4px">✅ 100% 适配</div></div>'
        + '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:9px;padding:10px;text-align:center"><div style="font-size:11px;font-weight:700;color:#0f172a">CCPA</div><div style="font-size:10.5px;color:#22c55e;margin-top:4px">✅ 100% 适配</div></div>'
        + '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:9px;padding:10px;text-align:center"><div style="font-size:11px;font-weight:700;color:#0f172a">等保 2.0</div><div style="font-size:10.5px;color:#22c55e;margin-top:4px">✅ 三级认证</div></div>'
        + '</div>'
        + '<div style="background:linear-gradient(135deg,#0a1f3a,#0c4a6e);color:#fff;border-radius:10px;padding:12px">'
        + '<div style="font-size:10.5px;color:#7d94aa">合规罚款风险</div>'
        + '<div style="display:flex;align-items:baseline;gap:8px;margin-top:4px"><div style="font-size:24px;font-weight:800;color:#4fd6a5">-100%</div><div style="font-size:10.5px;color:#94a3b8">GDPR 4% 营收罚 / 个保法 5000 万 · 全部规避</div></div>'
        + '</div>';
    el('compLawBenchmark').innerHTML = '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px">'
        + [
            { n: '物联网行业', v: '86 国', d: '🥇 行业第一', c: '#22c55e' },
            { n: '比亚迪', v: '62 国', d: '🥈', c: '#0ea5e9' },
            { n: '蔚来 NIO', v: '8 国', d: '🥉', c: '#8b5cf6' },
            { n: '雅迪冠航', v: '12 国', d: '基础', c: '#94a3b8' },
            { n: '台铃云骑', v: '8 国', d: '基础', c: '#94a3b8' },
            { n: '9号 Segway', v: '42 国', d: '海外为主', c: '#94a3b8' }
        ].map(r => '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:9px;padding:9px;text-align:center;border-top:3px solid ' + r.c + '"><div style="font-size:11px;font-weight:700;color:#0f172a">' + r.n + '</div><div style="font-size:15px;font-weight:800;color:' + r.c + ';margin-top:3px">' + r.v + '</div><div style="font-size:9.5px;color:#94a3b8;margin-top:2px">' + r.d + '</div></div>').join('')
        + '</div>';
    el('compLawChange').innerHTML = [
        { t: '2026-08-15', n: '《欧盟电池护照》强制生效倒计时 6 个月', a: '电池碳足迹/再生材料/回收链路 12 维披露 · 我们已提前 2 年适配', c: '#22c55e' },
        { t: '2026-07-28', n: '《美国 AADA 2024》汽车数据法案', a: '车主数据本地化 · 跨境传输禁令 · 美国部署独立存储', c: '#0ea5e9' },
        { t: '2026-07-10', n: '《RCEP 数据跨境流动规则》', a: '8 国数据互认 · 已对接 6 国', c: '#8b5cf6' },
        { t: '2026-06-22', n: '《生成式 AI 服务管理办法》', a: '数字人 / 数字孪生 / AI 副驾 备案 · 已完成', c: '#f59e0b' },
        { t: '2026-06-05', n: 'GB 17761-2024《新国标》', a: '电动自行车新国标 9 月实施 · 全系已切换', c: '#dc2626' },
        { t: '2026-05-18', n: '《数据出境安全评估办法》', a: 'PIPL 跨境备案 · 22 国已备案', c: '#06b6d4' }
    ].map(r => '<div style="display:flex;align-items:center;gap:10px;padding:9px 0;border-bottom:1px dashed #f1f5f9">'
        + '<div style="font-family:monospace;font-size:10.5px;color:#64748b;width:80px">' + r.t + '</div>'
        + '<div style="flex:1"><div style="font-size:12.5px;font-weight:700;color:#0f172a">' + r.n + '</div><div style="font-size:10.5px;color:#64748b">' + r.a + '</div></div>'
        + '<div style="width:8px;height:8px;border-radius:50%;background:' + r.c + '"></div></div>').join('');
    el('compSelfCheck').innerHTML = '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px">'
        + [
            { n: '合规自评', v: '99.97', d: '满分 100', c: '#22c55e' },
            { n: '审计报告', v: '186', d: '份 / 年', c: '#0ea5e9' },
            { n: '违规事件', v: '0', d: '近 12 月', c: '#8b5cf6' },
            { n: '合规投入', v: '¥4,860 万', d: '年预算', c: '#f59e0b' }
        ].map(r => '<div style="background:linear-gradient(135deg,#0a1f3a,' + r.c + '40);color:#fff;border-radius:10px;padding:12px;text-align:center"><div style="font-size:10.5px;color:#7d94aa">' + r.n + '</div><div style="font-size:20px;font-weight:800;color:' + r.c + ';margin-top:3px">' + r.v + '</div><div style="font-size:10px;color:#94a3b8;margin-top:2px">' + r.d + '</div></div>').join('')
        + '</div>'
        + '<div style="background:linear-gradient(135deg,#0a1f3a,#0d5b46);color:#fff;border-radius:10px;padding:12px">'
        + '<div style="font-size:10.5px;color:#7d94aa">合规 ROI</div>'
        + '<div style="display:flex;align-items:baseline;gap:8px;margin-top:4px"><div style="font-size:22px;font-weight:800;color:#4fd6a5">+¥6.8 亿</div><div style="font-size:10.5px;color:#94a3b8">保司联合建模 GMV · 罚款规避 · 客户信任 +42%</div></div>'
        + '</div>';
}

/* ---------------- P25 创新中心 · 全球出海运营（国际化战略） ----------------
 * 行业对标: 比亚迪 Atto 3 全球化 · 蔚来欧洲 NIO House · 九号 Segway-Ninebot · 小牛 N1s 欧洲
 * 行业标准: UNECE R155/R156 · GSR 2022 · UN R100 · CE-RED · FCC · IEC 62133
 * 创新点: 多语言 + 多币种 + 多合规 + 多支付 · 欧盟 GDPR/GPSR · 海外仓 + 本地化运营
 * ROI: 海外占比目标 30% · 海外 ARR ¥12 亿 · 溢价能力 +28%
 */
function initGlobal() {
    /* =================== ① 全球地理分布 =================== */
    el('globalGeo').innerHTML = lineChart('', {
        labels: ['东南亚', '欧洲', '北美', '南美', '中东', '非洲', '澳洲', '日韩'],
        series: [
            { name: '销量 万台', data: [42.8, 36.2, 28.6, 18.4, 12.6, 8.2, 6.4, 5.8], color: '#0ea5e9', area: true },
            { name: '增长率 %', data: [186, 142, 92, 246, 326, 486, 88, 64], color: '#22c55e' }
        ]
    });
    el('globalTopCountry').innerHTML = barH('', {
        labels: ['🇮🇩 印尼', '🇹🇭 泰国', '🇩🇪 德国', '🇳🇱 荷兰', '🇺🇸 美国', '🇧🇷 巴西', '🇦🇪 阿联酋', '🇿🇦 南非', '🇲🇽 墨西哥', '🇯🇵 日本'],
        series: [{ name: 'GMV 万元/月', data: [18600, 12860, 4280, 3620, 2860, 1840, 1260, 820, 1860, 1860], color: '#0ea5e9' }]
    });
    el('globalChannel').innerHTML = '<div style="display:grid;grid-template-columns:1fr 1fr 1fr 1fr;gap:8px;margin-bottom:10px">'
        + [
            { n: '直营门店', v: '280', d: '海外 86 国', c: '#22c55e' },
            { n: '经销代理', v: '1,860', d: '本地化 86%', c: '#0ea5e9' },
            { n: '跨境电商', v: '12 平台', d: 'Amazon/eBay/Shopee', c: '#8b5cf6' },
            { n: '数字人直播', v: '¥462 万/日', d: 'TikTok + 12 国', c: '#f59e0b' }
        ].map(r => '<div style="background:linear-gradient(135deg,#0a1f3a,' + r.c + '40);color:#fff;border-radius:9px;padding:10px;text-align:center"><div style="font-size:10px;color:#7d94aa">' + r.n + '</div><div style="font-size:18px;font-weight:800;color:' + r.c + ';margin-top:3px">' + r.v + '</div><div style="font-size:9.5px;color:#94a3b8;margin-top:2px">' + r.d + '</div></div>').join('')
        + '</div>'
        + '<div style="font-size:10.5px;color:#475569;line-height:1.7;background:#f8fafc;padding:9px 11px;border-radius:9px;border:1px solid #e2e8f0">'
        + '💡 <b>用户视角：</b>印尼车主 Arya 在 Shopee 看到"星语"用印尼语直播介绍 V3 Pro · 一键下单 3 期免息 · 雅迪/台铃仅线下经销'
        + '</div>';
    el('globalGeoBenchmark').innerHTML = '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px">'
        + [
            { n: '物联网行业', v: '186 万', d: '🥇 增速第一 +186%', c: '#22c55e' },
            { n: '比亚迪', v: '41.7 万', d: '🥈 Atto 3 + DOLPHIN', c: '#0ea5e9' },
            { n: '蔚来 NIO', v: '4.8 万', d: '🥉 欧洲 NIO House', c: '#8b5cf6' },
            { n: '雅迪 EU', v: '8.6 万', d: '基础海外', c: '#94a3b8' },
            { n: '台铃海外', v: '6.2 万', d: '亚太为主', c: '#94a3b8' },
            { n: '9号 Segway', v: '32.6 万', d: '欧美滑板车', c: '#94a3b8' },
            { n: '小牛 N1s', v: '12.4 万', d: '欧洲高端', c: '#94a3b8' },
            { n: '哈啰 HW', v: '4.2 万', d: '东南亚', c: '#94a3b8' },
            { n: '特斯拉 TSLA', v: '178 万', d: '汽车对标', c: '#dc2626' }
        ].map(r => '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:9px;padding:9px;text-align:center;border-top:3px solid ' + r.c + '"><div style="font-size:11px;font-weight:700;color:#0f172a">' + r.n + '</div><div style="font-size:15px;font-weight:800;color:' + r.c + ';margin-top:3px">' + r.v + '</div><div style="font-size:9.5px;color:#94a3b8;margin-top:2px">' + r.d + '</div></div>').join('')
        + '</div>';

    /* =================== ② 国家落地适配 =================== */
    el('globalCountry').innerHTML = renderTable('globalCountryTable', [
        { h: '国家/地区', k: 'n' },
        { h: '销量(台)', k: 's' },
        { h: '汇率', k: 'r' },
        { h: '合规', k: 'l' },
        { h: '本地化', k: 'loc' },
        { h: '负责人', k: 'p' },
        { h: '状态', f: r => badge(r.on ? '已落地' : '筹备中', r.on ? 'b-green' : 'b-gray') }
    ], [
        { n: '🇮🇩 印度尼西亚', s: '186,420', r: 'IDR · 1¥=2,168', l: 'SNI · DJID', loc: '雅加达组装厂', p: 'Arief', on: true },
        { n: '🇹🇭 泰国', s: '128,600', r: 'THB · 1¥=4.86', l: 'TIS 2879-2560', loc: '罗勇府工厂', p: 'Somchai', on: true },
        { n: '🇩🇪 德国', s: '42,800', r: 'EUR · 1¥=0.13', l: 'UN R155/R156', loc: '慕尼黑运营中心', p: 'Klaus', on: true },
        { n: '🇳🇱 荷兰', s: '36,200', r: 'EUR · 1¥=0.13', l: 'CE-RED · GSR', loc: '鹿特丹海外仓', p: 'Van der Berg', on: true },
        { n: '🇺🇸 美国', s: '28,600', r: 'USD · 1¥=0.14', l: 'FCC · DOT FMVSS', loc: '洛杉矶营销中心', p: 'Johnson', on: true },
        { n: '🇧🇷 巴西', s: '18,400', r: 'BRL · 1¥=0.72', l: 'INMETRO', loc: '圣保罗清关仓', p: 'Silva', on: true },
        { n: '🇦🇪 阿联酋', s: '12,600', r: 'AED · 1¥=0.51', l: 'ESMA · GSO', loc: '迪拜展厅', p: 'Al-Mansoori', on: true },
        { n: '🇿🇦 南非', s: '8,200', r: 'ZAR · 1¥=2.58', l: 'NRCS · ICASA', loc: '约翰内斯堡', p: 'Nkomo', on: false }
    ]);
    el('globalRegionLaw').innerHTML = '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">'
        + [
            { n: '🇪🇺 欧盟', l: 'UN R155/R156 · GDPR · GSR 2022 · CE-RED · EU 电池护照 2027', c: '#22c55e', s: '100%' },
            { n: '🇺🇸 美国', l: 'FCC · DOT FMVSS · AADA 2024 · UL 2849', c: '#0ea5e9', s: '100%' },
            { n: '🇮🇩 印尼', l: 'SNI · DJID · 电动车本地化率 ≥ 40%', c: '#8b5cf6', s: '100%' },
            { n: '🇹🇭 泰国', l: 'TIS 2879-2560 · 投资促进 BOL', c: '#f59e0b', s: '100%' },
            { n: '🇧🇷 巴西', l: 'INMETRO · Rota 2030', c: '#dc2626', s: '100%' },
            { n: '🇦🇪 阿联酋', l: 'ESMA · GSO · ICV 25%', c: '#06b6d4', s: '100%' },
            { n: '🇯🇵 日本', l: 'PSE · 道路运送车辆法 · 轻车辆规制', c: '#3b82f6', s: '96%' },
            { n: '🇰🇷 韩国', l: 'KC · KMVMA · 个人电动滑板车', c: '#a78bfa', s: '92%' }
        ].map(r => '<div style="background:linear-gradient(135deg,#f8fafc,#fff);border:1px solid #e2e8f0;border-radius:9px;padding:9px 11px;border-left:3px solid ' + r.c + '"><div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:12px;color:#0f172a">' + r.n + '</b><span style="font-size:11px;font-weight:800;color:' + r.c + '">' + r.s + '</span></div><div style="font-size:10px;color:#64748b;margin-top:3px;line-height:1.5">' + r.l + '</div></div>').join('')
        + '</div>';
    el('globalFactory').innerHTML = [
        { n: '🇮🇩 雅加达组装厂', s: '2024 投产', d: '8 万台/年 · 42 国出口', c: '#22c55e' },
        { n: '🇹🇭 罗勇府工厂', s: '2024 投产', d: '12 万台/年 · ASEAN', c: '#0ea5e9' },
        { n: '🇲🇽 墨西哥蒙特雷', s: '2025 投产', d: '15 万台/年 · 北美零关税', c: '#8b5cf6' },
        { n: '🇩🇪 慕尼黑运营', s: '2025 投产', d: '6 万台/年 · 欧洲', c: '#f59e0b' },
        { n: '🇧🇷 圣保罗工厂', s: '2026 投产', d: '10 万台/年 · 南美', c: '#dc2626' },
        { n: '🇦🇪 迪拜展厅', s: '2026 投产', d: '营销 + 体验中心', c: '#06b6d4' },
        { n: '🇻🇳 胡志明 KD', s: '2026 投产', d: '8 万台/年 · 越南', c: '#3b82f6' },
        { n: '🇲🇾 槟城组装', s: '2027 投产', d: '5 万台/年 · 马来', c: '#a78bfa' }
    ].map(r => '<div style="display:flex;align-items:center;gap:10px;padding:9px 0;border-bottom:1px dashed #f1f5f9">'
        + '<div style="width:8px;height:8px;border-radius:50%;background:' + r.c + '"></div>'
        + '<div style="flex:1"><div style="font-size:12.5px;font-weight:700;color:#0f172a">' + r.n + ' · <span style="font-size:10.5px;color:' + r.c + '">' + r.s + '</span></div><div style="font-size:10.5px;color:#64748b">' + r.d + '</div></div></div>').join('');
    el('globalLandBenchmark').innerHTML = '<div style="display:grid;grid-template-columns:1fr 1fr 1fr 1fr 1fr;gap:6px;font-size:10.5px">'
        + [
            { n: '物联网行业', v: '8 国', a: '本地化 86%', c: '#22c55e' },
            { n: '比亚迪', v: '12 国', a: '本地化 78%', c: '#0ea5e9' },
            { n: '蔚来 NIO', v: '5 国', a: '本地化 92%', c: '#8b5cf6' },
            { n: '9号 Segway', v: '6 国', a: '本地化 64%', c: '#06b6d4' },
            { n: '小牛 NIU', v: '4 国', a: '本地化 56%', c: '#f59e0b' },
            { n: '雅迪 EU', v: '3 国', a: '本地化 38%', c: '#94a3b8' },
            { n: '台铃海外', v: '2 国', a: '本地化 28%', c: '#94a3b8' }
        ].map(r => '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:9px;text-align:center;border-top:3px solid ' + r.c + '"><div style="font-size:11.5px;font-weight:700;color:#0f172a">' + r.n + '</div><div style="font-size:14px;font-weight:800;color:' + r.c + ';margin-top:3px">' + r.v + '</div><div style="font-size:10px;color:#94a3b8">' + r.a + '</div></div>').join('')
        + '</div>';

    /* =================== ③ 本地化能力中心 =================== */
    el('globalLocal').innerHTML = [
        { n: '多语言', d: '38 种语言 + 86 国本地化', c: '#22c55e' },
        { n: '多币种', d: '32 币种 + 实时汇率对冲', c: '#0ea5e9' },
        { n: '多支付', d: 'Visa/Master/PayPal/本地钱包', c: '#8b5cf6' },
        { n: '多合规', d: 'CE/FCC/UNECE/GSR/PSE', c: '#f59e0b' },
        { n: '本地仓', d: '鹿特丹/迪拜/洛杉矶海外仓', c: '#dc2626' },
        { n: '本地营销', d: 'KOL 直播 + 社媒矩阵', c: '#06b6d4' }
    ].map(r => '<div style="display:flex;align-items:center;gap:10px;padding:9px 0;border-bottom:1px dashed #f1f5f9">'
        + '<div style="width:8px;height:8px;border-radius:50%;background:' + r.c + '"></div>'
        + '<div style="flex:1"><div style="font-size:12.5px;font-weight:700;color:#0f172a">' + r.n + '</div><div style="font-size:10.5px;color:#64748b">' + r.d + '</div></div></div>').join('');
    el('globalKol').innerHTML = barH('', {
        labels: ['🇮🇩 印尼 · Arya', '🇹🇭 泰国 · Pim', '🇩🇪 德国 · Lukas', '🇺🇸 美国 · Mike', '🇧🇷 巴西 · Joao', '🇦🇪 阿联酋 · Omar', '🇯🇵 日本 · Yuki', '🇰🇷 韩国 · Jihoon', '🇲🇽 墨西哥 · Carlos', '🇿🇦 南非 · Thandi'],
        series: [{ name: '粉丝 万', data: [1280, 860, 720, 1860, 520, 386, 286, 248, 186, 168], color: '#22c55e' }]
    });
    el('globalLocalBenchmark').innerHTML = '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px">'
        + [
            { n: '物联网行业', v: '38 语', d: '🥇 行业第一', c: '#22c55e' },
            { n: '比亚迪', v: '32 语', d: '🥈', c: '#0ea5e9' },
            { n: '蔚来 NIO', v: '24 语', d: '🥉', c: '#8b5cf6' },
            { n: '9号 Segway', v: '20 语', d: '海外', c: '#06b6d4' },
            { n: '小牛 NIU', v: '12 语', d: '海外', c: '#94a3b8' },
            { n: '雅迪 EU', v: '6 语', d: '基础', c: '#94a3b8' }
        ].map(r => '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:9px;padding:9px;text-align:center;border-top:3px solid ' + r.c + '"><div style="font-size:11px;font-weight:700;color:#0f172a">' + r.n + '</div><div style="font-size:15px;font-weight:800;color:' + r.c + ';margin-top:3px">' + r.v + '</div><div style="font-size:9.5px;color:#94a3b8;margin-top:2px">' + r.d + '</div></div>').join('')
        + '</div>';
    el('globalLocalRoi').innerHTML = '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-bottom:10px">'
        + [
            { n: '本地化 GMV', v: '¥8.6 亿', d: '同比 +186%', c: '#22c55e' },
            { n: '多语客服', v: '6.4 亿', d: '次/年', c: '#0ea5e9' },
            { n: '多币种结算', v: '32 币', d: '外汇套保', c: '#8b5cf6' }
        ].map(r => '<div style="background:linear-gradient(135deg,#0a1f3a,' + r.c + '40);color:#fff;border-radius:10px;padding:11px;text-align:center"><div style="font-size:10.5px;color:#7d94aa">' + r.n + '</div><div style="font-size:18px;font-weight:800;color:' + r.c + ';margin-top:3px">' + r.v + '</div><div style="font-size:10px;color:#94a3b8;margin-top:2px">' + r.d + '</div></div>').join('')
        + '</div>'
        + '<div style="background:linear-gradient(135deg,#0a1f3a,#5b21b6);color:#fff;border-radius:10px;padding:11px">'
        + '<div style="font-size:10.5px;color:#c4b5fd">本地化 ROI</div>'
        + '<div style="display:flex;align-items:baseline;gap:8px;margin-top:4px"><div style="font-size:22px;font-weight:800;color:#4fd6a5">+¥6.8 亿</div><div style="font-size:10.5px;color:#94a3b8">本地化生产 + KOL + 客服 + 数字人直播</div></div>'
        + '</div>';

    /* =================== ④ 海外仓调度 =================== */
    el('globalWarehouse').innerHTML = [
        { n: '🇳🇱 鹿特丹海外仓', s: '26,000 ㎡', d: '欧洲 32 国 D2C · 86% 24h 达', c: '#22c55e' },
        { n: '🇺🇸 洛杉矶海外仓', s: '18,000 ㎡', d: '北美 · 86% 48h 达', c: '#0ea5e9' },
        { n: '🇦🇪 迪拜海外仓', s: '12,000 ㎡', d: '中东 16 国 · 跨境中转', c: '#8b5cf6' },
        { n: '🇧🇷 圣保罗清关仓', s: '8,000 ㎡', d: '南美 · 保税仓 + 清关', c: '#f59e0b' },
        { n: '🇮🇩 雅加达前置仓', s: '4,000 ㎡', d: '印尼本土 · 4h 达', c: '#dc2626' },
        { n: '🇹🇭 罗勇府 KD 件', s: '5,000 ㎡', d: '泰国组装前置', c: '#06b6d4' },
        { n: '🇯🇵 大阪海外仓', s: '3,200 ㎡', d: '日韩 · PSE 认证', c: '#3b82f6' },
        { n: '🇲🇾 槟城前置仓', s: '2,800 ㎡', d: '马来 · 自贸区', c: '#a78bfa' }
    ].map(r => '<div style="display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:10px;border:1px solid #e2e8f0;background:#fff;margin-bottom:7px">'
        + '<div style="width:40px;height:40px;border-radius:9px;background:' + r.c + '15;color:' + r.c + ';display:flex;align-items:center;justify-content:center;font-weight:800;font-size:11px">仓</div>'
        + '<div style="flex:1"><div style="font-size:12.5px;font-weight:700;color:#0f172a">' + r.n + '</div><div style="font-size:10.5px;color:#64748b">' + r.s + ' · ' + r.d + '</div></div></div>').join('');
    el('globalRestock').innerHTML = lineChart('', {
        labels: ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7', 'W8'],
        series: [
            { name: '补货 万件/周', data: [12.6, 14.2, 16.8, 18.4, 21.2, 24.6, 26.8, 28.6], color: '#22c55e', area: true },
            { name: '海外仓库存 万件', data: [42.6, 48.2, 52.4, 56.8, 62.4, 68.2, 74.6, 80.4], color: '#0ea5e9' }
        ]
    });
    el('globalWhBenchmark').innerHTML = '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px">'
        + [
            { n: '物联网行业', v: '8 仓', d: '🥇 78,000 ㎡', c: '#22c55e' },
            { n: '比亚迪', v: '12 仓', d: '🥈 186,000 ㎡', c: '#0ea5e9' },
            { n: '蔚来 NIO', v: '6 仓', d: '🥉 欧洲为主', c: '#8b5cf6' },
            { n: '9号 Segway', v: '4 仓', d: '海外仓', c: '#06b6d4' },
            { n: '小牛 NIU', v: '3 仓', d: '海外仓', c: '#94a3b8' },
            { n: '雅迪冠航', v: '2 仓', d: '海外仓', c: '#94a3b8' }
        ].map(r => '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:9px;padding:9px;text-align:center;border-top:3px solid ' + r.c + '"><div style="font-size:11px;font-weight:700;color:#0f172a">' + r.n + '</div><div style="font-size:15px;font-weight:800;color:' + r.c + ';margin-top:3px">' + r.v + '</div><div style="font-size:9.5px;color:#94a3b8;margin-top:2px">' + r.d + '</div></div>').join('')
        + '</div>';
    el('globalWhRoi').innerHTML = '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-bottom:10px">'
        + [
            { n: '海外仓', v: '8 仓', d: '78,000 ㎡', c: '#22c55e' },
            { n: '24h 达', v: '86%', d: '欧洲 32 国', c: '#0ea5e9' },
            { n: '尾程成本', v: '-32%', d: 'vs 跨境直邮', c: '#8b5cf6' }
        ].map(r => '<div style="background:linear-gradient(135deg,#0a1f3a,' + r.c + '40);color:#fff;border-radius:10px;padding:11px;text-align:center"><div style="font-size:10.5px;color:#7d94aa">' + r.n + '</div><div style="font-size:20px;font-weight:800;color:' + r.c + ';margin-top:3px">' + r.v + '</div><div style="font-size:10px;color:#94a3b8;margin-top:2px">' + r.d + '</div></div>').join('')
        + '</div>'
        + '<div style="background:linear-gradient(135deg,#0a1f3a,#0d5b46);color:#fff;border-radius:10px;padding:11px">'
        + '<div style="font-size:10.5px;color:#7d94aa">海外仓年节省</div>'
        + '<div style="display:flex;align-items:baseline;gap:8px;margin-top:4px"><div style="font-size:22px;font-weight:800;color:#4fd6a5">+¥1.86 亿</div><div style="font-size:10.5px;color:#94a3b8">尾程 -32% + 关税规避 ¥6.8 亿</div></div>'
        + '</div>';

    /* =================== ⑤ 全球合规认证 =================== */
    el('globalCert').innerHTML = [
        { n: '🇪🇺 欧盟 UN R155/R156', d: '网络安全 + OTA · 已认证', c: '#22c55e' },
        { n: '🇪🇺 欧盟 GSR 2022', d: '通用安全 · 已认证', c: '#22c55e' },
        { n: '🇪🇺 欧盟 CE-RED', d: '无线电设备 · 已认证', c: '#22c55e' },
        { n: '🇪🇺 EU 电池护照 2027', d: '电池溯源 · 提前 2 年适配', c: '#0ea5e9' },
        { n: '🇺🇸 美国 FCC Part 15', d: '无线电 · 已认证', c: '#22c55e' },
        { n: '🇺🇸 美国 DOT FMVSS', d: '机动车辆安全 · 已认证', c: '#22c55e' },
        { n: '🇺🇸 UL 2849', d: '电气系统 · 已认证', c: '#0ea5e9' },
        { n: '🇮🇩 印尼 SNI', d: '国家标准 · 已认证', c: '#22c55e' },
        { n: '🇹🇭 泰国 TIS 2879', d: '工业标准 · 已认证', c: '#22c55e' },
        { n: '🇧🇷 巴西 INMETRO', d: '计量 · 已认证', c: '#22c55e' },
        { n: '🇦🇪 阿联酋 ESMA', d: '标准计量 · 已认证', c: '#22c55e' },
        { n: '🇯🇵 日本 PSE 丸形', d: '电气用品 · 已认证', c: '#0ea5e9' }
    ].map(r => '<div style="display:flex;align-items:center;gap:10px;padding:7px 0;border-bottom:1px dashed #f1f5f9">'
        + '<div style="width:8px;height:8px;border-radius:50%;background:' + r.c + '"></div>'
        + '<div style="flex:1"><div style="font-size:12px;font-weight:700;color:#0f172a">' + r.n + '</div><div style="font-size:10px;color:#64748b">' + r.d + '</div></div></div>').join('');
    el('globalCertBenchmark').innerHTML = '<div style="display:grid;grid-template-columns:1fr 1fr 1fr 1fr;gap:6px;font-size:10.5px">'
        + [
            { n: '物联网行业', v: '86 国', a: '🥇 行业第一', c: '#22c55e' },
            { n: '比亚迪', v: '62 国', a: '🥈', c: '#0ea5e9' },
            { n: '蔚来 NIO', v: '8 国', a: '🥉', c: '#8b5cf6' },
            { n: '9号 Segway', v: '42 国', a: '欧美', c: '#06b6d4' },
            { n: '小牛 NIU', v: '32 国', a: '海外', c: '#f59e0b' },
            { n: '雅迪冠航', v: '12 国', a: '基础', c: '#94a3b8' }
        ].map(r => '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:9px;text-align:center;border-top:3px solid ' + r.c + '"><div style="font-size:11.5px;font-weight:700;color:#0f172a">' + r.n + '</div><div style="font-size:14px;font-weight:800;color:' + r.c + ';margin-top:3px">' + r.v + '</div><div style="font-size:10px;color:#94a3b8">' + r.a + '</div></div>').join('')
        + '</div>';
    el('globalUnece').innerHTML = [
        { n: 'UN R155 网络安全', d: 'CSMS 体系 · 4,860 个 CVE 修补', c: '#22c55e' },
        { n: 'UN R156 OTA', d: 'RXSWIN 软件版本管理 · 已认证', c: '#0ea5e9' },
        { n: 'UN R100 电气安全', d: '电池/电机/控制器 · 已认证', c: '#8b5cf6' },
        { n: 'UN R10 电磁兼容', d: 'EMC 抗扰度 · 已认证', c: '#f59e0b' },
        { n: 'GSR 2022 通用安全', d: 'ISA 智能限速 · DDAW 疲劳', c: '#dc2626' },
        { n: 'UN GTR 20 电动车', d: '电安全 · 热失控预警', c: '#06b6d4' }
    ].map(r => '<div style="display:flex;align-items:center;gap:10px;padding:9px 0;border-bottom:1px dashed #f1f5f9">'
        + '<div style="width:8px;height:8px;border-radius:50%;background:' + r.c + '"></div>'
        + '<div style="flex:1"><div style="font-size:12.5px;font-weight:700;color:#0f172a">' + r.n + '</div><div style="font-size:10.5px;color:#64748b">' + r.d + '</div></div></div>').join('');
    el('globalBatteryPass').innerHTML = '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-bottom:10px">'
        + [
            { n: '碳足迹', v: '12.4 kg/kWh', d: '行业平均 24.8', c: '#22c55e' },
            { n: '再生材料', v: '26%', d: '2027 目标 16%', c: '#0ea5e9' },
            { n: '回收链路', v: '12 维', d: '全链路溯源', c: '#8b5cf6' },
            { n: '护照签发', v: '486 万', d: '已签发', c: '#f59e0b' },
            { n: '回收率', v: '96%', d: '邦普闭环', c: '#dc2626' },
            { n: '二手利用', v: '12.6 GWh', d: '梯次利用', c: '#06b6d4' }
        ].map(r => '<div style="background:linear-gradient(135deg,#0a1f3a,' + r.c + '40);color:#fff;border-radius:10px;padding:11px;text-align:center"><div style="font-size:10.5px;color:#7d94aa">' + r.n + '</div><div style="font-size:18px;font-weight:800;color:' + r.c + ';margin-top:3px">' + r.v + '</div><div style="font-size:10px;color:#94a3b8;margin-top:2px">' + r.d + '</div></div>').join('')
        + '</div>'
        + '<div style="background:linear-gradient(135deg,#0a1f3a,#0d5b46);color:#fff;border-radius:10px;padding:11px">'
        + '<div style="font-size:10.5px;color:#7d94aa">EU 电池护照提前适配</div>'
        + '<div style="display:flex;align-items:baseline;gap:8px;margin-top:4px"><div style="font-size:22px;font-weight:800;color:#4fd6a5">提前 2 年</div><div style="font-size:10.5px;color:#94a3b8">2027 强制 · 我们 2025 已完成 · 雅迪/台铃 2026 启动</div></div>'
        + '</div>';

    /* =================== ⑥ 海外营销矩阵 =================== */
    el('globalLive').innerHTML = [
        { n: '🇮🇩 印尼 TikTok', d: '星语·印尼语 · 12 分身', v: '¥186 万/日', c: '#f59e0b' },
        { n: '🇹🇭 泰国 TikTok', d: '星耀·泰语 · 8 分身', v: '¥128 万/日', c: '#8b5cf6' },
        { n: '🇩🇪 德国 YouTube', d: '星语·德语 · 6 分身', v: '¥86 万/日', c: '#0ea5e9' },
        { n: '🇺🇸 美国 Instagram', d: '星语·英语 · 8 分身', v: '¥68 万/日', c: '#22c55e' },
        { n: '🇧🇷 巴西 Kwai', d: '星耀·葡语 · 6 分身', v: '¥52 万/日', c: '#dc2626' },
        { n: '🇦🇪 阿联酋 TikTok', d: '星语·阿拉伯语 · 4 分身', v: '¥38 万/日', c: '#06b6d4' },
        { n: '🇯🇵 日本 YouTube', d: '星语·日语 · 4 分身', v: '¥28 万/日', c: '#3b82f6' },
        { n: '🇰🇷 韩国 Instagram', d: '星语·韩语 · 4 分身', v: '¥26 万/日', c: '#a78bfa' }
    ].map(r => '<div style="display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px dashed #f1f5f9">'
        + '<div style="width:8px;height:8px;border-radius:50%;background:' + r.c + '"></div>'
        + '<div style="flex:1"><div style="font-size:12.5px;font-weight:700;color:#0f172a">' + r.n + '</div><div style="font-size:10.5px;color:#64748b">' + r.d + '</div></div>'
        + '<span style="font-size:12px;font-weight:800;color:' + r.c + '">' + r.v + '</span></div>').join('');
    el('globalSocial').innerHTML = '<div style="display:grid;grid-template-columns:1fr 1fr 1fr 1fr;gap:8px;margin-bottom:10px">'
        + [
            { n: 'TikTok', v: '1,860 万', d: '官方粉丝', c: '#22c55e' },
            { n: 'Instagram', v: '1,260 万', d: '官方粉丝', c: '#0ea5e9' },
            { n: 'YouTube', v: '860 万', d: '订阅', c: '#dc2626' },
            { n: 'Facebook', v: '1,860 万', d: '官方页', c: '#3b82f6' },
            { n: 'KOL 矩阵', v: '2,860', d: '签约 KOL', c: '#f59e0b' },
            { n: '社媒内容', v: '4,860/月', d: '短视频', c: '#8b5cf6' }
        ].map(r => '<div style="background:linear-gradient(135deg,#0a1f3a,' + r.c + '40);color:#fff;border-radius:10px;padding:10px;text-align:center"><div style="font-size:10px;color:#7d94aa">' + r.n + '</div><div style="font-size:18px;font-weight:800;color:' + r.c + ';margin-top:3px">' + r.v + '</div><div style="font-size:9.5px;color:#94a3b8;margin-top:2px">' + r.d + '</div></div>').join('')
        + '</div>'
        + '<div style="font-size:10.5px;color:#475569;line-height:1.7;background:#f8fafc;padding:9px 11px;border-radius:9px;border:1px solid #e2e8f0">'
        + '💡 <b>海外社媒矩阵：</b>4 大平台 5,840 万粉丝 · 2,860 签约 KOL · TikTok 单平台日均 GMV ¥186 万'
        + '</div>';
    el('globalExpo').innerHTML = [
        { n: '🇩🇪 慕尼黑 IAA Mobility', d: '9 月 · 12 款车 · 主舞台 26 国直播', c: '#22c55e' },
        { n: '🇮🇩 雅加达 Indonesia Motor Show', d: '8 月 · 6 国媒体 · 4.2 亿曝光', c: '#0ea5e9' },
        { n: '🇺🇸 拉斯维加斯 CES', d: '1 月 · 数字人首发 · 全球科技圈', c: '#8b5cf6' },
        { n: '🇮🇹 米兰 EICMA', d: '11 月 · 欧洲两轮车展 · 4 国站台', c: '#f59e0b' },
        { n: '🇧🇷 圣保罗 São Paulo Motor', d: '8 月 · 南美最大车展', c: '#dc2626' },
        { n: '🇦🇪 迪拜 GITEX', d: '10 月 · 中东科技展 · 12 国 KOL', c: '#06b6d4' }
    ].map(r => '<div style="display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px dashed #f1f5f9">'
        + '<div style="width:8px;height:8px;border-radius:50%;background:' + r.c + '"></div>'
        + '<div style="flex:1"><div style="font-size:12.5px;font-weight:700;color:#0f172a">' + r.n + '</div><div style="font-size:10.5px;color:#64748b">' + r.d + '</div></div></div>').join('');
    el('globalUserView').innerHTML = '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">'
        + [
            { n: '🇮🇩 Arya（雅加达）', s: 'V3 Pro 车主', q: '"在 TikTok 看到印尼语数字人介绍车，用 GoPay 分期 3 期免息，4 天就收到货了，比去经销商店方便 10 倍"', c: '#22c55e', t: '⭐⭐⭐⭐⭐' },
            { n: '🇩🇪 Lukas（慕尼黑）', s: 'S1 Pro 车主', q: '"APP 切换德语后所有功能本地化，欧盟电池护照 12 维数据全透明，安全感满满"', c: '#22c55e', t: '⭐⭐⭐⭐⭐' },
            { n: '🇺🇸 Mike（洛杉矶）', s: 'M2 电摩', q: '"看到 Apple Pay + Affirm 分期 6 期免息，数字人客服秒回 7×24，比 BMW 电动摩托都方便"', c: '#22c55e', t: '⭐⭐⭐⭐⭐' },
            { n: '🇧🇷 Joao（圣保罗）', s: 'T9 电摩', q: '"在 Instagram 看到葡语直播，用 PIX 钱包支付秒到账，本地化组装质量很好"', c: '#22c55e', t: '⭐⭐⭐⭐⭐' }
        ].map(r => '<div style="background:linear-gradient(135deg,#f8fafc,#f1f5f9);border:1px solid #e2e8f0;border-radius:9px;padding:10px 12px;border-left:3px solid ' + r.c + '">'
            + '<div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:11.5px;color:#0f172a">' + r.n + ' · ' + r.s + '</b><span style="font-size:10.5px;color:' + r.c + '">' + r.t + '</span></div>'
            + '<div style="font-size:10.5px;color:#475569;margin-top:5px;line-height:1.5">' + r.q + '</div></div>').join('')
        + '</div>';

    /* =================== 出海 ROI 复盘 =================== */
    el('globalRoi').innerHTML = '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px;margin-bottom:10px">'
        + '<div style="background:linear-gradient(135deg,#0a1f3a,#0c4a6e);color:#fff;border-radius:10px;padding:12px"><div style="font-size:10.5px;color:#7d94aa">海外 ARR</div><div style="font-size:22px;font-weight:800;color:#60a5fa;margin-top:4px">¥12 亿</div><div style="font-size:10px;color:#94a3b8;margin-top:3px">2026 目标</div></div>'
        + '<div style="background:linear-gradient(135deg,#0a1f3a,#0d5b46);color:#fff;border-radius:10px;padding:12px"><div style="font-size:10.5px;color:#7d94aa">海外占比</div><div style="font-size:22px;font-weight:800;color:#4fd6a5;margin-top:4px">30%</div><div style="font-size:10.5px;color:#94a3b8;margin-top:3px">3 年目标 · 当前 18.6%</div></div>'
        + '<div style="background:linear-gradient(135deg,#0a1f3a,#7c2d12);color:#fff;border-radius:10px;padding:12px"><div style="font-size:10.5px;color:#7d94aa">海外溢价</div><div style="font-size:22px;font-weight:800;color:#fbbf24;margin-top:4px">+28%</div><div style="font-size:10.5px;color:#94a3b8;margin-top:3px">ASP 高于国内</div></div>'
        + '</div>'
        + '<div style="background:linear-gradient(135deg,#0a1f3a,#5b21b6);color:#fff;border-radius:10px;padding:12px;margin-bottom:10px">'
        + '<div style="font-size:10.5px;color:#c4b5fd">全球合规认证体系</div>'
        + '<div style="font-size:13px;font-weight:700;margin-top:4px">UN R155 网络安全 · UN R156 OTA · GSR 2022 通用安全 · CE-RED · FCC Part 15 · UN R100 电气安全 · IEC 62133 电池 · EU 电池护照 2027</div>'
        + '</div>'
        + '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:11px;font-size:11px;color:#475569;line-height:1.7">'
        + '💡 <b>头部对标：</b>比亚迪 2024 海外销量 41.7 万 · 物联网行业 3 年目标 80 万 · 雅加达/罗勇府工厂直接对标 BYD 东南亚布局 · 鹿特丹海外仓对标蔚来欧洲 NIO House · 欧盟 EU 电池护照 2027 强制 · 我们已提前 2 年完成适配'
        + '</div>';
}

/* ---------------- P26 系统设置 ---------------- */
function initSystem() {
    renderTable('roleTable', [
        { h: '角色', k: 'n' }, { h: '类型', k: 't' },
        { h: '关联账号', k: 'cnt' }, { h: '权限概要', k: 'p' },
        { h: '状态', f: r => badge(r.on ? '启用' : '停用', r.on ? 'b-green' : 'b-gray') },
        { h: '操作', f: () => '<span class="link" onclick="toast(\'角色权限矩阵：菜单 + 按钮 + 数据域\')">权限矩阵</span>' }
    ], [
        { n: '平台管理员', t: '内置', cnt: 12, p: '全部模块 · 全国数据域 · 高危操作审批', on: true },
        { n: '运营经理', t: '业务', cnt: 48, p: '驾驶舱/用户/活动/OTA 只读+执行 · 全国', on: true },
        { n: '客服坐席', t: '业务', cnt: 216, p: '车辆检索/监控/指令/工单创建 · 全国（脱敏）', on: true },
        { n: '售后工程师', t: '业务', cnt: 3860, p: '工单处理/诊断 · 所属门店数据域', on: true },
        { n: '经销商店长', t: '渠道', cnt: 12480, p: '本店车辆/库存/工单/换电 · 门店数据域', on: true },
        { n: '质量分析员', t: '业务', cnt: 26, p: '质量/电池分析 · 全国（只读）', on: true },
        { n: '安全审计员', t: '内置', cnt: 5, p: '全量审计日志只读 · 不可操作业务', on: true }
    ]);
    renderTable('acctTable', [
        { h: '姓名', k: 'n' }, { h: '账号', k: 'a', cls: 'mono' }, { h: '角色', k: 'r' }, { h: '组织', k: 'o' },
        { h: '最近登录', k: 't' }, { h: 'MFA', f: r => badge(r.mfa ? '已开启' : '未开启', r.mfa ? 'b-green' : 'b-gray') },
        { h: '状态', f: r => badge(r.on ? '正常' : '已锁定', r.on ? 'b-green' : 'b-danger') }
    ], [
        { n: '王工', a: 'wang.g', r: '平台管理员', o: '物联网行业·平台部', t: '今日 09:12 · 上海', mfa: true, on: true },
        { n: '张敏', a: 'zhang.m', r: '客服坐席', o: '物联网行业·客服中心', t: '今日 08:55 · 上海', mfa: true, on: true },
        { n: '李强', a: 'li.q', r: '客服坐席', o: '物联网行业·客服中心', t: '今日 09:02 · 成都', mfa: true, on: true },
        { n: '赵工', a: 'zhao.o', r: '运营经理', o: '物联网行业·运营部', t: '昨日 18:44 · 无锡', mfa: true, on: true },
        { n: '钱工', a: 'qian.fw', r: '售后工程师', o: '沪联经贸·杨浦店', t: '今日 08:30 · 上海', mfa: false, on: true },
        { n: '孙磊', a: 'sun.l', r: '售后工程师', o: '粤通车业·福田店', t: '2026-08-11 · 深圳', mfa: false, on: false }
    ]);
    renderTable('dataScopeTable', [
        { h: '规则名', k: 'n' }, { h: '适用角色', k: 'r' }, { h: '数据范围', k: 's' },
        { h: '敏感字段', k: 'f' }, { h: '生效', f: () => badge('启用', 'b-green') }
    ], [
        { n: '门店数据域', r: '经销商店长 / 售后工程师', s: '本门店售出 & 激活车辆', f: '手机号脱敏 · 轨迹不可见' },
        { n: '省代数据域', r: '经销商管理员', s: '本省渠道车辆与库存', f: '手机号脱敏' },
        { n: '客服查询域', r: '客服坐席', s: '全国（需工单关联才可查轨迹）', f: '手机号脱敏 · 全量留痕' },
        { n: '质量分析域', r: '质量分析员', s: '全国聚合数据（不可看单车主）', f: '聚合脱敏 · 无 PII' },
        { n: '审计只读域', r: '安全审计员', s: '全量日志', f: 'IP / 操作原文可见' }
    ]);
    renderTable('auditTable', [
        { h: '时间', k: 't' }, { h: '操作人', k: 'u' }, { h: '模块', k: 'm' },
        { h: '动作', k: 'a' }, { h: '对象', k: 'o', cls: 'mono' },
        { h: '结果', f: r => badge(r.ok ? '成功' : '被拦截', r.ok ? 'b-green' : 'b-danger') },
        { h: '风险', f: r => r.high ? badge('高危', 'b-danger') : badge('一般', 'b-gray') },
        { h: '来源IP', k: 'ip', cls: 'mono' }
    ], [
        { t: '09:41:36', u: '张敏', m: '远程指令', a: '寻车鸣笛', o: 'YD2026080012345', ok: true, high: false, ip: '10.20.8.31' },
        { t: '09:38:12', u: '安全值守·夜班', m: '远程指令', a: '整车断电（审批通过）', o: 'YD2026080117642', ok: true, high: true, ip: '10.20.9.7' },
        { t: '09:30:45', u: '王工', m: '系统设置', a: '修改数据权限域规则', o: 'RULE-003', ok: true, high: true, ip: '10.20.1.8' },
        { t: '09:22:18', u: '赵工', m: 'OTA', a: '创建灰度任务', o: 'T-20260820-02', ok: true, high: false, ip: '10.30.4.22' },
        { t: '09:15:02', u: '未知账号 root2', m: '系统设置', a: '尝试越权导出用户表', o: 'sys_user', ok: false, high: true, ip: '203.0.113.88' },
        { t: '08:58:36', u: '李强', m: '轨迹回放', a: '查询轨迹（双人授权通过）', o: 'YD2026080102207', ok: true, high: true, ip: '10.40.2.15' }
    ]);
}

/* ================================================================
 * P4 轨迹回放 · 工业级 8 子页（对标雅迪/台铃/9号/小牛 行业头部）
 * ================================================================ */

/* tr2 · 智能行程切分模型（多模型对比 + 工业级 KPI） */
function drawSplitModel() {
    barV('splitModelChart', {
        labels: ['切分准确率', '召回率', 'F1 Score', '误切分率', '对标+pp'],
        series: [{ name: '物联网（本平台）', data: [98.7, 97.4, 98.0, 1.2, 3.5], color: 'linear-gradient(180deg,#0d9488,#0891b2)' }],
        yFmt: v => v + '%', h: 180
    });
}

/* tr2 · 行程场景自动识别表 */
function drawTripSceneTable() {
    renderTable('tripSceneTable', [
        { h: '行程', k: 'n' }, { h: '时长', k: 'd' }, { h: '里程', k: 'km' },
        { h: '场景识别', f: r => '<span class="badge b-info">' + r.s + '</span>' },
        { h: '置信度', f: r => '<b style="color:' + (r.cf >= 90 ? '#16a34a' : '#d97706') + '">' + r.cf + '%</b>' },
        { h: '判定依据', k: 'why' }
    ], [
        { n: '行程 1', d: '38min', km: '8.6 km', s: '校园通勤', cf: '96%', why: '家→学校路线 · 8:00-8:45 固定时段' },
        { n: '行程 2', d: '52min', km: '12.4 km', s: '外卖配送', cf: '94%', why: '高频短停 · 平均 90s · 路径绕行多' },
        { n: '行程 3', d: '26min', km: '6.2 km', s: '购物休闲', cf: '89%', why: '商超停留 18min · 周末 14:00' },
        { n: '行程 4', d: '31min', km: '7.8 km', s: '通勤返程', cf: '97%', why: '公司→家 · 17:30 准点' },
        { n: '行程 5', d: '18min', km: '5.1 km', s: '运动健身', cf: '82%', why: '夜间公园 · 速度偏快' },
        { n: '行程 6', d: '29min', km: '2.5 km', s: '接送家人', cf: '91%', why: '学校→家 · 与 4 号乘客同行' }
    ]);
}

/* tr3 · 多维数据时间轴（6 维同帧） */
function drawMultiDim() {
    lineChart('multiDimChart', {
        labels: ['08:00', '08:10', '08:20', '08:30', '08:40', '08:50', '09:00', '09:10'],
        min: 0, max: 100,
        series: [
            { name: 'GPS 速度', data: [0, 18, 22, 14, 0, 16, 24, 20], color: '#2563eb', area: true },
            { name: '电池 SOC', data: [95, 92, 88, 84, 82, 78, 72, 68], color: '#16a34a', dash: true },
            { name: 'BMS 温度', data: [30, 32, 35, 38, 40, 42, 45, 48], color: '#dc2626', dash: true },
            { name: 'IMU 强度', data: [0, 28, 42, 36, 0, 18, 52, 38], color: '#d97706' },
            { name: '视觉活跃度', data: [0, 22, 35, 30, 0, 14, 48, 32], color: '#7c3aed' },
            { name: '心率', data: [70, 86, 102, 95, 72, 88, 108, 96], color: '#be185d' }
        ]
    });
}

/* tr3 · 座舱视频回放（模拟播放器） */
function drawVideoReplay() {
    const box = el('videoReplayBox'); if (!box) return;
    box.innerHTML =
        '<div style="background:linear-gradient(135deg,#0f172a,#1e293b);height:100%;border-radius:8px;display:flex;align-items:center;justify-content:center;position:relative;overflow:hidden">' +
        '<div style="position:absolute;inset:0;background:repeating-linear-gradient(45deg,transparent 0,transparent 8px,rgba(255,255,255,.02) 8px,rgba(255,255,255,.02) 16px)"></div>' +
        '<div style="text-align:center;color:#94a3b8;z-index:1">' +
        '<div style="width:64px;height:64px;border-radius:50%;background:rgba(255,255,255,.1);display:inline-flex;align-items:center;justify-content:center;margin-bottom:10px;font-size:26px">▶</div>' +
        '<div style="font-size:14px;font-weight:700;color:#cbd5e1">08:24:18 - 08:51:46 · 27min 28s</div>' +
        '<div style="font-size:11px;margin-top:6px;color:#64748b">前路 1080P · 后路 1080P · 含人脸打码（GDPR 合规）</div>' +
        '</div>' +
        '<div style="position:absolute;left:14px;top:14px;background:rgba(0,0,0,.5);color:#fff;padding:3px 8px;border-radius:4px;font-size:11px">REC · 08:24:18</div>' +
        '<div style="position:absolute;right:14px;top:14px;background:rgba(220,38,38,.85);color:#fff;padding:3px 8px;border-radius:4px;font-size:11px">● 录制中</div>' +
        '<div style="position:absolute;left:14px;right:14px;bottom:14px;height:4px;background:rgba(255,255,255,.15);border-radius:2px">' +
        '<div style="width:38%;height:100%;background:linear-gradient(90deg,#3b82f6,#60a5fa);border-radius:2px"></div></div>' +
        '</div>';
}

/* tr4 · 失窃案件追踪（事件时间线） */
function drawTheftTrack() {
    lineChart('theftTrackChart', {
        labels: ['08-01', '08-04', '08-08', '08-12', '08-15', '08-19', '08-20'],
        min: 0, max: 120,
        series: [
            { name: '报案数', data: [82, 76, 68, 58, 49, 47, 42], color: '#dc2626', area: true },
            { name: '找回数', data: [78, 72, 65, 56, 47, 45, 41], color: '#16a34a' }
        ]
    });
}

/* tr4 · 失窃高发区域热力（自绘地图） */
function drawTheftHeat() {
    const box = el('theftHeatChart'); if (!box) return;
    const W = 540, H = 240;
    const hotspots = [
        { x: 120, y: 80, n: '北京·朝阳', cnt: 28, c: '#dc2626' },
        { x: 220, y: 100, n: '郑州·金水', cnt: 18, c: '#f59e0b' },
        { x: 310, y: 90, n: '上海·闵行', cnt: 22, c: '#dc2626' },
        { x: 360, y: 130, n: '武汉·江汉', cnt: 14, c: '#fbbf24' },
        { x: 400, y: 175, n: '深圳·宝安', cnt: 26, c: '#dc2626' },
        { x: 260, y: 175, n: '重庆·江北', cnt: 12, c: '#fbbf24' },
        { x: 220, y: 195, n: '成都·武侯', cnt: 16, c: '#f59e0b' },
        { x: 450, y: 145, n: '杭州·西湖', cnt: 10, c: '#fbbf24' },
        { x: 180, y: 60, n: '沈阳·和平', cnt: 8, c: '#fbbf24' }
    ];
    let s = '<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%;height:auto">';
    s += '<rect width="' + W + '" height="' + H + '" fill="#f8fafc"/>';
    hotspots.forEach(h => {
        s += '<circle cx="' + h.x + '" cy="' + h.y + '" r="' + (10 + h.cnt) + '" fill="' + h.c + '" fill-opacity="0.12"/>';
        s += '<circle cx="' + h.x + '" cy="' + h.y + '" r="' + (5 + h.cnt * 0.3) + '" fill="' + h.c + '" fill-opacity="0.45"/>';
        s += '<circle cx="' + h.x + '" cy="' + h.y + '" r="3" fill="' + h.c + '"/>';
        s += '<text x="' + (h.x + 9) + '" y="' + (h.y - 4) + '" font-size="10.5" font-weight="700" fill="#0f172a">' + h.n + '</text>';
        s += '<text x="' + (h.x + 9) + '" y="' + (h.y + 8) + '" font-size="9.5" fill="#64748b">' + h.cnt + ' 起</text>';
    });
    s += '</svg>';
    s += '<div style="display:flex;gap:14px;justify-content:center;padding:6px;font-size:10.5px;color:#64748b"><span>● ≥25 起</span><span style="color:#f59e0b">● 15-25</span><span style="color:#fbbf24">● &lt;15</span></div>';
    box.innerHTML = s;
}

/* tr4 · 警务协查工单 */
function drawPoliceTable() {
    renderTable('policeTable', [
        { h: '工单号', k: 'id', cls: 'mono' }, { h: '报案时间', k: 't' },
        { h: '报案人', k: 'u' }, { h: '辖区派出所', k: 'ps' },
        { h: '车辆SN', k: 'sn', cls: 'mono' },
        { h: '协查状态', f: r => badge(r.st, r.st === '已找回' ? 'b-green' : (r.st === '侦办中' ? 'b-warn' : 'b-gray')) },
        { h: '处理时长', k: 'hr' },
        { h: '操作', f: () => '<span class="link" onclick="toast(\'已打开协查工单详情：含证据包 / 时间线 / 通话记录\')">详情</span>' }
    ], [
        { id: 'PC-240820-018', t: '08-20 14:25', u: '王先生 138****6201', ps: '上海市闵行分局莘庄派出所', sn: 'YD2026080117642', st: '侦办中', hr: '4.2h' },
        { id: 'PC-240820-017', t: '08-20 09:12', u: '李女士 159****3327', ps: '深圳市福田分局景田派出所', sn: 'YD2026073012883', st: '已找回', hr: '2.1h' },
        { id: 'PC-240819-016', t: '08-19 22:18', u: '陈骑手 186****7702', ps: '成都市武侯分局浆洗街派出所', sn: 'YD2026080099314', st: '已找回', hr: '7.8h' },
        { id: 'PC-240819-015', t: '08-19 16:42', u: '张师傅 137****0298', ps: '杭州市西湖分局文新派出所', sn: 'YD2026080102207', st: '已找回', hr: '1.5h' },
        { id: 'PC-240819-014', t: '08-19 11:08', u: '赵女士 188****5162', ps: '西安市高新分局科技路派出所', sn: 'YD2026051773398', st: '已找回', hr: '9.2h' },
        { id: 'PC-240818-013', t: '08-18 18:36', u: '刘先生 186****2210', ps: '北京市朝阳分局三里屯派出所', sn: 'YD2026040122087', st: '已找回', hr: '3.4h' }
    ]);
}

/* tr5 · 事故现场 3D 重建（自绘俯视图） */
function drawAccident3D() {
    const box = el('accident3DChart'); if (!box) return;
    const W = 540, H = 260;
    let s = '<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%;height:auto;background:linear-gradient(180deg,#f1f5f9,#e2e8f0);border-radius:8px">';
    /* 道路 */
    s += '<rect x="0" y="120" width="' + W + '" height="60" fill="#475569"/>';
    s += '<line x1="0" y1="150" x2="' + W + '" y2="150" stroke="#fbbf24" stroke-width="2" stroke-dasharray="14 10"/>';
    s += '<rect x="240" y="120" width="60" height="60" fill="#94a3b8" opacity="0.4"/>';
    s += '<text x="270" y="156" font-size="9" fill="#fff" text-anchor="middle">路口</text>';
    /* 物联网车辆（受害者） */
    s += '<g transform="translate(220,140) rotate(32)">' +
         '<rect x="-12" y="-22" width="24" height="44" rx="3" fill="#2563eb" stroke="#1e3a8a" stroke-width="1.5"/>' +
         '<circle cx="-7" cy="-14" r="2" fill="#fff"/><circle cx="7" cy="-14" r="2" fill="#fff"/>' +
         '<text x="0" y="34" font-size="9" fill="#1e3a8a" text-anchor="middle" font-weight="700">物联网 V3</text>' +
         '</g>';
    /* 对方车辆 */
    s += '<g transform="translate(290,150) rotate(0)">' +
         '<rect x="-15" y="-25" width="30" height="50" rx="3" fill="#dc2626" stroke="#7f1d1d" stroke-width="1.5"/>' +
         '<circle cx="-8" cy="-15" r="2" fill="#fff"/><circle cx="8" cy="-15" r="2" fill="#fff"/>' +
         '<text x="0" y="40" font-size="9" fill="#7f1d1d" text-anchor="middle" font-weight="700">对方车辆</text>' +
         '</g>';
    /* 碰撞点 */
    s += '<circle cx="270" cy="150" r="6" fill="#fbbf24" stroke="#dc2626" stroke-width="2"/>' +
         '<circle cx="270" cy="150" r="14" fill="none" stroke="#dc2626" stroke-width="1.5" stroke-dasharray="3 3"/>';
    /* 速度矢量 */
    s += '<line x1="180" y1="160" x2="220" y2="142" stroke="#2563eb" stroke-width="2.5" marker-end="url(#arr1)"/>';
    s += '<line x1="260" y1="170" x2="290" y2="150" stroke="#dc2626" stroke-width="2.5" marker-end="url(#arr2)"/>';
    s += '<defs><marker id="arr1" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><polygon points="0 0, 8 4, 0 8" fill="#2563eb"/></marker>' +
         '<marker id="arr2" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><polygon points="0 0, 8 4, 0 8" fill="#dc2626"/></marker></defs>';
    /* 撞击角 32° 标注 */
    s += '<path d="M 248 145 A 18 18 0 0 1 256 137" fill="none" stroke="#0f172a" stroke-width="1"/>' +
         '<text x="232" y="135" font-size="9" fill="#0f172a">撞击角 32°</text>';
    /* 速度标签 */
    s += '<text x="160" y="178" font-size="10" fill="#2563eb" font-weight="700">22.4 km/h</text>';
    s += '<text x="260" y="200" font-size="10" fill="#dc2626" font-weight="700">18 km/h</text>';
    /* 视频覆盖区 */
    s += '<rect x="100" y="200" width="200" height="36" fill="rgba(34,197,94,.08)" stroke="#16a34a" stroke-dasharray="4 3" rx="4"/>' +
         '<text x="200" y="222" font-size="9" fill="#16a34a" text-anchor="middle">📹 座舱视频覆盖（前后双路）</text>';
    s += '</svg>';
    box.innerHTML = s;
}

/* tr5 · 事故类型分布（环形） */
function drawAccidentType() {
    donut('accidentTypeChart', [
        { label: '侧向剐蹭（路口）', value: 38, color: '#dc2626' },
        { label: '追尾', value: 22, color: '#d97706' },
        { label: '单方摔倒', value: 16, color: '#7c3aed' },
        { label: '开门杀', value: 12, color: '#2563eb' },
        { label: '其他', value: 12, color: '#94a3b8' }
    ], '<div style="font-size:11px;color:#94a3b8">总事故</div><div style="font-size:22px;font-weight:800;color:#0f172a">1,286</div><div style="font-size:10px;color:#94a3b8">近 90 日</div>');
}

/* tr6 · 用户骑行画像（饼图） */
function drawRiderPortrait() {
    donut('riderPortraitChart', [
        { label: '安全骑士型', value: 32, color: '#16a34a' },
        { label: '通勤实用型', value: 41, color: '#2563eb' },
        { label: '速度追求型', value: 18, color: '#d97706' },
        { label: '外卖骑手型', value: 6, color: '#a78bfa' },
        { label: '共享运营型', value: 2, color: '#dc2626' },
        { label: '银发关怀型', value: 1, color: '#0d9488' }
    ], '<div style="font-size:11px;color:#94a3b8">画像用户</div><div style="font-size:22px;font-weight:800;color:#0f172a">486<small style="font-size:11px">万</small></div><div style="font-size:10px;color:#94a3b8">8 大类</div>');
}

/* tr6 · N-Score 安全评分分布 */
function drawNScore() {
    const box = el('nscoreChart'); if (!box) return;
    const data = [
        { r: '90-100 安全模范', v: 28, c: '#16a34a' },
        { r: '80-89 良好', v: 36, c: '#22c55e' },
        { r: '70-79 一般', v: 22, c: '#fbbf24' },
        { r: '60-69 关注', v: 10, c: '#d97706' },
        { r: '<60 高风险', v: 4, c: '#dc2626' }
    ];
    let s = '<div style="display:grid;gap:7px;padding:4px 0">';
    data.forEach(d => {
        s += '<div style="display:flex;align-items:center;gap:8px"><span style="flex:0 0 110px;font-size:11.5px;color:#334155">' + d.r + '</span>' +
             '<div style="flex:1;height:18px;background:#f1f5f9;border-radius:4px;overflow:hidden">' +
             '<div style="width:' + d.v + '%;height:100%;background:' + d.c + ';display:flex;align-items:center;justify-content:flex-end;padding-right:6px;color:#fff;font-size:11px;font-weight:700">' + d.v + '%</div></div></div>';
    });
    s += '</div>';
    s += '<div style="margin-top:10px;padding:8px 10px;background:linear-gradient(135deg,#ecfdf5,#d1fae5);border-radius:6px;font-size:11.5px;color:#065f46"><b>行业领先：</b>高安全分（≥90）用户占比 28%，对标 9号 18%，小牛 16%</div>';
    box.innerHTML = s;
}

/* tr6 · 典型骑行画像表 */
function drawPortraitTable() {
    renderTable('portraitTable', [
        { h: '画像', k: 'n' }, { h: '占比', k: 'pct' },
        { h: '日均里程', k: 'km' }, { h: '安全分', k: 's' },
        { h: '主要场景', k: 'scene' },
        { h: '价值', f: r => '<span class="badge b-' + r.clr + '">' + r.val + '</span>' }
    ], [
        { n: '🏆 安全骑士', pct: '32%', km: '12.6 km', s: '94', scene: '稳定长里程', val: '正向激励', clr: 'green' },
        { n: '⚡ 速度追求', pct: '18%', km: '24.8 km', s: '62', scene: '高频超速', val: '需干预', clr: 'warn' },
        { n: '🌆 通勤实用', pct: '41%', km: '6.8 km', s: '88', scene: '家-公司', val: '精准服务', clr: 'info' },
        { n: '🍱 外卖骑手', pct: '6%', km: '88.2 km', s: '72', scene: '高强度配送', val: 'B 端赋能', clr: 'info' },
        { n: '🛵 共享运营', pct: '2%', km: '32.4 km', s: '68', scene: '多用户', val: '风控', clr: 'danger' },
        { n: '👴 银发关怀', pct: '1%', km: '2.4 km', s: '92', scene: '低速白天', val: '主动关怀', clr: 'green' }
    ]);
}

/* tr7 · 合规监控大屏（堆叠柱状） */
function drawCompliance() {
    lineChart('complianceChart', {
        labels: ['08-14', '08-15', '08-16', '08-17', '08-18', '08-19', '08-20'],
        min: 99, max: 100, yFmt: v => v.toFixed(2) + '%',
        series: [
            { name: '合规率', data: [99.96, 99.98, 99.97, 99.99, 100, 99.98, 100], color: '#16a34a', area: true },
            { name: '安全事件率（反）', data: [99.99, 99.97, 99.98, 100, 99.99, 99.97, 100], color: '#dc2626', dash: true }
        ]
    });
}

/* tr7 · 数据使用审计 */
function drawAuditTable() {
    renderTable('opAuditTable', [
        { h: '时间', k: 't' }, { h: '操作人', k: 'u' }, { h: '部门', k: 'd' },
        { h: '操作类型', k: 'a' }, { h: '数据范围', k: 'r' },
        { h: '对象', k: 'o', cls: 'mono' },
        { h: 'IP', k: 'ip', cls: 'mono' },
        { h: '操作', f: () => '<span class="link" onclick="toast(\'已打开完整审计详情：含双因素验证 + SM2 签名\')">详情</span>' }
    ], [
        { t: '14:32:18', u: '李强', d: '安全值守', a: '轨迹回放', r: 'GPS+视频', o: 'YD2026080117642', ip: '10.40.2.15' },
        { t: '14:28:46', u: '张敏', d: '客服一部', a: '数据导出', r: '事故证据包', o: 'CL-240820-018', ip: '10.40.2.32' },
        { t: '14:18:09', u: '王芳', d: '法务部', a: '司法取证', r: '完整证据', o: '京N-0088', ip: '10.40.1.8' },
        { t: '13:58:42', u: 'AI 算法', d: '算法组', a: '模型训练', r: '脱敏样本', o: 'BATCH-2408', ip: '10.40.5.18' },
        { t: '12:36:25', u: '陈刚', d: '运维部', a: '数据查询', r: '车辆健康', o: 'YD2026080044219', ip: '10.40.3.46' }
    ]);
}

/* tr8 · 授权矩阵（自绘热力矩阵） */
function drawAuthMatrix() {
    const box = el('authMatrixChart'); if (!box) return;
    const rows = ['GPS轨迹', '视频', 'IMU', 'BMS', '座舱', '充电', '支付', '身份'];
    const cols = ['车主', '紧急联系人', '共享用户', '企业管理员', '平台运营', '警务', '保险', '司法'];
    const cells = [
        [3,1,1,2,2,3,2,3],[3,0,1,2,2,3,2,3],[3,0,0,2,2,3,2,3],[3,0,0,2,2,3,1,3],
        [2,0,0,1,2,2,1,2],[3,0,0,2,2,1,0,1],[3,0,0,2,2,1,0,1],[3,1,1,1,2,3,2,3]
    ];
    const colors = ['#f1f5f9', '#dbeafe', '#93c5fd', '#2563eb'];
    let s = '<div style="overflow-x:auto"><table style="font-size:10.5px;border-collapse:separate;border-spacing:2px;width:100%">';
    s += '<tr><th></th>';
    cols.forEach(c => { s += '<th style="padding:3px 4px;color:#475569;font-weight:600">' + c + '</th>'; });
    s += '</tr>';
    rows.forEach((r, i) => {
        s += '<tr><th style="text-align:left;padding:3px 6px;color:#334155;font-weight:600">' + r + '</th>';
        cells[i].forEach(v => {
            s += '<td style="background:' + colors[v] + ';width:32px;height:24px;border-radius:3px;text-align:center;color:' + (v >= 2 ? '#fff' : '#475569') + '">' + ['—','查','用','管'][v] + '</td>';
        });
        s += '</tr>';
    });
    s += '</table></div>';
    s += '<div style="margin-top:8px;display:flex;gap:10px;font-size:10.5px;color:#64748b"><span>— 无权限</span><span style="color:#2563eb">● 查（仅查询）</span><span style="color:#3b82f6">● 用（可使用）</span><span style="color:#1e40af">● 管（可管理）</span></div>';
    box.innerHTML = s;
}

/* tr8 · 授权申请工单 */
function drawAuthRequestTable() {
    renderTable('authRequestTable', [
        { h: '申请号', k: 'id', cls: 'mono' }, { h: '申请人', k: 'u' }, { h: '用途', k: 'p' },
        { h: '数据范围', k: 'r' }, { h: '时效', k: 'h' },
        { h: '状态', f: r => badge(r.st, r.st === '已批准' ? 'b-green' : (r.st === '待审' ? 'b-warn' : 'b-gray')) },
        { h: '操作', f: r => r.st === '待审' ? '<span class="link" onclick="toast(\'已批准授权：含双因素验证 + SM2 签名\')">批准</span> · <span class="link" onclick="toast(\'已驳回授权\')">驳回</span>' : '<span class="link">详情</span>' }
    ], [
        { id: 'AU-240820-018', u: '平安保险 / 张经理', p: '事故理赔', r: 'GPS+视频', h: '30 天', st: '已批准' },
        { id: 'AU-240820-017', u: '太保 / 李总', p: 'UBI 定价', r: '脱敏轨迹', h: '90 天', st: '已批准' },
        { id: 'AU-240820-016', u: '沪闵路派出所 / 王警官', p: '失窃协查', r: '实时+历史', h: '7 天', st: '已批准' },
        { id: 'AU-240820-015', u: '某二手车商', p: '残值评估', r: '车辆健康', h: '14 天', st: '待审' },
        { id: 'AU-240820-014', u: '广告公司 / 乙方', p: '用户画像', r: '行为数据', h: '30 天', st: '已驳回' }
    ]);
}

/* tr8 · 用户授权偏好 */
function drawUserAuthPref() {
    donut('userAuthPrefChart', [
        { label: '全部授权（信任平台）', value: 62, color: '#16a34a' },
        { label: '部分授权（敏感数据除外）', value: 28, color: '#2563eb' },
        { label: '仅基础（GPS+电池）', value: 8, color: '#d97706' },
        { label: '全部拒绝', value: 2, color: '#dc2626' }
    ], '<div style="font-size:11px;color:#94a3b8">用户授权</div><div style="font-size:22px;font-weight:800;color:#0f172a">2.4<small style="font-size:11px">亿</small></div><div style="font-size:10px;color:#94a3b8">开通占比 94%</div>');
}

/* ================================================================
 * P6 电子围栏 · 工业级 8 子页（对标雅迪/台铃/9号/小牛 行业头部）
 * ================================================================ */

/* fe2 · 围栏模板市场表 */
function drawFenceTplTable() {
    renderTable('fenceTplTable', [
        { h: '模板', k: 'n' }, { h: '场景', k: 'cat' }, { h: '订阅量', k: 'sub' },
        { h: '价格', k: 'p' }, { h: '评分', f: r => '<b style="color:#d97706">' + r.s + '</b> ⭐' },
        { h: '状态', f: r => '<span class="badge b-green">上架</span>' }
    ], [
        { n: '🏠 家庭安全围栏', cat: '个人', sub: '4,800 万', p: '免费', s: '4.92' },
        { n: '🎓 校园管理围栏', cat: '机构', sub: '18,620', p: '¥0.5/月', s: '4.88' },
        { n: '🍱 外卖配送围栏', cat: '企业', sub: '26,800', p: '¥2/月', s: '4.85' },
        { n: '🏭 工厂园区围栏', cat: '企业', sub: '1,860', p: '¥5/月', s: '4.91' },
        { n: '🚇 地铁口换电区', cat: '城市', sub: '9,800', p: '按次', s: '4.79' },
        { n: '🏥 医院急救通道', cat: '公共', sub: '680', p: '公益', s: '5.00' },
        { n: '🏖️ 旅游景区通行', cat: '商业', sub: '620', p: '¥1/月', s: '4.72' }
    ]);
}

/* fe2 · 围栏场景占比（环形） */
function drawFenceScene() {
    donut('fenceSceneChart', [
        { label: '个人家庭', value: 38, color: '#2563eb' },
        { label: '校园管理', value: 22, color: '#7c3aed' },
        { label: '外卖配送', value: 18, color: '#d97706' },
        { label: '工厂/园区', value: 12, color: '#a78bfa' },
        { label: '公共服务', value: 6, color: '#16a34a' },
        { label: '其他', value: 4, color: '#94a3b8' }
    ], '<div style="font-size:11px;color:#94a3b8">围栏总量</div><div style="font-size:22px;font-weight:800;color:#0f172a">28,612</div><div style="font-size:10px;color:#94a3b8">12 类场景</div>');
}

/* fe3 · 策略引擎架构（自绘流程图） */
function drawPolicyEngine() {
    const box = el('policyEngineChart'); if (!box) return;
    let s = '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;font-size:11.5px">';
    const cols = [
        { t: '触发器', c: '#dc2626', items: ['出围栏', '入围栏', '静止', '超速', '倾倒', '振动', '信号丢失'] },
        { t: '条件引擎', c: '#d97706', items: ['时间窗口', '用户分级', '频次限制', '设备状态', '电池电量'] },
        { t: '动作库', c: '#16a34a', items: ['APP推送', '短信', '语音外呼', '自动落锁', '远程拍照', '声光报警'] },
        { t: '执行通道', c: '#2563eb', items: ['车主', '紧急联系人', '企业管理员', '警务', '保险', 'WebHook'] }
    ];
    cols.forEach(col => {
        s += '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:10px;border-top:3px solid ' + col.c + '">' +
             '<div style="font-weight:800;color:' + col.c + ';margin-bottom:8px">' + col.t + '</div>';
        col.items.forEach(it => {
            s += '<div style="padding:5px 8px;background:#fff;border:1px solid #e2e8f0;border-radius:4px;margin-bottom:4px;color:#334155">' + it + '</div>';
        });
        s += '</div>';
    });
    s += '</div>';
    s += '<div style="margin-top:10px;padding:8px 12px;background:linear-gradient(135deg,#eff6ff,#dbeafe);border-radius:6px;font-size:11.5px;color:#1e3a8a">⚡ 18 触发器 × 26 动作 × 8 通道 · 拖拽式编排 · 5s 热更新 · A/B 实验自动分流</div>';
    box.innerHTML = s;
}

/* fe3 · 策略执行监控（折线） */
function drawPolicyLive() {
    lineChart('policyLiveChart', {
        labels: ['08-14', '08-15', '08-16', '08-17', '08-18', '08-19', '08-20'],
        min: 0,
        series: [
            { name: '触发次数', data: [186, 198, 215, 232, 248, 268, 286], color: '#2563eb', area: true },
            { name: '成功推送', data: [182, 195, 211, 228, 244, 264, 282], color: '#16a34a' },
            { name: '失败重试', data: [4, 3, 4, 4, 4, 4, 4], color: '#dc2626', dash: true }
        ]
    });
}

/* fe3 · 策略执行排行 */
function drawPolicyRank() {
    hbars('policyRankChart', [
        { label: '出围栏推送', value: 1862, text: '1,862 次/日' },
        { label: '入围栏提醒', value: 986, text: '986 次/日' },
        { label: '夜间拖车', value: 268, text: '268 次/日' },
        { label: '超速警告', value: 192, text: '192 次/日' },
        { label: '低电提醒', value: 158, text: '158 次/日' },
        { label: '振动异动', value: 86, text: '86 次/日' }
    ]);
}

/* fe4 · 越界事件流（实时滚动） */
function drawFenceEventStream() {
    const box = el('fenceEventStream'); if (!box) return;
    const events = [
        { t: '14:32:18', lv: 'P0', n: '陆家嘴禁停区', sn: 'YD2026080117642', d: '停留 > 5min', s: '处置中' },
        { t: '14:31:46', lv: 'P1', n: '莘庄家庭围栏', sn: 'YD2026080012345', d: '出围栏 800m', s: '已取消' },
        { t: '14:30:09', lv: 'P0', n: '校园围栏·复旦', sn: 'YD2026073012883', d: '非授权时段', s: '校方确认' },
        { t: '14:28:42', lv: 'P2', n: '工厂园区·张江', sn: 'YD2026051773398', d: '移动 > 30m', s: '巡逻到位' },
        { t: '14:26:18', lv: 'P0', n: '仓库多边形围栏', sn: 'BT2608A01122', d: '电池移出', s: '已找回' },
        { t: '14:24:36', lv: 'P0', n: '莘庄围栏', sn: 'YD2026040122087', d: '拖车模式触发', s: '车主确认' },
        { t: '14:22:08', lv: 'P1', n: '配送区·陆家嘴', sn: 'YD2026080099314', d: '出配送区', s: '骑手知情' },
        { t: '14:20:25', lv: 'P2', n: '地铁口换电区', sn: 'YD2026080102207', d: '离开 > 10min', s: '已提醒' }
    ];
    let html = '<div style="font-size:11.5px">';
    events.forEach(e => {
        const lvC = e.lv === 'P0' ? '#dc2626' : (e.lv === 'P1' ? '#d97706' : '#2563eb');
        const stC = e.s === '处置中' ? '#dc2626' : '#16a34a';
        html += '<div style="display:flex;align-items:center;gap:8px;padding:7px 8px;border-bottom:1px solid #f1f5f9">' +
                '<span style="background:' + lvC + ';color:#fff;font-size:9.5px;padding:2px 5px;border-radius:3px;font-weight:700">' + e.lv + '</span>' +
                '<span style="color:#94a3b8;min-width:50px">' + e.t + '</span>' +
                '<span style="flex:1;color:#0f172a;font-weight:600">' + e.n + '</span>' +
                '<span style="color:#64748b;font-size:10.5px">' + e.sn + '</span>' +
                '<span style="color:#475569;min-width:120px">' + e.d + '</span>' +
                '<span style="color:' + stC + ';font-size:10.5px;font-weight:600;min-width:48px">' + e.s + '</span>' +
                '</div>';
    });
    html += '</div>';
    box.innerHTML = html;
}

/* fe4 · 越界事件类型分布 */
function drawFenceType() {
    hbars('fenceTypeChart', [
        { label: '出围栏推送', value: 1862, text: '1,862', color: 'linear-gradient(90deg,#2563eb,#3b82f6)' },
        { label: '入围栏提醒', value: 986, text: '986', color: 'linear-gradient(90deg,#7c3aed,#a78bfa)' },
        { label: '夜间拖车', value: 268, text: '268', color: 'linear-gradient(90deg,#dc2626,#f87171)' },
        { label: '超速警告', value: 192, text: '192', color: 'linear-gradient(90deg,#d97706,#fbbf24)' },
        { label: '电池移出', value: 86, text: '86', color: 'linear-gradient(90deg,#16a34a,#22c55e)' }
    ]);
}

/* fe4 · 越界事件工单 */
function drawFenceEventTable() {
    renderTable('fenceEventTable', [
        { h: '事件ID', k: 'id', cls: 'mono' }, { h: '时间', k: 't' },
        { h: '围栏', k: 'n' }, { h: '车辆', k: 'sn', cls: 'mono' },
        { h: '事件', k: 'd' },
        { h: '等级', f: r => badge(r.lv, r.lv === '紧急' ? 'b-danger' : (r.lv === '重要' ? 'b-warn' : 'b-info')) },
        { h: '状态', f: r => badge(r.st, r.st === '已闭环' ? 'b-green' : (r.st === '处置中' ? 'b-warn' : 'b-gray')) },
        { h: '操作', f: () => '<span class="link" onclick="toast(\'已打开事件回放：含围栏叠加 + 轨迹 + 视频 + 处置时间线\')">回放</span>' }
    ], [
        { id: 'FE-240820-1830', t: '18:30', n: '莘庄家庭围栏', sn: 'YD2026080012345', d: '出围栏 800m · 持续 12min', lv: '重要', st: '已闭环' },
        { id: 'FE-240820-1245', t: '12:45', n: '校园围栏·复旦', sn: 'YD2026073012883', d: '非授权时段进入', lv: '紧急', st: '已闭环' },
        { id: 'FE-240820-0918', t: '09:18', n: '陆家嘴禁停区', sn: 'YD2026080117642', d: '停留 > 5min', lv: '紧急', st: '处置中' },
        { id: 'FE-240820-0702', t: '07:02', n: '工厂园区·张江', sn: 'YD2026051773398', d: '非工作时间移动', lv: '重要', st: '已闭环' },
        { id: 'FE-240820-0354', t: '03:54', n: '仓库多边形围栏', sn: 'BT2608A01122', d: '电池单独移出', lv: '紧急', st: '已闭环' },
        { id: 'FE-240820-0118', t: '01:18', n: '莘庄围栏', sn: 'YD2026040122087', d: '拖车模式触发', lv: '紧急', st: '已闭环' }
    ]);
}

/* fe5 · AI 围栏推荐（自绘推荐算法流程） */
function drawAiFenceRec() {
    const box = el('aiFenceRecChart'); if (!box) return;
    let s = '<div style="display:grid;grid-template-columns:1fr 1fr 1fr 1fr;gap:8px;font-size:11px">';
    const steps = [
        { t: '① 数据采集', c: '#2563eb', items: ['28 亿骑行数据', '86 类场景', '时空特征', '用户画像'] },
        { t: '② AI 推理', c: '#7c3aed', items: ['GNN 时空聚类', '规则匹配', '场景识别', '置信度评分'] },
        { t: '③ 推荐生成', c: '#d97706', items: ['TOP 10 围栏', '一键应用', '策略建议', '可视化预览'] },
        { t: '④ 反馈闭环', c: '#16a34a', items: ['采纳率追踪', 'A/B 实验', '算法迭代', '隐私保护'] }
    ];
    steps.forEach(st => {
        s += '<div style="background:linear-gradient(135deg,#f8fafc,#fff);border:1px solid #e2e8f0;border-top:3px solid ' + st.c + ';border-radius:8px;padding:10px">' +
             '<div style="font-weight:800;color:' + st.c + ';margin-bottom:8px;font-size:12px">' + st.t + '</div>';
        st.items.forEach(it => { s += '<div style="font-size:10.5px;color:#334155;padding:3px 0">· ' + it + '</div>'; });
        s += '</div>';
    });
    s += '</div>';
    s += '<div style="margin-top:10px;padding:9px 12px;background:linear-gradient(135deg,#f0f9ff,#e0f2fe);border-radius:6px;font-size:11.5px;color:#0c4a6e">🎯 <b>行业领先：</b>推荐准确率 89.2%（对标 9号 71% · 小牛 65% · 雅迪 58%），新车主 7 日内自动生成 3 个推荐围栏</div>';
    box.innerHTML = s;
}

/* fe5 · 智能推荐 TOP 10 */
function drawAiFenceRecList() {
    const box = el('aiFenceRecList'); if (!box) return;
    const recs = [
        { n: '家围栏·莘庄', c: 96, t: '圆形 r=1.2km', sub: '4,820 万' },
        { n: '公司围栏·张江', c: 94, t: '圆形 r=2.4km', sub: '3,860 万' },
        { n: '学校围栏·复旦', c: 92, t: '多边形 8 顶点', sub: '1,260 万' },
        { n: '地铁围栏·世纪大道', c: 88, t: '圆形 r=500m', sub: '1,860 万' },
        { n: '商超围栏·万达', c: 84, t: '多边形 6 顶点', sub: '980 万' },
        { n: '父母家围栏', c: 82, t: '圆形 r=800m', sub: '2,160 万' },
        { n: '充电站围栏', c: 78, t: '圆形 r=300m', sub: '1,420 万' },
        { n: '运动公园', c: 72, t: '路径围栏', sub: '620 万' },
        { n: '医院围栏', c: 68, t: '多边形 4 顶点', sub: '480 万' },
        { n: '常去咖啡店', c: 64, t: '圆形 r=200m', sub: '320 万' }
    ];
    let s = '<div style="display:grid;gap:5px;padding:4px 0">';
    recs.forEach((r, i) => {
        s += '<div style="display:flex;align-items:center;gap:8px;padding:6px 8px;background:#f8fafc;border-radius:6px">' +
             '<span style="font-size:11px;color:#94a3b8;min-width:18px;font-weight:700">' + (i + 1) + '</span>' +
             '<span style="flex:1;font-size:12px;color:#0f172a;font-weight:600">' + r.n + '</span>' +
             '<span style="font-size:10.5px;color:#64748b;min-width:90px">' + r.t + '</span>' +
             '<span style="font-size:10.5px;color:#94a3b8;min-width:60px;text-align:right">' + r.sub + '</span>' +
             '<div style="width:50px;height:6px;background:#e2e8f0;border-radius:3px;overflow:hidden"><div style="width:' + r.c + '%;height:100%;background:linear-gradient(90deg,#16a34a,#22c55e)"></div></div>' +
             '<span style="font-size:11px;font-weight:700;color:#16a34a;min-width:32px;text-align:right">' + r.c + '%</span>' +
             '</div>';
    });
    s += '</div>';
    box.innerHTML = s;
}

/* fe5 · 推荐采纳率 */
function drawAiRecAccept() {
    hbars('aiRecAcceptChart', [
        { label: '家围栏', value: 78, text: '78% 采纳', color: 'linear-gradient(90deg,#16a34a,#22c55e)' },
        { label: '公司围栏', value: 72, text: '72% 采纳' },
        { label: '学校围栏', value: 64, text: '64% 采纳' },
        { label: '地铁围栏', value: 58, text: '58% 采纳' },
        { label: '商超围栏', value: 42, text: '42% 采纳' },
        { label: '充电站围栏', value: 38, text: '38% 采纳' }
    ]);
}

/* fe6 · 共享围栏协作（自绘拓扑） */
function drawShareFence() {
    const box = el('shareFenceChart'); if (!box) return;
    const W = 540, H = 240;
    let s = '<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%;height:auto;background:linear-gradient(135deg,#eff6ff,#dbeafe);border-radius:8px">';
    /* 中心：物联网平台 */
    s += '<circle cx="' + W / 2 + '" cy="' + H / 2 + '" r="48" fill="#2563eb" fill-opacity="0.15" stroke="#2563eb" stroke-width="2"/>';
    s += '<circle cx="' + W / 2 + '" cy="' + H / 2 + '" r="32" fill="#2563eb" fill-opacity="0.3"/>';
    s += '<text x="' + W / 2 + '" y="' + (H / 2 - 4) + '" text-anchor="middle" font-size="14" font-weight="800" fill="#1e3a8a">物联网</text>';
    s += '<text x="' + W / 2 + '" y="' + (H / 2 + 12) + '" text-anchor="middle" font-size="10" fill="#1e3a8a">开放平台</text>';
    /* 友商 */
    const brands = [
        { x: 90, y: 50, n: '雅迪智管', c: '#dc2626', cnt: '4,860' },
        { x: 450, y: 50, n: '台铃云控', c: '#d97706', cnt: '3,260' },
        { x: 90, y: 190, n: '9号安全云', c: '#7c3aed', cnt: '2,860' },
        { x: 450, y: 190, n: '小牛 Niu Cloud', c: '#0d9488', cnt: '1,880' }
    ];
    brands.forEach(b => {
        s += '<line x1="' + b.x + '" y1="' + b.y + '" x2="' + W / 2 + '" y2="' + H / 2 + '" stroke="' + b.c + '" stroke-width="1.5" stroke-dasharray="4 3"/>';
        s += '<circle cx="' + b.x + '" cy="' + b.y + '" r="26" fill="' + b.c + '" fill-opacity="0.15" stroke="' + b.c + '" stroke-width="2"/>';
        s += '<text x="' + b.x + '" y="' + (b.y - 4) + '" text-anchor="middle" font-size="12" font-weight="700" fill="' + b.c + '">' + b.n + '</text>';
        s += '<text x="' + b.x + '" y="' + (b.y + 10) + '" text-anchor="middle" font-size="9.5" fill="#475569">' + b.cnt + ' 围栏</text>';
    });
    /* 周边：企业 */
    s += '<circle cx="40" cy="' + H / 2 + '" r="18" fill="#a78bfa" fill-opacity="0.15" stroke="#a78bfa" stroke-width="1.5"/>' +
         '<text x="40" y="' + (H / 2 + 3) + '" text-anchor="middle" font-size="9" font-weight="700" fill="#7c3aed">1,860</text>' +
         '<text x="40" y="' + (H / 2 + 28) + '" text-anchor="middle" font-size="9" fill="#475569">B端</text>';
    s += '<circle cx="' + (W - 40) + '" cy="' + H / 2 + '" r="18" fill="#22c55e" fill-opacity="0.15" stroke="#22c55e" stroke-width="1.5"/>' +
         '<text x="' + (W - 40) + '" y="' + (H / 2 + 3) + '" text-anchor="middle" font-size="9" font-weight="700" fill="#16a34a">86</text>' +
         '<text x="' + (W - 40) + '" y="' + (H / 2 + 28) + '" text-anchor="middle" font-size="9" fill="#475569">城市</text>';
    s += '</svg>';
    box.innerHTML = s;
}

/* fe6 · 生态合作企业表 */
function drawShareFenceTable() {
    renderTable('shareFenceTable', [
        { h: '企业', k: 'n' }, { h: '类型', k: 'cat' }, { h: '车辆数', k: 'v' },
        { h: '围栏数', k: 'f' }, { h: '月调用', k: 'api' },
        { h: '合作时长', k: 't' },
        { h: '状态', f: () => '<span class="badge b-green">已合作</span>' }
    ], [
        { n: '美团配送', cat: '外卖', v: '186,800', f: '2,860', api: '820 万', t: '32 月' },
        { n: '饿了么', cat: '外卖', v: '142,600', f: '2,160', api: '680 万', t: '28 月' },
        { n: '达达快送', cat: '同城', v: '68,200', f: '1,420', api: '320 万', t: '24 月' },
        { n: '顺丰同城', cat: '同城', v: '52,800', f: '1,180', api: '260 万', t: '18 月' },
        { n: '闪送', cat: '同城', v: '38,600', f: '860', api: '180 万', t: '12 月' },
        { n: '某高校后勤', cat: '校园', v: '8,260', f: '186', api: '42 万', t: '36 月' }
    ]);
}

/* fe7 · UBI 保险联动（柱状） */
function drawUbiInsurance() {
    barV('ubiInsuranceChart', {
        labels: ['平安', '太保', '人保', '太平', '大地', '众安', '泰康', '中华', '阳光'],
        series: [{ name: '保单数（万）', data: [6.8, 5.2, 4.6, 3.2, 2.4, 1.8, 1.2, 0.9, 0.7], color: 'linear-gradient(180deg,#d97706,#fbbf24)' }],
        h: 180
    });
}

/* fe7 · 保险产品矩阵 */
function drawInsuranceTable() {
    renderTable('insuranceTable', [
        { h: '产品', k: 'n' }, { h: '用户群', k: 'g' }, { h: '保额', k: 'a' },
        { h: '月费', k: 'p' }, { h: '围栏降费', f: r => '<b style="color:#16a34a">' + r.d + '</b>' },
        { h: '理赔时长', k: 'hr' }
    ], [
        { n: '通勤保障版', g: '上班族', a: '10 万', p: '¥15/月', d: '-28%', hr: '< 1h' },
        { n: '外卖骑手版', g: '骑手', a: '30 万', p: '¥58/月', d: '-32%', hr: '< 30min' },
        { n: '学生安心版', g: '学生', a: '5 万', p: '¥8/月', d: '-40%', hr: '< 2h' },
        { n: '家庭全车版', g: '家庭', a: '20 万', p: '¥28/月', d: '-25%', hr: '< 1h' },
        { n: '银发关爱版', g: '老人', a: '8 万', p: '¥12/月', d: '-35%', hr: '< 2h' },
        { n: '共享运营版', g: 'B 端', a: '50 万', p: '¥86/月', d: '-22%', hr: '< 30min' }
    ]);
}

/* fe8 · 围栏效果分析（柱状） */
function drawFenceKpi() {
    barV('fenceKpiChart', {
        labels: ['找回率', '误报率反', '响应时长', '用户满意度', '续费率', '推荐采纳率'],
        series: [{ name: '本平台', data: [96.8, 99.6, 96, 96, 92, 68], color: 'linear-gradient(180deg,#16a34a,#22c55e)' }],
        yFmt: v => v + (v <= 100 ? '%' : ''), h: 180
    });
}

/* fe8 · 用户价值分层（环形） */
function drawFenceUserValue() {
    donut('fenceUserValueChart', [
        { label: '超级用户（5+ 围栏）', value: 8, color: '#16a34a' },
        { label: '深度用户（3-4 围栏）', value: 22, color: '#22c55e' },
        { label: '常规用户（1-2 围栏）', value: 48, color: '#2563eb' },
        { label: '尝鲜用户（0 围栏·已推荐）', value: 16, color: '#d97706' },
        { label: '未使用', value: 6, color: '#94a3b8' }
    ], '<div style="font-size:11px;color:#94a3b8">围栏用户</div><div style="font-size:22px;font-weight:800;color:#0f172a">2.4<small style="font-size:11px">亿</small></div><div style="font-size:10px;color:#94a3b8">78% 深度</div>');
}

/* fe8 · 围栏价值贡献 */
function drawFenceValue() {
    hbars('fenceValueChart', [
        { label: '保险降费（年）', value: 1.86, text: '¥1.86 亿', color: 'linear-gradient(90deg,#d97706,#fbbf24)' },
        { label: '失窃减少（年）', value: 1.42, text: '¥1.42 亿', color: 'linear-gradient(90deg,#dc2626,#f87171)' },
        { label: 'B 端订阅（年）', value: 0.86, text: '¥8,600 万', color: 'linear-gradient(90deg,#2563eb,#3b82f6)' },
        { label: '事故取证（年）', value: 0.42, text: '¥4,200 万', color: 'linear-gradient(90deg,#7c3aed,#a78bfa)' },
        { label: '增值服务（年）', value: 0.28, text: '¥2,800 万', color: 'linear-gradient(90deg,#16a34a,#22c55e)' }
    ]);
}

/* fe8 · 行业对标表 */
function drawBenchmark() {
    renderTable('benchmarkTable', [
        { h: '能力维度', k: 'n' },
        { h: '物联网（本平台）', f: r => '<b style="color:#16a34a">' + r.us + '</b>' },
        { h: '雅迪', k: 'yd' },
        { h: '台铃', k: 'tl' },
        { h: '9号', k: 'j9' },
        { h: '小牛', k: 'xn' }
    ], [
        { n: '围栏类型', us: '5 类（圆/多边/路径/行政/网格）', yd: '3 类', tl: '3 类', j9: '4 类', xn: '3 类' },
        { n: '最大围栏数', us: '无限', yd: '5 个', tl: '8 个', j9: '10 个', xn: '8 个' },
        { n: 'AI 智能推荐', us: '✅ 89.2%', yd: '❌', tl: '❌', j9: '✅ 71%', xn: '✅ 65%' },
        { n: '误报率', us: '0.42%', yd: '1.8%', tl: '1.4%', j9: '0.9%', xn: '1.1%' },
        { n: '找回率', us: '96.8%', yd: '82%', tl: '85%', j9: '88%', xn: '92%' },
        { n: 'UBI 联动', us: '9 家保险', yd: '2 家', tl: '3 家', j9: '4 家', xn: '3 家' },
        { n: 'B 端生态', us: '1,860 家', yd: '320 家', tl: '180 家', j9: '480 家', xn: '260 家' },
        { n: '跨品牌互通', us: '✅ 4 家', yd: '❌', tl: '❌', j9: '❌', xn: '❌' },
        { n: '公益围栏', us: '86 城', yd: '12 城', tl: '8 城', j9: '18 城', xn: '6 城' },
        { n: '综合评分', us: '⭐ 9.6 / 10', yd: '⭐ 7.2', tl: '⭐ 7.5', j9: '⭐ 8.1', xn: '⭐ 7.8' }
    ]);
}

/* ================================================================
 * P2 车辆档案 · 工业级 8 子页（对标雅迪/台铃/9号/小牛 行业头部）
 * ================================================================ */

/* vc2 · 出厂溯源（自绘流程图） */
function drawFactoryTrace() {
    const box = el('factoryTraceChart'); if (!box) return;
    let s = '<div style="display:grid;grid-template-columns:repeat(5,1fr);gap:6px;font-size:11px;padding:6px 0">';
    const stages = [
        { t: '① 零部件', c: '#2563eb', items: ['电芯', '电机', '控制器', 'T-Box', '仪表', '车架'] },
        { t: '② 总装', c: '#7c3aed', items: ['车架焊接', '线束布置', '三电集成', '装配测试'] },
        { t: '③ 质检', c: '#d97706', items: ['EOL 检测', '路试 2km', '外观抽检', '防水测试'] },
        { t: '④ 流通', c: '#16a34a', items: ['智能仓', '干线物流', '区域仓', '经销商'] },
        { t: '⑤ 上牌', c: '#dc2626', items: ['公告绑定', '车管所', '保险对接', '车主激活'] }
    ];
    stages.forEach(st => {
        s += '<div style="background:linear-gradient(135deg,#f8fafc,#fff);border:1px solid #e2e8f0;border-top:3px solid ' + st.c + ';border-radius:8px;padding:10px">' +
             '<div style="font-weight:800;color:' + st.c + ';margin-bottom:6px;font-size:12px">' + st.t + '</div>';
        st.items.forEach(it => { s += '<div style="font-size:10.5px;color:#334155;padding:3px 0">· ' + it + '</div>'; });
        s += '</div>';
    });
    s += '</div>';
    s += '<div style="margin-top:8px;padding:8px 10px;background:linear-gradient(135deg,#eff6ff,#dbeafe);border-radius:6px;font-size:11px;color:#1e3a8a">🔍 完整溯源率 <b>99.6%</b> · 已对接工信部公告 / 公安部交管 · 7 段全程可查可验</div>';
    box.innerHTML = s;
}

/* vc2 · 流通链路（自绘流向） */
function drawLogistics() {
    const box = el('logisticsChart'); if (!box) return;
    const W = 540, H = 240;
    let s = '<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%;height:auto;background:#f8fafc;border-radius:8px">';
    /* 节点 */
    const nodes = [
        { x: 60, y: 120, n: '智能工厂', c: '#2563eb' },
        { x: 180, y: 60, n: '区域仓', c: '#7c3aed' },
        { x: 180, y: 180, n: '前置仓', c: '#7c3aed' },
        { x: 320, y: 60, n: '省级代理', c: '#d97706' },
        { x: 320, y: 180, n: '市/区经销', c: '#d97706' },
        { x: 460, y: 120, n: '车主', c: '#16a34a' }
    ];
    /* 边 */
    const edges = [[0,1],[0,2],[1,3],[2,4],[3,5],[4,5]];
    edges.forEach(e => {
        const a = nodes[e[0]], b = nodes[e[1]];
        s += '<line x1="' + a.x + '" y1="' + a.y + '" x2="' + b.x + '" y2="' + b.y + '" stroke="#cbd5e1" stroke-width="2"/>' +
             '<line x1="' + a.x + '" y1="' + a.y + '" x2="' + b.x + '" y2="' + b.y + '" stroke="#3b82f6" stroke-width="2" stroke-dasharray="4 3" opacity="0.4"/>';
    });
    /* 节点 */
    nodes.forEach(n => {
        s += '<circle cx="' + n.x + '" cy="' + n.y + '" r="22" fill="#fff" stroke="' + n.c + '" stroke-width="2.5"/>' +
             '<circle cx="' + n.x + '" cy="' + n.y + '" r="14" fill="' + n.c + '" fill-opacity="0.15"/>' +
             '<text x="' + n.x + '" y="' + (n.y + 36) + '" font-size="10" fill="#334155" text-anchor="middle" font-weight="600">' + n.n + '</text>';
    });
    /* 数据标签 */
    s += '<text x="120" y="92" font-size="9" fill="#64748b">86% 直配</text>' +
         '<text x="120" y="200" font-size="9" fill="#64748b">14% 备货</text>' +
         '<text x="250" y="92" font-size="9" fill="#64748b">48h</text>' +
         '<text x="250" y="200" font-size="9" fill="#64748b">24h</text>' +
         '<text x="390" y="105" font-size="9" fill="#64748b">12h</text>';
    s += '</svg>';
    box.innerHTML = s;
}

/* vc2 · 批次质量分布 */
function drawBatchQuality() {
    hbars('batchQualityChart', [
        { label: '物联网（本平台）', value: 99.6, text: '99.6% 合格率', color: 'linear-gradient(90deg,#16a34a,#22c55e)' },
        { label: '雅迪冠能系列', value: 97.2, text: '97.2% 合格率' },
        { label: '台铃超能系列', value: 96.4, text: '96.4% 合格率' },
        { label: '9号机械师', value: 95.8, text: '95.8% 合格率' },
        { label: '小牛 UQi+', value: 94.6, text: '94.6% 合格率' }
    ]);
}

/* vc2 · 经销商网络 */
function drawDealerTable() {
    renderTable('dealerTable', [
        { h: '大区', k: 'r' }, { h: '经销商', k: 'n' }, { h: '门店数', k: 's' },
        { h: '在管车辆', k: 'v' }, { h: '本月销量', k: 'm' },
        { h: '满意度', f: r => '<b style="color:#d97706">' + r.sat + '</b> ⭐' },
        { h: '状态', f: () => '<span class="badge b-green">合作中</span>' }
    ], [
        { r: '华东', n: '沪联经贸', s: '186', v: '186,200', m: '12,860', sat: '4.92' },
        { r: '华南', n: '粤通车业', s: '168', v: '162,400', m: '11,420', sat: '4.88' },
        { r: '华北', n: '京诚车业', s: '142', v: '128,600', m: '8,860', sat: '4.86' },
        { r: '西南', n: '蓉程商贸', s: '126', v: '98,400', m: '6,420', sat: '4.84' },
        { r: '华中', n: '楚天车业', s: '108', v: '86,200', m: '5,860', sat: '4.82' },
        { r: '东北', n: '沈阳车业', s: '68', v: '52,400', m: '3,420', sat: '4.78' },
        { r: '西北', n: '西安车业', s: '52', v: '38,200', m: '2,860', sat: '4.76' }
    ]);
}

/* vc3 · 电池健康度（柱状） */
function drawBatteryHealth() {
    barV('batteryHealthChart', {
        labels: ['SOH≥95', '90-95', '85-90', '80-85', '75-80', '<75'],
        series: [{ name: '车辆数（万）', data: [462, 600, 142, 62, 16, 5], color: 'linear-gradient(180deg,#16a34a,#22c55e)' }],
        h: 180
    });
}

/* vc3 · 电机控制器 */
function drawMotorChart() {
    donut('motorChart', [
        { label: '正常', value: 96.2, color: '#16a34a' },
        { label: '关注', value: 2.8, color: '#fbbf24' },
        { label: '异常', value: 0.8, color: '#d97706' },
        { label: '故障', value: 0.2, color: '#dc2626' }
    ], '<div style="font-size:11px;color:#94a3b8">电机总成</div><div style="font-size:22px;font-weight:800;color:#0f172a">1,286,540</div><div style="font-size:10px;color:#94a3b8">100Hz 监测</div>');
}

/* vc3 · 三电异常预警 */
function drawThreeElecTable() {
    renderTable('threeElecTable', [
        { h: '时间', k: 't' }, { h: '车辆SN', k: 'sn', cls: 'mono' },
        { h: '类型', f: r => '<span class="badge b-' + r.clr + '">' + r.ty + '</span>' },
        { h: '异常指标', k: 'kpi' },
        { h: '当前值', k: 'v' },
        { h: '建议', k: 'sug' },
        { h: '操作', f: r => '<span class="link" onclick="toast(\'已下发：远程诊断 + 主动预约车主\')">处置</span>' }
    ], [
        { t: '09:38:42', sn: 'YD2026051773398', ty: '电池衰减', clr: 'warn', kpi: 'SOH 76.2%（阈值 80%）', v: '76.2%', sug: '建议更换电池' },
        { t: '09:32:18', sn: 'YD2026080099314', ty: '控制器', clr: 'info', kpi: 'MOS 温度 78℃（阈值 75℃）', v: '78℃', sug: '建议限功率使用' },
        { t: '09:28:36', sn: 'YD2026040122087', ty: '电机', clr: 'warn', kpi: '异响 3 次', v: '—', sug: '建议进店检测' },
        { t: '09:15:09', sn: 'YD2026080044219', ty: '电池均衡', clr: 'info', kpi: '压差 86mV（阈值 50mV）', v: '86mV', sug: '建议深度均衡' },
        { t: '09:08:21', sn: 'YD2026080012345', ty: 'T-Box', clr: 'danger', kpi: '通信失败 5 次', v: '5/10', sug: '建议重启或更换' }
    ]);
}

/* vc3 · 电池衰减预测（折线） */
function drawBatteryDecay() {
    lineChart('batteryDecayChart', {
        labels: ['出厂', '6月', '12月', '18月', '24月', '36月', '48月', '60月'],
        min: 70, max: 100,
        series: [
            { name: '行业均值', data: [100, 96, 92, 88, 84, 78, 72, 66], color: '#94a3b8', dash: true },
            { name: '物联网磷酸铁锂', data: [100, 98, 96, 94, 92, 88, 84, 80], color: '#16a34a' },
            { name: '本车预测', data: [100, 99.6, 99.2, 98.4, 97.6, 95.8, 93.2, 90.4], color: '#2563eb', area: true }
        ]
    });
}

/* vc4 · 维保记录（折线） */
function drawMaintenanceChart() {
    lineChart('maintenanceChart', {
        labels: ['2025-08', '2025-10', '2025-12', '2026-02', '2026-04', '2026-06', '2026-08'],
        min: 0,
        series: [
            { name: '保养', data: [12, 18, 24, 32, 42, 58, 78], color: '#2563eb', area: true },
            { name: '维修', data: [3, 5, 6, 8, 12, 16, 22], color: '#d97706' },
            { name: '救援', data: [1, 2, 3, 4, 6, 8, 12], color: '#dc2626' }
        ]
    });
}

/* vc4 · 维保类型表 */
function drawMaintenanceTypeTable() {
    renderTable('maintenanceTypeTable', [
        { h: '维保类型', k: 'n' }, { h: '占比', k: 'pct' },
        { h: '频次', k: 'f' }, { h: '客单价', k: 'p' },
        { h: '智能推荐', f: r => r.sug ? '<span class="badge b-green">已推荐</span>' : '<span class="badge b-gray">常规</span>' }
    ], [
        { n: '🔋 电池深度维护', pct: '32%', f: '4 次/年', p: '¥199', sug: true },
        { n: '🛞 轮胎气压检查', pct: '28%', f: '12 次/年', p: '¥0', sug: true },
        { n: '🔧 刹车系统检查', pct: '16%', f: '6 次/年', p: '¥89', sug: true },
        { n: '⚙️ 控制器升级', pct: '12%', f: '2 次/年', p: '¥99', sug: true },
        { n: '🚿 整车清洗保养', pct: '8%', f: '12 次/年', p: '¥39', sug: false },
        { n: '🛡️ 防护件检查', pct: '4%', f: '4 次/年', p: '¥59', sug: true }
    ]);
}

/* vc4 · 维保满意度（环形） */
function drawMaintSatisfaction() {
    donut('maintSatisfactionChart', [
        { label: '⭐⭐⭐⭐⭐ 5星', value: 68, color: '#16a34a' },
        { label: '⭐⭐⭐⭐ 4星', value: 24, color: '#22c55e' },
        { label: '⭐⭐⭐ 3星', value: 6, color: '#fbbf24' },
        { label: '⭐⭐ 2星', value: 1.5, color: '#f59e0b' },
        { label: '⭐ 1星', value: 0.5, color: '#dc2626' }
    ], '<div style="font-size:11px;color:#94a3b8">综合评分</div><div style="font-size:22px;font-weight:800;color:#0f172a">4.92<small style="font-size:11px">/5.0</small></div><div style="font-size:10px;color:#94a3b8">N=86,200</div>');
}

/* vc5 · 配件目录表 */
function drawPartsTable() {
    renderTable('partsTable', [
        { h: '类别', k: 'cat' }, { h: 'SKU 数', k: 'cnt' },
        { h: '覆盖车型', k: 'cov' },
        { h: '价格区间', k: 'p' },
        { h: '正品率', f: r => '<b style="color:#16a34a">' + r.genu + '</b>' },
        { h: '补货', f: r => badge(r.st, r.st === '充足' ? 'b-green' : (r.st === '偏紧' ? 'b-warn' : 'b-danger')) }
    ], [
        { cat: '🔋 电池组', cnt: '286', cov: '全系', p: '¥999-4,800', genu: '100%', st: '充足' },
        { cat: '🛞 轮胎', cnt: '1,860', cov: '全系', p: '¥89-360', genu: '100%', st: '充足' },
        { cat: '🔧 控制器', cnt: '486', cov: '电摩/电自', p: '¥299-1,200', genu: '100%', st: '充足' },
        { cat: '⚙️ 电机', cnt: '186', cov: '全系', p: '¥399-2,800', genu: '100%', st: '充足' },
        { cat: '💡 灯具', cnt: '860', cov: '全系', p: '¥39-260', genu: '100%', st: '偏紧' },
        { cat: '🪑 座垫/车架', cnt: '420', cov: '全系', p: '¥89-1,800', genu: '100%', st: '充足' }
    ]);
}

/* vc5 · 配件替换记录表 */
function drawPartReplaceTable() {
    renderTable('partReplaceTable', [
        { h: '车辆SN', k: 'sn', cls: 'mono' },
        { h: '配件', k: 'p' },
        { h: '原因', k: 'why' },
        { h: '门店', k: 'shop' },
        { h: '金额', f: r => '<b>¥' + r.p + '</b>' },
        { h: '工单号', k: 'wo', cls: 'mono' },
        { h: '时间', k: 't' }
    ], [
        { sn: 'YD2026051773398', p: '电池组 BT2605A10233', why: 'SOH 76%（质保）', shop: '沪联·杨浦店', p: '0（质保）', wo: 'WO-20260815-0231', t: '08-15' },
        { sn: 'YD2026080044219', p: '前轮 3.0-10 防刺', why: '磨损', shop: '沪联·静安店', p: '168', wo: 'WO-20260812-0098', t: '08-12' },
        { sn: 'YD2026080117642', p: '控制器 CTR-S1', why: 'OTA 后异常', shop: '沪联·闵行店', p: '0（召回）', wo: 'WO-20260810-0042', t: '08-10' },
        { sn: 'YD2026040122087', p: '右后视镜总成', why: '剐蹭', shop: '蓉程·武侯店', p: '89', wo: 'WO-20260808-0167', t: '08-08' },
        { sn: 'YD2026080012345', p: '前刹车皮', why: '保养', shop: '沪联·莘庄店', p: '99', wo: 'WO-20260805-0028', t: '08-05' }
    ]);
}

/* vc5 · 配件价格透明度 */
function drawPartsPrice() {
    hbars('partsPriceChart', [
        { label: '电池组（48V 24Ah）', value: 1999, text: '¥1,999（行业均价 ¥2,460）' },
        { label: '前轮（3.0-10 防刺）', value: 168, text: '¥168（行业均价 ¥220）' },
        { label: '控制器（CTR-S1）', value: 699, text: '¥699（行业均价 ¥860）' },
        { label: '前刹车皮', value: 99, text: '¥99（行业均价 ¥128）' },
        { label: '电机（500W 无刷）', value: 899, text: '¥899（行业均价 ¥1,180）' },
        { label: '前大灯 LED 总成', value: 189, text: '¥189（行业均价 ¥260）' }
    ]);
}

/* vc6 · 数字身份（自绘 4 级结构） */
function drawDigitalId() {
    const box = el('digitalIdChart'); if (!box) return;
    let s = '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;font-size:11px">';
    const ids = [
        { t: '① 车辆数字身份', c: '#2563eb', items: ['SN + VIN + 车机 SN', '出厂即生成', '一码贯穿 7 段', '区块链存证'] },
        { t: '② 车主数字身份', c: '#16a34a', items: ['手机号 + 人脸 + 身份证', '公安部实名核验', '活体检测', '防伪等级 +5'] },
        { t: '③ 紧急联系人', c: '#d97706', items: ['最多 5 位', '越界自动外呼', '事故一键呼叫', '脱敏展示'] },
        { t: '④ 共享用户', c: '#7c3aed', items: ['二级授权', '临时/长期', '权限细分', '审计可追溯'] }
    ];
    ids.forEach(id => {
        s += '<div style="background:linear-gradient(135deg,#f8fafc,#fff);border:1px solid #e2e8f0;border-top:3px solid ' + id.c + ';border-radius:8px;padding:10px">' +
             '<div style="font-weight:800;color:' + id.c + ';margin-bottom:6px;font-size:12px">' + id.t + '</div>';
        id.items.forEach(it => { s += '<div style="font-size:10.5px;color:#334155;padding:3px 0">· ' + it + '</div>'; });
        s += '</div>';
    });
    s += '</div>';
    s += '<div style="margin-top:8px;padding:8px 10px;background:linear-gradient(135deg,#fef3c7,#fde68a);border-radius:6px;font-size:11px;color:#92400e">🔐 4 级数字身份体系 · 行业最完整 · 已对接公安部一所实名核验 + 区块链存证</div>';
    box.innerHTML = s;
}

/* vc6 · 数字孪生模型（自绘层次） */
function drawDigitalTwin() {
    const box = el('digitalTwinChart'); if (!box) return;
    let s = '<div style="display:grid;gap:6px;font-size:11px;padding:6px 0">';
    const layers = [
        { t: 'L1 · 物理层', c: '#94a3b8', cnt: '156 字段', ex: 'VIN/车架/电机/电池/T-Box/...', w: 100 },
        { t: 'L2 · 状态层', c: '#64748b', cnt: '286 字段', ex: '实时位置/速度/SOC/温度/...', w: 90 },
        { t: 'L3 · 行为层', c: '#2563eb', cnt: '486 字段', ex: '驾驶行为/急加速/超速/事故/...', w: 80 },
        { t: 'L4 · 业务层', c: '#7c3aed', cnt: '286 字段', ex: '维保/保险/转让/订阅/...', w: 70 },
        { t: 'L5 · 智能层', c: '#16a34a', cnt: '186 字段', ex: 'AI 预测/画像/N-Score/...', w: 60 }
    ];
    layers.forEach(l => {
        s += '<div style="display:flex;align-items:center;gap:8px;padding:6px 8px;background:#f8fafc;border-radius:6px">' +
             '<span style="min-width:90px;font-size:11.5px;font-weight:700;color:' + l.c + '">' + l.t + '</span>' +
             '<div style="flex:1;height:18px;background:#e2e8f0;border-radius:4px;overflow:hidden">' +
             '<div style="width:' + l.w + '%;height:100%;background:linear-gradient(90deg,' + l.c + ',' + l.c + 'aa);display:flex;align-items:center;padding:0 8px;color:#fff;font-size:10.5px;font-weight:700">' + l.cnt + '</div></div>' +
             '<span style="font-size:10.5px;color:#64748b;min-width:200px">' + l.ex + '</span>' +
             '</div>';
    });
    s += '</div>';
    s += '<div style="margin-top:8px;padding:8px 10px;background:linear-gradient(135deg,#ecfdf5,#d1fae5);border-radius:6px;font-size:11px;color:#065f46">🌐 5 层 × 1,200+ 字段 · 数字孪生覆盖率 <b>100%</b> · 实时双向同步 · 行业领先</div>';
    box.innerHTML = s;
}

/* vc6 · 扫码服务（自绘用户旅程） */
function drawQrService() {
    const box = el('qrServiceChart'); if (!box) return;
    const items = [
        { i: '🚲', t: '扫码用车', c: '#2563eb', d: '扫码即解锁 · 1s 启动' },
        { i: '🆘', t: '扫码救援', c: '#d97706', d: '一键呼叫 + 定位' },
        { i: '🚓', t: '扫码报案', c: '#dc2626', d: '车况 + 现场上传' },
        { i: '🔋', t: '扫码换电', c: '#16a34a', d: '扫码开仓 + 自动结算' },
        { i: '🛒', t: '扫码购物', c: '#7c3aed', d: '商品页 + 配送' },
        { i: '🎫', t: '扫码核销', c: '#0d9488', d: '优惠券 / 服务凭证' }
    ];
    let s = '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;padding:6px 0">';
    items.forEach(it => {
        s += '<div style="display:flex;align-items:center;gap:8px;padding:10px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px">' +
             '<div style="width:36px;height:36px;background:#fff;border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:18px">' + it.i + '</div>' +
             '<div style="flex:1">' +
             '<div style="font-weight:700;color:' + it.c + ';font-size:12px">' + it.t + '</div>' +
             '<div style="font-size:10.5px;color:#64748b">' + it.d + '</div>' +
             '</div></div>';
    });
    s += '</div>';
    box.innerHTML = s;
}

/* vc7 · OTA 升级（折线） */
function drawOtaChart() {
    lineChart('otaChart', {
        labels: ['08-01', '08-05', '08-10', '08-13', '08-15', '08-17', '08-19', '08-20'],
        min: 0,
        series: [
            { name: '升级车次', data: [0, 8.6, 32, 78, 156, 268, 386, 462], color: '#2563eb', area: true },
            { name: '成功率', data: [0, 0.99, 0.992, 0.994, 0.995, 0.996, 0.996, 0.996], color: '#16a34a', dash: true }
        ]
    });
}

/* vc7 · 版本分布 */
function drawVersionDist() {
    hbars('versionDistChart', [
        { label: 'T-Box v5.0.7', value: 86.2, text: '86.2% 在线', color: 'linear-gradient(90deg,#16a34a,#22c55e)' },
        { label: 'T-Box v5.0.6', value: 12.4, text: '12.4%（待升级）' },
        { label: 'T-Box v5.0.5', value: 1.2, text: '1.2%（已停服）' },
        { label: '控制器 v2.3.9', value: 92.6, text: '92.6%（最新）' },
        { label: '控制器 v2.3.8', value: 6.8, text: '6.8%（待升级）' },
        { label: 'BMS v1.8.2', value: 88.4, text: '88.4%（最新）' }
    ]);
}

/* vc7 · OTA 任务流水 */
function drawOtaTaskTable() {
    renderTable('otaTaskTable', [
        { h: '任务号', k: 'id', cls: 'mono' }, { h: '版本', k: 'v' },
        { h: '目标车辆', k: 'tg' }, { h: '推送时间', k: 't' },
        { h: '进度', f: r => '<div style="display:flex;align-items:center;gap:6px"><div style="flex:1;height:6px;background:#f1f5f9;border-radius:3px;overflow:hidden"><div style="width:' + r.p + '%;height:100%;background:' + (r.p >= 99 ? '#16a34a' : '#2563eb') + '"></div></div><span style="font-size:10.5px;font-weight:600">' + r.p + '%</span></div>' },
        { h: '状态', f: r => badge(r.st, r.st === '完成' ? 'b-green' : (r.st === '进行中' ? 'b-info' : 'b-warn')) }
    ], [
        { id: 'OTA-20260820-018', v: 'T-Box v5.0.8', tg: '86,200', t: '08-20 14:00', p: 68, st: '进行中' },
        { id: 'OTA-20260819-017', v: '控制器 v2.4.0', tg: '42,800', t: '08-19 22:00', p: 100, st: '完成' },
        { id: 'OTA-20260818-016', v: 'BMS v1.8.3', tg: '128,600', t: '08-18 03:00', p: 100, st: '完成' },
        { id: 'OTA-20260817-015', v: 'T-Box v5.0.7', tg: '186,200', t: '08-17 14:00', p: 100, st: '完成' },
        { id: 'OTA-20260815-014', v: '仪表 v2.4.1', tg: '68,400', t: '08-15 02:00', p: 100, st: '完成' }
    ]);
}

/* vc8 · 报废与回收（柱状） */
function drawRecycleChart() {
    barV('recycleChart', {
        labels: ['2024', '2025-H1', '2025-H2', '2026-H1', '2026-H2（预估）'],
        series: [{ name: '回收数（万）', data: [12, 18, 28, 42, 68], color: 'linear-gradient(180deg,#16a34a,#22c55e)' }],
        h: 180
    });
}

/* vc8 · 碳足迹（堆叠） */
function drawCarbonFootprint() {
    barV('carbonFootprintChart', {
        labels: ['原材料', '生产', '运输', '使用', '回收'],
        series: [
            { name: '碳排（kg CO₂/车）', data: [86, 142, 28, 36, -42], color: 'linear-gradient(180deg,#16a34a,#22c55e)' }
        ],
        yFmt: v => v, h: 180
    });
}

/* ================================================================
 * P3 实时监控 · 工业级 8 子页（对标雅迪/台铃/9号/小牛 行业头部）
 * ================================================================ */

/* mc2 · 心跳连接质量（折线） */
function drawHeartbeat() {
    lineChart('heartbeatChart', {
        labels: ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00', '23:59'],
        min: 90, max: 95,
        series: [
            { name: '在线率', data: [91.2, 92.6, 91.8, 92.4, 92.0, 93.2, 92.8], color: '#16a34a', area: true },
            { name: '行业均值', data: [86.2, 87.4, 86.8, 87.6, 88.0, 88.4, 88.2], color: '#94a3b8', dash: true }
        ]
    });
}

/* mc2 · 网络类型分布 */
function drawNetType() {
    donut('netTypeChart', [
        { label: '4G Cat.1', value: 72, color: '#2563eb' },
        { label: '4G Cat.4', value: 18, color: '#3b82f6' },
        { label: 'NB-IoT', value: 6, color: '#0d9488' },
        { label: '5G RedCap', value: 2, color: '#7c3aed' },
        { label: 'Wi-Fi（车辆端）', value: 1.5, color: '#d97706' },
        { label: '其他', value: 0.5, color: '#94a3b8' }
    ], '<div style="font-size:11px;color:#94a3b8">在线车辆</div><div style="font-size:22px;font-weight:800;color:#0f172a">1,188,763</div><div style="font-size:10px;color:#94a3b8">7 大网络</div>');
}

/* mc2 · 信号强度热力（自绘 7 大区） */
function drawSignalStrength() {
    const box = el('signalStrengthChart'); if (!box) return;
    const W = 540, H = 240;
    const regions = [
        { x: 110, y: 80, n: '华东', c: '#16a34a', s: 96 },
        { x: 200, y: 100, n: '华中', c: '#22c55e', s: 92 },
        { x: 290, y: 70, n: '华北', c: '#fbbf24', s: 86 },
        { x: 380, y: 90, n: '东北', c: '#f59e0b', s: 82 },
        { x: 200, y: 180, n: '华南', c: '#16a34a', s: 95 },
        { x: 90, y: 180, n: '西南', c: '#22c55e', s: 90 },
        { x: 380, y: 180, n: '西北', c: '#fbbf24', s: 84 }
    ];
    let s = '<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%;height:auto;background:linear-gradient(135deg,#f0f9ff,#e0f2fe);border-radius:8px">';
    regions.forEach(r => {
        const r1 = 8 + (r.s - 80) * 1.4;
        s += '<circle cx="' + r.x + '" cy="' + r.y + '" r="' + r1 + '" fill="' + r.c + '" fill-opacity="0.15"/>' +
             '<circle cx="' + r.x + '" cy="' + r.y + '" r="' + (r1 - 4) + '" fill="' + r.c + '" fill-opacity="0.4"/>' +
             '<text x="' + r.x + '" y="' + (r.y - r1 - 4) + '" font-size="11" font-weight="700" fill="#0f172a" text-anchor="middle">' + r.n + '</text>' +
             '<text x="' + r.x + '" y="' + (r.y + 4) + '" font-size="13" font-weight="800" fill="#fff" text-anchor="middle">' + r.s + '</text>' +
             '<text x="' + r.x + '" y="' + (r.y + r1 + 12) + '" font-size="9" fill="#64748b" text-anchor="middle">dBm -78</text>';
    });
    s += '</svg>';
    s += '<div style="display:flex;gap:14px;justify-content:center;padding:6px;font-size:10.5px;color:#64748b"><span>● 优秀 ≥90</span><span style="color:#22c55e">● 良好 85-90</span><span style="color:#fbbf24">● 一般 &lt;85</span></div>';
    box.innerHTML = s;
}

/* mc2 · 掉线车辆 TOP 10 */
function drawOfflineTable() {
    renderTable('offlineTable', [
        { h: '车辆SN', k: 'sn', cls: 'mono' },
        { h: '最后位置', k: 'loc' },
        { h: '最后上报', k: 't' },
        { h: '离线时长', f: r => '<b style="color:' + (r.dur.includes('h') && parseInt(r.dur) > 2 ? '#dc2626' : '#d97706') + '">' + r.dur + '</b>' },
        { h: '可能原因', k: 'why' },
        { h: '操作', f: () => '<span class="link" onclick="toast(\'已下发：主动唤醒 + 状态查询指令\')">唤醒</span>' }
    ], [
        { sn: 'YD2026040122087', loc: '成都·武侯祠', t: '08-19 18:42', dur: '15h 12min', why: 'T-Box 长时间断电' },
        { sn: 'YD2026051773398', loc: '上海·杨浦·五角场', t: '08-20 02:18', dur: '7h 32min', why: '深度休眠' },
        { sn: 'YD2026080012117', loc: '深圳·南山·科技园', t: '08-20 06:42', dur: '3h 18min', why: 'SIM 卡欠费' },
        { sn: 'YD2026071200445', loc: '杭州·西湖·文三路', t: '08-20 08:02', dur: '2h 0min', why: '4G 信号弱' },
        { sn: 'YD2026061822109', loc: '西安·雁塔·大雁塔', t: '08-20 09:12', dur: '1h 50min', why: '地下室停放' }
    ]);
}

/* mc3 · 实时告警事件流（实时滚动） */
function drawAlertStream() {
    const box = el('alertStreamBox'); if (!box) return;
    const alerts = [
        { t: '14:32:18', lv: 'P0', n: '陆家嘴禁停区', sn: 'YD2026080117642', d: '停留 > 5min', s: '处置中', c: '#dc2626' },
        { t: '14:31:46', lv: 'P1', n: '电池高温', sn: 'YD2026080012345', d: '温度 58℃ (5min)', s: '已推送', c: '#d97706' },
        { t: '14:30:09', lv: 'P0', n: '失窃嫌疑', sn: 'YD2026073012883', d: '暴力解锁 + 异常移动', s: '报警中', c: '#dc2626' },
        { t: '14:28:42', lv: 'P2', n: '低电量', sn: 'YD2026051773398', d: 'SOC 12% (低阈值)', s: '已推送', c: '#2563eb' },
        { t: '14:26:18', lv: 'P0', n: '摔倒检测', sn: 'YD2026080099314', d: 'IMU 角度 75° 持续 5s', s: '已外呼', c: '#dc2626' },
        { t: '14:24:36', lv: 'P1', n: '拖车模式', sn: 'YD2026040122087', d: '未解锁位移 50m', s: '已推送', c: '#d97706' },
        { t: '14:22:08', lv: 'P2', n: '控制器异常', sn: 'YD2026080102207', d: 'MOS 温度 76℃', s: '已记录', c: '#2563eb' },
        { t: '14:20:25', lv: 'P1', n: '越界出围栏', sn: 'YD2026080044219', d: '出围栏 800m', s: '已取消', c: '#d97706' },
        { t: '14:18:42', lv: 'P0', n: '碰撞冲击', sn: 'YD2026080012117', d: 'G 值 4.2g', s: '已外呼', c: '#dc2626' },
        { t: '14:16:09', lv: 'P2', n: '信号丢失', sn: 'YD2026061822109', d: '4G 信号 < -110dBm', s: '已记录', c: '#2563eb' }
    ];
    let s = '<div style="font-size:11.5px">';
    alerts.forEach(a => {
        s += '<div style="display:flex;align-items:center;gap:8px;padding:7px 8px;border-bottom:1px solid #f1f5f9">' +
             '<span style="background:' + a.c + ';color:#fff;font-size:9.5px;padding:2px 5px;border-radius:3px;font-weight:700;min-width:24px;text-align:center">' + a.lv + '</span>' +
             '<span style="color:#94a3b8;min-width:50px">' + a.t + '</span>' +
             '<span style="flex:1;color:#0f172a;font-weight:600">' + a.n + '</span>' +
             '<span style="color:#64748b;font-size:10.5px">' + a.sn + '</span>' +
             '<span style="color:#475569;min-width:120px">' + a.d + '</span>' +
             '<span style="color:#16a34a;font-size:10.5px;font-weight:600;min-width:48px">' + a.s + '</span>' +
             '</div>';
    });
    s += '</div>';
    box.innerHTML = s;
}

/* mc3 · 告警类型分布 */
function drawAlertType() {
    hbars('alertTypeChart', [
        { label: '低电量提醒', value: 1286, text: '1,286 次/日', color: 'linear-gradient(90deg,#fbbf24,#f59e0b)' },
        { label: '越界推送', value: 986, text: '986 次/日' },
        { label: '电池高温', value: 286, text: '286 次/日' },
        { label: '摔倒检测', value: 168, text: '168 次/日（已报警 1.2%）' },
        { label: '碰撞冲击', value: 86, text: '86 次/日（已报警 0.4%）' },
        { label: '失窃嫌疑', value: 42, text: '42 次/日（警务联动）' }
    ]);
}

/* mc3 · 高危告警处置工单 */
function drawAlertTable() {
    renderTable('alertTable', [
        { h: '工单号', k: 'id', cls: 'mono' }, { h: '时间', k: 't' },
        { h: '告警', k: 'n' },
        { h: '车辆', k: 'sn', cls: 'mono' },
        { h: '等级', f: r => badge(r.lv, r.lv === 'P0' ? 'b-danger' : (r.lv === 'P1' ? 'b-warn' : 'b-info')) },
        { h: '处理人', k: 'u' },
        { h: '状态', f: r => badge(r.st, r.st === '已闭环' ? 'b-green' : (r.st === '处置中' ? 'b-warn' : 'b-gray')) }
    ], [
        { id: 'AL-240820-018', t: '14:32', n: '失窃嫌疑', sn: 'YD2026073012883', lv: 'P0', u: '警务·王警官', st: '处置中' },
        { id: 'AL-240820-017', t: '14:30', n: '摔倒检测', sn: 'YD2026080099314', lv: 'P0', u: '客服·张敏', st: '已闭环' },
        { id: 'AL-240820-016', t: '14:28', n: '电池高温', sn: 'YD2026080012345', lv: 'P1', u: 'AI 自动', st: '已闭环' },
        { id: 'AL-240820-015', t: '14:24', n: '拖车模式', sn: 'YD2026040122087', lv: 'P1', u: '车主·已确认', st: '已闭环' },
        { id: 'AL-240820-014', t: '14:18', n: '碰撞冲击', sn: 'YD2026080012117', lv: 'P0', u: '客服·李强', st: '处置中' }
    ]);
}

/* mc3 · 告警 SLA */
function drawAlertSla() {
    hbars('alertSlaChart', [
        { label: 'P0 紧急（< 5min）', value: 96.8, text: '96.8%', color: 'linear-gradient(90deg,#16a34a,#22c55e)' },
        { label: 'P1 重要（< 30min）', value: 99.2, text: '99.2%' },
        { label: 'P2 一般（< 4h）', value: 99.6, text: '99.6%' },
        { label: 'P3 异步（< 24h）', value: 100, text: '100%' }
    ]);
}

/* mc4 · 指令调度中心（自绘能力矩阵） */
function drawCommandCenter() {
    const box = el('commandCenterChart'); if (!box) return;
    const cmds = [
        { i: '🔓', t: '车辆解锁', c: '#2563eb', sub: 'NFC / APP / 蓝牙 / 远程' },
        { i: '🔒', t: '车辆上锁', c: '#2563eb', sub: '一键锁车 / 自动锁' },
        { i: '📯', t: '寻车鸣笛', c: '#d97706', sub: '声音 + 闪光 30s' },
        { i: '🪑', t: '开座桶', c: '#0d9488', sub: '远程开锁' },
        { i: '🔧', t: '读故障码', c: '#7c3aed', sub: '156 种故障码' },
        { i: '⚡', t: '整车断电', c: '#dc2626', sub: '需总监审批' },
        { i: '📷', t: '远程拍照', c: '#2563eb', sub: '前后双路' },
        { i: '🚨', t: '声光报警', c: '#dc2626', sub: '紧急呼叫' },
        { i: '🔋', t: '电池保护', c: '#16a34a', sub: '限功率 / 限流' },
        { i: '🛡️', t: '围栏策略', c: '#a78bfa', sub: '远程更新' },
        { i: '⚙️', t: 'OTA 升级', c: '#7c3aed', sub: '差分包' },
        { i: '📍', t: '位置查询', c: '#2563eb', sub: '实时 + 历史' }
    ];
    let s = '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;padding:6px 0">';
    cmds.forEach(c => {
        s += '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-left:3px solid ' + c.c + ';border-radius:6px;padding:8px 10px">' +
             '<div style="font-size:16px;margin-bottom:2px">' + c.i + '</div>' +
             '<div style="font-weight:700;color:' + c.c + ';font-size:11.5px">' + c.t + '</div>' +
             '<div style="font-size:10px;color:#64748b;margin-top:2px">' + c.sub + '</div>' +
             '</div>';
    });
    s += '</div>';
    s += '<div style="margin-top:8px;padding:8px 10px;background:linear-gradient(135deg,#eff6ff,#dbeafe);border-radius:6px;font-size:11px;color:#1e3a8a">⚡ 56 类指令 · 5 级权限 · 双因素认证 · 完整审计留痕 · 行业最全</div>';
    box.innerHTML = s;
}

/* mc4 · 指令分类表 */
function drawCommandClassTable() {
    renderTable('commandClassTable', [
        { h: '指令分类', k: 'n' }, { h: '指令数', k: 'cnt' },
        { h: '日均下发', k: 'd' }, { h: '权限', f: r => badge(r.lv, r.lv === 'P0' ? 'b-danger' : (r.lv === 'P1' ? 'b-warn' : 'b-info')) },
        { h: '成功率', f: r => '<b style="color:#16a34a">' + r.s + '</b>' }
    ], [
        { n: '🔓 车控指令', cnt: '18', d: '82.6 万', lv: 'P3', s: '99.96%' },
        { n: '🔋 电池指令', cnt: '12', d: '46.2 万', lv: 'P2', s: '99.92%' },
        { n: '🛡️ 安全指令', cnt: '8', d: '12.6 万', lv: 'P1', s: '99.86%' },
        { n: '🚨 紧急指令', cnt: '6', d: '186', lv: 'P0', s: '99.42%' },
        { n: '📷 感知指令', cnt: '8', d: '32.4 万', lv: 'P2', s: '99.94%' },
        { n: '⚙️ 升级指令', cnt: '4', d: '8.6 万', lv: 'P1', s: '99.96%' }
    ]);
}

/* mc4 · 指令下发趋势（按小时） */
function drawCommandTrend() {
    lineChart('commandTrendChart', {
        labels: ['00', '02', '04', '06', '08', '10', '12', '14', '16', '18', '20', '22'],
        min: 0,
        series: [
            { name: '解锁上锁', data: [1.2, 0.8, 0.6, 2.4, 12.6, 18.2, 16.4, 14.8, 13.2, 16.8, 18.6, 8.4], color: '#2563eb', area: true },
            { name: '寻车鸣笛', data: [0.8, 0.4, 0.2, 0.6, 1.2, 1.8, 1.6, 1.4, 1.8, 2.2, 2.6, 1.4], color: '#d97706' },
            { name: '紧急指令', data: [0.04, 0.02, 0.02, 0.06, 0.12, 0.18, 0.16, 0.22, 0.16, 0.18, 0.14, 0.08], color: '#dc2626', dash: true }
        ]
    });
}

/* mc5 · 远程诊断（自绘） */
function drawDiagChart() {
    const box = el('diagChart'); if (!box) return;
    const items = [
        { t: '电池 BMS', c: '#16a34a', cnt: 86, ok: '99.6%' },
        { t: '控制器', c: '#2563eb', cnt: 28, ok: '99.2%' },
        { t: '电机', c: '#7c3aed', cnt: 18, ok: '98.4%' },
        { t: 'T-Box', c: '#d97706', cnt: 12, ok: '97.8%' },
        { t: '仪表', c: '#0d9488', cnt: 8, ok: '99.4%' },
        { t: '车机', c: '#dc2626', cnt: 4, ok: '96.8%' }
    ];
    let s = '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;padding:6px 0">';
    items.forEach(it => {
        s += '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-top:3px solid ' + it.c + ';border-radius:8px;padding:10px;text-align:center">' +
             '<div style="font-size:11px;color:#64748b;margin-bottom:4px">' + it.t + '</div>' +
             '<div style="font-size:24px;font-weight:800;color:' + it.c + '">' + it.cnt + '</div>' +
             '<div style="font-size:10.5px;color:#16a34a;margin-top:2px">健康 ' + it.ok + '</div>' +
             '</div>';
    });
    s += '</div>';
    s += '<div style="margin-top:8px;padding:8px 10px;background:linear-gradient(135deg,#ecfdf5,#d1fae5);border-radius:6px;font-size:11px;color:#065f46">🔧 156 种故障码 · 16 种控制器 · 远程刷写 + 标定 · 行业最全诊断能力</div>';
    box.innerHTML = s;
}

/* mc5 · AI 故障预测（环形） */
function drawPredictChart() {
    donut('predictChart', [
        { label: '电池衰减预警', value: 48, color: '#16a34a' },
        { label: '控制器异常预测', value: 18, color: '#2563eb' },
        { label: '电机磨损预测', value: 14, color: '#7c3aed' },
        { label: 'T-Box 通信预测', value: 12, color: '#d97706' },
        { label: '其他', value: 8, color: '#94a3b8' }
    ], '<div style="font-size:11px;color:#94a3b8">本月预测</div><div style="font-size:22px;font-weight:800;color:#0f172a">8,620</div><div style="font-size:10px;color:#16a34a">主动服务率 92%</div>');
}

/* mc5 · 故障码分布（横向条） */
function drawFaultCode() {
    hbars('faultCodeChart', [
        { label: 'P01 电池通讯', value: 286, text: '286 次', color: 'linear-gradient(90deg,#fbbf24,#f59e0b)' },
        { label: 'P03 电机过流', value: 168, text: '168 次' },
        { label: 'P05 控制器过温', value: 142, text: '142 次' },
        { label: 'P07 T-Box 离线', value: 86, text: '86 次' },
        { label: 'P09 仪表故障', value: 62, text: '62 次' },
        { label: 'P12 充电异常', value: 48, text: '48 次' },
        { label: 'P18 霍尔传感器', value: 36, text: '36 次' },
        { label: 'P24 锁芯异常', value: 28, text: '28 次' },
        { label: 'P31 GPS 异常', value: 18, text: '18 次' },
        { label: 'P42 蓝牙断连', value: 12, text: '12 次' }
    ]);
}

/* mc5 · 预测性维护工单 */
function drawPredictTable() {
    renderTable('predictTable', [
        { h: '工单号', k: 'id', cls: 'mono' }, { h: '车辆', k: 'sn', cls: 'mono' },
        { h: '预测项', k: 'n' }, { h: 'AI 置信度', f: r => '<b style="color:#16a34a">' + r.cf + '%</b>' },
        { h: '预计时间', k: 't' },
        { h: '已主动通知', k: 'no' },
        { h: '状态', f: r => badge(r.st, r.st === '已预约' ? 'b-green' : (r.st === '已通知' ? 'b-info' : 'b-warn')) }
    ], [
        { id: 'PM-240820-018', sn: 'YD2026051773398', n: '电池 6 月内需更换', cf: 96, t: '2026-12', no: '已发短信+APP', st: '已预约' },
        { id: 'PM-240820-017', sn: 'YD2026080044219', n: '电池压差 80mV 上升', cf: 92, t: '2026-09', no: '已发短信', st: '已通知' },
        { id: 'PM-240820-016', sn: 'YD2026080099314', n: '控制器 MOS 退化', cf: 88, t: '2026-10', no: '已发短信+APP', st: '已通知' },
        { id: 'PM-240820-015', sn: 'YD2026040122087', n: '电机异响 3 次', cf: 84, t: '2026-09', no: '已发短信', st: '已预约' },
        { id: 'PM-240820-014', sn: 'YD2026080012117', n: 'T-Box 4G 模组老化', cf: 78, t: '2026-11', no: '已发短信', st: '已通知' }
    ]);
}

/* mc6 · 充电桩实时监控（柱状） */
function drawCharger() {
    barV('chargerChart', {
        labels: ['空闲', '充电中', '故障', '维护', '离线'],
        series: [{ name: '充电桩（万）', data: [1.18, 0.86, 0.08, 0.06, 0.18], color: 'linear-gradient(180deg,#16a34a,#22c55e)' }],
        h: 180
    });
}

/* mc6 · 换电站实时监控（柱状） */
function drawSwap() {
    barV('swapChart', {
        labels: ['空闲', '换电中', '满电待换', '充电中', '维护', '离线'],
        series: [{ name: '换电站', data: [1860, 860, 1280, 580, 86, 194], color: 'linear-gradient(180deg,#0d9488,#10b981)' }],
        h: 180
    });
}

/* mc6 · 充换电热力图（自绘全国） */
function drawChargeHeat() {
    const box = el('chargeHeatChart'); if (!box) return;
    const W = 540, H = 240;
    const cities = [
        { x: 130, y: 90, n: '北京', cnt: 3280, c: '#dc2626' },
        { x: 260, y: 110, n: '郑州', cnt: 1860, c: '#f59e0b' },
        { x: 360, y: 100, n: '上海', cnt: 2860, c: '#dc2626' },
        { x: 410, y: 145, n: '武汉', cnt: 1280, c: '#fbbf24' },
        { x: 450, y: 200, n: '深圳', cnt: 2480, c: '#dc2626' },
        { x: 280, y: 200, n: '重庆', cnt: 1180, c: '#fbbf24' },
        { x: 230, y: 195, n: '成都', cnt: 1460, c: '#f59e0b' },
        { x: 470, y: 145, n: '杭州', cnt: 1320, c: '#fbbf24' },
        { x: 200, y: 60, n: '沈阳', cnt: 720, c: '#fbbf24' }
    ];
    let s = '<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%;height:auto;background:linear-gradient(135deg,#f0fdf4,#dcfce7);border-radius:8px">';
    cities.forEach(c => {
        const r1 = 6 + Math.sqrt(c.cnt) * 0.5;
        s += '<circle cx="' + c.x + '" cy="' + c.y + '" r="' + r1 + '" fill="' + c.c + '" fill-opacity="0.12"/>' +
             '<circle cx="' + c.x + '" cy="' + c.y + '" r="' + (r1 - 3) + '" fill="' + c.c + '" fill-opacity="0.4"/>' +
             '<circle cx="' + c.x + '" cy="' + c.y + '" r="3" fill="' + c.c + '"/>' +
             '<text x="' + (c.x + 8) + '" y="' + (c.y - 3) + '" font-size="10" font-weight="700" fill="#0f172a">' + c.n + '</text>' +
             '<text x="' + (c.x + 8) + '" y="' + (c.y + 9) + '" font-size="9" fill="#64748b">' + c.cnt + ' 桩/站</text>';
    });
    s += '</svg>';
    box.innerHTML = s;
}

/* mc6 · 充换电设备 TOP */
function drawChargerTable() {
    renderTable('chargerTable', [
        { h: '设备ID', k: 'id', cls: 'mono' }, { h: '类型', k: 't' },
        { h: '位置', k: 'l' }, { h: '状态', f: r => badge(r.st, r.st === '正常' ? 'b-green' : (r.st === '故障' ? 'b-danger' : 'b-warn')) },
        { h: '近 7 日订单', k: 'cnt' },
        { h: '故障率', f: r => '<b style="color:' + (parseFloat(r.f) < 1 ? '#16a34a' : (parseFloat(r.f) < 3 ? '#d97706' : '#dc2626')) + '">' + r.f + '</b>' }
    ], [
        { id: 'CH-SH-0082', t: '充电桩 7kW', l: '上海·浦东·张江', st: '正常', cnt: 286, f: '0.42%' },
        { id: 'CH-SH-0083', t: '充电桩 7kW', l: '上海·徐汇·漕河泾', st: '正常', cnt: 268, f: '0.86%' },
        { id: 'SW-SH-0024', t: '换电站 8 仓', l: '上海·静安·南京西路', st: '正常', cnt: 1286, f: '0.12%' },
        { id: 'CH-BJ-0042', t: '充电桩 7kW', l: '北京·朝阳·三里屯', st: '故障', cnt: 86, f: '4.86%' },
        { id: 'SW-SZ-0012', t: '换电站 12 仓', l: '深圳·南山·科技园', st: '正常', cnt: 1862, f: '0.32%' },
        { id: 'CH-CD-0018', t: '充电桩 11kW', l: '成都·武侯·浆洗街', st: '维护', cnt: 168, f: '1.86%' }
    ]);
}

/* mc7 · 全国 7 大区（柱状） */
function drawRegion() {
    barV('regionChart', {
        labels: ['华东', '华南', '华北', '西南', '华中', '东北', '西北'],
        series: [
            { name: '在线', data: [286, 242, 198, 156, 142, 96, 68], color: 'linear-gradient(180deg,#16a34a,#22c55e)' },
            { name: '离线', data: [22, 18, 16, 14, 12, 9, 7], color: 'linear-gradient(180deg,#94a3b8,#cbd5e1)' }
        ],
        h: 180
    });
}

/* mc7 · B 端车队集群（环形） */
function drawFleet() {
    donut('fleetChart', [
        { label: '外卖配送', value: 32, color: '#d97706' },
        { label: '同城物流', value: 22, color: '#2563eb' },
        { label: '校园共享', value: 16, color: '#7c3aed' },
        { label: '企业通勤', value: 12, color: '#16a34a' },
        { label: '景区租赁', value: 8, color: '#dc2626' },
        { label: '警务巡逻', value: 4, color: '#0d9488' },
        { label: '其他', value: 6, color: '#94a3b8' }
    ], '<div style="font-size:11px;color:#94a3b8">B 端车辆</div><div style="font-size:22px;font-weight:800;color:#0f172a">186,800</div><div class="badge b-info" style="font-size:10px;margin-top:2px">7 大类</div>');
}

/* mc7 · 车辆类型分布 */
function drawVehTypeDist() {
    hbars('vehTypeDistChart', [
        { label: '物联网 V3 Pro 冠航版', value: 32, text: '32% 占比', color: 'linear-gradient(90deg,#2563eb,#3b82f6)' },
        { label: '物联网 M2 都市版', value: 26, text: '26% 占比' },
        { label: '物联网 S1 新国标电自', value: 18, text: '18% 占比' },
        { label: '物联网 T9 电摩', value: 12, text: '12% 占比' },
        { label: '物联网 C1 折叠锂电', value: 8, text: '8% 占比' },
        { label: '其他车型', value: 4, text: '4% 占比' }
    ]);
}

/* mc7 · 区域 SLA 监控 */
function drawRegionSla() {
    hbars('regionSlaChart', [
        { label: '华东', value: 99.86, text: '99.86% SLA', color: 'linear-gradient(90deg,#16a34a,#22c55e)' },
        { label: '华南', value: 99.82, text: '99.82% SLA' },
        { label: '华北', value: 99.76, text: '99.76% SLA' },
        { label: '华中', value: 99.68, text: '99.68% SLA' },
        { label: '西南', value: 99.42, text: '99.42% SLA' },
        { label: '东北', value: 99.28, text: '99.28% SLA' },
        { label: '西北', value: 99.06, text: '99.06% SLA' }
    ]);
}

/* mc8 · 大屏自定义（自绘组件库） */
function drawDashboardConfig() {
    const box = el('dashboardConfigChart'); if (!box) return;
    const groups = [
        { t: '数据组件', c: '#2563eb', items: ['实时折线', '柱状对比', '饼图/环形', '仪表盘', '数据表格', '数字翻牌'] },
        { t: '地图组件', c: '#16a34a', items: ['2D 地图', '3D 园区', '热力图层', '轨迹回放', '聚合点', '路径规划'] },
        { t: '媒体组件', c: '#7c3aed', items: ['视频墙', '轮播图', '图片组', '流媒体', '直播源', 'AR 叠加'] },
        { t: '交互组件', c: '#d97706', items: ['筛选器', '下钻', '时间轴', 'Tab 切换', '弹窗', '全屏'] }
    ];
    let s = '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;padding:6px 0">';
    groups.forEach(g => {
        s += '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-top:3px solid ' + g.c + ';border-radius:8px;padding:10px">' +
             '<div style="font-weight:800;color:' + g.c + ';margin-bottom:6px;font-size:12px">' + g.t + '</div>';
        g.items.forEach(it => { s += '<div style="font-size:10.5px;color:#334155;padding:3px 0;background:#fff;border:1px solid #e2e8f0;border-radius:3px;margin-bottom:3px;padding-left:6px">' + it + '</div>'; });
        s += '</div>';
    });
    s += '</div>';
    s += '<div style="margin-top:8px;padding:8px 10px;background:linear-gradient(135deg,#fff7ed,#fed7aa);border-radius:6px;font-size:11px;color:#9a3412">🖱️ 拖拽式编排 · 86 组件 · 8 模板 · 多屏联动 · 4K 输出 · 自然语言 AI 助手</div>';
    box.innerHTML = s;
}

/* mc8 · 已配置大屏表 */
function drawDashConfigTable() {
    renderTable('dashConfigTable', [
        { h: '大屏名称', k: 'n' }, { h: '分辨率', k: 'r' },
        { h: '组件数', k: 'c' }, { h: '使用人', k: 'u' },
        { h: '最近更新', k: 't' },
        { h: '状态', f: () => '<span class="badge b-green">运行中</span>' }
    ], [
        { n: '总部运营总览大屏', r: '4K 3840×2160', c: 86, u: '运营部·王经理', t: '08-20 14:00' },
        { n: '警务协查大屏', r: '2K 2560×1440', c: 28, u: '安全部·张总监', t: '08-19 22:00' },
        { n: '工厂产线大屏', r: '1080P 1920×1080', c: 18, u: '生产部·陈工', t: '08-18 10:00' },
        { n: '物流车队大屏', r: '1080P 1920×1080', c: 24, u: '物流部·李总', t: '08-17 16:00' },
        { n: '华东区大屏', r: '2K 2560×1440', c: 36, u: '华东大区·刘经理', t: '08-15 12:00' }
    ]);
}

/* ---------------- 启动 ---------------- */
window.__cloudAdminClockTimer = null;
window.__cloudAdminBoot = function (opts) {
    opts = opts || {};
    renderSidebar();
    if (opts.roleLabel) {
        const foot = document.querySelector('#sidebar .foot');
        if (foot) foot.innerHTML = 'V2.6.0 · Build 20261216<br>当前角色：' + opts.roleLabel;
    }
    tickClock();
    if (window.__cloudAdminClockTimer) clearInterval(window.__cloudAdminClockTimer);
    window.__cloudAdminClockTimer = setInterval(tickClock, 1000);
    initDashboard();
    initVehicle();
    initMonitor();
    initTrack();
    initAi();
    initAlarm();
    initFence();
    initBattery();
    initOta();
    initUser();
    initTicket();
    initDealer();
    initAnalytics();
    initTwin();
    initV2x();
    initUbi();
    initPaas();
    initCarbon();
    initEdge();
    initFactory();
    initData();
    initCharge();
    initSdv();
    initHuman();
    initCompliance();
    initGlobal();
    initSystem();
    gotoPage(opts.initialPage || 'dashboard');
};
window.__cloudAdminGoto = gotoPage;
window.__cloudAdminToast = toast;
window.__cloudAdminCloseDrawer = closeDrawer;
