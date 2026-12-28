import React, { useMemo, useState } from 'react';
import { Crown, Flame, Heart, Trophy, Users } from 'lucide-react';
import { APP_IMAGES, DISCOVERY_ROOMS } from '../data/assets';
import type { CountryCode, RoomSummary } from '../types/app';
import { AvatarCircle, RoyalImage } from '../components/AvatarWithFrame';
import {
  CountryFlag,
  GoldCoin3D,
  WealthMiniBadge,
  WingedHeartSVG,
} from '../components/LuxuryAssets';

export type LeaderboardCategory = 'cp' | 'wealth' | 'rooms';
export type LeaderboardPeriod = 'daily' | 'weekly' | 'monthly';

interface LeaderboardScreenProps {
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
  rank: number;
  name: string;
  partnerName?: string;
  avatar: string;
  partnerAvatar?: string;
  country: CountryCode;
  level?: number;
  score: number;
  subtitle?: string;
  room: RoomSummary;
}

const BASE_CP: RankedEntry[] = [
  { rank: 1, name: 'TURKİ', partnerName: 'الماسة', avatar: APP_IMAGES.turkiAvatar, partnerAvatar: APP_IMAGES.roomWoman, country: 'DZ', level: 12, score: 1_840_500, subtitle: 'عهد الملكية', room: DISCOVERY_ROOMS[0] },
  { rank: 2, name: 'أمير الليل', partnerName: 'سارة', avatar: APP_IMAGES.roomFriends, partnerAvatar: APP_IMAGES.roomCouple, country: 'SA', level: 10, score: 1_420_300, subtitle: 'ثنائي الذكرى', room: DISCOVERY_ROOMS[2] },
  { rank: 3, name: 'Rassa', partnerName: 'Noussa', avatar: APP_IMAGES.roomPoetry, partnerAvatar: APP_IMAGES.roomWoman, country: 'DZ', level: 9, score: 1_195_800, subtitle: 'حب أبدي', room: DISCOVERY_ROOMS[1] },
  { rank: 4, name: 'Risk', partnerName: 'KiMi', avatar: APP_IMAGES.roomFriends, partnerAvatar: APP_IMAGES.roomCouple, country: 'EG', level: 8, score: 874_200, room: DISCOVERY_ROOMS[3] },
  { rank: 5, name: 'Teamo', partnerName: 'ليلى', avatar: APP_IMAGES.roomPoetry, partnerAvatar: APP_IMAGES.roomWoman, country: 'MA', level: 7, score: 652_100, room: DISCOVERY_ROOMS[4] },
  { rank: 6, name: 'نبيل', partnerName: 'ريم', avatar: APP_IMAGES.roomFriends, partnerAvatar: APP_IMAGES.roomMusic, country: 'TN', level: 6, score: 488_900, room: DISCOVERY_ROOMS[5] },
  { rank: 7, name: 'فارس', partnerName: 'مرام', avatar: APP_IMAGES.roomPoetry, partnerAvatar: APP_IMAGES.roomWoman, country: 'BH', level: 5, score: 341_600, room: DISCOVERY_ROOMS[2] },
];

