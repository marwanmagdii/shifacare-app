import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlarmClock,
  Bell,
  Camera,
  Check,
  Home,
  LayoutGrid,
  MapPin,
  Newspaper,
  Search,
  ShoppingCart,
  User,
  X,
} from 'lucide-react';
import {
  ARTICLES,
  CATEGORIES,
  INITIAL_LOYALTY_HISTORY,
  INITIAL_ORDER_TRACKING,
  INITIAL_REMINDERS,
  LOYALTY_REWARDS,
  OFFER_SLIDES,
  PRODUCTS,
} from './data/pharmacyData';
import type {
  Article,
  CartItem,
  CategoryId,
  Language,
  LoyaltyReward,
  LoyaltyTransaction,
  MedicationReminder,
  NavTab,
  OfferSlide,
  OrderTrackingInfo,
  Product,
  ProductPackOption,
} from './types/pharmacy';
import { ProductVisual } from './components/ProductVisual';
import {
  CategoryFilterBar,
  ExclusiveOfferStrip,
  HeroOfferSlider,
  PrescriptionHomeCard,
  QuickActionBentoGrid,
} from './components/BentoMotionWidgets';
import { BestSellerSlider, CatalogView } from './components/ProductSection';
import { ProductDetailPage } from './components/ProductDetailPage';
import { BlogArticlePage } from './components/BlogArticlePage';
import { LoyaltyView } from './components/LoyaltyView';

const CoreFixPitchDeck = lazy(() =>
  import('./components/CoreFixPitchDeck').then((m) => ({ default: m.CoreFixPitchDeck }))
);
import { BlogNewsSlider, BlogNewsView } from './components/BlogNewsSection';
import { AccountView } from './components/AccountView';
import { FollowUsSection, getMealMeta } from './components/MedicationReminderWidgets';
import {
  AddAlarmModal,
  AlarmReminderPage,
  type NewAlarmPayload,
} from './components/AlarmReminderPage';
import {
  CartSheet,
  HowPointsWorkSheet,
  OrderTrackingSheet,
  PharmacistChatSheet,
  PrescriptionSheet,
} from './components/CareSheets';

