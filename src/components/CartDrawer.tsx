import { CheckCircle2, ShieldCheck, Trash2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  PAYMENT_METHOD_LABELS,
  PLATFORM_LABELS,
  formatCurrency,
} from '../lib/constants';
import { validateCheckoutForm } from '../lib/validation';
import type { PaymentMethod, SocialPage } from '../types';
import { PageCover } from './PageCover';

interface CartDrawerProps {
  open: boolean;
  items: SocialPage[];
  user: User | null;
  userPhone: string;
  onClose: () => void;
  onRemoveItem: (pageId: string) => void;
  onRequireAuth: () => void;
  onSubmitOrder: (payload: {
    buyerName: string;
    buyerPhone: string;
    buyerEmail: string;
    paymentMethod: PaymentMethod;
    notes: string;
  }) => Promise<string[]>;
  onViewOrders: () => void;
}

export function CartDrawer({
  open,
  items,
  user,
  userPhone,
  onClose,
  onRemoveItem,
  onRequireAuth,
  onSubmitOrder,
  onViewOrders,
}: CartDrawerProps) {
  const [buyerName, setBuyerName] = useState('');
  const [buyerPhone, setBuyerPhone] = useState('');
  const [buyerEmail, setBuyerEmail] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('instapay');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmedCodes, setConfirmedCodes] = useState<string[] | null>(null);

  useEffect(() => {
    if (open) {
      setError(null);
      if (user) {
        setBuyerName((prev) => prev || user.displayName || '');
        setBuyerEmail((prev) => prev || user.email || '');
      }
      if (userPhone) {
        setBuyerPhone((prev) => prev || userPhone);
      }
    } else {
      setConfirmedCodes(null);
    }
  }, [open, user, userPhone]);

  if (!open) return null;

  const subtotal = items.reduce((sum, item) => sum + item.price, 0);

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!user) {
      onRequireAuth();
      return;
    }

    const validationError = validateCheckoutForm({
      buyerName,
      buyerPhone,
      buyerEmail,
      paymentMethod,
      notes,
    });
    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);
    try {
      const codes = await onSubmitOrder({
        buyerName: buyerName.trim(),
        buyerPhone: buyerPhone.trim(),
        buyerEmail: buyerEmail.trim(),
        paymentMethod,
        notes: notes.trim(),
      });
      setConfirmedCodes(codes);
      setNotes('');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'تعذر إرسال الطلب، يرجى المحاولة مجدداً.';
      try {
        const parsed = JSON.parse(msg) as { error?: string };
        if (parsed.error?.toLowerCase().includes('permission')) {
          setError('تأكد من أن الصفحة لا تزال متاحة وأن حسابك مسجل ببريد موثّق.');
        } else {
          setError(parsed.error || 'تعذر إرسال الطلب.');
        }
      } catch {
        setError(msg);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#161618]/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="سلة المشتريات وإتمام الطلب"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-[#FAF9F7] w-full max-w-lg h-full flex flex-col border-r border-[#E6E2DA]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E6E2DA] bg-white">
          <h2 className="text-lg font-semibold text-[#161618]">
            سلة المشتريات ({items.length})
          </h2>
          <button
            type="button"
            aria-label="إغلاق السلة"
            onClick={onClose}
            className="p-2 -m-2 text-[#5A5751] hover:text-[#161618] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6">
          {confirmedCodes ? (
            <div className="bg-white border border-[#E6E2DA] rounded-xl p-6 text-center space-y-4">
              <CheckCircle2 className="w-12 h-12 text-[#0D6B4F] mx-auto" strokeWidth={1.6} />
              <h3 className="text-xl font-bold text-[#161618]">تم تسجيل طلبك بنجاح</h3>
              <p className="text-sm text-[#5A5751] leading-relaxed">
                سيتواصل معك فريق وساطة زغروطه سوشيال عبر الهاتف أو البريد لتأكيد المعاينة وبدء نقل
                الملكية الآمن.
              </p>
              <div className="pt-3 border-t border-[#E6E2DA] text-sm">
                <div className="text-xs text-[#78746C] mb-1">أرقام الطلبات</div>
                <div className="font-mono font-semibold text-[#0D6B4F] tabular-nums space-x-2 space-x-reverse">
                  {confirmedCodes.map((code) => (
                    <span key={code} dir="ltr" className="inline-block">
                      #{code}
                    </span>
                  ))}
                </div>
              </div>
              <div className="pt-2 flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onViewOrders();
                  }}
                  className="w-full py-2.5 px-4 text-sm font-medium bg-[#0D6B4F] text-white rounded-lg hover:bg-[#09523C] transition-colors cursor-pointer"
                >
                  متابعة طلباتي
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="w-full py-2.5 px-4 text-sm font-medium text-[#5A5751] hover:text-[#161618] cursor-pointer"
                >
                  العودة للمتجر
                </button>
              </div>
            </div>
          ) : items.length === 0 ? (
            <div className="py-16 text-center">
              <p className="text-base font-medium text-[#161618] mb-2">السلة فارغة حالياً</p>
              <p className="text-sm text-[#5A5751] mb-6">
                تصفح الصفحات المتاحة واختر الصفحة الأنسب لنشاطك التجاري.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 text-sm font-medium bg-[#161618] text-white rounded-lg hover:bg-[#0D6B4F] transition-colors cursor-pointer"
              >
                استعراض الصفحات
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Itemized list */}
              <ul className="divide-y divide-[#E6E2DA] bg-white border border-[#E6E2DA] rounded-xl overflow-hidden">
                {items.map((item) => (
                  <li key={item.id} className="p-4 flex items-center gap-4">
                    <div className="w-20 aspect-[4/3] rounded-lg overflow-hidden shrink-0 border border-[#E6E2DA]">
                      <PageCover
                        imageUrl={item.imageUrl}
                        title={item.title}
                        handle={item.handle}
                        platform={item.platform}
                        followers={item.followers}
                        className="w-full h-full"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs text-[#0D6B4F] font-medium">
                        {PLATFORM_LABELS[item.platform]}
                      </div>
                      <div className="text-sm font-semibold text-[#161618] truncate">
                        {item.title}
                      </div>
                      <div className="text-sm font-mono font-medium text-[#161618] tabular-nums mt-1">
                        {formatCurrency(item.price)}
                      </div>
                    </div>
                    <button
                      type="button"
                      aria-label={`إزالة ${item.title}`}
                      onClick={() => onRemoveItem(item.id)}
                      className="p-2 text-[#78746C] hover:text-[#B42318] transition-colors cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </li>
                ))}
              </ul>

              {/* Subtotal */}
              <div className="flex items-center justify-between py-3 border-y border-[#E6E2DA] text-base">
                <span className="font-medium text-[#5A5751]">الإجمالي شامل الوساطة</span>
                <span className="font-mono font-bold text-[#161618] tabular-nums">
                  {formatCurrency(subtotal)}
                </span>
              </div>

              {/* Checkout Form */}
              <form id="checkout-form" onSubmit={handleCheckout} className="space-y-4">
                <h3 className="text-sm font-semibold text-[#161618]">بيانات التواصل والاستلام</h3>

                {!user && (
                  <div className="p-4 bg-[#E6F2ED] border border-[#C6E0D5] rounded-lg text-sm text-[#161618] flex items-center justify-between gap-3">
                    <span>يرجى تسجيل الدخول لإتمام الطلب وحفظه في حسابك.</span>
                    <button
                      type="button"
                      onClick={onRequireAuth}
                      className="px-3 py-1.5 text-xs font-medium bg-[#0D6B4F] text-white rounded-md whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      دخول
                    </button>
                  </div>
                )}

                <div>
                  <label htmlFor="buyer-name" className="block text-xs font-medium text-[#5A5751] mb-1.5">
                    الاسم الكامل
                  </label>
                  <input
                    id="buyer-name"
                    type="text"
                    required
                    maxLength={80}
                    value={buyerName}
                    onChange={(e) => setBuyerName(e.target.value)}
                    placeholder="مثال: أحمد محمود"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#D9D4C9] rounded-lg text-[#161618]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="buyer-phone" className="block text-xs font-medium text-[#5A5751] mb-1.5">
                      رقم الهاتف / واتساب
                    </label>
                    <input
                      id="buyer-phone"
                      type="tel"
                      dir="ltr"
                      required
                      maxLength={24}
                      value={buyerPhone}
                      onChange={(e) => setBuyerPhone(e.target.value)}
                      placeholder="+20 100 000 0000"
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#D9D4C9] rounded-lg text-[#161618] text-right font-mono"
                    />
                  </div>
                  <div>
                    <label htmlFor="buyer-email" className="block text-xs font-medium text-[#5A5751] mb-1.5">
                      البريد الإلكتروني لنقل الملكية
                    </label>
                    <input
                      id="buyer-email"
                      type="email"
                      dir="ltr"
                      required
                      maxLength={120}
                      value={buyerEmail}
                      onChange={(e) => setBuyerEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#D9D4C9] rounded-lg text-[#161618] text-right"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="payment-method" className="block text-xs font-medium text-[#5A5751] mb-1.5">
                    طريقة الدفع المفضلة
                  </label>
                  <select
                    id="payment-method"
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#D9D4C9] rounded-lg text-[#161618]"
                  >
                    {(Object.keys(PAYMENT_METHOD_LABELS) as PaymentMethod[]).map((method) => (
                      <option key={method} value={method}>
                        {PAYMENT_METHOD_LABELS[method]}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="order-notes" className="block text-xs font-medium text-[#5A5751] mb-1.5">
                    ملاحظات إضافية (اختياري)
                  </label>
                  <textarea
                    id="order-notes"
                    rows={2}
                    maxLength={500}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="الوقت المناسب للتواصل أو أي استفسار قبل نقل الملكية..."
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#D9D4C9] rounded-lg text-[#161618] resize-none"
                  />
                </div>

                {error && (
                  <p role="alert" className="text-xs font-medium text-[#B42318]">
                    {error}
                  </p>
                )}

                <div className="flex items-start gap-2 text-xs text-[#5A5751] pt-1">
                  <ShieldCheck className="w-4 h-4 text-[#0D6B4F] shrink-0 mt-0.5" />
                  <span>
                    لا يتم سحب أي مبلغ إلكترونياً الآن. الطلب يُثبّت بسعر الصفحة المعتمد ويتواصل معك
                    الوسيط لإتمام الفحص والتسليم الآمن.
                  </span>
                </div>
              </form>
            </div>
          )}
        </div>

        {/* Footer CTA */}
        {!confirmedCodes && items.length > 0 && (
          <div className="p-5 border-t border-[#E6E2DA] bg-white">
            <button
              type="submit"
              form="checkout-form"
              disabled={submitting}
              className="w-full py-3 px-5 text-sm font-medium bg-[#0D6B4F] text-white rounded-lg hover:bg-[#09523C] transition-colors disabled:opacity-60 cursor-pointer"
            >
              {submitting
                ? 'جاري تسجيل الطلب...'
                : user
                  ? `تأكيد طلب الشراء (${formatCurrency(subtotal)})`
                  : 'تسجيل الدخول لإتمام الطلب'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
