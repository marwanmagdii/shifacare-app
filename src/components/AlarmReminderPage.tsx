import { useEffect, useState, type ChangeEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlarmClock,
  CalendarDays,
  Camera,
  Check,
  ChevronDown,
  ChevronUp,
  Plus,
  RotateCcw,
  Trash2,
  Utensils,
  X,
  Zap,
} from 'lucide-react';
import type { Language, MealRelation, MedicationReminder, Product } from '../types/pharmacy';
import { ASSETS } from '../data/pharmacyData';
import { getMealMeta, PillIconsVisual } from './MedicationReminderWidgets';

export interface NewAlarmPayload {
  name: string;
  hour: number;
  minute: number;
  period: 'AM' | 'PM';
  repeatDays: number[];
  pillsPerDose: number;
  totalDays: number;
  mealRelation: MealRelation;
  image?: string;
  productId?: string;
}

const DAY_LABELS = {
  ar: ['ح', 'ن', 'ث', 'ر', 'خ', 'ج', 'س'],
  en: ['S', 'M', 'T', 'W', 'T', 'F', 'S'],
};

interface QuickMedPreset {
  id: string;
  productId?: string;
  label: { ar: string; en: string };
  img: string;
  pills: number;
  days: number;
  meal: MealRelation;
  hour: number;
  minute: number;
  period: 'AM' | 'PM';
}

const QUICK_MED_PRESETS: QuickMedPreset[] = [
  {
    id: 'augmentin',
    label: { ar: 'أوجمنتين 1 جم', en: 'Augmentin 1g' },
    img: ASSETS.productPainRelief,
    pills: 1,
    days: 7,
    meal: 'after_meal',
    hour: 8,
    minute: 0,
    period: 'AM',
  },
  {
    id: 'panadol',
    productId: 'panadol-advance',
    label: { ar: 'بنادول إكسترا', en: 'Panadol Extra' },
    img: ASSETS.productPainRelief,
    pills: 2,
    days: 5,
    meal: 'after_meal',
    hour: 2,
    minute: 0,
    period: 'PM',
  },
  {
    id: 'vitaminc',
    productId: 'vitamin-c-1000',
    label: { ar: 'فيتامين سي 1000', en: 'Vitamin C 1000' },
    img: ASSETS.productVitaminC,
    pills: 1,
    days: 30,
    meal: 'with_meal',
    hour: 10,
    minute: 0,
    period: 'AM',
  },
  {
    id: 'omega3',
    productId: 'omega-3-plus',
    label: { ar: 'أوميجا 3 بلس', en: 'Omega-3 Plus' },
    img: ASSETS.heroWinterCare,
    pills: 1,
    days: 30,
    meal: 'after_meal',
    hour: 9,
    minute: 0,
    period: 'PM',
  },
  {
    id: 'omeprazole',
    label: { ar: 'أوميبرازول 20', en: 'Omeprazole 20' },
    img: ASSETS.productSunscreen,
    pills: 1,
    days: 14,
    meal: 'before_meal',
    hour: 7,
    minute: 30,
    period: 'AM',
  },
  {
    id: 'zinc',
    label: { ar: 'زنك للمناعة', en: 'Zinc Immunity' },
    img: ASSETS.productVitaminC,
    pills: 1,
    days: 14,
    meal: 'after_meal',
    hour: 8,
    minute: 30,
    period: 'PM',
  },
];

const TIME_PRESETS: { hour: number; minute: number; period: 'AM' | 'PM'; labelAr: string; labelEn: string }[] = [
  { hour: 8, minute: 0, period: 'AM', labelAr: '08:00 ص', labelEn: '8:00 AM' },
  { hour: 2, minute: 0, period: 'PM', labelAr: '02:00 م', labelEn: '2:00 PM' },
  { hour: 8, minute: 0, period: 'PM', labelAr: '08:00 م', labelEn: '8:00 PM' },
  { hour: 10, minute: 0, period: 'PM', labelAr: '10:00 م', labelEn: '10:00 PM' },
];

function toMinutes24(hour: number, minute: number, period: 'AM' | 'PM') {
  let h = hour % 12;
  if (period === 'PM') h += 12;
  return h * 60 + minute;
}

function getNextAlarmCountdown(reminders: MedicationReminder[], now: Date) {
  const active = reminders.filter((r) => r.enabled);
  if (active.length === 0) return null;

  const currentMins = now.getHours() * 60 + now.getMinutes();
  let bestDiff = Infinity;
  let bestReminder: MedicationReminder | null = null;

  for (const rem of active) {
    const targetMins = toMinutes24(rem.hour, rem.minute, rem.period);
    let diff = targetMins - currentMins;
    if (diff <= 0) diff += 24 * 60;
    if (diff < bestDiff) {
      bestDiff = diff;
      bestReminder = rem;
    }
  }

  return bestReminder
    ? {
        reminder: bestReminder,
        hours: Math.floor(bestDiff / 60),
        minutes: bestDiff % 60,
      }
    : null;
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

/* ==================== SAMSUNG-STYLE MINT TOGGLE SWITCH (#43C6AC) ==================== */
function SamsungAlarmToggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={(e) => {
        e.stopPropagation();
        onChange();
      }}
      dir="ltr"
      className={`relative w-[50px] h-[28px] rounded-full p-[3px] transition-colors duration-200 flex items-center shrink-0 cursor-pointer ${
        checked ? 'bg-[#43C6AC]' : 'bg-[#D5D5CE]'
      }`}
    >
      <motion.span
        layout
        transition={{ type: 'spring', stiffness: 520, damping: 32 }}
        className={`block w-[22px] h-[22px] rounded-full bg-white shadow-xs ${
          checked ? 'ms-auto' : 'me-auto'
        }`}
      />
    </button>
  );
}

