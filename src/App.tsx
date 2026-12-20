import {
  Search,
  ShoppingBag,
  SlidersHorizontal,
} from 'lucide-react';
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
} from './firebase';
import {
  ADMIN_EMAIL,
  PLATFORM_LABELS,
  SEED_PAGES,
  generateOrderCode,
} from './lib/constants';
import type {
  ActiveView,
  OrderRecord,
  OrderStatus,
  PageDraftInput,
  PageStatus,
  PaymentMethod,
  Platform,
  SocialPage,
  UserProfile,
} from './types';
import { AdminView } from './components/AdminView';
import { AuthModal } from './components/AuthModal';
import { CartDrawer } from './components/CartDrawer';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { OrdersView } from './components/OrdersView';
import { PageCard } from './components/PageCard';
import { PageDetailModal } from './components/PageDetailModal';
import { SellPageView } from './components/SellPageView';
import { TrustSection } from './components/TrustSection';

type SortOption = 'featured' | 'price_asc' | 'price_desc' | 'followers_desc';

const PLATFORM_FILTERS: { id: Platform | 'all'; label: string }[] = [
  { id: 'all', label: 'الكل' },
  { id: 'instagram', label: 'إنستغرام' },
  { id: 'tiktok', label: 'تيك توك' },
  { id: 'youtube', label: 'يوتيوب' },
  { id: 'facebook', label: 'فيسبوك' },
  { id: 'snapchat', label: 'سناب شات' },
  { id: 'x', label: 'إكس' },
];

