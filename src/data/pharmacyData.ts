import type {
  Article,
  CategoryId,
  LocalizedText,
  LoyaltyReward,
  LoyaltyTransaction,
  MedicationReminder,
  OfferSlide,
  OrderTrackingInfo,
  Product,
} from '../types/pharmacy';

import heroWinterCareImg from '../assets/images/hero_winter_care_1797258779612.jpg';
import productSunscreenImg from '../assets/images/product_skincare_spf_1797258780686.jpg';
import productVitaminCImg from '../assets/images/product_vitamin_c_1797258783229.jpg';
import productPainReliefImg from '../assets/images/product_pain_relief_1797258786129.jpg';
import blogWinterImmunityImg from '../assets/images/blog_winter_immunity_1797258784796.jpg';
import blogFluPreventionImg from '../assets/images/blog_flu_prevention_1797258785266.jpg';

export const ASSETS = {
  heroWinterCare: heroWinterCareImg,
  productSunscreen: productSunscreenImg,
  productVitaminC: productVitaminCImg,
  productPainRelief: productPainReliefImg,
  blogWinterImmunity: blogWinterImmunityImg,
  blogFluPrevention: blogFluPreventionImg,
};

export const CATEGORIES: { id: CategoryId; label: LocalizedText }[] = [
  { id: 'all', label: { ar: 'الكل', en: 'All' } },
  { id: 'medicines', label: { ar: 'الأدوية', en: 'Medicines' } },
  { id: 'skincare', label: { ar: 'عناية بالبشرة', en: 'Skincare' } },
  { id: 'vitamins', label: { ar: 'فيتامينات', en: 'Vitamins' } },
  { id: 'mother-baby', label: { ar: 'الأم والطفل', en: 'Mother & Baby' } },
  { id: 'devices', label: { ar: 'أجهزة طبية', en: 'Medical Devices' } },
];

/* Page 28 Playbook: Clarity-first hero headlines (What it is + Who it's for + Why it's better) */
export const OFFER_SLIDES: OfferSlide[] = [
  {
    id: 'winter-offers',
    kicker: { ar: 'خصم حتى 35%', en: 'Up to 35% Off' },
    title: {
      ar: 'ترطيب وحماية البشرة الجافة في الشتاء',
      en: 'Winter Hydration & SPF for Dry Skin',
    },
    subtitle: {
      ar: 'منتجات أصلية موصى بها من أطباء الجلدية · توصيل خلال 30 دقيقة',
      en: 'Dermatologist-tested skincare · 30-min express delivery',
    },
    cta: { ar: 'تصفح العروض', en: 'Browse Offers' },
    targetCategory: 'skincare',
    image: ASSETS.heroWinterCare,
    accentBg: 'bg-gradient-to-l from-[#EEF5FC] via-[#F7FAFE] to-white',
    accentText: 'text-[#0B53A8]',
    visualType: 'image',
  },
  {
    id: 'bogo-supplements',
    kicker: { ar: 'عرض 1 + 1 مجاناً', en: 'Buy 1 Get 1 Free' },
    title: {
      ar: 'فيتامينات المناعة اليومية للأسرة بالكامل',
      en: 'Daily Immunity Vitamins for the Family',
    },
    subtitle: {
      ar: 'فيتامين سي وزنك وأوميجا 3 · كود SAVE10 لخصم فوري',
      en: 'Vitamin C, Zinc & Omega-3 · Use SAVE10 at checkout',
    },
    cta: { ar: 'استخدم الكود', en: 'Apply Code' },
    promoCode: 'SAVE10',
    targetCategory: 'vitamins',
    image: ASSETS.productVitaminC,
    accentBg: 'bg-gradient-to-l from-[#FFF6EC] via-[#FFFBF5] to-white',
    accentText: 'text-[#B45309]',
    visualType: 'bogo',
  },
  {
    id: 'express-rx',
    kicker: { ar: 'توصيل خلال 30 دقيقة', en: '30-Min Delivery' },
    title: {
      ar: 'اصرف روشتتك من البيت بمراجعة صيدلي معتمد',
      en: 'Order Your Prescription Reviewed by a Pharmacist',
    },
    subtitle: {
      ar: 'ارفع صورة الروشتة في ثوانٍ لمراجعة صيدلي وتوصيل خلال 30 دقيقة',
      en: 'Upload your prescription in seconds for pharmacist review & 30-min dispatch',
    },
    cta: { ar: 'ارفع الروشتة', en: 'Upload Rx' },
    image: ASSETS.blogFluPrevention,
    accentBg: 'bg-gradient-to-l from-[#EAF7F2] via-[#F4FBF8] to-white',
    accentText: 'text-[#0F766E]',
    visualType: 'express',
  },
];

