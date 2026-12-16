import { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Check,
  Star,
  Search,
  RotateCcw,
  X,
  ArrowLeftRight,
  MessageCircle,
  ChevronDown,
} from 'lucide-react';
import type { CategoryId, Language, Product } from '../types/pharmacy';
import { ProductVisual } from './ProductVisual';
import { CategoryFilterBar } from './BentoMotionWidgets';
import { CATEGORIES } from '../data/pharmacyData';

/* ==================== SMART MEDICINE ALTERNATIVES ("البدائل") MATCHER ==================== */
function getSmartAlternatives(query: string, products: Product[]): {
  reason: { ar: string; en: string };
  alternatives: Product[];
} {
  const q = query.trim().toLowerCase();
  const available = products.filter((p) => p.inStock);

  // Pain, headache, fever, flu, cold, Congestal, Comtrex, Cataflam, Brufen, Voltaren, Abimol
  if (
    /صداع|سخون|حرار|مسكن|برد|انفلونزا|إنفلونزا|كونجستال|كومتريكس|كاتافلام|بروفين|فولتارين|أبيمول|ابيمول|سيتال|بنادول|pain|headache|fever|cold|flu|congestal|comtrex|cataflam|brufen|voltaren|tylenol|advil|paracetamol/.test(
      q
    )
  ) {
    return {
      reason: {
        ar: 'بدائل متوفرة لتسكين الألم، الصداع، ودعم التعافي من البرد',
        en: 'Available alternatives for fast pain, fever & cold recovery',
      },
      alternatives: available.filter(
        (p) => p.id === 'panadol-advance' || p.id === 'vitamin-c-1000'
      ),
    };
  }

  // Immunity, vitamins, zinc, omega, iron, vitamin D
  if (
    /فيتامين|مناع|زنك|أوميجا|اوميجا|حديد|كالسيوم|مكمل|تعب|إرهاق|vitamin|zinc|omega|iron|calcium|supplement|immun/.test(
      q
    )
  ) {
    return {
      reason: {
        ar: 'بدائل متوفرة من الفيتامينات والمكملات بنفس الفائدة',
        en: 'Available vitamin & immunity alternatives ready now',
      },
      alternatives: available.filter((p) => p.category === 'vitamins'),
    };
  }

  // Skincare, sunscreen, cleanser, cream, Cerave, Bioderma, Vichy, Avene, Bepanthen, Panthenol
  if (
    /بشر|شمس|صن|كريم|غسول|مرطب|ترطيب|سيرافي|بيوديرما|فيشي|أفين|بانثينول|بيبانثين|حبوب|skin|spf|sun|cream|cerave|bioderma|vichy|avene|panthenol|cleanser/.test(
      q
    )
  ) {
    return {
      reason: {
        ar: 'بدائل أصلية متوفرة للعناية بالبشرة والترطيب والحماية',
        en: 'Available dermatologist-approved skincare alternatives',
      },
      alternatives: available.filter((p) => p.category === 'skincare'),
    };
  }

  // Baby, kids, diaper, shampoo, Sudocrem, Sanosan
  if (/طفل|أطفال|بيبي|رضيع|حفاض|شامبو|سودوكريم|سانوسان|baby|kid|child|infant|sudocrem/.test(q)) {
    return {
      reason: {
        ar: 'بدائل لطيفة وآمنة متوفرة للأم والطفل',
        en: 'Gentle, pediatrician-safe alternatives available now',
      },
      alternatives: available.filter(
        (p) => p.category === 'mother-baby' || p.id === 'ceramide-cleanser'
      ),
    };
  }

  // Pressure, sugar, thermometer, device, Omron, Accu-Chek
  if (/ضغط|سكر|حرارة|جهاز|ترمومتر|أومرون|pressure|bp|glucose|thermometer|device|omron/.test(q)) {
    return {
      reason: {
        ar: 'أجهزة طبية دقيقة متوفرة للتوصيل الفوري',
        en: 'Clinically validated home devices available now',
      },
      alternatives: available.filter((p) => p.category === 'devices'),
    };
  }

  // Default: top pharmacist-recommended alternatives (always non-empty!)
  return {
    reason: {
      ar: 'هذا الدواء غير متوفر حالياً — إليك أقرب البدائل المتوفرة أو استشر الصيدلي فوراً',
      en: 'Not in stock right now — browse top available alternatives or ask our pharmacist',
    },
    alternatives: available.filter((p) => p.isBestSeller).slice(0, 4),
  };
}

