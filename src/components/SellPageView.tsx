import { CheckCircle2 } from 'lucide-react';
import { useState } from 'react';
import type { User } from 'firebase/auth';
import {
  CATEGORY_LABELS,
  PLATFORM_LABELS,
  PRESET_COVERS,
} from '../lib/constants';
import { validatePageDraft } from '../lib/validation';
import type { PageCategory, PageDraftInput, Platform } from '../types';
import { PageCover } from './PageCover';

interface SellPageViewProps {
  user: User | null;
  isAdmin: boolean;
  onRequireAuth: () => void;
  onCreatePage: (draft: PageDraftInput) => Promise<void>;
  onDone: () => void;
}

const INITIAL_DRAFT: PageDraftInput = {
  title: '',
  handle: '@',
  platform: 'instagram',
  category: 'lifestyle',
  price: 15000,
  followers: 25000,
  engagementRate: 4.5,
  monthlyReach: 180000,
  audienceCountry: 'مصر',
  createdYear: 2022,
  monetized: false,
  verifiedBadge: false,
  transferMethod: 'البريد الأساسي + تغيير المصادقة الثنائية',
  description: '',
  imageUrl: PRESET_COVERS[0].url,
  featured: false,
};

export function SellPageView({
  user,
  isAdmin,
  onRequireAuth,
  onCreatePage,
  onDone,
}: SellPageViewProps) {
  const [draft, setDraft] = useState<PageDraftInput>(INITIAL_DRAFT);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  if (!user) {
    return (
      <section className="max-w-[900px] mx-auto px-5 md:px-8 py-20 text-center">
        <h1 className="text-2xl font-bold text-[#161618] mb-3">اعرض صفحتك للبيع</h1>
        <p className="text-sm text-[#5A5751] mb-6">
          سجّل الدخول بحساب Google لإضافة صفحة جديدة وإدارة طلبات المشترين بسهولة.
        </p>
        <button
          type="button"
          onClick={onRequireAuth}
          className="px-6 py-2.5 text-sm font-medium bg-[#0D6B4F] text-white rounded-lg hover:bg-[#09523C] transition-colors cursor-pointer"
        >
          تسجيل الدخول
        </button>
      </section>
    );
  }

  if (success) {
    return (
      <section className="max-w-[600px] mx-auto px-5 py-20 text-center">
        <div className="bg-white border border-[#E6E2DA] rounded-xl p-8 space-y-4">
          <CheckCircle2 className="w-12 h-12 text-[#0D6B4F] mx-auto" strokeWidth={1.6} />
          <h2 className="text-2xl font-bold text-[#161618]">تم نشر صفحتك في المتجر</h2>
          <p className="text-sm text-[#5A5751]">
            أصبحت الصفحة ظاهرة الآن في معرض زغروطه سوشيال وجاهزة لاستقبال طلبات المشترين.
          </p>
          <div className="pt-3 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={onDone}
              className="px-6 py-2.5 text-sm font-medium bg-[#0D6B4F] text-white rounded-lg hover:bg-[#09523C] transition-colors cursor-pointer"
            >
              العودة للمتجر
            </button>
            <button
              type="button"
              onClick={() => {
                setDraft(INITIAL_DRAFT);
                setSuccess(false);
              }}
              className="px-6 py-2.5 text-sm font-medium border border-[#D9D4C9] text-[#161618] rounded-lg hover:bg-[#F2F0EB] transition-colors cursor-pointer"
            >
              إضافة صفحة أخرى
            </button>
          </div>
        </div>
      </section>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const cleaned: PageDraftInput = {
      ...draft,
      title: draft.title.trim(),
      handle: draft.handle.trim(),
      audienceCountry: draft.audienceCountry.trim(),
      transferMethod: draft.transferMethod.trim(),
      description: draft.description.trim(),
      imageUrl: draft.imageUrl.trim(),
      featured: isAdmin ? draft.featured : false,
    };

    const validationError = validatePageDraft(cleaned);
    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);
    try {
      await onCreatePage(cleaned);
      setSuccess(true);
    } catch {
      setError('تعذر نشر الصفحة. تأكد من صحة البيانات وأن بريدك الإلكتروني موثّق.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="max-w-[1100px] mx-auto px-5 md:px-8 py-12">
      <div className="pb-6 border-b border-[#E6E2DA] mb-8">
        <h1 className="text-2xl md:text-3xl font-bold text-[#161618]">إضافة صفحة للبيع</h1>
        <p className="text-sm text-[#5A5751] mt-1">
          أدخل بيانات الصفحة بدقة ليتم عرضها أمام المشترين المهتمين مباشرة.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-8 bg-white border border-[#E6E2DA] rounded-xl p-6 md:p-8 space-y-5"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label htmlFor="page-title" className="block text-xs font-medium text-[#5A5751] mb-1.5">
                عنوان العرض
              </label>
              <input
                id="page-title"
                type="text"
                required
                maxLength={100}
                value={draft.title}
                onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                placeholder="مثال: صفحة وصفات صحية سريعة بتفاعل عضوي"
                className="w-full px-3.5 py-2.5 text-sm border border-[#D9D4C9] rounded-lg bg-[#FAF9F7] text-[#161618]"
              />
            </div>

            <div>
              <label htmlFor="page-handle" className="block text-xs font-medium text-[#5A5751] mb-1.5">
                معرّف الصفحة (Handle)
              </label>
              <input
                id="page-handle"
                type="text"
                dir="ltr"
                required
                maxLength={50}
                value={draft.handle}
                onChange={(e) => setDraft({ ...draft, handle: e.target.value })}
                placeholder="@page.handle"
                className="w-full px-3.5 py-2.5 text-sm border border-[#D9D4C9] rounded-lg bg-[#FAF9F7] text-[#161618] font-mono text-right"
              />
            </div>

            <div>
              <label htmlFor="page-platform" className="block text-xs font-medium text-[#5A5751] mb-1.5">
                المنصة
              </label>
              <select
                id="page-platform"
                value={draft.platform}
                onChange={(e) => setDraft({ ...draft, platform: e.target.value as Platform })}
                className="w-full px-3.5 py-2.5 text-sm border border-[#D9D4C9] rounded-lg bg-[#FAF9F7] text-[#161618]"
              >
                {(Object.keys(PLATFORM_LABELS) as Platform[]).map((p) => (
                  <option key={p} value={p}>
                    {PLATFORM_LABELS[p]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="page-category" className="block text-xs font-medium text-[#5A5751] mb-1.5">
                المجال
              </label>
              <select
                id="page-category"
                value={draft.category}
                onChange={(e) => setDraft({ ...draft, category: e.target.value as PageCategory })}
                className="w-full px-3.5 py-2.5 text-sm border border-[#D9D4C9] rounded-lg bg-[#FAF9F7] text-[#161618]"
              >
                {(Object.keys(CATEGORY_LABELS) as PageCategory[]).map((c) => (
                  <option key={c} value={c}>
                    {CATEGORY_LABELS[c]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="page-price" className="block text-xs font-medium text-[#5A5751] mb-1.5">
                السعر المطلوب (ج.م)
              </label>
              <input
                id="page-price"
                type="number"
                min={100}
                max={50000000}
                required
                value={draft.price}
                onChange={(e) => setDraft({ ...draft, price: Number(e.target.value) })}
                className="w-full px-3.5 py-2.5 text-sm border border-[#D9D4C9] rounded-lg bg-[#FAF9F7] text-[#161618] font-mono tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <label htmlFor="page-followers" className="block text-xs font-medium text-[#5A5751] mb-1.5">
                المتابعون
              </label>
              <input
                id="page-followers"
                type="number"
                min={100}
                required
                value={draft.followers}
                onChange={(e) => setDraft({ ...draft, followers: Number(e.target.value) })}
                className="w-full px-3 py-2.5 text-sm border border-[#D9D4C9] rounded-lg bg-[#FAF9F7] text-[#161618] font-mono tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="page-engagement" className="block text-xs font-medium text-[#5A5751] mb-1.5">
                نسبة التفاعل %
              </label>
              <input
                id="page-engagement"
                type="number"
                step="0.1"
                min={0}
                max={100}
                required
                value={draft.engagementRate}
                onChange={(e) => setDraft({ ...draft, engagementRate: Number(e.target.value) })}
                className="w-full px-3 py-2.5 text-sm border border-[#D9D4C9] rounded-lg bg-[#FAF9F7] text-[#161618] font-mono tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="page-reach" className="block text-xs font-medium text-[#5A5751] mb-1.5">
                الوصول الشهري
              </label>
              <input
                id="page-reach"
                type="number"
                min={0}
                required
                value={draft.monthlyReach}
                onChange={(e) => setDraft({ ...draft, monthlyReach: Number(e.target.value) })}
                className="w-full px-3 py-2.5 text-sm border border-[#D9D4C9] rounded-lg bg-[#FAF9F7] text-[#161618] font-mono tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="page-year" className="block text-xs font-medium text-[#5A5751] mb-1.5">
                سنة الإنشاء
              </label>
              <input
                id="page-year"
                type="number"
                min={2005}
                max={2030}
                required
                value={draft.createdYear}
                onChange={(e) => setDraft({ ...draft, createdYear: Number(e.target.value) })}
                className="w-full px-3 py-2.5 text-sm border border-[#D9D4C9] rounded-lg bg-[#FAF9F7] text-[#161618] font-mono tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="page-country" className="block text-xs font-medium text-[#5A5751] mb-1.5">
                البلد الأساسي للجمهور
              </label>
              <input
                id="page-country"
                type="text"
                required
                maxLength={40}
                value={draft.audienceCountry}
                onChange={(e) => setDraft({ ...draft, audienceCountry: e.target.value })}
                placeholder="مثال: مصر والخليج"
                className="w-full px-3.5 py-2.5 text-sm border border-[#D9D4C9] rounded-lg bg-[#FAF9F7] text-[#161618]"
              />
            </div>
            <div>
              <label htmlFor="page-cover" className="block text-xs font-medium text-[#5A5751] mb-1.5">
                غلاف البطاقة
              </label>
              <select
                id="page-cover"
                value={draft.imageUrl}
                onChange={(e) => setDraft({ ...draft, imageUrl: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm border border-[#D9D4C9] rounded-lg bg-[#FAF9F7] text-[#161618]"
              >
                {PRESET_COVERS.map((c) => (
                  <option key={c.label} value={c.url}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="page-transfer" className="block text-xs font-medium text-[#5A5751] mb-1.5">
              طريقة نقل الملكية
            </label>
            <input
              id="page-transfer"
              type="text"
              required
              maxLength={120}
              value={draft.transferMethod}
              onChange={(e) => setDraft({ ...draft, transferMethod: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm border border-[#D9D4C9] rounded-lg bg-[#FAF9F7] text-[#161618]"
            />
          </div>

          <div>
            <label htmlFor="page-desc" className="block text-xs font-medium text-[#5A5751] mb-1.5">
              وصف الصفحة والجمهور
            </label>
            <textarea
              id="page-desc"
              rows={4}
              required
              minLength={10}
              maxLength={1000}
              value={draft.description}
              onChange={(e) => setDraft({ ...draft, description: e.target.value })}
              placeholder="اذكر نوع المحتوى، فئة الجمهور، متوسط المشاهدات، أو أي تفاصيل عن الدخل الإعلاني..."
              className="w-full px-3.5 py-2.5 text-sm border border-[#D9D4C9] rounded-lg bg-[#FAF9F7] text-[#161618] resize-none"
            />
          </div>

          <div className="flex flex-wrap gap-6 pt-1 text-sm text-[#161618]">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={draft.monetized}
                onChange={(e) => setDraft({ ...draft, monetized: e.target.checked })}
                className="w-4 h-4 accent-[#0D6B4F]"
              />
              <span>تحقيق الربح مفعّل</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={draft.verifiedBadge}
                onChange={(e) => setDraft({ ...draft, verifiedBadge: e.target.checked })}
                className="w-4 h-4 accent-[#0D6B4F]"
              />
              <span>تحمل شارة التوثيق الرسمية</span>
            </label>
            {isAdmin && (
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft.featured}
                  onChange={(e) => setDraft({ ...draft, featured: e.target.checked })}
                  className="w-4 h-4 accent-[#0D6B4F]"
                />
                <span>تمييز في أعلى المتجر</span>
              </label>
            )}
          </div>

          {error && (
            <p role="alert" className="text-xs font-medium text-[#B42318]">
              {error}
            </p>
          )}

          <div className="pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-3 text-sm font-medium bg-[#0D6B4F] text-white rounded-lg hover:bg-[#09523C] transition-colors disabled:opacity-60 cursor-pointer"
            >
              {submitting ? 'جاري النشر...' : 'نشر الصفحة في المتجر'}
            </button>
          </div>
        </form>

        {/* Live Cover Preview */}
        <aside className="lg:col-span-4 space-y-3">
          <div className="text-xs font-medium text-[#5A5751]">معاينة غلاف البطاقة</div>
          <div className="bg-white border border-[#E6E2DA] rounded-xl overflow-hidden">
            <div className="aspect-[4/3]">
              <PageCover
                imageUrl={draft.imageUrl}
                title={draft.title || 'معاينة الصفحة'}
                handle={draft.handle || '@handle'}
                platform={draft.platform}
                followers={draft.followers || 0}
                className="w-full h-full"
              />
            </div>
            <div className="p-4">
              <div className="text-xs text-[#0D6B4F] font-medium mb-1">
                {PLATFORM_LABELS[draft.platform]} · {CATEGORY_LABELS[draft.category]}
              </div>
              <div className="text-sm font-semibold text-[#161618] truncate">
                {draft.title || 'عنوان الصفحة يظهر هنا'}
              </div>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}
