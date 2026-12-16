import { useEffect, useState, type ChangeEvent, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Camera,
  Check,
  CheckCircle2,
  FileText,
  MapPin,
  Minus,
  Package,
  Phone,
  Plus,
  Send,
  ShieldCheck,
  ShoppingBag,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type {
  Article,
  CartItem,
  ChatMessage,
  Language,
  MealRelation,
  MedicationReminder,
  OrderTrackingInfo,
  Product,
} from '../types/pharmacy';
import { ASSETS } from '../data/pharmacyData';
import { ProductVisual } from './ProductVisual';
import {
  getMealMeta,
  PillIconsVisual,
  VisualReminderCard,
} from './MedicationReminderWidgets';

interface SheetWrapperProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
}

export function BottomSheet({ open, onClose, title, subtitle, children }: SheetWrapperProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div
          className="absolute inset-0 z-50 flex items-end justify-center p-0"
          role="dialog"
          aria-modal="true"
          aria-label={title}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#191645]/45 backdrop-blur-xs"
          />

          <motion.div
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 40, opacity: 0 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-h-[86%] rounded-t-[28px] bg-white shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Mobile grab handle */}
            <div className="pt-3 pb-1 flex justify-center shrink-0">
              <span className="w-10 h-1.5 rounded-full bg-[#EEEEEA]" />
            </div>

            <div className="px-5 py-3 border-b border-[#F0F0EC] flex items-center justify-between gap-3 shrink-0">
              <div className="min-w-0">
                <h2 className="text-base font-bold text-[#191645] truncate">{title}</h2>
                {subtitle && <p className="text-xs text-[#888888] truncate mt-0.5">{subtitle}</p>}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="w-9 h-9 rounded-xl bg-[#F7F7F5] hover:bg-[#EEEEEA] text-[#191645] flex items-center justify-center shrink-0 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="overflow-y-auto flex-1 px-5 py-4 no-scrollbar">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

/* ==================== CART & 3-STEP GUEST CHECKOUT SHEET (Pages 1, 4, 16, 19, 20, 22) ==================== */
interface CartSheetProps {
  open: boolean;
  onClose: () => void;
  lang: Language;
  items: CartItem[];
  allProducts?: Product[];
  points: number;
  promoCode: string;
  onPromoChange: (code: string) => void;
  onAddProduct?: (product: Product) => void;
  onUpdateQty: (productId: string, delta: number) => void;
  onRemove: (productId: string) => void;
  onCheckout: (usePoints: boolean, finalTotal: number, pointsUsed: number, pointsEarned: number) => void;
  onOpenTracking?: () => void;
  onOpenPharmacist?: () => void;
}

const FREE_DELIVERY_THRESHOLD = 300;

