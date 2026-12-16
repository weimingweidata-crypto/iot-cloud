import React, { useState } from 'react';
import { adminApi } from '../api';

export interface AdminSession {
  accessToken: string;
  refreshToken?: string;
  principal: {
    principalId: string;
    username: string;
    displayName: string;
    roleCode: string;
    orgId: string;
    storeId: string | null;
    dataScope: string;
  };
  roleName: string;
  orgName: string;
}

export function LoginPage({ onLogin }: { onLogin: (s: AdminSession) => void }) {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('Polar@2026');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await adminApi.post<AdminSession>('/api/v1/admin/auth/login', { username, password });
      adminApi.setToken(data.accessToken, data.refreshToken ?? null);
      localStorage.setItem('polar_admin_session', JSON.stringify(data));
      onLogin(data);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0b1220 0%, #12305e 55%, #0d5b46 100%)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20,
    }}>
      <div style={{ width: 420, background: '#fff', borderRadius: 16, padding: '32px 30px', boxShadow: '0 24px 60px rgba(0,0,0,.35)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
          <div className="brand-logo" style={{ width: 44, height: 44, fontSize: 18 }}>⚡</div>
          <div>
            <h1 style={{ fontSize: 20, color: '#0f172a' }}>物联网行业 PolarDynamics</h1>
            <div style={{ fontSize: 12, color: '#64748b' }}>电动车智能网联云平台 · 管理后台（27 全模块）</div>
          </div>
        </div>

        <form onSubmit={submit}>
          <div className="form-row">
            <label>管理账号</label>
            <input className="ipt" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="请输入账号" />
          </div>
          <div className="form-row">
            <label>登录密码</label>
            <input className="ipt" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="请输入密码" />
          </div>
          {error && <div style={{ color: '#dc2626', fontSize: 12, marginBottom: 10 }}>{error}</div>}
          <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '10px 14px', fontSize: 13.5 }} disabled={loading}>
            {loading ? '正在验证身份...' : '登录管理控制台'}
          </button>
        </form>

        <div style={{ marginTop: 18, paddingTop: 14, borderTop: '1px dashed #e2e8f0' }}>
          <div style={{ fontSize: 11.5, color: '#64748b', marginBottom: 8 }}>快捷切换测试角色（默认密码 <code className="mono">Polar@2026</code> · 支持无感续签）：</div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-sm" onClick={() => { setUsername('admin'); setPassword('Polar@2026'); }}>平台管理员（全国域）</button>
            <button type="button" className="btn btn-sm" onClick={() => { setUsername('store.xz'); setPassword('Polar@2026'); }}>莘庄店长（门店隔离域）</button>
            <button type="button" className="btn btn-sm" onClick={() => { setUsername('zhang.m'); setPassword('Polar@2026'); }}>客服坐席</button>
          </div>
        </div>
      </div>
    </div>
  );
}
