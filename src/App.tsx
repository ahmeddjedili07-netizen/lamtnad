import React, { useState, useEffect, useCallback } from 'react';
import { Home, Wallet, Settings, Sparkles } from 'lucide-react';
import { INITIAL_STATE } from './data/assets';
import type {
  AppState,
  NavTab,
  RoomSettingsState,
  RoomSummary,
  ScreenRoute,
  UserProfile,
  VipPrivacySettings,
} from './types/app';
import { BottomNavRoyalIcon, VipMiniBadge } from './components/LuxuryAssets';
import { ToastBanner } from './components/Toast';
import { ProfileHubScreen } from './screens/ProfileHubScreen';
import { LevelsScreen } from './screens/LevelsScreen';
import { PublicProfileScreen } from './screens/PublicProfileScreen';
import { EditProfileScreen } from './screens/EditProfileScreen';
import { WalletScreen } from './screens/WalletScreen';
import { DiscoveryScreen } from './screens/DiscoveryScreen';
import { LeaderboardScreen } from './screens/LeaderboardScreen';
import { VoiceRoomScreen } from './screens/VoiceRoomScreen';
import {
  DirectChatScreen,
  MessagesScreen,
  SystemChatScreen,
} from './screens/MessagesScreen';
import {
  AgencyScreen,
  BlacklistScreen,
  LanguageScreen,
  MedalsScreen,
  MyEventsScreen,
  SearchScreen,
  SettingsScreen,
  ShopScreen,
  UserListScreen,
  VipCenterScreen,
  VipSettingsScreen,
} from './screens/VipSettingsScreens';

const STORAGE_KEY = 'lammatna_royal_app_v1';

function loadInitialState(): AppState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_STATE;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    return {
      ...INITIAL_STATE,
      ...parsed,
      profile: { ...INITIAL_STATE.profile, ...(parsed.profile ?? {}) },
      vipSettings: { ...INITIAL_STATE.vipSettings, ...(parsed.vipSettings ?? {}) },
      roomState: { ...INITIAL_STATE.roomState, ...(parsed.roomState ?? {}) },
      customRoomCovers: parsed.customRoomCovers ?? {},
    };
  } catch {
    return INITIAL_STATE;
  }
}

