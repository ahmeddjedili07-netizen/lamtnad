import React, { useState } from 'react';
import { Bell, Volume2, ChevronRight, Send } from 'lucide-react';
import { APP_IMAGES, SYSTEM_MESSAGES } from '../data/assets';
import type { ChatThread, ScreenRoute } from '../types/app';
import { AvatarCircle, RoyalImage } from '../components/AvatarWithFrame';
import { CyanDiamond3D, VipMiniBadge } from '../components/LuxuryAssets';

interface MessagesListProps {
  threads: ChatThread[];
  onNavigate: (route: ScreenRoute) => void;
}

export const MessagesScreen: React.FC<MessagesListProps> = ({ threads, onNavigate }) => {
  return (
    <div className="relative min-h-screen w-full pb-28 lg:pb-12">
      <div className="fixed inset-0 lg:right-64 -z-10 pointer-events-none">
        <RoyalImage
          src={APP_IMAGES.royalStage}
          alt="خلفية الرسائل الملكية"
          className="w-full h-full object-cover opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#2B070C]/75 via-[#18050A]/88 to-[#0B0614]" />
      </div>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-6">
        <h1 className="text-2xl font-extrabold text-white mb-5">الرسائل</h1>

        {/* System & Team Cards */}
        <div className="grid grid-cols-2 gap-3.5 mb-6">
          <button
            type="button"
            onClick={() => onNavigate({ name: 'systemChat', kind: 'system' })}
            className="h-18 rounded-2xl bg-[#1A0D16]/85 hover:bg-[#271220] border border-[#FFD700]/25 px-4 flex items-center justify-between transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-[#FFF3B0]">
                <Bell className="w-5 h-5" />
              </div>
              <span className="text-sm sm:text-base font-bold text-white">رسالة النظام</span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate({ name: 'systemChat', kind: 'team' })}
            className="h-18 rounded-2xl bg-[#1A0D16]/85 hover:bg-[#271220] border border-[#FFD700]/25 px-4 flex items-center justify-between transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-[#FFF3B0]">
                <Volume2 className="w-5 h-5" />
              </div>
              <span className="text-sm sm:text-base font-bold text-white">رسالة الفريق</span>
            </div>
          </button>
        </div>

        {/* Private Message Threads */}
        <div className="rounded-2xl bg-[#140A12]/70 backdrop-blur-md border border-white/[0.08] divide-y divide-white/[0.07] overflow-hidden">
          {threads.length === 0 ? (
            <div className="py-14 px-6 text-center text-sm text-white/55">
              لا توجد محادثات خاصة بعد
            </div>
          ) : (
            threads.map((thr) => (
              <button
                key={thr.id}
                type="button"
                onClick={() => onNavigate({ name: 'directChat', threadId: thr.id })}
                className="w-full px-4 py-4 flex items-center justify-between gap-3.5 hover:bg-white/[0.05] transition-colors text-right cursor-pointer"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <AvatarCircle
                    src={thr.avatarSrc}
                    alt={thr.name}
                    initials={thr.initials}
                    hue={thr.hue}
                    sizeClass="w-13 h-13"
                    ringClass="border border-[#FFD700]/40"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-base font-bold text-white truncate">{thr.name}</span>
                      {thr.vipTier && <VipMiniBadge tier={thr.vipTier} className="scale-90 origin-right" />}
                    </div>
                    <p className="text-xs sm:text-sm text-white/65 truncate">{thr.preview}</p>
                  </div>
                </div>

                <div className="flex flex-col items-end gap-1.5 shrink-0">
                  <span className="text-[11px] text-white/50 tabular-nums whitespace-nowrap">
                    {thr.time}
                  </span>
                  {thr.unread > 0 && (
                    <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-rose-500 text-white text-[11px] font-bold flex items-center justify-center tabular-nums">
                      {thr.unread}
                    </span>
                  )}
                </div>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export const SystemChatScreen: React.FC<{ kind: 'system' | 'team'; onBack: () => void }> = ({
  kind,
  onBack,
}) => (
  <div className="min-h-screen w-full bg-[#070B18] pb-12">
    <div className="max-w-2xl mx-auto px-4 sm:px-6 pt-4">
      <header className="relative flex items-center justify-center h-14 mb-6 border-b border-white/[0.08]">
        <button
          type="button"
          onClick={onBack}
          aria-label="رجوع"
          className="absolute right-0 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full hover:bg-white/10 flex items-center justify-center text-white cursor-pointer"
        >
          <ChevronRight className="w-6 h-6" />
        </button>
        <h1 className="text-lg font-extrabold text-white">
          {kind === 'system' ? 'رسالة النظام' : 'رسالة الفريق'}
        </h1>
      </header>

      {kind === 'team' ? (
        <div className="rounded-3xl bg-[#1A152E] border border-[#FFD700]/35 overflow-hidden shadow-2xl">
          <div className="relative h-48 overflow-hidden">
            <RoyalImage
              src={APP_IMAGES.turkiCover}
              alt="الذكرى السنوية الأولى"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1A152E] via-black/30 to-transparent" />
            <div className="absolute bottom-4 right-5 left-5">
              <h2 className="text-xl font-extrabold gold-gradient-text">الذكرى السنوية الأولى لمنصة لمتنا</h2>
            </div>
          </div>
          <div className="p-6 text-sm sm:text-base leading-relaxed text-white/90 space-y-3">
            <p>أفراد عائلة لمتنا الأعزاء،</p>
            <p>
              مر الوقت سريعًا، وها نحن نحتفل معًا بعامنا الأول. خلال العام الماضي جمعتنا الأصوات وقرّبتنا الأوقات الجميلة، وكل تحية وكل صداقة صادقة جعلت لمتنا أكثر دفئًا وروعة.
            </p>
            <p>
              بمناسبة مرور عامنا الأول ندعوكم للانضمام إلى احتفالات الذكرى السنوية داخل الغرف الصوتية واستلام الهدايا والإطارات الملكية الحصرية.
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {SYSTEM_MESSAGES.length === 0 ? (
            <div className="rounded-2xl bg-[#1A1C2E] border border-white/[0.08] py-14 px-6 text-center text-sm text-white/55">
              لا توجد إشعارات من النظام حاليًا
            </div>
          ) : (
            SYSTEM_MESSAGES.map((m) => (
              <div key={m.id} className="space-y-1.5">
                <p className="text-center text-xs text-white/45 tabular-nums">{m.time}</p>
                <div className="rounded-2xl bg-[#1A1C2E] border border-white/[0.08] p-4 flex items-start gap-3">
                  {m.isLevelCard ? (
                    <CyanDiamond3D className="w-12 h-12 shrink-0" />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-amber-500/20 border border-amber-300/40 flex items-center justify-center shrink-0">
                      <Bell className="w-4 h-4 text-amber-300" />
                    </div>
                  )}
                  <p className="text-sm text-white/90 leading-relaxed">{m.text}</p>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  </div>
);

export const DirectChatScreen: React.FC<{
  thread: ChatThread;
  onSend: (text: string) => void;
  onBack: () => void;
}> = ({ thread, onSend, onBack }) => {
  const [draft, setDraft] = useState('');

  const handleSubmit = () => {
    const trimmed = draft.trim();
    if (!trimmed) return;
    onSend(trimmed);
    setDraft('');
  };

  return (
    <div className="min-h-screen w-full bg-[#070B18] flex flex-col">
      <header className="sticky top-0 z-10 bg-[#0D1022]/90 backdrop-blur-md border-b border-white/10">
        <div className="max-w-2xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBack}
              className="w-10 h-10 rounded-full hover:bg-white/10 flex items-center justify-center text-white cursor-pointer"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
            <AvatarCircle alt={thread.name} initials={thread.initials} hue={thread.hue} sizeClass="w-10 h-10" />
            <div className="flex items-center gap-2">
              <span className="font-bold text-white">{thread.name}</span>
              {thread.vipTier && <VipMiniBadge tier={thread.vipTier} className="scale-90" />}
            </div>
          </div>
        </div>
      </header>

      <div className="flex-1 max-w-2xl w-full mx-auto px-4 py-6 space-y-3 overflow-y-auto">
        {thread.messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.fromMe ? 'justify-start' : 'justify-end'}`}>
            <div
              className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm ${
                msg.fromMe
                  ? 'bg-gradient-to-r from-[#7C3AED] to-[#9333EA] text-white'
                  : 'bg-[#1C1F33] text-white/95 border border-white/10'
              }`}
            >
              <p>{msg.text}</p>
              <p className="text-[10px] opacity-65 mt-1 tabular-nums">{msg.time}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="sticky bottom-0 bg-[#0D1022]/95 border-t border-white/10 p-3">
        <div className="max-w-2xl mx-auto flex items-center gap-2">
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
            placeholder="اكتب رسالتك..."
            className="flex-1 h-11 rounded-full bg-white/10 px-4 text-sm text-white placeholder:text-white/45 focus:outline-none focus:ring-1 focus:ring-purple-400"
          />
          <button
            type="button"
            onClick={handleSubmit}
            className="w-11 h-11 rounded-full bg-purple-600 hover:bg-purple-500 flex items-center justify-center text-white cursor-pointer shrink-0"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
