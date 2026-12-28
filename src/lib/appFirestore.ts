import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
  type Timestamp,
  type Unsubscribe,
} from 'firebase/firestore';
import type { CountryCode, RoomSummary, SocialUser } from '../types/app';
import { db, handleFirestoreError, OperationType } from './firebase';
import {
  ADMIN_EMAIL,
  resolveVipTierFromPoints,
  type FirestoreUserWallet,
  type UserRole,
} from './walletFirestore';

export interface PublicProfileDoc {
  uid: string;
  accountId?: string;
  displayName: string;
  photoURL?: string;
  country: CountryCode;
  bio?: string;
  vipTier: number;
  charmLevel: number;
  wealthLevel: number;
  cpScore: number;
  isOnline: boolean;
  currentRoomId?: string;
  ownedRoomId?: string;
  roomLocked: boolean;
  lastActiveAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface VoiceRoomDoc {
  id: string;
  title: string;
  hostId: string;
  hostName: string;
  country: CountryCode;
  category: 'Party' | 'Chat';
  listeners: number;
  theme: RoomSummary['theme'];
  tag: string;
  isLocked: boolean;
  coverUrl?: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface AdminGrantDoc {
  uid: string;
  note?: string;
  grantedBy: string;
  createdAt?: Timestamp | null;
}

export interface AppAgencyConfig {
  agencyName?: string;
  agencyId?: string;
  contactNote?: string;
  updatedAt?: Timestamp | null;
}

export function mapVoiceRoomDocToSummary(room: VoiceRoomDoc, index: number): RoomSummary {
  return {
    id: room.id,
    title: room.title,
    hostName: room.hostName,
    country: room.country,
    category: room.category,
    listeners: room.listeners,
    rank: index === 0 ? 1 : index === 1 ? 2 : index === 2 ? 3 : undefined,
    theme: room.theme,
    coverType: index % 2 === 0 ? 'crown' : 'stage',
    coverSrc: room.coverUrl,
    tag: room.tag,
  };
}

export function mapPublicProfileToSocialUser(
  p: PublicProfileDoc,
  followingSet: Set<string>
): SocialUser {
  const lastActiveMs = p.lastActiveAt?.toMillis?.() ?? Date.now();
  const daysAgo = Math.max(0, Math.floor((Date.now() - lastActiveMs) / (1000 * 60 * 60 * 24)));
  const hueOptions = [
    'from-amber-500 to-rose-900',
    'from-purple-500 to-indigo-900',
    'from-emerald-500 to-teal-900',
    'from-fuchsia-500 to-purple-900',
  ];
  const hueIdx = p.uid.charCodeAt(0) % hueOptions.length;
  return {
    id: p.uid,
    accountId: p.accountId,
    name: p.displayName,
    bio: p.bio || '',
    gender: 'male',
    age: 0,
    country: p.country,
    vipTier: p.vipTier,
    charmLevel: p.charmLevel,
    wealthLevel: p.wealthLevel,
    isFollowing: followingSet.has(p.uid),
    initials: (p.displayName[0] || 'م').toUpperCase(),
    hue: hueOptions[hueIdx],
    avatarSrc: p.photoURL,
    currentRoomId: p.currentRoomId,
    ownedRoomId: p.ownedRoomId,
    roomLocked: p.roomLocked,
    lastActiveDaysAgo: daysAgo,
    isHost: Boolean(p.ownedRoomId),
  };
}

/** Check if the given uid has a delegated admin grant document. */
export async function checkIsDelegatedAdmin(uid: string): Promise<boolean> {
  try {
    const snap = await getDoc(doc(db, 'admins', uid));
    return snap.exists();
  } catch {
    return false;
  }
}

/** Live subscription to real voice rooms in Firestore. */
export function subscribeRooms(
  onData: (rooms: VoiceRoomDoc[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const path = 'rooms';
  const q = query(collection(db, path), limit(60));
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs
        .map((d) => d.data() as VoiceRoomDoc)
        .sort((a, b) => b.listeners - a.listeners);
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (e) {
        onError?.(e instanceof Error ? e : new Error(String(e)));
      }
    }
  );
}

/** Create a real voice room owned by the authenticated user. */
export async function createRealRoom(params: {
  title: string;
  hostId: string;
  hostName: string;
  country: CountryCode;
  category: 'Party' | 'Chat';
  tag: string;
  theme: RoomSummary['theme'];
  isLocked?: boolean;
}): Promise<string> {
  const roomId = `room-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const path = `rooms/${roomId}`;
  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'rooms', roomId), {
      id: roomId,
      title: params.title.trim().slice(0, 80),
      hostId: params.hostId,
      hostName: params.hostName.trim().slice(0, 80),
      country: params.country,
      category: params.category,
      listeners: 1,
      theme: params.theme,
      tag: (params.tag.trim() || 'مجلس صوتي').slice(0, 40),
      isLocked: Boolean(params.isLocked),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    batch.set(
      doc(db, 'publicProfiles', params.hostId),
      {
        ownedRoomId: roomId,
        currentRoomId: roomId,
        roomLocked: Boolean(params.isLocked),
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
    await batch.commit();
    return roomId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteRealRoom(roomId: string): Promise<void> {
  const path = `rooms/${roomId}`;
  try {
    await deleteDoc(doc(db, 'rooms', roomId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function toggleRoomLock(roomId: string, isLocked: boolean): Promise<void> {
  const path = `rooms/${roomId}`;
  try {
    await updateDoc(doc(db, 'rooms', roomId), {
      isLocked,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

/** Live subscription to non-PII public profiles for discovery and leaderboards. */
export function subscribePublicProfiles(
  onData: (profiles: PublicProfileDoc[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const path = 'publicProfiles';
  const q = query(collection(db, path), limit(100));
  return onSnapshot(
    q,
    (snap) => {
      onData(snap.docs.map((d) => d.data() as PublicProfileDoc));
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (e) {
        onError?.(e instanceof Error ? e : new Error(String(e)));
      }
    }
  );
}

/** Sync owner's edited non-PII fields across /users/{uid} and /publicProfiles/{uid}. */
export async function updateOwnProfileInFirestore(
  uid: string,
  patch: { displayName?: string; bio?: string; country?: CountryCode }
): Promise<void> {
  const clean: Record<string, unknown> = { updatedAt: serverTimestamp() };
  if (patch.displayName !== undefined) clean.displayName = patch.displayName.trim().slice(0, 80);
  if (patch.bio !== undefined) clean.bio = patch.bio.trim().slice(0, 300);
  if (patch.country !== undefined) clean.country = patch.country;
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'users', uid), clean);
    batch.update(doc(db, 'publicProfiles', uid), clean);
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${uid}`);
  }
}