/* ==================== 30% DEEP NAVY CONCENTRIC DOSE RINGS CARD ==================== */
function DoseRingsCard({
  reminders,
  lang,
}: {
  reminders: MedicationReminder[];
  lang: Language;
}) {
  const total = Math.max(1, reminders.length);
  const takenCount = reminders.filter((r) => r.taken).length;
  const activeCount = reminders.filter((r) => r.enabled).length;
  const totalCourseDays = reminders.reduce((s, r) => s + r.totalDays, 0);
  const doneCourseDays = reminders.reduce((s, r) => s + r.completedDays, 0);

  const takenPct = reminders.length === 0 ? 0 : takenCount / total;
  const activePct = reminders.length === 0 ? 0 : activeCount / total;
  const coursePct = totalCourseDays === 0 ? 0 : doneCourseDays / totalCourseDays;

  const rings = [
    { r: 34, val: takenPct, stroke: '#43C6AC' },
    { r: 24, val: activePct, stroke: '#FFFFFF' },
    { r: 14, val: coursePct, stroke: '#8E8BB5' },
  ];

  return (
    <div className="bento-navy-card p-4 flex flex-col justify-between">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-bold text-white/80">
          {lang === 'ar' ? 'التزام اليوم' : 'Today'}
        </span>
        <span className="text-xs font-bold text-[#43C6AC] tabular-nums">
          {Math.round(takenPct * 100)}%
        </span>
      </div>

      <div className="my-2 flex items-center justify-center">
        <svg viewBox="0 0 88 88" className="w-[84px] h-[84px] -rotate-90">
          {rings.map((ring, idx) => {
            const c = 2 * Math.PI * ring.r;
            const targetOffset = c * (1 - Math.max(0.06, ring.val));
            return (
              <g key={idx}>
                <circle
                  cx="44"
                  cy="44"
                  r={ring.r}
                  fill="none"
                  stroke="rgba(255,255,255,0.12)"
                  strokeWidth="6"
                />
                <motion.circle
                  cx="44"
                  cy="44"
                  r={ring.r}
                  fill="none"
                  stroke={ring.stroke}
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeDasharray={c}
                  initial={{ strokeDashoffset: c }}
                  animate={{ strokeDashoffset: targetOffset }}
                  transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: idx * 0.08 }}
                />
              </g>
            );
          })}
        </svg>
      </div>

      <div className="flex items-center justify-between text-[11px] text-white/75 tabular-nums">
        <span>
          {takenCount}/{reminders.length} {lang === 'ar' ? 'جرعات' : 'taken'}
        </span>
        <span className="text-[#43C6AC] font-bold">
          {activeCount} {lang === 'ar' ? 'مفعّل' : 'on'}
        </span>
      </div>
    </div>
  );
}