/* ==================== PAGE 7: SKELETON PRODUCT CARD (Layout-Matched) ==================== */
function ProductCardSkeleton() {
  return (
    <div className="bento-card p-2 space-y-2 animate-pulse">
      <div className="h-[118px] w-full rounded-[10px] bg-[#EEEEEA]" />
      <div className="space-y-1.5 pt-0.5">
        <div className="flex justify-between">
          <div className="h-2.5 w-14 rounded bg-[#EEEEEA]" />
          <div className="h-2.5 w-8 rounded bg-[#EEEEEA]" />
        </div>
        <div className="h-3 w-full rounded bg-[#EEEEEA]" />
        <div className="h-3 w-3/4 rounded bg-[#EEEEEA]" />
      </div>
      <div className="pt-1.5 border-t border-[#F4F4F0] flex items-center justify-between">
        <div className="h-4 w-16 rounded bg-[#EEEEEA]" />
        <div className="w-7 h-7 rounded-lg bg-[#EEEEEA]" />
      </div>
    </div>
  );
}

interface ProductCardProps {
  product: Product;
  lang: Language;
  quantityInCart: number;
  onSelect: (product: Product) => void;
  onAdd: (product: Product) => void;
  compact?: boolean;
  badgeText?: string;
}

export function ProductCard({
  product,
  lang,
  quantityInCart,
  onSelect,
  onAdd,
  compact = false,
  badgeText,
}: ProductCardProps) {
  const savings =
    product.originalPrice && product.originalPrice > product.price
      ? product.originalPrice - product.price
      : null;

  return (
    <article
      className={`group bento-card p-2 flex flex-col justify-between ${
        compact ? 'w-[138px] shrink-0 snap-start' : 'w-full'
      }`}
    >
      <button
        type="button"
        onClick={() => onSelect(product)}
        className="text-start flex-1 flex flex-col cursor-pointer"
      >
        {/* Amazon-scale compact image slot */}
        <div
          className={`relative w-full rounded-[10px] bg-[#F7F7F5] overflow-hidden ${
            compact ? 'h-[100px]' : 'h-[118px]'
          }`}
        >
          <div className={!product.inStock ? 'opacity-65 grayscale-[30%] w-full h-full' : 'w-full h-full'}>
            <ProductVisual product={product} lang={lang} />
          </div>

          {/* Page 15: Never hide sold-out — show clear badge leading to البدائل */}
          {!product.inStock ? (
            <span className="absolute top-1.5 start-1.5 px-1.5 py-0.5 rounded-md bg-[#191645]/90 text-white text-[9.5px] font-bold leading-none">
              {lang === 'ar' ? 'نفد · عرض البدائل' : 'Out · Alternatives'}
            </span>
          ) : badgeText ? (
            <span className="absolute top-1.5 start-1.5 px-1.5 py-0.5 rounded-md bg-[#43C6AC] text-[#191645] text-[9.5px] font-bold leading-none">
              {badgeText}
            </span>
          ) : savings ? (
            <span className="absolute top-1.5 start-1.5 px-1.5 py-0.5 rounded-md bg-[#191645] text-[#43C6AC] text-[9.5px] font-bold tabular-nums leading-none">
              {lang === 'ar' ? `وفّر ${savings}` : `Save ${savings}`}
            </span>
          ) : null}
        </div>

        <div className="pt-1.5 flex-1 flex flex-col">
          <div className="flex items-center justify-between gap-1 text-[10px] text-[#888888] leading-none">
            <span className="truncate">{product.brand}</span>
            <span className="inline-flex items-center gap-0.5 text-[#191645] font-bold tabular-nums shrink-0">
              <Star className="w-2.5 h-2.5 text-[#43C6AC] fill-[#43C6AC]" />
              {product.rating.toFixed(1)}
            </span>
          </div>

          <h3 className="mt-1 text-[11.5px] font-bold text-[#191645] leading-[1.3] line-clamp-2 min-h-[1.85rem]">
            {product.name[lang]}
          </h3>
          {!compact && (
            <p className="mt-0.5 text-[10px] text-[#888888] line-clamp-1 leading-tight">
              {product.subtitle[lang]}
            </p>
          )}
        </div>
      </button>

      <div className="pt-1.5 mt-1.5 border-t border-[#F4F4F0] flex items-center justify-between gap-1">
        <div className="min-w-0">
          <div className="flex items-baseline gap-1 flex-wrap">
            <span className="text-[13px] font-bold text-[#191645] tabular-nums leading-none">
              {product.price}
              <span className="text-[9.5px] font-medium text-[#666666] ms-0.5">
                {lang === 'ar' ? 'ج.م.' : 'EGP'}
              </span>
            </span>
            {product.originalPrice && (
              <span className="text-[9.5px] text-[#888888] line-through tabular-nums leading-none">
                {product.originalPrice}
              </span>
            )}
          </div>
          {!product.inStock && (
            <p className="mt-0.5 text-[9.5px] font-bold text-[#148C76] leading-none">
              {lang === 'ar' ? 'احجز لغداً' : 'Reserve'}
            </p>
          )}
        </div>

        {/* Compact Quick Action Button */}
        {product.inStock ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onAdd(product);
            }}
            aria-label={
              lang === 'ar' ? `إضافة ${product.name.ar} للسلة` : `Add ${product.name.en} to cart`
            }
            className={`w-7 h-7 rounded-lg flex items-center justify-center active:scale-95 transition-all shrink-0 cursor-pointer ${
              quantityInCart > 0
                ? 'bg-[#43C6AC] text-[#191645]'
                : 'bg-[#191645] hover:bg-[#26225E] text-[#43C6AC]'
            }`}
          >
            {quantityInCart > 0 ? (
              <span className="text-[11px] font-bold tabular-nums">{quantityInCart}</span>
            ) : (
              <Plus className="w-3.5 h-3.5" />
            )}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onSelect(product)}
            aria-label={lang === 'ar' ? 'عرض البدائل المتوفرة' : 'View alternatives'}
            className="h-7 px-2 rounded-lg bg-[#E8F8F4] text-[#148C76] text-[10px] font-bold flex items-center gap-0.5 shrink-0 active:scale-95 transition-transform cursor-pointer"
          >
            <ArrowLeftRight className="w-3 h-3" />
            <span>{lang === 'ar' ? 'بدائل' : 'Alt'}</span>
          </button>
        )}
      </div>
    </article>
  );
}

