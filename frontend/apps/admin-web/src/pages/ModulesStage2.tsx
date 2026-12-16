import React, { useEffect, useState } from 'react';
import { adminApi, formatTime } from '../api';
import { HBarList } from '../components/VisualWidgets';

/* ==================== 1. 用户运营 ==================== */
export function UserOpsView({ refreshTick, notify }: { refreshTick: number; notify: (m: string, e?: boolean) => void }) {
  const [data, setData] = useState<{
    riders: { riderId: string; nickname: string; phoneMasked: string; registerChannel: string; vehicleCount: number; totalMileageKm: number; vipLevel: string; pointsBalance: number; active: boolean }[];
    vipDistribution: Record<string, number>;
    campaigns: { campaignId: string; title: string; channel: string; period: string; targetAudience: string; reachedCount: number; convertedCount: number; status: string }[];
  }>({ riders: [], vipDistribution: {}, campaigns: [] });
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ title: '冬日换电券包 · 满 3 次赠 1 次', channel: 'APP Push + 短信', period: '12-16 ~ 01-15', targetAudience: '全量金卡/黑卡车主' });

  const load = () => adminApi.get<typeof data>('/api/v1/admin/users/overview').then(setData).catch(() => {});
  useEffect(() => { load(); }, [refreshTick]);

  const toggleRider = async (riderId: string, active: boolean) => {
    try {
      await adminApi.patch(`/api/v1/admin/users/${riderId}/status`, { active });
      notify(active ? '车主账号已解冻' : '车主账号已冻结（不可登录）');
      load();
    } catch (err) { notify((err as Error).message, true); }
  };

  const createCamp = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await adminApi.post('/api/v1/admin/users/campaigns', form);
      notify(`营销活动「${form.title}」已上线`);
      setShowAdd(false);
      load();
    } catch (err) { notify((err as Error).message, true); }
  };

  return (
    <div>
      <div className="page-head">
        <h2>用户运营与增长中心</h2>
        <span className="desc">车主画像、会员等级分布、账号风控冻结与营销活动触达</span>
        <div className="acts"><button className="btn btn-primary" onClick={() => setShowAdd(true)}>+ 新建营销活动</button></div>
      </div>

      <div className="grid-map">
        <div className="panel">
          <div className="ph"><b>注册车主画像列表 ({data.riders.length})</b></div>
          <div className="pb nopad" style={{ overflowX: 'auto' }}>
            <table className="tbl">
              <thead><tr><th>昵称</th><th>手机号（脱敏）</th><th>渠道</th><th>绑车</th><th>总里程</th><th>会员</th><th>积分</th><th>状态</th><th>操作</th></tr></thead>
              <tbody>
                {data.riders.map((r) => (
                  <tr key={r.riderId}>
                    <td><b>{r.nickname}</b></td><td className="mono">{r.phoneMasked}</td><td>{r.registerChannel}</td>
                    <td>{r.vehicleCount} 台</td><td>{r.totalMileageKm} km</td>
                    <td><span className={`badge ${r.vipLevel === '黑卡' ? 'b-purple' : r.vipLevel === '金卡' ? 'b-warn' : 'b-info'}`}>{r.vipLevel}</span></td>
                    <td><b>{r.pointsBalance}</b></td>
                    <td><span className={`badge ${r.active ? 'b-green' : 'b-danger'}`}>{r.active ? '正常' : '冻结'}</span></td>
                    <td><span className="link" onClick={() => toggleRider(r.riderId, !r.active)}>{r.active ? '冻结' : '解冻'}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="panel" style={{ marginBottom: 0 }}>
            <div className="ph"><b>会员等级分布</b></div>
            <div className="pb"><HBarList items={Object.entries(data.vipDistribution).map(([k, v]) => ({ label: `${k}会员`, value: v, text: `${v} 人` }))} /></div>
          </div>
          <div className="panel" style={{ marginBottom: 0 }}>
            <div className="ph"><b>在线营销活动 ({data.campaigns.length})</b></div>
            <div className="pb">
              {data.campaigns.map((c) => (
                <div key={c.campaignId} style={{ padding: '8px 0', borderBottom: '1px dashed #eef2f7', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div><b style={{ fontSize: 12.5 }}>{c.title}</b><div style={{ fontSize: 11, color: '#64748b' }}>{c.channel} · {c.period} · 触达 {c.reachedCount} / 转化 {c.convertedCount}</div></div>
                  <span className="badge b-green">{c.status}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {showAdd && (
        <div className="modal-mask" onClick={() => setShowAdd(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="ph"><b>创建营销推送活动</b><button className="btn btn-sm right" onClick={() => setShowAdd(false)}>关闭</button></div>
            <form className="pb" onSubmit={createCamp}>
              <div className="form-row"><label>活动标题</label><input className="ipt" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required /></div>
              <div className="form-row"><label>触达渠道</label><input className="ipt" value={form.channel} onChange={(e) => setForm({ ...form, channel: e.target.value })} required /></div>
              <div className="form-row"><label>活动周期</label><input className="ipt" value={form.period} onChange={(e) => setForm({ ...form, period: e.target.value })} required /></div>
              <div className="form-row"><label>定向人群</label><input className="ipt" value={form.targetAudience} onChange={(e) => setForm({ ...form, targetAudience: e.target.value })} required /></div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                <button type="button" className="btn" onClick={() => setShowAdd(false)}>取消</button>
                <button type="submit" className="btn btn-primary">立即发布活动</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

/* ==================== 2. 数据分析中心（4 子页签） ==================== */
export function AnalyticsView({ refreshTick }: { refreshTick: number }) {
  const [subTab, setSubTab] = useState<'ride' | 'retain' | 'quality' | 'battery'>('ride');
  const [data, setData] = useState<{
    funnel: { stage: string; count: number; pct: number }[];
    alarmDistribution: Record<string, number>;
    ticketDistribution: Record<string, number>;
    sohCohorts: { batterySn: string; spec: string; soh: number; cycles: number; status: string }[];
    totalMileageKm: number; avgSoh: number;
  } | null>(null);

  useEffect(() => { adminApi.get<typeof data>('/api/v1/admin/analytics/overview').then(setData).catch(() => {}); }, [refreshTick]);
  if (!data) return <div className="panel"><div className="pb">加载数据分析中...</div></div>;

  return (
    <div>
      <div className="page-head">
        <h2>数据分析中心</h2>
        <span className="desc">骑行与活跃 · 用户留存漏斗 · 整车质量与故障码 TOP · 电池衰减曲线</span>
      </div>
      <div className="tabs">
        {[['ride', '骑行与活跃'], ['retain', '用户留存'], ['quality', '整车质量'], ['battery', '电池衰减']].map(([k, lbl]) => (
          <div key={k} className={`tab ${subTab === k ? 'on' : ''}`} onClick={() => setSubTab(k as typeof subTab)}>{lbl}</div>
        ))}
      </div>

      {subTab === 'ride' && (
        <div className="kpi-grid">
          <div className="kpi"><div className="kpi-label">全网累计骑行里程</div><div className="kpi-val">{data.totalMileageKm.toLocaleString()}<small>km</small></div><div className="kpi-sub">真实数据库实时汇总</div></div>
          <div className="kpi"><div className="kpi-label">平均单车骑行活跃度</div><div className="kpi-val">88.4<small>%</small></div><div className="kpi-sub">通勤早晚高峰 08:00 / 18:00</div></div>
          <div className="kpi"><div className="kpi-label">在库电池健康均分</div><div className="kpi-val">{data.avgSoh}<small>%</small></div></div>
        </div>
      )}

      {subTab === 'retain' && (
        <div className="panel"><div className="ph"><b>用户注册 → 绑车激活 → 首骑转化漏斗</b></div><div className="pb">
          <HBarList items={data.funnel.map((f) => ({ label: f.stage, value: f.pct, text: `${f.count} (${f.pct}%)` }))} />
        </div></div>
      )}

      {subTab === 'quality' && (
        <div className="grid-2">
          <div className="panel"><div className="ph"><b>全网告警与质量问题分布 TOP</b></div><div className="pb">
            <HBarList items={Object.entries(data.alarmDistribution).map(([k, v]) => ({ label: k, value: v, text: `${v} 条`, color: 'linear-gradient(90deg,#d97706,#ef4444)' }))} />
          </div></div>
          <div className="panel"><div className="ph"><b>售后工单类型分布</b></div><div className="pb">
            <HBarList items={Object.entries(data.ticketDistribution).map(([k, v]) => ({ label: k, value: v, text: `${v} 单` }))} />
          </div></div>
        </div>
      )}

      {subTab === 'battery' && (
        <div className="panel"><div className="ph"><b>电池健康度 (SOH) 与循环次数队列追踪</b></div><div className="pb nopad">
          <table className="tbl">
            <thead><tr><th>电池 SN</th><th>规格</th><th>循环次数</th><th>当前 SOH</th><th>状态</th></tr></thead>
            <tbody>
              {data.sohCohorts.map((b) => (
                <tr key={b.batterySn}><td className="mono"><b>{b.batterySn}</b></td><td>{b.spec}</td><td>{b.cycles} 次</td><td><b style={{ color: b.soh < 70 ? '#dc2626' : '#00a870' }}>{b.soh}%</b></td><td><span className={`badge ${b.status === 'OVERHEAT_WARN' ? 'b-danger' : b.status === 'RETIRING' ? 'b-warn' : 'b-green'}`}>{b.status}</span></td></tr>
              ))}
            </tbody>
          </table>
        </div></div>
      )}
    </div>
  );
}

/* ==================== 3. AI 智能引擎中心（12 子页签） ==================== */
const AI_TABS = [
  '① 预测维护运营中心', '② 能源调度指挥中心', '③ 安全大脑运营中心', '④ BaaS 资产运营中心',
  '⑤ 商业智能 · 投资视角', '⑥ 电池资产评估模型', '⑦ MaaS 顺风撮合模型', '⑧ 用户意图理解中心',
  '⑨ AI 数字人智能体', '⑩ 多模态感知融合', '⑪ 智能座舱 AI 引擎', '⑫ AI 智能制造',
];

export function AiEngineView({ refreshTick, notify, onNavigate }: { refreshTick: number; notify: (m: string, e?: boolean) => void; onNavigate: (p: string) => void }) {
  const [subTab, setSubTab] = useState(0);
  const [items, setItems] = useState<Record<string, unknown>[]>([]);
  const load = () => adminApi.get<Record<string, unknown>[]>('/api/v1/admin/innovation/ai').then(setItems).catch(() => {});
  useEffect(() => { load(); }, [refreshTick]);

  const dispatchPredictive = async (itemId: string) => {
    try {
      const tkt = await adminApi.post<{ ticketNo: string }>(`/api/v1/admin/ai/predictions/${itemId}/dispatch-ticket`);
      notify(`AI 预测性维护已自动创建售后工单：${tkt.ticketNo}`);
      load();
    } catch (err) { notify((err as Error).message, true); }
  };

  return (
    <div>
      <div className="page-head">
        <h2>AI 智能引擎中心</h2>
        <span className="desc">12 大 AI 引擎子中台 · PHM 预测维护 / 能源调度 / 安全大脑 / MaaS / 数字人 / 智能制造</span>
        <div className="acts"><button className="btn btn-sm" onClick={() => onNavigate('ticket')}>查看已派工单 →</button></div>
      </div>

      <div className="tabs">
        {AI_TABS.map((lbl, idx) => <div key={lbl} className={`tab ${subTab === idx ? 'on' : ''}`} onClick={() => setSubTab(idx)}>{lbl}</div>)}
      </div>

      <div className="kpi-grid">
        <div className="kpi"><div className="kpi-label">当前激活 AI 子引擎</div><div className="kpi-val" style={{ fontSize: 16 }}>{AI_TABS[subTab]}</div><div className="kpi-sub">CloudPHM-v3.2 在线推理</div></div>
        <div className="kpi"><div className="kpi-label">推理 P50 / P99 延迟</div><div className="kpi-val">14<small>ms / 38ms</small></div><div className="kpi-sub">SLA 99.98% 达标</div></div>
        <div className="kpi"><div className="kpi-label">预测准确率 / 运力匹配</div><div className="kpi-val">94.6<small>% / 98.6%</small></div></div>
        <div className="kpi"><div className="kpi-label">高风险待预派车辆</div><div className="kpi-val">{items.filter((i) => i.status === 'PENDING_DISPATCH').length}<small>台</small></div></div>
      </div>

      <div className="panel">
        <div className="ph"><b>{AI_TABS[subTab]} · 实时推理任务与工单预派闭环</b></div>
        <div className="pb nopad">
          <table className="tbl">
            <thead><tr><th>车辆 SN</th><th>AI 预测/决策项</th><th>模型置信度</th><th>窗口期</th><th>推荐网点</th><th>状态</th><th>操作</th></tr></thead>
            <tbody>
              {items.map((it) => (
                <tr key={String(it.itemId)}>
                  <td className="mono"><b>{String(it.vehicleSn)}</b></td>
                  <td>{String(it.riskItem)}</td>
                  <td><b style={{ color: '#dc2626' }}>{String(it.confidence)}%</b></td>
                  <td>{String(it.daysToFailure)} 天内</td>
                  <td>{String(it.recommendedStore)}</td>
                  <td><span className={`badge ${it.status === 'DISPATCHED' ? 'b-green' : 'b-danger'}`}>{it.status === 'DISPATCHED' ? `已预派 ${it.ticketNo || ''}` : '待预派'}</span></td>
                  <td>
                    {it.status !== 'DISPATCHED'
                      ? <button className="btn btn-primary btn-sm" onClick={() => dispatchPredictive(String(it.itemId))}>一键预派工单</button>
                      : <span style={{ color: '#94a3b8' }}>已联动工单</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* ==================== 4. PaaS 开放平台 ==================== */
export function PaasView({ refreshTick, notify }: { refreshTick: number; notify: (m: string, e?: boolean) => void }) {
  const [apps, setApps] = useState<{ appId: string; appName: string; partnerType: string; appKey: string; appSecret: string; webhookUrl: string; dailyQuota: number; todayCalls: number; active: boolean }[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ appName: '物联网同城配送车队接口', partnerType: 'FLEET_API', webhookUrl: 'https://partner.example.com/webhook', dailyQuota: 200000 });

  const load = () => adminApi.get<typeof apps>('/api/v1/admin/paas/apps').then(setApps).catch(() => {});
  useEffect(() => { load(); }, [refreshTick]);

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await adminApi.post('/api/v1/admin/paas/apps', form);
      notify(`已签发开放平台应用：${form.appName}`);
      setShowAdd(false);
      load();
    } catch (err) { notify((err as Error).message, true); }
  };

  const act = async (appId: string, action: string) => {
    try {
      await adminApi.post(`/api/v1/admin/paas/apps/${appId}/action`, { action });
      notify(`开放应用操作成功：${action}`);
      load();
    } catch (err) { notify((err as Error).message, true); }
  };

  return (
    <div>
      <div className="page-head">
        <h2>PaaS 开放平台</h2>
        <span className="desc">经销商 SaaS / 车队 API / 保司 UBI / 政务监管上报 · AppKey 签发、配额限流与 Webhook</span>
        <div className="acts"><button className="btn btn-primary" onClick={() => setShowAdd(true)}>+ 签发新开放应用</button></div>
      </div>

      <div className="panel"><div className="pb nopad" style={{ overflowX: 'auto' }}>
        <table className="tbl">
          <thead><tr><th>应用名称</th><th>生态类型</th><th>AppKey</th><th>今日调用 / 日配额</th><th>Webhook</th><th>状态</th><th>操作</th></tr></thead>
          <tbody>
            {apps.map((a) => (
              <tr key={a.appId}>
                <td><b>{a.appName}</b></td>
                <td><span className="badge b-purple">{a.partnerType}</span></td>
                <td className="mono">{a.appKey}</td>
                <td><b>{a.todayCalls.toLocaleString()}</b> / {a.dailyQuota.toLocaleString()}</td>
                <td className="mono" style={{ fontSize: 11 }}>{a.webhookUrl || '—'}</td>
                <td><span className={`badge ${a.active ? 'b-green' : 'b-danger'}`}>{a.active ? '启用' : '停用'}</span></td>
                <td style={{ whiteSpace: 'nowrap' }}>
                  <span className="link" onClick={() => act(a.appId, 'TEST_CALL')}>模拟调用</span> ·{' '}
                  <span className="link" onClick={() => act(a.appId, 'ROTATE_SECRET')}>轮换密钥</span> ·{' '}
                  <span className="link" onClick={() => act(a.appId, a.active ? 'DISABLE' : 'ENABLE')}>{a.active ? '停用' : '启用'}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div></div>

      {showAdd && (
        <div className="modal-mask" onClick={() => setShowAdd(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="ph"><b>签发 PaaS 开放应用</b><button className="btn btn-sm right" onClick={() => setShowAdd(false)}>关闭</button></div>
            <form className="pb" onSubmit={create}>
              <div className="form-row"><label>应用名称</label><input className="ipt" value={form.appName} onChange={(e) => setForm({ ...form, appName: e.target.value })} required /></div>
              <div className="form-row">
                <label>合作类型</label>
                <select className="sel" value={form.partnerType} onChange={(e) => setForm({ ...form, partnerType: e.target.value })}>
                  <option value="DEALER_SAAS">DEALER_SAAS (经销商 SaaS)</option><option value="FLEET_API">FLEET_API (车队调度 API)</option>
                  <option value="INSURANCE_UBI">INSURANCE_UBI (保险 UBI)</option><option value="GOV_REGULATOR">GOV_REGULATOR (政务监管上报)</option>
                </select>
              </div>
              <div className="form-row"><label>Webhook 回调 URL</label><input className="ipt" value={form.webhookUrl} onChange={(e) => setForm({ ...form, webhookUrl: e.target.value })} /></div>
              <div className="form-row"><label>日调用配额</label><input className="ipt" type="number" value={form.dailyQuota} onChange={(e) => setForm({ ...form, dailyQuota: Number(e.target.value) })} /></div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                <button type="button" className="btn" onClick={() => setShowAdd(false)}>取消</button>
                <button type="submit" className="btn btn-primary">签发 AppKey</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

/* ==================== 5. 整车 SDV 软件定义 ==================== */
export function SdvView({ refreshTick }: { refreshTick: number }) {
  const [data, setData] = useState<{
    features: { featureCode: string; name: string; category: string; ecuDomain: string; monthlyPrice: number; description: string; activeSubscribers: number; enabled: boolean }[];
    monthlyRevenueCny: number;
  }>({ features: [], monthlyRevenueCny: 0 });

  useEffect(() => { adminApi.get<typeof data>('/api/v1/admin/sdv/overview').then(setData).catch(() => {}); }, [refreshTick]);

  return (
    <div>
      <div className="page-head">
        <h2>整车 SDV 软件定义平台</h2>
        <span className="desc">中央计算 + 区域控制器软硬解耦 · 200+ 原子化 ECU 服务订阅与月度 ARR 实时统计（与车主 App 订阅实时联动）</span>
      </div>
      <div className="kpi-grid">
        <div className="kpi"><div className="kpi-label">上线原子化订阅服务</div><div className="kpi-val">{data.features.length}<small>项</small></div></div>
        <div className="kpi"><div className="kpi-label">实时月度订阅收入 (MRR)</div><div className="kpi-val" style={{ color: '#00a870' }}>¥{(data.monthlyRevenueCny / 10000).toFixed(1)}<small>万/月</small></div></div>
        <div className="kpi"><div className="kpi-label">软件毛利率</div><div className="kpi-val">38.0<small>%</small></div></div>
      </div>
      <div className="panel"><div className="pb nopad">
        <table className="tbl">
          <thead><tr><th>服务编码</th><th>订阅功能名称</th><th>分类</th><th>目标 ECU 域</th><th>月订阅价</th><th>活跃订阅车主</th><th>功能说明</th></tr></thead>
          <tbody>
            {data.features.map((f) => (
              <tr key={f.featureCode}><td className="mono">{f.featureCode}</td><td><b>{f.name}</b></td><td><span className="badge b-info">{f.category}</span></td><td className="mono">{f.ecuDomain}</td><td><b>¥{f.monthlyPrice}/月</b></td><td><b style={{ color: '#00a870' }}>{f.activeSubscribers.toLocaleString()}</b></td><td>{f.description}</td></tr>
            ))}
          </tbody>
        </table>
      </div></div>
    </div>
  );
}

/* ==================== 6. 创新中心 11 大工业级模块（100% 精确子页签 + 真库持久化） ==================== */
const INNOVATION_META: Record<string, {
  title: string; desc: string; tabs?: string[];
  kpis: { l: string; v: string; s?: string }[];
  cols: { k: string; h: string; mono?: boolean }[];
  toggleField?: string; toggleVals?: [string, string];
}> = {
  twin: {
    title: '整车数字孪生与预测性维护 (Digital Twin)',
    desc: '整车 E/E 架构镜像 · PHM 故障预测与健康评分 · 数字主线全周期同步',
    tabs: ['① 整车 E/E 孪生', '② 故障预测与健康（PHM）', '③ 远程运维中心', '④ 数字主线（Digital Thread）'],
    kpis: [{ l: '数字孪生覆盖率', v: '100%', s: '1,200+ 字段镜像' }, { l: '端云同步 P95 延迟', v: '18 ms' }, { l: 'E/E 节点映射', v: '14 ECU' }],
    cols: [{ k: 'vehicleSn', h: '车辆 SN', mono: true }, { k: 'ecuCount', h: 'ECU 节点' }, { k: 'healthIndex', h: '健康指数' }, { k: 'soh', h: '电池 SOH (%)' }, { k: 'motorTempC', h: '电机温度 (℃)' }, { k: 'digitalThreadStage', h: '数字主线阶段' }, { k: 'syncLatencyMs', h: '同步延迟 (ms)' }],
  },
  v2x: {
    title: '5G-V2X 车路云一体化协同',
    desc: '城市级协同大屏 · RSU 路侧单元网络 · 绿波车速引导与 VRU 碰撞避让',
    tabs: ['① 城市级协同大屏', '② 6 大典型应用场景', '③ RSU 路侧网络', '④ 协同算法 / 消息集', '⑤ 运营效果报表'],
    kpis: [{ l: '在线 RSU 路侧单元', v: '3 组', s: '5G+C-V2X' }, { l: '平均协同延迟', v: '12.3 ms' }, { l: '盲区碰撞预警降低', v: '-65%' }],
    cols: [{ k: 'rsuCode', h: 'RSU 编号', mono: true }, { k: 'location', h: '部署路口' }, { k: 'connectedVehicles', h: '协同在网车数' }, { k: 'latencyMs', h: '空口延迟 (ms)' }, { k: 'scene', h: '启用协同场景' }, { k: 'status', h: '状态' }],
    toggleField: 'status', toggleVals: ['ONLINE', 'MAINTENANCE'],
  },
  ubi: {
    title: '保险 UBI 智驾联动中心',
    desc: '基于 200+ 骑行安全 DNA 特征联合保司动态定价 · 越安全保费越低',
    kpis: [{ l: '合作保司', v: '3 家', s: '众安/平安/人保' }, { l: '事故理赔率变化', v: '-65%' }, { l: '单车数据年收益', v: '¥38/年' }],
    cols: [{ k: 'policyNo', h: '保单号', mono: true }, { k: 'riderName', h: '车主' }, { k: 'vehicleSn', h: '车辆 SN', mono: true }, { k: 'safetyScore', h: '驾驶 DNA 分' }, { k: 'insurer', h: '承保机构' }, { k: 'discountPct', h: 'UBI 折扣 (%)' }, { k: 'finalPremium', h: '实缴保费 (¥)' }, { k: 'status', h: '状态' }],
  },
  carbon: {
    title: '碳账户与全国碳市场总览',
    desc: '三端碳账户 · 9 大交易所实时行情 · CCER 减排与 ESG 核算',
    tabs: ['① 三端碳账户总览', '② 9 大交易所行情', '③ CCER 减排项目', '④ 用户碳积分体系', '⑤ ESG 报告与披露', '⑥ 碳足迹产品溯源', '⑦ 碳金融与碳资产', '⑧ 政策合规与监管'],
    kpis: [{ l: 'CCER 现货均价', v: '¥86.4/吨', s: '+2.4% 环比' }, { l: '全网可交易碳池', v: '30,240 tCO₂e' }, { l: '合规核算标准', v: 'ISO 14067' }],
    cols: [{ k: 'exchange', h: '碳交易所' }, { k: 'priceCny', h: '当前碳价 (¥/吨)' }, { k: 'changePct', h: '24h 涨跌' }, { k: 'poolTons', h: '可交易持仓 (tCO₂e)' }, { k: 'status', h: '市场状态' }],
  },
  edge: {
    title: '边缘计算节点 (5G+MEC)',
    desc: '边云拓扑总览 · GPU 算力调度 · CloudPHM AI 模型灰度下发',
    tabs: ['① 边云拓扑总览', '② AI 模型灰度发布', '③ 节点算力调度', '④ 5G+MEC 协同', '⑤ 头部 5 家边云能力对标'],
    kpis: [{ l: '区域边缘集群', v: '3 节点', s: '华东/华南/西南' }, { l: '峰值推理 QPS', v: '106,600' }, { l: '模型版本', v: 'CloudPHM-v3.2' }],
    cols: [{ k: 'nodeId', h: '节点 ID', mono: true }, { k: 'region', h: '区域 MEC' }, { k: 'gpuUtil', h: 'GPU 利用率 (%)' }, { k: 'qps', h: '实时 QPS' }, { k: 'modelVersion', h: '模型版本', mono: true }, { k: 'latencyMs', h: '延迟 (ms)' }, { k: 'status', h: '状态' }],
    toggleField: 'status', toggleVals: ['HEALTHY', 'GRAY_UPDATING'],
  },
  factory: {
    title: '智能工厂与透明智造',
    desc: '产线数字孪生 · 边缘 AI 视觉质检 · AGV 智能调度 · 单车能耗监控',
    tabs: ['① 产线数字孪生', '② 边缘 AI 视觉质检', '③ AGV 智能调度', '④ 工厂能源管理', '⑤ 头部 5 家工厂能力对标'],
    kpis: [{ l: '日产能合计', v: '4,900 台/日' }, { l: 'AI 视觉质检良率', v: '99.79%' }, { l: '在网 AGV 小车', v: '98 台' }],
    cols: [{ k: 'lineCode', h: '产线编号', mono: true }, { k: 'factory', h: '工厂基地' }, { k: 'model', h: '在产车型' }, { k: 'dailyOutput', h: '日产量 (台)' }, { k: 'yieldRate', h: '一次良率 (%)' }, { k: 'agvOnline', h: 'AGV 在线' }, { k: 'status', h: '产线状态' }],
    toggleField: 'status', toggleVals: ['RUNNING', 'MAINTENANCE'],
  },
  data: {
    title: '车联网数据中台',
    desc: '全链路数仓分层（DWD/DWS/ADS）· 指标血缘 · 数据质量与鲜活度监控',
    kpis: [{ l: '核心数据资产表', v: '3 域', s: '时序/电池/渠道' }, { l: '平均质量评分', v: '99.95' }, { l: '冷热压缩比', v: '1:12' }],
    cols: [{ k: 'tableName', h: '资产表名', mono: true }, { k: 'domain', h: '数据域' }, { k: 'dailyRows', h: '日增数据量' }, { k: 'qualityScore', h: '质量评分' }, { k: 'freshness', h: '数据鲜活度' }, { k: 'owner', h: '责任团队' }],
  },
  charge: {
    title: '超充网络与光储充微电网运营',
    desc: 'OCPP 2.0.1 + ISO 15118 即插即充 · V2G 反向放电调峰 · 私桩闲时共享',
    kpis: [{ l: '接入协议标准', v: 'OCPP 2.0.1' }, { l: '单站综合 IRR', v: '28.4%' }, { l: 'V2G 调峰支持', v: '国网/南网' }],
    cols: [{ k: 'pileCode', h: '桩编号', mono: true }, { k: 'site', h: '站点名称' }, { k: 'protocol', h: '通信协议' }, { k: 'powerKw', h: '功率 (kW)' }, { k: 'solarPct', h: '光伏占比 (%)' }, { k: 'status', h: '运行状态' }],
    toggleField: 'status', toggleVals: ['CHARGING', 'IDLE'],
  },
  human: {
    title: 'AI 数字人助手中台',
    desc: '7×24 无人直播带货 · 全渠道智能客服 · 4S 门店 AR 导购数字员工',
    tabs: ['① 数字人形象工坊', '② 7×24 直播带货', '③ 全渠道智能客服', '④ 门店数字员工', '⑤ 车机 AI 副驾', '⑥ 多模态技术中台'],
    kpis: [{ l: '在岗数字人分身', v: '3 类' }, { l: '客服一次性解决率', v: '92.4%' }, { l: '直播带货今日 GMV', v: '¥42.86 万' }],
    cols: [{ k: 'agentId', h: '分身 ID', mono: true }, { k: 'name', h: '数字人名称' }, { k: 'scene', h: '部署场景' }, { k: 'sessionsToday', h: '今日服务/观看' }, { k: 'liveStatus', h: '在线状态' }],
    toggleField: 'liveStatus', toggleVals: ['LIVE', 'STANDBY'],
  },
  compliance: {
    title: '隐私计算与数据合规中心',
    desc: 'PIPL 个保法 / 等保三级 / EU 电池护照 · 区块链存证与保司联邦学习',
    tabs: ['① 合规态势驾驶舱', '② 区块链存证中心', '③ 联邦学习建模', '④ 可信数据空间', '⑤ 隐私计算节点', '⑥ 法规适配引擎'],
    kpis: [{ l: '法规 100% 适配', v: '9 大标准' }, { l: '链上存证篡改', v: '0 次' }, { l: '联邦学习模式', v: '数据不出域' }],
    cols: [{ k: 'standard', h: '合规标准/项目' }, { k: 'scope', h: '覆盖范围' }, { k: 'evidenceHash', h: '区块链存证哈希', mono: true }, { k: 'auditStatus', h: '合规状态' }, { k: 'lastVerified', h: '最近核验' }],
  },
  global: {
    title: '全球出海运营中心 (Global Ops)',
    desc: '欧洲 / 东南亚 / 北美海外仓调度 · 38 语言多币种 · EU 电池护照适配',
    tabs: ['① 全球地理分布', '② 国家落地适配', '③ 本地化能力中心', '④ 海外仓调度', '⑤ 全球合规认证', '⑥ 海外营销矩阵'],
    kpis: [{ l: '覆盖海外大区', v: '3 大区', s: 'EU/SEA/NA' }, { l: '海外在网车辆', v: '204,600 台' }, { l: '海外 ASP 溢价', v: '+28%' }],
    cols: [{ k: 'region', h: '海外大区' }, { k: 'hub', h: '海外仓/工厂' }, { k: 'currency', h: '结算币种' }, { k: 'languages', h: '本地化语言' }, { k: 'compliance', h: '准入认证' }, { k: 'activeVehicles', h: '在网车数' }, { k: 'status', h: '运营状态' }],
    toggleField: 'status', toggleVals: ['ACTIVE', 'EXPANDING'],
  },
};

export function InnovationHubView({ moduleKey, refreshTick, notify }: { moduleKey: string; refreshTick: number; notify: (m: string, e?: boolean) => void }) {
  const meta = INNOVATION_META[moduleKey];
  const [subTab, setSubTab] = useState(0);
  const [items, setItems] = useState<Record<string, unknown>[]>([]);
  const load = () => adminApi.get<Record<string, unknown>[]>(`/api/v1/admin/innovation/${moduleKey}`).then(setItems).catch(() => {});

  useEffect(() => { setSubTab(0); load(); }, [moduleKey, refreshTick]);

  const toggleItem = async (row: Record<string, unknown>) => {
    if (!meta.toggleField || !meta.toggleVals) return;
    const cur = String(row[meta.toggleField]);
    const next = cur === meta.toggleVals[0] ? meta.toggleVals[1] : meta.toggleVals[0];
    try {
      await adminApi.post(`/api/v1/admin/innovation/${moduleKey}`, { ...row, [meta.toggleField]: next });
      notify(`已将 ${String(row.itemId)} 状态切换为 ${next}（已持久化写入数据库与审计日志）`);
      load();
    } catch (err) { notify((err as Error).message, true); }
  };

  if (!meta) return null;

  return (
    <div>
      <div className="page-head">
        <h2>{meta.title}</h2>
        <span className="desc">{meta.desc}</span>
        <span className="badge b-purple acts">INNOVATION · PostgreSQL 实时持久化</span>
      </div>

      {meta.tabs && (
        <div className="tabs">
          {meta.tabs.map((lbl, idx) => (
            <div key={lbl} className={`tab ${subTab === idx ? 'on' : ''}`} onClick={() => setSubTab(idx)}>{lbl}</div>
          ))}
        </div>
      )}

      <div className="kpi-grid">
        {meta.kpis.map((k) => (
          <div className="kpi" key={k.l}>
            <div className="kpi-label">{k.l}</div>
            <div className="kpi-val">{k.v}</div>
            {k.s && <div className="kpi-sub">{k.s}</div>}
          </div>
        ))}
      </div>

      <div className="panel">
        <div className="ph">
          <b>{meta.tabs ? `${meta.tabs[subTab]} · 实时数据与操作闭环` : '实时运营与配置明细'} ({items.length})</b>
          <span className="badge b-green right">已接入审计与持久化</span>
        </div>
        <div className="pb nopad" style={{ overflowX: 'auto' }}>
          <table className="tbl">
            <thead>
              <tr>
                {meta.cols.map((c) => <th key={c.k}>{c.h}</th>)}
                <th>更新时间</th>
                {meta.toggleField && <th>操作</th>}
              </tr>
            </thead>
            <tbody>
              {items.map((row) => (
                <tr key={String(row.itemId)}>
                  {meta.cols.map((c) => (
                    <td key={c.k} className={c.mono ? 'mono' : ''}>
                      {c.k.toLowerCase().includes('status')
                        ? <span className={`badge ${['ONLINE', 'RUNNING', 'ACTIVE', 'HEALTHY', 'TRADING', 'COMPLIANT', 'LIVE', 'CHARGING'].includes(String(row[c.k])) ? 'b-green' : 'b-warn'}`}>{String(row[c.k] ?? '—')}</span>
                        : String(row[c.k] ?? '—')}
                    </td>
                  ))}
                  <td className="mono">{formatTime(String(row.updatedAt || ''))}</td>
                  {meta.toggleField && (
                    <td><button className="btn btn-sm" onClick={() => toggleItem(row)}>切换状态</button></td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
