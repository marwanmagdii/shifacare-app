import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  AlarmClock,
  CalendarClock,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Droplet,
  Heart,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  Star,
  Sun,
  Truck,
  Zap,
} from 'lucide-react';
import type { Language, Product, ProductOutcome, ProductPackOption } from '../types/pharmacy';
import { ProductVisual } from './ProductVisual';

interface ProductDetailPageProps {
  product: Product;
  relatedProducts: Product[];
  lang: Language;
  cartCount: number;
  quantityInCart: number;
  onBack: () => void;
  onOpenCart: () => void;
  onAddQuantity: (product: Product, qty: number, packOption?: ProductPackOption) => void;
  onSelectProduct: (product: Product) => void;
  onOpenAlarmForProduct: (product: Product) => void;
}

function OutcomeIcon({ type }: { type: ProductOutcome['icon'] }) {
  const cls = 'w-4 h-4 text-[#43C6AC] shrink-0';
  switch (type) {
    case 'zap':
      return <Zap className={cls} />;
    case 'shield':
      return <ShieldCheck className={cls} />;
    case 'clock':
      return <Clock className={cls} />;
    case 'heart':
      return <Heart className={cls} />;
    case 'sun':
      return <Sun className={cls} />;
    case 'droplet':
      return <Droplet className={cls} />;
  }
}