interface BestSellerSliderProps {
  products: Product[];
  lang: Language;
  getQty: (id: string) => number;
  onSelect: (product: Product) => void;
  onAdd: (product: Product) => void;
  onViewAll: () => void;
}

export function BestSellerSlider({
  products,
  lang,
  getQty,
  onSelect,
  onAdd,
  onViewAll,
}: BestSellerSliderProps) {
  const isRtl = lang === 'ar';

  return (
    <section
      aria-label={lang === 'ar' ? 'المنتجات الأكثر طلباً' : 'Best Selling Products'}
      className="space-y-2"
    >
      <div className="flex items-center justify-between">
        <h2 className="text-[13.5px] font-bold text-[#191645]">
          {lang === 'ar' ? 'الأكثر طلباً' : 'Best Sellers'}
        </h2>
        <button
          type="button"
          onClick={onViewAll}
          className="inline-flex items-center gap-0.5 text-[11.5px] font-bold text-[#148C76] hover:text-[#191645] whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span>{lang === 'ar' ? 'عرض الكل' : 'See all'}</span>
          {isRtl ? <ChevronLeft className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* Edge-to-Edge Mobile Horizontal Carousel */}
      <div className="-mx-3 px-3 scroll-px-3 flex gap-2 overflow-x-auto snap-x snap-mandatory no-scrollbar pb-0.5">
        {products.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            lang={lang}
            quantityInCart={getQty(product.id)}
            onSelect={onSelect}
            onAdd={onAdd}
            compact
          />
        ))}
      </div>
    </section>
  );
}

interface CatalogViewProps {
  products: Product[];
  lang: Language;
  activeCategory: CategoryId;
  searchQuery: string;
  offersOnly: boolean;
  lastOrdersOnly: boolean;
  lastOrderedIds: string[];
  onCategoryChange: (cat: CategoryId) => void;
  onSearchChange: (q: string) => void;
  onToggleOffersOnly: () => void;
  onToggleLastOrdersOnly: () => void;
  getQty: (id: string) => number;
  onSelect: (product: Product) => void;
  onAdd: (product: Product) => void;
  onAskPharmacist?: () => void;
}

