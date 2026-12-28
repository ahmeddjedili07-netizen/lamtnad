import React from 'react';
import {
  ChevronLeft,
  Copy,
  Edit3,
  Home,
  Wallet,
  ShoppingBag,
  Award,
  Settings,
  Star,
  Building2,
  User,
} from 'lucide-react';
import { APP_IMAGES } from '../data/assets';
import type { ScreenRoute, UserProfile } from '../types/app';
import { AvatarCircle, RoyalImage } from '../components/AvatarWithFrame';
import {
  CharmMiniBadge,
  CountryFlag,
  VipCrystalCrest,
  WealthMiniBadge,
} from '../components/LuxuryAssets';

interface ProfileHubProps {
  profile: UserProfile;
  onNavigate: (route: ScreenRoute) => void;
  onCopyId: (id: string) => void;
}

export const ProfileHubScreen: React.FC<ProfileHubProps> = ({ profile, onNavigate, onCopyId }) => {
  const stats: { label: string; value: number; kind: 'following' | 'followers' | 'friends' | 'visitors' }[] = [
    { label: 'المتابعة', value: profile.followingCount, kind: 'following' },
    { label: 'المعجبين', value: profile.followersCount, kind: 'followers' },
    { label: 'الأصدقاء', value: profile.friendsCount, kind: 'friends' },
    { label: 'الزوار', value: profile.visitorsCount, kind: 'visitors' },
  ];

  const menuItems: { label: string; icon: React.ReactNode; route: ScreenRoute; accent?: string }[] = [
    { label: 'الحدث الخاصة بي', icon: <Star className="w-5 h-5" />, route: { name: 'myEvents' } },
    { label: 'غرفتي', icon: <Home className="w-5 h-5" />, route: { name: 'voiceRoom', roomId: 'turki-main' } },
    { label: 'المحفظة', icon: <Wallet className="w-5 h-5" />, route: { name: 'wallet', initialTab: 'recharge' } },
    { label: 'مركز تسوق', icon: <ShoppingBag className="w-5 h-5" />, route: { name: 'shop' } },
    { label: 'ميدالية', icon: <Award className="w-5 h-5" />, route: { name: 'medals' } },
    { label: 'الوكالة', icon: <Building2 className="w-5 h-5" />, route: { name: 'agency' } },
    { label: 'الإعدادات', icon: <Settings className="w-5 h-5" />, route: { name: 'settings' } },
  ];

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden pb-28 lg:pb-12">
      {/* Burgundy & Gold Royal Theater Stage Backdrop */}
      <div className="fixed inset-0 lg:right-64 -z-10 pointer-events-none">
        <RoyalImage
          src={APP_IMAGES.royalStage}
          alt="مسرح ملكي ذهبي وعنابي"
          className="w-full h-full object-cover object-center opacity-75"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#2A050A]/55 via-[#3B0A10]/65 to-[#120408]/95" />
      </div>

      {/* Header Actions */}
      <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 sm:pt-7">
        <div className="flex items-center justify-between mb-3">
          <button
            type="button"
            onClick={() => onNavigate({ name: 'publicProfile' })}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-black/35 hover:bg-black/55 border border-[#FFD700]/35 text-xs sm:text-sm font-semibold text-[#FFF3B0] transition-colors min-h-[40px] cursor-pointer whitespace-nowrap"
          >
            <User className="w-4 h-4 text-[#FFD700]" />
            <span>الملف العام</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate({ name: 'editProfile' })}
            aria-label="تعديل الملف الشخصي"
            className="w-11 h-11 rounded-full bg-black/35 hover:bg-black/60 border border-white/25 flex items-center justify-center text-white transition-colors cursor-pointer"
          >
            <Edit3 className="w-5 h-5" />
          </button>
        </div>

        {/* Desktop 2-column Royal Layout / Mobile stacked */}
        <div className="lg:grid lg:grid-cols-12 lg:gap-7 items-start">
          {/* Primary Identity & Royal Cards Column */}
          <div className="lg:col-span-7 flex flex-col items-center">
            {/* Circular Avatar */}
            <button
              type="button"
              onClick={() => onNavigate({ name: 'publicProfile' })}
              className="group relative mb-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD700] rounded-full cursor-pointer"
              aria-label="فتح الملف الشخصي العام"
            >
              <div className="p-1 rounded-full bg-gradient-to-b from-[#FFF7CC] via-[#FFD700] to-[#92400E] shadow-[0_0_28px_rgba(255,215,0,0.35)]">
                <AvatarCircle
                  src={profile.avatar}
                  alt={profile.name}
                  initials={profile.name[0]}
                  sizeClass="w-24 h-24 sm:w-28 sm:h-28"
                  ringClass="border-2 border-white/80"
                  className="transition-transform duration-200 group-hover:scale-[1.03]"
                />
              </div>
            </button>

            {/* Name, Online Gender Dot & Algeria Flag */}
            <div className="flex items-center justify-center gap-2 mb-2">
              <span
                className="w-5 h-5 rounded-full bg-[#2563EB] flex items-center justify-center text-[11px] font-bold text-white shadow-[0_0_8px_rgba(59,130,246,0.75)]"
                title="متصل الآن"
              >
                ♂
              </span>
              <CountryFlag code={profile.country} className="w-5 h-3.5" />
              <h1 className="text-2xl sm:text-3xl font-extrabold purple-glow-text tracking-wide">
                {profile.name}
              </h1>
            </div>

            {/* Level Badges & Copyable ID */}
            <div className="flex flex-wrap items-center justify-center gap-2.5 mb-6">
              <button
                type="button"
                onClick={() => onNavigate({ name: 'levels', initialTab: 'charm' })}
                className="cursor-pointer transition-transform hover:scale-105"
                aria-label="عرض مستوى السحر"
              >
                <CharmMiniBadge level={profile.charmLevel} />
              </button>
              <button
                type="button"
                onClick={() => onNavigate({ name: 'levels', initialTab: 'wealth' })}
                className="cursor-pointer transition-transform hover:scale-105"
                aria-label="عرض مستوى الثروة"
              >
                <WealthMiniBadge level={profile.wealthLevel} />
              </button>
              <button
                type="button"
                onClick={() => onCopyId(profile.id)}
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-white/90 hover:text-[#FFD700] transition-colors cursor-pointer tabular-nums px-2 py-1 rounded-md hover:bg-white/10"
              >
                <span>ID:{profile.id}</span>
                <Copy className="w-3.5 h-3.5 opacity-80" />
              </button>
            </div>

            {/* 4-Column Stats Bar */}
            <div className="w-full grid grid-cols-4 gap-2 mb-6 py-2 px-1">
              {stats.map((s) => (
                <button
                  key={s.kind}
                  type="button"
                  onClick={() => onNavigate({ name: 'userList', kind: s.kind })}
                  className="flex flex-col items-center gap-0.5 py-2 rounded-xl hover:bg-white/10 transition-colors cursor-pointer min-h-[56px]"
                >
                  <span className="text-xl sm:text-2xl font-extrabold text-white tabular-nums drop-shadow">
                    {s.value}
                  </span>
                  <span className="text-xs sm:text-sm font-medium text-[#E9D5D5] whitespace-nowrap">
                    {s.label}
                  </span>
                </button>
              ))}
            </div>

            {/* SVIP Club Banner — Warrior & Golden Lion popping OUT above the gold frame */}
            <div className="relative w-full mt-7 mb-5 pt-2">
              <button
                type="button"
                onClick={() => onNavigate({ name: 'vipCenter', initialTier: 6 })}
                className="group relative w-full h-28 sm:h-32 rounded-2xl overflow-visible gold-hairline gold-frame-shadow text-right cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD700] bg-gradient-to-l from-[#120A07] via-[#0B090C] to-[#08070B]"
              >
                {/* Inner masked backdrop */}
                <div className="absolute inset-0 rounded-2xl overflow-hidden pointer-events-none">
                  <div className="absolute inset-0 bg-gradient-to-l from-[#1B0D06]/95 via-[#0E090D]/80 to-[#0B1220]/70" />
                  <div className="absolute -left-8 -bottom-8 w-52 h-52 rounded-full bg-amber-500/20 blur-3xl" />
                  <div className="absolute left-12 -top-10 w-44 h-44 rounded-full bg-sky-500/20 blur-3xl" />
                </div>

                {/* Warrior & Lion breaking out above the top golden border */}
                <div className="pointer-events-none absolute -top-9 sm:-top-11 bottom-0 left-0 w-[64%] sm:w-[60%] overflow-visible flex items-end justify-start">
                  <RoyalImage
                    src={APP_IMAGES.svipWarriorLion}
                    alt="SVIP Club المحارب والأسد الملكي"
                    className="h-[138%] sm:h-[144%] w-auto max-w-none object-contain object-left-bottom mix-blend-lighten drop-shadow-[0_0_24px_rgba(245,158,11,0.38)] transition-transform duration-300 group-hover:scale-[1.04]"
                  />
                </div>

                {/* Right Text */}
                <div className="relative z-10 h-full flex flex-col justify-center items-start pr-5 sm:pr-7 pl-4">
                  <span className="font-luxury-serif italic text-2xl sm:text-3xl font-extrabold gold-gradient-text tracking-wide leading-tight drop-shadow-[0_4px_12px_rgba(0,0,0,0.85)]">
                    SVIP Club
                  </span>
                  <span className="mt-1.5 text-xs sm:text-sm font-semibold text-white/95 flex items-center gap-1 whitespace-nowrap drop-shadow">
                    <span>فتح المزيد من الصلاحيات</span>
                    <span aria-hidden="true" className="text-[#FFD700]">&laquo;</span>
                  </span>
                </div>
              </button>
            </div>

            {/* 50/50 VIP & Level Cards */}
            <div className="w-full grid grid-cols-2 gap-3.5 mb-5">
              {/* Right Card: VIP */}
              <button
                type="button"
                onClick={() => onNavigate({ name: 'vipCenter', initialTier: profile.vipTier })}
                className="group relative h-20 sm:h-24 rounded-2xl overflow-hidden bg-gradient-to-l from-[#3E2A08] via-[#2B1D05] to-[#1A1204] border border-[#FFD700]/40 hover:border-[#FFD700]/75 flex items-center justify-between px-4 sm:px-5 transition-all cursor-pointer shadow-lg"
              >
                <span className="font-luxury-serif text-xl sm:text-2xl font-extrabold gold-gradient-text tracking-wider">
                  VIP
                </span>
                <VipCrystalCrest tier={profile.vipTier} size="sm" />
              </button>

              {/* Left Card: Level */}
              <button
                type="button"
                onClick={() => onNavigate({ name: 'levels', initialTab: 'wealth' })}
                className="group relative h-20 sm:h-24 rounded-2xl overflow-hidden bg-gradient-to-l from-[#4A148C] via-[#2E0A59] to-[#1A0533] border border-purple-400/35 hover:border-purple-300/70 flex items-center justify-between px-4 sm:px-5 transition-all cursor-pointer shadow-lg"
              >
                <span className="font-luxury-serif text-xl sm:text-2xl font-extrabold bg-gradient-to-b from-white via-purple-200 to-purple-400 bg-clip-text text-transparent drop-shadow-[0_2px_8px_rgba(192,132,252,0.55)]">
                  Level
                </span>
                <span className="text-base sm:text-xl font-extrabold text-purple-100 tabular-nums whitespace-nowrap">
                  Lv.{profile.wealthLevel}
                </span>
              </button>
            </div>
          </div>

          {/* Vertical Menu List Column */}
          <div className="lg:col-span-5 w-full rounded-2xl bg-[#18070D]/65 backdrop-blur-md border border-[#FFD700]/20 overflow-hidden shadow-xl lg:mt-16">
            {menuItems.map((item, idx) => (
              <button
                key={item.label}
                type="button"
                onClick={() => onNavigate(item.route)}
                className={`w-full flex items-center justify-between px-5 py-4 text-right hover:bg-white/[0.07] active:bg-white/[0.12] transition-colors cursor-pointer min-h-[58px] ${
                  idx !== menuItems.length - 1 ? 'border-b border-white/[0.07]' : ''
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <span className="text-[#F5E1A4] shrink-0">{item.icon}</span>
                  <span className="text-base font-semibold text-white">{item.label}</span>
                </div>
                <ChevronLeft className="w-5 h-5 text-white/50 shrink-0" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
