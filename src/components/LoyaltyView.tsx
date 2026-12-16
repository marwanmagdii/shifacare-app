import { useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowUpRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Gift,
  Sparkles,
  Star,
} from 'lucide-react';
import type { Language, LoyaltyReward, LoyaltyTransaction } from '../types/pharmacy';
import { LoyaltyBentoCard } from './BentoMotionWidgets';

interface LoyaltyViewProps {
  points: number;
  lang: Language;
  rewards: LoyaltyReward[];
  history: LoyaltyTransaction[];
  redeemedIds: string[];
  onRedeemReward: (reward: LoyaltyReward) => void;
  onHowItWorks: () => void;
  onBack?: () => void;
}

export function LoyaltyView({
  points,
  lang,
  rewards,
  history,
  redeemedIds,
  onRedeemReward,
  onHowItWorks,
  onBack,
}: LoyaltyViewProps) {
  const [calcSpend, setCalcSpend] = useState(500);
  const earnedPreview = Math.round(calcSpend / 10);
  const discountPreview = Math.floor(earnedPreview / 10);
  const BackChevron = lang === 'ar' ? ChevronRight : ChevronLeft;

  return (
    <div className="space-y-4">
      <div>
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="text-xs font-bold text-[#148C76] hover:text-[#191645] inline-flex items-center gap-1 mb-1.5 transition-colors cursor-pointer"
          >
            <BackChevron className="w-4 h-4" />
            <span>{lang === 'ar' ? 'حسابي' : 'Account'}</span>
          </button>
        )}
        <h1 className="text-xl font-bold text-[#191645]">
          {lang === 'ar' ? 'برنامج الولاء · نقاطي' : 'Loyalty Program · My Points'}
        </h1>
        <p className="text-xs text-[#888888] mt-0.5">
          {lang === 'ar'
            ? 'اكسب نقاط مع كل طلب واستبدلها بخصم فوري على فاتورتك'
            : 'Earn points on every order and redeem instantly at checkout'}
        </p>
      </div>

      {/* 30% Deep Navy Featured Points Card */}
      <LoyaltyBentoCard
        points={points}
        lang={lang}
        onHowItWorks={onHowItWorks}
        onOpenLoyalty={onHowItWorks}
      />

      {/* Interactive Points Calculator inside Bento Tray */}
      <div className="bento-tray p-2.5">
        <div className="bento-card p-4 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#191645]">
              {lang === 'ar' ? 'حاسبة نقاطك' : 'Points Calculator'}
            </h2>
            <span className="text-xs font-bold text-[#148C76] tabular-nums">
              {lang === 'ar' ? '10 ج.م. = 1 نقطة' : '10 EGP = 1 pt'}
            </span>
          </div>

          <div>
            <div className="flex items-baseline justify-between mb-2">
              <span className="text-xs font-medium text-[#888888]">
                {lang === 'ar' ? 'قيمة مشترياتك' : 'Invoice Amount'}
              </span>
              <span className="text-lg font-bold text-[#191645] tabular-nums">
                {calcSpend} {lang === 'ar' ? 'ج.م.' : 'EGP'}
              </span>
            </div>
            <input
              type="range"
              min={100}
              max={3000}
              step={50}
              value={calcSpend}
              onChange={(e) => setCalcSpend(Number(e.target.value))}
              aria-label={lang === 'ar' ? 'قيمة المشتريات' : 'Purchase amount'}
              className="w-full accent-[#43C6AC] h-2 bg-[#EEEEEA] rounded-lg cursor-pointer"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-[14px] bg-[#F7F7F5] p-3">
              <p className="text-[11px] text-[#888888]">
                {lang === 'ar' ? 'ستحصل على' : 'You Earn'}
              </p>
              <p className="mt-1 text-lg font-bold text-[#191645] tabular-nums">
                +{earnedPreview} {lang === 'ar' ? 'نقطة' : 'pts'}
              </p>
            </div>
            <div className="rounded-[14px] bg-[#E8F8F4] p-3">
              <p className="text-[11px] text-[#148C76] font-medium">
                {lang === 'ar' ? 'قيمة الخصم' : 'Cashback Value'}
              </p>
              <p className="mt-1 text-lg font-bold text-[#191645] tabular-nums">
                {discountPreview} {lang === 'ar' ? 'ج.م.' : 'EGP'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Rewards Catalog inside Bento Tray */}
      <section className="bento-tray p-3 space-y-2.5">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-sm font-bold text-[#191645]">
            {lang === 'ar' ? 'استبدل نقاطك بمكافآت فورية' : 'Redeem Instant Rewards'}
          </h2>
          <span className="text-xs font-bold text-[#148C76] tabular-nums">
            {points} {lang === 'ar' ? 'نقطة' : 'pts'}
          </span>
        </div>

        <div className="space-y-2.5">
          {rewards.map((reward) => {
            const canAfford = points >= reward.pointsCost;
            const isRedeemed = redeemedIds.includes(reward.id);

            return (
              <motion.div
                key={reward.id}
                whileTap={{ scale: 0.99 }}
                className="bento-card p-4 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="w-10 h-10 rounded-xl bg-[#E8F8F4] text-[#43C6AC] flex items-center justify-center shrink-0">
                      <Gift className="w-5 h-5" />
                    </div>
                    <span className="text-sm font-bold text-[#191645] tabular-nums">
                      {reward.pointsCost} {lang === 'ar' ? 'نقطة' : 'pts'}
                    </span>
                  </div>

                  <h3 className="mt-3 text-sm font-bold text-[#191645]">
                    {reward.title[lang]}
                  </h3>
                  <p className="mt-1 text-xs text-[#888888] leading-relaxed">
                    {reward.description[lang]}
                  </p>
                </div>

                <button
                  type="button"
                  disabled={!canAfford || isRedeemed}
                  onClick={() => onRedeemReward(reward)}
                  className={`mt-3.5 w-full min-h-[40px] rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer disabled:cursor-not-allowed ${
                    isRedeemed
                      ? 'bg-[#E8F8F4] text-[#148C76]'
                      : canAfford
                        ? 'bg-[#191645] text-white hover:bg-[#26225E] active:scale-[0.98]'
                        : 'bg-[#F7F7F5] text-[#888888]'
                  }`}
                >
                  {isRedeemed ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-[#43C6AC]" />
                      <span>
                        {lang === 'ar'
                          ? `تم التفعيل (${reward.code})`
                          : `Active (${reward.code})`}
                      </span>
                    </>
                  ) : canAfford ? (
                    <>
                      <Sparkles className="w-4 h-4 text-[#43C6AC]" />
                      <span>{lang === 'ar' ? 'استبدال الآن' : 'Redeem Now'}</span>
                    </>
                  ) : (
                    <span>
                      {lang === 'ar'
                        ? `ينقصك ${reward.pointsCost - points} نقطة`
                        : `Need ${reward.pointsCost - points} more pts`}
                    </span>
                  )}
                </button>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Points Ledger History inside Bento Tray */}
      <section className="bento-tray p-3 space-y-2.5">
        <div className="px-1 flex items-center justify-between">
          <h2 className="text-sm font-bold text-[#191645]">
            {lang === 'ar' ? 'سجل النقاط' : 'Points Activity'}
          </h2>
          <span className="text-[11px] text-[#888888]">
            {lang === 'ar' ? 'آخر العمليات' : 'Recent'}
          </span>
        </div>

        <ul className="bento-card divide-y divide-[#F0F0EC] overflow-hidden">
          {history.map((tx) => (
            <li key={tx.id} className="px-4 py-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                    tx.points >= 0
                      ? 'bg-[#E8F8F4] text-[#43C6AC]'
                      : 'bg-[#F7F7F5] text-[#191645]'
                  }`}
                >
                  {tx.points >= 0 ? (
                    <Star className="w-4 h-4" />
                  ) : (
                    <ArrowUpRight className="w-4 h-4" />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#191645] truncate">{tx.title[lang]}</p>
                  <p className="text-[11px] text-[#888888] mt-0.5">{tx.date[lang]}</p>
                </div>
              </div>
              <span
                className={`text-xs font-bold tabular-nums whitespace-nowrap shrink-0 ${
                  tx.points >= 0 ? 'text-[#148C76]' : 'text-[#191645]'
                }`}
              >
                {tx.points >= 0 ? `+${tx.points}` : tx.points}{' '}
                {lang === 'ar' ? 'نقطة' : 'pts'}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
