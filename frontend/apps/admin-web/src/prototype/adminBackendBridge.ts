import type { AlarmItem, VehicleItem } from '@cloud/shared-api';
import { adminApi } from '../api';

interface DashboardSnapshot {
  totalVehicles?: number;
  onlineVehicles?: number;
  pendingAlarms?: number;
  pendingTickets?: number;
}

export interface LiveBackendSummary {
  connected: boolean;
  vehicleCount: number;
  onlineCount: number;
  openAlarmCount: number;
  openTicketCount: number;
  primaryVehicleId: string | null;
  primaryVehicleSn: string | null;
}

/**
 * Bridges real Spring Boot backend data & write operations into the
 * pixel-exact CloudDynamics Admin Prototype engine (Option A).
 */
export async function fetchLiveBackendSummary(): Promise<LiveBackendSummary> {
  try {
    const [overview, vehicles, alarms] = await Promise.all([
      adminApi.get<DashboardSnapshot>('/api/v1/admin/dashboard').catch(() => ({} as DashboardSnapshot)),
      adminApi.get<VehicleItem[]>('/api/v1/admin/vehicles'),
      adminApi.get<AlarmItem[]>('/api/v1/admin/alarms'),
    ]);
    const openAlarms = alarms.filter((a: AlarmItem) => a.status === 'WAIT').length;
    const primary = vehicles.find((v: VehicleItem) => v.connectionStatus === 'ONLINE') ?? vehicles[0] ?? null;
    return {
      connected: true,
      vehicleCount: overview.totalVehicles ?? vehicles.length,
      onlineCount: overview.onlineVehicles ?? vehicles.filter((v: VehicleItem) => v.connectionStatus === 'ONLINE').length,
      openAlarmCount: openAlarms || overview.pendingAlarms || 0,
      openTicketCount: overview.pendingTickets ?? 0,
      primaryVehicleId: primary?.vehicleId ?? null,
      primaryVehicleSn: primary?.sn ?? null,
    };
  } catch {
    return {
      connected: false,
      vehicleCount: 0,
      onlineCount: 0,
      openAlarmCount: 0,
      openTicketCount: 0,
      primaryVehicleId: null,
      primaryVehicleSn: null,
    };
  }
}

/**
 * Mirrors prototype remote-command / operational clicks to real Spring Boot APIs
 * silently in the background so both mock closed-loop UI and PostgreSQL stay in sync.
 */
export function bindPrototypeBackendMirror(getSummary: () => LiveBackendSummary, onSynced: () => void) {
  const w = window as unknown as {
    __cloudAdminToastHook?: (msg: string) => void;
  };
  w.__cloudAdminToastHook = (msg: string) => {
    const summary = getSummary();
    if (!summary.connected || !summary.primaryVehicleId) return;

    const cmdMap: Array<[string, string]> = [
      ['解锁', 'UNLOCK'],
      ['锁车', 'LOCK'],
      ['寻车', 'HONK_FIND'],
      ['鸣笛', 'HONK_FIND'],
      ['座桶', 'OPEN_SEAT'],
      ['大灯', 'HEADLIGHT'],
      ['故障', 'READ_FAULT'],
    ];

    for (const [kw, cmdType] of cmdMap) {
      if (msg.includes('下发') && msg.includes(kw)) {
        adminApi
          .post('/api/v1/admin/commands', {
            vehicleId: summary.primaryVehicleId,
            commandType: cmdType,
            approvalCode: 'PROTO-BRIDGE',
          })
          .then(() => onSynced())
          .catch(() => { /* prototype toast already displayed */ });
        break;
      }
    }
  };
}
