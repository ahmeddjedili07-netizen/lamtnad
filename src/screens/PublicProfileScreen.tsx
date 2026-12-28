import React from 'react';
import { ChevronRight, ChevronLeft, Copy, Edit3 } from 'lucide-react';
import { APP_IMAGES, SUPPORTERS_LIST } from '../data/assets';
import type { ScreenRoute, UserProfile } from '../types/app';
import { AvatarCircle, RoyalImage } from '../components/AvatarWithFrame';
import {
  BlackSupercarSVG,
  BlueMotoSVG,
  BoxingGlovesSVG,
  CharmMiniBadge,
  CountryFlag,
  FrameRingSVG,
  HostGoldBadge,
  MedalCrestSVG,
  PurpleGuitarSVG,
  VelvetRoseSVG,
  VipCrystalCrest,
  VipMiniBadge,
  WealthMiniBadge,
  WingedHeartSVG,
} from '../components/LuxuryAssets';

interface PublicProfileProps {
  profile: UserProfile;
  onNavigate: (route: ScreenRoute) => void;
  onCopyId: (id: string) => void;
  onToast: (msg: string) => void;
  onBack: () => void;
}

const OrnateSectionHeading: React.FC<{
  title: string;
  onMore?: () => void;
}> = ({ title, onMore }) => (
  <div className="relative flex items-center justify-center my-6">
    {onMore && (
      <button
        type="button"
        onClick={onMore}
        aria-label={`عرض المزيد من ${title}`}
        className="absolute left-0 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full hover:bg-white/10 flex items-center justify-center text-white/75 cursor-pointer"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>
    )}
    <div className="flex items-center gap-3">
      <svg viewBox="0 0 60 14" className="w-14 h-3.5 text-purple-200/75" fill="none">
        <path d="M58 7 H22 C16 7 12 2 6 4 C2 5 2 10 8 10 C13 10 15 6 19 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
      <h2 className="text-lg sm:text-xl font-bold text-white whitespace-nowrap">{title}</h2>
      <svg viewBox="0 0 60 14" className="w-14 h-3.5 text-purple-200/75 scale-x-[-1]" fill="none">
        <path d="M58 7 H22 C16 7 12 2 6 4 C2 5 2 10 8 10 C13 10 15 6 19 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    </div>
  </div>
);

