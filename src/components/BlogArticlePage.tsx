import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calendar,
  Clock,
  Plus,
  ShieldCheck,
  ShoppingCart,
} from 'lucide-react';
import type { Article, Language, Product } from '../types/pharmacy';
import { ProductVisual } from './ProductVisual';

interface BlogArticlePageProps {
  article: Article;
  allArticles: Article[];
  products: Product[];
  lang: Language;
  cartCount: number;
  getQty: (productId: string) => number;
  onBack: () => void;
  onOpenCart: () => void;
  onAddProduct: (product: Product) => void;
  onSelectProduct: (product: Product) => void;
  onSelectArticle: (article: Article) => void;
}

export function BlogArticlePage({
  article,
  allArticles,
  products,
  lang,
  cartCount,
  getQty,
  onBack,
  onOpenCart,
  onAddProduct,
  onSelectProduct,
  onSelectArticle,
}: BlogArticlePageProps) {
  const isRtl = lang === 'ar';
  const BackArrow = isRtl ? ArrowRight : ArrowLeft;
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const lastScrollRef = useRef(0);
  const [headerHidden, setHeaderHidden] = useState(false);

  useEffect(() => {
    setHeaderHidden(false);
    lastScrollRef.current = 0;
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
  }, [article.id]);

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const y = el.scrollTop;
    const delta = y - lastScrollRef.current;
    if (y < 44) {
      setHeaderHidden(false);
    } else if (delta > 10 && y > 72) {
      setHeaderHidden(true);
    } else if (delta < -6) {
      setHeaderHidden(false);
    }
    lastScrollRef.current = y;
  };

  const relatedProducts = products.filter((p) => article.relatedProductIds.includes(p.id));
  const otherArticles = allArticles.filter((a) => a.id !== article.id).slice(0, 3);

  return (
    <motion.div
      key={article.id}
      initial={{ opacity: 0, x: isRtl ? -26 : 26 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: isRtl ? -26 : 26 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      className="absolute inset-0 z-40 bg-[#F7F7F5] text-[#191645] flex flex-col overflow-hidden"
      role="region"
      aria-label={article.title[lang]}
    >
      {/* ==================== SMART AUTO-HIDE 48px TOP BAR ==================== */}
      <header
        className={`absolute top-0 inset-x-0 z-20 h-12 px-3 bg-white/95 backdrop-blur-md border-b border-black/5 flex items-center justify-between gap-2 transition-transform duration-200 ${
          headerHidden ? '-translate-y-full' : 'translate-y-0'
        }`}
      >
        <button
          type="button"
          onClick={onBack}
          aria-label={lang === 'ar' ? 'رجوع' : 'Go back'}
          className="h-9 px-2 rounded-xl text-[#191645] hover:bg-[#F7F7F5] inline-flex items-center gap-1.5 text-xs font-bold transition-colors cursor-pointer shrink-0"
        >
          <BackArrow className="w-4 h-4" />
          <span>{lang === 'ar' ? 'المدونة' : 'Blog'}</span>
        </button>

        <p className="text-xs font-bold text-[#191645] truncate">
          {article.category[lang]}
        </p>

        <button
          type="button"
          onClick={onOpenCart}
          aria-label={lang === 'ar' ? 'سلة المشتريات' : 'Shopping cart'}
          className="relative w-9 h-9 rounded-lg flex items-center justify-center text-[#191645] hover:bg-[#F7F7F5] transition-colors cursor-pointer shrink-0"
        >
          <ShoppingCart className="w-4.5 h-4.5" />
          {cartCount > 0 && (
            <span className="absolute top-1 end-1 min-w-[15px] h-[15px] px-0.5 rounded-full bg-[#191645] text-[#43C6AC] text-[9.5px] font-bold flex items-center justify-center tabular-nums">
              {cartCount}
            </span>
          )}
        </button>
      </header>

      {/* ==================== FULL-PAGE SCROLLABLE ARTICLE WORKSPACE ==================== */}
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto overscroll-contain no-scrollbar px-3 pt-[58px] pb-7 space-y-3"
      >
        {/* Hero Cover Photo */}
        {article.image && (
          <div className="relative aspect-[16/10] w-full rounded-2xl overflow-hidden bg-[#191645]">
            <img
              src={article.image}
              alt={article.title[lang]}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-black/15" aria-hidden="true" />
            <div className="absolute top-2.5 start-2.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#191645]/90 text-[#43C6AC] text-[10.5px] font-bold">
              <BookOpen className="w-3 h-3" />
              <span>{article.category[lang]}</span>
            </div>
            <div className="absolute bottom-2.5 end-2.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white/90 text-[#191645] text-[10px] font-bold tabular-nums">
              <Clock className="w-3 h-3 text-[#148C76]" />
              <span>{article.readTime[lang]}</span>
            </div>
          </div>
        )}

        {/* Article Headline & Author Bento Card */}
        <div className="bento-card p-3.5 space-y-2.5">
          <h1 className="text-[16px] font-bold text-[#191645] leading-snug">
            {article.title[lang]}
          </h1>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px]">
            <span className="inline-flex items-center gap-1 font-bold text-[#148C76]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#43C6AC] shrink-0" />
              {article.author[lang]}
            </span>
            <span className="inline-flex items-center gap-1 text-[#888888] tabular-nums">
              <Calendar className="w-3 h-3 shrink-0" />
              {article.date[lang]}
            </span>
          </div>

          <p className="text-xs text-[#191645] font-medium leading-relaxed bg-[#E8F8F4]/75 border-s-[3px] border-[#43C6AC] px-3 py-2 rounded-e-xl">
            {article.excerpt[lang]}
          </p>
        </div>

        {/* Full Article Content */}
        <article className="bento-card p-4 space-y-3 text-[13px] text-[#191645]/85 leading-[1.8]">
          {article.content.map((para, idx) => (
            <p key={idx}>{para[lang]}</p>
          ))}
        </article>

        {/* Recommended Medicines & Products WITH PRODUCT IMAGES */}
        {relatedProducts.length > 0 && (
          <section className="bento-tray p-2.5 space-y-2">
            <div className="flex items-center justify-between px-1">
              <h2 className="text-xs font-bold text-[#191645]">
                {lang === 'ar' ? 'أدوية ومنتجات موصى بها في المقال' : 'Recommended Medicines'}
              </h2>
              <span className="text-[10.5px] font-bold text-[#148C76]">
                {lang === 'ar' ? 'توصيل خلال 30 د' : '30-min delivery'}
              </span>
            </div>

            <div className="space-y-2">
              {relatedProducts.map((prod) => {
                const qty = getQty(prod.id);
                return (
                  <div
                    key={prod.id}
                    className="bento-card p-2.5 flex items-center gap-2.5"
                  >
                    {/* Medicine Photo Thumbnail (tap to open product page) */}
                    <button
                      type="button"
                      onClick={() => onSelectProduct(prod)}
                      className="w-16 h-16 rounded-xl bg-[#F7F7F5] overflow-hidden shrink-0 border border-black/5 cursor-pointer active:scale-95 transition-transform"
                      aria-label={prod.name[lang]}
                    >
                      <ProductVisual product={prod} lang={lang} className="w-full h-full" />
                    </button>

                    {/* Medicine Name, Subtitle & Price */}
                    <button
                      type="button"
                      onClick={() => onSelectProduct(prod)}
                      className="flex-1 min-w-0 text-start cursor-pointer"
                    >
                      <p className="text-xs font-bold text-[#191645] line-clamp-1">
                        {prod.name[lang]}
                      </p>
                      <p className="text-[10.5px] text-[#888888] truncate mt-0.5">
                        {prod.subtitle[lang]}
                      </p>
                      <div className="mt-1 flex items-baseline gap-1.5 tabular-nums">
                        <span className="text-xs font-bold text-[#148C76]">
                          {prod.price} {lang === 'ar' ? 'ج.م.' : 'EGP'}
                        </span>
                        {prod.originalPrice && (
                          <span className="text-[10px] text-[#888888] line-through">
                            {prod.originalPrice}
                          </span>
                        )}
                      </div>
                    </button>

                    {/* 1-Tap Add to Cart Button */}
                    <button
                      type="button"
                      onClick={() => onAddProduct(prod)}
                      className={`min-h-[34px] px-3 rounded-xl text-[11px] font-bold inline-flex items-center gap-1 whitespace-nowrap shrink-0 active:scale-95 transition-all cursor-pointer ${
                        qty > 0
                          ? 'bg-[#43C6AC] text-[#191645]'
                          : 'bg-[#191645] text-white hover:bg-[#26225E]'
                      }`}
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>
                        {qty > 0
                          ? lang === 'ar'
                            ? `في السلة (${qty})`
                            : `In Cart (${qty})`
                          : lang === 'ar'
                            ? 'أضف للسلة'
                            : 'Add'}
                      </span>
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* More Articles Section */}
        {otherArticles.length > 0 && (
          <section className="bento-tray p-2.5 space-y-2">
            <h2 className="text-xs font-bold text-[#191645] px-1">
              {lang === 'ar' ? 'مقالات أخرى قد تهمك' : 'More Health Articles'}
            </h2>

            <div className="space-y-1.5">
              {otherArticles.map((other) => (
                <button
                  key={other.id}
                  type="button"
                  onClick={() => onSelectArticle(other)}
                  className="w-full bento-card p-2 flex items-center gap-2.5 text-start hover:bg-[#F7F7F5] transition-colors cursor-pointer"
                >
                  {other.image && (
                    <div className="w-14 h-12 rounded-xl overflow-hidden bg-[#F7F7F5] shrink-0">
                      <img
                        src={other.image}
                        alt={other.title[lang]}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="text-[11.5px] font-bold text-[#191645] line-clamp-2 leading-snug">
                      {other.title[lang]}
                    </p>
                    <p className="text-[10px] text-[#888888] mt-0.5 tabular-nums">
                      {other.category[lang]} · {other.readTime[lang]}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}
      </div>
    </motion.div>
  );
}
