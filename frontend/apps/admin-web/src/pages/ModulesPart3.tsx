import React, { useEffect, useState } from 'react';
import type { ServiceStoreItem, ServiceTicketItem } from '@polar/shared-api';
import { adminApi, formatTime, STATUS_BADGE } from '../api';
import { HBarList } from '../components/VisualWidgets';

export function TicketView({ refreshTick, notify }: { refreshTick: number; notify: (msg: string, isErr?: boolean) => void }) {
  const [mainTab, setMainTab] = useState<'list' | 'sla'>('list');
  const [status, setStatus] = useState('ALL');
  const [tickets, setTickets] = useState<ServiceTicketItem[]>([]);
  const [stores, setStores] = useState<ServiceStoreItem[]>([]);

  const load = () => {
    const q = status === 'ALL' ? '' : `?status=${status}`;
    adminApi.get<ServiceTicketItem[]>(`/api/v1/admin/tickets${q}`).then(setTickets).catch(() => {});
  };

  useEffect(() => {
    load();
    adminApi.get<{ stores: ServiceStoreItem[] }>('/api/v1/admin/dealers/overview').then((d) => setStores(d.stores)).catch(() => {});
  }, [refreshTick, status]);

  const dispatch = async (t: ServiceTicketItem) => {
    try {
      await adminApi.post(`/api/v1/admin/tickets/${t.ticketId}/dispatch`, { storeId: t.storeId || stores[0]?.storeId || 'store_xz', engineerName: '钱工（高级技师）' });
      notify(`工单 ${t.ticketNo} 已派单并自动将车辆置为维修中`);
      load();
    } catch (err) { notify((err as Error).message, true); }
  };

  const qc = async (t: ServiceTicketItem) => {
    try {
      await adminApi.post(`/api/v1/admin/tickets/${t.ticketId}/qc`, { diagnosisNote: '故障排查与配件更换完成，提交质检' });
      notify(`工单 ${t.ticketNo} 已提交待质检`);
      load();
    } catch (err) { notify((err as Error).message, true); }
  };

  const close = async (t: ServiceTicketItem) => {
    try {
      await adminApi.post(`/api/v1/admin/tickets/${t.ticketId}/close`, { diagnosisNote: '质检通过，车辆恢复正常运营' });
      notify(`工单 ${t.ticketNo} 已闭环，车辆状态恢复为已激活`);
      load();
    } catch (err) { notify((err as Error).message, true); }
  };

  return (
    <div>
      <div className="page-head">
        <h2>售后工单闭环</h2>
        <span className="desc">完整状态机：待派单 → 维修中 → 待质检 → 已闭环 · 含门店 SLA 达成率监控</span>
      </div>

      <div className="tabs">
        <div className={`tab ${mainTab === 'list' ? 'on' : ''}`} onClick={() => setMainTab('list')}>全部工单 ({tickets.length})</div>
        <div className={`tab ${mainTab === 'sla' ? 'on' : ''}`} onClick={() => setMainTab('sla')}>SLA 监控</div>
      </div>

      {mainTab === 'list' && (
        <>
          <div style={{ display: 'flex', gap: 6, marginBottom: 12 }}>
            {[['ALL', '全部'], ['WAIT_DISPATCH', '待派单'], ['REPAIRING', '维修中'], ['WAIT_QC', '待质检'], ['CLOSED', '已闭环']].map(([k, lbl]) => (
              <button key={k} className={`btn btn-sm ${status === k ? 'btn-primary' : ''}`} onClick={() => setStatus(k)}>{lbl}</button>
            ))}
          </div>
          <div className="panel"><div className="pb nopad" style={{ overflowX: 'auto' }}>
            <table className="tbl">
              <thead><tr><th>工单号</th><th>类型</th><th>车辆 SN</th><th>故障/保养描述</th><th>服务网点 / 工程师</th><th>状态</th><th>评分</th><th>操作</th></tr></thead>
              <tbody>
                {tickets.map((t) => {
                  const st = STATUS_BADGE[t.status] || [t.status, 'b-gray'];
                  return (
                    <tr key={t.ticketId}>
                      <td className="mono"><b>{t.ticketNo}</b></td>
                      <td><span className="badge b-purple">{t.type}</span></td>
                      <td className="mono">{t.vehicleSn}</td>
                      <td><div>{t.description}</div>{t.diagnosisNote && <div style={{ fontSize: 11, color: '#64748b' }}>处理记录：{t.diagnosisNote}</div>}</td>
                      <td>{t.storeName || '—'} · {t.engineerName || '待指派'}</td>
                      <td><span className={`badge ${st[1]}`}>{st[0]}</span></td>
                      <td>{t.rating ? <b style={{ color: '#d97706' }}>{'★'.repeat(t.rating)} ({t.rating}.0)</b> : '—'}</td>
                      <td style={{ whiteSpace: 'nowrap' }}>
                        {t.status === 'WAIT_DISPATCH' && <span className="link" onClick={() => dispatch(t)}>派单</span>}
                        {t.status === 'REPAIRING' && <span className="link" onClick={() => qc(t)}>提交质检</span>}
                        {t.status === 'WAIT_QC' && <span className="link" onClick={() => close(t)}>质检通过闭环</span>}
                        {t.status === 'CLOSED' && <span style={{ color: '#94a3b8' }}>已闭环</span>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div></div>
        </>
      )}

      {mainTab === 'sla' && (
        <div className="grid-2">
          <div className="panel">
            <div className="ph"><b>授权门店服务评分与 SLA 达成率</b></div>
            <div className="pb">
              <HBarList items={stores.map((s) => ({ label: s.name, value: s.serviceScore * 20, text: `${(s.serviceScore * 20).toFixed(1)}% (评分 ${s.serviceScore})` }))} />
            </div>
          </div>
          <div className="panel">
            <div className="ph"><b>工单状态分布汇总</b></div>
            <div className="pb">
              <HBarList items={['WAIT_DISPATCH', 'REPAIRING', 'WAIT_QC', 'CLOSED'].map((st) => ({
                label: STATUS_BADGE[st]?.[0] || st,
                value: tickets.filter((t) => t.status === st).length,
                text: `${tickets.filter((t) => t.status === st).length} 单`,
              }))} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function DealerView({ refreshTick }: { refreshTick: number }) {
  const [data, setData] = useState<{ orgs: { orgId: string; parentOrgId: string | null; name: string; level: string; region: string }[]; stores: ServiceStoreItem[] }>({
    orgs: [], stores: [],
  });
  const [selectedOrg, setSelectedOrg] = useState<string>('ALL');

  useEffect(() => { adminApi.get<typeof data>('/api/v1/admin/dealers/overview').then(setData).catch(() => {}); }, [refreshTick]);
  const filteredStores = selectedOrg === 'ALL' ? data.stores : data.stores.filter((s) => s.orgId === selectedOrg);

  return (
    <div>
      <div className="page-head">
        <h2>经销商与门店体系</h2>
        <span className="desc">总部 → 大区 → 省代 → 门店多级渠道树 · 与数据权限域联动</span>
      </div>
      <div className="grid-map" style={{ gridTemplateColumns: '280px 1fr' }}>
        <div className="panel">
          <div className="ph"><b>渠道组织树</b></div>
          <div className="pb">
            <div className={`tab ${selectedOrg === 'ALL' ? 'on' : ''}`} style={{ marginBottom: 6 }} onClick={() => setSelectedOrg('ALL')}>全部组织节点</div>
            {data.orgs.map((o) => (
              <div key={o.orgId} onClick={() => setSelectedOrg(o.orgId)}
                style={{
                  padding: '7px 10px', borderRadius: 8, cursor: 'pointer', marginBottom: 3,
                  marginLeft: o.level === 'HQ' ? 0 : o.level === 'REGION' ? 12 : 24,
                  background: selectedOrg === o.orgId ? '#eff6ff' : 'transparent',
                  color: selectedOrg === o.orgId ? '#1d4ed8' : '#334155', fontWeight: o.level === 'HQ' ? 700 : 500,
                }}>
                {o.name} <span style={{ fontSize: 10.5, color: '#94a3b8' }}>({o.region})</span>
              </div>
            ))}
          </div>
        </div>
        <div className="panel">
          <div className="ph"><b>授权服务门店列表</b><span className="badge b-gray right">{filteredStores.length} 家</span></div>
          <div className="pb nopad">
            <table className="tbl">
              <thead><tr><th>门店编号</th><th>门店名称</th><th>等级</th><th>授权能力</th><th>地址</th><th>在库 / 本月激活</th><th>评分</th></tr></thead>
              <tbody>
                {filteredStores.map((s) => (
                  <tr key={s.storeId}><td className="mono">{s.storeCode}</td><td><b>{s.name}</b></td><td><span className={`badge ${s.level === '旗舰店' ? 'b-purple' : 'b-info'}`}>{s.level}</span></td><td>{s.authScope}</td><td>{s.address}</td><td>{s.stockCount} / <b>{s.monthlyActivations}</b></td><td><b style={{ color: '#16a34a' }}>{s.serviceScore.toFixed(2)}</b></td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

export function SystemView({ refreshTick }: { refreshTick: number }) {
  const [tab, setTab] = useState<'roles' | 'scope' | 'audit' | 'params'>('roles');
  const [data, setData] = useState<{
    roles: { roleCode: string; roleName: string; roleType: string; permissionSummary: string; dataScope: string; accountCount: number }[];
    accounts: { userId: string; username: string; displayName: string; roleName: string; orgName: string; dataScope: string; mfaEnabled: boolean; active: boolean; lastLoginAt: string }[];
    dataScopeRules: { name: string; roles: string; scope: string; masking: string }[];
    auditLogs: { auditId: string; occurredAt: string; operatorName: string; module: string; action: string; targetObject: string; success: boolean; highRisk: boolean; sourceIp: string }[];
  }>({ roles: [], accounts: [], dataScopeRules: [], auditLogs: [] });

  useEffect(() => { adminApi.get<typeof data>('/api/v1/admin/system/overview').then(setData).catch(() => {}); }, [refreshTick]);

  return (
    <div>
      <div className="page-head">
        <h2>系统设置 · RBAC 与安全审计</h2>
        <span className="desc">账号与角色 · 数据权限域 · 不可变操作审计 · 安全运行参数配置</span>
      </div>
      <div className="tabs">
        <div className={`tab ${tab === 'roles' ? 'on' : ''}`} onClick={() => setTab('roles')}>账号与角色</div>
        <div className={`tab ${tab === 'scope' ? 'on' : ''}`} onClick={() => setTab('scope')}>数据权限域</div>
        <div className={`tab ${tab === 'audit' ? 'on' : ''}`} onClick={() => setTab('audit')}>操作审计 ({data.auditLogs.length})</div>
        <div className={`tab ${tab === 'params' ? 'on' : ''}`} onClick={() => setTab('params')}>参数配置</div>
      </div>

      {tab === 'roles' && (
        <>
          <div className="panel"><div className="ph"><b>RBAC 角色权限矩阵</b></div><div className="pb nopad">
            <table className="tbl">
              <thead><tr><th>角色名称</th><th>编码</th><th>类型</th><th>数据域</th><th>关联账号</th><th>权限概要</th></tr></thead>
              <tbody>
                {data.roles.map((r) => (
                  <tr key={r.roleCode}><td><b>{r.roleName}</b></td><td className="mono">{r.roleCode}</td><td>{r.roleType}</td><td><span className="badge b-info">{r.dataScope}</span></td><td>{r.accountCount}</td><td>{r.permissionSummary}</td></tr>
                ))}
              </tbody>
            </table>
          </div></div>
          <div className="panel"><div className="ph"><b>后台账号列表</b></div><div className="pb nopad">
            <table className="tbl">
              <thead><tr><th>姓名</th><th>账号</th><th>角色</th><th>组织</th><th>数据域</th><th>MFA</th><th>最近登录</th></tr></thead>
              <tbody>
                {data.accounts.map((a) => (
                  <tr key={a.userId}><td><b>{a.displayName}</b></td><td className="mono">{a.username}</td><td>{a.roleName}</td><td>{a.orgName}</td><td><span className="badge b-info">{a.dataScope}</span></td><td><span className={`badge ${a.mfaEnabled ? 'b-green' : 'b-gray'}`}>{a.mfaEnabled ? '已开启' : '未开启'}</span></td><td className="mono">{formatTime(a.lastLoginAt)}</td></tr>
                ))}
              </tbody>
            </table>
          </div></div>
        </>
      )}

      {tab === 'scope' && (
        <div className="panel"><div className="pb nopad">
          <table className="tbl">
            <thead><tr><th>规则名称</th><th>适用角色</th><th>数据隔离范围</th><th>脱敏与合规策略</th></tr></thead>
            <tbody>
              {data.dataScopeRules.map((s) => (
                <tr key={s.name}><td><b>{s.name}</b></td><td>{s.roles}</td><td>{s.scope}</td><td>{s.masking}</td></tr>
              ))}
            </tbody>
          </table>
        </div></div>
      )}

      {tab === 'audit' && (
        <div className="panel"><div className="pb nopad">
          <table className="tbl">
            <thead><tr><th>时间</th><th>操作人</th><th>模块</th><th>动作</th><th>对象</th><th>结果</th><th>风险</th><th>来源 IP</th></tr></thead>
            <tbody>
              {data.auditLogs.map((l) => (
                <tr key={l.auditId}><td className="mono">{formatTime(l.occurredAt)}</td><td><b>{l.operatorName}</b></td><td>{l.module}</td><td>{l.action}</td><td className="mono">{l.targetObject}</td><td><span className={`badge ${l.success ? 'b-green' : 'b-danger'}`}>{l.success ? '成功' : '被拦截'}</span></td><td><span className={`badge ${l.highRisk ? 'b-danger' : 'b-gray'}`}>{l.highRisk ? '高危' : '一般'}</span></td><td className="mono">{l.sourceIp}</td></tr>
              ))}
            </tbody>
          </table>
        </div></div>
      )}

      {tab === 'params' && (
        <div className="panel"><div className="ph"><b>工业级平台运行与安全治理参数</b><span className="badge b-green right">环境变量注入生效</span></div><div className="pb nopad">
          <table className="tbl">
            <thead><tr><th>参数键</th><th>当前生效值</th><th>说明与治理策略</th></tr></thead>
            <tbody>
              <tr><td className="mono">polar.jwt.access-ttl-seconds</td><td><b>86400s (24h)</b></td><td>Access Token 有效期，过期自动通过 Refresh Token (30d) 无感续签</td></tr>
              <tr><td className="mono">polar.security.prod-secret-guard</td><td><span className="badge b-green">ENABLED</span></td><td>生产 Profile 强制校验 JWT_SECRET 环境变量 ≥32 字符，禁止默认开发密钥</td></tr>
              <tr><td className="mono">polar.telemetry.offline-threshold</td><td><b>10 分钟</b></td><td>超 10 分钟无 T-Box 心跳自动判定 OFFLINE 并拦截常规控车</td></tr>
              <tr><td className="mono">polar.ota.min-soc-percent</td><td><b>30%</b></td><td>OTA 组合规约强拦截：SM2 签名 + SOC ≥ 30% + 静止 + 基线匹配</td></tr>
              <tr><td className="mono">polar.ratelimit.per-ip-minute</td><td><b>600 req/min</b></td><td>API 滑动窗口限流 + 安全响应头 (nosniff / SAMEORIGIN)</td></tr>
              <tr><td className="mono">polar.plugin.alarm-rules</td><td><b>7 条（含低温 SPI 插件）</b></td><td>开放封闭插件管道，新增 AlarmDetectionRule Bean 自动注册</td></tr>
            </tbody>
          </table>
        </div></div>
      )}
    </div>
  );
}
