import React, { useEffect, useState } from 'react';
import type { VehicleItem } from '@cloud/shared-api';
import { ChevronLeft, Heart, Key, Plus, Send, Shield, Sparkles, Trash2 } from 'lucide-react';
import { riderApi } from './api';

export const JOURNEY_GROUPS: { tag: string; name: string; screens: { id: string; label: string }[] }[] = [
  { tag: '01·入门', name: '注册 / 认证 / 交付', screens: [{ id: 'login', label: '登录' }, { id: 'kyc', label: '实名认证' }, { id: 'delivery', label: '交付中心' }, { id: 'bind', label: '绑定车辆' }] },
  { tag: '02·日常', name: '日常出行核心', screens: [{ id: 'home', label: '首页·车况' }, { id: 'control', label: '车辆控制' }, { id: 'keyshare', label: '数字钥匙' }, { id: 'find', label: 'AR 寻车' }, { id: 'riding', label: '骑行数据' }, { id: 'report', label: '骑行周报' }, { id: 'message', label: '消息告警' }] },
  { tag: '03·智能', name: '智驾 / 孪生 / OTA', screens: [{ id: 'adas', label: '物联网智驾 L2+' }, { id: 'twin', label: '数字孪生' }, { id: 'ota', label: '整车 OTA 中心' }, { id: 'health', label: '车辆体检' }, { id: 'security', label: '安全防盗' }] },
  { tag: '04·能源', name: '能源 / 充电 / 碳', screens: [{ id: 'battery', label: '物联网能源中心' }, { id: 'charge', label: '充电网络地图' }, { id: 'carbon', label: '碳账户' }] },
  { tag: '05·服务', name: '服务 / 助手 / 调度', screens: [{ id: 'service', label: '服务网络' }, { id: 'assistant', label: 'AI 出行助理' }, { id: 'plan', label: 'AI 智慧出行调度' }] },
  { tag: '06·会员', name: '会员 / 订阅 / 保险', screens: [{ id: 'me', label: '我的' }, { id: 'mall', label: '积分商城' }, { id: 'subscribe', label: '功能订阅商城' }, { id: 'insurance', label: 'UBI 智驾保' }] },
  { tag: '07·价值', name: '透明 / 开放 / 合规 / 出海', screens: [{ id: 'factory', label: '工厂直播' }, { id: 'dev', label: '开发者中心' }, { id: 'privacy', label: '数据隐私中心' }, { id: 'global', label: '海外版 Global' }] },
  { tag: '08·创新', name: '创新中心（7 项）', screens: [{ id: 'helmet', label: '智能头盔联动' }, { id: 'fleet', label: '车队管理 B 端' }, { id: 'custom', label: '众创定制' }, { id: 'family', label: '亲子家庭模式' }, { id: 'community', label: '骑行社区' }, { id: 'cockpit', label: '智能座舱' }, { id: 'academy', label: '车主学院' }] },
  { tag: '09·新基建', name: '5 大新基建', screens: [{ id: 'scenes', label: '智能场景中心' }, { id: 'familyPro', label: '家庭账号 Pro' }, { id: 'academyPro', label: '骑行学院 Pro' }, { id: 'aihelp', label: 'AI 智享客服' }, { id: 'credit', label: '信用钱包' }] },
  { tag: '10·整车智能', name: '整车智能化（8 屏）', screens: [{ id: 'diag', label: '整车智能诊断' }, { id: 'cross', label: '4 品牌互联' }, { id: 'hud', label: 'HUD 抬头投屏' }, { id: 'nvh', label: 'NVH 静音工程' }, { id: 'climate', label: '气候自适应' }, { id: 'coach', label: 'AI 骑行教练' }, { id: 'lca', label: '整车碳足迹' }, { id: 'familyGuard', label: '亲情守护' }] },
];

