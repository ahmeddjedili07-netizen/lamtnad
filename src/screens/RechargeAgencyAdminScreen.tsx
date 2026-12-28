import React, { useCallback, useEffect, useState } from 'react';
import {
  ChevronRight,
  Clock,
  Check,
  X,
  PlusCircle,
  Package,
  ShieldCheck,
  Sliders,
  History,
  LogOut,
  Users,
  PauseCircle,
  PlayCircle,
  AlertCircle,
} from 'lucide-react';
import type {
  AdminAuthStatus,
  RechargeAgencyAdminOverview,
  RechargeAgencyLevel,
  RechargeAgencyPackage,
} from '../types/rechargeAgency';
import {
  adminAdjustBalance,
  adminCreateAgency,
  adminGrantPackage,
  adminReviewPurchaseRequest,
  adminReviewWithdrawal,
  adminUpdateAgency,
  adminUpdatePackage,
  adminUpdateSettings,
  claimAdminPassword,
  fetchAdminAuthStatus,
  fetchAdminOverview,
  loginAdminPassword,
  logoutAdminSession,
} from '../utils/rechargeAgencyApi';
import {
  SUPPORTED_TIMEZONES,
  formatCoins,
  formatUsd,
  generateRequestId,
} from '../utils/rechargeAgencyMath';

interface RechargeAgencyAdminScreenProps {
  currentUserId: string;
  currentUserName: string;
  onAgencyCoinsMaybeChanged: () => void;
  onToast: (msg: string) => void;
  onBack: () => void;
}

type AdminTab = 'agencies' | 'packages' | 'requests' | 'ledger' | 'settings';

