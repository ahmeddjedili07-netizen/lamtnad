import React, { useState, useRef, useEffect } from 'react';
import {
  Power,
  Share2,
  Trophy,
  Lock,
  Unlock,
  Mic,
  MicOff,
  Gift,
  LayoutGrid,
  Send,
  Smile,
  Music,
  Swords,
  MessageSquare,
  Sliders,
  ShieldCheck,
  History,
  UserX,
  Volume2,
  VolumeX,
  ChevronRight,
  ChevronLeft,
  X,
  Armchair,
  Crown,
  Camera,
  Heart,
  MessageCircle,
  AtSign,
  Copy,
  MoreHorizontal,
} from 'lucide-react';
import { APP_IMAGES, GIFTS_CATALOG } from '../data/assets';
import { readAndCompressImage } from '../utils/imageUpload';
import type {
  MicAppearance,
  MicLayoutCount,
  PkMode,
  RoomChatMessage,
  RoomSettingsState,
  SocialUser,
  UserProfile,
} from '../types/app';
import { AvatarCircle, RoyalImage } from '../components/AvatarWithFrame';
import {
  CharmMiniBadge,
  CountryFlag,
  GiftVectorIcon,
  HostGoldBadge,
  MicSeatIcon,
  ReactionVectorIcon,
  VipMiniBadge,
  WealthMiniBadge,
} from '../components/LuxuryAssets';

interface VoiceRoomProps {
  profile: UserProfile;
  coins: number;
  roomState: RoomSettingsState;
  users?: SocialUser[];
  onUpdateRoom: (patch: Partial<RoomSettingsState>) => void;
  onAddLog: (action: string) => void;
  onSendGift: (giftId: string, giftName: string, price: number) => boolean;
  onOpenUserProfile?: (user: SocialUser) => void;
  onOpenChat?: (user: SocialUser) => void;
  onToggleFollow?: (userId: string) => void;
  onToast: (msg: string) => void;
  onExit: () => void;
}

const MIC_LAYOUTS: MicLayoutCount[] = [5, 9, 10, 15, 17, 20, 24, 30];
const PK_MODES: PkMode[] = ['1V1 PK', '4V4 PK', '6V6 PK', '9V9 PK'];
const REACTIONS = ['smile', 'heart', 'clap', 'fire', 'star', 'music'];

