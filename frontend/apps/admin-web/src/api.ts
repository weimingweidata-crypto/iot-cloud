import { createApiClient } from '@cloud/shared-api';

const BASE_URL = (import.meta as unknown as { env?: Record<string, string> }).env?.VITE_API_BASE_URL || 'http://localhost:8088';

export const adminApi = createApiClient(BASE_URL, 'cloud_admin_token', {
  refreshEndpoint: '/api/v1/admin/auth/refresh',
  refreshStorageKey: 'cloud_admin_refresh_token',
});

export function formatTime(iso: string | null | undefined): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('zh-CN', { hour12: false, month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

export const STATUS_BADGE: Record<string, [string, string]> = {
  RIDING: ['骑行中', 'b-green'],
  IDLE: ['已激活·静止', 'b-info'],
  OFFLINE: ['离线', 'b-gray'],
  IN_REPAIR: ['维修中', 'b-warn'],
  INACTIVE: ['未激活', 'b-purple'],
  SCRAPPED: ['已注销', 'b-gray'],
  WAIT: ['待处理', 'b-danger'],
  DOING: ['处理中', 'b-warn'],
  DONE: ['已闭环', 'b-green'],
  WAIT_DISPATCH: ['待派单', 'b-danger'],
  REPAIRING: ['维修中', 'b-warn'],
  WAIT_QC: ['待质检', 'b-info'],
  CLOSED: ['已闭环', 'b-green'],
  RUNNING: ['灰度中', 'b-purple'],
  PAUSED: ['已暂停', 'b-warn'],
  COMPLETED: ['已完成', 'b-green'],
  ROLLED_BACK: ['已回滚', 'b-danger'],
};
