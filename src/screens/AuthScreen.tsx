import React, { useEffect, useRef, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  RecaptchaVerifier,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPhoneNumber,
  signInWithPopup,
  updateProfile,
  type ConfirmationResult,
  type User,
} from 'firebase/auth';
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  KeyRound,
  Lock,
  LogIn,
  Phone,
  ShieldCheck,
  User as UserIcon,
  UserPlus,
  X,
} from 'lucide-react';
import { APP_IMAGES } from '../data/assets';
import { ARAB_AND_TURKEY_COUNTRIES, formatE164Phone } from '../data/countries';
import type { CountryCode } from '../types/app';
import { auth, FIREBASE_PROJECT_ID, googleProvider } from '../lib/firebase';
import { ensureUserWalletDoc } from '../lib/walletFirestore';
import { CountryFlag } from '../components/LuxuryAssets';
import { RoyalImage } from '../components/AvatarWithFrame';

interface AuthScreenProps {
  onAuthenticated: (user: User) => void;
}

type ModalMode = null | 'phone' | 'email' | 'terms';
type EmailMode = 'login' | 'signup';

function getFirebaseErrorCode(err: unknown): string {
  if (typeof err === 'object' && err !== null && 'code' in err) {
    return String((err as { code?: unknown }).code || '');
  }
  return '';
}

function mapFirebaseAuthError(err: unknown): { message: string; code: string } {
  const code = getFirebaseErrorCode(err);
  switch (code) {
    case 'auth/operation-not-allowed':
      return {
        code,
        message:
          'طريقة الدخول هذه غير مفعّلة في لوحة Firebase Console لمشروع lamtna2. افتح Authentication → Sign-in method وفعّل Phone وEmail/Password وGoogle.',
      };
    case 'auth/billing-not-enabled':
      return {
        code,
        message:
          'إرسال رسائل SMS الفعلية يتطلب تفعيل خطة Blaze أو رصيد SMS في Firebase Console (أو استخدام أرقام اختبار مضافة من لوحة Phone Authentication).',
      };
    case 'auth/quota-exceeded':
      return {
        code,
        message:
          'تم تجاوز الحصة اليومية لرسائل SMS في مشروع Firebase. يرجى المراجعة من Firebase Console أو المحاولة لاحقًا.',
      };
    case 'auth/unauthorized-domain':
      return {
        code,
        message:
          'نطاق التطبيق الحالي غير مضاف في Authorized domains داخل Firebase Authentication → Settings.',
      };
    case 'auth/invalid-app-credential':
    case 'auth/captcha-check-failed':
      return {
        code,
        message:
          'تعذر التحقق الأمني reCAPTCHA. تأكد من حل مربع التحقق وإضافة نطاق التطبيق في Authorized domains داخل Firebase Console.',
      };
    case 'auth/invalid-email':
      return { code, message: 'البريد الإلكتروني غير صالح.' };
    case 'auth/email-already-in-use':
      return { code, message: 'هذا البريد الإلكتروني مسجل مسبقًا. يمكنك تسجيل الدخول مباشرة.' };
    case 'auth/weak-password':
      return { code, message: 'كلمة المرور ضعيفة (يجب أن تكون 6 أحرف على الأقل).' };
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return { code, message: 'البريد الإلكتروني أو كلمة المرور غير صحيحة.' };
    case 'auth/invalid-phone-number':
      return {
        code,
        message: 'رقم الهاتف غير صالح. تأكد من اختيار الدولة الصحيحة وإدخال كامل الرقم دون نقصان.',
      };
    case 'auth/missing-phone-number':
      return { code, message: 'يرجى إدخال رقم الهاتف أولاً.' };
    case 'auth/invalid-verification-code':
      return { code, message: 'رمز التحقق SMS غير صحيح. تأكد من الأرقام الستة وأعد المحاولة.' };
    case 'auth/code-expired':
      return { code, message: 'انتهت صلاحية رمز التحقق. يرجى إعادة إرسال رمز جديد.' };
    case 'auth/too-many-requests':
      return {
        code,
        message: 'تم إيقاف الطلبات مؤقتًا بسبب كثرة المحاولات. انتظر قليلاً ثم أعد المحاولة.',
      };
    case 'auth/popup-closed-by-user':
      return { code, message: 'تم إغلاق نافذة Google قبل إكمال تسجيل الدخول.' };
    case 'auth/popup-blocked':
      return {
        code,
        message: 'المتصفح منع فتح نافذة Google المنبثقة. اسمح بالنوافذ المنبثقة ثم أعد المحاولة.',
      };
    case 'auth/network-request-failed':
      return { code, message: 'تعذر الاتصال بالشبكة. تحقق من الإنترنت وحاول مرة أخرى.' };
    default:
      return {
        code: code || 'unknown',
        message:
          err instanceof Error && err.message
            ? err.message
            : 'تعذر إتمام العملية. تحقق من الاتصال وإعدادات Firebase.',
      };
  }
}

