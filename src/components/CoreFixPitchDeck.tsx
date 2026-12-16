import { useRef, useState } from 'react';
import {
  AlarmClock,
  ArrowRight,
  BookOpen,
  Camera,
  Check,
  CheckCircle2,
  Copy,
  Download,
  FileText,
  Gift,
  Loader2,
  MessageCircle,
  Package,
  Presentation,
  Printer,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
  Users,
  Zap,
} from 'lucide-react';
import { PRODUCTS } from '../data/pharmacyData';

interface CoreFixPitchDeckProps {
  onBackToApp: () => void;
}

export function CoreFixPitchDeck({ onBackToApp }: CoreFixPitchDeckProps) {
  const [brandName, setBrandName] = useState('CoreFix');
  const [priceLabel, setPriceLabel] = useState('4,900 ج.م. (أو باقة شهرية مرنة)');
  const [whatsapp, setWhatsapp] = useState('0127 744 4422');
  const [email, setEmail] = useState('peroalbert@gmail.com');
  const [website, setWebsite] = useState('corefix.eg');
  const [copiedWa, setCopiedWa] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [downloadingDocx, setDownloadingDocx] = useState(false);
  const [downloadingPptx, setDownloadingPptx] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState('');
  const pagesContainerRef = useRef<HTMLDivElement | null>(null);

  const panadol = PRODUCTS[0];
  const sunscreen = PRODUCTS[1];
  const vitC = PRODUCTS[2];

  const whatsappScript = `السلام عليكم يا دكتور، معاك فريق ${brandName} 👋
عملنا نظام تطبيق موبايل جاهز للصيدليات باسم صيدليتك ولوجوك (عربي وإنجليزي) فيه:
• منبه أدوية وإشعار «قرب ينفد» يخلي عميل العلاج الشهري يعيد الطلب منك بضغطة قبل ما الدوا يخلص.
• نظام «البدائل الذكية» وقت نواقص الأدوية عشان مفيش بيعة تضيع.
• رفع الروشتة بالصورة + شات صيدلي + نقاط ولاء + شراء في 3 خطوات بدون تسجيل إجباري.

بعتلحضرتك ملف مختصر (6 صفحات سهلة القراءة على الموبايل).
ولو حابب تشوف التطبيق لايف باسم صيدليتك وألوانك خلال 48 ساعة مجاناً قبل أي اتفاق — ابعتلي بس اسم الصيدلية واللوجو هنا.`;

  const handleCopyWhatsApp = async () => {
    try {
      await navigator.clipboard.writeText(whatsappScript);
      setCopiedWa(true);
      window.setTimeout(() => setCopiedWa(false), 2400);
    } catch {
      setCopiedWa(true);
      window.setTimeout(() => setCopiedWa(false), 2400);
    }
  };

  const handleDownloadPdf = async () => {
    if (downloadingPdf || !pagesContainerRef.current) return;
    const pageEls = Array.from(
      pagesContainerRef.current.querySelectorAll<HTMLElement>('.pitch-page')
    );
    if (pageEls.length === 0) return;

    setDownloadingPdf(true);
    try {
      const [{ toJpeg }, { jsPDF }] = await Promise.all([
        import('html-to-image'),
        import('jspdf'),
      ]);

      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
        compress: true,
      });

      const pageW = 210;
      const pageH = 297;

      for (let i = 0; i < pageEls.length; i++) {
        setDownloadProgress(`جاري تجهيز صفحة ${i + 1} من ${pageEls.length}...`);
        const el = pageEls[i];
        const dataUrl = await toJpeg(el, {
          quality: 0.94,
          pixelRatio: 2,
          backgroundColor: i === 0 ? '#191645' : '#FFFFFF',
          cacheBust: true,
        });

        const rect = el.getBoundingClientRect();
        const aspect = rect.height / Math.max(1, rect.width);
        let drawW = pageW;
        let drawH = pageW * aspect;
        let offsetX = 0;
        let offsetY = 0;

        if (drawH > pageH) {
          drawH = pageH;
          drawW = pageH / aspect;
          offsetX = (pageW - drawW) / 2;
        } else {
          offsetY = (pageH - drawH) / 2;
        }

        if (i > 0) pdf.addPage();
        if (i === 0) {
          pdf.setFillColor(25, 22, 69);
          pdf.rect(0, 0, pageW, pageH, 'F');
        }
        pdf.addImage(dataUrl, 'JPEG', offsetX, offsetY, drawW, drawH, undefined, 'FAST');
      }

      const safeBrand = (brandName.trim() || 'CoreFix').replace(/[^a-zA-Z0-9_-]/g, '');
      pdf.save(`${safeBrand || 'CoreFix'}-Pharmacy-Offer.pdf`);
    } catch {
      window.print();
    } finally {
      setDownloadingPdf(false);
      setDownloadProgress('');
    }
  };

  const handleDownloadDocx = async () => {
    if (downloadingDocx) return;
    setDownloadingDocx(true);
    try {
      const { exportPitchDeckDocx } = await import('../utils/exportPitchDocx');
      await exportPitchDeckDocx({
        brandName,
        priceLabel,
        whatsapp,
        website,
        email,
        containerEl: pagesContainerRef.current,
      });
    } finally {
      setDownloadingDocx(false);
    }
  };

  const handleDownloadPptx = async () => {
    if (downloadingPptx) return;
    setDownloadingPptx(true);
    try {
      const { exportPitchDeckPptx } = await import('../utils/exportPitchPptx');
      await exportPitchDeckPptx({
        brandName,
        priceLabel,
        whatsapp,
        website,
        email,
        containerEl: pagesContainerRef.current,
      });
    } finally {
      setDownloadingPptx(false);
    }
  };

  const handlePrintPdf = () => {
    window.print();
  };

  return (
    <div dir="rtl" className="min-h-dvh w-full bg-[#E8E8E3] text-[#191645] pb-12 print:bg-white print:pb-0">
      {/* ==================== STICKY CUSTOMIZER & EXPORT TOOLBAR (HIDDEN IN PDF) ==================== */}
      <div className="print:hidden sticky top-0 z-50 bg-[#191645] text-white border-b border-white/10 shadow-lg">
        <div className="max-w-[920px] mx-auto px-4 py-3 flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onBackToApp}
                className="h-9 px-3 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <ArrowRight className="w-4 h-4 text-[#43C6AC]" />
                <span>العودة لتطبيق الصيدلية</span>
              </button>
              <div>
                <p className="text-xs font-bold text-[#43C6AC]">
                  عرض مبيعات الصيدليات (جاهز للإرسال للدكتور على واتساب)
                </p>
                <p className="text-[11px] text-white/70">
                  6 صفحات A4 طولية — عدّل السعر والبيانات وحمّل العرض كـ PowerPoint أو Word أو PDF
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopyWhatsApp}
                className="h-9 px-3 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                {copiedWa ? (
                  <Check className="w-4 h-4 text-[#43C6AC]" />
                ) : (
                  <Copy className="w-4 h-4 text-[#43C6AC]" />
                )}
                <span>{copiedWa ? 'تم نسخ رسالة الواتساب!' : 'نسخ رسالة واتساب'}</span>
              </button>

              <button
                type="button"
                disabled={downloadingPptx}
                onClick={handleDownloadPptx}
                className="h-9 px-3.5 rounded-xl bg-[#43C6AC] hover:bg-[#38b89e] disabled:opacity-75 text-[#191645] text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                {downloadingPptx ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Presentation className="w-4 h-4" />
                )}
                <span>{downloadingPptx ? 'جاري التجهيز...' : 'تحميل PowerPoint (PPTX)'}</span>
              </button>

              <button
                type="button"
                disabled={downloadingDocx}
                onClick={handleDownloadDocx}
                className="h-9 px-3 rounded-xl bg-white hover:bg-[#F7F7F5] disabled:opacity-75 text-[#191645] text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                {downloadingDocx ? (
                  <Loader2 className="w-4 h-4 animate-spin text-[#148C76]" />
                ) : (
                  <FileText className="w-4 h-4 text-[#148C76]" />
                )}
                <span>{downloadingDocx ? 'جاري التجهيز...' : 'Word / Docs'}</span>
              </button>

              <button
                type="button"
                disabled={downloadingPdf}
                onClick={handleDownloadPdf}
                className="h-9 px-3.5 rounded-xl bg-white/15 hover:bg-white/25 disabled:opacity-75 text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                {downloadingPdf ? (
                  <Loader2 className="w-4 h-4 animate-spin text-[#43C6AC]" />
                ) : (
                  <Download className="w-4 h-4 text-[#43C6AC]" />
                )}
                <span>{downloadingPdf ? downloadProgress || 'جاري التحميل...' : 'PDF'}</span>
              </button>

              <button
                type="button"
                onClick={handlePrintPdf}
                title="طباعة"
                aria-label="طباعة PDF"
                className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/15 text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <Printer className="w-4 h-4 text-[#43C6AC]" />
              </button>
            </div>
          </div>

          {/* Quick Inline Fields */}
          <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 pt-2 border-t border-white/10">
            <label className="block">
              <span className="block text-[10px] text-white/65 mb-0.5">اسم الشركة</span>
              <input
                type="text"
                value={brandName}
                onChange={(e) => setBrandName(e.target.value)}
                className="w-full h-8 px-2.5 rounded-lg bg-white/10 text-white text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-[#43C6AC]"
              />
            </label>
            <label className="block sm:col-span-2">
              <span className="block text-[10px] text-white/65 mb-0.5">سعر الباقة في صفحة 5</span>
              <input
                type="text"
                value={priceLabel}
                onChange={(e) => setPriceLabel(e.target.value)}
                className="w-full h-8 px-2.5 rounded-lg bg-white/10 text-white text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-[#43C6AC]"
              />
            </label>
            <label className="block">
              <span className="block text-[10px] text-white/65 mb-0.5">رقم الواتساب</span>
              <input
                type="text"
                dir="ltr"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                className="w-full h-8 px-2.5 rounded-lg bg-white/10 text-white text-xs font-semibold text-right focus:outline-none focus:ring-1 focus:ring-[#43C6AC]"
              />
            </label>
            <label className="block">
              <span className="block text-[10px] text-white/65 mb-0.5">الموقع</span>
              <input
                type="text"
                dir="ltr"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                className="w-full h-8 px-2.5 rounded-lg bg-white/10 text-white text-xs font-semibold text-right focus:outline-none focus:ring-1 focus:ring-[#43C6AC]"
              />
            </label>
            <label className="block">
              <span className="block text-[10px] text-white/65 mb-0.5">الإيميل</span>
              <input
                type="text"
                dir="ltr"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full h-8 px-2.5 rounded-lg bg-white/10 text-white text-xs font-semibold text-right focus:outline-none focus:ring-1 focus:ring-[#43C6AC]"
              />
            </label>
          </div>
        </div>
      </div>

      {/* ==================== 6 A4 PORTRAIT PAGES ==================== */}
      <div
        ref={pagesContainerRef}
        className="max-w-[794px] mx-auto px-3 sm:px-0 pt-6 space-y-8 print:max-w-none print:p-0 print:space-y-0"
      >
        {/* ================================================================
            PAGE 1: COVER — MAGIC OFFER NAME + REAL APP PREVIEW
        ================================================================ */}
        <section className="pitch-page w-full min-h-[1122px] bg-[#191645] text-white rounded-3xl shadow-2xl overflow-hidden flex flex-col justify-between p-8 sm:p-11 relative">
          {/* Subtle decorative architectural border accent */}
          <div
            className="absolute top-0 inset-x-0 h-2 bg-[#43C6AC]"
            aria-hidden="true"
          />

          {/* Top Brand Bar */}
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-[#43C6AC] text-[#191645] font-extrabold text-base flex items-center justify-center">
                {brandName.slice(0, 1).toUpperCase()}
              </div>
              <div>
                <p className="text-base font-extrabold tracking-tight">{brandName}</p>
                <p className="text-[11px] text-white/70">حلول تطبيقات الصيدليات في مصر</p>
              </div>
            </div>

            <div className="px-3.5 py-1.5 rounded-xl bg-white/10 border border-white/15 text-xs font-bold text-[#43C6AC]">
              إطلاق كامل خلال 14 يوم
            </div>
          </div>

          {/* MAGIC Offer Headline */}
          <div className="mt-7 space-y-3.5">
            <p className="text-xs font-bold text-[#43C6AC]">
              عرض خاص لأصحاب الصيدليات في مصر
            </p>
            <h1 className="text-3xl sm:text-[42px] font-extrabold leading-[1.22] tracking-tight">
              نظام «صيدليتك في جيب عميلك»
              <span className="block text-[#43C6AC] mt-1">خلال 14 يوم فقط</span>
            </h1>
            <p className="text-base sm:text-lg text-white/85 leading-relaxed max-w-[650px]">
              يا دكتور، خلّي عميل العلاج الشهري يطلب من صيدليتك تلقائياً قبل ما دواؤه يخلص — تطبيق
              موبايل باسم صيدليتك ولوجوك وألوانك (عربي وإنجليزي) بدون عمولة لأي تطبيق وسيط.
            </p>
          </div>

          {/* Main Split: Real Updated App Preview + 5 Clear Value Bullets */}
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-12 gap-7 items-center flex-1">
            {/* Right Side (RTL first): 5 Clear Bullets */}
            <div className="sm:col-span-6 space-y-4">
              {[
                {
                  title: 'منبه أدوية + إشعار «قرب ينفد»',
                  desc: 'يفكّر العميل بجرعاته يومياً ويعيد الطلب بضغطة واحدة قبل ما الدوا يخلص.',
                },
                {
                  title: 'نظام «البدائل الذكية» وقت النواقص',
                  desc: 'لو دواء ناقص في السوق، التطبيق يعرض بديل متوفر في صيدليتك فوراً.',
                },
                {
                  title: 'تصوير الروشتة بالصورة مباشرة',
                  desc: 'العميل يصور الروشتة من بيته وتوصل واضحة للصيدلي مع العنوان.',
                },
                {
                  title: 'استشارة صيدلي + كروت منتجات جوه الشات',
                  desc: 'المحادثة بتقفل بيع مباشر بإضافة الدواء للسلة بضغطة واحدة.',
                },
                {
                  title: 'طلب في 3 خطوات بدون تسجيل إجباري',
                  desc: 'مع شريط توصيل مجاني وبرنامج ولاء «نقاطي» يثبّت العميل معاك.',
                },
              ].map((item) => (
                <div
                  key={item.title}
                  className="pb-3.5 border-b border-white/12 last:border-b-0 last:pb-0"
                >
                  <p className="text-sm sm:text-[15px] font-bold text-white flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-[#43C6AC] shrink-0" />
                    <span>{item.title}</span>
                  </p>
                  <p className="text-xs text-white/70 mt-1 pe-1 leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>

            {/* Left Side: Realistic Flat Mobile App Preview (Actual Updated ShifaCare UI) */}
            <div className="sm:col-span-6 flex justify-center">
              <div
                data-docx-capture="cover-phone"
                className="w-[290px] rounded-[32px] bg-[#F7F7F5] text-[#191645] border-[6px] border-[#0E0C2E] shadow-2xl overflow-hidden"
              >
                {/* Mini Top Bar */}
                <div className="px-3 py-2.5 bg-white border-b border-black/5 flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <div className="w-6 h-6 rounded-lg bg-[#191645] text-[#43C6AC] text-[10px] font-bold flex items-center justify-center">
                      ش
                    </div>
                    <div>
                      <p className="text-[10.5px] font-bold leading-none">اسم صيدليتك</p>
                      <p className="text-[8.5px] text-[#888888] mt-0.5">المعادي، القاهرة</p>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded-md bg-[#E8F8F4] text-[#148C76] text-[9px] font-bold">
                    عربي / EN
                  </span>
                </div>

                {/* Mini Workspace */}
                <div className="p-2.5 space-y-2">
                  {/* Search + Camera */}
                  <div className="h-8 px-2.5 rounded-xl bg-white border border-black/8 flex items-center justify-between text-[9.5px] text-[#888888]">
                    <span className="inline-flex items-center gap-1">
                      <Search className="w-3 h-3" />
                      ابحث عن دواء أو روشتة...
                    </span>
                    <Camera className="w-3.5 h-3.5 text-[#148C76]" />
                  </div>

                  {/* Rx Card */}
                  <div className="rounded-xl bg-[#191645] text-white p-2.5 flex items-center justify-between gap-2">
                    <div>
                      <p className="text-[10.5px] font-bold">ارفع الروشتة بالصورة</p>
                      <p className="text-[8.5px] text-white/75 mt-0.5">
                        مراجعة الصيدلي وتوصيل خلال 30 دقيقة
                      </p>
                    </div>
                    <span className="px-2 py-1 rounded-lg bg-[#43C6AC] text-[#191645] text-[9px] font-bold shrink-0">
                      ارفع الآن
                    </span>
                  </div>

                  {/* Alarm Refill Alert Preview */}
                  <div className="rounded-xl bg-white p-2.5 border border-black/5 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold text-[#191645] inline-flex items-center gap-1">
                        <AlarmClock className="w-3 h-3 text-[#148C76]" />
                        فيتامين سي 1000 + زنك
                      </span>
                      <span className="px-1.5 py-0.5 rounded bg-[#D95D39]/12 text-[#D95D39] text-[8.5px] font-bold">
                        قرب ينفد
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-[#EEEEEA] overflow-hidden">
                      <div className="h-full w-4/5 rounded-full bg-[#43C6AC]" />
                    </div>
                    <div className="h-7 px-2 rounded-lg bg-[#E8F8F4] text-[#191645] flex items-center justify-between text-[9px] font-bold">
                      <span className="inline-flex items-center gap-1">
                        <RotateCcw className="w-2.5 h-2.5 text-[#148C76]" />
                        إعادة طلب بضغطة واحدة
                      </span>
                      <span className="px-1.5 py-0.5 rounded bg-[#191645] text-[#43C6AC] tabular-nums">
                        110 ج.م.
                      </span>
                    </div>
                  </div>

                  {/* Best Sellers Mini Cards with Real Product Photos */}
                  <div className="grid grid-cols-2 gap-1.5">
                    {[panadol, sunscreen].map((p) => (
                      <div
                        key={p.id}
                        className="rounded-xl bg-white p-1.5 border border-black/5 space-y-1"
                      >
                        <div className="h-16 rounded-lg overflow-hidden bg-[#F7F7F5]">
                          {p.image && (
                            <img
                              src={p.image}
                              alt={p.name.ar}
                              className="w-full h-full object-cover"
                            />
                          )}
                        </div>
                        <p className="text-[9.5px] font-bold text-[#191645] truncate">
                          {p.name.ar}
                        </p>
                        <div className="flex items-center justify-between">
                          <span className="text-[9.5px] font-extrabold text-[#148C76] tabular-nums">
                            {p.price} ج.م.
                          </span>
                          <span className="w-5 h-5 rounded-md bg-[#191645] text-[#43C6AC] text-[10px] font-bold flex items-center justify-center">
                            +
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Cover Footer */}
          <div className="mt-6 pt-4 border-t border-white/12 flex items-center justify-between text-xs text-white/70">
            <span>نسخة تجريبية باسم صيدليتك خلال 48 ساعة مجاناً قبل أي دفع</span>
            <span className="font-bold text-[#43C6AC] tabular-nums">1 / 6</span>
          </div>
        </section>

        {/* ================================================================
            PAGE 2: THE DAILY LEAK — STARVING CROWD & COST OF INACTION
        ================================================================ */}
        <section className="pitch-page w-full min-h-[1122px] bg-white text-[#191645] rounded-3xl shadow-xl border border-black/5 overflow-hidden flex flex-col justify-between p-8 sm:p-11">
          <div className="space-y-6">
            {/* Header */}
            <div className="space-y-2">
              <p className="text-xs font-bold text-[#148C76]">ليه صيدليتك محتاجة تطبيق خاص دلوقتي؟</p>
              <h2 className="text-2xl sm:text-[32px] font-extrabold text-[#191645] leading-snug">
                العميل اللي بياخد علاج شهري بيدفع كل شهر...
                <span className="block text-[#148C76]">السؤال يا دكتور: بيدفع لمين؟</span>
              </h2>
              <p className="text-sm text-[#666666] leading-relaxed">
                النظام ده مصمّم خصيصاً للصيدليات اللي عندها عملاء علاج مزمن وطلبات توصيل يومية على
                التليفون والواتساب وبتخسر مبيعات متكررة من غير ما تحس.
              </p>
            </div>

            {/* Clean 2-Column Comparison Table */}
            <div className="rounded-2xl border border-[#191645]/10 overflow-hidden">
              <div className="grid grid-cols-2 bg-[#191645] text-white text-xs sm:text-sm font-bold">
                <div className="p-3.5 border-e border-white/10">الوضع الحالي بدون تطبيق</div>
                <div className="p-3.5 text-[#43C6AC]">مع تطبيق صيدليتك من {brandName}</div>
              </div>

              <div className="divide-y divide-[#EEEEEA] text-xs sm:text-[13.5px]">
                {[
                  {
                    without: 'الدوا يخلص فجأة فالعميل ينزل يشتريه من أقرب صيدلية جنبه وخلاص.',
                    withApp:
                      'منبه الجرعات وتنبيه «قرب ينفد» يفكّره قبل ما الدوا يخلص بـ 4 أيام ويعيد الطلب منك بضغطة.',
                  },
                  {
                    without: 'العميل يسأل على دواء ناقص في السوق — المكالمة تقفل والبيعة تضيع.',
                    withApp:
                      'نظام «البدائل الذكية» يعرضله فوراً بديل متوفر في صيدليتك + زر «اسأل الصيدلي عن البديل».',
                  },
                  {
                    without: 'طلبات متفرقة بين التليفون والواتساب، وأسماء أدوية بتتسمع غلط.',
                    withApp:
                      'صورة الروشتة واضحة قدام الصيدلي مع العنوان والتفاصيل وتتبّع مباشر يقلل مكالمات «الطلب فين؟».',
                  },
                  {
                    without: 'تطبيقات التوصيل العامة تاخد عمولة وتحط صيدليتك وسط 100 منافس.',
                    withApp:
                      'التطبيق باسم صيدليتك ولوجوك بس — صفر عمولة، والعميل ونقاطه وبياناته ملكك بالكامل.',
                  },
                  {
                    without: 'عملاء كبار السن أو المشغولين بيتعقدوا من التسجيل الطويل وبيقفلوا.',
                    withApp:
                      'شراء فوري في 3 خطوات بسيطة (بدون تسجيل دخول إجباري) — مناسب لكل الأعمار.',
                  },
                ].map((row, idx) => (
                  <div
                    key={idx}
                    className={`grid grid-cols-2 ${idx % 2 === 0 ? 'bg-white' : 'bg-[#F7F7F5]/70'}`}
                  >
                    <div className="p-4 border-e border-[#EEEEEA] text-[#666666] leading-relaxed">
                      {row.without}
                    </div>
                    <div className="p-4 text-[#191645] font-semibold leading-relaxed">
                      {row.withApp}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Cost of Inaction Anchor Box */}
            <div className="rounded-2xl bg-[#E8F8F4] border border-[#43C6AC]/45 p-5 space-y-2">
              <p className="text-sm font-extrabold text-[#191645] flex items-center gap-2">
                <Zap className="w-4 h-4 text-[#148C76] shrink-0" />
                <span>احسبها ببساطة يا دكتور (تكلفة إنك تسيب الوضع زي ما هو):</span>
              </p>
              <p className="text-xs sm:text-sm text-[#191645]/85 leading-relaxed">
                لو صيدليتك بتخسر كل شهر <strong className="text-[#191645]">10 عملاء علاج شهري بس</strong>{' '}
                (لأن الدوا خلص فجأة أو كان ناقص أو نسوا يطلبوا)، بمتوسط فاتورة 600 ج.م. شهرياً — دول{' '}
                <strong className="text-[#148C76] tabular-nums">72,000 ج.م. مبيعات ضائعة في السنة</strong>!
                ده غير عمولات تطبيقات التوصيل العامة اللي بتتخصم من هامش ربحك.
              </p>
            </div>

            {/* Brand Ownership Highlight */}
            <div className="rounded-2xl bg-[#F7F7F5] p-5 border border-black/5">
              <p className="text-sm font-extrabold text-[#191645]">التطبيق باسمك إنت بس</p>
              <p className="text-xs sm:text-sm text-[#666666] mt-1 leading-relaxed">
                لما العميل يفتح موبايله يلاقي أيقونة صيدليتك، ألوانك، وعروضك أنت — مش قائمة فيها
                عشرات الصيدليات المنافسة. كده بتبني أصل حقيقي يزود قيمة صيدليتك كل شهر.
              </p>
            </div>
          </div>

          {/* Page Footer */}
          <div className="pt-4 border-t border-[#EEEEEA] flex items-center justify-between text-xs text-[#888888]">
            <span>{brandName} · نظام تطبيقات الصيدليات</span>
            <span className="font-bold text-[#191645] tabular-nums">2 / 6</span>
          </div>
        </section>

        {/* ================================================================
            PAGE 3: THE 2 CORE DIFFERENTIATORS (ALARM REORDER + SMART البدائل)
        ================================================================ */}
        <section className="pitch-page w-full min-h-[1122px] bg-white text-[#191645] rounded-3xl shadow-xl border border-black/5 overflow-hidden flex flex-col justify-between p-8 sm:p-11">
          <div className="space-y-6">
            <div className="space-y-2">
              <p className="text-xs font-bold text-[#148C76]">محرك التكرار وإنقاذ البيعة</p>
              <h2 className="text-2xl sm:text-[32px] font-extrabold text-[#191645] leading-snug">
                ميزتين بيخلّوا التطبيق يشتغل ليك كل يوم — مش وقت الطوارئ بس
              </h2>
              <p className="text-sm text-[#666666]">
                معظم التطبيقات بتتمسح بعد أول طلب. النظام بتاعنا فيه سببين حقيقيين يخلّوا العميل
                متمسك بتطبيق صيدليتك يومياً:
              </p>
            </div>

            {/* FEATURE 1: MEDICINE ALARM + 1-TAP REORDER */}
            <div className="rounded-2xl bg-[#F7F7F5] p-5 border border-black/5 grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
              <div className="sm:col-span-6 space-y-2.5">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#191645] text-[#43C6AC] text-[11px] font-bold">
                  <AlarmClock className="w-3.5 h-3.5" />
                  1 · منبه الجرعات وإعادة الطلب التلقائي
                </span>
                <h3 className="text-lg font-extrabold text-[#191645]">
                  العميل بيفتح تطبيقك كل يوم — ويطلب قبل ما الدوا يخلص
                </h3>
                <ul className="space-y-2 text-xs sm:text-[13px] text-[#555555] leading-relaxed">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#148C76] shrink-0 mt-0.5" />
                    <span>العميل يضبط مواعيد دوائه (عدد الحبوب، قبل/بعد الأكل، ومدة الكورس).</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#148C76] shrink-0 mt-0.5" />
                    <span>
                      قبل ما الدوا يخلص بـ <strong>4 أيام</strong>، يظهر تنبيه{' '}
                      <strong className="text-[#D95D39]">«قرب ينفد»</strong> ومعاه زر إعادة الطلب
                      بضغطة واحدة للسلة.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#148C76] shrink-0 mt-0.5" />
                    <span>لو الصنف مش متوفر لحظتها، الزر يفتحله البدائل المتوفرة تلقائياً.</span>
                  </li>
                </ul>
              </div>

              {/* Real UI Crop: Alarm Card */}
              <div className="sm:col-span-6">
                <div
                  data-docx-capture="alarm-card"
                  className="rounded-2xl bg-white p-4 border border-[#191645]/10 shadow-sm space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <div className="tabular-nums">
                      <span className="text-2xl font-extrabold text-[#191645]">02:30</span>
                      <span className="text-xs font-bold text-[#148C76] ms-1">م</span>
                    </div>
                    <div className="w-11 h-6 rounded-full bg-[#43C6AC] p-0.5 flex justify-end">
                      <span className="w-5 h-5 rounded-full bg-white block shadow-xs" />
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 pt-2 border-t border-[#F0F0EC]">
                    <div className="w-11 h-11 rounded-xl overflow-hidden bg-[#F7F7F5] shrink-0">
                      {vitC.image && (
                        <img src={vitC.image} alt={vitC.name.ar} className="w-full h-full object-cover" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-[#191645] truncate">
                        فيتامين سي 1000 + زنك
                      </p>
                      <p className="text-[11px] text-[#888888] tabular-nums">
                        اليوم 27 من 30 · باقي 3 أيام
                      </p>
                    </div>
                    <span className="px-2.5 py-1 rounded-lg bg-[#191645] text-white text-[10.5px] font-bold">
                      أخذتها ✓
                    </span>
                  </div>

                  <div className="h-1.5 w-full rounded-full bg-[#EEEEEA] overflow-hidden">
                    <div className="h-full w-[90%] rounded-full bg-[#43C6AC]" />
                  </div>

                  <div className="min-h-[38px] px-3 rounded-xl bg-[#E8F8F4] border border-[#43C6AC]/50 flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-[#191645] inline-flex items-center gap-1.5">
                      <RotateCcw className="w-3.5 h-3.5 text-[#148C76]" />
                      إعادة طلب الدواء بضغطة واحدة
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="text-[10px] font-extrabold text-[#D95D39]">قرب ينفد</span>
                      <span className="px-2 py-0.5 rounded-lg bg-[#191645] text-[#43C6AC] text-[10px] font-bold tabular-nums">
                        110 ج.م.
                      </span>
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* FEATURE 2: SMART ALTERNATIVES (البدائل الذكية) */}
            <div className="rounded-2xl bg-[#F7F7F5] p-5 border border-black/5 grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
              <div className="sm:col-span-6 space-y-2.5">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#191645] text-[#43C6AC] text-[11px] font-bold">
                  <Sparkles className="w-3.5 h-3.5" />
                  2 · نظام البدائل الذكية (مفيش طريق مسدود)
                </span>
                <h3 className="text-lg font-extrabold text-[#191645]">
                  حافظ على البيعة حتى في وقت نواقص الأدوية
                </h3>
                <ul className="space-y-2 text-xs sm:text-[13px] text-[#555555] leading-relaxed">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#148C76] shrink-0 mt-0.5" />
                    <span>
                      لما عميل يبحث عن صنف ناقص (زي كونجستال أو أوجمنتين أو كاتافلام) مش بيشوف شاشة
                      «لا توجد نتائج».
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#148C76] shrink-0 mt-0.5" />
                    <span>
                      التطبيق يعرضله فوراً <strong>«بديل متوفر»</strong> موجود فعلاً في صيدليتك
                      بصورته وسعره وزر الإضافة للسلة.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#148C76] shrink-0 mt-0.5" />
                    <span>
                      ومعاه زر مباشر <strong>«اسأل الصيدلي عن البديل»</strong> أو حجز الدواء لليوم
                      التالي.
                    </span>
                  </li>
                </ul>
              </div>

              {/* Real UI Crop: Smart Alternatives */}
              <div data-docx-capture="alternatives-ui" className="sm:col-span-6 space-y-2.5">
                <div className="rounded-2xl bg-[#191645] text-white p-3.5 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold">«كونجستال» غير متوفر حالياً</p>
                    <span className="px-2 py-0.5 rounded-md bg-[#43C6AC] text-[#191645] text-[10px] font-bold">
                      البدائل المتاحة
                    </span>
                  </div>
                  <p className="text-[11px] text-white/75">
                    إليك بدائل أصلية متوفرة الآن للتوصيل خلال 30 دقيقة أو استشر الصيدلي مباشرة:
                  </p>
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/10 text-[#43C6AC] text-[10.5px] font-bold">
                    <MessageCircle className="w-3 h-3" />
                    اسأل الصيدلي عن البديل
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {[panadol, vitC].map((p) => (
                    <div
                      key={p.id}
                      className="rounded-xl bg-white p-2 border border-black/8 space-y-1.5"
                    >
                      <div className="relative h-20 rounded-lg overflow-hidden bg-[#F7F7F5]">
                        {p.image && (
                          <img
                            src={p.image}
                            alt={p.name.ar}
                            className="w-full h-full object-cover"
                          />
                        )}
                        <span className="absolute top-1.5 start-1.5 px-1.5 py-0.5 rounded bg-[#E8F8F4] text-[#148C76] text-[9px] font-extrabold">
                          بديل متوفر
                        </span>
                      </div>
                      <p className="text-[10.5px] font-bold text-[#191645] truncate">{p.name.ar}</p>
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-extrabold text-[#148C76] tabular-nums">
                          {p.price} ج.م.
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-[#191645] text-white text-[9.5px] font-bold">
                          + أضف
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-[#EEEEEA] flex items-center justify-between text-xs text-[#888888]">
            <span>الصور من تصميم التطبيق الحقيقي — تُخصّص باسم وألوان صيدليتك</span>
            <span className="font-bold text-[#191645] tabular-nums">3 / 6</span>
          </div>
        </section>

        {/* ================================================================
            PAGE 4: HIGHER BASKET SIZE & ZERO FRICTION TOOLS
        ================================================================ */}
        <section className="pitch-page w-full min-h-[1122px] bg-white text-[#191645] rounded-3xl shadow-xl border border-black/5 overflow-hidden flex flex-col justify-between p-8 sm:p-11">
          <div className="space-y-6">
            <div className="space-y-2">
              <p className="text-xs font-bold text-[#148C76]">أدوات تزوّد حجم الفاتورة وتسهّل الشراء</p>
              <h2 className="text-2xl sm:text-[32px] font-extrabold text-[#191645] leading-snug">
                تجربة أسهل لعميلك... وفاتورة أكبر لصيدليتك
              </h2>
              <p className="text-sm text-[#666666]">
                كل شاشة في التطبيق مصمّمة لتقليل خطوات الطلب ورفع مبيعات العناية بالبشرة والفيتامينات
                ذات هامش الربح الأعلى:
              </p>
            </div>

            {/* 4 Clean 2x2 Bento Feature Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Card 1: Prescription Upload */}
              <div className="rounded-2xl bg-[#F7F7F5] p-4 border border-black/5 flex flex-col justify-between space-y-3">
                <div className="space-y-1.5">
                  <span className="w-9 h-9 rounded-xl bg-[#191645] text-[#43C6AC] flex items-center justify-center">
                    <Camera className="w-4.5 h-4.5" />
                  </span>
                  <h3 className="text-base font-extrabold text-[#191645]">
                    رفع الروشتة بالصورة مباشرة
                  </h3>
                  <p className="text-xs text-[#666666] leading-relaxed">
                    العميل يصور الروشتة من الموبايل، يكتب ملاحظاته أو التأمين الطبي، وتوصل واضحة
                    للصيدلي فوراً من غير مشوار ولا لخبطة في الأسماء.
                  </p>
                </div>
                <div
                  data-docx-capture="rx-mini"
                  className="rounded-xl bg-white p-3 border border-black/5 flex items-center justify-between"
                >
                  <div>
                    <p className="text-xs font-bold text-[#191645]">تصوير فوري للروشتة</p>
                    <p className="text-[10.5px] text-[#148C76] font-bold">
                      مراجعة الصيدلي خلال 5 دقائق
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-[#E8F8F4] text-[#148C76] text-[10.5px] font-extrabold">
                    توصيل 30 د
                  </span>
                </div>
              </div>

              {/* Card 2: Pharmacist Chat */}
              <div className="rounded-2xl bg-[#F7F7F5] p-4 border border-black/5 flex flex-col justify-between space-y-3">
                <div className="space-y-1.5">
                  <span className="w-9 h-9 rounded-xl bg-[#191645] text-[#43C6AC] flex items-center justify-center">
                    <MessageCircle className="w-4.5 h-4.5" />
                  </span>
                  <h3 className="text-base font-extrabold text-[#191645]">
                    استشارة صيدلي تقفل بيع مباشر
                  </h3>
                  <p className="text-xs text-[#666666] leading-relaxed">
                    العميل يسأل الصيدلي في الشات، والصيدلي يرشحله المنتج بكارت فيه الصورة والسعر
                    وزر «أضف للسلة» مباشرة داخل المحادثة.
                  </p>
                </div>
                <div
                  data-docx-capture="chat-mini"
                  className="rounded-xl bg-white p-2.5 border border-black/5 flex items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-10 h-10 rounded-lg overflow-hidden bg-[#F7F7F5] shrink-0">
                      {sunscreen.image && (
                        <img
                          src={sunscreen.image}
                          alt={sunscreen.name.ar}
                          className="w-full h-full object-cover"
                        />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-[11px] font-bold text-[#191645] truncate">
                        {sunscreen.name.ar}
                      </p>
                      <p className="text-[10.5px] font-extrabold text-[#148C76] tabular-nums">
                        {sunscreen.price} ج.م.
                      </p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-[#191645] text-white text-[10px] font-bold shrink-0">
                    أضف للسلة
                  </span>
                </div>
              </div>

              {/* Card 3: Free Delivery Progress + Loyalty */}
              <div className="rounded-2xl bg-[#F7F7F5] p-4 border border-black/5 flex flex-col justify-between space-y-3">
                <div className="space-y-1.5">
                  <span className="w-9 h-9 rounded-xl bg-[#191645] text-[#43C6AC] flex items-center justify-center">
                    <Truck className="w-4.5 h-4.5" />
                  </span>
                  <h3 className="text-base font-extrabold text-[#191645]">
                    شريط التوصيل المجاني + «نقاطي»
                  </h3>
                  <p className="text-xs text-[#666666] leading-relaxed">
                    في السلة بيظهر للعميل باقي كام جنيه عشان ياخد توصيل مجاني مع اقتراح منتج بضغطة،
                    بالإضافة لنظام نقاط الولاء (100 نقطة = 10 ج.م. خصم على الفاتورة الجاية).
                  </p>
                </div>
                <div
                  data-docx-capture="delivery-mini"
                  className="rounded-xl bg-[#191645] text-white p-3 space-y-1.5"
                >
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-bold">باقي 85 ج.م. على التوصيل المجاني</span>
                    <span className="text-[#43C6AC] font-extrabold tabular-nums">72%</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-white/15 overflow-hidden">
                    <div className="h-full w-[72%] rounded-full bg-[#43C6AC]" />
                  </div>
                  <p className="text-[10px] text-white/75">
                    + رصيدك 100 نقطة = 10 ج.م. خصم فوري على فاتورتك
                  </p>
                </div>
              </div>

              {/* Card 4: 3-Step Guest Checkout + Health Blog */}
              <div className="rounded-2xl bg-[#F7F7F5] p-4 border border-black/5 flex flex-col justify-between space-y-3">
                <div className="space-y-1.5">
                  <span className="w-9 h-9 rounded-xl bg-[#191645] text-[#43C6AC] flex items-center justify-center">
                    <BookOpen className="w-4.5 h-4.5" />
                  </span>
                  <h3 className="text-base font-extrabold text-[#191645]">
                    دفع في 3 خطوات + مدونة طبية تبيع
                  </h3>
                  <p className="text-xs text-[#666666] leading-relaxed">
                    العميل يطلب في 3 خطوات (السلة ← العنوان ← الدفع) من غير إجبار على إنشاء حساب،
                    ومعاها تتبّع حي في 4 مراحل ومدونة نصائح صحية بصفحة مستقلة فيها منتجاتك بالصور.
                  </p>
                </div>
                <div
                  data-docx-capture="steps-mini"
                  className="rounded-xl bg-white p-2.5 border border-black/5 grid grid-cols-3 gap-1.5 text-center text-[10px] font-bold"
                >
                  <span className="py-1.5 rounded-lg bg-[#E8F8F4] text-[#148C76]">1 · السلة</span>
                  <span className="py-1.5 rounded-lg bg-[#E8F8F4] text-[#148C76]">2 · التوصيل</span>
                  <span className="py-1.5 rounded-lg bg-[#191645] text-[#43C6AC]">3 · الدفع</span>
                </div>
              </div>
            </div>

            {/* Extra Product Page Polish Strip */}
            <div className="rounded-2xl bg-[#191645] text-white p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <Star className="w-5 h-5 text-[#43C6AC] shrink-0" />
                <div>
                  <p className="text-sm font-bold">
                    كل منتج ليه صفحة احترافية (أحجام العبوات، التوفير، والفوائد بالأيقونات)
                  </p>
                  <p className="text-xs text-white/75 mt-0.5">
                    تساعد عميلك ياخد قرار الشراء بسرعة في مستحضرات التجميل والفيتامينات بدون تردد.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-[#EEEEEA] flex items-center justify-between text-xs text-[#888888]">
            <span>المنتجات والأسعار في الأمثلة تتغير بالكامل حسب كتالوج صيدليتك</span>
            <span className="font-bold text-[#191645] tabular-nums">4 / 6</span>
          </div>
        </section>

        {/* ================================================================
            PAGE 5: THE GRAND SLAM STACK — BONUSES + VALUE ANCHOR + GUARANTEE
        ================================================================ */}
        <section className="pitch-page w-full min-h-[1122px] bg-white text-[#191645] rounded-3xl shadow-xl border border-black/5 overflow-hidden flex flex-col justify-between p-8 sm:p-11">
          <div className="space-y-5">
            <div className="space-y-2">
              <p className="text-xs font-bold text-[#148C76]">باقة {brandName} الكاملة (بدون مجهود تقني)</p>
              <h2 className="text-2xl sm:text-[31px] font-extrabold text-[#191645] leading-snug">
                كل اللي محتاجه عشان تطلق تطبيق صيدليتك في 14 يوم
              </h2>
              <p className="text-sm text-[#666666]">
                مش بنسلمك تطبيق فاضي ونسيبك — بنجهّز معاك كل حاجة عشان تبدأ تستقبل طلبات من أول يوم:
              </p>
            </div>

            {/* Grand Slam Stack Table */}
            <div className="rounded-2xl border border-[#191645]/12 overflow-hidden">
              <div className="divide-y divide-[#EEEEEA]">
                {/* Core System */}
                <div className="p-4 bg-[#191645] text-white flex items-center justify-between gap-4">
                  <div className="space-y-0.5">
                    <p className="text-xs font-bold text-[#43C6AC]">النظام الأساسي</p>
                    <p className="text-sm sm:text-base font-extrabold">
                      تطبيق موبايل كامل باسم صيدليتك ولوجوك (عربي وإنجليزي)
                    </p>
                    <p className="text-[11.5px] text-white/75">
                      المنبه + إعادة الطلب + البدائل الذكية + الروشتة + شات الصيدلي + نقاطي + التتبع
                      + المدونة
                    </p>
                  </div>
                  <div className="text-end shrink-0 tabular-nums">
                    <p className="text-[10px] text-white/65">القيمة السوقية</p>
                    <p className="text-sm font-extrabold text-[#43C6AC]">35,000 ج.م.</p>
                  </div>
                </div>

                {/* 4 Named Objection-Killing Bonuses */}
                {[
                  {
                    num: 'هدية 1',
                    name: 'التجهيز والإطلاق الكامل بدلاً منك',
                    desc: 'نركّب اللوجو والألوان والفروع ومناطق التوصيل وندخّل أهم أصنافك وعروضك — بدون ما تشيل هم التجهيز.',
                    value: '6,500 ج.م.',
                  },
                  {
                    num: 'هدية 2',
                    name: 'حزمة تحويل عملاء الفرع للتطبيق من أول يوم',
                    desc: 'تصميم ستاند QR للكاونتر + ستيكر للأكياس + رسالة واتساب جاهزة عشان عملاء الفرع يحمّلوا التطبيق فوراً.',
                    value: '4,500 ج.م.',
                  },
                  {
                    num: 'هدية 3',
                    name: 'ضبط قائمة «البدائل الذكية» وقواعد الروشتات',
                    desc: 'تجهيز بدائل أشهر نواقص السوق + نظام مراجعة الصيدلي قبل الصرف عشان مفيش بيعة تضيع.',
                    value: '4,000 ج.م.',
                  },
                  {
                    num: 'هدية 4',
                    name: 'تدريب عملي لفريق الصيدلية في 30 دقيقة',
                    desc: 'تدريب سريع للصيادلة والدليفري على استقبال الطلبات وتعديل العروض والرد في الشات بكل سهولة.',
                    value: '3,500 ج.م.',
                  },
                ].map((bonus) => (
                  <div
                    key={bonus.num}
                    className="p-3.5 bg-white flex items-center justify-between gap-3"
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      <span className="px-2 py-1 rounded-lg bg-[#E8F8F4] text-[#148C76] text-[10.5px] font-extrabold shrink-0 inline-flex items-center gap-1 mt-0.5">
                        <Gift className="w-3 h-3" />
                        {bonus.num}
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs sm:text-sm font-extrabold text-[#191645]">
                          {bonus.name}
                        </p>
                        <p className="text-[11px] text-[#666666] mt-0.5 leading-relaxed">
                          {bonus.desc}
                        </p>
                      </div>
                    </div>
                    <div className="text-end shrink-0 tabular-nums">
                      <p className="text-[11px] text-[#888888] line-through">{bonus.value}</p>
                      <p className="text-xs font-extrabold text-[#148C76]">مجاناً</p>
                    </div>
                  </div>
                ))}

                {/* Total Value vs Investment */}
                <div className="p-4 bg-[#F7F7F5] flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs text-[#666666]">
                      إجمالي القيمة الفعلية للنظام + الـ 4 هدايا:{' '}
                      <span className="font-extrabold text-[#191645] line-through tabular-nums">
                        53,500 ج.م.
                      </span>
                    </p>
                    <p className="text-xs text-[#148C76] font-bold mt-0.5">
                      أقل من تكلفة خسارة 8 عملاء علاج شهري في السنة!
                    </p>
                  </div>
                  <div className="px-4 py-2 rounded-xl bg-[#191645] text-white text-center">
                    <p className="text-[10px] text-[#43C6AC] font-bold">استثمار صيدليتك اليوم</p>
                    <p className="text-sm sm:text-base font-extrabold tabular-nums mt-0.5">
                      {priceLabel}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Stacked Risk Reversal Guarantee Box */}
            <div className="rounded-2xl border-2 border-[#43C6AC] bg-[#E8F8F4]/70 p-4 space-y-2.5">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-[#148C76] shrink-0" />
                <h3 className="text-sm sm:text-base font-extrabold text-[#191645]">
                  ضمان {brandName} المزدوج — صفر مخاطرة عليك يا دكتور:
                </h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs leading-relaxed">
                <div className="rounded-xl bg-white p-3 border border-[#43C6AC]/30">
                  <p className="font-extrabold text-[#191645]">1 · شوفه باسمك الأول (خلال 48 ساعة)</p>
                  <p className="text-[#666666] mt-1">
                    ابعت اسم الصيدلية واللوجو ونجرّبهولك لايف بهويتك على موبايلك مجاناً قبل ما تدفع
                    جنيه واحد.
                  </p>
                </div>
                <div className="rounded-xl bg-white p-3 border border-[#43C6AC]/30">
                  <p className="font-extrabold text-[#191645]">2 · إطلاق في 14 يوم + 30 يوم دعم مجاني</p>
                  <p className="text-[#666666] mt-1">
                    بعد استلام بيانات الفروع، تطبيقك يطلع لايف خلال 14 يوم — ولو اتأخرنا، التجهيز
                    علينا، ومعاك 30 يوم تعديلات مجانية بعد الإطلاق.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-[#EEEEEA] flex items-center justify-between text-xs text-[#888888]">
            <span>كل الهدايا الـ 4 مشمولة تلقائياً بدون أي مصاريف مخفية</span>
            <span className="font-bold text-[#191645] tabular-nums">5 / 6</span>
          </div>
        </section>

        {/* ================================================================
            PAGE 6: CUSTOMIZATION + 3 STEPS + ETHICAL SCARCITY + CTA FOOTER
        ================================================================ */}
        <section className="pitch-page w-full min-h-[1122px] bg-white text-[#191645] rounded-3xl shadow-xl border border-black/5 overflow-hidden flex flex-col justify-between">
          <div className="p-8 sm:p-11 space-y-6">
            {/* Header */}
            <div className="space-y-2">
              <p className="text-xs font-bold text-[#148C76]">نجهّزه على مقاس صيدليتك</p>
              <h2 className="text-2xl sm:text-[32px] font-extrabold text-[#191645] leading-snug">
                كل تفصيلة بتتضبط حسب طريقة شغلك
              </h2>
            </div>

            {/* 6 Customization Points (Clean 2x3 Grid) */}
            <div className="grid grid-cols-2 gap-3 text-xs">
              {[
                { title: 'الهوية الكاملة', desc: 'اسم الصيدلية واللوجو والألوان بتوعك فقط' },
                { title: 'الفروع والتوصيل', desc: 'المناطق، مواعيد العمل، وتكلفة التوصيل وحد المجاني' },
                { title: 'لوحة تحكم سهلة', desc: 'استقبال الطلبات، تعديل الأسعار والعروض في ثواني' },
                { title: 'طرق الدفع', desc: 'الدفع عند الاستلام (كاش) أو دفع إلكتروني' },
                { title: 'قواعد الروشتات', desc: 'مراجعة الصيدلي واعتماد البدائل قبل خروج المندوب' },
                { title: 'الربط بنظامك الحالي', desc: 'إمكانية الربط لو عندك برنامج مخزون أو كاشير' },
              ].map((item) => (
                <div
                  key={item.title}
                  className="rounded-xl bg-[#F7F7F5] p-3.5 border border-black/5"
                >
                  <p className="font-extrabold text-[#191645] text-sm">{item.title}</p>
                  <p className="text-[#666666] mt-1 leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>

            {/* 3 Simple Steps to Start */}
            <div className="space-y-3 pt-1">
              <h3 className="text-lg font-extrabold text-[#191645]">نبدأ إزاي؟ (3 خطوات بس)</h3>
              <div className="space-y-2.5">
                {[
                  {
                    step: '1',
                    title: 'ابعتلنا على واتساب اسم الصيدلية واللوجو (وعدد الفروع)',
                    desc: 'مش محتاج أي تحضير أو ورق — رسالة واحدة بس تكفي نبدأ.',
                  },
                  {
                    step: '2',
                    title: 'جرّب نسختك الحية باسم صيدليتك خلال 48 ساعة مجاناً',
                    desc: 'هتفتح التطبيق على موبايلك وتجرّب بنفسك منبه إعادة الطلب والبدائل والروشتة بهويتك.',
                  },
                  {
                    step: '3',
                    title: 'نتفق ونطلق التطبيق وندرّب فريقك خلال 14 يوم',
                    desc: 'بعدها نبدأ نطبّق حزمة تحويل عملاء الفرع للتطبيق من أول أسبوع.',
                  },
                ].map((s) => (
                  <div
                    key={s.step}
                    className="flex items-start gap-3 rounded-2xl bg-[#F7F7F5] p-3.5 border border-black/5"
                  >
                    <span className="w-8 h-8 rounded-xl bg-[#191645] text-[#43C6AC] text-sm font-extrabold flex items-center justify-center shrink-0 tabular-nums">
                      {s.step}
                    </span>
                    <div>
                      <p className="text-sm font-extrabold text-[#191645]">{s.title}</p>
                      <p className="text-xs text-[#666666] mt-0.5">{s.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Ethical Capacity Scarcity + Past Work Social Proof */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-2xl bg-[#FFF6F3] border border-[#D95D39]/30 p-4 space-y-1.5">
                <p className="text-xs font-extrabold text-[#D95D39] flex items-center gap-1.5">
                  <Users className="w-4 h-4 shrink-0" />
                  <span>السعة الشهرية المحدودة</span>
                </p>
                <p className="text-xs text-[#191645] leading-relaxed">
                  لأن فريق {brandName} بيجهز الكتالوج، البدائل، وتدريب الفريق يدوياً لكل صيدلية،
                  بنستقبل <strong>4 صيدليات فقط كل شهر</strong> لضمان سرعة الإطلاق وجودة الخدمة.
                </p>
              </div>

              <div className="rounded-2xl bg-[#F7F7F5] border border-black/5 p-4 space-y-1.5">
                <p className="text-xs font-extrabold text-[#148C76] flex items-center gap-1.5">
                  <Package className="w-4 h-4 shrink-0" />
                  <span>من أعمال فريقنا السابقة</span>
                </p>
                <p className="text-xs text-[#191645] leading-relaxed">
                  <strong>CarCenter</strong> لإدارة مراكز صيانة السيارات ·{' '}
                  <strong>نظام إدارة المدارس</strong> · تطبيق <strong>«أوفر جملة»</strong> لتجارة
                  الجملة.
                </p>
              </div>
            </div>
          </div>

          {/* Deep Navy Final CTA Footer */}
          <div className="bg-[#191645] text-white p-8 sm:px-11 sm:py-9 space-y-5">
            <div className="space-y-1.5">
              <p className="text-xs font-bold text-[#43C6AC]">الخطوة الجاية</p>
              <h3 className="text-2xl sm:text-[28px] font-extrabold leading-snug">
                عايز تشوف التطبيق باسم صيدليتك خلال 48 ساعة يا دكتور؟
              </h3>
              <p className="text-sm text-white/80">
                ابعتلنا اسم الصيدلية واللوجو على واتساب دلوقتي — المعاينة مجانية 100% بدون أي التزام.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-white/15">
              <div>
                <p className="text-[11px] text-[#43C6AC] font-bold">واتساب مباشر</p>
                <p dir="ltr" className="text-sm sm:text-base font-extrabold mt-0.5 text-right tabular-nums">
                  {whatsapp}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-[#43C6AC] font-bold">الموقع</p>
                <p dir="ltr" className="text-sm sm:text-base font-extrabold mt-0.5 text-right">
                  {website}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-[#43C6AC] font-bold">الإيميل</p>
                <p dir="ltr" className="text-xs sm:text-sm font-bold mt-0.5 text-right truncate">
                  {email}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between text-[11px] text-white/55 pt-2">
              <span className="inline-flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-[#43C6AC]" />
                {brandName} · عرض خاص للصيدليات في مصر
              </span>
              <span className="font-bold text-[#43C6AC] tabular-nums">6 / 6</span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
