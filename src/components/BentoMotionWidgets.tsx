import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  FilePlus2,
  Gift,
  MessageCircle,
  Package,
  Star,
  Tag,
} from 'lucide-react';
import type {
  CategoryId,
  Language,
  MedicationReminder,
  OfferSlide,
  OrderTrackingInfo,
} from '../types/pharmacy';
import { getMealMeta } from './MedicationReminderWidgets';

/* ==================== FULL-BLEED PEEK HERO BANNER CAROUSEL (Amazon-Scale Compact Height) ==================== */
interface HeroOfferSliderProps {
  slides: OfferSlide[];
  lang: Language;
  onAction: (slide: OfferSlide) => void;
}

export function HeroOfferSlider({ slides, lang, onAction }: HeroOfferSliderProps) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const slideRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const isRtl = lang === 'ar';

  const scrollToSlide = (targetIdx: number) => {
    const el = slideRefs.current[targetIdx];
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', inline: 'start', block: 'nearest' });
    }
    setIndex(targetIdx);
  };

  useEffect(() => {
    if (paused || slides.length <= 1) return;
    const timer = window.setInterval(() => {
      setIndex((prev) => {
        const next = (prev + 1) % slides.length;
        const el = slideRefs.current[next];
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', inline: 'start', block: 'nearest' });
        }
        return next;
      });
    }, 5200);
    return () => window.clearInterval(timer);
  }, [paused, slides.length]);

  const handleScroll = () => {
    const track = trackRef.current;
    if (!track || slideRefs.current.length === 0) return;
    const trackRect = track.getBoundingClientRect();
    let closestIdx = 0;
    let closestDist = Infinity;

    slideRefs.current.forEach((el, idx) => {
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const dist = isRtl
        ? Math.abs(rect.right - trackRect.right)
        : Math.abs(rect.left - trackRect.left);
      if (dist < closestDist) {
        closestDist = dist;
        closestIdx = idx;
      }
    });

    if (closestIdx !== index) {
      setIndex(closestIdx);
    }
  };

  return (
    <section
      className="-mx-3"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={() => setPaused(true)}
      onTouchEnd={() => setPaused(false)}
      aria-label={lang === 'ar' ? 'العروض المميزة' : 'Featured Offers'}
    >
      {/* Full-Bleed Horizontal Peek Carousel (132px compact height) */}
      <div
        ref={trackRef}
        onScroll={handleScroll}
        className="flex gap-2 overflow-x-auto snap-x snap-mandatory no-scrollbar px-3 scroll-px-3"
      >
        {slides.map((slide, idx) => (
          <button
            key={slide.id}
            ref={(el) => {
              slideRefs.current[idx] = el;
            }}
            type="button"
            onClick={() => onAction(slide)}
            className="relative w-[90%] shrink-0 snap-start h-[132px] rounded-2xl overflow-hidden bg-[#191645] text-start active:scale-[0.99] transition-transform cursor-pointer shadow-[0_6px_16px_rgba(25,22,69,0.14)]"
          >
            {/* Full-Bleed Background Image */}
            {slide.image && (
              <img
                src={slide.image}
                alt={slide.title[lang]}
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover"
              />
            )}

            {/* Uniform Neutral Grey Overlay Across Entire Card for Crisp Readability */}
            <div className="absolute inset-0 bg-neutral-900/45" />

            {/* Clean Text Anchored at Bottom-Start */}
            <div className="relative z-10 h-full p-3.5 flex flex-col justify-end items-start max-w-[90%]">
              <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-[#43C6AC] text-[#191645] text-[9.5px] font-bold leading-snug">
                {slide.kicker[lang]}
              </span>

              <h2 className="mt-1 text-sm font-bold text-white leading-snug line-clamp-2">
                {slide.title[lang]}
              </h2>

              <p className="mt-0.5 text-[10.5px] text-white/90 leading-snug line-clamp-1">
                {slide.subtitle[lang]}
              </p>
            </div>
          </button>
        ))}
      </div>

      {/* Minimal Centered Pagination Dots Below Banner */}
      <div
        className="mt-2 flex items-center justify-center gap-1.5"
        role="tablist"
        aria-label="Slide pagination"
      >
        {slides.map((slide, idx) => {
          const active = idx === index;
          return (
            <button
              key={slide.id}
              type="button"
              role="tab"
              aria-selected={active}
              aria-label={slide.title[lang]}
              onClick={() => scrollToSlide(idx)}
              className="py-0.5 cursor-pointer flex items-center justify-center"
            >
              <span
                className={`block h-1.5 rounded-full transition-all duration-300 ${
                  active ? 'w-4 bg-[#191645]' : 'w-1.5 bg-[#D5D5CE]'
                }`}
              />
            </button>
          );
        })}
      </div>
    </section>
  );
}