function formatDt(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(
    d.getMinutes()
  ).padStart(2, '0')}`;
}

export const RechargeAgencyAdminScreen: React.FC<RechargeAgencyAdminScreenProps> = ({
  currentUserId,
  currentUserName,
  onAgencyCoinsMaybeChanged,
  onToast,
  onBack,
}) => {
  const [token, setToken] = useState<string | null>(null);
  const [authStatus, setAuthStatus] = useState<AdminAuthStatus | null>(null);
  const [passwordInput, setPasswordInput] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const [overview, setOverview] = useState<RechargeAgencyAdminOverview | null>(null);
  const [tab, setTab] = useState<AdminTab>('agencies');
  const [actionError, setActionError] = useState<string | null>(null);

  // Create Agency Form
  const [newUserId, setNewUserId] = useState('');
  const [newOwnerName, setNewOwnerName] = useState('');
  const [newAgencyName, setNewAgencyName] = useState('');
  const [newLevel, setNewLevel] = useState<RechargeAgencyLevel>(1);
  const [confirmInitialPkg, setConfirmInitialPkg] = useState(true);

  // Per-agency quick controls
  const [selectedAgencyId, setSelectedAgencyId] = useState<string | null>(null);
  const [grantPkgLevel, setGrantPkgLevel] = useState<RechargeAgencyLevel>(1);
  const [adjustMode, setAdjustMode] = useState<'add' | 'deduct'>('add');
  const [adjustCoins, setAdjustCoins] = useState('1000000');
  const [adjustNote, setAdjustNote] = useState('');

  // Editable package drafts
  const [pkgDrafts, setPkgDrafts] = useState<Record<number, { priceUsd: string; baseCoins: string; bonusPercent: string }>>({});

  // Settings drafts
  const [tzDraft, setTzDraft] = useState('Asia/Riyadh');
  const [coinsPerUsdDraft, setCoinsPerUsdDraft] = useState('50000');
  const [targetPctDraft, setTargetPctDraft] = useState('100');
  const [immPctDraft, setImmPctDraft] = useState('50');

  // Global Ledger filter
  const [ledgerAgencyFilter, setLedgerAgencyFilter] = useState('all');

  const hydrateDrafts = useCallback((ov: RechargeAgencyAdminOverview) => {
    const drafts: Record<number, { priceUsd: string; baseCoins: string; bonusPercent: string }> = {};
    ov.packages.forEach((p: RechargeAgencyPackage) => {
      drafts[p.level] = {
        priceUsd: String(p.priceUsd),
        baseCoins: String(p.baseCoins),
        bonusPercent: String(p.bonusPercent),
      };
    });
    setPkgDrafts(drafts);
    setTzDraft(ov.settings.timeZone);
    setCoinsPerUsdDraft(String(ov.settings.coinsPerUsd));
    setTargetPctDraft(String(ov.settings.targetProfitPercent));
    setImmPctDraft(String(ov.settings.packageImmediateTargetPercent));
  }, []);

  const checkAuth = useCallback(async (activeToken: string | null) => {
    try {
      const status = await fetchAdminAuthStatus(activeToken);
      setAuthStatus(status);
      if (status.authenticated && activeToken) {
        const ov = await fetchAdminOverview(activeToken);
        setOverview(ov);
        hydrateDrafts(ov);
      }
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'تعذر التحقق من حالة الإدارة');
    }
  }, [hydrateDrafts]);

  useEffect(() => {
    checkAuth(token);
  }, [checkAuth, token]);

  const handleClaimOrLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (!authStatus) return;
    setBusy(true);
    try {
      if (!authStatus.configured) {
        if (passwordInput.trim().length < 6) {
          throw new Error('كلمة المرور يجب أن تكون 6 أحرف على الأقل.');
        }
        if (passwordInput !== passwordConfirm) {
          throw new Error('كلمتا المرور غير متطابقتين.');
        }
        const res = await claimAdminPassword(passwordInput.trim());
        setToken(res.token);
        setPasswordInput('');
        setPasswordConfirm('');
        onToast('تم إعداد كلمة مرور الإدارة وتسجيل الدخول بنجاح');
      } else {
        const res = await loginAdminPassword(passwordInput.trim());
        setToken(res.token);
        setPasswordInput('');
        onToast('تم تسجيل الدخول إلى لوحة الإدارة');
      }
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'فشل تسجيل الدخول');
    } finally {
      setBusy(false);
    }
  };

  const handleLogout = async () => {
    await logoutAdminSession(token).catch(() => {});
    setToken(null);
    setOverview(null);
    onToast('تم تسجيل الخروج من لوحة الإدارة');
  };

  const runAdminAction = async (fn: (t: string) => Promise<{ message: string; overview: RechargeAgencyAdminOverview }>) => {
    if (!token) return;
    setBusy(true);
    setActionError(null);
    try {
      const res = await fn(token);
      setOverview(res.overview);
      hydrateDrafts(res.overview);
      onAgencyCoinsMaybeChanged();
      onToast(res.message);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'تعذر تنفيذ العملية الإدارية';
      setActionError(msg);
      onToast(msg);
    } finally {
      setBusy(false);
    }
  };

  // Unauthenticated View (Inline First-run Claim OR Login)
  if (!token || !overview) {
    const isClaim = authStatus && !authStatus.configured;
    return (
      <div className="min-h-screen w-full bg-gradient-to-b from-[#070B18] via-[#0B1124] to-[#04060E] text-white flex items-center justify-center p-4">
        <div className="w-full max-w-md rounded-3xl bg-[#10162B]/95 border border-[#FFD700]/35 p-6 sm:p-7 shadow-2xl">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-[#FFD700]/45 flex items-center justify-center text-[#FFD700]">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-lg font-extrabold text-white">لوحة إدارة وكالات الشحن</h1>
                <p className="text-[11px] text-white/60">
                  {isClaim ? 'إعداد كلمة مرور الإدارة لأول مرة' : 'تسجيل الدخول الآمن للإدارة'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onBack}
              className="w-9 h-9 rounded-full hover:bg-white/10 flex items-center justify-center text-white cursor-pointer"
              aria-label="رجوع"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          {isClaim && (
            <div className="rounded-xl bg-amber-500/10 border border-[#FFD700]/30 p-3.5 text-xs text-amber-100/90 mb-5 leading-relaxed">
              لم يتم تعيين <span className="font-mono">ADMIN_PASSCODE</span> في متغيرات البيئة بعد. يمكنك إنشاء كلمة مرور الإدارة الآن لتأمين اللوحة مباشرةً (تُحفظ مشفرةً على الخادم وتُقفل تلقائياً بعد الإعداد).
            </div>
          )}

          {authError && (
            <div className="rounded-xl bg-rose-950/75 border border-rose-400/45 p-3 text-xs text-rose-100 mb-4 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{authError}</span>
            </div>
          )}

          <form onSubmit={handleClaimOrLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-white/75 mb-1.5">
                {isClaim ? 'اختر كلمة مرور الإدارة (6 أحرف فأكثر)' : 'كلمة مرور الإدارة'}
              </label>
              <input
                type="password"
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                required
                className="w-full h-12 rounded-xl bg-black/45 border border-white/20 px-4 text-sm text-white focus:outline-none focus:border-[#FFD700]"
              />
            </div>

            {isClaim && (
              <div>
                <label className="block text-xs font-bold text-white/75 mb-1.5">تأكيد كلمة المرور</label>
                <input
                  type="password"
                  value={passwordConfirm}
                  onChange={(e) => setPasswordConfirm(e.target.value)}
                  required
                  className="w-full h-12 rounded-xl bg-black/45 border border-white/20 px-4 text-sm text-white focus:outline-none focus:border-[#FFD700]"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={busy || !authStatus}
              className="w-full h-12 rounded-xl bg-gradient-to-r from-[#FDE68A] via-[#F59E0B] to-[#D97706] text-[#2F1503] text-sm font-extrabold disabled:opacity-45 cursor-pointer"
            >
              {busy ? 'جارٍ التحقق...' : isClaim ? 'حفظ كلمة المرور والدخول' : 'دخول لوحة الإدارة'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const pendingReqCount =
    overview.purchaseRequests.filter((r) => r.status === 'pending').length +
    overview.withdrawals.filter((w) => w.status === 'pending').length;

  const filteredLedger = overview.ledger.filter((entry) =>
    ledgerAgencyFilter === 'all' ? true : entry.agencyId === ledgerAgencyFilter
  );

  return (
    <div className="min-h-screen w-full bg-gradient-to-b from-[#060916] via-[#0B1124] to-[#050711] text-white pb-24">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-4">
        <header className="flex items-center justify-between gap-3 h-14 mb-5 border-b border-[#FFD700]/20">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={onBack}
              aria-label="رجوع"
              className="w-10 h-10 rounded-full hover:bg-white/10 flex items-center justify-center text-white cursor-pointer"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
            <div>
              <h1 className="text-lg sm:text-xl font-extrabold gold-gradient-text">
                لوحة إدارة وكالات الشحن
              </h1>
              <p className="text-[11px] text-white/60 tabular-nums" dir="ltr">
                {overview.windowStatus.formattedLocalDateTime} · {overview.windowStatus.timeZone} (
                {overview.windowStatus.isOpen ? 'OPEN' : 'CLOSED'})
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 px-3.5 h-9 rounded-full bg-white/[0.06] hover:bg-rose-500/20 border border-white/15 text-xs font-bold text-white/85 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>خروج</span>
          </button>
        </header>

        {actionError && (
          <div className="rounded-xl bg-rose-950/75 border border-rose-400/45 px-4 py-3 mb-5 text-xs text-rose-100 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{actionError}</span>
          </div>
        )}

        {/* Admin Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto hide-scrollbar pb-2 mb-6">
          {[
            { id: 'agencies' as const, label: `الوكالات (${overview.agencies.length})`, icon: <Users className="w-4 h-4" /> },
            { id: 'packages' as const, label: 'الباقات والأسعار', icon: <Package className="w-4 h-4" /> },
            { id: 'requests' as const, label: `الطلبات والسحب${pendingReqCount ? ` (${pendingReqCount})` : ''}`, icon: <Clock className="w-4 h-4" /> },
            { id: 'ledger' as const, label: 'السجل الكامل', icon: <History className="w-4 h-4" /> },
            { id: 'settings' as const, label: 'التوقيت والأرباح', icon: <Sliders className="w-4 h-4" /> },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-2 px-4 h-10 rounded-xl text-xs sm:text-sm font-extrabold shrink-0 cursor-pointer border transition-colors ${
                tab === t.id
                  ? 'bg-gradient-to-r from-[#B45309] to-[#D97706] border-[#FFD700]/60 text-white'
                  : 'bg-[#0E1529] border-white/10 text-white/65 hover:text-white'
              }`}
            >
              {t.icon}
              <span>{t.label}</span>
            </button>
          ))}
        </div>

        {/* TAB 1: AGENCIES */}
        {tab === 'agencies' && (
          <div className="space-y-6">
            {/* Create Agency Card */}
            <div className="rounded-3xl bg-[#101830] border border-[#FFD700]/25 p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-extrabold text-[#FFE066] flex items-center gap-2">
                  <PlusCircle className="w-4 h-4" />
                  <span>إنشاء وكالة شحن جديدة</span>
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setNewUserId(currentUserId);
                    setNewOwnerName(currentUserName);
                    setNewAgencyName(`وكالة ${currentUserName}`);
                  }}
                  className="text-xs font-bold text-amber-300 hover:underline cursor-pointer"
                >
                  تعبئة بيانات حسابي ({currentUserName} · {currentUserId})
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <input
                  type="text"
                  value={newUserId}
                  onChange={(e) => setNewUserId(e.target.value)}
                  placeholder="معرّف المالك (ID)"
                  className="h-11 rounded-xl bg-black/40 border border-white/15 px-3 text-sm text-white tabular-nums focus:outline-none focus:border-[#FFD700]"
                />
                <input
                  type="text"
                  value={newOwnerName}
                  onChange={(e) => setNewOwnerName(e.target.value)}
                  placeholder="اسم المالك"
                  className="h-11 rounded-xl bg-black/40 border border-white/15 px-3 text-sm text-white focus:outline-none focus:border-[#FFD700]"
                />
                <input
                  type="text"
                  value={newAgencyName}
                  onChange={(e) => setNewAgencyName(e.target.value)}
                  placeholder="اسم وكالة الشحن"
                  className="h-11 rounded-xl bg-black/40 border border-white/15 px-3 text-sm text-white focus:outline-none focus:border-[#FFD700]"
                />
                <select
                  value={newLevel}
                  onChange={(e) => setNewLevel(Number(e.target.value) as RechargeAgencyLevel)}
                  className="h-11 rounded-xl bg-[#0B0F1F] border border-white/15 px-3 text-sm text-white focus:outline-none focus:border-[#FFD700]"
                >
                  {overview.packages.map((p) => (
                    <option key={p.level} value={p.level}>
                      Level {p.level} — ${p.priceUsd.toLocaleString('en-US')} ({formatCoins(p.totalCoins)})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <label className="inline-flex items-center gap-2 text-xs text-white/80 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={confirmInitialPkg}
                    onChange={(e) => setConfirmInitialPkg(e.target.checked)}
                    className="w-4 h-4 accent-amber-500"
                  />
                  <span>
                    تأكيد شراء الباقة الافتتاحية فوراً (إضافة الأساسي + البونص بعد +5% وتسجيل التارجت الفوري {overview.settings.packageImmediateTargetPercent}%)
                  </span>
                </label>

                <button
                  type="button"
                  disabled={busy}
                  onClick={() =>
                    runAdminAction((t) =>
                      adminCreateAgency(t, {
                        requestId: generateRequestId('create'),
                        userId: newUserId.trim(),
                        ownerName: newOwnerName.trim(),
                        agencyName: newAgencyName.trim(),
                        level: newLevel,
                        confirmInitialPackage: confirmInitialPkg,
                      })
                    ).then(() => {
                      setNewUserId('');
                      setNewOwnerName('');
                      setNewAgencyName('');
                    })
                  }
                  className="h-10 px-6 rounded-xl bg-gradient-to-r from-[#FDE68A] via-[#F59E0B] to-[#D97706] text-[#2F1503] text-xs font-extrabold cursor-pointer disabled:opacity-45"
                >
                  إنشاء الوكالة
                </button>
              </div>
            </div>

            {/* Agencies List */}
            {overview.agencies.length === 0 ? (
              <div className="rounded-3xl bg-[#0D1426] border border-white/10 py-14 text-center text-white/50 text-sm">
                لا توجد وكالات شحن مسجلة بعد — أنشئ أول وكالة من النموذج أعلاه.
              </div>
            ) : (
              <div className="space-y-4">
                {overview.agencies.map((ag) => {
                  const expanded = selectedAgencyId === ag.id;
                  return (
                    <div
                      key={ag.id}
                      className="rounded-3xl bg-[#0E1529] border border-white/12 p-5 space-y-4"
                    >
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-base font-extrabold text-white">{ag.agencyName}</h3>
                            <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-500/15 border border-[#FFD700]/40 text-amber-200">
                              Level {ag.level}
                            </span>
                            <span
                              className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${
                                ag.status === 'active'
                                  ? 'bg-emerald-500/15 border-emerald-400/35 text-emerald-300'
                                  : 'bg-rose-500/15 border-rose-400/35 text-rose-300'
                              }`}
                            >
                              {ag.status === 'active' ? 'نشطة' : 'موقوفة'}
                            </span>
                          </div>
                          <p className="text-xs text-white/60 tabular-nums mt-1">
                            المالك: {ag.ownerName} (ID: {ag.userId}) · الباقات: {ag.totalPackagesPurchased}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-4 tabular-nums">
                          <div>
                            <p className="text-[10px] text-white/55">المحفظة الموحدة</p>
                            <p className="text-sm font-extrabold text-[#FACC15]">{formatCoins(ag.coinBalance)}</p>
                          </div>
                          <div>
                            <p className="text-[10px] text-white/55">إجمالي الأرباح</p>
                            <p className="text-sm font-extrabold text-emerald-300">{formatUsd(ag.totalProfitsUsd)}</p>
                          </div>
                          <div>
                            <p className="text-[10px] text-white/55">متاح للسحب</p>
                            <p className="text-sm font-extrabold text-white">{formatUsd(ag.availableProfitsUsd)}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => setSelectedAgencyId(expanded ? null : ag.id)}
                            className="h-9 px-3.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-[#FFD700]/40 text-xs font-bold text-amber-200 cursor-pointer"
                          >
                            {expanded ? 'إخفاء الإدارة' : 'إدارة الرصيد والباقات'}
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() =>
                              runAdminAction((t) =>
                                adminUpdateAgency(t, ag.id, {
                                  status: ag.status === 'active' ? 'suspended' : 'active',
                                })
                              )
                            }
                            className="h-9 w-9 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] flex items-center justify-center text-white/80 cursor-pointer"
                            title={ag.status === 'active' ? 'إيقاف الوكالة' : 'إعادة التفعيل'}
                          >
                            {ag.status === 'active' ? (
                              <PauseCircle className="w-4 h-4 text-rose-300" />
                            ) : (
                              <PlayCircle className="w-4 h-4 text-emerald-300" />
                            )}
                          </button>
                        </div>
                      </div>

                      {expanded && (
                        <div className="pt-4 border-t border-white/10 grid grid-cols-1 lg:grid-cols-2 gap-4">
                          {/* Grant / Confirm Package */}
                          <div className="rounded-2xl bg-black/30 border border-white/10 p-4 space-y-3">
                            <p className="text-xs font-extrabold text-amber-200">
                              شراء / منح باقة جديدة مستقلة (مع نسبة التارجت الفوري {overview.settings.packageImmediateTargetPercent}%)
                            </p>
                            <div className="flex gap-2">
                              <select
                                value={grantPkgLevel}
                                onChange={(e) => setGrantPkgLevel(Number(e.target.value) as RechargeAgencyLevel)}
                                className="flex-1 h-10 rounded-xl bg-[#0B0F1F] border border-white/15 px-3 text-xs text-white"
                              >
                                {overview.packages.map((p) => (
                                  <option key={p.level} value={p.level}>
                                    Level {p.level} — ${p.priceUsd} ({formatCoins(p.totalCoins)})
                                  </option>
                                ))}
                              </select>
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() =>
                                  runAdminAction((t) =>
                                    adminGrantPackage(t, ag.id, {
                                      requestId: generateRequestId('gpkg'),
                                      level: grantPkgLevel,
                                    })
                                  )
                                }
                                className="h-10 px-4 rounded-xl bg-amber-500 text-slate-950 text-xs font-extrabold cursor-pointer shrink-0"
                              >
                                تأكيد ومنح
                              </button>
                            </div>
                          </div>

                          {/* Adjust Balance */}
                          <div className="rounded-2xl bg-black/30 border border-white/10 p-4 space-y-3">
                            <p className="text-xs font-extrabold text-sky-200">إضافة أو خصم كوينزات إدارياً</p>
                            <div className="grid grid-cols-3 gap-2">
                              <select
                                value={adjustMode}
                                onChange={(e) => setAdjustMode(e.target.value as 'add' | 'deduct')}
                                className="h-10 rounded-xl bg-[#0B0F1F] border border-white/15 px-2.5 text-xs text-white"
                              >
                                <option value="add">إضافة (+)</option>
                                <option value="deduct">خصم (-)</option>
                              </select>
                              <input
                                type="number"
                                min={1}
                                value={adjustCoins}
                                onChange={(e) => setAdjustCoins(e.target.value)}
                                className="col-span-2 h-10 rounded-xl bg-black/45 border border-white/15 px-3 text-xs font-bold text-white tabular-nums"
                              />
                            </div>
                            <div className="flex gap-2">
                              <input
                                type="text"
                                value={adjustNote}
                                onChange={(e) => setAdjustNote(e.target.value)}
                                placeholder="السبب (يظهر في السجل الدائم)"
                                className="flex-1 h-10 rounded-xl bg-black/45 border border-white/15 px-3 text-xs text-white"
                              />
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() =>
                                  runAdminAction((t) =>
                                    adminAdjustBalance(t, ag.id, {
                                      requestId: generateRequestId('adj'),
                                      mode: adjustMode,
                                      coinsAmount: Math.floor(Number(adjustCoins)),
                                      note: adjustNote.trim() || undefined,
                                    })
                                  ).then(() => setAdjustNote(''))
                                }
                                className="h-10 px-4 rounded-xl bg-sky-600 text-white text-xs font-extrabold cursor-pointer shrink-0"
                              >
                                تنفيذ
                              </button>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: PACKAGES */}
        {tab === 'packages' && (
          <div className="rounded-3xl bg-[#0E1529] border border-white/12 p-5 space-y-4">
            <p className="text-xs text-amber-200/85">
              تُطبّق زيادة <strong>+5% على البونص فقط</strong> تلقائياً عند حفظ أي باقة، ولا يُعدّل الرصيد الأساسي بهذه الزيادة.
            </p>
            <div className="space-y-3">
              {overview.packages.map((p) => {
                const draft = pkgDrafts[p.level] ?? {
                  priceUsd: String(p.priceUsd),
                  baseCoins: String(p.baseCoins),
                  bonusPercent: String(p.bonusPercent),
                };
                return (
                  <div
                    key={p.level}
                    className="rounded-2xl bg-black/30 border border-white/10 p-4 grid grid-cols-1 lg:grid-cols-12 gap-3 items-end"
                  >
                    <div className="lg:col-span-2">
                      <span className="text-sm font-extrabold text-[#FFE066]">Level {p.level}</span>
                      <p className="text-[11px] text-white/55 tabular-nums mt-0.5">
                        البونص الفعلي: {formatCoins(p.bonusCoinsAfterBoost)}
                      </p>
                      <p className="text-[11px] font-bold text-[#FACC15] tabular-nums">
                        الإجمالي: {formatCoins(p.totalCoins)}
                      </p>
                    </div>
                    <div className="lg:col-span-2">
                      <label className="block text-[10px] text-white/60 mb-1">السعر ($)</label>
                      <input
                        type="number"
                        value={draft.priceUsd}
                        onChange={(e) =>
                          setPkgDrafts((prev) => ({
                            ...prev,
                            [p.level]: { ...draft, priceUsd: e.target.value },
                          }))
                        }
                        className="w-full h-10 rounded-xl bg-black/45 border border-white/15 px-3 text-xs font-bold text-white tabular-nums"
                      />
                    </div>
                    <div className="lg:col-span-4">
                      <label className="block text-[10px] text-white/60 mb-1">الكوينز الأساسي</label>
                      <input
                        type="number"
                        value={draft.baseCoins}
                        onChange={(e) =>
                          setPkgDrafts((prev) => ({
                            ...prev,
                            [p.level]: { ...draft, baseCoins: e.target.value },
                          }))
                        }
                        className="w-full h-10 rounded-xl bg-black/45 border border-white/15 px-3 text-xs font-bold text-white tabular-nums"
                      />
                    </div>
                    <div className="lg:col-span-2">
                      <label className="block text-[10px] text-white/60 mb-1">نسبة البونص %</label>
                      <input
                        type="number"
                        step="0.1"
                        value={draft.bonusPercent}
                        onChange={(e) =>
                          setPkgDrafts((prev) => ({
                            ...prev,
                            [p.level]: { ...draft, bonusPercent: e.target.value },
                          }))
                        }
                        className="w-full h-10 rounded-xl bg-black/45 border border-white/15 px-3 text-xs font-bold text-white tabular-nums"
                      />
                    </div>
                    <div className="lg:col-span-2">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() =>
                          runAdminAction((t) =>
                            adminUpdatePackage(t, p.level, {
                              priceUsd: Number(draft.priceUsd),
                              baseCoins: Math.floor(Number(draft.baseCoins)),
                              bonusPercent: Number(draft.bonusPercent),
                            })
                          )
                        }
                        className="w-full h-10 rounded-xl bg-amber-500 text-slate-950 text-xs font-extrabold cursor-pointer"
                      >
                        حفظ
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 3: REQUESTS & WITHDRAWALS */}
        {tab === 'requests' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="rounded-3xl bg-[#0E1529] border border-white/12 p-5 space-y-3">
              <h2 className="text-base font-extrabold text-amber-200">طلبات شراء الباقات</h2>
              {overview.purchaseRequests.length === 0 ? (
                <p className="text-xs text-white/45 py-8 text-center">لا توجد طلبات باقات</p>
              ) : (
                overview.purchaseRequests.map((req) => (
                  <div key={req.id} className="rounded-2xl bg-black/30 border border-white/10 p-4 space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold text-white">
                          {req.agencyName} — Level {req.level}
                        </p>
                        <p className="text-[11px] text-white/60 tabular-nums">
                          {req.ownerName} (ID: {req.userId}) · {formatUsd(req.priceUsd)} · {formatCoins(req.expectedTotalCoins)} كوينز
                        </p>
                        <p className="text-[10px] text-white/45 tabular-nums">{formatDt(req.requestedAt)}</p>
                      </div>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/10 text-white/80">
                        {req.status === 'pending' ? 'بانتظار المراجعة' : req.status === 'approved' ? 'مؤكد' : 'مرفوض'}
                      </span>
                    </div>
                    {req.status === 'pending' && (
                      <div className="flex gap-2">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => runAdminAction((t) => adminReviewPurchaseRequest(t, req.id, 'approve'))}
                          className="flex-1 h-9 rounded-xl bg-emerald-600 text-xs font-extrabold text-white flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <Check className="w-4 h-4" /> تأكيد ومنح
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => runAdminAction((t) => adminReviewPurchaseRequest(t, req.id, 'reject'))}
                          className="flex-1 h-9 rounded-xl bg-rose-600/80 text-xs font-extrabold text-white flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <X className="w-4 h-4" /> رفض
                        </button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>

            <div className="rounded-3xl bg-[#0E1529] border border-white/12 p-5 space-y-3">
              <h2 className="text-base font-extrabold text-emerald-200">طلبات سحب الأرباح (USD)</h2>
              {overview.withdrawals.length === 0 ? (
                <p className="text-xs text-white/45 py-8 text-center">لا توجد طلبات سحب</p>
              ) : (
                overview.withdrawals.map((wd) => (
                  <div key={wd.id} className="rounded-2xl bg-black/30 border border-white/10 p-4 space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold text-white">
                          {wd.agencyName} — {formatUsd(wd.amountUsd)}
                        </p>
                        <p className="text-[11px] text-white/60">
                          {wd.method} · {wd.destination}
                        </p>
                        <p className="text-[10px] text-white/45 tabular-nums">{formatDt(wd.requestedAt)}</p>
                      </div>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/10 text-white/80">
                        {wd.status === 'pending' ? 'بانتظار الموافقة' : wd.status === 'approved' ? 'مكتمل' : 'مرفوض'}
                      </span>
                    </div>
                    {wd.status === 'pending' && (
                      <div className="flex gap-2">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => runAdminAction((t) => adminReviewWithdrawal(t, wd.id, 'approve'))}
                          className="flex-1 h-9 rounded-xl bg-emerald-600 text-xs font-extrabold text-white flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <Check className="w-4 h-4" /> موافقة وصرف
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => runAdminAction((t) => adminReviewWithdrawal(t, wd.id, 'reject'))}
                          className="flex-1 h-9 rounded-xl bg-rose-600/80 text-xs font-extrabold text-white flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <X className="w-4 h-4" /> رفض وإرجاع
                        </button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* TAB 4: GLOBAL LEDGER */}
        {tab === 'ledger' && (
          <div className="rounded-3xl bg-[#0E1529] border border-white/12 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-base font-extrabold text-white">
                سجل العمليات الدائم ({filteredLedger.length})
              </h2>
              <select
                value={ledgerAgencyFilter}
                onChange={(e) => setLedgerAgencyFilter(e.target.value)}
                className="h-10 rounded-xl bg-[#0B0F1F] border border-white/15 px-3 text-xs text-white"
              >
                <option value="all">جميع الوكالات</option>
                {overview.agencies.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.agencyName} ({a.userId})
                  </option>
                ))}
              </select>
            </div>
            {filteredLedger.length === 0 ? (
              <p className="text-xs text-white/45 py-12 text-center">لا توجد عمليات مسجلة بعد</p>
            ) : (
              <div className="space-y-2 max-h-[600px] overflow-y-auto">
                {filteredLedger.map((entry) => (
                  <div key={entry.id} className="rounded-xl bg-black/30 border border-white/[0.08] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                    <div className="min-w-0">
                      <p className="font-bold text-white">{entry.note}</p>
                      <p className="text-[11px] text-white/50 tabular-nums mt-0.5">
                        الوكالة: {entry.agencyName} · من {entry.senderName} إلى {entry.recipientName} · {formatDt(entry.timestamp)}
                      </p>
                    </div>
                    <div className="text-left shrink-0 tabular-nums">
                      {entry.coinsAmount > 0 && (
                        <p className="font-extrabold text-[#FACC15]">{formatCoins(entry.coinsAmount)} كوينز</p>
                      )}
                      {entry.usdAmount > 0 && (
                        <p className="font-bold text-emerald-300">{formatUsd(entry.usdAmount)}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 5: SETTINGS & UNIFIED TIMEZONE */}
        {tab === 'settings' && (
          <div className="rounded-3xl bg-[#0E1529] border border-white/12 p-6 max-w-2xl space-y-5">
            <h2 className="text-base font-extrabold text-[#FFE066]">
              إعدادات التوقيت الموحّد وقواعد الأرباح
            </h2>

            <div>
              <label className="block text-xs font-bold text-white/75 mb-1.5">
                التوقيت الموحّد المعتمد لفترة الاثنين والخميس (00:00 – 00:00)
              </label>
              <select
                value={tzDraft}
                onChange={(e) => setTzDraft(e.target.value)}
                className="w-full h-11 rounded-xl bg-[#0B0F1F] border border-white/15 px-3 text-sm text-white"
              >
                {SUPPORTED_TIMEZONES.map((tz) => (
                  <option key={tz.id} value={tz.id}>
                    {tz.labelAr}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold text-white/75 mb-1.5">عدد الكوينز لكل $1</label>
                <input
                  type="number"
                  min={1}
                  value={coinsPerUsdDraft}
                  onChange={(e) => setCoinsPerUsdDraft(e.target.value)}
                  className="w-full h-11 rounded-xl bg-black/45 border border-white/15 px-3 text-sm font-bold text-white tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-white/75 mb-1.5">نسبة ربح التارجت (%)</label>
                <input
                  type="number"
                  min={0}
                  max={200}
                  value={targetPctDraft}
                  onChange={(e) => setTargetPctDraft(e.target.value)}
                  className="w-full h-11 rounded-xl bg-black/45 border border-white/15 px-3 text-sm font-bold text-white tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-white/75 mb-1.5">التارجت الفوري عند الشراء (%)</label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={immPctDraft}
                  onChange={(e) => setImmPctDraft(e.target.value)}
                  className="w-full h-11 rounded-xl bg-black/45 border border-white/15 px-3 text-sm font-bold text-white tabular-nums"
                />
              </div>
            </div>

            <button
              type="button"
              disabled={busy}
              onClick={() =>
                runAdminAction((t) =>
                  adminUpdateSettings(t, {
                    timeZone: tzDraft,
                    coinsPerUsd: Math.floor(Number(coinsPerUsdDraft)),
                    targetProfitPercent: Number(targetPctDraft),
                    packageImmediateTargetPercent: Number(immPctDraft),
                  })
                )
              }
              className="h-11 px-8 rounded-xl bg-gradient-to-r from-[#FDE68A] via-[#F59E0B] to-[#D97706] text-[#2F1503] text-sm font-extrabold cursor-pointer"
            >
              حفظ الإعدادات
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
