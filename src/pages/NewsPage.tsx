import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Search } from 'lucide-react';
import { ResilientImage } from '../components/ResilientImage';
import { ShareBar } from '../components/ShareBar';
import { useLanguage } from '../context/LanguageContext';
import { useSiteData } from '../context/SiteDataContext';
import { formatFirestoreDate } from '../services/contentService';
import { NEWS_CATEGORIES } from '../types/media';

export const NewsPage: React.FC = () => {
  const { articleId } = useParams<{ articleId?: string }>();
  const { lang, t } = useLanguage();
  const { articles, usingSampleArticles } = useSiteData();
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Article Detail Reader View
  if (articleId) {
    const article = articles.find((a) => a.id === articleId);
    if (!article) {
      return (
        <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
          <h1 className="font-serif text-3xl font-semibold text-[#09182D]">
            {t.news.noArticles}
          </h1>
          <Link
            to="/news"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#09182D] hover:text-[#C47D00]"
          >
            <ArrowLeft className="w-4 h-4" />
            {t.news.backToNews}
          </Link>
        </div>
      );
    }

    const title = lang === 'sw' ? article.titleSw : article.titleEn;
    const content = lang === 'sw' ? article.contentSw : article.contentEn;
    const dateStr = formatFirestoreDate(article.createdAt, lang);
    const related = articles.filter((a) => a.id !== article.id).slice(0, 3);

    return (
      <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-8">
        <Link
          to="/news"
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#475569] hover:text-[#09182D]"
        >
          <ArrowLeft className="w-4 h-4" />
          {t.news.backToNews}
        </Link>

        <header className="space-y-4 border-b border-[#D9DEE8] pb-6">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#475569]">
            <span className="font-semibold text-[#C47D00]">{article.category}</span>
            <span aria-hidden="true">·</span>
            <span>{article.authorName}</span>
            {dateStr && (
              <>
                <span aria-hidden="true">·</span>
                <span>{dateStr}</span>
              </>
            )}
            {article.readTimeMinutes && (
              <>
                <span aria-hidden="true">·</span>
                <span>
                  {article.readTimeMinutes} {t.news.minRead}
                </span>
              </>
            )}
            {article.isSample && (
              <>
                <span aria-hidden="true">·</span>
                <span>{t.home.sampleLabel}</span>
              </>
            )}
          </div>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-[#09182D] leading-tight">
            {title}
          </h1>
        </header>

        {article.coverImageUrl && (
          <div className="rounded-lg overflow-hidden border border-[#D9DEE8]">
            <ResilientImage
              src={article.coverImageUrl}
              alt={title}
              aspectClass="aspect-[16/9]"
            />
          </div>
        )}

        <div className="max-w-2xl mx-auto space-y-5 text-base sm:text-lg text-[#09182D]/90 leading-[1.8]">
          {content.split('\n\n').map((para, idx) => (
            <p
              key={idx}
              className={
                idx === 0
                  ? 'first-letter:text-5xl first-letter:font-serif first-letter:font-bold first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:text-[#09182D]'
                  : ''
              }
            >
              {para}
            </p>
          ))}
        </div>

        <div className="max-w-2xl mx-auto pt-6 border-t border-[#D9DEE8]">
          <ShareBar title={title} />
        </div>

        {related.length > 0 && (
          <section className="pt-10 border-t border-[#D9DEE8] space-y-6">
            <h2 className="font-serif text-2xl font-semibold text-[#09182D]">
              {t.news.relatedArticles}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {related.map((rel) => (
                <Link
                  key={rel.id}
                  to={`/news/${rel.id}`}
                  className="bg-white border border-[#D9DEE8] rounded-lg p-5 hover:border-[#09182D]/40 transition-colors"
                >
                  <p className="text-xs text-[#C47D00] font-medium mb-1">{rel.category}</p>
                  <h3 className="font-serif text-base font-semibold text-[#09182D]">
                    {lang === 'sw' ? rel.titleSw : rel.titleEn}
                  </h3>
                </Link>
              ))}
            </div>
          </section>
        )}
      </article>
    );
  }

  // News Index View
  const filtered = useMemo(() => {
    let list = [...articles];
    if (activeCategory !== 'All') {
      list = list.filter((a) => a.category === activeCategory);
    }
    const q = searchQuery.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (a) =>
          a.titleSw.toLowerCase().includes(q) ||
          a.titleEn.toLowerCase().includes(q) ||
          (a.summarySw || '').toLowerCase().includes(q) ||
          (a.summaryEn || '').toLowerCase().includes(q)
      );
    }
    return list;
  }, [articles, activeCategory, searchQuery]);

  const lead = filtered[0];
  const rest = filtered.slice(1);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-10">
      <header className="space-y-3 border-b border-[#D9DEE8] pb-8">
        <p className="text-xs font-semibold tracking-widest text-[#C47D00]">
          NEEMA LIGHT MEDIA
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl font-bold text-[#09182D]">
          {t.news.pageTitle}
        </h1>
        <p className="text-base sm:text-lg text-[#475569] max-w-3xl">
          {t.news.pageSubtitle}
        </p>
        {usingSampleArticles && (
          <p className="text-xs text-[#C47D00] font-medium pt-1">{t.home.sampleBanner}</p>
        )}
      </header>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setActiveCategory('All')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap ${
              activeCategory === 'All'
                ? 'bg-[#09182D] text-white border-[#09182D]'
                : 'bg-white text-[#475569] border-[#D9DEE8] hover:border-[#09182D]'
            }`}
          >
            {t.news.allCategories}
          </button>
          {NEWS_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActiveCategory(cat.id)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap ${
                activeCategory === cat.id
                  ? 'bg-[#09182D] text-white border-[#09182D]'
                  : 'bg-white text-[#475569] border-[#D9DEE8] hover:border-[#09182D]'
              }`}
            >
              {lang === 'sw' ? cat.sw : cat.en}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-[#475569] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.news.searchPlaceholder}
            aria-label={t.news.searchPlaceholder}
            className="w-full pl-10 pr-4 py-2 text-sm bg-white border border-[#D9DEE8] rounded-md focus:outline-none focus:border-[#09182D]"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white border border-[#D9DEE8] rounded-lg p-12 text-center">
          <p className="text-base text-[#475569]">{t.news.noArticles}</p>
        </div>
      ) : (
        <div className="space-y-10">
          {lead && (
            <Link
              to={`/news/${lead.id}`}
              className="grid grid-cols-1 lg:grid-cols-12 bg-white border border-[#D9DEE8] rounded-lg overflow-hidden hover:border-[#09182D]/40 transition-colors items-stretch"
            >
              <div className="lg:col-span-6">
                <ResilientImage
                  src={lead.coverImageUrl}
                  alt={lang === 'sw' ? lead.titleSw : lead.titleEn}
                  aspectClass="aspect-[16/10] lg:h-full"
                />
              </div>
              <div className="lg:col-span-6 p-7 sm:p-9 flex flex-col justify-center space-y-3">
                <p className="text-xs text-[#475569]">
                  <span className="font-semibold text-[#C47D00]">{lead.category}</span>
                  {' · '}
                  <span>{lead.authorName}</span>
                  {lead.isSample ? ` · ${t.home.sampleLabel}` : ''}
                </p>
                <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#09182D]">
                  {lang === 'sw' ? lead.titleSw : lead.titleEn}
                </h2>
                <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
                  {lang === 'sw' ? lead.summarySw : lead.summaryEn}
                </p>
                <span className="text-sm font-semibold text-[#09182D] pt-2">
                  {t.home.readMore}
                </span>
              </div>
            </Link>
          )}

          {rest.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {rest.map((art) => (
                <Link
                  key={art.id}
                  to={`/news/${art.id}`}
                  className="bg-white border border-[#D9DEE8] rounded-lg overflow-hidden hover:border-[#09182D]/40 transition-colors flex flex-col group"
                >
                  <ResilientImage
                    src={art.coverImageUrl}
                    alt={lang === 'sw' ? art.titleSw : art.titleEn}
                    aspectClass="aspect-[16/10]"
                  />
                  <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                    <div>
                      <p className="text-xs text-[#475569] mb-1.5">
                        <span className="font-medium text-[#C47D00]">{art.category}</span>
                        {art.readTimeMinutes
                          ? ` · ${art.readTimeMinutes} ${t.news.minRead}`
                          : ''}
                      </p>
                      <h3 className="font-serif text-lg font-semibold text-[#09182D] group-hover:underline">
                        {lang === 'sw' ? art.titleSw : art.titleEn}
                      </h3>
                      <p className="text-sm text-[#475569] line-clamp-2 mt-1.5">
                        {lang === 'sw' ? art.summarySw : art.summaryEn}
                      </p>
                    </div>
                    <span className="text-xs font-semibold text-[#09182D]">
                      {t.home.readMore}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
