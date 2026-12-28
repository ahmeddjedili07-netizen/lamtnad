import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import type {
  AgencyProfitLogEntry,
  AgencyPurchaseRequest,
  AgencyWithdrawalRequest,
  RechargeAgencyAccount,
  RechargeAgencyLedgerEntry,
  RechargeAgencyLevel,
  RechargeAgencyPackage,
  RechargeAgencySettings,
} from './src/types/rechargeAgency.ts';
import {
  BONUS_BOOST_PERCENT,
  SUPPORTED_TIMEZONES,
  computePackageBreakdown,
  computeTargetWindowStatus,
  createDefaultPackages,
  roundUsd,
} from './src/utils/rechargeAgencyMath.ts';

dotenv.config();

interface AdminCredentialRecord {
  salt: string;
  hash: string;
  claimedAt: string;
}

interface RechargeAgencyStore {
  version: number;
  settings: RechargeAgencySettings;
  packages: RechargeAgencyPackage[];
  agencies: RechargeAgencyAccount[];
  ledger: RechargeAgencyLedgerEntry[];
  profitLogs: AgencyProfitLogEntry[];
  withdrawals: AgencyWithdrawalRequest[];
  purchaseRequests: AgencyPurchaseRequest[];
  processedRequestIds: string[];
  adminCredential: AdminCredentialRecord | null;
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_PATH = path.resolve(DATA_DIR, 'recharge-agency-store.json');
const SESSION_TTL_MS = 12 * 60 * 60 * 1000;
const VALID_LEVELS = new Set<number>([1, 2, 3, 4, 5, 6, 7]);
const VALID_TIMEZONES = new Set<string>(SUPPORTED_TIMEZONES.map((t) => t.id));

const adminSessions = new Map<string, number>();

function createInitialStore(): RechargeAgencyStore {
  return {
    version: 1,
    settings: {
      timeZone: 'Asia/Riyadh',
      coinsPerUsd: 50_000,
      targetProfitPercent: 100,
      packageImmediateTargetPercent: 50,
    },
    packages: createDefaultPackages(),
    agencies: [],
    ledger: [],
    profitLogs: [],
    withdrawals: [],
    purchaseRequests: [],
    processedRequestIds: [],
    adminCredential: null,
  };
}

function loadStore(): RechargeAgencyStore {
  try {
    if (!fs.existsSync(STORE_PATH)) {
      const fresh = createInitialStore();
      saveStore(fresh);
      return fresh;
    }
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<RechargeAgencyStore>;
    const defaults = createInitialStore();
    return {
      version: 1,
      settings: { ...defaults.settings, ...(parsed.settings ?? {}) },
      packages: Array.isArray(parsed.packages) && parsed.packages.length === 7 ? parsed.packages : defaults.packages,
      agencies: Array.isArray(parsed.agencies) ? parsed.agencies : [],
      ledger: Array.isArray(parsed.ledger) ? parsed.ledger : [],
      profitLogs: Array.isArray(parsed.profitLogs) ? parsed.profitLogs : [],
      withdrawals: Array.isArray(parsed.withdrawals) ? parsed.withdrawals : [],
      purchaseRequests: Array.isArray(parsed.purchaseRequests) ? parsed.purchaseRequests : [],
      processedRequestIds: Array.isArray(parsed.processedRequestIds) ? parsed.processedRequestIds : [],
      adminCredential: parsed.adminCredential ?? null,
    };
  } catch {
    return createInitialStore();
  }
}

function saveStore(data: RechargeAgencyStore): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpPath = `${STORE_PATH}.${crypto.randomBytes(6).toString('hex')}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmpPath, STORE_PATH);
}

let store: RechargeAgencyStore = loadStore();

function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function parsePositiveInt(value: unknown): number | null {
  const num = Number(value);
  if (!Number.isFinite(num) || num <= 0 || !Number.isInteger(num)) return null;
  if (num > 10_000_000_000) return null;
  return num;
}

function parsePositiveUsd(value: unknown): number | null {
  const num = Number(value);
  if (!Number.isFinite(num) || num <= 0 || num > 10_000_000) return null;
  return roundUsd(num);
}

function parseLevel(value: unknown): RechargeAgencyLevel | null {
  const num = Number(value);
  if (!Number.isInteger(num) || !VALID_LEVELS.has(num)) return null;
  return num as RechargeAgencyLevel;
}

function newId(prefix: string): string {
  return `${prefix}-${Date.now()}-${crypto.randomBytes(4).toString('hex')}`;
}

function isRequestProcessed(requestId: string): boolean {
  return store.processedRequestIds.includes(requestId);
}

function markRequestProcessed(requestId: string): void {
  store.processedRequestIds.push(requestId);
  if (store.processedRequestIds.length > 5000) {
    store.processedRequestIds = store.processedRequestIds.slice(-4000);
  }
}

function hashPassword(password: string, saltHex: string): string {
  const derived = crypto.scryptSync(password, Buffer.from(saltHex, 'hex'), 64);
  return derived.toString('hex');
}

function safeCompareString(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function getEnvAdminPasscode(): string {
  return (process.env.ADMIN_PASSCODE ?? '').trim();
}

function getAdminAuthMode(): { configured: boolean; source: 'env' | 'claimed' | 'unclaimed' } {
  if (getEnvAdminPasscode().length > 0) {
    return { configured: true, source: 'env' };
  }
  if (store.adminCredential) {
    return { configured: true, source: 'claimed' };
  }
  return { configured: false, source: 'unclaimed' };
}

function extractBearerToken(req: Request): string {
  const header = req.headers.authorization;
  if (typeof header !== 'string' || !header.startsWith('Bearer ')) return '';
  return header.slice(7).trim();
}

function isAdminTokenValid(token: string): boolean {
  if (!token) return false;
  const expiresAt = adminSessions.get(token);
  if (!expiresAt) return false;
  if (Date.now() > expiresAt) {
    adminSessions.delete(token);
    return false;
  }
  return true;
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  if (!isAdminTokenValid(token)) {
    res.status(401).json({ error: 'يلزم تسجيل الدخول بحساب الإدارة أولاً.' });
    return;
  }
  next();
}

function getServerWindow() {
  return computeTargetWindowStatus(new Date(), store.settings.timeZone);
}

function buildPublicStateForUser(userId: string) {
  const agency = userId
    ? store.agencies.find((a) => a.userId === userId) ?? null
    : null;
  const agencyId = agency?.id ?? '';

  return {
    windowStatus: getServerWindow(),
    settings: store.settings,
    packages: store.packages,
    agency,
    ledger: agencyId ? store.ledger.filter((l) => l.agencyId === agencyId).slice(0, 300) : [],
    profitLogs: agencyId ? store.profitLogs.filter((p) => p.agencyId === agencyId).slice(0, 300) : [],
    withdrawals: agencyId ? store.withdrawals.filter((w) => w.agencyId === agencyId).slice(0, 200) : [],
    pendingPurchaseRequests: userId
      ? store.purchaseRequests.filter((r) => r.userId === userId).slice(0, 50)
      : [],
  };
}

function appendLedger(entry: RechargeAgencyLedgerEntry): void {
  store.ledger.unshift(entry);
}

function appendProfit(entry: AgencyProfitLogEntry): void {
  store.profitLogs.unshift(entry);
}

/** Applies confirmed package purchase atomically into unified wallet + 50% immediate target rule */
function applyConfirmedPackagePurchase(params: {
  agency: RechargeAgencyAccount;
  pkg: RechargeAgencyPackage;
  requestId: string;
  note: string;
  actorName: string;
  actorId: string;
}): void {
  const { agency, pkg, requestId, note, actorName, actorId } = params;
  const nowIso = new Date().toISOString();

  // Merge base + boosted bonus (+5% ONLY on bonus) directly into ONE unified coin wallet
  agency.coinBalance += pkg.totalCoins;
  agency.level = pkg.level;
  agency.totalPackagesPurchased += 1;
  agency.updatedAt = nowIso;

  appendLedger({
    id: newId('led'),
    requestId,
    agencyId: agency.id,
    agencyName: agency.agencyName,
    type: 'package_purchase',
    status: 'completed',
    senderName: actorName,
    senderId: actorId,
    recipientName: agency.agencyName,
    recipientId: agency.userId,
    coinsAmount: pkg.totalCoins,
    usdAmount: pkg.priceUsd,
    packageLevel: pkg.level,
    baseCoins: pkg.baseCoins,
    bonusCoins: pkg.bonusCoinsAfterBoost,
    note,
    timestamp: nowIso,
  });

  // Section 8 rule: immediate 50% target percentage recorded in independent USD Agency Profits
  const immediatePct = store.settings.packageImmediateTargetPercent;
  if (immediatePct > 0) {
    const immediateUsd = roundUsd((pkg.priceUsd * immediatePct) / 100);
    agency.totalProfitsUsd = roundUsd(agency.totalProfitsUsd + immediateUsd);
    agency.availableProfitsUsd = roundUsd(agency.availableProfitsUsd + immediateUsd);

    appendProfit({
      id: newId('prf'),
      requestId: `${requestId}-t50`,
      agencyId: agency.id,
      source: 'package_immediate_50',
      sourceLabel: `نسبة التارجت الفورية (${immediatePct}%) لباقة Level ${pkg.level}`,
      coinsReference: pkg.totalCoins,
      usdAmount: immediateUsd,
      percentageApplied: immediatePct,
      senderName: actorName,
      senderId: actorId,
      timestamp: nowIso,
    });

    appendLedger({
      id: newId('led'),
      requestId: `${requestId}-p50`,
      agencyId: agency.id,
      agencyName: agency.agencyName,
      type: 'profit_credit',
      status: 'completed',
      senderName: actorName,
      senderId: actorId,
      recipientName: agency.agencyName,
      recipientId: agency.userId,
      coinsAmount: 0,
      usdAmount: immediateUsd,
      packageLevel: pkg.level,
      note: `تسجيل أرباح التارجت الفوري (${immediatePct}%) بعد تأكيد باقة Level ${pkg.level}`,
      timestamp: nowIso,
    });
  }
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '512kb' }));

  // =========================================================================
  // PUBLIC AGENCY ENDPOINTS
  // =========================================================================

  app.get('/api/agency/status', (req: Request, res: Response) => {
    const userId = sanitizeText(req.query.userId, 64);
    res.json(buildPublicStateForUser(userId));
  });

  app.post('/api/agency/request-activation', (req: Request, res: Response) => {
    const requestId = sanitizeText(req.body?.requestId, 120);
    const userId = sanitizeText(req.body?.userId, 64);
    const ownerName = sanitizeText(req.body?.ownerName, 80);
    const agencyName = sanitizeText(req.body?.agencyName, 80);
    const level = parseLevel(req.body?.level);

    if (!requestId || !userId || !ownerName || !agencyName || !level) {
      res.status(400).json({ error: 'بيانات طلب الباقة غير مكتملة أو غير صالحة.' });
      return;
    }

    if (isRequestProcessed(requestId)) {
      res.json({ duplicate: true, message: 'تم استلام هذا الطلب مسبقاً دون تكرار.', state: buildPublicStateForUser(userId) });
      return;
    }

    const windowStatus = getServerWindow();
    if (!windowStatus.isOpen) {
      res.status(403).json({
        error: `عمليات الشراء متاحة فقط يومي الاثنين والخميس (00:00 – 00:00 بتوقيت ${windowStatus.timeZone}). ${windowStatus.nextChangeLabelAr}.`,
        windowStatus,
      });
      return;
    }

    const pkg = store.packages.find((p) => p.level === level);
    if (!pkg) {
      res.status(404).json({ error: 'الباقة المطلوبة غير موجودة.' });
      return;
    }

    const nowIso = new Date().toISOString();
    const requestEntry: AgencyPurchaseRequest = {
      id: newId('req'),
      requestId,
      userId,
      ownerName,
      agencyName,
      level,
      priceUsd: pkg.priceUsd,
      expectedBaseCoins: pkg.baseCoins,
      expectedBonusCoins: pkg.bonusCoinsAfterBoost,
      expectedTotalCoins: pkg.totalCoins,
      status: 'pending',
      requestedAt: nowIso,
    };

    // Never grant coins before Admin confirmation!
    store.purchaseRequests.unshift(requestEntry);
    markRequestProcessed(requestId);
    saveStore(store);

    res.status(201).json({
      ok: true,
      message: `تم إرسال طلب شراء باقة Level ${level} بنجاح — لن يُمنح الرصيد إلا بعد تأكيد الإدارة.`,
      request: requestEntry,
      state: buildPublicStateForUser(userId),
    });
  });

  // Core Task 1: Selling coins / recharging users
  app.post('/api/agency/sell-coins', (req: Request, res: Response) => {
    const requestId = sanitizeText(req.body?.requestId, 120);
    const userId = sanitizeText(req.body?.userId, 64);
    const recipientId = sanitizeText(req.body?.recipientId, 64);
    const recipientName = sanitizeText(req.body?.recipientName, 80) || `مستخدم ${recipientId}`;
    const coinsAmount = parsePositiveInt(req.body?.coinsAmount);
    const note = sanitizeText(req.body?.note, 200);

    if (!requestId || !userId || !recipientId || !coinsAmount) {
      res.status(400).json({ error: 'يرجى إدخال معرّف المستلم وعدد كوينز صحيح وموجب.' });
      return;
    }

    if (isRequestProcessed(requestId)) {
      res.json({ duplicate: true, message: 'تم تنفيذ هذه العملية مسبقاً دون تكرار.', state: buildPublicStateForUser(userId) });
      return;
    }

    const windowStatus = getServerWindow();
    if (!windowStatus.isOpen) {
      res.status(403).json({
        error: `عمليات بيع الكوينزات متاحة فقط يومي الاثنين والخميس (00:00 – 00:00 بتوقيت ${windowStatus.timeZone}). ${windowStatus.nextChangeLabelAr}.`,
        windowStatus,
      });
      return;
    }

    const agency = store.agencies.find((a) => a.userId === userId);
    if (!agency) {
      res.status(404).json({ error: 'لا توجد وكالة شحن مفعّلة مرتبطة بهذا الحساب.' });
      return;
    }
    if (agency.status !== 'active') {
      res.status(403).json({ error: 'تم إيقاف هذه الوكالة مؤقتاً من قِبل الإدارة.' });
      return;
    }
    if (agency.coinBalance < coinsAmount) {
      res.status(400).json({ error: 'رصيد المحفظة الموحدة غير كافٍ لإتمام عملية البيع.' });
      return;
    }

    const nowIso = new Date().toISOString();
    const usdEquivalent = roundUsd(coinsAmount / store.settings.coinsPerUsd);

    agency.coinBalance -= coinsAmount;
    agency.totalCoinsSold += coinsAmount;
    agency.updatedAt = nowIso;

    appendLedger({
      id: newId('led'),
      requestId,
      agencyId: agency.id,
      agencyName: agency.agencyName,
      type: 'sale',
      status: 'completed',
      senderName: agency.agencyName,
      senderId: agency.userId,
      recipientName,
      recipientId,
      coinsAmount,
      usdAmount: usdEquivalent,
      note: note || `بيع وشحن ${coinsAmount.toLocaleString('en-US')} كوينز للمستخدم ${recipientName}`,
      timestamp: nowIso,
    });

    markRequestProcessed(requestId);
    saveStore(store);

    res.json({
      ok: true,
      message: `تم شحن ${coinsAmount.toLocaleString('en-US')} كوينز بنجاح إلى ${recipientName}`,
      state: buildPublicStateForUser(userId),
    });
  });

  // Core Task 2: Purchasing / receiving Target (strictly Mon/Thu verified on server)
  app.post('/api/agency/receive-target', (req: Request, res: Response) => {
    const requestId = sanitizeText(req.body?.requestId, 120);
    const userId = sanitizeText(req.body?.userId, 64);
    const senderId = sanitizeText(req.body?.senderId, 64);
    const senderName = sanitizeText(req.body?.senderName, 80) || `مرسل ${senderId}`;
    const coinsAmount = parsePositiveInt(req.body?.coinsAmount);
    const note = sanitizeText(req.body?.note, 200);

    if (!requestId || !userId || !senderId || !coinsAmount) {
      res.status(400).json({ error: 'يرجى إدخال بيانات المرسل وعدد كوينز التارجت بشكل صحيح.' });
      return;
    }

    if (isRequestProcessed(requestId)) {
      res.json({ duplicate: true, message: 'تم تسجيل عملية التارجت هذه مسبقاً دون تكرار.', state: buildPublicStateForUser(userId) });
      return;
    }

    const windowStatus = getServerWindow();
    if (!windowStatus.isOpen) {
      res.status(403).json({
        error: `استقبال وشراء التارجت متاح فقط يومي الاثنين والخميس (00:00 – 00:00 بتوقيت ${windowStatus.timeZone}). ${windowStatus.nextChangeLabelAr}.`,
        windowStatus,
      });
      return;
    }

    const agency = store.agencies.find((a) => a.userId === userId);
    if (!agency) {
      res.status(404).json({ error: 'لا توجد وكالة شحن مفعّلة مرتبطة بهذا الحساب.' });
      return;
    }
    if (agency.status !== 'active') {
      res.status(403).json({ error: 'تم إيقاف هذه الوكالة مؤقتاً من قِبل الإدارة.' });
      return;
    }

    const nowIso = new Date().toISOString();
    const baseUsdValue = roundUsd(coinsAmount / store.settings.coinsPerUsd);
    const profitPercent = store.settings.targetProfitPercent;
    const profitUsd = roundUsd((baseUsdValue * profitPercent) / 100);

    // Unified wallet receives coins + independent USD profit ledger logs dollar profit
    agency.coinBalance += coinsAmount;
    agency.totalTargetCoinsReceived += coinsAmount;
    agency.totalProfitsUsd = roundUsd(agency.totalProfitsUsd + profitUsd);
    agency.availableProfitsUsd = roundUsd(agency.availableProfitsUsd + profitUsd);
    agency.updatedAt = nowIso;

    appendLedger({
      id: newId('led'),
      requestId,
      agencyId: agency.id,
      agencyName: agency.agencyName,
      type: 'target_receive',
      status: 'completed',
      senderName,
      senderId,
      recipientName: agency.agencyName,
      recipientId: agency.userId,
      coinsAmount,
      usdAmount: profitUsd,
      note: note || `استقبال تارجت بقيمة ${coinsAmount.toLocaleString('en-US')} كوينز من ${senderName}`,
      timestamp: nowIso,
    });

    appendProfit({
      id: newId('prf'),
      requestId: `${requestId}-prf`,
      agencyId: agency.id,
      source: 'target_receive',
      sourceLabel: `استقبال تارجت من ${senderName}`,
      coinsReference: coinsAmount,
      usdAmount: profitUsd,
      percentageApplied: profitPercent,
      senderName,
      senderId,
      timestamp: nowIso,
    });

    markRequestProcessed(requestId);
    saveStore(store);

    res.json({
      ok: true,
      message: `تم تسجيل استقبال تارجت (${coinsAmount.toLocaleString('en-US')} كوينز) وأُضيف $${profitUsd.toFixed(2)} إلى أرباح الوكالة.`,
      state: buildPublicStateForUser(userId),
    });
  });

  // Withdrawal request (strictly Mon/Thu verified on server)
  app.post('/api/agency/request-withdrawal', (req: Request, res: Response) => {
    const requestId = sanitizeText(req.body?.requestId, 120);
    const userId = sanitizeText(req.body?.userId, 64);
    const amountUsd = parsePositiveUsd(req.body?.amountUsd);
    const method = sanitizeText(req.body?.method, 60);
    const destination = sanitizeText(req.body?.destination, 120);

    if (!requestId || !userId || !amountUsd || !method || !destination) {
      res.status(400).json({ error: 'يرجى تعبئة مبلغ السحب وطريقة الاستلام وبيانات الحساب.' });
      return;
    }

    if (isRequestProcessed(requestId)) {
      res.json({ duplicate: true, message: 'تم إرسال طلب السحب هذا مسبقاً دون تكرار.', state: buildPublicStateForUser(userId) });
      return;
    }

    const windowStatus = getServerWindow();
    if (!windowStatus.isOpen) {
      res.status(403).json({
        error: `طلبات السحب متاحة فقط يومي الاثنين والخميس (00:00 – 00:00 بتوقيت ${windowStatus.timeZone}). ${windowStatus.nextChangeLabelAr}.`,
        windowStatus,
      });
      return;
    }

    const agency = store.agencies.find((a) => a.userId === userId);
    if (!agency) {
      res.status(404).json({ error: 'لا توجد وكالة شحن مفعّلة مرتبطة بهذا الحساب.' });
      return;
    }
    if (agency.status !== 'active') {
      res.status(403).json({ error: 'تم إيقاف هذه الوكالة مؤقتاً من قِبل الإدارة.' });
      return;
    }
    if (agency.availableProfitsUsd < amountUsd) {
      res.status(400).json({ error: 'المبلغ المطلوب يتجاوز الأرباح المتاحة للسحب.' });
      return;
    }

    const nowIso = new Date().toISOString();
    agency.availableProfitsUsd = roundUsd(agency.availableProfitsUsd - amountUsd);
    agency.pendingWithdrawalsUsd = roundUsd(agency.pendingWithdrawalsUsd + amountUsd);
    agency.updatedAt = nowIso;

    const withdrawal: AgencyWithdrawalRequest = {
      id: newId('wdr'),
      requestId,
      agencyId: agency.id,
      agencyName: agency.agencyName,
      amountUsd,
      method,
      destination,
      status: 'pending',
      requestedAt: nowIso,
    };

    store.withdrawals.unshift(withdrawal);
    appendLedger({
      id: newId('led'),
      requestId,
      agencyId: agency.id,
      agencyName: agency.agencyName,
      type: 'withdrawal_request',
      status: 'pending',
      senderName: agency.agencyName,
      senderId: agency.userId,
      recipientName: method,
      recipientId: destination,
      coinsAmount: 0,
      usdAmount: amountUsd,
      note: `طلب سحب أرباح بقيمة $${amountUsd.toFixed(2)} عبر ${method}`,
      timestamp: nowIso,
    });

    markRequestProcessed(requestId);
    saveStore(store);

    res.status(201).json({
      ok: true,
      message: `تم إرسال طلب سحب $${amountUsd.toFixed(2)} وهو الآن بانتظار موافقة الإدارة.`,
      state: buildPublicStateForUser(userId),
    });
  });

  // Sync in-app gift/shop/VIP coin spend directly from the unified agency wallet
  app.post('/api/agency/sync-spend', (req: Request, res: Response) => {
    const requestId = sanitizeText(req.body?.requestId, 120);
    const userId = sanitizeText(req.body?.userId, 64);
    const coinsAmount = parsePositiveInt(req.body?.coinsAmount);
    const reason = sanitizeText(req.body?.reason, 120) || 'إنفاق داخل التطبيق';

    if (!requestId || !userId || !coinsAmount) {
      res.status(400).json({ error: 'بيانات الخصم غير صالحة.' });
      return;
    }

    if (isRequestProcessed(requestId)) {
      res.json({ ok: true, duplicate: true, state: buildPublicStateForUser(userId) });
      return;
    }

    const agency = store.agencies.find((a) => a.userId === userId);
    if (!agency) {
      res.json({ ok: true, agencyLinked: false });
      return;
    }
    if (agency.coinBalance < coinsAmount) {
      res.status(400).json({ error: 'رصيد محفظة الوكالة الموحدة غير كافٍ.' });
      return;
    }

    const nowIso = new Date().toISOString();
    agency.coinBalance -= coinsAmount;
    agency.updatedAt = nowIso;

    appendLedger({
      id: newId('led'),
      requestId,
      agencyId: agency.id,
      agencyName: agency.agencyName,
      type: 'wallet_spend',
      status: 'completed',
      senderName: agency.agencyName,
      senderId: agency.userId,
      recipientName: 'التطبيق',
      recipientId: 'APP',
      coinsAmount,
      usdAmount: roundUsd(coinsAmount / store.settings.coinsPerUsd),
      note: reason,
      timestamp: nowIso,
    });

    markRequestProcessed(requestId);
    saveStore(store);

    res.json({ ok: true, agencyLinked: true, state: buildPublicStateForUser(userId) });
  });

  // =========================================================================
  // ADMIN AUTHENTICATION (First-run claim OR ADMIN_PASSCODE env override)
  // =========================================================================

  app.get('/api/agency/admin/status', (req: Request, res: Response) => {
    const mode = getAdminAuthMode();
    const token = extractBearerToken(req);
    res.json({
      configured: mode.configured,
      source: mode.source,
      authenticated: isAdminTokenValid(token),
    });
  });

  app.post('/api/agency/admin/claim', (req: Request, res: Response) => {
    const mode = getAdminAuthMode();
    if (mode.configured) {
      res.status(409).json({ error: 'تم إعداد كلمة مرور الإدارة مسبقاً.' });
      return;
    }
    const password = typeof req.body?.password === 'string' ? req.body.password.trim() : '';
    if (password.length < 6 || password.length > 128) {
      res.status(400).json({ error: 'كلمة المرور يجب أن تكون بين 6 و 128 حرفاً.' });
      return;
    }
    const salt = crypto.randomBytes(16).toString('hex');
    const hash = hashPassword(password, salt);
    store.adminCredential = {
      salt,
      hash,
      claimedAt: new Date().toISOString(),
    };
    saveStore(store);

    const token = crypto.randomBytes(32).toString('hex');
    adminSessions.set(token, Date.now() + SESSION_TTL_MS);
    res.json({ ok: true, token });
  });

  app.post('/api/agency/admin/login', (req: Request, res: Response) => {
    const password = typeof req.body?.password === 'string' ? req.body.password.trim() : '';
    if (!password) {
      res.status(400).json({ error: 'يرجى إدخال كلمة مرور الإدارة.' });
      return;
    }
    const envCode = getEnvAdminPasscode();
    let valid = false;
    if (envCode.length > 0) {
      valid = safeCompareString(password, envCode);
    } else if (store.adminCredential) {
      const candidate = hashPassword(password, store.adminCredential.salt);
      valid = safeCompareString(candidate, store.adminCredential.hash);
    } else {
      res.status(400).json({ error: 'لم يتم إعداد كلمة مرور الإدارة بعد.' });
      return;
    }

    if (!valid) {
      res.status(401).json({ error: 'كلمة مرور الإدارة غير صحيحة.' });
      return;
    }

    const token = crypto.randomBytes(32).toString('hex');
    adminSessions.set(token, Date.now() + SESSION_TTL_MS);
    res.json({ ok: true, token });
  });

  app.post('/api/agency/admin/logout', (req: Request, res: Response) => {
    const token = extractBearerToken(req);
    if (token) adminSessions.delete(token);
    res.json({ ok: true });
  });

  // =========================================================================
  // PROTECTED ADMIN MANAGEMENT ENDPOINTS
  // =========================================================================

  function buildAdminOverview() {
    return {
      windowStatus: getServerWindow(),
      settings: store.settings,
      packages: store.packages,
      agencies: store.agencies,
      ledger: store.ledger.slice(0, 500),
      profitLogs: store.profitLogs.slice(0, 400),
      withdrawals: store.withdrawals.slice(0, 300),
      purchaseRequests: store.purchaseRequests.slice(0, 300),
    };
  }

  app.get('/api/agency/admin/overview', requireAdmin, (_req: Request, res: Response) => {
    res.json(buildAdminOverview());
  });

  app.post('/api/agency/admin/agencies', requireAdmin, (req: Request, res: Response) => {
    const requestId = sanitizeText(req.body?.requestId, 120) || newId('adm-create');
    const userId = sanitizeText(req.body?.userId, 64);
    const ownerName = sanitizeText(req.body?.ownerName, 80);
    const agencyName = sanitizeText(req.body?.agencyName, 80);
    const level = parseLevel(req.body?.level);
    const confirmInitialPackage = Boolean(req.body?.confirmInitialPackage);

    if (!userId || !ownerName || !agencyName || !level) {
      res.status(400).json({ error: 'يرجى إدخال معرّف المستخدم واسم المالك واسم الوكالة والمستوى (1–7).' });
      return;
    }

    if (store.agencies.some((a) => a.userId === userId)) {
      res.status(409).json({ error: 'توجد وكالة شحن مرتبطة بهذا المعرّف بالفعل.' });
      return;
    }

    const pkg = store.packages.find((p) => p.level === level);
    if (!pkg) {
      res.status(404).json({ error: 'الباقة المحددة غير موجودة.' });
      return;
    }

    const nowIso = new Date().toISOString();
    const agency: RechargeAgencyAccount = {
      id: newId('ag'),
      userId,
      ownerName,
      agencyName,
      level,
      status: 'active',
      coinBalance: 0,
      totalProfitsUsd: 0,
      availableProfitsUsd: 0,
      pendingWithdrawalsUsd: 0,
      withdrawnUsd: 0,
      totalPackagesPurchased: 0,
      totalCoinsSold: 0,
      totalTargetCoinsReceived: 0,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    store.agencies.unshift(agency);

    if (confirmInitialPackage && !isRequestProcessed(requestId)) {
      applyConfirmedPackagePurchase({
        agency,
        pkg,
        requestId,
        note: `تأكيد باقة التأسيس Level ${pkg.level} (${pkg.baseCoins.toLocaleString('en-US')} أساسي + ${pkg.bonusCoinsAfterBoost.toLocaleString('en-US')} بونص بعد زيادة ${pkg.bonusBoostPercent}%)`,
        actorName: 'الإدارة',
        actorId: 'ADMIN',
      });
      markRequestProcessed(requestId);
    }

    saveStore(store);
    res.status(201).json({
      ok: true,
      message: confirmInitialPackage
        ? `تم إنشاء وكالة "${agencyName}" ومنح باقة Level ${level} بنجاح.`
        : `تم إنشاء وكالة "${agencyName}" برصيد مبدئي 0 لحين تأكيد الشراء.`,
      overview: buildAdminOverview(),
    });
  });

  app.patch('/api/agency/admin/agencies/:id', requireAdmin, (req: Request, res: Response) => {
    const agency = store.agencies.find((a) => a.id === req.params.id);
    if (!agency) {
      res.status(404).json({ error: 'الوكالة غير موجودة.' });
      return;
    }

    if (req.body?.level !== undefined) {
      const level = parseLevel(req.body.level);
      if (!level) {
        res.status(400).json({ error: 'المستوى يجب أن يكون بين 1 و 7.' });
        return;
      }
      agency.level = level;
    }
    if (req.body?.status === 'active' || req.body?.status === 'suspended') {
      agency.status = req.body.status;
    }
    if (typeof req.body?.agencyName === 'string' && req.body.agencyName.trim()) {
      agency.agencyName = sanitizeText(req.body.agencyName, 80);
    }
    agency.updatedAt = new Date().toISOString();
    saveStore(store);

    res.json({ ok: true, message: 'تم تحديث بيانات الوكالة.', overview: buildAdminOverview() });
  });

  app.post('/api/agency/admin/agencies/:id/purchase-package', requireAdmin, (req: Request, res: Response) => {
    const agency = store.agencies.find((a) => a.id === req.params.id);
    const level = parseLevel(req.body?.level);
    const requestId = sanitizeText(req.body?.requestId, 120) || newId('adm-pkg');
    const note = sanitizeText(req.body?.note, 200);

    if (!agency) {
      res.status(404).json({ error: 'الوكالة غير موجودة.' });
      return;
    }
    if (!level) {
      res.status(400).json({ error: 'المستوى غير صالح (يجب أن يكون 1–7).' });
      return;
    }
    if (isRequestProcessed(requestId)) {
      res.json({ duplicate: true, message: 'تم تسجيل هذه الباقة مسبقاً دون تكرار.', overview: buildAdminOverview() });
      return;
    }

    const pkg = store.packages.find((p) => p.level === level);
    if (!pkg) {
      res.status(404).json({ error: 'الباقة غير موجودة.' });
      return;
    }

    applyConfirmedPackagePurchase({
      agency,
      pkg,
      requestId,
      note:
        note ||
        `شراء وتأكيد باقة Level ${pkg.level} (${pkg.baseCoins.toLocaleString('en-US')} أساسي + ${pkg.bonusCoinsAfterBoost.toLocaleString('en-US')} بونص)`,
      actorName: 'الإدارة',
      actorId: 'ADMIN',
    });

    markRequestProcessed(requestId);
    saveStore(store);

    res.json({
      ok: true,
      message: `تمت إضافة ${pkg.totalCoins.toLocaleString('en-US')} كوينز إلى المحفظة الموحدة وتسجيل التارجت الفوري (${store.settings.packageImmediateTargetPercent}%).`,
      overview: buildAdminOverview(),
    });
  });

  app.post('/api/agency/admin/agencies/:id/adjust-balance', requireAdmin, (req: Request, res: Response) => {
    const agency = store.agencies.find((a) => a.id === req.params.id);
    const mode = req.body?.mode === 'deduct' ? 'deduct' : 'add';
    const coinsAmount = parsePositiveInt(req.body?.coinsAmount);
    const requestId = sanitizeText(req.body?.requestId, 120) || newId('adm-adj');
    const note = sanitizeText(req.body?.note, 200);

    if (!agency) {
      res.status(404).json({ error: 'الوكالة غير موجودة.' });
      return;
    }
    if (!coinsAmount) {
      res.status(400).json({ error: 'يرجى إدخال عدد كوينز صحيح وموجب.' });
      return;
    }
    if (isRequestProcessed(requestId)) {
      res.json({ duplicate: true, message: 'تم تنفيذ هذا التعديل مسبقاً.', overview: buildAdminOverview() });
      return;
    }
    if (mode === 'deduct' && agency.coinBalance < coinsAmount) {
      res.status(400).json({ error: 'لا يمكن خصم رصيد أكبر من المتاح في محفظة الوكالة.' });
      return;
    }

    const nowIso = new Date().toISOString();
    agency.coinBalance = mode === 'add' ? agency.coinBalance + coinsAmount : agency.coinBalance - coinsAmount;
    agency.updatedAt = nowIso;

    appendLedger({
      id: newId('led'),
      requestId,
      agencyId: agency.id,
      agencyName: agency.agencyName,
      type: mode === 'add' ? 'admin_add' : 'admin_deduct',
      status: 'completed',
      senderName: 'الإدارة',
      senderId: 'ADMIN',
      recipientName: agency.agencyName,
      recipientId: agency.userId,
      coinsAmount,
      usdAmount: roundUsd(coinsAmount / store.settings.coinsPerUsd),
      note:
        note ||
        (mode === 'add'
          ? `إضافة رصيد إداري بمقدار ${coinsAmount.toLocaleString('en-US')} كوينز`
          : `خصم رصيد إداري بمقدار ${coinsAmount.toLocaleString('en-US')} كوينز`),
      timestamp: nowIso,
    });

    markRequestProcessed(requestId);
    saveStore(store);

    res.json({
      ok: true,
      message: mode === 'add' ? 'تمت إضافة الرصيد بنجاح.' : 'تم خصم الرصيد بنجاح.',
      overview: buildAdminOverview(),
    });
  });

  app.post('/api/agency/admin/requests/:id/approve', requireAdmin, (req: Request, res: Response) => {
    const requestEntry = store.purchaseRequests.find((r) => r.id === req.params.id);
    if (!requestEntry) {
      res.status(404).json({ error: 'الطلب غير موجود.' });
      return;
    }
    if (requestEntry.status !== 'pending') {
      res.status(409).json({ error: 'تمت معالجة هذا الطلب مسبقاً.' });
      return;
    }
    const pkg = store.packages.find((p) => p.level === requestEntry.level);
    if (!pkg) {
      res.status(404).json({ error: 'الباقة غير موجودة.' });
      return;
    }

    let agency = store.agencies.find((a) => a.userId === requestEntry.userId);
    const nowIso = new Date().toISOString();
    if (!agency) {
      agency = {
        id: newId('ag'),
        userId: requestEntry.userId,
        ownerName: requestEntry.ownerName,
        agencyName: requestEntry.agencyName,
        level: requestEntry.level,
        status: 'active',
        coinBalance: 0,
        totalProfitsUsd: 0,
        availableProfitsUsd: 0,
        pendingWithdrawalsUsd: 0,
        withdrawnUsd: 0,
        totalPackagesPurchased: 0,
        totalCoinsSold: 0,
        totalTargetCoinsReceived: 0,
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      store.agencies.unshift(agency);
    }

    requestEntry.status = 'approved';
    requestEntry.reviewedAt = nowIso;
    requestEntry.reviewNote = sanitizeText(req.body?.note, 180) || 'تم التأكيد من الإدارة';

    applyConfirmedPackagePurchase({
      agency,
      pkg,
      requestId: `appr-${requestEntry.id}`,
      note: `تأكيد طلب شراء باقة Level ${pkg.level} (${requestEntry.id})`,
      actorName: 'الإدارة',
      actorId: 'ADMIN',
    });

    saveStore(store);
    res.json({
      ok: true,
      message: `تمت الموافقة على الطلب وتأكيد باقة Level ${pkg.level} بنجاح.`,
      overview: buildAdminOverview(),
    });
  });

  app.post('/api/agency/admin/requests/:id/reject', requireAdmin, (req: Request, res: Response) => {
    const requestEntry = store.purchaseRequests.find((r) => r.id === req.params.id);
    if (!requestEntry) {
      res.status(404).json({ error: 'الطلب غير موجود.' });
      return;
    }
    if (requestEntry.status !== 'pending') {
      res.status(409).json({ error: 'تمت معالجة هذا الطلب مسبقاً.' });
      return;
    }
    requestEntry.status = 'rejected';
    requestEntry.reviewedAt = new Date().toISOString();
    requestEntry.reviewNote = sanitizeText(req.body?.note, 180) || 'تم الرفض من الإدارة';
    saveStore(store);

    res.json({ ok: true, message: 'تم رفض طلب الشراء.', overview: buildAdminOverview() });
  });

  app.post('/api/agency/admin/withdrawals/:id/approve', requireAdmin, (req: Request, res: Response) => {
    const wd = store.withdrawals.find((w) => w.id === req.params.id);
    if (!wd) {
      res.status(404).json({ error: 'طلب السحب غير موجود.' });
      return;
    }
    if (wd.status !== 'pending') {
      res.status(409).json({ error: 'تمت معالجة طلب السحب مسبقاً.' });
      return;
    }
    const agency = store.agencies.find((a) => a.id === wd.agencyId);
    if (!agency) {
      res.status(404).json({ error: 'الوكالة المرتبطة غير موجودة.' });
      return;
    }

    const nowIso = new Date().toISOString();
    agency.pendingWithdrawalsUsd = roundUsd(Math.max(0, agency.pendingWithdrawalsUsd - wd.amountUsd));
    agency.withdrawnUsd = roundUsd(agency.withdrawnUsd + wd.amountUsd);
    agency.updatedAt = nowIso;

    wd.status = 'approved';
    wd.reviewedAt = nowIso;
    wd.reviewNote = sanitizeText(req.body?.note, 180) || 'تم تحويل المبلغ والموافقة';

    appendLedger({
      id: newId('led'),
      requestId: `wdr-appr-${wd.id}`,
      agencyId: agency.id,
      agencyName: agency.agencyName,
      type: 'withdrawal_approved',
      status: 'completed',
      senderName: 'الإدارة',
      senderId: 'ADMIN',
      recipientName: agency.agencyName,
      recipientId: agency.userId,
      coinsAmount: 0,
      usdAmount: wd.amountUsd,
      note: `الموافقة على سحب $${wd.amountUsd.toFixed(2)} عبر ${wd.method}`,
      timestamp: nowIso,
    });

    saveStore(store);
    res.json({ ok: true, message: 'تمت الموافقة على السحب وتحديث الأرباح.', overview: buildAdminOverview() });
  });

  app.post('/api/agency/admin/withdrawals/:id/reject', requireAdmin, (req: Request, res: Response) => {
    const wd = store.withdrawals.find((w) => w.id === req.params.id);
    if (!wd) {
      res.status(404).json({ error: 'طلب السحب غير موجود.' });
      return;
    }
    if (wd.status !== 'pending') {
      res.status(409).json({ error: 'تمت معالجة طلب السحب مسبقاً.' });
      return;
    }
    const agency = store.agencies.find((a) => a.id === wd.agencyId);
    if (!agency) {
      res.status(404).json({ error: 'الوكالة المرتبطة غير موجودة.' });
      return;
    }

    const nowIso = new Date().toISOString();
    agency.pendingWithdrawalsUsd = roundUsd(Math.max(0, agency.pendingWithdrawalsUsd - wd.amountUsd));
    agency.availableProfitsUsd = roundUsd(agency.availableProfitsUsd + wd.amountUsd);
    agency.updatedAt = nowIso;

    wd.status = 'rejected';
    wd.reviewedAt = nowIso;
    wd.reviewNote = sanitizeText(req.body?.note, 180) || 'تم رفض الطلب وإرجاع المبلغ للأرباح المتاحة';

    appendLedger({
      id: newId('led'),
      requestId: `wdr-rej-${wd.id}`,
      agencyId: agency.id,
      agencyName: agency.agencyName,
      type: 'withdrawal_rejected',
      status: 'rejected',
      senderName: 'الإدارة',
      senderId: 'ADMIN',
      recipientName: agency.agencyName,
      recipientId: agency.userId,
      coinsAmount: 0,
      usdAmount: wd.amountUsd,
      note: `رفض سحب $${wd.amountUsd.toFixed(2)} وإرجاعه للرصيد المتاح`,
      timestamp: nowIso,
    });

    saveStore(store);
    res.json({ ok: true, message: 'تم رفض السحب وإرجاع المبلغ للأرباح المتاحة.', overview: buildAdminOverview() });
  });

  app.patch('/api/agency/admin/packages/:level', requireAdmin, (req: Request, res: Response) => {
    const level = parseLevel(req.params.level);
    if (!level) {
      res.status(400).json({ error: 'المستوى غير صالح (1–7).' });
      return;
    }
    const idx = store.packages.findIndex((p) => p.level === level);
    if (idx === -1) {
      res.status(404).json({ error: 'الباقة غير موجودة.' });
      return;
    }
    const current = store.packages[idx];
    const priceUsd = req.body?.priceUsd !== undefined ? parsePositiveUsd(req.body.priceUsd) : current.priceUsd;
    const baseCoins = req.body?.baseCoins !== undefined ? parsePositiveInt(req.body.baseCoins) : current.baseCoins;
    const bonusPercent =
      req.body?.bonusPercent !== undefined ? Number(req.body.bonusPercent) : current.bonusPercent;

    if (!priceUsd || !baseCoins || !Number.isFinite(bonusPercent) || bonusPercent < 0 || bonusPercent > 100) {
      res.status(400).json({ error: 'قيم الباقة غير صالحة.' });
      return;
    }

    store.packages[idx] = computePackageBreakdown(
      level,
      priceUsd,
      baseCoins,
      bonusPercent,
      BONUS_BOOST_PERCENT
    );
    saveStore(store);

    res.json({ ok: true, message: `تم تحديث باقة Level ${level} وإعادة حساب البونص (+5%).`, overview: buildAdminOverview() });
  });

  app.patch('/api/agency/admin/settings', requireAdmin, (req: Request, res: Response) => {
    if (typeof req.body?.timeZone === 'string' && VALID_TIMEZONES.has(req.body.timeZone)) {
      store.settings.timeZone = req.body.timeZone;
    }
    if (req.body?.coinsPerUsd !== undefined) {
      const ratio = parsePositiveInt(req.body.coinsPerUsd);
      if (!ratio) {
        res.status(400).json({ error: 'معدل الكوينز مقابل الدولار غير صالح.' });
        return;
      }
      store.settings.coinsPerUsd = ratio;
    }
    if (req.body?.targetProfitPercent !== undefined) {
      const pct = Number(req.body.targetProfitPercent);
      if (!Number.isFinite(pct) || pct < 0 || pct > 200) {
        res.status(400).json({ error: 'نسبة أرباح التارجت غير صالحة.' });
        return;
      }
      store.settings.targetProfitPercent = roundUsd(pct);
    }
    if (req.body?.packageImmediateTargetPercent !== undefined) {
      const pct = Number(req.body.packageImmediateTargetPercent);
      if (!Number.isFinite(pct) || pct < 0 || pct > 100) {
        res.status(400).json({ error: 'نسبة التارجت الفوري عند الشراء يجب أن تكون بين 0 و 100.' });
        return;
      }
      store.settings.packageImmediateTargetPercent = roundUsd(pct);
    }

    saveStore(store);
    res.json({ ok: true, message: 'تم تحديث إعدادات النظام والتوقيت الموحّد.', overview: buildAdminOverview() });
  });

  // =========================================================================
  // VITE DEV MIDDLEWARE / PRODUCTION STATIC SERVING
  // =========================================================================

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.use((req: Request, res: Response, next: NextFunction) => {
      if (req.path.startsWith('/api/')) {
        next();
        return;
      }
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Lammatna server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
