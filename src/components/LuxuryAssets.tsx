import React from 'react';
import type { CountryCode } from '../types/app';

export const CountryFlag: React.FC<{ code: CountryCode; className?: string }> = ({ code, className = 'w-5 h-3.5' }) => {
  const inner = (() => {
    switch (code) {
      case 'DZ':
        return (
          <svg viewBox="0 0 30 20" className="w-full h-full block" aria-label="الجزائر">
            <rect width="15" height="20" fill="#006633" />
            <rect x="15" width="15" height="20" fill="#FFFFFF" />
            <circle cx="15" cy="10" r="5" fill="#D21034" />
            <circle cx="16.3" cy="10" r="4" fill="#FFFFFF" />
            <path d="M16 10l2.1-.6-.8 2 .8 2-2.1-.6-1.3 1.7v-2.1l-1.9-.9 1.9-.9V7.5z" fill="#D21034" transform="scale(0.85) translate(3.2 1.7)" />
          </svg>
        );
      case 'SA':
        return (
          <svg viewBox="0 0 30 20" className="w-full h-full block" aria-label="السعودية">
            <rect width="30" height="20" fill="#006C35" />
            <rect x="6" y="7.5" width="18" height="2.2" rx="1" fill="#FFFFFF" opacity="0.95" />
            <rect x="7" y="13" width="16" height="1.4" rx="0.7" fill="#FFFFFF" />
            <circle cx="8" cy="13.7" r="1.1" fill="#FFFFFF" />
          </svg>
        );
      case 'EG':
        return (
          <svg viewBox="0 0 30 20" className="w-full h-full block" aria-label="مصر">
            <rect width="30" height="6.67" fill="#CE1126" />
            <rect y="6.67" width="30" height="6.67" fill="#FFFFFF" />
            <rect y="13.34" width="30" height="6.66" fill="#09090B" />
            <path d="M13 8.2h4l-.6 3.6h-2.8z" fill="#D4AF37" />
          </svg>
        );
      case 'MA':
        return (
          <svg viewBox="0 0 30 20" className="w-full h-full block" aria-label="المغرب">
            <rect width="30" height="20" fill="#C1272D" />
            <polygon points="15,5.5 16.5,10 21,10 17.3,12.6 18.7,17 15,14.3 11.3,17 12.7,12.6 9,10 13.5,10" fill="none" stroke="#006233" strokeWidth="1.35" />
          </svg>
        );
      case 'TN':
        return (
          <svg viewBox="0 0 30 20" className="w-full h-full block" aria-label="تونس">
            <rect width="30" height="20" fill="#E70013" />
            <circle cx="15" cy="10" r="5" fill="#FFFFFF" />
            <circle cx="15" cy="10" r="3.4" fill="#E70013" />
            <circle cx="16" cy="10" r="2.7" fill="#FFFFFF" />
            <circle cx="16.4" cy="10" r="1.2" fill="#E70013" />
          </svg>
        );
      case 'BH':
        return (
          <svg viewBox="0 0 30 20" className="w-full h-full block" aria-label="البحرين">
            <rect width="30" height="20" fill="#CE1126" />
            <polygon points="0,0 9,0 13,2 9,4 13,6 9,8 13,10 9,12 13,14 9,16 13,18 9,20 0,20" fill="#FFFFFF" />
          </svg>
        );
      case 'QA':
        return (
          <svg viewBox="0 0 30 20" className="w-full h-full block" aria-label="قطر">
            <rect width="30" height="20" fill="#8D1B3D" />
            <polygon points="0,0 8,0 11,2 8,4 11,6 8,8 11,10 8,12 11,14 8,16 11,18 8,20 0,20" fill="#FFFFFF" />
          </svg>
        );
      case 'YE':
        return (
          <svg viewBox="0 0 30 20" className="w-full h-full block" aria-label="اليمن">
            <rect width="30" height="6.67" fill="#CE1126" />
            <rect y="6.67" width="30" height="6.67" fill="#FFFFFF" />
            <rect y="13.34" width="30" height="6.66" fill="#09090B" />
          </svg>
        );
      case 'AE':
        return (
          <svg viewBox="0 0 30 20" className="w-full h-full block" aria-label="الإمارات">
            <rect width="30" height="6.67" fill="#00732F" />
            <rect y="6.67" width="30" height="6.67" fill="#FFFFFF" />
            <rect y="13.34" width="30" height="6.66" fill="#09090B" />
            <rect width="8" height="20" fill="#FF0000" />
          </svg>
        );
      case 'KW':
        return (
          <svg viewBox="0 0 30 20" className="w-full h-full block" aria-label="الكويت">
            <rect width="30" height="6.67" fill="#007A3D" />
            <rect y="6.67" width="30" height="6.67" fill="#FFFFFF" />
            <rect y="13.34" width="30" height="6.66" fill="#CE1126" />
            <polygon points="0,0 8,6.67 8,13.34 0,20" fill="#09090B" />
          </svg>
        );
      case 'OM':
        return (
          <svg viewBox="0 0 30 20" className="w-full h-full block" aria-label="عُمان">
            <rect width="30" height="6.67" fill="#FFFFFF" />
            <rect y="6.67" width="30" height="6.67" fill="#DB161B" />
            <rect y="13.34" width="30" height="6.66" fill="#008000" />
            <rect width="8" height="20" fill="#DB161B" />
          </svg>
        );
      case 'JO':
        return (
          <svg viewBox="0 0 30 20" className="w-full h-full block" aria-label="الأردن">
            <rect width="30" height="6.67" fill="#09090B" />
            <rect y="6.67" width="30" height="6.67" fill="#FFFFFF" />
            <rect y="13.34" width="30" height="6.66" fill="#007A3D" />
            <polygon points="0,0 13,10 0,20" fill="#CE1126" />
            <circle cx="4.5" cy="10" r="1.4" fill="#FFFFFF" />
          </svg>
        );
      case 'PS':
        return (
          <svg viewBox="0 0 30 20" className="w-full h-full block" aria-label="فلسطين">
            <rect width="30" height="6.67" fill="#09090B" />
            <rect y="6.67" width="30" height="6.67" fill="#FFFFFF" />
            <rect y="13.34" width="30" height="6.66" fill="#007A3D" />
            <polygon points="0,0 12,10 0,20" fill="#CE1126" />
          </svg>
        );
      case 'LB':
        return (
          <svg viewBox="0 0 30 20" className="w-full h-full block" aria-label="لبنان">
            <rect width="30" height="5" fill="#ED1C24" />
            <rect y="5" width="30" height="10" fill="#FFFFFF" />
            <rect y="15" width="30" height="5" fill="#ED1C24" />
            <polygon points="15,6 19,13 11,13" fill="#00A651" />
          </svg>
        );
      case 'SY':
        return (
          <svg viewBox="0 0 30 20" className="w-full h-full block" aria-label="سوريا">
            <rect width="30" height="6.67" fill="#CE1126" />
            <rect y="6.67" width="30" height="6.67" fill="#FFFFFF" />
            <rect y="13.34" width="30" height="6.66" fill="#09090B" />
            <circle cx="10.5" cy="10" r="1.5" fill="#007A3D" />
            <circle cx="19.5" cy="10" r="1.5" fill="#007A3D" />
          </svg>
        );
      case 'IQ':
        return (
          <svg viewBox="0 0 30 20" className="w-full h-full block" aria-label="العراق">
            <rect width="30" height="6.67" fill="#CE1126" />
            <rect y="6.67" width="30" height="6.67" fill="#FFFFFF" />
            <rect y="13.34" width="30" height="6.66" fill="#09090B" />
            <rect x="9" y="8.8" width="12" height="2.4" rx="0.5" fill="#007A3D" />
          </svg>
        );
      case 'LY':
        return (
          <svg viewBox="0 0 30 20" className="w-full h-full block" aria-label="ليبيا">
            <rect width="30" height="5" fill="#E70013" />
            <rect y="5" width="30" height="10" fill="#09090B" />
            <rect y="15" width="30" height="5" fill="#239E46" />
            <circle cx="14.5" cy="10" r="2.6" fill="#FFFFFF" />
            <circle cx="15.4" cy="10" r="2.1" fill="#09090B" />
            <circle cx="17.8" cy="10" r="0.8" fill="#FFFFFF" />
          </svg>
        );
      case 'SD':
        return (
          <svg viewBox="0 0 30 20" className="w-full h-full block" aria-label="السودان">
            <rect width="30" height="6.67" fill="#D21034" />
            <rect y="6.67" width="30" height="6.67" fill="#FFFFFF" />
            <rect y="13.34" width="30" height="6.66" fill="#09090B" />
            <polygon points="0,0 11,10 0,20" fill="#007229" />
          </svg>
        );
      case 'MR':
        return (
          <svg viewBox="0 0 30 20" className="w-full h-full block" aria-label="موريتانيا">
            <rect width="30" height="20" fill="#00A95C" />
            <rect width="30" height="3" fill="#D01C1F" />
            <rect y="17" width="30" height="3" fill="#D01C1F" />
            <path d="M10 10.5a5 5 0 0 0 10 0a4 4 0 0 1-10 0z" fill="#FFD700" />
            <circle cx="15" cy="7.5" r="1" fill="#FFD700" />
          </svg>
        );
      case 'SO':
        return (
          <svg viewBox="0 0 30 20" className="w-full h-full block" aria-label="الصومال">
            <rect width="30" height="20" fill="#4189DD" />
            <polygon points="15,5 16.5,9.2 21,9.2 17.3,11.8 18.7,16 15,13.4 11.3,16 12.7,11.8 9,9.2 13.5,9.2" fill="#FFFFFF" />
          </svg>
        );
      case 'DJ':
        return (
          <svg viewBox="0 0 30 20" className="w-full h-full block" aria-label="جيبوتي">
            <rect width="30" height="10" fill="#6AB2E7" />
            <rect y="10" width="30" height="10" fill="#12AD2B" />
            <polygon points="0,0 13,10 0,20" fill="#FFFFFF" />
            <circle cx="4.8" cy="10" r="1.5" fill="#D7141A" />
          </svg>
        );
      case 'KM':
        return (
          <svg viewBox="0 0 30 20" className="w-full h-full block" aria-label="جزر القمر">
            <rect width="30" height="5" fill="#FFD100" />
            <rect y="5" width="30" height="5" fill="#FFFFFF" />
            <rect y="10" width="30" height="5" fill="#EF3340" />
            <rect y="15" width="30" height="5" fill="#003DA5" />
            <polygon points="0,0 12,10 0,20" fill="#009739" />
          </svg>
        );
      case 'TR':
        return (
          <svg viewBox="0 0 30 20" className="w-full h-full block" aria-label="تركيا">
            <rect width="30" height="20" fill="#E30A17" />
            <circle cx="11.5" cy="10" r="5" fill="#FFFFFF" />
            <circle cx="12.8" cy="10" r="4" fill="#E30A17" />
            <polygon points="18,7 18.8,9.2 21,9.2 19.2,10.5 19.9,12.7 18,11.4 16.1,12.7 16.8,10.5 15,9.2 17.2,9.2" fill="#FFFFFF" />
          </svg>
        );
    }
  })();

  return (
    <span
      className={`relative inline-block overflow-hidden rounded-[3px] shrink-0 border border-[#FFD700]/65 shadow-[0_2px_8px_rgba(0,0,0,0.55),0_0_6px_rgba(255,215,0,0.2)] ${className}`}
    >
      {inner}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/30 via-transparent to-black/25"
      />
    </span>
  );
};

