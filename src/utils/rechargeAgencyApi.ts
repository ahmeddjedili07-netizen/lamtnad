import type {
  AdminAuthStatus,
  RechargeAgencyAdminOverview,
  RechargeAgencyLevel,
  RechargeAgencyPublicState,
} from '../types/rechargeAgency';

async function apiJson<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers ?? {}),
    },
  });
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || `تعذر إتمام الطلب (${res.status})`);
  }
  return data;
}

export function fetchAgencyStatus(userId: string): Promise<RechargeAgencyPublicState> {
  return apiJson<RechargeAgencyPublicState>(
    `/api/agency/status?userId=${encodeURIComponent(userId)}`
  );
}

export function requestAgencyActivation(payload: {
  requestId: string;
  userId: string;
  ownerName: string;
  agencyName: string;
  level: RechargeAgencyLevel;
}): Promise<{ ok?: boolean; duplicate?: boolean; message: string; state: RechargeAgencyPublicState }> {
  return apiJson('/api/agency/request-activation', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function sellAgencyCoins(payload: {
  requestId: string;
  userId: string;
  recipientId: string;
  recipientName: string;
  coinsAmount: number;
  note?: string;
}): Promise<{ ok?: boolean; duplicate?: boolean; message: string; state: RechargeAgencyPublicState }> {
  return apiJson('/api/agency/sell-coins', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function receiveAgencyTarget(payload: {
  requestId: string;
  userId: string;
  senderId: string;
  senderName: string;
  coinsAmount: number;
  note?: string;
}): Promise<{ ok?: boolean; duplicate?: boolean; message: string; state: RechargeAgencyPublicState }> {
  return apiJson('/api/agency/receive-target', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function requestAgencyWithdrawal(payload: {
  requestId: string;
  userId: string;
  amountUsd: number;
  method: string;
  destination: string;
}): Promise<{ ok?: boolean; duplicate?: boolean; message: string; state: RechargeAgencyPublicState }> {
  return apiJson('/api/agency/request-withdrawal', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function syncUnifiedWalletSpend(payload: {
  requestId: string;
  userId: string;
  coinsAmount: number;
  reason: string;
}): Promise<{ ok: boolean; agencyLinked?: boolean; state?: RechargeAgencyPublicState }> {
  return apiJson('/api/agency/sync-spend', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

// =========================================================================
// ADMIN API
// =========================================================================

function authHeader(token: string | null): Record<string, string> {
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export function fetchAdminAuthStatus(token: string | null): Promise<AdminAuthStatus> {
  return apiJson('/api/agency/admin/status', { headers: authHeader(token) });
}

export function claimAdminPassword(password: string): Promise<{ ok: boolean; token: string }> {
  return apiJson('/api/agency/admin/claim', {
    method: 'POST',
    body: JSON.stringify({ password }),
  });
}

export function loginAdminPassword(password: string): Promise<{ ok: boolean; token: string }> {
  return apiJson('/api/agency/admin/login', {
    method: 'POST',
    body: JSON.stringify({ password }),
  });
}

export function logoutAdminSession(token: string | null): Promise<{ ok: boolean }> {
  return apiJson('/api/agency/admin/logout', {
    method: 'POST',
    headers: authHeader(token),
  });
}

export function fetchAdminOverview(token: string): Promise<RechargeAgencyAdminOverview> {
  return apiJson('/api/agency/admin/overview', { headers: authHeader(token) });
}

export function adminCreateAgency(
  token: string,
  payload: {
    requestId: string;
    userId: string;
    ownerName: string;
    agencyName: string;
    level: RechargeAgencyLevel;
    confirmInitialPackage: boolean;
  }
): Promise<{ ok: boolean; message: string; overview: RechargeAgencyAdminOverview }> {
  return apiJson('/api/agency/admin/agencies', {
    method: 'POST',
    headers: authHeader(token),
    body: JSON.stringify(payload),
  });
}

export function adminUpdateAgency(
  token: string,
  agencyId: string,
  payload: { level?: RechargeAgencyLevel; status?: 'active' | 'suspended'; agencyName?: string }
): Promise<{ ok: boolean; message: string; overview: RechargeAgencyAdminOverview }> {
  return apiJson(`/api/agency/admin/agencies/${encodeURIComponent(agencyId)}`, {
    method: 'PATCH',
    headers: authHeader(token),
    body: JSON.stringify(payload),
  });
}

export function adminGrantPackage(
  token: string,
  agencyId: string,
  payload: { requestId: string; level: RechargeAgencyLevel; note?: string }
): Promise<{ ok: boolean; message: string; overview: RechargeAgencyAdminOverview }> {
  return apiJson(`/api/agency/admin/agencies/${encodeURIComponent(agencyId)}/purchase-package`, {
    method: 'POST',
    headers: authHeader(token),
    body: JSON.stringify(payload),
  });
}

export function adminAdjustBalance(
  token: string,
  agencyId: string,
  payload: { requestId: string; mode: 'add' | 'deduct'; coinsAmount: number; note?: string }
): Promise<{ ok: boolean; message: string; overview: RechargeAgencyAdminOverview }> {
  return apiJson(`/api/agency/admin/agencies/${encodeURIComponent(agencyId)}/adjust-balance`, {
    method: 'POST',
    headers: authHeader(token),
    body: JSON.stringify(payload),
  });
}

export function adminReviewPurchaseRequest(
  token: string,
  id: string,
  action: 'approve' | 'reject',
  note?: string
): Promise<{ ok: boolean; message: string; overview: RechargeAgencyAdminOverview }> {
  return apiJson(`/api/agency/admin/requests/${encodeURIComponent(id)}/${action}`, {
    method: 'POST',
    headers: authHeader(token),
    body: JSON.stringify({ note }),
  });
}

export function adminReviewWithdrawal(
  token: string,
  id: string,
  action: 'approve' | 'reject',
  note?: string
): Promise<{ ok: boolean; message: string; overview: RechargeAgencyAdminOverview }> {
  return apiJson(`/api/agency/admin/withdrawals/${encodeURIComponent(id)}/${action}`, {
    method: 'POST',
    headers: authHeader(token),
    body: JSON.stringify({ note }),
  });
}

export function adminUpdatePackage(
  token: string,
  level: RechargeAgencyLevel,
  payload: { priceUsd: number; baseCoins: number; bonusPercent: number }
): Promise<{ ok: boolean; message: string; overview: RechargeAgencyAdminOverview }> {
  return apiJson(`/api/agency/admin/packages/${level}`, {
    method: 'PATCH',
    headers: authHeader(token),
    body: JSON.stringify(payload),
  });
}

export function adminUpdateSettings(
  token: string,
  payload: {
    timeZone?: string;
    coinsPerUsd?: number;
    targetProfitPercent?: number;
    packageImmediateTargetPercent?: number;
  }
): Promise<{ ok: boolean; message: string; overview: RechargeAgencyAdminOverview }> {
  return apiJson('/api/agency/admin/settings', {
    method: 'PATCH',
    headers: authHeader(token),
    body: JSON.stringify(payload),
  });
}
