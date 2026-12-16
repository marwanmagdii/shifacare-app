import { motion } from 'motion/react';
import {
  CalendarDays,
  Check,
  Clock,
  Plus,
  RotateCcw,
  Trash2,
  Utensils,
} from 'lucide-react';
import type { Language, MealRelation, MedicationReminder } from '../types/pharmacy';

/* ==================== VISUAL PILL GRAPHIC (30% Navy #191645 + 10% Mint #43C6AC) ==================== */
export function PillIconsVisual({ count, taken }: { count: number; taken?: boolean }) {
  const safeCount = Math.max(1, Math.min(4, count));
  return (
    <div className="flex items-center gap-1" aria-hidden="true">
      {Array.from({ length: safeCount }).map((_, idx) => (
        <svg
          key={idx}
          viewBox="0 0 24 24"
          className="w-4.5 h-4.5 shrink-0"
          fill="none"
        >
          <rect
            x="4"
            y="8"
            width="16"
            height="8"
            rx="4"
            transform="rotate(-35 12 12)"
            fill={taken ? '#D5D5CE' : '#191645'}
          />
          <path
            d="M12.2 7.2L15.8 4.7C17.6 3.4 20.1 3.9 21.3 5.7C22.6 7.5 22.1 10 20.3 11.2L16.7 13.7L12.2 7.2Z"
            transform="translate(-4 2)"
            fill={taken ? '#EEEEEA' : '#43C6AC'}
          />
        </svg>
      ))}
    </div>
  );
}

/* ==================== MEAL TIMING METADATA HELPER (60-30-10 Bento Palette) ==================== */
export function getMealMeta(relation: MealRelation, lang: Language) {
  switch (relation) {
    case 'before_meal':
      return {
        label: lang === 'ar' ? 'قبل الأكل' : 'Before Eating',
        short: lang === 'ar' ? 'قبل الأكل' : 'Before meal',
        accentBg: 'bg-[#E8F8F4]',
        accentText: 'text-[#148C76]',
        accentBorder: 'border-[#43C6AC]',
        hint: lang === 'ar' ? 'قبل الوجبة بـ 30 دقيقة' : '30 min before meal',
      };
    case 'after_meal':
      return {
        label: lang === 'ar' ? 'بعد الأكل' : 'After Eating',
        short: lang === 'ar' ? 'بعد الأكل' : 'After meal',
        accentBg: 'bg-[#E8F8F4]',
        accentText: 'text-[#148C76]',
        accentBorder: 'border-[#43C6AC]',
        hint: lang === 'ar' ? 'مباشرة بعد الوجبة' : 'Right after meal',
      };
    case 'with_meal':
      return {
        label: lang === 'ar' ? 'مع الأكل' : 'With Meal',
        short: lang === 'ar' ? 'مع الأكل' : 'With meal',
        accentBg: 'bg-[#E8F8F4]',
        accentText: 'text-[#191645]',
        accentBorder: 'border-[#43C6AC]',
        hint: lang === 'ar' ? 'أثناء تناول الطعام' : 'During your meal',
      };
    case 'anytime':
    default:
      return {
        label: lang === 'ar' ? 'في أي وقت' : 'Anytime',
        short: lang === 'ar' ? 'أي وقت' : 'Anytime',
        accentBg: 'bg-[#F7F7F5]',
        accentText: 'text-[#888888]',
        accentBorder: 'border-[#EEEEEA]',
        hint: lang === 'ar' ? 'بدون ارتباط بالأكل' : 'No meal timing needed',
      };
  }
}

/* ==================== BENTO VISUAL MEDICINE CARD ==================== */
interface VisualReminderCardProps {
  reminder: MedicationReminder;
  lang: Language;
  onToggle: (id: string) => void;
  onDelete?: (id: string) => void;
  onReorder?: (reminder: MedicationReminder) => void;
}

