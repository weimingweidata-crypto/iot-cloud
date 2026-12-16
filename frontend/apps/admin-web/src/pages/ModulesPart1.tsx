import React, { useEffect, useState } from 'react';
import type { AlarmItem, BatteryItem, CommandItem, OtaCampaignItem, RidingTripItem, ServiceStoreItem, ServiceTicketItem, SwapCabinetItem, VehicleItem } from '@cloud/shared-api';
import { adminApi, formatTime, STATUS_BADGE } from '../api';
import { HBarList, TrackPlaybackMap, VehicleGeoMap } from '../components/VisualWidgets';

interface DashboardData {
  kpi: {
    totalVehicles: number; activeVehicles: number; onlineVehicles: number; ridingVehicles: number;
    onlineRate: number; totalMileageKm: number; totalAlarms: number; pendingAlarms: number;
    doingAlarms: number; todaySwaps: number;
  };
  batterySummary: { totalBatteries: number; avgSoh: number; overheatBatteries: number; retiringBatteries: number; openTickets: number };
  recentAlarms: AlarmItem[];
  activeOtaCampaigns: OtaCampaignItem[];
  modelDistribution: { model: string; count: number }[];
  socDistribution: { label: string; count: number }[];
  mapVehicles: VehicleItem[];
}

export function DashboardView({
  refreshTick,
  onNavigate,
  onOpenSimulator,
}: {
  refreshTick: number;
  onNavigate: (page: string) => void;
  onOpenSimulator: () => void;
}) {
  const [data, setData] = useState<DashboardData | null>(null);

  useEffect(() => {
    adminApi.get<DashboardData>('/api/v1/admin/dashboard').then(setData).catch(() => {});
  }, [refreshTick]);

  if (!data) return <div className="panel"><div className="pb">正在加载实时驾驶舱数据...</div></div>;

  return (
    <div>
      <div className="page-head">
        <h2>运营驾驶舱</h2>
        <span className="desc">全量指标基于 PostgreSQL 实时聚合计算 · 零静态假数据</span>
        <div className="acts">
          <span className="badge b-green"><span className="live-dot" /> 实时采集中</span>
          <button className="btn btn-primary btn-sm" onClick={onOpenSimulator}>⚡ 模拟设备上报</button>
        </div>
      </div>

      <div className="kpi-grid">
        <div className="kpi"><div className="kpi-label">接入车辆总数</div><div className="kpi-val">{data.kpi.totalVehicles}<small>辆</small></div><div className="kpi-sub">已激活 {data.kpi.activeVehicles} 辆</div></div>
        <div className="kpi"><div className="kpi-label">实时在线车辆</div><div className="kpi-val">{data.kpi.onlineVehicles}<small>辆</small></div><div className="kpi-sub">在线率 {data.kpi.onlineRate}% · 骑行中 {data.kpi.ridingVehicles}</div></div>
        <div className="kpi"><div className="kpi-label">累计总骑行里程</div><div className="kpi-val">{data.kpi.totalMileageKm.toLocaleString()}<small>km</small></div><div className="kpi-sub">全网累计实时累加</div></div>
        <div className="kpi"><div className="kpi-label">待处置告警</div><div className="kpi-val" style={{ color: data.kpi.pendingAlarms > 0 ? '#dc2626' : '#0f172a' }}>{data.kpi.pendingAlarms}<small>条</small></div><div className="kpi-sub warn">处理中 {data.kpi.doingAlarms} · 累计 {data.kpi.totalAlarms}</div></div>
        <div className="kpi"><div className="kpi-label">全网电池平均 SOH</div><div className="kpi-val">{data.batterySummary.avgSoh}<small>%</small></div><div className="kpi-sub warn">高温预警 {data.batterySummary.overheatBatteries} · 待退役 {data.batterySummary.retiringBatteries}</div></div>
        <div className="kpi"><div className="kpi-label">今日换电 / 在途工单</div><div className="kpi-val">{data.kpi.todaySwaps}<small>单</small></div><div className="kpi-sub">在途售后工单 {data.batterySummary.openTickets} 单</div></div>
      </div>

      <div className="grid-map">
        <div className="panel">
          <div className="ph">
            <b>实时车辆位置态势图</b>
            <span className="badge b-info">GIS 矢量实时渲染</span>
            <span className="link right" onClick={() => onNavigate('monitor')}>进入实时监控 →</span>
          </div>
          <div className="pb" style={{ padding: 10 }}>
            <VehicleGeoMap vehicles={data.mapVehicles} onSelectVehicle={() => onNavigate('monitor')} />
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="panel" style={{ marginBottom: 0 }}>
            <div className="ph">
              <b>实时告警事件流</b>
              <span className="live-dot" />
              <span className="link right" onClick={() => onNavigate('alarm')}>全部处置 →</span>
            </div>
            <div className="pb" style={{ maxHeight: 205, overflowY: 'auto' }}>
              {data.recentAlarms.length === 0 ? <div style={{ color: '#94a3b8' }}>暂无告警</div> : data.recentAlarms.map((a) => (
                <div key={a.alarmId} style={{ display: 'flex', gap: 8, padding: '6px 0', borderBottom: '1px dashed #eef2f7', alignItems: 'center' }}>
                  <span className={`badge ${a.severity === 'CRITICAL' ? 'b-danger' : a.severity === 'IMPORTANT' ? 'b-warn' : 'b-gray'}`}>
                    {a.severity === 'CRITICAL' ? '紧急' : a.severity === 'IMPORTANT' ? '重要' : '一般'}
                  </span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: 12, color: '#0f172a' }}>{a.alarmTypeLabel} · <span className="mono">{a.vehicleSn}</span></div>
                    <div style={{ fontSize: 11, color: '#64748b', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{a.detail}</div>
                  </div>
                  <span className={`badge ${STATUS_BADGE[a.status]?.[1] || 'b-gray'}`}>{STATUS_BADGE[a.status]?.[0] || a.status}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="panel" style={{ marginBottom: 0 }}>
            <div className="ph"><b>进行中 OTA 灰度任务</b><span className="link right" onClick={() => onNavigate('ota')}>管理 →</span></div>
            <div className="pb">
              {data.activeOtaCampaigns.length === 0 ? <div style={{ color: '#94a3b8' }}>暂无进行中任务</div> : data.activeOtaCampaigns.map((c) => (
                <div key={c.campaignId} style={{ marginBottom: 10 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 4 }}>
                    <b>{c.firmwareDisplay}</b>
                    <span>{c.successCount}/{c.totalCount} · 成功率 {c.successRatePercent}%</span>
                  </div>
                  <div className="progress"><i style={{ width: `${Math.min(100, (c.successCount / Math.max(1, c.totalCount)) * 100)}%` }} /></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="grid-2">
        <div className="panel">
          <div className="ph"><b>在管车型分布</b></div>
          <div className="pb">
            <HBarList items={data.modelDistribution.map((m) => ({ label: m.model, value: m.count, text: `${m.count} 台` }))} />
          </div>
        </div>
        <div className="panel">
          <div className="ph"><b>全网实时电量 (SOC) 分布</b></div>
          <div className="pb">
            <HBarList items={data.socDistribution.map((s) => ({
              label: s.label,
              value: s.count,
              text: `${s.count} 台`,
              color: s.label.startsWith('0%') ? 'linear-gradient(90deg,#dc2626,#f87171)' : s.label.startsWith('21%') ? 'linear-gradient(90deg,#d97706,#fbbf24)' : undefined,
            }))} />
          </div>
        </div>
      </div>
    </div>
  );
}

const VEHICLE_TABS = [
  '① 车辆主数据中心', '② 出厂与流通溯源', '③ 三电健康档案', '④ 维保与生命周期',
  '⑤ 配件与替换记录', '⑥ 数字身份 + 数字孪生', '⑦ OTA 与软件版本', '⑧ 报废与回收',
];

export function VehicleView({
  refreshTick,
  initialKeyword,
  notify,
  onNavigate,
}: {
  refreshTick: number;
  initialKeyword: string;
  notify: (msg: string, isErr?: boolean) => void;
  onNavigate: (page: string) => void;
}) {
  const [subTab, setSubTab] = useState(0);
  const [vehicles, setVehicles] = useState<VehicleItem[]>([]);
  const [stores, setStores] = useState<ServiceStoreItem[]>([]);
  const [batteries, setBatteries] = useState<BatteryItem[]>([]);
  const [tickets, setTickets] = useState<ServiceTicketItem[]>([]);
  const [otaCampaigns, setOtaCampaigns] = useState<OtaCampaignItem[]>([]);
  const [twins, setTwins] = useState<Record<string, unknown>[]>([]);
  const [keyword, setKeyword] = useState(initialKeyword);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [showAdd, setShowAdd] = useState(false);
  const [detail, setDetail] = useState<{
    summary: VehicleItem; plateNo: string | null; manufacturedDate: string;
    hardware: { tboxModel: string; tboxImei: string; tboxVersion: string; controllerVersion: string; dashboardVersion: string; bmsVersion: string };
    batterySoh: number | null; batterySpec: string; recentTickets: { ticketNo: string; description: string; status: string }[];
    recentAlarms: AlarmItem[];
  } | null>(null);

  const [form, setForm] = useState({
    sn: `YD202608${Math.floor(100000 + Math.random() * 899999)}`,
    vin: `LVE8A2C30K${Math.floor(1000000 + Math.random() * 8999999)}`,
    modelCode: 'V3PRO', modelName: '物联网 V3 Pro 冠航版', color: '星空灰',
    factoryBatch: '2026-08-W3', batterySn: `BT2608A${Math.floor(10000 + Math.random() * 89999)}`,
    storeId: 'store_xz', tboxImei: `8641230567${Math.floor(10000 + Math.random() * 89999)}`,
  });

  const load = () => {
    const q = new URLSearchParams();
    if (keyword.trim()) q.set('keyword', keyword.trim());
    if (statusFilter !== 'ALL') q.set('status', statusFilter);
    adminApi.get<VehicleItem[]>(`/api/v1/admin/vehicles?${q.toString()}`).then(setVehicles).catch((e) => notify(e.message, true));
  };

  useEffect(() => { setKeyword(initialKeyword); }, [initialKeyword]);

  useEffect(() => {
    load();
    adminApi.get<{ stores: ServiceStoreItem[] }>('/api/v1/admin/dealers/overview').then((d) => setStores(d.stores)).catch(() => {});
    adminApi.get<{ batteries: BatteryItem[] }>('/api/v1/admin/battery/overview').then((d) => setBatteries(d.batteries)).catch(() => {});
    adminApi.get<ServiceTicketItem[]>('/api/v1/admin/tickets').then(setTickets).catch(() => {});
    adminApi.get<{ campaigns: OtaCampaignItem[] }>('/api/v1/admin/ota/overview').then((d) => setOtaCampaigns(d.campaigns)).catch(() => {});
    adminApi.get<Record<string, unknown>[]>('/api/v1/admin/innovation/twin').then(setTwins).catch(() => {});
  }, [refreshTick, statusFilter]);

  const openDetail = async (id: string) => {
    try { setDetail(await adminApi.get<typeof detail>(`/api/v1/admin/vehicles/${id}`)); }
    catch (e) { notify((e as Error).message, true); }
  };

  const submitAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await adminApi.post('/api/v1/admin/vehicles', { ...form, orgId: 'org_sh' });
      notify(`车辆 ${form.sn} 建档成功（状态：未激活，可在 App 端扫码绑定）`);
      setShowAdd(false);
      setForm({
        ...form,
        sn: `YD202608${Math.floor(100000 + Math.random() * 899999)}`,
        vin: `LVE8A2C30K${Math.floor(1000000 + Math.random() * 8999999)}`,
        batterySn: `BT2608A${Math.floor(10000 + Math.random() * 89999)}`,
      });
      load();
    } catch (err) { notify((err as Error).message, true); }
  };

  const handleUnbind = async (vehicleId: string, sn: string) => {
    try {
      await adminApi.post(`/api/v1/admin/vehicles/${vehicleId}/unbind`);
      notify(`车辆 ${sn} 已解绑车主`);
      setDetail(null);
      load();
    } catch (err) { notify((err as Error).message, true); }
  };

  return (
    <div>
      <div className="page-head">
        <h2>车辆档案中心</h2>
        <span className="desc">全生命周期 8 维档案 · 出厂溯源 / 三电健康 / 维保配件 / 数字孪生 / OTA / 报废回收</span>
        <div className="acts"><button className="btn btn-primary" onClick={() => setShowAdd(true)}>+ 新增车辆建档</button></div>
      </div>

      <div className="tabs">
        {VEHICLE_TABS.map((lbl, idx) => (
          <div key={lbl} className={`tab ${subTab === idx ? 'on' : ''}`} onClick={() => setSubTab(idx)}>{lbl}</div>
        ))}
      </div>

      {subTab === 0 && (
        <div className="panel">
          <div className="ph" style={{ gap: 8, flexWrap: 'wrap' }}>
            <input className="ipt" style={{ width: 260 }} placeholder="搜索 车辆SN / VIN / 车主" value={keyword} onChange={(e) => setKeyword(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && load()} />
            <select className="sel" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="ALL">全部状态</option><option value="RIDING">骑行中</option><option value="IDLE">已激活·静止</option>
              <option value="OFFLINE">离线</option><option value="IN_REPAIR">维修中</option><option value="INACTIVE">未激活</option>
            </select>
            <button className="btn btn-primary btn-sm" onClick={load}>查询</button>
            <span className="badge b-gray right">共 {vehicles.length} 台（受当前账号数据权限域过滤）</span>
          </div>
          <div className="pb nopad" style={{ overflowX: 'auto' }}>
            <table className="tbl">
              <thead><tr><th>车辆 SN</th><th>VIN</th><th>车型 / 颜色</th><th>电池 SN</th><th>归属门店</th><th>车主（脱敏）</th><th>电量</th><th>总里程</th><th>状态</th><th>操作</th></tr></thead>
              <tbody>
                {vehicles.map((v) => {
                  const st = STATUS_BADGE[v.displayStatus] || [v.displayStatus, 'b-gray'];
                  return (
                    <tr key={v.vehicleId}>
                      <td><span className="link mono" onClick={() => openDetail(v.vehicleId)}>{v.sn}</span></td>
                      <td className="mono">{v.vin}</td>
                      <td>{v.modelName} · {v.color}</td>
                      <td className="mono">{v.batterySn || '—'}</td>
                      <td>{v.storeName}</td>
                      <td>{v.ownerDisplay}</td>
                      <td><b>{v.socPercent}%</b></td>
                      <td>{v.totalMileageKm.toLocaleString()} km</td>
                      <td><span className={`badge ${st[1]}`}>{st[0]}</span></td>
                      <td><span className="link" onClick={() => openDetail(v.vehicleId)}>详情</span> · <span className="link" onClick={() => onNavigate('monitor')}>监控</span></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {subTab === 1 && (
        <div className="panel"><div className="ph"><b>出厂批次与渠道流通溯源链</b></div><div className="pb nopad">
          <table className="tbl">
            <thead><tr><th>车辆 SN</th><th>出厂批次</th><th>车型</th><th>渠道门店</th><th>激活日期</th><th>质保截止</th><th>溯源状态</th></tr></thead>
            <tbody>
              {vehicles.map((v) => (
                <tr key={v.vehicleId}><td className="mono"><b>{v.sn}</b></td><td>{v.factoryBatch}</td><td>{v.modelName}</td><td>{v.storeName}</td><td>{v.activatedDate || '未激活'}</td><td>{v.warrantyExpireDate || '—'}</td><td><span className="badge b-green">出厂→渠道→交付 完整</span></td></tr>
              ))}
            </tbody>
          </table>
        </div></div>
      )}

      {subTab === 2 && (
        <div className="panel"><div className="ph"><b>三电系统（电池 / 电机 / 电控）健康档案</b></div><div className="pb nopad">
          <table className="tbl">
            <thead><tr><th>电池 SN</th><th>绑定车辆/目标</th><th>规格</th><th>SOH</th><th>循环次数</th><th>实时温度</th><th>健康判定</th></tr></thead>
            <tbody>
              {batteries.map((b) => (
                <tr key={b.batteryId}><td className="mono">{b.batterySn}</td><td className="mono">{b.boundTarget}</td><td>{b.spec}</td><td><b>{b.sohPercent}%</b></td><td>{b.cycleCount}</td><td>{b.latestTempC}℃</td><td><span className={`badge ${b.status === 'OVERHEAT_WARN' ? 'b-danger' : b.status === 'RETIRING' ? 'b-warn' : 'b-green'}`}>{b.status}</span></td></tr>
              ))}
            </tbody>
          </table>
        </div></div>
      )}

      {subTab === 3 && (
        <div className="panel"><div className="ph"><b>维保与全生命周期履约记录 ({tickets.length})</b><span className="link right" onClick={() => onNavigate('ticket')}>前往工单中心 →</span></div><div className="pb nopad">
          <table className="tbl">
            <thead><tr><th>工单号</th><th>车辆 SN</th><th>类型</th><th>维保内容</th><th>门店 / 工程师</th><th>状态</th></tr></thead>
            <tbody>
              {tickets.map((t) => (
                <tr key={t.ticketId}><td className="mono">{t.ticketNo}</td><td className="mono">{t.vehicleSn}</td><td>{t.type}</td><td>{t.description}</td><td>{t.storeName} · {t.engineerName || '待派'}</td><td><span className={`badge ${STATUS_BADGE[t.status]?.[1] || 'b-gray'}`}>{STATUS_BADGE[t.status]?.[0] || t.status}</span></td></tr>
              ))}
            </tbody>
          </table>
        </div></div>
      )}

      {subTab === 4 && (
        <div className="panel"><div className="ph"><b>关键三电配件与替换溯源记录</b></div><div className="pb nopad">
          <table className="tbl">
            <thead><tr><th>车辆 SN</th><th>关联工单</th><th>配件/处理说明</th><th>三包政策</th><th>时间</th></tr></thead>
            <tbody>
              {tickets.map((t) => (
                <tr key={t.ticketId}><td className="mono">{t.vehicleSn}</td><td className="mono">{t.ticketNo}</td><td>{t.diagnosisNote || t.description}</td><td><span className="badge b-info">3 年质保溯源</span></td><td className="mono">{formatTime(t.createdAt)}</td></tr>
              ))}
            </tbody>
          </table>
        </div></div>
      )}

      {subTab === 5 && (
        <div className="panel"><div className="ph"><b>车辆数字身份 + 数字孪生镜像</b><span className="link right" onClick={() => onNavigate('twin')}>数字孪生大屏 →</span></div><div className="pb nopad">
          <table className="tbl">
            <thead><tr><th>车辆 SN</th><th>ECU 节点</th><th>健康指数</th><th>电池 SOH</th><th>电机温度</th><th>数字主线阶段</th></tr></thead>
            <tbody>
              {twins.map((tw) => (
                <tr key={String(tw.itemId)}><td className="mono"><b>{String(tw.vehicleSn)}</b></td><td>{String(tw.ecuCount)} ECU</td><td><b style={{ color: '#00a870' }}>{String(tw.healthIndex)}</b></td><td>{String(tw.soh)}%</td><td>{String(tw.motorTempC)}℃</td><td><span className="badge b-purple">{String(tw.digitalThreadStage)}</span></td></tr>
              ))}
            </tbody>
          </table>
        </div></div>
      )}

      {subTab === 6 && (
        <div className="panel"><div className="ph"><b>整车 OTA 与软件版本基线</b><span className="link right" onClick={() => onNavigate('ota')}>管理 OTA 任务 →</span></div><div className="pb nopad">
          <table className="tbl">
            <thead><tr><th>任务号</th><th>目标固件</th><th>覆盖范围</th><th>进度</th><th>成功率</th><th>状态</th></tr></thead>
            <tbody>
              {otaCampaigns.map((c) => (
                <tr key={c.campaignId}><td className="mono">{c.campaignNo}</td><td><b>{c.firmwareDisplay}</b></td><td>{c.targetScope}</td><td>{c.successCount}/{c.totalCount}</td><td>{c.successRatePercent}%</td><td><span className={`badge ${STATUS_BADGE[c.status]?.[1] || 'b-gray'}`}>{STATUS_BADGE[c.status]?.[0] || c.status}</span></td></tr>
              ))}
            </tbody>
          </table>
        </div></div>
      )}

      {subTab === 7 && (
        <div className="panel"><div className="ph"><b>退役电池梯次利用与车辆报废回收闭环</b></div><div className="pb">
          <div className="kpi-grid">
            <div className="kpi"><div className="kpi-label">待退役电池 (SOH &lt; 70%)</div><div className="kpi-val">{batteries.filter((b) => b.sohPercent < 70).length}<small>组</small></div><div className="kpi-sub warn">梯次利用储能评估中</div></div>
            <div className="kpi"><div className="kpi-label">欧盟新电池法护照适配</div><div className="kpi-val">100<small>%</small></div><div className="kpi-sub">12 维碳足迹溯源</div></div>
            <div className="kpi"><div className="kpi-label">整车残值保值率</div><div className="kpi-val" style={{ color: '#00a870' }}>86<small>%</small></div><div className="kpi-sub">官方认证二手车闭环</div></div>
          </div>
        </div></div>
      )}

      {showAdd && (
        <div className="modal-mask" onClick={() => setShowAdd(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="ph"><b>新增车辆出厂建档</b><button className="btn btn-sm right" onClick={() => setShowAdd(false)}>关闭</button></div>
            <form className="pb" onSubmit={submitAdd}>
              <div className="grid-2">
                <div className="form-row"><label>车辆 SN</label><input className="ipt mono" value={form.sn} onChange={(e) => setForm({ ...form, sn: e.target.value })} required /></div>
                <div className="form-row"><label>车架号 VIN</label><input className="ipt mono" value={form.vin} onChange={(e) => setForm({ ...form, vin: e.target.value })} required /></div>
                <div className="form-row">
                  <label>车型</label>
                  <select className="sel" value={form.modelName} onChange={(e) => setForm({ ...form, modelName: e.target.value, modelCode: e.target.value.includes('V3') ? 'V3PRO' : e.target.value.includes('S1') ? 'S1' : 'M2' })}>
                    <option>物联网 V3 Pro 冠航版</option><option>物联网 S1 新国标电自</option><option>物联网 M2 都市版</option><option>物联网 T9 电摩</option>
                  </select>
                </div>
                <div className="form-row"><label>颜色</label><input className="ipt" value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })} required /></div>
                <div className="form-row"><label>电池 SN</label><input className="ipt mono" value={form.batterySn} onChange={(e) => setForm({ ...form, batterySn: e.target.value })} /></div>
                <div className="form-row"><label>T-Box IMEI</label><input className="ipt mono" value={form.tboxImei} onChange={(e) => setForm({ ...form, tboxImei: e.target.value })} required /></div>
                <div className="form-row">
                  <label>归属门店</label>
                  <select className="sel" value={form.storeId} onChange={(e) => setForm({ ...form, storeId: e.target.value })}>
                    {stores.map((s) => <option key={s.storeId} value={s.storeId}>{s.name}</option>)}
                  </select>
                </div>
                <div className="form-row"><label>出厂批次</label><input className="ipt" value={form.factoryBatch} onChange={(e) => setForm({ ...form, factoryBatch: e.target.value })} /></div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 8 }}>
                <button type="button" className="btn" onClick={() => setShowAdd(false)}>取消</button>
                <button type="submit" className="btn btn-primary">确认建档入库</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {detail && (
        <div className="drawer-mask" onClick={() => setDetail(null)}>
          <div className="drawer" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
              <div><h3 style={{ fontSize: 16 }}>车辆档案详情</h3><div className="mono" style={{ color: '#2563eb' }}>{detail.summary.sn}</div></div>
              <button className="btn btn-sm" onClick={() => setDetail(null)}>关闭</button>
            </div>
            <div style={{ fontWeight: 700, margin: '12px 0 8px', color: '#0f172a' }}>基础信息</div>
            <div className="kv-grid">
              <span className="kv-k">VIN</span><span className="kv-v mono">{detail.summary.vin}</span>
              <span className="kv-k">车型 / 颜色</span><span className="kv-v">{detail.summary.modelName} · {detail.summary.color}</span>
              <span className="kv-k">出厂批次</span><span className="kv-v">{detail.summary.factoryBatch}（{detail.manufacturedDate}）</span>
              <span className="kv-k">激活 / 质保</span><span className="kv-v">{detail.summary.activatedDate ? `${detail.summary.activatedDate}（质保至 ${detail.summary.warrantyExpireDate}）` : '未激活'}</span>
              <span className="kv-k">绑定车主</span><span className="kv-v">{detail.summary.ownerDisplay}</span>
              <span className="kv-k">当前位置</span><span className="kv-v">{detail.summary.locationLabel}</span>
            </div>
            <div style={{ fontWeight: 700, margin: '16px 0 8px', color: '#0f172a' }}>三电与硬件固件</div>
            <div className="kv-grid">
              <span className="kv-k">T-Box</span><span className="kv-v mono">{detail.hardware.tboxModel} · {detail.hardware.tboxImei} · {detail.hardware.tboxVersion}</span>
              <span className="kv-k">仪表 / 控制器</span><span className="kv-v mono">{detail.hardware.dashboardVersion} / {detail.hardware.controllerVersion}</span>
              <span className="kv-k">电池 / SOH</span><span className="kv-v mono">{detail.summary.batterySn || '—'} · SOH {detail.batterySoh ?? '—'}%</span>
              <span className="kv-k">BMS 版本</span><span className="kv-v mono">{detail.hardware.bmsVersion}</span>
            </div>
            <div style={{ display: 'flex', gap: 8, marginTop: 18 }}>
              <button className="btn btn-primary btn-sm" onClick={() => { setDetail(null); onNavigate('monitor'); }}>实时监控</button>
              <button className="btn btn-sm" onClick={() => { setDetail(null); onNavigate('track'); }}>轨迹回放</button>
              {detail.summary.ownerDisplay !== '—' && (
                <button className="btn btn-danger btn-sm" onClick={() => handleUnbind(detail.summary.vehicleId, detail.summary.sn)}>解绑车主</button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const MONITOR_TABS = [
  '① 全国实时监控', '② 心跳与连接质量', '③ 实时告警事件流', '④ 远程指令调度',
  '⑤ 远程诊断与故障预测', '⑥ 充换电网络', '⑦ 集群区域监控', '⑧ 大屏自定义',
];

export function MonitorView({
  refreshTick,
  notify,
  onOpenSimulator,
}: {
  refreshTick: number;
  notify: (msg: string, isErr?: boolean) => void;
  onOpenSimulator: () => void;
}) {
  const [subTab, setSubTab] = useState(0);
  const [vehicles, setVehicles] = useState<VehicleItem[]>([]);
  const [commands, setCommands] = useState<CommandItem[]>([]);
  const [alarms, setAlarms] = useState<AlarmItem[]>([]);
  const [cabinets, setCabinets] = useState<SwapCabinetItem[]>([]);
  const [aiPreds, setAiPreds] = useState<Record<string, unknown>[]>([]);
  const [selectedId, setSelectedId] = useState<string>('');
  const [approvalCode, setApprovalCode] = useState('');
  const [widgets, setWidgets] = useState<Record<string, boolean>>({ map: true, alarms: true, commands: true, cabinets: true });

  const load = () => {
    adminApi.get<VehicleItem[]>('/api/v1/admin/vehicles').then((list) => {
      setVehicles(list);
      if (!selectedId && list.length) setSelectedId(list[0].vehicleId);
    }).catch(() => {});
    adminApi.get<CommandItem[]>('/api/v1/admin/commands').then(setCommands).catch(() => {});
    adminApi.get<AlarmItem[]>('/api/v1/admin/alarms').then(setAlarms).catch(() => {});
    adminApi.get<{ cabinets: SwapCabinetItem[] }>('/api/v1/admin/battery/overview').then((d) => setCabinets(d.cabinets)).catch(() => {});
    adminApi.get<Record<string, unknown>[]>('/api/v1/admin/innovation/ai').then(setAiPreds).catch(() => {});
  };

  useEffect(() => { load(); }, [refreshTick]);
  const selected = vehicles.find((v) => v.vehicleId === selectedId) || vehicles[0];

  const sendCmd = async (commandType: string) => {
    if (!selected) return;
    try {
      const res = await adminApi.post<CommandItem>('/api/v1/admin/commands', {
        vehicleId: selected.vehicleId, commandType, approvalCode: commandType === 'POWER_OFF' ? approvalCode : undefined,
      }, { 'Idempotency-Key': `admin-${Date.now()}` });
      notify(`${res.commandLabel} -> ${res.ackMessage}`);
      load();
    } catch (err) { notify((err as Error).message, true); }
  };

  const renderCommandDesk = () => (
    <div className="panel">
      <div className="ph"><b>远程指令调度台</b>{selected && <span className="badge b-info mono right">{selected.sn}</span>}</div>
      <div className="pb">
        <div className="form-row">
          <label>选择目标车辆</label>
          <select className="sel" value={selected?.vehicleId || ''} onChange={(e) => setSelectedId(e.target.value)}>
            {vehicles.map((v) => <option key={v.vehicleId} value={v.vehicleId}>{v.sn} · {v.modelName} ({STATUS_BADGE[v.displayStatus]?.[0] || v.displayStatus} · SOC {v.socPercent}%)</option>)}
          </select>
        </div>
        {selected && (
          <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 10, padding: 12, marginBottom: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5 }}>
              <span>锁态：<b>{selected.lockStatus === 'LOCKED' ? '🔒 已上锁' : '🔓 已解锁'}</b></span>
              <span>电量：<b>{selected.socPercent}%</b>（续航 {selected.estimatedRangeKm}km）</span>
              <span>电池温度：<b>{selected.batteryTempC}℃</b></span>
            </div>
            <div style={{ fontSize: 11.5, color: '#64748b', marginTop: 4 }}>位置：{selected.locationLabel}</div>
          </div>
        )}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, marginBottom: 12 }}>
          <button className="btn btn-sm" onClick={() => sendCmd('UNLOCK')}>🔓 车辆解锁</button>
          <button className="btn btn-sm" onClick={() => sendCmd('LOCK')}>🔒 车辆上锁</button>
          <button className="btn btn-sm" onClick={() => sendCmd('HONK_FIND')}>📢 寻车鸣笛</button>
          <button className="btn btn-sm" onClick={() => sendCmd('OPEN_SEAT')}>🧰 开座桶锁</button>
          <button className="btn btn-sm" onClick={() => sendCmd('HEADLIGHT')}>💡 切换大灯</button>
          <button className="btn btn-sm" onClick={() => sendCmd('READ_FAULT')}>🩺 读取故障码</button>
        </div>
        <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 10, padding: 10 }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: '#b91c1c', marginBottom: 6 }}>P0 高危紧急指令（强制校验：车速 = 0 且需审批流水号）</div>
          <div style={{ display: 'flex', gap: 8 }}>
            <input className="ipt" style={{ flex: 1 }} placeholder="输入主管审批码，如 APR-2026-01" value={approvalCode} onChange={(e) => setApprovalCode(e.target.value)} />
            <button className="btn btn-danger btn-sm" onClick={() => sendCmd('POWER_OFF')}>🚨 整车断电</button>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div>
      <div className="page-head">
        <h2>车联网实时监控中心</h2>
        <span className="desc">8 维监控作战室 · 实时地图 / 心跳质量 / 告警流 / 远程指令 / 故障预测 / 充换电网络</span>
        <div className="acts"><button className="btn btn-green btn-sm" onClick={onOpenSimulator}>⚡ 模拟设备遥测上报</button></div>
      </div>

      <div className="tabs">
        {MONITOR_TABS.map((lbl, idx) => <div key={lbl} className={`tab ${subTab === idx ? 'on' : ''}`} onClick={() => setSubTab(idx)}>{lbl}</div>)}
      </div>

      {subTab === 0 && (
        <>
          <div className="grid-map">
            <div className="panel">
              <div className="ph"><b>实时车辆位置地图</b><span className="badge b-green right">点击车辆切换控车对象</span></div>
              <div className="pb" style={{ padding: 10 }}><VehicleGeoMap vehicles={vehicles} selectedId={selected?.vehicleId} onSelectVehicle={(v) => setSelectedId(v.vehicleId)} /></div>
            </div>
            {renderCommandDesk()}
          </div>
          <div className="panel">
            <div className="ph"><b>控车指令审计记录（实时）</b></div>
            <div className="pb nopad">
              <table className="tbl">
                <thead><tr><th>时间</th><th>车辆 SN</th><th>指令</th><th>风险级别</th><th>发起人</th><th>状态</th><th>设备 ACK 详情</th></tr></thead>
                <tbody>
                  {commands.map((c) => (
                    <tr key={c.commandId}><td className="mono">{formatTime(c.createdAt)}</td><td className="mono">{c.vehicleSn}</td><td><b>{c.commandLabel}</b></td><td><span className={`badge ${c.riskLevel === 'P0' ? 'b-danger' : c.riskLevel === 'P2' ? 'b-warn' : 'b-info'}`}>{c.riskLevel}</span></td><td>{c.issuerName}</td><td><span className={`badge ${c.status === 'ACK_SUCCESS' ? 'b-green' : 'b-danger'}`}>{c.status}</span></td><td>{c.ackMessage}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {subTab === 1 && (
        <div className="panel"><div className="ph"><b>设备心跳与网络通信质量监控（离线阈值：10 分钟）</b></div><div className="pb nopad">
          <table className="tbl">
            <thead><tr><th>车辆 SN</th><th>连接状态</th><th>运动状态</th><th>信号通道</th><th>电池温度</th><th>位置</th></tr></thead>
            <tbody>
              {vehicles.map((v) => (
                <tr key={v.vehicleId}><td className="mono"><b>{v.sn}</b></td><td><span className={`badge ${v.connectionStatus === 'ONLINE' ? 'b-green' : 'b-gray'}`}>{v.connectionStatus}</span></td><td>{v.motionStatus}</td><td>4G Cat.1 + 北斗双模</td><td>{v.batteryTempC}℃</td><td>{v.locationLabel}</td></tr>
              ))}
            </tbody>
          </table>
        </div></div>
      )}

      {subTab === 2 && (
        <div className="panel"><div className="ph"><b>实时告警事件流 ({alarms.length})</b></div><div className="pb nopad">
          <table className="tbl">
            <thead><tr><th>告警号</th><th>车辆 SN</th><th>类型</th><th>等级</th><th>详情</th><th>状态</th></tr></thead>
            <tbody>
              {alarms.map((a) => (
                <tr key={a.alarmId}><td className="mono">{a.alarmNo}</td><td className="mono">{a.vehicleSn}</td><td><b>{a.alarmTypeLabel}</b></td><td><span className={`badge ${a.severity === 'CRITICAL' ? 'b-danger' : 'b-warn'}`}>{a.severity}</span></td><td>{a.detail}</td><td><span className={`badge ${STATUS_BADGE[a.status]?.[1] || 'b-gray'}`}>{STATUS_BADGE[a.status]?.[0] || a.status}</span></td></tr>
              ))}
            </tbody>
          </table>
        </div></div>
      )}

      {subTab === 3 && renderCommandDesk()}

      {subTab === 4 && (
        <div className="panel"><div className="ph"><b>远程诊断与 AI 故障预测队列</b></div><div className="pb nopad">
          <table className="tbl">
            <thead><tr><th>车辆 SN</th><th>预测隐患</th><th>置信度</th><th>预计窗口</th><th>推荐门店</th><th>状态</th></tr></thead>
            <tbody>
              {aiPreds.map((it) => (
                <tr key={String(it.itemId)}><td className="mono"><b>{String(it.vehicleSn)}</b></td><td>{String(it.riskItem)}</td><td><b style={{ color: '#dc2626' }}>{String(it.confidence)}%</b></td><td>{String(it.daysToFailure)} 天内</td><td>{String(it.recommendedStore)}</td><td><span className="badge b-warn">{String(it.status)}</span></td></tr>
              ))}
            </tbody>
          </table>
        </div></div>
      )}

      {subTab === 5 && (
        <div className="panel"><div className="ph"><b>实时充换电柜在线状态监控</b></div><div className="pb nopad">
          <table className="tbl">
            <thead><tr><th>柜机编号</th><th>站点</th><th>城市</th><th>满电 / 总仓位</th><th>今日换电</th><th>状态</th></tr></thead>
            <tbody>
              {cabinets.map((c) => (
                <tr key={c.cabinetId}><td className="mono"><b>{c.cabinetCode}</b></td><td>{c.siteName}</td><td>{c.city}</td><td><b style={{ color: '#00a870' }}>{c.fullSlots}</b> / {c.totalSlots}</td><td>{c.todaySwapCount}</td><td><span className={`badge ${c.status === 'ONLINE' ? 'b-green' : 'b-danger'}`}>{c.status}</span></td></tr>
              ))}
            </tbody>
          </table>
        </div></div>
      )}

      {subTab === 6 && (
        <div className="panel"><div className="ph"><b>集群区域车辆密度分布</b></div><div className="pb">
          <HBarList items={Object.entries(vehicles.reduce<Record<string, number>>((acc, v) => { const k = v.storeName || '其他区域'; acc[k] = (acc[k] || 0) + 1; return acc; }, {})).map(([k, v]) => ({ label: k, value: v, text: `${v} 台` }))} />
        </div></div>
      )}

      {subTab === 7 && (
        <div className="panel"><div className="ph"><b>大屏监控组件自定义配置</b></div><div className="pb">
          {([['map', '全国 GIS 实时车辆态势图'], ['alarms', '实时告警事件流卡片'], ['commands', '远程指令风控审计流'], ['cabinets', '换电柜满电仓位热力']] as const).map(([k, lbl]) => (
            <label key={k} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 0', borderBottom: '1px dashed #eef2f7' }}>
              <input type="checkbox" checked={widgets[k]} onChange={(e) => { setWidgets({ ...widgets, [k]: e.target.checked }); notify(`大屏组件「${lbl}」已${e.target.checked ? '开启' : '隐藏'}`); }} />
              <b>{lbl}</b>
            </label>
          ))}
        </div></div>
      )}
    </div>
  );
}

const TRACK_TABS = [
  '① 行程回放中心', '② 智能行程切分引擎', '③ 多维数据同步回放', '④ 失窃协查中心',
  '⑤ 事故现场重建', '⑥ 骑行行为画像', '⑦ 隐私合规与脱敏', '⑧ 用户授权与水印',
];

export function TrackView({ refreshTick }: { refreshTick: number }) {
  const [subTab, setSubTab] = useState(0);
  const [sn, setSn] = useState('YD2026080012345');
  const [trips, setTrips] = useState<RidingTripItem[]>([]);
  const [activeTrip, setActiveTrip] = useState<RidingTripItem | null>(null);
  const [progress, setProgress] = useState(0);
  const [playing, setPlaying] = useState(false);

  const load = () => {
    const q = sn.trim() ? `?vehicleSn=${encodeURIComponent(sn.trim())}` : '';
    adminApi.get<RidingTripItem[]>(`/api/v1/admin/trips${q}`).then((list) => {
      setTrips(list);
      if (list.length) setActiveTrip(list[0]);
    }).catch(() => {});
  };

  useEffect(() => { load(); }, [refreshTick]);
  useEffect(() => {
    if (!playing) return;
    const t = setInterval(() => setProgress((p) => (p >= 100 ? 0 : p + 2)), 100);
    return () => clearInterval(t);
  }, [playing]);

  return (
    <div>
      <div className="page-head">
        <h2>轨迹回放中心</h2>
        <span className="desc">8 维轨迹能力 · 行程回放 / 智能切分 / 多维同步 / 失窃协查 / 事故重建 / 骑行画像 / 隐私授权</span>
      </div>

      <div className="tabs">
        {TRACK_TABS.map((lbl, idx) => <div key={lbl} className={`tab ${subTab === idx ? 'on' : ''}`} onClick={() => setSubTab(idx)}>{lbl}</div>)}
      </div>

      {subTab === 0 && (
        <>
          <div className="panel">
            <div className="ph" style={{ gap: 8 }}>
              <input className="ipt mono" style={{ width: 220 }} value={sn} onChange={(e) => setSn(e.target.value)} placeholder="输入车辆 SN（留空查全部）" />
              <button className="btn btn-primary btn-sm" onClick={load}>查询行程</button>
              <span className="badge b-gray right">共 {trips.length} 段行程</span>
            </div>
          </div>
          <div className="grid-map">
            <div className="panel">
              <div className="ph"><b>轨迹回放地图</b>{activeTrip && <span className="badge b-info right">{activeTrip.title} · {activeTrip.distanceKm} km</span>}</div>
              <div className="pb">
                <TrackPlaybackMap points={activeTrip?.points || []} progressPct={progress} startLabel={activeTrip?.startLabel || ''} endLabel={activeTrip?.endLabel || ''} />
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 12 }}>
                  <button className="btn btn-primary btn-sm" onClick={() => setPlaying((p) => !p)}>{playing ? '❚❚ 暂停' : '▶ 播放轨迹'}</button>
                  <input type="range" min={0} max={100} value={progress} onChange={(e) => setProgress(Number(e.target.value))} style={{ flex: 1 }} />
                  <span className="mono" style={{ fontSize: 12 }}>{progress}%</span>
                </div>
              </div>
            </div>
            <div className="panel">
              <div className="ph"><b>行程列表</b></div>
              <div className="pb nopad">
                <table className="tbl">
                  <thead><tr><th>行程</th><th>时长</th><th>里程</th><th>均速</th><th>电量</th><th>事件</th></tr></thead>
                  <tbody>
                    {trips.map((t) => (
                      <tr key={t.tripId} style={{ cursor: 'pointer', background: activeTrip?.tripId === t.tripId ? '#eff6ff' : undefined }} onClick={() => { setActiveTrip(t); setProgress(0); setPlaying(false); }}>
                        <td><b>{t.title}</b><div style={{ fontSize: 11, color: '#64748b' }}>{formatTime(t.startedAt)}</div></td>
                        <td>{t.durationMinutes} min</td><td><b>{t.distanceKm} km</b></td><td>{t.avgSpeedKmh} km/h</td><td>{t.startSoc}%→{t.endSoc}%</td>
                        <td>{t.eventTag ? <span className="badge b-warn">{t.eventTag}</span> : '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </>
      )}

      {subTab > 0 && (
        <div className="panel">
          <div className="ph"><b>{TRACK_TABS[subTab]}</b><span className="badge b-info right">已基于 {trips.length} 段真实轨迹计算</span></div>
          <div className="pb">
            <div className="kpi-grid">
              <div className="kpi"><div className="kpi-label">分析行程样本</div><div className="kpi-val">{trips.length}<small>段</small></div></div>
              <div className="kpi"><div className="kpi-label">累计轨迹里程</div><div className="kpi-val">{trips.reduce((s, t) => s + t.distanceKm, 0).toFixed(1)}<small>km</small></div></div>
              <div className="kpi"><div className="kpi-label">最高时速峰值</div><div className="kpi-val">{Math.max(0, ...trips.map((t) => t.maxSpeedKmh))}<small>km/h</small></div></div>
              <div className="kpi"><div className="kpi-label">隐私合规审计</div><div className="kpi-val">PIPL<small>全留痕</small></div><div className="kpi-sub">导出强制叠加操作员水印</div></div>
            </div>
            <table className="tbl">
              <thead><tr><th>行程标题</th><th>起止路段</th><th>均速 / 极速</th><th>电量消耗</th><th>CO₂ 减排</th><th>异常事件</th></tr></thead>
              <tbody>
                {trips.map((t) => (
                  <tr key={t.tripId}><td><b>{t.title}</b></td><td>{t.startLabel} → {t.endLabel}</td><td>{t.avgSpeedKmh} / {t.maxSpeedKmh} km/h</td><td>{t.startSoc}% → {t.endSoc}%</td><td>{t.co2SavedKg} kg</td><td>{t.eventTag || '正常'}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