export const AuthScreen: React.FC<AuthScreenProps> = ({ onAuthenticated }) => {
  const [modal, setModal] = useState<ModalMode>(null);
  const [emailMode, setEmailMode] = useState<EmailMode>('login');

  const [country, setCountry] = useState<CountryCode>('DZ');
  const [phoneInput, setPhoneInput] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [confirmation, setConfirmation] = useState<ConfirmationResult | null>(null);
  const [sentPhoneE164, setSentPhoneE164] = useState<string>('');
  const [recaptchaReady, setRecaptchaReady] = useState(false);

  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [errorCode, setErrorCode] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  const recaptchaRef = useRef<RecaptchaVerifier | null>(null);
  const recaptchaMountRef = useRef<HTMLDivElement | null>(null);

  const selectedCountry =
    ARAB_AND_TURKEY_COUNTRIES.find((c) => c.code === country) ?? ARAB_AND_TURKEY_COUNTRIES[0];
  const normalizedPhonePreview = phoneInput.trim()
    ? formatE164Phone(selectedCountry.dialCode, phoneInput)
    : `${selectedCountry.dialCode}...`;

  const clearRecaptcha = () => {
    try {
      recaptchaRef.current?.clear();
    } catch {
      // Ignore already-cleared widget errors
    }
    recaptchaRef.current = null;
    if (recaptchaMountRef.current) {
      recaptchaMountRef.current.innerHTML = '';
    }
    setRecaptchaReady(false);
  };

  useEffect(() => {
    return () => {
      clearRecaptcha();
    };
  }, []);

  // Mount a visible reCAPTCHA widget cleanly whenever the Phone modal opens in step 1
  useEffect(() => {
    if (modal !== 'phone' || confirmation) {
      return;
    }
    const timer = window.setTimeout(() => {
      if (!recaptchaMountRef.current) return;
      clearRecaptcha();
      try {
        auth.languageCode = 'ar';
        const verifier = new RecaptchaVerifier(auth, recaptchaMountRef.current, {
          size: 'normal',
          callback: () => {
            setRecaptchaReady(true);
            setErrorMsg(null);
            setErrorCode(null);
          },
          'expired-callback': () => {
            setRecaptchaReady(false);
            setErrorMsg('انتهت صلاحية التحقق الأمني reCAPTCHA. يرجى التأشير عليه مجددًا.');
            setErrorCode('auth/captcha-check-failed');
          },
        });
        recaptchaRef.current = verifier;
        verifier.render().catch((renderErr) => {
          console.error('reCAPTCHA render error:', renderErr);
          const mapped = mapFirebaseAuthError(renderErr);
          setErrorMsg(mapped.message);
          setErrorCode(mapped.code);
        });
      } catch (initErr) {
        console.error('reCAPTCHA init error:', initErr);
        const mapped = mapFirebaseAuthError(initErr);
        setErrorMsg(mapped.message);
        setErrorCode(mapped.code);
      }
    }, 120);

    return () => {
      window.clearTimeout(timer);
    };
  }, [modal, confirmation]);

  const resetMessages = () => {
    setErrorMsg(null);
    setErrorCode(null);
    setInfoMsg(null);
  };

  const openModal = (next: ModalMode) => {
    resetMessages();
    if (next !== 'phone') {
      clearRecaptcha();
      setConfirmation(null);
      setOtpInput('');
    }
    setModal(next);
  };

  const handleGoogleSignIn = async () => {
    resetMessages();
    setBusy(true);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      await ensureUserWalletDoc(cred.user, { country });
      onAuthenticated(cred.user);
    } catch (err) {
      const mapped = mapFirebaseAuthError(err);
      setErrorMsg(mapped.message);
      setErrorCode(mapped.code);
    } finally {
      setBusy(false);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    resetMessages();
    const cleanEmail = email.trim();
    if (!cleanEmail) {
      setErrorMsg('يرجى إدخال البريد الإلكتروني.');
      return;
    }
    if (password.length < 6) {
      setErrorMsg('كلمة المرور يجب أن تكون 6 أحرف على الأقل.');
      return;
    }
    if (emailMode === 'signup' && !displayName.trim()) {
      setErrorMsg('يرجى إدخال الاسم الذي سيظهر في حسابك.');
      return;
    }

    setBusy(true);
    try {
      if (emailMode === 'signup') {
        const cred = await createUserWithEmailAndPassword(auth, cleanEmail, password);
        await updateProfile(cred.user, { displayName: displayName.trim().slice(0, 80) });
        await sendEmailVerification(cred.user).catch(() => {});
        await ensureUserWalletDoc(cred.user, {
          displayName: displayName.trim(),
          country,
        });
        setInfoMsg('تم إنشاء حسابك وحفظه في Firebase وإرسال رسالة تأكيد إلى بريدك الإلكتروني.');
        onAuthenticated(cred.user);
      } else {
        const cred = await signInWithEmailAndPassword(auth, cleanEmail, password);
        await ensureUserWalletDoc(cred.user, { country });
        onAuthenticated(cred.user);
      }
    } catch (err) {
      const mapped = mapFirebaseAuthError(err);
      setErrorMsg(mapped.message);
      setErrorCode(mapped.code);
    } finally {
      setBusy(false);
    }
  };

  const handleResetPassword = async () => {
    resetMessages();
    if (!email.trim()) {
      setErrorMsg('أدخل بريدك الإلكتروني أولاً ثم اضغط على نسيت كلمة المرور.');
      return;
    }
    setBusy(true);
    try {
      await sendPasswordResetEmail(auth, email.trim());
      setInfoMsg('تم إرسال رابط إعادة تعيين كلمة المرور إلى بريدك الإلكتروني.');
    } catch (err) {
      const mapped = mapFirebaseAuthError(err);
      setErrorMsg(mapped.message);
      setErrorCode(mapped.code);
    } finally {
      setBusy(false);
    }
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    resetMessages();
    const e164 = formatE164Phone(selectedCountry.dialCode, phoneInput);
    const digitsCount = e164.replace(/\D/g, '').length;
    if (digitsCount < 8 || digitsCount > 15) {
      setErrorMsg('رقم الهاتف غير مكتمل أو غير صحيح. تأكد من إدخال كامل الرقم مع رمز الدولة.');
      return;
    }
    if (!recaptchaRef.current) {
      setErrorMsg('مربع التحقق الأمني reCAPTCHA غير جاهز بعد. انتظر ثانية أو أعد فتح النافذة.');
      return;
    }
    if (!recaptchaReady) {
      setErrorMsg('يرجى التأشير على مربع "أنا لست برنامج روبوت" (reCAPTCHA) أولاً قبل إرسال الرمز.');
      return;
    }

    setBusy(true);
    try {
      auth.languageCode = 'ar';
      const result = await signInWithPhoneNumber(auth, e164, recaptchaRef.current);
      setSentPhoneE164(e164);
      setConfirmation(result);
      setInfoMsg(`تم إرسال رمز التحقق SMS إلى الرقم ${e164}`);
    } catch (err) {
      console.error('Phone Auth SMS send error:', err);
      const mapped = mapFirebaseAuthError(err);
      setErrorMsg(mapped.message);
      setErrorCode(mapped.code);
      // Re-render a clean reCAPTCHA widget after failure so retry works reliably
      setRecaptchaReady(false);
      window.setTimeout(() => {
        if (!recaptchaMountRef.current) return;
        clearRecaptcha();
        try {
          const fresh = new RecaptchaVerifier(auth, recaptchaMountRef.current, {
            size: 'normal',
            callback: () => {
              setRecaptchaReady(true);
              setErrorMsg(null);
              setErrorCode(null);
            },
            'expired-callback': () => setRecaptchaReady(false),
          });
          recaptchaRef.current = fresh;
          fresh.render().catch(() => {});
        } catch {
          // ignore
        }
      }, 200);
    } finally {
      setBusy(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    resetMessages();
    if (!confirmation) return;
    const code = otpInput.trim();
    if (code.length < 6) {
      setErrorMsg('أدخل رمز التحقق SMS المكوّن من 6 أرقام.');
      return;
    }
    setBusy(true);
    try {
      const cred = await confirmation.confirm(code);
      if (displayName.trim() && !cred.user.displayName) {
        await updateProfile(cred.user, { displayName: displayName.trim().slice(0, 80) }).catch(
          () => {}
        );
      }
      await ensureUserWalletDoc(cred.user, {
        displayName: displayName.trim() || undefined,
        country,
      });
      clearRecaptcha();
      onAuthenticated(cred.user);
    } catch (err) {
      console.error('Phone OTP confirm error:', err);
      const mapped = mapFirebaseAuthError(err);
      setErrorMsg(mapped.message);
      setErrorCode(mapped.code);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      dir="rtl"
      className="relative min-h-screen w-full overflow-hidden bg-[#1D0745] flex flex-col items-center justify-between"
    >
      {/* Full-bleed Clean Friends Collage Background */}
      <div className="fixed inset-0 pointer-events-none">
        <RoyalImage
          src={APP_IMAGES.loginCollageBg}
          alt="خلفية لمتنا الاجتماعية"
          className="w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#1A063B]/45 via-[#21074D]/20 to-[#18053B]/92" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(35,10,80,0.28),rgba(16,4,42,0.55))]" />
      </div>

      {/* Main Centered Content Column */}
      <div className="relative z-10 w-full max-w-md min-h-screen flex flex-col justify-between px-6 sm:px-8 pt-24 sm:pt-32 pb-8">
        {/* Top Wordmark (Matches screenshot exactly) */}
        <div className="text-center my-auto pb-12 sm:pb-16">
          <h1
            className="text-5xl sm:text-6xl font-black text-white tracking-wide flex items-center justify-center gap-3 flex-wrap"
            style={{
              textShadow: '0 6px 24px rgba(18, 4, 48, 0.92), 0 2px 6px rgba(0, 0, 0, 0.65)',
            }}
          >
            <span className="font-sans tracking-tight">LAMTNA</span>
            <span>لمتنا</span>
          </h1>
          <p
            className="mt-3 text-xl sm:text-2xl font-bold text-white/95 tracking-wide"
            style={{
              textShadow: '0 4px 16px rgba(18, 4, 48, 0.95)',
            }}
          >
            متعة • دردشة • أصدقاء جدد
          </p>
        </div>

        {/* Bottom Action Buttons (Exact screenshot stack & white rounded design) */}
        <div className="w-full space-y-3.5 sm:space-y-4">
          {errorMsg && modal === null && (
            <div className="rounded-2xl bg-rose-950/90 backdrop-blur-md border border-rose-400/50 p-3 flex items-start gap-2 text-xs text-rose-100 leading-relaxed shadow-xl">
              <AlertCircle className="w-4 h-4 text-rose-300 shrink-0 mt-0.5" />
              <span>
                {errorMsg}
                {errorCode && (
                  <span className="block mt-0.5 text-[10px] text-rose-200/75" dir="ltr">
                    {errorCode}
                  </span>
                )}
              </span>
            </div>
          )}

          {/* 1. Google Login */}
          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={busy}
            className="w-full h-14 sm:h-[60px] rounded-2xl bg-white/95 hover:bg-white active:scale-[0.99] text-[#151522] px-5 shadow-[0_10px_28px_rgba(10,3,28,0.45)] flex items-center justify-between transition-all disabled:opacity-65 cursor-pointer"
          >
            <span className="w-10 h-10 rounded-full flex items-center justify-center shrink-0">
              <svg viewBox="0 0 24 24" className="w-7 h-7" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.5 12.3c0-.8-.1-1.6-.2-2.4H12v4.5h6.5a5.6 5.6 0 0 1-2.4 3.7v3h3.9c2.3-2.1 3.5-5.2 3.5-8.8Z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.2 0 6-1.1 8-3l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.2 0-5.9-2.1-6.9-5H1.1v3.1A12 12 0 0 0 12 24Z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.1 14.2a7.2 7.2 0 0 1 0-4.4V6.7H1.1a12 12 0 0 0 0 10.6l4-3.1Z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A11.9 11.9 0 0 0 12 0 12 12 0 0 0 1.1 6.7l4 3.1c1-2.9 3.7-5 6.9-5Z"
                />
              </svg>
            </span>
            <span className="flex-1 text-center text-base sm:text-lg font-extrabold pl-10">
              {busy ? 'جارٍ تسجيل الدخول...' : 'تسجيل الدخول Google'}
            </span>
          </button>

          {/* 2. Phone Number Login */}
          <button
            type="button"
            onClick={() => openModal('phone')}
            disabled={busy}
            className="w-full h-14 sm:h-[60px] rounded-2xl bg-white/95 hover:bg-white active:scale-[0.99] text-[#151522] px-5 shadow-[0_10px_28px_rgba(10,3,28,0.45)] flex items-center justify-between transition-all disabled:opacity-65 cursor-pointer"
          >
            <span className="w-10 h-10 rounded-full flex items-center justify-center shrink-0">
              <Phone className="w-7 h-7 text-[#2DB3D4] fill-[#2DB3D4]" />
            </span>
            <span className="flex-1 text-center text-base sm:text-lg font-extrabold pl-10">
              تسجيل الدخول عبر رقم الهاتف
            </span>
          </button>

          {/* 3. Login by ID / Email & Password */}
          <button
            type="button"
            onClick={() => openModal('email')}
            disabled={busy}
            className="w-full h-14 sm:h-[60px] rounded-2xl bg-white/95 hover:bg-white active:scale-[0.99] text-[#151522] px-5 shadow-[0_10px_28px_rgba(10,3,28,0.45)] flex items-center justify-between transition-all disabled:opacity-65 cursor-pointer"
          >
            <span className="w-10 h-10 rounded-full bg-[#38BDF8] flex items-center justify-center shrink-0">
              <UserIcon className="w-6 h-6 text-white fill-white" />
            </span>
            <span className="flex-1 text-center text-base sm:text-lg font-extrabold pl-10">
              تسجيل دخول بالمعرف
            </span>
          </button>

          {/* Footer Privacy & Terms */}
          <div className="pt-4 text-center text-xs sm:text-sm font-medium text-white/90 leading-relaxed">
            <p>نوافق على</p>
            <button
              type="button"
              onClick={() => openModal('terms')}
              className="font-bold text-white underline underline-offset-4 hover:text-[#FFE066] cursor-pointer"
            >
              سياسة الخصوصية و شروط الخدمة
            </button>
          </div>
        </div>
      </div>

      {/* MODAL 1: Phone Number SMS OTP */}
      {modal === 'phone' && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => openModal(null)}
        >
          <div
            className="relative w-full max-w-md max-h-[92vh] overflow-y-auto rounded-3xl bg-[#19092C] border border-[#FFD700]/35 p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => openModal(null)}
              aria-label="إغلاق"
              className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white absolute top-4 left-4 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="text-center pt-1">
              <div className="w-12 h-12 mx-auto mb-2.5 rounded-2xl bg-[#2DB3D4]/20 border border-[#2DB3D4]/50 flex items-center justify-center">
                <Phone className="w-6 h-6 text-[#67E8F9]" />
              </div>
              <h2 className="text-lg font-extrabold text-white">تسجيل الدخول عبر رقم الهاتف</h2>
              <p className="text-xs text-white/65 mt-1">
                يتم إرسال رمز تحقق حقيقي عبر SMS وحفظ رقمك الدولي كاملاً في Firebase
              </p>
            </div>

            {errorMsg && (
              <div className="rounded-2xl bg-rose-950/80 border border-rose-400/45 p-3 flex items-start gap-2 text-xs text-rose-100 leading-relaxed">
                <AlertCircle className="w-4 h-4 text-rose-300 shrink-0 mt-0.5" />
                <div>
                  <p>{errorMsg}</p>
                  {errorCode && (
                    <p className="mt-1 text-[10px] font-bold text-rose-200/80" dir="ltr">
                      Firebase code: {errorCode}
                    </p>
                  )}
                </div>
              </div>
            )}

            {infoMsg && (
              <div className="rounded-2xl bg-emerald-950/80 border border-emerald-400/45 p-3 flex items-start gap-2 text-xs text-emerald-100 leading-relaxed">
                <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0 mt-0.5" />
                <span>{infoMsg}</span>
              </div>
            )}

            <form
              onSubmit={confirmation ? handleVerifyOtp : handleSendOtp}
              className="space-y-3.5"
            >
              {!confirmation ? (
                <>
                  <div>
                    <label className="block text-xs font-bold text-white/75 mb-1.5">
                      الاسم (اختياري للمستخدمين الجدد)
                    </label>
                    <input
                      type="text"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      maxLength={80}
                      placeholder="مثال: أحمد"
                      className="w-full h-11 rounded-xl bg-black/45 border border-white/15 px-3.5 text-sm text-white placeholder:text-white/35 focus:outline-none focus:border-[#67E8F9]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-white/75 mb-1.5">
                      الدولة ورمز الاتصال (22 دولة عربية + تركيا)
                    </label>
                    <div className="relative flex items-center">
                      <div className="absolute right-3 pointer-events-none">
                        <CountryFlag code={country} className="w-5 h-3.5" />
                      </div>
                      <select
                        value={country}
                        onChange={(e) => setCountry(e.target.value as CountryCode)}
                        className="w-full h-11 rounded-xl bg-black/45 border border-white/15 pr-11 pl-8 text-sm text-white focus:outline-none focus:border-[#67E8F9] appearance-none"
                      >
                        {ARAB_AND_TURKEY_COUNTRIES.map((c) => (
                          <option key={c.code} value={c.code} className="bg-[#1A0826] text-white">
                            {c.nameAr} — {c.dialCode}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="w-4 h-4 text-white/50 absolute left-3 pointer-events-none" />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-white/75 mb-1.5">
                      رقم الهاتف الكامل
                    </label>
                    <div className="flex items-center gap-2" dir="ltr">
                      <span className="h-11 px-3 rounded-xl bg-black/55 border border-[#67E8F9]/35 text-[#67E8F9] text-sm font-extrabold flex items-center justify-center shrink-0 tabular-nums">
                        {selectedCountry.dialCode}
                      </span>
                      <input
                        type="tel"
                        inputMode="tel"
                        value={phoneInput}
                        onChange={(e) => setPhoneInput(e.target.value.replace(/[^\d+\s-]/g, ''))}
                        placeholder={selectedCountry.placeholder}
                        className="flex-1 h-11 rounded-xl bg-black/45 border border-white/15 px-3.5 text-sm text-white placeholder:text-white/35 focus:outline-none focus:border-[#67E8F9] tabular-nums"
                      />
                    </div>
                    <p className="mt-1.5 text-[11px] text-amber-200/80 flex items-center justify-between">
                      <span>الصيغة الدولية التي ستُحفظ في Firebase:</span>
                      <strong dir="ltr" className="tabular-nums text-white">
                        {normalizedPhonePreview}
                      </strong>
                    </p>
                  </div>

                  {/* Visible reCAPTCHA widget container for reliable SMS sending in web/iframes */}
                  <div className="rounded-2xl bg-black/30 border border-white/10 p-3 flex flex-col items-center gap-2">
                    <span className="text-[11px] font-bold text-white/70">
                      أكمل التحقق الأمني قبل إرسال رمز SMS:
                    </span>
                    <div
                      ref={recaptchaMountRef}
                      id="lamtna-recaptcha-visible"
                      className="min-h-[78px] flex items-center justify-center overflow-x-auto max-w-full"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={busy}
                    className="w-full h-12 rounded-2xl bg-gradient-to-l from-[#2DB3D4] to-[#0284C7] text-white text-sm font-extrabold shadow-lg hover:brightness-110 disabled:opacity-60 flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <KeyRound className="w-4 h-4" />
                    <span>{busy ? 'جارٍ إرسال رمز SMS...' : 'إرسال رمز التحقق SMS'}</span>
                  </button>
                </>
              ) : (
                <>
                  <div className="rounded-xl bg-black/40 border border-white/10 p-3 text-center text-xs text-white/80">
                    تم الإرسال إلى:{' '}
                    <strong dir="ltr" className="text-[#FFE066] tabular-nums">
                      {sentPhoneE164}
                    </strong>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-white/75 mb-1.5">
                      أدخل رمز التحقق (6 أرقام)
                    </label>
                    <input
                      type="text"
                      dir="ltr"
                      inputMode="numeric"
                      maxLength={6}
                      value={otpInput}
                      onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, ''))}
                      placeholder="123456"
                      className="w-full h-12 rounded-xl bg-black/45 border border-[#FFD700]/50 px-3.5 text-center text-2xl font-extrabold tracking-[0.45em] text-[#FFE066] placeholder:text-white/25 focus:outline-none tabular-nums"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={busy}
                    className="w-full h-12 rounded-2xl bg-gradient-to-l from-emerald-400 to-teal-600 text-[#05231C] text-sm font-extrabold shadow-lg hover:brightness-105 disabled:opacity-60 cursor-pointer"
                  >
                    {busy ? 'جارٍ التحقق...' : 'تأكيد الرمز والدخول'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmation(null);
                      setOtpInput('');
                      setRecaptchaReady(false);
                      resetMessages();
                    }}
                    className="w-full py-1.5 text-xs font-semibold text-white/65 hover:text-white cursor-pointer"
                  >
                    تغيير رقم الهاتف أو إعادة الإرسال
                  </button>
                </>
              )}
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: Account ID / Email & Password Auth */}
      {modal === 'email' && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => openModal(null)}
        >
          <div
            className="relative w-full max-w-md max-h-[92vh] overflow-y-auto rounded-3xl bg-[#19092C] border border-[#FFD700]/35 p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => openModal(null)}
              aria-label="إغلاق"
              className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white absolute top-4 left-4 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="text-center pt-1">
              <div className="w-12 h-12 mx-auto mb-2.5 rounded-2xl bg-[#38BDF8]/20 border border-[#38BDF8]/50 flex items-center justify-center">
                <ShieldCheck className="w-6 h-6 text-[#7DD3FC]" />
              </div>
              <h2 className="text-lg font-extrabold text-white">الدخول بالبريد وحساب المعرف</h2>
              <p className="text-[11px] text-white/65 mt-1 leading-relaxed">
                يتم التحقق الآمن عبر البريد الإلكتروني وكلمة المرور. بعد الدخول تحصل تلقائيًا على معرّف رقمي فريد ودائم من 6–8 أرقام.
              </p>
            </div>

            <div className="flex items-center justify-center gap-6 text-xs font-bold border-b border-white/10 pb-2">
              <button
                type="button"
                onClick={() => {
                  setEmailMode('login');
                  resetMessages();
                }}
                className={`pb-1.5 border-b-2 transition-colors cursor-pointer ${
                  emailMode === 'login'
                    ? 'border-[#FFD700] text-[#FFF3B0]'
                    : 'border-transparent text-white/55'
                }`}
              >
                تسجيل الدخول
              </button>
              <button
                type="button"
                onClick={() => {
                  setEmailMode('signup');
                  resetMessages();
                }}
                className={`pb-1.5 border-b-2 transition-colors cursor-pointer ${
                  emailMode === 'signup'
                    ? 'border-[#FFD700] text-[#FFF3B0]'
                    : 'border-transparent text-white/55'
                }`}
              >
                إنشاء حساب جديد
              </button>
            </div>

            {errorMsg && (
              <div className="rounded-2xl bg-rose-950/80 border border-rose-400/45 p-3 flex items-start gap-2 text-xs text-rose-100 leading-relaxed">
                <AlertCircle className="w-4 h-4 text-rose-300 shrink-0 mt-0.5" />
                <div>
                  <p>{errorMsg}</p>
                  {errorCode && (
                    <p className="mt-1 text-[10px] font-bold text-rose-200/80" dir="ltr">
                      Firebase code: {errorCode}
                    </p>
                  )}
                </div>
              </div>
            )}

            {infoMsg && (
              <div className="rounded-2xl bg-emerald-950/80 border border-emerald-400/45 p-3 flex items-start gap-2 text-xs text-emerald-100 leading-relaxed">
                <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0 mt-0.5" />
                <span>{infoMsg}</span>
              </div>
            )}

            <form onSubmit={handleEmailSubmit} className="space-y-3.5">
              {emailMode === 'signup' && (
                <div>
                  <label className="block text-xs font-bold text-white/75 mb-1.5">
                    الاسم الظاهر
                  </label>
                  <input
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    maxLength={80}
                    placeholder="أدخل اسمك في التطبيق"
                    className="w-full h-11 rounded-xl bg-black/45 border border-white/15 px-3.5 text-sm text-white placeholder:text-white/35 focus:outline-none focus:border-[#FFD700]"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-white/75 mb-1.5">
                  البريد الإلكتروني
                </label>
                <input
                  type="email"
                  dir="ltr"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  placeholder="name@example.com"
                  className="w-full h-11 rounded-xl bg-black/45 border border-white/15 px-3.5 text-sm text-white placeholder:text-white/35 focus:outline-none focus:border-[#FFD700] text-left"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-white/75 mb-1.5">
                  كلمة المرور
                </label>
                <div className="relative">
                  <input
                    type="password"
                    dir="ltr"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete={emailMode === 'signup' ? 'new-password' : 'current-password'}
                    placeholder="••••••••"
                    className="w-full h-11 rounded-xl bg-black/45 border border-white/15 pl-3.5 pr-10 text-sm text-white placeholder:text-white/35 focus:outline-none focus:border-[#FFD700] text-left"
                  />
                  <Lock className="w-4 h-4 text-white/40 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>

              {emailMode === 'signup' && (
                <div>
                  <label className="block text-xs font-bold text-white/75 mb-1.5">الدولة</label>
                  <div className="relative flex items-center">
                    <div className="absolute right-3 pointer-events-none">
                      <CountryFlag code={country} className="w-5 h-3.5" />
                    </div>
                    <select
                      value={country}
                      onChange={(e) => setCountry(e.target.value as CountryCode)}
                      className="w-full h-11 rounded-xl bg-black/45 border border-white/15 pr-11 pl-8 text-sm text-white focus:outline-none focus:border-[#FFD700] appearance-none"
                    >
                      {ARAB_AND_TURKEY_COUNTRIES.map((c) => (
                        <option key={c.code} value={c.code} className="bg-[#1A0826] text-white">
                          {c.nameAr} ({c.dialCode})
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="w-4 h-4 text-white/50 absolute left-3 pointer-events-none" />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={busy}
                className="w-full h-12 rounded-2xl bg-gradient-to-l from-[#FFD700] via-[#F59E0B] to-[#B45309] text-[#1A0826] text-sm font-extrabold shadow-lg hover:brightness-105 disabled:opacity-60 flex items-center justify-center gap-2 cursor-pointer"
              >
                {emailMode === 'signup' ? (
                  <>
                    <UserPlus className="w-4 h-4" />
                    <span>{busy ? 'جارٍ الإنشاء...' : 'إنشاء الحساب والتحقق'}</span>
                  </>
                ) : (
                  <>
                    <LogIn className="w-4 h-4" />
                    <span>{busy ? 'جارٍ الدخول...' : 'دخول إلى الحساب'}</span>
                  </>
                )}
              </button>

              {emailMode === 'login' && (
                <button
                  type="button"
                  onClick={handleResetPassword}
                  disabled={busy}
                  className="w-full py-1.5 text-xs font-semibold text-amber-200/80 hover:text-[#FFD700] cursor-pointer"
                >
                  نسيت كلمة المرور؟
                </button>
              )}
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: Privacy Policy & Terms */}
      {modal === 'terms' && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => openModal(null)}
        >
          <div
            className="relative w-full max-w-md rounded-3xl bg-[#19092C] border border-purple-300/35 p-6 shadow-2xl space-y-3 text-right"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-lg font-extrabold text-[#FFE066]">
              سياسة الخصوصية وشروط الخدمة — لمتنا
            </h2>
            <p className="text-xs text-white/80 leading-relaxed">
              تُحفظ بيانات حسابك الحقيقية (البريد الإلكتروني أو رقم الهاتف الدولي الكامل) في مشروع Firebase ({FIREBASE_PROJECT_ID}) بشكل خاص ومحمي، ولا تُعرض علنًا للمستخدمين الآخرين.
            </p>
            <p className="text-xs text-white/80 leading-relaxed">
              يُمنح كل حساب معرّفًا رقميًا فريدًا ودائمًا من 6–8 أرقام يُستخدم للعرض العام والغرف والطلبات، ولا يمكن مشاركته أو تغييره من قِبل مستخدم آخر.
            </p>
            <button
              type="button"
              onClick={() => openModal(null)}
              className="w-full h-11 rounded-full bg-white/10 hover:bg-white/20 text-sm font-bold text-white cursor-pointer mt-2"
            >
              إغلاق
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