export function Stage2ScreenRenderer({
  screen,
  activeVehicle,
  goBack,
  goTo,
  showToast,
  refreshCore,
}: {
  screen: string;
  activeVehicle: VehicleItem | null;
  goBack: () => void;
  goTo: (s: string) => void;
  showToast: (m: string, err?: boolean) => void;
  refreshCore: () => Promise<void>;
}) {
  const [ext, setExt] = useState<Record<string, unknown>>({});
  const [mall, setMall] = useState<{ pointsBalance: number; products: { productId: string; title: string; pointsCost: number; category: string; stock: number; badge: string }[]; orders: { orderId: string; productTitle: string; pickupCode: string; pointsCost: number }[] } | null>(null);
  const [keys, setKeys] = useState<{ keyId: string; granteeName: string; granteePhone: string; permissionLevel: string; status: string; expiresAt: string }[]>([]);
  const [subs, setSubs] = useState<{ features: { featureCode: string; name: string; category: string; monthlyPrice: number; description: string; activeSubscribers: number }[]; subscribedCodes: string[] }>({ features: [], subscribedCodes: [] });
  const [scenes, setScenes] = useState<{ sceneId: string; name: string; triggerExpr: string; actionExpr: string; enabled: boolean; triggeredCount: number }[]>([]);
  const [family, setFamily] = useState<{ memberId: string; memberName: string; relationRole: string; permissionTier: number; maxSpeedLimitKmh: number; geofenceGuardEnabled: boolean }[]>([]);
  const [posts, setPosts] = useState<{ postId: string; authorName: string; tag: string; content: string; likes: number }[]>([]);
  const [carbon, setCarbon] = useState<{ carbonBalanceTons: number; estimatedValueCny: number; exchanges: Record<string, unknown>[]; trades: { tradeId: string; tonsCo2: number; totalCny: number; exchangeName: string }[] } | null>(null);
  const [innovItems, setInnovItems] = useState<Record<string, unknown>[]>([]);

  // Interactive form states
  const [keyName, setKeyName] = useState('');
  const [keyPhone, setKeyPhone] = useState('');
  const [sceneName, setSceneName] = useState('');
  const [sceneTrigger, setSceneTrigger] = useState('电量 < 20%');
  const [sceneAction, setSceneAction] = useState('自动规划最近换电柜');
  const [famName, setFamName] = useState('');
  const [famRole, setFamRole] = useState('CHILD');
  const [famSpeed, setFamSpeed] = useState(15);
  const [postText, setPostText] = useState('');
  const [chatInput, setChatInput] = useState('');
  const [chatLog, setChatLog] = useState<{ role: 'ai' | 'user'; text: string; action?: string }[]>([
    { role: 'ai', text: '你好！我是物联网 AI 管家小星，可实时查询爱车续航、换电柜、OTA 固件与一键预约保养报修。' },
  ]);
  const [customColor, setCustomColor] = useState('极光青');
  const [customBattery, setCustomBattery] = useState('72V 32Ah 长续航');

  const saveExt = async (patch: Record<string, unknown>, toastMsg?: string) => {
    try {
      const updated = await riderApi.patch<Record<string, unknown>>('/api/v1/app/extensions', patch);
      setExt(updated);
      if (toastMsg) showToast(toastMsg);
    } catch (err) { showToast((err as Error).message, true); }
  };

  useEffect(() => {
    riderApi.get<Record<string, unknown>>('/api/v1/app/extensions').then(setExt).catch(() => {});
    if (screen === 'mall') riderApi.get<typeof mall>('/api/v1/app/mall').then(setMall).catch(() => {});
    if (screen === 'keyshare' && activeVehicle) riderApi.get<typeof keys>(`/api/v1/app/vehicles/${activeVehicle.vehicleId}/keys`).then(setKeys).catch(() => {});
    if (screen === 'subscribe' || screen === 'battery') riderApi.get<typeof subs>('/api/v1/app/subscriptions').then(setSubs).catch(() => {});
    if (screen === 'scenes') riderApi.get<typeof scenes>('/api/v1/app/scenes').then(setScenes).catch(() => {});
    if (screen === 'familyPro' || screen === 'family' || screen === 'familyGuard') riderApi.get<typeof family>('/api/v1/app/family').then(setFamily).catch(() => {});
    if (screen === 'community') riderApi.get<typeof posts>('/api/v1/app/community').then(setPosts).catch(() => {});
    if (screen === 'carbon' || screen === 'lca' || screen === 'battery') riderApi.get<typeof carbon>('/api/v1/app/carbon').then(setCarbon).catch(() => {});
    if (['charge', 'factory', 'insurance', 'twin', 'global', 'dev'].includes(screen)) {
      const keyMap: Record<string, string> = { charge: 'charge', factory: 'factory', insurance: 'ubi', twin: 'twin', global: 'global', dev: 'data' };
      riderApi.get<Record<string, unknown>[]>(`/api/v1/app/innovation/${keyMap[screen]}`).then(setInnovItems).catch(() => {});
    }
  }, [screen, activeVehicle?.vehicleId]);

  const titleMap: Record<string, string> = Object.fromEntries(JOURNEY_GROUPS.flatMap((g) => g.screens.map((s) => [s.id, s.label])));
  const Nav = () => (
    <div className="navbar">
      <button className="back-btn" onClick={goBack}><ChevronLeft size={18} /></button>
      <b>{titleMap[screen] || screen}</b>
      <span style={{ width: 32 }} />
    </div>
  );

  // 1. Mall
  if (screen === 'mall' && mall) {
    return (
      <div>
        <Nav />
        <div className="hero-card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div><div style={{ fontSize: 11, color: '#94a3b8' }}>当前可用积分</div><b style={{ fontSize: 28 }}>{mall.pointsBalance}</b></div>
          <button className="a-btn" style={{ width: 'auto', padding: '8px 14px', fontSize: 12 }} onClick={async () => {
            const res = await riderApi.post<{ pointsBalance: number }>('/api/v1/app/mall/checkin');
            setMall({ ...mall, pointsBalance: res.pointsBalance });
            showToast('每日签到成功 +10 积分！');
            await refreshCore();
          }}>每日签到 +10</button>
        </div>
        <div className="sec-h"><b>积分好物兑换</b></div>
        {mall.products.map((p) => (
          <div key={p.productId} className="a-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <b style={{ fontSize: 13 }}>{p.title}</b>
              <div style={{ fontSize: 11, color: '#64748b', marginTop: 2 }}>{p.category} · 库存 {p.stock} · <b style={{ color: '#008a60' }}>{p.pointsCost} 积分</b></div>
            </div>
            <button className="a-btn" style={{ width: 'auto', padding: '6px 12px', fontSize: 11.5 }} onClick={async () => {
              try {
                const ord = await riderApi.post<{ pickupCode: string }>('/api/v1/app/mall/redeem', { productId: p.productId });
                showToast(`兑换成功！核销取货码：${ord.pickupCode}`);
                setMall(await riderApi.get<typeof mall>('/api/v1/app/mall'));
                await refreshCore();
              } catch (err) { showToast((err as Error).message, true); }
            }}>兑换</button>
          </div>
        ))}
        {mall.orders.length > 0 && (
          <>
            <div className="sec-h"><b>我的兑换记录 ({mall.orders.length})</b></div>
            {mall.orders.map((o) => (
              <div key={o.orderId} className="a-card"><b style={{ fontSize: 12.5 }}>{o.productTitle}</b><div style={{ fontSize: 11, color: '#008a60', marginTop: 2 }}>取货码：{o.pickupCode} · -{o.pointsCost} 积分</div></div>
            ))}
          </>
        )}
      </div>
    );
  }

  // 2. Digital Keys
  if (screen === 'keyshare') {
    return (
      <div>
        <Nav />
        <div className="a-card">
          <b style={{ fontSize: 13.5 }}><Key size={14} style={{ verticalAlign: -2 }} /> 分享数字钥匙（1 车最多 5 把 · CCC 3.0）</b>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 10 }}>
            <input className="a-ipt" placeholder="接收人称呼（如：同事小王）" value={keyName} onChange={(e) => setKeyName(e.target.value)} />
            <input className="a-ipt" placeholder="接收人手机号" value={keyPhone} onChange={(e) => setKeyPhone(e.target.value)} />
            <button className="a-btn" onClick={async () => {
              if (!activeVehicle || !keyName.trim()) return showToast('请输入接收人称呼', true);
              try {
                await riderApi.post(`/api/v1/app/vehicles/${activeVehicle.vehicleId}/keys`, { granteeName: keyName, granteePhone: keyPhone, permissionLevel: 'RIDE_ONLY', validHours: 48 });
                setKeyName(''); setKeyPhone('');
                setKeys(await riderApi.get<typeof keys>(`/api/v1/app/vehicles/${activeVehicle.vehicleId}/keys`));
                showToast('已签发 48 小时数字钥匙');
              } catch (err) { showToast((err as Error).message, true); }
            }}>立即签发临时数字钥匙</button>
          </div>
        </div>
        <div className="sec-h"><b>已分享钥匙 ({keys.filter((k) => k.status === 'ACTIVE').length}/5)</b></div>
        {keys.map((k) => (
          <div key={k.keyId} className="a-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <b style={{ fontSize: 13 }}>{k.granteeName}</b> <span className="chip" style={{ background: k.status === 'ACTIVE' ? '#dcfce7' : '#f1f5f9', color: k.status === 'ACTIVE' ? '#15803d' : '#64748b' }}>{k.status}</span>
              <div style={{ fontSize: 11, color: '#64748b', marginTop: 2 }}>{k.permissionLevel} · {k.granteePhone || '蓝牙近场钥匙'}</div>
            </div>
            {k.status === 'ACTIVE' && (
              <button className="back-btn" style={{ color: '#dc2626' }} onClick={async () => {
                await riderApi.post(`/api/v1/app/keys/${k.keyId}/revoke`);
                if (activeVehicle) setKeys(await riderApi.get<typeof keys>(`/api/v1/app/vehicles/${activeVehicle.vehicleId}/keys`));
                showToast('数字钥匙已立即撤销');
              }}><Trash2 size={15} /></button>
            )}
          </div>
        ))}
      </div>
    );
  }

  // 3. SDV Subscriptions
  if (screen === 'subscribe') {
    return (
      <div>
        <Nav />
        <div className="hero-card">
          <div style={{ fontSize: 11, color: '#7dd8b5' }}>SOA 软硬解耦 · 软件定义车型</div>
          <b style={{ fontSize: 18 }}>已开通 {subs.subscribedCodes.length} 项智能订阅</b>
          <div style={{ fontSize: 11.5, color: '#cbd5e1', marginTop: 4 }}>硬件一次预埋，功能按月随开随停，实时同步至管理端 SDV 平台</div>
        </div>
        {subs.features.map((f) => {
          const on = subs.subscribedCodes.includes(f.featureCode);
          return (
            <div key={f.featureCode} className="a-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
              <div>
                <b style={{ fontSize: 13 }}>{f.name}</b> <span className="chip" style={{ background: '#eef4ff', color: '#2563eb' }}>¥{f.monthlyPrice}/月</span>
                <div style={{ fontSize: 11, color: '#64748b', marginTop: 3 }}>{f.description}</div>
              </div>
              <button className={`tg ${on ? 'on' : ''}`} onClick={async () => {
                const res = await riderApi.post<typeof subs>('/api/v1/app/subscriptions/toggle', { featureCode: f.featureCode, vehicleId: activeVehicle?.vehicleId, subscribe: !on });
                setSubs(res);
                showToast(!on ? `已开通「${f.name}」` : `已退订「${f.name}」`);
              }} />
            </div>
          );
        })}
      </div>
    );
  }

  // 4. Smart Scenes
  if (screen === 'scenes') {
    return (
      <div>
        <Nav />
        <div className="a-card">
          <b style={{ fontSize: 13.5 }}><Sparkles size={14} style={{ verticalAlign: -2 }} /> 创建智能自动化场景 (IF-THEN)</b>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 8 }}>
            <input className="a-ipt" placeholder="场景名称（如：下班自动预热手把）" value={sceneName} onChange={(e) => setSceneName(e.target.value)} />
            <input className="a-ipt" placeholder="触发条件 IF" value={sceneTrigger} onChange={(e) => setSceneTrigger(e.target.value)} />
            <input className="a-ipt" placeholder="执行动作 THEN" value={sceneAction} onChange={(e) => setSceneAction(e.target.value)} />
            <button className="a-btn" onClick={async () => {
              if (!sceneName.trim()) return;
              await riderApi.post('/api/v1/app/scenes', { name: sceneName, triggerExpr: sceneTrigger, actionExpr: sceneAction });
              setSceneName('');
              setScenes(await riderApi.get<typeof scenes>('/api/v1/app/scenes'));
              showToast('自动化场景已保存生效');
            }}><Plus size={14} style={{ verticalAlign: -2 }} /> 保存场景规则</button>
          </div>
        </div>
        {scenes.map((s) => (
          <div key={s.sceneId} className="a-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
            <div>
              <b style={{ fontSize: 13 }}>{s.name}</b>
              <div style={{ fontSize: 11, color: '#64748b', marginTop: 2 }}>IF {s.triggerExpr} → THEN {s.actionExpr}</div>
            </div>
            <button className={`tg ${s.enabled ? 'on' : ''}`} onClick={async () => {
              await riderApi.patch(`/api/v1/app/scenes/${s.sceneId}/toggle`, { enabled: !s.enabled });
              setScenes(await riderApi.get<typeof scenes>('/api/v1/app/scenes'));
              showToast(`场景「${s.name}」已${!s.enabled ? '开启' : '关闭'}`);
            }} />
          </div>
        ))}
      </div>
    );
  }

  // 5. Family / FamilyPro / FamilyGuard
  if (screen === 'familyPro' || screen === 'family' || screen === 'familyGuard') {
    return (
      <div>
        <Nav />
        <div className="a-card">
          <b style={{ fontSize: 13.5 }}><Shield size={14} style={{ verticalAlign: -2 }} /> 家庭账号 6 级权限 · GB 17761 限速守护</b>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 8 }}>
            <input className="a-ipt" placeholder="家人称呼（如：奶奶/儿子）" value={famName} onChange={(e) => setFamName(e.target.value)} />
            <div style={{ display: 'flex', gap: 8 }}>
              <select className="a-ipt" value={famRole} onChange={(e) => setFamRole(e.target.value)}>
                <option value="CHILD">儿童/青少年 (限速≤15)</option>
                <option value="ELDER">银发老人 (限速≤20)</option>
                <option value="SPOUSE">配偶 (限速≤25)</option>
              </select>
              <input className="a-ipt" type="number" style={{ width: 95 }} value={famSpeed} onChange={(e) => setFamSpeed(Number(e.target.value))} />
            </div>
            <button className="a-btn" onClick={async () => {
              try {
                await riderApi.post('/api/v1/app/family', { memberName: famName, relationRole: famRole, permissionTier: famRole === 'SPOUSE' ? 5 : 2, maxSpeedLimitKmh: famSpeed });
                setFamName('');
                setFamily(await riderApi.get<typeof family>('/api/v1/app/family'));
                showToast('家庭守护成员已添加');
              } catch (err) { showToast((err as Error).message, true); }
            }}>添加家庭守护成员</button>
          </div>
        </div>
        {family.map((m) => (
          <div key={m.memberId} className="a-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <b style={{ fontSize: 13 }}>{m.memberName}</b> <span className="chip" style={{ background: '#fce7f3', color: '#be185d' }}>L{m.permissionTier} · 限速 {m.maxSpeedLimitKmh}km/h</span>
              <div style={{ fontSize: 11, color: '#64748b', marginTop: 2 }}>角色：{m.relationRole} · 电子围栏守护 + 摔倒 SOS 自动拨号</div>
            </div>
            <button className="back-btn" style={{ color: '#dc2626' }} onClick={async () => {
              await riderApi.del(`/api/v1/app/family/${m.memberId}`);
              setFamily(await riderApi.get<typeof family>('/api/v1/app/family'));
              showToast('已移除家庭成员');
            }}><Trash2 size={14} /></button>
          </div>
        ))}
      </div>
    );
  }

  // 6. Community
  if (screen === 'community') {
    return (
      <div>
        <Nav />
        <div className="a-card">
          <div style={{ display: 'flex', gap: 8 }}>
            <input className="a-ipt" placeholder="分享你的骑行里程或省电心得..." value={postText} onChange={(e) => setPostText(e.target.value)} />
            <button className="a-btn" style={{ width: 'auto', padding: '0 14px' }} onClick={async () => {
              if (!postText.trim()) return;
              await riderApi.post('/api/v1/app/community', { tag: '车友动态', content: postText });
              setPostText('');
              setPosts(await riderApi.get<typeof posts>('/api/v1/app/community'));
              showToast('动态已发布到骑行社区！');
            }}>发布</button>
          </div>
        </div>
        {posts.map((p) => (
          <div key={p.postId} className="a-card">
            <div style={{ display: 'flex', justifyContent: 'space-between' }}><b style={{ fontSize: 13 }}>{p.authorName}</b><span className="chip" style={{ background: '#e6f7f1', color: '#008a60' }}>#{p.tag}</span></div>
            <div style={{ fontSize: 12.5, margin: '6px 0', color: '#334155' }}>{p.content}</div>
            <button style={{ border: 'none', background: '#fef2f2', color: '#dc2626', borderRadius: 999, padding: '3px 10px', fontSize: 11, cursor: 'pointer' }} onClick={async () => {
              await riderApi.post(`/api/v1/app/community/${p.postId}/like`);
              setPosts(await riderApi.get<typeof posts>('/api/v1/app/community'));
            }}><Heart size={11} style={{ verticalAlign: -1 }} /> 赞 {p.likes}</button>
          </div>
        ))}
      </div>
    );
  }

  // 7. Battery Energy Center & Carbon & LCA
  if (screen === 'battery' || screen === 'carbon' || screen === 'lca') {
    const v2gOn = Boolean(ext.v2gAutoEnabled ?? true);
    return (
      <div>
        <Nav />
        <div className="hero-card">
          <div style={{ fontSize: 11, color: '#7dd8b5' }}>CLOUD ENERGY · BaaS + V2G + 碳资产</div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 4 }}>
            <b style={{ fontSize: 26 }}>¥{((carbon?.estimatedValueCny ?? 160.7) + 8420).toLocaleString()}</b>
            <span style={{ fontSize: 11, color: '#4fd6a5' }}>碳持仓 {carbon?.carbonBalanceTons ?? 1.86} tCO₂e</span>
          </div>
          <div style={{ fontSize: 11.5, color: '#cbd5e1', marginTop: 6 }}>电池估值 ¥8,420 · V2G 调峰月收益 ¥{String(ext.v2gMonthlyIncome ?? 32.6)} · 碳账户实时可交易</div>
        </div>
        <div className="a-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div><b style={{ fontSize: 13 }}>V2G 晚高峰自动反向放电调峰</b><div style={{ fontSize: 11, color: '#64748b' }}>18:00-22:00 接入国网调峰，收益自动入账</div></div>
          <button className={`tg ${v2gOn ? 'on' : ''}`} onClick={() => saveExt({ v2gAutoEnabled: !v2gOn }, `V2G 自动调峰已${!v2gOn ? '开启' : '关闭'}`)} />
        </div>
        <div className="a-card">
          <b style={{ fontSize: 13.5 }}>上海环交所 CCER 一键碳变现</b>
          <div style={{ fontSize: 11.5, color: '#64748b', margin: '4px 0 10px' }}>当前实时碳价 ¥86.4 / 吨 · 符合 ISO 14067 / GB/T 24040</div>
          <button className="a-btn" onClick={async () => {
            try {
              const t = await riderApi.post<{ totalCny: number }>('/api/v1/app/carbon/sell', { tonsCo2: 0.2, exchangeName: '上海环交所 CCER' });
              showToast(`碳交易成交！卖出 0.2 tCO₂e，¥${t.totalCny} 已入账余额`);
              setCarbon(await riderApi.get<typeof carbon>('/api/v1/app/carbon'));
              await refreshCore();
            } catch (err) { showToast((err as Error).message, true); }
          }}>立即卖出 0.2 tCO₂e（预计到账 ¥17.28）</button>
        </div>
        {carbon?.trades.map((tr) => (
          <div key={tr.tradeId} className="a-card"><b style={{ fontSize: 12.5 }}>{tr.exchangeName}</b><div style={{ fontSize: 11, color: '#008a60' }}>成交 {tr.tonsCo2} tCO₂e · +¥{tr.totalCny}</div></div>
        ))}
      </div>
    );
  }

  // 8. AI Assistant & AI Customer Service
  if (screen === 'assistant' || screen === 'aihelp') {
    const ask = async (q: string) => {
      if (!q.trim()) return;
      setChatLog((prev) => [...prev, { role: 'user', text: q }]);
      setChatInput('');
      try {
        const res = await riderApi.post<{ reply: string; suggestedAction: string }>('/api/v1/app/ai/chat', { vehicleId: activeVehicle?.vehicleId, prompt: q });
        setChatLog((prev) => [...prev, { role: 'ai', text: res.reply, action: res.suggestedAction }]);
      } catch (err) { showToast((err as Error).message, true); }
    };
    return (
      <div>
        <Nav />
        <div style={{ padding: '0 12px 10px', display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {['查一下电量和附近换电柜', '检测可用 OTA 升级', '刹车有点异响怎么预约维修'].map((q) => (
            <button key={q} onClick={() => ask(q)} style={{ border: '1px solid #cbd5e1', background: '#fff', borderRadius: 999, padding: '4px 10px', fontSize: 11, cursor: 'pointer' }}>{q}</button>
          ))}
        </div>
        {chatLog.map((m, idx) => (
          <div key={idx} className="a-card" style={{ background: m.role === 'user' ? '#e6f7f1' : '#fff', marginLeft: m.role === 'user' ? 42 : 12, marginRight: m.role === 'user' ? 12 : 30 }}>
            <div style={{ fontSize: 11, color: '#64748b', marginBottom: 3 }}>{m.role === 'ai' ? '🤖 小星 AI 管家' : '我'}</div>
            <div style={{ fontSize: 12.5 }}>{m.text}</div>
            {m.action === 'NAV_SERVICE' && <button className="a-btn" style={{ marginTop: 8, padding: '6px 10px', fontSize: 11.5 }} onClick={() => goTo('service')}>前往服务/换电/报修 →</button>}
            {m.action === 'NAV_HEALTH' && <button className="a-btn" style={{ marginTop: 8, padding: '6px 10px', fontSize: 11.5 }} onClick={() => goTo('health')}>前往车辆体检与 OTA →</button>}
          </div>
        ))}
        <div className="a-card" style={{ display: 'flex', gap: 8 }}>
          <input className="a-ipt" value={chatInput} onChange={(e) => setChatInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && ask(chatInput)} placeholder="向小星提问..." />
          <button className="a-btn" style={{ width: 'auto', padding: '0 14px' }} onClick={() => ask(chatInput)}><Send size={15} /></button>
        </div>
      </div>
    );
  }

  // 9. All Remaining Prototype Screens (KYC, Delivery, Find, ADAS, Twin, OTA, Charge, Plan, Insurance, Factory, Dev, Privacy, Global, Helmet, Fleet, Custom, Cockpit, Academy, AcademyPro, Credit, Diag, Cross, HUD, NVH, Climate, Coach)
  const renderToggleCard = (title: string, desc: string, stateKey: string) => {
    const val = Boolean(ext[stateKey] ?? true);
    return (
      <div className="a-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div><b style={{ fontSize: 13 }}>{title}</b><div style={{ fontSize: 11, color: '#64748b' }}>{desc}</div></div>
        <button className={`tg ${val ? 'on' : ''}`} onClick={() => saveExt({ [stateKey]: !val }, `${title} 已${!val ? '开启' : '关闭'}`)} />
      </div>
    );
  };

  return (
    <div>
      <Nav />
      <div className="hero-card">
        <div style={{ fontSize: 11, color: '#7dd8b5' }}>CLOUD DYNAMICS · {screen.toUpperCase()}</div>
        <b style={{ fontSize: 18 }}>{titleMap[screen] || screen}</b>
        <div style={{ fontSize: 11.5, color: '#cbd5e1', marginTop: 4 }}>
          {activeVehicle ? `已关联车辆：${activeVehicle.modelName} (${activeVehicle.sn})` : '实时云端同步中'}
        </div>
      </div>

      {screen === 'kyc' && (
        <div className="a-card">
          <b style={{ fontSize: 13.5 }}>实名认证状态：{ext.kycVerified ? '✅ 已通过实名核验' : '待认证'}</b>
          <div style={{ fontSize: 12, color: '#64748b', margin: '6px 0 12px' }}>信用分 {String(ext.creditScore ?? 782)} · 享有 ¥{String(ext.depositWaiverLimit ?? 3000)} 换电/租车免押额度</div>
          <button className="a-btn" onClick={() => saveExt({ kycVerified: true, creditScore: 795 }, '实名活体核验已更新并同步金融权益')}>刷新信用与实名认证</button>
        </div>
      )}

      {screen === 'delivery' && (
        <div className="a-card">
          <b style={{ fontSize: 13.5 }}>新车交付 23 项 PDI 核验清单</b>
          {['车架号 VIN 与 T-Box 核验', '三电健康与 SOH 100% 校验', '刹车灯光与胎压安全测试', 'APP 无感控车与质保起算'].map((it) => (
            <div key={it} style={{ padding: '8px 0', borderBottom: '1px solid #f1f5f9', fontSize: 12.5 }}>✅ {it}</div>
          ))}
          <button className="a-btn" style={{ marginTop: 10 }} onClick={() => saveExt({ pdiConfirmed: true }, '交付仪式确认完成！欢迎加入物联网车主大家庭')}>确认完成交付核验</button>
        </div>
      )}

      {screen === 'find' && (
        <div className="a-card" style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 34, margin: '8px 0' }}>🧭 12.4 m</div>
          <b style={{ fontSize: 14 }}>UWB 厘米级 AR 寻车指引（正前方 2 点钟方向）</b>
          <div style={{ fontSize: 11.5, color: '#64748b', margin: '6px 0 12px' }}>{activeVehicle?.locationLabel}</div>
          <button className="a-btn" onClick={() => goTo('control')}>进入控车台一键鸣笛闪光 →</button>
        </div>
      )}

      {screen === 'custom' && (
        <div className="a-card">
          <b style={{ fontSize: 13.5 }}>C2M 众创定制 · 工厂直连排产</b>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 10 }}>
            <select className="a-ipt" value={customColor} onChange={(e) => setCustomColor(e.target.value)}>
              <option>极光青（限量版）</option><option>星空灰</option><option>月光白</option><option>曜石黑</option>
            </select>
            <select className="a-ipt" value={customBattery} onChange={(e) => setCustomBattery(e.target.value)}>
              <option>72V 32Ah 长续航（140km）</option><option>48V 24Ah 磷酸铁锂（90km）</option>
            </select>
            <button className="a-btn" onClick={() => saveExt({ customOrder: { customColor, customBattery } }, `已提交 C2M 定制单：${customColor} · ${customBattery}`)}>提交工厂直连定制单</button>
          </div>
        </div>
      )}

      {screen === 'plan' && (
        <div className="a-card">
          <b style={{ fontSize: 13.5 }}>AI 6 段多模式出行链 & 顺风撮合</b>
          <div style={{ fontSize: 12, color: '#475569', marginTop: 6, lineHeight: 1.7 }}>
            推荐方案：物联网 V3 → 莘庄南门换电 (30s) → 地铁 1 号线 → 陆家嘴<br />
            总耗时 <b>46 分钟</b> · 费用 <b>¥6.5</b> · 顺风捎单可赚 <b style={{ color: '#008a60' }}>+¥18</b>
          </div>
          <button className="a-btn" style={{ marginTop: 10 }} onClick={() => saveExt({ maasOrderAccepted: true }, '已接取顺风撮合行程，路线已下发车机导航')}>一键启动 MaaS 智能导航</button>
        </div>
      )}

      {screen === 'adas' && (<>{renderToggleCard('毫米波雷达 BSD 盲区预警', '后方来车 0.8s 震动车把预警', 'adasBsd')}{renderToggleCard('AEB 主动防碰撞提醒', '前车急刹仪表红光告警', 'adasAeb')}{renderToggleCard('跌倒检测自动 SOS', 'F1 0.962 端侧算法，摔倒自动外呼', 'adasSos')}</>)}
      {screen === 'climate' && (<>{renderToggleCard('低温电池自预热 (-30℃)', '出发前 10 分钟自动预热电芯', 'climatePreheat')}{renderToggleCard('雨雪湿地防滑模式 (IPX7)', '限制起步峰值扭矩防打滑', 'climateRain')}</>)}
      {screen === 'hud' && renderToggleCard('5 寸车载 HUD 抬头投屏 (BLE 5.3)', '38ms 低延迟同步导航转向与来电', 'hudEnabled')}
      {screen === 'nvh' && renderToggleCard('NVH 58dB 静音工程模式', 'FOC 正弦波矢量静音电控调校', 'nvhQuiet')}
      {screen === 'helmet' && renderToggleCard('智能头盔转向灯同步 & 蓝牙对讲', '已配对 Cloud Helmet Pro', 'helmetSync')}
      {screen === 'privacy' && (<>{renderToggleCard('UBI 安全驾驶数据授权变现', '联邦学习数据不出域，保费立减', 'privacyUbi')}{renderToggleCard('位置轨迹 PIPL 端到端加密', '仅本人授权可见', 'privacyEnc')}</>)}
      {screen === 'global' && (
        <div className="a-card">
          <b style={{ fontSize: 13.5 }}>多语言 / 多币种切换 (Global 28 国)</b>
          <div style={{ display: 'flex', gap: 6, marginTop: 10 }}>
            {[['zh-CN', '简体中文 · CNY'], ['en-US', 'English · USD'], ['de-DE', 'Deutsch · EUR']].map(([code, lbl]) => (
              <button key={code} className="a-btn" style={{ padding: '7px 8px', fontSize: 11, background: ext.globalLang === code ? '#2563eb' : '#0f172a' }} onClick={() => saveExt({ globalLang: code }, `已切换国际区域：${lbl}`)}>{lbl}</button>
            ))}
          </div>
        </div>
      )}

      {(screen === 'academy' || screen === 'academyPro') && (
        <div className="a-card">
          <b style={{ fontSize: 13.5 }}>GB 17761-2024 骑行学院 · 学-练-考-证</b>
          <div style={{ fontSize: 12, color: '#64748b', margin: '6px 0 10px' }}>已完成 3/3 必修安全课程 · 已获「物联网安全骑士」认证勋章</div>
          <button className="a-btn" onClick={() => saveExt({ academyExamPassed: true }, '模拟考满分通过！+20 成长值已发放')}>参加每日安全答题挑战</button>
        </div>
      )}

      {screen === 'credit' && (
        <div className="a-card">
          <b style={{ fontSize: 13.5 }}>8 维骑行信用分：{String(ext.creditScore ?? 782)}（极好）</b>
          <div style={{ fontSize: 12, color: '#64748b', marginTop: 6 }}>免押租换电额度 ¥3,000 · 绿色金融授信利率直降 30bp · PIPL 合规</div>
        </div>
      )}

      {screen === 'ota' && <div className="a-card"><b style={{ fontSize: 13.5 }}>整车多 ECU 固件管理</b><div style={{ fontSize: 12, color: '#64748b', margin: '6px 0 10px' }}>T-Box / 仪表 / 控制器 / BMS 差分安全升级</div><button className="a-btn" onClick={() => goTo('health')}>进入车辆体检执行在线 OTA 升级 →</button></div>}
      {screen === 'diag' && <div className="a-card"><b style={{ fontSize: 13.5 }}>CAN 总线整车智能诊断</b><div style={{ fontSize: 12, color: '#64748b', margin: '6px 0 10px' }}>AI 故障预测 + 4S 授权店直连透明报价</div><button className="a-btn" onClick={() => goTo('health')}>查看 23 项实时电控体检报告 →</button></div>}
      {screen === 'cross' && <div className="a-card"><b style={{ fontSize: 13.5 }}>4 品牌互联互通（一码通用）</b><div style={{ fontSize: 12, color: '#64748b', marginTop: 4 }}>支持物联网 / 雅迪 / 爱玛 / 九号 / 台铃标准换电接口协议互通</div></div>}
      {screen === 'cockpit' && renderToggleCard('多模态智能座舱场景桌面', '语音 + 导航卡片 + 能量回收实时显示', 'cockpitScene')}
      {screen === 'fleet' && <div className="a-card"><b style={{ fontSize: 13.5 }}>B 端车队骑手工作台</b><div style={{ fontSize: 12, color: '#64748b', marginTop: 4 }}>今日接单 28 单 · 准点率 98.6% · 换电月卡无限次生效中</div></div>}
      {screen === 'coach' && <div className="a-card"><b style={{ fontSize: 13.5 }}>AI 骑行教练 · 6 维安全评分 94 分</b><div style={{ fontSize: 12, color: '#64748b', marginTop: 4 }}>弯道倾角平稳 · 急刹频率低于 92% 骑友 · 推荐保持经济挡续航 +14%</div></div>}

      {innovItems.length > 0 && (
        <>
          <div className="sec-h"><b>实时云端同步数据 ({innovItems.length})</b></div>
          {innovItems.map((it, idx) => (
            <div key={String(it.itemId || idx)} className="a-card">
              <div style={{ fontSize: 12, display: 'flex', flexDirection: 'column', gap: 3 }}>
                {Object.entries(it).filter(([k]) => k !== 'itemId' && k !== 'updatedAt').slice(0, 5).map(([k, v]) => (
                  <div key={k} style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: '#64748b' }}>{k}</span>
                    <b>{String(v)}</b>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </>
      )}
    </div>
  );
}
