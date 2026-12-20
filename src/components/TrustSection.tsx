interface TrustSectionProps {
  onSellClick: () => void;
}

const STEPS = [
  {
    num: '01',
    title: 'فحص الحساب والأرقام',
    body: 'نراجع إحصاءات الوصول والجمهور ونظافة الصفحة من أي إنذارات أو متابعين وهميين قبل إتاحتها في المتجر.',
  },
  {
    num: '02',
    title: 'حجز المبلغ بوساطة آمنة',
    body: 'يُعتمد السعر النهائي وتُحفظ حقوق الطرفين لدى فريق زغروطه سوشيال طوال مرحلة المعاينة ونقل الصلاحيات.',
  },
  {
    num: '03',
    title: 'نقل ملكية كامل وموثّق',
    body: 'نُشرف على تسليم البريد الأساسي وتفعيل المصادقة الثنائية للمشتري قبل إغلاق الطلب وتحويل المستحقات للبائع.',
  },
];

const TESTIMONIALS = [
  {
    quote:
      'اشترينا صفحة طعام بمتابعين حقيقيين لبراند التوابل الخاص بنا، ووفرنا أكثر من سنة من الإعلانات. تم نقل الملكية كاملة خلال نفس اليوم.',
    name: 'رامي الشناوي',
    role: 'مؤسس متجر سفرة — القاهرة',
  },
  {
    quote:
      'بعت قناتي على يوتيوب عبر المتجر بسعر عادل ودون أي قلق من المفاوضات غير الجادة. فريق الوساطة كان دقيقاً في كل خطوة.',
    name: 'سارة عبدالرحمن',
    role: 'صانعة محتوى تقني — الإسكندرية',
  },
];

export function TrustSection({ onSellClick }: TrustSectionProps) {
  return (
    <section className="border-t border-[#E6E2DA] bg-white">
      <div className="max-w-[1200px] mx-auto px-5 md:px-8 py-16 md:py-20 space-y-16">
        {/* Process */}
        <div>
          <h2 className="text-2xl md:text-3xl font-bold text-[#161618] mb-3">
            كيف نضمن حقك في كل صفقة؟
          </h2>
          <p className="text-sm md:text-base text-[#5A5751] max-w-[54ch] mb-10">
            خطوات واضحة تمنح المشتري أمان الاستلام الكامل وتضمن للبائع سرعة الإغلاق.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-8 border-t border-[#E6E2DA]">
            {STEPS.map((step) => (
              <div key={step.num} className="space-y-2.5">
                <div className="font-mono text-sm font-semibold text-[#0D6B4F] tabular-nums">
                  {step.num}.
                </div>
                <h3 className="text-lg font-semibold text-[#161618]">{step.title}</h3>
                <p className="text-sm text-[#5A5751] leading-relaxed">{step.body}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Testimonials + Sell CTA */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-12 border-t border-[#E6E2DA]">
          {TESTIMONIALS.map((item) => (
            <blockquote key={item.name} className="space-y-4">
              <p className="text-base text-[#161618] leading-relaxed">«{item.quote}»</p>
              <footer className="text-xs text-[#5A5751]">
                <span className="font-semibold text-[#161618]">{item.name}</span>
                <span aria-hidden="true" className="mx-1.5">
                  ·
                </span>
                <span>{item.role}</span>
              </footer>
            </blockquote>
          ))}
        </div>

        {/* Clean CTA strip */}
        <div className="bg-[#F2F0EB] rounded-xl p-8 md:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h3 className="text-xl font-bold text-[#161618] mb-1.5">
              لديك صفحة نشطة وترغب في بيعها؟
            </h3>
            <p className="text-sm text-[#5A5751]">
              اعرضها مجاناً أمام مشترين جادين مع إدارة كاملة لعملية الفحص والوساطة.
            </p>
          </div>
          <button
            type="button"
            onClick={onSellClick}
            className="px-6 py-3 text-sm font-medium bg-[#161618] text-white rounded-lg hover:bg-[#0D6B4F] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            أضف صفحتك للبيع
          </button>
        </div>
      </div>
    </section>
  );
}
