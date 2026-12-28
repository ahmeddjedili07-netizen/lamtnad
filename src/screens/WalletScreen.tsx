import React, { useState } from 'react';
import { ChevronRight, ArrowLeftRight, Receipt, Coins } from 'lucide-react';
import { RECHARGE_PACKAGES } from '../data/assets';
import type { InvoiceRecord } from '../types/app';
import { CyanDiamond3D, GoldCoin3D } from '../components/LuxuryAssets';

interface WalletScreenProps {
  initialTab: 'recharge' | 'exchange' | 'invoice';
  coins: number;
  diamonds: number;
  invoices: InvoiceRecord[];
  onRecharge: (coinsAmount: number, priceUsd: string) => void;
  onExchange: (diamondsToConvert: number) => void;
  onBack: () => void;
}

export const WalletScreen: React.FC<WalletScreenProps> = ({
  initialTab,
  coins,
  diamonds,
  invoices,
  onRecharge,
  onExchange,
  onBack,
}) => {
  const [tab, setTab] = useState<'recharge' | 'exchange' | 'invoice'>(initialTab);
  const [showExchangeModal, setShowExchangeModal] = useState(false);
  const [exchangeAmount, setExchangeAmount] = useState(100);

  const handleConfirmExchange = () => {
    const valid = Math.max(1, Math.min(diamonds, Math.floor(exchangeAmount)));
    if (valid > 0 && diamonds >= valid) {
      onExchange(valid);
      setShowExchangeModal(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#060916] pb-16">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-4">
        {/* Top Bar with Tabs */}
        <header className="relative flex items-center justify-between h-14 mb-10 border-b border-white/[0.06]">
          <button
            type="button"
            onClick={onBack}
            aria-label="رجوع"
            className="w-11 h-11 rounded-full hover:bg-white/10 flex items-center justify-center text-white cursor-pointer shrink-0"
          >
            <ChevronRight className="w-6 h-6" />
          </button>

          <nav className="flex items-center gap-8 sm:gap-14">
            {[
              { id: 'recharge' as const, label: 'شحن' },
              { id: 'exchange' as const, label: 'التبادل' },
              { id: 'invoice' as const, label: 'الفاتورة' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`relative py-3 text-base sm:text-lg font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  tab === item.id ? 'text-white' : 'text-white/45 hover:text-white/75'
                }`}
              >
                {item.label}
                {tab === item.id && (
                  <span className="absolute bottom-0 right-1/2 translate-x-1/2 w-8 h-0.5 rounded-full bg-white" />
                )}
              </button>
            ))}
          </nav>

          <div className="w-11 shrink-0" />
        </header>

        {/* Recharge Tab */}
        {tab === 'recharge' && (
          <div className="flex flex-col items-center">
            <div className="mb-5 animate-float-slow">
              <GoldCoin3D className="w-28 h-28 sm:w-32 sm:h-32" />
            </div>
            <p className="text-base text-white/85 font-medium mb-1">رصيد كونزات</p>
            <p className="text-4xl sm:text-5xl font-extrabold text-[#FACC15] tabular-nums mb-12 drop-shadow-[0_0_16px_rgba(250,204,21,0.35)]">
              {coins.toLocaleString('en-US')}
            </p>

            <div className="w-full grid grid-cols-2 sm:grid-cols-3 gap-4">
              {RECHARGE_PACKAGES.map((pkg) => (
                <button
                  key={pkg.id}
                  type="button"
                  onClick={() => onRecharge(pkg.coins, pkg.price)}
                  className="group h-28 rounded-2xl bg-[#1A1628] hover:bg-[#251E3B] border border-white/[0.08] hover:border-[#FFD700]/55 flex flex-col items-center justify-center gap-2 transition-all cursor-pointer active:scale-[0.98]"
                >
                  <span className="text-xl sm:text-2xl font-extrabold text-white tabular-nums group-hover:text-[#FFF3B0]">
                    {pkg.coins.toLocaleString('en-US')}
                  </span>
                  <span className="text-sm sm:text-base font-medium text-white/75 tabular-nums">
                    {pkg.price}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Exchange Tab */}
        {tab === 'exchange' && (
          <div className="flex flex-col items-center">
            <div className="mb-5 animate-float-slow">
              <CyanDiamond3D className="w-28 h-28 sm:w-32 sm:h-32" />
            </div>
            <p className="text-base text-white/85 font-medium mb-1">رصيدي الماسي</p>
            <p className="text-4xl sm:text-5xl font-extrabold text-[#A855F7] tabular-nums mb-10 drop-shadow-[0_0_20px_rgba(168,85,247,0.45)]">
              {diamonds.toLocaleString('en-US')}
            </p>

            <button
              type="button"
              onClick={() => {
                setExchangeAmount(Math.min(100, Math.max(1, diamonds)));
                setShowExchangeModal(true);
              }}
              className="w-full max-w-md h-14 rounded-full bg-gradient-to-r from-[#7C3AED] via-[#9333EA] to-[#7C3AED] hover:brightness-110 text-white text-lg font-bold shadow-[0_10px_28px_rgba(147,51,234,0.45)] transition-all active:scale-[0.98] cursor-pointer"
            >
              كونزات التبادل
            </button>

            <p className="mt-5 text-sm text-white/55 tabular-nums">
              معدل التحويل: 1 ألماسة = 100 كونز
            </p>
          </div>
        )}

        {/* Invoice Tab */}
        {tab === 'invoice' && (
          <div className="space-y-3">
            {invoices.length === 0 ? (
              <div className="py-16 text-center text-white/50">لا توجد معاملات مسجلة بعد</div>
            ) : (
              invoices.map((inv) => (
                <div
                  key={inv.id}
                  className="rounded-2xl bg-[#131325] border border-white/[0.07] px-5 py-4 flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-11 h-11 rounded-xl bg-white/[0.06] flex items-center justify-center shrink-0 text-[#FFD700]">
                      {inv.type === 'exchange' ? (
                        <ArrowLeftRight className="w-5 h-5 text-purple-300" />
                      ) : inv.type === 'recharge' ? (
                        <Coins className="w-5 h-5 text-amber-300" />
                      ) : (
                        <Receipt className="w-5 h-5 text-emerald-300" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm sm:text-base font-bold text-white truncate">{inv.title}</p>
                      <p className="text-xs text-white/50 tabular-nums mt-0.5">{inv.date}</p>
                    </div>
                  </div>
                  <div className="text-left shrink-0">
                    <p
                      className={`text-sm sm:text-base font-extrabold tabular-nums ${
                        inv.type === 'recharge'
                          ? 'text-amber-300'
                          : inv.type === 'exchange'
                          ? 'text-purple-300'
                          : 'text-emerald-300'
                      }`}
                    >
                      {inv.amountLabel}
                    </p>
                    {inv.priceUsd && <p className="text-xs text-white/55 tabular-nums">{inv.priceUsd}</p>}
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Exchange Modal */}
      {showExchangeModal && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowExchangeModal(false)}
        >
          <div
            className="w-full max-w-sm rounded-3xl bg-[#15122A] border border-purple-400/35 p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-lg font-extrabold text-white mb-2">تحويل الألماس إلى كونزات</h2>
            <p className="text-sm text-white/65 mb-4 tabular-nums">
              المتاح للتحويل: {diamonds.toLocaleString('en-US')} ألماسة
            </p>
            <label className="block text-xs font-semibold text-white/75 mb-2">عدد الألماس</label>
            <input
              type="number"
              min={1}
              max={diamonds}
              value={exchangeAmount}
              onChange={(e) => setExchangeAmount(Number(e.target.value))}
              className="w-full h-12 rounded-xl bg-black/40 border border-white/20 px-4 text-white text-lg font-bold tabular-nums focus:outline-none focus:border-purple-400 mb-3"
            />
            <p className="text-sm font-semibold text-amber-300 tabular-nums mb-6">
              ستحصل على: {(Math.max(0, Math.min(diamonds, exchangeAmount || 0)) * 100).toLocaleString('en-US')} كونز
            </p>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setShowExchangeModal(false)}
                className="h-11 rounded-full bg-white/10 hover:bg-white/15 text-white text-sm font-bold cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="button"
                onClick={handleConfirmExchange}
                disabled={diamonds < 1}
                className="h-11 rounded-full bg-gradient-to-r from-[#7C3AED] to-[#9333EA] hover:brightness-110 disabled:opacity-40 text-white text-sm font-bold cursor-pointer"
              >
                تأكيد التبادل
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
