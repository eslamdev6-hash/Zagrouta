import { Menu, ShoppingBag, X } from 'lucide-react';
import { useState } from 'react';
import type { User } from 'firebase/auth';
import type { ActiveView } from '../types';

interface HeaderProps {
  activeView: ActiveView;
  onNavigate: (view: ActiveView) => void;
  cartCount: number;
  onOpenCart: () => void;
  user: User | null;
  isAdmin: boolean;
  onOpenAuth: () => void;
}

export function Header({
  activeView,
  onNavigate,
  cartCount,
  onOpenCart,
  user,
  isAdmin,
  onOpenAuth,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems: { id: ActiveView; label: string }[] = [
    { id: 'store', label: 'المتجر' },
    { id: 'orders', label: 'طلباتي' },
    { id: 'sell', label: 'أضف صفحتك' },
    ...(isAdmin ? [{ id: 'admin' as ActiveView, label: 'الإدارة' }] : [{ id: 'saved' as ActiveView, label: 'المفضلة' }]),
  ];

  const handleNavClick = (view: ActiveView) => {
    onNavigate(view);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FAF9F7]/95 backdrop-blur-sm border-b border-[#E6E2DA]">
      <div className="max-w-[1200px] mx-auto px-5 md:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line brand wordmark */}
        <button
          type="button"
          onClick={() => handleNavClick('store')}
          className="text-xl font-bold tracking-tight text-[#161618] whitespace-nowrap shrink-0 cursor-pointer font-[var(--font-display)]"
        >
          زغروطه سوشيال
        </button>

        {/* Zone 2: 4 concise single-line nav links */}
        <nav
          aria-label="التنقل الرئيسي"
          className="hidden md:flex items-center gap-7 text-sm font-medium"
        >
          {navItems.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`whitespace-nowrap shrink-0 py-1 border-b transition-colors cursor-pointer ${
                  isActive
                    ? 'text-[#0D6B4F] border-[#0D6B4F]'
                    : 'text-[#5A5751] border-transparent hover:text-[#161618] hover:border-[#C9C4BA]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={onOpenCart}
            className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 py-1 text-[#5A5751] hover:text-[#161618] transition-colors cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4" strokeWidth={1.7} />
            <span>السلة</span>
            <span className="font-mono text-xs tabular-nums">({cartCount})</span>
          </button>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenAuth}
            className="px-4 py-2 text-sm font-medium bg-[#0D6B4F] text-white rounded-lg hover:bg-[#09523C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {user ? 'حسابي' : 'تسجيل الدخول'}
          </button>

          <button
            type="button"
            aria-label={mobileMenuOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="md:hidden p-2 text-[#161618] hover:bg-[#F2F0EB] rounded-lg transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Navigation */}
      {mobileMenuOpen && (
        <nav
          aria-label="قائمة الجوال"
          className="md:hidden border-t border-[#E6E2DA] bg-[#FAF9F7] px-5 py-4 flex flex-col gap-1"
        >
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item.id)}
              className={`text-right px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                activeView === item.id
                  ? 'bg-[#E6F2ED] text-[#0D6B4F]'
                  : 'text-[#161618] hover:bg-[#F2F0EB]'
              }`}
            >
              {item.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenCart();
            }}
            className="flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium text-[#161618] hover:bg-[#F2F0EB] transition-colors cursor-pointer"
          >
            <span>السلة</span>
            <span className="font-mono text-xs tabular-nums">({cartCount})</span>
          </button>
        </nav>
      )}
    </header>
  );
}