const BASE_WEALTH: RankedEntry[] = [
  { rank: 1, name: 'TURKİ', avatar: APP_IMAGES.turkiAvatar, country: 'DZ', level: 54, score: 12_480_900, subtitle: 'SVIP 2', room: DISCOVERY_ROOMS[0] },
  { rank: 2, name: 'Rassa el_mora', avatar: APP_IMAGES.roomFriends, country: 'DZ', level: 48, score: 9_820_400, subtitle: 'VIP 5', room: DISCOVERY_ROOMS[1] },
  { rank: 3, name: 'أمير الليل', avatar: APP_IMAGES.roomPoetry, country: 'SA', level: 41, score: 7_610_250, subtitle: 'VIP 4', room: DISCOVERY_ROOMS[2] },
  { rank: 4, name: 'الماسة', avatar: APP_IMAGES.roomWoman, country: 'MA', level: 34, score: 5_120_000, subtitle: 'VIP 3', room: DISCOVERY_ROOMS[4] },
  { rank: 5, name: 'Risk', avatar: APP_IMAGES.roomFriends, country: 'EG', level: 29, score: 4_330_100, subtitle: 'VIP 4', room: DISCOVERY_ROOMS[3] },
  { rank: 6, name: 'Teamo', avatar: APP_IMAGES.roomPoetry, country: 'SA', level: 24, score: 3_215_400, subtitle: 'VIP 3', room: DISCOVERY_ROOMS[2] },
  { rank: 7, name: 'KiMi', avatar: APP_IMAGES.roomCouple, country: 'TN', level: 19, score: 2_490_000, subtitle: 'VIP 2', room: DISCOVERY_ROOMS[5] },
];

const BASE_ROOMS: RankedEntry[] = [
  { rank: 1, name: DISCOVERY_ROOMS[0].title, avatar: APP_IMAGES.roomFriends, country: 'DZ', score: 28_640_000, subtitle: '37,781 مستمع', room: DISCOVERY_ROOMS[0] },
  { rank: 2, name: DISCOVERY_ROOMS[1].title, avatar: APP_IMAGES.roomLounge, country: 'DZ', score: 21_390_000, subtitle: '28,698 مستمع', room: DISCOVERY_ROOMS[1] },
  { rank: 3, name: DISCOVERY_ROOMS[2].title, avatar: APP_IMAGES.roomCouple, country: 'SA', score: 15_880_000, subtitle: '15,049 مستمع', room: DISCOVERY_ROOMS[2] },
  { rank: 4, name: DISCOVERY_ROOMS[3].title, avatar: APP_IMAGES.roomPoetry, country: 'EG', score: 9_420_000, subtitle: '4,246 مستمع', room: DISCOVERY_ROOMS[3] },
  { rank: 5, name: DISCOVERY_ROOMS[4].title, avatar: APP_IMAGES.roomWoman, country: 'MA', score: 7_115_000, subtitle: '2,926 مستمع', room: DISCOVERY_ROOMS[4] },
  { rank: 6, name: DISCOVERY_ROOMS[5].title, avatar: APP_IMAGES.roomMusic, country: 'TN', score: 5_290_000, subtitle: '1,978 مستمع', room: DISCOVERY_ROOMS[5] },
];

const PERIOD_MULTIPLIER: Record<LeaderboardPeriod, number> = {
  daily: 1,
  weekly: 5.4,
  monthly: 19.2,
};

