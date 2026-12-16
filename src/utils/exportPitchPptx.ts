import { toPng } from 'html-to-image';
import PptxGenJS from 'pptxgenjs';

export interface PitchPptxConfig {
  brandName: string;
  priceLabel: string;
  whatsapp: string;
  website: string;
  email: string;
  containerEl: HTMLElement | null;
}

interface CapturedDataUrl {
  dataUrl: string;
  width: number;
  height: number;
}

const NAVY = '191645';
const NAVY_CARD = '252256';
const NAVY_LINE = '322F66';
const TEAL = '148C76';
const MINT = '43C6AC';
const MINT_BG = 'E8F8F4';
const NEUTRAL_BG = 'F7F7F5';
const WARM_BG = 'FFF6F3';
const CORAL = 'D95D39';
const MUTED = '666666';
const LIGHT_TEXT = 'CBD5E1';
const BORDER = 'E3E3DD';
const WHITE = 'FFFFFF';
const FONT = 'Cairo';

const SLIDE_W = 8.27;
const SLIDE_H = 11.69;
const M = 0.55;
const CONTENT_W = SLIDE_W - M * 2; // 7.17

async function captureWidgetDataUrl(
  container: HTMLElement | null,
  key: string,
  backgroundColor?: string
): Promise<CapturedDataUrl | null> {
  if (!container) return null;
  const el = container.querySelector<HTMLElement>(`[data-docx-capture="${key}"]`);
  if (!el) return null;
  try {
    const rect = el.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return null;
    const dataUrl = await toPng(el, {
      pixelRatio: 2,
      cacheBust: true,
      backgroundColor,
    });
    return {
      dataUrl,
      width: rect.width,
      height: rect.height,
    };
  } catch {
    return null;
  }
}

function addContainedImage(
  slide: PptxGenJS.Slide,
  img: CapturedDataUrl | null,
  box: { x: number; y: number; w: number; h: number }
) {
  if (!img) return;
  const imgAspect = img.width / img.height;
  const boxAspect = box.w / box.h;
  let drawW = box.w;
  let drawH = box.h;
  if (imgAspect > boxAspect) {
    drawH = box.w / imgAspect;
  } else {
    drawW = box.h * imgAspect;
  }
  const offsetX = box.x + (box.w - drawW) / 2;
  const offsetY = box.y + (box.h - drawH) / 2;
  slide.addImage({
    data: img.dataUrl,
    x: offsetX,
    y: offsetY,
    w: drawW,
    h: drawH,
  });
}

function addSlideHeader(
  slide: PptxGenJS.Slide,
  tag: string,
  title1: string,
  title2?: string,
  subtitle?: string
) {
  slide.addText(tag, {
    x: M,
    y: 0.48,
    w: CONTENT_W,
    h: 0.28,
    fontFace: FONT,
    fontSize: 10.5,
    bold: true,
    color: TEAL,
    align: 'right',
    rtlMode: true,
    margin: 0,
  });

  const titleRuns: PptxGenJS.TextProps[] = [
    { text: title1, options: { color: NAVY, bold: true, fontSize: 21, breakLine: !!title2 } },
  ];
  if (title2) {
    titleRuns.push({ text: title2, options: { color: TEAL, bold: true, fontSize: 21 } });
  }

  slide.addText(titleRuns, {
    x: M,
    y: 0.78,
    w: CONTENT_W,
    h: title2 ? 0.92 : 0.62,
    fontFace: FONT,
    align: 'right',
    valign: 'top',
    rtlMode: true,
    margin: 0,
    lineSpacingMultiple: 1.15,
  });

  if (subtitle) {
    slide.addText(subtitle, {
      x: M,
      y: title2 ? 1.72 : 1.44,
      w: CONTENT_W,
      h: 0.56,
      fontFace: FONT,
      fontSize: 10.5,
      color: MUTED,
      align: 'right',
      valign: 'top',
      rtlMode: true,
      margin: 0,
      lineSpacingMultiple: 1.2,
    });
  }
}

function addSlideFooter(
  pptx: PptxGenJS,
  slide: PptxGenJS.Slide,
  note: string,
  pageNum: string,
  dark = false
) {
  slide.addShape(pptx.ShapeType.line, {
    x: M,
    y: 10.95,
    w: CONTENT_W,
    h: 0,
    line: { color: dark ? NAVY_LINE : BORDER, width: 0.75 },
  });
  slide.addText(note, {
    x: M + 1.1,
    y: 11.04,
    w: CONTENT_W - 1.1,
    h: 0.34,
    fontFace: FONT,
    fontSize: 9,
    color: dark ? LIGHT_TEXT : '888888',
    align: 'right',
    valign: 'middle',
    rtlMode: true,
    margin: 0,
  });
  slide.addText(pageNum, {
    x: M,
    y: 11.04,
    w: 1.0,
    h: 0.34,
    fontFace: FONT,
    fontSize: 10,
    bold: true,
    color: dark ? MINT : NAVY,
    align: 'left',
    valign: 'middle',
    margin: 0,
  });
}