export function VisualReminderCard({
  reminder,
  lang,
  onToggle,
  onDelete,
  onReorder,
}: VisualReminderCardProps) {
  const isRtl = lang === 'ar';
  const meal = getMealMeta(reminder.mealRelation, lang);
  const currentDay = Math.min(
    reminder.totalDays,
    reminder.taken ? Math.max(reminder.completedDays, 1) : reminder.completedDays
  );
  const daysLeft = Math.max(0, reminder.totalDays - currentDay);
  const progressPct = Math.min(
    100,
    Math.round((currentDay / Math.max(1, reminder.totalDays)) * 100)
  );

  const pillsLabel =
    lang === 'ar'
      ? reminder.pillsPerDose === 1
        ? '1 حبة'
        : reminder.pillsPerDose === 2
          ? '2 حبتان'
          : `${reminder.pillsPerDose} حبات`
      : reminder.pillsPerDose === 1
        ? '1 Pill'
        : `${reminder.pillsPerDose} Pills`;

  return (
    <motion.div layout className="bento-card p-4">
      <div className="flex items-start justify-between gap-2.5">
        <button
          type="button"
          onClick={() => onToggle(reminder.id)}
          className="flex items-center gap-3 min-w-0 flex-1 text-start cursor-pointer"
        >
          <div className="w-12 h-12 rounded-2xl bg-[#F7F7F5] overflow-hidden flex items-center justify-center shrink-0">
            {reminder.image ? (
              <img
                src={reminder.image}
                alt={reminder.medicineName[lang]}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            ) : (
              <PillIconsVisual count={1} taken={reminder.taken} />
            )}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 text-xs text-[#888888] tabular-nums">
              <Clock className="w-3.5 h-3.5 text-[#43C6AC] shrink-0" />
              <span className="font-bold text-[#191645]">{reminder.time[lang]}</span>
              <span aria-hidden="true">·</span>
              <span className={reminder.taken ? 'font-bold text-[#148C76]' : 'text-[#888888]'}>
                {reminder.taken
                  ? lang === 'ar'
                    ? 'تمت'
                    : 'Taken'
                  : lang === 'ar'
                    ? 'القادمة'
                    : 'Next'}
              </span>
            </div>

            <h3
              className={`mt-1 text-sm font-bold leading-snug line-clamp-1 ${
                reminder.taken ? 'line-through text-[#888888]' : 'text-[#191645]'
              }`}
            >
              {reminder.medicineName[lang]}
            </h3>
          </div>
        </button>

        <div className="flex items-center gap-1.5 shrink-0">
          {onDelete && (
            <button
              type="button"
              onClick={() => onDelete(reminder.id)}
              aria-label={lang === 'ar' ? 'حذف التذكير' : 'Delete reminder'}
              className="w-8 h-8 rounded-xl text-[#888888] hover:text-[#191645] hover:bg-[#F7F7F5] flex items-center justify-center active:scale-95 transition-all cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={() => onToggle(reminder.id)}
            aria-pressed={reminder.taken}
            className={`min-h-[34px] px-3 rounded-xl text-xs font-bold inline-flex items-center gap-1 active:scale-95 transition-all whitespace-nowrap cursor-pointer ${
              reminder.taken
                ? 'bg-[#E8F8F4] text-[#148C76]'
                : 'bg-[#191645] text-white'
            }`}
          >
            <Check className="w-3.5 h-3.5 text-[#43C6AC]" />
            <span>
              {reminder.taken
                ? lang === 'ar'
                  ? 'تمت'
                  : 'Done'
                : lang === 'ar'
                  ? 'أخذتها'
                  : 'Take'}
            </span>
          </button>
        </div>
      </div>

      {/* 3-Cell Scannable Bento Strip */}
      <div className="mt-3.5 grid grid-cols-3 gap-2">
        <div className="rounded-xl bg-[#F7F7F5] p-2.5 flex flex-col justify-between">
          <span className="text-[11px] text-[#888888]">
            {lang === 'ar' ? 'الجرعة' : 'Dose'}
          </span>
          <div className="mt-1.5">
            <PillIconsVisual count={reminder.pillsPerDose} taken={reminder.taken} />
          </div>
          <p className="mt-1 text-xs font-bold text-[#191645] tabular-nums">{pillsLabel}</p>
        </div>

        <div className="rounded-xl bg-[#F7F7F5] p-2.5 flex flex-col justify-between">
          <span className="text-[11px] text-[#888888]">
            {lang === 'ar' ? 'مع الطعام' : 'Meal'}
          </span>
          <Utensils className="mt-1.5 w-4 h-4 text-[#43C6AC]" />
          <p className="mt-1 text-xs font-bold text-[#191645] leading-tight">
            {meal.short}
          </p>
        </div>

        <div className="rounded-xl bg-[#F7F7F5] p-2.5 flex flex-col justify-between">
          <span className="text-[11px] text-[#888888]">
            {lang === 'ar' ? 'المدة' : 'Course'}
          </span>
          <div className="mt-1.5 flex items-center gap-1 text-[#43C6AC]">
            <CalendarDays className="w-4 h-4 shrink-0" />
            <span className="text-xs font-bold tabular-nums text-[#191645]">
              {reminder.totalDays} {lang === 'ar' ? 'أيام' : 'd'}
            </span>
          </div>
          <p className="mt-1 text-[11px] text-[#888888] tabular-nums">
            {daysLeft > 0
              ? lang === 'ar'
                ? `باقي ${daysLeft} يوم`
                : `${daysLeft}d left`
              : lang === 'ar'
                ? 'مكتمل'
                : 'Done'}
          </p>
        </div>
      </div>

      {/* Slim Mint Progress Bar */}
      <div className="mt-3 pt-2.5 border-t border-[#F0F0EC]">
        <div className="flex items-center justify-between text-[11px] text-[#888888] mb-1.5 tabular-nums">
          <span>
            {lang === 'ar'
              ? `اليوم ${currentDay} من ${reminder.totalDays}`
              : `Day ${currentDay} of ${reminder.totalDays}`}
          </span>
          <span className="font-bold text-[#148C76]">{progressPct}%</span>
        </div>
        <div className="h-1.5 w-full rounded-full bg-[#EEEEEA] overflow-hidden">
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: progressPct / 100 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformOrigin: isRtl ? 'right' : 'left' }}
            className="h-full w-full rounded-full bg-[#43C6AC]"
          />
        </div>
      </div>

      {onReorder && (
        <button
          type="button"
          onClick={() => onReorder(reminder)}
          className="mt-2.5 w-full min-h-[36px] px-3 rounded-xl bg-[#E8F8F4] hover:bg-[#D8F3EC] border border-[#43C6AC]/35 text-[#191645] text-xs font-bold flex items-center justify-center gap-1.5 active:scale-[0.98] transition-all cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5 text-[#148C76]" />
          <span>{lang === 'ar' ? 'إعادة طلب الدواء' : 'Reorder Medicine'}</span>
        </button>
      )}
    </motion.div>
  );
}

/* ==================== PROFILE MEDICATION SCHEDULE SECTION (Bento Tray) ==================== */
interface ProfileMedicationScheduleProps {
  reminders: MedicationReminder[];
  lang: Language;
  onToggleReminder: (id: string) => void;
  onDeleteReminder: (id: string) => void;
  onOpenAddReminder: () => void;
  onReorderReminder?: (reminder: MedicationReminder) => void;
}

export function ProfileMedicationSchedule({
  reminders,
  lang,
  onToggleReminder,
  onDeleteReminder,
  onOpenAddReminder,
  onReorderReminder,
}: ProfileMedicationScheduleProps) {
  const takenCount = reminders.filter((r) => r.taken).length;
  const totalCount = reminders.length;
  const pct = totalCount === 0 ? 0 : Math.round((takenCount / totalCount) * 100);
  const radius = 20;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (pct / 100) * circumference;

  return (
    <section
      aria-label={lang === 'ar' ? 'جدول منبه الأدوية' : 'Medication Schedule'}
      className="bento-tray p-2.5 space-y-2.5"
    >
      <div className="bento-card p-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="relative w-12 h-12 flex items-center justify-center shrink-0">
            <svg className="w-12 h-12 -rotate-90" viewBox="0 0 48 48">
              <circle cx="24" cy="24" r={radius} fill="none" stroke="#EEEEEA" strokeWidth="4" />
              <circle
                cx="24"
                cy="24"
                r={radius}
                fill="none"
                stroke="#43C6AC"
                strokeWidth="4"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className="transition-all duration-300"
              />
            </svg>
            <span className="absolute text-[11px] font-bold text-[#191645] tabular-nums">
              {takenCount}/{totalCount}
            </span>
          </div>

          <div className="min-w-0">
            <h2 className="text-sm font-bold text-[#191645] truncate">
              {lang === 'ar' ? 'منبه وجدول أدويتي' : 'My Medicine Alarms'}
            </h2>
            <p className="text-xs text-[#888888] mt-0.5 tabular-nums">
              {lang === 'ar'
                ? `${takenCount} من ${totalCount} جرعات مكتملة اليوم`
                : `${takenCount} of ${totalCount} doses taken today`}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenAddReminder}
          className="min-h-[36px] px-3.5 rounded-xl bg-[#191645] text-white text-xs font-bold inline-flex items-center gap-1 whitespace-nowrap shrink-0 active:scale-95 transition-transform cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5 text-[#43C6AC]" />
          <span>{lang === 'ar' ? 'إضافة' : 'Add'}</span>
        </button>
      </div>

      {reminders.length === 0 ? (
        <div className="bento-card p-6 text-center space-y-2.5">
          <p className="text-sm font-bold text-[#191645]">
            {lang === 'ar' ? 'لا توجد أدوية مضافة بعد' : 'No medicine alarms yet'}
          </p>
          <button
            type="button"
            onClick={onOpenAddReminder}
            className="mt-1 min-h-[40px] px-5 rounded-xl bg-[#191645] text-white text-xs font-bold active:scale-95 transition-transform cursor-pointer"
          >
            {lang === 'ar' ? 'إضافة أول منبه' : 'Add First Alarm'}
          </button>
        </div>
      ) : (
        <div className="space-y-2.5">
          {reminders.map((rem) => (
            <VisualReminderCard
              key={rem.id}
              reminder={rem}
              lang={lang}
              onToggle={onToggleReminder}
              onDelete={onDeleteReminder}
              onReorder={onReorderReminder}
            />
          ))}
        </div>
      )}
    </section>
  );
}