const STORAGE_KEYS = {
  cart: 'shifacare_cart_v1',
  points: 'shifacare_points_v1',
  history: 'shifacare_history_v1',
  reminders: 'shifacare_reminders_v4',
  redeemed: 'shifacare_redeemed_v1',
  lastOrders: 'shifacare_last_orders_v1',
  lang: 'shifacare_lang_v1',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [showPitchDeck, setShowPitchDeck] = useState(
    () =>
      typeof window !== 'undefined' &&
      new URLSearchParams(window.location.search).get('pitch') === '1'
  );
  const [lang, setLang] = useState<Language>(() => readStorage<Language>(STORAGE_KEYS.lang, 'ar'));
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [activeCategory, setActiveCategory] = useState<CategoryId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [offersOnly, setOffersOnly] = useState(false);
  const [lastOrdersOnly, setLastOrdersOnly] = useState(false);

  // Core persisted pharmacy state (initial cart matches screenshot badge feel; points = 100 exact)
  const [cart, setCart] = useState<CartItem[]>(() =>
    readStorage<CartItem[]>(STORAGE_KEYS.cart, [
      { product: PRODUCTS[0], quantity: 1 },
      { product: PRODUCTS[2], quantity: 1 },
    ])
  );
  const [lastOrderedIds, setLastOrderedIds] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.lastOrders, [
      'panadol-advance',
      'vitamin-c-1000',
      'laroche-sunscreen',
    ])
  );
  const [points, setPoints] = useState<number>(() =>
    readStorage<number>(STORAGE_KEYS.points, 100)
  );
  const [loyaltyHistory, setLoyaltyHistory] = useState<LoyaltyTransaction[]>(() =>
    readStorage<LoyaltyTransaction[]>(STORAGE_KEYS.history, INITIAL_LOYALTY_HISTORY)
  );
  const [reminders, setReminders] = useState<MedicationReminder[]>(() =>
    readStorage<MedicationReminder[]>(STORAGE_KEYS.reminders, INITIAL_REMINDERS)
  );
  const [redeemedIds, setRedeemedIds] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.redeemed, [])
  );
  const [promoCode, setPromoCode] = useState('');
  const [promoAppliedToast, setPromoAppliedToast] = useState(false);
  const [orderTracking, setOrderTracking] = useState<OrderTrackingInfo>(INITIAL_ORDER_TRACKING);

  // Interactive sheets & modals
  const [cartOpen, setCartOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  const [prescriptionOpen, setPrescriptionOpen] = useState(false);
  const [pharmacistOpen, setPharmacistOpen] = useState(false);
  const [trackingOpen, setTrackingOpen] = useState(false);
  const [remindersOpen, setRemindersOpen] = useState(false);
  const [howPointsOpen, setHowPointsOpen] = useState(false);

  // Subtle toast feedback (for non-cart actions like alarms, promos, social)
  const [toast, setToast] = useState<string | null>(null);

  // Persistent slide-in cart confirmation bar (Page 30 — stays until Keep Shopping or Checkout)
  const [addedDrawer, setAddedDrawer] = useState<{
    product: Product;
    qty: number;
    packLabel?: { ar: string; en: string };
    unitPrice: number;
  } | null>(null);

  // Smart auto-hide header on main scroll container (Page 29)
  const mainScrollRef = useRef<HTMLElement | null>(null);
  const lastMainScrollRef = useRef(0);
  const [mainHeaderHidden, setMainHeaderHidden] = useState(false);

  useEffect(() => {
    setMainHeaderHidden(false);
    lastMainScrollRef.current = 0;
    if (mainScrollRef.current) {
      mainScrollRef.current.scrollTop = 0;
    }
  }, [activeTab]);

  const handleMainScroll = () => {
    const el = mainScrollRef.current;
    if (!el) return;
    const y = el.scrollTop;
    const delta = y - lastMainScrollRef.current;
    if (y < 44) {
      setMainHeaderHidden(false);
    } else if (delta > 10 && y > 72) {
      setMainHeaderHidden(true);
    } else if (delta < -6) {
      setMainHeaderHidden(false);
    }
    lastMainScrollRef.current = y;
  };

  const showToast = (msg: string) => {
    setToast(msg);
  };

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(t);
  }, [toast]);

  // Sync RTL/LTR direction on html element
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    window.localStorage.setItem(STORAGE_KEYS.lang, JSON.stringify(lang));
  }, [lang]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.points, JSON.stringify(points));
  }, [points]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(loyaltyHistory));
  }, [loyaltyHistory]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.reminders, JSON.stringify(reminders));
  }, [reminders]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.redeemed, JSON.stringify(redeemedIds));
  }, [redeemedIds]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.lastOrders, JSON.stringify(lastOrderedIds));
  }, [lastOrderedIds]);

  const totalCartItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  const getProductQty = (productId: string) =>
    cart.find((item) => item.product.id === productId)?.quantity ?? 0;

  const handleAddToCart = (
    product: Product,
    qty = 1,
    packOption?: ProductPackOption,
    silent = false
  ) => {
    const effectiveProduct: Product = packOption
      ? {
          ...product,
          price: packOption.price,
          originalPrice: packOption.originalPrice,
        }
      : product;

    setCart((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.product.id === product.id
            ? {
                ...i,
                product: effectiveProduct,
                quantity: i.quantity + qty,
                selectedPackLabel: packOption?.label ?? i.selectedPackLabel,
              }
            : i
        );
      }
      return [
        ...prev,
        {
          product: effectiveProduct,
          quantity: qty,
          selectedPackLabel: packOption?.label,
        },
      ];
    });

    if (!silent) {
      setAddedDrawer({
        product: effectiveProduct,
        qty,
        packLabel: packOption?.label,
        unitPrice: effectiveProduct.price,
      });
    }
  };

  const handleOpenAlarmForProduct = (product: Product) => {
    handleAddReminder({
      name: product.name[lang],
      hour: 8,
      minute: 0,
      period: 'AM',
      repeatDays: [0, 1, 2, 3, 4, 5, 6],
      pillsPerDose: 1,
      totalDays: 7,
      mealRelation: 'after_meal',
      image: product.image,
      productId: product.id,
    });
    setSelectedProduct(null);
    setActiveTab('reminders');
  };

  const handleUpdateQty = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.product.id === productId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const handleApplyPromo = (code: string) => {
    const clean = code.trim().toUpperCase();
    setPromoCode(clean);
    if (clean === 'SAVE10' || clean === 'SKIN25' || clean === 'PTS10' || clean === 'FREEDEL') {
      setPromoAppliedToast(true);
      showToast(
        lang === 'ar'
          ? `تم تفعيل كود الخصم ${clean} في سلتك`
          : `Promo code ${clean} activated in your cart`
      );
    } else if (clean) {
      showToast(
        lang === 'ar' ? 'جرب الكود SAVE10 لخصم 10%' : 'Try code SAVE10 for 10% off'
      );
    }
  };

  const handleCheckout = (
    usePoints: boolean,
    finalTotal: number,
    pointsUsed: number,
    pointsEarned: number
  ) => {
    const newTx: LoyaltyTransaction[] = [];
    const nowLabel = { ar: 'الآن · طلب جديد', en: 'Just now · New Order' };

    if (usePoints && pointsUsed > 0) {
      newTx.push({
        id: `tx-use-${Date.now()}`,
        title: { ar: 'استبدال نقاط على الفاتورة', en: 'Redeemed points on checkout' },
        date: nowLabel,
        points: -pointsUsed,
      });
    }

    if (pointsEarned > 0) {
      newTx.push({
        id: `tx-earn-${Date.now() + 1}`,
        title: { ar: `مكافأة طلب بقيمة ${finalTotal} ج.م.`, en: `Order reward (${finalTotal} EGP)` },
        date: nowLabel,
        points: pointsEarned,
      });
    }

    setPoints((prev) => Math.max(0, prev - pointsUsed + pointsEarned));
    setLoyaltyHistory((prev) => [...newTx, ...prev]);
    setOrderTracking({
      orderNumber: `#SC-${Math.floor(4200 + Math.random() * 600)}`,
      statusStep: 1,
      etaMinutes: 25,
      courierName: { ar: 'كابتن كريم محمود', en: 'Karim Mahmoud' },
      branchName: { ar: 'فرع المعادي — شارع 9', en: 'Maadi Branch — Road 9' },
      itemsSummary: {
        ar: `${cart.length} منتجات صيدلانية`,
        en: `${cart.length} pharmacy items`,
      },
      totalEgp: finalTotal,
    });
    setLastOrderedIds((prev) => {
      const ordered = cart.map((item) => item.product.id);
      return Array.from(new Set([...ordered, ...prev]));
    });
    setCart([]);
    setPromoCode('');
    setPromoAppliedToast(false);
  };

  const handleRedeemReward = (reward: LoyaltyReward) => {
    if (points < reward.pointsCost || redeemedIds.includes(reward.id)) return;
    setPoints((prev) => prev - reward.pointsCost);
    setRedeemedIds((prev) => [...prev, reward.id]);
    setPromoCode(reward.code);
    setLoyaltyHistory((prev) => [
      {
        id: `tx-rew-${Date.now()}`,
        title: reward.title,
        date: { ar: 'الآن · استبدال مكافأة', en: 'Just now · Reward Claimed' },
        points: -reward.pointsCost,
      },
      ...prev,
    ]);
    showToast(
      lang === 'ar'
        ? `تم تفعيل المكافأة (${reward.code}) تلقائياً في سلتك`
        : `Reward (${reward.code}) applied to your cart`
    );
  };

  const handleSubmitPrescription = (notes: string) => {
    setOrderTracking((prev) => ({
      ...prev,
      orderNumber: `#RX-${Math.floor(1100 + Math.random() * 800)}`,
      statusStep: 1,
      etaMinutes: 28,
      itemsSummary: {
        ar: notes ? `روشتة طبية · ${notes.slice(0, 26)}` : 'روشتة طبية قيد المراجعة',
        en: notes ? `Prescription · ${notes.slice(0, 26)}` : 'Prescription under pharmacist review',
      },
    }));
  };

  const handleToggleReminder = (id: string) => {
    setReminders((prev) =>
      prev.map((r) => {
        if (r.id !== id) return r;
        const nextTaken = !r.taken;
        const nextCompleted = nextTaken
          ? Math.min(r.totalDays, r.completedDays + 1)
          : Math.max(0, r.completedDays - 1);
        return { ...r, taken: nextTaken, completedDays: nextCompleted };
      })
    );
    showToast(
      lang === 'ar' ? 'تم تحديث حالة جرعة الدواء' : 'Medication dose updated'
    );
  };

  const handleToggleAlarmEnabled = (id: string) => {
    let nextEnabled = true;
    setReminders((prev) =>
      prev.map((r) => {
        if (r.id !== id) return r;
        nextEnabled = !r.enabled;
        return { ...r, enabled: nextEnabled };
      })
    );
    showToast(
      lang === 'ar'
        ? nextEnabled
          ? 'تم تفعيل منبه الدواء'
          : 'تم إيقاف منبه الدواء مؤقتاً'
        : nextEnabled
          ? 'Medicine alarm enabled'
          : 'Medicine alarm paused'
    );
  };

  const handleDeleteReminder = (id: string) => {
    setReminders((prev) => prev.filter((r) => r.id !== id));
    showToast(lang === 'ar' ? 'تم حذف تذكير الدواء' : 'Medication reminder removed');
  };

  const handleAddReminder = ({
    name,
    hour,
    minute,
    period,
    repeatDays,
    pillsPerDose,
    totalDays,
    mealRelation,
    image,
    productId,
  }: NewAlarmPayload) => {
    const hh = String(hour).padStart(2, '0');
    const mm = String(minute).padStart(2, '0');
    const mealAr = getMealMeta(mealRelation, 'ar').label;
    const mealEn = getMealMeta(mealRelation, 'en').label;
    const newRem: MedicationReminder = {
      id: `rem-${Date.now()}`,
      medicineName: { ar: name, en: name },
      time: {
        ar: `${hh}:${mm} ${period === 'AM' ? 'ص' : 'م'}`,
        en: `${hh}:${mm} ${period}`,
      },
      hour,
      minute,
      period,
      repeatDays,
      enabled: true,
      dosage: {
        ar: `${pillsPerDose} حبة · ${mealAr}`,
        en: `${pillsPerDose} ${pillsPerDose === 1 ? 'pill' : 'pills'} · ${mealEn}`,
      },
      pillsPerDose,
      totalDays,
      completedDays: 0,
      mealRelation,
      image,
      productId,
      taken: false,
    };
    setReminders((prev) => [newRem, ...prev]);
    showToast(lang === 'ar' ? 'تم حفظ منبه الدواء بنجاح' : 'Medicine alarm saved');
  };

  const handleReorderFromReminder = (reminder: MedicationReminder) => {
    const direct = reminder.productId
      ? PRODUCTS.find((p) => p.id === reminder.productId)
      : undefined;
    const q = `${reminder.medicineName.ar} ${reminder.medicineName.en}`.toLowerCase();
    const matched =
      direct ??
      PRODUCTS.find((p) => {
        const arFirst = p.name.ar.split(' ')[0].toLowerCase();
        const enFirst = p.name.en.split(' ')[0].toLowerCase();
        return (
          (arFirst.length >= 3 && q.includes(arFirst)) ||
          (enFirst.length >= 3 && q.includes(enFirst))
        );
      });

    if (matched && matched.inStock) {
      handleAddToCart(matched, 1);
      return;
    }

    if (matched && !matched.inStock) {
      setSelectedProduct(matched);
      return;
    }

    // Medicine not directly in catalog -> open smart البدائل (Alternatives) & Pharmacist shortcut
    setActiveCategory('all');
    setOffersOnly(false);
    setLastOrdersOnly(false);
    setSearchQuery(reminder.medicineName[lang]);
    setActiveTab('categories');
  };

  const handleHeroAction = (slide: OfferSlide) => {
    if (slide.id === 'express-rx') {
      setPrescriptionOpen(true);
      return;
    }
    if (slide.promoCode) {
      handleApplyPromo(slide.promoCode);
    }
    if (slide.targetCategory) {
      setActiveCategory(slide.targetCategory);
      setOffersOnly(true);
      setActiveTab('categories');
    }
  };

  const handleQuickCategorySelect = (cat: CategoryId) => {
    setActiveCategory(cat);
    setOffersOnly(false);
    if (cat !== 'all') {
      setActiveTab('categories');
    }
  };

  const nextReminder =
    reminders.find((r) => r.enabled && !r.taken) ??
    reminders.find((r) => r.enabled) ??
    reminders[0];
  const bestSellers = PRODUCTS.filter((p) => p.isBestSeller);
  const isAlarmPage = activeTab === 'reminders';

  if (showPitchDeck) {
    return (
      <Suspense
        fallback={
          <div className="min-h-screen w-full bg-[#191645] text-white flex items-center justify-center text-sm font-bold">
            جاري تحميل العرض...
          </div>
        }
      >
        <CoreFixPitchDeck onBackToApp={() => setShowPitchDeck(false)} />
      </Suspense>
    );
  }

  return (
    <div className="min-h-screen min-h-dvh w-full bg-[#E8E8E3] flex flex-col items-center justify-center sm:py-4 sm:px-4">
      {/* ==================== ALWAYS-MOBILE BENTO APP SHELL (60% #F7F7F5 / #FFFFFF, 30% #191645, 10% #43C6AC) ==================== */}
      <div className="w-full h-screen h-dvh sm:w-[402px] sm:h-[min(852px,calc(100dvh-2rem))] sm:rounded-[38px] sm:border-[7px] sm:border-[#191645] sm:shadow-[0_28px_80px_rgba(25,22,69,0.22)] bg-[#F7F7F5] text-[#191645] flex flex-col relative overflow-hidden">
        {/* ==================== SMART AUTO-HIDE 48px MOBILE TOP BAR ==================== */}
        <header
          className={`absolute top-0 inset-x-0 z-30 h-12 px-3 bg-white/95 backdrop-blur-md border-b border-black/5 flex items-center justify-between gap-2 transition-transform duration-200 ${
            mainHeaderHidden ? '-translate-y-full' : 'translate-y-0'
          }`}
        >
          {activeTab === 'home' ? (
            <button
              type="button"
              onClick={() => setActiveTab('account')}
              className="flex items-center gap-2 min-w-0 text-start cursor-pointer"
            >
              <div className="w-8 h-8 rounded-xl bg-[#191645] text-[#43C6AC] text-xs font-bold flex items-center justify-center shrink-0">
                {lang === 'ar' ? 'ش' : 'S'}
              </div>
              <div className="min-w-0">
                <p className="text-[13px] font-bold text-[#191645] leading-tight truncate">
                  {lang === 'ar' ? 'شفاء كير' : 'ShifaCare'}
                </p>
                <p className="text-[10.5px] text-[#888888] flex items-center gap-0.5 truncate">
                  <MapPin className="w-2.5 h-2.5 text-[#43C6AC] shrink-0" />
                  <span className="truncate">{lang === 'ar' ? 'المعادي، القاهرة' : 'Maadi, Cairo'}</span>
                </p>
              </div>
            </button>
          ) : (
            <h1 className="text-[15px] font-bold text-[#191645] truncate">
              {activeTab === 'categories'
                ? lang === 'ar'
                  ? 'أقسام الصيدلية'
                  : 'Catalog'
                : activeTab === 'reminders'
                  ? lang === 'ar'
                    ? 'منبه الأدوية'
                    : 'Medicine Alarms'
                  : activeTab === 'blog'
                    ? lang === 'ar'
                      ? 'المدونة الصحية'
                      : 'Health Blog'
                    : activeTab === 'loyalty'
                      ? lang === 'ar'
                        ? 'نقاطي والمكافآت'
                        : 'My Points'
                      : lang === 'ar'
                        ? 'حسابي'
                        : 'My Profile'}
            </h1>
          )}

          <div className="flex items-center gap-0.5 shrink-0">
            <button
              type="button"
              onClick={() => setTrackingOpen(true)}
              aria-label={lang === 'ar' ? 'الإشعارات وتتبع الطلب' : 'Order notifications'}
              className="relative w-9 h-9 rounded-lg flex items-center justify-center text-[#191645] hover:bg-[#F7F7F5] transition-colors cursor-pointer"
            >
              <Bell className="w-4.5 h-4.5" />
              <span className="absolute top-1 end-1 min-w-[15px] h-[15px] px-0.5 rounded-full bg-[#43C6AC] text-[#191645] text-[9.5px] font-bold flex items-center justify-center tabular-nums">
                2
              </span>
            </button>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label={lang === 'ar' ? 'سلة المشتريات' : 'Shopping cart'}
              className="relative w-9 h-9 rounded-lg flex items-center justify-center text-[#191645] hover:bg-[#F7F7F5] transition-colors cursor-pointer"
            >
              <ShoppingCart className="w-4.5 h-4.5" />
              {totalCartItems > 0 && (
                <span className="absolute top-1 end-1 min-w-[15px] h-[15px] px-0.5 rounded-full bg-[#191645] text-[#43C6AC] text-[9.5px] font-bold flex items-center justify-center tabular-nums">
                  {totalCartItems}
                </span>
              )}
            </button>
          </div>
        </header>

        {/* ==================== MAIN SCROLLABLE MOBILE WORKSPACE (12px Amazon Margins) ==================== */}
        <main
          ref={mainScrollRef}
          onScroll={handleMainScroll}
          className="flex-1 overflow-y-auto overscroll-contain no-scrollbar px-3 pt-[58px] pb-5"
        >
          <AnimatePresence mode="wait">
            {activeTab === 'home' && (
              <motion.div
                key="home"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className="space-y-3"
              >
                {/* Compact 40px Amazon-Style Search Bar + Camera Rx Scan */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setActiveTab('categories');
                  }}
                  className="relative"
                >
                  <Search className="w-4 h-4 text-[#888888] absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={
                      lang === 'ar'
                        ? 'ابحث عن دواء، منتج، أو روشتة...'
                        : 'Search medicine, skincare, or Rx...'
                    }
                    className="w-full h-10 ps-9 pe-10 rounded-xl bg-white border border-[#191645]/8 text-xs font-medium text-[#191645] placeholder:text-[#888888] focus:outline-none focus:ring-2 focus:ring-[#43C6AC]"
                  />
                  <button
                    type="button"
                    onClick={() => setPrescriptionOpen(true)}
                    aria-label={lang === 'ar' ? 'تصوير الروشتة' : 'Scan prescription'}
                    className="absolute top-1/2 -translate-y-1/2 end-1 w-8 h-8 rounded-lg text-[#43C6AC] hover:bg-[#E8F8F4] flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <Camera className="w-4 h-4" />
                  </button>
                </form>

                {/* Category Quick Filter Slider */}
                <CategoryFilterBar
                  categories={CATEGORIES}
                  activeCategory={activeCategory}
                  lang={lang}
                  onSelect={handleQuickCategorySelect}
                />

                {/* Hero Offer Slider */}
                <HeroOfferSlider
                  slides={OFFER_SLIDES}
                  lang={lang}
                  onAction={handleHeroAction}
                />

                {/* Prominent Prescription ("الروشتة") Card on Home */}
                <PrescriptionHomeCard
                  lang={lang}
                  onOpenPrescription={() => setPrescriptionOpen(true)}
                />

                {/* 4 Bento Motion Service Tiles (2x2 Mobile Grid) */}
                <QuickActionBentoGrid
                  lang={lang}
                  nextReminder={nextReminder}
                  orderTracking={orderTracking}
                  onToggleReminder={handleToggleReminder}
                  onOpenOffers={() => {
                    setActiveCategory('all');
                    setOffersOnly(true);
                    setActiveTab('categories');
                  }}
                  onOpenPharmacist={() => setPharmacistOpen(true)}
                  onOpenReminders={() => setActiveTab('reminders')}
                  onOpenTracking={() => setTrackingOpen(true)}
                />

                {/* Best-Selling Products Slider */}
                <BestSellerSlider
                  products={bestSellers}
                  lang={lang}
                  getQty={getProductQty}
                  onSelect={(p) => setSelectedProduct(p)}
                  onAdd={handleAddToCart}
                  onViewAll={() => {
                    setActiveCategory('all');
                    setOffersOnly(false);
                    setActiveTab('categories');
                  }}
                />

                {/* Exclusive Today's Offer Strip */}
                <ExclusiveOfferStrip
                  lang={lang}
                  copied={promoAppliedToast && promoCode.toUpperCase() === 'SAVE10'}
                  onApplyPromo={handleApplyPromo}
                />

                {/* Health Blog & Medical News Slider */}
                <BlogNewsSlider
                  articles={ARTICLES}
                  lang={lang}
                  onSelectArticle={(a) => setSelectedArticle(a)}
                  onViewAll={() => setActiveTab('blog')}
                />

                {/* Follow Us Social Media Section */}
                <FollowUsSection
                  lang={lang}
                  onSocialClick={(platform) =>
                    showToast(
                      lang === 'ar'
                        ? `جاري فتح صفحة شفاء كير على ${platform}`
                        : `Opening ShifaCare on ${platform}`
                    )
                  }
                />
              </motion.div>
            )}

            {activeTab === 'categories' && (
              <motion.div
                key="categories"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
              >
                <CatalogView
                  products={PRODUCTS}
                  lang={lang}
                  activeCategory={activeCategory}
                  searchQuery={searchQuery}
                  offersOnly={offersOnly}
                  lastOrdersOnly={lastOrdersOnly}
                  lastOrderedIds={lastOrderedIds}
                  onCategoryChange={setActiveCategory}
                  onSearchChange={setSearchQuery}
                  onToggleOffersOnly={() => setOffersOnly((v) => !v)}
                  onToggleLastOrdersOnly={() => setLastOrdersOnly((v) => !v)}
                  getQty={getProductQty}
                  onSelect={(p) => setSelectedProduct(p)}
                  onAdd={(p) => handleAddToCart(p, 1)}
                  onAskPharmacist={() => setPharmacistOpen(true)}
                />
              </motion.div>
            )}

            {activeTab === 'reminders' && (
              <motion.div
                key="reminders"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
              >
                <AlarmReminderPage
                  reminders={reminders}
                  products={PRODUCTS}
                  lang={lang}
                  onToggleEnabled={handleToggleAlarmEnabled}
                  onToggleTaken={handleToggleReminder}
                  onDelete={handleDeleteReminder}
                  onOpenAdd={() => setRemindersOpen(true)}
                  onReorder={handleReorderFromReminder}
                />
              </motion.div>
            )}

            {activeTab === 'loyalty' && (
              <motion.div
                key="loyalty"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
              >
                <LoyaltyView
                  points={points}
                  lang={lang}
                  rewards={LOYALTY_REWARDS}
                  history={loyaltyHistory}
                  redeemedIds={redeemedIds}
                  onRedeemReward={handleRedeemReward}
                  onHowItWorks={() => setHowPointsOpen(true)}
                  onBack={() => setActiveTab('account')}
                />
              </motion.div>
            )}

            {activeTab === 'blog' && (
              <motion.div
                key="blog"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
              >
                <BlogNewsView
                  articles={ARTICLES}
                  lang={lang}
                  onSelectArticle={(a) => setSelectedArticle(a)}
                />
              </motion.div>
            )}

            {activeTab === 'account' && (
              <motion.div
                key="account"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
              >
                <AccountView
                  lang={lang}
                  points={points}
                  reminders={reminders}
                  onToggleLang={() => setLang((l) => (l === 'ar' ? 'en' : 'ar'))}
                  onToggleReminder={handleToggleReminder}
                  onDeleteReminder={handleDeleteReminder}
                  onOpenPrescription={() => setPrescriptionOpen(true)}
                  onOpenReminders={() => setRemindersOpen(true)}
                  onOpenTracking={() => setTrackingOpen(true)}
                  onOpenLoyalty={() => setActiveTab('loyalty')}
                  onHowPoints={() => setHowPointsOpen(true)}
                  onReorderReminder={handleReorderFromReminder}
                  onSocialClick={(platform) =>
                    showToast(
                      lang === 'ar'
                        ? `جاري فتح صفحة شفاء كير على ${platform}`
                        : `Opening ShifaCare on ${platform}`
                    )
                  }
                />
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        {/* ==================== COMPACT 56px MOBILE BOTTOM TAB BAR ==================== */}
        <nav
          aria-label={lang === 'ar' ? 'التنقل السفلي' : 'Bottom navigation'}
          className="shrink-0 relative z-30 bg-white/95 backdrop-blur-md border-t border-black/5 pb-safe"
        >
          <div className="grid grid-cols-5 items-end h-14 px-1">
            {/* Tab 1: Home */}
            <button
              type="button"
              onClick={() => setActiveTab('home')}
              className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-colors ${
                activeTab === 'home' ? 'text-[#43C6AC]' : 'text-[#888888]'
              }`}
            >
              <Home className={`w-[18px] h-[18px] ${activeTab === 'home' ? 'stroke-[2.5]' : ''}`} />
              <span
                className={`text-[9.5px] font-bold ${
                  activeTab === 'home' ? 'text-[#191645]' : 'text-[#888888]'
                }`}
              >
                {lang === 'ar' ? 'الرئيسية' : 'Home'}
              </span>
            </button>

            {/* Tab 2: Categories */}
            <button
              type="button"
              onClick={() => setActiveTab('categories')}
              className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-colors ${
                activeTab === 'categories' ? 'text-[#43C6AC]' : 'text-[#888888]'
              }`}
            >
              <LayoutGrid className={`w-[18px] h-[18px] ${activeTab === 'categories' ? 'stroke-[2.5]' : ''}`} />
              <span
                className={`text-[9.5px] font-bold ${
                  activeTab === 'categories' ? 'text-[#191645]' : 'text-[#888888]'
                }`}
              >
                {lang === 'ar' ? 'الأقسام' : 'Catalog'}
              </span>
            </button>

            {/* Center Floating Action Button: Dedicated Medicine Alarm Page ("المنبه") */}
            <div className="flex flex-col items-center justify-end pb-0.5">
              <button
                type="button"
                onClick={() => setActiveTab('reminders')}
                aria-label={lang === 'ar' ? 'منبه الأدوية' : 'Medicine Alarms'}
                aria-current={isAlarmPage ? 'page' : undefined}
                className={`-mt-4 w-11 h-11 rounded-full border-[3px] border-[#F7F7F5] flex items-center justify-center active:scale-95 transition-all cursor-pointer ${
                  isAlarmPage
                    ? 'bg-[#43C6AC] text-[#191645] shadow-md shadow-[#43C6AC]/30 scale-105'
                    : 'bg-[#191645] text-[#43C6AC] shadow-md shadow-[#191645]/20 hover:bg-[#26225E]'
                }`}
              >
                <AlarmClock className="w-[18px] h-[18px]" />
              </button>
              <span
                className={`text-[9.5px] font-bold mt-0.5 transition-colors ${
                  isAlarmPage ? 'text-[#191645]' : 'text-[#888888]'
                }`}
              >
                {lang === 'ar' ? 'المنبه' : 'Alarm'}
              </span>
            </div>

            {/* Tab 4: Health Blog ("المدونة") */}
            <button
              type="button"
              onClick={() => setActiveTab('blog')}
              className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-colors ${
                activeTab === 'blog' ? 'text-[#43C6AC]' : 'text-[#888888]'
              }`}
            >
              <Newspaper
                className={`w-[18px] h-[18px] ${activeTab === 'blog' ? 'stroke-[2.5]' : ''}`}
              />
              <span
                className={`text-[9.5px] font-bold ${
                  activeTab === 'blog' ? 'text-[#191645]' : 'text-[#888888]'
                }`}
              >
                {lang === 'ar' ? 'المدونة' : 'Blog'}
              </span>
            </button>

            {/* Tab 5: Account ("حسابي") */}
            <button
              type="button"
              onClick={() => setActiveTab('account')}
              className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-colors ${
                activeTab === 'account' || activeTab === 'loyalty'
                  ? 'text-[#43C6AC]'
                  : 'text-[#888888]'
              }`}
            >
              <User
                className={`w-[18px] h-[18px] ${
                  activeTab === 'account' || activeTab === 'loyalty' ? 'stroke-[2.5]' : ''
                }`}
              />
              <span
                className={`text-[9.5px] font-bold ${
                  activeTab === 'account' || activeTab === 'loyalty'
                    ? 'text-[#191645]'
                    : 'text-[#888888]'
                }`}
              >
                {lang === 'ar' ? 'حسابي' : 'Account'}
              </span>
            </button>
          </div>
        </nav>

        {/* ==================== NON-BLOCKING TOAST FEEDBACK (Contained inside Mobile Shell) ==================== */}
        <AnimatePresence>
          {toast && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 16 }}
              transition={{ duration: 0.2 }}
              className="absolute bottom-20 inset-x-4 z-40 flex justify-center pointer-events-none"
            >
              <div className="px-4 py-2.5 rounded-2xl bg-[#191645] text-white text-xs font-semibold shadow-xl text-center">
                {toast}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ==================== PERSISTENT SLIDE-IN CART CONFIRMATION CARD ==================== */}
        <AnimatePresence>
          {addedDrawer && !cartOpen && (
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.98 }}
              transition={{ type: 'spring', stiffness: 420, damping: 32 }}
              className="absolute bottom-[70px] inset-x-3 z-[45]"
            >
              <div className="rounded-2xl bg-white border border-[#191645]/12 shadow-[0_14px_34px_rgba(25,22,69,0.22)] p-2.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#148C76]">
                    <span className="w-4 h-4 rounded-full bg-[#E8F8F4] flex items-center justify-center">
                      <Check className="w-2.5 h-2.5 stroke-[3]" />
                    </span>
                    {lang === 'ar'
                      ? `تمت الإضافة للسلة · ${totalCartItems} منتجات`
                      : `Added to cart · ${totalCartItems} items`}
                  </span>
                  <button
                    type="button"
                    onClick={() => setAddedDrawer(null)}
                    aria-label={lang === 'ar' ? 'إغلاق' : 'Dismiss'}
                    className="w-6 h-6 rounded-lg text-[#888888] hover:bg-[#F7F7F5] flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex items-center gap-2.5">
                  <div className="w-11 h-11 rounded-xl bg-[#F7F7F5] overflow-hidden shrink-0 border border-black/5">
                    <ProductVisual
                      product={addedDrawer.product}
                      lang={lang}
                      className="w-full h-full"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[11.5px] font-bold text-[#191645] truncate">
                      {addedDrawer.product.name[lang]}
                    </p>
                    <p className="text-[10.5px] text-[#888888] truncate">
                      {addedDrawer.packLabel ? `${addedDrawer.packLabel[lang]} · ` : ''}
                      {addedDrawer.qty}×{' '}
                      <span className="font-bold text-[#191645] tabular-nums">
                        {addedDrawer.unitPrice} {lang === 'ar' ? 'ج.م.' : 'EGP'}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => setAddedDrawer(null)}
                    className="h-9 rounded-xl bg-[#F7F7F5] border border-[#191645]/10 text-[#191645] text-[11px] font-bold hover:bg-[#EEEEEA] transition-colors cursor-pointer"
                  >
                    {lang === 'ar' ? 'متابعة التسوق' : 'Keep Shopping'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAddedDrawer(null);
                      setCartOpen(true);
                    }}
                    className="h-9 rounded-xl bg-[#191645] text-[#43C6AC] text-[11px] font-bold hover:bg-[#26225E] transition-colors cursor-pointer"
                  >
                    {lang === 'ar' ? 'إتمام الطلب' : 'Checkout'}
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ==================== DEDICATED FULL-SCREEN BLOG ARTICLE PAGE ==================== */}
        <AnimatePresence>
          {selectedArticle && (
            <BlogArticlePage
              article={selectedArticle}
              allArticles={ARTICLES}
              products={PRODUCTS}
              lang={lang}
              cartCount={totalCartItems}
              getQty={getProductQty}
              onBack={() => setSelectedArticle(null)}
              onOpenCart={() => {
                setAddedDrawer(null);
                setCartOpen(true);
              }}
              onAddProduct={(p) => handleAddToCart(p, 1)}
              onSelectProduct={(p) => setSelectedProduct(p)}
              onSelectArticle={(a) => setSelectedArticle(a)}
            />
          )}
        </AnimatePresence>

        {/* ==================== DEDICATED FULL-SCREEN PRODUCT DETAIL PAGE ==================== */}
        <AnimatePresence>
          {selectedProduct && (
            <ProductDetailPage
              product={selectedProduct}
              relatedProducts={PRODUCTS.filter(
                (p) => p.id !== selectedProduct.id && p.category === selectedProduct.category
              ).concat(
                PRODUCTS.filter(
                  (p) => p.id !== selectedProduct.id && p.category !== selectedProduct.category
                )
              ).slice(0, 5)}
              lang={lang}
              cartCount={totalCartItems}
              quantityInCart={getProductQty(selectedProduct.id)}
              onBack={() => setSelectedProduct(null)}
              onOpenCart={() => {
                setAddedDrawer(null);
                setCartOpen(true);
              }}
              onAddQuantity={(p, qty, pack) => handleAddToCart(p, qty, pack)}
              onSelectProduct={(p) => setSelectedProduct(p)}
              onOpenAlarmForProduct={handleOpenAlarmForProduct}
            />
          )}
        </AnimatePresence>

        {/* ==================== INTERACTIVE MOBILE BOTTOM SHEETS (Contained inside Mobile Shell) ==================== */}
        <CartSheet
          open={cartOpen}
          onClose={() => setCartOpen(false)}
          lang={lang}
          items={cart}
          allProducts={PRODUCTS}
          points={points}
          promoCode={promoCode}
          onPromoChange={handleApplyPromo}
          onUpdateQty={handleUpdateQty}
          onRemove={handleRemoveFromCart}
          onAddProduct={(p) => handleAddToCart(p, 1, undefined, true)}
          onCheckout={handleCheckout}
          onOpenTracking={() => setTrackingOpen(true)}
          onOpenPharmacist={() => setPharmacistOpen(true)}
        />

        <PrescriptionSheet
          open={prescriptionOpen}
          onClose={() => setPrescriptionOpen(false)}
          lang={lang}
          onSubmitPrescription={handleSubmitPrescription}
          onOpenTracking={() => setTrackingOpen(true)}
          onOpenPharmacist={() => setPharmacistOpen(true)}
        />

        <PharmacistChatSheet
          open={pharmacistOpen}
          onClose={() => setPharmacistOpen(false)}
          lang={lang}
          products={PRODUCTS}
          onAddProduct={(p) => handleAddToCart(p, 1)}
        />

        <OrderTrackingSheet
          open={trackingOpen}
          onClose={() => setTrackingOpen(false)}
          lang={lang}
          tracking={orderTracking}
        />

        <AddAlarmModal
          open={remindersOpen}
          onClose={() => setRemindersOpen(false)}
          lang={lang}
          onSave={handleAddReminder}
        />

        <HowPointsWorkSheet
          open={howPointsOpen}
          onClose={() => setHowPointsOpen(false)}
          lang={lang}
        />
      </div>
    </div>
  );
}
