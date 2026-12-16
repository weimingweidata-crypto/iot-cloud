export interface ApiResponse<T> {
  code: string;
  message: string;
  data: T;
  traceId: string;
  timestamp: string;
}

export class ApiError extends Error {
  readonly code: string;
  readonly httpStatus: number;
  readonly traceId?: string;

  constructor(code: string, message: string, httpStatus: number, traceId?: string) {
    super(message);
    this.code = code;
    this.httpStatus = httpStatus;
    this.traceId = traceId;
  }
}

export interface VehicleItem {
  vehicleId: string;
  sn: string;
  vin: string;
  modelCode: string;
  modelName: string;
  color: string;
  factoryBatch: string;
  batterySn: string | null;
  storeId: string | null;
  storeName: string;
  ownerDisplay: string;
  activatedDate: string | null;
  warrantyExpireDate: string | null;
  totalMileageKm: number;
  totalRideCount: number;
  lifecycleStatus: 'INACTIVE' | 'ACTIVE' | 'IN_REPAIR' | 'SCRAPPED';
  displayStatus: 'RIDING' | 'IDLE' | 'OFFLINE' | 'IN_REPAIR' | 'INACTIVE' | 'SCRAPPED';
  socPercent: number;
  estimatedRangeKm: number;
  batteryTempC: number;
  connectionStatus: 'ONLINE' | 'OFFLINE';
  motionStatus: 'IDLE' | 'RIDING';
  lockStatus: 'LOCKED' | 'UNLOCKED';
  locationLabel: string;
  lat: number;
  lng: number;
  rowVersion: number;
}

export interface AlarmItem {
  alarmId: string;
  alarmNo: string;
  vehicleId: string;
  vehicleSn: string;
  alarmType: string;
  alarmTypeLabel: string;
  severity: 'CRITICAL' | 'IMPORTANT' | 'NORMAL';
  detail: string;
  locationLabel: string;
  status: 'WAIT' | 'DOING' | 'DONE';
  handlerName: string | null;
  linkedTicketNo: string | null;
  resolutionNote: string | null;
  riderRead: boolean;
  occurredAt: string;
  resolvedAt: string | null;
}

export interface CommandItem {
  commandId: string;
  vehicleId: string;
  vehicleSn: string;
  commandType: string;
  commandLabel: string;
  riskLevel: 'P0' | 'P1' | 'P2' | 'P3';
  idempotencyKey: string;
  issuerName: string;
  approvalCode: string | null;
  status: string;
  ackMessage: string;
  createdAt: string;
  ackAt: string | null;
}

export interface TrackPoint {
  lat: number;
  lng: number;
  speedKmh: number;
  socPercent: number;
  recordedAt?: string;
}

export interface RidingTripItem {
  tripId: string;
  vehicleId: string;
  vehicleSn: string;
  riderId: string | null;
  title: string;
  startLabel: string;
  endLabel: string;
  startedAt: string;
  endedAt: string;
  durationMinutes: number;
  distanceKm: number;
  avgSpeedKmh: number;
  maxSpeedKmh: number;
  startSoc: number;
  endSoc: number;
  co2SavedKg: number;
  eventTag: string;
  points: TrackPoint[];
}

export interface GeofenceItem {
  fenceId: string;
  name: string;
  fenceType: 'CIRCLE' | 'POLYGON';
  triggerMode: 'EXIT' | 'ENTER' | 'BOTH' | 'MOVE_ANY';
  centerLat: number | null;
  centerLng: number | null;
  radiusMeters: number;
  polygonPoints: { lat: number; lng: number }[];
  activeWindow: string;
  ownerScopeLabel: string;
  boundVehicleId: string | null;
  enabled: boolean;
  alertCount7d: number;
  createdAt: string;
}

export interface BatteryItem {
  batteryId: string;
  batterySn: string;
  spec: string;
  boundTarget: string;
  sohPercent: number;
  cycleCount: number;
  fullChargeCount: number;
  latestTempC: number;
  status: 'IN_STOCK' | 'NORMAL' | 'OVERHEAT_WARN' | 'RETIRING' | 'RETIRED';
  updatedAt: string;
}

export interface SwapCabinetItem {
  cabinetId: string;
  cabinetCode: string;
  siteName: string;
  city: string;
  lat: number;
  lng: number;
  totalSlots: number;
  emptySlots: number;
  fullSlots: number;
  todaySwapCount: number;
  status: 'ONLINE' | 'OFFLINE' | 'FAULT';
  operatorName: string;
}

export interface SwapOrderItem {
  orderId: string;
  orderNo: string;
  riderNameMasked: string;
  vehicleSn: string;
  cabinetCode: string;
  inBatterySn: string;
  outBatterySn: string;
  socDeltaPercent: number;
  feeDisplay: string;
  status: string;
  createdAt: string;
}

export interface FirmwareItem {
  firmwareId: string;
  fileName: string;
  targetComponent: string;
  targetModel: string;
  version: string;
  baselineVersion: string;
  fileSizeDisplay: string;
  signatureVerified: boolean;
  releaseNotes: string;
  status: string;
  publishedAt: string;
}

