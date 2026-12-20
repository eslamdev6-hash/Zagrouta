import type {
  OrderStatus,
  PageCategory,
  PageDraftInput,
  PageStatus,
  PaymentMethod,
  Platform,
} from '../types';

export const ADMIN_EMAIL = 'eslamdev6@gmail.com';

export const HERO_IMAGE_PATH = '/src/assets/images/hero_social_marketplace_1797757048963.jpg';

export const PRESET_COVERS: { label: string; url: string }[] = [
  { label: 'طعام وضيافة', url: '/src/assets/images/page_food_instagram_1797757049552.jpg' },
  { label: 'أزياء وموضة', url: '/src/assets/images/page_fashion_tiktok_1797757048231.jpg' },
  { label: 'تقنية وصناعة محتوى', url: '/src/assets/images/page_tech_youtube_1797757048690.jpg' },
  { label: 'سفر وسياحة', url: '/src/assets/images/page_travel_instagram_1797757050591.jpg' },
  { label: 'ديكور ومنزل', url: '/src/assets/images/page_home_facebook_1797757048950.jpg' },
  { label: 'غلاف تحريري بدون صورة', url: '' },
];

export const PLATFORM_LABELS: Record<Platform, string> = {
  instagram: 'إنستغرام',
  tiktok: 'تيك توك',
  youtube: 'يوتيوب',
  facebook: 'فيسبوك',
  snapchat: 'سناب شات',
  x: 'إكس',
};

export const CATEGORY_LABELS: Record<PageCategory, string> = {
  food: 'طعام ووصفات',
  fashion: 'أزياء وموضة',
  tech: 'تقنية ومراجعات',
  travel: 'سفر وسياحة',
  home: 'ديكور ومنزل',
  business: 'أعمال وتسويق',
  sports: 'رياضة ولياقة',
  beauty: 'تجميل وعناية',
  lifestyle: 'أسلوب حياة',
};

export const PAGE_STATUS_LABELS: Record<PageStatus, string> = {
  available: 'متاحة للشراء',
  reserved: 'محجوزة حالياً',
  sold: 'تم البيع',
};

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: 'قيد المراجعة',
  transferring: 'جاري نقل الملكية',
  completed: 'مكتمل وتم التسليم',
  cancelled: 'ملغي',
};

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  instapay: 'إنستاباي',
  vodafone_cash: 'فودافون كاش',
  bank_transfer: 'تحويل بنكي',
  escrow_inspection: 'وساطة ومعاينة قبل الدفع النهائي',
};

