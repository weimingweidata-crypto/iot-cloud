import React from 'react';
import type { GeofenceItem, TrackPoint, VehicleItem } from '@cloud/shared-api';

/**
 * Projects lat/lng coordinates into a clean 800x420 SVG viewport for Shanghai/China demo points.
 */
function projectPoint(lat: number, lng: number, bounds: { minLat: number; maxLat: number; minLng: number; maxLng: number }) {
  const padX = 56, padY = 44, w = 800 - padX * 2, h = 420 - padY * 2;
  const latSpan = Math.max(0.03, bounds.maxLat - bounds.minLat);
  const lngSpan = Math.max(0.04, bounds.maxLng - bounds.minLng);
  const x = padX + ((lng - bounds.minLng) / lngSpan) * w;
  const y = padY + (1 - (lat - bounds.minLat) / latSpan) * h;
  return { x, y };
}

export function VehicleGeoMap({
  vehicles,
  fences = [],
  selectedId,
  onSelectVehicle,
}: {
  vehicles: VehicleItem[];
  fences?: GeofenceItem[];
  selectedId?: string | null;
  onSelectVehicle?: (v: VehicleItem) => void;
}) {
  const shanghaiFocus = vehicles.filter((v) => v.lat > 30.8 && v.lat < 31.5);
  const pts = shanghaiFocus.length >= 2 ? shanghaiFocus : vehicles;
  const bounds = pts.length
    ? {
        minLat: Math.min(...pts.map((p) => p.lat)) - 0.03,
        maxLat: Math.max(...pts.map((p) => p.lat)) + 0.03,
        minLng: Math.min(...pts.map((p) => p.lng)) - 0.04,
        maxLng: Math.max(...pts.map((p) => p.lng)) + 0.04,
      }
    : { minLat: 31.05, maxLat: 31.32, minLng: 121.32, maxLng: 121.58 };

  return (
    <div style={{ position: 'relative', background: '#0b1528', borderRadius: 10, overflow: 'hidden' }}>
      <svg viewBox="0 0 800 420" style={{ width: '100%', height: 340, display: 'block' }}>
        <defs>
          <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(148,163,184,0.08)" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="800" height="420" fill="#0b1528" />
        <rect width="800" height="420" fill="url(#grid)" />
        {/* Stylized arterial roads */}
        <path d="M 0 280 Q 260 220 520 260 T 800 180" fill="none" stroke="rgba(56,189,248,0.14)" strokeWidth="4" />
        <path d="M 160 0 Q 240 200 320 420" fill="none" stroke="rgba(56,189,248,0.12)" strokeWidth="3" />
        <path d="M 520 0 Q 500 180 620 420" fill="none" stroke="rgba(16,185,129,0.12)" strokeWidth="3" />

        {fences.filter((f) => f.enabled && f.centerLat && f.centerLng && f.centerLat > bounds.minLat && f.centerLat < bounds.maxLat).map((f) => {
          const c = projectPoint(f.centerLat!, f.centerLng!, bounds);
          const r = Math.max(24, Math.min(85, f.radiusMeters / 22));
          return (
            <g key={f.fenceId}>
              <circle cx={c.x} cy={c.y} r={r} fill="rgba(37,99,235,0.14)" stroke="#60a5fa" strokeWidth="1.8" strokeDasharray="6 4" />
              <text x={c.x} y={c.y - r - 6} fontSize="11" fill="#93c5fd" textAnchor="middle">{f.name}</text>
            </g>
          );
        })}

        {vehicles.map((v, idx) => {
          const inBounds = v.lat >= bounds.minLat && v.lat <= bounds.maxLat && v.lng >= bounds.minLng && v.lng <= bounds.maxLng;
          const p = inBounds
            ? projectPoint(v.lat, v.lng, bounds)
            : { x: 640 + (idx % 3) * 48, y: 340 - Math.floor(idx / 3) * 34 };
          const color = v.displayStatus === 'RIDING' ? '#22c55e'
            : v.displayStatus === 'IN_REPAIR' ? '#f59e0b'
            : v.displayStatus === 'OFFLINE' ? '#94a3b8' : '#38bdf8';
          const isSel = selectedId === v.vehicleId;
          return (
            <g key={v.vehicleId} style={{ cursor: 'pointer' }} onClick={() => onSelectVehicle?.(v)}>
              {isSel && <circle cx={p.x} cy={p.y} r={16} fill="none" stroke="#4fd6a5" strokeWidth="2.5" />}
              <circle cx={p.x} cy={p.y} r={7} fill={color} stroke="#fff" strokeWidth="2" />
              <text x={p.x + 11} y={p.y + 4} fontSize="10.5" fill="#e2e8f0" fontWeight="600">
                {v.sn.slice(-5)} ({v.socPercent}%)
              </text>
            </g>
          );
        })}
      </svg>
      <div style={{ position: 'absolute', left: 12, bottom: 10, display: 'flex', gap: 12, fontSize: 11, color: '#cbd5e1', background: 'rgba(15,23,42,.75)', padding: '4px 10px', borderRadius: 8 }}>
        <span>● <span style={{ color: '#22c55e' }}>骑行中</span></span>
        <span>● <span style={{ color: '#38bdf8' }}>在线静止</span></span>
        <span>● <span style={{ color: '#f59e0b' }}>维修/告警</span></span>
        <span>● <span style={{ color: '#94a3b8' }}>离线</span></span>
      </div>
    </div>
  );
}

