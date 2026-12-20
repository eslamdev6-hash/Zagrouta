import {
  BadgeCheck,
  Bookmark,
  Check,
  ShieldCheck,
  ShoppingBag,
  X,
} from 'lucide-react';
import {
  CATEGORY_LABELS,
  PAGE_STATUS_LABELS,
  PLATFORM_LABELS,
  formatCompactNumber,
  formatCurrency,
} from '../lib/constants';
import type { SocialPage } from '../types';
import { PageCover } from './PageCover';

interface PageDetailModalProps {
  page: SocialPage | null;
  isSaved: boolean;
  isInCart: boolean;
  onClose: () => void;
  onToggleSave: (page: SocialPage) => void;
  onAddToCart: (page: SocialPage) => void;
  onBuyNow: (page: SocialPage) => void;
}

export function PageDetailModal({
  page,
  isSaved,
  isInCart,
  onClose,
  onToggleSave,
  onAddToCart,
  onBuyNow,
}: PageDetailModalProps) {
  if (!page) return null;

  const isAvailable = page.status === 'available';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-6 bg-[#161618]/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-[#FAF9F7] border border-[#E6E2DA] rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Top bar inside modal */}
        <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 bg-[#FAF9F7] border-b border-[#E6E2DA]">
          <div className="flex items-center gap-2 text-xs text-[#5A5751]">
            <span className="font-medium text-[#0D6B4F]">{PLATFORM_LABELS[page.platform]}</span>
            <span aria-hidden="true">·</span>
            <span>{CATEGORY_LABELS[page.category]}</span>
            <span aria-hidden="true">·</span>
            <span>{PAGE_STATUS_LABELS[page.status]}</span>
          </div>
          <button
            type="button"
            aria-label="إغلاق التفاصيل"
            onClick={onClose}
            className="p-2 -m-2 text-[#5A5751] hover:text-[#161618] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 md:p-8 grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          {/* Media + Analytics */}
          <div className="md:col-span-6 space-y-5">
            <div className="aspect-[4/3] rounded-xl overflow-hidden border border-[#E6E2DA]">
              <PageCover
                imageUrl={page.imageUrl}
                title={page.title}
                handle={page.handle}
                platform={page.platform}
                followers={page.followers}
                className="w-full h-full"
              />
            </div>

            <div className="grid grid-cols-2 gap-4 pt-2 border-t border-[#E6E2DA] text-sm">
              <div>
                <div className="text-xs text-[#78746C]">الوصول الشهري</div>
                <div className="font-mono font-semibold text-[#161618] tabular-nums mt-0.5">
                  {formatCompactNumber(page.monthlyReach)}
                </div>
              </div>
              <div>
                <div className="text-xs text-[#78746C]">سنة الإنشاء</div>
                <div className="font-mono font-semibold text-[#161618] tabular-nums mt-0.5">
                  {page.createdYear}
                </div>
              </div>
              <div>
                <div className="text-xs text-[#78746C]">الجمهور الأساسي</div>
                <div className="font-medium text-[#161618] mt-0.5">{page.audienceCountry}</div>
              </div>
              <div>
                <div className="text-xs text-[#78746C]">البائع</div>
                <div className="font-medium text-[#161618] mt-0.5">{page.sellerName}</div>
              </div>
            </div>
          </div>

          {/* Contiguous Purchase Module */}
          <div className="md:col-span-6 flex flex-col">
            <h2
              id="pdp-title"
              className="text-2xl font-bold text-[#161618] leading-snug flex items-center gap-2"
            >
              <span>{page.title}</span>
              {page.verifiedBadge && <BadgeCheck className="w-5 h-5 text-[#0D6B4F] shrink-0" />}
            </h2>
            <div dir="ltr" className="text-sm font-mono text-[#78746C] text-right mt-1 mb-5">
              {page.handle}
            </div>

            <div className="pb-5 border-b border-[#E6E2DA] flex items-baseline justify-between gap-4">
              <div>
                <div className="text-xs text-[#78746C]">السعر النهائي شامل رسوم الوساطة</div>
                <div className="text-3xl font-bold text-[#161618] font-mono tabular-nums mt-1">
                  {formatCurrency(page.price)}
                </div>
              </div>
              <button
                type="button"
                onClick={() => onToggleSave(page)}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#5A5751] border border-[#E6E2DA] rounded-lg hover:bg-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Bookmark
                  className={`w-4 h-4 ${isSaved ? 'fill-[#0D6B4F] text-[#0D6B4F]' : ''}`}
                />
                <span>{isSaved ? 'محفوظة' : 'حفظ'}</span>
              </button>
            </div>

            <div className="py-5 grid grid-cols-3 gap-4 border-b border-[#E6E2DA] text-sm">
              <div>
                <div className="text-xs text-[#78746C]">المتابعون</div>
                <div className="font-mono font-semibold text-[#161618] tabular-nums mt-0.5">
                  {formatCompactNumber(page.followers)}
                </div>
              </div>
              <div>
                <div className="text-xs text-[#78746C]">التفاعل</div>
                <div className="font-mono font-semibold text-[#161618] tabular-nums mt-0.5">
                  {page.engagementRate.toFixed(1)}%
                </div>
              </div>
              <div>
                <div className="text-xs text-[#78746C]">تحقيق الربح</div>
                <div className="font-semibold text-[#161618] mt-0.5">
                  {page.monetized ? 'مفعّل' : 'غير مفعّل'}
                </div>
              </div>
            </div>

            <div className="py-5 space-y-4">
              <div>
                <h3 className="text-sm font-semibold text-[#161618] mb-1.5">نبذة عن الصفحة</h3>
                <p className="text-sm text-[#5A5751] leading-relaxed">{page.description}</p>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-[#161618] mb-1">طريقة نقل الملكية</h3>
                <p className="text-sm text-[#5A5751]">{page.transferMethod}</p>
              </div>
            </div>

            <div className="mt-2 flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                disabled={!isAvailable}
                onClick={() => onBuyNow(page)}
                className="flex-1 py-3 px-5 text-sm font-medium bg-[#0D6B4F] text-white rounded-lg hover:bg-[#09523C] transition-colors disabled:bg-[#E6E2DA] disabled:text-[#78746C] disabled:cursor-not-allowed cursor-pointer"
              >
                {isAvailable ? 'شراء الآن عبر الوساطة' : PAGE_STATUS_LABELS[page.status]}
              </button>
              {isAvailable && (
                <button
                  type="button"
                  disabled={isInCart}
                  onClick={() => onAddToCart(page)}
                  className="inline-flex items-center justify-center gap-2 py-3 px-5 text-sm font-medium border border-[#161618] text-[#161618] rounded-lg hover:bg-[#161618] hover:text-white transition-colors disabled:bg-[#E6F2ED] disabled:border-[#E6F2ED] disabled:text-[#0D6B4F] disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
                >
                  {isInCart ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>في السلة</span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="w-4 h-4" />
                      <span>إضافة للسلة</span>
                    </>
                  )}
                </button>
              )}
            </div>

            <div className="mt-4 flex items-center gap-2 text-xs text-[#5A5751]">
              <ShieldCheck className="w-4 h-4 text-[#0D6B4F] shrink-0" />
              <span>لا يُحوَّل المبلغ للبائع إلا بعد تأكيد استلامك الكامل للحساب والبريد الأساسي.</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
