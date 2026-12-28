import {
  collection,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  onSnapshot,
  query,
  runTransaction,
  serverTimestamp,
  where,
  writeBatch,
  type Timestamp,
  type Unsubscribe,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { RECHARGE_PACKAGES, type OfficialCoinPackage } from '../data/assets';
import { db, handleFirestoreError, OperationType } from './firebase';

export type AuthProviderKind = 'email' | 'phone' | 'google';
export type UserRole = 'owner' | 'admin' | 'user';

export interface FirestoreUserWallet {
  uid: string;
  accountId?: string;
  displayName: string;
  email?: string;
  phoneNumber?: string;
  authProvider?: AuthProviderKind;
  role?: UserRole;
  banned?: boolean;
  country?: string;
  bio?: string;
  coins: number;
  diamonds: number;
  vipPoints: number;
  vipTier: number;
  lastActiveAt?: Timestamp | null;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface FirestoreRechargeOrder {
  id: string;
  userId: string;
  userName: string;
  packageId: string;
  coins: number;
  vipPoints: number;
  priceUsd: number;
  priceLabel: string;
  channel: 'agency_request';
  status: 'pending' | 'approved' | 'rejected';
  createdAt?: Timestamp | null;
}

export interface FirestoreWalletInvoice {
  id: string;
  userId: string;
  type: 'recharge_request' | 'recharge' | 'exchange' | 'vip' | 'gift';
  title: string;
  amountLabel: string;
  deltaCoins?: number;
  deltaVipPoints?: number;
  deltaDiamonds?: number;
  priceUsd?: string;
  status: 'pending' | 'completed' | 'rejected';
  createdAt?: Timestamp | null;
}

export const ADMIN_EMAIL = 'Ahmeddjedili07@gmail.com';
export const OWNER_ACCOUNT_ID = '111141';
const NUMERIC_ACCOUNT_ID_REGEX = /^[0-9]{6,8}$/;

export function isValidNumericAccountId(id: string | undefined | null): id is string {
  return typeof id === 'string' && NUMERIC_ACCOUNT_ID_REGEX.test(id);
}

/**
 * Generates a random digits-only account ID of length 6, 7, or 8 digits.
 * Never returns the owner-reserved ID '111141' or leading zeros.
 */
function generateRandomNumericAccountId(): string {
  const lengths = [6, 7, 8] as const;
  const len = lengths[Math.floor(Math.random() * lengths.length)];
  const min = Math.pow(10, len - 1);
  const max = Math.pow(10, len) - 1;
  let candidate = OWNER_ACCOUNT_ID;
  while (candidate === OWNER_ACCOUNT_ID) {
    const val = Math.floor(min + Math.random() * (max - min + 1));
    candidate = String(val);
  }
  return candidate;
}

export function isUserAdminEmail(user: User | null): boolean {
  return Boolean(
    user &&
      user.emailVerified &&
      user.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase()
  );
}

export function detectAuthProvider(user: User): AuthProviderKind {
  const providerIds = user.providerData.map((p) => p.providerId);
  if (providerIds.includes('google.com')) return 'google';
  if (providerIds.includes('phone') || (!user.email && user.phoneNumber)) return 'phone';
  return 'email';
}

export function resolveSafeDisplayName(user: User, preferred?: string): string {
  const candidate =
    preferred?.trim() ||
    user.displayName?.trim() ||
    user.email?.split('@')[0]?.trim() ||
    (user.phoneNumber ? `مستخدم ${user.phoneNumber.slice(-4)}` : 'مستخدم لمتنا');
  return candidate.slice(0, 80) || 'مستخدم لمتنا';
}

/**
 * Ensures a clean real account document exists in /users/{uid},
 * atomically reserves a unique permanent numeric accountId (6-8 digits) in /accountIds/{accountId}
 * (strictly '111141' for verified Ahmeddjedili07@gmail.com),
 * preserves the exact E.164 phoneNumber on /users/{uid},
 * AND mirrors ONLY non-PII fields into /publicProfiles/{uid}.
 */
export async function ensureUserWalletDoc(
  user: User,
  options?: { displayName?: string; country?: string }
): Promise<string> {
  const path = `users/${user.uid}`;
  const provider = detectAuthProvider(user);
  const safeName = resolveSafeDisplayName(user, options?.displayName);
  const safeCountry = (options?.country || 'DZ').toUpperCase().slice(0, 4);
  const isOwner = isUserAdminEmail(user);
  const verifiedPhone = user.phoneNumber?.trim().slice(0, 30) || '';

  try {
    const assignedAccountId = await runTransaction(db, async (tx) => {
      const userRef = doc(db, 'users', user.uid);
      const publicRef = doc(db, 'publicProfiles', user.uid);
      const [userSnap, pubSnap] = await Promise.all([tx.get(userRef), tx.get(publicRef)]);

      const existingUser = userSnap.exists()
        ? (userSnap.data() as Partial<FirestoreUserWallet>)
        : null;
      const existingPub = pubSnap.exists()
        ? (pubSnap.data() as { accountId?: string })
        : null;

      let chosenAccountId = '';
      let needReserve = false;

      if (isOwner) {
        chosenAccountId = OWNER_ACCOUNT_ID;
        const reserveRef = doc(db, 'accountIds', OWNER_ACCOUNT_ID);
        const reserveSnap = await tx.get(reserveRef);
        if (!reserveSnap.exists()) {
          needReserve = true;
        }
      } else if (
        existingUser &&
        isValidNumericAccountId(existingUser.accountId) &&
        existingUser.accountId !== OWNER_ACCOUNT_ID
      ) {
        chosenAccountId = existingUser.accountId;
      } else {
        // Reserve a brand-new unique 6-8 digit numeric account ID atomically
        for (let attempt = 0; attempt < 10; attempt++) {
          const candidate = generateRandomNumericAccountId();
          const reserveRef = doc(db, 'accountIds', candidate);
          const reserveSnap = await tx.get(reserveRef);
          if (!reserveSnap.exists()) {
            chosenAccountId = candidate;
            needReserve = true;
            break;
          }
        }
        if (!chosenAccountId) {
          throw new Error('تعذر توليد معرف رقمي فريد حاليًا. يرجى إعادة المحاولة.');
        }
      }

      if (needReserve) {
        tx.set(doc(db, 'accountIds', chosenAccountId), {
          accountId: chosenAccountId,
          uid: user.uid,
          createdAt: serverTimestamp(),
        });
      }

      if (!existingUser) {
        const payload: Record<string, unknown> = {
          uid: user.uid,
          accountId: chosenAccountId,
          displayName: safeName,
          authProvider: provider,
          role: isOwner ? 'owner' : 'user',
          banned: false,
          country: safeCountry,
          bio: '',
          coins: 0,
          diamonds: 0,
          vipPoints: 0,
          vipTier: 0,
          lastActiveAt: serverTimestamp(),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        if (user.email) payload.email = user.email.slice(0, 120);
        if (verifiedPhone) payload.phoneNumber = verifiedPhone;
        tx.set(userRef, payload);
      } else {
        const patch: Record<string, unknown> = {
          lastActiveAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        if (!existingUser.authProvider) patch.authProvider = provider;
        if (typeof existingUser.banned !== 'boolean') patch.banned = false;
        if (!existingUser.country) patch.country = safeCountry;
        if (isOwner && existingUser.role !== 'owner') patch.role = 'owner';
        else if (!existingUser.role) patch.role = 'user';
        if (existingUser.accountId !== chosenAccountId) {
          patch.accountId = chosenAccountId;
        }
        if (verifiedPhone && existingUser.phoneNumber !== verifiedPhone) {
          patch.phoneNumber = verifiedPhone;
        }
        if (options?.displayName && options.displayName.trim() !== existingUser.displayName) {
          patch.displayName = safeName;
        }
        tx.update(userRef, patch);
      }

      // Mirror ONLY non-PII fields into /publicProfiles/{uid} (NO email, NO phoneNumber)
      if (!existingPub) {
        const pubPayload: Record<string, unknown> = {
          uid: user.uid,
          accountId: chosenAccountId,
          displayName: safeName,
          country: safeCountry,
          bio: '',
          vipTier: 0,
          charmLevel: 1,
          wealthLevel: 1,
          cpScore: 0,
          isOnline: true,
          roomLocked: false,
          lastActiveAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        if (user.photoURL && user.photoURL.length <= 500) {
          pubPayload.photoURL = user.photoURL;
        }
        tx.set(publicRef, pubPayload);
      } else {
        const pubPatch: Record<string, unknown> = {
          isOnline: true,
          lastActiveAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        if (existingPub.accountId !== chosenAccountId) {
          pubPatch.accountId = chosenAccountId;
        }
        if (options?.displayName) pubPatch.displayName = safeName;
        if (options?.country) pubPatch.country = safeCountry;
        tx.update(publicRef, pubPatch);
      }

      return chosenAccountId;
    });

    return assignedAccountId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function subscribeUserWallet(
  uid: string,
  onData: (wallet: FirestoreUserWallet | null) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const path = `users/${uid}`;
  return onSnapshot(
    doc(db, 'users', uid),
    (snap) => {
      if (!snap.exists()) {
        onData(null);
        return;
      }
      onData(snap.data() as FirestoreUserWallet);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.GET, path);
      } catch (e) {
        onError?.(e instanceof Error ? e : new Error(String(e)));
      }
    }
  );
}

export function subscribeUserInvoices(
  uid: string,
  onData: (invoices: FirestoreWalletInvoice[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const path = `users/${uid}/invoices`;
  const q = query(
    collection(db, 'users', uid, 'invoices'),
    where('userId', '==', uid),
    limit(50)
  );
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<FirestoreWalletInvoice, 'id'>) }))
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

export function subscribeActiveRechargePackages(
  onData: (packages: OfficialCoinPackage[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const path = 'rechargePackages';
  const q = query(
    collection(db, path),
    where('active', '==', true),
    limit(20)
  );
  return onSnapshot(
    q,
    (snap) => {
      if (snap.empty) {
        onData([]);
        return;
      }
      const items = snap.docs
        .map((d) => {
          const raw = d.data() as {
            id: string;
            order: number;
            coins: number;
            vipPoints: number;
            priceUsd: number;
            priceLabel: string;
          };
          return {
            id: raw.id || d.id,
            order: raw.order,
            coins: raw.coins,
            vipPoints: Math.floor(raw.coins / 1000), // Enforce exact 1,000 Coins = 1 VIP Point
            priceUsd: raw.priceUsd,
            price: raw.priceLabel,
          };
        })
        .sort((a, b) => a.order - b.order);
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

/** Explicit admin-only action to write the 8 official Coin & VIP packages into Firestore lamtna2. */
export async function seedOfficialRechargePackages(): Promise<void> {
  const path = 'rechargePackages';
  try {
    const batch = writeBatch(db);
    for (const pkg of RECHARGE_PACKAGES) {
      batch.set(doc(db, path, pkg.id), {
        id: pkg.id,
        order: pkg.order,
        coins: pkg.coins,
        vipPoints: Math.floor(pkg.coins / 1000),
        priceUsd: pkg.priceUsd,
        priceLabel: pkg.price,
        active: true,
      });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

/** Atomically submits a real pending agency recharge order + invoice inside Firestore. */
export async function submitAgencyRechargeOrder(
  user: User,
  pkg: OfficialCoinPackage
): Promise<string> {
  const orderId = `ord-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const path = `rechargeOrders/${orderId}`;
  const exactVipPoints = Math.floor(pkg.coins / 1000);
  const safeName = (user.displayName || user.email?.split('@')[0] || 'مستخدم لمتنا').slice(0, 80);

  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'rechargeOrders', orderId), {
      userId: user.uid,
      userName: safeName,
      packageId: pkg.id,
      coins: pkg.coins,
      vipPoints: exactVipPoints,
      priceUsd: pkg.priceUsd,
      priceLabel: pkg.price,
      channel: 'agency_request',
      status: 'pending',
      createdAt: serverTimestamp(),
    });
    batch.set(doc(db, 'users', user.uid, 'invoices', orderId), {
      userId: user.uid,
      type: 'recharge_request',
      title: `طلب شحن ${pkg.coins.toLocaleString('en-US')} كوينز (${exactVipPoints.toLocaleString('en-US')} نقطة VIP)`,
      amountLabel: `+${pkg.coins.toLocaleString('en-US')}`,
      deltaCoins: pkg.coins,
      deltaVipPoints: exactVipPoints,
      priceUsd: pkg.price,
      status: 'pending',
      createdAt: serverTimestamp(),
    });
    await batch.commit();
    return orderId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function subscribeUserRechargeOrders(
  uid: string,
  isAdmin: boolean,
  onData: (orders: FirestoreRechargeOrder[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const path = 'rechargeOrders';
  const q = isAdmin
    ? query(collection(db, path), limit(50))
    : query(collection(db, path), where('userId', '==', uid), limit(30));
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<FirestoreRechargeOrder, 'id'>) }))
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

/** Calculates exact VIP tier (1..10 strictly, NO VIP 11+) from cumulative VIP points. */
export function resolveVipTierFromPoints(points: number): number {
  const thresholds: [number, number][] = [
    [10, 500_000],
    [9, 300_000],
    [8, 100_000],
    [7, 80_000],
    [6, 30_000],
    [5, 20_000],
    [4, 10_000],
    [3, 4_000],
    [2, 2_000],
    [1, 500],
  ];
  for (const [tier, req] of thresholds) {
    if (points >= req) return tier;
  }
  return 0;
}

/** Admin-only atomic approval: increments coins & exact VIP points on user wallet, updates order & invoice. */
export async function approveRechargeOrder(order: FirestoreRechargeOrder): Promise<void> {
  const path = `rechargeOrders/${order.id}`;
  try {
    const walletRef = doc(db, 'users', order.userId);
    const walletSnap = await getDoc(walletRef);
    if (!walletSnap.exists()) {
      throw new Error('محفظة المستخدم غير موجودة في قاعدة البيانات.');
    }
    const currentVip = Number(walletSnap.data()?.vipPoints ?? 0);
    const nextVip = currentVip + order.vipPoints;
    const nextTier = resolveVipTierFromPoints(nextVip);

    const batch = writeBatch(db);
    batch.update(doc(db, 'rechargeOrders', order.id), {
      status: 'approved',
    });
    batch.update(doc(db, 'users', order.userId, 'invoices', order.id), {
      status: 'completed',
    });
    batch.update(walletRef, {
      coins: increment(order.coins),
      vipPoints: increment(order.vipPoints),
      vipTier: nextTier,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function rejectRechargeOrder(order: FirestoreRechargeOrder): Promise<void> {
  const path = `rechargeOrders/${order.id}`;
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'rechargeOrders', order.id), {
      status: 'rejected',
    });
    batch.update(doc(db, 'users', order.userId, 'invoices', order.id), {
      status: 'rejected',
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function countFirestorePackages(): Promise<number> {
  try {
    const snap = await getDocs(query(collection(db, 'rechargePackages'), limit(20)));
    return snap.size;
  } catch {
    return 0;
  }
}
