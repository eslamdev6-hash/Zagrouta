import { useState } from 'react';
import type { User } from 'firebase/auth';
import {
  ORDER_STATUS_LABELS,
  PAYMENT_METHOD_LABELS,
  PLATFORM_LABELS,
  formatArabicDate,
  formatCurrency,
} from '../lib/constants';
import type { OrderRecord, OrderStatus } from '../types';

interface OrdersViewProps {
  user: User | null;
  buyerOrders: OrderRecord[];
  sellerOrders: OrderRecord[];
  loading: boolean;
  onRequireAuth: () => void;
  onUpdateStatus: (orderId: string, nextStatus: OrderStatus) => Promise<void>;
}

const STATUS_TEXT_COLOR: Record<OrderStatus, string> = {
  pending: 'text-[#8A6116]',
  transferring: 'text-[#0D6B4F]',
  completed: 'text-[#0D6B4F]',
  cancelled: 'text-[#B42318]',
};

export function OrdersView({
  user,
  buyerOrders,
  sellerOrders,
  loading,
  onRequireAuth,
  onUpdateStatus,
}: OrdersViewProps) {
  const [tab, setTab] = useState<'buying' | 'selling'>('buying');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!user) {
    return (
      <section className="max-w-[900px] mx-auto px-5 md:px-8 py-20 text-center">
        <h1 className="text-2xl font-bold text-[#161618] mb-3">متابعة الطلبات</h1>
        <p className="text-sm text-[#5A5751] mb-6">
          سجّل الدخول بحساب Google لاستعراض طلبات الشراء والبيع الخاصة بك.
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

  const list = tab === 'buying' ? buyerOrders : sellerOrders;

  const handleAction = async (orderId: string, nextStatus: OrderStatus) => {
    setErrorMsg(null);
    setBusyId(orderId);
    try {
      await onUpdateStatus(orderId, nextStatus);
    } catch {
      setErrorMsg('تعذر تحديث حالة الطلب. تحقق من صلاحياتك أو أعد المحاولة.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section className="max-w-[1100px] mx-auto px-5 md:px-8 py-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E6E2DA]">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-[#161618]">طلباتي</h1>
          <p className="text-sm text-[#5A5751] mt-1">
            تتبع حالة الفحص ونقل الملكية لكل صفقة في حسابك.
          </p>
        </div>

        <div className="inline-flex items-center gap-1 p-1 bg-[#F2F0EB] rounded-lg self-start">
          <button
            type="button"
            onClick={() => setTab('buying')}
            className={`px-4 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              tab === 'buying' ? 'bg-white text-[#161618] shadow-xs' : 'text-[#5A5751] hover:text-[#161618]'
            }`}
          >
            مشترياتي ({buyerOrders.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('selling')}
            className={`px-4 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              tab === 'selling' ? 'bg-white text-[#161618] shadow-xs' : 'text-[#5A5751] hover:text-[#161618]'
            }`}
          >
            طلبات صفحي ({sellerOrders.length})
          </button>
        </div>
      </div>

      {errorMsg && (
        <p role="alert" className="mt-4 text-xs font-medium text-[#B42318]">
          {errorMsg}
        </p>
      )}

      {loading ? (
        <div className="py-16 text-center text-sm text-[#5A5751]">جاري تحميل الطلبات...</div>
      ) : list.length === 0 ? (
        <div className="py-16 text-center bg-white border border-[#E6E2DA] rounded-xl mt-8">
          <p className="text-base font-medium text-[#161618] mb-1">
            {tab === 'buying' ? 'لا توجد طلبات شراء حتى الآن' : 'لا توجد طلبات واردة على صفحاتك'}
          </p>
          <p className="text-sm text-[#5A5751]">
            {tab === 'buying'
              ? 'ستظهر هنا تفاصيل أي صفحة تقوم بطلبها عبر المتجر.'
              : 'عندما يطلب أحد المشترين إحدى صفحاتك ستجد الطلب هنا.'}
          </p>
        </div>
      ) : (
        <div className="mt-8 space-y-4">
          {list.map((order) => (
            <div
              key={order.id}
              className="bg-white border border-[#E6E2DA] rounded-xl p-5 md:p-6 flex flex-col gap-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-[#F0EDE6]">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#5A5751]">
                  <span dir="ltr" className="font-mono font-semibold text-[#161618] tabular-nums">
                    #{order.orderCode}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{formatArabicDate(order.createdAt)}</span>
                  <span aria-hidden="true">·</span>
                  <span>{PLATFORM_LABELS[order.platform]}</span>
                  <span aria-hidden="true">·</span>
                  <span className={`font-semibold ${STATUS_TEXT_COLOR[order.status]}`}>
                    {ORDER_STATUS_LABELS[order.status]}
                  </span>
                </div>
                <div className="text-base font-mono font-bold text-[#161618] tabular-nums">
                  {formatCurrency(order.price)}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                <div>
                  <div className="text-xs text-[#78746C]">الصفحة</div>
                  <div className="font-semibold text-[#161618] mt-0.5">{order.pageTitle}</div>
                  <div dir="ltr" className="text-xs font-mono text-[#78746C] text-right">
                    {order.pageHandle}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-[#78746C]">طريقة الدفع</div>
                  <div className="font-medium text-[#161618] mt-0.5">
                    {PAYMENT_METHOD_LABELS[order.paymentMethod]}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-[#78746C]">
                    {tab === 'buying' ? 'بيانات التواصل المسجلة' : 'بيانات المشتري'}
                  </div>
                  <div className="font-medium text-[#161618] mt-0.5">{order.buyerName}</div>
                  <div dir="ltr" className="text-xs font-mono text-[#5A5751] text-right">
                    {order.buyerPhone}
                  </div>
                </div>
              </div>

              {order.notes && (
                <div className="text-xs text-[#5A5751] bg-[#FAF9F7] px-3.5 py-2.5 rounded-lg border border-[#ECE8E0]">
                  ملاحظات: {order.notes}
                </div>
              )}

              {/* Actions */}
              {tab === 'buying' && order.status === 'pending' && (
                <div className="pt-2 flex justify-end">
                  <button
                    type="button"
                    disabled={busyId === order.id}
                    onClick={() => handleAction(order.id, 'cancelled')}
                    className="px-4 py-2 text-xs font-medium text-[#B42318] border border-[#F0D0CE] rounded-lg hover:bg-[#FDF2F2] transition-colors disabled:opacity-50 cursor-pointer"
                  >
                    إلغاء الطلب
                  </button>
                </div>
              )}

              {tab === 'selling' && order.status !== 'completed' && order.status !== 'cancelled' && (
                <div className="pt-2 flex flex-wrap justify-end gap-2">
                  {order.status === 'pending' && (
                    <button
                      type="button"
                      disabled={busyId === order.id}
                      onClick={() => handleAction(order.id, 'transferring')}
                      className="px-4 py-2 text-xs font-medium bg-[#0D6B4F] text-white rounded-lg hover:bg-[#09523C] transition-colors disabled:opacity-50 cursor-pointer"
                    >
                      بدء نقل الملكية
                    </button>
                  )}
                  {order.status === 'transferring' && (
                    <button
                      type="button"
                      disabled={busyId === order.id}
                      onClick={() => handleAction(order.id, 'completed')}
                      className="px-4 py-2 text-xs font-medium bg-[#0D6B4F] text-white rounded-lg hover:bg-[#09523C] transition-colors disabled:opacity-50 cursor-pointer"
                    >
                      تأكيد إتمام التسليم
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={busyId === order.id}
                    onClick={() => handleAction(order.id, 'cancelled')}
                    className="px-4 py-2 text-xs font-medium text-[#B42318] border border-[#F0D0CE] rounded-lg hover:bg-[#FDF2F2] transition-colors disabled:opacity-50 cursor-pointer"
                  >
                    إلغاء
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