/* ==================== COMPACT 30% DEEP NAVY PRESCRIPTION ("الروشتة") CARD ON HOME ==================== */
interface PrescriptionHomeCardProps {
  lang: Language;
  onOpenPrescription: () => void;
}

export function PrescriptionHomeCard({ lang, onOpenPrescription }: PrescriptionHomeCardProps) {
  return (
    <section
      className="bento-navy-card p-3.5"
      aria-label={lang === 'ar' ? 'ارفع الروشتة الطبية' : 'Upload Prescription'}
    >
      <div className="flex items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-white/10 text-[#43C6AC] flex items-center justify-center shrink-0">
            <FilePlus2 className="w-4.5 h-4.5" />
          </div>
          <div className="min-w-0">
            <h2 className="text-[13px] font-bold text-white leading-tight truncate">
              {lang === 'ar' ? 'ارفع الروشتة الطبية الآن' : 'Upload Your Prescription'}
            </h2>
            <p className="mt-0.5 text-[10.5px] text-white/75 truncate">
              {lang === 'ar'
                ? 'مراجعة صيدلي فورية · توصيل خلال 30 دقيقة'
                : 'Instant pharmacist review · 30m delivery'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenPrescription}
          className="h-8 px-3 rounded-lg bg-[#43C6AC] hover:bg-[#38B59C] text-[#191645] text-[11px] font-bold inline-flex items-center gap-1.5 active:scale-95 transition-all whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Camera className="w-3.5 h-3.5 shrink-0" />
          <span>{lang === 'ar' ? 'تصوير' : 'Scan'}</span>
        </button>
      </div>
    </section>
  );
}

/* ==================== 30% DEEP NAVY LOYALTY BENTO CARD ==================== */
interface LoyaltyBentoCardProps {
  points: number;
  lang: Language;
  onHowItWorks: () => void;
  onOpenLoyalty: () => void;
}