export function CartSheet({
  open,
  onClose,
  lang,
  items,
  allProducts = [],
  points,
  promoCode,
  onPromoChange,
  onAddProduct,
  onUpdateQty,
  onRemove,
  onCheckout,
  onOpenTracking,
  onOpenPharmacist,
}: CartSheetProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [promoInput, setPromoInput] = useState(promoCode);
  const [usePoints, setUsePoints] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'card'>('cod');
  const [deliverySpeed, setDeliverySpeed] = useState<'express' | 'scheduled'>('express');
  const [guestName, setGuestName] = useState(lang === 'ar' ? 'محمد أحمد' : 'Mohamed Ahmed');
  const [guestPhone, setGuestPhone] = useState('0100 452 8891');
  const [guestAddress, setGuestAddress] = useState(
    lang === 'ar' ? 'شارع 9، المعادي، القاهرة — شقة 4' : 'Road 9, Maadi, Cairo — Apt 4'
  );
  const [detailsSaved, setDetailsSaved] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState<string | null>(null);

  useEffect(() => {
    setPromoInput(promoCode);
  }, [promoCode]);

  useEffect(() => {
    if (!open) {
      setStep(1);
      setDetailsSaved(false);
    }
  }, [open]);

  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const normalizedCode = promoCode.trim().toUpperCase();
  const promoDiscount =
    normalizedCode === 'SAVE10'
      ? Math.round(subtotal * 0.1)
      : normalizedCode === 'SKIN25'
        ? Math.min(25, subtotal)
        : normalizedCode === 'PTS10'
          ? Math.min(10, subtotal)
          : 0;

  const freeDeliveryUnlocked = subtotal >= FREE_DELIVERY_THRESHOLD || normalizedCode === 'FREEDEL';
  const amountLeftForFree = Math.max(0, FREE_DELIVERY_THRESHOLD - subtotal);
  const freeProgressPct = Math.min(100, Math.round((subtotal / FREE_DELIVERY_THRESHOLD) * 100));

  const baseDeliveryFee = deliverySpeed === 'express' ? 25 : 15;
  const deliveryFee = subtotal === 0 || freeDeliveryUnlocked ? 0 : baseDeliveryFee;

  const maxPointsDiscount = Math.min(Math.floor(points / 10), Math.max(0, subtotal - promoDiscount));
  const pointsUsed = usePoints ? maxPointsDiscount * 10 : 0;
  const pointsDiscount = usePoints ? maxPointsDiscount : 0;

  const finalTotal = Math.max(0, subtotal - promoDiscount - pointsDiscount + deliveryFee);
  const pointsEarned = Math.round(finalTotal / 10);

  // Page 16: Pick an affordable in-stock bridge add-on not yet in cart
  const cartIds = new Set(items.map((i) => i.product.id));
  const bridgeAddon = allProducts
    .filter((p) => p.inStock && !cartIds.has(p.id))
    .sort((a, b) => a.price - b.price)[0];

  const handleConfirm = () => {
    const newOrderCode = `#SC-${Math.floor(4200 + Math.random() * 700)}`;
    onCheckout(usePoints, finalTotal, pointsUsed, pointsEarned);
    setOrderPlaced(newOrderCode);
    setUsePoints(false);
    setStep(1);
  };

  const stepLabels = [
    { id: 1 as const, label: lang === 'ar' ? 'السلة' : 'Cart' },
    { id: 2 as const, label: lang === 'ar' ? 'التوصيل' : 'Delivery' },
    { id: 3 as const, label: lang === 'ar' ? 'الدفع' : 'Payment' },
  ];

  return (
    <BottomSheet
      open={open}
      onClose={() => {
        setOrderPlaced(null);
        setStep(1);
        onClose();
      }}
      title={
        orderPlaced
          ? lang === 'ar'
            ? 'تم تأكيد الطلب'
            : 'Order Confirmed'
          : step === 1
            ? lang === 'ar'
              ? 'سلة المشتريات'
              : 'Your Cart'
            : step === 2
              ? lang === 'ar'
                ? 'بيانات التوصيل (بدون تسجيل)'
                : 'Guest Delivery Details'
              : lang === 'ar'
                ? 'تأكيد والدفع'
                : 'Review & Pay'
      }
      subtitle={
        orderPlaced
          ? lang === 'ar'
            ? 'جاري تجهيز طلبك من فرع المعادي'
            : 'Preparing now at Maadi Branch'
          : lang === 'ar'
            ? `خطوة ${step} من 3 · بدون رسوم خفية`
            : `Step ${step} of 3 · No hidden fees`
      }
    >
      {orderPlaced ? (
        /* Page 11 & 19: Instant confirmation with immediate next actions + optional post-order save */
        <div className="py-3 text-center space-y-3.5">
          <div className="w-14 h-14 rounded-2xl bg-[#E8F8F4] text-[#43C6AC] flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <div>
            <h3 className="text-base font-bold text-[#191645]">
              {lang === 'ar' ? `تم استلام طلبك ${orderPlaced}` : `Got it! Order ${orderPlaced}`}
            </h3>
            <p className="mt-1 text-xs text-[#666666]">
              {lang === 'ar'
                ? 'بدأ الصيدلي بتجهيز طلبك الآن. سيصلك خلال 25–30 دقيقة.'
                : 'A pharmacist is packing your order now. Arriving in 25–30 minutes.'}
            </p>
          </div>

          {/* Page 19: Optional save details AFTER ordering (never before!) */}
          <button
            type="button"
            onClick={() => setDetailsSaved(true)}
            className={`w-full rounded-xl p-2.5 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
              detailsSaved
                ? 'bg-[#E8F8F4] text-[#148C76]'
                : 'bg-[#F7F7F5] text-[#191645] hover:bg-[#EEEEEA]'
            }`}
          >
            <Check className="w-3.5 h-3.5 text-[#43C6AC]" />
            <span>
              {detailsSaved
                ? lang === 'ar'
                  ? 'تم حفظ عنوانك للطلب القادم بنقرة واحدة'
                  : 'Address saved for 1-tap next order'
                : lang === 'ar'
                  ? 'حفظ بيانات التوصيل للطلب القادم (اختياري)'
                  : 'Save my details for next time (optional)'}
            </span>
          </button>

          {/* Page 11: Immediate Next Steps */}
          <div className="grid grid-cols-2 gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                setOrderPlaced(null);
                onClose();
                onOpenTracking?.();
              }}
              className="h-10 rounded-xl bg-[#191645] text-white text-xs font-bold hover:bg-[#26225E] transition-colors cursor-pointer"
            >
              {lang === 'ar' ? 'تتبع الطلب الآن' : 'Track Order Live'}
            </button>
            <button
              type="button"
              onClick={() => {
                setOrderPlaced(null);
                onClose();
                onOpenPharmacist?.();
              }}
              className="h-10 rounded-xl bg-[#E8F8F4] text-[#191645] text-xs font-bold hover:bg-[#43C6AC]/25 transition-colors cursor-pointer"
            >
              {lang === 'ar' ? 'تواصل مع الصيدلي' : 'Chat Pharmacist'}
            </button>
          </div>
        </div>
      ) : items.length === 0 ? (
        <div className="py-8 text-center space-y-2.5">
          <div className="w-12 h-12 rounded-2xl bg-[#F7F7F5] text-[#888888] flex items-center justify-center mx-auto">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <p className="text-sm font-bold text-[#191645]">
            {lang === 'ar' ? 'سلتك فارغة حالياً' : 'Your cart is empty'}
          </p>
          <p className="text-xs text-[#888888]">
            {lang === 'ar'
              ? 'أضف أدويتك أو منتجات العناية المفضلة للاستفادة من التوصيل المجاني.'
              : 'Add medicines or skincare to unlock free delivery.'}
          </p>
        </div>
      ) : (
        <div className="space-y-3.5">
          {/* ==================== PAGE 22: 3-STEP TAPPABLE PROGRESS BAR ==================== */}
          <div className="grid grid-cols-3 gap-1.5 bg-[#F7F7F5] p-1 rounded-xl">
            {stepLabels.map((s) => {
              const isCurrent = step === s.id;
              const isDone = step > s.id;
              const canJump = s.id <= step;
              return (
                <button
                  key={s.id}
                  type="button"
                  disabled={!canJump}
                  onClick={() => canJump && setStep(s.id)}
                  className={`h-8 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 transition-all ${
                    isCurrent
                      ? 'bg-[#191645] text-white shadow-xs'
                      : isDone
                        ? 'bg-white text-[#148C76] cursor-pointer'
                        : 'text-[#888888] cursor-default'
                  }`}
                >
                  <span
                    className={`w-4 h-4 rounded-full text-[9.5px] flex items-center justify-center tabular-nums ${
                      isCurrent
                        ? 'bg-[#43C6AC] text-[#191645]'
                        : isDone
                          ? 'bg-[#E8F8F4] text-[#148C76]'
                          : 'bg-[#EEEEEA] text-[#888888]'
                    }`}
                  >
                    {isDone ? <Check className="w-2.5 h-2.5" /> : s.id}
                  </span>
                  <span>{s.label}</span>
                </button>
              );
            })}
          </div>

          {/* ==================== STEP 1: CART + FREE-DELIVERY PROGRESS BAR + BRIDGE ADD-ON ==================== */}
          {step === 1 && (
            <div className="space-y-3">
              {/* Page 16: Free-Shipping Progress Bar */}
              <div className="rounded-xl bg-[#F7F7F5] p-3 space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-[#191645] tabular-nums">
                    {freeDeliveryUnlocked
                      ? lang === 'ar'
                        ? 'حصلت على التوصيل السريع المجاني!'
                        : 'You unlocked Free Express Delivery!'
                      : lang === 'ar'
                        ? `باقي ${amountLeftForFree} ج.م. للتوصيل المجاني`
                        : `You're ${amountLeftForFree} EGP away from free delivery`}
                  </span>
                  <span className="text-[11px] font-bold text-[#148C76] tabular-nums">
                    {freeProgressPct}%
                  </span>
                </div>

                <div className="h-2 w-full rounded-full bg-[#E5E5DF] overflow-hidden">
                  <div
                    style={{ width: `${freeProgressPct}%` }}
                    className="h-full rounded-full bg-[#43C6AC] transition-all duration-300"
                  />
                </div>

                {/* Page 16: 1-Tap Small Add-On Right Below Progress Bar */}
                {!freeDeliveryUnlocked && bridgeAddon && onAddProduct && (
                  <div className="pt-1.5 border-t border-[#E8E8E2] flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="w-9 h-9 rounded-lg bg-white overflow-hidden shrink-0">
                        <ProductVisual product={bridgeAddon} lang={lang} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[10px] font-bold text-[#148C76]">
                          {lang === 'ar' ? 'أضفه لتقترب من الشحن المجاني' : 'Quick add to reach free shipping'}
                        </p>
                        <p className="text-[11.5px] font-bold text-[#191645] truncate">
                          {bridgeAddon.name[lang]} ·{' '}
                          <span className="tabular-nums">
                            {bridgeAddon.price} {lang === 'ar' ? 'ج.م.' : 'EGP'}
                          </span>
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onAddProduct(bridgeAddon)}
                      className="h-7 px-2.5 rounded-lg bg-[#191645] text-[#43C6AC] text-[11px] font-bold whitespace-nowrap shrink-0 active:scale-95 transition-transform cursor-pointer"
                    >
                      {lang === 'ar' ? '+ أضف' : '+ Add'}
                    </button>
                  </div>
                )}
              </div>

              {/* Cart Items */}
              <ul className="divide-y divide-[#F0F0EC]">
                {items.map(({ product, quantity, selectedPackLabel }) => (
                  <li key={product.id} className="py-2.5 flex items-center gap-2.5">
                    <div className="w-13 h-13 rounded-xl bg-[#F7F7F5] overflow-hidden shrink-0">
                      <ProductVisual product={product} lang={lang} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-[#191645] truncate">
                        {product.name[lang]}
                      </p>
                      <p className="text-[11px] text-[#888888] tabular-nums mt-0.5">
                        {product.price} {lang === 'ar' ? 'ج.م.' : 'EGP'}
                        {selectedPackLabel && ` · ${selectedPackLabel[lang]}`}
                      </p>
                      <div className="mt-1.5 flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(product.id, -1)}
                          aria-label="Decrease quantity"
                          className="w-7 h-7 rounded-lg bg-[#F7F7F5] hover:bg-[#EEEEEA] flex items-center justify-center text-[#191645] cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="text-xs font-bold text-[#191645] tabular-nums w-5 text-center">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(product.id, 1)}
                          aria-label="Increase quantity"
                          className="w-7 h-7 rounded-lg bg-[#191645] text-[#43C6AC] flex items-center justify-center cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemove(product.id)}
                      aria-label="Remove item"
                      className="w-8 h-8 rounded-lg text-[#888888] hover:text-rose-600 hover:bg-rose-50 flex items-center justify-center shrink-0 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </li>
                ))}
              </ul>

              {/* Page 20: Upfront Total Before Moving On (No Surprises!) */}
              <div className="rounded-xl bg-[#F7F7F5] p-3 space-y-1.5 text-xs">
                <div className="flex justify-between text-[#666666]">
                  <span>{lang === 'ar' ? 'المجموع الفرعي' : 'Subtotal'}</span>
                  <span className="tabular-nums font-bold text-[#191645]">
                    {subtotal} {lang === 'ar' ? 'ج.م.' : 'EGP'}
                  </span>
                </div>
                <div className="flex justify-between text-[#666666]">
                  <span>{lang === 'ar' ? 'التوصيل (المعادي)' : 'Delivery (Maadi)'}</span>
                  <span className="tabular-nums font-bold text-[#148C76]">
                    {deliveryFee === 0
                      ? lang === 'ar'
                        ? 'مجاني'
                        : 'Free'
                      : `${deliveryFee} ${lang === 'ar' ? 'ج.م.' : 'EGP'}`}
                  </span>
                </div>
                <div className="pt-1.5 border-t border-[#E8E8E2] flex justify-between text-sm font-bold text-[#191645]">
                  <span>{lang === 'ar' ? 'الإجمالي الواضح' : 'Upfront Total'}</span>
                  <span className="tabular-nums">
                    {finalTotal} {lang === 'ar' ? 'ج.م.' : 'EGP'}
                  </span>
                </div>
              </div>

              {/* Pages 4 & 19: Continue as Guest — No login wall! */}
              <div className="space-y-1.5">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="w-full h-11 rounded-xl bg-[#191645] hover:bg-[#26225E] text-white text-xs font-bold shadow-sm active:scale-[0.99] transition-all cursor-pointer"
                >
                  {lang === 'ar'
                    ? `متابعة للتوصيل · ${finalTotal} ج.م.`
                    : `Continue to Delivery · ${finalTotal} EGP`}
                </button>
                <p className="text-center text-[10.5px] text-[#888888]">
                  {lang === 'ar'
                    ? 'اطلب كضيف مباشرة — لا تحتاج لتسجيل حساب أو كلمة مرور'
                    : 'Guest checkout enabled — no account or password required'}
                </p>
              </div>
            </div>
          )}

          {/* ==================== STEP 2: MINIMAL GUEST DELIVERY (Page 1: Visible Labels, One Address) ==================== */}
          {step === 2 && (
            <div className="space-y-3">
              {/* Minimal 3 fields with always-visible labels (Expedia rule: zero extra optional fields) */}
              <div className="space-y-2.5">
                <div>
                  <label className="block text-[11px] font-bold text-[#191645] mb-1">
                    {lang === 'ar' ? 'الاسم' : 'Full Name'}
                  </label>
                  <input
                    type="text"
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl bg-[#F7F7F5] text-xs font-medium text-[#191645] focus:outline-none focus:ring-2 focus:ring-[#43C6AC]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-[#191645] mb-1">
                    {lang === 'ar' ? 'رقم الموبايل' : 'Mobile Number'}
                  </label>
                  <input
                    type="tel"
                    dir="ltr"
                    value={guestPhone}
                    onChange={(e) => setGuestPhone(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl bg-[#F7F7F5] text-xs font-medium text-[#191645] text-start focus:outline-none focus:ring-2 focus:ring-[#43C6AC]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-[#191645] mb-1">
                    {lang === 'ar' ? 'عنوان التوصيل (يُستخدم للفاتورة تلقائياً)' : 'Delivery Address (Billing matched)'}
                  </label>
                  <input
                    type="text"
                    value={guestAddress}
                    onChange={(e) => setGuestAddress(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl bg-[#F7F7F5] text-xs font-medium text-[#191645] focus:outline-none focus:ring-2 focus:ring-[#43C6AC]"
                  />
                </div>
              </div>

              {/* Delivery Speed Selector */}
              <div className="space-y-1.5">
                <p className="text-[11px] font-bold text-[#191645]">
                  {lang === 'ar' ? 'موعد التوصيل' : 'Delivery Speed'}
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setDeliverySpeed('express')}
                    className={`p-2.5 rounded-xl border text-start transition-all cursor-pointer ${
                      deliverySpeed === 'express'
                        ? 'border-[#191645] bg-[#E8F8F4]'
                        : 'border-transparent bg-[#F7F7F5]'
                    }`}
                  >
                    <p className="text-xs font-bold text-[#191645]">
                      {lang === 'ar' ? 'فوري · 30 دقيقة' : 'Express · 30 min'}
                    </p>
                    <p className="text-[10.5px] font-bold text-[#148C76] mt-0.5 tabular-nums">
                      {freeDeliveryUnlocked ? (lang === 'ar' ? 'مجاني' : 'Free') : lang === 'ar' ? '25 ج.م.' : '25 EGP'}
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setDeliverySpeed('scheduled')}
                    className={`p-2.5 rounded-xl border text-start transition-all cursor-pointer ${
                      deliverySpeed === 'scheduled'
                        ? 'border-[#191645] bg-[#E8F8F4]'
                        : 'border-transparent bg-[#F7F7F5]'
                    }`}
                  >
                    <p className="text-xs font-bold text-[#191645]">
                      {lang === 'ar' ? 'اليوم · خلال ساعتين' : 'Today · 2 hours'}
                    </p>
                    <p className="text-[10.5px] font-bold text-[#148C76] mt-0.5 tabular-nums">
                      {freeDeliveryUnlocked ? (lang === 'ar' ? 'مجاني' : 'Free') : lang === 'ar' ? '15 ج.م.' : '15 EGP'}
                    </p>
                  </button>
                </div>
              </div>

              <button
                type="button"
                disabled={!guestName.trim() || !guestPhone.trim() || !guestAddress.trim()}
                onClick={() => setStep(3)}
                className="w-full h-11 rounded-xl bg-[#191645] hover:bg-[#26225E] disabled:bg-[#EEEEEA] disabled:text-[#888888] text-white text-xs font-bold active:scale-[0.99] transition-all cursor-pointer disabled:cursor-not-allowed"
              >
                {lang === 'ar'
                  ? `متابعة للدفع · ${finalTotal} ج.م.`
                  : `Continue to Payment · ${finalTotal} EGP`}
              </button>
            </div>
          )}

          {/* ==================== STEP 3: CLEAR PAYMENT + EXACT AMOUNT CTA + REASSURANCE ==================== */}
          {step === 3 && (
            <div className="space-y-3">
              {/* Promo code row */}
              <div className="flex gap-2">
                <input
                  type="text"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  placeholder={lang === 'ar' ? 'كود الخصم (مثال: SAVE10)' : 'Promo code (e.g. SAVE10)'}
                  className="flex-1 h-9 px-3 rounded-xl bg-[#F7F7F5] text-xs text-[#191645] placeholder:text-[#888888] focus:outline-none focus:ring-2 focus:ring-[#43C6AC]"
                />
                <button
                  type="button"
                  onClick={() => onPromoChange(promoInput)}
                  className="h-9 px-3.5 rounded-xl bg-[#191645] text-white text-xs font-bold hover:bg-[#26225E] transition-colors cursor-pointer whitespace-nowrap"
                >
                  {lang === 'ar' ? 'تطبيق' : 'Apply'}
                </button>
              </div>

              {/* Redeem Loyalty Points toggle */}
              {points >= 10 && (
                <button
                  type="button"
                  onClick={() => setUsePoints((v) => !v)}
                  className={`w-full rounded-xl p-2.5 border flex items-center justify-between gap-2.5 text-start transition-colors cursor-pointer ${
                    usePoints
                      ? 'bg-[#E8F8F4] border-[#43C6AC]'
                      : 'bg-[#F7F7F5] border-transparent hover:border-[#EEEEEA]'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-[#191645] text-[#43C6AC] flex items-center justify-center shrink-0">
                      <Star className="w-3.5 h-3.5 fill-[#43C6AC]" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-[#191645]">
                        {lang === 'ar' ? 'استخدم رصيد نقاطي للخصم' : 'Redeem My Points Balance'}
                      </p>
                      <p className="text-[10.5px] text-[#888888] tabular-nums">
                        {lang === 'ar'
                          ? `متاح ${points} نقطة = خصم ${maxPointsDiscount} ج.م.`
                          : `${points} pts = ${maxPointsDiscount} EGP off`}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`w-5 h-5 rounded-md flex items-center justify-center border ${
                      usePoints
                        ? 'bg-[#43C6AC] border-[#43C6AC] text-[#191645]'
                        : 'bg-white border-[#D5D5CE]'
                    }`}
                  >
                    {usePoints && <Check className="w-3.5 h-3.5" />}
                  </span>
                </button>
              )}

              {/* Payment selector */}
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    { id: 'cod', label: { ar: 'الدفع عند الاستلام', en: 'Cash on Delivery' } },
                    { id: 'card', label: { ar: 'بطاقة بنكية / محفظة', en: 'Card / Wallet' } },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setPaymentMethod(opt.id)}
                    className={`h-10 px-3 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                      paymentMethod === opt.id
                        ? 'bg-[#191645] text-white'
                        : 'bg-[#F7F7F5] text-[#191645] hover:bg-[#EEEEEA]'
                    }`}
                  >
                    {opt.label[lang]}
                  </button>
                ))}
              </div>

              {/* Compact Order Summary */}
              <div className="rounded-xl bg-[#F7F7F5] p-3 space-y-1.5 text-xs">
                <div className="flex justify-between text-[#666666]">
                  <span>{lang === 'ar' ? `المنتجات (${items.length})` : `Items (${items.length})`}</span>
                  <span className="tabular-nums font-bold text-[#191645]">
                    {subtotal} {lang === 'ar' ? 'ج.م.' : 'EGP'}
                  </span>
                </div>
                {promoDiscount > 0 && (
                  <div className="flex justify-between text-[#148C76]">
                    <span>{lang === 'ar' ? `خصم (${normalizedCode})` : `Promo (${normalizedCode})`}</span>
                    <span className="tabular-nums font-bold">-{promoDiscount}</span>
                  </div>
                )}
                {pointsDiscount > 0 && (
                  <div className="flex justify-between text-[#148C76]">
                    <span>{lang === 'ar' ? `نقاطي (${pointsUsed})` : `Points (${pointsUsed})`}</span>
                    <span className="tabular-nums font-bold">-{pointsDiscount}</span>
                  </div>
                )}
                <div className="flex justify-between text-[#666666]">
                  <span>{lang === 'ar' ? 'التوصيل' : 'Delivery'}</span>
                  <span className="tabular-nums font-bold text-[#148C76]">
                    {deliveryFee === 0 ? (lang === 'ar' ? 'مجاني' : 'Free') : `${deliveryFee} ${lang === 'ar' ? 'ج.م.' : 'EGP'}`}
                  </span>
                </div>
                <div className="pt-1.5 border-t border-[#E8E8E2] flex justify-between text-sm font-bold text-[#191645]">
                  <span>{lang === 'ar' ? 'الإجمالي النهائي' : 'Final Total'}</span>
                  <span className="tabular-nums">
                    {finalTotal} {lang === 'ar' ? 'ج.م.' : 'EGP'}
                  </span>
                </div>
                <p className="text-[10.5px] text-[#148C76] font-bold tabular-nums">
                  {lang === 'ar'
                    ? `تكسب +${pointsEarned} نقطة في رصيد نقاطي`
                    : `You earn +${pointsEarned} loyalty points`}
                </p>
              </div>

              {/* Page 1: Exact amount on button + Second thoughts answered right below */}
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={handleConfirm}
                  className="w-full h-11 rounded-xl bg-[#191645] hover:bg-[#26225E] text-white text-xs font-bold shadow-md shadow-[#191645]/15 active:scale-[0.99] transition-all cursor-pointer tabular-nums"
                >
                  {lang === 'ar'
                    ? `تأكيد الطلب الآن · ${finalTotal} ج.م.`
                    : `Place Order Now · ${finalTotal} EGP`}
                </button>
                <div className="flex items-center justify-center gap-3 text-[10px] text-[#888888]">
                  <span className="inline-flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3 text-[#43C6AC]" />
                    {lang === 'ar' ? 'أصلي 100%' : '100% Authentic'}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{lang === 'ar' ? 'استرجاع مجاني 14 يوم' : '14-day returns'}</span>
                  <span aria-hidden="true">·</span>
                  <span>{lang === 'ar' ? 'إلغاء مجاني' : 'Easy cancel'}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </BottomSheet>
  );
}

/* ==================== PRODUCT DETAIL SHEET ==================== */
interface ProductDetailSheetProps {
  product: Product | null;
  onClose: () => void;
  lang: Language;
  onAdd: (product: Product) => void;
}

export function ProductDetailSheet({ product, onClose, lang, onAdd }: ProductDetailSheetProps) {
  return (
    <BottomSheet
      open={Boolean(product)}
      onClose={onClose}
      title={product ? product.name[lang] : ''}
      subtitle={product ? `${product.brand} · ${product.subtitle[lang]}` : ''}
    >
      {product && (
        <div className="space-y-4">
          <div className="aspect-[4/3] w-full rounded-2xl bg-[#F7F7F5] overflow-hidden">
            <ProductVisual product={product} lang={lang} />
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-[#191645] tabular-nums">
                {product.price} {lang === 'ar' ? 'ج.م.' : 'EGP'}
              </span>
              {product.originalPrice && (
                <span className="text-sm text-[#888888] line-through tabular-nums">
                  {product.originalPrice}
                </span>
              )}
            </div>
            <div className="flex items-center gap-1.5 text-xs text-[#888888] tabular-nums">
              <Star className="w-4 h-4 text-[#43C6AC] fill-[#43C6AC]" />
              <span className="font-bold text-[#191645]">{product.rating}</span>
              <span>({product.reviewsCount})</span>
            </div>
          </div>

          <p className="text-sm text-[#888888] leading-relaxed">{product.description[lang]}</p>

          <div className="rounded-2xl bg-[#F7F7F5] p-4 space-y-2.5 text-xs">
            <div>
              <span className="font-bold text-[#191645]">
                {lang === 'ar' ? 'المادة الفعالة: ' : 'Active Ingredient: '}
              </span>
              <span className="text-[#888888]">{product.activeIngredient[lang]}</span>
            </div>
            <div>
              <span className="font-bold text-[#191645]">
                {lang === 'ar' ? 'طريقة الاستخدام: ' : 'Usage & Dosage: '}
              </span>
              <span className="text-[#888888]">{product.dosageInfo[lang]}</span>
            </div>
            <div className="flex items-center gap-1.5 text-[#148C76] font-bold">
              <ShieldCheck className="w-4 h-4 text-[#43C6AC] shrink-0" />
              <span>
                {lang === 'ar'
                  ? 'منتج أصلي معتمد · توصيل مبرد خلال 30 دقيقة'
                  : 'Authentic verified stock · 30-min express dispatch'}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              onAdd(product);
              onClose();
            }}
            className="w-full min-h-[48px] rounded-xl bg-[#191645] hover:bg-[#26225E] text-white text-sm font-bold active:scale-[0.99] transition-all cursor-pointer"
          >
            {lang === 'ar'
              ? `إضافة إلى السلة · ${product.price} ج.م.`
              : `Add to Cart · ${product.price} EGP`}
          </button>
        </div>
      )}
    </BottomSheet>
  );
}

/* ==================== PRESCRIPTION UPLOAD SHEET (Page 11: Instant Next Steps) ==================== */
interface PrescriptionSheetProps {
  open: boolean;
  onClose: () => void;
  lang: Language;
  onSubmitPrescription: (notes: string) => void;
  onOpenTracking?: () => void;
  onOpenPharmacist?: () => void;
}

export function PrescriptionSheet({
  open,
  onClose,
  lang,
  onSubmitPrescription,
  onOpenTracking,
  onOpenPharmacist,
}: PrescriptionSheetProps) {
  const [fileName, setFileName] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [notes, setNotes] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    if (file.type.startsWith('image/')) {
      setPreviewUrl(URL.createObjectURL(file));
    } else {
      setPreviewUrl(null);
    }
  };

  const handleSend = () => {
    onSubmitPrescription(notes);
    setSubmitted(true);
  };

  const handleResetClose = () => {
    setSubmitted(false);
    setFileName(null);
    setPreviewUrl(null);
    setNotes('');
    onClose();
  };

  return (
    <BottomSheet
      open={open}
      onClose={handleResetClose}
      title={lang === 'ar' ? 'ارفع الروشتة الطبية' : 'Upload Prescription'}
      subtitle={
        lang === 'ar'
          ? 'مراجعة فورية من الصيدلي وتوصيل خلال 30 دقيقة'
          : 'Licensed pharmacist review & 30-min dispatch'
      }
    >
      {submitted ? (
        <div className="py-4 text-center space-y-3.5">
          <div className="w-14 h-14 rounded-2xl bg-[#E8F8F4] text-[#43C6AC] flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <div>
            <h3 className="text-base font-bold text-[#191645]">
              {lang === 'ar' ? 'استلمنا روشتتك، يا محمد!' : 'Got your prescription, Mohamed!'}
            </h3>
            <p className="mt-1 text-xs text-[#666666] leading-relaxed">
              {lang === 'ar'
                ? 'د. سارة تراجعها الآن (خلال 5 دقائق) وسنؤكد معك تفاصيل الصرف والتوصيل فوراً.'
                : 'Dr. Sara is reviewing it now (< 5 min) and will confirm dispatch details shortly.'}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                handleResetClose();
                onOpenTracking?.();
              }}
              className="h-10 rounded-xl bg-[#191645] text-white text-xs font-bold cursor-pointer"
            >
              {lang === 'ar' ? 'تتبع الروشتة الآن' : 'Track Status Live'}
            </button>
            <button
              type="button"
              onClick={() => {
                handleResetClose();
                onOpenPharmacist?.();
              }}
              className="h-10 rounded-xl bg-[#E8F8F4] text-[#191645] text-xs font-bold cursor-pointer"
            >
              {lang === 'ar' ? 'تحدث مع الصيدلي' : 'Chat Pharmacist'}
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <label className="block rounded-2xl border-2 border-dashed border-[#43C6AC]/60 bg-[#E8F8F4]/50 p-6 text-center cursor-pointer hover:bg-[#E8F8F4] transition-colors">
            <input
              type="file"
              accept="image/*,.pdf"
              onChange={handleFile}
              className="sr-only"
            />
            {previewUrl ? (
              <img
                src={previewUrl}
                alt="Prescription preview"
                className="max-h-44 mx-auto rounded-xl object-contain"
              />
            ) : (
              <div className="space-y-2">
                <div className="w-12 h-12 rounded-2xl bg-[#191645] text-[#43C6AC] flex items-center justify-center mx-auto">
                  <Camera className="w-6 h-6" />
                </div>
                <p className="text-sm font-bold text-[#191645]">
                  {fileName
                    ? fileName
                    : lang === 'ar'
                      ? 'اضغط لتصوير أو اختيار صورة الروشتة'
                      : 'Tap to capture or upload prescription photo'}
                </p>
                <p className="text-xs text-[#888888]">
                  {lang === 'ar'
                    ? 'يدعم صور JPG, PNG أو ملف PDF'
                    : 'Supports JPG, PNG, or PDF files'}
                </p>
              </div>
            )}
          </label>

          {!fileName && (
            <button
              type="button"
              onClick={() =>
                setFileName(lang === 'ar' ? 'روشتة_متابعة_ديسمبر.jpg' : 'rx_december_visit.jpg')
              }
              className="w-full min-h-[40px] rounded-xl bg-[#F7F7F5] hover:bg-[#EEEEEA] text-xs font-bold text-[#191645] flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5 text-[#43C6AC]" />
              <span>
                {lang === 'ar'
                  ? 'تجربة سريعة برفع نموذج روشتة'
                  : 'Quick Demo: Attach Sample Prescription'}
              </span>
            </button>
          )}

          <div>
            <label className="block text-xs font-bold text-[#191645] mb-1.5">
              {lang === 'ar' ? 'ملاحظات للصيدلي (اختياري)' : 'Notes for Pharmacist (Optional)'}
            </label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={
                lang === 'ar'
                  ? 'مثال: أرغب في صرف البدائل المتاحة أو التواصل قبل التوصيل...'
                  : 'e.g., Call me before dispatch if an alternative brand is suggested...'
              }
              className="w-full rounded-xl bg-[#F7F7F5] p-3 text-sm text-[#191645] placeholder:text-[#888888] focus:outline-none focus:ring-2 focus:ring-[#43C6AC]"
            />
          </div>

          <button
            type="button"
            disabled={!fileName}
            onClick={handleSend}
            className="w-full min-h-[48px] rounded-xl bg-[#191645] hover:bg-[#26225E] disabled:bg-[#EEEEEA] disabled:text-[#888888] text-white text-sm font-bold transition-colors cursor-pointer disabled:cursor-not-allowed"
          >
            {lang === 'ar'
              ? 'إرسال الروشتة للصيدلي'
              : 'Send Prescription to Pharmacist'}
          </button>
        </div>
      )}
    </BottomSheet>
  );
}

/* ==================== PHARMACIST CHAT SHEET ==================== */
interface PharmacistChatSheetProps {
  open: boolean;
  onClose: () => void;
  lang: Language;
  products: Product[];
  onAddProduct: (p: Product) => void;
}

export function PharmacistChatSheet({
  open,
  onClose,
  lang,
  products,
  onAddProduct,
}: PharmacistChatSheetProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'pharmacist',
      text:
        lang === 'ar'
          ? 'أهلاً محمد، معك د. سارة المنصوري من صيدلية شفاء كير. كيف يمكنني مساعدتك اليوم؟'
          : 'Hello Mohamed, Dr. Sara from ShifaCare here. How can I assist you today?',
      time: '08:25',
    },
  ]);
  const [draft, setDraft] = useState('');

  const quickPrompts =
    lang === 'ar'
      ? ['أفضل فيتامين للمناعة في الشتاء؟', 'واقي شمس مناسب للبشرة الحساسة؟', 'جرعة بنادول للصداع؟']
      : [
          'Best daily winter immunity vitamin?',
          'Lightweight SPF for sensitive skin?',
          'Safe Panadol dosage for headache?',
        ];

  const replyForQuery = (query: string): { text: string; recId?: string } => {
    const q = query.toLowerCase();
    if (q.includes('مناعة') || q.includes('فيتامين') || q.includes('immunity') || q.includes('vitamin')) {
      return {
        text:
          lang === 'ar'
            ? 'أنصحك بفيتامين سي 1000 مجم مع الزنك كبسولة يومياً بعد الإفطار لدعم المناعة وتقليل الإرهاق.'
            : 'I recommend Vitamin C 1000mg with Zinc—1 capsule daily after breakfast for reliable winter immune support.',
        recId: 'vitamin-c-1000',
      };
    }
    if (q.includes('شمس') || q.includes('بشرة') || q.includes('spf') || q.includes('skin')) {
      return {
        text:
          lang === 'ar'
            ? 'واقي شمس لاروش بوزيه SPF 50+ ممتاز للبشرة الحساسة بتركيبة خفيفة غير دهنية ولا يترك أثراً أبيض.'
            : 'Derma-Sol / La Roche-Posay SPF 50+ fluid is ideal for sensitive skin—fragrance-free with zero white cast.',
        recId: 'laroche-sunscreen',
      };
    }
    return {
      text:
        lang === 'ar'
          ? 'للصداع الخفيف أو المتوسط يمكنك تناول قرص إلى قرصين من بنادول أدفانس كل 6 ساعات بحد أقصى 8 أقراص يومياً مع شرب كمية كافية من الماء.'
          : 'For mild to moderate headache, 1–2 caplets of Panadol Advance every 6 hours (max 8/day) with water is safe and gentle on the stomach.',
      recId: 'panadol-advance',
    };
  };

  const sendMessage = (text: string) => {
    const clean = text.trim();
    if (!clean) return;
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMsg: ChatMessage = { id: `u-${Date.now()}`, sender: 'user', text: clean, time: now };
    const reply = replyForQuery(clean);
    const botMsg: ChatMessage = {
      id: `p-${Date.now() + 1}`,
      sender: 'pharmacist',
      text: reply.text,
      time: now,
      recommendedProductId: reply.recId,
    };
    setMessages((prev) => [...prev, userMsg, botMsg]);
    setDraft('');
  };

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title={lang === 'ar' ? 'استشر صيدلي 24/7' : 'Ask a Clinical Pharmacist'}
      subtitle={lang === 'ar' ? 'د. سارة المنصوري · استجابة فورية' : 'Dr. Sara El-Mansoury · Instant Reply'}
    >
      <div className="space-y-4">
        <div className="space-y-3 max-h-[42vh] overflow-y-auto pe-1">
          {messages.map((msg) => {
            const recProduct = msg.recommendedProductId
              ? products.find((p) => p.id === msg.recommendedProductId)
              : null;
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-xs sm:text-sm leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-[#191645] text-white'
                      : 'bg-[#F7F7F5] text-[#191645]'
                  }`}
                >
                  {msg.text}
                </div>
                {recProduct && (
                  <div className="mt-2 w-full max-w-[90%] rounded-xl border border-[#EEEEEA] bg-white p-2 flex items-center justify-between gap-2.5">
                    <div className="flex items-center gap-2 min-w-0 flex-1">
                      <div className="w-11 h-11 rounded-lg bg-[#F7F7F5] overflow-hidden shrink-0 border border-black/5">
                        <ProductVisual product={recProduct} lang={lang} className="w-full h-full" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#191645] truncate">
                          {recProduct.name[lang]}
                        </p>
                        <p className="text-[11px] text-[#148C76] font-bold tabular-nums">
                          {recProduct.price} {lang === 'ar' ? 'ج.م.' : 'EGP'}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onAddProduct(recProduct)}
                      className="min-h-[34px] px-3 rounded-lg bg-[#191645] text-white text-xs font-bold whitespace-nowrap cursor-pointer shrink-0"
                    >
                      {lang === 'ar' ? 'أضف للسلة' : 'Add'}
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Quick prompts */}
        <div className="flex flex-wrap gap-1.5">
          {quickPrompts.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => sendMessage(prompt)}
              className="px-3 py-1.5 rounded-xl bg-[#E8F8F4] text-[#191645] text-xs font-bold hover:bg-[#43C6AC]/25 transition-colors cursor-pointer"
            >
              {prompt}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(draft);
          }}
          className="flex gap-2"
        >
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={lang === 'ar' ? 'اكتب سؤالك الطبي هنا...' : 'Type your clinical question...'}
            className="flex-1 min-h-[44px] px-4 rounded-xl bg-[#F7F7F5] text-sm text-[#191645] placeholder:text-[#888888] focus:outline-none focus:ring-2 focus:ring-[#43C6AC]"
          />
          <button
            type="submit"
            aria-label="Send message"
            className="w-11 h-11 rounded-xl bg-[#191645] text-[#43C6AC] flex items-center justify-center shrink-0 hover:bg-[#26225E] transition-colors cursor-pointer"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </BottomSheet>
  );
}

/* ==================== ORDER TRACKING SHEET ==================== */
interface OrderTrackingSheetProps {
  open: boolean;
  onClose: () => void;
  lang: Language;
  tracking: OrderTrackingInfo;
}

export function OrderTrackingSheet({ open, onClose, lang, tracking }: OrderTrackingSheetProps) {
  const steps =
    lang === 'ar'
      ? ['تم استلام الطلب', 'مراجعة وتجهيز الصيدلي', 'المندوب في الطريق إليك', 'تم التوصيل بنجاح']
      : ['Order Confirmed', 'Pharmacist Verified & Packed', 'Courier En Route', 'Delivered'];

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title={lang === 'ar' ? `تتبع طلبك ${tracking.orderNumber}` : `Track Order ${tracking.orderNumber}`}
      subtitle={tracking.branchName[lang]}
    >
      <div className="space-y-5">
        <div className="bento-navy-card p-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold text-[#43C6AC]">
              {lang === 'ar' ? 'الوقت المتوقع للوصول' : 'Estimated Arrival'}
            </p>
            <p className="text-2xl font-bold text-white tabular-nums mt-0.5">
              {tracking.etaMinutes} {lang === 'ar' ? 'دقيقة' : 'min'}
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-white/10 text-[#43C6AC] flex items-center justify-center">
            <Package className="w-6 h-6" />
          </div>
        </div>

        {/* Vertical Timeline */}
        <ol className="space-y-4">
          {steps.map((label, idx) => {
            const done = idx <= tracking.statusStep;
            const current = idx === tracking.statusStep;
            return (
              <li key={label} className="flex items-start gap-3">
                <span
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                    done ? 'bg-[#43C6AC] text-[#191645]' : 'bg-[#F7F7F5] text-[#888888]'
                  }`}
                >
                  {done ? <Check className="w-4 h-4" /> : idx + 1}
                </span>
                <div className="pt-0.5">
                  <p className={`text-sm font-bold ${done ? 'text-[#191645]' : 'text-[#888888]'}`}>
                    {label}
                  </p>
                  {current && (
                    <p className="text-xs font-bold text-[#148C76] mt-0.5">
                      {lang === 'ar' ? 'المرحلة الحالية الآن' : 'In progress right now'}
                    </p>
                  )}
                </div>
              </li>
            );
          })}
        </ol>

        <div className="rounded-2xl bg-[#F7F7F5] p-4 flex items-center justify-between gap-3">
          <div className="space-y-1">
            <p className="text-xs text-[#888888]">{lang === 'ar' ? 'مندوب التوصيل' : 'Courier'}</p>
            <p className="text-sm font-bold text-[#191645]">{tracking.courierName[lang]}</p>
            <p className="text-xs text-[#888888] inline-flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-[#43C6AC]" />
              {tracking.itemsSummary[lang]}
            </p>
          </div>
          <a
            href="#call-courier"
            onClick={(e) => {
              e.preventDefault();
            }}
            className="w-11 h-11 rounded-xl bg-[#191645] text-[#43C6AC] flex items-center justify-center shrink-0 hover:bg-[#26225E] transition-colors"
            aria-label={lang === 'ar' ? 'اتصال بالمندوب' : 'Call courier'}
          >
            <Phone className="w-4 h-4" />
          </a>
        </div>
      </div>
    </BottomSheet>
  );
}

/* ==================== MEDICATION REMINDERS SHEET ==================== */
interface RemindersSheetProps {
  open: boolean;
  onClose: () => void;
  lang: Language;
  reminders: MedicationReminder[];
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onAddReminder: (payload: {
    name: string;
    time: string;
    pillsPerDose: number;
    totalDays: number;
    mealRelation: MealRelation;
    image?: string;
  }) => void;
}

function compressImageToDataUrl(file: File, onDone: (dataUrl: string) => void) {
  const reader = new FileReader();
  reader.onload = () => {
    const rawUrl = typeof reader.result === 'string' ? reader.result : '';
    if (!rawUrl) return;
    const img = new Image();
    img.onload = () => {
      const maxDim = 280;
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(img.width * scale));
      canvas.height = Math.max(1, Math.round(img.height * scale));
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        onDone(rawUrl);
        return;
      }
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      onDone(canvas.toDataURL('image/jpeg', 0.8));
    };
    img.onerror = () => onDone(rawUrl);
    img.src = rawUrl;
  };
  reader.readAsDataURL(file);
}

export function RemindersSheet({
  open,
  onClose,
  lang,
  reminders,
  onToggle,
  onDelete,
  onAddReminder,
}: RemindersSheetProps) {
  const [name, setName] = useState('');
  const [time, setTime] = useState(lang === 'ar' ? '09:00 ص' : '09:00 AM');
  const [pillsPerDose, setPillsPerDose] = useState(1);
  const [totalDays, setTotalDays] = useState(7);
  const [mealRelation, setMealRelation] = useState<MealRelation>('after_meal');
  const [image, setImage] = useState<string | undefined>(undefined);

  const quickTimes =
    lang === 'ar'
      ? ['08:00 ص', '02:00 م', '08:00 م', '10:30 م']
      : ['08:00 AM', '02:00 PM', '08:00 PM', '10:30 PM'];

  const quickMeds =
    lang === 'ar'
      ? [
          { label: 'بنادول', img: ASSETS.productPainRelief },
          { label: 'فيتامين سي', img: ASSETS.productVitaminC },
          { label: 'أوميجا 3', img: ASSETS.heroWinterCare },
          { label: 'مضاد حيوي', img: ASSETS.productPainRelief },
        ]
      : [
          { label: 'Panadol', img: ASSETS.productPainRelief },
          { label: 'Vitamin C', img: ASSETS.productVitaminC },
          { label: 'Omega-3', img: ASSETS.heroWinterCare },
          { label: 'Antibiotic', img: ASSETS.productPainRelief },
        ];

  const quickDays = [3, 5, 7, 10, 14, 30];

  const mealOptions: MealRelation[] = ['before_meal', 'after_meal', 'with_meal', 'anytime'];

  const handlePhotoChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    compressImageToDataUrl(file, (url) => setImage(url));
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onAddReminder({
      name: name.trim(),
      time: time.trim() || (lang === 'ar' ? '09:00 ص' : '09:00 AM'),
      pillsPerDose,
      totalDays,
      mealRelation,
      image,
    });
    setName('');
    setPillsPerDose(1);
    setTotalDays(7);
    setMealRelation('after_meal');
    setImage(undefined);
  };

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title={lang === 'ar' ? 'منبه الأدوية الذكي' : 'Smart Medicine Reminder'}
      subtitle={
        lang === 'ar'
          ? 'صوّر علبة الدواء وحدد عدد الحبوب والأيام وتوقيت الأكل'
          : 'Add medicine photo, pills count, course days & meal timing'
      }
    >
      <div className="space-y-5">
        <form onSubmit={handleAdd} className="rounded-3xl bg-[#F7F7F5] p-4 space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-sm font-bold text-[#191645]">
              {lang === 'ar' ? 'إضافة دواء جديد' : 'Add New Medicine'}
            </p>
            <span className="text-[11px] font-bold text-[#148C76]">
              {lang === 'ar' ? 'سهل وسريع' : 'Quick Setup'}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <label className="relative w-18 h-18 rounded-2xl border-2 border-dashed border-[#43C6AC] bg-white hover:bg-[#E8F8F4] flex flex-col items-center justify-center gap-1 overflow-hidden shrink-0 cursor-pointer transition-colors">
              <input
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handlePhotoChange}
                className="sr-only"
              />
              {image ? (
                <img
                  src={image}
                  alt={name || 'Medicine preview'}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              ) : (
                <>
                  <Camera className="w-5 h-5 text-[#43C6AC]" />
                  <span className="text-[10px] font-bold text-[#191645]">
                    {lang === 'ar' ? 'صورة' : 'Photo'}
                  </span>
                </>
              )}
            </label>

            <div className="min-w-0 flex-1 space-y-1.5">
              <p className="text-xs font-bold text-[#191645]">
                {lang === 'ar' ? 'صورة علبة الدواء' : 'Medicine Box Photo'}
              </p>
              <p className="text-[11px] text-[#888888] leading-snug">
                {lang === 'ar'
                  ? 'اضغط لتصوير الدواء أو اختيار صورة لتتعرف عليه فوراً'
                  : 'Tap to snap or upload your medicine so you recognize it fast'}
              </p>
              {image && (
                <button
                  type="button"
                  onClick={() => setImage(undefined)}
                  className="text-[11px] font-bold text-rose-600 hover:underline cursor-pointer"
                >
                  {lang === 'ar' ? 'إزالة الصورة' : 'Remove photo'}
                </button>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-bold text-[#191645]">
              {lang === 'ar' ? 'اسم الدواء' : 'Medicine Name'}
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={lang === 'ar' ? 'اكتب اسم الدواء (مثال: أوجمنتين)' : 'Enter medicine name (e.g. Augmentin)'}
              className="w-full min-h-[44px] px-3.5 rounded-xl bg-white text-sm text-[#191645] focus:outline-none focus:ring-2 focus:ring-[#43C6AC]"
            />
            <div className="flex flex-wrap gap-1.5">
              {quickMeds.map((med) => (
                <button
                  key={med.label}
                  type="button"
                  onClick={() => {
                    setName(med.label);
                    if (!image) setImage(med.img);
                  }}
                  className={`min-h-[32px] px-2.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                    name === med.label
                      ? 'bg-[#191645] text-white'
                      : 'bg-white text-[#191645]'
                  }`}
                >
                  {med.label}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-white p-3.5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-xs font-bold text-[#191645]">
                  {lang === 'ar' ? 'كم حبة في الجرعة؟' : 'How many pills per dose?'}
                </p>
                <div className="mt-1.5 flex items-center gap-2">
                  <PillIconsVisual count={pillsPerDose} />
                  <span className="text-xs font-bold text-[#191645] tabular-nums">
                    {pillsPerDose}{' '}
                    {lang === 'ar'
                      ? pillsPerDose === 1
                        ? 'حبة'
                        : 'حبات'
                      : pillsPerDose === 1
                        ? 'Pill'
                        : 'Pills'}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setPillsPerDose((p) => Math.max(1, p - 1))}
                  aria-label={lang === 'ar' ? 'تقليل الحبوب' : 'Decrease pills'}
                  className="w-10 h-10 rounded-xl bg-[#F7F7F5] text-[#191645] flex items-center justify-center cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-6 text-center text-base font-bold text-[#191645] tabular-nums">
                  {pillsPerDose}
                </span>
                <button
                  type="button"
                  onClick={() => setPillsPerDose((p) => Math.min(4, p + 1))}
                  aria-label={lang === 'ar' ? 'زيادة الحبوب' : 'Increase pills'}
                  className="w-10 h-10 rounded-xl bg-[#191645] text-[#43C6AC] flex items-center justify-center cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-bold text-[#191645]">
              {lang === 'ar' ? 'توقيت الأكل (قبل أم بعد الطعام؟)' : 'Before or after eating?'}
            </p>
            <div className="grid grid-cols-2 gap-2">
              {mealOptions.map((opt) => {
                const meta = getMealMeta(opt, lang);
                const selected = mealRelation === opt;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setMealRelation(opt)}
                    className={`min-h-[54px] rounded-2xl p-2.5 text-start transition-all cursor-pointer ${
                      selected
                        ? 'bg-[#E8F8F4] ring-2 ring-[#43C6AC]'
                        : 'bg-white'
                    }`}
                  >
                    <p className="text-xs font-bold text-[#191645]">{meta.label}</p>
                    <p className="text-[10px] text-[#888888] mt-0.5 leading-snug">{meta.hint}</p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl bg-white p-3.5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-bold text-[#191645]">
                {lang === 'ar' ? 'مدة العلاج (كم يوم؟)' : 'For how many days?'}
              </p>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setTotalDays((d) => Math.max(1, d - 1))}
                  aria-label="Decrease days"
                  className="w-8 h-8 rounded-lg bg-[#F7F7F5] flex items-center justify-center text-[#191645] cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="min-w-[54px] text-center text-xs font-bold text-[#191645] tabular-nums">
                  {totalDays} {lang === 'ar' ? 'يوم' : 'days'}
                </span>
                <button
                  type="button"
                  onClick={() => setTotalDays((d) => Math.min(90, d + 1))}
                  aria-label="Increase days"
                  className="w-8 h-8 rounded-lg bg-[#F7F7F5] flex items-center justify-center text-[#191645] cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-6 gap-1.5">
              {quickDays.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setTotalDays(d)}
                  className={`min-h-[36px] rounded-xl text-xs font-bold tabular-nums transition-colors cursor-pointer ${
                    totalDays === d
                      ? 'bg-[#191645] text-white'
                      : 'bg-[#F7F7F5] text-[#191645]'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-bold text-[#191645]">
              {lang === 'ar' ? 'وقت التذكير' : 'Reminder Time'}
            </p>
            <div className="grid grid-cols-4 gap-1.5">
              {quickTimes.map((slot) => (
                <button
                  key={slot}
                  type="button"
                  onClick={() => setTime(slot)}
                  className={`min-h-[38px] rounded-xl text-[11px] font-bold tabular-nums transition-colors cursor-pointer ${
                    time === slot
                      ? 'bg-[#191645] text-white'
                      : 'bg-white text-[#191645]'
                  }`}
                >
                  {slot}
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={!name.trim()}
            className="w-full min-h-[46px] rounded-xl bg-[#191645] hover:bg-[#26225E] disabled:bg-[#EEEEEA] disabled:text-[#888888] text-white text-sm font-bold transition-colors cursor-pointer disabled:cursor-not-allowed"
          >
            {lang === 'ar' ? 'حفظ منبه الدواء' : 'Save Medicine Reminder'}
          </button>
        </form>

        {reminders.length > 0 && (
          <div className="space-y-3">
            <p className="text-xs font-bold text-[#191645]">
              {lang === 'ar'
                ? `أدويتك المجدولة (${reminders.length})`
                : `Your Scheduled Medicines (${reminders.length})`}
            </p>
            {reminders.map((rem) => (
              <VisualReminderCard
                key={rem.id}
                reminder={rem}
                lang={lang}
                onToggle={onToggle}
                onDelete={onDelete}
              />
            ))}
          </div>
        )}
      </div>
    </BottomSheet>
  );
}

/* ==================== ARTICLE READER SHEET ==================== */
interface ArticleReaderSheetProps {
  article: Article | null;
  onClose: () => void;
  lang: Language;
  products: Product[];
  onAddProduct: (p: Product) => void;
}

export function ArticleReaderSheet({
  article,
  onClose,
  lang,
  products,
  onAddProduct,
}: ArticleReaderSheetProps) {
  const related = article
    ? products.filter((p) => article.relatedProductIds.includes(p.id))
    : [];

  return (
    <BottomSheet
      open={Boolean(article)}
      onClose={onClose}
      title={article ? article.category[lang] : ''}
      subtitle={article ? `${article.date[lang]} · ${article.readTime[lang]}` : ''}
    >
      {article && (
        <div className="space-y-4">
          {article.image && (
            <div className="aspect-[16/10] w-full rounded-2xl overflow-hidden bg-[#F7F7F5]">
              <img
                src={article.image}
                alt={article.title[lang]}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          )}

          <div>
            <h3 className="text-lg sm:text-xl font-bold text-[#191645] leading-snug">
              {article.title[lang]}
            </h3>
            <p className="mt-1 text-xs font-semibold text-[#148C76]">{article.author[lang]}</p>
          </div>

          <div className="space-y-3 text-sm text-[#191645]/80 leading-relaxed">
            {article.content.map((para, idx) => (
              <p key={idx}>{para[lang]}</p>
            ))}
          </div>

          {related.length > 0 && (
            <div className="pt-4 border-t border-[#F0F0EC] space-y-2.5">
              <p className="text-xs font-bold text-[#191645]">
                {lang === 'ar' ? 'منتجات موصى بها في المقال' : 'Recommended in this article'}
              </p>
              {related.map((prod) => (
                <div
                  key={prod.id}
                  className="rounded-2xl bg-[#F7F7F5] p-3 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#191645] truncate">{prod.name[lang]}</p>
                    <p className="text-xs text-[#148C76] font-bold tabular-nums">
                      {prod.price} {lang === 'ar' ? 'ج.م.' : 'EGP'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onAddProduct(prod)}
                    className="min-h-[38px] px-3.5 rounded-xl bg-[#191645] text-white text-xs font-bold hover:bg-[#26225E] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {lang === 'ar' ? 'أضف للسلة' : 'Add to Cart'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </BottomSheet>
  );
}

/* ==================== HOW POINTS WORK SHEET ("إزاي بتتحسب؟") ==================== */
interface HowPointsSheetProps {
  open: boolean;
  onClose: () => void;
  lang: Language;
}

export function HowPointsWorkSheet({ open, onClose, lang }: HowPointsSheetProps) {
  const rules =
    lang === 'ar'
      ? [
          {
            title: '10 ج.م. مشتريات = 1 نقطة',
            desc: 'تكسب نقطة تلقائياً مقابل كل 10 جنيهات تنفقها على الأدوية أو مستحضرات العناية.',
          },
          {
            title: '100 نقطة = 10 ج.م. خصم فوري',
            desc: 'تقدر تستخدم نقاطك مباشرة داخل سلة التطبيق أو تقول للفرع وانت بتدفع.',
          },
          {
            title: 'مكافآت وكوبونات فورية',
            desc: 'استبدل نقاطك مباشرة داخل صفحة برنامج الولاء «نقاطي» بخصومات وكوبونات جاهزة.',
          },
        ]
      : [
          {
            title: '10 EGP Spent = 1 Point',
            desc: 'Earn 1 loyalty point automatically for every 10 EGP spent online or in-branch.',
          },
          {
            title: '100 Points = 10 EGP Instant Discount',
            desc: 'Redeem points directly in your cart checkout or mention your number at the counter.',
          },
          {
            title: 'Instant Loyalty Rewards',
            desc: 'Redeem your balance anytime inside the Loyalty Program for instant vouchers and discounts.',
          },
        ];

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title={lang === 'ar' ? 'إزاي نقاطي بتتحسب؟' : 'How Are Points Calculated?'}
      subtitle={lang === 'ar' ? 'نظام واضح ومباشر بدون شروط معقدة' : 'Simple, transparent rewards'}
    >
      <div className="space-y-3">
        {rules.map((r, i) => (
          <div key={r.title} className="rounded-2xl bg-[#F7F7F5] p-4 flex items-start gap-3">
            <span className="w-8 h-8 rounded-xl bg-[#191645] text-[#43C6AC] text-xs font-bold flex items-center justify-center shrink-0 tabular-nums">
              0{i + 1}
            </span>
            <div>
              <p className="text-sm font-bold text-[#191645]">{r.title}</p>
              <p className="mt-1 text-xs text-[#888888] leading-relaxed">{r.desc}</p>
            </div>
          </div>
        ))}

        <div className="rounded-2xl bg-[#E8F8F4] p-4 flex items-center gap-3 text-xs text-[#191645] font-bold">
          <FileText className="w-5 h-5 text-[#43C6AC] shrink-0" />
          <span>
            {lang === 'ar'
              ? 'صلاحية النقاط ممتدة لمدة 12 شهراً من تاريخ آخر عملية شراء.'
              : 'Points remain active for 12 months from your most recent pharmacy purchase.'}
          </span>
        </div>
      </div>
    </BottomSheet>
  );
}
