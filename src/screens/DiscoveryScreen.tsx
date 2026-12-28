import React, { useState, useEffect } from 'react';
import { Search, Trophy, HeartHandshake, CalendarDays, Radio, Plus, X, Lock } from 'lucide-react';
import { APP_IMAGES } from '../data/assets';
import { ARAB_AND_TURKEY_COUNTRIES } from '../data/countries';
import type { CountryCode, RoomSummary, ScreenRoute } from '../types/app';
import { RoyalImage } from '../components/AvatarWithFrame';
import { CountryFlag, VipCrystalCrest } from '../components/LuxuryAssets';

interface DiscoveryScreenProps {
  rooms: RoomSummary[];
  customRoomCovers: Record<string, string>;
  onCreateRoom: (payload: {
    title: string;
    country: CountryCode;
    category: 'Party' | 'Chat';
    tag: string;
    theme: RoomSummary['theme'];
    isLocked: boolean;
  }) => Promise<void>;
  onNavigate: (route: ScreenRoute) => void;
  onEnterRoom: (room: RoomSummary) => void;
}

const FILTER_COUNTRIES: { code: CountryCode | 'ALL'; label: string }[] = [
  { code: 'ALL', label: 'الكل' },
  { code: 'DZ', label: 'الجزائر' },
  { code: 'SA', label: 'السعودية' },
  { code: 'EG', label: 'مصر' },
  { code: 'MA', label: 'المغرب' },
  { code: 'TN', label: 'تونس' },
  { code: 'AE', label: 'الإمارات' },
  { code: 'KW', label: 'الكويت' },
  { code: 'QA', label: 'قطر' },
  { code: 'TR', label: 'تركيا' },
];

const PROMO_BANNERS = [
  {
    id: 'b1',
    title: 'احتفالية الذكرى الملكية 2026',
    subtitle: 'هدايا حصرية وإطارات VIP محدودة الإصدار',
    image: APP_IMAGES.turkiCover,
  },
  {
    id: 'b2',
    title: 'بطولة التحديات الكبرى PK',
    subtitle: 'تنافس مع أفضل الغرف الصوتية على لقب الصدارة',
    image: APP_IMAGES.eaglePurpleBg,
  },
];

const ROOM_THEME_MAP: Record<RoomSummary['theme'], string> = {
  gold: 'from-[#5C3A06] via-[#2B1804] to-[#120A03]',
  violet: 'from-[#4A1270] via-[#26093B] to-[#11041E]',
  emerald: 'from-[#0A4F3E] via-[#062B22] to-[#031510]',
  crimson: 'from-[#6B1126] via-[#350914] to-[#160409]',
  sapphire: 'from-[#10387A] via-[#091F46] to-[#040D20]',
  amber: 'from-[#6E3407] via-[#361804] to-[#160902]',
};