export default function App() {
  const [state, setState] = useState<AppState>(() => loadInitialState());
  const [history, setHistory] = useState<ScreenRoute[]>([{ name: 'tabs', tab: 'profile' }]);
  const [toast, setToast] = useState<string | null>(null);

  const currentRoute = history[history.length - 1];

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota issues
    }
  }, [state]);

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 2400);
  }, []);

  const navigate = useCallback((route: ScreenRoute) => {
    setHistory((prev) => [...prev, route]);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const goBack = useCallback(() => {
    setHistory((prev) => (prev.length > 1 ? prev.slice(0, -1) : prev));
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const switchTab = useCallback((tab: NavTab) => {
    setHistory([{ name: 'tabs', tab }]);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const handleCopyId = (id: string) => {
    navigator.clipboard?.writeText(id).catch(() => {});
    showToast(`تم نسخ المعرّف: ${id}`);
  };

  const handleUpdateProfile = (patch: Partial<UserProfile>) => {
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...patch },
    }));
  };

  const handleRecharge = (coinsAmount: number, priceUsd: string) => {
    const now = new Date();
    const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
      now.getDate()
    ).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes()
    ).padStart(2, '0')}`;
    setState((prev) => ({
      ...prev,
      coins: prev.coins + coinsAmount,
      invoices: [
        {
          id: `inv-${Date.now()}`,
          type: 'recharge',
          title: 'شحن رصيد كونزات',
          amountLabel: `+${coinsAmount.toLocaleString('en-US')}`,
          deltaCoins: coinsAmount,
          priceUsd,
          date: dateStr,
        },
        ...prev.invoices,
      ],
    }));
    showToast(`تم شحن ${coinsAmount.toLocaleString('en-US')} كونز بنجاح`);
  };

  const handleExchange = (diamondsToConvert: number) => {
    const gainedCoins = diamondsToConvert * 100;
    const now = new Date();
    const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
      now.getDate()
    ).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes()
    ).padStart(2, '0')}`;
    setState((prev) => ({
      ...prev,
      diamonds: Math.max(0, prev.diamonds - diamondsToConvert),
      coins: prev.coins + gainedCoins,
      invoices: [
        {
          id: `inv-${Date.now()}`,
          type: 'exchange',
          title: 'تبادل ألماس إلى كونزات',
          amountLabel: `+${gainedCoins.toLocaleString('en-US')}`,
          deltaCoins: gainedCoins,
          deltaDiamonds: -diamondsToConvert,
          date: dateStr,
        },
        ...prev.invoices,
      ],
    }));
    showToast(`تم تحويل ${diamondsToConvert} ألماسة إلى ${gainedCoins.toLocaleString('en-US')} كونز`);
  };

  const handleUpdateRoom = (patch: Partial<RoomSettingsState>) => {
    const activeRoomId =
      currentRoute.name === 'voiceRoom' ? (currentRoute.roomId ?? 'turki-main') : null;
    setState((prev) => ({
      ...prev,
      roomState: { ...prev.roomState, ...patch },
      customRoomCovers:
        patch.roomCover && activeRoomId
          ? { ...prev.customRoomCovers, [activeRoomId]: patch.roomCover }
          : prev.customRoomCovers,
    }));
  };

  const handleAddRoomLog = (action: string) => {
    const now = new Date();
    const ts = `${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, '0')}/${String(
      now.getDate()
    ).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes()
    ).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
    setState((prev) => ({
      ...prev,
      roomState: {
        ...prev.roomState,
        logs: [
          {
            id: `log-${Date.now()}`,
            user: prev.profile.name,
            userId: prev.profile.id,
            action,
            time: ts,
          },
          ...prev.roomState.logs,
        ].slice(0, 30),
      },
    }));
  };

  const handleSendGift = (giftId: string, giftName: string, price: number): boolean => {
    if (state.coins < price) {
      showToast('رصيد الكونزات غير كافٍ — قم بالشحن من المحفظة');
      return false;
    }
    setState((prev) => ({
      ...prev,
      coins: prev.coins - price,
      profile: {
        ...prev.profile,
        wealthNeededXp: Math.max(0, prev.profile.wealthNeededXp - price),
      },
    }));
    showToast(`تم إرسال ${giftName} بنجاح`);
    void giftId;
    return true;
  };

  const handleEnterRoom = (room: RoomSummary) => {
    handleUpdateRoom({
      roomName: room.hostName === 'TURKİ' ? 'turki' : room.title,
      roomTag: room.category,
      roomCover: state.customRoomCovers[room.id] || room.coverSrc || state.roomState.roomCover,
    });
    navigate({ name: 'voiceRoom', roomId: room.id });
  };

  const handleToggleVipSetting = (key: keyof VipPrivacySettings) => {
    setState((prev) => ({
      ...prev,
      vipSettings: { ...prev.vipSettings, [key]: !prev.vipSettings[key] },
    }));
    showToast('تم تحديث إعداد الخصوصية');
  };

  const handleSendDirectMessage = (threadId: string, text: string) => {
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    setState((prev) => ({
      ...prev,
      threads: prev.threads.map((thr) =>
        thr.id === threadId
          ? {
              ...thr,
              unread: 0,
              preview: text,
              time: timeStr,
              messages: [...thr.messages, { id: `dm-${Date.now()}`, fromMe: true, text, time: timeStr }],
            }
          : thr
      ),
    }));
  };

  const handleBuyOrEquipFrame = (id: string, name: string, price: number) => {
    if (state.ownedFrames.includes(id)) {
      setState((prev) => ({ ...prev, activeFrameId: id }));
      showToast(`تم تفعيل ${name}`);
      return;
    }
    if (state.coins < price) {
      showToast('رصيد الكونزات غير كافٍ لشراء هذا الإطار');
      return;
    }
    setState((prev) => ({
      ...prev,
      coins: prev.coins - price,
      ownedFrames: [...prev.ownedFrames, id],
      activeFrameId: id,
    }));
    showToast(`تم شراء وتفعيل ${name}`);
  };

  const isMainTabView = currentRoute.name === 'tabs';
  const activeTab: NavTab = currentRoute.name === 'tabs' ? currentRoute.tab : 'profile';
  const isFullscreenRoom = currentRoute.name === 'voiceRoom';

  const navItems: { id: NavTab; label: string; badge?: string }[] = [
    { id: 'messages', label: 'الرسائل' },
    { id: 'discovery', label: 'الغرف' },
    { id: 'leaderboard', label: 'المتصدرين', badge: '99+' },
    { id: 'profile', label: 'حسابي' },
  ];

  const renderScreen = () => {
    switch (currentRoute.name) {
      case 'tabs':
        if (currentRoute.tab === 'discovery') {
          return (
            <DiscoveryScreen
              customRoomCovers={state.customRoomCovers}
              onNavigate={navigate}
              onEnterRoom={handleEnterRoom}
            />
          );
        }
        if (currentRoute.tab === 'leaderboard') {
          return (
            <LeaderboardScreen
              customRoomCovers={state.customRoomCovers}
              onEnterRoom={handleEnterRoom}
            />
          );
        }
        if (currentRoute.tab === 'messages') {
          return <MessagesScreen threads={state.threads} onNavigate={navigate} />;
        }
        return (
          <ProfileHubScreen
            profile={state.profile}
            onNavigate={navigate}
            onCopyId={handleCopyId}
          />
        );

      case 'levels':
        return (
          <LevelsScreen
            profile={state.profile}
            initialTab={currentRoute.initialTab}
            onBack={goBack}
          />
        );

      case 'publicProfile':
        return (
          <PublicProfileScreen
            profile={state.profile}
            onNavigate={navigate}
            onCopyId={handleCopyId}
            onToast={showToast}
            onBack={goBack}
          />
        );

      case 'editProfile':
        return (
          <EditProfileScreen
            profile={state.profile}
            onUpdateProfile={handleUpdateProfile}
            onToast={showToast}
            onBack={goBack}
          />
        );

      case 'wallet':
        return (
          <WalletScreen
            initialTab={currentRoute.initialTab}
            coins={state.coins}
            diamonds={state.diamonds}
            invoices={state.invoices}
            onRecharge={handleRecharge}
            onExchange={handleExchange}
            onBack={goBack}
          />
        );

      case 'voiceRoom':
        return (
          <VoiceRoomScreen
            profile={state.profile}
            coins={state.coins}
            roomState={state.roomState}
            onUpdateRoom={handleUpdateRoom}
            onAddLog={handleAddRoomLog}
            onSendGift={handleSendGift}
            onToast={showToast}
            onExit={goBack}
          />
        );

      case 'vipCenter':
        return (
          <VipCenterScreen
            initialTier={currentRoute.initialTier ?? state.profile.vipTier}
            profileName={state.profile.name}
            profileAvatar={state.profile.avatar}
            profileId={state.profile.id}
            vipDaysLeft={state.profile.vipDaysLeft}
            onActivate={(tier) => {
              handleUpdateProfile({ vipTier: tier, vipDaysLeft: 30 });
              showToast(`تم تفعيل عضوية VIP${tier} لمدة 30 يومًا`);
            }}
            onBack={goBack}
          />
        );

      case 'settings':
        return <SettingsScreen onNavigate={navigate} onToast={showToast} onBack={goBack} />;

      case 'vipSettings':
        return (
          <VipSettingsScreen
            settings={state.vipSettings}
            onToggle={handleToggleVipSetting}
            onBack={goBack}
          />
        );

      case 'blacklist':
        return (
          <BlacklistScreen
            blacklist={state.blacklist}
            onUnblock={(id) => {
              setState((prev) => ({
                ...prev,
                blacklist: prev.blacklist.filter((u) => u.id !== id),
              }));
              showToast('تم إلغاء الحظر بنجاح');
            }}
            onBack={goBack}
          />
        );

      case 'language':
        return (
          <LanguageScreen
            selected={state.language}
            onSelect={(lang) => {
              setState((prev) => ({ ...prev, language: lang }));
              showToast('تم تحديث اللغة المفضلة');
            }}
            onBack={goBack}
          />
        );

      case 'myEvents':
        return <MyEventsScreen onBack={goBack} />;

      case 'shop':
        return (
          <ShopScreen
            ownedFrames={state.ownedFrames}
            activeFrameId={state.activeFrameId}
            onBuyOrEquipFrame={handleBuyOrEquipFrame}
            onToast={showToast}
            onBack={goBack}
          />
        );

      case 'medals':
        return <MedalsScreen onBack={goBack} />;

      case 'agency':
        return (
          <AgencyScreen
            agencyName={state.profile.agencyName}
            agencyId={state.profile.agencyId}
            onToast={showToast}
            onBack={goBack}
          />
        );

      case 'search':
        return (
          <SearchScreen
            recentIds={state.recentSearchIds}
            onClearHistory={() => {
              setState((prev) => ({ ...prev, recentSearchIds: [] }));
              showToast('تم مسح سجل البحث');
            }}
            onEnterRoom={handleEnterRoom}
            onBack={goBack}
          />
        );

      case 'userList': {
        const list =
          currentRoute.kind === 'following'
            ? state.following
            : currentRoute.kind === 'followers'
            ? state.followers
            : currentRoute.kind === 'friends'
            ? state.friends
            : state.visitors;
        return (
          <UserListScreen
            kind={currentRoute.kind}
            users={list}
            onToggleFollow={(id) => {
              setState((prev) => ({
                ...prev,
                followers: prev.followers.map((u) =>
                  u.id === id ? { ...u, isFollowing: !u.isFollowing } : u
                ),
                following: prev.following.map((u) =>
                  u.id === id ? { ...u, isFollowing: !u.isFollowing } : u
                ),
              }));
              showToast('تم تحديث حالة المتابعة');
            }}
            onBack={goBack}
          />
        );
      }

      case 'systemChat':
        return <SystemChatScreen kind={currentRoute.kind} onBack={goBack} />;

      case 'directChat': {
        const thr = state.threads.find((t) => t.id === currentRoute.threadId) ?? state.threads[0];
        return (
          <DirectChatScreen
            thread={thr}
            onSend={(text) => handleSendDirectMessage(thr.id, text)}
            onBack={goBack}
          />
        );
      }
    }
  };

  return (
    <div dir="rtl" className="min-h-screen w-full bg-[#0B0614] text-white">
      <ToastBanner message={toast} />

      {/* Desktop RTL Side Navigation Rail */}
      {!isFullscreenRoom && (
        <aside className="hidden lg:flex fixed top-0 right-0 bottom-0 w-64 z-40 flex-col justify-between bg-[#14050B]/92 backdrop-blur-xl border-l border-[#FFD700]/20 px-4 py-6">
          <div>
            <div className="px-3 mb-7 flex items-center justify-between">
              <span className="text-2xl font-extrabold gold-gradient-text tracking-wide">
                لمتنا
              </span>
              <VipMiniBadge tier={state.profile.vipTier} />
            </div>

            <nav className="space-y-1.5">
              {navItems
                .slice()
                .reverse()
                .map((item) => {
                  const active = isMainTabView && activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => switchTab(item.id)}
                      className={`w-full flex items-center justify-between px-3.5 py-3 rounded-2xl transition-colors cursor-pointer ${
                        active
                          ? 'bg-gradient-to-l from-[#7F1D1D]/65 via-[#4A0D18]/75 to-transparent border border-[#FFD700]/40 text-[#FFF3B0]'
                          : 'text-white/75 hover:bg-white/[0.06] hover:text-white'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <BottomNavRoyalIcon kind={item.id} active={active} />
                        <span className="text-base font-bold">{item.label}</span>
                      </div>
                      {item.badge && (
                        <span className="px-1.5 py-0.5 rounded-full bg-rose-500 text-[10px] font-extrabold text-white tabular-nums">
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
            </nav>

            <div className="mt-6 pt-6 border-t border-white/10 space-y-1.5">
              <button
                type="button"
                onClick={() => navigate({ name: 'voiceRoom', roomId: 'turki-main' })}
                className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold text-white/80 hover:text-white hover:bg-white/[0.06] cursor-pointer"
              >
                <Home className="w-4 h-4 text-[#FFD700]" />
                <span>غرفتي الصوتية</span>
              </button>
              <button
                type="button"
                onClick={() => navigate({ name: 'wallet', initialTab: 'recharge' })}
                className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold text-white/80 hover:text-white hover:bg-white/[0.06] cursor-pointer"
              >
                <Wallet className="w-4 h-4 text-[#FFD700]" />
                <span>المحفظة</span>
              </button>
              <button
                type="button"
                onClick={() => navigate({ name: 'vipCenter', initialTier: state.profile.vipTier })}
                className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold text-white/80 hover:text-white hover:bg-white/[0.06] cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-purple-300" />
                <span>مركز VIP</span>
              </button>
              <button
                type="button"
                onClick={() => navigate({ name: 'settings' })}
                className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold text-white/80 hover:text-white hover:bg-white/[0.06] cursor-pointer"
              >
                <Settings className="w-4 h-4 text-white/65" />
                <span>الإعدادات</span>
              </button>
            </div>
          </div>

          <div className="rounded-2xl bg-black/35 border border-[#FFD700]/20 p-3.5 text-center">
            <p className="text-[11px] text-white/55 mb-0.5">رصيد الكونزات</p>
            <p className="text-lg font-extrabold text-[#FACC15] tabular-nums">
              {state.coins.toLocaleString('en-US')}
            </p>
          </div>
        </aside>
      )}

      {/* Main Content Canvas */}
      <main className={!isFullscreenRoom ? 'lg:pr-64 min-h-screen' : 'min-h-screen'}>
        {renderScreen()}
      </main>

      {/* Mobile Floating Royal Bottom Navigation Bar */}
      {isMainTabView && (
        <nav
          aria-label="التنقل الرئيسي"
          className="lg:hidden fixed bottom-0 inset-x-0 z-40 h-20 bg-gradient-to-t from-[#160409]/98 via-[#2C0712]/95 to-[#1D0514]/88 backdrop-blur-xl border-t border-[#FFD700]/40 shadow-[0_-12px_36px_rgba(0,0,0,0.65)]"
        >
          <div className="h-full max-w-md mx-auto grid grid-cols-4 items-center px-2">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => switchTab(item.id)}
                  aria-label={item.label}
                  className="relative h-full flex flex-col items-center justify-center gap-0.5 cursor-pointer"
                >
                  {active && (
                    <span className="absolute top-0 w-10 h-0.5 rounded-full bg-gradient-to-l from-[#FFF3B0] via-[#FFD700] to-[#B45309] shadow-[0_0_10px_#FFD700]" />
                  )}
                  <div className="relative">
                    <BottomNavRoyalIcon kind={item.id} active={active} />
                    {item.badge && (
                      <span className="absolute -top-0.5 -left-2 px-1.5 py-[1px] rounded-full bg-rose-600 border border-[#FFF3B0]/80 text-[9px] font-extrabold text-white tabular-nums leading-tight shadow">
                        {item.badge}
                      </span>
                    )}
                  </div>
                  <span
                    className={`text-[11px] font-extrabold transition-colors ${
                      active ? 'text-[#FFE066]' : 'text-white/65'
                    }`}
                  >
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </div>
  );
}
