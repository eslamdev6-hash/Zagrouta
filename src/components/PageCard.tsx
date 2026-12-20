import { BadgeCheck, Bookmark, Check, ShoppingBag } from 'lucide-react';
import {
  CATEGORY_LABELS,
  PAGE_STATUS_LABELS,
  PLATFORM_LABELS,
  formatCompactNumber,
  formatCurrency,
} from '../lib/constants';
import type { SocialPage } from '../types';
import { PageCover } from './PageCover';

interface PageCardProps {
  page: SocialPage;
  isSaved: boolean;
  isInCart: boolean;
  onSelect: (page: SocialPage) => void;
  onToggleSave: (page: SocialPage) => void;
  onAddToCart: (page: SocialPage) => void;
}

export function PageCard({
  page,
  isSaved,
  isInCart,
  onSelect,
  onToggleSave,
  onAddToCart,
}: PageCardProps) {
  const isAvailable = page.status === 'available';

  return (
    <article className="group flex flex-col bg-white border border-[#E6E2DA] rounded-xl overflow-hidden transition-transform duration-200 ease-out hover:-translate-y-0.5">
      {/* Media frame */}
      <button
        type="button"
        onClick={() => onSelect(page)}
        className="w-full aspect-[4/3] text-right block cursor-pointer focus-visible:outline-offset-[-2px]"
      >
        <PageCover
          imageUrl={page.imageUrl}
          title={page.title}
          handle={page.handle}
          platform={page.platform}
          followers={page.followers}
          className="w-full h-full"
        />
      </button>

      {/* Card Content */}
      <div className="p-5 flex-1 flex flex-col">
        {/* Quiet unboxed metadata line */}
        <div className="flex items-center justify-between gap-2 text-xs text-[#5A5751] mb-2">
          <div className="flex items-center gap-1.5 truncate">
            <span className="font-medium text-[#0D6B4F]">{PLATFORM_LABELS[page.platform]}</span>
            <span aria-hidden="true">·</span>
            <span>{CATEGORY_LABELS[page.category]}</span>
            {!isAvailable && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#B42318] font-medium">
                  {PAGE_STATUS_LABELS[page.status]}
                </span>
              </>
            )}
          </div>
          <button
            type="button"
            aria-label={isSaved ? 'إزالة من المفضلة' : 'حفظ في المفضلة'}
            onClick={() => onToggleSave(page)}
            className="p-1.5 -m-1.5 text-[#78746C] hover:text-[#0D6B4F] transition-colors shrink-0 cursor-pointer"
          >
            <Bookmark
              className={`w-4 h-4 ${isSaved ? 'fill-[#0D6B4F] text-[#0D6B4F]' : ''}`}
              strokeWidth={1.7}
            />
          </button>
        </div>

        {/* Title & Handle */}
        <button
          type="button"
          onClick={() => onSelect(page)}
          className="text-right cursor-pointer"
        >
          <h3 className="text-base font-semibold text-[#161618] leading-snug mb-1 flex items-center gap-1.5">
            <span className="truncate">{page.title}</span>
            {page.verifiedBadge && (
              <BadgeCheck
                className="w-4 h-4 text-[#0D6B4F] shrink-0"
                aria-label="حساب موثّق بعلامة المنصة"
              />
            )}
          </h3>
          <div dir="ltr" className="text-xs font-mono text-[#78746C] text-right truncate">
            {page.handle}
          </div>
        </button>

        {/* Key Metrics */}
        <div className="mt-4 pt-4 border-t border-[#F0EDE6] grid grid-cols-3 gap-2 text-xs">
          <div>
            <div className="text-[#78746C]">المتابعون</div>
            <div className="font-mono font-medium text-[#161618] tabular-nums mt-0.5">
              {formatCompactNumber(page.followers)}
            </div>
          </div>
          <div>
            <div className="text-[#78746C]">التفاعل</div>
            <div className="font-mono font-medium text-[#161618] tabular-nums mt-0.5">
              {page.engagementRate.toFixed(1)}%
            </div>
          </div>
          <div>
            <div className="text-[#78746C]">الربح</div>
            <div className="font-medium text-[#161618] mt-0.5">
              {page.monetized ? 'مفعّل' : 'غير مفعّل'}
            </div>
          </div>
        </div>

        {/* Price & Action */}
        <div className="mt-5 pt-4 border-t border-[#E6E2DA] flex items-center justify-between gap-3">
          <div>
            <div className="text-[11px] text-[#78746C]">السعر المطلوب</div>
            <div className="text-base font-semibold text-[#161618] font-mono tabular-nums">
              {formatCurrency(page.price)}
            </div>
          </div>

          <button
            type="button"
            disabled={!isAvailable || isInCart}
            onClick={() => onAddToCart(page)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed ${
              !isAvailable
                ? 'bg-[#F2F0EB] text-[#78746C]'
                : isInCart
                  ? 'bg-[#E6F2ED] text-[#0D6B4F]'
                  : 'bg-[#161618] text-white hover:bg-[#0D6B4F]'
            }`}
          >
            {isInCart ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>في السلة</span>
              </>
            ) : !isAvailable ? (
              <span>{PAGE_STATUS_LABELS[page.status]}</span>
            ) : (
              <>
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>إضافة للسلة</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