export const PRODUCTS: Product[] = [
  {
    id: 'panadol-advance',
    name: { ar: 'بنادول أدفانس (Panadol)', en: 'Panadol Advance 500mg' },
    subtitle: { ar: '24 قرص · راحة سريعة خلال 15 دقيقة', en: '24 Caplets · Relief in 15 min' },
    brand: 'GSK',
    category: 'medicines',
    price: 75,
    originalPrice: 90,
    rating: 4.9,
    reviewsCount: 412,
    inStock: true,
    isBestSeller: true,
    dosageInfo: {
      ar: 'قرص إلى قرصين كل 4–6 ساعات عند اللزوم (بحد أقصى 8 أقراص يومياً).',
      en: '1–2 caplets every 4–6 hours as needed (max 8 caplets in 24 hours).',
    },
    activeIngredient: { ar: 'باراسيتامول 500 مجم بتقنية أوبتي زورب', en: 'Paracetamol 500mg Optizorb' },
    description: {
      ar: 'مسكن سريع وفعّال للصداع، آلام الجسم، وارتفاع الحرارة بلطف على المعدة.',
      en: 'Fast-acting pain and fever relief engineered for gentle stomach absorption.',
    },
    image: ASSETS.productPainRelief,
    pointsEarned: 8,
    buyerConsensus: {
      ar: '96% من العملاء: مفعول سريع ولطيف على المعدة',
      en: '96% of buyers: fast relief & gentle on stomach',
    },
    packOptions: [
      { id: '12', label: { ar: '12 قرص', en: '12 Caps' }, price: 42, inStock: false },
      { id: '24', label: { ar: '24 قرص', en: '24 Caps' }, price: 75, originalPrice: 90, inStock: true },
      { id: '48', label: { ar: '48 قرص · توفير', en: '48 Caps · Value' }, price: 135, originalPrice: 170, inStock: true },
    ],
    outcomes: [
      {
        icon: 'zap',
        title: { ar: 'يخفف الصداع بسرعة', en: 'Fast headache relief' },
        sub: { ar: 'امتصاص خلال 15 دقيقة', en: 'Starts in 15 min' },
      },
      {
        icon: 'heart',
        title: { ar: 'لطيف على المعدة', en: 'Gentle on stomach' },
        sub: { ar: 'آمن على معدة فارغة', en: 'Safe without food' },
      },
      {
        icon: 'clock',
        title: { ar: 'تأثير ممتد', en: 'Lasts up to 6 hrs' },
        sub: { ar: 'طوال يوم العمل', en: 'All-day comfort' },
      },
      {
        icon: 'shield',
        title: { ar: 'بدون نعاس', en: 'Non-drowsy' },
        sub: { ar: 'مناسب للقيادة والعمل', en: 'Stay focused' },
      },
    ],
    gallery: [
      { id: 'front', label: { ar: 'العبوة', en: 'Box' }, image: ASSETS.productPainRelief },
      { id: 'pack', label: { ar: 'الأقراص', en: 'Caplets' }, image: ASSETS.blogFluPrevention },
      { id: 'guide', label: { ar: 'الجرعة', en: 'Dosage' }, image: ASSETS.productPainRelief },
    ],
  },
  {
    id: 'laroche-sunscreen',
    name: { ar: 'لاروش بوزيه واقي شمس', en: 'Derma-Sol SPF 50+ Fluid' },
    subtitle: { ar: 'SPF 50+ · 50 مل للبشرة الحساسة', en: '50ml · Sensitive Skin' },
    brand: 'La Roche-Posay',
    category: 'skincare',
    price: 420,
    originalPrice: 525,
    rating: 4.9,
    reviewsCount: 289,
    inStock: true,
    isBestSeller: true,
    isOffer: true,
    dosageInfo: {
      ar: 'يُوضع قبل التعرض للشمس بـ 15 دقيقة ويُجدد كل ساعتين.',
      en: 'Apply generously 15 minutes before sun exposure and reapply every 2 hours.',
    },
    activeIngredient: { ar: 'فلاتر حماية واسعة UVA/UVB + مياه حرارية', en: 'Broad-Spectrum UV Filters + Thermal Water' },
    description: {
      ar: 'تركيبة خفيفة غير دهنية توفر حماية فائقة دون ترك أثر أبيض.',
      en: 'Ultra-lightweight invisible fluid offering high protection without white cast.',
    },
    image: ASSETS.productSunscreen,
    pointsEarned: 42,
    buyerConsensus: {
      ar: '94% من العملاء: لا يترك أثراً أبيض أو ملمساً دهنياً',
      en: '94% of buyers: zero white cast & non-greasy',
    },
    packOptions: [
      { id: '50ml', label: { ar: '50 مل', en: '50 ml' }, price: 420, originalPrice: 525, inStock: true },
      { id: '100ml', label: { ar: '100 مل · عائلي', en: '100 ml · Value' }, price: 740, originalPrice: 950, inStock: true },
      { id: 'tinted', label: { ar: '50 مل · تينتد', en: '50 ml · Tinted' }, price: 450, inStock: false },
    ],
    outcomes: [
      {
        icon: 'sun',
        title: { ar: 'يمنع التصبغات', en: 'Prevents dark spots' },
        sub: { ar: 'حماية SPF 50+ قصوى', en: 'Ultra UVA/UVB shield' },
      },
      {
        icon: 'droplet',
        title: { ar: 'بدون لمعان أو أثر أبيض', en: 'Invisible finish' },
        sub: { ar: 'يمتص في ثوانٍ', en: 'Absorbs in seconds' },
      },
      {
        icon: 'shield',
        title: { ar: 'آمن للبشرة الحساسة', en: 'Sensitive-skin safe' },
        sub: { ar: 'خالي من العطور', en: 'Fragrance-free' },
      },
      {
        icon: 'clock',
        title: { ar: 'مقاوم للماء والعرق', en: 'Sweat & water proof' },
        sub: { ar: 'مثالي للخروج اليومي', en: 'Built for outdoors' },
      },
    ],
    gallery: [
      { id: 'front', label: { ar: 'العبوة', en: 'Bottle' }, image: ASSETS.productSunscreen },
      { id: 'routine', label: { ar: 'الروتين', en: 'Routine' }, image: ASSETS.heroWinterCare },
      { id: 'detail', label: { ar: 'القوام', en: 'Texture' }, image: ASSETS.productSunscreen },
    ],
  },
  {
    id: 'vitamin-c-1000',
    name: { ar: 'فيتامين سي 1000 مجم', en: 'Vitamin C 1000mg Complex' },
    subtitle: { ar: '90 كبسولة · دعم المناعة اليومي', en: '90 Capsules · Immune Support' },
    brand: 'Natural Wellness',
    category: 'vitamins',
    price: 110,
    originalPrice: 140,
    rating: 4.8,
    reviewsCount: 196,
    inStock: true,
    isBestSeller: true,
    isOffer: true,
    dosageInfo: {
      ar: 'كبسولة واحدة يومياً بعد وجبة الإفطار مع كوب ماء.',
      en: 'Take 1 capsule daily after breakfast with a glass of water.',
    },
    activeIngredient: { ar: 'حمض الأسكوربيك 1000 مجم + زنك 10 مجم', en: 'Ascorbic Acid 1000mg + Zinc 10mg' },
    description: {
      ar: 'يدعم مناعة الجسم الطبيعية ويقلل الشعور بالإرهاق خلال فصل الشتاء.',
      en: 'Supports natural immune defenses and antioxidant recovery all season.',
    },
    image: ASSETS.productVitaminC,
    pointsEarned: 11,
    buyerConsensus: {
      ar: '92% من العملاء: نشاط أعلى ونزلات برد أقل في الشتاء',
      en: '92% of buyers: stronger winter energy & immunity',
    },
    packOptions: [
      { id: '30', label: { ar: '30 كبسولة', en: '30 Caps' }, price: 55, inStock: true },
      { id: '90', label: { ar: '90 كبسولة · 3 شهور', en: '90 Caps · 3 Mo' }, price: 110, originalPrice: 140, inStock: true },
    ],
    outcomes: [
      {
        icon: 'shield',
        title: { ar: 'يقوي المناعة يومياً', en: 'Daily immune shield' },
        sub: { ar: 'فيتامين سي + زنك', en: 'Vitamin C + Zinc' },
      },
      {
        icon: 'zap',
        title: { ar: 'يقلل الإرهاق والتعب', en: 'Fights fatigue' },
        sub: { ar: 'نشاط طوال اليوم', en: 'All-day vitality' },
      },
      {
        icon: 'clock',
        title: { ar: 'كبسولة واحدة فقط', en: 'Once daily' },
        sub: { ar: 'تكفي 3 أشهر كاملة', en: '3-month supply' },
      },
      {
        icon: 'heart',
        title: { ar: 'نضارة البشرة', en: 'Supports collagen' },
        sub: { ar: 'مضاد أكسدة طبيعي', en: 'Antioxidant boost' },
      },
    ],
    gallery: [
      { id: 'front', label: { ar: 'العبوة', en: 'Bottle' }, image: ASSETS.productVitaminC },
      { id: 'tips', label: { ar: 'الفوائد', en: 'Benefits' }, image: ASSETS.blogWinterImmunity },
      { id: 'pack', label: { ar: 'المكونات', en: 'Label' }, image: ASSETS.productVitaminC },
    ],
  },
  {
    id: 'hydra-barrier-set',
    name: { ar: 'مجموعة ترطيب البشرة الشتوية', en: 'Winter Barrier Repair Kit' },
    subtitle: { ar: 'كريم حاجز البشرة + سيروم هيالورونيك', en: 'Barrier Cream + Hydra Serum' },
    brand: 'DermaCare',
    category: 'skincare',
    price: 590,
    originalPrice: 780,
    rating: 4.9,
    reviewsCount: 154,
    inStock: true,
    isBestSeller: true,
    isOffer: true,
    dosageInfo: {
      ar: '3 قطرات من السيروم صباحاً ومساءً يليها كريم الترطيب.',
      en: 'Apply 3 drops of serum morning and evening followed by barrier cream.',
    },
    activeIngredient: { ar: 'سيراميد + حمض الهيالورونيك + فيتامين B5', en: 'Ceramides + Hyaluronic Acid + Vitamin B5' },
    description: {
      ar: 'ترميم مكثف للبشرة الجافة والحساسة من برد الشتاء وتقوية الحاجز الطبيعي.',
      en: 'Intensive winter hydration restoring dry, stressed skin barriers.',
    },
    image: ASSETS.heroWinterCare,
    pointsEarned: 59,
    buyerConsensus: {
      ar: '97% من العملاء: نعومة ملحوظة من أول أسبوع استخدام',
      en: '97% of buyers: visibly softer skin in week 1',
    },
    packOptions: [
      { id: 'kit', label: { ar: 'المجموعة كاملة', en: 'Full 3-Pc Kit' }, price: 590, originalPrice: 780, inStock: true },
      { id: 'cream', label: { ar: 'الكريم فقط', en: 'Cream Only' }, price: 320, inStock: true },
    ],
    outcomes: [
      {
        icon: 'droplet',
        title: { ar: 'ترطيب عميق 48 ساعة', en: '48-hr deep hydration' },
        sub: { ar: 'هيالورونيك + B5', en: 'Hyaluronic + B5' },
      },
      {
        icon: 'shield',
        title: { ar: 'يرمم حاجز البشرة', en: 'Repairs skin barrier' },
        sub: { ar: '3 أنواع سيراميد', en: 'Triple ceramides' },
      },
      {
        icon: 'heart',
        title: { ar: 'يهدئ الاحمرار فوراً', en: 'Calms redness fast' },
        sub: { ar: 'مناسب لبرد الشتاء', en: 'Winter-proof care' },
      },
      {
        icon: 'zap',
        title: { ar: 'توفير 190 ج.م.', en: 'Save 190 EGP' },
        sub: { ar: 'أوفر من الشراء منفرداً', en: 'Bundle savings' },
      },
    ],
    gallery: [
      { id: 'kit', label: { ar: 'المجموعة', en: 'Full Kit' }, image: ASSETS.heroWinterCare },
      { id: 'spf', label: { ar: 'الروتين', en: 'Pair With' }, image: ASSETS.productSunscreen },
    ],
  },
  {
    id: 'omega-3-plus',
    name: { ar: 'أوميجا 3 بلس النقي', en: 'Pure Omega-3 Fish Oil' },
    subtitle: { ar: '60 كبسولة جيلاتينية · صحة القلب', en: '60 Softgels · Heart & Focus' },
    brand: 'Nordic Pharma',
    category: 'vitamins',
    price: 245,
    originalPrice: 295,
    rating: 4.7,
    reviewsCount: 132,
    inStock: true,
    isOffer: true,
    dosageInfo: {
      ar: 'كبسولة إلى كبسولتين يومياً مع الوجبة الرئيسية.',
      en: '1–2 softgels daily with your main meal.',
    },
    activeIngredient: { ar: 'زيت سمك نقي 1000 مجم (EPA + DHA)', en: 'Purified Fish Oil 1000mg (EPA + DHA)' },
    description: {
      ar: 'يدعم صحة القلب والمفاصل والتركيز الذهني دون طعم متبقي.',
      en: 'Molecularly distilled omega-3 supporting cardiovascular and cognitive clarity.',
    },
    illustrationKey: 'omega',
    pointsEarned: 25,
    buyerConsensus: {
      ar: '91% من العملاء: بدون أي طعم أو رائحة سمك بعد البلع',
      en: '91% of buyers: zero fishy aftertaste',
    },
    outcomes: [
      {
        icon: 'heart',
        title: { ar: 'يدعم صحة القلب', en: 'Heart protection' },
        sub: { ar: 'EPA + DHA نقي', en: 'Pure EPA + DHA' },
      },
      {
        icon: 'zap',
        title: { ar: 'يرفع التركيز والذاكرة', en: 'Sharper focus' },
        sub: { ar: 'تغذية يومية للمخ', en: 'Daily brain fuel' },
      },
      {
        icon: 'shield',
        title: { ar: 'بدون طعم متبقي', en: 'Zero aftertaste' },
        sub: { ar: 'كبسولات مغلفة', en: 'Coated softgels' },
      },
      {
        icon: 'clock',
        title: { ar: 'يكفي شهرين', en: '2-month supply' },
        sub: { ar: '60 كبسولة نقية', en: '60 softgels' },
      },
    ],
  },
  {
    id: 'baby-gentle-wash',
    name: { ar: 'غسول لطيف لبشرة الأطفال', en: 'Gentle Baby Bath & Wash' },
    subtitle: { ar: '400 مل · خالي من الدموع والعطور', en: '400ml · Tear-Free Formula' },
    brand: 'Mustela Care',
    category: 'mother-baby',
    price: 290,
    rating: 4.8,
    reviewsCount: 118,
    inStock: true,
    dosageInfo: {
      ar: 'مناسب للاستخدام اليومي منذ اليوم الأول للولادة.',
      en: 'Suitable for daily gentle cleansing from newborn stage.',
    },
    activeIngredient: { ar: 'خلاصة الأفوكادو + بانثينول مهدئ', en: 'Avocado Perseose + Soothing Panthenol' },
    description: {
      ar: 'ينظف بشرة الطفل وشعره بلطف مع الحفاظ على الرطوبة الطبيعية.',
      en: 'Cleanses delicate infant skin and scalp while locking in natural hydration.',
    },
    illustrationKey: 'baby',
    pointsEarned: 29,
    buyerConsensus: {
      ar: '98% من الأمهات: لطيف جداً ولا يسبب دموعاً أو جفافاً',
      en: '98% of moms: tear-free & ultra-gentle on newborns',
    },
  },
  {
    id: 'digital-bp-monitor',
    name: { ar: 'جهاز قياس الضغط الرقمي الذكي', en: 'Smart Digital BP Monitor' },
    subtitle: { ar: 'ذاكرة 120 قراءة · كشف عدم انتظام النبض', en: '120 Memory · Arrhythmia Alert' },
    brand: 'Omron Med',
    category: 'devices',
    price: 1150,
    originalPrice: 1350,
    rating: 4.9,
    reviewsCount: 87,
    inStock: true,
    isOffer: true,
    dosageInfo: {
      ar: 'يُقاس الضغط بعد الراحة 5 دقائق في وضعية الجلوس.',
      en: 'Measure after resting 5 minutes seated with arm at heart level.',
    },
    activeIngredient: { ar: 'معتمد إكلينيكياً بدقة طبية عالية', en: 'Clinically Validated Oscillometric Sensor' },
    description: {
      ar: 'شاشة واضحة كبيرة وكفة مريحة للذراع لمتابعة الضغط المنزلي بدقة.',
      en: 'Large crisp display and comfort cuff for effortless home blood pressure tracking.',
    },
    illustrationKey: 'device',
    pointsEarned: 115,
    buyerConsensus: {
      ar: '95% من العملاء: قراءات دقيقة مطابقة لعيادة الطبيب',
      en: '95% of buyers: clinic-grade accuracy at home',
    },
  },
  {
    id: 'ceramide-cleanser',
    name: { ar: 'غسول وجه لطيف بالسيراميد', en: 'Hydrating Ceramide Cleanser' },
    subtitle: { ar: '236 مل · للبشرة العادية والجافة', en: '236ml · Normal to Dry Skin' },
    brand: 'CeraDerm',
    category: 'skincare',
    price: 340,
    rating: 4.8,
    reviewsCount: 204,
    inStock: true,
    dosageInfo: {
      ar: 'يُدلك بلطف على بشرة مبللة صباحاً ومساءً ثم يُشطف.',
      en: 'Massage onto wet skin morning and night, then rinse thoroughly.',
    },
    activeIngredient: { ar: '3 أنواع سيراميد أساسية + نياسيناميد', en: '3 Essential Ceramides + Niacinamide' },
    description: {
      ar: 'ينقي المسام دون تجفيف البشرة ويحافظ على نعومتها طوال اليوم.',
      en: 'Removes impurities without stripping moisture or disrupting the skin barrier.',
    },
    illustrationKey: 'cleanser',
    pointsEarned: 34,
  },
  /* Page 15 Playbook: Show sold-out popular item transparently (never dead-end — pre-order + alternatives!) */
  {
    id: 'augmentin-1g',
    name: { ar: 'بنادول كولد آند فلو نايت', en: 'Panadol Cold & Flu Night' },
    subtitle: { ar: '24 قرص · راحة ليلية من البرد والاحتقان', en: '24 Caplets · Nighttime Flu Relief' },
    brand: 'GSK',
    category: 'medicines',
    price: 95,
    rating: 4.9,
    reviewsCount: 318,
    inStock: false,
    restockEta: { ar: 'يتوفر غداً الساعة 10 صباحاً', en: 'Back in stock tomorrow 10 AM' },
    dosageInfo: {
      ar: 'قرصان قبل النوم مع كوب ماء (بحد أقصى 8 أقراص يومياً).',
      en: '2 caplets before bedtime with water (max 8 caplets in 24 hours).',
    },
    activeIngredient: { ar: 'باراسيتامول + مضاد احتقان ومهدئ ليلي', en: 'Paracetamol + Decongestant Night Complex' },
    description: {
      ar: 'يخفف احتقان الأنف والصداع والحمى ليلاً لنوم هادئ ومريح أثناء نزلات البرد.',
      en: 'Relieves nasal congestion, fever, and aches overnight for restful recovery.',
    },
    image: ASSETS.blogFluPrevention,
    pointsEarned: 10,
    buyerConsensus: {
      ar: '95% من العملاء: نوم هادئ بدون احتقان من أول ليلة',
      en: '95% of buyers: clear breathing all night',
    },
  },
];