export function LoyaltyBentoCard({
  points,
  lang,
  onHowItWorks,
  onOpenLoyalty,
}: LoyaltyBentoCardProps) {
  const isRtl = lang === 'ar';
  const egpValue = Math.floor(points / 10);
  const nextMilestone = Math.ceil((points + 1) / 150) * 150;
  const remaining = Math.max(0, nextMilestone - points);
  const progressPct = Math.min(100, Math.round((points / nextMilestone) * 100));

  return (
    <section
      className="bento-navy-card p-4"
      aria-label={lang === 'ar' ? 'بطاقة نقاطي' : 'Loyalty Points Card'}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-1.5">
            <div className="w-6 h-6 rounded-lg bg-white/10 text-[#43C6AC] flex items-center justify-center">
              <Star className="w-3.5 h-3.5 fill-[#43C6AC]" />
            </div>
            <span className="text-xs font-bold text-white">
              {lang === 'ar' ? 'نقاطي' : 'My Points'}
            </span>
          </div>

          <div className="mt-2.5 flex items-baseline gap-1.5">
            <span className="text-2xl font-bold leading-none tabular-nums text-white">
              {points}
            </span>
            <span className="text-xs font-bold text-[#43C6AC]">
              {lang === 'ar' ? 'نقطة' : 'pts'}
            </span>
          </div>

          <p className="mt-1 text-[11px] text-white/85 tabular-nums">
            {lang === 'ar'
              ? `تساوي ${egpValue} ج.م. خصم على فاتورتك`
              : `Worth ${egpValue} EGP instant discount`}
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenLoyalty}
          className="h-8 px-3 rounded-lg bg-white/12 hover:bg-white/20 text-white text-[11px] font-bold active:scale-95 transition-all whitespace-nowrap shrink-0 cursor-pointer"
        >
          {lang === 'ar' ? 'المكافآت' : 'Rewards'}
        </button>
      </div>

      <div className="mt-3 pt-2.5 border-t border-white/10">
        <div className="flex items-center justify-between gap-2 text-[11px] text-white/80 mb-1.5">
          <span className="inline-flex items-center gap-1">
            <Gift className="w-3 h-3 text-[#43C6AC] shrink-0" />
            <span className="tabular-nums">
              {lang === 'ar'
                ? `باقي ${remaining} نقطة للهدية القادمة`
                : `${remaining} pts left for next gift`}
            </span>
          </span>
          <span className="tabular-nums font-bold text-[#43C6AC]">{progressPct}%</span>
        </div>

        <div className="h-1.5 w-full rounded-full bg-white/15 overflow-hidden">
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: progressPct / 100 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformOrigin: isRtl ? 'right' : 'left' }}
            className="h-full w-full rounded-full bg-[#43C6AC]"
          />
        </div>

        <div className="mt-2.5 flex items-center justify-between">
          <button
            type="button"
            onClick={onHowItWorks}
            className="inline-flex items-center gap-0.5 text-[11px] font-bold text-[#43C6AC] hover:text-white transition-colors cursor-pointer"
          >
            <span>{lang === 'ar' ? 'إزاي بتتحسب؟' : 'How points work'}</span>
            {isRtl ? <ChevronLeft className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
          </button>

          <span className="text-[10.5px] text-white/65 tabular-nums">
            {lang === 'ar' ? '10 نقاط = 1 ج.م.' : '10 pts = 1 EGP'}
          </span>
        </div>
      </div>
    </section>
  );
}

/* ==================== COMPACT 2x2 BENTO QUICK ACTIONS (Amazon-Scale Compact Density) ==================== */
interface QuickActionBentoGridProps {
  lang: Language;
  nextReminder?: MedicationReminder;
  orderTracking: OrderTrackingInfo;
  onToggleReminder: (id: string) => void;
  onOpenOffers: () => void;
  onOpenPharmacist: () => void;
  onOpenReminders: () => void;
  onOpenTracking: () => void;
}