export function ProductDetailPage({
  product,
  relatedProducts,
  lang,
  cartCount,
  quantityInCart,
  onBack,
  onOpenCart,
  onAddQuantity,
  onSelectProduct,
  onOpenAlarmForProduct,
}: ProductDetailPageProps) {
  const isRtl = lang === 'ar';
  const BackIcon = isRtl ? ChevronRight : ChevronLeft;
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const lastScrollTopRef = useRef(0);

  const defaultPack =
    product.packOptions?.find((opt) => opt.inStock) ?? product.packOptions?.[0];

  const [qty, setQty] = useState(1);
  const [saved, setSaved] = useState(false);
  const [justAdded, setJustAdded] = useState(false);
  const [selectedPackId, setSelectedPackId] = useState<string | undefined>(defaultPack?.id);
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const [specsOpen, setSpecsOpen] = useState(false);
  const [headerHidden, setHeaderHidden] = useState(false);

  // Reset state & scroll to top when switching products
  useEffect(() => {
    const nextPack =
      product.packOptions?.find((opt) => opt.inStock) ?? product.packOptions?.[0];
    setQty(1);
    setJustAdded(false);
    setSelectedPackId(nextPack?.id);
    setActivePhotoIdx(0);
    setSpecsOpen(false);
    setHeaderHidden(false);
    lastScrollTopRef.current = 0;
    scrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  }, [product.id]);

  // Page 29 Playbook: Smart header hides on scroll down, slides back fast (<220ms) on scroll up
  const handleBodyScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const current = el.scrollTop;
    const delta = current - lastScrollTopRef.current;
    if (current > 56 && delta > 8) {
      setHeaderHidden(true);
    } else if (delta < -6 || current <= 24) {
      setHeaderHidden(false);
    }
    lastScrollTopRef.current = current;
  };

  const activePack = product.packOptions?.find((p) => p.id === selectedPackId);
  const unitPrice = activePack ? activePack.price : product.price;
  const unitOriginalPrice = activePack ? activePack.originalPrice : product.originalPrice;
  const savingsAmount =
    unitOriginalPrice && unitOriginalPrice > unitPrice ? unitOriginalPrice - unitPrice : null;

  const totalPrice = unitPrice * qty;

  const galleryItems =
    product.gallery && product.gallery.length > 0
      ? product.gallery
      : [{ id: 'main', label: { ar: 'المنتج', en: 'Product' }, image: product.image }];

  const currentGallery = galleryItems[activePhotoIdx] ?? galleryItems[0];

  const handleAdd = () => {
    const effectiveProduct: Product = activePack
      ? { ...product, price: activePack.price, originalPrice: activePack.originalPrice }
      : product;
    onAddQuantity(effectiveProduct, qty, activePack);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1400);
  };

  const inStockAlternatives = relatedProducts.filter((p) => p.inStock);

  return (
    <motion.div
      key={product.id}
      initial={{ opacity: 0, x: isRtl ? -20 : 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: isRtl ? -20 : 20 }}
      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
      className="absolute inset-0 z-40 bg-[#F7F7F5] text-[#191645] flex flex-col overflow-hidden"
    >
      {/* ==================== PAGE 29: SMART AUTO-HIDE TOP BAR ==================== */}
      <header
        className={`absolute top-0 inset-x-0 z-30 h-12 px-3 bg-white/95 backdrop-blur-md border-b border-black/5 flex items-center justify-between gap-2 transition-transform duration-200 ease-out ${
          headerHidden ? '-translate-y-full' : 'translate-y-0'
        }`}
      >
        <button
          type="button"
          onClick={onBack}
          aria-label={lang === 'ar' ? 'الرجوع' : 'Back'}
          className="h-9 px-2 rounded-lg text-[#191645] hover:bg-[#F7F7F5] inline-flex items-center gap-0.5 text-xs font-bold active:scale-95 transition-transform cursor-pointer"
        >
          <BackIcon className="w-4 h-4 text-[#43C6AC]" />
          <span>{lang === 'ar' ? 'رجوع' : 'Back'}</span>
        </button>

        <p className="text-xs font-bold text-[#191645] truncate max-w-[160px]">
          {product.brand}
        </p>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => setSaved((s) => !s)}
            aria-label={lang === 'ar' ? 'حفظ المنتج' : 'Save product'}
            aria-pressed={saved}
            className="w-9 h-9 rounded-lg hover:bg-[#F7F7F5] flex items-center justify-center active:scale-95 transition-transform cursor-pointer"
          >
            <Heart
              className={`w-4 h-4 transition-colors ${
                saved ? 'fill-[#43C6AC] text-[#43C6AC]' : 'text-[#191645]'
              }`}
            />
          </button>

          <button
            type="button"
            onClick={onOpenCart}
            aria-label={lang === 'ar' ? 'سلة المشتريات' : 'Shopping cart'}
            className="relative w-9 h-9 rounded-lg hover:bg-[#F7F7F5] flex items-center justify-center text-[#191645] active:scale-95 transition-transform cursor-pointer"
          >
            <ShoppingCart className="w-4 h-4" />
            {cartCount > 0 && (
              <span className="absolute top-1 end-1 min-w-[15px] h-[15px] px-0.5 rounded-full bg-[#191645] text-[#43C6AC] text-[9.5px] font-bold flex items-center justify-center tabular-nums">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* ==================== SCROLLABLE PRODUCT DETAILS BODY ==================== */}
      <div
        ref={scrollRef}
        onScroll={handleBodyScroll}
        className="flex-1 overflow-y-auto overscroll-contain no-scrollbar px-3 pt-14 pb-5 space-y-2.5"
      >
        {/* 1. PAGE 32: PRODUCT PHOTO GALLERY WITH THUMBNAILS + COUNTER (1/3) */}
        <div className="bento-card p-2 space-y-2 overflow-hidden">
          <div className="relative h-[196px] w-full rounded-[10px] bg-[#F7F7F5] overflow-hidden">
            {currentGallery?.image ? (
              <img
                src={currentGallery.image}
                alt={`${product.name[lang]} — ${currentGallery.label[lang]}`}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            ) : (
              <ProductVisual product={product} lang={lang} />
            )}

            {/* Status tag */}
            {product.inStock ? (
              <span className="absolute bottom-2 start-2 px-2 py-0.5 rounded-md bg-white/95 backdrop-blur-sm text-[#148C76] text-[10.5px] font-bold inline-flex items-center gap-1 shadow-xs">
                <Check className="w-3 h-3 text-[#43C6AC]" />
                <span>{lang === 'ar' ? 'متوفر للتوصيل الفوري' : 'In Stock · 30m'}</span>
              </span>
            ) : (
              <span className="absolute bottom-2 start-2 px-2 py-0.5 rounded-md bg-[#191645]/90 text-white text-[10.5px] font-bold inline-flex items-center gap-1">
                <CalendarClock className="w-3 h-3 text-[#43C6AC]" />
                <span>
                  {product.restockEta?.[lang] ??
                    (lang === 'ar' ? 'نفد مؤقتاً · يتوفر غداً' : 'Back tomorrow')}
                </span>
              </span>
            )}

            {/* Page 32: Photo Counter (e.g., 1/3) */}
            {galleryItems.length > 1 && (
              <span
                dir="ltr"
                className="absolute bottom-2 end-2 px-2 py-0.5 rounded-md bg-[#191645]/80 text-white text-[10px] font-bold tabular-nums"
              >
                {activePhotoIdx + 1}/{galleryItems.length}
              </span>
            )}
          </div>

          {/* Page 32: Visible Thumbnails (show WHAT is in each photo, not dots alone) */}
          {galleryItems.length > 1 && (
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {galleryItems.map((item, idx) => {
                const active = idx === activePhotoIdx;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActivePhotoIdx(idx)}
                    className={`flex items-center gap-1.5 p-1 pe-2.5 rounded-lg border transition-all shrink-0 cursor-pointer ${
                      active
                        ? 'border-[#191645] bg-[#F7F7F5]'
                        : 'border-transparent bg-[#F7F7F5]/60 opacity-75 hover:opacity-100'
                    }`}
                  >
                    <div className="w-8 h-8 rounded-md overflow-hidden bg-white shrink-0">
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.label[lang]}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <ProductVisual product={product} lang={lang} />
                      )}
                    </div>
                    <span className="text-[10.5px] font-bold text-[#191645]">
                      {item.label[lang]}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* 2. TITLE, HONEST WAS/NOW PRICE ANCHOR (PAGE 18), VISIBLE PACK BUTTONS (PAGE 31) & CONSENSUS (PAGE 23) */}
        <div className="bento-card p-3 space-y-2.5">
          <div className="flex items-center justify-between gap-2 text-[11px]">
            <span className="font-bold text-[#148C76]">{product.brand}</span>
            <div className="inline-flex items-center gap-1 tabular-nums">
              <Star className="w-3.5 h-3.5 text-[#43C6AC] fill-[#43C6AC]" />
              <span className="font-bold text-[#191645]">{product.rating.toFixed(1)}</span>
              <span className="text-[#888888]">({product.reviewsCount})</span>
            </div>
          </div>

          <div>
            <h1 className="text-[15px] font-bold text-[#191645] leading-snug">
              {product.name[lang]}
            </h1>
            <p className="mt-0.5 text-[11.5px] text-[#888888]">{product.subtitle[lang]}</p>
          </div>

          {/* Page 18: Honest Was/Now Anchor + Plain Number Saving */}
          <div className="pt-2 border-t border-[#F0F0EC] flex items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-xl font-bold text-[#191645] tabular-nums leading-none">
                  {unitPrice}{' '}
                  <span className="text-xs font-semibold text-[#666666]">
                    {lang === 'ar' ? 'ج.م.' : 'EGP'}
                  </span>
                </span>
                {unitOriginalPrice && (
                  <span className="text-xs text-[#888888] line-through tabular-nums">
                    {unitOriginalPrice}
                  </span>
                )}
                {savingsAmount && (
                  <span className="px-1.5 py-0.5 rounded-md bg-[#E8F8F4] text-[#148C76] text-[10.5px] font-bold tabular-nums">
                    {lang === 'ar' ? `وفّر ${savingsAmount} ج.م.` : `Save ${savingsAmount} EGP`}
                  </span>
                )}
              </div>
              <p className="mt-1 text-[11px] font-bold text-[#148C76] inline-flex items-center gap-1 tabular-nums">
                <Sparkles className="w-3 h-3 text-[#43C6AC]" />
                <span>
                  {lang === 'ar'
                    ? 'التوصيل مجاني للطلبات فوق 300 ج.م.'
                    : 'Free express delivery over 300 EGP'}
                </span>
              </p>
            </div>

            {quantityInCart > 0 && (
              <span className="px-2 py-0.5 rounded-md bg-[#191645] text-[#43C6AC] text-[10.5px] font-bold tabular-nums shrink-0">
                {lang === 'ar' ? `في سلتك: ${quantityInCart}` : `In cart: ${quantityInCart}`}
              </span>
            )}
          </div>

          {/* Page 31: Visible 1-Tap Option Buttons (Never hidden in dropdown; sold-out grayed out) */}
          {product.packOptions && product.packOptions.length > 0 && (
            <div className="pt-2 border-t border-[#F0F0EC] space-y-1.5">
              <p className="text-[11px] font-bold text-[#191645]">
                {lang === 'ar' ? 'اختر حجم العبوة' : 'Choose Pack Size'}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {product.packOptions.map((opt) => {
                  const selected = opt.id === selectedPackId;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={!opt.inStock}
                      onClick={() => setSelectedPackId(opt.id)}
                      className={`h-8 px-2.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                        !opt.inStock
                          ? 'bg-[#F7F7F5] text-[#B5B5AE] line-through cursor-not-allowed'
                          : selected
                            ? 'bg-[#191645] text-white'
                            : 'bg-[#F7F7F5] text-[#191645] hover:bg-[#EEEEEA]'
                      }`}
                    >
                      {opt.label[lang]}
                      {!opt.inStock && (
                        <span className="ms-1 text-[9.5px] no-underline">
                          ({lang === 'ar' ? 'نفد' : 'Out'})
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Page 23: Real Buyer Consensus At A Glance */}
          {product.buyerConsensus && (
            <div className="rounded-lg bg-[#E8F8F4] px-2.5 py-2 flex items-center gap-2">
              <Check className="w-3.5 h-3.5 text-[#148C76] shrink-0" />
              <p className="text-[11px] font-bold text-[#191645] leading-snug">
                {product.buyerConsensus[lang]}
              </p>
            </div>
          )}
        </div>

        {/* 3. PAGE 15: IF SOLD OUT, NEVER A DEAD END — SHOW IN-STOCK ALTERNATIVES RIGHT AWAY */}
        {!product.inStock && inStockAlternatives.length > 0 && (
          <div className="bento-card p-3 space-y-2 border-[#43C6AC]/50">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-xs font-bold text-[#191645]">
                  {lang === 'ar' ? 'بدائل متوفرة للتوصيل خلال 30 دقيقة' : 'In-Stock Alternatives (30-Min Delivery)'}
                </p>
                <p className="text-[10.5px] text-[#888888]">
                  {lang === 'ar'
                    ? 'يمكنك حجز هذا الدواء لغداً أو اختيار بديل جاهز الآن'
                    : 'Reserve this item for tomorrow or grab an available option now'}
                </p>
              </div>
            </div>

            <div className="space-y-1.5">
              {inStockAlternatives.slice(0, 2).map((alt) => (
                <div
                  key={alt.id}
                  className="rounded-xl bg-[#F7F7F5] p-2 flex items-center justify-between gap-2"
                >
                  <button
                    type="button"
                    onClick={() => onSelectProduct(alt)}
                    className="flex items-center gap-2 min-w-0 flex-1 text-start cursor-pointer"
                  >
                    <div className="w-10 h-10 rounded-lg bg-white overflow-hidden shrink-0">
                      <ProductVisual product={alt} lang={lang} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#191645] truncate">{alt.name[lang]}</p>
                      <p className="text-[11px] font-bold text-[#148C76] tabular-nums">
                        {alt.price} {lang === 'ar' ? 'ج.م.' : 'EGP'}
                      </p>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => onAddQuantity(alt, 1)}
                    className="h-8 px-2.5 rounded-lg bg-[#191645] text-[#43C6AC] text-[11px] font-bold whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {lang === 'ar' ? '+ أضف' : '+ Add'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 4. PAGES 21 & 26: WHAT IT DOES FOR YOU (OUTCOMES & KEY SPECS AS ICONS FIRST) */}
        {product.outcomes && product.outcomes.length > 0 && (
          <div className="bento-card p-3 space-y-2">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-bold text-[#191645]">
                {lang === 'ar' ? 'كيف يفيدك هذا المنتج؟' : 'What It Does For You'}
              </h2>
              <span className="text-[10px] text-[#888888]">
                {lang === 'ar' ? 'في لمحة' : 'At a glance'}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {product.outcomes.map((item, idx) => (
                <div
                  key={idx}
                  className="rounded-xl bg-[#F7F7F5] p-2.5 flex items-start gap-2"
                >
                  <div className="w-7 h-7 rounded-lg bg-white flex items-center justify-center shrink-0 mt-0.5">
                    <OutcomeIcon type={item.icon} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold text-[#191645] leading-snug">
                      {item.title[lang]}
                    </p>
                    <p className="text-[10px] text-[#888888] leading-snug mt-0.5">
                      {item.sub[lang]}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 5. QUIET TRUST STRIP (Page 25: Subtle neutral trust signals supporting the CTA) */}
        <div className="grid grid-cols-2 gap-2">
          <div className="bento-card p-2.5 flex items-center gap-2">
            <Truck className="w-4 h-4 text-[#888888] shrink-0" />
            <div className="min-w-0">
              <p className="text-[11px] font-bold text-[#191645] truncate">
                {lang === 'ar' ? 'توصيل 30 دقيقة' : '30-Min Delivery'}
              </p>
              <p className="text-[10px] text-[#888888] truncate">
                {lang === 'ar' ? 'فرع المعادي' : 'Maadi branch'}
              </p>
            </div>
          </div>

          <div className="bento-card p-2.5 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#888888] shrink-0" />
            <div className="min-w-0">
              <p className="text-[11px] font-bold text-[#191645] truncate">
                {lang === 'ar' ? 'أصلي 100% ومضمون' : '100% Authentic'}
              </p>
              <p className="text-[10px] text-[#888888] truncate">
                {lang === 'ar' ? 'استرجاع مجاني 14 يوم' : '14-day free return'}
              </p>
            </div>
          </div>
        </div>

        {/* 6. 1-CLICK SET MEDICINE ALARM STRIP */}
        <button
          type="button"
          onClick={() => onOpenAlarmForProduct(product)}
          className="w-full bento-navy-card p-3 flex items-center justify-between gap-2.5 text-start active:scale-[0.99] transition-transform cursor-pointer"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-white/10 text-[#43C6AC] flex items-center justify-center shrink-0">
              <AlarmClock className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-white truncate">
                {lang === 'ar' ? 'ضبط منبه جرعات لهذا الدواء' : 'Set Medicine Alarm'}
              </p>
              <p className="text-[10.5px] text-white/70 truncate">
                {lang === 'ar' ? 'تذكير تلقائي قبل أو بعد الأكل' : 'Auto pill & meal reminder'}
              </p>
            </div>
          </div>
          <span className="px-2.5 py-1 rounded-lg bg-[#43C6AC] text-[#191645] text-[11px] font-bold shrink-0">
            {lang === 'ar' ? 'ضبط' : 'Set'}
          </span>
        </button>

        {/* 7. PAGE 21: FULL CLINICAL SPECS & DOSAGE COLLAPSED BELOW KEY OUTCOMES */}
        <div className="bento-card overflow-hidden">
          <button
            type="button"
            onClick={() => setSpecsOpen((v) => !v)}
            aria-expanded={specsOpen}
            className="w-full p-3 flex items-center justify-between gap-2 text-start cursor-pointer hover:bg-[#F7F7F5]/60 transition-colors"
          >
            <div>
              <h2 className="text-xs font-bold text-[#191645]">
                {lang === 'ar' ? 'المواصفات الكاملة والمادة الفعالة والجرعة' : 'Full Clinical Specs & Dosage'}
              </h2>
              <p className="text-[10.5px] text-[#888888] mt-0.5 truncate max-w-[260px]">
                {product.activeIngredient[lang]}
              </p>
            </div>
            <ChevronDown
              className={`w-4 h-4 text-[#888888] shrink-0 transition-transform duration-200 ${
                specsOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {specsOpen && (
            <div className="px-3 pb-3 pt-2 border-t border-[#F0F0EC] space-y-2 text-[11.5px]">
              <p className="text-[#666666] leading-relaxed">{product.description[lang]}</p>
              <div>
                <p className="font-bold text-[#191645]">
                  {lang === 'ar' ? 'المادة الفعالة' : 'Active Ingredient'}
                </p>
                <p className="text-[#666666] mt-0.5">{product.activeIngredient[lang]}</p>
              </div>
              <div>
                <p className="font-bold text-[#191645]">
                  {lang === 'ar' ? 'طريقة الاستخدام والجرعة' : 'Usage & Dosage'}
                </p>
                <p className="text-[#666666] mt-0.5 leading-relaxed">
                  {product.dosageInfo[lang]}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* 8. SIMILAR PRODUCTS HORIZONTAL STRIP */}
        {relatedProducts.length > 0 && (
          <section className="space-y-2 pt-0.5">
            <h2 className="text-[13px] font-bold text-[#191645]">
              {lang === 'ar' ? 'منتجات قد تهمك' : 'Similar Products'}
            </h2>

            <div className="-mx-3 px-3 flex gap-2 overflow-x-auto snap-x snap-mandatory no-scrollbar pb-0.5">
              {relatedProducts.map((rel) => (
                <button
                  key={rel.id}
                  type="button"
                  onClick={() => onSelectProduct(rel)}
                  className="w-[128px] shrink-0 snap-start bento-card p-2 text-start active:scale-[0.98] transition-transform cursor-pointer"
                >
                  <div className="h-[88px] w-full rounded-lg bg-[#F7F7F5] overflow-hidden">
                    <ProductVisual product={rel} lang={lang} />
                  </div>
                  <p className="mt-1.5 text-[11px] font-bold text-[#191645] line-clamp-2 leading-[1.3] min-h-[1.8rem]">
                    {rel.name[lang]}
                  </p>
                  <p className="mt-1 text-[11.5px] font-bold text-[#148C76] tabular-nums">
                    {rel.price} {lang === 'ar' ? 'ج.م.' : 'EGP'}
                  </p>
                </button>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* ==================== COMPACT STICKY BOTTOM ADD-TO-CART BAR ==================== */}
      <div className="shrink-0 bg-white/95 backdrop-blur-md border-t border-black/5 px-3 py-2 pb-safe flex items-center gap-2">
        {/* Compact Quantity Stepper */}
        <div className="h-10 px-1 rounded-xl bg-[#F7F7F5] flex items-center gap-0.5 shrink-0">
          <button
            type="button"
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            aria-label={lang === 'ar' ? 'تقليل الكمية' : 'Decrease quantity'}
            className="w-8 h-8 rounded-lg bg-white text-[#191645] flex items-center justify-center shadow-xs active:scale-95 transition-transform cursor-pointer"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
          <span className="w-6 text-center text-xs font-bold text-[#191645] tabular-nums">
            {qty}
          </span>
          <button
            type="button"
            onClick={() => setQty((q) => Math.min(10, q + 1))}
            aria-label={lang === 'ar' ? 'زيادة الكمية' : 'Increase quantity'}
            className="w-8 h-8 rounded-lg bg-white text-[#191645] flex items-center justify-center shadow-xs active:scale-95 transition-transform cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Full-Width Primary CTA showing exact amount (or Reserve for Tomorrow if out of stock) */}
        <button
          type="button"
          onClick={handleAdd}
          className={`flex-1 h-10 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 active:scale-[0.98] transition-all cursor-pointer shadow-sm ${
            justAdded
              ? 'bg-[#43C6AC] text-[#191645]'
              : 'bg-[#191645] hover:bg-[#26225E] text-white'
          }`}
        >
          {justAdded ? (
            <>
              <Check className="w-4 h-4" />
              <span>
                {product.inStock
                  ? lang === 'ar'
                    ? 'تمت الإضافة للسلة'
                    : 'Added to Cart'
                  : lang === 'ar'
                    ? 'تم الحجز لغداً'
                    : 'Reserved for Tomorrow'}
              </span>
            </>
          ) : (
            <>
              {product.inStock ? (
                <ShoppingCart className="w-4 h-4 text-[#43C6AC]" />
              ) : (
                <CalendarClock className="w-4 h-4 text-[#43C6AC]" />
              )}
              <span className="tabular-nums">
                {product.inStock
                  ? lang === 'ar'
                    ? `أضف للسلة · ${totalPrice} ج.م.`
                    : `Add to Cart · ${totalPrice} EGP`
                  : lang === 'ar'
                    ? `احجز لغداً · ${totalPrice} ج.م.`
                    : `Reserve for Tomorrow · ${totalPrice} EGP`}
              </span>
            </>
          )}
        </button>
      </div>
    </motion.div>
  );
}
