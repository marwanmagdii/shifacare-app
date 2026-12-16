import { toPng } from 'html-to-image';
import {
  AlignmentType,
  BorderStyle,
  Document,
  ImageRun,
  Packer,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableLayoutType,
  TableRow,
  TextRun,
  VerticalAlign,
  WidthType,
} from 'docx';

export interface PitchDocxConfig {
  brandName: string;
  priceLabel: string;
  whatsapp: string;
  website: string;
  email: string;
  containerEl: HTMLElement | null;
}

interface CapturedImage {
  data: Uint8Array;
  width: number;
  height: number;
}

const NAVY = '191645';
const NAVY_DIVIDER = '2E2B5F';
const TEAL = '148C76';
const MINT = '43C6AC';
const MINT_BG = 'E8F8F4';
const NEUTRAL_BG = 'F7F7F5';
const WARM_BG = 'FFF6F3';
const CORAL = 'D95D39';
const MUTED = '666666';
const LIGHT_MUTED = 'CBD5E1';
const BORDER_LIGHT = 'E4E4DE';
const WHITE = 'FFFFFF';
const FONT_FAMILY = 'Cairo';

const NO_BORDER = { style: BorderStyle.NONE, size: 0, color: WHITE };
const NO_BORDERS_ALL = {
  top: NO_BORDER,
  bottom: NO_BORDER,
  left: NO_BORDER,
  right: NO_BORDER,
  insideHorizontal: NO_BORDER,
  insideVertical: NO_BORDER,
};

async function captureWidgetPng(
  container: HTMLElement | null,
  key: string,
  backgroundColor?: string
): Promise<CapturedImage | null> {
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
    const base64 = dataUrl.split(',')[1];
    if (!base64) return null;
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return {
      data: bytes,
      width: Math.round(rect.width),
      height: Math.round(rect.height),
    };
  } catch {
    return null;
  }
}

function buildImagePara(
  img: CapturedImage | null,
  maxWidthPx: number,
  maxHeightPx: number,
  alignment: (typeof AlignmentType)[keyof typeof AlignmentType] = AlignmentType.CENTER
): Paragraph | null {
  if (!img) return null;
  const scaleW = maxWidthPx / img.width;
  const scaleH = maxHeightPx / img.height;
  const scale = Math.min(scaleW, scaleH);
  const width = Math.max(40, Math.round(img.width * scale));
  const height = Math.max(24, Math.round(img.height * scale));
  return new Paragraph({
    alignment,
    spacing: { before: 0, after: 0 },
    children: [
      new ImageRun({
        type: 'png',
        data: img.data,
        transformation: { width, height },
      }),
    ],
  });
}

function rtlRun(
  text: string,
  options?: {
    bold?: boolean;
    size?: number;
    color?: string;
    strike?: boolean;
    ltr?: boolean;
  }
) {
  return new TextRun({
    text,
    bold: options?.bold ?? false,
    size: options?.size ?? 20, // half-points (20 = 10pt)
    color: options?.color ?? NAVY,
    strike: options?.strike ?? false,
    font: FONT_FAMILY,
    rightToLeft: !options?.ltr,
  });
}

function rtlPara(
  children: TextRun[] | string,
  options?: {
    before?: number;
    after?: number;
    line?: number;
    alignment?: (typeof AlignmentType)[keyof typeof AlignmentType];
    pageBreakBefore?: boolean;
  }
) {
  const runs = typeof children === 'string' ? [rtlRun(children)] : children;
  return new Paragraph({
    bidirectional: true,
    alignment: options?.alignment ?? AlignmentType.RIGHT,
    pageBreakBefore: options?.pageBreakBefore ?? false,
    spacing: {
      before: options?.before ?? 0,
      after: options?.after ?? 80,
      line: options?.line ?? 270,
    },
    children: runs,
  });
}

function spacerPara(after = 110) {
  return new Paragraph({
    spacing: { before: 0, after },
    children: [new TextRun({ text: '', size: 8 })],
  });
}

function pillBadgeTable(text: string, fill: string, textColor: string, alignRight = true) {
  return new Table({
    visuallyRightToLeft: true,
    alignment: alignRight ? AlignmentType.RIGHT : AlignmentType.LEFT,
    borders: NO_BORDERS_ALL,
    rows: [
      new TableRow({
        children: [
          new TableCell({
            shading: { type: ShadingType.CLEAR, color: 'auto', fill },
            margins: { top: 55, bottom: 55, left: 130, right: 130 },
            borders: {
              top: { style: BorderStyle.SINGLE, size: 4, color: fill },
              bottom: { style: BorderStyle.SINGLE, size: 4, color: fill },
              left: { style: BorderStyle.SINGLE, size: 4, color: fill },
              right: { style: BorderStyle.SINGLE, size: 4, color: fill },
            },
            children: [
              rtlPara([rtlRun(text, { bold: true, size: 17, color: textColor })], {
                after: 0,
                line: 220,
                alignment: AlignmentType.CENTER,
              }),
            ],
          }),
        ],
      }),
    ],
  });
}

function boxedCard(
  children: (Paragraph | Table)[],
  options?: {
    fill?: string;
    borderColor?: string;
    borderSize?: number;
    paddingV?: number;
    paddingH?: number;
  }
) {
  const fill = options?.fill ?? NEUTRAL_BG;
  const borderColor = options?.borderColor ?? BORDER_LIGHT;
  const borderSize = options?.borderSize ?? 6;
  const padV = options?.paddingV ?? 130;
  const padH = options?.paddingH ?? 170;
  return new Table({
    visuallyRightToLeft: true,
    width: { size: 100, type: WidthType.PERCENTAGE },
    layout: TableLayoutType.FIXED,
    borders: {
      top: { style: BorderStyle.SINGLE, size: borderSize, color: borderColor },
      bottom: { style: BorderStyle.SINGLE, size: borderSize, color: borderColor },
      left: { style: BorderStyle.SINGLE, size: borderSize, color: borderColor },
      right: { style: BorderStyle.SINGLE, size: borderSize, color: borderColor },
      insideHorizontal: NO_BORDER,
      insideVertical: NO_BORDER,
    },
    rows: [
      new TableRow({
        children: [
          new TableCell({
            shading: { type: ShadingType.CLEAR, color: 'auto', fill },
            margins: { top: padV, bottom: padV, left: padH, right: padH },
            children,
          }),
        ],
      }),
    ],
  });
}