export const SEED_PAGES: PageDraftInput[] = [
  {
    title: 'مطبخ لمة — وصفات عربية سريعة',
    handle: '@lamma.kitchen',
    platform: 'instagram',
    category: 'food',
    price: 42000,
    followers: 128000,
    engagementRate: 5.4,
    monthlyReach: 1450000,
    audienceCountry: 'مصر والخليج',
    createdYear: 2021,
    monetized: true,
    verifiedBadge: false,
    transferMethod: 'البريد الأساسي + حساب الأعمال في ميتا',
    description:
      'صفحة متخصصة في الوصفات الشرقية والحلويات المنزلية بتصوير أصلي وتفاعل عضوي مستمر من ربات البيوت ومحبي الطبخ. مناسبة جداً لمطاعم الكاترينج أو علامات أدوات المطبخ والبهارات.',
    imageUrl: '/src/assets/images/page_food_instagram_1797757049552.jpg',
    featured: true,
  },
  {
    title: 'خزانة هادئة — تنسيقات أزياء راقية',
    handle: '@khizana.style',
    platform: 'tiktok',
    category: 'fashion',
    price: 68000,
    followers: 245000,
    engagementRate: 6.8,
    monthlyReach: 3800000,
    audienceCountry: 'مصر والسعودية',
    createdYear: 2022,
    monetized: true,
    verifiedBadge: false,
    transferMethod: 'البريد الأساسي + ربط رقم الهاتف للمشتري',
    description:
      'حساب تيك توك نشط في محتوى الموضة المحتشمة والتنسيقات اليومية الهادئة. نسبة السيدات 84% بمتوسط مشاهدات قوي للفيديوهات القصيرة وجاهز لربط متجر سلة أو شوبيفاي.',
    imageUrl: '/src/assets/images/page_fashion_tiktok_1797757048231.jpg',
    featured: true,
  },
  {
    title: 'عدسة تك — مراجعات كاميرات وأجهزة',
    handle: '@adasa.tech',
    platform: 'youtube',
    category: 'tech',
    price: 95000,
    followers: 86500,
    engagementRate: 4.9,
    monthlyReach: 620000,
    audienceCountry: 'الوطن العربي',
    createdYear: 2019,
    monetized: true,
    verifiedBadge: false,
    transferMethod: 'نقل ملكية Brand Account عبر Google',
    description:
      'قناة يوتيوب مفعّلة الربح على أدسنس بدون أي إنذارات أو حقوق طبع ونشر. تركز على مراجعات معدات التصوير والميكروفونات والحواسيب المحمولة مع دخل إعلاني شهري مستقر.',
    imageUrl: '/src/assets/images/page_tech_youtube_1797757048690.jpg',
    featured: true,
  },
  {
    title: 'شرفة متوسطية — دلائل سفر وسياحة',
    handle: '@shorfa.travel',
    platform: 'instagram',
    category: 'travel',
    price: 36500,
    followers: 94000,
    engagementRate: 4.6,
    monthlyReach: 910000,
    audienceCountry: 'مصر والإمارات',
    createdYear: 2020,
    monetized: false,
    verifiedBadge: false,
    transferMethod: 'البريد الأساسي + تغيير المصادقة الثنائية',
    description:
      'حساب سفر يعرض أجمل الوجهات الساحلية والفنادق الهادئة في البحر المتوسط والخليج. خيار مثالي لشركات السياحة وحجوزات الطيران لإطلاق حملاتهم أمام جمهور مهتم بالسفر فعلياً.',
    imageUrl: '/src/assets/images/page_travel_instagram_1797757050591.jpg',
    featured: true,
  },
  {
    title: 'بيت بسيط — إلهام ديكور وأثاث',
    handle: '@bayt.baset',
    platform: 'facebook',
    category: 'home',
    price: 29000,
    followers: 162000,
    engagementRate: 3.9,
    monthlyReach: 1120000,
    audienceCountry: 'مصر',
    createdYear: 2018,
    monetized: false,
    verifiedBadge: false,
    transferMethod: 'إضافة المشتري كمدير وحذف الإدارة السابقة عبر Meta Business',
    description:
      'صفحة فيسبوك راسخة متخصصة في أفكار تأثيث الشقق الصغيرة والديكور المعاصر. الجمهور متفاعل في التعليقات ويبحث يومياً عن معارض أثاث ومصممي ديكور داخلي.',
    imageUrl: '/src/assets/images/page_home_facebook_1797757048950.jpg',
    featured: false,
  },
  {
    title: 'موجز السوق — أخبار ريادة وأعمال',
    handle: '@mojaz.business',
    platform: 'x',
    category: 'business',
    price: 24000,
    followers: 58000,
    engagementRate: 4.2,
    monthlyReach: 740000,
    audienceCountry: 'السعودية ومصر',
    createdYear: 2020,
    monetized: true,
    verifiedBadge: true,
    transferMethod: 'تسليم البريد الأساسي + تحديث بيانات الأمان',
    description:
      'حساب إكس موثق ينشر ملخصات يومية في التجارة الإلكترونية وإدارة المشاريع الصغيرة. متابعوه من رواد الأعمال وأصحاب المتاجر والمسوقين.',
    imageUrl: '',
    featured: false,
  },
  {
    title: 'يوميات عناية — نصائح بشرة وجمال',
    handle: '@yawmiyat.care',
    platform: 'snapchat',
    category: 'beauty',
    price: 54000,
    followers: 112000,
    engagementRate: 7.1,
    monthlyReach: 1650000,
    audienceCountry: 'الخليج العربي',
    createdYear: 2021,
    monetized: true,
    verifiedBadge: false,
    transferMethod: 'نقل البريد الأساسي وإعادة ربط الهاتف',
    description:
      'حساب سناب شات بمشاهدات قصص عالية ومتابعة يومية مخلصة في محتوى العناية بالبشرة والعطور. ملائم جداً للعلامات التجارية في قطاع التجميل.',
    imageUrl: '',
    featured: false,
  },
  {
    title: 'نبض الملعب — تحليلات وتغطيات كروية',
    handle: '@nabd.malab',
    platform: 'facebook',
    category: 'sports',
    price: 31500,
    followers: 210000,
    engagementRate: 5.8,
    monthlyReach: 2900000,
    audienceCountry: 'مصر والمغرب العربي',
    createdYear: 2019,
    monetized: true,
    verifiedBadge: false,
    transferMethod: 'نقل الملكية الكامل عبر Meta Business Suite',
    description:
      'صفحة رياضية نشطة في الأخبار الكروية والإحصاءات بتفاعل استثنائي أيام المباريات. تحقق دخلاً إضافياً جيداً من الفيديوهات والمنشورات.',
    imageUrl: '',
    featured: false,
  },
];

export function formatCurrency(amount: number): string {
  return `${new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(amount)} ج.م`;
}

export function formatCompactNumber(num: number): string {
  if (num >= 1_000_000) {
    return `${(num / 1_000_000).toFixed(num % 1_000_000 === 0 ? 0 : 1)}M`;
  }
  if (num >= 1_000) {
    return `${(num / 1_000).toFixed(num >= 100_000 || num % 1_000 === 0 ? 0 : 1)}K`;
  }
  return new Intl.NumberFormat('en-US').format(num);
}

export function formatArabicDate(timestamp: { toDate?: () => Date } | null | undefined): string {
  if (!timestamp || typeof timestamp.toDate !== 'function') {
    return 'الآن';
  }
  return new Intl.DateTimeFormat('ar-EG', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(timestamp.toDate());
}

export function generateOrderCode(): string {
  const num = Math.floor(10000 + Math.random() * 90000);
  return `ZG-${num}`;
}
