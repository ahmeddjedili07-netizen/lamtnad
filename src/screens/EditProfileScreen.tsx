import React, { useState, useRef } from 'react';
import { ChevronRight, ChevronLeft, Camera, Plus, X } from 'lucide-react';
import { COUNTRY_META } from '../data/assets';
import type { CountryCode, UserProfile } from '../types/app';
import { readAndCompressImage } from '../utils/imageUpload';
import { AvatarCircle, RoyalImage } from '../components/AvatarWithFrame';
import { CountryFlag, VipMiniBadge } from '../components/LuxuryAssets';

interface EditProfileProps {
  profile: UserProfile;
  onUpdateProfile: (patch: Partial<UserProfile>) => void;
  onToast: (msg: string) => void;
  onBack: () => void;
}

export const EditProfileScreen: React.FC<EditProfileProps> = ({
  profile,
  onUpdateProfile,
  onToast,
  onBack,
}) => {
  const [showAvatarSheet, setShowAvatarSheet] = useState(false);
  const [editingField, setEditingField] = useState<'name' | 'country' | 'birthDate' | 'bio' | null>(null);
  const [draft, setDraft] = useState('');
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const gifInputRef = useRef<HTMLInputElement>(null);
  const albumInputRef = useRef<HTMLInputElement>(null);

  const openEditor = (field: 'name' | 'country' | 'birthDate' | 'bio') => {
    setEditingField(field);
    setDraft(
      field === 'name'
        ? profile.name
        : field === 'country'
        ? profile.country
        : field === 'birthDate'
        ? profile.birthDate
        : profile.bio
    );
  };

  const saveEditor = () => {
    if (!editingField) return;
    if (editingField === 'name' && draft.trim()) {
      onUpdateProfile({ name: draft.trim() });
      onToast('تم تحديث الكنية بنجاح');
    } else if (editingField === 'country') {
      const code = draft as CountryCode;
      onUpdateProfile({ country: code, countryName: COUNTRY_META[code].nameEn });
      onToast(`تم تغيير الدولة إلى ${COUNTRY_META[code].nameAr}`);
    } else if (editingField === 'birthDate' && draft) {
      onUpdateProfile({ birthDate: draft });
      onToast('تم تحديث تاريخ الميلاد');
    } else if (editingField === 'bio') {
      onUpdateProfile({ bio: draft.trim() });
      onToast('تم تحديث السيرة الذاتية');
    }
    setEditingField(null);
  };

  const handleAvatarFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const dataUrl = await readAndCompressImage(file, 560, 0.84);
      onUpdateProfile({ avatar: dataUrl });
      onToast('تم تحديث الصورة الشخصية من المعرض بنجاح');
    } catch {
      onToast('تعذر تحميل الصورة المختارة');
    }
  };

  const handleAlbumFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (profile.album.length >= 8) {
      onToast('تم الوصول للحد الأقصى للألبوم (8 صور)');
      return;
    }
    try {
      const dataUrl = await readAndCompressImage(file, 720, 0.8);
      onUpdateProfile({
        album: [
          ...profile.album,
          { id: `alb-${Date.now()}`, label: file.name || 'صورة من المعرض', src: dataUrl, tint: 'from-slate-900 to-black' },
        ],
      });
      onToast('تمت إضافة الصورة من المعرض إلى ألبومك');
    } catch {
      onToast('تعذر إضافة الصورة المختارة');
    }
  };

  const handleAddAlbumPhoto = () => {
    if (profile.album.length >= 8) {
      onToast('تم الوصول للحد الأقصى للألبوم (8 صور)');
      return;
    }
    albumInputRef.current?.click();
  };

  const handleRemoveAlbumPhoto = (id: string) => {
    onUpdateProfile({ album: profile.album.filter((p) => p.id !== id) });
    onToast('تم حذف الصورة من الألبوم');
  };

  return (
    <div className="min-h-screen w-full bg-[#060916] pb-16">
      {/* Hidden Real Device Gallery Pickers */}
      <input
        ref={avatarInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleAvatarFileSelected}
      />
      <input
        ref={gifInputRef}
        type="file"
        accept="image/gif,image/*"
        className="hidden"
        onChange={handleAvatarFileSelected}
      />
      <input
        ref={albumInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleAlbumFileSelected}
      />
      <div className="max-w-2xl mx-auto px-4 sm:px-6 pt-4">
        {/* Top Bar */}
        <header className="relative flex items-center justify-center h-14 mb-8">
          <button
            type="button"
            onClick={onBack}
            aria-label="رجوع"
            className="absolute right-0 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full hover:bg-white/10 flex items-center justify-center text-white cursor-pointer"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
          <h1 className="text-xl font-bold text-white">تحرير</h1>
        </header>

        {/* Centered Avatar with Camera Badge */}
        <div className="flex justify-center mb-10">
          <div className="relative">
            <AvatarCircle
              src={profile.avatar}
              alt={profile.name}
              initials={profile.name[0]}
              sizeClass="w-28 h-28"
              ringClass="border-2 border-white/50 shadow-xl"
            />
            <button
              type="button"
              onClick={() => setShowAvatarSheet(true)}
              aria-label="تغيير الصورة الشخصية"
              className="w-9 h-9 rounded-full bg-white/90 hover:bg-white text-slate-900 flex items-center justify-center shadow-lg absolute bottom-0 left-0 cursor-pointer"
            >
              <Camera className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Album Section */}
        <section className="mb-9">
          <h2 className="text-base font-bold text-white mb-4 tabular-nums">
            ألبومي.. ({profile.album.length}/8)
          </h2>
          <div className="flex items-center gap-3 overflow-x-auto hide-scrollbar pb-2">
            {profile.album.map((photo) => (
              <div
                key={photo.id}
                className="relative w-24 h-24 rounded-2xl overflow-hidden shrink-0 border border-white/15 bg-black/40"
              >
                <RoyalImage src={photo.src} alt={photo.label} className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => handleRemoveAlbumPhoto(photo.id)}
                  aria-label="حذف الصورة"
                  className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-black/70 hover:bg-rose-600 text-white flex items-center justify-center cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
            {profile.album.length < 8 && (
              <button
                type="button"
                onClick={handleAddAlbumPhoto}
                aria-label="إضافة صورة جديدة"
                className="w-24 h-24 rounded-2xl bg-[#1F2130] hover:bg-[#2A2D40] border border-white/10 flex items-center justify-center text-white/50 hover:text-white shrink-0 transition-colors cursor-pointer"
              >
                <Plus className="w-8 h-8" />
              </button>
            )}
          </div>
          <p className="text-xs text-white/50 mt-2">اسحب وأسقط لتغيير الترتيب</p>
        </section>

        {/* My Profile Fields */}
        <section className="mb-9">
          <h2 className="text-base font-bold text-white mb-3">ملف التعريف الخاص بي</h2>
          <div className="divide-y divide-white/[0.08] border-y border-white/[0.08]">
            <button
              type="button"
              onClick={() => openEditor('name')}
              className="w-full py-4 flex items-center justify-between gap-4 hover:bg-white/[0.03] transition-colors cursor-pointer"
            >
              <span className="text-sm sm:text-base font-semibold text-white">كنيتك</span>
              <div className="flex items-center gap-2 text-white/75 min-w-0">
                <span className="text-sm sm:text-base truncate">{profile.name}</span>
                <ChevronLeft className="w-4 h-4 shrink-0" />
              </div>
            </button>

            <div className="w-full py-4 flex items-center justify-between gap-4">
              <span className="text-sm sm:text-base font-semibold text-white">الجنس</span>
              <span className="text-sm sm:text-base text-white/40 pl-6">
                {profile.gender === 'male' ? 'الذكر' : 'أنثى'}
              </span>
            </div>

            <button
              type="button"
              onClick={() => openEditor('country')}
              className="w-full py-4 flex items-center justify-between gap-4 hover:bg-white/[0.03] transition-colors cursor-pointer"
            >
              <span className="text-sm sm:text-base font-semibold text-white">الدولة/ البلد</span>
              <div className="flex items-center gap-2 text-white/75">
                <CountryFlag code={profile.country} className="w-5 h-3.5" />
                <span className="text-sm sm:text-base">{profile.countryName}</span>
                <ChevronLeft className="w-4 h-4 shrink-0" />
              </div>
            </button>

            <button
              type="button"
              onClick={() => openEditor('birthDate')}
              className="w-full py-4 flex items-center justify-between gap-4 hover:bg-white/[0.03] transition-colors cursor-pointer"
            >
              <span className="text-sm sm:text-base font-semibold text-white">تاريخ الميلاد</span>
              <div className="flex items-center gap-2 text-white/75 tabular-nums">
                <span className="text-sm sm:text-base">{profile.birthDate}</span>
                <ChevronLeft className="w-4 h-4 shrink-0" />
              </div>
            </button>

            <button
              type="button"
              onClick={() => openEditor('bio')}
              className="w-full py-4 flex items-center justify-between gap-4 hover:bg-white/[0.03] transition-colors cursor-pointer"
            >
              <span className="text-sm sm:text-base font-semibold text-white shrink-0">السيرة الذاتية</span>
              <div className="flex items-center gap-2 text-white/75 min-w-0">
                <span className="text-sm sm:text-base truncate max-w-[200px] sm:max-w-sm">
                  {profile.bio}
                </span>
                <ChevronLeft className="w-4 h-4 shrink-0" />
              </div>
            </button>
          </div>
        </section>

        {/* Relationship Display Toggles */}
        <section>
          <h2 className="text-base font-bold text-white mb-4">عرض العلاقات</h2>
          <div className="space-y-4">
            {[
              {
                label: 'عرض صور رمزية للعلاقات المزدوجة',
                checked: profile.showDualRelationAvatars,
                toggle: () =>
                  onUpdateProfile({ showDualRelationAvatars: !profile.showDualRelationAvatars }),
              },
              {
                label: 'عرض رسوم متحركة للعلاقات',
                checked: profile.showRelationAnimations,
                toggle: () =>
                  onUpdateProfile({ showRelationAnimations: !profile.showRelationAnimations }),
              },
            ].map((row) => (
              <div key={row.label} className="flex items-center justify-between gap-4 py-2">
                <span className="text-sm sm:text-base font-medium text-white">{row.label}</span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={row.checked}
                  onClick={row.toggle}
                  className={`relative w-12 h-7 rounded-full transition-colors cursor-pointer shrink-0 ${
                    row.checked ? 'bg-[#9333EA]' : 'bg-white/20'
                  }`}
                >
                  <span
                    className={`absolute top-1 w-5 h-5 rounded-full bg-white shadow transition-transform ${
                      row.checked ? 'left-1' : 'right-1'
                    }`}
                  />
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Avatar Action Sheet */}
      {showAvatarSheet && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-end justify-center"
          onClick={() => setShowAvatarSheet(false)}
        >
          <div
            className="w-full max-w-lg rounded-t-3xl bg-white text-slate-900 overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => {
                setShowAvatarSheet(false);
                avatarInputRef.current?.click();
              }}
              className="w-full py-4 text-base font-bold border-b border-slate-200 hover:bg-slate-50 cursor-pointer"
            >
              الصورة العادية (من المعرض)
            </button>
            <button
              type="button"
              onClick={() => {
                setShowAvatarSheet(false);
                gifInputRef.current?.click();
              }}
              className="w-full py-4 flex flex-col items-center gap-1 border-b-4 border-slate-100 hover:bg-slate-50 cursor-pointer"
            >
              <span className="text-base font-bold text-slate-900">صورة GIF (من المعرض)</span>
              <span className="inline-flex items-center gap-1.5 text-xs text-slate-600">
                <VipMiniBadge tier={6} />
                <span>استخدام مجاني</span>
              </span>
            </button>
            <button
              type="button"
              onClick={() => setShowAvatarSheet(false)}
              className="w-full py-4 text-base font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              إلغاء
            </button>
          </div>
        </div>
      )}

      {/* Field Editor Modal */}
      {editingField && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setEditingField(null)}
        >
          <div
            className="w-full max-w-sm rounded-3xl bg-[#15122A] border border-white/15 p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-bold text-white mb-4">
              {editingField === 'name'
                ? 'تعديل الكنية'
                : editingField === 'country'
                ? 'اختر الدولة'
                : editingField === 'birthDate'
                ? 'تاريخ الميلاد'
                : 'تعديل السيرة الذاتية'}
            </h3>

            {editingField === 'country' ? (
              <div className="grid grid-cols-2 gap-2 mb-5">
                {(Object.keys(COUNTRY_META) as CountryCode[]).map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setDraft(code)}
                    className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border text-sm font-medium cursor-pointer ${
                      draft === code
                        ? 'bg-purple-600/35 border-purple-400 text-white'
                        : 'bg-white/5 border-white/10 text-white/80 hover:bg-white/10'
                    }`}
                  >
                    <CountryFlag code={code} className="w-5 h-3.5" />
                    <span className="truncate">{COUNTRY_META[code].nameAr}</span>
                  </button>
                ))}
              </div>
            ) : editingField === 'bio' ? (
              <textarea
                rows={3}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                className="w-full rounded-xl bg-black/40 border border-white/20 p-3 text-sm text-white focus:outline-none focus:border-purple-400 mb-5"
              />
            ) : (
              <input
                type={editingField === 'birthDate' ? 'date' : 'text'}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                className="w-full h-12 rounded-xl bg-black/40 border border-white/20 px-4 text-sm text-white focus:outline-none focus:border-purple-400 mb-5"
              />
            )}

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setEditingField(null)}
                className="h-11 rounded-full bg-white/10 hover:bg-white/15 text-sm font-bold text-white cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="button"
                onClick={saveEditor}
                className="h-11 rounded-full bg-gradient-to-r from-[#7C3AED] to-[#9333EA] text-sm font-bold text-white hover:brightness-110 cursor-pointer"
              >
                حفظ
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
