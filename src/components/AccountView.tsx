import {
  Bell,
  ChevronLeft,
  ChevronRight,
  FilePlus2,
  Globe,
  MapPin,
  Package,
  ShieldCheck,
} from 'lucide-react';
import type { Language, MedicationReminder } from '../types/pharmacy';
import { LoyaltyBentoCard } from './BentoMotionWidgets';
import { FollowUsSection, ProfileMedicationSchedule } from './MedicationReminderWidgets';

interface AccountViewProps {
  lang: Language;
  points: number;
  reminders: MedicationReminder[];
  onToggleLang: () => void;
  onToggleReminder: (id: string) => void;
  onDeleteReminder: (id: string) => void;
  onOpenPrescription: () => void;
  onOpenReminders: () => void;
  onOpenTracking: () => void;
  onOpenLoyalty: () => void;
  onHowPoints: () => void;
  onReorderReminder?: (reminder: MedicationReminder) => void;
  onSocialClick?: (platform: string) => void;
}

export function AccountView({
  lang,
  points,
  reminders,
  onToggleLang,
  onToggleReminder,
  onDeleteReminder,
  onOpenPrescription,
  onOpenReminders,
  onOpenTracking,
  onOpenLoyalty,
  onHowPoints,
  onReorderReminder,
  onSocialClick,
}: AccountViewProps) {
  const isRtl = lang === 'ar';
  const Chevron = isRtl ? ChevronLeft : ChevronRight;

  const quickRows = [
    {
      icon: Package,
      title: lang === 'ar' ? 'تتبع الطلبات الجارية' : 'Active Order Tracking',
      subtitle: lang === 'ar' ? 'طلب #SC-4109 قيد التوصيل' : 'Order #SC-4109 out for delivery',
      onClick: onOpenTracking,
    },
    {
      icon: FilePlus2,
      title: lang === 'ar' ? 'سجل الروشتات الطبية' : 'Saved Prescriptions',
      subtitle: lang === 'ar' ? 'ارفع روشتة جديدة أو أعد الصرف' : 'Upload a new Rx or refill',
      onClick: onOpenPrescription,
    },
  ];

  return (
    <div className="space-y-4">
      {/* Profile Identity Bento Card */}
      <div className="bento-tray p-2.5">
        <div className="bento-card p-4 flex flex-col gap-3.5">
          <div className="flex items-center gap-3.5">
            <div className="w-13 h-13 rounded-2xl bg-[#191645] text-[#43C6AC] flex items-center justify-center text-lg font-bold shrink-0">
              {lang === 'ar' ? 'م' : 'M'}
            </div>
            <div className="min-w-0">
              <h1 className="text-base font-bold text-[#191645] truncate">
                {lang === 'ar' ? 'محمد أحمد' : 'Mohamed Ahmed'}
              </h1>
              <p className="text-xs text-[#888888] flex items-center gap-1 mt-0.5">
                <MapPin className="w-3.5 h-3.5 text-[#43C6AC] shrink-0" />
                <span className="truncate">
                  {lang === 'ar' ? 'المعادي، القاهرة · شارع 9' : 'Maadi, Cairo · Road 9'}
                </span>
              </p>
              <p className="text-xs text-[#148C76] font-semibold flex items-center gap-1 mt-1">
                <ShieldCheck className="w-3.5 h-3.5 shrink-0 text-[#43C6AC]" />
                <span className="truncate">
                  {lang === 'ar' ? 'ملف صحي مؤمّن' : 'Protected Health Profile'}
                </span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onToggleLang}
            className="inline-flex items-center justify-center gap-2 min-h-[40px] px-4 rounded-xl bg-[#F7F7F5] hover:bg-[#191645] text-xs font-bold text-[#191645] hover:text-white transition-colors cursor-pointer w-full"
          >
            <Globe className="w-4 h-4 text-[#43C6AC]" />
            <span>{lang === 'ar' ? 'Switch to English' : 'التبديل إلى العربية'}</span>
          </button>
        </div>
      </div>

      {/* 30% Deep Navy My Points Card Directly Inside Profile */}
      <LoyaltyBentoCard
        points={points}
        lang={lang}
        onHowItWorks={onHowPoints}
        onOpenLoyalty={onOpenLoyalty}
      />

      {/* Visual Medication Reminders Schedule Directly Inside Profile */}
      <ProfileMedicationSchedule
        reminders={reminders}
        lang={lang}
        onToggleReminder={onToggleReminder}
        onDeleteReminder={onDeleteReminder}
        onOpenAddReminder={onOpenReminders}
        onReorderReminder={onReorderReminder}
      />

      {/* Quick Pharmacy Actions Bento Tray */}
      <div className="bento-tray p-2.5">
        <div className="bento-card overflow-hidden divide-y divide-[#F0F0EC]">
          {quickRows.map((row) => {
            const Icon = row.icon;
            return (
              <button
                key={row.title}
                type="button"
                onClick={row.onClick}
                className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-start hover:bg-[#F7F7F5] transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-[#E8F8F4] text-[#43C6AC] flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#191645] truncate">{row.title}</p>
                    <p className="text-xs text-[#888888] truncate mt-0.5 tabular-nums">
                      {row.subtitle}
                    </p>
                  </div>
                </div>
                <Chevron className="w-4 h-4 text-[#888888] shrink-0" />
              </button>
            );
          })}
        </div>
      </div>

      {/* Follow Us Social Media Links */}
      <FollowUsSection lang={lang} onSocialClick={onSocialClick} />

      {/* 30% Deep Navy Pharmacy Support Card */}
      <div className="bento-navy-card p-5 flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-bold text-white">
            {lang === 'ar' ? 'الخط الساخن لصيدلية شفاء كير' : 'ShifaCare 24/7 Pharmacy Hotline'}
          </p>
          <p className="text-xs text-white/70 mt-1">
            {lang === 'ar'
              ? 'صيادلة معتمدون للرد على الاستفسارات والتوصيل الفوري'
              : 'Licensed pharmacists ready for consultations and urgent delivery'}
          </p>
        </div>
        <div className="w-11 h-11 rounded-2xl bg-white/10 flex items-center justify-center shrink-0">
          <Bell className="w-5 h-5 text-[#43C6AC]" />
        </div>
      </div>
    </div>
  );
}