export const INITIAL_REMINDERS: MedicationReminder[] = [
  {
    id: 'rem-1',
    medicineName: { ar: 'أوجمنتين 1 جم', en: 'Augmentin 1g' },
    dosage: { ar: 'قرص واحد بعد الأكل', en: '1 tablet after eating' },
    time: { ar: '08:30 م', en: '08:30 PM' },
    hour: 8,
    minute: 30,
    period: 'PM',
    repeatDays: [0, 1, 2, 3, 4, 5, 6],
    enabled: true,
    pillsPerDose: 1,
    totalDays: 7,
    completedDays: 3,
    mealRelation: 'after_meal',
    image: ASSETS.productPainRelief,
    taken: false,
  },
  {
    id: 'rem-2',
    medicineName: { ar: 'كونترولوك 40 مجم', en: 'Controloc 40mg' },
    dosage: { ar: 'قرص قبل الإفطار بنصف ساعة', en: '1 tablet before breakfast' },
    time: { ar: '08:00 ص', en: '08:00 AM' },
    hour: 8,
    minute: 0,
    period: 'AM',
    repeatDays: [0, 1, 2, 3, 4, 5, 6],
    enabled: true,
    pillsPerDose: 1,
    totalDays: 14,
    completedDays: 6,
    mealRelation: 'before_meal',
    image: ASSETS.productSunscreen,
    taken: true,
  },
  {
    id: 'rem-3',
    medicineName: { ar: 'فيتامين سي 1000 + زنك', en: 'Vitamin C 1000 + Zinc' },
    dosage: { ar: '2 كبسولة مع الغداء', en: '2 capsules with lunch' },
    time: { ar: '02:30 م', en: '02:30 PM' },
    hour: 2,
    minute: 30,
    period: 'PM',
    repeatDays: [0, 1, 3, 5],
    enabled: true,
    pillsPerDose: 2,
    totalDays: 30,
    completedDays: 11,
    mealRelation: 'with_meal',
    image: ASSETS.productVitaminC,
    productId: 'vitamin-c-1000',
    taken: false,
  },
];

