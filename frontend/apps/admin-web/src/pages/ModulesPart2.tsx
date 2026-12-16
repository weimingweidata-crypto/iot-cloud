import React, { useEffect, useState } from 'react';
import type { AlarmItem, BatteryItem, FirmwareItem, GeofenceItem, OtaCampaignItem, SwapCabinetItem, SwapOrderItem, VehicleItem } from '@polar/shared-api';
import { adminApi, formatTime, STATUS_BADGE } from '../api';
import { HBarList, VehicleGeoMap } from '../components/VisualWidgets';

export function AlarmView({
  refreshTick,
  notify,
  onNavigate,
}: {
  refreshTick: number;
  notify: (msg: string, isErr?: boolean) => void;
  onNavigate: (page: string) => void;
}) {
  const [status, setStatus] = useState('ALL');
  const [alarms, setAlarms] = useState<AlarmItem[]>([]);

  const load = () => {
    const q = status === 'ALL' ? '' : `?status=${status}`;
    adminApi.get<AlarmItem[]>(`/api/v1/admin/alarms${q}`).then(setAlarms).catch(() => {});
  };

  useEffect(() => { load(); }, [refreshTick, status]);

  const act = async (id: string, action: 'accept' | 'resolve' | 'escalate') => {
    try {
      if (action === 'accept') {
        await adminApi.post(`/api/v1/admin/alarms/${id}/accept`);
        notify('告警已受理，状态变更为处理中');
      } else if (action === 'resolve') {
        await adminApi.post(`/api/v1/admin/alarms/${id}/resolve`, { resolutionNote: '人工核查完成闭环' });
        notify('告警已闭环');
      } else {
        const ticket = await adminApi.post<{ ticketNo: string }>(`/api/v1/admin/alarms/${id}/escalate`, {});
        notify(`已一键转派售后工单 ${ticket.ticketNo}`);
      }
      load();
    } catch (err) {
      notify((err as Error).message, true);
    }
  };

  return (
    <div>
      <div className="page-head">
        <h2>报警中心</h2>
        <span className="desc">分级告警处置闭环 · 支持一键转派售后工单并同步至车主 App 消息中心</span>
        <div className="acts"><button className="btn btn-sm" onClick={() => onNavigate('ticket')}>查看售后工单 →</button></div>
      </div>

      <div className="tabs">
        {[['ALL', '全部'], ['WAIT', '待处理'], ['DOING', '处理中'], ['DONE', '已闭环']].map(([k, lbl]) => (
          <div key={k} className={`tab ${status === k ? 'on' : ''}`} onClick={() => setStatus(k)}>{lbl}</div>
        ))}
      </div>

      <div className="panel">
        <div className="pb nopad" style={{ overflowX: 'auto' }}>
          <table className="tbl">
            <thead><tr><th>告警编号</th><th>发生时间</th><th>类型</th><th>等级</th><th>车辆 SN</th><th>详情 / 位置</th><th>状态</th><th>处理人 / 关联工单</th><th>操作</th></tr></thead>
            <tbody>
              {alarms.map((a) => {
                const st = STATUS_BADGE[a.status] || [a.status, 'b-gray'];
                return (
                  <tr key={a.alarmId}>
                    <td className="mono">{a.alarmNo}</td>
                    <td className="mono">{formatTime(a.occurredAt)}</td>
                    <td><b>{a.alarmTypeLabel}</b></td>
                    <td><span className={`badge ${a.severity === 'CRITICAL' ? 'b-danger' : a.severity === 'IMPORTANT' ? 'b-warn' : 'b-gray'}`}>{a.severity}</span></td>
                    <td className="mono">{a.vehicleSn}</td>
                    <td><div>{a.detail}</div><div style={{ fontSize: 11, color: '#64748b' }}>{a.locationLabel}</div></td>
                    <td><span className={`badge ${st[1]}`}>{st[0]}</span></td>
                    <td>{a.handlerName || '—'}{a.linkedTicketNo ? <div className="mono" style={{ fontSize: 11, color: '#2563eb' }}>{a.linkedTicketNo}</div> : null}</td>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      {a.status === 'WAIT' && <><span className="link" onClick={() => act(a.alarmId, 'accept')}>受理</span> · </>}
                      {a.status !== 'DONE' && !a.linkedTicketNo && <><span className="link" onClick={() => act(a.alarmId, 'escalate')}>转派工单</span> · </>}
                      {a.status !== 'DONE' && <span className="link" onClick={() => act(a.alarmId, 'resolve')}>闭环</span>}
                      {a.status === 'DONE' && <span style={{ color: '#94a3b8' }}>已归档</span>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

const FENCE_TABS = [
  '① 围栏总览地图', '② 围栏模板市场', '③ 围栏策略引擎', '④ 越界事件流',
  '⑤ 智能围栏推荐', '⑥ 共享围栏协作', '⑦ 保险联动降费', '⑧ 围栏效果分析',
];

const FENCE_TEMPLATES = [
  { name: '住宅小区夜间守护围栏', radius: 800, triggerMode: 'EXIT', activeWindow: '22:00-07:00', desc: '夜间防盗高敏守护，驶出即推送+外呼' },
  { name: '校园/园区安全限行围栏', radius: 1500, triggerMode: 'EXIT', activeWindow: '全天', desc: '学生通勤与配送车队标准围栏' },
  { name: '4S 门店库存防移出围栏', radius: 500, triggerMode: 'MOVE_ANY', activeWindow: '21:00-08:00', desc: '未激活库存车位移立即告警' },
];

export function FenceView({ refreshTick, notify }: { refreshTick: number; notify: (msg: string, isErr?: boolean) => void }) {
  const [subTab, setSubTab] = useState(0);
  const [fences, setFences] = useState<GeofenceItem[]>([]);
  const [vehicles, setVehicles] = useState<VehicleItem[]>([]);
  const [breachAlarms, setBreachAlarms] = useState<AlarmItem[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({
    name: '徐家汇商圈围栏', fenceType: 'CIRCLE', triggerMode: 'EXIT',
    centerLat: 31.192, centerLng: 121.4375, radiusMeters: 1000, boundVehicleId: 'veh_001',
  });

  const load = () => {
    adminApi.get<GeofenceItem[]>('/api/v1/admin/fences').then(setFences).catch(() => {});
    adminApi.get<VehicleItem[]>('/api/v1/admin/vehicles').then(setVehicles).catch(() => {});
    adminApi.get<AlarmItem[]>('/api/v1/admin/alarms').then((list) => setBreachAlarms(list.filter((a) => a.alarmType === 'GEOFENCE_BREACH'))).catch(() => {});
  };

  useEffect(() => { load(); }, [refreshTick]);

  const toggle = async (f: GeofenceItem) => {
    try {
      await adminApi.patch(`/api/v1/admin/fences/${f.fenceId}/toggle`, { enabled: !f.enabled });
      notify(`围栏「${f.name}」已${!f.enabled ? '启用' : '停用'}`);
      load();
    } catch (err) {
      notify((err as Error).message, true);
    }
  };

  const applyTemplate = async (tpl: typeof FENCE_TEMPLATES[number]) => {
    try {
      await adminApi.post('/api/v1/admin/fences', {
        name: tpl.name, fenceType: 'CIRCLE', triggerMode: tpl.triggerMode,
        centerLat: 31.1124, centerLng: 121.3856, radiusMeters: tpl.radius,
        activeWindow: tpl.activeWindow, ownerScopeLabel: '模板市场一键导入', boundVehicleId: vehicles[0]?.vehicleId || 'veh_001',
      });
      notify(`已从模板市场导入并启用围栏「${tpl.name}」`);
      setSubTab(0);
      load();
    } catch (err) { notify((err as Error).message, true); }
  };

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await adminApi.post('/api/v1/admin/fences', {
        ...form,
        activeWindow: '全天',
        ownerScopeLabel: '管理端自定义围栏',
      });
      notify(`已创建电子围栏「${form.name}」`);
      setShowAdd(false);
      load();
    } catch (err) {
      notify((err as Error).message, true);
    }
  };

  return (
    <div>
      <div className="page-head">
        <h2>电子围栏中心</h2>
        <span className="desc">8 维围栏引擎 · 圆形(Haversine)/多边形(Ray-Casting) / 模板市场 / 越界事件流 / 保险联动</span>
        <div className="acts"><button className="btn btn-primary" onClick={() => setShowAdd(true)}>+ 新建电子围栏</button></div>
      </div>

      <div className="tabs">
        {FENCE_TABS.map((lbl, idx) => <div key={lbl} className={`tab ${subTab === idx ? 'on' : ''}`} onClick={() => setSubTab(idx)}>{lbl}</div>)}
      </div>

      {subTab === 0 && (
        <>
          <div className="panel">
            <div className="ph"><b>围栏与车辆实时叠加态势</b></div>
            <div className="pb" style={{ padding: 10 }}><VehicleGeoMap vehicles={vehicles} fences={fences} /></div>
          </div>

          <div className="panel">
            <div className="pb nopad">
              <table className="tbl">
                <thead><tr><th>围栏名称</th><th>类型 / 半径</th><th>绑定范围</th><th>触发策略</th><th>生效时段</th><th>近7日越界</th><th>状态</th><th>操作</th></tr></thead>
                <tbody>
                  {fences.map((f) => (
                    <tr key={f.fenceId}>
                      <td><b>{f.name}</b></td>
                      <td>{f.fenceType === 'CIRCLE' ? `圆形 r=${f.radiusMeters}m` : `多边形 ${f.polygonPoints.length} 顶点`}</td>
                      <td>{f.ownerScopeLabel}</td>
                      <td><span className="badge b-info">{f.triggerMode}</span></td>
                      <td>{f.activeWindow}</td>
                      <td><b>{f.alertCount7d}</b></td>
                      <td><span className={`badge ${f.enabled ? 'b-green' : 'b-gray'}`}>{f.enabled ? '启用' : '停用'}</span></td>
                      <td><span className="link" onClick={() => toggle(f)}>{f.enabled ? '停用' : '启用'}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {subTab === 1 && (
        <div className="panel"><div className="ph"><b>电子围栏模板市场（一键导入生效）</b></div><div className="pb">
          <div className="grid-3">
            {FENCE_TEMPLATES.map((tpl) => (
              <div key={tpl.name} className="kpi">
                <b style={{ fontSize: 14 }}>{tpl.name}</b>
                <div style={{ fontSize: 12, color: '#64748b', margin: '6px 0 10px' }}>{tpl.desc} · 半径 {tpl.radius}m · {tpl.activeWindow}</div>
                <button className="btn btn-primary btn-sm" onClick={() => applyTemplate(tpl)}>一键导入并启用</button>
              </div>
            ))}
          </div>
        </div></div>
      )}

      {subTab === 3 && (
        <div className="panel"><div className="ph"><b>实时围栏越界事件流 ({breachAlarms.length})</b></div><div className="pb nopad">
          <table className="tbl">
            <thead><tr><th>告警编号</th><th>车辆 SN</th><th>越界详情</th><th>位置</th><th>时间</th><th>处置状态</th></tr></thead>
            <tbody>
              {breachAlarms.map((a) => (
                <tr key={a.alarmId}><td className="mono">{a.alarmNo}</td><td className="mono">{a.vehicleSn}</td><td>{a.detail}</td><td>{a.locationLabel}</td><td className="mono">{formatTime(a.occurredAt)}</td><td><span className={`badge ${STATUS_BADGE[a.status]?.[1] || 'b-gray'}`}>{STATUS_BADGE[a.status]?.[0] || a.status}</span></td></tr>
              ))}
            </tbody>
          </table>
        </div></div>
      )}

      {subTab !== 0 && subTab !== 1 && subTab !== 3 && (
        <div className="panel">
          <div className="ph"><b>{FENCE_TABS[subTab]}</b><span className="badge b-green right">策略引擎在线运行</span></div>
          <div className="pb">
            <div className="kpi-grid">
              <div className="kpi"><div className="kpi-label">当前启用围栏</div><div className="kpi-val">{fences.filter((f) => f.enabled).length}<small>个</small></div></div>
              <div className="kpi"><div className="kpi-label">累计越界拦截</div><div className="kpi-val">{fences.reduce((s, f) => s + f.alertCount7d, 0)}<small>次</small></div></div>
              <div className="kpi"><div className="kpi-label">UBI 围栏保费最高降幅</div><div className="kpi-val" style={{ color: '#00a870' }}>-15<small>%</small></div></div>
            </div>
          </div>
        </div>
      )}

      {showAdd && (
        <div className="modal-mask" onClick={() => setShowAdd(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="ph"><b>新建圆形电子围栏</b><button className="btn btn-sm right" onClick={() => setShowAdd(false)}>关闭</button></div>
            <form className="pb" onSubmit={create}>
              <div className="form-row"><label>围栏名称</label><input className="ipt" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></div>
              <div className="grid-2">
                <div className="form-row"><label>中心纬度</label><input className="ipt" type="number" step="0.0001" value={form.centerLat} onChange={(e) => setForm({ ...form, centerLat: Number(e.target.value) })} /></div>
                <div className="form-row"><label>中心经度</label><input className="ipt" type="number" step="0.0001" value={form.centerLng} onChange={(e) => setForm({ ...form, centerLng: Number(e.target.value) })} /></div>
                <div className="form-row"><label>半径（米，50~50000）</label><input className="ipt" type="number" value={form.radiusMeters} onChange={(e) => setForm({ ...form, radiusMeters: Number(e.target.value) })} /></div>
                <div className="form-row">
                  <label>绑定车辆</label>
                  <select className="sel" value={form.boundVehicleId} onChange={(e) => setForm({ ...form, boundVehicleId: e.target.value })}>
                    {vehicles.map((v) => <option key={v.vehicleId} value={v.vehicleId}>{v.sn}</option>)}
                  </select>
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                <button type="button" className="btn" onClick={() => setShowAdd(false)}>取消</button>
                <button type="submit" className="btn btn-primary">创建围栏</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export function BatteryView({ refreshTick }: { refreshTick: number }) {
  const [tab, setTab] = useState<'assets' | 'cabinets' | 'orders' | 'rwa' | 'v2g' | 'carbon'>('assets');
  const [data, setData] = useState<{ batteries: BatteryItem[]; cabinets: SwapCabinetItem[]; swapOrders: SwapOrderItem[] }>({
    batteries: [], cabinets: [], swapOrders: [],
  });
  const [carbonMarkets, setCarbonMarkets] = useState<Record<string, unknown>[]>([]);

  useEffect(() => {
    adminApi.get<typeof data>('/api/v1/admin/battery/overview').then(setData).catch(() => {});
    adminApi.get<Record<string, unknown>[]>('/api/v1/admin/innovation/carbon').then(setCarbonMarkets).catch(() => {});
  }, [refreshTick]);

  return (
    <div>
      <div className="page-head">
        <h2>电池资产与能源运营中心</h2>
        <span className="desc">电池 SOH 追踪 · 换电柜网络 · RWA 资产证券化 · V2G 电网调峰 · 碳市场交易</span>
      </div>

      <div className="tabs">
        <div className={`tab ${tab === 'assets' ? 'on' : ''}`} onClick={() => setTab('assets')}>① 电池资产 ({data.batteries.length})</div>
        <div className={`tab ${tab === 'cabinets' ? 'on' : ''}`} onClick={() => setTab('cabinets')}>② 换电柜网络 ({data.cabinets.length})</div>
        <div className={`tab ${tab === 'orders' ? 'on' : ''}`} onClick={() => setTab('orders')}>③ 换电订单 ({data.swapOrders.length})</div>
        <div className={`tab ${tab === 'rwa' ? 'on' : ''}`} onClick={() => setTab('rwa')}>④ 资产证券化 RWA</div>
        <div className={`tab ${tab === 'v2g' ? 'on' : ''}`} onClick={() => setTab('v2g')}>⑤ V2G 调峰控制台</div>
        <div className={`tab ${tab === 'carbon' ? 'on' : ''}`} onClick={() => setTab('carbon')}>⑥ 碳市场交易</div>
      </div>

      {tab === 'assets' && (
        <div className="panel"><div className="pb nopad">
          <table className="tbl">
            <thead><tr><th>电池 SN</th><th>规格</th><th>绑定车辆 / 柜机</th><th>SOH 健康度</th><th>循环次数</th><th>最近温度</th><th>状态</th></tr></thead>
            <tbody>
              {data.batteries.map((b) => (
                <tr key={b.batteryId}>
                  <td className="mono"><b>{b.batterySn}</b></td>
                  <td>{b.spec}</td>
                  <td className="mono">{b.boundTarget}</td>
                  <td style={{ minWidth: 140 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div className="progress" style={{ flex: 1 }}>
                        <i style={{ width: `${b.sohPercent}%`, background: b.sohPercent < 70 ? '#dc2626' : b.sohPercent < 90 ? '#d97706' : undefined }} />
                      </div>
                      <b>{b.sohPercent}%</b>
                    </div>
                  </td>
                  <td>{b.cycleCount} 次</td>
                  <td><b style={{ color: b.latestTempC >= 55 ? '#dc2626' : undefined }}>{b.latestTempC}℃</b></td>
                  <td><span className={`badge ${b.status === 'OVERHEAT_WARN' ? 'b-danger' : b.status === 'RETIRING' ? 'b-warn' : 'b-green'}`}>{b.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div></div>
      )}

      {tab === 'cabinets' && (
        <div className="panel"><div className="pb nopad">
          <table className="tbl">
            <thead><tr><th>柜机编号</th><th>站点名称</th><th>城市</th><th>仓位矩阵</th><th>今日换电</th><th>状态</th><th>运营方</th></tr></thead>
            <tbody>
              {data.cabinets.map((c) => (
                <tr key={c.cabinetId}>
                  <td className="mono"><b>{c.cabinetCode}</b></td>
                  <td>{c.siteName}</td>
                  <td>{c.city}</td>
                  <td>{c.totalSlots} 仓 · 空 {c.emptySlots} · 满电 <b style={{ color: '#00a870' }}>{c.fullSlots}</b></td>
                  <td><b>{c.todaySwapCount}</b></td>
                  <td><span className={`badge ${c.status === 'ONLINE' ? 'b-green' : c.status === 'FAULT' ? 'b-danger' : 'b-gray'}`}>{c.status}</span></td>
                  <td>{c.operatorName}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div></div>
      )}

      {tab === 'orders' && (
        <div className="panel"><div className="pb nopad">
          <table className="tbl">
            <thead><tr><th>订单号</th><th>用户</th><th>车辆 SN</th><th>换电柜</th><th>换入 ← 换出</th><th>电量差</th><th>计费</th><th>时间</th></tr></thead>
            <tbody>
              {data.swapOrders.map((o) => (
                <tr key={o.orderId}>
                  <td className="mono">{o.orderNo}</td>
                  <td>{o.riderNameMasked}</td>
                  <td className="mono">{o.vehicleSn}</td>
                  <td className="mono">{o.cabinetCode}</td>
                  <td className="mono">{o.inBatterySn} ← {o.outBatterySn}</td>
                  <td><b style={{ color: '#00a870' }}>+{o.socDeltaPercent}%</b></td>
                  <td>{o.feeDisplay}</td>
                  <td className="mono">{formatTime(o.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div></div>
      )}

      {tab === 'rwa' && (
        <div className="panel"><div className="pb">
          <div className="kpi-grid">
            <div className="kpi"><div className="kpi-label">入池评级电池数</div><div className="kpi-val">{data.batteries.length}<small>组</small></div><div className="kpi-sub">AAA 级占比 62%</div></div>
            <div className="kpi"><div className="kpi-label">ABS 资产证券化年化</div><div className="kpi-val" style={{ color: '#00a870' }}>5.2<small>%</small></div><div className="kpi-sub">链上资产存证可追溯</div></div>
            <div className="kpi"><div className="kpi-label">5 阶段生命周期闭环</div><div className="kpi-val">IRR 18<small>%</small></div><div className="kpi-sub">生产→使用→退役→梯次→回收</div></div>
          </div>
        </div></div>
      )}

      {tab === 'v2g' && (
        <div className="panel"><div className="pb">
          <div className="kpi-grid">
            <div className="kpi"><div className="kpi-label">虚拟电厂可调峰容量</div><div className="kpi-val">2.4<small>GWh</small></div><div className="kpi-sub">晚高峰 18:00-22:00 放电</div></div>
            <div className="kpi"><div className="kpi-label">国网调峰结算电价</div><div className="kpi-val" style={{ color: '#2563eb' }}>¥0.82<small>/kWh</small></div><div className="kpi-sub">单车月均增收 ¥32.6</div></div>
            <div className="kpi"><div className="kpi-label">在线参与换电柜</div><div className="kpi-val">{data.cabinets.filter((c) => c.status === 'ONLINE').length}<small>台</small></div></div>
          </div>
        </div></div>
      )}

      {tab === 'carbon' && (
        <div className="panel"><div className="pb nopad">
          <table className="tbl">
            <thead><tr><th>碳交易所</th><th>当前碳价 (¥/吨)</th><th>24h 涨跌</th><th>可交易池 (tCO₂e)</th><th>状态</th></tr></thead>
            <tbody>
              {carbonMarkets.map((c) => (
                <tr key={String(c.itemId)}>
                  <td><b>{String(c.exchange)}</b></td>
                  <td><b style={{ color: '#00a870' }}>¥{String(c.priceCny)}</b></td>
                  <td>{String(c.changePct)}</td>
                  <td>{String(c.poolTons)}</td>
                  <td><span className="badge b-green">{String(c.status)}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div></div>
      )}
    </div>
  );
}

export function OtaView({ refreshTick, notify }: { refreshTick: number; notify: (msg: string, isErr?: boolean) => void }) {
  const [tab, setTab] = useState<'campaigns' | 'firmwares' | 'failures'>('campaigns');
  const [data, setData] = useState<{ campaigns: OtaCampaignItem[]; firmwares: FirmwareItem[]; failureAttribution: Record<string, number> }>({
    campaigns: [], firmwares: [], failureAttribution: {},
  });
  const [showLaunch, setShowLaunch] = useState(false);
  const [launchForm, setLaunchForm] = useState({ firmwareId: '', targetScope: 'V3 Pro 冠航版灰度组', rolloutStrategy: '灰度 10%→50%→100%', totalCount: 50 });

  const load = () => {
    adminApi.get<typeof data>('/api/v1/admin/ota/overview').then((res) => {
      setData(res);
      if (!launchForm.firmwareId && res.firmwares.length) {
        setLaunchForm((f) => ({ ...f, firmwareId: res.firmwares[0].firmwareId }));
      }
    }).catch(() => {});
  };

  useEffect(() => { load(); }, [refreshTick]);

  const control = async (id: string, action: string) => {
    try {
      await adminApi.post(`/api/v1/admin/ota/campaigns/${id}/action`, { action });
      notify(`OTA 任务已执行：${action}`);
      load();
    } catch (err) {
      notify((err as Error).message, true);
    }
  };

  const verifySig = async (fwId: string) => {
    try {
      await adminApi.post(`/api/v1/admin/ota/firmwares/${fwId}/verify-signature`);
      notify('SM2 固件签名校验已通过，现可发布灰度任务');
      load();
    } catch (err) {
      notify((err as Error).message, true);
    }
  };

  const launch = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await adminApi.post('/api/v1/admin/ota/campaigns', launchForm);
      notify('OTA 灰度升级任务已创建并启动');
      setShowLaunch(false);
      load();
    } catch (err) {
      notify((err as Error).message, true);
    }
  };

  return (
    <div>
      <div className="page-head">
        <h2>OTA 升级与固件仓库</h2>
        <span className="desc">组合规约校验（SM2 签名 + 电量 ≥30% + 驻车静止 + 差分基线）· 支持一键暂停与回滚</span>
        <div className="acts"><button className="btn btn-primary" onClick={() => setShowLaunch(true)}>+ 创建灰度任务</button></div>
      </div>

      <div className="tabs">
        <div className={`tab ${tab === 'campaigns' ? 'on' : ''}`} onClick={() => setTab('campaigns')}>升级任务 ({data.campaigns.length})</div>
        <div className={`tab ${tab === 'firmwares' ? 'on' : ''}`} onClick={() => setTab('firmwares')}>固件仓库 ({data.firmwares.length})</div>
        <div className={`tab ${tab === 'failures' ? 'on' : ''}`} onClick={() => setTab('failures')}>失败归因分析</div>
      </div>

      {tab === 'campaigns' && (
        <div className="panel"><div className="pb nopad">
          <table className="tbl">
            <thead><tr><th>任务编号</th><th>固件版本</th><th>目标范围</th><th>灰度策略</th><th>完成 / 总数</th><th>成功率</th><th>状态</th><th>操作</th></tr></thead>
            <tbody>
              {data.campaigns.map((c) => {
                const st = STATUS_BADGE[c.status] || [c.status, 'b-gray'];
                return (
                  <tr key={c.campaignId}>
                    <td className="mono">{c.campaignNo}</td>
                    <td><b>{c.firmwareDisplay}</b></td>
                    <td>{c.targetScope}</td>
                    <td>{c.rolloutStrategy}</td>
                    <td>{c.successCount} / {c.totalCount}</td>
                    <td><b style={{ color: c.successRatePercent >= 95 ? '#16a34a' : '#d97706' }}>{c.successRatePercent}%</b></td>
                    <td><span className={`badge ${st[1]}`}>{st[0]}</span></td>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      {c.status === 'RUNNING' && <><span className="link" onClick={() => control(c.campaignId, 'PAUSE')}>暂停</span> · </>}
                      {c.status === 'PAUSED' && <><span className="link" onClick={() => control(c.campaignId, 'RESUME')}>恢复</span> · </>}
                      {c.status !== 'ROLLED_BACK' && <span className="link" style={{ color: '#dc2626' }} onClick={() => control(c.campaignId, 'ROLLBACK')}>回滚</span>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div></div>
      )}

      {tab === 'firmwares' && (
        <div className="panel"><div className="pb nopad">
          <table className="tbl">
            <thead><tr><th>固件包</th><th>目标硬件</th><th>版本（基线）</th><th>大小</th><th>签名校验</th><th>说明</th><th>操作</th></tr></thead>
            <tbody>
              {data.firmwares.map((fw) => (
                <tr key={fw.firmwareId}>
                  <td className="mono"><b>{fw.fileName}</b></td>
                  <td>{fw.targetComponent} · {fw.targetModel}</td>
                  <td className="mono">{fw.version} (基线 {fw.baselineVersion})</td>
                  <td>{fw.fileSizeDisplay}</td>
                  <td><span className={`badge ${fw.signatureVerified ? 'b-green' : 'b-danger'}`}>{fw.signatureVerified ? 'SM2 通过' : '未签名'}</span></td>
                  <td>{fw.releaseNotes}</td>
                  <td>{!fw.signatureVerified ? <span className="link" onClick={() => verifySig(fw.firmwareId)}>执行签名核验</span> : <span style={{ color: '#94a3b8' }}>就绪</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div></div>
      )}

      {tab === 'failures' && (
        <div className="panel">
          <div className="ph"><b>OTA 升级拦截与失败归因分布（真实统计）</b></div>
          <div className="pb">
            <HBarList items={Object.entries(data.failureAttribution).map(([k, v]) => ({ label: k, value: v, text: `${v} 次` }))} />
          </div>
        </div>
      )}

      {showLaunch && (
        <div className="modal-mask" onClick={() => setShowLaunch(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="ph"><b>创建 OTA 灰度升级任务</b><button className="btn btn-sm right" onClick={() => setShowLaunch(false)}>关闭</button></div>
            <form className="pb" onSubmit={launch}>
              <div className="form-row">
                <label>选择固件包（未签名包将被领域层强拦截）</label>
                <select className="sel" value={launchForm.firmwareId} onChange={(e) => setLaunchForm({ ...launchForm, firmwareId: e.target.value })}>
                  {data.firmwares.map((fw) => (
                    <option key={fw.firmwareId} value={fw.firmwareId}>
                      {fw.fileName} ({fw.version}) [{fw.signatureVerified ? '已签名' : '未签名'}]
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-row"><label>目标范围</label><input className="ipt" value={launchForm.targetScope} onChange={(e) => setLaunchForm({ ...launchForm, targetScope: e.target.value })} required /></div>
              <div className="grid-2">
                <div className="form-row"><label>灰度策略</label><input className="ipt" value={launchForm.rolloutStrategy} onChange={(e) => setLaunchForm({ ...launchForm, rolloutStrategy: e.target.value })} required /></div>
                <div className="form-row"><label>目标车辆数</label><input className="ipt" type="number" min={1} value={launchForm.totalCount} onChange={(e) => setLaunchForm({ ...launchForm, totalCount: Number(e.target.value) })} /></div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                <button type="button" className="btn" onClick={() => setShowLaunch(false)}>取消</button>
                <button type="submit" className="btn btn-primary">立即发布任务</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