/** Real per-user follow toggle persisted under /users/{uid}/follows/{targetUid}. */
export async function toggleFollowInFirestore(
  myUid: string,
  target: { uid: string; displayName: string; country?: string },
  currentlyFollowing: boolean
): Promise<void> {
  const path = `users/${myUid}/follows/${target.uid}`;
  try {
    const ref = doc(db, 'users', myUid, 'follows', target.uid);
    if (currentlyFollowing) {
      await deleteDoc(ref);
    } else {
      await setDoc(ref, {
        targetUid: target.uid,
        displayName: target.displayName.slice(0, 80),
        country: (target.country || 'DZ').slice(0, 4),
        createdAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function blockUserInFirestore(
  myUid: string,
  target: { uid: string; displayName: string; country?: string }
): Promise<void> {
  const path = `users/${myUid}/blocks/${target.uid}`;
  try {
    await setDoc(doc(db, 'users', myUid, 'blocks', target.uid), {
      targetUid: target.uid,
      displayName: target.displayName.slice(0, 80),
      country: (target.country || 'DZ').slice(0, 4),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function unblockUserInFirestore(myUid: string, targetUid: string): Promise<void> {
  const path = `users/${myUid}/blocks/${targetUid}`;
  try {
    await deleteDoc(doc(db, 'users', myUid, 'blocks', targetUid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function subscribeUserRelations(
  uid: string,
  kind: 'follows' | 'blocks',
  onData: (items: { targetUid: string; displayName: string; country?: string }[]) => void
): Unsubscribe {
  const q = query(collection(db, 'users', uid, kind), limit(100));
  return onSnapshot(
    q,
    (snap) => {
      onData(
        snap.docs.map((d) => {
          const data = d.data() as { targetUid: string; displayName: string; country?: string };
          return {
            targetUid: data.targetUid || d.id,
            displayName: data.displayName || 'مستخدم',
            country: data.country,
          };
        })
      );
    },
    () => onData([])
  );
}

/** OWNER / ADMIN ONLY: live subscription to all registered user accounts (with real email/phone/UID). */
export function subscribeAllUsersAdmin(
  onData: (users: FirestoreUserWallet[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const path = 'users';
  const q = query(collection(db, path), limit(200));
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs
        .map((d) => d.data() as FirestoreUserWallet)
        .sort((a, b) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0));
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (e) {
        onError?.(e instanceof Error ? e : new Error(String(e)));
      }
    }
  );
}

/** OWNER / ADMIN ONLY: update user coins, diamonds, VIP points, or ban status atomically. */
export async function adminUpdateUserAccount(
  targetUid: string,
  patch: {
    coins?: number;
    diamonds?: number;
    vipPoints?: number;
    banned?: boolean;
    role?: UserRole;
  }
): Promise<void> {
  const path = `users/${targetUid}`;
  try {
    const userPatch: Record<string, unknown> = { updatedAt: serverTimestamp() };
    const pubPatch: Record<string, unknown> = { updatedAt: serverTimestamp() };
    if (patch.coins !== undefined) userPatch.coins = Math.max(0, Math.floor(patch.coins));
    if (patch.diamonds !== undefined) userPatch.diamonds = Math.max(0, Math.floor(patch.diamonds));
    if (patch.vipPoints !== undefined) {
      const pts = Math.max(0, Math.floor(patch.vipPoints));
      const tier = resolveVipTierFromPoints(pts);
      userPatch.vipPoints = pts;
      userPatch.vipTier = tier;
      pubPatch.vipTier = tier;
    }
    if (patch.banned !== undefined) userPatch.banned = patch.banned;
    if (patch.role !== undefined) userPatch.role = patch.role;

    const batch = writeBatch(db);
    batch.update(doc(db, 'users', targetUid), userPatch);
    if (Object.keys(pubPatch).length > 1) {
      batch.set(doc(db, 'publicProfiles', targetUid), pubPatch, { merge: true });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

/** OWNER ONLY (verified Ahmeddjedili07@gmail.com): list/grant/revoke delegated admins. */
export function subscribeAdminGrants(
  onData: (admins: AdminGrantDoc[]) => void
): Unsubscribe {
  const q = query(collection(db, 'admins'), limit(50));
  return onSnapshot(
    q,
    (snap) => onData(snap.docs.map((d) => d.data() as AdminGrantDoc)),
    () => onData([])
  );
}

export async function grantAdminByUid(uid: string, note: string): Promise<void> {
  const cleanUid = uid.trim();
  const path = `admins/${cleanUid}`;
  try {
    await setDoc(doc(db, 'admins', cleanUid), {
      uid: cleanUid,
      note: note.trim().slice(0, 120),
      grantedBy: ADMIN_EMAIL,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function revokeAdminByUid(uid: string): Promise<void> {
  const path = `admins/${uid}`;
  try {
    await deleteDoc(doc(db, 'admins', uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function subscribeAgencyConfig(
  onData: (config: AppAgencyConfig | null) => void
): Unsubscribe {
  return onSnapshot(
    doc(db, 'appConfig', 'agency'),
    (snap) => onData(snap.exists() ? (snap.data() as AppAgencyConfig) : null),
    () => onData(null)
  );
}

export async function saveAgencyConfig(config: {
  agencyName: string;
  agencyId: string;
  contactNote: string;
}): Promise<void> {
  const path = 'appConfig/agency';
  try {
    await setDoc(doc(db, 'appConfig', 'agency'), {
      agencyName: config.agencyName.trim().slice(0, 80),
      agencyId: config.agencyId.trim().slice(0, 64),
      contactNote: config.contactNote.trim().slice(0, 240),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
