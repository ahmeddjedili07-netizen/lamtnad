import React, { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  Ban,
  CheckCircle2,
  ChevronRight,
  Clock,
  History,
  ShieldCheck,
  Sparkles,
  Wrench,
} from 'lucide-react';
import type { VipLevelNumber, VipSystemState } from '../types/app';
import {
  COIN_TO_VIP_TABLE,
  COINS_PER_VIP_POINT,
  convertCoinsToVipPoints,
  formatExpiryShort,
  getRemainingDays,
  getVipRule,
  isTierActive,
  previewVipMaintenance,
  VIP_LEVEL_RULES,
} from '../utils/vipEngine';
import { GoldCoin3D, VipCrystalCrest, VipMiniBadge } from '../components/LuxuryAssets';

interface VipCenterScreenProps {
  initialTier?: number;
  profileName: string;
  profileAvatar: string;
  profileId: string;
  coins: number;
  vipSystem: VipSystemState;
  onConvertCoins: (coinsToSpend: number, requestId: string) => void;
  onUpgradeTier: (targetLevel: VipLevelNumber, requestId: string) => void;
  onRunMaintenance: (requestId: string) => void;
  onBack: () => void;
}

type VipTab = 'levels' | 'maintenance' | 'converter' | 'logs';

function makeRequestId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export const VipCenterScreen: React.FC<VipCenterScreenProps> = ({
  initialTier,
  profileName,
  profileId,
  coins,
  vipSystem,
  onConvertCoins,
  onUpgradeTier,
  onRunMaintenance,
  onBack,
}) => {
  const [tab, setTab] = useState<VipTab>('levels');
  const clampedInitial = Math.min(10, Math.max(1, initialTier || vipSystem.currentTier || 1)) as VipLevelNumber;
  const [selectedLevel, setSelectedLevel] = useState<VipLevelNumber>(clampedInitial);
  const [customCoinsInput, setCustomCoinsInput] = useState('500000');

  const selectedRule = getVipRule(selectedLevel) ?? VIP_LEVEL_RULES[0];
  const currentRule = getVipRule(vipSystem.currentTier);
  const maintenancePreview = useMemo(() => previewVipMaintenance(vipSystem), [vipSystem]);

  const parsedCustomCoins = Number(customCoinsInput.replace(/[^\d]/g, '')) || 0;
  const previewPoints = convertCoinsToVipPoints(parsedCustomCoins);
  const exactCoinsNeeded = previewPoints * COINS_PER_VIP_POINT;

  const isSelectedActive = isTierActive(vipSystem.tierExpirations[selectedLevel]);
  const selectedRemainingDays = getRemainingDays(vipSystem.tierExpirations[selectedLevel]);
  const canUpgradeSelected =
    selectedLevel > vipSystem.currentTier && vipSystem.vipPoints >= selectedRule.requiredPoints;

  return (
    <div className="min-h-screen w-full bg-gradient-to-b from-[#2B1406] via-[#170A05] to-[#0B0509] pb-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-4">
        {/* Header */}
        <header className="relative flex items-center justify-center h-14 mb-5 border-b border-[#FFD700]/20">
          <button
            type="button"
            onClick={onBack}
            aria-label="رجوع"
            className="absolute right-0 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full hover:bg-white/10 flex items-center justify-center text-white cursor-pointer"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
          <h1 className="text-lg sm:text-xl font-extrabold gold-gradient-text">
            مركز نظام VIP (1–10)
          </h1>
        </header>

        {/* Live Account VIP Balances Banner */}
        <div className="rounded-3xl bg-gradient-to-l from-[#3D1D08] via-[#261114] to-[#1A092B] border border-[#FFD700]/40 p-4 sm:p-5 mb-5 shadow-2xl">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <VipCrystalCrest tier={Math.min(6, Math.max(1, vipSystem.currentTier || 1))} size="sm" />
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-base sm:text-lg font-extrabold text-white">{profileName}</span>
                  <span className="px-2 py-0.5 rounded-full bg-amber-500/20 border border-[#FFD700]/50 text-[11px] font-extrabold text-[#FFE066]">
                    {currentRule ? currentRule.label : 'بدون VIP'}
                  </span>
                </div>
                <p className="text-xs text-amber-100/70 tabular-nums">ID: {profileId}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:gap-3 w-full sm:w-auto">
              <div className="rounded-2xl bg-black/40 border border-[#FFD700]/25 px-3.5 py-2 text-center">
                <p className="text-[10px] text-amber-200/70 font-semibold">نقاط VIP المتاحة</p>
                <p className="text-base sm:text-lg font-extrabold text-[#FFE066] tabular-nums">
                  {vipSystem.vipPoints.toLocaleString('en-US')}
                </p>
              </div>
              <div className="rounded-2xl bg-black/40 border border-white/15 px-3.5 py-2 text-center">
                <p className="text-[10px] text-white/60 font-semibold">رصيد الكوينز</p>
                <p className="text-base sm:text-lg font-extrabold text-white tabular-nums flex items-center justify-center gap-1">
                  <GoldCoin3D className="w-4 h-4" />
                  <span>{coins.toLocaleString('en-US')}</span>
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="grid grid-cols-4 gap-1.5 p-1 rounded-2xl bg-black/45 border border-white/10 mb-6">
          {(
            [
              { id: 'levels', label: 'المستويات', icon: Sparkles },
              { id: 'maintenance', label: 'الصيانة', icon: Wrench },
              { id: 'converter', label: 'التحويل', icon: ArrowLeftRight },
              { id: 'logs', label: 'السجل', icon: History },
            ] as const
          ).map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`py-2.5 px-1.5 rounded-xl flex items-center justify-center gap-1.5 text-xs sm:text-sm font-extrabold transition-all cursor-pointer ${
                  active
                    ? 'bg-gradient-to-l from-[#FFD700] to-[#D97706] text-[#1C0B04] shadow-md'
                    : 'text-white/65 hover:text-white hover:bg-white/5'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: VIP 1–10 Levels & Stacking Table */}
        {tab === 'levels' && (
          <div className="space-y-5">
            {/* Horizontal VIP 1..10 Selector (NO VIP 11!) */}
            <div className="flex items-center gap-2 overflow-x-auto hide-scrollbar pb-2">
              {VIP_LEVEL_RULES.map((r) => {
                const active = selectedLevel === r.level;
                const unlocked = isTierActive(vipSystem.tierExpirations[r.level]);
                const isExpired =
                  Boolean(vipSystem.tierExpirations[r.level]) && !unlocked;
                return (
                  <button
                    key={r.level}
                    type="button"
                    onClick={() => setSelectedLevel(r.level)}
                    className={`relative px-4 py-2 rounded-full text-xs sm:text-sm font-extrabold font-luxury-serif shrink-0 border transition-all cursor-pointer ${
                      active
                        ? 'bg-gradient-to-l from-[#B45309] via-[#D97706] to-[#92400E] border-[#FFF3B0] text-white shadow-[0_0_16px_rgba(255,215,0,0.45)]'
                        : unlocked
                        ? 'bg-emerald-950/60 border-emerald-400/45 text-emerald-200'
                        : isExpired
                        ? 'bg-rose-950/50 border-rose-400/40 text-rose-200/80'
                        : 'bg-white/5 border-white/10 text-white/55 hover:text-white'
                    }`}
                  >
                    {r.label}
                  </button>
                );
              })}
            </div>

            {/* Selected Level Detail Card */}
            <div className="rounded-3xl bg-gradient-to-b from-[#33190B]/95 to-[#160A05]/95 border border-[#FFD700]/40 p-5 sm:p-6 shadow-2xl">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
                <div className="flex items-center gap-4">
                  <VipCrystalCrest tier={Math.min(6, selectedRule.level)} size="md" />
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-2xl font-extrabold gold-gradient-text font-luxury-serif">
                        {selectedRule.label}
                      </h2>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                          isSelectedActive
                            ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                            : vipSystem.tierExpirations[selectedLevel]
                            ? 'bg-rose-500/20 border-rose-400/50 text-rose-200'
                            : 'bg-white/10 border-white/20 text-white/60'
                        }`}
                      >
                        {isSelectedActive
                          ? `ساري (${selectedRemainingDays} يومًا)`
                          : vipSystem.tierExpirations[selectedLevel]
                          ? 'منتهي الصلاحية'
                          : 'غير مفعّل'}
                      </span>
                    </div>
                    <p className="text-xs text-amber-100/75 mt-1 tabular-nums">
                      تاريخ الانتهاء المستقل: {formatExpiryShort(vipSystem.tierExpirations[selectedLevel])}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={!canUpgradeSelected}
                  onClick={() => onUpgradeTier(selectedRule.level, makeRequestId('upg'))}
                  className={`px-6 h-11 rounded-full text-sm font-extrabold transition-all shrink-0 ${
                    canUpgradeSelected
                      ? 'bg-gradient-to-l from-[#FFF3B0] via-[#FFD700] to-[#D97706] text-[#1D0D04] shadow-[0_0_20px_rgba(255,215,0,0.4)] cursor-pointer hover:brightness-105'
                      : 'bg-white/10 text-white/40 border border-white/10 cursor-not-allowed'
                  }`}
                >
                  {selectedLevel <= vipSystem.currentTier
                    ? selectedLevel === vipSystem.currentTier
                      ? 'مستواك الحالي'
                      : 'مستوى أدنى'
                    : `ترقية إلى ${selectedRule.label}`}
                </button>
              </div>

              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="rounded-2xl bg-black/40 border border-white/10 p-3">
                  <p className="text-[11px] text-white/60 mb-1">النقاط المطلوبة</p>
                  <p className="text-base sm:text-lg font-extrabold text-[#FFE066] tabular-nums">
                    {selectedRule.requiredPoints.toLocaleString('en-US')}
                  </p>
                </div>
                <div className="rounded-2xl bg-black/40 border border-white/10 p-3">
                  <p className="text-[11px] text-white/60 mb-1">مدة الصلاحية</p>
                  <p className="text-base sm:text-lg font-extrabold text-white">
                    {selectedRule.durationLabelAr}
                  </p>
                </div>
                <div className="rounded-2xl bg-black/40 border border-white/10 p-3">
                  <p className="text-[11px] text-white/60 mb-1">صيانة 50%</p>
                  <p className="text-base sm:text-lg font-extrabold text-sky-300 tabular-nums">
                    {selectedRule.maintenancePoints.toLocaleString('en-US')}
                  </p>
                </div>
              </div>
            </div>

            {/* Independent Expiration Status Table for ALL 10 Approved Tiers */}
            <div className="rounded-3xl bg-[#160B06]/90 border border-[#FFD700]/25 overflow-hidden">
              <div className="px-5 py-3.5 border-b border-white/10 flex items-center justify-between">
                <h3 className="text-sm sm:text-base font-extrabold text-[#FFF3B0]">
                  جدول الصلاحية المستقل لجميع مستويات VIP المعتمدة
                </h3>
                <span className="text-[11px] text-white/55">10 مستويات فقط</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-right text-xs sm:text-sm">
                  <thead className="bg-black/40 text-amber-200/80">
                    <tr>
                      <th className="py-3 px-4 font-bold">المستوى</th>
                      <th className="py-3 px-3 font-bold">النقاط</th>
                      <th className="py-3 px-3 font-bold">الصيانة (50%)</th>
                      <th className="py-3 px-3 font-bold">المدة</th>
                      <th className="py-3 px-3 font-bold">الحالة</th>
                      <th className="py-3 px-4 font-bold">الانتهاء</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06]">
                    {VIP_LEVEL_RULES.map((r) => {
                      const iso = vipSystem.tierExpirations[r.level];
                      const active = isTierActive(iso);
                      const days = getRemainingDays(iso);
                      const isCur = r.level === vipSystem.currentTier;
                      return (
                        <tr
                          key={r.level}
                          onClick={() => setSelectedLevel(r.level)}
                          className={`cursor-pointer transition-colors ${
                            isCur ? 'bg-amber-500/12' : 'hover:bg-white/[0.04]'
                          }`}
                        >
                          <td className="py-3 px-4 font-extrabold text-white whitespace-nowrap">
                            <span className="inline-flex items-center gap-2">
                              <VipMiniBadge tier={Math.min(6, r.level)} className="scale-75 origin-right -ml-2" />
                              <span>{r.label}</span>
                              {isCur && (
                                <span className="px-1.5 py-0.5 rounded bg-[#FFD700] text-[#1A0826] text-[9px] font-extrabold">
                                  الحالي
                                </span>
                              )}
                            </span>
                          </td>
                          <td className="py-3 px-3 tabular-nums text-[#FFE066] font-bold">
                            {r.requiredPoints.toLocaleString('en-US')}
                          </td>
                          <td className="py-3 px-3 tabular-nums text-sky-300 font-bold">
                            {r.maintenancePoints.toLocaleString('en-US')}
                          </td>
                          <td className="py-3 px-3 text-white/80 whitespace-nowrap">{r.durationLabelAr}</td>
                          <td className="py-3 px-3 whitespace-nowrap">
                            {active ? (
                              <span className="inline-flex items-center gap-1 text-emerald-300 font-bold">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                ساري ({days} ي)
                              </span>
                            ) : iso ? (
                              <span className="inline-flex items-center gap-1 text-rose-300 font-bold">
                                <Ban className="w-3.5 h-3.5" />
                                منتهٍ
                              </span>
                            ) : (
                              <span className="text-white/40">—</span>
                            )}
                          </td>
                          <td className="py-3 px-4 tabular-nums text-white/65 whitespace-nowrap">
                            {formatExpiryShort(iso)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: VIP Maintenance (Strict Active-Only Renewal Rule!) */}
        {tab === 'maintenance' && maintenancePreview && (
          <div className="space-y-5">
            <div className="rounded-3xl bg-gradient-to-b from-[#2A140B] to-[#13080D] border border-[#FFD700]/40 p-5 sm:p-6 shadow-2xl">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-2xl bg-amber-500/20 border border-[#FFD700]/50 flex items-center justify-center text-[#FFD700]">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-lg sm:text-xl font-extrabold text-white">
                    صيانة {maintenancePreview.rule.label}
                  </h2>
                  <p className="text-xs text-amber-100/75">
                    الصيانة لا ترفع المستوى — تحافظ على مستواك الحالي وتجدد المستويات السابقة السارية فقط
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-5">
                <div className="rounded-2xl bg-black/45 border border-white/10 p-3.5 text-center">
                  <p className="text-[11px] text-white/60">نقاط المستوى الحالي</p>
                  <p className="text-lg font-extrabold text-white tabular-nums mt-0.5">
                    {maintenancePreview.rule.requiredPoints.toLocaleString('en-US')}
                  </p>
                </div>
                <div className="rounded-2xl bg-black/45 border border-[#FFD700]/35 p-3.5 text-center">
                  <p className="text-[11px] text-amber-200/80">قيمة الصيانة (50%)</p>
                  <p className="text-lg font-extrabold text-[#FFE066] tabular-nums mt-0.5">
                    {maintenancePreview.costPoints.toLocaleString('en-US')}
                  </p>
                </div>
                <div className="col-span-2 sm:col-span-1 rounded-2xl bg-black/45 border border-white/10 p-3.5 text-center">
                  <p className="text-[11px] text-white/60">رصيدك الحالي</p>
                  <p
                    className={`text-lg font-extrabold tabular-nums mt-0.5 ${
                      maintenancePreview.canAfford ? 'text-emerald-300' : 'text-rose-300'
                    }`}
                  >
                    {vipSystem.vipPoints.toLocaleString('en-US')}
                  </p>
                </div>
              </div>

              {/* Exact Preview: Renewed (Active) vs Skipped (Expired — NEVER revived!) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mb-6">
                <div className="rounded-2xl bg-emerald-950/45 border border-emerald-400/35 p-4">
                  <h3 className="text-xs font-extrabold text-emerald-300 mb-3 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" />
                    سيتم تجديدها (المستويات السارية فقط)
                  </h3>
                  <div className="space-y-2">
                    {maintenancePreview.renewedLevels.map((lvl) => {
                      const lr = getVipRule(lvl);
                      const days = getRemainingDays(vipSystem.tierExpirations[lvl]);
                      return (
                        <div
                          key={lvl}
                          className="flex items-center justify-between text-xs bg-black/30 px-3 py-2 rounded-xl"
                        >
                          <span className="font-bold text-white">VIP {lvl}</span>
                          <span className="text-emerald-200 tabular-nums">
                            {days} ي ← +{lr?.durationDays ?? 30} ي
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="rounded-2xl bg-rose-950/40 border border-rose-400/35 p-4">
                  <h3 className="text-xs font-extrabold text-rose-300 mb-3 flex items-center gap-1.5">
                    <Ban className="w-4 h-4" />
                    سيتم تجاهلها (منتهية — لن يُعاد إحياؤها)
                  </h3>
                  {maintenancePreview.skippedExpiredLevels.length === 0 ? (
                    <p className="text-xs text-white/50">لا توجد مستويات منتهية.</p>
                  ) : (
                    <div className="space-y-2">
                      {maintenancePreview.skippedExpiredLevels.map((lvl) => (
                        <div
                          key={lvl}
                          className="flex items-center justify-between text-xs bg-black/30 px-3 py-2 rounded-xl"
                        >
                          <span className="font-bold text-rose-200">VIP {lvl}</span>
                          <span className="text-rose-300/80 tabular-nums">
                            منتهٍ ({formatExpiryShort(vipSystem.tierExpirations[lvl])})
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <button
                type="button"
                disabled={!maintenancePreview.canAfford}
                onClick={() => onRunMaintenance(makeRequestId('mnt'))}
                className={`w-full h-12 rounded-full text-sm sm:text-base font-extrabold transition-all ${
                  maintenancePreview.canAfford
                    ? 'bg-gradient-to-l from-[#FFF3B0] via-[#FFD700] to-[#D97706] text-[#1D0D04] shadow-[0_0_24px_rgba(255,215,0,0.4)] cursor-pointer hover:brightness-105'
                    : 'bg-white/10 text-white/40 border border-white/10 cursor-not-allowed'
                }`}
              >
                {maintenancePreview.canAfford
                  ? `تنفيذ صيانة ${maintenancePreview.rule.label} (${maintenancePreview.costPoints.toLocaleString('en-US')} نقطة)`
                  : `نقاط VIP غير كافية (تحتاج ${maintenancePreview.costPoints.toLocaleString('en-US')})`}
              </button>
            </div>
          </div>
        )}

        {/* TAB 3: Coin → VIP Points Converter (1,000 Coins = 1 VIP Point) */}
        {tab === 'converter' && (
          <div className="space-y-5">
            <div className="rounded-3xl bg-[#1A0D07]/95 border border-[#FFD700]/35 p-5 sm:p-6 shadow-xl">
              <h2 className="text-lg font-extrabold gold-gradient-text mb-1">
                تحويل الكوينز إلى نقاط VIP
              </h2>
              <p className="text-xs sm:text-sm text-amber-100/75 mb-5">
                المعادلة المعتمدة: <strong className="text-[#FFE066]">كل 1,000 كوينز = نقطة VIP واحدة</strong>
              </p>

              <div className="flex flex-col sm:flex-row gap-3 mb-4">
                <input
                  type="text"
                  inputMode="numeric"
                  value={customCoinsInput}
                  onChange={(e) => setCustomCoinsInput(e.target.value.replace(/[^\d]/g, ''))}
                  placeholder="أدخل عدد الكوينز..."
                  className="flex-1 h-12 rounded-2xl bg-black/45 border border-[#FFD700]/35 px-4 text-base font-extrabold text-white tabular-nums focus:outline-none focus:border-[#FFD700]"
                />
                <button
                  type="button"
                  disabled={previewPoints <= 0 || coins < exactCoinsNeeded}
                  onClick={() => onConvertCoins(exactCoinsNeeded, makeRequestId('cnv'))}
                  className={`px-7 h-12 rounded-2xl font-extrabold text-sm whitespace-nowrap transition-all ${
                    previewPoints > 0 && coins >= exactCoinsNeeded
                      ? 'bg-gradient-to-l from-[#FFF3B0] via-[#FFD700] to-[#D97706] text-[#1D0D04] cursor-pointer shadow-lg hover:brightness-105'
                      : 'bg-white/10 text-white/40 cursor-not-allowed'
                  }`}
                >
                  تحويل الآن (+{previewPoints.toLocaleString('en-US')} نقطة)
                </button>
              </div>

              <div className="flex items-center justify-between text-xs text-white/65 px-1">
                <span>النقاط الناتجة: <strong className="text-[#FFE066] tabular-nums">{previewPoints.toLocaleString('en-US')}</strong></span>
                <span>الكوينز المخصومة بدقة: <strong className="text-white tabular-nums">{exactCoinsNeeded.toLocaleString('en-US')}</strong></span>
              </div>
            </div>

            {/* Official Conversion Reference Table */}
            <div className="rounded-3xl bg-[#160B06]/90 border border-[#FFD700]/25 overflow-hidden">
              <div className="px-5 py-3.5 border-b border-white/10">
                <h3 className="text-sm sm:text-base font-extrabold text-[#FFF3B0]">جدول التحويل الرسمي</h3>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4">
                {COIN_TO_VIP_TABLE.map((row) => {
                  const canAfford = coins >= row.coins;
                  return (
                    <button
                      key={row.coins}
                      type="button"
                      onClick={() => setCustomCoinsInput(String(row.coins))}
                      className={`rounded-2xl p-3 border text-center transition-all cursor-pointer ${
                        canAfford
                          ? 'bg-black/45 border-[#FFD700]/35 hover:border-[#FFD700]'
                          : 'bg-black/30 border-white/10 hover:border-white/25 opacity-80'
                      }`}
                    >
                      <p className="text-xs font-extrabold text-white tabular-nums flex items-center justify-center gap-1">
                        <GoldCoin3D className="w-3.5 h-3.5" />
                        {row.coins.toLocaleString('en-US')}
                      </p>
                      <p className="text-sm font-extrabold text-[#FFE066] tabular-nums mt-1">
                        = {row.points.toLocaleString('en-US')} VIP
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: Full Audit Log (Section 8 Required Fields) */}
        {tab === 'logs' && (
          <div className="space-y-3">
            {vipSystem.auditLogs.length === 0 ? (
              <div className="rounded-3xl bg-black/35 border border-white/10 py-14 text-center text-white/55">
                لا توجد عمليات مسجلة بعد
              </div>
            ) : (
              vipSystem.auditLogs.map((log) => (
                <div
                  key={log.id}
                  className="rounded-2xl bg-[#190D09]/92 border border-[#FFD700]/25 p-4 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-extrabold mb-1.5 ${
                          log.type === 'maintenance'
                            ? 'bg-sky-500/20 text-sky-300 border border-sky-400/35'
                            : log.type === 'upgrade'
                            ? 'bg-amber-500/20 text-[#FFE066] border border-[#FFD700]/40'
                            : 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/35'
                        }`}
                      >
                        {log.type === 'maintenance'
                          ? 'صيانة VIP'
                          : log.type === 'upgrade'
                          ? 'ترقية مستوى'
                          : 'تحويل كوينز'}
                      </span>
                      <p className="text-sm font-bold text-white">{log.note}</p>
                      <p className="text-[11px] text-white/60 mt-0.5 tabular-nums">
                        المستخدم: {log.userName} ({log.userId}) · المستوى: VIP {log.tierBefore} ← VIP {log.tierAfter}
                      </p>
                    </div>
                    <div className="text-left shrink-0 text-[11px] text-white/55 tabular-nums flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {formatExpiryShort(log.timestamp)}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11px] bg-black/35 rounded-xl p-2.5 tabular-nums">
                    <div>
                      <span className="text-white/50">المطلوب: </span>
                      <span className="font-bold text-[#FFE066]">
                        {log.pointsRequired.toLocaleString('en-US')}
                      </span>
                    </div>
                    <div>
                      <span className="text-white/50">المجدَّدة: </span>
                      <span className="font-bold text-emerald-300">
                        {log.renewedLevels.length > 0
                          ? log.renewedLevels.map((l) => `V${l}`).join('، ')
                          : '—'}
                      </span>
                    </div>
                    <div className="col-span-2 sm:col-span-1">
                      <span className="text-white/50">المتجاهَلة: </span>
                      <span className="font-bold text-rose-300">
                        {log.skippedExpiredLevels.length > 0
                          ? log.skippedExpiredLevels.map((l) => `V${l}`).join('، ')
                          : '—'}
                      </span>
                    </div>
                  </div>

                  {log.renewedLevels.length > 0 && (
                    <div className="flex flex-wrap gap-2 text-[10px] tabular-nums">
                      {log.renewedLevels.map((lvl) => (
                        <span
                          key={lvl}
                          className="px-2 py-0.5 rounded-lg bg-emerald-950/60 border border-emerald-500/30 text-emerald-200"
                        >
                          VIP {lvl}: {formatExpiryShort(log.expirationsBefore[lvl])} ←{' '}
                          {formatExpiryShort(log.expirationsAfter[lvl])}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};
