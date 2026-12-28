import React, { useMemo, useState } from 'react';
import { Crown, Flame, Heart, Trophy, Users } from 'lucide-react';
import { APP_IMAGES } from '../data/assets';
import type { PublicProfileDoc } from '../lib/appFirestore';
import type { CountryCode, RoomSummary } from '../types/app';
import { AvatarCircle, RoyalImage } from '../components/AvatarWithFrame';
import {
  CountryFlag,
  GoldCoin3D,
  WealthMiniBadge,
} from '../components/LuxuryAssets';

export type LeaderboardCategory = 'cp' | 'wealth' | 'rooms';
export type LeaderboardPeriod = 'daily' | 'weekly' | 'monthly';

interface LeaderboardScreenProps {
  profiles: PublicProfileDoc[];
  rooms: RoomSummary[];
  customRoomCovers: Record<string, string>;
  onEnterRoom: (room: RoomSummary) => void;
}

const AR_MONTHS = [
  'يناير',
  'فبراير',
  'مارس',
  'أبريل',
  'مايو',
  'يونيو',
  'يوليو',
  'أغسطس',
  'سبتمبر',
  'أكتوبر',
  'نوفمبر',
  'ديسمبر',
];

function getPeriodDateLabel(period: LeaderboardPeriod): string {
  const now = new Date();
  if (period === 'daily') {
    return `${now.getDate()} ${AR_MONTHS[now.getMonth()]} ${now.getFullYear()}`;
  }
  if (period === 'weekly') {
    const start = new Date(now);
    const diff = (now.getDay() + 1) % 7;
    start.setDate(now.getDate() - diff);
    const end = new Date(start);
    end.setDate(start.getDate() + 6);
    return `${start.getDate()} ${AR_MONTHS[start.getMonth()]} – ${end.getDate()} ${AR_MONTHS[end.getMonth()]}`;
  }
  const curMonth = AR_MONTHS[now.getMonth()];
  const nextMonth = AR_MONTHS[(now.getMonth() + 1) % 12];
  return `1 ${curMonth} – 1 ${nextMonth}`;
}

interface RankedEntry {
  id: string;
  rank: number;
  name: string;
  avatar?: string;
  country: CountryCode;
  level?: number;
  score: number;
  subtitle?: string;
  room?: RoomSummary;
}

