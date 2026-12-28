import React, { useCallback, useEffect, useState } from 'react';
import {
  ChevronRight,
  Clock,
  Coins,
  DollarSign,
  History,
  Lock,
  RefreshCw,
  ShieldCheck,
  Target,
  TrendingUp,
  Unlock,
  Wallet,
  Send,
  AlertCircle,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import type {
  RechargeAgencyLedgerEntry,
  RechargeAgencyLedgerType,
  RechargeAgencyLevel,
  RechargeAgencyPublicState,
} from '../types/rechargeAgency';
import {
  fetchAgencyStatus,
  receiveAgencyTarget,
  requestAgencyActivation,
  requestAgencyWithdrawal,
  sellAgencyCoins,
} from '../utils/rechargeAgencyApi';
import { formatCoins, formatUsd, generateRequestId } from '../utils/rechargeAgencyMath';
import { GoldCoin3D } from '../components/LuxuryAssets';

interface RechargeAgencyScreenProps {
  userId: string;
  userName: string;
  onSyncCoinsFromAgency: (balance: number) => void;
  onOpenAdmin: () => void;
  onToast: (msg: string) => void;
  onBack: () => void;
}

type AgencyMainSection = 'charge' | 'ledger' | 'profits';
type LedgerFilter = 'all' | RechargeAgencyLedgerType;

const LEDGER_LABELS: Record<RechargeAgencyLedgerType, { label: string; color: string }> = {
  package_purchase: { label: 'شراء باقة وكالة', color: 'text-amber-300' },
  sale: { label: 'بيع وشحن كوينزات', color: 'text-sky-300' },
  target_receive: { label: 'استقبال تارجت', color: 'text-emerald-300' },
  admin_add: { label: 'إضافة رصيد إداري', color: 'text-teal-300' },
  admin_deduct: { label: 'خصم رصيد إداري', color: 'text-rose-300' },
  wallet_spend: { label: 'استخدام داخل التطبيق', color: 'text-purple-300' },
  profit_credit: { label: 'تسجيل أرباح وكالة', color: 'text-yellow-300' },
  withdrawal_request: { label: 'طلب سحب أرباح', color: 'text-orange-300' },
  withdrawal_approved: { label: 'تم سحب الأرباح', color: 'text-emerald-400' },
  withdrawal_rejected: { label: 'سحب مرفوض ومُسترجع', color: 'text-rose-400' },
};

const STATUS_BADGE: Record<RechargeAgencyLedgerEntry['status'], { label: string; cls: string }> = {
  completed: { label: 'مكتمل', cls: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/35' },
  pending: { label: 'قيد المعالجة', cls: 'bg-amber-500/15 text-amber-300 border-amber-400/35' },
  rejected: { label: 'مرفوض', cls: 'bg-rose-500/15 text-rose-300 border-rose-400/35' },
};

function formatDateTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(
    d.getMinutes()
  ).padStart(2, '0')}`;
}

export const RechargeAgencyScreen: React.FC<RechargeAgencyScreenProps> = ({
  userId,
  userName,
  onSyncCoinsFromAgency,
  onOpenAdmin,
  onToast,
  onBack,
}) => {
  const [data, setData] = useState<RechargeAgencyPublicState | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [section, setSection] = useState<AgencyMainSection>('charge');
  const [ledgerFilter, setLedgerFilter] = useState<LedgerFilter>('all');

  // Task 1: Selling coins / recharging users
  const [recipientId, setRecipientId] = useState('');
  const [recipientName, setRecipientName] = useState('');
  const [sellCoinsInput, setSellCoinsInput] = useState('1000000');
  const [sellNote, setSellNote] = useState('');

  // Task 2: Purchasing / receiving Target
  const [targetSenderId, setTargetSenderId] = useState('');
  const [targetSenderName, setTargetSenderName] = useState('');
  const [targetCoinsInput, setTargetCoinsInput] = useState('1000000');
  const [targetNote, setTargetNote] = useState('');

  // Withdrawal form
  const [withdrawAmountUsd, setWithdrawAmountUsd] = useState('');
  const [withdrawMethod, setWithdrawMethod] = useState('USDT (TRC20)');
  const [withdrawDest, setWithdrawDest] = useState('');

  // Package purchase / activation request
  const [selectedLevel, setSelectedLevel] = useState<RechargeAgencyLevel>(1);
  const [newAgencyName, setNewAgencyName] = useState(`وكالة ${userName}`);

  const loadData = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const next = await fetchAgencyStatus(userId);
      setData(next);
      if (next.agency) {
        onSyncCoinsFromAgency(next.agency.coinBalance);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'تعذر الاتصال بالخادم');
    } finally {
      setLoading(false);
    }
  }, [userId, onSyncCoinsFromAgency]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const applyNewState = (next: RechargeAgencyPublicState) => {
    setData(next);
    if (next.agency) {
      onSyncCoinsFromAgency(next.agency.coinBalance);
    }
  };

  const handleRequestPackage = async () => {
    if (!newAgencyName.trim()) {
      onToast('يرجى إدخال اسم وكالة الشحن');
      return;
    }
    setBusy(true);
    setErrorMsg(null);
    try {
      const res = await requestAgencyActivation({
        requestId: generateRequestId('act'),
        userId,
        ownerName: userName,
        agencyName: newAgencyName.trim(),
        level: selectedLevel,
      });
      applyNewState(res.state);
      onToast(res.message);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'تعذر إرسال الطلب';
      setErrorMsg(msg);
      onToast(msg);
    } finally {
      setBusy(false);
    }
  };

  const handleSellCoins = async (e: React.FormEvent) => {
    e.preventDefault();
    const coinsAmount = Math.floor(Number(sellCoinsInput));
    if (!recipientId.trim() || !Number.isFinite(coinsAmount) || coinsAmount <= 0) {
      onToast('يرجى إدخال معرّف المستخدم وعدد كوينز صحيح');
      return;
    }
    setBusy(true);
    setErrorMsg(null);
    try {
      const res = await sellAgencyCoins({
        requestId: generateRequestId('sale'),
        userId,
        recipientId: recipientId.trim(),
        recipientName: recipientName.trim() || `مستخدم ${recipientId.trim()}`,
        coinsAmount,
        note: sellNote.trim() || undefined,
      });
      applyNewState(res.state);
      setRecipientId('');
      setRecipientName('');
      setSellNote('');
      onToast(res.message);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'تعذر إتمام عملية البيع';
      setErrorMsg(msg);
      onToast(msg);
    } finally {
      setBusy(false);
    }
  };

  const handleReceiveTarget = async (e: React.FormEvent) => {
    e.preventDefault();
    const coinsAmount = Math.floor(Number(targetCoinsInput));
    if (!targetSenderId.trim() || !Number.isFinite(coinsAmount) || coinsAmount <= 0) {
      onToast('يرجى إدخال معرّف المرسل وعدد كوينز التارجت');
      return;
    }
    setBusy(true);
    setErrorMsg(null);
    try {
      const res = await receiveAgencyTarget({
        requestId: generateRequestId('tgt'),
        userId,
        senderId: targetSenderId.trim(),
        senderName: targetSenderName.trim() || `مرسل ${targetSenderId.trim()}`,
        coinsAmount,
        note: targetNote.trim() || undefined,
      });
      applyNewState(res.state);
      setTargetSenderId('');
      setTargetSenderName('');
      setTargetNote('');
      onToast(res.message);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'تعذر تسجيل التارجت';
      setErrorMsg(msg);
      onToast(msg);
    } finally {
      setBusy(false);
    }
  };

  const handleRequestWithdrawal = async (e: React.FormEvent) => {
    e.preventDefault();
    const amountUsd = Number(withdrawAmountUsd);
    if (!Number.isFinite(amountUsd) || amountUsd <= 0 || !withdrawDest.trim()) {
      onToast('يرجى إدخال مبلغ السحب وبيانات الحساب المستلم');
      return;
    }
    setBusy(true);
    setErrorMsg(null);
    try {
      const res = await requestAgencyWithdrawal({
        requestId: generateRequestId('wdr'),
        userId,
        amountUsd,
        method: withdrawMethod,
        destination: withdrawDest.trim(),
      });
      applyNewState(res.state);
      setWithdrawAmountUsd('');
      setWithdrawDest('');
      onToast(res.message);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'تعذر إرسال طلب السحب';
      setErrorMsg(msg);
      onToast(msg);
    } finally {
      setBusy(false);
    }
  };

  const agency = data?.agency ?? null;
  const windowStatus = data?.windowStatus;
  const packages = data?.packages ?? [];
  const filteredLedger = (data?.ledger ?? []).filter((entry) =>
    ledgerFilter === 'all' ? true : entry.type === ledgerFilter
  );

  const previewTargetUsd =
    data && Number(targetCoinsInput) > 0
      ? ((Number(targetCoinsInput) / data.settings.coinsPerUsd) *
          data.settings.targetProfitPercent) /
        100
      : 0;

  return (
    <div className="min-h-screen w-full bg-gradient-to-b from-[#070B1A] via-[#0B1228] to-[#050812] text-white pb-24">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-4">
        {/* Top Bar */}
        <header className="flex items-center justify-between gap-3 h-14 mb-5 border-b border-[#FFD700]/20">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={onBack}
              aria-label="رجوع"
              className="w-10 h-10 rounded-full hover:bg-white/10 flex items-center justify-center text-white cursor-pointer shrink-0"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
            <div className="min-w-0">
              <h1 className="text-lg sm:text-xl font-extrabold gold-gradient-text truncate">
                وكالة الشحن
              </h1>
              {agency && (
                <p className="text-[11px] text-amber-200/75 truncate">
                  {agency.agencyName} · المستوى {agency.level}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={loadData}
              disabled={loading}
              aria-label="تحديث البيانات"
              className="w-9 h-9 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 flex items-center justify-center text-white/80 cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <button
              type="button"
              onClick={onOpenAdmin}
              className="inline-flex items-center gap-1.5 px-3.5 h-9 rounded-full bg-amber-500/15 hover:bg-amber-500/25 border border-[#FFD700]/45 text-xs font-extrabold text-[#FFE066] cursor-pointer whitespace-nowrap"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>لوحة الإدارة</span>
            </button>
          </div>
        </header>

        {/* Authoritative Server Time Window Banner */}
        {windowStatus && (
          <div
            className={`rounded-2xl border p-4 mb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
              windowStatus.isOpen
                ? 'bg-emerald-950/55 border-emerald-400/45'
                : 'bg-[#2A0E16]/75 border-rose-400/35'
            }`}
          >
            <div className="flex items-start gap-3">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${
                  windowStatus.isOpen
                    ? 'bg-emerald-500/20 border-emerald-300/40 text-emerald-300'
                    : 'bg-rose-500/20 border-rose-300/40 text-rose-300'
                }`}
              >
                {windowStatus.isOpen ? <Unlock className="w-5 h-5" /> : <Lock className="w-5 h-5" />}
              </div>
              <div>
                <p className="text-sm font-extrabold text-white flex items-center gap-2">
                  <span>
                    {windowStatus.isOpen
                      ? 'فترة التارجت والبيع والشراء والسحب مفتوحة الآن'
                      : 'فترة التارجت والبيع والشراء والسحب مغلقة حالياً'}
                  </span>
                </p>
                <p className="text-xs text-white/75 mt-1">
                  الأيام المعتمدة: {windowStatus.allowedDaysAr} · {windowStatus.nextChangeLabelAr}
                </p>
              </div>
            </div>

            <div className="text-right sm:text-left shrink-0 bg-black/30 rounded-xl px-3.5 py-2 border border-white/10">
              <div className="flex items-center sm:justify-end gap-1.5 text-[11px] text-amber-200 font-bold">
                <Clock className="w-3.5 h-3.5" />
                <span>توقيت الخادم ({windowStatus.dayNameAr})</span>
              </div>
              <p className="text-xs font-extrabold text-white tabular-nums mt-0.5" dir="ltr">
                {windowStatus.formattedLocalDateTime} · {windowStatus.timeZone}
              </p>
              <p className="text-[11px] text-white/65 tabular-nums mt-0.5">
                {windowStatus.isOpen ? 'متبقٍ للإغلاق:' : 'متبقٍ للفتح:'}{' '}
                {windowStatus.hoursUntilNextChange}س {windowStatus.minutesUntilNextChange}د
              </p>
            </div>
          </div>
        )}

        {/* Error Banner */}
        {errorMsg && (
          <div className="rounded-xl bg-rose-950/70 border border-rose-400/45 px-4 py-3 mb-5 flex items-center gap-2.5 text-sm text-rose-100">
            <AlertCircle className="w-4 h-4 text-rose-300 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {loading && !data ? (
          <div className="py-24 text-center text-white/60 text-sm font-semibold">
            جارٍ تحميل بيانات وكالة الشحن من الخادم...
          </div>
        ) : (
          <>
            {/* Agency Summary Cards (when active agency exists) */}
            {agency ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                {/* Unified Coin Wallet */}
                <div className="rounded-3xl bg-gradient-to-l from-[#2A1B05] via-[#1B1206] to-[#0E0D1D] border border-[#FFD700]/45 p-5 shadow-xl relative overflow-hidden">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <Wallet className="w-4 h-4 text-[#FFD700]" />
                        <span className="text-xs font-bold text-amber-200/90">
                          محفظة الوكيل الموحدة (الأساسي + البونص)
                        </span>
                      </div>
                      <p className="text-3xl sm:text-4xl font-extrabold text-[#FACC15] tabular-nums mt-1">
                        {formatCoins(agency.coinBalance)}
                      </p>
                      <p className="text-[11px] text-white/65 mt-2">
                        رصيد واحد موحّد متاح بحرية للشحن، الهدايا، اللعب والشراء داخل التطبيق.
                      </p>
                    </div>
                    <GoldCoin3D className="w-16 h-16 shrink-0" />
                  </div>
                  <div className="mt-4 pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-[11px] text-white/75 tabular-nums">
                    <span>الحالة: {agency.status === 'active' ? 'نشطة' : 'موقوفة مؤقتاً'}</span>
                    <span>المستوى: Level {agency.level}</span>
                    <span>الباقات المؤكدة: {agency.totalPackagesPurchased}</span>
                  </div>
                </div>

                {/* Independent USD Agency Profits Card */}
                <div className="rounded-3xl bg-gradient-to-l from-[#062B22] via-[#07201C] to-[#0A1320] border border-emerald-400/40 p-5 shadow-xl">
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <DollarSign className="w-4 h-4 text-emerald-300" />
                      <span className="text-xs font-bold text-emerald-200">
                        أرباح الوكالة (Agency Profits) — مستقل بالدولار
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSection('profits')}
                      className="text-[11px] font-bold text-emerald-300 hover:underline cursor-pointer"
                    >
                      عرض التفاصيل
                    </button>
                  </div>
                  <p className="text-3xl sm:text-4xl font-extrabold text-emerald-300 tabular-nums mt-1">
                    {formatUsd(agency.totalProfitsUsd)}
                  </p>
                  <div className="grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-white/10 text-center">
                    <div>
                      <p className="text-[10px] text-white/60">متاح للسحب</p>
                      <p className="text-xs sm:text-sm font-extrabold text-white tabular-nums">
                        {formatUsd(agency.availableProfitsUsd)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-white/60">قيد المعالجة</p>
                      <p className="text-xs sm:text-sm font-extrabold text-amber-300 tabular-nums">
                        {formatUsd(agency.pendingWithdrawalsUsd)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-white/60">تم سحبها</p>
                      <p className="text-xs sm:text-sm font-extrabold text-emerald-200 tabular-nums">
                        {formatUsd(agency.withdrawnUsd)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              /* Not yet activated: show official 7 packages & request activation */
              <div className="rounded-3xl bg-[#10162B]/90 border border-[#FFD700]/30 p-5 sm:p-6 mb-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
                  <div>
                    <h2 className="text-lg font-extrabold text-[#FFE066]">
                      لم يتم تفعيل وكالة شحن لحسابك بعد
                    </h2>
                    <p className="text-xs text-white/70 mt-1">
                      اختر باقة من المستويات الـ 7 المعتمدة لإرسال طلب تفعيل للإدارة (لا يُمنح أي رصيد قبل تأكيد الشراء)، أو افتح لوحة الإدارة لتفعيل الوكالة مباشرة.
                    </p>
                  </div>
                  <div className="text-xs text-white/65 tabular-nums bg-black/30 px-3 py-2 rounded-xl border border-white/10 shrink-0">
                    الحساب: {userName} · ID:{userId}
                  </div>
                </div>

                {/* Activation Form */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-5">
                  <div>
                    <label className="block text-xs font-bold text-white/75 mb-1.5">اسم وكالة الشحن</label>
                    <input
                      type="text"
                      value={newAgencyName}
                      onChange={(e) => setNewAgencyName(e.target.value)}
                      maxLength={80}
                      className="w-full h-11 rounded-xl bg-black/40 border border-white/15 px-3.5 text-sm text-white focus:outline-none focus:border-[#FFD700]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-white/75 mb-1.5">المستوى المطلوب</label>
                    <select
                      value={selectedLevel}
                      onChange={(e) => setSelectedLevel(Number(e.target.value) as RechargeAgencyLevel)}
                      className="w-full h-11 rounded-xl bg-[#0B0F1F] border border-white/15 px-3.5 text-sm text-white focus:outline-none focus:border-[#FFD700]"
                    >
                      {packages.map((p) => (
                        <option key={p.level} value={p.level}>
                          Level {p.level} — ${p.priceUsd.toLocaleString('en-US')} ({formatCoins(p.totalCoins)} كوينز)
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="flex items-end">
                    <button
                      type="button"
                      onClick={handleRequestPackage}
                      disabled={busy || !windowStatus?.isOpen}
                      className="w-full h-11 rounded-xl bg-gradient-to-r from-[#FDE68A] via-[#F59E0B] to-[#D97706] text-[#2F1503] text-sm font-extrabold disabled:opacity-45 cursor-pointer"
                    >
                      {windowStatus?.isOpen ? 'إرسال طلب شراء الباقة' : 'مغلق (الاثنين والخميس فقط)'}
                    </button>
                  </div>
                </div>

                {/* Pending Requests if any */}
                {(data?.pendingPurchaseRequests?.length ?? 0) > 0 && (
                  <div className="mb-5 space-y-2">
                    <p className="text-xs font-extrabold text-amber-200">طلباتك المسجلة</p>
                    {data?.pendingPurchaseRequests.map((req) => (
                      <div
                        key={req.id}
                        className="rounded-xl bg-black/30 border border-white/10 px-4 py-2.5 flex items-center justify-between gap-3 text-xs"
                      >
                        <div>
                          <span className="font-bold text-white">
                            {req.agencyName} — Level {req.level}
                          </span>
                          <span className="text-white/55 mr-2 tabular-nums">
                            ({formatCoins(req.expectedTotalCoins)} كوينز · {formatUsd(req.priceUsd)})
                          </span>
                        </div>
                        <span
                          className={`px-2.5 py-0.5 rounded-full border font-bold ${
                            req.status === 'approved'
                              ? 'bg-emerald-500/15 border-emerald-400/35 text-emerald-300'
                              : req.status === 'rejected'
                              ? 'bg-rose-500/15 border-rose-400/35 text-rose-300'
                              : 'bg-amber-500/15 border-amber-400/35 text-amber-300'
                          }`}
                        >
                          {req.status === 'approved'
                            ? 'تم التأكيد'
                            : req.status === 'rejected'
                            ? 'مرفوض'
                            : 'بانتظار التأكيد'}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Official 7-Level Packages Table */}
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-right border-collapse min-w-[600px]">
                    <thead>
                      <tr className="border-b border-white/15 text-amber-200">
                        <th className="py-2.5 px-2 font-extrabold">المستوى</th>
                        <th className="py-2.5 px-2 font-extrabold">السعر</th>
                        <th className="py-2.5 px-2 font-extrabold">نسبة البونص</th>
                        <th className="py-2.5 px-2 font-extrabold">البونص بعد +5%</th>
                        <th className="py-2.5 px-2 font-extrabold">الأساسي</th>
                        <th className="py-2.5 px-2 font-extrabold">الإجمالي الموحّد</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.07] tabular-nums">
                      {packages.map((p) => (
                        <tr
                          key={p.level}
                          onClick={() => setSelectedLevel(p.level)}
                          className={`cursor-pointer transition-colors ${
                            selectedLevel === p.level ? 'bg-amber-500/12' : 'hover:bg-white/[0.04]'
                          }`}
                        >
                          <td className="py-2.5 px-2 font-extrabold text-white">Level {p.level}</td>
                          <td className="py-2.5 px-2 font-bold text-emerald-300">${p.priceUsd.toLocaleString('en-US')}</td>
                          <td className="py-2.5 px-2 text-white/80">{p.bonusPercent}%</td>
                          <td className="py-2.5 px-2 text-sky-300 font-semibold">{formatCoins(p.bonusCoinsAfterBoost)}</td>
                          <td className="py-2.5 px-2 text-white/85">{formatCoins(p.baseCoins)}</td>
                          <td className="py-2.5 px-2 font-extrabold text-[#FACC15]">{formatCoins(p.totalCoins)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Main 3-Section Navigation (Right: الشحن | Center: العمليات وسجل العمليات | Left: أرباحي) */}
            {agency && (
              <>
                <div className="grid grid-cols-3 gap-2.5 p-1.5 rounded-2xl bg-[#0D1429] border border-white/10 mb-6">
                  {[
                    { id: 'charge' as const, label: 'الشحن', icon: <Coins className="w-4 h-4" /> },
                    { id: 'ledger' as const, label: 'العمليات والسجل', icon: <History className="w-4 h-4" /> },
                    { id: 'profits' as const, label: 'أرباحي', icon: <TrendingUp className="w-4 h-4" /> },
                  ].map((tab) => {
                    const active = section === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setSection(tab.id)}
                        className={`h-11 rounded-xl flex items-center justify-center gap-2 text-xs sm:text-sm font-extrabold transition-all cursor-pointer ${
                          active
                            ? 'bg-gradient-to-r from-[#B45309] via-[#D97706] to-[#B45309] text-white shadow-lg'
                            : 'text-white/60 hover:text-white hover:bg-white/[0.05]'
                        }`}
                      >
                        {tab.icon}
                        <span>{tab.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* ====================================================== */}
                {/* SECTION 1 (RIGHT): الشحن — STRICTLY 2 CORE AGENCY TASKS */}
                {/* ====================================================== */}
                {section === 'charge' && (
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                      {/* Task 1: Selling Coins / Recharging Users */}
                      <form
                        onSubmit={handleSellCoins}
                        className="rounded-3xl bg-[#101830]/90 border border-sky-400/30 p-5 sm:p-6 space-y-4"
                      >
                        <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/10">
                          <div className="flex items-center gap-2.5">
                            <div className="w-10 h-10 rounded-xl bg-sky-500/15 border border-sky-400/35 flex items-center justify-center text-sky-300">
                              <Send className="w-5 h-5" />
                            </div>
                            <div>
                              <h2 className="text-base font-extrabold text-white">بيع الكوينزات</h2>
                              <p className="text-[11px] text-white/60">شحن أرصدة المستخدمين من محفظة الوكيل الموحدة</p>
                            </div>
                          </div>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-sky-500/15 text-sky-200 border border-sky-400/30">
                            المهمة 1
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs font-bold text-white/75 mb-1">معرّف المستخدم (ID)</label>
                            <input
                              type="text"
                              value={recipientId}
                              onChange={(e) => setRecipientId(e.target.value)}
                              placeholder="مثال: 2447382"
                              maxLength={64}
                              className="w-full h-11 rounded-xl bg-black/40 border border-white/15 px-3 text-sm text-white tabular-nums focus:outline-none focus:border-sky-400"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-bold text-white/75 mb-1">اسم المستخدم (اختياري)</label>
                            <input
                              type="text"
                              value={recipientName}
                              onChange={(e) => setRecipientName(e.target.value)}
                              placeholder="اسم المستلم"
                              maxLength={80}
                              className="w-full h-11 rounded-xl bg-black/40 border border-white/15 px-3 text-sm text-white focus:outline-none focus:border-sky-400"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-white/75 mb-1">عدد الكوينزات</label>
                          <input
                            type="number"
                            min={1}
                            value={sellCoinsInput}
                            onChange={(e) => setSellCoinsInput(e.target.value)}
                            className="w-full h-11 rounded-xl bg-black/40 border border-white/15 px-3 text-base font-bold text-amber-300 tabular-nums focus:outline-none focus:border-sky-400"
                          />
                          <div className="flex flex-wrap gap-1.5 mt-2">
                            {[250000, 500000, 1000000, 5000000].map((preset) => (
                              <button
                                key={preset}
                                type="button"
                                onClick={() => setSellCoinsInput(String(preset))}
                                className="px-2.5 py-1 rounded-lg bg-white/[0.06] hover:bg-sky-500/20 text-[11px] font-bold text-white/80 tabular-nums cursor-pointer"
                              >
                                {formatCoins(preset)}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-white/75 mb-1">ملاحظة (اختياري)</label>
                          <input
                            type="text"
                            value={sellNote}
                            onChange={(e) => setSellNote(e.target.value)}
                            maxLength={200}
                            placeholder="وصف العملية في السجل"
                            className="w-full h-10 rounded-xl bg-black/40 border border-white/15 px-3 text-xs text-white focus:outline-none focus:border-sky-400"
                          />
                        </div>

                        <div className="rounded-xl bg-black/30 border border-white/10 px-3.5 py-2.5 flex items-center justify-between text-xs">
                          <span className="text-white/65">القيمة التقديرية بالدولار</span>
                          <span className="font-extrabold text-sky-300 tabular-nums">
                            {formatUsd((Number(sellCoinsInput) || 0) / (data?.settings.coinsPerUsd || 50000))}
                          </span>
                        </div>

                        <button
                          type="submit"
                          disabled={busy || agency.status !== 'active' || !windowStatus?.isOpen}
                          className="w-full h-12 rounded-xl bg-gradient-to-r from-sky-600 to-blue-600 hover:brightness-110 disabled:opacity-45 text-sm font-extrabold text-white cursor-pointer"
                        >
                          {!windowStatus?.isOpen
                            ? 'مغلق خارج يومي الاثنين والخميس'
                            : agency.status !== 'active'
                            ? 'الوكالة موقوفة'
                            : 'تنفيذ شحن المستخدم'}
                        </button>
                      </form>

                      {/* Task 2: Purchasing / Receiving Target */}
                      <form
                        onSubmit={handleReceiveTarget}
                        className="rounded-3xl bg-[#0C1F20]/90 border border-emerald-400/35 p-5 sm:p-6 space-y-4"
                      >
                        <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/10">
                          <div className="flex items-center gap-2.5">
                            <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-400/35 flex items-center justify-center text-emerald-300">
                              <Target className="w-5 h-5" />
                            </div>
                            <div>
                              <h2 className="text-base font-extrabold text-white">شراء واستقبال التارجت</h2>
                              <p className="text-[11px] text-emerald-100/65">متاح يومي الاثنين والخميس فقط (00:00 – 00:00)</p>
                            </div>
                          </div>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-200 border border-emerald-400/30">
                            المهمة 2
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs font-bold text-white/75 mb-1">معرّف المرسل (ID)</label>
                            <input
                              type="text"
                              value={targetSenderId}
                              onChange={(e) => setTargetSenderId(e.target.value)}
                              placeholder="أدخل معرف المستخدم (UID)"
                              maxLength={64}
                              className="w-full h-11 rounded-xl bg-black/40 border border-white/15 px-3 text-sm text-white tabular-nums focus:outline-none focus:border-emerald-400"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-bold text-white/75 mb-1">اسم المرسل</label>
                            <input
                              type="text"
                              value={targetSenderName}
                              onChange={(e) => setTargetSenderName(e.target.value)}
                              placeholder="اسم محوّل التارجت"
                              maxLength={80}
                              className="w-full h-11 rounded-xl bg-black/40 border border-white/15 px-3 text-sm text-white focus:outline-none focus:border-emerald-400"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-white/75 mb-1">عدد كوينزات التارجت</label>
                          <input
                            type="number"
                            min={1}
                            value={targetCoinsInput}
                            onChange={(e) => setTargetCoinsInput(e.target.value)}
                            className="w-full h-11 rounded-xl bg-black/40 border border-white/15 px-3 text-base font-bold text-emerald-300 tabular-nums focus:outline-none focus:border-emerald-400"
                          />
                          <div className="flex flex-wrap gap-1.5 mt-2">
                            {[1000000, 2000000, 5000000, 10000000].map((preset) => (
                              <button
                                key={preset}
                                type="button"
                                onClick={() => setTargetCoinsInput(String(preset))}
                                className="px-2.5 py-1 rounded-lg bg-white/[0.06] hover:bg-emerald-500/20 text-[11px] font-bold text-white/80 tabular-nums cursor-pointer"
                              >
                                {formatCoins(preset)}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-white/75 mb-1">ملاحظة (اختياري)</label>
                          <input
                            type="text"
                            value={targetNote}
                            onChange={(e) => setTargetNote(e.target.value)}
                            maxLength={200}
                            placeholder="تفاصيل استقبال التارجت"
                            className="w-full h-10 rounded-xl bg-black/40 border border-white/15 px-3 text-xs text-white focus:outline-none focus:border-emerald-400"
                          />
                        </div>

                        <div className="rounded-xl bg-black/30 border border-emerald-400/25 px-3.5 py-2.5 flex items-center justify-between text-xs">
                          <span className="text-emerald-100/75">
                            الربح المسجّل في أرباح الوكالة ({data?.settings.targetProfitPercent}%)
                          </span>
                          <span className="font-extrabold text-emerald-300 tabular-nums">
                            {formatUsd(previewTargetUsd)}
                          </span>
                        </div>

                        <button
                          type="submit"
                          disabled={busy || agency.status !== 'active' || !windowStatus?.isOpen}
                          className="w-full h-12 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:brightness-110 disabled:opacity-45 text-sm font-extrabold text-white cursor-pointer"
                        >
                          {!windowStatus?.isOpen
                            ? 'مغلق خارج يومي الاثنين والخميس'
                            : agency.status !== 'active'
                            ? 'الوكالة موقوفة'
                            : 'تسجيل استقبال التارجت'}
                        </button>
                      </form>
                    </div>

                    {/* Additional Package Purchase Request */}
                    <div className="rounded-3xl bg-[#10162B]/85 border border-[#FFD700]/25 p-5">
                      <h3 className="text-sm font-extrabold text-[#FFE066] mb-3">
                        طلب شراء باقة إضافية من الإدارة (المستويات 1–7 · زيادة 5% على البونص فقط)
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <select
                          value={selectedLevel}
                          onChange={(e) => setSelectedLevel(Number(e.target.value) as RechargeAgencyLevel)}
                          className="sm:col-span-2 h-11 rounded-xl bg-[#0B0F1F] border border-white/15 px-3.5 text-sm text-white focus:outline-none focus:border-[#FFD700]"
                        >
                          {packages.map((p) => (
                            <option key={p.level} value={p.level}>
                              Level {p.level} — ${p.priceUsd.toLocaleString('en-US')} · أساسي {formatCoins(p.baseCoins)} + بونص {formatCoins(p.bonusCoinsAfterBoost)} = {formatCoins(p.totalCoins)}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={handleRequestPackage}
                          disabled={busy || !windowStatus?.isOpen}
                          className="h-11 rounded-xl bg-amber-500/90 hover:bg-amber-400 disabled:opacity-45 text-slate-950 text-xs sm:text-sm font-extrabold cursor-pointer"
                        >
                          {windowStatus?.isOpen ? 'إرسال طلب شراء باقة' : 'مغلق (الاثنين/الخميس)'}
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* ====================================================== */}
                {/* SECTION 2 (CENTER): العمليات وسجل العمليات الدائم        */}
                {/* ====================================================== */}
                {section === 'ledger' && (
                  <div className="rounded-3xl bg-[#0E1428]/95 border border-white/12 p-4 sm:p-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                      <div>
                        <h2 className="text-base font-extrabold text-white">سجل العمليات الدائم</h2>
                        <p className="text-[11px] text-white/60">
                          محفوظ دائماً ولا يختفي بعد انتهاء فترة التارجت ({filteredLedger.length} عملية)
                        </p>
                      </div>
                      <select
                        value={ledgerFilter}
                        onChange={(e) => setLedgerFilter(e.target.value as LedgerFilter)}
                        className="h-10 rounded-xl bg-black/40 border border-white/15 px-3 text-xs font-bold text-white focus:outline-none focus:border-[#FFD700]"
                      >
                        <option value="all">جميع العمليات</option>
                        <option value="sale">بيع وشحن المستخدمين</option>
                        <option value="target_receive">استقبال التارجت</option>
                        <option value="package_purchase">شراء الباقات</option>
                        <option value="profit_credit">أرباح الوكالة</option>
                        <option value="admin_add">إضافة رصيد إداري</option>
                        <option value="admin_deduct">خصم رصيد إداري</option>
                        <option value="wallet_spend">إنفاق داخل التطبيق</option>
                        <option value="withdrawal_request">طلبات السحب</option>
                      </select>
                    </div>

                    {filteredLedger.length === 0 ? (
                      <div className="py-16 text-center text-white/45 text-sm">
                        لا توجد عمليات مسجلة في هذا التصنيف بعد
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                        {filteredLedger.map((entry) => {
                          const meta = LEDGER_LABELS[entry.type];
                          const badge = STATUS_BADGE[entry.status];
                          return (
                            <div
                              key={entry.id}
                              className="rounded-2xl bg-black/30 border border-white/[0.08] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                            >
                              <div className="min-w-0 space-y-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className={`text-sm font-extrabold ${meta.color}`}>
                                    {meta.label}
                                  </span>
                                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${badge.cls}`}>
                                    {badge.label}
                                  </span>
                                </div>
                                <p className="text-xs text-white/85">{entry.note}</p>
                                <p className="text-[11px] text-white/50 tabular-nums">
                                  المرسل: {entry.senderName} ({entry.senderId}) · المستلم: {entry.recipientName} ({entry.recipientId}) · {formatDateTime(entry.timestamp)}
                                </p>
                              </div>
                              <div className="text-right sm:text-left shrink-0 tabular-nums">
                                {entry.coinsAmount > 0 && (
                                  <p className="text-sm font-extrabold text-[#FACC15]">
                                    {formatCoins(entry.coinsAmount)} كوينز
                                  </p>
                                )}
                                {entry.usdAmount > 0 && (
                                  <p className="text-xs font-bold text-emerald-300">
                                    {formatUsd(entry.usdAmount)}
                                  </p>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

                {/* ====================================================== */}
                {/* SECTION 3 (LEFT): أرباحي — مستقل تماماً بالدولار        */}
                {/* ====================================================== */}
                {section === 'profits' && (
                  <div className="space-y-5">
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                      {[
                        { label: 'إجمالي الأرباح بالدولار', val: formatUsd(agency.totalProfitsUsd), cls: 'text-emerald-300 border-emerald-400/35' },
                        { label: 'الأرباح المتاحة للسحب', val: formatUsd(agency.availableProfitsUsd), cls: 'text-white border-white/20' },
                        { label: 'مبالغ قيد المعالجة', val: formatUsd(agency.pendingWithdrawalsUsd), cls: 'text-amber-300 border-amber-400/35' },
                        { label: 'المبالغ المسحوبة', val: formatUsd(agency.withdrawnUsd), cls: 'text-teal-300 border-teal-400/35' },
                      ].map((kpi) => (
                        <div key={kpi.label} className={`rounded-2xl bg-[#0A1722] border p-4 ${kpi.cls}`}>
                          <p className="text-[11px] text-white/65 mb-1">{kpi.label}</p>
                          <p className="text-xl sm:text-2xl font-extrabold tabular-nums">{kpi.val}</p>
                        </div>
                      ))}
                    </div>

                    {/* Withdrawal Form (Monday & Thursday only, verified on server) */}
                    <form
                      onSubmit={handleRequestWithdrawal}
                      className="rounded-3xl bg-[#0B1C20]/90 border border-emerald-400/30 p-5 space-y-4"
                    >
                      <h2 className="text-base font-extrabold text-emerald-200">
                        طلب سحب الأرباح (متاح يومي الاثنين والخميس فقط)
                      </h2>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <label className="block text-xs font-bold text-white/75 mb-1">المبلغ بالدولار (USD)</label>
                          <input
                            type="number"
                            step="0.01"
                            min="0.01"
                            max={agency.availableProfitsUsd}
                            value={withdrawAmountUsd}
                            onChange={(e) => setWithdrawAmountUsd(e.target.value)}
                            placeholder="0.00"
                            className="w-full h-11 rounded-xl bg-black/40 border border-white/15 px-3 text-sm font-bold text-white tabular-nums focus:outline-none focus:border-emerald-400"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-white/75 mb-1">طريقة السحب</label>
                          <select
                            value={withdrawMethod}
                            onChange={(e) => setWithdrawMethod(e.target.value)}
                            className="w-full h-11 rounded-xl bg-[#071316] border border-white/15 px-3 text-sm text-white focus:outline-none focus:border-emerald-400"
                          >
                            <option value="USDT (TRC20)">USDT (TRC20)</option>
                            <option value="تحويل بنكي">تحويل بنكي</option>
                            <option value="محفظة إلكترونية">محفظة إلكترونية</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-white/75 mb-1">عنوان المحفظة / رقم الحساب</label>
                          <input
                            type="text"
                            value={withdrawDest}
                            onChange={(e) => setWithdrawDest(e.target.value)}
                            maxLength={120}
                            placeholder="أدخل بيانات الاستلام"
                            className="w-full h-11 rounded-xl bg-black/40 border border-white/15 px-3 text-sm text-white focus:outline-none focus:border-emerald-400"
                          />
                        </div>
                      </div>
                      <button
                        type="submit"
                        disabled={busy || agency.status !== 'active' || !windowStatus?.isOpen || agency.availableProfitsUsd <= 0}
                        className="h-11 px-6 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 disabled:opacity-45 text-sm font-extrabold text-white cursor-pointer"
                      >
                        {windowStatus?.isOpen ? 'إرسال طلب السحب' : 'السحب مغلق خارج الاثنين والخميس'}
                      </button>
                    </form>

                    {/* Profit Logs & Withdrawal History */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                      <div className="rounded-3xl bg-[#0D1426] border border-white/10 p-5">
                        <h3 className="text-sm font-extrabold text-white mb-3">سجل الأرباح</h3>
                        {(data?.profitLogs?.length ?? 0) === 0 ? (
                          <p className="text-xs text-white/45 py-8 text-center">لا توجد أرباح مسجلة بعد</p>
                        ) : (
                          <div className="space-y-2.5 max-h-96 overflow-y-auto">
                            {data?.profitLogs.map((p) => (
                              <div key={p.id} className="rounded-xl bg-black/30 border border-white/[0.07] p-3 flex items-center justify-between gap-3">
                                <div className="min-w-0">
                                  <p className="text-xs font-bold text-white truncate">{p.sourceLabel}</p>
                                  <p className="text-[11px] text-white/50 tabular-nums mt-0.5">
                                    المرجع: {formatCoins(p.coinsReference)} كوينز · {p.percentageApplied}% · {formatDateTime(p.timestamp)}
                                  </p>
                                </div>
                                <span className="text-sm font-extrabold text-emerald-300 tabular-nums shrink-0">
                                  +{formatUsd(p.usdAmount)}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="rounded-3xl bg-[#0D1426] border border-white/10 p-5">
                        <h3 className="text-sm font-extrabold text-white mb-3">سجل عمليات السحب</h3>
                        {(data?.withdrawals?.length ?? 0) === 0 ? (
                          <p className="text-xs text-white/45 py-8 text-center">لا توجد طلبات سحب بعد</p>
                        ) : (
                          <div className="space-y-2.5 max-h-96 overflow-y-auto">
                            {data?.withdrawals.map((w) => (
                              <div key={w.id} className="rounded-xl bg-black/30 border border-white/[0.07] p-3 flex items-center justify-between gap-3">
                                <div className="min-w-0">
                                  <p className="text-xs font-bold text-white">{w.method}</p>
                                  <p className="text-[11px] text-white/50 truncate tabular-nums">
                                    {w.destination} · {formatDateTime(w.requestedAt)}
                                  </p>
                                </div>
                                <div className="text-left shrink-0">
                                  <p className="text-sm font-extrabold text-amber-300 tabular-nums">
                                    {formatUsd(w.amountUsd)}
                                  </p>
                                  <span className="inline-flex items-center gap-1 text-[10px] font-bold">
                                    {w.status === 'approved' ? (
                                      <span className="text-emerald-300 flex items-center gap-0.5"><CheckCircle2 className="w-3 h-3" />تم السحب</span>
                                    ) : w.status === 'rejected' ? (
                                      <span className="text-rose-300 flex items-center gap-0.5"><XCircle className="w-3 h-3" />مرفوض</span>
                                    ) : (
                                      <span className="text-amber-200">قيد المعالجة</span>
                                    )}
                                  </span>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
};