export const ARTICLES: Article[] = [
  {
    id: 'winter-immunity-tips',
    type: 'blog',
    title: {
      ar: '5 نصائح لتعزيز المناعة في الشتاء',
      en: '5 Pharmacist-Backed Tips to Boost Winter Immunity',
    },
    excerpt: {
      ar: 'خطوات يومية بسيطة من التغذية والنوم والفيتامينات لتقوية دفاعات جسمك الطبيعية.',
      en: 'Simple daily habits combining hydration, vitamin C, and sleep hygiene for resilient winter defense.',
    },
    content: [
      {
        ar: 'مع انخفاض درجات الحرارة في فصل الشتاء، يزداد التعرض لنزلات البرد والفيروسات الموسمية. يبدأ دعم المناعة الحقيقي بالانتظام على الترطيب الدافئ مثل مشروب الزنجبيل بالليمون والعسل الطبيعي.',
        en: 'As temperatures dip, seasonal colds become more common. True immune support begins with consistent hydration—warm ginger, lemon, and honey infusions soothe airways while supplying antioxidants.',
      },
      {
        ar: 'احرص على الحصول على 7 إلى 8 ساعات نوم عميق يومياً، لأن الخلايا المناعية تتجدد بكفاءة أعلى خلال النوم المنتظم. كما يُنصح بتناول فيتامين سي 1000 مجم مع الزنك بعد الإفطار لدعم الاستجابة المناعية.',
        en: 'Prioritize 7–8 hours of restorative sleep nightly, when immune memory cells regenerate most effectively. Pairing Vitamin C 1000mg with Zinc after breakfast strengthens daily resilience.',
      },
      {
        ar: 'لا تنسَ العناية بحاجز البشرة خلال الهواء البارد الجاف باستخدام مرطب غني بالسيراميد وواقي شمس نهاري حتى في الأيام الغائمة.',
        en: 'Do not overlook your skin barrier during crisp winter air—apply a ceramide-rich moisturizer and broad-spectrum SPF even on overcast mornings.',
      },
    ],
    author: { ar: 'د. سارة المنصوري · صيدلانية إكلينيكية', en: 'Dr. Sara El-Mansoury · Clinical Pharmacist' },
    date: { ar: '12 ديسمبر 2026', en: 'Dec 12, 2026' },
    readTime: { ar: '4 دقائق قراءة', en: '4 min read' },
    category: { ar: 'المدونة الصحية', en: 'Health Blog' },
    image: ASSETS.blogWinterImmunity,
    relatedProductIds: ['vitamin-c-1000', 'hydra-barrier-set'],
  },
  {
    id: 'flu-prevention-guidelines',
    type: 'news',
    title: {
      ar: 'أحدث الإرشادات الصحية للوقاية من الأنفلونزا',
      en: 'Updated 2026 Guidelines for Seasonal Flu Prevention',
    },
    excerpt: {
      ar: 'توصيات طبية محدثة حول لقاح الأنفلونزا الموسمي ومتى يجب استشارة الصيدلي فوراً.',
      en: 'Key clinical recommendations on seasonal vaccination timing and early symptom management.',
    },
    content: [
      {
        ar: 'أصدرت الهيئات الصحية أحدث إرشادات موسم الشتاء، مؤكدةً أن التطعيم السنوي ضد الأنفلونزا يظل الوسيلة الأكثر أماناً وفعالية لتقليل حدة الأعراض والمضاعفات خصوصاً لكبار السن والأطفال.',
        en: 'Updated seasonal public health advisories reinforce that the annual flu vaccine remains the safest, most effective defense against severe winter symptoms, particularly for seniors and children.',
      },
      {
        ar: 'عند الشعور بأعراض مبكرة مثل ارتفاع الحرارة أو تكسير الجسم، يُفضل البدء بالراحة التامة، شرب السوائل بكثرة، واستخدام مسكن آمن مثل الباراسيتامول بالجرعة الموصى بها وتجنب المضادات الحيوية دون وصفة طبية.',
        en: 'At the first signs of fever or body aches, rest immediately, increase fluid intake, use weight-appropriate paracetamol, and avoid unprescribed antibiotics.',
      },
    ],
    author: { ar: 'فريق الأخبار الطبية · شفاء كير', en: 'Medical News Desk · ShifaCare' },
    date: { ar: '14 ديسمبر 2026', en: 'Dec 14, 2026' },
    readTime: { ar: '3 دقائق قراءة', en: '3 min read' },
    category: { ar: 'أخبار طبية', en: 'Medical News' },
    image: ASSETS.blogFluPrevention,
    relatedProductIds: ['panadol-advance', 'vitamin-c-1000'],
  },
  {
    id: 'sunscreen-in-winter',
    type: 'blog',
    title: {
      ar: 'لماذا تحتاج واقي الشمس في الشتاء أيضاً؟',
      en: 'Why Daily SPF Matters Just as Much in Winter',
    },
    excerpt: {
      ar: 'أشعة UVA تخترق السحب والزجاج طوال العام — تعرّف على الروتين الصحيح لبشرتك.',
      en: 'UVA rays penetrate winter clouds and windows year-round—learn how to protect collagen daily.',
    },
    content: [
      {
        ar: 'يعتقد الكثيرون أن واقي الشمس مخصص للصيف فقط، إلا أن أشعة UVA المسؤولة عن التصبغات وشيخوخة البشرة تظل قوية حتى في الأيام الشتوية الغائمة.',
        en: 'Many assume sunscreen is seasonal, yet UVA wavelengths responsible for dark spots and photoaging remain constant even through winter cloud cover.',
      },
      {
        ar: 'اختيار تركيبة خفيفة مثل واقي شمس SPF 50+ بعد المرطب الصباحي يحمي البشرة دون انسداد المسام ويحافظ على نضارتها.',
        en: 'Layering a lightweight SPF 50+ fluid over your morning moisturizer shields skin without heaviness or clogged pores.',
      },
    ],
    author: { ar: 'د. ندى طارق · خبيرة العناية بالبشرة', en: 'Dr. Nada Tarek · Dermocosmetics Lead' },
    date: { ar: '10 ديسمبر 2026', en: 'Dec 10, 2026' },
    readTime: { ar: '3 دقائق قراءة', en: '3 min read' },
    category: { ar: 'عناية بالبشرة', en: 'Skincare Blog' },
    image: ASSETS.productSunscreen,
    relatedProductIds: ['laroche-sunscreen', 'ceramide-cleanser'],
  },
  {
    id: 'smart-bp-news',
    type: 'news',
    title: {
      ar: 'إطلاق خدمة متابعة الضغط والسكري المنزلية في فروع القاهرة',
      en: 'Home Blood Pressure & Refill Program Expands Across Cairo',
    },
    excerpt: {
      ar: 'خدمة جديدة تتيح ربط تذكيرات أدويتك المزمنة بتوصيل تلقائي شهري مع خصم نقاطي.',
      en: 'Link chronic medication reminders with automated monthly refills and automatic loyalty rewards.',
    },
    content: [
      {
        ar: 'أعلنت صيدلية شفاء كير عن توسع خدمة المتابعة الدورية لأمراض الضغط والسكري في المعادي والتجمع والزمالك، مع إمكانية جدولة إعادة صرف الروشتة الشهرية بضغطة زر.',
        en: 'ShifaCare Pharmacy has expanded its monthly refill and home monitoring support across Maadi, New Cairo, and Zamalek, enabling one-tap recurring prescription fulfillment.',
      },
      {
        ar: 'يحصل المشتركون على نقاط مضاعفة ضمن برنامج نقاطي واستشارة مجانية كل شهر لمراجعة الجرعات والتفاعلات الدوائية.',
        en: 'Enrolled patients earn double loyalty points plus a complimentary monthly pharmacist consultation to review interactions and dosage.',
      },
    ],
    author: { ar: 'أخبار شفاء كير', en: 'ShifaCare Announcements' },
    date: { ar: '08 ديسمبر 2026', en: 'Dec 8, 2026' },
    readTime: { ar: '2 دقائق قراءة', en: '2 min read' },
    category: { ar: 'أخبار الصيدلية', en: 'Pharmacy News' },
    image: ASSETS.heroWinterCare,
    relatedProductIds: ['digital-bp-monitor', 'omega-3-plus'],
  },
];