const INITIAL_PAGE_SIZE = 6;

export function CatalogView({
  products,
  lang,
  activeCategory,
  searchQuery,
  offersOnly,
  lastOrdersOnly,
  lastOrderedIds,
  onCategoryChange,
  onSearchChange,
  onToggleOffersOnly,
  onToggleLastOrdersOnly,
  getQty,
  onSelect,
  onAdd,
  onAskPharmacist,
}: CatalogViewProps) {
  const [visibleCount, setVisibleCount] = useState(INITIAL_PAGE_SIZE);
  const [isLoadingSkeleton, setIsLoadingSkeleton] = useState(false);

  // Page 7: Brief layout-matched skeleton transition when changing category or toggle filter
  useEffect(() => {
    setVisibleCount(INITIAL_PAGE_SIZE);
    setIsLoadingSkeleton(true);
    const t = window.setTimeout(() => setIsLoadingSkeleton(false), 180);
    return () => window.clearTimeout(t);
  }, [activeCategory, offersOnly, lastOrdersOnly]);

  const filtered = products.filter((p) => {
    const matchCategory = activeCategory === 'all' || p.category === activeCategory;
    const matchOffer = !offersOnly || Boolean(p.isOffer || p.originalPrice);
    const matchLastOrder = !lastOrdersOnly || lastOrderedIds.includes(p.id);
    const q = searchQuery.trim().toLowerCase();
    const matchSearch =
      !q ||
      p.name.ar.toLowerCase().includes(q) ||
      p.name.en.toLowerCase().includes(q) ||
      p.brand.toLowerCase().includes(q) ||
      p.activeIngredient.ar.toLowerCase().includes(q) ||
      p.activeIngredient.en.toLowerCase().includes(q);
    return matchCategory && matchOffer && matchLastOrder && matchSearch;
  });

  const visibleItems = filtered.slice(0, visibleCount);
  const remainingCount = Math.max(0, filtered.length - visibleItems.length);

  // Smart البدائل (Alternatives) whenever a medicine isn't found in catalog!
  const smartAlt = filtered.length === 0 ? getSmartAlternatives(searchQuery, products) : null;

  return (
    <div className="space-y-2.5">
      {/* Compact Search + My Last Orders Row */}
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="w-3.5 h-3.5 text-[#888888] absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={
              lang === 'ar'
                ? 'ابحث عن دواء (جرب: كونجستال أو أوجمنتين)...'
                : 'Search medicine (try: Congestal or Augmentin)...'
            }
            className="w-full h-9 ps-8 pe-3 rounded-xl bg-white border border-[#191645]/8 text-xs font-medium text-[#191645] placeholder:text-[#888888] focus:outline-none focus:ring-2 focus:ring-[#43C6AC]"
          />
        </div>

        <button
          type="button"
          onClick={onToggleLastOrdersOnly}
          className={`inline-flex items-center gap-1 h-9 px-2.5 rounded-xl text-[11px] font-bold active:scale-95 transition-all whitespace-nowrap shrink-0 cursor-pointer ${
            lastOrdersOnly
              ? 'bg-[#43C6AC] text-[#191645]'
              : 'bg-white border border-[#191645]/8 text-[#191645]'
          }`}
        >
          {lastOrdersOnly ? (
            <Check className="w-3.5 h-3.5" />
          ) : (
            <RotateCcw className="w-3.5 h-3.5 text-[#43C6AC]" />
          )}
          <span>{lang === 'ar' ? 'آخر طلباتي' : 'Last Orders'}</span>
        </button>
      </div>

      {/* Category Quick Filter Bar */}
      <CategoryFilterBar
        categories={CATEGORIES}
        activeCategory={activeCategory}
        lang={lang}
        onSelect={onCategoryChange}
      />

      {/* Compact Results Count + Dismissible Deals Chip */}
      <div className="flex items-center justify-between gap-2">
        <p className="text-[11px] text-[#888888] tabular-nums">
          {lastOrdersOnly
            ? lang === 'ar'
              ? `آخر طلباتك (${filtered.length})`
              : `Your last orders (${filtered.length})`
            : filtered.length === 0 && searchQuery.trim()
              ? lang === 'ar'
                ? `لم نجد "${searchQuery.trim()}" — نعرض لك البدائل المتوفرة`
                : `"${searchQuery.trim()}" not available — showing alternatives`
              : lang === 'ar'
                ? `عرض ${visibleItems.length} من ${filtered.length} منتج`
                : `Showing ${visibleItems.length} of ${filtered.length} items`}
        </p>

        {offersOnly && (
          <button
            type="button"
            onClick={onToggleOffersOnly}
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#E8F8F4] text-[#148C76] text-[10.5px] font-bold cursor-pointer"
          >
            <span>{lang === 'ar' ? 'الخصومات فقط' : 'Deals Only'}</span>
            <X className="w-3 h-3" />
          </button>
        )}
      </div>

      {/* ==================== SKELETON / SMART ALTERNATIVES (البدائل) / PAGINATED GRID ==================== */}
      {isLoadingSkeleton ? (
        <div className="grid grid-cols-2 gap-2" aria-busy="true">
          {[0, 1, 2, 3].map((i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      ) : filtered.length === 0 && smartAlt ? (
        <div className="space-y-3">
          {/* Smart Medicine Not Found → البدائل Header Banner */}
          <div className="bento-navy-card p-3.5 space-y-2.5">
            <div className="flex items-start gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-white/10 text-[#43C6AC] flex items-center justify-center shrink-0">
                <ArrowLeftRight className="w-4.5 h-4.5" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-white leading-snug">
                  {searchQuery.trim()
                    ? lang === 'ar'
                      ? `"${searchQuery.trim()}" غير متوفر حالياً — إليك البدائل المتاحة`
                      : `"${searchQuery.trim()}" is unavailable — Available Alternatives`
                    : lang === 'ar'
                      ? 'البدائل المتوفرة الآن في الصيدلية'
                      : 'Available Alternatives in Stock'}
                </p>
                <p className="mt-0.5 text-[10.5px] text-white/75 leading-snug">
                  {smartAlt.reason[lang]}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {onAskPharmacist && (
                <button
                  type="button"
                  onClick={onAskPharmacist}
                  className="flex-1 h-8 px-3 rounded-lg bg-[#43C6AC] text-[#191645] text-[11px] font-bold inline-flex items-center justify-center gap-1.5 active:scale-95 transition-transform cursor-pointer"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>{lang === 'ar' ? 'اسأل الصيدلي عن البديل' : 'Ask Pharmacist'}</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  onCategoryChange('all');
                  onSearchChange('');
                  if (offersOnly) onToggleOffersOnly();
                  if (lastOrdersOnly) onToggleLastOrdersOnly();
                }}
                className="h-8 px-3 rounded-lg bg-white/12 text-white text-[11px] font-bold hover:bg-white/20 transition-colors cursor-pointer whitespace-nowrap"
              >
                {lang === 'ar' ? 'كل المنتجات' : 'All items'}
              </button>
            </div>
          </div>

          {/* Available البدائل Grid (Never a dead end!) */}
          <div className="space-y-1.5">
            <h3 className="text-xs font-bold text-[#191645]">
              {lang === 'ar' ? 'البدائل المتوفرة للتوصيل خلال 30 دقيقة' : 'Available Alternatives (30-Min Delivery)'}
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {smartAlt.alternatives.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  lang={lang}
                  quantityInCart={getQty(product.id)}
                  onSelect={onSelect}
                  onAdd={onAdd}
                  badgeText={lang === 'ar' ? 'بديل متوفر' : 'Alternative'}
                />
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            {visibleItems.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                lang={lang}
                quantityInCart={getQty(product.id)}
                onSelect={onSelect}
                onAdd={onAdd}
              />
            ))}
          </div>

          {/* Page 14 Playbook: Controlled "Load More" button over uncontrolled infinite scroll */}
          {remainingCount > 0 && (
            <button
              type="button"
              onClick={() => setVisibleCount((c) => c + INITIAL_PAGE_SIZE)}
              className="w-full h-10 rounded-xl bg-white border border-[#191645]/10 hover:bg-[#EEEEEA] text-xs font-bold text-[#191645] flex items-center justify-center gap-1.5 active:scale-[0.99] transition-all cursor-pointer tabular-nums"
            >
              <ChevronDown className="w-4 h-4 text-[#43C6AC]" />
              <span>
                {lang === 'ar'
                  ? `عرض المزيد (${remainingCount} منتج متبقي)`
                  : `Load More (${remainingCount} remaining)`}
              </span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
