import type {
  RechargeAgencyLevel,
  RechargeAgencyPackage,
  ServerWindowStatus,
} from '../types/rechargeAgency.ts';

export const BONUS_BOOST_PERCENT = 5;

export function computePackageBreakdown(
  level: RechargeAgencyLevel,
  priceUsd: number,
  baseCoins: number,
  bonusPercent: number,
  bonusBoostPercent: number = BONUS_BOOST_PERCENT
): RechargeAgencyPackage {
  const safePrice = Math.max(0, Math.round(priceUsd * 100) / 100);
  const safeBase = Math.max(0, Math.round(baseCoins));
  const safeBonusPct = Math.max(0, bonusPercent);
  const safeBoostPct = Math.max(0, bonusBoostPercent);
  const originalBonusCoins = Math.round((safeBase * safeBonusPct) / 100);
  const bonusCoinsAfterBoost = Math.round(originalBonusCoins * (1 + safeBoostPct / 100));
  const totalCoins = safeBase + bonusCoinsAfterBoost;
  return {
    level,
    priceUsd: safePrice,
    baseCoins: safeBase,
    bonusPercent: safeBonusPct,
    bonusBoostPercent: safeBoostPct,
    originalBonusCoins,
    bonusCoinsAfterBoost,
    totalCoins,
  };
}

/** Exact approved 7 Recharge Agency Levels (+5% applied ONLY on bonus value) */
export function createDefaultPackages(): RechargeAgencyPackage[] {
  return [
    computePackageBreakdown(1, 250, 12_500_000, 18, BONUS_BOOST_PERCENT), // bonus 2,362,500 | total 14,862,500
    computePackageBreakdown(2, 500, 25_000_000, 18, BONUS_BOOST_PERCENT), // bonus 4,725,000 | total 29,725,000
    computePackageBreakdown(3, 1000, 50_000_000, 18, BONUS_BOOST_PERCENT), // bonus 9,450,000 | total 59,450,000
    computePackageBreakdown(4, 2000, 100_000_000, 20, BONUS_BOOST_PERCENT), // bonus 21,000,000 | total 121,000,000
    computePackageBreakdown(5, 3000, 150_000_000, 24, BONUS_BOOST_PERCENT), // bonus 37,800,000 | total 187,800,000
    computePackageBreakdown(6, 5000, 250_000_000, 26, BONUS_BOOST_PERCENT), // bonus 68,250,000 | total 318,250,000
    computePackageBreakdown(7, 10000, 500_000_000, 28, BONUS_BOOST_PERCENT), // bonus 147,000,000 | total 647,000,000
  ];
}

export const SUPPORTED_TIMEZONES: { id: string; labelAr: string }[] = [
  { id: 'Asia/Riyadh', labelAr: 'توقيت مكة / الرياض (UTC+3)' },
  { id: 'Africa/Algiers', labelAr: 'توقيت الجزائر (UTC+1)' },
  { id: 'Africa/Cairo', labelAr: 'توقيت القاهرة (UTC+2)' },
  { id: 'Europe/Istanbul', labelAr: 'توقيت إسطنبول (UTC+3)' },
  { id: 'UTC', labelAr: 'التوقيت العالمي الموحّد (UTC)' },
];

const DAY_MAP_AR: Record<string, string> = {
  Sun: 'الأحد',
  Mon: 'الاثنين',
  Tue: 'الثلاثاء',
  Wed: 'الأربعاء',
  Thu: 'الخميس',
  Fri: 'الجمعة',
  Sat: 'السبت',
};

const DAY_INDEX_MAP: Record<string, number> = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
};

/**
 * Computes whether the Target / Buy / Sell / Withdraw window is currently open.
 * Strictly Monday 00:00 -> Tuesday 00:00 (24h) and Thursday 00:00 -> Friday 00:00 (24h)
 * in the admin-configured unified IANA timezone.
 */
export function computeTargetWindowStatus(now: Date, timeZone: string): ServerWindowStatus {
  let safeZone = timeZone;
  try {
    Intl.DateTimeFormat('en-US', { timeZone: safeZone }).format(now);
  } catch {
    safeZone = 'Asia/Riyadh';
  }

  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: safeZone,
    weekday: 'short',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).formatToParts(now);

  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '';
  const weekday = get('weekday');
  const year = get('year');
  const month = get('month');
  const day = get('day');
  const rawHour = Number(get('hour'));
  const hour = rawHour === 24 ? 0 : rawHour;
  const minute = Number(get('minute'));
  const dayIdx = DAY_INDEX_MAP[weekday] ?? 0;

  // Open strictly on Monday (1) and Thursday (4), 00:00 to 23:59:59 (24 full hours)
  const isOpen = dayIdx === 1 || dayIdx === 4;

  const minutesToday = hour * 60 + minute;
  let minutesUntilNextChange = 0;
  let nextChangeLabelAr = '';

  if (isOpen) {
    minutesUntilNextChange = Math.max(1, 24 * 60 - minutesToday);
    nextChangeLabelAr =
      dayIdx === 1
        ? 'تغلق الفترة الثلاثاء الساعة 00:00'
        : 'تغلق الفترة الجمعة الساعة 00:00';
  } else {
    // Calculate days until next Mon (1) or Thu (4)
    let daysUntil = 1;
    let nextDayAr = 'الاثنين';
    for (let offset = 1; offset <= 7; offset++) {
      const candidate = (dayIdx + offset) % 7;
      if (candidate === 1 || candidate === 4) {
        daysUntil = offset;
        nextDayAr = candidate === 1 ? 'الاثنين' : 'الخميس';
        break;
      }
    }
    minutesUntilNextChange = Math.max(1, daysUntil * 24 * 60 - minutesToday);
    nextChangeLabelAr = `تفتح الفترة القادمة يوم ${nextDayAr} الساعة 00:00`;
  }

  return {
    isOpen,
    serverNowIso: now.toISOString(),
    timeZone: safeZone,
    dayNameEn: weekday,
    dayNameAr: DAY_MAP_AR[weekday] ?? weekday,
    formattedLocalDateTime: `${year}-${month}-${day} ${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`,
    hoursUntilNextChange: Math.floor(minutesUntilNextChange / 60),
    minutesUntilNextChange: minutesUntilNextChange % 60,
    nextChangeLabelAr,
    allowedDaysAr: 'الاثنين والخميس (00:00 – 00:00 لمدة 24 ساعة)',
  };
}

export function roundUsd(amount: number): number {
  return Math.round(amount * 100) / 100;
}

export function formatUsd(amount: number): string {
  return `$${roundUsd(amount).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatCoins(amount: number): string {
  return Math.round(amount).toLocaleString('en-US');
}

export function generateRequestId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `${prefix}-${Date.now()}-${rand}`;
}