export const VoiceRoomScreen: React.FC<VoiceRoomProps> = ({
  profile,
  coins,
  roomState,
  users = [],
  onUpdateRoom,
  onAddLog,
  onSendGift,
  onOpenUserProfile,
  onOpenChat,
  onToggleFollow,
  onToast,
  onExit,
}) => {
  const [miniProfileUser, setMiniProfileUser] = useState<SocialUser | null>(null);
  const [chatTab, setChatTab] = useState<'all' | 'chat' | 'gifts'>('all');
  const [inputText, setInputText] = useState('');
  const [messages, setMessages] = useState<RoomChatMessage[]>([
    {
      id: 'rc-welcome',
      sender: 'النظام',
      kind: 'system',
      text: `مرحبًا بك في الغرفة ${roomState.roomName || ''}`.trim(),
    },
  ]);

  const openSenderMiniProfile = (senderName: string) => {
    if (senderName === profile.name) return;
    const match = users.find((u) => u.name === senderName || u.name.startsWith(senderName));
    if (match) setMiniProfileUser(match);
  };

  const [myMuted, setMyMuted] = useState(false);
  const [selectedSeat, setSelectedSeat] = useState<number | null>(null);
  const [showToolsDrawer, setShowToolsDrawer] = useState(false);
  const [showMicLayoutSheet, setShowMicLayoutSheet] = useState(false);
  const [pendingLayout, setPendingLayout] = useState<MicLayoutCount | null>(null);
  const [showMicAppearanceSheet, setShowMicAppearanceSheet] = useState(false);
  const [showPkSheet, setShowPkSheet] = useState(false);
  const [showLockModal, setShowLockModal] = useState(false);
  const [pinDraft, setPinDraft] = useState(roomState.lockPin || '');
  const [showGiftTray, setShowGiftTray] = useState(false);
  const [showReactionTray, setShowReactionTray] = useState(false);
  const [showMusicSheet, setShowMusicSheet] = useState(false);
  const [showShareSheet, setShowShareSheet] = useState(false);
  const [roomSubPage, setRoomSubPage] = useState<'menu' | 'name' | 'topic' | 'admins' | 'logs' | 'banned' | null>(null);
  const [nameDraft, setNameDraft] = useState(roomState.roomName);
  const [topicDraft, setTopicDraft] = useState(roomState.roomTopic);
  const [topicDescDraft, setTopicDescDraft] = useState(roomState.roomTopicDesc);
  const [floatingGift, setFloatingGift] = useState<{ id: string; name: string } | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const roomCoverInputRef = useRef<HTMLInputElement>(null);

  const handleRoomCoverFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const dataUrl = await readAndCompressImage(file, 640, 0.8);
      onUpdateRoom({ roomCover: dataUrl });
      onAddLog('تحديث صورة الغرفة من المعرض');
      onToast('تم تحديث صورة الغرفة بنجاح');
    } catch {
      onToast('تعذر تحميل صورة الغرفة');
    }
  };

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  const mySeatNumber = Number(
    Object.entries(roomState.seatOccupants).find(([, occ]) => occ.name === profile.name)?.[0] ?? 0
  );

  const visibleMessages = messages.filter((m) => {
    if (chatTab === 'all') return true;
    if (chatTab === 'chat') return m.kind === 'chat' || m.kind === 'join';
    return m.kind === 'gift' || m.kind === 'system';
  });

  const handleSendMessage = () => {
    const trimmed = inputText.trim();
    if (!trimmed) return;
    if (!roomState.textChatEnabled) {
      onToast('الدردشة الكتابية مغلقة حاليًا من إعدادات الغرفة');
      return;
    }
    setMessages((prev) => [
      ...prev,
      {
        id: `m-${Date.now()}`,
        sender: profile.name,
        senderAvatar: profile.avatar,
        kind: 'chat',
        text: trimmed,
        vipTier: profile.vipTier,
        wealthLevel: profile.wealthLevel,
      },
    ]);
    setInputText('');
  };

  const handleTakeSeat = (seat: number) => {
    if (roomState.lockedSeats.includes(seat)) {
      onToast('هذا الميكروفون مقفل حاليًا');
      setSelectedSeat(null);
      return;
    }
    const nextOcc = { ...roomState.seatOccupants };
    if (mySeatNumber > 0) delete nextOcc[mySeatNumber];
    nextOcc[seat] = { name: profile.name, avatar: profile.avatar, muted: myMuted };
    onUpdateRoom({ seatOccupants: nextOcc });
    onAddLog(`الانتقال إلى مقعد الميكروفون رقم ${seat}`);
    setSelectedSeat(null);
    onToast(`أنت الآن على الميكروفون ${seat}`);
  };

  const handleToggleSeatLock = (seat: number) => {
    const isLocked = roomState.lockedSeats.includes(seat);
    const nextLocked = isLocked
      ? roomState.lockedSeats.filter((s) => s !== seat)
      : [...roomState.lockedSeats, seat];
    onUpdateRoom({ lockedSeats: nextLocked });
    onAddLog(isLocked ? `فتح قفل الميكروفون رقم ${seat}` : `قفل الميكروفون رقم ${seat}`);
    setSelectedSeat(null);
    onToast(isLocked ? 'تم فتح الميكروفون' : 'تم قفل الميكروفون');
  };

  const handleConfirmLayout = () => {
    if (!pendingLayout) return;
    const nextOcc: RoomSettingsState['seatOccupants'] = {};
    if (roomState.seatOccupants[1]) nextOcc[1] = roomState.seatOccupants[1];
    onUpdateRoom({ micLayout: pendingLayout, seatOccupants: nextOcc });
    onAddLog(`ضبط عدد مواقف الميكروفون على ${pendingLayout}`);
    setPendingLayout(null);
    setShowMicLayoutSheet(false);
    onToast(`تم تغيير وضع المايك إلى ${pendingLayout} Mic`);
  };

  const handleSelectAppearance = (appearance: MicAppearance) => {
    onUpdateRoom({ micAppearance: appearance });
    onAddLog(
      `تغيير مظهر الميكروفون إلى ${appearance === 'sofa' ? 'أريكة' : appearance === 'mic' ? 'مايك ذهبي' : 'تاج'}`
    );
    setShowMicAppearanceSheet(false);
    onToast('تم تحديث مظهر الميكروفونات');
  };

  const handleSavePin = () => {
    if (pinDraft.length === 4) {
      onUpdateRoom({ isLocked: true, lockPin: pinDraft });
      onAddLog('قفل الغرفة بكلمة مرور');
      setShowLockModal(false);
      onToast('تم قفل الغرفة بنجاح');
    } else {
      onUpdateRoom({ isLocked: false, lockPin: '' });
      onAddLog('فتح الغرفة للجميع');
      setShowLockModal(false);
      onToast('تم فتح قفل الغرفة');
    }
  };

  const handleGiftClick = (gift: typeof GIFTS_CATALOG[number]) => {
    const ok = onSendGift(gift.id, gift.name, gift.price);
    if (!ok) return;
    setMessages((prev) => [
      ...prev,
      {
        id: `g-${Date.now()}`,
        sender: profile.name,
        senderAvatar: profile.avatar,
        kind: 'gift',
        text: `أرسل ${gift.name} إلى الغرفة (${gift.price} كونز)`,
        giftId: gift.id,
        wealthLevel: profile.wealthLevel,
      },
    ]);
    if (roomState.giftEffects) {
      setFloatingGift({ id: gift.id, name: gift.name });
      window.setTimeout(() => setFloatingGift(null), 2400);
    }
    setShowGiftTray(false);
  };

  const handleTriggerReaction = (kind: string) => {
    const targetSeat = mySeatNumber || 1;
    const occ = roomState.seatOccupants[targetSeat];
    if (occ) {
      const nextOcc = { ...roomState.seatOccupants, [targetSeat]: { ...occ, reaction: kind } };
      onUpdateRoom({ seatOccupants: nextOcc });
      window.setTimeout(() => {
        onUpdateRoom({
          seatOccupants: {
            ...nextOcc,
            [targetSeat]: { ...occ, reaction: undefined },
          },
        });
      }, 2200);
    }
    setShowReactionTray(false);
  };

  const seatsCount = roomState.micLayout;
  const gridColsClass =
    seatsCount <= 5
      ? 'grid-cols-5'
      : seatsCount <= 10
      ? 'grid-cols-5'
      : seatsCount <= 15
      ? 'grid-cols-5'
      : seatsCount <= 20
      ? 'grid-cols-5'
      : 'grid-cols-6';

  return (
    <div className="relative min-h-screen w-full overflow-hidden flex flex-col bg-[#140729]">
      <input
        ref={roomCoverInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleRoomCoverFile}
      />
      {/* Theater Stage Backdrop */}
      <div className="fixed inset-0 -z-10 pointer-events-none">
        <RoyalImage
          src={APP_IMAGES.voiceRoomStage}
          alt="مسرح الغرفة الصوتية البنفسجي"
          className="w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#1A0836]/75 via-[#1C0838]/35 to-[#0D051C]/92" />
      </div>

      {/* Floating Gift Burst */}
      {floatingGift && (
        <div className="fixed inset-0 z-50 pointer-events-none flex items-center justify-center">
          <div className="animate-gift-rise flex flex-col items-center gap-2 px-6 py-4 rounded-3xl bg-black/50 backdrop-blur-md border border-[#FFD700]/60 shadow-[0_0_40px_rgba(255,215,0,0.45)]">
            <GiftVectorIcon giftId={floatingGift.id} className="w-20 h-20" />
            <span className="text-lg font-extrabold gold-gradient-text">{floatingGift.name}</span>
          </div>
        </div>
      )}

      {/* Room Top Bar */}
      <header className="relative z-20 max-w-4xl w-full mx-auto px-4 pt-4 pb-2 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <AvatarCircle
            src={roomState.roomCover || APP_IMAGES.roomFriends}
            alt={roomState.roomName}
            sizeClass="w-10 h-10"
            ringClass="border border-[#FFD700]/75"
          />
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h1 className="text-sm sm:text-base font-extrabold text-white truncate">
                {roomState.roomName}
              </h1>
              {roomState.isLocked && <Lock className="w-3.5 h-3.5 text-[#FFD700] shrink-0" />}
            </div>
            <p className="text-[11px] text-purple-200/85 tabular-nums whitespace-nowrap">
              {roomState.roomTag} · ID:{profile.accountId || '—'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/40 border border-white/15 text-xs font-bold text-white tabular-nums">
            <Trophy className="w-3.5 h-3.5 text-amber-300" />
            <span>0</span>
          </span>
          <button
            type="button"
            onClick={() => setShowShareSheet(true)}
            aria-label="مشاركة الغرفة"
            className="w-9 h-9 rounded-full bg-black/40 hover:bg-black/60 flex items-center justify-center text-white cursor-pointer"
          >
            <Share2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onExit}
            aria-label="مغادرة الغرفة"
            className="w-9 h-9 rounded-full bg-black/45 hover:bg-rose-600/80 flex items-center justify-center text-white cursor-pointer"
          >
            <Power className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Active PK Banner if Enabled */}
      {roomState.pkMode && (
        <div className="relative z-10 max-w-md w-full mx-auto px-4 my-1">
          <div className="rounded-xl bg-gradient-to-r from-rose-700/85 via-purple-900/90 to-blue-700/85 border border-[#FFD700]/50 px-4 py-1.5 flex items-center justify-between text-xs font-extrabold text-white shadow-lg">
            <span>الفريق الأحمر: 0</span>
            <span className="gold-gradient-text font-luxury-serif">{roomState.pkMode}</span>
            <span>الفريق الأزرق: 0</span>
          </div>
        </div>
      )}

      {/* Mic Seat Grid */}
      <div className="relative z-10 max-w-2xl w-full mx-auto px-3 sm:px-6 pt-3 pb-4">
        <div className={`grid ${gridColsClass} gap-x-2 gap-y-3 sm:gap-y-4 place-items-center`}>
          {Array.from({ length: seatsCount }, (_, idx) => {
            const seatNum = idx + 1;
            const occ = roomState.seatOccupants[seatNum];
            const isLocked = roomState.lockedSeats.includes(seatNum);
            const isCompact = seatsCount >= 24;
            return (
              <button
                key={seatNum}
                type="button"
                onClick={() => setSelectedSeat(seatNum)}
                className="group relative flex flex-col items-center gap-1 focus:outline-none cursor-pointer"
              >
                <div
                  className={`relative rounded-full flex items-center justify-center transition-all ${
                    isCompact ? 'w-11 h-11 sm:w-13 sm:h-13' : 'w-13 h-13 sm:w-16 sm:h-16'
                  } ${
                    occ
                      ? 'ring-2 ring-[#FFD700] shadow-[0_0_16px_rgba(255,215,0,0.45)]'
                      : isLocked
                      ? 'bg-[#2B1554]/80 border border-rose-300/40 text-rose-200'
                      : 'bg-[#2B1459]/75 hover:bg-[#3B1C78]/85 border border-purple-300/35 text-purple-200/85'
                  }`}
                >
                  {occ ? (
                    <>
                      <AvatarCircle
                        src={occ.avatar}
                        alt={occ.name}
                        sizeClass="w-full h-full"
                        ringClass="border-0"
                      />
                      {occ.muted && (
                        <span className="absolute -bottom-0.5 -left-0.5 w-4 h-4 rounded-full bg-rose-600 flex items-center justify-center text-white">
                          <MicOff className="w-2.5 h-2.5" />
                        </span>
                      )}
                      {occ.reaction && (
                        <div className="absolute -top-2 left-1/2 -translate-x-1/2 animate-bounce">
                          <ReactionVectorIcon kind={occ.reaction} className="w-7 h-7" />
                        </div>
                      )}
                    </>
                  ) : isLocked ? (
                    <Lock className="w-4 h-4 sm:w-5 sm:h-5" />
                  ) : (
                    <MicSeatIcon variant={roomState.micAppearance} className="w-5 h-5 sm:w-6 sm:h-6" />
                  )}
                </div>
                <span className="text-[11px] font-semibold text-white/85 tabular-nums truncate max-w-[60px]">
                  {occ ? occ.name : seatNum}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Live Chat Feed & Side Widget */}
      <div className="relative z-10 flex-1 flex flex-col max-w-2xl w-full mx-auto px-4 pb-2 min-h-[210px]">
        <div className="flex items-center gap-5 mb-2 text-xs sm:text-sm font-bold">
          {[
            { id: 'all' as const, label: 'الجميع' },
            { id: 'chat' as const, label: 'الدردشة' },
            { id: 'gifts' as const, label: 'هدايا' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setChatTab(t.id)}
              className={`cursor-pointer pb-1 transition-colors ${
                chatTab === t.id
                  ? 'text-white border-b-2 border-purple-300'
                  : 'text-white/50 hover:text-white/80'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex-1 max-h-56 overflow-y-auto royal-scroll space-y-2 pr-1">
          {visibleMessages.map((msg) => (
            <div key={msg.id} className="flex items-start">
              {msg.kind === 'system' ? (
                <div className="rounded-xl bg-[#2A1454]/85 border border-purple-300/20 px-3 py-2 text-xs sm:text-sm text-purple-100 leading-relaxed max-w-[92%]">
                  <span className="font-bold text-amber-300 ml-1">إشعار:</span>
                  {msg.text}
                </div>
              ) : msg.kind === 'gift' ? (
                <div className="rounded-2xl bg-gradient-to-l from-amber-900/80 via-[#38133D]/85 to-purple-950/80 border border-[#FFD700]/50 px-3 py-2 text-xs sm:text-sm text-amber-100 flex items-center gap-2.5 max-w-[95%] shadow-lg">
                  <AvatarCircle
                    src={msg.senderAvatar || profile.avatar}
                    alt={msg.sender}
                    sizeClass="w-8 h-8"
                    ringClass="border border-[#FFD700]/80"
                  />
                  <div className="min-w-0 flex-1">
                    <span className="font-extrabold text-[#FFE066] ml-1.5">{msg.sender}</span>
                    <span className="text-amber-50">{msg.text}</span>
                  </div>
                  {msg.giftId && <GiftVectorIcon giftId={msg.giftId} className="w-7 h-7 shrink-0" />}
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => openSenderMiniProfile(msg.sender)}
                  className="text-right rounded-2xl bg-black/50 hover:bg-black/65 backdrop-blur-md border border-white/12 px-3 py-2 text-xs sm:text-sm text-white flex items-start gap-2.5 max-w-[94%] shadow-md cursor-pointer transition-colors"
                >
                  <AvatarCircle
                    src={msg.senderAvatar || APP_IMAGES.roomFriends}
                    alt={msg.sender}
                    sizeClass="w-8 h-8 mt-0.5"
                    ringClass={
                      msg.kind === 'join'
                        ? 'border border-purple-300/75'
                        : 'border border-[#FFD700]/60'
                    }
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5 mb-0.5">
                      <span className="font-extrabold text-[#FFE066]">{msg.sender}</span>
                      {msg.vipTier && (
                        <VipMiniBadge tier={msg.vipTier} className="scale-75 origin-right -ml-2" />
                      )}
                      {msg.wealthLevel && (
                        <WealthMiniBadge level={msg.wealthLevel} className="scale-80 origin-right" />
                      )}
                    </div>
                    <p className={`leading-snug ${msg.kind === 'join' ? 'text-purple-200/90 font-semibold' : 'text-white/95'}`}>
                      {msg.text}
                    </p>
                  </div>
                </button>
              )}
            </div>
          ))}
          <div ref={chatEndRef} />
        </div>
      </div>

      {/* Bottom Controls Bar */}
      <div className="relative z-20 max-w-2xl w-full mx-auto px-4 pb-5 pt-2">
        <div className="flex items-center gap-2">
          <div className="flex-1 h-11 rounded-full bg-black/45 backdrop-blur-md border border-white/15 flex items-center px-3 gap-2">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
              placeholder="فلنقل مرحبا..."
              className="flex-1 bg-transparent text-sm text-white placeholder:text-white/50 focus:outline-none min-w-0"
            />
            <button
              type="button"
              onClick={handleSendMessage}
              aria-label="إرسال"
              className="w-8 h-8 rounded-full bg-purple-600 hover:bg-purple-500 flex items-center justify-center text-white cursor-pointer shrink-0"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setMyMuted((m) => !m);
              onToast(!myMuted ? 'تم كتم الميكروفون' : 'تم تشغيل الميكروفون');
            }}
            aria-label="التحكم بالمايك"
            className={`w-11 h-11 rounded-full flex items-center justify-center border cursor-pointer shrink-0 ${
              myMuted
                ? 'bg-rose-600/80 border-rose-300/60 text-white'
                : 'bg-black/45 border-white/20 text-white hover:bg-black/65'
            }`}
          >
            {myMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </button>

          <button
            type="button"
            onClick={() => setShowReactionTray(true)}
            aria-label="تفاعلات"
            className="w-11 h-11 rounded-full bg-black/45 hover:bg-black/65 border border-white/20 flex items-center justify-center text-white cursor-pointer shrink-0"
          >
            <Smile className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={() => setShowGiftTray(true)}
            aria-label="إرسال هدية"
            className="w-11 h-11 rounded-full bg-gradient-to-br from-[#F59E0B] via-[#D97706] to-[#92400E] border border-[#FEF08A]/70 flex items-center justify-center text-white shadow-[0_0_16px_rgba(245,158,11,0.5)] cursor-pointer shrink-0"
          >
            <Gift className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={() => setShowToolsDrawer(true)}
            aria-label="إعدادات الغرفة"
            className="w-11 h-11 rounded-full bg-black/45 hover:bg-black/65 border border-white/20 flex items-center justify-center text-white cursor-pointer shrink-0"
          >
            <LayoutGrid className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Seat Action Sheet */}
      {selectedSeat !== null && (
        <div
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-end justify-center"
          onClick={() => setSelectedSeat(null)}
        >
          <div
            className="w-full max-w-md rounded-t-3xl bg-white text-slate-900 overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => handleTakeSeat(selectedSeat)}
              className="w-full py-4 text-base font-bold border-b border-slate-200 hover:bg-slate-50 cursor-pointer"
            >
              احصل على هذا الميكروفون ({selectedSeat})
            </button>
            <button
              type="button"
              onClick={() => handleToggleSeatLock(selectedSeat)}
              className="w-full py-4 text-base font-bold border-b border-slate-200 hover:bg-slate-50 cursor-pointer"
            >
              {roomState.lockedSeats.includes(selectedSeat) ? 'فتح الميكروفون' : 'قفل الميكروفون'}
            </button>
            <button
              type="button"
              onClick={() => handleTakeSeat(selectedSeat)}
              className="w-full py-4 text-base font-bold border-b-4 border-slate-100 hover:bg-slate-50 cursor-pointer"
            >
              انتقل إلى هنا
            </button>
            <button
              type="button"
              onClick={() => setSelectedSeat(null)}
              className="w-full py-4 text-base font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              إلغاء
            </button>
          </div>
        </div>
      )}

      {/* Room Tools Drawer */}
      {showToolsDrawer && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end justify-center"
          onClick={() => setShowToolsDrawer(false)}
        >
          <div
            className="w-full max-w-lg rounded-t-3xl bg-[#1A1033] border-t border-purple-300/25 p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-base font-extrabold text-white mb-4">اعدادات الغرفة</h2>
            <div className="grid grid-cols-4 gap-3 mb-5">
              {[
                {
                  label: 'دردشة كتابي',
                  icon: <MessageSquare className="w-5 h-5" />,
                  active: roomState.textChatEnabled,
                  onClick: () => {
                    onUpdateRoom({ textChatEnabled: !roomState.textChatEnabled });
                    onToast(!roomState.textChatEnabled ? 'تم تفعيل الدردشة الكتابية' : 'تم إيقاف الدردشة الكتابية');
                  },
                },
                {
                  label: roomState.isLocked ? 'فتح الغرفة' : 'قفل الغرفة',
                  icon: roomState.isLocked ? <Unlock className="w-5 h-5" /> : <Lock className="w-5 h-5" />,
                  active: roomState.isLocked,
                  onClick: () => {
                    setShowToolsDrawer(false);
                    setShowLockModal(true);
                  },
                },
                {
                  label: 'وضع المايك',
                  icon: <LayoutGrid className="w-5 h-5" />,
                  active: false,
                  onClick: () => {
                    setShowToolsDrawer(false);
                    setShowMicLayoutSheet(true);
                  },
                },
                {
                  label: 'مظهر المايك',
                  icon: <Crown className="w-5 h-5" />,
                  active: false,
                  onClick: () => {
                    setShowToolsDrawer(false);
                    setShowMicAppearanceSheet(true);
                  },
                },
                {
                  label: 'PK',
                  icon: <Swords className="w-5 h-5 text-rose-400" />,
                  active: !!roomState.pkMode,
                  onClick: () => {
                    setShowToolsDrawer(false);
                    setShowPkSheet(true);
                  },
                },
                {
                  label: 'إعدادات الغرفة',
                  icon: <Sliders className="w-5 h-5" />,
                  active: false,
                  onClick: () => {
                    setShowToolsDrawer(false);
                    setRoomSubPage('menu');
                  },
                },
              ].map((tool) => (
                <button
                  key={tool.label}
                  type="button"
                  onClick={tool.onClick}
                  className="flex flex-col items-center gap-2 p-2 rounded-2xl hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <div
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center border ${
                      tool.active
                        ? 'bg-purple-600 border-purple-300 text-white'
                        : 'bg-white/10 border-white/10 text-purple-100'
                    }`}
                  >
                    {tool.icon}
                  </div>
                  <span className="text-[11px] font-semibold text-white/90 text-center leading-tight">
                    {tool.label}
                  </span>
                </button>
              ))}
            </div>

            <h3 className="text-sm font-bold text-purple-200/85 mb-3">كويك سويتش</h3>
            <div className="grid grid-cols-4 gap-3">
              {[
                {
                  label: 'تأثير الهدية',
                  icon: <Gift className="w-5 h-5" />,
                  active: roomState.giftEffects,
                  onClick: () => onUpdateRoom({ giftEffects: !roomState.giftEffects }),
                },
                {
                  label: 'تشغيل الموسيقى',
                  icon: <Music className="w-5 h-5" />,
                  active: false,
                  onClick: () => {
                    setShowToolsDrawer(false);
                    setShowMusicSheet(true);
                  },
                },
                {
                  label: 'صوت الهدايا',
                  icon: roomState.giftSounds ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />,
                  active: roomState.giftSounds,
                  onClick: () => onUpdateRoom({ giftSounds: !roomState.giftSounds }),
                },
                {
                  label: 'شاشة عائمة',
                  icon: <ShieldCheck className="w-5 h-5" />,
                  active: roomState.publicScreenFloating,
                  onClick: () => onUpdateRoom({ publicScreenFloating: !roomState.publicScreenFloating }),
                },
              ].map((sw) => (
                <button
                  key={sw.label}
                  type="button"
                  onClick={sw.onClick}
                  className="flex flex-col items-center gap-2 p-2 rounded-2xl hover:bg-white/10 cursor-pointer"
                >
                  <div
                    className={`w-11 h-11 rounded-full flex items-center justify-center border ${
                      sw.active
                        ? 'bg-purple-600/80 border-purple-300 text-white'
                        : 'bg-white/10 border-white/10 text-white/60'
                    }`}
                  >
                    {sw.icon}
                  </div>
                  <span className="text-[11px] font-medium text-white/85 text-center leading-tight">
                    {sw.label}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Mic Layout Selector Sheet */}
      {showMicLayoutSheet && (
        <div
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-end justify-center"
          onClick={() => setShowMicLayoutSheet(false)}
        >
          <div
            className="w-full max-w-lg rounded-t-3xl bg-[#191130] border-t border-purple-300/25 p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-base font-extrabold text-white mb-4">وضع المايك</h2>
            <div className="grid grid-cols-4 gap-2.5">
              {MIC_LAYOUTS.map((cnt) => (
                <button
                  key={cnt}
                  type="button"
                  onClick={() => setPendingLayout(cnt)}
                  className={`h-12 rounded-xl text-sm font-bold border transition-colors cursor-pointer tabular-nums ${
                    roomState.micLayout === cnt
                      ? 'bg-purple-600 border-purple-300 text-white'
                      : 'bg-white/10 border-white/10 text-white/85 hover:bg-white/15'
                  }`}
                >
                  {cnt} Mic
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Confirm Layout Switch Modal */}
      {pendingLayout && (
        <div className="fixed inset-0 z-[60] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-xs rounded-3xl bg-white text-slate-900 p-6 text-center shadow-2xl">
            <h3 className="text-lg font-extrabold mb-2">تذكير</h3>
            <p className="text-sm text-slate-600 mb-6 leading-relaxed">
              سيتم إخراج جميع المستخدمين في الغرفة من الميكروفون. هل أنت متأكد من تبديل عدد مقاعد الميكروفون إلى {pendingLayout}؟
            </p>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setPendingLayout(null)}
                className="h-11 rounded-full bg-slate-100 text-slate-700 font-bold text-sm cursor-pointer hover:bg-slate-200"
              >
                إلغاء
              </button>
              <button
                type="button"
                onClick={handleConfirmLayout}
                className="h-11 rounded-full bg-gradient-to-r from-[#7C3AED] to-[#9333EA] text-white font-bold text-sm cursor-pointer hover:brightness-110"
              >
                تحقق
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mic Appearance Sheet */}
      {showMicAppearanceSheet && (
        <div
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-end justify-center"
          onClick={() => setShowMicAppearanceSheet(false)}
        >
          <div
            className="w-full max-w-lg rounded-t-3xl bg-[#191130] border-t border-purple-300/25 p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-base font-extrabold text-white mb-5">مظهر الميكروفون</h2>
            <div className="grid grid-cols-3 gap-4 pb-3">
              {[
                { id: 'sofa' as const, label: 'أريكة ملكية', icon: <Armchair className="w-7 h-7" /> },
                { id: 'mic' as const, label: 'مايك ذهبي', icon: <Mic className="w-7 h-7 text-amber-300" /> },
                { id: 'crown' as const, label: 'تاج VIP', icon: <Crown className="w-7 h-7 text-purple-300" /> },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleSelectAppearance(opt.id)}
                  className={`py-4 rounded-2xl border flex flex-col items-center gap-2 cursor-pointer transition-colors ${
                    roomState.micAppearance === opt.id
                      ? 'bg-purple-600/40 border-[#FFD700] text-white'
                      : 'bg-white/5 border-white/15 text-white/80 hover:bg-white/10'
                  }`}
                >
                  {opt.icon}
                  <span className="text-xs font-bold">{opt.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* PK Mode Sheet */}
      {showPkSheet && (
        <div
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-end justify-center"
          onClick={() => setShowPkSheet(false)}
        >
          <div
            className="w-full max-w-lg rounded-t-3xl bg-[#191130] border-t border-purple-300/25 p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-base font-extrabold text-white mb-1">اختر وضع PK</h2>
            <p className="text-xs text-white/60 mb-4">سيتم تحديد الفائز بناءً على قيمة الهدايا خلال الجولة</p>
            <div className="grid grid-cols-2 gap-3 mb-4">
              {PK_MODES.map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => {
                    onUpdateRoom({ pkMode: mode });
                    setShowPkSheet(false);
                    onToast(`تم تفعيل وضع ${mode}`);
                  }}
                  className={`h-12 rounded-xl font-extrabold text-sm border cursor-pointer ${
                    roomState.pkMode === mode
                      ? 'bg-rose-600 border-amber-300 text-white'
                      : 'bg-white/10 border-white/15 text-white hover:bg-white/15'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
            {roomState.pkMode && (
              <button
                type="button"
                onClick={() => {
                  onUpdateRoom({ pkMode: null });
                  setShowPkSheet(false);
                  onToast('تم إنهاء وضع PK');
                }}
                className="w-full h-11 rounded-full bg-white/10 hover:bg-white/15 text-sm font-bold text-white cursor-pointer"
              >
                إيقاف PK
              </button>
            )}
          </div>
        </div>
      )}

      {/* Room Lock PIN Modal */}
      {showLockModal && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowLockModal(false)}
        >
          <div
            className="w-full max-w-xs rounded-3xl bg-[#1C1238] border border-purple-300/35 p-6 shadow-2xl text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-extrabold text-white mb-2">قفل الغرفة</h3>
            <p className="text-xs text-purple-200/80 mb-5">تعيين كلمة مرور (4 أرقام) لغرفتك</p>
            <input
              type="text"
              inputMode="numeric"
              maxLength={4}
              value={pinDraft}
              onChange={(e) => setPinDraft(e.target.value.replace(/\D/g, '').slice(0, 4))}
              placeholder="••••"
              className="w-full h-13 rounded-xl bg-black/45 border border-purple-400/50 text-center text-2xl font-extrabold tracking-[0.5em] text-white mb-5 focus:outline-none focus:border-[#FFD700] tabular-nums"
            />
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setShowLockModal(false)}
                className="h-11 rounded-full bg-white/10 text-white text-sm font-bold cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="button"
                onClick={handleSavePin}
                className="h-11 rounded-full bg-gradient-to-r from-[#7C3AED] to-[#9333EA] text-white text-sm font-bold cursor-pointer"
              >
                تحقق
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Gift Tray */}
      {showGiftTray && (
        <div
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-end justify-center"
          onClick={() => setShowGiftTray(false)}
        >
          <div
            className="w-full max-w-lg rounded-t-3xl bg-[#160E2A] border-t border-[#FFD700]/40 p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-extrabold text-white">صندوق الهدايا الملكية</h2>
              <span className="text-sm font-extrabold text-amber-300 tabular-nums">
                {coins.toLocaleString('en-US')} كونز
              </span>
            </div>
            <div className="grid grid-cols-4 gap-3">
              {GIFTS_CATALOG.map((gift) => (
                <button
                  key={gift.id}
                  type="button"
                  onClick={() => handleGiftClick(gift)}
                  className="rounded-2xl bg-white/[0.06] hover:bg-purple-600/30 border border-white/10 hover:border-[#FFD700]/60 p-2.5 flex flex-col items-center gap-1.5 transition-all cursor-pointer"
                >
                  <GiftVectorIcon giftId={gift.id} className="w-10 h-10" />
                  <span className="text-[11px] font-bold text-white truncate w-full text-center">
                    {gift.name}
                  </span>
                  <span className="text-[10px] font-bold text-amber-300 tabular-nums">
                    {gift.price}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Reactions Picker (No Emojis!) */}
      {showReactionTray && (
        <div
          className="fixed inset-0 z-50 bg-black/55 flex items-end justify-center"
          onClick={() => setShowReactionTray(false)}
        >
          <div
            className="w-full max-w-lg rounded-t-3xl bg-[#1A1033] border-t border-purple-300/25 p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-sm font-bold text-white mb-4">تفاعلات فورية على المايك</h3>
            <div className="grid grid-cols-6 gap-3 place-items-center">
              {REACTIONS.map((kind) => (
                <button
                  key={kind}
                  type="button"
                  onClick={() => handleTriggerReaction(kind)}
                  className="p-2 rounded-2xl hover:bg-white/10 transition-transform hover:scale-110 cursor-pointer"
                >
                  <ReactionVectorIcon kind={kind} className="w-11 h-11" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Music Sheet */}
      {showMusicSheet && (
        <div
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowMusicSheet(false)}
        >
          <div
            className="w-full max-w-sm rounded-3xl bg-[#121126] border border-white/15 p-6 text-center shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <Music className="w-12 h-12 text-purple-300 mx-auto mb-3" />
            <h3 className="text-lg font-extrabold text-white mb-1">الموسيقى</h3>
            <p className="text-sm text-white/55 mb-6">لا توجد بيانات صوتية مضافة حاليًا</p>
            <button
              type="button"
              onClick={() => {
                setShowMusicSheet(false);
                onToast('سيتم تفعيل مكتبة الموسيقى عند رفع الملفات');
              }}
              className="w-full h-11 rounded-full bg-gradient-to-r from-[#7C3AED] to-[#9333EA] text-white text-sm font-bold cursor-pointer"
            >
              إضافة موسيقى
            </button>
          </div>
        </div>
      )}

      {/* Share Sheet */}
      {showShareSheet && (
        <div
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowShareSheet(false)}
        >
          <div
            className="w-full max-w-xs rounded-3xl bg-white text-slate-900 p-6 text-center shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-base font-extrabold mb-4">مشاركة مع</h3>
            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => {
                  setShowShareSheet(false);
                  onToast('تم إرسال دعوة الغرفة إلى أصدقائك');
                }}
                className="flex flex-col items-center gap-2 p-3 rounded-2xl hover:bg-slate-100 cursor-pointer"
              >
                <div className="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center text-amber-600">
                  <Share2 className="w-6 h-6" />
                </div>
                <span className="text-sm font-bold">أصدقائي</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(`لمتنا — غرفة ${roomState.roomName} ID:${profile.accountId || ''}`);
                  setShowShareSheet(false);
                  onToast('تم نسخ رابط الغرفة');
                }}
                className="flex flex-col items-center gap-2 p-3 rounded-2xl hover:bg-slate-100 cursor-pointer"
              >
                <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-700">
                  <LayoutGrid className="w-6 h-6" />
                </div>
                <span className="text-sm font-bold">آخرون</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Room Settings Sub-Pages */}
      {roomSubPage && (
        <div className="fixed inset-0 z-50 bg-[#0A0A1A] flex flex-col">
          <header className="max-w-2xl w-full mx-auto px-4 h-16 flex items-center justify-between border-b border-white/10">
            <button
              type="button"
              onClick={() => setRoomSubPage(roomSubPage === 'menu' ? null : 'menu')}
              className="w-11 h-11 rounded-full hover:bg-white/10 flex items-center justify-center text-white cursor-pointer"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
            <h2 className="text-lg font-extrabold text-white">
              {roomSubPage === 'menu'
                ? 'اعدادات الغرفة'
                : roomSubPage === 'name'
                ? 'اسم الغرفة'
                : roomSubPage === 'topic'
                ? 'موضوع الغرفة'
                : roomSubPage === 'admins'
                ? 'الإدارة'
                : roomSubPage === 'logs'
                ? 'سجل عمليات الغرفة'
                : 'المستخدمون المحظورون'}
            </h2>
            <button
              type="button"
              onClick={() => setRoomSubPage(null)}
              className="w-11 h-11 rounded-full hover:bg-white/10 flex items-center justify-center text-white/70 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </header>

          <div className="flex-1 overflow-y-auto max-w-2xl w-full mx-auto px-4 py-6">
            {roomSubPage === 'menu' && (
              <div className="divide-y divide-white/[0.08]">
                <button
                  type="button"
                  onClick={() => roomCoverInputRef.current?.click()}
                  className="w-full py-4 flex items-center justify-between gap-4 hover:bg-white/[0.03] cursor-pointer"
                >
                  <span className="text-base font-semibold text-white">الصورة للغرفة</span>
                  <div className="flex items-center gap-2.5 text-white/60 text-sm">
                    <AvatarCircle
                      src={roomState.roomCover || APP_IMAGES.roomFriends}
                      alt={roomState.roomName}
                      sizeClass="w-9 h-9"
                      ringClass="border border-[#FFD700]/50"
                    />
                    <span className="text-xs text-[#FDE68A]/85 hidden sm:inline">تغيير من المعرض</span>
                    <Camera className="w-4 h-4 text-[#FFD700]" />
                    <ChevronLeft className="w-4 h-4" />
                  </div>
                </button>
                {[
                  { label: 'اسم الغرفة', val: roomState.roomName, action: () => setRoomSubPage('name') },
                  { label: 'العلامات / الوسم', val: roomState.roomTag, action: () => onUpdateRoom({ roomTag: roomState.roomTag === 'Party' ? 'Chat' : 'Party' }) },
                  { label: 'الموضوع', val: roomState.roomTopic, action: () => setRoomSubPage('topic') },
                  { label: 'الإدارة', val: `${roomState.admins.length}`, action: () => setRoomSubPage('admins') },
                  { label: 'سجل عمليات الغرفة', val: '', action: () => setRoomSubPage('logs') },
                  { label: 'المستخدمون المحظورون في الغرفة', val: `${roomState.bannedUsers.length}`, action: () => setRoomSubPage('banned') },
                ].map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={item.action}
                    className="w-full py-4 flex items-center justify-between gap-4 hover:bg-white/[0.03] cursor-pointer"
                  >
                    <span className="text-base font-semibold text-white">{item.label}</span>
                    <div className="flex items-center gap-2 text-white/60 text-sm">
                      <span className="truncate max-w-[140px]">{item.val}</span>
                      <ChevronLeft className="w-4 h-4" />
                    </div>
                  </button>
                ))}
                <div className="py-4 flex items-center justify-between">
                  <span className="text-base font-semibold text-white">تأثير هدية الغرفة</span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={roomState.giftEffects}
                    onClick={() => onUpdateRoom({ giftEffects: !roomState.giftEffects })}
                    className={`relative w-12 h-7 rounded-full transition-colors cursor-pointer ${
                      roomState.giftEffects ? 'bg-[#9333EA]' : 'bg-white/20'
                    }`}
                  >
                    <span className={`absolute top-1 w-5 h-5 rounded-full bg-white ${roomState.giftEffects ? 'left-1' : 'right-1'}`} />
                  </button>
                </div>
              </div>
            )}

            {roomSubPage === 'name' && (
              <div className="space-y-4">
                <input
                  type="text"
                  maxLength={32}
                  value={nameDraft}
                  onChange={(e) => setNameDraft(e.target.value)}
                  className="w-full h-12 rounded-xl bg-white/10 border border-white/15 px-4 text-white focus:outline-none focus:border-purple-400"
                />
                <p className="text-xs text-white/50">لا يزيد عن 32 حرفًا</p>
                <button
                  type="button"
                  onClick={() => {
                    if (nameDraft.trim()) {
                      onUpdateRoom({ roomName: nameDraft.trim() });
                      onAddLog(`تعديل اسم الغرفة إلى ${nameDraft.trim()}`);
                      setRoomSubPage('menu');
                      onToast('تم حفظ اسم الغرفة');
                    }
                  }}
                  className="w-full h-12 rounded-full bg-gradient-to-r from-[#7C3AED] to-[#9333EA] font-bold text-white cursor-pointer"
                >
                  حفظ
                </button>
              </div>
            )}

            {roomSubPage === 'topic' && (
              <div className="space-y-4">
                <input
                  type="text"
                  maxLength={15}
                  value={topicDraft}
                  onChange={(e) => setTopicDraft(e.target.value)}
                  placeholder="يرجى تعيين موضوع الغرفة"
                  className="w-full h-12 rounded-xl bg-white/10 border border-white/15 px-4 text-white focus:outline-none focus:border-purple-400"
                />
                <textarea
                  rows={4}
                  maxLength={300}
                  value={topicDescDraft}
                  onChange={(e) => setTopicDescDraft(e.target.value)}
                  placeholder="يرجى ملء وصف الموضوع"
                  className="w-full rounded-xl bg-white/10 border border-white/15 p-4 text-white focus:outline-none focus:border-purple-400"
                />
                <button
                  type="button"
                  onClick={() => {
                    onUpdateRoom({ roomTopic: topicDraft.trim(), roomTopicDesc: topicDescDraft.trim() });
                    onAddLog('تحديث موضوع الغرفة');
                    setRoomSubPage('menu');
                    onToast('تم حفظ الموضوع');
                  }}
                  className="w-full h-12 rounded-full bg-gradient-to-r from-[#7C3AED] to-[#9333EA] font-bold text-white cursor-pointer"
                >
                  حفظ
                </button>
              </div>
            )}

            {roomSubPage === 'admins' && (
              <div className="space-y-3">
                {roomState.admins.map((adm) => (
                  <div key={adm.id} className="rounded-2xl bg-white/[0.05] p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <AvatarCircle alt={adm.name} initials={adm.initials} hue={adm.hue} sizeClass="w-12 h-12" />
                      <div>
                        <p className="font-bold text-white">{adm.name}</p>
                        <p className="text-xs text-white/55 tabular-nums">ID:{adm.id} · {adm.role}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onToast(`تم تعديل صلاحيات ${adm.name}`)}
                      className="px-4 py-1.5 rounded-full bg-purple-600 text-xs font-bold text-white cursor-pointer"
                    >
                      تحرير
                    </button>
                  </div>
                ))}
              </div>
            )}

            {roomSubPage === 'logs' && (
              <div className="space-y-3">
                {roomState.logs.map((log) => (
                  <div key={log.id} className="rounded-2xl bg-white/[0.05] p-4 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <History className="w-5 h-5 text-purple-300 shrink-0" />
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-white truncate">{log.user}</p>
                        <p className="text-xs text-white/70">{log.action}</p>
                      </div>
                    </div>
                    <span className="text-[11px] text-white/50 tabular-nums shrink-0">{log.time}</span>
                  </div>
                ))}
              </div>
            )}

            {roomSubPage === 'banned' && (
              <div className="space-y-3">
                {roomState.bannedUsers.length === 0 ? (
                  <p className="py-12 text-center text-white/50">لا يوجد مستخدمون محظورون</p>
                ) : (
                  roomState.bannedUsers.map((u) => (
                    <div key={u.id} className="rounded-2xl bg-white/[0.05] p-4 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <UserX className="w-5 h-5 text-rose-300" />
                        <div>
                          <p className="font-bold text-white">{u.name}</p>
                          <p className="text-xs text-white/50 tabular-nums">ID:{u.id}</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          onUpdateRoom({ bannedUsers: roomState.bannedUsers.filter((b) => b.id !== u.id) });
                          onToast(`تمت إزالة ${u.name} من المحظورين`);
                        }}
                        className="px-4 py-1.5 rounded-full bg-purple-600 text-xs font-bold text-white cursor-pointer"
                      >
                        إزالة
                      </button>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      )}
      {/* Mini User Profile Bottom Sheet (Exact Video 4 Overlay Card!) */}
      {miniProfileUser && (() => {
        const latestUser = users.find((u) => u.id === miniProfileUser.id) ?? miniProfileUser;
        return (
          <div
            className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-end justify-center"
            onClick={() => setMiniProfileUser(null)}
          >
            <div
              className="relative w-full max-w-md rounded-t-3xl bg-gradient-to-b from-[#2A0E4D] via-[#1B0833] to-[#120424] border-t border-purple-300/40 overflow-hidden shadow-2xl pb-6"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Eagle decorative header backdrop */}
              <div className="relative h-16 overflow-hidden">
                <RoyalImage
                  src={APP_IMAGES.eaglePurpleBg}
                  alt="خلفية بطاقة المستخدم"
                  className="w-full h-full object-cover opacity-55"
                />
                <div className="absolute inset-0 bg-gradient-to-b from-black/25 to-[#2A0E4D]" />
                <button
                  type="button"
                  onClick={() => {
                    setMiniProfileUser(null);
                    onOpenUserProfile?.(latestUser);
                  }}
                  aria-label="خيارات المستخدم"
                  className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/40 flex items-center justify-center text-white/85 cursor-pointer"
                >
                  <MoreHorizontal className="w-4 h-4" />
                </button>
              </div>

              {/* Avatar & Identity (Tap to expand to Full Profile) */}
              <div className="px-5 -mt-10 text-center">
                <button
                  type="button"
                  onClick={() => {
                    setMiniProfileUser(null);
                    onOpenUserProfile?.(latestUser);
                  }}
                  className="group mx-auto block cursor-pointer"
                >
                  <div className="p-1 rounded-full bg-gradient-to-b from-[#FFF3B0] via-[#FFD700] to-[#9333EA] shadow-[0_0_24px_rgba(168,85,247,0.65)] inline-block">
                    <AvatarCircle
                      src={latestUser.avatarSrc}
                      alt={latestUser.name}
                      initials={latestUser.initials}
                      hue={latestUser.hue}
                      sizeClass="w-20 h-20"
                      ringClass="border-2 border-white/80"
                    />
                  </div>
                  <div className="flex items-center justify-center gap-2 mt-2.5">
                    <span
                      className={`inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[11px] font-bold text-white ${
                        latestUser.gender === 'female' ? 'bg-pink-500' : 'bg-blue-600'
                      }`}
                    >
                      {latestUser.gender === 'female' ? '♀' : '♂'} {latestUser.age}
                    </span>
                    <CountryFlag code={latestUser.country} className="w-5 h-3.5" />
                    <span className="text-lg font-extrabold text-white group-hover:text-[#FFE066] transition-colors">
                      {latestUser.name}
                    </span>
                  </div>
                </button>

                <div className="flex items-center justify-center gap-2 mt-2 flex-wrap">
                  <CharmMiniBadge level={latestUser.charmLevel} />
                  <WealthMiniBadge level={latestUser.wealthLevel} />
                  <button
                    type="button"
                    onClick={() => {
                      const shownId = latestUser.accountId || '';
                      if (!shownId) return;
                      navigator.clipboard?.writeText(shownId).catch(() => {});
                      onToast(`تم نسخ ID:${shownId}`);
                    }}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-white/80 hover:text-[#FFD700] tabular-nums cursor-pointer"
                  >
                    <span dir="ltr">ID:{latestUser.accountId || '—'}</span>
                    <Copy className="w-3 h-3" />
                  </button>
                </div>

                {latestUser.isHost && (
                  <div className="flex justify-center mt-2">
                    <HostGoldBadge />
                  </div>
                )}

                {/* Send Gift CTA */}
                <button
                  type="button"
                  onClick={() => {
                    setMiniProfileUser(null);
                    setShowGiftTray(true);
                  }}
                  className="w-full h-11 mt-5 rounded-full bg-gradient-to-l from-[#A855F7] via-[#7E22CE] to-[#6D28D9] border border-purple-200/40 text-white font-extrabold text-sm shadow-lg hover:brightness-110 cursor-pointer"
                >
                  أرسل هديتك الآن
                </button>

                {/* Bottom 3 Action Icons */}
                <div className="grid grid-cols-3 gap-3 mt-5 pt-4 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() => {
                      setMiniProfileUser(null);
                      onOpenChat?.(latestUser);
                    }}
                    className="flex flex-col items-center gap-1.5 text-white/90 hover:text-sky-300 cursor-pointer"
                  >
                    <MessageCircle className="w-5 h-5" />
                    <span className="text-xs font-bold">رسالة</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleFollow?.(latestUser.id)}
                    className="flex flex-col items-center gap-1.5 text-white/90 hover:text-rose-300 cursor-pointer"
                  >
                    <Heart
                      className={`w-5 h-5 ${
                        latestUser.isFollowing ? 'text-rose-500 fill-rose-500' : ''
                      }`}
                    />
                    <span className="text-xs font-bold">
                      {latestUser.isFollowing ? 'التتبع' : 'متابعة'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setInputText((prev) => `${prev ? `${prev} ` : ''}@${latestUser.name} `);
                      setMiniProfileUser(null);
                    }}
                    className="flex flex-col items-center gap-1.5 text-white/90 hover:text-amber-300 cursor-pointer"
                  >
                    <AtSign className="w-5 h-5" />
                    <span className="text-xs font-bold">علامات</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
};
