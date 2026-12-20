import { Database, Trash2 } from 'lucide-react';
import { useState } from 'react';
import {
  ORDER_STATUS_LABELS,
  PAGE_STATUS_LABELS,
  PLATFORM_LABELS,
  formatArabicDate,
  formatCurrency,
} from '../lib/constants';
import type { OrderRecord, OrderStatus, PageStatus, SocialPage } from '../types';

interface AdminViewProps {
  pages: SocialPage[];
  orders: OrderRecord[];
  catalogSeeded: boolean;
  onSeedCatalog: () => Promise<void>;
  onUpdatePageStatus: (pageId: string, status: PageStatus) => Promise<void>;
  onDeletePage: (pageId: string) => Promise<void>;
  onUpdateOrderStatus: (orderId: string, status: OrderStatus) => Promise<void>;
}

export function AdminView({
  pages,
  orders,
  catalogSeeded,
  onSeedCatalog,
  onUpdatePageStatus,
  onDeletePage,
  onUpdateOrderStatus,
}: AdminViewProps) {
  const [tab, setTab] = useState<'pages' | 'orders'>('pages');
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleSeed = async () => {
    setFeedback(null);
    setBusy(true);
    try {
      await onSeedCatalog();
      setFeedback('تم إضافة مجموعة الصفحات الافتتاحية (8 صفحات) بنجاح.');
    } catch {
      setFeedback('تعذر إضافة الصفحات الافتتاحية. تأكد من صلاحية المدير.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="max-w-[1200px] mx-auto px-5 md:px-8 py-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#E6E2DA]">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-[#161618]">لوحة إدارة زغروطه سوشيال</h1>
          <p className="text-sm text-[#5A5751] mt-1">
            إدارة الصفحات المعروضة وحالات الطلبات وتأكيد نقل الملكية.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {!catalogSeeded && pages.length === 0 && (
            <button
              type="button"
              disabled={busy}
              onClick={handleSeed}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-[#0D6B4F] text-white rounded-lg hover:bg-[#09523C] transition-colors disabled:opacity-60 cursor-pointer whitespace-nowrap"
            >
              <Database className="w-4 h-4" />
              <span>{busy ? 'جاري الإضافة...' : 'إضافة الصفحات الافتتاحية (8)'}</span>
            </button>
          )}

          <div className="inline-flex items-center gap-1 p-1 bg-[#F2F0EB] rounded-lg">
            <button
              type="button"
              onClick={() => setTab('pages')}
              className={`px-4 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                tab === 'pages' ? 'bg-white text-[#161618]' : 'text-[#5A5751]'
              }`}
            >
              الصفحات ({pages.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('orders')}
              className={`px-4 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                tab === 'orders' ? 'bg-white text-[#161618]' : 'text-[#5A5751]'
              }`}
            >
              جميع الطلبات ({orders.length})
            </button>
          </div>
        </div>
      </div>

      {feedback && (
        <p className="mt-4 text-sm font-medium text-[#0D6B4F]">{feedback}</p>
      )}

      {/* KPI Strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
        <div className="bg-white border border-[#E6E2DA] rounded-xl p-5">
          <div className="text-xs text-[#78746C]">إجمالي الصفحات</div>
          <div className="text-2xl font-mono font-bold text-[#161618] tabular-nums mt-1">
            {pages.length}
          </div>
        </div>
        <div className="bg-white border border-[#E6E2DA] rounded-xl p-5">
          <div className="text-xs text-[#78746C]">صفحات متاحة</div>
          <div className="text-2xl font-mono font-bold text-[#0D6B4F] tabular-nums mt-1">
            {pages.filter((p) => p.status === 'available').length}
          </div>
        </div>
        <div className="bg-white border border-[#E6E2DA] rounded-xl p-5">
          <div className="text-xs text-[#78746C]">طلبات قيد المراجعة</div>
          <div className="text-2xl font-mono font-bold text-[#161618] tabular-nums mt-1">
            {orders.filter((o) => o.status === 'pending').length}
          </div>
        </div>
        <div className="bg-white border border-[#E6E2DA] rounded-xl p-5">
          <div className="text-xs text-[#78746C]">طلبات مكتملة</div>
          <div className="text-2xl font-mono font-bold text-[#161618] tabular-nums mt-1">
            {orders.filter((o) => o.status === 'completed').length}
          </div>
        </div>
      </div>

      {tab === 'pages' ? (
        <div className="mt-8 bg-white border border-[#E6E2DA] rounded-xl overflow-x-auto">
          <table className="w-full text-right text-sm min-w-[680px]">
            <thead className="border-b border-[#E6E2DA] text-xs text-[#5A5751] bg-[#FAF9F7]">
              <tr>
                <th className="py-3.5 px-4 font-medium">الصفحة</th>
                <th className="py-3.5 px-4 font-medium">المنصة</th>
                <th className="py-3.5 px-4 font-medium">السعر</th>
                <th className="py-3.5 px-4 font-medium">الحالة</th>
                <th className="py-3.5 px-4 font-medium">إجراء</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0EDE6]">
              {pages.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-[#5A5751]">
                    لا توجد صفحات في قاعدة البيانات بعد. يمكنك إضافة الصفحات الافتتاحية من الزر
                    أعلاه.
                  </td>
                </tr>
              ) : (
                pages.map((p) => (
                  <tr key={p.id}>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-[#161618]">{p.title}</div>
                      <div dir="ltr" className="text-xs font-mono text-[#78746C] text-right">
                        {p.handle}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-[#5A5751]">{PLATFORM_LABELS[p.platform]}</td>
                    <td className="py-3.5 px-4 font-mono tabular-nums text-[#161618]">
                      {formatCurrency(p.price)}
                    </td>
                    <td className="py-3.5 px-4">
                      <select
                        aria-label={`حالة ${p.title}`}
                        value={p.status}
                        onChange={(e) => onUpdatePageStatus(p.id, e.target.value as PageStatus)}
                        className="px-2.5 py-1.5 text-xs bg-[#FAF9F7] border border-[#D9D4C9] rounded-md text-[#161618]"
                      >
                        {(Object.keys(PAGE_STATUS_LABELS) as PageStatus[]).map((s) => (
                          <option key={s} value={s}>
                            {PAGE_STATUS_LABELS[s]}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3.5 px-4">
                      <button
                        type="button"
                        aria-label={`حذف ${p.title}`}
                        onClick={() => onDeletePage(p.id)}
                        className="p-2 text-[#78746C] hover:text-[#B42318] transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="mt-8 bg-white border border-[#E6E2DA] rounded-xl overflow-x-auto">
          <table className="w-full text-right text-sm min-w-[760px]">
            <thead className="border-b border-[#E6E2DA] text-xs text-[#5A5751] bg-[#FAF9F7]">
              <tr>
                <th className="py-3.5 px-4 font-medium">رقم الطلب</th>
                <th className="py-3.5 px-4 font-medium">الصفحة</th>
                <th className="py-3.5 px-4 font-medium">المشتري</th>
                <th className="py-3.5 px-4 font-medium">المبلغ</th>
                <th className="py-3.5 px-4 font-medium">التاريخ</th>
                <th className="py-3.5 px-4 font-medium">الحالة</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0EDE6]">
              {orders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-[#5A5751]">
                    لا توجد طلبات مسجلة حتى الآن.
                  </td>
                </tr>
              ) : (
                orders.map((o) => (
                  <tr key={o.id}>
                    <td dir="ltr" className="py-3.5 px-4 font-mono text-xs font-semibold text-right">
                      #{o.orderCode}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-medium text-[#161618]">{o.pageTitle}</div>
                      <div dir="ltr" className="text-xs font-mono text-[#78746C] text-right">
                        {o.pageHandle}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="text-[#161618]">{o.buyerName}</div>
                      <div dir="ltr" className="text-xs font-mono text-[#5A5751] text-right">
                        {o.buyerPhone}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-mono tabular-nums text-[#161618]">
                      {formatCurrency(o.price)}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#5A5751]">
                      {formatArabicDate(o.createdAt)}
                    </td>
                    <td className="py-3.5 px-4">
                      <select
                        aria-label={`حالة الطلب ${o.orderCode}`}
                        value={o.status}
                        onChange={(e) => onUpdateOrderStatus(o.id, e.target.value as OrderStatus)}
                        className="px-2.5 py-1.5 text-xs bg-[#FAF9F7] border border-[#D9D4C9] rounded-md text-[#161618]"
                      >
                        {(Object.keys(ORDER_STATUS_LABELS) as OrderStatus[]).map((s) => (
                          <option key={s} value={s}>
                            {ORDER_STATUS_LABELS[s]}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
