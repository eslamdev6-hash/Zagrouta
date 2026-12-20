import { LogOut, ShieldCheck, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import { PHONE_PATTERN } from '../lib/validation';
import type { UserProfile } from '../types';

interface AuthModalProps {
  open: boolean;
  user: User | null;
  profile: UserProfile | null;
  isAdmin: boolean;
  onClose: () => void;
  onSignInGoogle: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onSaveProfile: (displayName: string, phone: string) => Promise<void>;
}

export function AuthModal({
  open,
  user,
  profile,
  isAdmin,
  onClose,
  onSignInGoogle,
  onSignOut,
  onSaveProfile,
}: AuthModalProps) {
  const [displayName, setDisplayName] = useState('');
  const [phone, setPhone] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedMsg, setSavedMsg] = useState(false);

  useEffect(() => {
    if (open) {
      setError(null);
      setSavedMsg(false);
      setDisplayName(profile?.displayName || user?.displayName || '');
      setPhone(profile?.phone || '');
    }
  }, [open, profile, user]);

  if (!open) return null;

  const handleGoogleSignIn = async () => {
    setError(null);
    setSaving(true);
    try {
      await onSignInGoogle();
      onClose();
    } catch (err) {
      const code = (err as { code?: string })?.code;
      if (code === 'auth/popup-closed-by-user') {
        setError('تم إغلاق نافذة تسجيل الدخول.');
      } else {
        setError('تعذر تسجيل الدخول عبر Google. يرجى المحاولة مرة أخرى.');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSavedMsg(false);
    const trimmedName = displayName.trim();
    const trimmedPhone = phone.trim();
    if (trimmedName.length < 2 || trimmedName.length > 80) {
      setError('الاسم يجب أن يكون بين حرفين و80 حرفاً.');
      return;
    }
    if (trimmedPhone !== '' && (trimmedPhone.length > 24 || !PHONE_PATTERN.test(trimmedPhone))) {
      setError('رقم الهاتف غير صالح.');
      return;
    }
    setSaving(true);
    try {
      await onSaveProfile(trimmedName, trimmedPhone);
      setSavedMsg(true);
    } catch {
      setError('تعذر حفظ البيانات. حاول مجدداً.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#161618]/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={user ? 'إعدادات الحساب' : 'تسجيل الدخول'}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-[#FAF9F7] border border-[#E6E2DA] rounded-xl max-w-md w-full overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 bg-white border-b border-[#E6E2DA]">
          <h2 className="text-lg font-semibold text-[#161618]">
            {user ? 'حسابي' : 'تسجيل الدخول إلى زغروطه سوشيال'}
          </h2>
          <button
            type="button"
            aria-label="إغلاق"
            onClick={onClose}
            className="p-2 -m-2 text-[#5A5751] hover:text-[#161618] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          {!user ? (
            <div className="space-y-5">
              <p className="text-sm text-[#5A5751] leading-relaxed">
                سجّل الدخول بحساب Google لإرسال طلبات الشراء، حفظ الصفحات المفضلة، أو عرض صفحتك
                للبيع بأمان.
              </p>

              <button
                type="button"
                disabled={saving}
                onClick={handleGoogleSignIn}
                className="w-full py-3 px-4 text-sm font-medium bg-[#0D6B4F] text-white rounded-lg hover:bg-[#09523C] transition-colors disabled:opacity-60 cursor-pointer"
              >
                {saving ? 'جاري فتح نافذة Google...' : 'المتابعة باستخدام Google'}
              </button>

              {error && (
                <p role="alert" className="text-xs font-medium text-[#B42318]">
                  {error}
                </p>
              )}

              <div className="flex items-center gap-2 text-xs text-[#78746C] pt-2 border-t border-[#E6E2DA]">
                <ShieldCheck className="w-4 h-4 text-[#0D6B4F] shrink-0" />
                <span>بياناتك الخاصة محمية ولا تظهر لأي مستخدم آخر في المتجر.</span>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSave} className="space-y-4">
              <div className="pb-4 border-b border-[#E6E2DA]">
                <div className="text-sm font-semibold text-[#161618]">
                  {user.displayName || 'مستخدم'}
                </div>
                <div dir="ltr" className="text-xs font-mono text-[#78746C] text-right mt-0.5">
                  {user.email}
                </div>
                {isAdmin && (
                  <div className="text-xs text-[#0D6B4F] font-medium mt-1.5">
                    صلاحية مدير المتجر مفعّلة
                  </div>
                )}
              </div>

              <div>
                <label htmlFor="profile-name" className="block text-xs font-medium text-[#5A5751] mb-1.5">
                  الاسم المعروض
                </label>
                <input
                  id="profile-name"
                  type="text"
                  required
                  maxLength={80}
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#D9D4C9] rounded-lg text-[#161618]"
                />
              </div>

              <div>
                <label htmlFor="profile-phone" className="block text-xs font-medium text-[#5A5751] mb-1.5">
                  رقم الهاتف / واتساب الافتراضي
                </label>
                <input
                  id="profile-phone"
                  type="tel"
                  dir="ltr"
                  maxLength={24}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+20 100 000 0000"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#D9D4C9] rounded-lg text-[#161618] text-right font-mono"
                />
              </div>

              {error && (
                <p role="alert" className="text-xs font-medium text-[#B42318]">
                  {error}
                </p>
              )}
              {savedMsg && (
                <p className="text-xs font-medium text-[#0D6B4F]">تم حفظ بياناتك بنجاح.</p>
              )}

              <div className="pt-2 flex flex-col gap-2.5">
                <button
                  type="submit"
                  disabled={saving}
                  className="w-full py-2.5 px-4 text-sm font-medium bg-[#0D6B4F] text-white rounded-lg hover:bg-[#09523C] transition-colors disabled:opacity-60 cursor-pointer"
                >
                  {saving ? 'جاري الحفظ...' : 'حفظ التغييرات'}
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await onSignOut();
                    onClose();
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-medium text-[#B42318] hover:bg-[#FDF2F2] rounded-lg transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  <span>تسجيل الخروج</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