export const LOYALTY_REWARDS: LoyaltyReward[] = [
  {
    id: 'rew-10',
    title: { ar: 'خصم 10 ج.م. على فاتورتك', en: '10 EGP Instant Invoice Discount' },
    description: {
      ar: 'استبدل 100 نقطة مباشرة في السلة أو قول للفرع وانت بتدفع',
      en: 'Redeem 100 points directly in cart or at any pharmacy branch',
    },
    pointsCost: 100,
    discountValue: 10,
    code: 'PTS10',
  },
  {
    id: 'rew-delivery',
    title: { ar: 'توصيل فوري مجاني', en: 'Free 30-Min Express Delivery' },
    description: {
      ar: 'توصيل مجاني لطلبك القادم خلال 30 دقيقة بدون حد أدنى',
      en: 'Complimentary express dispatch on your next order, no minimum',
    },
    pointsCost: 60,
    discountValue: 25,
    code: 'FREEDEL',
  },
  {
    id: 'rew-skincare',
    title: { ar: 'قسيمة عناية بالبشرة 25 ج.م.', en: '25 EGP Skincare Voucher' },
    description: {
      ar: 'صالحة على جميع منتجات لاروش بوزيه والسيراميد',
      en: 'Valid on all dermatological skincare & SPF collections',
    },
    pointsCost: 150,
    discountValue: 25,
    code: 'SKIN25',
  },
];

