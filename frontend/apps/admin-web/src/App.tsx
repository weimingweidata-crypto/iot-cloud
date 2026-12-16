import React, { useEffect, useRef, useState } from 'react';
import type { VehicleItem } from '@polar/shared-api';
import { Activity, LogOut, RefreshCw } from 'lucide-react';
import { adminApi } from './api';
import { AdminSession, LoginPage } from './pages/LoginPage';
import { SimulatorModal } from './components/SimulatorModal';
import {
  bindPrototypeBackendMirror,
  fetchLiveBackendSummary,
  type LiveBackendSummary,
} from './prototype/adminBackendBridge';

declare global {
  interface Window {
    __polarAdminBoot?: (opts?: { initialPage?: string; roleLabel?: string }) => void;
    __polarAdminGoto?: (id: string) => void;
    __polarAdminToast?: (msg: string) => void;
    __polarAdminCloseDrawer?: () => void;
    __polarAdminClockTimer?: number | null;
    closeDrawer?: () => void;
  }
}

let engineScriptPromise: Promise<void> | null = null;
function loadAdminEngineScript(): Promise<void> {
  if (window.__polarAdminBoot) return Promise.resolve();
  if (!engineScriptPromise) {
    engineScriptPromise = new Promise<void>((resolve, reject) => {
      const script = document.createElement('script');
      script.src = '/prototype/admin-engine.js';
      script.async = false;
      script.onload = () => resolve();
      script.onerror = () => reject(new Error('Failed to load /prototype/admin-engine.js'));
      document.body.appendChild(script);
    });
  }
  return engineScriptPromise;
}

