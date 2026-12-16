export type Language = 'ar' | 'en';

export type NavTab = 'home' | 'categories' | 'reminders' | 'loyalty' | 'blog' | 'account';

export type CategoryId =
  | 'all'
  | 'medicines'
  | 'skincare'
  | 'vitamins'
  | 'mother-baby'
  | 'devices';

export interface LocalizedText {
  ar: string;
  en: string;
}

export interface ProductPackOption {
  id: string;
  label: LocalizedText;
  price: number;
  originalPrice?: number;
  inStock: boolean;
}

export interface ProductOutcome {
  icon: 'zap' | 'shield' | 'clock' | 'heart' | 'sun' | 'droplet';
  title: LocalizedText;
  sub: LocalizedText;
}

export interface ProductGalleryItem {
  id: string;
  label: LocalizedText;
  image?: string;
  caption?: LocalizedText;
}

export interface Product {
  id: string;
  name: LocalizedText;
  subtitle: LocalizedText;
  brand: string;
  category: Exclude<CategoryId, 'all'>;
  price: number;
  originalPrice?: number;
  rating: number;
  reviewsCount: number;
  inStock: boolean;
  restockEta?: LocalizedText;
  isBestSeller?: boolean;
  isOffer?: boolean;
  dosageInfo: LocalizedText;
  activeIngredient: LocalizedText;
  description: LocalizedText;
  image?: string;
  illustrationKey?: 'baby' | 'device' | 'omega' | 'cleanser';
  pointsEarned: number;
  packOptions?: ProductPackOption[];
  outcomes?: ProductOutcome[];
  buyerConsensus?: LocalizedText;
  gallery?: ProductGalleryItem[];
}

export interface CartItem {
  product: Product;
  quantity: number;
  selectedPackLabel?: LocalizedText;
}

export interface OfferSlide {
  id: string;
  kicker: LocalizedText;
  title: LocalizedText;
  subtitle: LocalizedText;
  cta: LocalizedText;
  promoCode?: string;
  targetCategory?: CategoryId;
  image?: string;
  accentBg: string;
  accentText: string;
  visualType: 'image' | 'bogo' | 'express';
}

export type MealRelation = 'before_meal' | 'after_meal' | 'with_meal' | 'anytime';

export interface MedicationReminder {
  id: string;
  medicineName: LocalizedText;
  dosage: LocalizedText;
  time: LocalizedText;
  hour: number;
  minute: number;
  period: 'AM' | 'PM';
  repeatDays: number[]; // 0 = Sun ... 6 = Sat
  enabled: boolean;
  pillsPerDose: number;
  totalDays: number;
  completedDays: number;
  mealRelation: MealRelation;
  image?: string;
  productId?: string;
  taken: boolean;
}

export interface Article {
  id: string;
  type: 'blog' | 'news';
  title: LocalizedText;
  excerpt: LocalizedText;
  content: LocalizedText[];
  author: LocalizedText;
  date: LocalizedText;
  readTime: LocalizedText;
  category: LocalizedText;
  image?: string;
  relatedProductIds: string[];
}

export interface LoyaltyReward {
  id: string;
  title: LocalizedText;
  description: LocalizedText;
  pointsCost: number;
  discountValue: number;
  code: string;
}

export interface LoyaltyTransaction {
  id: string;
  title: LocalizedText;
  date: LocalizedText;
  points: number;
}

export interface ChatMessage {
  id: string;
  sender: 'pharmacist' | 'user';
  text: string;
  time: string;
  recommendedProductId?: string;
}

export interface OrderTrackingInfo {
  orderNumber: string;
  statusStep: number; // 0..3
  etaMinutes: number;
  courierName: LocalizedText;
  branchName: LocalizedText;
  itemsSummary: LocalizedText;
  totalEgp: number;
}
