import type { VipAuditLogEntry, VipLevelNumber, VipSystemState } from '../types/app';

export const COINS_PER_VIP_POINT = 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

export interface VipLevelRule {
  level: VipLevelNumber;
  label: string;
  requiredPoints: number;
  maintenancePoints: number; // Strictly 50% of requiredPoints
  durationDays: number; // 30 for VIP1-5, 90 (3m) for VIP6-8, 180 (6m) for VIP9-10
  durationLabelAr: string;
  primary: string;
  accent: string;
}

/**
 * Exact approved VIP 1–10 specification.
 * DO NOT modify values or add VIP 11+.
 */
export const VIP_LEVEL_RULES: readonly VipLevelRule[] = [
  { level: 1, label: 'VIP 1', requiredPoints: 500, maintenancePoints: 250, durationDays: 30, durationLabelAr: '30 يومًا', primary: '#64748B', accent: '#E2E8F0' },
  { level: 2, label: 'VIP 2', requiredPoints: 2_000, maintenancePoints: 1_000, durationDays: 30, durationLabelAr: '30 يومًا', primary: '#0D9488', accent: '#99F6E4' },
  { level: 3, label: 'VIP 3', requiredPoints: 4_000, maintenancePoints: 2_000, durationDays: 30, durationLabelAr: '30 يومًا', primary: '#2563EB', accent: '#BFDBFE' },
  { level: 4, label: 'VIP 4', requiredPoints: 10_000, maintenancePoints: 5_000, durationDays: 30, durationLabelAr: '30 يومًا', primary: '#9333EA', accent: '#FFD700' },
  { level: 5, label: 'VIP 5', requiredPoints: 20_000, maintenancePoints: 10_000, durationDays: 30, durationLabelAr: '30 يومًا', primary: '#D97706', accent: '#FEF08A' },
  { level: 6, label: 'VIP 6', requiredPoints: 30_000, maintenancePoints: 15_000, durationDays: 90, durationLabelAr: '3 أشهر', primary: '#BE123C', accent: '#FDE68A' },
  { level: 7, label: 'VIP 7', requiredPoints: 80_000, maintenancePoints: 40_000, durationDays: 90, durationLabelAr: '3 أشهر', primary: '#7C3AED', accent: '#FDE047' },
  { level: 8, label: 'VIP 8', requiredPoints: 100_000, maintenancePoints: 50_000, durationDays: 90, durationLabelAr: '3 أشهر', primary: '#0284C7', accent: '#7DD3FC' },
  { level: 9, label: 'VIP 9', requiredPoints: 300_000, maintenancePoints: 150_000, durationDays: 180, durationLabelAr: '6 أشهر', primary: '#B45309', accent: '#FFE066' },
  { level: 10, label: 'VIP 10', requiredPoints: 500_000, maintenancePoints: 250_000, durationDays: 180, durationLabelAr: '6 أشهر', primary: '#991B1B', accent: '#FFD700' },
] as const;

export const COIN_TO_VIP_TABLE: readonly { coins: number; points: number }[] = [
  { coins: 250_000, points: 250 },
  { coins: 500_000, points: 500 },
  { coins: 1_000_000, points: 1_000 },
  { coins: 2_000_000, points: 2_000 },
  { coins: 5_000_000, points: 5_000 },
  { coins: 10_000_000, points: 10_000 },
  { coins: 20_000_000, points: 20_000 },
  { coins: 50_000_000, points: 50_000 },
];

export function getVipRule(level: number): VipLevelRule | undefined {
  return VIP_LEVEL_RULES.find((r) => r.level === level);
}

/** Exact integer conversion: 1,000 Coins = 1 VIP Point (no rounding inflation) */
export function convertCoinsToVipPoints(coins: number): number {
  if (!Number.isFinite(coins) || coins < COINS_PER_VIP_POINT) return 0;
  return Math.floor(coins / COINS_PER_VIP_POINT);
}

export function isTierActive(isoDate: string | null | undefined, nowMs: number = Date.now()): boolean {
  if (!isoDate) return false;
  const ts = new Date(isoDate).getTime();
  return Number.isFinite(ts) && ts > nowMs;
}

export function getRemainingDays(isoDate: string | null | undefined, nowMs: number = Date.now()): number {
  if (!isoDate) return 0;
  const ts = new Date(isoDate).getTime();
  if (!Number.isFinite(ts) || ts <= nowMs) return 0;
  return Math.ceil((ts - nowMs) / DAY_MS);
}