function pageHeader(
  tag: string,
  titleLine1: string,
  titleLine2?: string,
  subtitle?: string,
  pageBreakBefore = false
) {
  const blocks: Paragraph[] = [
    rtlPara([rtlRun(tag, { bold: true, size: 19, color: TEAL })], {
      pageBreakBefore,
      before: 0,
      after: 40,
      line: 240,
    }),
    rtlPara(
      [
        rtlRun(titleLine1, { bold: true, size: 32, color: NAVY }),
        ...(titleLine2
          ? [new TextRun({ break: 1 }), rtlRun(titleLine2, { bold: true, size: 32, color: TEAL })]
          : []),
      ],
      {
        before: 0,
        after: subtitle ? 70 : 140,
        line: 300,
      }
    ),
  ];
  if (subtitle) {
    blocks.push(
      rtlPara([rtlRun(subtitle, { size: 20, color: MUTED })], {
        before: 0,
        after: 140,
        line: 260,
      })
    );
  }
  return blocks;
}

function pageFooter(leftNote: string, pageNum: string) {
  return new Table({
    visuallyRightToLeft: true,
    width: { size: 100, type: WidthType.PERCENTAGE },
    layout: TableLayoutType.FIXED,
    borders: {
      top: { style: BorderStyle.SINGLE, size: 6, color: BORDER_LIGHT },
      bottom: NO_BORDER,
      left: NO_BORDER,
      right: NO_BORDER,
      insideHorizontal: NO_BORDER,
      insideVertical: NO_BORDER,
    },
    rows: [
      new TableRow({
        children: [
          new TableCell({
            width: { size: 82, type: WidthType.PERCENTAGE },
            margins: { top: 90, bottom: 0, left: 0, right: 0 },
            children: [
              rtlPara([rtlRun(leftNote, { size: 17, color: '888888' })], {
                after: 0,
                alignment: AlignmentType.RIGHT,
              }),
            ],
          }),
          new TableCell({
            width: { size: 18, type: WidthType.PERCENTAGE },
            margins: { top: 90, bottom: 0, left: 0, right: 0 },
            children: [
              rtlPara([rtlRun(pageNum, { bold: true, size: 18, color: NAVY, ltr: true })], {
                after: 0,
                alignment: AlignmentType.LEFT,
              }),
            ],
          }),
        ],
      }),
    ],
  });
}

function tableCell(
  children: (Paragraph | Table)[],
  options?: {
    fill?: string;
    widthPct?: number;
    borderColor?: string;
    noBorders?: boolean;
    padV?: number;
    padH?: number;
    vAlign?:
      | typeof VerticalAlign.TOP
      | typeof VerticalAlign.CENTER
      | typeof VerticalAlign.BOTTOM;
  }
) {
  const bColor = options?.borderColor ?? BORDER_LIGHT;
  const border = options?.noBorders
    ? NO_BORDER
    : { style: BorderStyle.SINGLE, size: 4, color: bColor };
  return new TableCell({
    width: options?.widthPct
      ? { size: options.widthPct, type: WidthType.PERCENTAGE }
      : undefined,
    verticalAlign: options?.vAlign ?? VerticalAlign.TOP,
    shading: options?.fill
      ? { type: ShadingType.CLEAR, color: 'auto', fill: options.fill }
      : undefined,
    margins: {
      top: options?.padV ?? 110,
      bottom: options?.padV ?? 110,
      left: options?.padH ?? 140,
      right: options?.padH ?? 140,
    },
    borders: {
      top: border,
      bottom: border,
      left: border,
      right: border,
    },
    children,
  });
}