/* ==================== 60% WHITE NEXT-DOSE BENTO CARD ==================== */
function NextAlarmCard({
  next,
  lang,
  onOpenAdd,
}: {
  next: ReturnType<typeof getNextAlarmCountdown>;
  lang: Language;
  onOpenAdd: () => void;
}) {
  if (!next) {
    return (
      <button
        type="button"
        onClick={onOpenAdd}
        className="bento-card p-4 flex flex-col justify-between text-start active:scale-[0.98] transition-transform cursor-pointer"
      >
        <div className="flex items-center justify-between w-full">
          <span className="text-xs font-bold text-[#888888]">
            {lang === 'ar' ? 'الجرعة القادمة' : 'Next Dose'}
          </span>
          <div className="w-7 h-7 rounded-xl bg-[#E8F8F4] text-[#43C6AC] flex items-center justify-center">
            <Plus className="w-4 h-4" />
          </div>
        </div>
        <p className="text-sm font-bold text-[#191645] mt-2">
          {lang === 'ar' ? 'لا يوجد منبه مفعّل' : 'No active alarm'}
        </p>
        <p className="text-xs font-bold text-[#148C76] mt-1">
          {lang === 'ar' ? 'اضغط للإضافة' : 'Tap to add'}
        </p>
      </button>
    );
  }

  const { reminder } = next;
  const meal = getMealMeta(reminder.mealRelation, lang);
  const hh = String(reminder.hour).padStart(2, '0');
  const mm = String(reminder.minute).padStart(2, '0');
  const periodLabel =
    lang === 'ar' ? (reminder.period === 'AM' ? 'ص' : 'م') : reminder.period;

  return (
    <div className="bento-card p-4 flex flex-col justify-between">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-bold text-[#888888]">
          {lang === 'ar' ? 'الجرعة القادمة' : 'Next Dose'}
        </span>
        <div className="w-8 h-8 rounded-xl bg-[#E8F8F4] overflow-hidden flex items-center justify-center shrink-0">
          {reminder.image ? (
            <img
              src={reminder.image}
              alt={reminder.medicineName[lang]}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          ) : (
            <AlarmClock className="w-4 h-4 text-[#43C6AC]" />
          )}
        </div>
      </div>

      <div className="mt-2">
        <div className="flex items-baseline gap-1 text-[#191645] tabular-nums">
          <span className="text-2xl font-bold leading-none">
            {hh}:{mm}
          </span>
          <span className="text-xs font-bold text-[#148C76]">{periodLabel}</span>
        </div>
        <p className="mt-1.5 text-xs font-bold text-[#191645] truncate">
          {reminder.medicineName[lang]}
        </p>
      </div>

      <div className="mt-2 text-[11px] text-[#888888] flex items-center gap-1.5 tabular-nums">
        <span className="text-[#148C76] font-bold">
          {reminder.pillsPerDose} {lang === 'ar' ? 'حبة' : 'pill'}
        </span>
        <span aria-hidden="true">·</span>
        <span className="truncate">{meal.short}</span>
      </div>
    </div>
  );
}

/* ==================== BENTO WEEK STRIP ==================== */
function WeekStrip({
  selectedDay,
  onSelectDay,
  lang,
}: {
  selectedDay: number;
  onSelectDay: (dayIndex: number) => void;
  lang: Language;
}) {
  const labels = DAY_LABELS[lang];
  const today = new Date();
  const currentDow = today.getDay();

  return (
    <div className="bento-tray p-2">
      <div className="bento-card p-1.5">
        <div className="grid grid-cols-7 gap-1">
          {labels.map((lbl, idx) => {
            const active = idx === selectedDay;
            const dateOffset = idx - currentDow;
            const d = new Date(today);
            d.setDate(today.getDate() + dateOffset);
            const dayNum = d.getDate();

            return (
              <button
                key={idx}
                type="button"
                onClick={() => onSelectDay(idx)}
                className={`py-2 rounded-2xl flex flex-col items-center justify-center gap-0.5 active:scale-95 transition-all cursor-pointer ${
                  active
                    ? 'bg-[#191645] text-white'
                    : 'bg-transparent text-[#191645] hover:bg-[#F7F7F5]'
                }`}
              >
                <span className={`text-[10px] font-bold ${active ? 'text-[#43C6AC]' : 'text-[#888888]'}`}>
                  {lbl}
                </span>
                <span className="text-xs font-bold tabular-nums">{dayNum}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ==================== 1-CLICK ADD ALARM MODAL (Opened ONLY on `+`) ==================== */
interface AddAlarmModalProps {
  open: boolean;
  onClose: () => void;
  lang: Language;
  onSave: (payload: NewAlarmPayload) => void;
}

export function AddAlarmModal({ open, onClose, lang, onSave }: AddAlarmModalProps) {
  const [hour, setHour] = useState(8);
  const [minute, setMinute] = useState(0);
  const [period, setPeriod] = useState<'AM' | 'PM'>('AM');
  const [repeatDays, setRepeatDays] = useState<number[]>([0, 1, 2, 3, 4, 5, 6]);
  const [name, setName] = useState('');
  const [pillsPerDose, setPillsPerDose] = useState(1);
  const [totalDays, setTotalDays] = useState(7);
  const [mealRelation, setMealRelation] = useState<MealRelation>('after_meal');
  const [image, setImage] = useState<string | undefined>(undefined);

  const dayLabels = DAY_LABELS[lang];
  const quickDays = [3, 5, 7, 10, 14, 30];
  const mealOptions: MealRelation[] = ['before_meal', 'after_meal', 'with_meal', 'anytime'];

  const toggleDay = (idx: number) => {
    setRepeatDays((prev) =>
      prev.includes(idx)
        ? prev.length > 1
          ? prev.filter((d) => d !== idx)
          : prev
        : [...prev, idx].sort()
    );
  };

  const stepHour = (delta: number) => {
    setHour((h) => {
      const next = h + delta;
      if (next > 12) return 1;
      if (next < 1) return 12;
      return next;
    });
  };

  const stepMinute = (delta: number) => {
    setMinute((m) => (m + delta + 60) % 60);
  };

  const handlePhotoChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    compressImageToDataUrl(file, (url) => setImage(url));
  };

  const handleSelectPreset = (preset: QuickMedPreset) => {
    setName(preset.label[lang]);
    setImage(preset.img);
    setPillsPerDose(preset.pills);
    setTotalDays(preset.days);
    setMealRelation(preset.meal);
    setHour(preset.hour);
    setMinute(preset.minute);
    setPeriod(preset.period);
  };

  const handleInstantAddPreset = (preset: QuickMedPreset) => {
    onSave({
      name: preset.label[lang],
      hour: preset.hour,
      minute: preset.minute,
      period: preset.period,
      repeatDays: [0, 1, 2, 3, 4, 5, 6],
      pillsPerDose: preset.pills,
      totalDays: preset.days,
      mealRelation: preset.meal,
      image: preset.img,
      productId: preset.productId,
    });
    onClose();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSave({
      name: name.trim(),
      hour,
      minute,
      period,
      repeatDays,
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
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 24 }}
          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0 z-50 bg-[#F7F7F5] flex flex-col overflow-hidden"
          role="dialog"
          aria-modal="true"
          aria-label={lang === 'ar' ? 'إضافة منبه دواء جديد' : 'Add Medicine Alarm'}
        >
          {/* Bento Modal Top Bar */}
          <div className="shrink-0 h-14 px-4 bg-[#F7F7F5]/95 backdrop-blur-md border-b border-black/5 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[38px] px-2 text-xs font-bold text-[#888888] hover:text-[#191645] inline-flex items-center gap-1 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
              <span>{lang === 'ar' ? 'إلغاء' : 'Cancel'}</span>
            </button>

            <h2 className="text-sm font-bold text-[#191645]">
              {lang === 'ar' ? 'منبه دواء جديد' : 'New Alarm'}
            </h2>

            <button
              type="button"
              disabled={!name.trim()}
              onClick={handleSubmit}
              className="min-h-[34px] px-4 rounded-xl bg-[#191645] disabled:bg-[#EEEEEA] disabled:text-[#888888] text-white text-xs font-bold active:scale-95 transition-all cursor-pointer disabled:cursor-not-allowed"
            >
              {lang === 'ar' ? 'حفظ' : 'Save'}
            </button>
          </div>

          <form
            onSubmit={handleSubmit}
            className="flex-1 overflow-y-auto no-scrollbar p-4 space-y-3.5"
          >
            {/* 1. JUST-CLICK Medicine Grid inside Bento Tray */}
            <div className="bento-tray p-2.5">
              <div className="bento-card p-3.5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#191645] inline-flex items-center gap-1.5">
                    <Zap className="w-4 h-4 text-[#43C6AC]" />
                    <span>{lang === 'ar' ? 'اختيار سريع بضغطة واحدة' : '1-Click Medicine Picker'}</span>
                  </span>
                  <span className="text-[11px] font-bold text-[#148C76]">
                    {lang === 'ar' ? '+ للحفظ فوراً' : '+ instant save'}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {QUICK_MED_PRESETS.map((preset) => {
                    const selected = name === preset.label[lang];
                    return (
                      <div
                        key={preset.id}
                        className={`rounded-2xl p-2 flex items-center justify-between gap-2 transition-all ${
                          selected
                            ? 'bg-[#E8F8F4] ring-2 ring-[#43C6AC]'
                            : 'bg-[#F7F7F5]'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => handleSelectPreset(preset)}
                          className="flex items-center gap-2 min-w-0 flex-1 text-start cursor-pointer"
                        >
                          <img
                            src={preset.img}
                            alt={preset.label[lang]}
                            referrerPolicy="no-referrer"
                            className="w-9 h-9 rounded-xl object-cover shrink-0 bg-white"
                          />
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-[#191645] truncate">
                              {preset.label[lang]}
                            </p>
                            <p className="text-[10px] text-[#888888] tabular-nums truncate">
                              {preset.pills} {lang === 'ar' ? 'حبة' : 'pill'} · {preset.days}
                              {lang === 'ar' ? 'ي' : 'd'}
                            </p>
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleInstantAddPreset(preset)}
                          aria-label={
                            lang === 'ar'
                              ? `إضافة ${preset.label.ar} فوراً`
                              : `Instant add ${preset.label.en}`
                          }
                          className="w-7 h-7 rounded-xl bg-[#191645] text-[#43C6AC] flex items-center justify-center shrink-0 active:scale-95 transition-transform cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>

                {/* Optional custom name + photo upload */}
                <div className="flex items-center gap-2 pt-1">
                  <label className="w-11 h-11 rounded-2xl bg-[#E8F8F4] overflow-hidden flex items-center justify-center shrink-0 cursor-pointer">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoChange}
                      className="sr-only"
                    />
                    {image ? (
                      <img
                        src={image}
                        alt={lang === 'ar' ? 'صورة الدواء' : 'Medicine photo'}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Camera className="w-4 h-4 text-[#43C6AC]" />
                    )}
                  </label>

                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={
                      lang === 'ar'
                        ? 'أو اكتب اسم دواء آخر...'
                        : 'Or type custom medicine name...'
                    }
                    className="flex-1 h-[44px] px-3.5 rounded-2xl bg-[#F7F7F5] text-xs font-medium text-[#191645] placeholder:text-[#888888] focus:outline-none focus:ring-2 focus:ring-[#43C6AC]"
                  />
                </div>
              </div>
            </div>

            {/* 2. 30% Deep Navy Samsung-Style Time Picker */}
            <div className="bento-navy-card p-5 space-y-4">
              <div className="flex items-center justify-center gap-3" dir="ltr">
                <div className="flex flex-col items-center">
                  <button
                    type="button"
                    onClick={() => stepHour(1)}
                    aria-label="Increase hour"
                    className="w-11 h-8 rounded-xl bg-white/10 hover:bg-white/15 flex items-center justify-center text-[#43C6AC] active:scale-95 transition-transform cursor-pointer"
                  >
                    <ChevronUp className="w-5 h-5" />
                  </button>
                  <span className="my-1 text-4xl font-bold leading-none tabular-nums text-white w-16 text-center">
                    {String(hour).padStart(2, '0')}
                  </span>
                  <button
                    type="button"
                    onClick={() => stepHour(-1)}
                    aria-label="Decrease hour"
                    className="w-11 h-8 rounded-xl bg-white/10 hover:bg-white/15 flex items-center justify-center text-[#43C6AC] active:scale-95 transition-transform cursor-pointer"
                  >
                    <ChevronDown className="w-5 h-5" />
                  </button>
                </div>

                <span className="text-3xl font-bold text-[#43C6AC] leading-none pb-1">:</span>

                <div className="flex flex-col items-center">
                  <button
                    type="button"
                    onClick={() => stepMinute(5)}
                    aria-label="Increase minute"
                    className="w-11 h-8 rounded-xl bg-white/10 hover:bg-white/15 flex items-center justify-center text-[#43C6AC] active:scale-95 transition-transform cursor-pointer"
                  >
                    <ChevronUp className="w-5 h-5" />
                  </button>
                  <span className="my-1 text-4xl font-bold leading-none tabular-nums text-white w-16 text-center">
                    {String(minute).padStart(2, '0')}
                  </span>
                  <button
                    type="button"
                    onClick={() => stepMinute(-5)}
                    aria-label="Decrease minute"
                    className="w-11 h-8 rounded-xl bg-white/10 hover:bg-white/15 flex items-center justify-center text-[#43C6AC] active:scale-95 transition-transform cursor-pointer"
                  >
                    <ChevronDown className="w-5 h-5" />
                  </button>
                </div>

                <div className="flex flex-col gap-1.5 ms-1">
                  {(['AM', 'PM'] as const).map((p) => {
                    const active = period === p;
                    return (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setPeriod(p)}
                        className={`min-w-[50px] min-h-[36px] px-3 rounded-xl text-xs font-bold active:scale-95 transition-all cursor-pointer ${
                          active
                            ? 'bg-[#43C6AC] text-[#191645]'
                            : 'bg-white/10 text-white/75'
                        }`}
                      >
                        {lang === 'ar' ? (p === 'AM' ? 'ص' : 'م') : p}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 1-Click Time Presets */}
              <div className="grid grid-cols-4 gap-1.5 pt-3 border-t border-white/10">
                {TIME_PRESETS.map((tp) => {
                  const active =
                    hour === tp.hour && minute === tp.minute && period === tp.period;
                  return (
                    <button
                      key={tp.labelEn}
                      type="button"
                      onClick={() => {
                        setHour(tp.hour);
                        setMinute(tp.minute);
                        setPeriod(tp.period);
                      }}
                      className={`min-h-[34px] rounded-xl text-[11px] font-bold tabular-nums active:scale-95 transition-all cursor-pointer ${
                        active
                          ? 'bg-[#43C6AC] text-[#191645]'
                          : 'bg-white/10 text-white/80'
                      }`}
                    >
                      {lang === 'ar' ? tp.labelAr : tp.labelEn}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3. Repeat Days */}
            <div className="bento-tray p-2.5">
              <div className="bento-card p-3.5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#191645]">
                    {lang === 'ar' ? 'تكرار الأيام' : 'Repeat Days'}
                  </span>
                  <span className="text-xs font-bold text-[#148C76]">
                    {repeatDays.length === 7
                      ? lang === 'ar'
                        ? 'كل يوم'
                        : 'Every day'
                      : lang === 'ar'
                        ? `${repeatDays.length} أيام`
                        : `${repeatDays.length} days`}
                  </span>
                </div>

                <div className="grid grid-cols-7 gap-1.5">
                  {dayLabels.map((lbl, idx) => {
                    const active = repeatDays.includes(idx);
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => toggleDay(idx)}
                        className={`h-10 rounded-2xl text-xs font-bold active:scale-95 transition-all cursor-pointer ${
                          active
                            ? 'bg-[#191645] text-[#43C6AC]'
                            : 'bg-[#F7F7F5] text-[#888888]'
                        }`}
                      >
                        {lbl}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* 4. 1-Click Pills, Days & Meal Timing */}
            <div className="bento-tray p-2.5">
              <div className="bento-card p-3.5 space-y-4">
                {/* Pills */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#191645]">
                      {lang === 'ar' ? 'عدد الحبوب في الجرعة' : 'Pills per Dose'}
                    </span>
                    <PillIconsVisual count={pillsPerDose} />
                  </div>
                  <div className="grid grid-cols-4 gap-2">
                    {[1, 2, 3, 4].map((num) => {
                      const active = pillsPerDose === num;
                      return (
                        <button
                          key={num}
                          type="button"
                          onClick={() => setPillsPerDose(num)}
                          className={`min-h-[38px] rounded-xl text-xs font-bold tabular-nums active:scale-95 transition-all cursor-pointer ${
                            active
                              ? 'bg-[#191645] text-white'
                              : 'bg-[#F7F7F5] text-[#191645]'
                          }`}
                        >
                          {num} {lang === 'ar' ? 'حبة' : num === 1 ? 'pill' : 'pills'}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Days */}
                <div className="pt-3 border-t border-[#F0F0EC] space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#191645] inline-flex items-center gap-1.5">
                      <CalendarDays className="w-4 h-4 text-[#43C6AC]" />
                      <span>{lang === 'ar' ? 'مدة العلاج' : 'Treatment Days'}</span>
                    </span>
                    <span className="text-xs font-bold text-[#148C76] tabular-nums">
                      {totalDays} {lang === 'ar' ? 'أيام' : 'days'}
                    </span>
                  </div>
                  <div className="grid grid-cols-6 gap-1.5">
                    {quickDays.map((d) => {
                      const active = totalDays === d;
                      return (
                        <button
                          key={d}
                          type="button"
                          onClick={() => setTotalDays(d)}
                          className={`min-h-[36px] rounded-xl text-xs font-bold tabular-nums active:scale-95 transition-all cursor-pointer ${
                            active
                              ? 'bg-[#191645] text-white'
                              : 'bg-[#F7F7F5] text-[#191645]'
                          }`}
                        >
                          {d}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Meal Timing */}
                <div className="pt-3 border-t border-[#F0F0EC] space-y-2">
                  <p className="text-xs font-bold text-[#191645] inline-flex items-center gap-1.5">
                    <Utensils className="w-4 h-4 text-[#43C6AC]" />
                    <span>{lang === 'ar' ? 'قبل أم بعد الأكل؟' : 'Before or After Eating?'}</span>
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {mealOptions.map((opt) => {
                      const meta = getMealMeta(opt, lang);
                      const active = mealRelation === opt;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setMealRelation(opt)}
                          className={`min-h-[48px] rounded-2xl p-2.5 text-start active:scale-95 transition-all cursor-pointer ${
                            active
                              ? 'bg-[#E8F8F4] ring-2 ring-[#43C6AC]'
                              : 'bg-[#F7F7F5]'
                          }`}
                        >
                          <p className="text-xs font-bold text-[#191645] flex items-center justify-between gap-1">
                            <span>{meta.label}</span>
                            {active && <Check className="w-3.5 h-3.5 text-[#148C76] shrink-0" />}
                          </p>
                          <p className="text-[11px] text-[#888888] mt-0.5">{meta.hint}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={!name.trim()}
              className="w-full min-h-[48px] rounded-2xl bg-[#191645] hover:bg-[#26225E] disabled:bg-[#EEEEEA] disabled:text-[#888888] text-white text-sm font-bold flex items-center justify-center gap-2 active:scale-[0.98] transition-all cursor-pointer disabled:cursor-not-allowed"
            >
              <Check className="w-4 h-4 text-[#43C6AC]" />
              <span>{lang === 'ar' ? 'حفظ منبه الدواء' : 'Save Medicine Alarm'}</span>
            </button>
          </form>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ==================== FULL SAMSUNG-STYLE BENTO ALARM PAGE ==================== */
interface AlarmReminderPageProps {
  reminders: MedicationReminder[];
  products?: Product[];
  lang: Language;
  onToggleEnabled: (id: string) => void;
  onToggleTaken: (id: string) => void;
  onDelete: (id: string) => void;
  onOpenAdd: () => void;
  onReorder?: (reminder: MedicationReminder) => void;
}

function findMatchedProduct(reminder: MedicationReminder, products: Product[]): Product | undefined {
  if (reminder.productId) {
    const direct = products.find((p) => p.id === reminder.productId);
    if (direct) return direct;
  }
  const q = `${reminder.medicineName.ar} ${reminder.medicineName.en}`.toLowerCase();
  return products.find((p) => {
    const arFirst = p.name.ar.split(' ')[0].toLowerCase();
    const enFirst = p.name.en.split(' ')[0].toLowerCase();
    return (arFirst.length >= 3 && q.includes(arFirst)) || (enFirst.length >= 3 && q.includes(enFirst));
  });
}

export function AlarmReminderPage({
  reminders,
  products = [],
  lang,
  onToggleEnabled,
  onToggleTaken,
  onDelete,
  onOpenAdd,
  onReorder,
}: AlarmReminderPageProps) {
  const isRtl = lang === 'ar';
  const [selectedDay, setSelectedDay] = useState<number>(() => new Date().getDay());
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 30000);
    return () => window.clearInterval(id);
  }, []);

  const nextAlarm = getNextAlarmCountdown(reminders, now);
  const dayLabels = DAY_LABELS[lang];

  const dayReminders = reminders.filter(
    (r) => !r.repeatDays || r.repeatDays.length === 0 || r.repeatDays.includes(selectedDay)
  );

  return (
    <div className="space-y-3.5">
      {/* Samsung-Style Countdown Header + 1-Click `+` Button */}
      <div className="bento-tray p-2.5">
        <div className="bento-card p-4 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-bold text-[#148C76]">
              {lang === 'ar' ? 'منبه الأدوية' : 'Medicine Alarms'}
            </p>
            <h1 className="mt-0.5 text-lg font-bold text-[#191645] leading-snug">
              {nextAlarm
                ? lang === 'ar'
                  ? `المنبه القادم بعد ${nextAlarm.hours} س و ${nextAlarm.minutes} د`
                  : `Alarm in ${nextAlarm.hours}h ${nextAlarm.minutes}m`
                : lang === 'ar'
                  ? 'لا توجد منبهات مفعّلة'
                  : 'All alarms are off'}
            </h1>
          </div>

          <button
            type="button"
            onClick={onOpenAdd}
            aria-label={lang === 'ar' ? 'إضافة منبه دواء جديد' : 'Add new medicine alarm'}
            className="w-11 h-11 rounded-2xl bg-[#191645] hover:bg-[#26225E] text-[#43C6AC] flex items-center justify-center shrink-0 active:scale-95 transition-all cursor-pointer shadow-md shadow-[#191645]/15"
          >
            <Plus className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* 2-Column Bento Summary: Navy Dose Rings + White Next Dose Card */}
      <div className="grid grid-cols-2 gap-2.5 items-stretch">
        <DoseRingsCard reminders={reminders} lang={lang} />
        <NextAlarmCard next={nextAlarm} lang={lang} onOpenAdd={onOpenAdd} />
      </div>

      {/* Week Selector */}
      <WeekStrip selectedDay={selectedDay} onSelectDay={setSelectedDay} lang={lang} />

      {/* Scheduled Alarms Bento Tray */}
      <section className="bento-tray p-2.5 space-y-2.5">
        <div className="flex items-center justify-between px-1.5 pt-0.5">
          <span className="text-xs font-bold text-[#191645]">
            {lang === 'ar'
              ? `مواعيد الأدوية (${dayReminders.length})`
              : `Scheduled Alarms (${dayReminders.length})`}
          </span>
          <button
            type="button"
            onClick={onOpenAdd}
            className="text-xs font-bold text-[#148C76] hover:text-[#191645] inline-flex items-center gap-1 transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{lang === 'ar' ? 'إضافة منبه' : 'Add Alarm'}</span>
          </button>
        </div>

        {dayReminders.length === 0 ? (
          <div className="bento-card p-6 text-center space-y-2.5">
            <p className="text-sm font-bold text-[#191645]">
              {lang === 'ar' ? 'لا توجد منبهات لهذا اليوم' : 'No alarms scheduled for this day'}
            </p>
            <button
              type="button"
              onClick={onOpenAdd}
              className="min-h-[40px] px-5 rounded-xl bg-[#191645] text-white text-xs font-bold inline-flex items-center gap-1.5 active:scale-95 transition-transform cursor-pointer"
            >
              <Plus className="w-4 h-4 text-[#43C6AC]" />
              <span>{lang === 'ar' ? 'إضافة أول منبه' : 'Add First Alarm'}</span>
            </button>
          </div>
        ) : (
          <div className="space-y-2.5">
            {dayReminders.map((rem) => {
              const meal = getMealMeta(rem.mealRelation, lang);
              const hh = String(rem.hour).padStart(2, '0');
              const mm = String(rem.minute).padStart(2, '0');
              const periodLabel =
                lang === 'ar' ? (rem.period === 'AM' ? 'ص' : 'م') : rem.period;
              const progressPct = Math.min(
                100,
                Math.round((rem.completedDays / Math.max(1, rem.totalDays)) * 100)
              );
              const daysLeft = Math.max(0, rem.totalDays - rem.completedDays);

              return (
                <motion.article
                  key={rem.id}
                  layout
                  animate={{ opacity: rem.enabled ? 1 : 0.6 }}
                  className="bento-card p-4 space-y-3"
                >
                  {/* Top Row: Time + Repeat Days + Samsung Mint Switch */}
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-baseline gap-1.5 tabular-nums">
                        <span
                          className={`text-3xl font-bold leading-none ${
                            rem.enabled ? 'text-[#191645]' : 'text-[#888888]'
                          }`}
                        >
                          {hh}:{mm}
                        </span>
                        <span
                          className={`text-xs font-bold ${
                            rem.enabled ? 'text-[#148C76]' : 'text-[#888888]'
                          }`}
                        >
                          {periodLabel}
                        </span>
                      </div>

                      <div className="mt-1.5 flex items-center gap-1.5">
                        {dayLabels.map((dl, dIdx) => {
                          const isRepeat = rem.repeatDays?.includes(dIdx);
                          return (
                            <span
                              key={dIdx}
                              className={`text-[11px] font-bold ${
                                isRepeat
                                  ? rem.enabled
                                    ? 'text-[#148C76]'
                                    : 'text-[#888888]'
                                  : 'text-[#D5D5CE]'
                              }`}
                            >
                              {dl}
                            </span>
                          );
                        })}
                      </div>
                    </div>

                    <SamsungAlarmToggle
                      checked={rem.enabled}
                      onChange={() => onToggleEnabled(rem.id)}
                      label={
                        lang === 'ar'
                          ? `تفعيل منبه ${rem.medicineName.ar}`
                          : `Toggle ${rem.medicineName.en} alarm`
                      }
                    />
                  </div>

                  {/* Medicine Identity Row: 1-Click to toggle Taken */}
                  <div className="pt-3 border-t border-[#F0F0EC] flex items-center justify-between gap-2.5">
                    <button
                      type="button"
                      onClick={() => onToggleTaken(rem.id)}
                      className="flex items-center gap-2.5 min-w-0 flex-1 text-start cursor-pointer"
                    >
                      <div className="w-12 h-12 rounded-2xl bg-[#F7F7F5] overflow-hidden flex items-center justify-center shrink-0">
                        {rem.image ? (
                          <img
                            src={rem.image}
                            alt={rem.medicineName[lang]}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <PillIconsVisual count={1} taken={rem.taken} />
                        )}
                      </div>

                      <div className="min-w-0">
                        <h3
                          className={`text-sm font-bold truncate ${
                            rem.taken ? 'line-through text-[#888888]' : 'text-[#191645]'
                          }`}
                        >
                          {rem.medicineName[lang]}
                        </h3>
                        <p className="text-[11px] text-[#888888] mt-0.5 tabular-nums">
                          {lang === 'ar'
                            ? `اليوم ${rem.completedDays} من ${rem.totalDays} · باقي ${daysLeft} يوم`
                            : `Day ${rem.completedDays} of ${rem.totalDays} · ${daysLeft}d left`}
                        </p>
                      </div>
                    </button>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => onDelete(rem.id)}
                        aria-label={lang === 'ar' ? 'حذف المنبه' : 'Delete alarm'}
                        className="w-8 h-8 rounded-xl text-[#888888] hover:text-[#191645] hover:bg-[#F7F7F5] flex items-center justify-center active:scale-95 transition-all cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => onToggleTaken(rem.id)}
                        aria-pressed={rem.taken}
                        className={`min-h-[34px] px-3 rounded-xl text-xs font-bold inline-flex items-center gap-1 active:scale-95 transition-all whitespace-nowrap cursor-pointer ${
                          rem.taken
                            ? 'bg-[#E8F8F4] text-[#148C76]'
                            : 'bg-[#191645] text-white'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5 text-[#43C6AC]" />
                        <span>
                          {rem.taken
                            ? lang === 'ar'
                              ? 'تمت'
                              : 'Taken'
                            : lang === 'ar'
                              ? 'أخذتها'
                              : 'Take'}
                        </span>
                      </button>
                    </div>
                  </div>

                  {/* 3-Cell Scannable Bento Strip */}
                  <div className="grid grid-cols-3 gap-2">
                    <div className="rounded-xl bg-[#F7F7F5] px-2.5 py-2 flex items-center gap-1.5">
                      <PillIconsVisual count={rem.pillsPerDose} taken={rem.taken} />
                      <span className="text-xs font-bold text-[#191645] tabular-nums">
                        ×{rem.pillsPerDose}
                      </span>
                    </div>

                    <div className="rounded-xl bg-[#F7F7F5] px-2.5 py-2 flex items-center gap-1.5">
                      <Utensils className="w-3.5 h-3.5 text-[#43C6AC] shrink-0" />
                      <span className="text-xs font-bold text-[#191645] truncate">
                        {meal.short}
                      </span>
                    </div>

                    <div className="rounded-xl bg-[#F7F7F5] px-2.5 py-2 flex items-center gap-1.5">
                      <CalendarDays className="w-3.5 h-3.5 text-[#43C6AC] shrink-0" />
                      <span className="text-xs font-bold text-[#191645] tabular-nums">
                        {rem.totalDays} {lang === 'ar' ? 'يوم' : 'd'}
                      </span>
                    </div>
                  </div>

                  {/* Slim Mint Course Progress Bar */}
                  <div className="h-1.5 w-full rounded-full bg-[#EEEEEA] overflow-hidden">
                    <motion.div
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: progressPct / 100 }}
                      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                      style={{ transformOrigin: isRtl ? 'right' : 'left' }}
                      className="h-full w-full rounded-full bg-[#43C6AC]"
                    />
                  </div>

                  {/* Easy 1-Tap Reorder Button */}
                  {onReorder && (() => {
                    const matched = findMatchedProduct(rem, products);
                    const lowSupply = daysLeft <= 4;
                    return (
                      <button
                        type="button"
                        onClick={() => onReorder(rem)}
                        className="w-full min-h-[38px] px-3 rounded-xl bg-[#E8F8F4] hover:bg-[#D8F3EC] border border-[#43C6AC]/35 text-[#191645] flex items-center justify-between gap-2 active:scale-[0.98] transition-all cursor-pointer"
                      >
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold min-w-0">
                          <RotateCcw className="w-3.5 h-3.5 text-[#148C76] shrink-0" />
                          <span className="truncate">
                            {matched && matched.inStock
                              ? lang === 'ar'
                                ? 'إعادة طلب الدواء بضغطة واحدة'
                                : '1-Tap Reorder Medicine'
                              : lang === 'ar'
                                ? 'إعادة طلب أو عرض البدائل'
                                : 'Reorder or See Alternatives'}
                          </span>
                        </span>

                        <span className="shrink-0 inline-flex items-center gap-1.5">
                          {lowSupply && (
                            <span className="text-[10px] font-bold text-[#148C76]">
                              {lang === 'ar' ? 'قرب ينفد' : 'Refill soon'}
                            </span>
                          )}
                          <span className="px-2 py-0.5 rounded-lg bg-[#191645] text-[#43C6AC] text-[10.5px] font-bold tabular-nums">
                            {matched && matched.inStock
                              ? `${matched.price} ${lang === 'ar' ? 'ج.م.' : 'EGP'}`
                              : lang === 'ar'
                                ? 'اطلب'
                                : 'Order'}
                          </span>
                        </span>
                      </button>
                    );
                  })()}
                </motion.article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
