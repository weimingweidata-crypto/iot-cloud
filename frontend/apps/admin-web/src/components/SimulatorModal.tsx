import React, { useState } from 'react';
import type { VehicleItem } from '@polar/shared-api';
import { adminApi } from '../api';

export function SimulatorModal({
  vehicles,
  onClose,
  onSuccess,
}: {
  vehicles: VehicleItem[];
  onClose: () => void;
  onSuccess: (msg: string) => void;
}) {
  const [sn, setSn] = useState(vehicles[0]?.sn || 'YD2026080012345');
  const [lat, setLat] = useState(31.1124);
  const [lng, setLng] = useState(121.3856);
  const [locationLabel, setLocationLabel] = useState('上海·闵行 莘庄商务区');
  const [socPercent, setSocPercent] = useState(74);
  const [speedKmh, setSpeedKmh] = useState(0);
  const [batteryTempC, setBatteryTempC] = useState(31);
  const [faultCode, setFaultCode] = useState('');
  const [mileageDeltaKm, setMileageDeltaKm] = useState(0);
  const [displacementWhileLockedM, setDisplacementWhileLockedM] = useState(0);
  const [recordTrip, setRecordTrip] = useState(false);
  const [loading, setLoading] = useState(false);

  const applyPreset = (preset: string) => {
    if (preset === 'normal_trip') {
      setLat(31.188); setLng(121.436); setLocationLabel('上海·徐汇 漕溪北路');
      setSocPercent(68); setSpeedKmh(19.5); setBatteryTempC(33); setFaultCode('');
      setMileageDeltaKm(5.4); setDisplacementWhileLockedM(0); setRecordTrip(true);
    } else if (preset === 'overheat') {
      setLat(31.1124); setLng(121.3856); setLocationLabel('上海·闵行 地下车库充电区');
      setSocPercent(62); setSpeedKmh(0); setBatteryTempC(60.5); setFaultCode('');
      setMileageDeltaKm(0); setDisplacementWhileLockedM(0); setRecordTrip(false);
    } else if (preset === 'fence_breach') {
      setLat(31.1580); setLng(121.4420); setLocationLabel('上海·徐汇（已超出莘庄 1.2km 围栏）');
      setSocPercent(72); setSpeedKmh(22); setBatteryTempC(32); setFaultCode('');
      setMileageDeltaKm(3.2); setDisplacementWhileLockedM(0); setRecordTrip(false);
    } else if (preset === 'fault_p19') {
      setLat(31.1130); setLng(121.3870); setLocationLabel('上海·闵行 沪闵公路');
      setSocPercent(45); setSpeedKmh(0); setBatteryTempC(42); setFaultCode('P19');
      setMileageDeltaKm(0); setDisplacementWhileLockedM(0); setRecordTrip(false);
    } else if (preset === 'tow') {
      setLat(31.1160); setLng(121.3910); setLocationLabel('上海·闵行 异动位移');
      setSocPercent(75); setSpeedKmh(0); setBatteryTempC(29); setFaultCode('');
      setMileageDeltaKm(0); setDisplacementWhileLockedM(145); setRecordTrip(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await adminApi.post<{ triggeredAlarms: { alarmNo: string; alarmTypeLabel: string }[] }>('/api/v1/iot/telemetry', {
        vehicleSn: sn,
        lat: Number(lat),
        lng: Number(lng),
        locationLabel,
        socPercent: Number(socPercent),
        speedKmh: Number(speedKmh),
        batteryTempC: Number(batteryTempC),
        batterySoh: 99.2,
        lockStatus: speedKmh > 0 ? 'UNLOCKED' : 'LOCKED',
        headlightOn: false,
        sentryEnabled: speedKmh === 0,
        faultCode: faultCode.trim() || null,
        mileageDeltaKm: Number(mileageDeltaKm),
        displacementWhileLockedM: Number(displacementWhileLockedM),
        recordTrip,
      });
      const alarmMsg = res.triggeredAlarms.length
        ? `，规则引擎触发 ${res.triggeredAlarms.length} 条告警（${res.triggeredAlarms.map((a) => a.alarmTypeLabel).join(' / ')}）`
        : '';
      onSuccess(`设备遥测上报成功（${sn}）${alarmMsg}`);
      onClose();
    } catch (err) {
      onSuccess(`上报失败: ${(err as Error).message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-mask" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="ph">
          <b>T-Box 设备遥测模拟器（实时联调）</b>
          <span className="badge b-green">POST /api/v1/iot/telemetry</span>
          <button className="btn btn-sm right" onClick={onClose}>关闭</button>
        </div>
        <form className="pb" onSubmit={handleSubmit}>
          <div style={{ marginBottom: 12 }}>
            <div style={{ fontSize: 11.5, color: '#64748b', marginBottom: 6 }}>一键场景预设（直接验证规则引擎、告警与轨迹闭环）：</div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              <button type="button" className="btn btn-sm" onClick={() => applyPreset('normal_trip')}>🛵 模拟骑行 + 切分行程</button>
              <button type="button" className="btn btn-sm btn-danger" onClick={() => applyPreset('overheat')}>🔥 BMS 高温 60.5℃</button>
              <button type="button" className="btn btn-sm btn-danger" onClick={() => applyPreset('fence_breach')}>📍 驶出围栏越界</button>
              <button type="button" className="btn btn-sm btn-danger" onClick={() => applyPreset('fault_p19')}>⚡ 上报故障码 P19</button>
              <button type="button" className="btn btn-sm btn-danger" onClick={() => applyPreset('tow')}>🚨 拖车异动 145m</button>
            </div>
          </div>

          <div className="grid-2">
            <div className="form-row">
              <label>目标车辆 SN</label>
              <select className="sel" value={sn} onChange={(e) => setSn(e.target.value)}>
                {vehicles.map((v) => <option key={v.vehicleId} value={v.sn}>{v.sn} ({v.modelName})</option>)}
              </select>
            </div>
            <div className="form-row">
              <label>位置描述</label>
              <input className="ipt" value={locationLabel} onChange={(e) => setLocationLabel(e.target.value)} />
            </div>
            <div className="form-row">
              <label>纬度 (Lat)</label>
              <input className="ipt" type="number" step="0.0001" value={lat} onChange={(e) => setLat(Number(e.target.value))} />
            </div>
            <div className="form-row">
              <label>经度 (Lng)</label>
              <input className="ipt" type="number" step="0.0001" value={lng} onChange={(e) => setLng(Number(e.target.value))} />
            </div>
            <div className="form-row">
              <label>电量 SOC (%)</label>
              <input className="ipt" type="number" min="0" max="100" value={socPercent} onChange={(e) => setSocPercent(Number(e.target.value))} />
            </div>
            <div className="form-row">
              <label>实时车速 (km/h)</label>
              <input className="ipt" type="number" step="0.5" min="0" value={speedKmh} onChange={(e) => setSpeedKmh(Number(e.target.value))} />
            </div>
            <div className="form-row">
              <label>电池温度 (℃)</label>
              <input className="ipt" type="number" step="0.5" value={batteryTempC} onChange={(e) => setBatteryTempC(Number(e.target.value))} />
            </div>
            <div className="form-row">
              <label>故障码 (可选，如 P19 / B07)</label>
              <input className="ipt" value={faultCode} onChange={(e) => setFaultCode(e.target.value)} placeholder="留空表示无故障" />
            </div>
            <div className="form-row">
              <label>本次里程增量 (km)</label>
              <input className="ipt" type="number" step="0.1" min="0" value={mileageDeltaKm} onChange={(e) => setMileageDeltaKm(Number(e.target.value))} />
            </div>
            <div className="form-row">
              <label>锁车态位移 (m，&gt;30m 触发拖车报警)</label>
              <input className="ipt" type="number" min="0" value={displacementWhileLockedM} onChange={(e) => setDisplacementWhileLockedM(Number(e.target.value))} />
            </div>
          </div>

          <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14, fontSize: 12.5 }}>
            <input type="checkbox" checked={recordTrip} onChange={(e) => setRecordTrip(e.target.checked)} />
            同步切分并写入一条新的骑行行程（RidingTrip）
          </label>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <button type="button" className="btn" onClick={onClose}>取消</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? '上报中...' : '立即上报设备遥测'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