export function TrackPlaybackMap({ points, progressPct, startLabel, endLabel }: {
  points: TrackPoint[];
  progressPct: number;
  startLabel: string;
  endLabel: string;
}) {
  if (!points || points.length === 0) {
    return <div style={{ padding: 48, textAlign: 'center', color: '#94a3b8' }}>请选择行程查看轨迹</div>;
  }
  const bounds = {
    minLat: Math.min(...points.map((p) => p.lat)) - 0.015,
    maxLat: Math.max(...points.map((p) => p.lat)) + 0.015,
    minLng: Math.min(...points.map((p) => p.lng)) - 0.02,
    maxLng: Math.max(...points.map((p) => p.lng)) + 0.02,
  };
  const proj = points.map((p) => projectPoint(p.lat, p.lng, bounds));
  const polyStr = proj.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

  const t = (Math.max(0, Math.min(100, progressPct)) / 100) * Math.max(1, proj.length - 1);
  const idx = Math.min(Math.floor(t), Math.max(0, proj.length - 2));
  const frac = t - idx;
  const a = proj[idx];
  const b = proj[Math.min(idx + 1, proj.length - 1)];
  const curX = a.x + (b.x - a.x) * frac;
  const curY = a.y + (b.y - a.y) * frac;
  const curPt = points[Math.min(idx, points.length - 1)];

  return (
    <div style={{ position: 'relative', background: '#0b1528', borderRadius: 10, overflow: 'hidden' }}>
      <svg viewBox="0 0 800 420" style={{ width: '100%', height: 340, display: 'block' }}>
        <rect width="800" height="420" fill="#0b1528" />
        <polyline points={polyStr} fill="none" stroke="#2563eb" strokeWidth="9" opacity="0.22" strokeLinecap="round" strokeLinejoin="round" />
        <polyline points={polyStr} fill="none" stroke="#38bdf8" strokeWidth="3.5" strokeDasharray="8 6" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx={proj[0].x} cy={proj[0].y} r="8" fill="#16a34a" stroke="#fff" strokeWidth="2.5" />
        <text x={proj[0].x + 12} y={proj[0].y + 4} fontSize="12" fill="#86efac">起点 · {startLabel}</text>
        <circle cx={proj[proj.length - 1].x} cy={proj[proj.length - 1].y} r="8" fill="#dc2626" stroke="#fff" strokeWidth="2.5" />
        <text x={proj[proj.length - 1].x - 10} y={proj[proj.length - 1].y - 12} fontSize="12" fill="#fca5a5" textAnchor="end">终点 · {endLabel}</text>
        <circle cx={curX} cy={curY} r="10" fill="#2563eb" stroke="#fff" strokeWidth="3" />
      </svg>
      <div style={{ position: 'absolute', right: 12, top: 10, background: 'rgba(15,23,42,.82)', color: '#e2e8f0', padding: '6px 11px', borderRadius: 8, fontSize: 11.5 }}>
        实时车速 <b style={{ color: '#4fd6a5' }}>{curPt.speedKmh} km/h</b> · 电量 <b>{curPt.socPercent}%</b>
      </div>
    </div>
  );
}

export function HBarList({ items }: { items: { label: string; value: number; text: string; color?: string }[] }) {
  const max = Math.max(1, ...items.map((i) => i.value));
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
      {items.map((it) => (
        <div key={it.label}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 3 }}>
            <span>{it.label}</span>
            <b style={{ color: '#0f172a' }}>{it.text}</b>
          </div>
          <div className="progress">
            <i style={{ width: `${Math.max(4, (it.value / max) * 100)}%`, background: it.color || undefined }} />
          </div>
        </div>
      ))}
    </div>
  );
}