export async function exportPitchDeckDocx(config: PitchDocxConfig): Promise<void> {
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
    captureWidgetPng(config.containerEl, 'cover-phone', `#${NAVY}`),
    captureWidgetPng(config.containerEl, 'alarm-card', `#${NEUTRAL_BG}`),
    captureWidgetPng(config.containerEl, 'alternatives-ui', `#${NEUTRAL_BG}`),
    captureWidgetPng(config.containerEl, 'rx-mini', `#${NEUTRAL_BG}`),
    captureWidgetPng(config.containerEl, 'chat-mini', `#${NEUTRAL_BG}`),
    captureWidgetPng(config.containerEl, 'delivery-mini', `#${NEUTRAL_BG}`),
    captureWidgetPng(config.containerEl, 'steps-mini', `#${NEUTRAL_BG}`),
  ]);

  // =========================================================================
  // PAGE 1 (SECTION 1): FULL-BLEED DEEP NAVY COVER WITH REAL MOBILE APP MOCKUP
  // =========================================================================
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

  const coverBulletsTable = new Table({
    visuallyRightToLeft: true,
    width: { size: 100, type: WidthType.PERCENTAGE },
    layout: TableLayoutType.FIXED,
    borders: NO_BORDERS_ALL,
    rows: coverBullets.map((item, idx) => {
      const isLast = idx === coverBullets.length - 1;
      return new TableRow({
        children: [
          new TableCell({
            shading: { type: ShadingType.CLEAR, color: 'auto', fill: NAVY },
            margins: { top: 85, bottom: 95, left: 60, right: 0 },
            borders: {
              top: NO_BORDER,
              left: NO_BORDER,
              right: NO_BORDER,
              bottom: isLast
                ? NO_BORDER
                : { style: BorderStyle.SINGLE, size: 4, color: NAVY_DIVIDER },
            },
            children: [
              rtlPara(
                [
                  rtlRun('●  ', { bold: true, size: 16, color: MINT }),
                  rtlRun(item.title, { bold: true, size: 21, color: WHITE }),
                ],
                { after: 35, line: 240 }
              ),
              rtlPara([rtlRun(item.desc, { size: 18, color: LIGHT_MUTED })], {
                after: 0,
                line: 240,
              }),
            ],
          }),
        ],
      });
    }),
  });

  const phoneVisualPara =
    buildImagePara(coverPhoneImg, 250, 440, AlignmentType.CENTER) ??
    rtlPara([rtlRun('معاينة حية لتطبيق صيدليتك', { bold: true, size: 20, color: MINT })], {
      alignment: AlignmentType.CENTER,
    });

  const coverMasterTable = new Table({
    visuallyRightToLeft: true,
    width: { size: 100, type: WidthType.PERCENTAGE },
    layout: TableLayoutType.FIXED,
    borders: NO_BORDERS_ALL,
    rows: [
      // Top Mint Accent Strip
      new TableRow({
        children: [
          new TableCell({
            shading: { type: ShadingType.CLEAR, color: 'auto', fill: MINT },
            margins: { top: 35, bottom: 35, left: 0, right: 0 },
            borders: NO_BORDERS_ALL,
            children: [new Paragraph({ spacing: { before: 0, after: 0 }, children: [new TextRun({ text: '', size: 4 })] })],
          }),
        ],
      }),
      // Main Navy Body
      new TableRow({
        children: [
          new TableCell({
            shading: { type: ShadingType.CLEAR, color: 'auto', fill: NAVY },
            margins: { top: 260, bottom: 260, left: 320, right: 320 },
            borders: NO_BORDERS_ALL,
            children: [
              // Brand Top Bar (2 columns)
              new Table({
                visuallyRightToLeft: true,
                width: { size: 100, type: WidthType.PERCENTAGE },
                layout: TableLayoutType.FIXED,
                borders: NO_BORDERS_ALL,
                rows: [
                  new TableRow({
                    children: [
                      tableCell(
                        [
                          rtlPara(
                            [
                              rtlRun(`${brand}  `, { bold: true, size: 26, color: WHITE, ltr: true }),
                              rtlRun('·  حلول تطبيقات الصيدليات في مصر', {
                                size: 18,
                                color: LIGHT_MUTED,
                              }),
                            ],
                            { after: 0 }
                          ),
                        ],
                        { fill: NAVY, widthPct: 65, noBorders: true, padV: 20, padH: 0 }
                      ),
                      tableCell(
                        [pillBadgeTable('إطلاق كامل خلال 14 يوم', NAVY_DIVIDER, MINT, false)],
                        {
                          fill: NAVY,
                          widthPct: 35,
                          noBorders: true,
                          padV: 0,
                          padH: 0,
                          vAlign: VerticalAlign.CENTER,
                        }
                      ),
                    ],
                  }),
                ],
              }),

              spacerPara(180),

              // Hero Headline
              rtlPara([rtlRun('عرض خاص لأصحاب الصيدليات في مصر', { bold: true, size: 19, color: MINT })], {
                after: 60,
              }),
              rtlPara(
                [
                  rtlRun('نظام «صيدليتك في جيب عميلك»', { bold: true, size: 48, color: WHITE }),
                  new TextRun({ break: 1 }),
                  rtlRun('خلال 14 يوم فقط', { bold: true, size: 46, color: MINT }),
                ],
                { after: 110, line: 340 }
              ),
              rtlPara(
                [
                  rtlRun(
                    'يا دكتور، خلّي عميل العلاج الشهري يطلب من صيدليتك تلقائياً قبل ما دواؤه يخلص — تطبيق موبايل باسم صيدليتك ولوجوك وألوانك (عربي وإنجليزي) بدون عمولة لأي تطبيق وسيط.',
                    { size: 22, color: 'E2E8F0' }
                  ),
                ],
                { after: 200, line: 290 }
              ),

              // 2-Column Split: 5 Value Bullets (Right) + Real Mobile App Mockup PNG (Left)
              new Table({
                visuallyRightToLeft: true,
                width: { size: 100, type: WidthType.PERCENTAGE },
                layout: TableLayoutType.FIXED,
                borders: NO_BORDERS_ALL,
                rows: [
                  new TableRow({
                    children: [
                      tableCell([coverBulletsTable], {
                        fill: NAVY,
                        widthPct: 53,
                        noBorders: true,
                        padV: 40,
                        padH: 60,
                        vAlign: VerticalAlign.CENTER,
                      }),
                      tableCell([phoneVisualPara], {
                        fill: NAVY,
                        widthPct: 47,
                        noBorders: true,
                        padV: 20,
                        padH: 40,
                        vAlign: VerticalAlign.CENTER,
                      }),
                    ],
                  }),
                ],
              }),

              spacerPara(200),

              // Cover Bottom Footer
              new Table({
                visuallyRightToLeft: true,
                width: { size: 100, type: WidthType.PERCENTAGE },
                layout: TableLayoutType.FIXED,
                borders: {
                  top: { style: BorderStyle.SINGLE, size: 6, color: NAVY_DIVIDER },
                  bottom: NO_BORDER,
                  left: NO_BORDER,
                  right: NO_BORDER,
                  insideHorizontal: NO_BORDER,
                  insideVertical: NO_BORDER,
                },
                rows: [
                  new TableRow({
                    children: [
                      tableCell(
                        [
                          rtlPara(
                            [
                              rtlRun(
                                'نسخة تجريبية باسم صيدليتك خلال 48 ساعة مجاناً قبل أي دفع',
                                { size: 18, color: LIGHT_MUTED }
                              ),
                            ],
                            { after: 0 }
                          ),
                        ],
                        { fill: NAVY, widthPct: 84, noBorders: true, padV: 90, padH: 0 }
                      ),
                      tableCell(
                        [
                          rtlPara([rtlRun('1 / 6', { bold: true, size: 19, color: MINT, ltr: true })], {
                            after: 0,
                            alignment: AlignmentType.LEFT,
                          }),
                        ],
                        { fill: NAVY, widthPct: 16, noBorders: true, padV: 90, padH: 0 }
                      ),
                    ],
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
    ],
  });

  // =========================================================================
  // PAGE 2: COMPARISON TABLE + COST OF INACTION + BRAND OWNERSHIP
  // =========================================================================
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

  const page2: (Paragraph | Table)[] = [
    ...pageHeader(
      'ليه صيدليتك محتاجة تطبيق خاص دلوقتي؟',
      'العميل اللي بياخد علاج شهري بيدفع كل شهر...',
      'السؤال يا دكتور: بيدفع لمين؟',
      'النظام ده مصمّم خصيصاً للصيدليات اللي عندها عملاء علاج مزمن وطلبات توصيل يومية على التليفون والواتساب وبتخسر مبيعات متكررة من غير ما تحس.',
      false
    ),
    new Table({
      visuallyRightToLeft: true,
      width: { size: 100, type: WidthType.PERCENTAGE },
      layout: TableLayoutType.FIXED,
      rows: [
        new TableRow({
          tableHeader: true,
          children: [
            tableCell(
              [
                rtlPara([rtlRun('الوضع الحالي بدون تطبيق', { bold: true, size: 20, color: WHITE })], {
                  after: 0,
                }),
              ],
              { fill: NAVY, widthPct: 50, borderColor: NAVY, padV: 120 }
            ),
            tableCell(
              [
                rtlPara(
                  [rtlRun(`مع تطبيق صيدليتك من ${brand}`, { bold: true, size: 20, color: MINT })],
                  { after: 0 }
                ),
              ],
              { fill: NAVY, widthPct: 50, borderColor: NAVY, padV: 120 }
            ),
          ],
        }),
        ...comparisonRows.map(
          (row, idx) =>
            new TableRow({
              children: [
                tableCell(
                  [rtlPara([rtlRun(row.without, { size: 19, color: MUTED })], { after: 0 })],
                  { fill: idx % 2 === 0 ? WHITE : NEUTRAL_BG, widthPct: 50, padV: 115 }
                ),
                tableCell(
                  [
                    rtlPara([rtlRun(row.withApp, { bold: true, size: 19, color: NAVY })], {
                      after: 0,
                    }),
                  ],
                  { fill: idx % 2 === 0 ? WHITE : NEUTRAL_BG, widthPct: 50, padV: 115 }
                ),
              ],
            })
        ),
      ],
    }),
    spacerPara(140),
    boxedCard(
      [
        rtlPara(
          [
            rtlRun('⚡  احسبها ببساطة يا دكتور (تكلفة إنك تسيب الوضع زي ما هو):', {
              bold: true,
              size: 21,
              color: NAVY,
            }),
          ],
          { after: 60 }
        ),
        rtlPara(
          [
            rtlRun('لو صيدليتك بتخسر كل شهر ', { size: 20, color: NAVY }),
            rtlRun('10 عملاء علاج شهري بس', { bold: true, size: 20, color: NAVY }),
            rtlRun(
              ' (لأن الدوا خلص فجأة أو كان ناقص أو نسوا يطلبوا)، بمتوسط فاتورة 600 ج.م. شهرياً — دول ',
              { size: 20, color: NAVY }
            ),
            rtlRun('72,000 ج.م. مبيعات ضائعة في السنة', { bold: true, size: 21, color: TEAL }),
            rtlRun('! ده غير عمولات تطبيقات التوصيل العامة اللي بتتخصم من هامش ربحك.', {
              size: 20,
              color: NAVY,
            }),
          ],
          { after: 0 }
        ),
      ],
      { fill: MINT_BG, borderColor: MINT, borderSize: 10, paddingV: 140, paddingH: 180 }
    ),
    spacerPara(120),
    boxedCard(
      [
        rtlPara([rtlRun('التطبيق باسمك إنت بس', { bold: true, size: 21, color: NAVY })], {
          after: 50,
        }),
        rtlPara(
          [
            rtlRun(
              'لما العميل يفتح موبايله يلاقي أيقونة صيدليتك، ألوانك، وعروضك أنت — مش قائمة فيها عشرات الصيدليات المنافسة. كده بتبني أصل حقيقي يزود قيمة صيدليتك كل شهر.',
              { size: 19, color: MUTED }
            ),
          ],
          { after: 0 }
        ),
      ],
      { fill: NEUTRAL_BG, borderColor: BORDER_LIGHT, paddingV: 130, paddingH: 180 }
    ),
    spacerPara(160),
    pageFooter(`${brand} · نظام تطبيقات الصيدليات`, '2 / 6'),
  ];

  // =========================================================================
  // PAGE 3: 2 CORE DIFFERENTIATORS WITH REAL EMBEDDED APP UI SCREENSHOTS
  // =========================================================================
  const alarmVisualPara =
    buildImagePara(alarmCardImg, 275, 225, AlignmentType.CENTER) ??
    rtlPara([rtlRun('بطاقة منبه الأدوية وإعادة الطلب', { size: 18, color: TEAL })], {
      alignment: AlignmentType.CENTER,
    });

  const altVisualPara =
    buildImagePara(alternativesImg, 275, 240, AlignmentType.CENTER) ??
    rtlPara([rtlRun('واجهة البدائل الذكية المتوفرة', { size: 18, color: TEAL })], {
      alignment: AlignmentType.CENTER,
    });

  const page3: (Paragraph | Table)[] = [
    ...pageHeader(
      'محرك التكرار وإنقاذ البيعة',
      'ميزتين بيخلّوا التطبيق يشتغل ليك كل يوم — مش وقت الطوارئ بس',
      undefined,
      'معظم التطبيقات بتتمسح بعد أول طلب. النظام بتاعنا فيه سببين حقيقيين يخلّوا العميل متمسك بتطبيق صيدليتك يومياً:',
      true
    ),
    // Feature 1 Card (2 columns: editable copy on right, live Alarm UI PNG on left)
    new Table({
      visuallyRightToLeft: true,
      width: { size: 100, type: WidthType.PERCENTAGE },
      layout: TableLayoutType.FIXED,
      borders: {
        top: { style: BorderStyle.SINGLE, size: 6, color: BORDER_LIGHT },
        bottom: { style: BorderStyle.SINGLE, size: 6, color: BORDER_LIGHT },
        left: { style: BorderStyle.SINGLE, size: 6, color: BORDER_LIGHT },
        right: { style: BorderStyle.SINGLE, size: 6, color: BORDER_LIGHT },
        insideHorizontal: NO_BORDER,
        insideVertical: NO_BORDER,
      },
      rows: [
        new TableRow({
          children: [
            tableCell(
              [
                pillBadgeTable('1 · منبه الجرعات وإعادة الطلب التلقائي', NAVY, MINT, true),
                spacerPara(60),
                rtlPara(
                  [
                    rtlRun('العميل بيفتح تطبيقك كل يوم — ويطلب قبل ما الدوا يخلص', {
                      bold: true,
                      size: 22,
                      color: NAVY,
                    }),
                  ],
                  { after: 75 }
                ),
                rtlPara(
                  [
                    rtlRun('✓  ', { bold: true, size: 19, color: TEAL }),
                    rtlRun('العميل يضبط مواعيد دوائه (عدد الحبوب، قبل/بعد الأكل، ومدة الكورس).', {
                      size: 18,
                      color: '444444',
                    }),
                  ],
                  { after: 60 }
                ),
                rtlPara(
                  [
                    rtlRun('✓  ', { bold: true, size: 19, color: TEAL }),
                    rtlRun('قبل ما الدوا يخلص بـ 4 أيام، يظهر تنبيه ', { size: 18, color: '444444' }),
                    rtlRun('«قرب ينفد»', { bold: true, size: 18, color: CORAL }),
                    rtlRun(' ومعاه زر إعادة الطلب بضغطة واحدة للسلة.', { size: 18, color: '444444' }),
                  ],
                  { after: 60 }
                ),
                rtlPara(
                  [
                    rtlRun('✓  ', { bold: true, size: 19, color: TEAL }),
                    rtlRun('لو الصنف مش متوفر لحظتها، الزر يفتحله البدائل المتوفرة تلقائياً.', {
                      size: 18,
                      color: '444444',
                    }),
                  ],
                  { after: 0 }
                ),
              ],
              {
                fill: NEUTRAL_BG,
                widthPct: 52,
                noBorders: true,
                padV: 140,
                padH: 150,
                vAlign: VerticalAlign.CENTER,
              }
            ),
            tableCell([alarmVisualPara], {
              fill: NEUTRAL_BG,
              widthPct: 48,
              noBorders: true,
              padV: 120,
              padH: 100,
              vAlign: VerticalAlign.CENTER,
            }),
          ],
        }),
      ],
    }),
    spacerPara(140),
    // Feature 2 Card (2 columns: editable copy on right, live Alternatives UI PNG on left)
    new Table({
      visuallyRightToLeft: true,
      width: { size: 100, type: WidthType.PERCENTAGE },
      layout: TableLayoutType.FIXED,
      borders: {
        top: { style: BorderStyle.SINGLE, size: 6, color: BORDER_LIGHT },
        bottom: { style: BorderStyle.SINGLE, size: 6, color: BORDER_LIGHT },
        left: { style: BorderStyle.SINGLE, size: 6, color: BORDER_LIGHT },
        right: { style: BorderStyle.SINGLE, size: 6, color: BORDER_LIGHT },
        insideHorizontal: NO_BORDER,
        insideVertical: NO_BORDER,
      },
      rows: [
        new TableRow({
          children: [
            tableCell(
              [
                pillBadgeTable('2 · نظام البدائل الذكية (مفيش طريق مسدود)', NAVY, MINT, true),
                spacerPara(60),
                rtlPara(
                  [
                    rtlRun('حافظ على البيعة حتى في وقت نواقص الأدوية', {
                      bold: true,
                      size: 22,
                      color: NAVY,
                    }),
                  ],
                  { after: 75 }
                ),
                rtlPara(
                  [
                    rtlRun('✓  ', { bold: true, size: 19, color: TEAL }),
                    rtlRun(
                      'لما عميل يبحث عن صنف ناقص (زي كونجستال أو أوجمنتين أو كاتافلام) مش بيشوف شاشة «لا توجد نتائج».',
                      { size: 18, color: '444444' }
                    ),
                  ],
                  { after: 60 }
                ),
                rtlPara(
                  [
                    rtlRun('✓  ', { bold: true, size: 19, color: TEAL }),
                    rtlRun('التطبيق يعرضله فوراً ', { size: 18, color: '444444' }),
                    rtlRun('«بديل متوفر»', { bold: true, size: 18, color: NAVY }),
                    rtlRun(' موجود فعلاً في صيدليتك بصورته وسعره وزر الإضافة للسلة.', {
                      size: 18,
                      color: '444444',
                    }),
                  ],
                  { after: 60 }
                ),
                rtlPara(
                  [
                    rtlRun('✓  ', { bold: true, size: 19, color: TEAL }),
                    rtlRun('ومعاه زر مباشر «اسأل الصيدلي عن البديل» أو حجز الدواء لليوم التالي.', {
                      size: 18,
                      color: '444444',
                    }),
                  ],
                  { after: 0 }
                ),
              ],
              {
                fill: NEUTRAL_BG,
                widthPct: 52,
                noBorders: true,
                padV: 140,
                padH: 150,
                vAlign: VerticalAlign.CENTER,
              }
            ),
            tableCell([altVisualPara], {
              fill: NEUTRAL_BG,
              widthPct: 48,
              noBorders: true,
              padV: 120,
              padH: 100,
              vAlign: VerticalAlign.CENTER,
            }),
          ],
        }),
      ],
    }),
    spacerPara(140),
    pageFooter('الصور من تصميم التطبيق الحقيقي — تُخصّص باسم وألوان صيدليتك', '3 / 6'),
  ];

  // =========================================================================
  // PAGE 4: 2x2 VISUAL BENTO FEATURE CARDS WITH MINI UI WIDGET CAPTURES
  // =========================================================================
  function bentoFeatureCell(title: string, desc: string, img: CapturedImage | null) {
    const imgPara = buildImagePara(img, 265, 92, AlignmentType.CENTER);
    const items: (Paragraph | Table)[] = [
      rtlPara([rtlRun(title, { bold: true, size: 21, color: NAVY })], { after: 55 }),
      rtlPara([rtlRun(desc, { size: 18, color: MUTED })], { after: imgPara ? 110 : 0, line: 250 }),
    ];
    if (imgPara) items.push(imgPara);
    return tableCell(items, {
      fill: NEUTRAL_BG,
      widthPct: 48,
      borderColor: BORDER_LIGHT,
      padV: 140,
      padH: 150,
    });
  }

  const gutterCell = () =>
    tableCell([new Paragraph({ spacing: { before: 0, after: 0 } })], {
      fill: WHITE,
      widthPct: 4,
      noBorders: true,
      padV: 0,
      padH: 0,
    });

  const page4: (Paragraph | Table)[] = [
    ...pageHeader(
      'أدوات تزوّد حجم الفاتورة وتسهّل الشراء',
      'تجربة أسهل لعميلك... وفاتورة أكبر لصيدليتك',
      undefined,
      'كل شاشة في التطبيق مصمّمة لتقليل خطوات الطلب ورفع مبيعات العناية بالبشرة والفيتامينات ذات هامش الربح الأعلى:',
      true
    ),
    new Table({
      visuallyRightToLeft: true,
      width: { size: 100, type: WidthType.PERCENTAGE },
      layout: TableLayoutType.FIXED,
      borders: NO_BORDERS_ALL,
      rows: [
        new TableRow({
          children: [
            bentoFeatureCell(
              'رفع الروشتة بالصورة مباشرة',
              'العميل يصور الروشتة من الموبايل، يكتب ملاحظاته أو التأمين الطبي، وتوصل واضحة للصيدلي فوراً من غير مشوار ولا لخبطة في الأسماء.',
              rxMiniImg
            ),
            gutterCell(),
            bentoFeatureCell(
              'استشارة صيدلي تقفل بيع مباشر',
              'العميل يسأل الصيدلي في الشات، والصيدلي يرشحله المنتج بكارت فيه الصورة والسعر وزر «أضف للسلة» مباشرة داخل المحادثة.',
              chatMiniImg
            ),
          ],
        }),
      ],
    }),
    spacerPara(120),
    new Table({
      visuallyRightToLeft: true,
      width: { size: 100, type: WidthType.PERCENTAGE },
      layout: TableLayoutType.FIXED,
      borders: NO_BORDERS_ALL,
      rows: [
        new TableRow({
          children: [
            bentoFeatureCell(
              'شريط التوصيل المجاني + «نقاطي»',
              'في السلة بيظهر للعميل باقي كام جنيه عشان ياخد توصيل مجاني مع اقتراح منتج بضغطة، بالإضافة لنظام نقاط الولاء (100 نقطة = 10 ج.م. خصم).',
              deliveryMiniImg
            ),
            gutterCell(),
            bentoFeatureCell(
              'دفع في 3 خطوات + مدونة طبية تبيع',
              'العميل يطلب في 3 خطوات (السلة ← العنوان ← الدفع) بدون تسجيل إجباري، ومعاها تتبّع حي في 4 مراحل ومدونة نصائح صحية بصفحة مستقلة فيها منتجاتك بالصور.',
              stepsMiniImg
            ),
          ],
        }),
      ],
    }),
    spacerPara(140),
    boxedCard(
      [
        rtlPara(
          [
            rtlRun('★  كل منتج ليه صفحة احترافية (أحجام العبوات، التوفير، والفوائد بالأيقونات)', {
              bold: true,
              size: 20,
              color: WHITE,
            }),
          ],
          { after: 45 }
        ),
        rtlPara(
          [
            rtlRun(
              'تساعد عميلك ياخد قرار الشراء بسرعة في مستحضرات التجميل والفيتامينات بدون تردد.',
              { size: 18, color: LIGHT_MUTED }
            ),
          ],
          { after: 0 }
        ),
      ],
      { fill: NAVY, borderColor: NAVY, paddingV: 135, paddingH: 180 }
    ),
    spacerPara(160),
    pageFooter('المنتجات والأسعار في الأمثلة تتغير بالكامل حسب كتالوج صيدليتك', '4 / 6'),
  ];

  // =========================================================================
  // PAGE 5: GRAND SLAM VALUE STACK + 2-LAYER RISK REVERSAL GUARANTEE
  // =========================================================================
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

  const page5: (Paragraph | Table)[] = [
    ...pageHeader(
      `باقة ${brand} الكاملة (بدون مجهود تقني)`,
      'كل اللي محتاجه عشان تطلق تطبيق صيدليتك في 14 يوم',
      undefined,
      'مش بنسلمك تطبيق فاضي ونسيبك — بنجهّز معاك كل حاجة عشان تبدأ تستقبل طلبات من أول يوم:',
      true
    ),
    new Table({
      visuallyRightToLeft: true,
      width: { size: 100, type: WidthType.PERCENTAGE },
      layout: TableLayoutType.FIXED,
      rows: [
        // Core System Row
        new TableRow({
          children: [
            tableCell(
              [
                rtlPara([rtlRun('النظام الأساسي', { bold: true, size: 18, color: MINT })], {
                  after: 35,
                }),
                rtlPara(
                  [
                    rtlRun('تطبيق موبايل كامل باسم صيدليتك ولوجوك (عربي وإنجليزي)', {
                      bold: true,
                      size: 21,
                      color: WHITE,
                    }),
                  ],
                  { after: 35 }
                ),
                rtlPara(
                  [
                    rtlRun(
                      'المنبه + إعادة الطلب + البدائل الذكية + الروشتة + شات الصيدلي + نقاطي + التتبع + المدونة',
                      { size: 17, color: LIGHT_MUTED }
                    ),
                  ],
                  { after: 0 }
                ),
              ],
              { fill: NAVY, widthPct: 76, borderColor: NAVY, padV: 120 }
            ),
            tableCell(
              [
                rtlPara([rtlRun('القيمة السوقية', { size: 16, color: LIGHT_MUTED })], {
                  alignment: AlignmentType.CENTER,
                  after: 30,
                }),
                rtlPara([rtlRun('35,000 ج.م.', { bold: true, size: 21, color: MINT })], {
                  alignment: AlignmentType.CENTER,
                  after: 0,
                }),
              ],
              {
                fill: NAVY,
                widthPct: 24,
                borderColor: NAVY,
                padV: 120,
                vAlign: VerticalAlign.CENTER,
              }
            ),
          ],
        }),
        // 4 Named Bonuses
        ...bonuses.map(
          (b) =>
            new TableRow({
              children: [
                tableCell(
                  [
                    rtlPara(
                      [
                        rtlRun(`🎁 ${b.num}  ·  `, { bold: true, size: 18, color: TEAL }),
                        rtlRun(b.name, { bold: true, size: 19, color: NAVY }),
                      ],
                      { after: 35 }
                    ),
                    rtlPara([rtlRun(b.desc, { size: 17, color: MUTED })], {
                      after: 0,
                      line: 235,
                    }),
                  ],
                  { fill: WHITE, widthPct: 76, padV: 95 }
                ),
                tableCell(
                  [
                    rtlPara([rtlRun(b.value, { size: 17, color: '888888', strike: true })], {
                      alignment: AlignmentType.CENTER,
                      after: 20,
                    }),
                    rtlPara([rtlRun('مجاناً', { bold: true, size: 19, color: TEAL })], {
                      alignment: AlignmentType.CENTER,
                      after: 0,
                    }),
                  ],
                  {
                    fill: WHITE,
                    widthPct: 24,
                    padV: 95,
                    vAlign: VerticalAlign.CENTER,
                  }
                ),
              ],
            })
        ),
        // Total Value vs Today's Investment
        new TableRow({
          children: [
            tableCell(
              [
                rtlPara(
                  [
                    rtlRun('إجمالي القيمة الفعلية للنظام + الـ 4 هدايا: ', {
                      size: 18,
                      color: MUTED,
                    }),
                    rtlRun('53,500 ج.م.', { bold: true, size: 19, color: NAVY, strike: true }),
                  ],
                  { after: 35 }
                ),
                rtlPara(
                  [
                    rtlRun('أقل من تكلفة خسارة 8 عملاء علاج شهري في السنة!', {
                      bold: true,
                      size: 18,
                      color: TEAL,
                    }),
                  ],
                  { after: 0 }
                ),
              ],
              { fill: NEUTRAL_BG, widthPct: 60, padV: 115, vAlign: VerticalAlign.CENTER }
            ),
            tableCell(
              [
                rtlPara([rtlRun('استثمار صيدليتك اليوم', { bold: true, size: 17, color: MINT })], {
                  alignment: AlignmentType.CENTER,
                  after: 30,
                }),
                rtlPara([rtlRun(config.priceLabel, { bold: true, size: 20, color: WHITE })], {
                  alignment: AlignmentType.CENTER,
                  after: 0,
                }),
              ],
              {
                fill: NAVY,
                widthPct: 40,
                borderColor: NAVY,
                padV: 115,
                vAlign: VerticalAlign.CENTER,
              }
            ),
          ],
        }),
      ],
    }),
    spacerPara(130),
    // Two-Layer Guarantee Box with 2 White Inner Cards
    boxedCard(
      [
        rtlPara(
          [
            rtlRun(`🛡  ضمان ${brand} المزدوج — صفر مخاطرة عليك يا دكتور:`, {
              bold: true,
              size: 21,
              color: NAVY,
            }),
          ],
          { after: 90 }
        ),
        new Table({
          visuallyRightToLeft: true,
          width: { size: 100, type: WidthType.PERCENTAGE },
          layout: TableLayoutType.FIXED,
          borders: NO_BORDERS_ALL,
          rows: [
            new TableRow({
              children: [
                tableCell(
                  [
                    rtlPara(
                      [rtlRun('1 · شوفه باسمك الأول (خلال 48 ساعة)', { bold: true, size: 19, color: NAVY })],
                      { after: 45 }
                    ),
                    rtlPara(
                      [
                        rtlRun(
                          'ابعت اسم الصيدلية واللوجو ونجرّبهولك لايف بهويتك على موبايلك مجاناً قبل ما تدفع جنيه واحد.',
                          { size: 18, color: MUTED }
                        ),
                      ],
                      { after: 0 }
                    ),
                  ],
                  { fill: WHITE, widthPct: 48, borderColor: MINT, padV: 105, padH: 130 }
                ),
                tableCell([new Paragraph({ spacing: { before: 0, after: 0 } })], {
                  fill: MINT_BG,
                  widthPct: 4,
                  noBorders: true,
                  padV: 0,
                  padH: 0,
                }),
                tableCell(
                  [
                    rtlPara(
                      [
                        rtlRun('2 · إطلاق في 14 يوم + 30 يوم دعم مجاني', {
                          bold: true,
                          size: 19,
                          color: NAVY,
                        }),
                      ],
                      { after: 45 }
                    ),
                    rtlPara(
                      [
                        rtlRun(
                          'بعد استلام بيانات الفروع، تطبيقك يطلع لايف خلال 14 يوم — ولو اتأخرنا، التجهيز علينا، ومعاك 30 يوم تعديلات مجانية بعد الإطلاق.',
                          { size: 18, color: MUTED }
                        ),
                      ],
                      { after: 0 }
                    ),
                  ],
                  { fill: WHITE, widthPct: 48, borderColor: MINT, padV: 105, padH: 130 }
                ),
              ],
            }),
          ],
        }),
      ],
      { fill: MINT_BG, borderColor: MINT, borderSize: 12, paddingV: 130, paddingH: 150 }
    ),
    spacerPara(120),
    pageFooter('كل الهدايا الـ 4 مشمولة تلقائياً بدون أي مصاريف مخفية', '5 / 6'),
  ];

  // =========================================================================
  // PAGE 6: CUSTOMIZATION 2x3 + 3 STEPS + SCARCITY + DEEP NAVY CTA FOOTER
  // =========================================================================
  const customPairs: Array<[{ title: string; desc: string }, { title: string; desc: string }]> = [
    [
      { title: 'الهوية الكاملة', desc: 'اسم الصيدلية واللوجو والألوان بتوعك فقط' },
      { title: 'الفروع والتوصيل', desc: 'المناطق، مواعيد العمل، وتكلفة التوصيل وحد المجاني' },
    ],
    [
      { title: 'لوحة تحكم سهلة', desc: 'استقبال الطلبات، تعديل الأسعار والعروض في ثواني' },
      { title: 'طرق الدفع', desc: 'الدفع عند الاستلام (كاش) أو دفع إلكتروني' },
    ],
    [
      { title: 'قواعد الروشتات', desc: 'مراجعة الصيدلي واعتماد البدائل قبل خروج المندوب' },
      { title: 'الربط بنظامك الحالي', desc: 'إمكانية الربط لو عندك برنامج مخزون أو كاشير' },
    ],
  ];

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

  const page6: (Paragraph | Table)[] = [
    ...pageHeader(
      'نجهّزه على مقاس صيدليتك',
      'كل تفصيلة بتتضبط حسب طريقة شغلك',
      undefined,
      undefined,
      true
    ),
    ...customPairs.flatMap(([left, right], i) => [
      new Table({
        visuallyRightToLeft: true,
        width: { size: 100, type: WidthType.PERCENTAGE },
        layout: TableLayoutType.FIXED,
        borders: NO_BORDERS_ALL,
        rows: [
          new TableRow({
            children: [
              tableCell(
                [
                  rtlPara([rtlRun(left.title, { bold: true, size: 19, color: NAVY })], { after: 30 }),
                  rtlPara([rtlRun(left.desc, { size: 17, color: MUTED })], { after: 0 }),
                ],
                { fill: NEUTRAL_BG, widthPct: 48, borderColor: BORDER_LIGHT, padV: 95, padH: 130 }
              ),
              gutterCell(),
              tableCell(
                [
                  rtlPara([rtlRun(right.title, { bold: true, size: 19, color: NAVY })], { after: 30 }),
                  rtlPara([rtlRun(right.desc, { size: 17, color: MUTED })], { after: 0 }),
                ],
                { fill: NEUTRAL_BG, widthPct: 48, borderColor: BORDER_LIGHT, padV: 95, padH: 130 }
              ),
            ],
          }),
        ],
      }),
      ...(i < customPairs.length - 1 ? [spacerPara(75)] : []),
    ]),

    rtlPara([rtlRun('نبدأ إزاي؟ (3 خطوات بس)', { bold: true, size: 23, color: NAVY })], {
      before: 140,
      after: 80,
    }),

    ...steps.flatMap((s, idx) => [
      new Table({
        visuallyRightToLeft: true,
        width: { size: 100, type: WidthType.PERCENTAGE },
        layout: TableLayoutType.FIXED,
        borders: {
          top: { style: BorderStyle.SINGLE, size: 4, color: BORDER_LIGHT },
          bottom: { style: BorderStyle.SINGLE, size: 4, color: BORDER_LIGHT },
          left: { style: BorderStyle.SINGLE, size: 4, color: BORDER_LIGHT },
          right: { style: BorderStyle.SINGLE, size: 4, color: BORDER_LIGHT },
          insideHorizontal: NO_BORDER,
          insideVertical: NO_BORDER,
        },
        rows: [
          new TableRow({
            children: [
              tableCell(
                [
                  rtlPara([rtlRun(s.num, { bold: true, size: 22, color: MINT, ltr: true })], {
                    alignment: AlignmentType.CENTER,
                    after: 0,
                  }),
                ],
                {
                  fill: NAVY,
                  widthPct: 9,
                  borderColor: NAVY,
                  padV: 95,
                  padH: 40,
                  vAlign: VerticalAlign.CENTER,
                }
              ),
              tableCell(
                [
                  rtlPara([rtlRun(s.title, { bold: true, size: 19, color: NAVY })], { after: 25 }),
                  rtlPara([rtlRun(s.desc, { size: 17, color: MUTED })], { after: 0 }),
                ],
                {
                  fill: NEUTRAL_BG,
                  widthPct: 91,
                  noBorders: true,
                  padV: 90,
                  padH: 140,
                }
              ),
            ],
          }),
        ],
      }),
      ...(idx < steps.length - 1 ? [spacerPara(70)] : []),
    ]),

    spacerPara(110),

    // Scarcity + Past Work side by side
    new Table({
      visuallyRightToLeft: true,
      width: { size: 100, type: WidthType.PERCENTAGE },
      layout: TableLayoutType.FIXED,
      borders: NO_BORDERS_ALL,
      rows: [
        new TableRow({
          children: [
            tableCell(
              [
                rtlPara([rtlRun('السعة الشهرية المحدودة', { bold: true, size: 18, color: CORAL })], {
                  after: 40,
                }),
                rtlPara(
                  [
                    rtlRun(
                      `لأن فريق ${brand} بيجهز الكتالوج، البدائل، وتدريب الفريق يدوياً لكل صيدلية، بنستقبل `,
                      { size: 17, color: NAVY }
                    ),
                    rtlRun('4 صيدليات فقط كل شهر', { bold: true, size: 17, color: NAVY }),
                    rtlRun(' لضمان سرعة الإطلاق وجودة الخدمة.', { size: 17, color: NAVY }),
                  ],
                  { after: 0, line: 235 }
                ),
              ],
              { fill: WARM_BG, widthPct: 48, borderColor: CORAL, padV: 105, padH: 130 }
            ),
            gutterCell(),
            tableCell(
              [
                rtlPara([rtlRun('من أعمال فريقنا السابقة', { bold: true, size: 18, color: TEAL })], {
                  after: 40,
                }),
                rtlPara(
                  [
                    rtlRun('CarCenter', { bold: true, size: 17, color: NAVY, ltr: true }),
                    rtlRun(' لإدارة مراكز صيانة السيارات · ', { size: 17, color: NAVY }),
                    rtlRun('نظام إدارة المدارس', { bold: true, size: 17, color: NAVY }),
                    rtlRun(' · تطبيق ', { size: 17, color: NAVY }),
                    rtlRun('«أوفر جملة»', { bold: true, size: 17, color: NAVY }),
                    rtlRun(' لتجارة الجملة.', { size: 17, color: NAVY }),
                  ],
                  { after: 0, line: 235 }
                ),
              ],
              { fill: NEUTRAL_BG, widthPct: 48, borderColor: BORDER_LIGHT, padV: 105, padH: 130 }
            ),
          ],
        }),
      ],
    }),

    spacerPara(120),

    // Deep Navy Final CTA Footer
    boxedCard(
      [
        rtlPara([rtlRun('الخطوة الجاية', { bold: true, size: 18, color: MINT })], { after: 35 }),
        rtlPara(
          [
            rtlRun('عايز تشوف التطبيق باسم صيدليتك خلال 48 ساعة يا دكتور؟', {
              bold: true,
              size: 27,
              color: WHITE,
            }),
          ],
          { after: 55 }
        ),
        rtlPara(
          [
            rtlRun(
              'ابعتلنا اسم الصيدلية واللوجو على واتساب دلوقتي — المعاينة مجانية 100% بدون أي التزام.',
              { size: 19, color: 'E2E8F0' }
            ),
          ],
          { after: 110 }
        ),
        new Table({
          visuallyRightToLeft: true,
          width: { size: 100, type: WidthType.PERCENTAGE },
          layout: TableLayoutType.FIXED,
          borders: {
            top: { style: BorderStyle.SINGLE, size: 6, color: NAVY_DIVIDER },
            bottom: NO_BORDER,
            left: NO_BORDER,
            right: NO_BORDER,
            insideHorizontal: NO_BORDER,
            insideVertical: NO_BORDER,
          },
          rows: [
            new TableRow({
              children: [
                tableCell(
                  [
                    rtlPara([rtlRun('واتساب مباشر', { bold: true, size: 16, color: MINT })], {
                      after: 25,
                    }),
                    rtlPara(
                      [rtlRun(config.whatsapp, { bold: true, size: 20, color: WHITE, ltr: true })],
                      { after: 0 }
                    ),
                  ],
                  { fill: NAVY, widthPct: 33, noBorders: true, padV: 90, padH: 40 }
                ),
                tableCell(
                  [
                    rtlPara([rtlRun('الموقع', { bold: true, size: 16, color: MINT })], {
                      after: 25,
                    }),
                    rtlPara(
                      [rtlRun(config.website, { bold: true, size: 19, color: WHITE, ltr: true })],
                      { after: 0 }
                    ),
                  ],
                  { fill: NAVY, widthPct: 33, noBorders: true, padV: 90, padH: 40 }
                ),
                tableCell(
                  [
                    rtlPara([rtlRun('الإيميل', { bold: true, size: 16, color: MINT })], {
                      after: 25,
                    }),
                    rtlPara(
                      [rtlRun(config.email, { bold: true, size: 18, color: WHITE, ltr: true })],
                      { after: 0 }
                    ),
                  ],
                  { fill: NAVY, widthPct: 34, noBorders: true, padV: 90, padH: 40 }
                ),
              ],
            }),
          ],
        }),
        rtlPara(
          [
            rtlRun(`${brand} · عرض خاص للصيدليات في مصر   `, { size: 16, color: LIGHT_MUTED }),
            rtlRun('  |  6 / 6', { bold: true, size: 17, color: MINT, ltr: true }),
          ],
          { before: 60, after: 0 }
        ),
      ],
      { fill: NAVY, borderColor: MINT, borderSize: 10, paddingV: 150, paddingH: 200 }
    ),
  ];

  const doc = new Document({
    title: `${brand} — عرض تطبيقات الصيدليات`,
    creator: brand,
    description: 'عرض مبيعات نظام تطبيق الصيدلية في 14 يوم (6 صفحات بتصميم كامل)',
    sections: [
      // Section 1: Edge-to-edge Deep Navy Cover
      {
        properties: {
          page: {
            size: { width: 11906, height: 16838 }, // A4
            margin: { top: 240, right: 260, bottom: 240, left: 260 },
          },
        },
        children: [coverMasterTable],
      },
      // Section 2: Pages 2 to 6 (Clean Magazine A4 Margins)
      {
        properties: {
          page: {
            size: { width: 11906, height: 16838 }, // A4
            margin: { top: 480, right: 520, bottom: 440, left: 520 },
          },
        },
        children: [...page2, ...page3, ...page4, ...page5, ...page6],
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  const safeBrand = brand.replace(/[^a-zA-Z0-9_-]/g, '') || 'CoreFix';
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${safeBrand}-Pharmacy-Offer.docx`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}