export const DiscoveryScreen: React.FC<DiscoveryScreenProps> = ({
  rooms,
  customRoomCovers,
  onCreateRoom,
  onNavigate,
  onEnterRoom,
}) => {
  const [topTab, setTopTab] = useState<'global' | 'trending'>('global');
  const [countryFilter, setCountryFilter] = useState<CountryCode | 'ALL'>('ALL');
  const [bannerIdx, setBannerIdx] = useState(0);
  const [showCreateModal, setShowCreateModal] = useState(false);

  const [newTitle, setNewTitle] = useState('');
  const [newCountry, setNewCountry] = useState<CountryCode>('DZ');
  const [newCategory, setNewCategory] = useState<'Party' | 'Chat'>('Party');
  const [newTag, setNewTag] = useState('سهرة ملكية');
  const [newTheme, setNewTheme] = useState<RoomSummary['theme']>('gold');
  const [newLocked, setNewLocked] = useState(false);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    const id = window.setInterval(() => {
      setBannerIdx((prev) => (prev + 1) % PROMO_BANNERS.length);
    }, 5000);
    return () => window.clearInterval(id);
  }, []);

  const filteredRooms = rooms.filter((room) =>
    countryFilter === 'ALL' ? true : room.country === countryFilter
  );

  const displayRooms =
    topTab === 'trending'
      ? [...filteredRooms].sort((a, b) => b.listeners - a.listeners)
      : filteredRooms;

  const handleSubmitCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || creating) return;
    setCreating(true);
    try {
      await onCreateRoom({
        title: newTitle.trim(),
        country: newCountry,
        category: newCategory,
        tag: newTag.trim() || 'مجلس صوتي',
        theme: newTheme,
        isLocked: newLocked,
      });
      setShowCreateModal(false);
      setNewTitle('');
      setNewTag('سهرة ملكية');
      setNewLocked(false);
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full pb-28 lg:pb-12 overflow-x-hidden">
      {/* Luxury Royal Velvet Stage Backdrop */}
      <div className="fixed inset-0 lg:right-64 -z-10 pointer-events-none">
        <RoyalImage
          src={APP_IMAGES.royalStage}
          alt="خلفية اكتشاف الغرف"
          className="w-full h-full object-cover opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#340812]/80 via-[#1B0726]/88 to-[#0B0414]" />
        <div className="absolute top-0 inset-x-0 h-56 bg-[radial-gradient(ellipse_at_top,rgba(255,215,0,0.16),transparent_68%)]" />
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-5">
        {/* Top Bar */}
        <div className="flex items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-5 sm:gap-6">
            <button
              type="button"
              onClick={() => setTopTab('global')}
              className={`text-lg sm:text-xl font-extrabold transition-colors cursor-pointer whitespace-nowrap relative pb-1 ${
                topTab === 'global' ? 'text-white' : 'text-white/50 hover:text-white/80'
              }`}
            >
              العالمية
              {topTab === 'global' && (
                <span className="absolute bottom-0 right-1/2 translate-x-1/2 w-8 h-1 rounded-full bg-gradient-to-l from-[#FFD700] to-[#F59E0B]" />
              )}
            </button>
            <button
              type="button"
              onClick={() => setTopTab('trending')}
              className={`text-lg sm:text-xl font-extrabold transition-colors cursor-pointer whitespace-nowrap relative pb-1 ${
                topTab === 'trending' ? 'text-white' : 'text-white/50 hover:text-white/80'
              }`}
            >
              الأكثر انتشارًا
              {topTab === 'trending' && (
                <span className="absolute bottom-0 right-1/2 translate-x-1/2 w-8 h-1 rounded-full bg-gradient-to-l from-[#FFD700] to-[#F59E0B]" />
              )}
            </button>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowCreateModal(true)}
              className="h-10 px-3.5 rounded-full bg-gradient-to-l from-[#FFD700] to-[#D97706] text-[#1A0826] text-xs font-extrabold flex items-center gap-1.5 shadow-lg hover:brightness-105 cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>إنشاء غرفة</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate({ name: 'search' })}
              aria-label="بحث عن غرفة أو معرف"
              className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 border border-[#FFD700]/25 flex items-center justify-center text-white cursor-pointer shrink-0 shadow-md"
            >
              <Search className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Trio Feature Cards */}
        <div className="grid grid-cols-3 gap-3 sm:gap-4 mb-5">
          <button
            type="button"
            onClick={() => onNavigate({ name: 'tabs', tab: 'leaderboard' })}
            className="h-24 sm:h-28 rounded-2xl bg-gradient-to-b from-[#F59E0B] via-[#D97706] to-[#92400E] border border-[#FEF08A]/55 p-3 flex flex-col items-center justify-center gap-2 shadow-[0_8px_24px_rgba(217,119,6,0.35)] hover:brightness-105 cursor-pointer"
          >
            <Trophy className="w-7 h-7 sm:w-8 sm:h-8 text-white drop-shadow" />
            <span className="text-sm sm:text-base font-extrabold text-white">التصنيف</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate({ name: 'tabs', tab: 'leaderboard' })}
            className="h-24 sm:h-28 rounded-2xl bg-gradient-to-b from-[#EC4899] via-[#DB2777] to-[#831843] border border-pink-200/55 p-3 flex flex-col items-center justify-center gap-2 shadow-[0_8px_24px_rgba(219,39,119,0.35)] hover:brightness-105 cursor-pointer"
          >
            <HeartHandshake className="w-7 h-7 sm:w-8 sm:h-8 text-white drop-shadow" />
            <span className="text-sm sm:text-base font-extrabold text-white">سي بي</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate({ name: 'myEvents' })}
            className="h-24 sm:h-28 rounded-2xl bg-gradient-to-b from-[#3B82F6] via-[#2563EB] to-[#1E3A8A] border border-sky-200/55 p-3 flex flex-col items-center justify-center gap-2 shadow-[0_8px_24px_rgba(37,99,235,0.35)] hover:brightness-105 cursor-pointer"
          >
            <CalendarDays className="w-7 h-7 sm:w-8 sm:h-8 text-white drop-shadow" />
            <span className="text-sm sm:text-base font-extrabold text-white">الحدث</span>
          </button>
        </div>

        {/* Auto-Rotating Promo Banner */}
        <div className="relative h-32 sm:h-40 rounded-2xl overflow-hidden border border-[#FFD700]/50 shadow-2xl mb-5">
          <RoyalImage
            src={PROMO_BANNERS[bannerIdx].image}
            alt={PROMO_BANNERS[bannerIdx].title}
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-l from-black/85 via-black/45 to-transparent" />
          <div className="relative h-full flex flex-col justify-center px-6">
            <p className="text-lg sm:text-2xl font-extrabold gold-gradient-text mb-1">
              {PROMO_BANNERS[bannerIdx].title}
            </p>
            <p className="text-xs sm:text-sm text-white/85">{PROMO_BANNERS[bannerIdx].subtitle}</p>
          </div>
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-2">
            {PROMO_BANNERS.map((b, i) => (
              <button
                key={b.id}
                type="button"
                aria-label={`عرض الإعلان ${i + 1}`}
                onClick={() => setBannerIdx(i)}
                className={`h-1.5 rounded-full transition-all cursor-pointer ${
                  i === bannerIdx ? 'w-6 bg-[#FFD700]' : 'w-2 bg-white/40'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Country Flag Filter Strip */}
        <div className="flex items-center gap-2.5 overflow-x-auto hide-scrollbar pb-2 mb-5">
          {FILTER_COUNTRIES.map((item) => {
            const active = countryFilter === item.code;
            return (
              <button
                key={item.code}
                type="button"
                onClick={() => setCountryFilter(item.code)}
                className={`h-10 px-4 rounded-full flex items-center justify-center gap-2 shrink-0 border transition-all cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-gradient-to-l from-[#7E22CE]/60 to-[#4C1D95]/70 border-[#E9D5FF]/70 text-white font-bold shadow-[0_0_14px_rgba(168,85,247,0.4)]'
                    : 'bg-black/40 border-white/15 text-white/75 hover:bg-white/10'
                }`}
              >
                {item.code === 'ALL' ? (
                  <span className="text-xs sm:text-sm font-bold">{item.label}</span>
                ) : (
                  <CountryFlag code={item.code} className="w-6 h-4" />
                )}
              </button>
            );
          })}
        </div>

        {/* Live Firestore Rooms Grid */}
        {displayRooms.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3.5 sm:gap-5">
            {displayRooms.map((room) => {
              const displayCover = customRoomCovers[room.id] || room.coverSrc;
              return (
                <div key={room.id} className="group text-right">
                  <button
                    type="button"
                    onClick={() => onEnterRoom(room)}
                    className={`relative w-full aspect-square rounded-2xl overflow-hidden cursor-pointer bg-gradient-to-br ${
                      ROOM_THEME_MAP[room.theme]
                    } ${
                      room.rank === 1
                        ? 'border-2 border-[#FFD700] shadow-[0_0_22px_rgba(255,215,0,0.3)]'
                        : room.rank === 2
                        ? 'border-2 border-purple-300/85 shadow-[0_0_18px_rgba(192,132,252,0.28)]'
                        : room.rank === 3
                        ? 'border-2 border-sky-300/75 shadow-[0_0_16px_rgba(125,211,252,0.22)]'
                        : 'border border-white/20 hover:border-[#FFD700]/55'
                    }`}
                  >
                    {displayCover ? (
                      <RoyalImage
                        src={displayCover}
                        alt={room.title}
                        className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-4xl font-extrabold text-[#FFF3B0]/85">
                          {(room.hostName[0] || 'ل').toUpperCase()}
                        </span>
                      </div>
                    )}

                    <div className="absolute inset-0 bg-gradient-to-t from-black/82 via-black/10 to-black/30 pointer-events-none" />

                    {room.rank && (
                      <div className="absolute top-2.5 right-2.5 pointer-events-none">
                        <VipCrystalCrest
                          tier={room.rank === 1 ? 5 : room.rank === 2 ? 4 : 3}
                          label={`#${room.rank}`}
                          size="sm"
                        />
                      </div>
                    )}

                    <div className="absolute top-2.5 left-2.5 pointer-events-none">
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10px] font-bold text-white shadow ${
                          room.category === 'Party' ? 'bg-purple-600/90' : 'bg-indigo-500/90'
                        }`}
                      >
                        {room.category}
                      </span>
                    </div>

                    <div className="absolute bottom-2.5 inset-x-2.5 flex items-center justify-between gap-2 pointer-events-none">
                      <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-white tabular-nums drop-shadow">
                        <Radio className="w-3.5 h-3.5 text-emerald-300" />
                        {room.listeners.toLocaleString('en-US')}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-black/55 border border-white/15 text-[10px] font-semibold text-amber-200 truncate max-w-[90px]">
                        {room.tag}
                      </span>
                    </div>
                  </button>

                  <div className="flex items-center gap-2 mt-2 px-0.5">
                    <CountryFlag code={room.country} className="w-5 h-3.5 shrink-0" />
                    <p className="text-sm font-bold text-white truncate">{room.title}</p>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="rounded-3xl bg-[#160722]/75 border border-[#FFD700]/20 py-16 px-6 text-center">
            <Radio className="w-10 h-10 text-[#FFD700]/75 mx-auto mb-3" />
            <p className="text-base font-extrabold text-white mb-1">
              لا توجد غرف صوتية حقيقية حاليًا
            </p>
            <p className="text-xs sm:text-sm text-white/60 mb-5">
              تم إزالة جميع الغرف الوهمية. أنشئ أول غرفة حقيقية ليتم حفظها في Firebase.
            </p>
            <button
              type="button"
              onClick={() => setShowCreateModal(true)}
              className="px-6 h-11 rounded-full bg-gradient-to-l from-[#FFD700] to-[#D97706] text-[#1A0826] text-xs font-extrabold cursor-pointer inline-flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              <span>إنشاء غرفة جديدة</span>
            </button>
          </div>
        )}
      </div>

      {/* Create Real Room Modal */}
      {showCreateModal && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowCreateModal(false)}
        >
          <form
            onSubmit={handleSubmitCreate}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl bg-[#1A0926] border border-[#FFD700]/40 p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold gold-gradient-text">إنشاء غرفة صوتية حقيقية</h2>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="w-9 h-9 rounded-full hover:bg-white/10 flex items-center justify-center text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold text-white/75 mb-1.5">اسم الغرفة</label>
              <input
                type="text"
                required
                maxLength={80}
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="مثال: مجلس السهرة"
                className="w-full h-11 rounded-xl bg-black/45 border border-white/15 px-3.5 text-sm text-white focus:outline-none focus:border-[#FFD700]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-white/75 mb-1.5">الدولة</label>
                <select
                  value={newCountry}
                  onChange={(e) => setNewCountry(e.target.value as CountryCode)}
                  className="w-full h-11 rounded-xl bg-black/45 border border-white/15 px-3 text-sm text-white focus:outline-none focus:border-[#FFD700]"
                >
                  {ARAB_AND_TURKEY_COUNTRIES.map((c) => (
                    <option key={c.code} value={c.code} className="bg-[#1A0926]">
                      {c.nameAr}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-white/75 mb-1.5">التصنيف</label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value as 'Party' | 'Chat')}
                  className="w-full h-11 rounded-xl bg-black/45 border border-white/15 px-3 text-sm text-white focus:outline-none focus:border-[#FFD700]"
                >
                  <option value="Party" className="bg-[#1A0926]">Party</option>
                  <option value="Chat" className="bg-[#1A0926]">Chat</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-white/75 mb-1.5">الوسم</label>
                <input
                  type="text"
                  maxLength={40}
                  value={newTag}
                  onChange={(e) => setNewTag(e.target.value)}
                  className="w-full h-11 rounded-xl bg-black/45 border border-white/15 px-3 text-sm text-white focus:outline-none focus:border-[#FFD700]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-white/75 mb-1.5">الطابع</label>
                <select
                  value={newTheme}
                  onChange={(e) => setNewTheme(e.target.value as RoomSummary['theme'])}
                  className="w-full h-11 rounded-xl bg-black/45 border border-white/15 px-3 text-sm text-white focus:outline-none focus:border-[#FFD700]"
                >
                  <option value="gold" className="bg-[#1A0926]">ذهبي</option>
                  <option value="violet" className="bg-[#1A0926]">بنفسجي</option>
                  <option value="emerald" className="bg-[#1A0926]">زمردي</option>
                  <option value="crimson" className="bg-[#1A0926]">عنابي</option>
                  <option value="sapphire" className="bg-[#1A0926]">ياقوتي</option>
                  <option value="amber" className="bg-[#1A0926]">كهرماني</option>
                </select>
              </div>
            </div>

            <label className="flex items-center gap-2.5 text-xs font-semibold text-white/80 cursor-pointer">
              <input
                type="checkbox"
                checked={newLocked}
                onChange={(e) => setNewLocked(e.target.checked)}
                className="w-4 h-4 rounded accent-[#FFD700]"
              />
              <Lock className="w-3.5 h-3.5 text-[#FFD700]" />
              <span>تفعيل قفل الغرفة</span>
            </label>

            <button
              type="submit"
              disabled={creating}
              className="w-full h-12 rounded-2xl bg-gradient-to-l from-[#FFD700] to-[#B45309] text-[#1A0826] text-sm font-extrabold cursor-pointer disabled:opacity-60"
            >
              {creating ? 'جارٍ الإنشاء في Firebase...' : 'إنشاء والدخول للغرفة'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