export default function App() {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  const [activeView, setActiveView] = useState<ActiveView>('store');
  const [pages, setPages] = useState<SocialPage[]>([]);
  const [pagesLoading, setPagesLoading] = useState(true);
  const [catalogSeeded, setCatalogSeeded] = useState(false);
  const [seeding, setSeeding] = useState(false);

  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());
  const [cartIds, setCartIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('zaghrota_cart');
      const parsed = raw ? (JSON.parse(raw) as unknown) : [];
      return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
    } catch {
      return [];
    }
  });

  const [buyerOrders, setBuyerOrders] = useState<OrderRecord[]>([]);
  const [sellerOrders, setSellerOrders] = useState<OrderRecord[]>([]);
  const [adminOrders, setAdminOrders] = useState<OrderRecord[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);

  // Filters
  const [platformFilter, setPlatformFilter] = useState<Platform | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [onlyAvailable, setOnlyAvailable] = useState(false);

  // Overlays & toast
  const [selectedPage, setSelectedPage] = useState<SocialPage | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const catalogRef = useRef<HTMLDivElement>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2800);
    return () => window.clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    try {
      localStorage.setItem('zaghrota_cart', JSON.stringify(cartIds));
    } catch {
      // Ignore storage errors
    }
  }, [cartIds]);

  // --- Load public catalog once ---
  const fetchPages = useCallback(async () => {
    setPagesLoading(true);
    try {
      const q = query(
        collection(db, 'pages'),
        where('status', 'in', ['available', 'reserved', 'sold']),
        limit(50),
      );
      const snap = await getDocs(q);
      const loaded: SocialPage[] = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<SocialPage, 'id'>),
      }));
      setPages(loaded);
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'pages');
    } finally {
      setPagesLoading(false);
    }
  }, []);

  const fetchStoreMeta = useCallback(async () => {
    try {
      const snap = await getDoc(doc(db, 'storeMeta', 'catalog'));
      if (snap.exists() && snap.data()?.seeded === true) {
        setCatalogSeeded(true);
      }
    } catch {
      // Non-fatal read
    }
  }, []);

  useEffect(() => {
    void fetchPages();
    void fetchStoreMeta();
  }, [fetchPages, fetchStoreMeta]);

  // --- Auth state subscription ---
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        const verifiedAdmin =
          currentUser.emailVerified &&
          currentUser.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase();
        setIsAdmin(Boolean(verifiedAdmin));

        // Load or initialize private profile
        const profilePath = `users/${currentUser.uid}`;
        try {
          const profRef = doc(db, 'users', currentUser.uid);
          const profSnap = await getDoc(profRef);
          if (profSnap.exists()) {
            setProfile(profSnap.data() as UserProfile);
          } else if (currentUser.email && currentUser.emailVerified) {
            const newProfile = {
              uid: currentUser.uid,
              displayName: (currentUser.displayName || 'مستخدم زغروطه').slice(0, 80),
              email: currentUser.email.slice(0, 120),
              phone: '',
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            };
            await setDoc(profRef, newProfile);
            setProfile({
              uid: newProfile.uid,
              displayName: newProfile.displayName,
              email: newProfile.email,
              phone: '',
              createdAt: null,
              updatedAt: null,
            });
          }
        } catch (err) {
          console.error('Profile sync error:', profilePath, err);
        }

        // Load saved page IDs
        try {
          const savedSnap = await getDocs(
            query(collection(db, 'users', currentUser.uid, 'savedPages'), limit(100)),
          );
          setSavedIds(new Set(savedSnap.docs.map((d) => d.id)));
        } catch (err) {
          console.error('Saved pages fetch error:', err);
        }

        // Check admins doc if email didn't already match bootstrap admin
        if (!verifiedAdmin) {
          try {
            const adminSnap = await getDoc(doc(db, 'admins', currentUser.uid));
            if (adminSnap.exists()) setIsAdmin(true);
          } catch {
            // Expected if non-admin
          }
        }
      } else {
        setIsAdmin(false);
        setProfile(null);
        setSavedIds(new Set());
        setBuyerOrders([]);
        setSellerOrders([]);
        setAdminOrders([]);
      }
      setAuthReady(true);
    });
    return unsub;
  }, []);

  // --- Orders loader (on demand) ---
  const fetchOrders = useCallback(async () => {
    if (!authReady || !user) return;
    setOrdersLoading(true);
    try {
      const [bSnap, sSnap] = await Promise.all([
        getDocs(query(collection(db, 'orders'), where('buyerId', '==', user.uid), limit(50))),
        getDocs(query(collection(db, 'orders'), where('sellerId', '==', user.uid), limit(50))),
      ]);
      const sortDesc = (a: OrderRecord, b: OrderRecord) =>
        (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0);

      setBuyerOrders(
        bSnap.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<OrderRecord, 'id'>) }))
          .sort(sortDesc),
      );
      setSellerOrders(
        sSnap.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<OrderRecord, 'id'>) }))
          .sort(sortDesc),
      );

      if (isAdmin) {
        const aSnap = await getDocs(query(collection(db, 'orders'), limit(100)));
        setAdminOrders(
          aSnap.docs
            .map((d) => ({ id: d.id, ...(d.data() as Omit<OrderRecord, 'id'>) }))
            .sort(sortDesc),
        );
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'orders');
    } finally {
      setOrdersLoading(false);
    }
  }, [authReady, isAdmin, user]);

  useEffect(() => {
    if ((activeView === 'orders' || activeView === 'admin') && authReady && user) {
      void fetchOrders();
    }
  }, [activeView, authReady, user, fetchOrders]);

  // --- Derived Lists ---
  const cartItems = useMemo(
    () =>
      cartIds
        .map((id) => pages.find((p) => p.id === id))
        .filter((p): p is SocialPage => Boolean(p) && p!.status === 'available'),
    [cartIds, pages],
  );

  const totalAvailable = useMemo(
    () => pages.filter((p) => p.status === 'available').length,
    [pages],
  );

  const filteredPages = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = pages.filter((p) => {
      if (platformFilter !== 'all' && p.platform !== platformFilter) return false;
      if (onlyAvailable && p.status !== 'available') return false;
      if (q) {
        const hay = `${p.title} ${p.handle} ${p.audienceCountry} ${p.description} ${PLATFORM_LABELS[p.platform]}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'price_asc') return a.price - b.price;
      if (sortBy === 'price_desc') return b.price - a.price;
      if (sortBy === 'followers_desc') return b.followers - a.followers;
      // Default: featured first, then newest
      if (a.featured !== b.featured) return a.featured ? -1 : 1;
      return (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0);
    });
  }, [onlyAvailable, pages, platformFilter, searchQuery, sortBy]);

  const savedPages = useMemo(
    () => pages.filter((p) => savedIds.has(p.id)),
    [pages, savedIds],
  );

  // --- Handlers ---
  const handleSignInGoogle = async () => {
    await signInWithPopup(auth, googleProvider);
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setActiveView('store');
    showToast('تم تسجيل الخروج بنجاح.');
  };

  const handleSaveProfile = async (displayName: string, phone: string) => {
    if (!user) return;
    const path = `users/${user.uid}`;
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        displayName,
        phone,
        updatedAt: serverTimestamp(),
      });
      setProfile((prev) => (prev ? { ...prev, displayName, phone } : null));
      showToast('تم تحديث بيانات حسابك.');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  const handleAddToCart = (page: SocialPage) => {
    if (page.status !== 'available') return;
    setCartIds((prev) => {
      if (prev.includes(page.id)) return prev;
      return [...prev, page.id];
    });
    showToast(`تمت إضافة «${page.title}» إلى السلة.`);
  };

  const handleBuyNow = (page: SocialPage) => {
    handleAddToCart(page);
    setSelectedPage(null);
    setCartOpen(true);
  };

  const handleRemoveFromCart = (pageId: string) => {
    setCartIds((prev) => prev.filter((id) => id !== pageId));
  };

  const handleToggleSave = async (page: SocialPage) => {
    if (!user) {
      setAuthOpen(true);
      return;
    }
    const alreadySaved = savedIds.has(page.id);
    const ref = doc(db, 'users', user.uid, 'savedPages', page.id);

    setSavedIds((prev) => {
      const next = new Set(prev);
      if (alreadySaved) next.delete(page.id);
      else next.add(page.id);
      return next;
    });

    try {
      if (alreadySaved) {
        await deleteDoc(ref);
        showToast('تمت الإزالة من المفضلة.');
      } else {
        await setDoc(ref, {
          pageId: page.id,
          createdAt: serverTimestamp(),
        });
        showToast('تم حفظ الصفحة في المفضلة.');
      }
    } catch (err) {
      // Revert optimistic toggle
      setSavedIds((prev) => {
        const next = new Set(prev);
        if (alreadySaved) next.add(page.id);
        else next.delete(page.id);
        return next;
      });
      handleFirestoreError(err, alreadySaved ? OperationType.DELETE : OperationType.CREATE, ref.path);
    }
  };

  const handleSubmitOrder = async (payload: {
    buyerName: string;
    buyerPhone: string;
    buyerEmail: string;
    paymentMethod: PaymentMethod;
    notes: string;
  }): Promise<string[]> => {
    if (!user) throw new Error('يجب تسجيل الدخول أولاً.');
    if (cartItems.length === 0) throw new Error('السلة فارغة.');

    const batch = writeBatch(db);
    const createdCodes: string[] = [];

    for (const item of cartItems) {
      const orderRef = doc(collection(db, 'orders'));
      const orderCode = generateOrderCode();
      createdCodes.push(orderCode);

      batch.set(orderRef, {
        orderCode,
        pageId: item.id,
        pageTitle: item.title,
        pageHandle: item.handle,
        platform: item.platform,
        price: item.price,
        buyerId: user.uid,
        sellerId: item.sellerId,
        buyerName: payload.buyerName,
        buyerPhone: payload.buyerPhone,
        buyerEmail: payload.buyerEmail,
        paymentMethod: payload.paymentMethod,
        notes: payload.notes,
        status: 'pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    try {
      await batch.commit();
      setCartIds([]);
      await fetchOrders();
      return createdCodes;
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'orders');
    }
  };

  const handleCreatePage = async (draft: PageDraftInput) => {
    if (!user) throw new Error('يجب تسجيل الدخول.');
    const pageRef = doc(collection(db, 'pages'));
    try {
      await setDoc(pageRef, {
        title: draft.title,
        handle: draft.handle,
        platform: draft.platform,
        category: draft.category,
        price: draft.price,
        followers: draft.followers,
        engagementRate: draft.engagementRate,
        monthlyReach: draft.monthlyReach,
        audienceCountry: draft.audienceCountry,
        createdYear: draft.createdYear,
        monetized: draft.monetized,
        verifiedBadge: draft.verifiedBadge,
        transferMethod: draft.transferMethod,
        description: draft.description,
        imageUrl: draft.imageUrl,
        status: 'available',
        featured: isAdmin ? draft.featured : false,
        sellerId: user.uid,
        sellerName: (profile?.displayName || user.displayName || 'زغروطه سوشيال').slice(0, 80),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      await fetchPages();
      showToast('تم نشر الصفحة بنجاح.');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, pageRef.path);
    }
  };

  const handleSeedCatalog = async () => {
    if (!user || !isAdmin) return;
    setSeeding(true);
    try {
      const batch = writeBatch(db);
      for (const item of SEED_PAGES) {
        const ref = doc(collection(db, 'pages'));
        batch.set(ref, {
          ...item,
          status: 'available',
          sellerId: user.uid,
          sellerName: 'زغروطه سوشيال',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      batch.set(doc(db, 'storeMeta', 'catalog'), {
        seeded: true,
        seededCount: SEED_PAGES.length,
        updatedAt: serverTimestamp(),
      });
      await batch.commit();
      setCatalogSeeded(true);
      await fetchPages();
      showToast('تمت إضافة 8 صفحات افتتاحية إلى المتجر.');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'pages');
    } finally {
      setSeeding(false);
    }
  };

  const handleUpdatePageStatus = async (pageId: string, status: PageStatus) => {
    const ref = doc(db, 'pages', pageId);
    try {
      await updateDoc(ref, {
        status,
        updatedAt: serverTimestamp(),
      });
      setPages((prev) => prev.map((p) => (p.id === pageId ? { ...p, status } : p)));
      showToast('تم تحديث حالة الصفحة.');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, ref.path);
    }
  };

  const handleDeletePage = async (pageId: string) => {
    const ref = doc(db, 'pages', pageId);
    try {
      await deleteDoc(ref);
      setPages((prev) => prev.filter((p) => p.id !== pageId));
      setCartIds((prev) => prev.filter((id) => id !== pageId));
      showToast('تم حذف الصفحة.');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, ref.path);
    }
  };

  const handleUpdateOrderStatus = async (orderId: string, status: OrderStatus) => {
    const ref = doc(db, 'orders', orderId);
    try {
      await updateDoc(ref, {
        status,
        updatedAt: serverTimestamp(),
      });
      await fetchOrders();
      showToast('تم تحديث حالة الطلب.');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, ref.path);
    }
  };

  const scrollToCatalog = () => {
    setActiveView('store');
    window.setTimeout(() => {
      catalogRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 50);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F7] text-[#161618]">
      <Header
        activeView={activeView}
        onNavigate={setActiveView}
        cartCount={cartItems.length}
        onOpenCart={() => setCartOpen(true)}
        user={user}
        isAdmin={isAdmin}
        onOpenAuth={() => setAuthOpen(true)}
      />

      <main className="flex-1">
        {activeView === 'store' && (
          <>
            <Hero
              totalAvailable={totalAvailable}
              onBrowseClick={scrollToCatalog}
              onSellClick={() => setActiveView('sell')}
            />

            {/* Featured Collection Catalog */}
            <section
              ref={catalogRef}
              id="catalog"
              className="max-w-[1200px] mx-auto px-5 md:px-8 pt-8 pb-20 scroll-mt-20"
            >
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#E6E2DA]">
                <div>
                  <h2 className="text-2xl md:text-3xl font-bold text-[#161618]">
                    الصفحات المعروضة
                  </h2>
                  <p className="text-sm text-[#5A5751] mt-1">
                    اختر المنصة وقارن معدل التفاعل والوصول الشهري قبل طلب الوساطة.
                  </p>
                </div>

                {/* Search + Sort */}
                <div className="flex flex-wrap items-center gap-3">
                  <div className="relative">
                    <Search
                      className="w-4 h-4 text-[#78746C] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                      strokeWidth={1.7}
                    />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="ابحث بالاسم أو المجال..."
                      aria-label="ابحث في الصفحات"
                      className="pr-9 pl-3 py-2 text-sm bg-white border border-[#DED9CF] rounded-lg text-[#161618] w-56"
                    />
                  </div>
                  <div className="relative flex items-center">
                    <SlidersHorizontal
                      className="w-4 h-4 text-[#78746C] absolute right-3 pointer-events-none"
                      strokeWidth={1.7}
                    />
                    <select
                      aria-label="ترتيب الصفحات"
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value as SortOption)}
                      className="pr-9 pl-3 py-2 text-sm bg-white border border-[#DED9CF] rounded-lg text-[#161618] cursor-pointer"
                    >
                      <option value="featured">المميزة أولاً</option>
                      <option value="followers_desc">الأكثر متابعين</option>
                      <option value="price_asc">السعر: من الأقل</option>
                      <option value="price_desc">السعر: من الأعلى</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Filter Tabs Row */}
              <div className="py-5 flex flex-wrap items-center justify-between gap-4">
                <div
                  role="tablist"
                  aria-label="تصفية حسب المنصة"
                  className="flex flex-wrap items-center gap-1 p-1 bg-[#F2F0EB] rounded-lg"
                >
                  {PLATFORM_FILTERS.map((f) => {
                    const active = platformFilter === f.id;
                    return (
                      <button
                        key={f.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setPlatformFilter(f.id)}
                        className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          active
                            ? 'bg-white text-[#161618] shadow-xs'
                            : 'text-[#5A5751] hover:text-[#161618]'
                        }`}
                      >
                        {f.label}
                      </button>
                    );
                  })}
                </div>

                <label className="inline-flex items-center gap-2 text-xs font-medium text-[#5A5751] cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={onlyAvailable}
                    onChange={(e) => setOnlyAvailable(e.target.checked)}
                    className="w-4 h-4 accent-[#0D6B4F]"
                  />
                  <span>عرض المتاح للشراء فقط</span>
                </label>
              </div>

              {/* Grid / States */}
              {pagesLoading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-7 mt-2">
                  {[0, 1, 2, 3, 4, 5].map((n) => (
                    <div
                      key={n}
                      className="bg-white border border-[#E6E2DA] rounded-xl overflow-hidden animate-pulse"
                    >
                      <div className="aspect-[4/3] bg-[#EFECE5]" />
                      <div className="p-5 space-y-3">
                        <div className="h-3 w-24 bg-[#EFECE5] rounded" />
                        <div className="h-4 w-3/4 bg-[#EFECE5] rounded" />
                        <div className="h-3 w-1/3 bg-[#EFECE5] rounded" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : filteredPages.length === 0 ? (
                <div className="py-16 px-6 bg-white border border-[#E6E2DA] rounded-xl text-center mt-2">
                  <p className="text-lg font-semibold text-[#161618] mb-2">
                    {pages.length === 0
                      ? 'المتجر جاهز لإضافة أولى الصفحات'
                      : 'لا توجد صفحات مطابقة لبحثك'}
                  </p>
                  <p className="text-sm text-[#5A5751] mb-6 max-w-md mx-auto">
                    {pages.length === 0
                      ? isAdmin
                        ? 'يمكنك تحميل باقة الصفحات الافتتاحية (8 صفحات متنوعة) مباشرة إلى Firebase بضغطة واحدة.'
                        : 'لم تُضف صفحات بعد. يمكنك إضافة صفحتك الأولى الآن أو انتظار تحديث المتجر.'
                      : 'جرّب تغيير المنصة المختارة أو مسح كلمة البحث.'}
                  </p>

                  {pages.length === 0 && isAdmin && !catalogSeeded && (
                    <button
                      type="button"
                      disabled={seeding}
                      onClick={handleSeedCatalog}
                      className="px-6 py-2.5 text-sm font-medium bg-[#0D6B4F] text-white rounded-lg hover:bg-[#09523C] transition-colors disabled:opacity-60 cursor-pointer"
                    >
                      {seeding ? 'جاري التحميل إلى Firebase...' : 'تحميل الصفحات الافتتاحية (8)'}
                    </button>
                  )}

                  {pages.length === 0 && !isAdmin && (
                    <button
                      type="button"
                      onClick={() => setActiveView('sell')}
                      className="px-6 py-2.5 text-sm font-medium bg-[#161618] text-white rounded-lg hover:bg-[#0D6B4F] transition-colors cursor-pointer"
                    >
                      أضف صفحتك للبيع
                    </button>
                  )}

                  {pages.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setPlatformFilter('all');
                        setSearchQuery('');
                        setOnlyAvailable(false);
                      }}
                      className="px-5 py-2.5 text-sm font-medium border border-[#D9D4C9] text-[#161618] rounded-lg hover:bg-[#F2F0EB] transition-colors cursor-pointer"
                    >
                      إعادة ضبط الفلاتر
                    </button>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-7 mt-2">
                  {filteredPages.map((page) => (
                    <PageCard
                      key={page.id}
                      page={page}
                      isSaved={savedIds.has(page.id)}
                      isInCart={cartIds.includes(page.id)}
                      onSelect={setSelectedPage}
                      onToggleSave={handleToggleSave}
                      onAddToCart={handleAddToCart}
                    />
                  ))}
                </div>
              )}
            </section>

            <TrustSection onSellClick={() => setActiveView('sell')} />
          </>
        )}

        {activeView === 'orders' && (
          <OrdersView
            user={user}
            buyerOrders={buyerOrders}
            sellerOrders={sellerOrders}
            loading={ordersLoading}
            onRequireAuth={() => setAuthOpen(true)}
            onUpdateStatus={handleUpdateOrderStatus}
          />
        )}

        {activeView === 'sell' && (
          <SellPageView
            user={user}
            isAdmin={isAdmin}
            onRequireAuth={() => setAuthOpen(true)}
            onCreatePage={handleCreatePage}
            onDone={() => setActiveView('store')}
          />
        )}

        {activeView === 'saved' && (
          <section className="max-w-[1200px] mx-auto px-5 md:px-8 py-12">
            <div className="pb-6 border-b border-[#E6E2DA] mb-8">
              <h1 className="text-2xl md:text-3xl font-bold text-[#161618]">الصفحات المحفوظة</h1>
              <p className="text-sm text-[#5A5751] mt-1">
                الصفحات التي قمت بحفظها للمراجعة والمقارنة لاحقاً.
              </p>
            </div>
            {!user ? (
              <div className="py-16 text-center bg-white border border-[#E6E2DA] rounded-xl">
                <p className="text-sm text-[#5A5751] mb-5">
                  سجّل الدخول لعرض الصفحات المحفوظة في حسابك.
                </p>
                <button
                  type="button"
                  onClick={() => setAuthOpen(true)}
                  className="px-6 py-2.5 text-sm font-medium bg-[#0D6B4F] text-white rounded-lg hover:bg-[#09523C] transition-colors cursor-pointer"
                >
                  تسجيل الدخول
                </button>
              </div>
            ) : savedPages.length === 0 ? (
              <div className="py-16 text-center bg-white border border-[#E6E2DA] rounded-xl">
                <p className="text-base font-medium text-[#161618] mb-1">لا توجد صفحات محفوظة</p>
                <p className="text-sm text-[#5A5751] mb-5">
                  اضغط على علامة الحفظ على أي صفحة لتجدها هنا بسهولة.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveView('store')}
                  className="px-5 py-2.5 text-sm font-medium bg-[#161618] text-white rounded-lg hover:bg-[#0D6B4F] transition-colors cursor-pointer"
                >
                  تصفح المتجر
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-7">
                {savedPages.map((page) => (
                  <PageCard
                    key={page.id}
                    page={page}
                    isSaved={true}
                    isInCart={cartIds.includes(page.id)}
                    onSelect={setSelectedPage}
                    onToggleSave={handleToggleSave}
                    onAddToCart={handleAddToCart}
                  />
                ))}
              </div>
            )}
          </section>
        )}

        {activeView === 'admin' && isAdmin && (
          <AdminView
            pages={pages}
            orders={adminOrders}
            catalogSeeded={catalogSeeded}
            onSeedCatalog={handleSeedCatalog}
            onUpdatePageStatus={handleUpdatePageStatus}
            onDeletePage={handleDeletePage}
            onUpdateOrderStatus={handleUpdateOrderStatus}
          />
        )}
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-[#E6E2DA] bg-[#FAF9F7]">
        <div className="max-w-[1200px] mx-auto px-5 md:px-8 py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <div className="text-lg font-bold text-[#161618] font-[var(--font-display)]">
              زغروطه سوشيال
            </div>
            <p className="text-xs text-[#78746C] mt-1">
              سوق عربي موثوق لبيع وشراء صفحات السوشيال ميديا عبر وساطة آمنة.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-6 text-xs text-[#5A5751]">
            <button
              type="button"
              onClick={() => setActiveView('store')}
              className="hover:text-[#161618] cursor-pointer"
            >
              المتجر
            </button>
            <button
              type="button"
              onClick={() => setActiveView('sell')}
              className="hover:text-[#161618] cursor-pointer"
            >
              أضف صفحتك
            </button>
            <button
              type="button"
              onClick={() => setActiveView('orders')}
              className="hover:text-[#161618] cursor-pointer"
            >
              طلباتي
            </button>
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="inline-flex items-center gap-1 hover:text-[#161618] cursor-pointer"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>السلة ({cartItems.length})</span>
            </button>
          </div>
          <div className="text-xs text-[#78746C]">© 2026 زغروطه سوشيال</div>
        </div>
      </footer>

      {/* Overlays */}
      <PageDetailModal
        page={selectedPage}
        isSaved={selectedPage ? savedIds.has(selectedPage.id) : false}
        isInCart={selectedPage ? cartIds.includes(selectedPage.id) : false}
        onClose={() => setSelectedPage(null)}
        onToggleSave={handleToggleSave}
        onAddToCart={handleAddToCart}
        onBuyNow={handleBuyNow}
      />

      <CartDrawer
        open={cartOpen}
        items={cartItems}
        user={user}
        userPhone={profile?.phone || ''}
        onClose={() => setCartOpen(false)}
        onRemoveItem={handleRemoveFromCart}
        onRequireAuth={() => {
          setCartOpen(false);
          setAuthOpen(true);
        }}
        onSubmitOrder={handleSubmitOrder}
        onViewOrders={() => setActiveView('orders')}
      />

      <AuthModal
        open={authOpen}
        user={user}
        profile={profile}
        isAdmin={isAdmin}
        onClose={() => setAuthOpen(false)}
        onSignInGoogle={handleSignInGoogle}
        onSignOut={handleSignOut}
        onSaveProfile={handleSaveProfile}
      />

      {/* Non-blocking Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 bg-[#161618] text-white text-xs font-medium rounded-lg shadow-md whitespace-nowrap"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