export function QuickActionBentoGrid({
  lang,
  nextReminder,
  orderTracking,
  onToggleReminder,
  onOpenOffers,
  onOpenPharmacist,
  onOpenReminders,
  onOpenTracking,
}: QuickActionBentoGridProps) {
  const isRtl = lang === 'ar';
  const Arrow = isRtl ? ChevronLeft : ChevronRight;

  return (
    <section
      className="grid grid-cols-2 gap-2"
      aria-label={lang === 'ar' ? 'خدمات الصيدلية السريعة' : 'Quick Pharmacy Services'}
    >
      {/* 1. Daily Deals */}
      <button
        type="button"
        onClick={onOpenOffers}
        className="bento-card p-2.5 flex items-center gap-2.5 text-start active:scale-[0.98] transition-transform cursor-pointer"
      >
        <div className="w-8 h-8 rounded-lg bg-[#E8F8F4] text-[#43C6AC] flex items-center justify-center shrink-0">
          <Tag className="w-4 h-4" />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="text-xs font-bold text-[#191645] truncate">
            {lang === 'ar' ? 'عروض اليوم' : 'Daily Deals'}
          </h3>
          <p className="text-[10px] text-[#888888] truncate">
            {lang === 'ar' ? 'خصومات حتى 35%' : 'Up to 35% off'}
          </p>
        </div>
        <Arrow className="w-3.5 h-3.5 text-[#888888] shrink-0" />
      </button>

      {/* 2. Ask Pharmacist */}
      <button
        type="button"
        onClick={onOpenPharmacist}
        className="bento-card p-2.5 flex items-center gap-2.5 text-start active:scale-[0.98] transition-transform cursor-pointer"
      >
        <div className="w-8 h-8 rounded-lg bg-[#E8F8F4] text-[#43C6AC] flex items-center justify-center shrink-0">
          <MessageCircle className="w-4 h-4" />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="text-xs font-bold text-[#191645] truncate">
            {lang === 'ar' ? 'استشر صيدلي' : 'Pharmacist'}
          </h3>
          <p className="text-[10px] text-[#888888] truncate">
            {lang === 'ar' ? 'محادثة 24/7' : 'Live chat 24/7'}
          </p>
        </div>
        <Arrow className="w-3.5 h-3.5 text-[#888888] shrink-0" />
      </button>

      {/* 3. Medicine Alarm (1-Click Compact Card) */}
      <div className="bento-card p-2.5 flex flex-col justify-between gap-2">
        <div className="flex items-center justify-between gap-1.5">
          <button
            type="button"
            onClick={onOpenReminders}
            className="text-start flex-1 min-w-0 cursor-pointer"
          >
            <h3 className="text-xs font-bold text-[#191645] truncate">
              {lang === 'ar' ? 'منبه الأدوية' : 'Med Alarm'}
            </h3>
            {nextReminder ? (
              <p className="text-[10px] font-bold text-[#148C76] truncate">
                {nextReminder.medicineName[lang]}
              </p>
            ) : (
              <p className="text-[10px] text-[#888888] truncate">
                {lang === 'ar' ? 'أضف جدولك' : 'Set schedule'}
              </p>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenReminders}
            aria-label={lang === 'ar' ? 'فتح منبه الأدوية' : 'Open alarms'}
            className="w-7 h-7 rounded-lg bg-[#E8F8F4] overflow-hidden flex items-center justify-center shrink-0 cursor-pointer"
          >
            {nextReminder?.image ? (
              <img
                src={nextReminder.image}
                alt={nextReminder.medicineName[lang]}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            ) : (
              <Clock className="w-3.5 h-3.5 text-[#43C6AC]" />
            )}
          </button>
        </div>

        <div className="flex items-center justify-between gap-1">
          {nextReminder ? (
            <>
              <span className="text-[10px] text-[#888888] tabular-nums truncate">
                {nextReminder.pillsPerDose} {lang === 'ar' ? 'حبة' : 'pill'} ·{' '}
                {getMealMeta(nextReminder.mealRelation, lang).short}
              </span>
              <button
                type="button"
                onClick={() => onToggleReminder(nextReminder.id)}
                aria-pressed={nextReminder.taken}
                className={`inline-flex items-center gap-0.5 h-6 px-2 rounded-md text-[10px] font-bold active:scale-95 transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  nextReminder.taken
                    ? 'bg-[#E8F8F4] text-[#148C76]'
                    : 'bg-[#191645] text-white'
                }`}
              >
                <Check className="w-2.5 h-2.5 text-[#43C6AC]" />
                <span>
                  {nextReminder.taken
                    ? lang === 'ar'
                      ? 'تمت'
                      : 'Done'
                    : lang === 'ar'
                      ? 'أخذتها'
                      : 'Take'}
                </span>
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={onOpenReminders}
              className="inline-flex items-center gap-0.5 text-[11px] font-bold text-[#148C76] cursor-pointer"
            >
              <span>{lang === 'ar' ? 'إضافة منبه' : 'Add alarm'}</span>
              <Arrow className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      {/* 4. Order Tracking (Compact Card) */}
      <button
        type="button"
        onClick={onOpenTracking}
        className="bento-card p-2.5 flex flex-col justify-between gap-2 text-start active:scale-[0.98] transition-transform cursor-pointer"
      >
        <div className="flex items-center justify-between gap-1.5 w-full">
          <div className="min-w-0">
            <h3 className="text-xs font-bold text-[#191645] truncate">
              {lang === 'ar' ? 'تتبع طلبك' : 'Track Order'}
            </h3>
            <p className="text-[10px] text-[#888888] tabular-nums truncate">
              {lang === 'ar'
                ? `التوصيل · ${orderTracking.etaMinutes} د`
                : `ETA · ${orderTracking.etaMinutes} min`}
            </p>
          </div>
          <div className="w-7 h-7 rounded-lg bg-[#E8F8F4] text-[#43C6AC] flex items-center justify-center shrink-0">
            <Package className="w-3.5 h-3.5" />
          </div>
        </div>

        <div className="w-full">
          <div className="h-1 rounded-full bg-[#EEEEEA] overflow-hidden">
            <motion.div
              animate={{ scaleX: [0.58, 0.78, 0.58] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
              style={{ transformOrigin: isRtl ? 'right' : 'left' }}
              className="h-full w-full rounded-full bg-[#43C6AC]"
            />
          </div>
          <div className="mt-1 flex items-center justify-between text-[10px] tabular-nums">
            <span className="text-[#888888]">{orderTracking.orderNumber}</span>
            <span className="font-bold text-[#148C76]">
              {lang === 'ar' ? 'المسار' : 'Route'}
            </span>
          </div>
        </div>
      </button>
    </section>
  );
}

/* ==================== COMPACT 30% DEEP NAVY EXCLUSIVE OFFER STRIP ==================== */
interface ExclusiveOfferStripProps {
  lang: Language;
  copied: boolean;
  onApplyPromo: (code: string) => void;
}

export function ExclusiveOfferStrip({ lang, copied, onApplyPromo }: ExclusiveOfferStripProps) {
  return (
    <section className="bento-navy-card p-3.5 flex items-center justify-between gap-2.5">
      <div className="min-w-0">
        <p className="text-[10px] font-bold text-[#43C6AC]">
          {lang === 'ar' ? 'عرض اليوم الحصري' : "Today's Exclusive Offer"}
        </p>
        <h2 className="mt-0.5 text-[13.5px] font-bold text-white leading-snug truncate">
          {lang === 'ar' ? 'اشتري 1 واحصل على 1 مجاناً' : 'Buy 1 Get 1 Free'}
        </h2>
        <p className="mt-0.5 text-[10.5px] text-white/75 truncate">
          {copied
            ? lang === 'ar'
              ? 'تم تطبيق الكود SAVE10 على سلتك.'
              : 'Code SAVE10 applied to your cart.'
            : lang === 'ar'
              ? 'على المكملات المختارة · كود SAVE10'
              : 'Selected supplements · Code SAVE10'}
        </p>
      </div>

      <button
        type="button"
        onClick={() => onApplyPromo('SAVE10')}
        className="h-8 px-3 rounded-lg bg-[#43C6AC] hover:bg-[#38B59C] text-[#191645] text-[11px] font-bold active:scale-95 transition-all whitespace-nowrap shrink-0 cursor-pointer"
      >
        {copied ? (lang === 'ar' ? 'تم التفعيل' : 'Applied') : 'SAVE10'}
      </button>
    </section>
  );
}

/* ==================== COMPACT CATEGORY FILTER BAR (Edge-to-Edge Mobile Scroll) ==================== */
interface CategoryFilterBarProps {
  categories: { id: CategoryId; label: { ar: string; en: string } }[];
  activeCategory: CategoryId;
  lang: Language;
  onSelect: (id: CategoryId) => void;
}

export function CategoryFilterBar({
  categories,
  activeCategory,
  lang,
  onSelect,
}: CategoryFilterBarProps) {
  return (
    <div
      className="-mx-3 px-3 flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5"
      role="tablist"
      aria-label={lang === 'ar' ? 'أقسام الصيدلية' : 'Pharmacy categories'}
    >
      {categories.map((cat) => {
        const active = cat.id === activeCategory;
        return (
          <button
            key={cat.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onSelect(cat.id)}
            className={`h-8 px-3 rounded-lg text-[11.5px] font-bold whitespace-nowrap shrink-0 active:scale-95 transition-all cursor-pointer ${
              active
                ? 'bg-[#191645] text-white'
                : 'bg-white border border-[#191645]/8 text-[#191645] hover:bg-[#EEEEEA]'
            }`}
          >
            {cat.label[lang]}
          </button>
        );
      })}
    </div>
  );
}