export async function exportPitchDeckPptx(config: PitchPptxConfig): Promise<void> {
  const brand = config.brandName.trim() || 'CoreFix';

  // Capture all 7 real UI widgets live from the rendered brochure DOM
  const [
    coverPhoneImg,
    alarmCardImg,
    alternativesImg,
    rxMiniImg,
    chatMiniImg,
    deliveryMiniImg,
    stepsMiniImg,
  ] = await Promise.all([
    captureWidgetDataUrl(config.containerEl, 'cover-phone', `#${NAVY}`),
    captureWidgetDataUrl(config.containerEl, 'alarm-card', `#${NEUTRAL_BG}`),
    captureWidgetDataUrl(config.containerEl, 'alternatives-ui', `#${NEUTRAL_BG}`),
    captureWidgetDataUrl(config.containerEl, 'rx-mini', `#${NEUTRAL_BG}`),
    captureWidgetDataUrl(config.containerEl, 'chat-mini', `#${NEUTRAL_BG}`),
    captureWidgetDataUrl(config.containerEl, 'delivery-mini', `#${NEUTRAL_BG}`),
    captureWidgetDataUrl(config.containerEl, 'steps-mini', `#${NEUTRAL_BG}`),
  ]);

  const pptx = new PptxGenJS();
  pptx.defineLayout({ name: 'A4_PORTRAIT', width: SLIDE_W, height: SLIDE_H });
  pptx.layout = 'A4_PORTRAIT';
  pptx.rtlMode = true;
  pptx.title = `${brand} — عرض تطبيقات الصيدليات`;
  pptx.author = brand;
  pptx.subject = 'نظام صيدليتك في جيب عميلك خلال 14 يوم';

  // =========================================================================
  // SLIDE 1: FULL DEEP NAVY COVER + REAL MOBILE APP MOCKUP
  // =========================================================================
  const s1 = pptx.addSlide();
  s1.background = { color: NAVY };

  // Mint top accent stripe
  s1.addShape(pptx.ShapeType.rect, {
    x: 0,
    y: 0,
    w: SLIDE_W,
    h: 0.13,
    fill: { color: MINT },
    line: { color: MINT, width: 0 },
  });

  // Top Brand Badge (Right)
  s1.addShape(pptx.ShapeType.roundRect, {
    x: SLIDE_W - M - 0.56,
    y: 0.42,
    w: 0.56,
    h: 0.56,
    rectRadius: 0.18,
    fill: { color: MINT },
    line: { color: MINT, width: 0 },
  });
  s1.addText(brand.slice(0, 1).toUpperCase(), {
    x: SLIDE_W - M - 0.56,
    y: 0.42,
    w: 0.56,
    h: 0.56,
    fontFace: FONT,
    fontSize: 16,
    bold: true,
    color: NAVY,
    align: 'center',
    valign: 'middle',
    margin: 0,
  });
  s1.addText(
    [
      { text: brand, options: { bold: true, fontSize: 14, color: WHITE, breakLine: true } },
      { text: 'حلول تطبيقات الصيدليات في مصر', options: { fontSize: 9.5, color: LIGHT_TEXT } },
    ],
    {
      x: 3.6,
      y: 0.42,
      w: 3.45,
      h: 0.58,
      fontFace: FONT,
      align: 'right',
      valign: 'middle',
      rtlMode: true,
      margin: 0,
    }
  );

  // Launch Pill (Left)
  s1.addShape(pptx.ShapeType.roundRect, {
    x: M,
    y: 0.5,
    w: 2.35,
    h: 0.4,
    rectRadius: 0.16,
    fill: { color: NAVY_CARD },
    line: { color: '454275', width: 0.75 },
  });
  s1.addText('إطلاق كامل خلال 14 يوم', {
    x: M,
    y: 0.5,
    w: 2.35,
    h: 0.4,
    fontFace: FONT,
    fontSize: 10,
    bold: true,
    color: MINT,
    align: 'center',
    valign: 'middle',
    rtlMode: true,
    margin: 0,
  });

  // Hero Headline
  s1.addText('عرض خاص لأصحاب الصيدليات في مصر', {
    x: M,
    y: 1.32,
    w: CONTENT_W,
    h: 0.3,
    fontFace: FONT,
    fontSize: 11,
    bold: true,
    color: MINT,
    align: 'right',
    rtlMode: true,
    margin: 0,
  });
  s1.addText(
    [
      { text: 'نظام «صيدليتك في جيب عميلك»', options: { bold: true, fontSize: 28, color: WHITE, breakLine: true } },
      { text: 'خلال 14 يوم فقط', options: { bold: true, fontSize: 27, color: MINT } },
    ],
    {
      x: M,
      y: 1.65,
      w: CONTENT_W,
      h: 1.25,
      fontFace: FONT,
      align: 'right',
      valign: 'top',
      rtlMode: true,
      margin: 0,
      lineSpacingMultiple: 1.12,
    }
  );
  s1.addText(
    'يا دكتور، خلّي عميل العلاج الشهري يطلب من صيدليتك تلقائياً قبل ما دواؤه يخلص — تطبيق موبايل باسم صيدليتك ولوجوك وألوانك (عربي وإنجليزي) بدون عمولة لأي تطبيق وسيط.',
    {
      x: M,
      y: 2.95,
      w: CONTENT_W,
      h: 0.85,
      fontFace: FONT,
      fontSize: 12.5,
      color: 'E2E8F0',
      align: 'right',
      valign: 'top',
      rtlMode: true,
      margin: 0,
      lineSpacingMultiple: 1.25,
    }
  );

  // Right Column: 5 Value Bullets
  const coverBullets = [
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
  ];

  coverBullets.forEach((b, idx) => {
    const rowY = 4.05 + idx * 1.3;
    s1.addText(
      [
        { text: '●  ', options: { color: MINT, bold: true, fontSize: 10 } },
        { text: b.title, options: { color: WHITE, bold: true, fontSize: 12.5 } },
      ],
      {
        x: 4.15,
        y: rowY,
        w: 3.57,
        h: 0.36,
        fontFace: FONT,
        align: 'right',
        valign: 'top',
        rtlMode: true,
        margin: 0,
      }
    );
    s1.addText(b.desc, {
      x: 4.15,
      y: rowY + 0.36,
      w: 3.57,
      h: 0.65,
      fontFace: FONT,
      fontSize: 10,
      color: LIGHT_TEXT,
      align: 'right',
      valign: 'top',
      rtlMode: true,
      margin: 0,
      lineSpacingMultiple: 1.2,
    });
    if (idx < coverBullets.length - 1) {
      s1.addShape(pptx.ShapeType.line, {
        x: 4.15,
        y: rowY + 1.12,
        w: 3.57,
        h: 0,
        line: { color: NAVY_LINE, width: 0.6 },
      });
    }
  });

  // Left Column: Real Mobile App Preview Image
  addContainedImage(s1, coverPhoneImg, { x: M, y: 4.0, w: 3.3, h: 6.55 });

  addSlideFooter(
    pptx,
    s1,
    'نسخة تجريبية باسم صيدليتك خلال 48 ساعة مجاناً قبل أي دفع',
    '1 / 6',
    true
  );

  // =========================================================================
  // SLIDE 2: THE DAILY LEAK COMPARISON + COST ANCHOR + BRAND OWNERSHIP
  // =========================================================================
  const s2 = pptx.addSlide();
  s2.background = { color: WHITE };

  addSlideHeader(
    s2,
    'ليه صيدليتك محتاجة تطبيق خاص دلوقتي؟',
    'العميل اللي بياخد علاج شهري بيدفع كل شهر...',
    'السؤال يا دكتور: بيدفع لمين؟',
    'النظام ده مصمّم خصيصاً للصيدليات اللي عندها عملاء علاج مزمن وطلبات توصيل يومية على التليفون والواتساب وبتخسر مبيعات متكررة من غير ما تحس.'
  );

  // Comparison Table Header
  const compY = 2.45;
  const colW = CONTENT_W / 2;
  s2.addShape(pptx.ShapeType.rect, {
    x: M,
    y: compY,
    w: CONTENT_W,
    h: 0.5,
    fill: { color: NAVY },
    line: { color: NAVY, width: 0.5 },
  });
  s2.addText('الوضع الحالي بدون تطبيق', {
    x: M + colW + 0.14,
    y: compY,
    w: colW - 0.28,
    h: 0.5,
    fontFace: FONT,
    fontSize: 11,
    bold: true,
    color: WHITE,
    align: 'right',
    valign: 'middle',
    rtlMode: true,
    margin: 0,
  });
  s2.addText(`مع تطبيق صيدليتك من ${brand}`, {
    x: M + 0.14,
    y: compY,
    w: colW - 0.28,
    h: 0.5,
    fontFace: FONT,
    fontSize: 11,
    bold: true,
    color: MINT,
    align: 'right',
    valign: 'middle',
    rtlMode: true,
    margin: 0,
  });

  const comparisonRows = [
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
  ];

  const rowH = 0.88;
  comparisonRows.forEach((row, idx) => {
    const ry = compY + 0.5 + idx * rowH;
    const bg = idx % 2 === 0 ? WHITE : NEUTRAL_BG;
    // Right cell (Without)
    s2.addShape(pptx.ShapeType.rect, {
      x: M + colW,
      y: ry,
      w: colW,
      h: rowH,
      fill: { color: bg },
      line: { color: BORDER, width: 0.6 },
    });
    s2.addText(row.without, {
      x: M + colW + 0.15,
      y: ry + 0.08,
      w: colW - 0.3,
      h: rowH - 0.16,
      fontFace: FONT,
      fontSize: 10,
      color: MUTED,
      align: 'right',
      valign: 'middle',
      rtlMode: true,
      margin: 0,
      lineSpacingMultiple: 1.18,
    });
    // Left cell (With App)
    s2.addShape(pptx.ShapeType.rect, {
      x: M,
      y: ry,
      w: colW,
      h: rowH,
      fill: { color: bg },
      line: { color: BORDER, width: 0.6 },
    });
    s2.addText(row.withApp, {
      x: M + 0.15,
      y: ry + 0.08,
      w: colW - 0.3,
      h: rowH - 0.16,
      fontFace: FONT,
      fontSize: 10,
      bold: true,
      color: NAVY,
      align: 'right',
      valign: 'middle',
      rtlMode: true,
      margin: 0,
      lineSpacingMultiple: 1.18,
    });
  });

  // Cost of Inaction Anchor Card
  s2.addShape(pptx.ShapeType.roundRect, {
    x: M,
    y: 7.62,
    w: CONTENT_W,
    h: 1.48,
    rectRadius: 0.14,
    fill: { color: MINT_BG },
    line: { color: MINT, width: 1.2 },
  });
  s2.addText('⚡  احسبها ببساطة يا دكتور (تكلفة إنك تسيب الوضع زي ما هو):', {
    x: M + 0.22,
    y: 7.76,
    w: CONTENT_W - 0.44,
    h: 0.34,
    fontFace: FONT,
    fontSize: 11.5,
    bold: true,
    color: NAVY,
    align: 'right',
    rtlMode: true,
    margin: 0,
  });
  s2.addText(
    [
      { text: 'لو صيدليتك بتخسر كل شهر ', options: { color: NAVY, fontSize: 10.5 } },
      { text: '10 عملاء علاج شهري بس', options: { color: NAVY, bold: true, fontSize: 10.5 } },
      {
        text: ' (لأن الدوا خلص فجأة أو كان ناقص أو نسوا يطلبوا)، بمتوسط فاتورة 600 ج.م. شهرياً — دول ',
        options: { color: NAVY, fontSize: 10.5 },
      },
      { text: '72,000 ج.م. مبيعات ضائعة في السنة', options: { color: TEAL, bold: true, fontSize: 11 } },
      {
        text: '! ده غير عمولات تطبيقات التوصيل العامة اللي بتتخصم من هامش ربحك.',
        options: { color: NAVY, fontSize: 10.5 },
      },
    ],
    {
      x: M + 0.22,
      y: 8.14,
      w: CONTENT_W - 0.44,
      h: 0.85,
      fontFace: FONT,
      align: 'right',
      valign: 'top',
      rtlMode: true,
      margin: 0,
      lineSpacingMultiple: 1.25,
    }
  );

  // Brand Ownership Card
  s2.addShape(pptx.ShapeType.roundRect, {
    x: M,
    y: 9.34,
    w: CONTENT_W,
    h: 1.28,
    rectRadius: 0.14,
    fill: { color: NEUTRAL_BG },
    line: { color: BORDER, width: 0.8 },
  });
  s2.addText('التطبيق باسمك إنت بس', {
    x: M + 0.22,
    y: 9.48,
    w: CONTENT_W - 0.44,
    h: 0.34,
    fontFace: FONT,
    fontSize: 11.5,
    bold: true,
    color: NAVY,
    align: 'right',
    rtlMode: true,
    margin: 0,
  });
  s2.addText(
    'لما العميل يفتح موبايله يلاقي أيقونة صيدليتك، ألوانك، وعروضك أنت — مش قائمة فيها عشرات الصيدليات المنافسة. كده بتبني أصل حقيقي يزود قيمة صيدليتك كل شهر.',
    {
      x: M + 0.22,
      y: 9.84,
      w: CONTENT_W - 0.44,
      h: 0.68,
      fontFace: FONT,
      fontSize: 10.5,
      color: MUTED,
      align: 'right',
      valign: 'top',
      rtlMode: true,
      margin: 0,
      lineSpacingMultiple: 1.25,
    }
  );

  addSlideFooter(pptx, s2, `${brand} · نظام تطبيقات الصيدليات`, '2 / 6');

  // =========================================================================
  // SLIDE 3: 2 CORE DIFFERENTIATORS (ALARM REORDER + SMART ALTERNATIVES)
  // =========================================================================
  const s3 = pptx.addSlide();
  s3.background = { color: WHITE };

  addSlideHeader(
    s3,
    'محرك التكرار وإنقاذ البيعة',
    'ميزتين بيخلّوا التطبيق يشتغل ليك كل يوم — مش وقت الطوارئ بس',
    undefined,
    'معظم التطبيقات بتتمسح بعد أول طلب. النظام بتاعنا فيه سببين حقيقيين يخلّوا العميل متمسك بتطبيق صيدليتك يومياً:'
  );

  // Feature 1 Bento Card
  s3.addShape(pptx.ShapeType.roundRect, {
    x: M,
    y: 2.25,
    w: CONTENT_W,
    h: 4.05,
    rectRadius: 0.14,
    fill: { color: NEUTRAL_BG },
    line: { color: BORDER, width: 0.8 },
  });
  // Navy badge (Right)
  s3.addShape(pptx.ShapeType.roundRect, {
    x: 4.55,
    y: 2.48,
    w: 2.95,
    h: 0.34,
    rectRadius: 0.12,
    fill: { color: NAVY },
    line: { color: NAVY, width: 0 },
  });
  s3.addText('1 · منبه الجرعات وإعادة الطلب التلقائي', {
    x: 4.55,
    y: 2.48,
    w: 2.95,
    h: 0.34,
    fontFace: FONT,
    fontSize: 9,
    bold: true,
    color: MINT,
    align: 'center',
    valign: 'middle',
    rtlMode: true,
    margin: 0,
  });
  s3.addText('العميل بيفتح تطبيقك كل يوم — ويطلب قبل ما الدوا يخلص', {
    x: 4.18,
    y: 2.92,
    w: 3.32,
    h: 0.72,
    fontFace: FONT,
    fontSize: 13.5,
    bold: true,
    color: NAVY,
    align: 'right',
    valign: 'top',
    rtlMode: true,
    margin: 0,
    lineSpacingMultiple: 1.18,
  });
  s3.addText(
    [
      { text: '✓  ', options: { color: TEAL, bold: true, fontSize: 10.5 } },
      {
        text: 'العميل يضبط مواعيد دوائه (عدد الحبوب، قبل/بعد الأكل، ومدة الكورس).',
        options: { color: '444444', fontSize: 10, breakLine: true },
      },
      { text: '✓  ', options: { color: TEAL, bold: true, fontSize: 10.5 } },
      { text: 'قبل ما الدوا يخلص بـ 4 أيام، يظهر تنبيه ', options: { color: '444444', fontSize: 10 } },
      { text: '«قرب ينفد»', options: { color: CORAL, bold: true, fontSize: 10 } },
      {
        text: ' ومعاه زر إعادة الطلب بضغطة واحدة للسلة.',
        options: { color: '444444', fontSize: 10, breakLine: true },
      },
      { text: '✓  ', options: { color: TEAL, bold: true, fontSize: 10.5 } },
      {
        text: 'لو الصنف مش متوفر لحظتها، الزر يفتحله البدائل المتوفرة تلقائياً.',
        options: { color: '444444', fontSize: 10 },
      },
    ],
    {
      x: 4.18,
      y: 3.74,
      w: 3.32,
      h: 2.35,
      fontFace: FONT,
      align: 'right',
      valign: 'top',
      rtlMode: true,
      margin: 0,
      lineSpacingMultiple: 1.38,
    }
  );
  addContainedImage(s3, alarmCardImg, { x: 0.75, y: 2.52, w: 3.25, h: 3.5 });

  // Feature 2 Bento Card
  s3.addShape(pptx.ShapeType.roundRect, {
    x: M,
    y: 6.52,
    w: CONTENT_W,
    h: 4.18,
    rectRadius: 0.14,
    fill: { color: NEUTRAL_BG },
    line: { color: BORDER, width: 0.8 },
  });
  s3.addShape(pptx.ShapeType.roundRect, {
    x: 4.35,
    y: 6.76,
    w: 3.15,
    h: 0.34,
    rectRadius: 0.12,
    fill: { color: NAVY },
    line: { color: NAVY, width: 0 },
  });
  s3.addText('2 · نظام البدائل الذكية (مفيش طريق مسدود)', {
    x: 4.35,
    y: 6.76,
    w: 3.15,
    h: 0.34,
    fontFace: FONT,
    fontSize: 9,
    bold: true,
    color: MINT,
    align: 'center',
    valign: 'middle',
    rtlMode: true,
    margin: 0,
  });
  s3.addText('حافظ على البيعة حتى في وقت نواقص الأدوية', {
    x: 4.18,
    y: 7.2,
    w: 3.32,
    h: 0.65,
    fontFace: FONT,
    fontSize: 13.5,
    bold: true,
    color: NAVY,
    align: 'right',
    valign: 'top',
    rtlMode: true,
    margin: 0,
    lineSpacingMultiple: 1.18,
  });
  s3.addText(
    [
      { text: '✓  ', options: { color: TEAL, bold: true, fontSize: 10.5 } },
      {
        text: 'لما عميل يبحث عن صنف ناقص (زي كونجستال أو أوجمنتين أو كاتافلام) مش بيشوف شاشة «لا توجد نتائج».',
        options: { color: '444444', fontSize: 10, breakLine: true },
      },
      { text: '✓  ', options: { color: TEAL, bold: true, fontSize: 10.5 } },
      { text: 'التطبيق يعرضله فوراً ', options: { color: '444444', fontSize: 10 } },
      { text: '«بديل متوفر»', options: { color: NAVY, bold: true, fontSize: 10 } },
      {
        text: ' موجود فعلاً في صيدليتك بصورته وسعره وزر الإضافة للسلة.',
        options: { color: '444444', fontSize: 10, breakLine: true },
      },
      { text: '✓  ', options: { color: TEAL, bold: true, fontSize: 10.5 } },
      {
        text: 'ومعاه زر مباشر «اسأل الصيدلي عن البديل» أو حجز الدواء لليوم التالي.',
        options: { color: '444444', fontSize: 10 },
      },
    ],
    {
      x: 4.18,
      y: 7.92,
      w: 3.32,
      h: 2.55,
      fontFace: FONT,
      align: 'right',
      valign: 'top',
      rtlMode: true,
      margin: 0,
      lineSpacingMultiple: 1.35,
    }
  );
  addContainedImage(s3, alternativesImg, { x: 0.75, y: 6.72, w: 3.25, h: 3.78 });

  addSlideFooter(
    pptx,
    s3,
    'الصور من تصميم التطبيق الحقيقي — تُخصّص باسم وألوان صيدليتك',
    '3 / 6'
  );

  // =========================================================================
  // SLIDE 4: HIGHER BASKET SIZE — 2x2 BENTO VISUAL CARDS
  // =========================================================================
  const s4 = pptx.addSlide();
  s4.background = { color: WHITE };

  addSlideHeader(
    s4,
    'أدوات تزوّد حجم الفاتورة وتسهّل الشراء',
    'تجربة أسهل لعميلك... وفاتورة أكبر لصيدليتك',
    undefined,
    'كل شاشة في التطبيق مصمّمة لتقليل خطوات الطلب ورفع مبيعات العناية بالبشرة والفيتامينات ذات هامش الربح الأعلى:'
  );

  const bentoCards = [
    {
      x: 4.26,
      y: 2.25,
      badge: '📷',
      title: 'رفع الروشتة بالصورة مباشرة',
      desc: 'العميل يصور الروشتة من الموبايل، يكتب ملاحظاته أو التأمين الطبي، وتوصل واضحة للصيدلي فوراً من غير مشوار ولا لخبطة في الأسماء.',
      img: rxMiniImg,
    },
    {
      x: M,
      y: 2.25,
      badge: '💬',
      title: 'استشارة صيدلي تقفل بيع مباشر',
      desc: 'العميل يسأل الصيدلي في الشات، والصيدلي يرشحله المنتج بكارت فيه الصورة والسعر وزر «أضف للسلة» مباشرة داخل المحادثة.',
      img: chatMiniImg,
    },
    {
      x: 4.26,
      y: 5.75,
      badge: '🚚',
      title: 'شريط التوصيل المجاني + «نقاطي»',
      desc: 'في السلة بيظهر للعميل باقي كام جنيه عشان ياخد توصيل مجاني مع اقتراح منتج بضغطة، بالإضافة لنظام نقاط الولاء (100 نقطة = 10 ج.م. خصم).',
      img: deliveryMiniImg,
    },
    {
      x: M,
      y: 5.75,
      badge: '📖',
      title: 'دفع في 3 خطوات + مدونة طبية تبيع',
      desc: 'العميل يطلب في 3 خطوات (السلة ← العنوان ← الدفع) بدون تسجيل إجباري، ومعاها تتبّع حي في 4 مراحل ومدونة نصائح صحية فيها منتجاتك بالصور.',
      img: stepsMiniImg,
    },
  ];

  const cardW = 3.46;
  const cardH = 3.26;
  bentoCards.forEach((c) => {
    s4.addShape(pptx.ShapeType.roundRect, {
      x: c.x,
      y: c.y,
      w: cardW,
      h: cardH,
      rectRadius: 0.14,
      fill: { color: NEUTRAL_BG },
      line: { color: BORDER, width: 0.8 },
    });
    // Icon square
    s4.addShape(pptx.ShapeType.roundRect, {
      x: c.x + cardW - 0.62,
      y: c.y + 0.2,
      w: 0.44,
      h: 0.44,
      rectRadius: 0.14,
      fill: { color: NAVY },
      line: { color: NAVY, width: 0 },
    });
    s4.addText(c.badge, {
      x: c.x + cardW - 0.62,
      y: c.y + 0.2,
      w: 0.44,
      h: 0.44,
      fontSize: 13,
      align: 'center',
      valign: 'middle',
      margin: 0,
    });
    s4.addText(c.title, {
      x: c.x + 0.18,
      y: c.y + 0.72,
      w: cardW - 0.36,
      h: 0.38,
      fontFace: FONT,
      fontSize: 12,
      bold: true,
      color: NAVY,
      align: 'right',
      rtlMode: true,
      margin: 0,
    });
    s4.addText(c.desc, {
      x: c.x + 0.18,
      y: c.y + 1.12,
      w: cardW - 0.36,
      h: 1.0,
      fontFace: FONT,
      fontSize: 9.5,
      color: MUTED,
      align: 'right',
      valign: 'top',
      rtlMode: true,
      margin: 0,
      lineSpacingMultiple: 1.22,
    });
    addContainedImage(s4, c.img, {
      x: c.x + 0.18,
      y: c.y + 2.18,
      w: cardW - 0.36,
      h: 0.92,
    });
  });

  // Navy Product Page Polish Strip
  s4.addShape(pptx.ShapeType.roundRect, {
    x: M,
    y: 9.28,
    w: CONTENT_W,
    h: 1.28,
    rectRadius: 0.14,
    fill: { color: NAVY },
    line: { color: NAVY, width: 0 },
  });
  s4.addText('★  كل منتج ليه صفحة احترافية (أحجام العبوات، التوفير، والفوائد بالأيقونات)', {
    x: M + 0.24,
    y: 9.45,
    w: CONTENT_W - 0.48,
    h: 0.4,
    fontFace: FONT,
    fontSize: 12,
    bold: true,
    color: WHITE,
    align: 'right',
    rtlMode: true,
    margin: 0,
  });
  s4.addText(
    'تساعد عميلك ياخد قرار الشراء بسرعة في مستحضرات التجميل والفيتامينات بدون تردد.',
    {
      x: M + 0.24,
      y: 9.9,
      w: CONTENT_W - 0.48,
      h: 0.45,
      fontFace: FONT,
      fontSize: 10.5,
      color: LIGHT_TEXT,
      align: 'right',
      rtlMode: true,
      margin: 0,
    }
  );

  addSlideFooter(
    pptx,
    s4,
    'المنتجات والأسعار في الأمثلة تتغير بالكامل حسب كتالوج صيدليتك',
    '4 / 6'
  );

  // =========================================================================
  // SLIDE 5: GRAND SLAM VALUE STACK + TWO-LAYER GUARANTEE
  // =========================================================================
  const s5 = pptx.addSlide();
  s5.background = { color: WHITE };

  addSlideHeader(
    s5,
    `باقة ${brand} الكاملة (بدون مجهود تقني)`,
    'كل اللي محتاجه عشان تطلق تطبيق صيدليتك في 14 يوم',
    undefined,
    'مش بنسلمك تطبيق فاضي ونسيبك — بنجهّز معاك كل حاجة عشان تبدأ تستقبل طلبات من أول يوم:'
  );

  // Core System Navy Header Box
  let stackY = 2.12;
  s5.addShape(pptx.ShapeType.rect, {
    x: M,
    y: stackY,
    w: CONTENT_W,
    h: 1.2,
    fill: { color: NAVY },
    line: { color: NAVY, width: 0.5 },
  });
  s5.addText(
    [
      { text: 'النظام الأساسي', options: { color: MINT, bold: true, fontSize: 9.5, breakLine: true } },
      {
        text: 'تطبيق موبايل كامل باسم صيدليتك ولوجوك (عربي وإنجليزي)',
        options: { color: WHITE, bold: true, fontSize: 12.5, breakLine: true },
      },
      {
        text: 'المنبه + إعادة الطلب + البدائل الذكية + الروشتة + شات الصيدلي + نقاطي + التتبع + المدونة',
        options: { color: LIGHT_TEXT, fontSize: 9.5 },
      },
    ],
    {
      x: 2.2,
      y: stackY + 0.1,
      w: 5.32,
      h: 1.0,
      fontFace: FONT,
      align: 'right',
      valign: 'middle',
      rtlMode: true,
      margin: 0,
      lineSpacingMultiple: 1.18,
    }
  );
  s5.addText(
    [
      { text: 'القيمة السوقية', options: { color: LIGHT_TEXT, fontSize: 8.5, breakLine: true } },
      { text: '35,000 ج.م.', options: { color: MINT, bold: true, fontSize: 12.5 } },
    ],
    {
      x: M + 0.14,
      y: stackY + 0.16,
      w: 1.45,
      h: 0.88,
      fontFace: FONT,
      align: 'left',
      valign: 'middle',
      rtlMode: true,
      margin: 0,
    }
  );
  stackY += 1.2;

  const bonuses = [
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
  ];

  const bRowH = 0.96;
  bonuses.forEach((b) => {
    s5.addShape(pptx.ShapeType.rect, {
      x: M,
      y: stackY,
      w: CONTENT_W,
      h: bRowH,
      fill: { color: WHITE },
      line: { color: BORDER, width: 0.6 },
    });
    // Mint badge
    s5.addShape(pptx.ShapeType.roundRect, {
      x: 6.72,
      y: stackY + 0.16,
      w: 0.82,
      h: 0.3,
      rectRadius: 0.12,
      fill: { color: MINT_BG },
      line: { color: MINT_BG, width: 0 },
    });
    s5.addText(b.num, {
      x: 6.72,
      y: stackY + 0.16,
      w: 0.82,
      h: 0.3,
      fontFace: FONT,
      fontSize: 8.5,
      bold: true,
      color: TEAL,
      align: 'center',
      valign: 'middle',
      rtlMode: true,
      margin: 0,
    });
    s5.addText(
      [
        { text: b.name, options: { color: NAVY, bold: true, fontSize: 10.8, breakLine: true } },
        { text: b.desc, options: { color: MUTED, fontSize: 9.2 } },
      ],
      {
        x: 1.9,
        y: stackY + 0.08,
        w: 4.72,
        h: bRowH - 0.14,
        fontFace: FONT,
        align: 'right',
        valign: 'middle',
        rtlMode: true,
        margin: 0,
        lineSpacingMultiple: 1.15,
      }
    );
    s5.addText(
      [
        { text: b.value, options: { color: '888888', fontSize: 9.5, strike: true, breakLine: true } },
        { text: 'مجاناً', options: { color: TEAL, bold: true, fontSize: 11 } },
      ],
      {
        x: M + 0.14,
        y: stackY + 0.14,
        w: 1.15,
        h: bRowH - 0.28,
        fontFace: FONT,
        align: 'left',
        valign: 'middle',
        rtlMode: true,
        margin: 0,
      }
    );
    stackY += bRowH;
  });

  // Total Value vs Investment Bar
  s5.addShape(pptx.ShapeType.rect, {
    x: M,
    y: stackY,
    w: CONTENT_W,
    h: 1.02,
    fill: { color: NEUTRAL_BG },
    line: { color: BORDER, width: 0.6 },
  });
  s5.addText(
    [
      { text: 'إجمالي القيمة الفعلية للنظام + الـ 4 هدايا: ', options: { color: MUTED, fontSize: 10 } },
      { text: '53,500 ج.م.', options: { color: NAVY, bold: true, fontSize: 10.5, strike: true, breakLine: true } },
      {
        text: 'أقل من تكلفة خسارة 8 عملاء علاج شهري في السنة!',
        options: { color: TEAL, bold: true, fontSize: 10 },
      },
    ],
    {
      x: 3.55,
      y: stackY + 0.12,
      w: 3.98,
      h: 0.78,
      fontFace: FONT,
      align: 'right',
      valign: 'middle',
      rtlMode: true,
      margin: 0,
      lineSpacingMultiple: 1.25,
    }
  );
  // Navy Investment Pill
  s5.addShape(pptx.ShapeType.roundRect, {
    x: M + 0.16,
    y: stackY + 0.14,
    w: 2.7,
    h: 0.74,
    rectRadius: 0.14,
    fill: { color: NAVY },
    line: { color: NAVY, width: 0 },
  });
  s5.addText(
    [
      { text: 'استثمار صيدليتك اليوم', options: { color: MINT, bold: true, fontSize: 8.5, breakLine: true } },
      { text: config.priceLabel, options: { color: WHITE, bold: true, fontSize: 11.5 } },
    ],
    {
      x: M + 0.2,
      y: stackY + 0.16,
      w: 2.62,
      h: 0.7,
      fontFace: FONT,
      align: 'center',
      valign: 'middle',
      rtlMode: true,
      margin: 0,
    }
  );

  // Stacked Two-Layer Guarantee Box
  const gY = 8.42;
  s5.addShape(pptx.ShapeType.roundRect, {
    x: M,
    y: gY,
    w: CONTENT_W,
    h: 2.28,
    rectRadius: 0.14,
    fill: { color: MINT_BG },
    line: { color: MINT, width: 1.6 },
  });
  s5.addText(`🛡  ضمان ${brand} المزدوج — صفر مخاطرة عليك يا دكتور:`, {
    x: M + 0.2,
    y: gY + 0.16,
    w: CONTENT_W - 0.4,
    h: 0.34,
    fontFace: FONT,
    fontSize: 11.5,
    bold: true,
    color: NAVY,
    align: 'right',
    rtlMode: true,
    margin: 0,
  });

  // Inner Guarantee Cards (Right & Left)
  const gCardW = 3.28;
  const gCardH = 1.48;
  [
    {
      x: 4.24,
      title: '1 · شوفه باسمك الأول (خلال 48 ساعة)',
      desc: 'ابعت اسم الصيدلية واللوجو ونجرّبهولك لايف بهويتك على موبايلك مجاناً قبل ما تدفع جنيه واحد.',
    },
    {
      x: M + 0.2,
      title: '2 · إطلاق في 14 يوم + 30 يوم دعم مجاني',
      desc: 'بعد استلام بيانات الفروع، تطبيقك يطلع لايف خلال 14 يوم — ولو اتأخرنا، التجهيز علينا، ومعاك 30 يوم تعديلات مجانية.',
    },
  ].forEach((gc) => {
    s5.addShape(pptx.ShapeType.roundRect, {
      x: gc.x,
      y: gY + 0.6,
      w: gCardW,
      h: gCardH,
      rectRadius: 0.12,
      fill: { color: WHITE },
      line: { color: MINT, width: 0.7 },
    });
    s5.addText(gc.title, {
      x: gc.x + 0.14,
      y: gY + 0.72,
      w: gCardW - 0.28,
      h: 0.36,
      fontFace: FONT,
      fontSize: 10,
      bold: true,
      color: NAVY,
      align: 'right',
      rtlMode: true,
      margin: 0,
    });
    s5.addText(gc.desc, {
      x: gc.x + 0.14,
      y: gY + 1.1,
      w: gCardW - 0.28,
      h: 0.88,
      fontFace: FONT,
      fontSize: 9.3,
      color: MUTED,
      align: 'right',
      valign: 'top',
      rtlMode: true,
      margin: 0,
      lineSpacingMultiple: 1.22,
    });
  });

  addSlideFooter(pptx, s5, 'كل الهدايا الـ 4 مشمولة تلقائياً بدون أي مصاريف مخفية', '5 / 6');

  // =========================================================================
  // SLIDE 6: CUSTOMIZATION 2x3 + 3 STEPS + SCARCITY + DEEP NAVY CTA FOOTER
  // =========================================================================
  const s6 = pptx.addSlide();
  s6.background = { color: WHITE };

  addSlideHeader(s6, 'نجهّزه على مقاس صيدليتك', 'كل تفصيلة بتتضبط حسب طريقة شغلك');

  const customGrid = [
    { title: 'الهوية الكاملة', desc: 'اسم الصيدلية واللوجو والألوان بتوعك فقط' },
    { title: 'الفروع والتوصيل', desc: 'المناطق، مواعيد العمل، وتكلفة التوصيل وحد المجاني' },
    { title: 'لوحة تحكم سهلة', desc: 'استقبال الطلبات، تعديل الأسعار والعروض في ثواني' },
    { title: 'طرق الدفع', desc: 'الدفع عند الاستلام (كاش) أو دفع إلكتروني' },
    { title: 'قواعد الروشتات', desc: 'مراجعة الصيدلي واعتماد البدائل قبل خروج المندوب' },
    { title: 'الربط بنظامك الحالي', desc: 'إمكانية الربط لو عندك برنامج مخزون أو كاشير' },
  ];

  customGrid.forEach((item, idx) => {
    const col = idx % 2; // 0 = right, 1 = left
    const row = Math.floor(idx / 2);
    const cx = col === 0 ? 4.24 : M;
    const cy = 1.48 + row * 0.86;
    const cw = 3.48;
    const ch = 0.74;
    s6.addShape(pptx.ShapeType.roundRect, {
      x: cx,
      y: cy,
      w: cw,
      h: ch,
      rectRadius: 0.12,
      fill: { color: NEUTRAL_BG },
      line: { color: BORDER, width: 0.6 },
    });
    s6.addText(
      [
        { text: item.title, options: { color: NAVY, bold: true, fontSize: 10.5, breakLine: true } },
        { text: item.desc, options: { color: MUTED, fontSize: 9 } },
      ],
      {
        x: cx + 0.14,
        y: cy + 0.08,
        w: cw - 0.28,
        h: ch - 0.16,
        fontFace: FONT,
        align: 'right',
        valign: 'middle',
        rtlMode: true,
        margin: 0,
        lineSpacingMultiple: 1.15,
      }
    );
  });

  // 3 Steps
  s6.addText('نبدأ إزاي؟ (3 خطوات بس)', {
    x: M,
    y: 4.18,
    w: CONTENT_W,
    h: 0.36,
    fontFace: FONT,
    fontSize: 13.5,
    bold: true,
    color: NAVY,
    align: 'right',
    rtlMode: true,
    margin: 0,
  });

  const steps = [
    {
      num: '1',
      title: 'ابعتلنا على واتساب اسم الصيدلية واللوجو (وعدد الفروع)',
      desc: 'مش محتاج أي تحضير أو ورق — رسالة واحدة بس تكفي نبدأ.',
    },
    {
      num: '2',
      title: 'جرّب نسختك الحية باسم صيدليتك خلال 48 ساعة مجاناً',
      desc: 'هتفتح التطبيق على موبايلك وتجرّب بنفسك منبه إعادة الطلب والبدائل والروشتة بهويتك.',
    },
    {
      num: '3',
      title: 'نتفق ونطلق التطبيق وندرّب فريقك خلال 14 يوم',
      desc: 'بعدها نبدأ نطبّق حزمة تحويل عملاء الفرع للتطبيق من أول أسبوع.',
    },
  ];

  steps.forEach((st, idx) => {
    const sy = 4.6 + idx * 0.84;
    s6.addShape(pptx.ShapeType.roundRect, {
      x: M,
      y: sy,
      w: CONTENT_W,
      h: 0.72,
      rectRadius: 0.12,
      fill: { color: NEUTRAL_BG },
      line: { color: BORDER, width: 0.6 },
    });
    // Navy Step Number Square
    s6.addShape(pptx.ShapeType.roundRect, {
      x: SLIDE_W - M - 0.56,
      y: sy + 0.14,
      w: 0.44,
      h: 0.44,
      rectRadius: 0.12,
      fill: { color: NAVY },
      line: { color: NAVY, width: 0 },
    });
    s6.addText(st.num, {
      x: SLIDE_W - M - 0.56,
      y: sy + 0.14,
      w: 0.44,
      h: 0.44,
      fontFace: FONT,
      fontSize: 12,
      bold: true,
      color: MINT,
      align: 'center',
      valign: 'middle',
      margin: 0,
    });
    s6.addText(
      [
        { text: st.title, options: { color: NAVY, bold: true, fontSize: 10.5, breakLine: true } },
        { text: st.desc, options: { color: MUTED, fontSize: 9.2 } },
      ],
      {
        x: M + 0.16,
        y: sy + 0.08,
        w: CONTENT_W - 0.88,
        h: 0.56,
        fontFace: FONT,
        align: 'right',
        valign: 'middle',
        rtlMode: true,
        margin: 0,
        lineSpacingMultiple: 1.15,
      }
    );
  });

  // Scarcity (Right) + Past Work (Left)
  const spY = 7.22;
  const spH = 1.38;
  s6.addShape(pptx.ShapeType.roundRect, {
    x: 4.24,
    y: spY,
    w: 3.48,
    h: spH,
    rectRadius: 0.14,
    fill: { color: WARM_BG },
    line: { color: CORAL, width: 0.9 },
  });
  s6.addText('السعة الشهرية المحدودة', {
    x: 4.4,
    y: spY + 0.14,
    w: 3.16,
    h: 0.28,
    fontFace: FONT,
    fontSize: 10,
    bold: true,
    color: CORAL,
    align: 'right',
    rtlMode: true,
    margin: 0,
  });
  s6.addText(
    [
      {
        text: `لأن فريق ${brand} بيجهز الكتالوج، البدائل، وتدريب الفريق يدوياً لكل صيدلية، بنستقبل `,
        options: { color: NAVY, fontSize: 9.2 },
      },
      { text: '4 صيدليات فقط كل شهر', options: { color: NAVY, bold: true, fontSize: 9.2 } },
      { text: ' لضمان سرعة الإطلاق وجودة الخدمة.', options: { color: NAVY, fontSize: 9.2 } },
    ],
    {
      x: 4.4,
      y: spY + 0.44,
      w: 3.16,
      h: 0.84,
      fontFace: FONT,
      align: 'right',
      valign: 'top',
      rtlMode: true,
      margin: 0,
      lineSpacingMultiple: 1.2,
    }
  );

  s6.addShape(pptx.ShapeType.roundRect, {
    x: M,
    y: spY,
    w: 3.48,
    h: spH,
    rectRadius: 0.14,
    fill: { color: NEUTRAL_BG },
    line: { color: BORDER, width: 0.8 },
  });
  s6.addText('من أعمال فريقنا السابقة', {
    x: M + 0.16,
    y: spY + 0.14,
    w: 3.16,
    h: 0.28,
    fontFace: FONT,
    fontSize: 10,
    bold: true,
    color: TEAL,
    align: 'right',
    rtlMode: true,
    margin: 0,
  });
  s6.addText(
    [
      { text: 'CarCenter', options: { color: NAVY, bold: true, fontSize: 9.4 } },
      { text: ' لإدارة مراكز صيانة السيارات · ', options: { color: NAVY, fontSize: 9.4 } },
      { text: 'نظام إدارة المدارس', options: { color: NAVY, bold: true, fontSize: 9.4 } },
      { text: ' · تطبيق ', options: { color: NAVY, fontSize: 9.4 } },
      { text: '«أوفر جملة»', options: { color: NAVY, bold: true, fontSize: 9.4 } },
      { text: ' لتجارة الجملة.', options: { color: NAVY, fontSize: 9.4 } },
    ],
    {
      x: M + 0.16,
      y: spY + 0.44,
      w: 3.16,
      h: 0.84,
      fontFace: FONT,
      align: 'right',
      valign: 'top',
      rtlMode: true,
      margin: 0,
      lineSpacingMultiple: 1.25,
    }
  );

  // Full-Width Deep Navy Final CTA Footer
  const ctaY = 8.84;
  s6.addShape(pptx.ShapeType.rect, {
    x: 0,
    y: ctaY,
    w: SLIDE_W,
    h: SLIDE_H - ctaY,
    fill: { color: NAVY },
    line: { color: NAVY, width: 0 },
  });
  s6.addShape(pptx.ShapeType.rect, {
    x: 0,
    y: ctaY,
    w: SLIDE_W,
    h: 0.08,
    fill: { color: MINT },
    line: { color: MINT, width: 0 },
  });
  s6.addText('الخطوة الجاية', {
    x: M,
    y: ctaY + 0.24,
    w: CONTENT_W,
    h: 0.26,
    fontFace: FONT,
    fontSize: 10,
    bold: true,
    color: MINT,
    align: 'right',
    rtlMode: true,
    margin: 0,
  });
  s6.addText('عايز تشوف التطبيق باسم صيدليتك خلال 48 ساعة يا دكتور؟', {
    x: M,
    y: ctaY + 0.52,
    w: CONTENT_W,
    h: 0.54,
    fontFace: FONT,
    fontSize: 18,
    bold: true,
    color: WHITE,
    align: 'right',
    rtlMode: true,
    margin: 0,
  });
  s6.addText(
    'ابعتلنا اسم الصيدلية واللوجو على واتساب دلوقتي — المعاينة مجانية 100% بدون أي التزام.',
    {
      x: M,
      y: ctaY + 1.06,
      w: CONTENT_W,
      h: 0.34,
      fontFace: FONT,
      fontSize: 11,
      color: 'E2E8F0',
      align: 'right',
      rtlMode: true,
      margin: 0,
    }
  );
  s6.addShape(pptx.ShapeType.line, {
    x: M,
    y: ctaY + 1.54,
    w: CONTENT_W,
    h: 0,
    line: { color: NAVY_LINE, width: 0.75 },
  });

  // 3-Column Contact Row
  [
    { x: 5.33, label: 'واتساب مباشر', val: config.whatsapp },
    { x: 2.94, label: 'الموقع', val: config.website },
    { x: M, label: 'الإيميل', val: config.email },
  ].forEach((c) => {
    s6.addText(c.label, {
      x: c.x,
      y: ctaY + 1.68,
      w: 2.38,
      h: 0.24,
      fontFace: FONT,
      fontSize: 9.5,
      bold: true,
      color: MINT,
      align: 'right',
      rtlMode: true,
      margin: 0,
    });
    s6.addText(c.val, {
      x: c.x,
      y: ctaY + 1.94,
      w: 2.38,
      h: 0.34,
      fontFace: FONT,
      fontSize: 11.5,
      bold: true,
      color: WHITE,
      align: 'right',
      margin: 0,
    });
  });

  // Bottom bar inside CTA
  s6.addText(`${brand} · عرض خاص للصيدليات في مصر`, {
    x: M + 1.1,
    y: 11.24,
    w: CONTENT_W - 1.1,
    h: 0.28,
    fontFace: FONT,
    fontSize: 8.5,
    color: LIGHT_TEXT,
    align: 'right',
    rtlMode: true,
    margin: 0,
  });
  s6.addText('6 / 6', {
    x: M,
    y: 11.24,
    w: 1.0,
    h: 0.28,
    fontFace: FONT,
    fontSize: 9.5,
    bold: true,
    color: MINT,
    align: 'left',
    margin: 0,
  });

  const safeBrand = brand.replace(/[^a-zA-Z0-9_-]/g, '') || 'CoreFix';
  await pptx.writeFile({
    fileName: `${safeBrand}-Pharmacy-Offer.pptx`,
    compression: true,
  });
}
