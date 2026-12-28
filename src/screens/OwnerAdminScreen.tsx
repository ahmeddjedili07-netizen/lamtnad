import React, { useEffect, useState } from 'react';
import {
  ChevronRight,
  ShieldCheck,
  Users,
  Coins,
  Radio,
  Settings,
  Database,
  Copy,
  Ban,
  CheckCircle2,
  XCircle,
  Trash2,
  Plus,
  Lock,
  Unlock,
  UserPlus,
  Edit3,
  X,
  Building2,
  ExternalLink,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import { FIREBASE_DATABASE_ID, FIREBASE_PROJECT_ID } from '../lib/firebase';
import {
  ADMIN_EMAIL,
  OWNER_ACCOUNT_ID,
  approveRechargeOrder,
  isUserAdminEmail,
  rejectRechargeOrder,
  seedOfficialRechargePackages,
  subscribeUserRechargeOrders,
  type FirestoreRechargeOrder,
  type FirestoreUserWallet,
} from '../lib/walletFirestore';
import {
  adminUpdateUserAccount,
  deleteRealRoom,
  grantAdminByUid,
  revokeAdminByUid,
  saveAgencyConfig,
  subscribeAdminGrants,
  subscribeAgencyConfig,
  subscribeAllUsersAdmin,
  subscribeRooms,
  toggleRoomLock,
  type AdminGrantDoc,
  type VoiceRoomDoc,
} from '../lib/appFirestore';
import { CountryFlag } from '../components/LuxuryAssets';

interface OwnerAdminScreenProps {
  firebaseUser: User | null;
  isDelegatedAdmin: boolean;
  onOpenRechargeAgencyAdmin: () => void;
  onToast: (msg: string) => void;
  onBack: () => void;
}

type AdminTab = 'users' | 'orders' | 'rooms' | 'access' | 'firebase';

export const OwnerAdminScreen: React.FC<OwnerAdminScreenProps> = ({
  firebaseUser,
  isDelegatedAdmin,
  onOpenRechargeAgencyAdmin,
  onToast,
  onBack,
}) => {
  const isVerifiedOwner = isUserAdminEmail(firebaseUser);
  const canAccess = isVerifiedOwner || isDelegatedAdmin;

  const [tab, setTab] = useState<AdminTab>('users');
  const [users, setUsers] = useState<FirestoreUserWallet[]>([]);
  const [orders, setOrders] = useState<FirestoreRechargeOrder[]>([]);
  const [rooms, setRooms] = useState<VoiceRoomDoc[]>([]);
  const [adminGrants, setAdminGrants] = useState<AdminGrantDoc[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  const [editingUser, setEditingUser] = useState<FirestoreUserWallet | null>(null);
  const [coinsDraft, setCoinsDraft] = useState('0');
  const [diamondsDraft, setDiamondsDraft] = useState('0');
  const [vipPointsDraft, setVipPointsDraft] = useState('0');
  const [savingUser, setSavingUser] = useState(false);

  const [newAdminUid, setNewAdminUid] = useState('');
  const [newAdminNote, setNewAdminNote] = useState('');

  const [agencyName, setAgencyName] = useState('');
  const [agencyId, setAgencyId] = useState('');
  const [contactNote, setContactNote] = useState('');
  const [savingConfig, setSavingConfig] = useState(false);

  useEffect(() => {
    if (!canAccess || !firebaseUser) return;
    const unsubUsers = subscribeAllUsersAdmin(setUsers, (err) => {
      console.error('Admin users subscription error:', err);
    });
    const unsubOrders = subscribeUserRechargeOrders(firebaseUser.uid, true, setOrders);
    const unsubRooms = subscribeRooms(setRooms);
    const unsubAdmins = subscribeAdminGrants(setAdminGrants);
    const unsubAgency = subscribeAgencyConfig((cfg) => {
      if (cfg) {
        setAgencyName(cfg.agencyName || '');
        setAgencyId(cfg.agencyId || '');
        setContactNote(cfg.contactNote || '');
      }
    });
    return () => {
      unsubUsers();
      unsubOrders();
      unsubRooms();
      unsubAdmins();
      unsubAgency();
    };
  }, [canAccess, firebaseUser]);

  if (!canAccess) {
    return (
      <div className="min-h-screen w-full bg-[#090412] flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-3xl bg-[#190A24] border border-rose-400/40 p-7 text-center space-y-4">
          <div className="w-14 h-14 mx-auto rounded-full bg-rose-500/20 border border-rose-400/40 flex items-center justify-center">
            <ShieldCheck className="w-7 h-7 text-rose-300" />
          </div>
          <h1 className="text-xl font-extrabold text-white">غير مصرح بالدخول</h1>
          <p className="text-xs sm:text-sm text-white/70 leading-relaxed">
            لوحة المالك والإدارة مخصصة حصريًا لحساب المالك الرسمي الموثّق
            <span className="block font-bold text-[#FFE066] mt-1" dir="ltr">
              {ADMIN_EMAIL}
            </span>
            أو المشرفين المضافين من قِبله.
          </p>
          <button
            type="button"
            onClick={onBack}
            className="w-full h-11 rounded-full bg-white/10 hover:bg-white/20 text-sm font-bold text-white cursor-pointer"
          >
            العودة إلى التطبيق
          </button>
        </div>
      </div>
    );
  }

  const filteredUsers = users.filter((u) => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return true;
    return (
      u.displayName.toLowerCase().includes(q) ||
      (u.accountId || '').toLowerCase().includes(q) ||
      (u.email || '').toLowerCase().includes(q) ||
      (u.phoneNumber || '').toLowerCase().includes(q) ||
      u.uid.toLowerCase().includes(q)
    );
  });

  const openEditUser = (u: FirestoreUserWallet) => {
    setEditingUser(u);
    setCoinsDraft(String(u.coins));
    setDiamondsDraft(String(u.diamonds));
    setVipPointsDraft(String(u.vipPoints));
  };

  const handleSaveUserEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser || savingUser) return;
    setSavingUser(true);
    try {
      await adminUpdateUserAccount(editingUser.uid, {
        coins: Number(coinsDraft) || 0,
        diamonds: Number(diamondsDraft) || 0,
        vipPoints: Number(vipPointsDraft) || 0,
      });
      onToast(`تم تحديث رصيد ومستوى VIP للمستخدم ${editingUser.displayName}`);
      setEditingUser(null);
    } catch {
      onToast('تعذر تحديث بيانات المستخدم — تحقق من صلاحيات Firestore.');
    } finally {
      setSavingUser(false);
    }
  };

  const handleToggleBan = async (u: FirestoreUserWallet) => {
    if (u.role === 'owner') {
      onToast('لا يمكن حظر حساب المالك الرسمي.');
      return;
    }
    try {
      await adminUpdateUserAccount(u.uid, { banned: !u.banned });
      onToast(!u.banned ? `تم حظر ${u.displayName}` : `تم إلغاء حظر ${u.displayName}`);
    } catch {
      onToast('تعذر تعديل حالة الحظر.');
    }
  };

  const handleGrantAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isVerifiedOwner || !newAdminUid.trim()) return;
    try {
      await grantAdminByUid(newAdminUid.trim(), newAdminNote.trim());
      setNewAdminUid('');
      setNewAdminNote('');
      onToast('تمت إضافة صلاحية مشرف بنجاح.');
    } catch {
      onToast('تعذر منح صلاحية المشرف — تحقق من صحة UID.');
    }
  };

  const handleSaveAgency = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingConfig(true);
    try {
      await saveAgencyConfig({ agencyName, agencyId, contactNote });
      onToast('تم حفظ بيانات الوكالة الرسمية في Firebase.');
    } catch {
      onToast('تعذر حفظ إعدادات الوكالة.');
    } finally {
      setSavingConfig(false);
    }
  };

  const pendingOrdersCount = orders.filter((o) => o.status === 'pending').length;

  return (
    <div className="min-h-screen w-full bg-[#090412] text-white pb-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-5">
        {/* Header */}
        <header className="flex items-center justify-between gap-3 mb-6 border-b border-[#FFD700]/20 pb-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onBack}
              aria-label="رجوع"
              className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer shrink-0"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-[#FFD700] shrink-0" />
                <h1 className="text-lg sm:text-xl font-extrabold gold-gradient-text truncate">
                  لوحة المالك والإدارة الرسمية
                </h1>
              </div>
              <p className="text-[11px] text-amber-200/75 truncate" dir="ltr">
                {ADMIN_EMAIL} · Firebase: {FIREBASE_PROJECT_ID}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenRechargeAgencyAdmin}
            className="px-3.5 h-10 rounded-full bg-emerald-600/80 hover:bg-emerald-500 text-xs font-bold text-white flex items-center gap-1.5 shrink-0 cursor-pointer"
          >
            <Building2 className="w-4 h-4" />
            <span className="hidden sm:inline">إدارة وكالات الشحن</span>
            <span className="sm:hidden">الوكالات</span>
          </button>
        </header>

        {/* Stats Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          {[
            { label: 'المستخدمون المسجلون', val: users.length, tone: 'text-[#FFE066]' },
            { label: 'طلبات شحن معلّقة', val: pendingOrdersCount, tone: 'text-amber-300' },
            { label: 'الغرف الصوتية', val: rooms.length, tone: 'text-emerald-300' },
            { label: 'المشرفون المعتمدون', val: adminGrants.length + 1, tone: 'text-purple-300' },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl bg-[#160820] border border-[#FFD700]/20 p-4 text-center"
            >
              <p className={`text-2xl font-extrabold tabular-nums ${stat.tone}`}>{stat.val}</p>
              <p className="text-[11px] text-white/65 mt-0.5">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto hide-scrollbar pb-2 mb-5">
          {[
            { id: 'users' as const, label: 'المستخدمون', icon: Users },
            { id: 'orders' as const, label: `طلبات الشحن (${pendingOrdersCount})`, icon: Coins },
            { id: 'rooms' as const, label: 'الغرف', icon: Radio },
            { id: 'access' as const, label: 'الصلاحيات والوكالة', icon: Settings },
            { id: 'firebase' as const, label: 'ربط Firebase', icon: Database },
          ].map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`h-10 px-4 rounded-full text-xs font-extrabold flex items-center gap-1.5 shrink-0 cursor-pointer border transition-colors ${
                  active
                    ? 'bg-gradient-to-l from-[#FFD700] to-[#D97706] text-[#1A0826] border-[#FEF08A]'
                    : 'bg-white/5 border-white/15 text-white/75 hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab 1: Registered Users (Real Email, Phone, UID) */}
        {tab === 'users' && (
          <div className="space-y-4">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="ابحث بالاسم أو المعرّف الرقمي (ID) أو البريد أو رقم الهاتف أو UID..."
              className="w-full h-11 rounded-2xl bg-[#160820] border border-white/15 px-4 text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-[#FFD700]"
            />

            {filteredUsers.length === 0 ? (
              <div className="rounded-3xl bg-[#160820] border border-white/10 py-14 text-center text-sm text-white/55">
                لا يوجد مستخدمون مسجلون مطابقون حاليًا
              </div>
            ) : (
              <div className="space-y-3">
                {filteredUsers.map((u) => (
                  <div
                    key={u.uid}
                    className={`rounded-2xl bg-[#160820] border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                      u.banned ? 'border-rose-500/50' : 'border-white/10'
                    }`}
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        {u.country && (
                          <CountryFlag
                            code={(u.country as Parameters<typeof CountryFlag>[0]['code']) || 'DZ'}
                            className="w-4 h-3"
                          />
                        )}
                        <span className="font-extrabold text-white">{u.displayName}</span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            u.role === 'owner'
                              ? 'bg-[#FFD700] text-[#1A0826]'
                              : u.role === 'admin'
                              ? 'bg-purple-600 text-white'
                              : 'bg-white/10 text-white/75'
                          }`}
                        >
                          {u.role === 'owner' ? 'مالك رسمي' : u.role === 'admin' ? 'مشرف' : 'عضو'}
                        </span>
                        {u.banned && (
                          <span className="px-2 py-0.5 rounded-full bg-rose-600 text-[10px] font-bold text-white">
                            محظور
                          </span>
                        )}
                        <span className="px-2 py-0.5 rounded-full bg-black/40 border border-white/10 text-[10px] text-white/65">
                          {u.authProvider === 'phone'
                            ? 'هاتف'
                            : u.authProvider === 'google'
                            ? 'Google'
                            : 'بريد'}
                        </span>
                      </div>

                      <div className="text-xs text-amber-100/80 space-y-1 pt-0.5" dir="ltr">
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              if (!u.accountId) return;
                              navigator.clipboard?.writeText(u.accountId).catch(() => {});
                              onToast(`تم نسخ المعرّف الرقمي: ${u.accountId}`);
                            }}
                            className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#FFD700]/15 border border-[#FFD700]/45 text-[#FFE066] font-extrabold tabular-nums cursor-pointer"
                          >
                            <span>ID: {u.accountId || '—'}</span>
                            <Copy className="w-3 h-3" />
                          </button>
                          {u.phoneNumber && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-cyan-500/15 border border-cyan-300/35 text-cyan-200 font-bold tabular-nums">
                              Phone: {u.phoneNumber}
                            </span>
                          )}
                        </div>
                        {u.email && <p>Email: {u.email}</p>}
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard?.writeText(u.uid).catch(() => {});
                            onToast(`تم نسخ UID: ${u.uid}`);
                          }}
                          className="inline-flex items-center gap-1.5 text-white/50 hover:text-[#FFE066] cursor-pointer text-[11px]"
                        >
                          <span>UID: {u.uid}</span>
                          <Copy className="w-3 h-3" />
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center gap-3 text-[11px] pt-1 tabular-nums">
                        <span className="text-[#FFE066]">
                          كوينز: {u.coins.toLocaleString('en-US')}
                        </span>
                        <span className="text-cyan-300">
                          ألماس: {u.diamonds.toLocaleString('en-US')}
                        </span>
                        <span className="text-purple-300">
                          VIP {u.vipTier} ({u.vipPoints.toLocaleString('en-US')} نقطة)
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => openEditUser(u)}
                        className="h-9 px-3 rounded-xl bg-amber-500/20 hover:bg-amber-500/35 border border-[#FFD700]/40 text-xs font-bold text-[#FFE066] flex items-center gap-1.5 cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>تعديل الرصيد</span>
                      </button>
                      {u.role !== 'owner' && (
                        <button
                          type="button"
                          onClick={() => handleToggleBan(u)}
                          className={`h-9 px-3 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer border ${
                            u.banned
                              ? 'bg-emerald-600/25 border-emerald-400/40 text-emerald-200'
                              : 'bg-rose-600/25 border-rose-400/40 text-rose-200'
                          }`}
                        >
                          <Ban className="w-3.5 h-3.5" />
                          <span>{u.banned ? 'فك الحظر' : 'حظر'}</span>
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Recharge Orders & Official 8 Packages */}
        {tab === 'orders' && (
          <div className="space-y-4">
            <div className="rounded-2xl bg-[#160820] border border-[#FFD700]/25 p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-extrabold text-white">باقات الكوينز و VIP الرسمية (8 باقات)</h2>
                <p className="text-xs text-white/60">
                  كل 1,000 كوينز = نقطة VIP واحدة. اضغط المزامنة لحفظها أو تحديثها في Firestore.
                </p>
              </div>
              <button
                type="button"
                onClick={async () => {
                  try {
                    await seedOfficialRechargePackages();
                    onToast('تمت مزامنة الباقات الـ 8 الرسمية بنجاح.');
                  } catch {
                    onToast('تعذرت مزامنة الباقات.');
                  }
                }}
                className="h-10 px-4 rounded-full bg-gradient-to-l from-[#FFD700] to-[#D97706] text-[#1A0826] text-xs font-extrabold cursor-pointer"
              >
                مزامنة الباقات في Firebase
              </button>
            </div>

            {orders.length === 0 ? (
              <div className="rounded-3xl bg-[#160820] border border-white/10 py-14 text-center text-sm text-white/55">
                لا توجد طلبات شحن مسجلة بعد
              </div>
            ) : (
              <div className="space-y-3">
                {orders.map((ord) => (
                  <div
                    key={ord.id}
                    className="rounded-2xl bg-[#160820] border border-white/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <p className="text-sm font-extrabold text-white">
                        {ord.userName} · {ord.coins.toLocaleString('en-US')} كوينز ({ord.priceLabel})
                      </p>
                      <p className="text-xs text-amber-200/80 tabular-nums">
                        +{ord.vipPoints.toLocaleString('en-US')} نقطة VIP · UID: {ord.userId}
                      </p>
                      <span
                        className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          ord.status === 'pending'
                            ? 'bg-amber-500/20 text-amber-200'
                            : ord.status === 'approved'
                            ? 'bg-emerald-500/20 text-emerald-200'
                            : 'bg-rose-500/20 text-rose-200'
                        }`}
                      >
                        {ord.status === 'pending'
                          ? 'قيد الانتظار'
                          : ord.status === 'approved'
                          ? 'معتمد'
                          : 'مرفوض'}
                      </span>
                    </div>

                    {ord.status === 'pending' && (
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              await approveRechargeOrder(ord);
                              onToast('تم اعتماد الطلب وإضافة الكوينز ونقاط VIP للمستخدم.');
                            } catch {
                              onToast('تعذر اعتماد الطلب.');
                            }
                          }}
                          className="h-9 px-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white flex items-center gap-1 cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>اعتماد</span>
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              await rejectRechargeOrder(ord);
                              onToast('تم رفض الطلب.');
                            } catch {
                              onToast('تعذر رفض الطلب.');
                            }
                          }}
                          className="h-9 px-3.5 rounded-xl bg-rose-600/80 hover:bg-rose-500 text-xs font-bold text-white flex items-center gap-1 cursor-pointer"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>رفض</span>
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Live Rooms */}
        {tab === 'rooms' && (
          <div className="space-y-3">
            {rooms.length === 0 ? (
              <div className="rounded-3xl bg-[#160820] border border-white/10 py-14 text-center text-sm text-white/55">
                لا توجد غرف صوتية مسجلة في قاعدة البيانات بعد
              </div>
            ) : (
              rooms.map((r) => (
                <div
                  key={r.id}
                  className="rounded-2xl bg-[#160820] border border-white/10 p-4 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <CountryFlag code={r.country} className="w-4 h-3" />
                      <p className="text-sm font-extrabold text-white truncate">{r.title}</p>
                    </div>
                    <p className="text-xs text-white/60 mt-0.5 tabular-nums">
                      المضيف: {r.hostName} · {r.listeners} مستمع · {r.isLocked ? 'مغلقة' : 'مفتوحة'}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={async () => {
                        await toggleRoomLock(r.id, !r.isLocked);
                        onToast(r.isLocked ? 'تم فتح الغرفة' : 'تم قفل الغرفة');
                      }}
                      className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center text-amber-200 cursor-pointer"
                      aria-label={r.isLocked ? 'فتح الغرفة' : 'قفل الغرفة'}
                    >
                      {r.isLocked ? <Unlock className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteRealRoom(r.id);
                        onToast('تم حذف الغرفة من قاعدة البيانات.');
                      }}
                      className="w-9 h-9 rounded-xl bg-rose-500/20 hover:bg-rose-500/35 flex items-center justify-center text-rose-300 cursor-pointer"
                      aria-label="حذف الغرفة"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Tab 4: Delegated Admins & Official Agency Config */}
        {tab === 'access' && (
          <div className="space-y-5">
            <div className="rounded-2xl bg-[#160820] border border-[#FFD700]/30 p-5 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-base font-extrabold text-[#FFE066]">إدارة المشرفين</h2>
                <span className="text-[11px] text-white/60" dir="ltr">
                  Owner: {ADMIN_EMAIL}
                </span>
              </div>

              {isVerifiedOwner && (
                <form onSubmit={handleGrantAdmin} className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <input
                    type="text"
                    value={newAdminUid}
                    onChange={(e) => setNewAdminUid(e.target.value)}
                    placeholder="Firebase UID للمشرف"
                    dir="ltr"
                    className="h-10 rounded-xl bg-black/45 border border-white/15 px-3 text-xs text-white focus:outline-none focus:border-[#FFD700]"
                  />
                  <input
                    type="text"
                    value={newAdminNote}
                    onChange={(e) => setNewAdminNote(e.target.value)}
                    placeholder="ملاحظة (اختياري)"
                    className="h-10 rounded-xl bg-black/45 border border-white/15 px-3 text-xs text-white focus:outline-none focus:border-[#FFD700]"
                  />
                  <button
                    type="submit"
                    className="h-10 rounded-xl bg-gradient-to-l from-[#FFD700] to-[#D97706] text-[#1A0826] text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <UserPlus className="w-4 h-4" />
                    <span>منح صلاحية مشرف</span>
                  </button>
                </form>
              )}

              <div className="space-y-2">
                <div className="rounded-xl bg-amber-500/10 border border-[#FFD700]/30 p-3 flex items-center justify-between text-xs">
                  <div>
                    <p className="font-extrabold text-[#FFE066]" dir="ltr">
                      {ADMIN_EMAIL} · ID: {OWNER_ACCOUNT_ID}
                    </p>
                    <p className="text-white/60">المالك الرسمي الأساسي — صلاحيات كاملة غير قابلة للإزالة</p>
                  </div>
                  <Lock className="w-4 h-4 text-[#FFD700]" />
                </div>

                {adminGrants.map((a) => (
                  <div
                    key={a.uid}
                    className="rounded-xl bg-black/35 border border-white/10 p-3 flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="font-bold text-white truncate" dir="ltr">{a.uid}</p>
                      {a.note && <p className="text-white/55">{a.note}</p>}
                    </div>
                    {isVerifiedOwner && (
                      <button
                        type="button"
                        onClick={async () => {
                          await revokeAdminByUid(a.uid);
                          onToast('تم سحب صلاحية المشرف.');
                        }}
                        className="px-3 py-1.5 rounded-lg bg-rose-500/20 text-rose-200 font-bold cursor-pointer"
                      >
                        إزالة
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <form
              onSubmit={handleSaveAgency}
              className="rounded-2xl bg-[#160820] border border-emerald-400/30 p-5 space-y-3"
            >
              <h2 className="text-base font-extrabold text-emerald-300">إعدادات الوكالة الرسمية</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={agencyName}
                  onChange={(e) => setAgencyName(e.target.value)}
                  maxLength={80}
                  placeholder="اسم الوكالة الرسمية"
                  className="h-11 rounded-xl bg-black/45 border border-white/15 px-3 text-sm text-white focus:outline-none focus:border-emerald-400"
                />
                <input
                  type="text"
                  value={agencyId}
                  onChange={(e) => setAgencyId(e.target.value)}
                  maxLength={64}
                  placeholder="معرّف الوكالة الرسمي (ID)"
                  className="h-11 rounded-xl bg-black/45 border border-white/15 px-3 text-sm text-white focus:outline-none focus:border-emerald-400"
                />
              </div>
              <input
                type="text"
                value={contactNote}
                onChange={(e) => setContactNote(e.target.value)}
                maxLength={240}
                placeholder="ملاحظة التواصل أو رابط التوثيق الرسمي"
                className="w-full h-11 rounded-xl bg-black/45 border border-white/15 px-3 text-sm text-white focus:outline-none focus:border-emerald-400"
              />
              <button
                type="submit"
                disabled={savingConfig}
                className="h-11 px-6 rounded-full bg-emerald-600 hover:bg-emerald-500 text-sm font-bold text-white inline-flex items-center gap-2 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>{savingConfig ? 'جارٍ الحفظ...' : 'حفظ بيانات الوكالة'}</span>
              </button>
            </form>
          </div>
        )}

        {/* Tab 5: Firebase Links & Configuration */}
        {tab === 'firebase' && (
          <div className="rounded-2xl bg-[#160820] border border-[#FFD700]/25 p-5 space-y-4 text-sm">
            <h2 className="text-base font-extrabold text-[#FFE066]">بيانات ربط Firebase الفعلية</h2>
            <div className="space-y-2 text-xs text-white/85" dir="ltr">
              <p>Project ID: <strong className="text-[#FFE066]">{FIREBASE_PROJECT_ID}</strong></p>
              <p>Firestore Database ID: <strong className="text-[#FFE066]">{FIREBASE_DATABASE_ID}</strong></p>
              <p>Owner Email: <strong className="text-emerald-300">{ADMIN_EMAIL}</strong></p>
              <p>Owner Reserved Numeric ID: <strong className="text-[#FFE066]">{OWNER_ACCOUNT_ID}</strong></p>
            </div>
            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href={`https://console.firebase.google.com/project/${FIREBASE_PROJECT_ID}/firestore/databases/${FIREBASE_DATABASE_ID}/data`}
                target="_blank"
                rel="noopener noreferrer"
                className="h-10 px-4 rounded-full bg-amber-500/20 border border-[#FFD700]/40 text-xs font-bold text-[#FFE066] inline-flex items-center gap-1.5"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>فتح قاعدة بيانات Firestore</span>
              </a>
              <a
                href={`https://console.firebase.google.com/project/${FIREBASE_PROJECT_ID}/authentication/providers`}
                target="_blank"
                rel="noopener noreferrer"
                className="h-10 px-4 rounded-full bg-purple-500/20 border border-purple-300/40 text-xs font-bold text-purple-200 inline-flex items-center gap-1.5"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>فتح مزودي تسجيل الدخول Auth</span>
              </a>
            </div>
            <p className="text-xs text-white/60 leading-relaxed">
              تأكد من تفعيل <strong>Email/Password</strong> و <strong>Phone</strong> و <strong>Google</strong> داخل Firebase Authentication → Sign-in method، وإضافة نطاق المعاينة ضمن Authorized domains لكي يعمل التحقق برسائل SMS وGoogle بشكل كامل.
            </p>
          </div>
        )}
      </div>

      {/* Edit User Modal */}
      {editingUser && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setEditingUser(null)}
        >
          <form
            onSubmit={handleSaveUserEdit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-3xl bg-[#1A0926] border border-[#FFD700]/40 p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-white truncate">
                تعديل حساب {editingUser.displayName}
              </h3>
              <button
                type="button"
                onClick={() => setEditingUser(null)}
                className="w-8 h-8 rounded-full hover:bg-white/10 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div>
              <label className="block text-xs font-bold text-white/75 mb-1">رصيد الكوينزات</label>
              <input
                type="number"
                min={0}
                value={coinsDraft}
                onChange={(e) => setCoinsDraft(e.target.value)}
                className="w-full h-11 rounded-xl bg-black/45 border border-white/15 px-3 text-sm text-white tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-white/75 mb-1">رصيد الألماس</label>
              <input
                type="number"
                min={0}
                value={diamondsDraft}
                onChange={(e) => setDiamondsDraft(e.target.value)}
                className="w-full h-11 rounded-xl bg-black/45 border border-white/15 px-3 text-sm text-white tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-white/75 mb-1">
                نقاط VIP (تُحدّث المستوى تلقائيًا وفق VIP 1–10)
              </label>
              <input
                type="number"
                min={0}
                value={vipPointsDraft}
                onChange={(e) => setVipPointsDraft(e.target.value)}
                className="w-full h-11 rounded-xl bg-black/45 border border-white/15 px-3 text-sm text-white tabular-nums"
              />
            </div>
            <button
              type="submit"
              disabled={savingUser}
              className="w-full h-11 rounded-full bg-gradient-to-l from-[#FFD700] to-[#D97706] text-[#1A0826] text-sm font-extrabold cursor-pointer disabled:opacity-60"
            >
              {savingUser ? 'جارٍ الحفظ...' : 'حفظ التعديلات في Firebase'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