export const INITIAL_LOYALTY_HISTORY: LoyaltyTransaction[] = [
  {
    id: 'tx-1',
    title: { ar: 'طلب #SC-4082 · أدوية وفيتامينات', en: 'Order #SC-4082 · Vitamins & Care' },
    date: { ar: '10 ديسمبر · 06:15 م', en: 'Dec 10 · 6:15 PM' },
    points: 45,
  },
  {
    id: 'tx-2',
    title: { ar: 'مكافأة رفع أول روشتة إلكترونية', en: 'First Digital Prescription Bonus' },
    date: { ar: '04 ديسمبر · 01:40 م', en: 'Dec 4 · 1:40 PM' },
    points: 35,
  },
  {
    id: 'tx-3',
    title: { ar: 'مكافأة إكمال منبه الأدوية 7 أيام', en: '7-Day Medicine Reminder Streak' },
    date: { ar: '29 نوفمبر · 09:00 ص', en: 'Nov 29 · 9:00 AM' },
    points: 20,
  },
];

export const INITIAL_ORDER_TRACKING: OrderTrackingInfo = {
  orderNumber: '#SC-4109',
  statusStep: 2, // 0: Received, 1: Pharmacist Verified, 2: Out for Delivery, 3: Delivered
  etaMinutes: 15,
  courierName: { ar: 'كابتن كريم محمود', en: 'Karim Mahmoud' },
  branchName: { ar: 'فرع المعادي — شارع 9', en: 'Maadi Branch — Road 9' },
  itemsSummary: { ar: 'بنادول أدفانس + فيتامين سي 1000 مجم', en: 'Panadol Advance + Vitamin C 1000mg' },
  totalEgp: 185,
};