/** Inline Charm Level badge (green triangle aesthetic from spec) */
export const CharmMiniBadge: React.FC<{ level: number; className?: string }> = ({ level, className = '' }) => (
  <span
    className={`inline-flex items-center gap-1 rounded-full bg-gradient-to-l from-[#047857] via-[#065F46] to-[#022C22] pl-2 pr-1 py-[2px] border border-emerald-400/50 text-[11px] font-bold text-white tabular-nums shadow-[0_0_8px_rgba(16,185,129,0.35)] ${className}`}
  >
    <svg viewBox="0 0 20 20" className="w-4 h-4 shrink-0">
      <defs>
        <linearGradient id="cgMini" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#6EE7B7" />
          <stop offset="100%" stopColor="#047857" />
        </linearGradient>
      </defs>
      <circle cx="10" cy="10" r="9" fill="#022C22" stroke="url(#cgMini)" strokeWidth="1.5" />
      <polygon points="10,4.5 15.2,13.5 4.8,13.5" fill="url(#cgMini)" stroke="#A7F3D0" strokeWidth="0.7" />
    </svg>
    <span>{level}</span>
  </span>
);

/** Inline Wealth Level badge (gold/bronze heart aesthetic from spec) */
export const WealthMiniBadge: React.FC<{ level: number; className?: string }> = ({ level, className = '' }) => (
  <span
    className={`inline-flex items-center gap-1 rounded-full bg-gradient-to-l from-[#92400E] via-[#78350F] to-[#451A03] pl-2 pr-1 py-[2px] border border-amber-300/60 text-[11px] font-bold text-amber-50 tabular-nums shadow-[0_0_8px_rgba(245,158,11,0.35)] ${className}`}
  >
    <svg viewBox="0 0 20 20" className="w-4 h-4 shrink-0">
      <defs>
        <linearGradient id="wgMini" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="55%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#92400E" />
        </linearGradient>
      </defs>
      <circle cx="10" cy="10" r="9" fill="#451A03" stroke="url(#wgMini)" strokeWidth="1.5" />
      <path d="M10 14.8l-4.2-4a2.7 2.7 0 0 1 3.8-3.8L10 7.4l.4-.4a2.7 2.7 0 0 1 3.8 3.8z" fill="url(#wgMini)" />
    </svg>
    <span>{level}</span>
  </span>
);