export const LeaderboardScreen: React.FC<LeaderboardScreenProps> = ({
  customRoomCovers,
  onEnterRoom,
}) => {
  const [category, setCategory] = useState<LeaderboardCategory>('cp');
  const [period, setPeriod] = useState<LeaderboardPeriod>('daily');

  const dateLabel = useMemo(() => getPeriodDateLabel(period), [period]);

  const rankedItems = useMemo(() => {
    const base =
      category === 'cp' ? BASE_CP : category === 'wealth' ? BASE_WEALTH : BASE_ROOMS;
    const mult = PERIOD_MULTIPLIER[period];
    return base.map((item) => ({
      ...item,
      avatar:
        category === 'rooms'
          ? customRoomCovers[item.room.id] || item.room.coverSrc || item.avatar
          : item.avatar,
      score: Math.round(item.score * mult),
    }));
  }, [category, period, customRoomCovers]);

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

  const podiumOrder = [rankedItems[1], rankedItems[0], rankedItems[2]];

  return (
    <div className="relative min-h-screen w-full pb-28 lg:pb-12 overflow-x-hidden">
      {/* Dynamic Royal Stage Backdrop */}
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
        {/* Title */}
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

        {/* Period Filter Row — Aligned on the Left side as requested */}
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

        {/* Top 3 Royal Podium */}
        <div className="grid grid-cols-3 gap-2.5 sm:gap-4 items-end mb-7">
          {podiumOrder.map((item) => {
            if (!item) return null;
            const isFirst = item.rank === 1;
            const isSecond = item.rank === 2;
            return (
              <button
                key={`${category}-${period}-${item.rank}`}
                type="button"
                onClick={() => onEnterRoom(item.room)}
                className={`relative rounded-3xl px-2.5 sm:px-4 flex flex-col items-center text-center border transition-transform hover:-translate-y-1 cursor-pointer ${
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

                {category === 'cp' && item.partnerAvatar ? (
                  <div className="relative flex items-center justify-center mb-2.5">
                    <AvatarCircle
                      src={item.avatar}
                      alt={item.name}
                      sizeClass={isFirst ? 'w-11 h-11 sm:w-14 sm:h-14' : 'w-9 h-9 sm:w-11 sm:h-11'}
                      ringClass="border-2 border-[#FFD700]"
                    />
                    <WingedHeartSVG className="w-7 h-5 -mx-2 z-10 shrink-0" />
                    <AvatarCircle
                      src={item.partnerAvatar}
                      alt={item.partnerName || ''}
                      sizeClass={isFirst ? 'w-11 h-11 sm:w-14 sm:h-14' : 'w-9 h-9 sm:w-11 sm:h-11'}
                      ringClass="border-2 border-pink-300"
                    />
                  </div>
                ) : (
                  <div className="mb-2.5">
                    <AvatarCircle
                      src={item.avatar}
                      alt={item.name}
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
                )}

                <p className="text-xs sm:text-sm font-extrabold text-white truncate max-w-full">
                  {category === 'cp' && item.partnerName
                    ? `${item.name} & ${item.partnerName}`
                    : item.name}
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

        {/* Ranked List (4+) */}
        <div className="rounded-3xl bg-[#140720]/85 backdrop-blur-md border border-[#FFD700]/20 divide-y divide-white/[0.08] overflow-hidden shadow-2xl">
          {rankedItems.slice(3).map((item) => (
            <button
              key={`${category}-${period}-${item.rank}`}
              type="button"
              onClick={() => onEnterRoom(item.room)}
              className="w-full px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-white/[0.05] transition-colors cursor-pointer text-right"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-6 text-center text-base font-extrabold text-white/55 tabular-nums shrink-0">
                  {item.rank}
                </span>

                {category === 'cp' && item.partnerAvatar ? (
                  <div className="flex items-center shrink-0">
                    <AvatarCircle
                      src={item.avatar}
                      alt={item.name}
                      sizeClass="w-10 h-10"
                      ringClass="border border-[#FFD700]/75"
                    />
                    <AvatarCircle
                      src={item.partnerAvatar}
                      alt={item.partnerName || ''}
                      sizeClass="w-10 h-10 -mr-3"
                      ringClass="border border-pink-300/80"
                    />
                  </div>
                ) : (
                  <AvatarCircle
                    src={item.avatar}
                    alt={item.name}
                    sizeClass="w-11 h-11"
                    ringClass="border border-[#FFD700]/45"
                  />
                )}

                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm sm:text-base font-bold text-white truncate">
                      {category === 'cp' && item.partnerName
                        ? `${item.name} & ${item.partnerName}`
                        : item.name}
                    </p>
                    <CountryFlag code={item.country} className="w-4 h-3 shrink-0" />
                  </div>
                  <div className="flex items-center gap-2 mt-0.5">
                    {category === 'wealth' && item.level && (
                      <WealthMiniBadge level={item.level} className="scale-85 origin-right" />
                    )}
                    {item.subtitle && (
                      <span className="text-[11px] text-white/55 truncate">{item.subtitle}</span>
                    )}
                  </div>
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
      </div>
    </div>
  );
};