export function formatExpiryShort(isoDate: string | null | undefined): string {
  if (!isoDate) return '—';
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return '—';
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function createInitialVipSystemState(): VipSystemState {
  const expirations: Record<number, string | null> = {
    1: null,
    2: null,
    3: null,
    4: null,
    5: null,
    6: null,
    7: null,
    8: null,
    9: null,
    10: null,
  };

  return {
    currentTier: 0,
    vipPoints: 0,
    tierExpirations: expirations,
    processedRequestIds: [],
    auditLogs: [],
  };
}

function addDays(baseMs: number, days: number): string {
  return new Date(baseMs + days * DAY_MS).toISOString();
}

export interface VipActionResult {
  ok: boolean;
  error?: string;
  nextState: VipSystemState;
  coinsDelta: number;
  log?: VipAuditLogEntry;
}

/**
 * Atomic coin → VIP points conversion (1,000 Coins = 1 VIP Point).
 * Uses strict idempotency guard (`requestId`) to prevent double counting.
 */
export function executeCoinToVipConversion(params: {
  state: VipSystemState;
  availableCoins: number;
  coinsToSpend: number;
  requestId: string;
  userId: string;
  userName: string;
  nowMs?: number;
}): VipActionResult {
  const { state, availableCoins, coinsToSpend, requestId, userId, userName, nowMs = Date.now() } = params;

  if (state.processedRequestIds.includes(requestId)) {
    return { ok: false, error: 'تم تنفيذ هذا الطلب مسبقًا (منع التكرار).', nextState: state, coinsDelta: 0 };
  }

  const wholePoints = convertCoinsToVipPoints(coinsToSpend);
  if (wholePoints <= 0) {
    return { ok: false, error: 'الحد الأدنى للتحويل هو 1,000 كوينز (نقطة VIP واحدة).', nextState: state, coinsDelta: 0 };
  }

  const exactCoinsRequired = wholePoints * COINS_PER_VIP_POINT;
  if (availableCoins < exactCoinsRequired) {
    return { ok: false, error: 'رصيد الكوينز غير كافٍ لإتمام التحويل.', nextState: state, coinsDelta: 0 };
  }

  const pointsBefore = state.vipPoints;
  const pointsAfter = pointsBefore + wholePoints;
  const log: VipAuditLogEntry = {
    id: `vip-log-${nowMs}`,
    requestId,
    type: 'convert_coins',
    userId,
    userName,
    tierBefore: state.currentTier,
    tierAfter: state.currentTier,
    pointsRequired: exactCoinsRequired,
    pointsBefore,
    pointsAfter,
    timestamp: new Date(nowMs).toISOString(),
    renewedLevels: [],
    skippedExpiredLevels: [],
    expirationsBefore: { ...state.tierExpirations },
    expirationsAfter: { ...state.tierExpirations },
    note: `تحويل ${exactCoinsRequired.toLocaleString('en-US')} كوينز إلى ${wholePoints.toLocaleString('en-US')} نقطة VIP.`,
  };

  return {
    ok: true,
    coinsDelta: -exactCoinsRequired,
    log,
    nextState: {
      ...state,
      vipPoints: pointsAfter,
      processedRequestIds: [requestId, ...state.processedRequestIds].slice(0, 200),
      auditLogs: [log, ...state.auditLogs].slice(0, 100),
    },
  };
}

/**
 * Atomic VIP Upgrade with exact stacking rules:
 * - VIP 1–5: 30 days each; active lower tiers accumulate +30 days.
 * - VIP 6–8: 3 months (90 days) each; active lower tiers accumulate duration.
 * - VIP 8 → VIP 9 (while VIP 8 active): VIP 8 extends to 12 months (adds +270d on top of 90d), VIP 9 gets 6 months (180d).
 * - VIP 9 → VIP 10 (continuous path): VIP 10 = 6m (180d), VIP 9 += 6m (12m total), VIP 8 += 6m (18m total).
 * - Expired lower tiers are NEVER resurrected or recalculated.
 */
export function executeVipUpgrade(params: {
  state: VipSystemState;
  targetLevel: VipLevelNumber;
  requestId: string;
  userId: string;
  userName: string;
  nowMs?: number;
}): VipActionResult {
  const { state, targetLevel, requestId, userId, userName, nowMs = Date.now() } = params;

  if (state.processedRequestIds.includes(requestId)) {
    return { ok: false, error: 'تم تنفيذ طلب الترقية مسبقًا.', nextState: state, coinsDelta: 0 };
  }

  const rule = getVipRule(targetLevel);
  if (!rule) {
    return { ok: false, error: 'مستوى VIP غير معتمد.', nextState: state, coinsDelta: 0 };
  }

  if (targetLevel <= state.currentTier) {
    return { ok: false, error: 'يمكن الترقية إلى مستوى أعلى من مستواك الحالي فقط.', nextState: state, coinsDelta: 0 };
  }

  if (state.vipPoints < rule.requiredPoints) {
    return {
      ok: false,
      error: `تحتاج إلى ${rule.requiredPoints.toLocaleString('en-US')} نقطة VIP للترقية إلى ${rule.label}.`,
      nextState: state,
      coinsDelta: 0,
    };
  }

  const beforeMap: Record<number, string | null> = { ...state.tierExpirations };
  const afterMap: Record<number, string | null> = { ...state.tierExpirations };
  const renewedLevels: number[] = [];
  const skippedExpiredLevels: number[] = [];

  // Target level itself
  const targetPrevIso = afterMap[targetLevel];
  const targetBaseMs = isTierActive(targetPrevIso, nowMs) ? new Date(targetPrevIso!).getTime() : nowMs;
  afterMap[targetLevel] = addDays(targetBaseMs, rule.durationDays);
  renewedLevels.push(targetLevel);

  // Stack ONLY currently active lower tiers
  for (let lvl = targetLevel - 1; lvl >= 1; lvl--) {
    const prevIso = beforeMap[lvl];
    if (!isTierActive(prevIso, nowMs)) {
      skippedExpiredLevels.push(lvl);
      continue;
    }

    const baseMs = new Date(prevIso!).getTime();
    let stackDays = rule.durationDays;

    // Exact spec rule: VIP 8 active + upgrading to VIP 9 → VIP 8 becomes 12 months (360d)
    if (targetLevel === 9 && lvl === 8) {
      const target12mMs = nowMs + 360 * DAY_MS;
      const extendedMs = Math.max(baseMs + 270 * DAY_MS, target12mMs);
      afterMap[lvl] = new Date(extendedMs).toISOString();
      renewedLevels.push(lvl);
      continue;
    }

    // Exact spec rule: VIP 10 stacks +6 months (180d) on active VIP 9 & VIP 8
    if (targetLevel === 10 && (lvl === 9 || lvl === 8)) {
      stackDays = 180;
    }

    afterMap[lvl] = addDays(baseMs, stackDays);
    renewedLevels.push(lvl);
  }

  const pointsBefore = state.vipPoints;
  const pointsAfter = pointsBefore - rule.requiredPoints;
  const log: VipAuditLogEntry = {
    id: `vip-log-${nowMs}`,
    requestId,
    type: 'upgrade',
    userId,
    userName,
    tierBefore: state.currentTier,
    tierAfter: targetLevel,
    pointsRequired: rule.requiredPoints,
    pointsBefore,
    pointsAfter,
    timestamp: new Date(nowMs).toISOString(),
    renewedLevels,
    skippedExpiredLevels,
    expirationsBefore: beforeMap,
    expirationsAfter: afterMap,
    note: `ترقية إلى ${rule.label} (${rule.durationLabelAr}) مع تراكم الصلاحية للمستويات السارية فقط.`,
  };

  return {
    ok: true,
    coinsDelta: 0,
    log,
    nextState: {
      currentTier: targetLevel,
      vipPoints: pointsAfter,
      tierExpirations: afterMap,
      processedRequestIds: [requestId, ...state.processedRequestIds].slice(0, 200),
      auditLogs: [log, ...state.auditLogs].slice(0, 100),
    },
  };
}

/** Preview which levels WILL be renewed vs skipped on maintenance (no state mutation). */
export function previewVipMaintenance(state: VipSystemState, nowMs: number = Date.now()) {
  const rule = getVipRule(state.currentTier);
  if (!rule) return null;

  const renewedLevels: number[] = [rule.level];
  const skippedExpiredLevels: number[] = [];

  for (let lvl = rule.level - 1; lvl >= 1; lvl--) {
    if (isTierActive(state.tierExpirations[lvl], nowMs)) {
      renewedLevels.push(lvl);
    } else {
      skippedExpiredLevels.push(lvl);
    }
  }

  return {
    rule,
    costPoints: rule.maintenancePoints,
    canAfford: state.vipPoints >= rule.maintenancePoints,
    renewedLevels,
    skippedExpiredLevels,
  };
}

/**
 * Atomic VIP Maintenance (50% of current level threshold).
 * - NEVER upgrades the user.
 * - Renews current level by its duration.
 * - Renews previous lower levels ONLY if currently active.
 * - NEVER revives or creates new expiration for expired lower levels.
 * - Guards against duplicate execution via `requestId`.
 */
export function executeVipMaintenance(params: {
  state: VipSystemState;
  requestId: string;
  userId: string;
  userName: string;
  nowMs?: number;
}): VipActionResult {
  const { state, requestId, userId, userName, nowMs = Date.now() } = params;

  if (state.processedRequestIds.includes(requestId)) {
    return { ok: false, error: 'تم تنفيذ عملية الصيانة لنفس الطلب مسبقًا.', nextState: state, coinsDelta: 0 };
  }

  const rule = getVipRule(state.currentTier);
  if (!rule) {
    return { ok: false, error: 'لا يوجد مستوى VIP حالي لتنفيذ الصيانة.', nextState: state, coinsDelta: 0 };
  }

  const cost = rule.maintenancePoints;
  if (state.vipPoints < cost) {
    return {
      ok: false,
      error: `رصيد نقاط VIP غير كافٍ. المطلوب ${cost.toLocaleString('en-US')} نقطة لتنفيذ صيانة ${rule.label}.`,
      nextState: state,
      coinsDelta: 0,
    };
  }

  const beforeMap: Record<number, string | null> = { ...state.tierExpirations };
  const afterMap: Record<number, string | null> = { ...state.tierExpirations };
  const renewedLevels: number[] = [];
  const skippedExpiredLevels: number[] = [];

  // 1. Renew current tier
  const curPrevIso = beforeMap[rule.level];
  const curBaseMs = isTierActive(curPrevIso, nowMs) ? new Date(curPrevIso!).getTime() : nowMs;
  afterMap[rule.level] = addDays(curBaseMs, rule.durationDays);
  renewedLevels.push(rule.level);

  // 2. Inspect previous levels strictly: renew ONLY active ones, skip expired
  for (let lvl = rule.level - 1; lvl >= 1; lvl--) {
    const prevIso = beforeMap[lvl];
    if (isTierActive(prevIso, nowMs)) {
      const lvlRule = getVipRule(lvl);
      const extendDays = lvlRule ? lvlRule.durationDays : rule.durationDays;
      afterMap[lvl] = addDays(new Date(prevIso!).getTime(), extendDays);
      renewedLevels.push(lvl);
    } else {
      skippedExpiredLevels.push(lvl);
    }
  }

  const pointsBefore = state.vipPoints;
  const pointsAfter = pointsBefore - cost;

  const log: VipAuditLogEntry = {
    id: `vip-log-${nowMs}`,
    requestId,
    type: 'maintenance',
    userId,
    userName,
    tierBefore: rule.level,
    tierAfter: rule.level, // Strictly NO upgrade on maintenance
    pointsRequired: cost,
    pointsBefore,
    pointsAfter,
    timestamp: new Date(nowMs).toISOString(),
    renewedLevels,
    skippedExpiredLevels,
    expirationsBefore: beforeMap,
    expirationsAfter: afterMap,
    note:
      skippedExpiredLevels.length > 0
        ? `تم تجديد المستويات السارية فقط (${renewedLevels.map((l) => `VIP ${l}`).join('، ')}) وتجاهل المنتهية (${skippedExpiredLevels.map((l) => `VIP ${l}`).join('، ')}).`
        : `تم تجديد صيانة ${rule.label} وجميع المستويات السارية بنجاح.`,
  };

  return {
    ok: true,
    coinsDelta: 0,
    log,
    nextState: {
      currentTier: rule.level,
      vipPoints: pointsAfter,
      tierExpirations: afterMap,
      processedRequestIds: [requestId, ...state.processedRequestIds].slice(0, 200),
      auditLogs: [log, ...state.auditLogs].slice(0, 100),
    },
  };
}
