import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { VehicleItem } from '@cloud/shared-api';
import { riderApi } from './api';

interface RiderProfile {
  riderId: string;
  phoneMasked: string;
  nickname: string;
  vipLevel: string;
  pointsBalance: number;
}

interface ScreenMeta {
  id: string;
  cap: string;
  sub: string;
}

interface ActionDetail {
  kind: 'CMD' | 'OPEN_LAUNCHER' | 'OPEN_REPAIR' | 'LOGIN';
  payload?: unknown;
}

const JOURNEY_GROUPS: Array<{ id: string; label: string; ids: string[] }> = [
  { id: 'all', label: '全部 50', ids: [] },
  { id: 'g1', label: '🚪 入门', ids: ['login', 'kyc', 'delivery', 'bind'] },
  { id: 'g2', label: '🛵 日常', ids: ['home', 'control', 'keyshare', 'find', 'riding', 'report', 'message'] },
  { id: 'g3', label: '🤖 智能', ids: ['adas', 'twin', 'ota', 'health', 'security'] },
  { id: 'g4', label: '⚡ 能源', ids: ['battery', 'charge', 'carbon'] },
  { id: 'g5', label: '🛠 服务', ids: ['service', 'assistant', 'plan'] },
  { id: 'g6', label: '🛒 成长', ids: ['me', 'mall', 'community', 'finance', 'subscription'] },
  { id: 'g7', label: '🚨 应急', ids: ['sos', 'recycle', 'family', 'secondhand', 'fleet'] },
  { id: 'g8', label: '✨ 体验', ids: ['customize', 'achievements', 'cockpit', 'academy'] },
  { id: 'g9', label: '💎 生态', ids: ['scenes', 'familyPro', 'academyPro', 'aihelp', 'credit'] },
  { id: 'g10', label: '🏍 整车智能', ids: ['diag', 'cross', 'hud', 'nvh', 'climate', 'coach', 'lca', 'familyGuard'] },
];

declare global {
  interface Window {
    __cloudAppScreens?: ScreenMeta[];
    __cloudAppBoot?: (opts?: { initialScreen?: string; locked?: boolean; live?: Record<string, unknown> }) => void;
    __cloudAppUpdateLive?: (patch?: Record<string, unknown>, locked?: boolean) => void;
    __cloudAppGoto?: (id: string, isTab?: boolean, replace?: boolean) => void;
    __cloudAppGoBack?: () => void;
  }
}

let appEngineScriptPromise: Promise<void> | null = null;
function loadAppEngineScript(): Promise<void> {
  if (window.__cloudAppBoot) return Promise.resolve();
  if (!appEngineScriptPromise) {
    appEngineScriptPromise = new Promise<void>((resolve, reject) => {
      const script = document.createElement('script');
      script.src = '/prototype/app-engine.js';
      script.async = false;
      script.onload = () => resolve();
      script.onerror = () => reject(new Error('Failed to load /prototype/app-engine.js'));
      document.body.appendChild(script);
    });
  }
  return appEngineScriptPromise;
}