export const PublicProfileScreen: React.FC<PublicProfileProps> = ({
  profile,
  onNavigate,
  onCopyId,
  onToast,
  onBack,
}) => {
  return (
    <div className="min-h-screen w-full bg-[#1C0733] pb-16 overflow-x-hidden">
      {/* Top Sticky Floating Back */}
      <div className="max-w-4xl mx-auto">
        {/* Cover Banner + Overlapping Avatar */}
        <div className="relative h-60 sm:h-72 w-full overflow-hidden">
          <RoyalImage
            src={profile.cover}
            alt="غلاف الحساب الملكي"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-transparent to-[#1C0733]" />

          {/* Back & Edit buttons */}
          <div className="absolute top-4 right-4 left-4 flex items-center justify-between z-10">
            <button
              type="button"
              onClick={onBack}
              aria-label="رجوع"
              className="w-11 h-11 rounded-full bg-black/45 backdrop-blur-sm hover:bg-black/65 flex items-center justify-center text-white cursor-pointer"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate({ name: 'editProfile' })}
              aria-label="تحرير"
              className="w-11 h-11 rounded-full bg-black/45 backdrop-blur-sm hover:bg-black/65 flex items-center justify-center text-white cursor-pointer"
            >
              <Edit3 className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Eagle Hero Identity Backdrop */}
        <div className="relative -mt-10 px-4 sm:px-6 pt-6 pb-7 overflow-hidden">
          <div className="absolute inset-0 pointer-events-none">
            <RoyalImage
              src={APP_IMAGES.eaglePurpleBg}
              alt="نسر بنفسجي ملكي"
              className="w-full h-full object-cover object-center opacity-55"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#1C0733]/40 via-[#1C0733]/65 to-[#1C0733]" />
          </div>

          <div className="relative">
            {/* Avatar overlapping on the Right */}
            <div className="flex items-end justify-between gap-4 -mt-16 mb-3">
              <div className="p-1 rounded-full bg-gradient-to-b from-[#FFF3B0] via-[#FFD700] to-[#7E22CE] shadow-[0_0_24px_rgba(168,85,247,0.65)] shrink-0">
                <AvatarCircle
                  src={profile.avatar}
                  alt={profile.name}
                  initials={profile.name[0]}
                  sizeClass="w-24 h-24 sm:w-28 sm:h-28"
                  ringClass="border-2 border-white/80"
                />
              </div>

              <div className="flex-1 text-right pb-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#2563EB] text-white text-xs font-bold tabular-nums shadow">
                    <span>♂</span>
                    <span>{profile.age}</span>
                  </span>
                  <CountryFlag code={profile.country} className="w-5 h-3.5" />
                  <h1 className="text-xl sm:text-2xl font-extrabold purple-glow-text truncate">
                    {profile.name}
                  </h1>
                </div>

                {/* Badges Row */}
                <div className="flex flex-wrap items-center gap-2 mb-2.5">
                  <VipMiniBadge tier={profile.vipTier} />
                  <CharmMiniBadge level={profile.charmLevel} />
                  <WealthMiniBadge level={profile.wealthLevel} />
                  <button
                    type="button"
                    onClick={() => onCopyId(profile.id)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-white/85 hover:text-[#FFD700] tabular-nums cursor-pointer"
                  >
                    <span>ID:{profile.id}</span>
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                </div>

                <HostGoldBadge />
              </div>
            </div>

            {/* Ornamental Bio Quote Box */}
            <div className="rounded-2xl bg-[#3B1361]/65 backdrop-blur-sm border border-purple-300/20 px-5 py-3.5 mb-5 flex items-center justify-between gap-3">
              <span className="text-2xl font-black text-fuchsia-400/90 leading-none select-none">&raquo;</span>
              <p className="text-sm sm:text-base font-medium text-white text-center flex-1">
                {profile.bio}
              </p>
              <span className="text-2xl font-black text-fuchsia-400/90 leading-none select-none">&laquo;</span>
            </div>

            {/* 3-Column Stats Bar */}
            <div className="rounded-2xl bg-[#2A0B4B]/80 border border-purple-400/20 grid grid-cols-3 py-4 mb-5">
              {[
                { label: 'المعجبين', val: profile.followersCount, kind: 'followers' as const },
                { label: 'متابعة', val: profile.followingCount, kind: 'following' as const },
                { label: 'الأصدقاء', val: profile.friendsCount, kind: 'friends' as const },
              ].map((stat, i) => (
                <button
                  key={stat.kind}
                  type="button"
                  onClick={() => onNavigate({ name: 'userList', kind: stat.kind })}
                  className={`flex flex-col items-center gap-0.5 hover:bg-white/5 transition-colors cursor-pointer ${
                    i !== 2 ? 'border-l border-white/15' : ''
                  }`}
                >
                  <span className="text-xl sm:text-2xl font-extrabold text-white tabular-nums">{stat.val}</span>
                  <span className="text-xs sm:text-sm text-purple-100/80">{stat.label}</span>
                </button>
              ))}
            </div>

            {/* 50/50 Collectibles: Frames & Vehicles */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <button
                type="button"
                onClick={() => onNavigate({ name: 'shop' })}
                className="rounded-2xl bg-gradient-to-br from-[#2B0C52] to-[#1A0633] border border-purple-300/25 hover:border-[#FFD700]/55 p-4 text-right transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-base font-bold text-white">اطارات</span>
                  <span className="text-xs font-semibold text-amber-200 inline-flex items-center gap-1 tabular-nums">
                    الإجمالي: 7
                    <ChevronLeft className="w-4 h-4" />
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-2 place-items-center">
                  <FrameRingSVG variant="violet" className="w-12 h-12" />
                  <FrameRingSVG variant="gold" className="w-12 h-12" />
                  <FrameRingSVG variant="sapphire" className="w-12 h-12" />
                  <FrameRingSVG variant="emerald" className="w-12 h-12" />
                </div>
              </button>

              <button
                type="button"
                onClick={() => onNavigate({ name: 'shop' })}
                className="rounded-2xl bg-gradient-to-br from-[#3A0C1B] to-[#1F0712] border border-rose-300/25 hover:border-[#FFD700]/55 p-4 text-right transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-base font-bold text-white">سيارة</span>
                  <span className="text-xs font-semibold text-amber-200 inline-flex items-center gap-1 tabular-nums">
                    الإجمالي: 2
                    <ChevronLeft className="w-4 h-4" />
                  </span>
                </div>
                <div className="flex items-center justify-center gap-6 h-12">
                  <BlueMotoSVG className="w-20 h-11" />
                  <BlackSupercarSVG className="w-20 h-11" />
                </div>
              </button>
            </div>
          </div>
        </div>

        <div className="px-4 sm:px-6 space-y-6">
          {/* Supporters (مؤيد) */}
          <section>
            <OrnateSectionHeading
              title="مؤيد"
              onMore={() => onNavigate({ name: 'userList', kind: 'followers' })}
            />
            <div className="relative rounded-2xl bg-gradient-to-b from-[#341259] to-[#210A3B] border border-[#C084FC]/40 p-5 sm:p-6 shadow-xl">
              <div className="flex justify-center -mt-9 mb-3">
                <div className="w-16 h-6 flex items-center justify-center">
                  <svg viewBox="0 0 64 24" className="w-16 h-6 drop-shadow">
                    <path d="M4 20 L16 6 L32 16 L48 6 L60 20 Z" fill="#FFD700" stroke="#78350F" strokeWidth="1.2" />
                    <polygon points="32,2 38,10 32,18 26,10" fill="#C084FC" stroke="#FFFBEB" strokeWidth="1" />
                  </svg>
                </div>
              </div>
              <div className="grid grid-cols-4 gap-3 place-items-center">
                {SUPPORTERS_LIST.map((sup) => (
                  <div key={sup.id} className="flex flex-col items-center gap-2">
                    <div className="relative">
                      {sup.rank <= 3 && (
                        <svg viewBox="0 0 28 18" className="absolute -top-3.5 right-0 w-7 h-5 -rotate-12 drop-shadow">
                          <path
                            d="M2 15L5 4l9 6 9-6 3 11z"
                            fill={sup.rank === 1 ? '#FFD700' : sup.rank === 2 ? '#E2E8F0' : '#FB923C'}
                            stroke="#451A03"
                            strokeWidth="1"
                          />
                        </svg>
                      )}
                      <AvatarCircle
                        alt={sup.name}
                        initials={sup.initials}
                        hue={sup.hue}
                        sizeClass="w-14 h-14 sm:w-16 sm:h-16"
                        ringClass={
                          sup.rank === 1
                            ? 'border-2 border-[#FFD700]'
                            : sup.rank === 2
                            ? 'border-2 border-slate-200'
                            : sup.rank === 3
                            ? 'border-2 border-orange-300'
                            : 'border-2 border-purple-300/60'
                        }
                      />
                    </div>
                    <span className="text-xs font-semibold text-purple-100 whitespace-nowrap">{sup.name}</span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Relationships (العلاقة) */}
          <section>
            <OrnateSectionHeading
              title="العلاقة"
              onMore={() => onToast('إدارة العلاقات الخاصة بك متاحة في الإعدادات')}
            />

            {/* Primary Ruby Heart Card */}
            <div className="rounded-2xl bg-gradient-to-b from-[#9F1239] via-[#BE123C] to-[#58081F] border-2 border-[#FDE047]/70 p-5 sm:p-7 shadow-[0_12px_36px_rgba(190,18,60,0.4)] mb-4">
              <div className="grid grid-cols-3 items-center gap-2 sm:gap-4">
                <div className="flex flex-col items-center">
                  <div className="relative p-1 rounded-full border-2 border-[#FFD700] bg-rose-950/60 shadow-lg">
                    <AvatarCircle
                      src={profile.avatar}
                      alt={profile.name}
                      initials={profile.name[0]}
                      sizeClass="w-16 h-16 sm:w-20 sm:h-20"
                      ringClass="border border-rose-200/70"
                    />
                  </div>
                </div>

                <div className="flex flex-col items-center gap-2.5">
                  <WingedHeartSVG className="w-24 sm:w-28 h-16 sm:h-20" />
                  <button
                    type="button"
                    onClick={() => onToast('تم فتح طلب ارتباط الشريك الملكي')}
                    className="px-5 py-1.5 rounded-full bg-gradient-to-b from-[#FF5C8A] to-[#BE123C] border border-white/60 text-white text-xs sm:text-sm font-bold shadow-lg hover:brightness-110 transition-all cursor-pointer whitespace-nowrap"
                  >
                    الانتظار
                  </button>
                </div>

                <div className="flex flex-col items-center">
                  <button
                    type="button"
                    onClick={() => onToast('اختر صديقًا لإرسال دعوة ارتباط')}
                    className="w-16 h-16 sm:w-20 sm:h-20 rounded-full border-2 border-dashed border-[#FDE047]/70 bg-rose-950/50 flex items-center justify-center text-rose-100/70 text-xs font-bold hover:border-white cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            {/* 3 Vertical Relationship Cards */}
            <div className="grid grid-cols-3 gap-3 sm:gap-4">
              {/* Rose Friendship / Romance */}
              <div className="rounded-2xl bg-gradient-to-b from-[#BE185D] to-[#6B1037] border border-[#F9A8D4]/60 p-3 sm:p-4 flex flex-col items-center justify-between gap-3">
                <div className="flex items-center -space-x-2 space-x-reverse">
                  <AvatarCircle
                    src={profile.avatar}
                    alt={profile.name}
                    sizeClass="w-9 h-9 sm:w-11 sm:h-11"
                    ringClass="border border-pink-200"
                  />
                  <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-full border border-dashed border-pink-200/70 bg-pink-950/50 flex items-center justify-center text-pink-100 text-xs">
                    +
                  </div>
                </div>
                <VelvetRoseSVG className="w-12 h-12 sm:w-14 sm:h-14" />
                <button
                  type="button"
                  onClick={() => onToast('في انتظار دعوة الوردة')}
                  className="w-full py-1.5 rounded-full bg-gradient-to-b from-[#F472B6] to-[#BE185D] border border-white/50 text-white text-xs font-bold cursor-pointer hover:brightness-110"
                >
                  الانتظار
                </button>
              </div>

              {/* Blue Boxing Gloves / Brotherhood */}
              <div className="rounded-2xl bg-gradient-to-b from-[#1D4ED8] to-[#0F2464] border border-[#93C5FD]/60 p-3 sm:p-4 flex flex-col items-center justify-between gap-3">
                <div className="flex items-center -space-x-2 space-x-reverse">
                  <AvatarCircle
                    src={profile.avatar}
                    alt={profile.name}
                    sizeClass="w-9 h-9 sm:w-11 sm:h-11"
                    ringClass="border border-sky-200"
                  />
                  <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-full border border-dashed border-sky-200/70 bg-blue-950/50 flex items-center justify-center text-sky-100 text-xs">
                    +
                  </div>
                </div>
                <BoxingGlovesSVG className="w-12 h-12 sm:w-14 sm:h-14" />
                <button
                  type="button"
                  onClick={() => onToast('في انتظار دعوة التحدي والأخوة')}
                  className="w-full py-1.5 rounded-full bg-gradient-to-b from-[#60A5FA] to-[#1D4ED8] border border-white/50 text-white text-xs font-bold cursor-pointer hover:brightness-110"
                >
                  الانتظار
                </button>
              </div>

              {/* Purple Guitar / Music Friends */}
              <div className="rounded-2xl bg-gradient-to-b from-[#7E22CE] to-[#3B0764] border border-[#D8B4FE]/60 p-3 sm:p-4 flex flex-col items-center justify-between gap-3">
                <div className="flex items-center -space-x-2 space-x-reverse">
                  <AvatarCircle
                    src={profile.avatar}
                    alt={profile.name}
                    sizeClass="w-9 h-9 sm:w-11 sm:h-11"
                    ringClass="border border-purple-200"
                  />
                  <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-full border border-dashed border-purple-200/70 bg-purple-950/50 flex items-center justify-center text-purple-100 text-xs">
                    +
                  </div>
                </div>
                <PurpleGuitarSVG className="w-12 h-12 sm:w-14 sm:h-14" />
                <button
                  type="button"
                  onClick={() => onToast('في انتظار دعوة رفقة الموسيقى')}
                  className="w-full py-1.5 rounded-full bg-gradient-to-b from-[#C084FC] to-[#7E22CE] border border-white/50 text-white text-xs font-bold cursor-pointer hover:brightness-110"
                >
                  الانتظار
                </button>
              </div>
            </div>
          </section>

          {/* Agency (الوكالة) */}
          <section>
            <OrnateSectionHeading title="الوكالة" />
            <button
              type="button"
              onClick={() => onNavigate({ name: 'agency' })}
              className="w-full rounded-2xl bg-gradient-to-l from-[#073D31] via-[#062E25] to-[#04211B] border border-[#6EE7B7]/45 p-5 flex items-center justify-between gap-4 shadow-xl hover:border-[#FFD700]/60 transition-colors cursor-pointer text-right"
            >
              <div className="flex items-center gap-4 min-w-0">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-900 border border-[#FFD700]/60 flex items-center justify-center text-2xl font-extrabold text-white shrink-0 font-luxury-serif">
                  R
                </div>
                <div className="min-w-0">
                  <p className="text-lg sm:text-xl font-bold text-white truncate">{profile.agencyName}</p>
                  <p className="text-sm text-emerald-200/85 tabular-nums mt-0.5">
                    اي دي الوكالة {profile.agencyId}
                  </p>
                </div>
              </div>
              <ChevronLeft className="w-5 h-5 text-emerald-200/80 shrink-0" />
            </button>
          </section>

          {/* VIP Identity (هوية في اي بي) */}
          <section>
            <OrnateSectionHeading title="هوية في اي بي" />
            <button
              type="button"
              onClick={() => onNavigate({ name: 'vipCenter', initialTier: profile.vipTier })}
              className="w-full rounded-2xl bg-gradient-to-l from-[#5C3D18] via-[#452B0E] to-[#2B1A08] border border-[#FFD700]/50 p-5 flex items-center justify-between gap-4 shadow-xl hover:border-[#FFD700] transition-colors cursor-pointer text-right"
            >
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <VipMiniBadge tier={profile.vipTier} />
                  <span className="text-base sm:text-lg font-extrabold purple-glow-text">{profile.name}</span>
                </div>
                <p className="text-sm sm:text-base font-bold text-[#FFF3B0] tabular-nums">
                  استمتع بـ VIP{profile.vipTier} لمدة {profile.vipDaysLeft} يومًا
                </p>
                <p className="text-xs sm:text-sm text-amber-100/75 tabular-nums">
                  إجمالي رفقة كبار في اي بي لمدة {profile.vipTotalDays} أيام
                </p>
              </div>
              <VipCrystalCrest tier={profile.vipTier} size="md" />
            </button>
          </section>

          {/* Medals (ميدالية) */}
          <section>
            <OrnateSectionHeading title="ميدالية" onMore={() => onNavigate({ name: 'medals' })} />
            <button
              type="button"
              onClick={() => onNavigate({ name: 'medals' })}
              className="w-full rounded-2xl bg-gradient-to-b from-[#2B104E] to-[#1D0A38] border border-purple-300/30 p-5 flex items-center justify-around gap-4 shadow-xl hover:border-[#FFD700]/55 transition-colors cursor-pointer"
            >
              <MedalCrestSVG variant="violet" className="w-16 h-16" />
              <MedalCrestSVG variant="emerald" className="w-16 h-16" />
              <MedalCrestSVG variant="bronze" className="w-16 h-16" />
            </button>
          </section>
        </div>
      </div>
    </div>
  );
};