export const LeaderboardScreen: React.FC<LeaderboardScreenProps> = ({
  profiles,
  rooms,
  customRoomCovers,
  onEnterRoom,
}) => {
  const [category, setCategory] = useState<LeaderboardCategory>('cp');
  const [period, setPeriod] = useState<LeaderboardPeriod>('daily');

  const dateLabel = useMemo(() => getPeriodDateLabel(period), [period]);

  const rankedItems: RankedEntry[] = useMemo(() => {
    if (category === 'rooms') {
      return [...rooms]
        .sort((a, b) => b.listeners - a.listeners)
        .map((room, idx) => ({
          id: room.id,
          rank: idx + 1,
          name: room.title,
          avatar: customRoomCovers[room.id] || room.coverSrc,
          country: room.country,
          score: room.listeners,
          subtitle: `${room.listeners.toLocaleString('en-US')} مستمع`,
          room,
        }));
    }

    if (category === 'cp') {
      return [...profiles]
        .filter((p) => p.cpScore > 0)
        .sort((a, b) => b.cpScore - a.cpScore)
        .map((p, idx) => ({
          id: p.uid,
          rank: idx + 1,
          name: p.displayName,
          avatar: p.photoURL,
          country: p.country,
          score: p.cpScore,
          subtitle: p.vipTier > 0 ? `VIP ${p.vipTier}` : undefined,
          room: rooms.find((r) => r.id === p.currentRoomId || r.id === p.ownedRoomId),
        }));
    }

    return [...profiles]
      .sort((a, b) => b.wealthLevel - a.wealthLevel || b.vipTier - a.vipTier)
      .filter((p) => p.wealthLevel > 1 || p.vipTier > 0)
      .map((p, idx) => ({
        id: p.uid,
        rank: idx + 1,
        name: p.displayName,
        avatar: p.photoURL,
        country: p.country,
        level: p.wealthLevel,
        score: p.vipTier > 0 ? p.vipTier : p.wealthLevel,
        subtitle: p.vipTier > 0 ? `VIP ${p.vipTier}` : `Lv.${p.wealthLevel}`,
        room: rooms.find((r) => r.id === p.currentRoomId || r.id === p.ownedRoomId),
      }));
  }, [category, profiles, rooms, customRoomCovers]);

  const themeGradient =
    category === 'cp'
      ? 'from-[#4E0D36]/90 via-[#220624]/92 to-[#0B0414]'
      : category === 'wealth'
      ? 'from-[#472504]/88 via-[#1E0A26]/92 to-[#0B0414]'
      : 'from-[#16154E]/88 via-[#180726]/92 to-[#0B0414]';

  const activeCategoryAccent =
    category === 'cp'
      ? 'from-[#EC4899] via-[#DB2777] to-[#9D174D] border-pink-300/60 shadow-[0_0_20px_rgba(236,72,153,0.45)]'
      : category === 'wealth'
      ? 'from-[#F59E0B] via-[#D97706] to-[#92400E] border-[#FEF08A]/70 shadow-[0_0_20px_rgba(245,158,11,0.45)]'
      : 'from-[#8B5CF6] via-[#6D28D9] to-[#4C1D95] border-purple-300/65 shadow-[0_0_20px_rgba(139,92,246,0.45)]';

  const podiumItems = [rankedItems[1], rankedItems[0], rankedItems[2]].filter(
    (x): x is RankedEntry => Boolean(x)
  );

  return (
    <div className="relative min-h-screen w-full pb-28 lg:pb-12 overflow-x-hidden">
      <div className="fixed inset-0 lg:right-64 -z-10 pointer-events-none">
        <RoyalImage
          src={APP_IMAGES.royalStage}
          alt="خلفية لوحة المتصدرين"
          className="w-full h-full object-cover opacity-50"
        />
        <div className={`absolute inset-0 bg-gradient-to-b ${themeGradient}`} />
        <div className="absolute top-0 inset-x-0 h-64 bg-[radial-gradient(ellipse_at_top,rgba(255,215,0,0.18),transparent_65%)]" />
      </div>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-5">
        <div className="flex items-center justify-center gap-2.5 mb-5">
          <Trophy className="w-6 h-6 text-[#FFD700] drop-shadow" />
          <h1 className="text-2xl font-extrabold gold-gradient-text tracking-wide">
            لوحة المتصدرين
          </h1>
        </div>

        {/* Category Tabs — Right: CP | Center: Wealth | Left: Rooms */}
        <div className="grid grid-cols-3 gap-2 p-1.5 rounded-2xl bg-black/45 backdrop-blur-md border border-[#FFD700]/25 mb-4">
          {[
            { id: 'cp' as const, label: 'متصدري السي بي', short: 'الـ CP', icon: Heart },
            { id: 'wealth' as const, label: 'متصدري الثروة', short: 'الثروة', icon: Crown },
            { id: 'rooms' as const, label: 'متصدري الغرف', short: 'الغرف', icon: Users },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = category === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCategory(tab.id)}
                className={`py-2.5 px-2 rounded-xl flex items-center justify-center gap-1.5 text-xs sm:text-sm font-extrabold transition-all cursor-pointer border ${
                  active
                    ? `bg-gradient-to-b ${activeCategoryAccent} text-white`
                    : 'border-transparent text-white/60 hover:text-white hover:bg-white/[0.06]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="hidden sm:inline">{tab.label}</span>
                <span className="sm:hidden">{tab.short}</span>
              </button>
            );
          })}
        </div>

        {/* Period Filter Row */}
        <div className="flex items-center justify-between gap-3 mb-7 flex-wrap">
          <span className="text-xs sm:text-sm font-bold text-[#FDE68A]/90 bg-black/35 border border-[#FFD700]/20 px-3 py-1.5 rounded-full">
            {period === 'monthly'
              ? `الشهر الحالي: ${dateLabel}`
              : period === 'weekly'
              ? `الأسبوع: ${dateLabel}`
              : `اليوم: ${dateLabel}`}
          </span>

          <div
            className="flex items-center gap-1.5 p-1 rounded-full bg-black/45 border border-white/15 mr-auto"
            role="tablist"
            aria-label="الفترة الزمنية"
          >
            {(
              [
                { id: 'daily', label: 'يومي' },
                { id: 'weekly', label: 'أسبوعي' },
                { id: 'monthly', label: 'شهري' },
              ] as const
            ).map((p) => {
              const active = period === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setPeriod(p.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold transition-all cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-gradient-to-l from-[#FFD700] to-[#F59E0B] text-[#1A0826] shadow-md'
                      : 'text-white/70 hover:text-white'
                  }`}
                >
                  {p.label}
                </button>
              );
            })}
          </div>
        </div>

        {rankedItems.length === 0 ? (
          <div className="rounded-3xl bg-[#140720]/80 border border-[#FFD700]/20 py-16 px-6 text-center">
            <Trophy className="w-11 h-11 text-[#FFD700]/65 mx-auto mb-3" />
            <p className="text-base font-extrabold text-white mb-1">
              لا توجد نتائج مسجلة بعد في هذه القائمة
            </p>
            <p className="text-xs sm:text-sm text-white/60">
              يتم تحديث لوحة المتصدرين مباشرة من بيانات Firebase الحقيقية فور نشاط المستخدمين والغرف.
            </p>
          </div>
        ) : (
          <>
            {/* Top Podium */}
            <div className="grid grid-cols-3 gap-2.5 sm:gap-4 items-end mb-7">
              {podiumItems.map((item) => {
                const isFirst = item.rank === 1;
                const isSecond = item.rank === 2;
                return (
                  <button
                    key={`${category}-${period}-${item.id}`}
                    type="button"
                    onClick={() => item.room && onEnterRoom(item.room)}
                    className={`relative rounded-3xl px-2.5 sm:px-4 flex flex-col items-center text-center border transition-transform ${
                      item.room ? 'hover:-translate-y-1 cursor-pointer' : 'cursor-default'
                    } ${
                      isFirst
                        ? 'pt-7 pb-6 bg-gradient-to-b from-amber-500/35 via-[#3B1806]/85 to-[#16080A]/95 border-[#FFD700] shadow-[0_0_28px_rgba(255,215,0,0.3)]'
                        : isSecond
                        ? 'pt-5 pb-4 bg-gradient-to-b from-slate-300/20 via-[#1C1232]/85 to-[#10091E]/95 border-slate-300/60'
                        : 'pt-5 pb-4 bg-gradient-to-b from-orange-400/22 via-[#2A1120]/85 to-[#12070E]/95 border-orange-300/55'
                    }`}
                  >
                    <div
                      className={`absolute -top-3.5 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold border shadow ${
                        isFirst
                          ? 'bg-[#FFD700] text-[#1A0826] border-white/80'
                          : isSecond
                          ? 'bg-slate-200 text-slate-900 border-white/70'
                          : 'bg-orange-400 text-slate-950 border-amber-100/70'
                      }`}
                    >
                      #{item.rank}
                    </div>

                    <div className="mb-2.5">
                      <AvatarCircle
                        src={item.avatar}
                        alt={item.name}
                        initials={(item.name[0] || 'م').toUpperCase()}
                        sizeClass={isFirst ? 'w-16 h-16 sm:w-20 sm:h-20' : 'w-13 h-13 sm:w-16 sm:h-16'}
                        ringClass={
                          isFirst
                            ? 'border-2 border-[#FFD700] shadow-[0_0_18px_rgba(255,215,0,0.45)]'
                            : isSecond
                            ? 'border-2 border-slate-200'
                            : 'border-2 border-orange-300'
                        }
                      />
                    </div>

                    <p className="text-xs sm:text-sm font-extrabold text-white truncate max-w-full">
                      {item.name}
                    </p>

                    <div className="flex items-center justify-center gap-1 mt-1">
                      <CountryFlag code={item.country} className="w-4 h-2.5 shrink-0" />
                      {category === 'wealth' && item.level && (
                        <WealthMiniBadge level={item.level} className="scale-75 origin-center" />
                      )}
                      {item.subtitle && category !== 'wealth' && (
                        <span className="text-[10px] text-white/65 truncate">{item.subtitle}</span>
                      )}
                    </div>

                    <div className="mt-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/45 border border-[#FFD700]/25">
                      {category === 'cp' ? (
                        <Heart className="w-3 h-3 text-pink-400 fill-pink-400" />
                      ) : category === 'wealth' ? (
                        <GoldCoin3D className="w-3.5 h-3.5" />
                      ) : (
                        <Flame className="w-3 h-3 text-amber-400" />
                      )}
                      <span className="text-[10px] sm:text-xs font-extrabold text-[#FFE066] tabular-nums">
                        {item.score.toLocaleString('en-US')}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            {rankedItems.length > 3 && (
              <div className="rounded-3xl bg-[#140720]/85 backdrop-blur-md border border-[#FFD700]/20 divide-y divide-white/[0.08] overflow-hidden shadow-2xl">
                {rankedItems.slice(3).map((item) => (
                  <button
                    key={`${category}-${period}-${item.id}`}
                    type="button"
                    onClick={() => item.room && onEnterRoom(item.room)}
                    className={`w-full px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 transition-colors text-right ${
                      item.room ? 'hover:bg-white/[0.05] cursor-pointer' : 'cursor-default'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-6 text-center text-base font-extrabold text-white/55 tabular-nums shrink-0">
                        {item.rank}
                      </span>
                      <AvatarCircle
                        src={item.avatar}
                        alt={item.name}
                        initials={(item.name[0] || 'م').toUpperCase()}
                        sizeClass="w-11 h-11"
                        ringClass="border border-[#FFD700]/45"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="text-sm sm:text-base font-bold text-white truncate">
                            {item.name}
                          </p>
                          <CountryFlag code={item.country} className="w-4 h-3 shrink-0" />
                        </div>
                        {item.subtitle && (
                          <span className="text-[11px] text-white/55 truncate">{item.subtitle}</span>
                        )}
                      </div>
                    </div>

                    <div className="inline-flex items-center gap-1.5 shrink-0 bg-black/35 border border-white/10 px-2.5 py-1 rounded-full">
                      {category === 'cp' ? (
                        <Heart className="w-3.5 h-3.5 text-pink-400 fill-pink-400" />
                      ) : category === 'wealth' ? (
                        <GoldCoin3D className="w-4 h-4" />
                      ) : (
                        <Flame className="w-3.5 h-3.5 text-amber-400" />
                      )}
                      <span className="text-xs sm:text-sm font-extrabold text-[#FFE066] tabular-nums">
                        {item.score.toLocaleString('en-US')}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