export default function App() {
  const [profile, setProfile] = useState<RiderProfile | null>(null);
  const [activeVehicle, setActiveVehicle] = useState<VehicleItem | null>(null);
  const [cloudOnline, setCloudOnline] = useState(false);
  const [currentScreen, setCurrentScreen] = useState<ScreenMeta>({ id: 'home', cap: '首页 · 车况', sub: '电量续航 · 快捷控车' });
  const [screens, setScreens] = useState<ScreenMeta[]>([]);

  // In-phone Bottom Sheets (rendered inside the mobile viewport, 100% touch operable)
  const [showLauncher, setShowLauncher] = useState(false);
  const [launcherGroup, setLauncherGroup] = useState('all');
  const [launcherQuery, setLauncherQuery] = useState('');

  const [showRepair, setShowRepair] = useState(false);
  const [repairType, setRepairType] = useState<'REPAIR' | 'MAINTENANCE'>('REPAIR');
  const [repairDesc, setRepairDesc] = useState('刹车手感偏软，预约到店检测调试');
  const [repairSubmitting, setRepairSubmitting] = useState(false);

  // In-phone iOS Dynamic-Island Toast
  const [toast, setToast] = useState<{ msg: string; err?: boolean } | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const activeVehRef = useRef<VehicleItem | null>(null);
  activeVehRef.current = activeVehicle;

  const showPhoneToast = (msg: string, err = false) => {
    setToast({ msg, err });
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2600);
  };

  const syncCloudState = async (silent = true) => {
    try {
      if (!riderApi.getToken()) {
        const loginRes = await riderApi.post<{
          accessToken: string;
          refreshToken?: string;
          profile: RiderProfile;
        }>('/api/v1/app/auth/login', { phone: '13800136211', smsCode: '8866' });
        riderApi.setToken(loginRes.accessToken, loginRes.refreshToken ?? null);
        localStorage.setItem('cloud_rider_profile', JSON.stringify(loginRes.profile));
      }
      const [p, vList] = await Promise.all([
        riderApi.get<RiderProfile>('/api/v1/app/profile'),
        riderApi.get<VehicleItem[]>('/api/v1/app/vehicles'),
      ]);
      setProfile(p);
      localStorage.setItem('cloud_rider_profile', JSON.stringify(p));
      const v0 = vList.find((v) => v.connectionStatus === 'ONLINE') ?? vList[0] ?? null;
      setActiveVehicle(v0);
      setCloudOnline(true);

      window.__cloudAppUpdateLive?.(
        {
          nickname: p.nickname,
          points: p.pointsBalance,
          sn: v0?.sn ?? 'YD2026080012345',
          modelName: v0?.modelName ?? '物联网 V3 Pro 冠航版',
          soc: v0?.socPercent ?? 76,
          rangeKm: v0?.estimatedRangeKm ?? 68,
          locationLabel: v0?.locationLabel ?? '上海市闵行区 · 莘庄商务区地下车库 B2',
        },
        v0 ? v0.lockStatus === 'LOCKED' : undefined,
      );
      if (!silent) {
        showPhoneToast(`✓ 云端已同步 · 电量 ${v0?.socPercent ?? 76}% · ${v0?.lockStatus === 'LOCKED' ? '已上锁' : '已解锁'}`);
      }
    } catch {
      try {
        riderApi.setToken(null, null);
        const loginRes = await riderApi.post<{
          accessToken: string;
          refreshToken?: string;
          profile: RiderProfile;
        }>('/api/v1/app/auth/login', { phone: '13800136211', smsCode: '8866' });
        riderApi.setToken(loginRes.accessToken, loginRes.refreshToken ?? null);
        setProfile(loginRes.profile);
        const vList = await riderApi.get<VehicleItem[]>('/api/v1/app/vehicles');
        const v0 = vList.find((v) => v.connectionStatus === 'ONLINE') ?? vList[0] ?? null;
        setActiveVehicle(v0);
        setCloudOnline(true);
      } catch {
        setCloudOnline(false);
      }
    }
  };

  useEffect(() => {
    riderApi.setOnUnauthorized(() => {
      void syncCloudState(true);
    });
  }, []);

  const executeRealCommand = async (cmd: string) => {
    const labelMap: Record<string, string> = {
      UNLOCK: '远程解锁',
      LOCK: '远程上锁',
      HONK_FIND: '鸣笛寻车',
      OPEN_SEAT: '开启座桶',
      HEADLIGHT: '车灯开关',
    };
    const label = labelMap[cmd] || cmd;
    const v = activeVehRef.current;
    if (!v) {
      showPhoneToast(`✓ ${label}指令已执行（本地模拟）`);
      return;
    }
    try {
      const res = await riderApi.post<{ status: string; ackMessage?: string }>(
        `/api/v1/app/vehicles/${v.vehicleId}/commands`,
        { commandType: cmd },
        { 'Idempotency-Key': `mobile-${cmd}-${Date.now()}` },
      );
      showPhoneToast(`✓ ${label}成功 · ${res.ackMessage || res.status}`);
      void syncCloudState(true);
    } catch (err) {
      showPhoneToast(`${label}失败：${(err as Error).message}`, true);
    }
  };

  const handleInPhoneLogin = async (payload: { phone?: string; code?: string }) => {
    const phone = (payload.phone || '13800136211').replace(/\s+/g, '');
    const smsCode = (payload.code || '8866').replace(/\s+/g, '');
    try {
      const loginRes = await riderApi.post<{
        accessToken: string;
        refreshToken?: string;
        profile: RiderProfile;
      }>('/api/v1/app/auth/login', { phone, smsCode });
      riderApi.setToken(loginRes.accessToken, loginRes.refreshToken ?? null);
      localStorage.setItem('cloud_rider_profile', JSON.stringify(loginRes.profile));
      setProfile(loginRes.profile);
      await syncCloudState(true);
      window.__cloudAppGoto?.('home', true);
      showPhoneToast(`✓ 欢迎回来，${loginRes.profile.nickname}`);
    } catch (err) {
      showPhoneToast(`登录失败：${(err as Error).message}`, true);
    }
  };

  const submitRepairTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!repairDesc.trim()) {
      showPhoneToast('请填写故障或保养说明', true);
      return;
    }
    setRepairSubmitting(true);
    try {
      if (activeVehicle) {
        const created = await riderApi.post<{ ticketNo: string }>('/api/v1/app/tickets', {
          vehicleId: activeVehicle.vehicleId,
          type: repairType,
          description: repairDesc.trim(),
        });
        showPhoneToast(`✓ 报修工单已提交：${created.ticketNo}`);
      } else {
        showPhoneToast('✓ 报修工单已创建，门店将在 2 小时内联系您');
      }
      setShowRepair(false);
    } catch (err) {
      showPhoneToast(`工单提交失败：${(err as Error).message}`, true);
    } finally {
      setRepairSubmitting(false);
    }
  };

  useEffect(() => {
    let cancelled = false;

    const onToast = (ev: Event) => {
      const msg = (ev as CustomEvent<string>).detail;
      if (msg) showPhoneToast(msg);
    };
    const onScreen = (ev: Event) => {
      const d = (ev as CustomEvent<ScreenMeta>).detail;
      if (d) setCurrentScreen(d);
    };
    const onAction = (ev: Event) => {
      const d = (ev as CustomEvent<ActionDetail>).detail;
      if (!d) return;
      if (d.kind === 'OPEN_LAUNCHER') {
        setShowLauncher(true);
      } else if (d.kind === 'OPEN_REPAIR') {
        setShowRepair(true);
      } else if (d.kind === 'CMD' && typeof d.payload === 'string') {
        void executeRealCommand(d.payload);
      } else if (d.kind === 'LOGIN') {
        void handleInPhoneLogin((d.payload as { phone?: string; code?: string }) || {});
      }
    };

    window.addEventListener('cloud:app:toast', onToast);
    window.addEventListener('cloud:app:screen', onScreen);
    window.addEventListener('cloud:app:action', onAction);

    (async () => {
      try {
        await loadAppEngineScript();
        if (cancelled) return;
        setScreens(window.__cloudAppScreens || []);
        window.__cloudAppBoot?.({ initialScreen: 'home' });
        void syncCloudState(true);
      } catch (err) {
        if (!cancelled) {
          showPhoneToast(`初始化失败：${(err as Error).message}`, true);
        }
      }
    })();

    return () => {
      cancelled = true;
      window.removeEventListener('cloud:app:toast', onToast);
      window.removeEventListener('cloud:app:screen', onScreen);
      window.removeEventListener('cloud:app:action', onAction);
    };
  }, []);

  const filteredScreens = useMemo(() => {
    const q = launcherQuery.trim().toLowerCase();
    // When searching by keyword, search across ALL 50 screens so a previously selected
    // journey tab never hides matching results; otherwise filter by the selected tab.
    if (q) {
      return screens.filter(
        (s) => s.cap.toLowerCase().includes(q) || s.sub.toLowerCase().includes(q) || s.id.toLowerCase().includes(q),
      );
    }
    const grp = JOURNEY_GROUPS.find((g) => g.id === launcherGroup);
    if (!grp || grp.id === 'all') return screens;
    return screens.filter((s) => grp.ids.includes(s.id));
  }, [screens, launcherGroup, launcherQuery]);

  const jumpToScreen = (id: string) => {
    setShowLauncher(false);
    setLauncherQuery('');
    window.__cloudAppGoto?.(id);
  };

  return (
    <div className="mobile-app-host">
      {/* 桌面端极简悬浮操作栏（手机端自动隐藏，不占手机屏任何空间） */}
      <div className="desktop-float-bar">
        <div className="float-group">
          <div className="float-pill">
            <span className="dot-live" />
            <b>物联网智行 App</b>
            <span style={{ color: '#94a3b8' }}>·</span>
            <span>{cloudOnline ? `真库在线 ${activeVehicle?.sn || ''}` : '本地交互模式'}</span>
          </div>
          <div className="float-pill" style={{ color: '#94a3b8' }}>
            当前页面：<b style={{ color: '#fff' }}>{currentScreen.cap}</b>
          </div>
        </div>
        <div className="float-group">
          <button className="float-btn" onClick={() => setShowLauncher(true)}>⊞ 全部 50 功能</button>
          <button className="float-btn" onClick={() => void syncCloudState(false)}>🔄 同步云端</button>
        </div>
      </div>

      {/* 核心可操作手机端视口（桌面端居中真机框 · 手机端 100vw×100dvh 全屏原生铺满） */}
      <div className="device-frame">
        <div className="notch" />
        <div className="home-ind" />
        <div className="device-viewport">
          {/* 50 屏交互引擎挂载区（无 React 子节点，彻底隔离 DOM 更新） */}
          <div className="screen" id="phoneScreen" />

          {/* 手机屏内部浮层：灵动岛 Toast + 50 屏功能启动抽屉 + 真实一键报修抽屉 */}
          <div className="phone-overlay-layer">
            {toast && (
              <div className={`in-phone-toast ${toast.err ? 'err' : ''}`}>
                {toast.msg}
              </div>
            )}

            {/* 手机内部底部抽屉：全部 50 项功能快速直达 */}
            {showLauncher && (
              <div className="in-phone-sheet-mask" onClick={() => setShowLauncher(false)}>
                <div className="in-phone-sheet" onClick={(e) => e.stopPropagation()}>
                  <div className="sheet-handle" />
                  <div className="sheet-head">
                    <b>全部功能导航（50 屏）</b>
                    <button className="sheet-close" onClick={() => setShowLauncher(false)} aria-label="关闭">×</button>
                  </div>
                  <div className="sheet-body">
                    <div className="sheet-search-wrap">
                      <input
                        className="sheet-search"
                        value={launcherQuery}
                        onChange={(e) => setLauncherQuery(e.target.value)}
                        placeholder="搜索全部 50 屏功能，如：数字钥匙 / 智驾 / 换电 / 碳积分..."
                      />
                      {launcherQuery && (
                        <button
                          type="button"
                          className="sheet-search-clear"
                          onClick={() => setLauncherQuery('')}
                          aria-label="清空搜索"
                        >
                          ×
                        </button>
                      )}
                    </div>
                    <div className="sheet-tabs">
                      {JOURNEY_GROUPS.map((g) => (
                        <button
                          key={g.id}
                          type="button"
                          className={`sheet-tab ${!launcherQuery && launcherGroup === g.id ? 'on' : ''}`}
                          onClick={() => {
                            setLauncherQuery('');
                            setLauncherGroup(g.id);
                          }}
                        >
                          {g.label}
                        </button>
                      ))}
                    </div>
                    {filteredScreens.length === 0 ? (
                      <div style={{ textAlign: 'center', padding: '28px 12px', color: '#64748b', fontSize: 12.5 }}>
                        未找到「{launcherQuery}」相关页面
                        <div style={{ marginTop: 10 }}>
                          <button
                            type="button"
                            className="sheet-tab on"
                            onClick={() => {
                              setLauncherQuery('');
                              setLauncherGroup('all');
                            }}
                          >
                            显示全部 50 个页面
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="sheet-grid">
                        {filteredScreens.map((s) => (
                          <button
                            key={s.id}
                            type="button"
                            className={`sheet-item ${currentScreen.id === s.id ? 'on' : ''}`}
                            onClick={() => jumpToScreen(s.id)}
                          >
                            <b>{s.cap}</b>
                            <span>{s.sub}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* 手机内部底部抽屉：真实一键报修工单提交 */}
            {showRepair && (
              <div className="in-phone-sheet-mask" onClick={() => setShowRepair(false)}>
                <div className="in-phone-sheet compact" onClick={(e) => e.stopPropagation()}>
                  <div className="sheet-handle" />
                  <div className="sheet-head">
                    <b>一键报修 / 预约保养</b>
                    <button className="sheet-close" onClick={() => setShowRepair(false)} aria-label="关闭">×</button>
                  </div>
                  <form className="sheet-body" onSubmit={submitRepairTicket}>
                    <div style={{ fontSize: 12, color: '#64748b', marginBottom: 10 }}>
                      当前车辆：<b style={{ color: '#0f172a' }}>{activeVehicle?.sn || 'YD2026080012345'}</b>（直连物联网云端售后工单系统）
                    </div>
                    <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
                      <button
                        type="button"
                        onClick={() => setRepairType('REPAIR')}
                        style={{
                          flex: 1, padding: '8px 0', borderRadius: 10, fontSize: 12.5, fontWeight: 600, cursor: 'pointer',
                          border: repairType === 'REPAIR' ? '1.5px solid #00b07b' : '1px solid #e2e8f0',
                          background: repairType === 'REPAIR' ? '#e6f7f1' : '#f8fafc',
                          color: repairType === 'REPAIR' ? '#008a60' : '#475569',
                        }}
                      >
                        🔧 故障报修
                      </button>
                      <button
                        type="button"
                        onClick={() => setRepairType('MAINTENANCE')}
                        style={{
                          flex: 1, padding: '8px 0', borderRadius: 10, fontSize: 12.5, fontWeight: 600, cursor: 'pointer',
                          border: repairType === 'MAINTENANCE' ? '1.5px solid #00b07b' : '1px solid #e2e8f0',
                          background: repairType === 'MAINTENANCE' ? '#e6f7f1' : '#f8fafc',
                          color: repairType === 'MAINTENANCE' ? '#008a60' : '#475569',
                        }}
                      >
                        🛡 定期保养
                      </button>
                    </div>
                    <textarea
                      value={repairDesc}
                      onChange={(e) => setRepairDesc(e.target.value)}
                      rows={3}
                      style={{
                        width: '100%', borderRadius: 12, border: '1px solid #e2e8f0',
                        padding: '10px 12px', fontSize: 13, outline: 'none', resize: 'none',
                        marginBottom: 14, fontFamily: 'inherit',
                      }}
                      placeholder="请描述车辆异常现象或保养需求..."
                    />
                    <button
                      type="submit"
                      disabled={repairSubmitting}
                      style={{
                        width: '100%', padding: '12px 0', borderRadius: 12, border: 'none',
                        background: 'linear-gradient(135deg, #00b07b, #008a60)',
                        color: '#fff', fontSize: 14, fontWeight: 700, cursor: 'pointer',
                      }}
                    >
                      {repairSubmitting ? '正在提交云端工单...' : '立即提交售后工单'}
                    </button>
                  </form>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