export interface OtaCampaignItem {
  campaignId: string;
  campaignNo: string;
  firmwareId: string;
  firmwareDisplay: string;
  targetScope: string;
  rolloutStrategy: string;
  totalCount: number;
  successCount: number;
  failedCount: number;
  successRatePercent: number;
  creatorName: string;
  status: 'RUNNING' | 'PAUSED' | 'COMPLETED' | 'ROLLED_BACK';
  createdAt: string;
}

export interface ServiceTicketItem {
  ticketId: string;
  ticketNo: string;
  type: 'REPAIR' | 'MAINTENANCE' | 'WARRANTY_CLAIM' | 'ACCIDENT';
  vehicleId: string;
  vehicleSn: string;
  description: string;
  storeId: string | null;
  storeName: string | null;
  engineerName: string | null;
  linkedAlarmNo: string | null;
  status: 'WAIT_DISPATCH' | 'REPAIRING' | 'WAIT_QC' | 'CLOSED';
  diagnosisNote: string | null;
  rating: number | null;
  slaDeadline: string;
  createdAt: string;
  closedAt: string | null;
}

export interface ServiceStoreItem {
  storeId: string;
  storeCode: string;
  orgId: string;
  name: string;
  level: string;
  authScope: string;
  address: string;
  lat: number;
  lng: number;
  stockCount: number;
  monthlyActivations: number;
  serviceScore: number;
  status: string;
}

export interface ClientAuthConfig {
  refreshEndpoint?: string;
  refreshStorageKey?: string;
}

export function createApiClient(baseUrl: string, tokenStorageKey: string, authConfig: ClientAuthConfig = {}) {
  const refreshKey = authConfig.refreshStorageKey || `${tokenStorageKey}_refresh`;
  const refreshEndpoint = authConfig.refreshEndpoint;
  let onUnauthorizedHandler: (() => void) | null = null;
  let inflightRefresh: Promise<boolean> | null = null;

  const getToken = () => localStorage.getItem(tokenStorageKey);
  const getRefreshToken = () => localStorage.getItem(refreshKey);

  const setToken = (token: string | null, refreshToken?: string | null) => {
    if (token) localStorage.setItem(tokenStorageKey, token);
    else localStorage.removeItem(tokenStorageKey);

    if (refreshToken !== undefined) {
      if (refreshToken) localStorage.setItem(refreshKey, refreshToken);
      else localStorage.removeItem(refreshKey);
    } else if (!token) {
      localStorage.removeItem(refreshKey);
    }
  };

  const setOnUnauthorized = (fn: () => void) => {
    onUnauthorizedHandler = fn;
  };

  async function tryRefresh(): Promise<boolean> {
    if (!refreshEndpoint) return false;
    const rt = getRefreshToken();
    if (!rt) return false;
    if (inflightRefresh) return inflightRefresh;

    inflightRefresh = (async () => {
      try {
        const res = await fetch(`${baseUrl}${refreshEndpoint}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refreshToken: rt }),
        });
        const json = (await res.json().catch(() => null)) as ApiResponse<{ accessToken: string; refreshToken?: string }> | null;
        if (res.ok && json?.code === 'OK' && json.data?.accessToken) {
          setToken(json.data.accessToken, json.data.refreshToken ?? rt);
          return true;
        }
        return false;
      } catch {
        return false;
      } finally {
        inflightRefresh = null;
      }
    })();

    return inflightRefresh;
  }

  async function request<T>(path: string, options: RequestInit = {}, allowRetry = true): Promise<T> {
    const token = getToken();
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string> | undefined),
    };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    const res = await fetch(`${baseUrl}${path}`, { ...options, headers });
    const json = (await res.json().catch(() => null)) as ApiResponse<T> | null;

    const isAuthExpired = res.status === 401 || json?.code === 'AUTH_TOKEN_EXPIRED';
    if (isAuthExpired && !path.includes('/auth/')) {
      if (allowRetry && (await tryRefresh())) {
        return request<T>(path, options, false);
      }
      setToken(null, null);
      onUnauthorizedHandler?.();
      throw new ApiError('AUTH_TOKEN_EXPIRED', '登录状态已失效，请重新登录', 401, json?.traceId);
    }

    if (!res.ok || !json || json.code !== 'OK') {
      throw new ApiError(
        json?.code || 'HTTP_ERROR',
        json?.message || `请求失败 (${res.status})`,
        res.status,
        json?.traceId
      );
    }
    return json.data;
  }

  return {
    baseUrl,
    getToken,
    getRefreshToken,
    setToken,
    setOnUnauthorized,
    get: <T>(path: string) => request<T>(path, { method: 'GET' }),
    post: <T>(path: string, body?: unknown, extraHeaders?: Record<string, string>) =>
      request<T>(path, {
        method: 'POST',
        body: body !== undefined ? JSON.stringify(body) : undefined,
        headers: extraHeaders,
      }),
    put: <T>(path: string, body?: unknown) =>
      request<T>(path, { method: 'PUT', body: body !== undefined ? JSON.stringify(body) : undefined }),
    patch: <T>(path: string, body?: unknown) =>
      request<T>(path, { method: 'PATCH', body: body !== undefined ? JSON.stringify(body) : undefined }),
    del: <T>(path: string) => request<T>(path, { method: 'DELETE' }),
  };
}
