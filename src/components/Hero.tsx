import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { HERO_IMAGE_PATH } from '../lib/constants';
import { useState } from 'react';

interface HeroProps {
  totalAvailable: number;
  onBrowseClick: () => void;
  onSellClick: () => void;
}

export function Hero({ totalAvailable, onBrowseClick, onSellClick }: HeroProps) {
  const [heroImgError, setHeroImgError] = useState(false);

  return (
    <section className="max-w-[1200px] mx-auto px-5 md:px-8 pt-10 md:pt-14 pb-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
        {/* Right/Start Editorial Copy */}
        <div className="lg:col-span-5 flex flex-col justify-between py-2">
          <div>
            <p className="text-xs font-medium text-[#0D6B4F] mb-4 inline-flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4" strokeWidth={1.8} />
              <span>وساطة آمنة ونقل ملكية موثّق</span>
            </p>
            <h1 className="text-[clamp(2rem,3.6vw,3.1rem)] font-bold leading-[1.2] tracking-tight text-[#161618] mb-5">
              ابدأ مشروعك من جمهور حقيقي جاهز للنمو
            </h1>
            <p className="text-base text-[#5A5751] leading-[1.75] max-w-[46ch] mb-8">
              في زغروطه سوشيال نجمع لك صفحات وحسابات إنستغرام وتيك توك ويوتيوب وفيسبوك مفحوصة بعناية،
              مع ضمان كامل لنقل البريد الأساسي والصلاحيات خلال 24 ساعة.
            </p>

            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onBrowseClick}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium bg-[#0D6B4F] text-white rounded-lg hover:bg-[#09523C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>تصفح الصفحات المتاحة</span>
                <ArrowLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onSellClick}
                className="px-4 py-3 text-sm font-medium text-[#161618] hover:text-[#0D6B4F] transition-colors whitespace-nowrap shrink-0 cursor-pointer underline underline-offset-4 decoration-[#D4CFC5] hover:decoration-[#0D6B4F]"
              >
                اعرض صفحتك للبيع
              </button>
            </div>
          </div>
        </div>

        {/* Left/End 16:9 Editorial Image */}
        <div className="lg:col-span-7">
          <div className="relative w-full aspect-[16/9] lg:h-full lg:min-h-[340px] rounded-xl overflow-hidden bg-[#ECE8E0] border border-[#E6E2DA]">
            {!heroImgError ? (
              <img
                src={HERO_IMAGE_PATH}
                alt="مكتب صانع محتوى يعرض نمو حسابات السوشيال ميديا"
                referrerPolicy="no-referrer"
                onError={() => setHeroImgError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-[#EFECE5] text-[#5A5751] text-sm">
                زغروطه سوشيال — سوق الأصول الرقمية العربية
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Full-width 4-column horizontal KPI row */}
      <div className="mt-12 pt-8 border-t border-[#E6E2DA] grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
        <div>
          <div className="text-2xl md:text-3xl font-semibold text-[#161618] font-mono tabular-nums">
            {totalAvailable > 0 ? totalAvailable : '—'}
          </div>
          <div className="text-sm text-[#5A5751] mt-1">صفحة متاحة الآن في المتجر</div>
        </div>
        <div>
          <div className="text-2xl md:text-3xl font-semibold text-[#161618] font-mono tabular-nums">
            24 ساعة
          </div>
          <div className="text-sm text-[#5A5751] mt-1">متوسط إتمام نقل الملكية</div>
        </div>
        <div>
          <div className="text-2xl md:text-3xl font-semibold text-[#161618] font-mono tabular-nums">
            100%
          </div>
          <div className="text-sm text-[#5A5751] mt-1">فحص التفاعل قبل العرض</div>
        </div>
        <div>
          <div className="text-2xl md:text-3xl font-semibold text-[#161618] font-mono tabular-nums">
            6 منصات
          </div>
          <div className="text-sm text-[#5A5751] mt-1">إنستغرام، تيك توك، يوتيوب وغيرها</div>
        </div>
      </div>
    </section>
  );
}
