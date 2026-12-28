import React, { useState } from 'react';
import { ChevronLeft } from 'lucide-react';
import { CHARM_TIERS, WEALTH_TIERS } from '../data/assets';
import type { UserProfile } from '../types/app';
import { AvatarCircle } from '../components/AvatarWithFrame';
import { OrnateLevelBadge } from '../components/LuxuryAssets';

interface LevelsScreenProps {
  profile: UserProfile;
  initialTab: 'charm' | 'wealth';
  onBack: () => void;
}

export const LevelsScreen: React.FC<LevelsScreenProps> = ({ profile, initialTab, onBack }) => {
  const [tab, setTab] = useState<'charm' | 'wealth'>(initialTab);
  const isCharm = tab === 'charm';

  const currentLevel = isCharm ? profile.charmLevel : profile.wealthLevel;
  const neededXp = isCharm ? profile.charmNeededXp : profile.wealthNeededXp;
  const progressPercent = isCharm ? 48 : 22;

  return (
    <div
      className={`min-h-screen w-full pb-12 transition-colors duration-300 ${
        isCharm
          ? 'bg-gradient-to-b from-[#2A062E] via-[#1C0521] to-[#120316]'
          : 'bg-gradient-to-b from-[#062C22] via-[#04211A] to-[#021510]'
      }`}
    >
      {/* Top Spotlights Graphic */}
      <div className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="absolute -top-10 h-80 w-24 opacity-25 blur-2xl animate-spotlight"
              style={{
                left: `${i * 18}%`,
                background: isCharm
                  ? 'linear-gradient(180deg, #E879F9 0%, transparent 100%)'
                  : 'linear-gradient(180deg, #34D399 0%, transparent 100%)',
                transform: `rotate(${i < 3 ? -22 : 22}deg)`,
              }}
            />
          ))}
        </div>

        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 pt-4">
          {/* Header Tabs */}
          <div className="relative flex items-center justify-center h-14 mb-6">
            <div className="flex items-center gap-12 sm:gap-16">
              <button
                type="button"
                onClick={() => setTab('charm')}
                className={`relative pb-2 text-lg sm:text-xl font-bold transition-colors cursor-pointer whitespace-nowrap min-h-[44px] ${
                  isCharm ? 'text-white' : 'text-white/45 hover:text-white/75'
                }`}
              >
                سحر
                {isCharm && (
                  <span className="absolute bottom-0 right-1/2 translate-x-1/2 w-8 h-1 rounded-full bg-gradient-to-r from-pink-400 to-fuchsia-400 shadow-[0_0_10px_#F472B6]" />
                )}
              </button>
              <button
                type="button"
                onClick={() => setTab('wealth')}
                className={`relative pb-2 text-lg sm:text-xl font-bold transition-colors cursor-pointer whitespace-nowrap min-h-[44px] ${
                  !isCharm ? 'text-white' : 'text-white/45 hover:text-white/75'
                }`}
              >
                ثروة
                {!isCharm && (
                  <span className="absolute bottom-0 right-1/2 translate-x-1/2 w-8 h-1 rounded-full bg-gradient-to-r from-emerald-300 to-teal-400 shadow-[0_0_10px_#34D399]" />
                )}
              </button>
            </div>

            <button
              type="button"
              onClick={onBack}
              aria-label="رجوع"
              className="absolute left-0 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full hover:bg-white/10 flex items-center justify-center text-white cursor-pointer"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
          </div>

          {/* Current Level Hero */}
          <div className="flex flex-col items-center pb-8">
            <div className="relative mb-7">
              <div
                className={`p-1 rounded-full ${
                  isCharm
                    ? 'bg-gradient-to-b from-[#FDE68A] via-[#D97706] to-[#581C87]'
                    : 'bg-gradient-to-b from-[#A7F3D0] via-[#10B981] to-[#064E3B]'
                } shadow-2xl`}
              >
                <AvatarCircle
                  src={profile.avatar}
                  alt={profile.name}
                  initials={profile.name[0]}
                  sizeClass="w-24 h-24 sm:w-28 sm:h-28"
                  ringClass="border-2 border-white/60"
                />
              </div>
              <span
                className={`absolute -bottom-3 left-1/2 -translate-x-1/2 px-6 py-0.5 rounded-full text-sm font-extrabold text-white tabular-nums border border-white/40 shadow-lg whitespace-nowrap ${
                  isCharm
                    ? 'bg-gradient-to-r from-[#581C87] via-[#9333EA] to-[#581C87]'
                    : 'bg-gradient-to-r from-[#3B0764] via-[#7E22CE] to-[#3B0764]'
                }`}
              >
                Lv{currentLevel}
              </span>
            </div>

            {/* Progress Bar */}
            <div className="w-full max-w-md px-2">
              <div className="w-full h-2.5 rounded-full bg-white/15 overflow-hidden mb-2.5">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${progressPercent}%`,
                    background: isCharm
                      ? 'linear-gradient(90deg, #E879F9 0%, #A855F7 100%)'
                      : 'linear-gradient(90deg, #34D399 0%, #10B981 100%)',
                    boxShadow: isCharm ? '0 0 12px #E879F9' : '0 0 12px #34D399',
                  }}
                />
              </div>
              <div className="flex items-center justify-between text-xs sm:text-sm font-semibold text-white/90 tabular-nums mb-5">
                <span>Lv{currentLevel}</span>
                <span>Lv{currentLevel + 1}</span>
              </div>
            </div>

            <p className="text-sm sm:text-base font-semibold text-white tabular-nums">
              قيمة الخبرة المطلوبة للترقية:{' '}
              <span className={isCharm ? 'text-fuchsia-200' : 'text-emerald-200'}>
                {neededXp.toLocaleString('en-US')}
              </span>
            </p>
          </div>
        </div>
      </div>

      {/* Info Card & Badge Grid */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        <div
          className={`rounded-2xl p-5 sm:p-6 mb-6 border ${
            isCharm
              ? 'bg-[#2C0B30]/75 border-fuchsia-300/15'
              : 'bg-[#083026]/80 border-emerald-300/15'
          }`}
        >
          <p className="text-sm sm:text-base leading-relaxed text-white/95 font-medium">
            {isCharm
              ? 'في كل مرة تتلقى هدية مقابل عملة واحدة، سوف تتراكم لديك نقطة سحر واحدة. ومع ارتفاع مستواك، ستتغير أيقونة مستواك وفقًا لذلك.'
              : 'في كل مرة تنفق فيها عملة معدنية واحدة، يمكنك إضافة نقطة خبرة واحدة. ومع ارتفاع مستواك، ستتغير أيقونة مستواك وفقًا لذلك.'}
          </p>
        </div>

        {/* 4-column Ornate Badge Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
          {(isCharm ? CHARM_TIERS : WEALTH_TIERS).map((tier, index) => {
            const active =
              currentLevel >= tier.level &&
              (index === (isCharm ? CHARM_TIERS.length : WEALTH_TIERS.length) - 1 ||
                currentLevel < (isCharm ? CHARM_TIERS : WEALTH_TIERS)[index + 1].level);

            return (
              <div
                key={`${tab}-${tier.range}`}
                className={`relative rounded-xl px-2.5 py-3.5 flex flex-col items-center justify-center gap-2 border transition-colors ${
                  active
                    ? isCharm
                      ? 'bg-fuchsia-950/70 border-[#FFD700]/75 shadow-[0_0_16px_rgba(255,215,0,0.2)]'
                      : 'bg-emerald-950/80 border-[#FFD700]/75 shadow-[0_0_16px_rgba(255,215,0,0.2)]'
                    : isCharm
                    ? 'bg-black/20 border-[#D4AF37]/30 hover:border-[#D4AF37]/60'
                    : 'bg-black/20 border-emerald-300/25 hover:border-emerald-200/55'
                }`}
              >
                <OrnateLevelBadge
                  level={tier.level}
                  primary={tier.primary}
                  secondary={tier.secondary}
                  accent={tier.accent}
                  shape={tier.shape}
                  idKey={`${tab}-${tier.level}`}
                />
                <span className="text-xs sm:text-sm font-medium text-white/85 tabular-nums whitespace-nowrap">
                  {tier.range}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