/** Inline VIP Badge (purple/gold ornate crest) */
export const VipMiniBadge: React.FC<{ tier: number; className?: string }> = ({ tier, className = '' }) => (
  <span
    className={`inline-flex items-center gap-1 rounded-md px-2 py-[2px] text-[10px] font-extrabold tracking-wide text-[#FFE999] bg-gradient-to-r from-[#3B0764] via-[#6B21A8] to-[#3B0764] border border-[#FFD700]/70 shadow-[0_0_10px_rgba(168,85,247,0.45)] font-luxury-serif ${className}`}
  >
    <svg viewBox="0 0 16 16" className="w-3 h-3 shrink-0">
      <polygon points="8,1 14,5 12,13 8,15 4,13 2,5" fill="#FFD700" stroke="#FFF3B0" strokeWidth="0.6" />
      <polygon points="8,3.2 11.8,5.8 10.5,11.5 8,12.8 5.5,11.5 4.2,5.8" fill="#7E22CE" />
    </svg>
    <span>VIP{tier}</span>
  </span>
);

/** Inline SVIP Badge */
export const SvipMiniBadge: React.FC<{ tier: 1 | 2 }> = ({ tier }) => (
  <span className="inline-flex items-center gap-1 rounded-md px-1.5 py-[2px] text-[10px] font-extrabold tracking-wide text-[#FEF08A] bg-gradient-to-r from-[#1E1B4B] via-[#312E81] to-[#1E1B4B] border border-[#FFD700]/75 shadow-[0_0_8px_rgba(59,130,246,0.4)] font-luxury-serif">
    <svg viewBox="0 0 16 16" className="w-3 h-3 shrink-0">
      <path d="M2 11L4 4l4 3 4-3 2 7z" fill={tier === 2 ? '#60A5FA' : '#F59E0B'} stroke="#FFF3B0" strokeWidth="0.6" />
    </svg>
    <span>SVIP{tier}</span>
  </span>
);