/* ==================== BENTO FOLLOW US SOCIAL MEDIA SECTION ==================== */
interface FollowUsSectionProps {
  lang: Language;
  onSocialClick?: (platform: string) => void;
}

export function FollowUsSection({ lang, onSocialClick }: FollowUsSectionProps) {
  const socials = [
    {
      id: 'facebook',
      name: { ar: 'فيسبوك', en: 'Facebook' },
      handle: '@shifacare',
      href: 'https://www.facebook.com',
      icon: (
        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
          <path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1v2.1H7.7v3h2.5V21h3.3z" />
        </svg>
      ),
    },
    {
      id: 'tiktok',
      name: { ar: 'تيك توك', en: 'TikTok' },
      handle: '@shifacare',
      href: 'https://www.tiktok.com',
      icon: (
        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
          <path d="M16.6 5.82A4.3 4.3 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 0 1-2.59 2.5c-1.42 0-2.6-1.16-2.6-2.6 0-1.72 1.66-3.01 3.37-2.48V9.66c-3.45-.46-6.47 2.22-6.47 5.64 0 3.33 2.76 5.7 5.69 5.7 3.14 0 5.69-2.55 5.69-5.7V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3s-1.88.09-3.24-1.48z" />
        </svg>
      ),
    },
    {
      id: 'instagram',
      name: { ar: 'إنستجرام', en: 'Instagram' },
      handle: '@shifacare',
      href: 'https://www.instagram.com',
      icon: (
        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
          <path d="M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2m-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4H7.6m9.65 1.5a1.25 1.25 0 0 1 1.25 1.25A1.25 1.25 0 0 1 17.25 8 1.25 1.25 0 0 1 16 6.75a1.25 1.25 0 0 1 1.25-1.25M12 7a5 5 0 0 1 5 5 5 5 0 0 1-5 5 5 5 0 0 1-5-5 5 5 0 0 1 5-5m0 2a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3z" />
        </svg>
      ),
    },
    {
      id: 'youtube',
      name: { ar: 'يوتيوب', en: 'YouTube' },
      handle: 'ShifaCare',
      href: 'https://www.youtube.com',
      icon: (
        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
          <path d="M21.58 7.19a2.51 2.51 0 0 0-1.77-1.78C18.25 5 12 5 12 5s-6.25 0-7.81.41A2.51 2.51 0 0 0 2.42 7.2 26.2 26.2 0 0 0 2 12a26.2 26.2 0 0 0 .42 4.81 2.51 2.51 0 0 0 1.77 1.78C5.75 19 12 19 12 19s6.25 0 7.81-.41a2.51 2.51 0 0 0 1.77-1.78A26.2 26.2 0 0 0 22 12a26.2 26.2 0 0 0-.42-4.81zM10 15.2V8.8L15.2 12 10 15.2z" />
        </svg>
      ),
    },
  ];

  return (
    <section
      aria-label={lang === 'ar' ? 'تابعنا على مواقع التواصل' : 'Follow Us'}
      className="bento-tray p-3 space-y-2.5"
    >
      <div className="flex items-center justify-between px-1">
        <h2 className="text-sm font-bold text-[#191645]">
          {lang === 'ar' ? 'تابعنا' : 'Follow Us'}
        </h2>
        <span className="text-[11px] font-semibold text-[#148C76]">@shifacare</span>
      </div>

      <div className="grid grid-cols-2 gap-2">
        {socials.map((item) => (
          <a
            key={item.id}
            href={item.href}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => onSocialClick?.(item.name[lang])}
            className="bento-card min-h-[52px] px-3 py-2.5 flex items-center gap-2.5 active:scale-95 transition-transform"
          >
            <span className="w-8 h-8 rounded-xl bg-[#191645] text-[#43C6AC] flex items-center justify-center shrink-0">
              {item.icon}
            </span>
            <div className="min-w-0">
              <p className="text-xs font-bold text-[#191645] truncate">
                {item.name[lang]}
              </p>
              <p className="text-[10px] text-[#888888] truncate">{item.handle}</p>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}
