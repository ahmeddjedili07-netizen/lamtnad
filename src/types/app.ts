export type NavTab = 'profile' | 'discovery' | 'leaderboard' | 'messages';

export type ScreenRoute =
  | { name: 'tabs'; tab: NavTab }
  | { name: 'levels'; initialTab: 'charm' | 'wealth' }
  | { name: 'publicProfile'; userId?: string }
  | { name: 'editProfile' }
  | { name: 'wallet'; initialTab: 'recharge' | 'exchange' | 'invoice' }
  | { name: 'voiceRoom'; roomId?: string }
  | { name: 'vipCenter'; initialTier?: number }
  | { name: 'svipClub'; initialTier?: 1 | 2 }
  | { name: 'settings' }
  | { name: 'vipSettings' }
  | { name: 'blacklist' }
  | { name: 'language' }
  | { name: 'myEvents' }
  | { name: 'shop' }
  | { name: 'medals' }
  | { name: 'agency' }
  | { name: 'rechargeAgency' }
  | { name: 'rechargeAgencyAdmin' }
  | { name: 'ownerAdmin' }
  | { name: 'search' }
  | { name: 'userList'; kind: 'following' | 'followers' | 'friends' | 'visitors' }
  | { name: 'systemChat'; kind: 'system' | 'team' }
  | { name: 'directChat'; threadId: string };

export type CountryCode =
  | 'DZ'
  | 'SA'
  | 'EG'
  | 'MA'
  | 'TN'
  | 'AE'
  | 'KW'
  | 'QA'
  | 'BH'
  | 'OM'
  | 'JO'
  | 'LB'
  | 'SY'
  | 'IQ'
  | 'PS'
  | 'YE'
  | 'LY'
  | 'SD'
  | 'MR'
  | 'SO'
  | 'DJ'
  | 'KM'
  | 'TR';

export type MicLayoutCount = 5 | 9 | 10 | 15 | 17 | 20 | 24 | 30;
export type MicAppearance = 'sofa' | 'mic' | 'crown';
export type PkMode = '1V1 PK' | '4V4 PK' | '6V6 PK' | '9V9 PK';

export interface AlbumPhoto {
  id: string;
  label: string;
  src: string;
  tint: string;
}

export interface UserProfile {
  name: string;
  id: string;
  accountId?: string;
  age: number;
  gender: 'male' | 'female';
  country: CountryCode;
  countryName: string;
  birthDate: string;
  bio: string;
  avatar: string;
  cover: string;
  charmLevel: number;
  charmNeededXp: number;
  wealthLevel: number;
  wealthNeededXp: number;
  vipTier: number;
  vipDaysLeft: number;
  vipTotalDays: number;
  followingCount: number;
  followersCount: number;
  friendsCount: number;
  visitorsCount: number;
  showDualRelationAvatars: boolean;
  showRelationAnimations: boolean;
  album: AlbumPhoto[];
  agencyName: string;
  agencyId: string;
}

export interface InvoiceRecord {
  id: string;
  type: 'recharge' | 'exchange' | 'vip' | 'gift';
  title: string;
  amountLabel: string;
  deltaCoins?: number;
  deltaDiamonds?: number;
  priceUsd?: string;
  date: string;
}

export interface VipPrivacySettings {
  incognitoBrowsing: boolean;
  avoidKick: boolean;
  incognitoRooms: boolean;
  forbidFollow: boolean;
  doNotDisturb: boolean;
}

export interface SocialUser {
  id: string;
  accountId?: string;
  name: string;
  bio: string;
  gender: 'male' | 'female';
  age: number;
  country: CountryCode;
  vipTier?: number;
  charmLevel: number;
  wealthLevel: number;
  visitedAt?: string;
  isFollowing?: boolean;
  initials: string;
  hue: string;
  avatarSrc?: string;
  coverSrc?: string;
  currentRoomId?: string;
  ownedRoomId?: string;
  roomLocked?: boolean;
  roomPin?: string;
  lastActiveDaysAgo?: number;
  isHost?: boolean;
  followersCount?: number;
  followingCount?: number;
  friendsCount?: number;
  framesCount?: number;
  vehiclesCount?: number;
  partnerName?: string;
  partnerAvatar?: string;
  agencyName?: string;
  agencyId?: string;
}