/** Host Badge (مضيف) */
export const HostGoldBadge: React.FC = () => (
  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-[#451A03] via-[#B45309] to-[#451A03] border border-[#FFD700]/75 shadow-[0_0_12px_rgba(255,215,0,0.3)] text-xs font-bold text-[#FFF3B0]">
    <svg viewBox="0 0 20 20" className="w-4 h-4 shrink-0">
      <path d="M10 1.5l7 3v5.2c0 4.2-2.9 7.8-7 8.8-4.1-1-7-4.6-7-8.8V4.5z" fill="#FFD700" stroke="#FFFBEB" strokeWidth="0.8" />
      <rect x="8.3" y="6" width="3.4" height="5.5" rx="1.7" fill="#451A03" />
      <path d="M6.8 10.2a3.2 3.2 0 0 0 6.4 0M10 13.4v1.8" stroke="#451A03" strokeWidth="1.2" fill="none" strokeLinecap="round" />
    </svg>
    <span>مضيف</span>
  </span>
);

/** Progressive Ornate Level Badge used in Charm (16 tiers) and Wealth (21 tiers) grids */
export const OrnateLevelBadge: React.FC<{
  level: number;
  primary: string;
  secondary: string;
  accent: string;
  shape: string;
  idKey: string;
}> = ({ level, primary, secondary, accent, shape, idKey }) => {
  const hasWings = shape === 'wing1' || shape === 'wing2' || shape === 'imperial' || shape === 'apex';
  const hasCrown = shape === 'crown1' || shape === 'crown2' || shape === 'imperial' || shape === 'apex';
  const gradId = `lg-${idKey}`;
  const accentId = `la-${idKey}`;

  return (
    <div className="relative flex items-center justify-center w-full h-11">
      <div
        className="relative flex items-center w-full max-w-[118px] h-7 rounded-full pr-1 pl-2.5 shadow-md"
        style={{
          background: `linear-gradient(90deg, ${secondary} 0%, ${primary} 55%, ${secondary} 100%)`,
          border: `1px solid ${accent}88`,
          boxShadow: `0 0 10px ${primary}44`,
        }}
      >
        <div className="relative -mr-1 w-9 h-9 shrink-0 flex items-center justify-center">
          <svg viewBox="0 0 48 48" className="w-full h-full drop-shadow">
            <defs>
              <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor={accent} />
                <stop offset="50%" stopColor={primary} />
                <stop offset="100%" stopColor={secondary} />
              </linearGradient>
              <linearGradient id={accentId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FFF7CC" />
                <stop offset="100%" stopColor={accent} />
              </linearGradient>
            </defs>
            {hasWings && (
              <>
                <path d="M12 24 C4 18, 2 11, 6 9 C9 14, 13 17, 16 19 Z" fill={`url(#${accentId})`} opacity="0.92" />
                <path d="M36 24 C44 18, 46 11, 42 9 C39 14, 35 17, 32 19 Z" fill={`url(#${accentId})`} opacity="0.92" />
                {(shape === 'wing2' || shape === 'imperial' || shape === 'apex') && (
                  <>
                    <path d="M13 29 C5 27, 4 22, 8 22 C11 24, 13 25, 16 26 Z" fill={accent} opacity="0.8" />
                    <path d="M35 29 C43 27, 44 22, 40 22 C37 24, 35 25, 32 26 Z" fill={accent} opacity="0.8" />
                  </>
                )}
              </>
            )}
            {hasCrown && (
              <path d="M16 14 L19 7 L24 12 L29 7 L32 14 Z" fill={`url(#${accentId})`} stroke={secondary} strokeWidth="0.6" />
            )}
            <circle cx="24" cy="25" r="12.5" fill={secondary} stroke={`url(#${accentId})`} strokeWidth="2.2" />
            {shape === 'triangle' && <polygon points="24,16 32,30 16,30" fill={`url(#${gradId})`} stroke="#FFFFFF" strokeWidth="0.8" />}
            {shape === 'diamond' && <polygon points="24,15 33,25 24,35 15,25" fill={`url(#${gradId})`} stroke="#FFFFFF" strokeWidth="0.8" />}
            {shape === 'heart' && (
              <path d="M24 33 L17.5 26.5 A4.4 4.4 0 0 1 24 20.5 A4.4 4.4 0 0 1 30.5 26.5 Z" fill={`url(#${gradId})`} stroke="#FFF3B0" strokeWidth="0.8" />
            )}
            {shape === 'spade' && (
              <path d="M24 16 C18 22, 16 26, 20 29 C21.5 30, 23 29, 24 27 C25 29, 26.5 30, 28 29 C32 26, 30 22, 24 16 Z M22 30h4l-2 4z" fill={`url(#${gradId})`} stroke="#E2E8F0" strokeWidth="0.6" />
            )}
            {shape === 'circle' && <circle cx="24" cy="25" r="7" fill={`url(#${gradId})`} stroke="#FFFFFF" strokeWidth="0.9" />}
            {shape === 'trophy' && (
              <path d="M18 18h12v5c0 4-3 6-6 6s-6-2-6-6zm3 11h6v3h-6zm-2 3h10v2H19z" fill={`url(#${accentId})`} />
            )}
            {(shape === 'gem' || shape === 'hex' || shape === 'wing1' || shape === 'wing2' || shape === 'crown1' || shape === 'crown2' || shape === 'imperial' || shape === 'apex') && (
              <polygon points="24,15.5 31.5,20 31.5,29 24,33.5 16.5,29 16.5,20" fill={`url(#${gradId})`} stroke={accent} strokeWidth="0.9" />
            )}
            <circle cx="21" cy="21" r="1.8" fill="#FFFFFF" opacity="0.65" />
          </svg>
        </div>
        <span className="flex-1 text-center text-xs font-extrabold text-white tabular-nums drop-shadow">
          {level}
        </span>
      </div>
    </div>
  );
};

/** Massive Ornate 3D-style VIP Crystal Crest */
export const VipCrystalCrest: React.FC<{
  tier?: number;
  label?: string;
  size?: 'sm' | 'md' | 'lg';
}> = ({ tier = 4, label, size = 'md' }) => {
  const palette =
    tier >= 6
      ? { a: '#FB7185', b: '#881337', c: '#FFD700' }
      : tier === 5
      ? { a: '#FCD34D', b: '#78350F', c: '#FFF7CC' }
      : tier === 4
      ? { a: '#C084FC', b: '#3B0764', c: '#FFD700' }
      : tier === 3
      ? { a: '#60A5FA', b: '#1E3A8A', c: '#FFE066' }
      : tier === 2
      ? { a: '#2DD4BF', b: '#134E4A', c: '#FDE68A' }
      : { a: '#CBD5E1', b: '#334155', c: '#E2E8F0' };

  const dim = size === 'lg' ? 'w-40 h-40' : size === 'sm' ? 'w-14 h-14' : 'w-20 h-20';
  const gid = `vipCrest-${tier}-${size}`;

  return (
    <div className={`relative ${dim} flex items-center justify-center shrink-0`}>
      <svg viewBox="0 0 160 160" className="w-full h-full drop-shadow-[0_10px_22px_rgba(0,0,0,0.6)]">
        <defs>
          <radialGradient id={`${gid}-glow`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={palette.a} stopOpacity="0.65" />
            <stop offset="100%" stopColor={palette.b} stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`${gid}-gold`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFF7CC" />
            <stop offset="45%" stopColor={palette.c} />
            <stop offset="100%" stopColor="#854D0E" />
          </linearGradient>
          <linearGradient id={`${gid}-core`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={palette.a} />
            <stop offset="100%" stopColor={palette.b} />
          </linearGradient>
        </defs>
        <circle cx="80" cy="80" r="72" fill={`url(#${gid}-glow)`} />
        {/* Outer Golden Wings */}
        <path d="M22 76 C6 56, 10 34, 24 28 C26 44, 34 56, 46 64 Z" fill={`url(#${gid}-gold)`} />
        <path d="M138 76 C154 56, 150 34, 136 28 C134 44, 126 56, 114 64 Z" fill={`url(#${gid}-gold)`} />
        <path d="M28 102 C14 96, 12 78, 22 74 C30 82, 38 88, 48 92 Z" fill={`url(#${gid}-gold)`} opacity="0.88" />
        <path d="M132 102 C146 96, 148 78, 138 74 C130 82, 122 88, 112 92 Z" fill={`url(#${gid}-gold)`} opacity="0.88" />
        {/* Top Royal Crown */}
        <path d="M52 44 L58 20 L74 36 L80 14 L86 36 L102 20 L108 44 Z" fill={`url(#${gid}-gold)`} stroke="#451A03" strokeWidth="1.5" />
        {/* Main Shield */}
        <polygon points="80,36 124,62 114,116 80,142 46,116 36,62" fill={`url(#${gid}-gold)`} />
        <polygon points="80,44 116,66 107,111 80,133 53,111 44,66" fill={`url(#${gid}-core)`} stroke="#FFFBEB" strokeWidth="1.2" strokeOpacity="0.6" />
        {/* Inner Facets */}
        <polygon points="80,44 116,66 80,82" fill="#FFFFFF" opacity="0.22" />
        <polygon points="80,44 44,66 80,82" fill="#FFFFFF" opacity="0.1" />
        {/* Center Emblem Diamond */}
        <polygon points="80,62 94,82 80,104 66,82" fill={`url(#${gid}-gold)`} opacity="0.9" />
        <polygon points="80,68 89,82 80,97 71,82" fill={palette.a} />
        {/* Label Banner */}
        <rect x="44" y="102" width="72" height="22" rx="11" fill={palette.b} stroke={`url(#${gid}-gold)`} strokeWidth="2" />
        <text
          x="80"
          y="117.5"
          textAnchor="middle"
          fill="#FFF3B0"
          fontSize="13.5"
          fontWeight="800"
          fontFamily="Cinzel, sans-serif"
        >
          {label ?? `VIP${tier}`}
        </text>
      </svg>
    </div>
  );
};

/** 3D Shaded Gold Star Coin (Wallet Recharge) */
export const GoldCoin3D: React.FC<{ className?: string }> = ({ className = 'w-28 h-28' }) => (
  <svg viewBox="0 0 120 120" className={`${className} drop-shadow-[0_14px_26px_rgba(245,158,11,0.42)]`}>
    <defs>
      <radialGradient id="coinFace" cx="38%" cy="32%" r="65%">
        <stop offset="0%" stopColor="#FFFBEB" />
        <stop offset="28%" stopColor="#FFE066" />
        <stop offset="72%" stopColor="#F59E0B" />
        <stop offset="100%" stopColor="#B45309" />
      </radialGradient>
      <linearGradient id="coinRim" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#FEF08A" />
        <stop offset="50%" stopColor="#D97706" />
        <stop offset="100%" stopColor="#78350F" />
      </linearGradient>
    </defs>
    <circle cx="60" cy="60" r="52" fill="url(#coinRim)" />
    <circle cx="60" cy="60" r="46" fill="url(#coinFace)" />
    <circle cx="60" cy="60" r="39" fill="none" stroke="#92400E" strokeWidth="2.5" opacity="0.45" />
    <circle cx="60" cy="60" r="36" fill="none" stroke="#FFFBEB" strokeWidth="1.2" opacity="0.65" />
    <polygon
      points="60,31 68.5,48.5 88,51.2 74,64.8 77.3,84 60,74.8 42.7,84 46,64.8 32,51.2 51.5,48.5"
      fill="#FFF3B0"
      stroke="#B45309"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    <polygon points="60,33 67.8,49 60,59" fill="#FFFFFF" opacity="0.55" />
  </svg>
);

/** 3D Shaded Cyan Faceted Diamond (Wallet Exchange) */
export const CyanDiamond3D: React.FC<{ className?: string }> = ({ className = 'w-28 h-28' }) => (
  <svg viewBox="0 0 120 120" className={`${className} drop-shadow-[0_14px_28px_rgba(34,211,238,0.45)]`}>
    <defs>
      <linearGradient id="dTop" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#ECFEFF" />
        <stop offset="100%" stopColor="#67E8F9" />
      </linearGradient>
      <linearGradient id="dMid" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#22D3EE" />
        <stop offset="100%" stopColor="#0284C7" />
      </linearGradient>
      <linearGradient id="dDark" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#06B6D4" />
        <stop offset="100%" stopColor="#0C4A6E" />
      </linearGradient>
    </defs>
    {/* Top crown */}
    <polygon points="32,26 88,26 106,48 14,48" fill="url(#dTop)" />
    <polygon points="32,26 48,48 14,48" fill="#A5F3FC" />
    <polygon points="88,26 106,48 72,48" fill="#38BDF8" />
    <polygon points="60,26 72,48 48,48" fill="#FFFFFF" opacity="0.92" />
    <polygon points="32,26 60,26 48,48" fill="#67E8F9" />
    <polygon points="60,26 88,26 72,48" fill="#CFFAFE" />
    {/* Lower pavilion */}
    <polygon points="14,48 48,48 60,100" fill="url(#dMid)" />
    <polygon points="48,48 72,48 60,100" fill="#67E8F9" />
    <polygon points="72,48 106,48 60,100" fill="url(#dDark)" />
    <polygon points="14,48 60,100 32,76" fill="#0EA5E9" opacity="0.45" />
    <line x1="14" y1="48" x2="106" y2="48" stroke="#FFFFFF" strokeWidth="1" opacity="0.7" />
  </svg>
);

/** Relationship Assets: Winged Heart, 3D Rose, Blue Boxing Gloves, Purple Guitar */
export const WingedHeartSVG: React.FC<{ className?: string }> = ({ className = 'w-28 h-20' }) => (
  <svg viewBox="0 0 140 96" className={`${className} drop-shadow-[0_8px_18px_rgba(225,29,72,0.5)]`}>
    <defs>
      <linearGradient id="wingGold" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#FFF7CC" />
        <stop offset="55%" stopColor="#F59E0B" />
        <stop offset="100%" stopColor="#92400E" />
      </linearGradient>
      <radialGradient id="rubyHeart" cx="38%" cy="32%" r="65%">
        <stop offset="0%" stopColor="#FDA4AF" />
        <stop offset="30%" stopColor="#E11D48" />
        <stop offset="100%" stopColor="#4C0519" />
      </radialGradient>
    </defs>
    {/* Left wing */}
    <path d="M48 48 C28 32, 10 24, 6 16 C12 30, 20 40, 32 46 C18 46, 12 44, 10 40 C16 52, 26 58, 42 58 Z" fill="url(#wingGold)" />
    {/* Right wing */}
    <path d="M92 48 C112 32, 130 24, 134 16 C128 30, 120 40, 108 46 C122 46, 128 44, 130 40 C124 52, 114 58, 98 58 Z" fill="url(#wingGold)" />
    {/* Crown above */}
    <path d="M58 24 L62 12 L70 20 L78 12 L82 24 Z" fill="url(#wingGold)" />
    {/* Ruby heart */}
    <path d="M70 80 L44 54 A18 18 0 0 1 70 30 A18 18 0 0 1 96 54 Z" fill="url(#rubyHeart)" stroke="url(#wingGold)" strokeWidth="3" />
    <ellipse cx="56" cy="42" rx="6" ry="3.5" fill="#FFFFFF" opacity="0.55" transform="rotate(-30 56 42)" />
  </svg>
);

export const VelvetRoseSVG: React.FC<{ className?: string }> = ({ className = 'w-14 h-14' }) => (
  <svg viewBox="0 0 64 64" className={`${className} drop-shadow-[0_6px_12px_rgba(244,63,94,0.5)]`}>
    <defs>
      <radialGradient id="roseGrad" cx="40%" cy="35%" r="60%">
        <stop offset="0%" stopColor="#FDA4AF" />
        <stop offset="45%" stopColor="#E11D48" />
        <stop offset="100%" stopColor="#881337" />
      </radialGradient>
    </defs>
    <path d="M22 42 C10 40, 10 52, 24 52 Z" fill="#15803D" />
    <path d="M42 42 C54 40, 54 52, 40 52 Z" fill="#166534" />
    <circle cx="32" cy="28" r="19" fill="url(#roseGrad)" />
    <path d="M22 28 C22 18, 42 18, 42 28 C42 36, 26 37, 26 28 C26 22, 36 22, 36 28" fill="none" stroke="#FFE4E6" strokeWidth="2" strokeLinecap="round" opacity="0.8" />
    <path d="M32 45 V58" stroke="#16A34A" strokeWidth="3.5" strokeLinecap="round" />
  </svg>
);

export const BoxingGlovesSVG: React.FC<{ className?: string }> = ({ className = 'w-14 h-14' }) => (
  <svg viewBox="0 0 64 64" className={`${className} drop-shadow-[0_6px_12px_rgba(59,130,246,0.5)]`}>
    <defs>
      <linearGradient id="gloveBlue" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#93C5FD" />
        <stop offset="50%" stopColor="#2563EB" />
        <stop offset="100%" stopColor="#1E3A8A" />
      </linearGradient>
    </defs>
    <rect x="10" y="18" width="21" height="24" rx="10" fill="url(#gloveBlue)" stroke="#BFDBFE" strokeWidth="1" transform="rotate(-14 20 30)" />
    <rect x="33" y="18" width="21" height="24" rx="10" fill="url(#gloveBlue)" stroke="#BFDBFE" strokeWidth="1" transform="rotate(14 44 30)" />
    <rect x="14" y="38" width="13" height="9" rx="2.5" fill="#1E40AF" stroke="#FFD700" strokeWidth="0.9" transform="rotate(-14 20 42)" />
    <rect x="37" y="38" width="13" height="9" rx="2.5" fill="#1E40AF" stroke="#FFD700" strokeWidth="0.9" transform="rotate(14 44 42)" />
  </svg>
);

export const PurpleGuitarSVG: React.FC<{ className?: string }> = ({ className = 'w-14 h-14' }) => (
  <svg viewBox="0 0 64 64" className={`${className} drop-shadow-[0_6px_12px_rgba(168,85,247,0.55)]`}>
    <defs>
      <linearGradient id="gPurple" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#E9D5FF" />
        <stop offset="45%" stopColor="#9333EA" />
        <stop offset="100%" stopColor="#3B0764" />
      </linearGradient>
    </defs>
    <g transform="rotate(-40 32 32)">
      <path d="M24 38 C16 40, 15 54, 24 56 L40 56 C49 54, 48 40, 40 38 C42 32, 38 26, 32 28 C26 26, 22 32, 24 38 Z" fill="url(#gPurple)" stroke="#FDE047" strokeWidth="1.2" />
      <rect x="29.5" y="10" width="5" height="26" fill="#4C1D95" />
      <rect x="28" y="4" width="8" height="8" rx="1.5" fill="#F59E0B" />
      <circle cx="32" cy="40" r="4.2" fill="#1E1B4B" stroke="#FDE047" strokeWidth="1" />
      <line x1="31" y1="12" x2="31" y2="50" stroke="#FFFFFF" strokeWidth="0.7" opacity="0.8" />
      <line x1="33" y1="12" x2="33" y2="50" stroke="#FFFFFF" strokeWidth="0.7" opacity="0.8" />
    </g>
  </svg>
);

/** Vehicles: Blue Sport Motorcycle & Black Luxury Supercar */
export const BlueMotoSVG: React.FC<{ className?: string }> = ({ className = 'w-16 h-10' }) => (
  <svg viewBox="0 0 80 48" className={`${className} drop-shadow-[0_4px_10px_rgba(56,189,248,0.45)]`}>
    <circle cx="18" cy="34" r="10" fill="#0F172A" stroke="#38BDF8" strokeWidth="2.5" />
    <circle cx="62" cy="34" r="10" fill="#0F172A" stroke="#38BDF8" strokeWidth="2.5" />
    <path d="M18 34 L30 22 L46 20 L60 15 L66 22 L54 28 L62 34 L42 32 Z" fill="#0284C7" stroke="#BAE6FD" strokeWidth="1" />
    <path d="M36 20 L48 14 L54 20 Z" fill="#38BDF8" />
    <rect x="22" y="21" width="12" height="4" rx="2" fill="#0C4A6E" />
  </svg>
);

export const BlackSupercarSVG: React.FC<{ className?: string }> = ({ className = 'w-16 h-10' }) => (
  <svg viewBox="0 0 84 44" className={`${className} drop-shadow-[0_4px_10px_rgba(255,255,255,0.2)]`}>
    <path d="M8 29 L14 21 L28 19 L40 12 L60 13 L72 22 L78 27 L76 32 L8 32 Z" fill="#18181B" stroke="#A1A1AA" strokeWidth="1.2" />
    <path d="M31 19 L41 14 L57 14.5 L64 20 Z" fill="#27272A" stroke="#E4E4E7" strokeWidth="0.7" />
    <circle cx="22" cy="31" r="7" fill="#09090B" stroke="#D4D4D8" strokeWidth="2" />
    <circle cx="63" cy="31" r="7" fill="#09090B" stroke="#D4D4D8" strokeWidth="2" />
    <rect x="70" y="24" width="6" height="2.4" rx="1" fill="#FDE68A" />
  </svg>
);

/** Collectible Avatar Frame Miniature SVG */
export const FrameRingSVG: React.FC<{ variant: 'violet' | 'gold' | 'sapphire' | 'emerald'; className?: string }> = ({
  variant,
  className = 'w-12 h-12',
}) => {
  const c =
    variant === 'violet'
      ? { a: '#E9D5FF', b: '#9333EA', c: '#34D399' }
      : variant === 'gold'
      ? { a: '#FFF7CC', b: '#D97706', c: '#B45309' }
      : variant === 'sapphire'
      ? { a: '#BFDBFE', b: '#2563EB', c: '#FFD700' }
      : { a: '#A7F3D0', b: '#059669', c: '#FFD700' };
  const gid = `fr-${variant}`;
  return (
    <svg viewBox="0 0 64 64" className={`${className} drop-shadow-md`}>
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={c.a} />
          <stop offset="50%" stopColor={c.b} />
          <stop offset="100%" stopColor={c.c} />
        </linearGradient>
      </defs>
      <circle cx="32" cy="32" r="24" fill="none" stroke={`url(#${gid})`} strokeWidth="5.5" />
      <circle cx="32" cy="32" r="19" fill="none" stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="1" />
      <path d="M22 10 L26 3 L32 8 L38 3 L42 10 Z" fill={`url(#${gid})`} />
      <polygon points="32,52 36,58 32,62 28,58" fill={c.c} stroke="#FFFBEB" strokeWidth="0.6" />
      <circle cx="9" cy="32" r="3" fill={c.a} />
      <circle cx="55" cy="32" r="3" fill={c.a} />
    </svg>
  );
};

/** Dragon Medals for Profile & Medals Gallery */
export const MedalCrestSVG: React.FC<{ variant: 'violet' | 'emerald' | 'bronze'; className?: string }> = ({
  variant,
  className = 'w-14 h-14',
}) => {
  const col =
    variant === 'violet'
      ? { a: '#E9D5FF', b: '#7E22CE', r: '#FFD700' }
      : variant === 'emerald'
      ? { a: '#6EE7B7', b: '#065F46', r: '#F59E0B' }
      : { a: '#FDBA74', b: '#7C2D12', r: '#FEF08A' };
  const gid = `med-${variant}`;
  return (
    <svg viewBox="0 0 64 64" className={`${className} drop-shadow-[0_6px_14px_rgba(0,0,0,0.5)]`}>
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={col.r} />
          <stop offset="50%" stopColor={col.a} />
          <stop offset="100%" stopColor={col.b} />
        </linearGradient>
      </defs>
      <polygon points="32,4 56,20 48,50 32,60 16,50 8,20" fill={`url(#${gid})`} />
      <polygon points="32,10 50,23 44,46 32,54 20,46 14,23" fill={col.b} stroke={col.r} strokeWidth="1.2" />
      <path d="M22 36 C24 22, 32 18, 42 22 C36 26, 36 32, 40 38 C32 42, 26 40, 22 36 Z" fill={col.a} opacity="0.9" />
      <circle cx="32" cy="32" r="4" fill={col.r} />
    </svg>
  );
};

/** 4 Royal 3D Bottom Navigation SVG Icons (No Emojis!) */
export const BottomNavRoyalIcon: React.FC<{ kind: 'messages' | 'discovery' | 'leaderboard' | 'profile'; active?: boolean }> = ({
  kind,
  active = false,
}) => {
  const glow = active
    ? 'drop-shadow-[0_0_14px_rgba(255,215,0,0.9)] scale-110'
    : 'opacity-85 drop-shadow-[0_4px_10px_rgba(0,0,0,0.75)] hover:opacity-100';

  if (kind === 'messages') {
    return (
      <svg viewBox="0 0 48 48" className={`w-10 h-10 transition-transform duration-200 ${glow}`}>
        <defs>
          <linearGradient id="bnMsgShell" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#6D28D9" />
            <stop offset="55%" stopColor="#3B0764" />
            <stop offset="100%" stopColor="#1E062A" />
          </linearGradient>
          <linearGradient id="bnMsgGold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFF7CC" />
            <stop offset="45%" stopColor="#FFD700" />
            <stop offset="100%" stopColor="#B45309" />
          </linearGradient>
          <radialGradient id="bnMsgSeal" cx="35%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#FDA4AF" />
            <stop offset="50%" stopColor="#E11D48" />
            <stop offset="100%" stopColor="#4C0519" />
          </radialGradient>
        </defs>
        {active && <ellipse cx="24" cy="40" rx="15" ry="3.5" fill="#FFD700" opacity="0.45" />}
        <path
          d="M5 17 L24 9 L43 17 V35 a5 5 0 0 1 -5 5 H10 a5 5 0 0 1 -5 -5 Z"
          fill="url(#bnMsgShell)"
          stroke="url(#bnMsgGold)"
          strokeWidth="2"
        />
        <path d="M6.5 18 L24 29 L41.5 18" fill="none" stroke="url(#bnMsgGold)" strokeWidth="2" strokeLinecap="round" />
        <path d="M7.5 37 L18.5 26 M40.5 37 L29.5 26" stroke="#FDE68A" strokeWidth="1.2" opacity="0.45" />
        <circle cx="24" cy="27" r="6" fill="url(#bnMsgSeal)" stroke="url(#bnMsgGold)" strokeWidth="1.8" />
        <path d="M20.6 26 L22.2 23.8 L24 25.6 L25.8 23.8 L27.4 26 Z" fill="#FFF7CC" />
      </svg>
    );
  }

  if (kind === 'discovery') {
    return (
      <svg viewBox="0 0 48 48" className={`w-10 h-10 transition-transform duration-200 ${glow}`}>
        <defs>
          <linearGradient id="bnHallGold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFFBEB" />
            <stop offset="40%" stopColor="#FFD700" />
            <stop offset="100%" stopColor="#92400E" />
          </linearGradient>
          <linearGradient id="bnHallDome" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#C084FC" />
            <stop offset="55%" stopColor="#7E22CE" />
            <stop offset="100%" stopColor="#2E1065" />
          </linearGradient>
        </defs>
        {active && <ellipse cx="24" cy="41" rx="15" ry="3.5" fill="#FFD700" opacity="0.45" />}
        {/* Spire & Crown */}
        <path d="M24 5 L26 11 H22 Z" fill="url(#bnHallGold)" />
        <circle cx="24" cy="6.2" r="2.1" fill="#FDE047" stroke="#92400E" strokeWidth="0.7" />
        {/* Royal Dome */}
        <path d="M12 23 C12 13, 36 13, 36 23 Z" fill="url(#bnHallDome)" stroke="url(#bnHallGold)" strokeWidth="1.9" />
        <path d="M18 22 C19 16, 29 16, 30 22" fill="none" stroke="#FFF7CC" strokeWidth="1.1" opacity="0.65" />
        {/* Grand Base Hall */}
        <rect x="7" y="23" width="34" height="16" rx="4" fill="#2A0B3B" stroke="url(#bnHallGold)" strokeWidth="1.9" />
        {/* Glowing Sound Arch */}
        <path d="M18 39 V30 a6 6 0 0 1 12 0 V39 Z" fill="url(#bnHallGold)" stroke="#451A03" strokeWidth="1" />
        <path d="M21 34 Q24 29 27 34" fill="none" stroke="#7E22CE" strokeWidth="1.8" strokeLinecap="round" />
        {/* Side Columns */}
        <rect x="11" y="26" width="3.5" height="10" rx="1.5" fill="url(#bnHallGold)" opacity="0.85" />
        <rect x="33.5" y="26" width="3.5" height="10" rx="1.5" fill="url(#bnHallGold)" opacity="0.85" />
      </svg>
    );
  }

  if (kind === 'leaderboard') {
    return (
      <svg viewBox="0 0 48 48" className={`w-10 h-10 transition-transform duration-200 ${glow}`}>
        <defs>
          <linearGradient id="bnCupGold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFFBEB" />
            <stop offset="38%" stopColor="#FFD700" />
            <stop offset="100%" stopColor="#92400E" />
          </linearGradient>
          <radialGradient id="bnRuby" cx="35%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#FDA4AF" />
            <stop offset="50%" stopColor="#E11D48" />
            <stop offset="100%" stopColor="#4C0519" />
          </radialGradient>
        </defs>
        {active && <ellipse cx="24" cy="41" rx="14" ry="3.4" fill="#FFD700" opacity="0.45" />}
        {/* Winged handles */}
        <path d="M13 12 L4 9 L7 16 L4 21 L12 23" fill="url(#bnCupGold)" stroke="#78350F" strokeWidth="0.9" strokeLinejoin="round" />
        <path d="M35 12 L44 9 L41 16 L44 21 L36 23" fill="url(#bnCupGold)" stroke="#78350F" strokeWidth="0.9" strokeLinejoin="round" />
        {/* Chalice */}
        <path d="M13 8 H35 V20 C35 27.5 30 32.5 24 32.5 C18 32.5 13 27.5 13 20 Z" fill="url(#bnCupGold)" stroke="#FFFBEB" strokeWidth="1.1" />
        <rect x="20" y="32.5" width="8" height="4.5" fill="#B45309" />
        <rect x="13" y="37" width="22" height="5" rx="2.2" fill="url(#bnCupGold)" stroke="#78350F" strokeWidth="0.9" />
        {/* Center Ruby Gem */}
        <polygon points="24,13 28.5,19.2 24,25.5 19.5,19.2" fill="url(#bnRuby)" stroke="#FFF7CC" strokeWidth="1.2" />
        <ellipse cx="18.5" cy="14" rx="1.6" ry="3.8" fill="#FFFFFF" opacity="0.6" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 48 48" className={`w-10 h-10 transition-transform duration-200 ${glow}`}>
      <defs>
        <linearGradient id="bnPrGold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFFBEB" />
          <stop offset="45%" stopColor="#FFD700" />
          <stop offset="100%" stopColor="#92400E" />
        </linearGradient>
        <radialGradient id="bnPrBg" cx="50%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#BE123C" />
          <stop offset="60%" stopColor="#6B0F26" />
          <stop offset="100%" stopColor="#260511" />
        </radialGradient>
      </defs>
      {active && <ellipse cx="24" cy="41" rx="15" ry="3.4" fill="#FFD700" opacity="0.45" />}
      {/* Royal Crest Medallion */}
      <circle cx="24" cy="26" r="15.5" fill="url(#bnPrBg)" stroke="url(#bnPrGold)" strokeWidth="2.2" />
      <circle cx="24" cy="26" r="12.2" fill="none" stroke="#FDE68A" strokeWidth="0.9" opacity="0.55" />
      {/* Crown */}
      <path d="M15.5 13 L18 5.5 L24 10 L30 5.5 L32.5 13 Z" fill="url(#bnPrGold)" stroke="#78350F" strokeWidth="1" strokeLinejoin="round" />
      <circle cx="24" cy="8.8" r="1.6" fill="#E11D48" stroke="#FFFBEB" strokeWidth="0.6" />
      {/* Refined Golden User Silhouette */}
      <circle cx="24" cy="22" r="5.2" fill="url(#bnPrGold)" />
      <path d="M14.5 34.5 C15.2 28.5 19.2 26.5 24 26.5 C28.8 26.5 32.8 28.5 33.5 34.5 C31 36.8 27.6 38 24 38 C20.4 38 17 36.8 14.5 34.5 Z" fill="url(#bnPrGold)" />
    </svg>
  );
};

/** Voice Room Mic Seat Icon (Sofa, Mic, Crown) */
export const MicSeatIcon: React.FC<{ variant: 'sofa' | 'mic' | 'crown'; className?: string }> = ({
  variant,
  className = 'w-5 h-5',
}) => {
  if (variant === 'mic') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none">
        <rect x="8.5" y="3" width="7" height="11" rx="3.5" fill="#FFD700" stroke="#FFFBEB" strokeWidth="1" />
        <path d="M6 11a6 6 0 0 0 12 0M12 17v4M8.5 21h7" stroke="#FDE047" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  }
  if (variant === 'crown') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none">
        <path d="M3 17L5.5 7l4.5 5 2-6 2 6 4.5-5L21 17z" fill="#C084FC" stroke="#FDE047" strokeWidth="1.2" strokeLinejoin="round" />
        <rect x="4" y="17.5" width="16" height="3" rx="1.5" fill="#FFD700" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor">
      <path d="M5 10V8a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v2a2.5 2.5 0 0 1 2 2.45V16a2 2 0 0 1-2 2h-1v1a1 1 0 1 1-2 0v-1H8v1a1 1 0 1 1-2 0v-1H5a2 2 0 0 1-2-2v-3.55A2.5 2.5 0 0 1 5 10z" opacity="0.88" />
    </svg>
  );
};

/** Luxury Vector Gift Icon */
export const GiftVectorIcon: React.FC<{ giftId: string; className?: string }> = ({ giftId, className = 'w-10 h-10' }) => {
  switch (giftId) {
    case 'rose':
      return <VelvetRoseSVG className={className} />;
    case 'ring':
      return <CyanDiamond3D className={className} />;
    case 'crown':
      return <VipCrystalCrest tier={5} label="VIP" size="sm" />;
    case 'car':
      return <BlackSupercarSVG className={className} />;
    case 'lamp':
      return (
        <svg viewBox="0 0 48 48" className={className}>
          <path d="M10 28 C14 18, 28 18, 34 26 L42 24 L36 30 C32 34, 18 36, 10 28 Z" fill="#FFD700" stroke="#92400E" strokeWidth="1.5" />
          <path d="M18 34 h12 l-2 5 h-8 z" fill="#B45309" />
          <circle cx="14" cy="18" r="3" fill="#FFFBEB" opacity="0.8" />
        </svg>
      );
    case 'bouquet':
      return (
        <svg viewBox="0 0 48 48" className={className}>
          <polygon points="16,24 32,24 26,42 22,42" fill="#EC4899" stroke="#FDE047" strokeWidth="1" />
          <circle cx="18" cy="18" r="6" fill="#E11D48" />
          <circle cx="30" cy="18" r="6" fill="#F43F5E" />
          <circle cx="24" cy="13" r="6.5" fill="#FB7185" />
        </svg>
      );
    case 'firework':
      return (
        <svg viewBox="0 0 48 48" className={className}>
          <g stroke="#FFD700" strokeWidth="2.5" strokeLinecap="round">
            <line x1="24" y1="6" x2="24" y2="14" />
            <line x1="24" y1="34" x2="24" y2="42" />
            <line x1="6" y1="24" x2="14" y2="24" />
            <line x1="34" y1="24" x2="42" y2="24" />
            <line x1="11" y1="11" x2="17" y2="17" stroke="#F472B6" />
            <line x1="31" y1="31" x2="37" y2="37" stroke="#60A5FA" />
            <line x1="37" y1="11" x2="31" y2="17" stroke="#60A5FA" />
            <line x1="17" y1="31" x2="11" y2="37" stroke="#F472B6" />
          </g>
          <circle cx="24" cy="24" r="4" fill="#FFFBEB" />
        </svg>
      );
    default:
      return <MedalCrestSVG variant="violet" className={className} />;
  }
};

/** Clean SVG Reaction Badges for Live Voice Room (No Emojis!) */
export const ReactionVectorIcon: React.FC<{ kind: string; className?: string }> = ({ kind, className = 'w-7 h-7' }) => {
  const map: Record<string, { bg: string; label: string; stroke: string }> = {
    smile: { bg: '#F59E0B', label: 'تحية', stroke: '#FFFBEB' },
    heart: { bg: '#E11D48', label: 'حب', stroke: '#FECDD3' },
    clap: { bg: '#9333EA', label: 'تصفيق', stroke: '#E9D5FF' },
    fire: { bg: '#EA580C', label: 'حماس', stroke: '#FED7AA' },
    star: { bg: '#CA8A04', label: 'نجمة', stroke: '#FEF08A' },
    music: { bg: '#0284C7', label: 'طرب', stroke: '#BAE6FD' },
  };
  const item = map[kind] ?? map.smile;
  return (
    <div
      className={`${className} rounded-full flex items-center justify-center shadow-md border`}
      style={{ background: item.bg, borderColor: item.stroke }}
    >
      <svg viewBox="0 0 24 24" className="w-4 h-4 text-white" fill="currentColor">
        {kind === 'heart' && <path d="M12 21l-7.5-7.2A5 5 0 0 1 11.6 6.7L12 7.1l.4-.4a5 5 0 0 1 7.1 7.1z" />}
        {kind === 'star' && <polygon points="12,2 15,9 22,9.5 16.5,14 18.2,21 12,17.2 5.8,21 7.5,14 2,9.5 9,9" />}
        {kind === 'music' && <path d="M12 3v10.5A3.5 3.5 0 1 0 14 17V7h5V3z" />}
        {kind === 'fire' && <path d="M13 2s4 4 4 9a5 5 0 0 1-10 0c0-2 1-4 2-5 0 2 1 3 1 3s1-4 3-7z" />}
        {(kind === 'smile' || kind === 'clap' || !map[kind]) && (
          <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm-3.5 7a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zm7 0a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zm-7.5 6h8a4.2 4.2 0 0 1-8 0z" />
        )}
      </svg>
    </div>
  );
};
