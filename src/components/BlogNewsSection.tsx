import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Article, Language } from '../types/pharmacy';

interface BlogNewsSliderProps {
  articles: Article[];
  lang: Language;
  onSelectArticle: (article: Article) => void;
  onViewAll: () => void;
}

export function BlogNewsSlider({
  articles,
  lang,
  onSelectArticle,
  onViewAll,
}: BlogNewsSliderProps) {
  const isRtl = lang === 'ar';

  return (
    <section
      aria-label={lang === 'ar' ? 'المدونة الصحية والأخبار' : 'Health Blog & News'}
      className="space-y-2"
    >
      <div className="flex items-center justify-between">
        <h2 className="text-[13.5px] font-bold text-[#191645]">
          {lang === 'ar' ? 'المدونة الصحية' : 'Health Blog'}
        </h2>

        <button
          type="button"
          onClick={onViewAll}
          className="inline-flex items-center gap-0.5 text-[11.5px] font-bold text-[#148C76] hover:text-[#191645] whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span>{lang === 'ar' ? 'عرض الكل' : 'Read all'}</span>
          {isRtl ? <ChevronLeft className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
        </button>
      </div>

      <div className="-mx-3 px-3 flex gap-2 overflow-x-auto no-scrollbar pb-0.5">
        {articles.slice(0, 4).map((article) => (
          <button
            key={article.id}
            type="button"
            onClick={() => onSelectArticle(article)}
            className="w-[228px] shrink-0 bento-card p-2 flex items-center gap-2.5 text-start active:scale-[0.98] transition-transform cursor-pointer"
          >
            <div className="w-14 h-14 rounded-lg bg-[#F7F7F5] overflow-hidden shrink-0">
              {article.image && (
                <img
                  src={article.image}
                  alt={article.title[lang]}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1 text-[9.5px] text-[#888888]">
                <span className="font-bold text-[#148C76]">{article.category[lang]}</span>
                <span aria-hidden="true">·</span>
                <span>{article.readTime[lang]}</span>
              </div>
              <h3 className="mt-0.5 text-[11.5px] font-bold text-[#191645] leading-snug line-clamp-2">
                {article.title[lang]}
              </h3>
              <p className="mt-0.5 text-[9.5px] text-[#888888] line-clamp-1">{article.date[lang]}</p>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}

interface BlogNewsViewProps {
  articles: Article[];
  lang: Language;
  onSelectArticle: (article: Article) => void;
}

export function BlogNewsView({ articles, lang, onSelectArticle }: BlogNewsViewProps) {
  const [filter, setFilter] = useState<'all' | 'blog' | 'news'>('all');

  const filtered = articles.filter((a) => filter === 'all' || a.type === filter);

  return (
    <div className="space-y-3.5">
      <p className="text-xs text-[#888888]">
        {lang === 'ar'
          ? 'مقالات ونصائح موثوقة من صيادلة شفاء كير'
          : 'Evidence-based clinical advice from ShifaCare pharmacists'}
      </p>

      {/* Bento Filter Chips */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar" role="tablist">
        {(
          [
            { id: 'all', label: { ar: 'الكل', en: 'All' } },
            { id: 'blog', label: { ar: 'المدونة الصحية', en: 'Health Blog' } },
            { id: 'news', label: { ar: 'أخبار طبية', en: 'Medical News' } },
          ] as const
        ).map((tab) => {
          const active = filter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setFilter(tab.id)}
              className={`min-h-[36px] px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap active:scale-95 transition-all cursor-pointer ${
                active
                  ? 'bg-[#191645] text-white'
                  : 'bg-white text-[#191645] shadow-[0_1px_2px_rgba(25,22,69,0.05)]'
              }`}
            >
              {tab.label[lang]}
            </button>
          );
        })}
      </div>

      <div className="bento-tray p-2.5 space-y-2.5">
        {filtered.map((article) => (
          <article
            key={article.id}
            onClick={() => onSelectArticle(article)}
            className="bento-card overflow-hidden cursor-pointer active:scale-[0.99] transition-transform flex flex-col"
          >
            <div className="aspect-[16/10] w-full bg-[#F7F7F5] overflow-hidden">
              {article.image && (
                <img
                  src={article.image}
                  alt={article.title[lang]}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              )}
            </div>
            <div className="p-4 flex-1 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 text-[11px] text-[#888888]">
                  <span className="font-bold text-[#148C76]">{article.category[lang]}</span>
                  <span aria-hidden="true">·</span>
                  <span>{article.date[lang]}</span>
                  <span aria-hidden="true">·</span>
                  <span>{article.readTime[lang]}</span>
                </div>
                <h2 className="mt-1.5 text-base font-bold text-[#191645] leading-snug">
                  {article.title[lang]}
                </h2>
                <p className="mt-1.5 text-xs text-[#888888] leading-relaxed">
                  {article.excerpt[lang]}
                </p>
              </div>
              <p className="mt-3 pt-2.5 border-t border-[#F0F0EC] text-[11px] font-semibold text-[#191645]/70">
                {article.author[lang]}
              </p>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