export interface RoomSummary {
  id: string;
  title: string;
  hostName: string;
  country: CountryCode;
  category: 'Party' | 'Chat';
  listeners: number;
  rank?: 1 | 2 | 3;
  theme: 'gold' | 'violet' | 'emerald' | 'crimson' | 'sapphire' | 'amber';
  coverType: 'crown' | 'eagle' | 'stage' | 'agency' | 'night' | 'music';
  coverSrc?: string;
  tag: string;
}

export interface ChatThread {
  id: string;
  name: string;
  time: string;
  preview: string;
  unread: number;
  vipTier?: number;
  initials: string;
  hue: string;
  avatarSrc?: string;
  messages: { id: string; fromMe: boolean; text: string; time: string }[];
}

export interface RoomLogEntry {
  id: string;
  user: string;
  userId: string;
  action: string;
  time: string;
}

export interface RoomChatMessage {
  id: string;
  sender: string;
  senderAvatar?: string;
  kind: 'chat' | 'system' | 'gift' | 'join';
  text: string;
  vipTier?: number;
  wealthLevel?: number;
  giftId?: string;
}

export interface RoomSettingsState {
  roomName: string;
  roomCover?: string;
  roomTopic: string;
  roomTopicDesc: string;
  roomTag: 'Party' | 'Chat';
  micLayout: MicLayoutCount;
  micAppearance: MicAppearance;
  isLocked: boolean;
  lockPin: string;
  giftEffects: boolean;
  publicScreenFloating: boolean;
  giftSounds: boolean;
  textChatEnabled: boolean;
  pkMode: PkMode | null;
  seatOccupants: Record<number, { name: string; avatar: string; muted: boolean; reaction?: string }>;
  lockedSeats: number[];
  admins: { id: string; name: string; role: string; hue: string; initials: string }[];
  bannedUsers: { id: string; name: string; hue: string; initials: string }[];
  logs: RoomLogEntry[];
}

export type VipLevelNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;

export interface VipAuditLogEntry {
  id: string;
  requestId: string;
  type: 'convert_coins' | 'upgrade' | 'maintenance';
  userId: string;
  userName: string;
  tierBefore: number;
  tierAfter: number;
  pointsRequired: number;
  pointsBefore: number;
  pointsAfter: number;
  timestamp: string;
  renewedLevels: number[];
  skippedExpiredLevels: number[];
  expirationsBefore: Record<number, string | null>;
  expirationsAfter: Record<number, string | null>;
  note: string;
}

export interface VipSystemState {
  currentTier: number; // 0 if none, 1..10 strictly
  vipPoints: number;
  tierExpirations: Record<number, string | null>; // independent expiry ISO per level 1..10
  processedRequestIds: string[]; // idempotency guard against duplicate execution
  auditLogs: VipAuditLogEntry[];
}

export interface AppState {
  profile: UserProfile;
  coins: number;
  diamonds: number;
  invoices: InvoiceRecord[];
  vipSettings: VipPrivacySettings;
  vipSystem: VipSystemState;
  language: 'ar' | 'en' | 'tr' | 'id';
  blacklist: SocialUser[];
  following: SocialUser[];
  followers: SocialUser[];
  friends: SocialUser[];
  visitors: SocialUser[];
  threads: ChatThread[];
  recentSearchIds: string[];
  roomState: RoomSettingsState;
  customRoomCovers: Record<string, string>;
  ownedFrames: string[];
  activeFrameId: string;
  ownedVehicles: string[];
}
