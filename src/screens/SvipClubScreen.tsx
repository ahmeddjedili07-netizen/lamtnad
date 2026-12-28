import React, { useState } from 'react';
import {
  ChevronRight,
  Crown,
  Gift,
  Image as ImageIcon,
  Shield,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { APP_IMAGES } from '../data/assets';
import { RoyalImage } from '../components/AvatarWithFrame';
import {
  BlackSupercarSVG,
  FrameRingSVG,
  MedalCrestSVG,
  VipCrystalCrest,
} from '../components/LuxuryAssets';

interface SvipClubScreenProps {
  initialTier?: 1 | 2;
  onActivate: (tier: 1 | 2) => void;
  onBack: () => void;
}

const SPARKS = [
  { left: '16%', bottom: '18%', delay: '0s', size: 'w-2 h-2' },
  { left: '28%', bottom: '28%', delay: '0.7s', size: 'w-1.5 h-1.5' },
  { left: '42%', bottom: '14%', delay: '1.3s', size: 'w-2 h-2' },
  { left: '58%', bottom: '24%', delay: '0.4s', size: 'w-1.5 h-1.5' },
  { left: '72%', bottom: '20%', delay: '1.8s', size: 'w-2 h-2' },
  { left: '84%', bottom: '32%', delay: '1.1s', size: 'w-1.5 h-1.5' },
];

export const SvipClubScreen: React.FC<SvipClubScreenProps> = ({
  initialTier = 2,
  onActivate,
  onBack,
}) => {
  const [tier, setTier] = useState<1 | 2>(initialTier);
  const isLion = tier === 2;

  return (
    <div
      className={`relative min-h-screen w-full pb-28 overflow-x-hidden transition-colors duration-500 ${
        isLion
          ? 'bg-gradient-to-b from-[#071428] via-[#0B0D1D] to-[#1A0D07]'
          : 'bg-gradient-to-b from-[#2B1004] via-[#1B0904] to-[#0D0502]'
      }`}
    >
      {/* Top Sticky Header */}
      <header className="sticky top-0 z-30 h-14 px-4 flex items-center justify-between bg-black/35 backdrop-blur-md border-b border-[#FFD700]/20">
        <button
          type="button"
          onClick={onBack}
          aria-label="رجوع"
          className="w-10 h-10 rounded-full hover:bg-white/10 flex items-center justify-center text-white cursor-pointer"
        >
          <ChevronRight className="w-6 h-6" />
        </button>

        <h1 className="font-luxury-serif italic text-xl sm:text-2xl font-extrabold gold-gradient-text tracking-wide drop-shadow">
          SVIP Club
        </h1>

        <div className="w-10" />
      </header>

      {/* SVIP1 / SVIP2 Tabs */}
      <div className="max-w-xl mx-auto px-4 pt-3 pb-2">
        <div className="flex items-center justify-center gap-8 border-b border-white/10">
          {(
            [
              { id: 1, label: 'SVIP1' },
              { id: 2, label: 'SVIP2' },
            ] as const
          ).map((t) => {
            const active = tier === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTier(t.id)}
                className={`relative pb-2.5 px-4 font-luxury-serif text-base sm:text-lg font-extrabold tracking-wider transition-colors cursor-pointer ${
                  active ? 'text-[#FFE066]' : 'text-white/50 hover:text-white/80'
                }`}
              >
                {t.label}
                {active && (
                  <span
                    className={`absolute bottom-0 inset-x-0 h-0.5 rounded-full ${
                      t.id === 2
                        ? 'bg-gradient-to-l from-sky-400 via-[#FFD700] to-sky-400 shadow-[0_0_10px_#38BDF8]'
                        : 'bg-gradient-to-l from-amber-500 via-[#FFF3B0] to-amber-500 shadow-[0_0_10px_#FFD700]'
                    }`}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Living Animated Hero Artwork Stage */}
      <div className="max-w-2xl mx-auto px-3 sm:px-6">
        <div className="relative h-64 sm:h-80 rounded-3xl overflow-hidden my-3 border border-[#FFD700]/35 shadow-2xl">
          {/* Background glow aura */}
          <div
            className={`absolute inset-0 animate-svip-aura ${
              isLion
                ? 'bg-[radial-gradient(circle_at_50%_48%,rgba(56,189,248,0.42),rgba(245,158,11,0.18)_45%,transparent_72%)]'
                : 'bg-[radial-gradient(circle_at_50%_48%,rgba(245,158,11,0.48),rgba(190,18,60,0.2)_45%,transparent_72%)]'
            }`}
          />

          {/* Main Living Hero Image */}
          <div className="absolute inset-0 flex items-center justify-center">
            <RoyalImage
              src={isLion ? APP_IMAGES.svipWarriorLion : APP_IMAGES.turkiCover}
              alt={isLion ? 'حارس SVIP2 المحارب والأسد الملكي' : 'حارس SVIP1 النسر الذهبي'}
              className="w-full h-full object-cover animate-svip-hero"
            />
          </div>

          {/* Electric Lightning Flash Streak (Video 1 & 2 vibe) */}
          <svg
            viewBox="0 0 360 220"
            className="absolute inset-0 w-full h-full pointer-events-none animate-svip-lightning mix-blend-screen"
            fill="none"
          >
            <path
              d="M70 0 L108 64 L82 96 L126 168 M288 8 L252 68 L274 102 L228 175"
              stroke={isLion ? '#7DD3FC' : '#FDE047'}
              strokeWidth="2.8"
              strokeLinecap="round"
            />
            <path
              d="M178 0 L166 56 L194 94 L172 152"
              stroke="#FFFFFF"
              strokeWidth="1.6"
              strokeLinecap="round"
              opacity="0.85"
            />
          </svg>

          {/* Rising Golden/Blue Embers */}
          {SPARKS.map((sp, i) => (
            <span
              key={i}
              style={{
                left: sp.left,
                bottom: sp.bottom,
                animationDelay: sp.delay,
              }}
              className={`absolute ${sp.size} rounded-full animate-svip-spark pointer-events-none ${
                isLion
                  ? 'bg-sky-200 shadow-[0_0_10px_#38BDF8]'
                  : 'bg-amber-200 shadow-[0_0_10px_#FACC15]'
              }`}
            />
          ))}

          {/* Diagonal Glossy Shimmer Sweep */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="h-full w-1/3 bg-gradient-to-l from-transparent via-white/30 to-transparent animate-svip-shimmer" />
          </div>

          {/* Bottom Fade */}
          <div
            className={`absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t ${
              isLion ? 'from-[#0B0D1D]' : 'from-[#1B0904]'
            } to-transparent`}
          />

          <div className="absolute top-3 right-3 px-3 py-1 rounded-full bg-black/55 border border-[#FFD700]/50 text-xs font-extrabold gold-gradient-text font-luxury-serif">
            {isLion ? 'SVIP 2 · المحارب والأسد' : 'SVIP 1 · النسر الذهبي'}
          </div>
        </div>

        {/* 4 Quick Perk Icons Row */}
        <div className="grid grid-cols-4 gap-2 py-4">
          {[
            { icon: Gift, label: 'امتيازات SVIP', color: 'from-amber-500 to-rose-600' },
            { icon: Shield, label: 'الحيوان الحارس', color: isLion ? 'from-sky-500 to-indigo-700' : 'from-amber-500 to-orange-800' },
            { icon: Crown, label: 'الاسم المميز', color: 'from-yellow-400 to-amber-700' },
            { icon: isLion ? ImageIcon : Sparkles, label: isLion ? 'العربية GIF' : 'إيموجي SVIP', color: 'from-purple-500 to-indigo-800' },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.label} className="flex flex-col items-center gap-2 text-center">
                <div
                  className={`w-13 h-13 sm:w-15 sm:h-15 rounded-2xl bg-gradient-to-br ${item.color} border border-[#FFD700]/55 flex items-center justify-center text-white shadow-[0_6px_18px_rgba(0,0,0,0.45)]`}
                >
                  <Icon className="w-6 h-6 sm:w-7 sm:h-7 drop-shadow" />
                </div>
                <span className="text-[11px] sm:text-xs font-bold text-[#FDE68A] leading-tight">
                  {item.label}
                </span>
              </div>
            );
          })}
        </div>

        {/* Section: هوية SVIP */}
        <section className="rounded-3xl bg-gradient-to-b from-[#2B170C]/85 to-[#160B06]/95 border border-[#FFD700]/30 p-5 mb-5 shadow-xl">
          <h2 className="text-xl font-extrabold gold-gradient-text text-center mb-1.5">
            هوية SVIP
          </h2>
          <p className="text-xs sm:text-sm text-amber-100/75 text-center leading-relaxed mb-5">
            ادخل عالم SVIP، حيث تلتقي الامتيازات الحصرية مع الهيبة التي لا مثيل لها. إنه الرمز النهائي لمكانتك على المنصة.
          </p>

          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-2xl bg-black/45 border border-[#FFD700]/25 p-3 flex flex-col items-center justify-between gap-2 text-center">
              <VipCrystalCrest tier={isLion ? 6 : 5} size="sm" />
              <span className="text-[11px] font-bold text-amber-100">هوية SVIP</span>
            </div>

            <div className="rounded-2xl bg-black/45 border border-[#FFD700]/25 p-3 flex flex-col items-center justify-between gap-2 text-center">
              <MedalCrestSVG variant={isLion ? 'violet' : 'emerald'} className="w-12 h-12" />
              <span className="text-[11px] font-bold text-amber-100">ميدالية SVIP</span>
            </div>

            <div className="rounded-2xl bg-black/45 border border-[#FFD700]/25 p-3 flex flex-col items-center justify-between gap-2 text-center">
              <BlackSupercarSVG className="w-16 h-10" />
              <span className="text-[11px] font-bold text-amber-100">مركبة SVIP</span>
            </div>

            <div className="rounded-2xl bg-black/45 border border-[#FFD700]/25 p-3 flex flex-col items-center justify-between gap-2 text-center">
              <FrameRingSVG variant={isLion ? 'sapphire' : 'gold'} className="w-12 h-12" />
              <span className="text-[11px] font-bold text-amber-100">غطاء رأس SVIP</span>
            </div>

            <div className="rounded-2xl bg-black/45 border border-[#FFD700]/25 p-3 flex flex-col items-center justify-between gap-2 text-center">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500/35 to-purple-800/60 border border-[#FFD700]/50 flex items-center justify-center">
                <Sparkles className="w-6 h-6 text-[#FFE066]" />
              </div>
              <span className="text-[11px] font-bold text-amber-100">دخول SVIP</span>
            </div>

            <div className="rounded-2xl bg-black/45 border border-[#FFD700]/25 p-3 flex flex-col items-center justify-between gap-2 text-center">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-sky-500/30 to-indigo-900/70 border border-sky-300/45 flex items-center justify-center">
                <Volume2 className="w-6 h-6 text-sky-200" />
              </div>
              <span className="text-[11px] font-bold text-amber-100">موجة صوت المايك</span>
            </div>
          </div>
        </section>

        {/* Section: حيوانك الحارس من SVIP */}
        <section className="rounded-3xl bg-gradient-to-b from-[#2B170C]/85 to-[#160B06]/95 border border-[#FFD700]/30 p-5 mb-5 shadow-xl">
          <h2 className="text-xl font-extrabold gold-gradient-text text-center mb-3">
            حيوانك الحارس من SVIP
          </h2>
          <div className="space-y-2 text-xs sm:text-sm text-amber-100/80 leading-relaxed mb-5 text-right">
            <p>1. يحمي حيوانك الحارس الحصري مساحتك الشخصية على المنصة بنشاط ويعمل كرمز دائم لمكانتك النخبوية.</p>
            <p>2. يظهر حيوانك الحارس ديناميكيًا عندما يشاهد المستخدمون ملفك الشخصي وبطاقة غرفتك الصوتية.</p>
            <p>3. عندما تتحدث بالميكروفون، يتألق حيوانك الحارس لمدة ثانيتين فوق مقعدك مع هالة إضاءة فاخرة.</p>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            {[
              { label: 'بطاقة غرفة SVIP', img: isLion ? APP_IMAGES.svipWarriorLion : APP_IMAGES.turkiCover },
              { label: 'الملف الشخصي الخاص', img: APP_IMAGES.eaglePurpleBg },
              { label: 'حيوان الميكروفون', img: APP_IMAGES.svipWarriorLion },
            ].map((card) => (
              <div key={card.label} className="rounded-2xl overflow-hidden bg-black/50 border border-[#FFD700]/30">
                <div className="aspect-[4/3] overflow-hidden relative">
                  <RoyalImage
                    src={card.img}
                    alt={card.label}
                    className="w-full h-full object-cover animate-svip-hero"
                  />
                </div>
                <p className="py-2 px-1 text-[10px] sm:text-[11px] font-bold text-[#FDE68A] text-center truncate">
                  {card.label}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Section: خلفية الغرفة المجانية (Video 1) */}
        <section className="rounded-3xl bg-gradient-to-b from-[#2B170C]/85 to-[#160B06]/95 border border-[#FFD700]/30 p-5 mb-6 shadow-xl">
          <h2 className="text-lg font-extrabold gold-gradient-text text-center mb-1">
            {isLion ? 'خلفية الغرفة للاستخدام المجاني' : 'رموز تعبيرية SVIP الحصرية'}
          </h2>
          <p className="text-xs text-amber-100/70 text-center mb-4">
            {isLion
              ? 'كن SVIP2 واستخدم جميع خلفيات الغرف المدفوعة مجانًا مع ميزة رفع GIF لحسابك'
              : 'استمتع بمجموعة رموز تعبيرية متحركة خاصة بأعضاء SVIP1 داخل الغرف الصوتية'}
          </p>
          <div className="grid grid-cols-2 gap-3">
            {[APP_IMAGES.voiceRoomStage, APP_IMAGES.eaglePurpleBg].map((img, i) => (
              <div key={i} className="relative h-28 rounded-2xl overflow-hidden border border-[#FFD700]/40">
                <RoyalImage src={img} alt="خلفية SVIP مجانية" className="w-full h-full object-cover" />
                <span className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-amber-500 text-[10px] font-extrabold text-slate-950">
                  مجاني لـ SVIP{tier}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Bottom Sticky Activate Bar */}
      <div className="fixed bottom-0 inset-x-0 z-30 p-4 bg-gradient-to-t from-black via-black/90 to-transparent">
        <div className="max-w-xl mx-auto">
          <button
            type="button"
            onClick={() => onActivate(tier)}
            className={`w-full h-13 rounded-full font-extrabold text-base text-[#1A0826] cursor-pointer shadow-[0_0_24px_rgba(255,215,0,0.45)] transition-transform active:scale-[0.98] ${
              isLion
                ? 'bg-gradient-to-l from-[#38BDF8] via-[#FFE066] to-[#F59E0B]'
                : 'bg-gradient-to-l from-[#FFF3B0] via-[#FFD700] to-[#D97706]'
            }`}
          >
            تفعيل {isLion ? 'SVIP2' : 'SVIP1'} الآن
          </button>
        </div>
      </div>
    </div>
  );
};