export default function App() {
  const [session, setSession] = useState<AdminSession | null>(() => {
    const raw = localStorage.getItem('polar_admin_session');
    if (!raw || !adminApi.getToken()) return null;
    try { return JSON.parse(raw) as AdminSession; } catch { return null; }
  });

  const [currentPage, setCurrentPage] = useState('dashboard');
  const [searchText, setSearchText] = useState('');
  const [showSim, setShowSim] = useState(false);
  const [simVehicles, setSimVehicles] = useState<VehicleItem[]>([]);
  const [sseOnline, setSseOnline] = useState(false);
  const [engineReady, setEngineReady] = useState(false);
  const [liveSummary, setLiveSummary] = useState<LiveBackendSummary>({
    connected: false,
    vehicleCount: 0,
    onlineCount: 0,
    openAlarmCount: 0,
    openTicketCount: 0,
    primaryVehicleId: null,
    primaryVehicleSn: null,
  });
  const [reactToast, setReactToast] = useState<{ msg: string; err?: boolean } | null>(null);

  const mainRef = useRef<HTMLDivElement | null>(null);
  const summaryRef = useRef<LiveBackendSummary>(liveSummary);
  summaryRef.current = liveSummary;

  const notify = (msg: string, err = false) => {
    if (!err && window.__polarAdminToast) {
      window.__polarAdminToast(msg);
      return;
    }
    setReactToast({ msg, err });
    window.setTimeout(() => setReactToast(null), 3200);
  };

  useEffect(() => {
    adminApi.setOnUnauthorized(() => {
      localStorage.removeItem('polar_admin_session');
      setSession(null);
      setReactToast({ msg: '登录凭证已失效，已安全返回登录页', err: true });
      window.setTimeout(() => setReactToast(null), 3500);
    });
  }, []);

  const refreshLiveBackend = async () => {
    const summary = await fetchLiveBackendSummary();
    setLiveSummary(summary);
  };

  // Boot exact 27-page prototype DOM + 7,688-line visualization engine once authenticated
  useEffect(() => {
    if (!session) return;
    let cancelled = false;
    setEngineReady(false);

    (async () => {
      try {
        const [pagesRes] = await Promise.all([
          fetch('/prototype/admin-pages.html'),
          loadAdminEngineScript(),
        ]);
        if (cancelled) return;
        const html = await pagesRes.text();
        if (cancelled || !mainRef.current) return;

        mainRef.current.innerHTML = html;
        window.__polarAdminBoot?.({
          initialPage: 'dashboard',
          roleLabel: `${session.roleName || session.principal.displayName} [${session.principal.dataScope}]`,
        });
        bindPrototypeBackendMirror(() => summaryRef.current, () => {
          void refreshLiveBackend();
        });
        setEngineReady(true);
        void refreshLiveBackend();
      } catch (err) {
        if (!cancelled) {
          notify(`原型引擎加载失败：${(err as Error).message}`, true);
        }
      }
    })();

    const onPageChanged = (ev: Event) => {
      const detail = (ev as CustomEvent<string>).detail;
      if (detail) setCurrentPage(detail);
    };
    window.addEventListener('polar:admin:page', onPageChanged);

    return () => {
      cancelled = true;
      window.removeEventListener('polar:admin:page', onPageChanged);
      if (window.__polarAdminClockTimer) {
        clearInterval(window.__polarAdminClockTimer);
        window.__polarAdminClockTimer = null;
      }
    };
  }, [session]);

  // Live SSE event stream from Spring Boot backend
  useEffect(() => {
    if (!session) return;
    const es = new EventSource(`${adminApi.baseUrl}/api/v1/stream/admin/events`);
    es.addEventListener('CONNECTED', () => setSseOnline(true));
    es.addEventListener('TELEMETRY_UPDATED', () => void refreshLiveBackend());
    es.addEventListener('ALARM_TRIGGERED', (ev) => {
      try {
        const d = JSON.parse((ev as MessageEvent).data);
        notify(`实时告警：${d.vehicleSn} · ${d.type}`);
      } catch { /* ignore */ }
      void refreshLiveBackend();
    });
    es.addEventListener('COMMAND_ACK', () => void refreshLiveBackend());
    es.onerror = () => setSseOnline(false);
    return () => es.close();
  }, [session]);

  const openSimulator = async () => {
    try {
      const list = await adminApi.get<VehicleItem[]>('/api/v1/admin/vehicles');
      setSimVehicles(list);
      setShowSim(true);
    } catch (err) {
      notify((err as Error).message, true);
    }
  };

  const handleGlobalSearch = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== 'Enter') return;
    const kw = searchText.trim();
    window.__polarAdminGoto?.('vehicle');
    if (kw) {
      const input = document.querySelector<HTMLInputElement>('#page-vehicle input.ipt');
      if (input) {
        input.value = kw;
        input.dispatchEvent(new Event('input', { bubbles: true }));
      }
      notify(`已跳转至车辆档案并检索：${kw}`);
    }
  };

  const logout = () => {
    adminApi.setToken(null, null);
    localStorage.removeItem('polar_admin_session');
    setSession(null);
  };

  if (!session) {
    return (
      <>
        <LoginPage onLogin={setSession} />
        {reactToast && <div className={`toast on ${reactToast.err ? 'err' : ''}`}>{reactToast.msg}</div>}
      </>
    );
  }

  return (
    <div className="app" data-current-page={currentPage}>
      {/* ==================== 顶栏（100% 对齐 admin-platform.html + 实时联调操作） ==================== */}
      <div className="topbar">
        <div className="brand">
          <div className="logo">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2">
              <path d="M13 2 4 14h6l-1 8 9-12h-6l1-8z" />
            </svg>
          </div>
          <div>
            <b>物联网行业 PolarDynamics</b>
            <span>智能网联云平台 · 管理端</span>
          </div>
        </div>

        <span className="env-badge">生产环境</span>
        <span className="sync-pill" title="已连接 Spring Boot + PostgreSQL 真实后端与 SSE 推送">
          <span className="live-dot" />
          {liveSummary.connected
            ? `真库在线 ${liveSummary.onlineCount}/${liveSummary.vehicleCount} · ${sseOnline ? 'SSE' : 'HTTP'}`
            : 'Mock 闭环就绪'}
        </span>

        <div className="top-search">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="7" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          <input
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            onKeyDown={handleGlobalSearch}
            placeholder="搜索 车辆SN / VIN / 用户手机号 / 工单号，回车跳转"
          />
          <span style={{ fontSize: 11, border: '1px solid var(--line)', borderRadius: 4, padding: '0 5px' }}>Enter</span>
        </div>

        <div className="top-right">
          <button className="btn btn-green btn-sm" onClick={openSimulator} title="向真实后端 POST /api/v1/iot/telemetry 上报模拟遥测">
            <Activity size={13} /> 模拟设备上报
          </button>
          <button
            className="btn btn-sm"
            onClick={() => {
              void refreshLiveBackend();
              notify('已同步最新实时云端数据');
            }}
            title="刷新实时连接数据"
          >
            <RefreshCw size={13} />
          </button>
          <span className="top-time" id="topTime">2026-12-16 11:35:00</span>
          <div className="icon-btn" title="告警通知" onClick={() => window.__polarAdminGoto?.('alarm')}>
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0" />
            </svg>
            <i className="rd" />
          </div>
          <div className="avatar" title={`${session.principal.displayName} · ${session.orgName} [${session.principal.dataScope}]`}>
            <div className="a">{session.principal.displayName.slice(0, 1) || '管'}</div>
            <b>{session.roleName || '平台管理员'} · {session.principal.displayName}</b>
          </div>
          <button className="btn btn-sm" onClick={logout} title="退出登录">
            <LogOut size={13} />
          </button>
        </div>
      </div>

      {/* ==================== 主体（左侧 27 菜单由 admin-engine.js 精确渲染，右侧 27 页完整挂载） ==================== */}
      <div className="body" style={{ position: 'relative' }}>
        <div className="sidebar" id="sidebar" />
        <div className="main" id="main" ref={mainRef} />
        {!engineReady && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              left: 216,
              background: 'rgba(238,242,247,.88)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#64748b',
              fontSize: 14,
              zIndex: 10,
            }}
          >
            正在加载物联网行业 27 模块工业级控制台...
          </div>
        )}
      </div>

      {/* ==================== 原型车辆详情抽屉 ==================== */}
      <div className="drawer-mask" id="drawerMask" onClick={() => window.__polarAdminCloseDrawer?.()} />
      <div className="drawer" id="vehDrawer">
        <div className="dh">
          <b>车辆详情</b>
          <span className="mono" id="drawerSn" style={{ marginLeft: 10, color: 'var(--faint)', fontSize: 12 }} />
          <span className="x" onClick={() => window.__polarAdminCloseDrawer?.()}>×</span>
        </div>
        <div className="db" id="drawerBody" />
      </div>

      {/* ==================== T-Box 真实遥测模拟器弹窗 ==================== */}
      {showSim && (
        <SimulatorModal
          vehicles={simVehicles}
          onClose={() => setShowSim(false)}
          onSuccess={(m) => {
            notify(m);
            void refreshLiveBackend();
          }}
        />
      )}

      {/* ==================== 原型 Toast + React 错误 Toast ==================== */}
      <div className="toast" id="toast" />
      {reactToast && <div className={`toast on ${reactToast.err ? 'err' : ''}`}>{reactToast.msg}</div>}
    </div>
  );
}
