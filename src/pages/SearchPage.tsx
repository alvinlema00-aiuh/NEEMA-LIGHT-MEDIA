import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { VideoPlayerModal } from '../components/VideoPlayerModal';
import { useLanguage } from '../context/LanguageContext';
import { useSiteData } from '../context/SiteDataContext';
import type { VideoItem } from '../types/media';

type SearchScope = 'all' | 'videos' | 'articles' | 'services' | 'projects';

export const SearchPage: React.FC = () => {
  const { lang, t } = useLanguage();
  const { videos, articles, services, projects } = useSiteData();
  const [searchParams, setSearchParams] = useSearchParams();

  const [queryText, setQueryText] = useState(searchParams.get('q') || '');
  const [scope, setScope] = useState<SearchScope>('all');
  const [selectedVideo, setSelectedVideo] = useState<VideoItem | null>(null);

  const suggestions =
    lang === 'sw'
      ? ['Biblia', 'Video', 'Live Streaming', 'Picha', 'Huduma']
      : ['Bible Teachings', 'Video Production', 'Live Streaming', 'Photography', 'News'];

  const handleQueryChange = (val: string) => {
    setQueryText(val);
    if (val.trim()) setSearchParams({ q: val.trim() });
    else setSearchParams({});
  };

  const results = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    const matchText = (parts: (string | undefined)[]) =>
      !q || parts.some((p) => (p || '').toLowerCase().includes(q));

    const matchedVideos =
      scope === 'all' || scope === 'videos'
        ? videos.filter((v) =>
            matchText([v.titleSw, v.titleEn, v.descriptionSw, v.descriptionEn, v.category, v.speaker])
          )
        : [];

    const matchedArticles =
      scope === 'all' || scope === 'articles'
        ? articles.filter((a) =>
            matchText([a.titleSw, a.titleEn, a.summarySw, a.summaryEn, a.category, a.authorName])
          )
        : [];

    const matchedServices =
      scope === 'all' || scope === 'services'
        ? services.filter((s) =>
            matchText([s.titleSw, s.titleEn, s.summarySw, s.summaryEn, s.detailsSw, s.detailsEn])
          )
        : [];

    const matchedProjects =
      scope === 'all' || scope === 'projects'
        ? projects.filter((p) =>
            matchText([p.titleSw, p.titleEn, p.descriptionSw, p.descriptionEn, p.category])
          )
        : [];

    return {
      videos: matchedVideos,
      articles: matchedArticles,
      services: matchedServices,
      projects: matchedProjects,
      total:
        matchedVideos.length +
        matchedArticles.length +
        matchedServices.length +
        matchedProjects.length,
    };
  }, [queryText, scope, videos, articles, services, projects]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-8">
      <header className="space-y-3 border-b border-[#D9DEE8] pb-8">
        <p className="text-xs font-semibold tracking-widest text-[#C47D00]">
          NEEMA LIGHT MEDIA
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl font-bold text-[#09182D]">
          {t.search.pageTitle}
        </h1>
        <p className="text-base text-[#475569]">{t.search.pageSubtitle}</p>
      </header>

      {/* Search Bar & Suggestions */}
      <div className="space-y-4">
        <div className="relative flex items-center">
          <Search className="w-5 h-5 text-[#475569] absolute left-4" />
          <input
            type="search"
            value={queryText}
            onChange={(e) => handleQueryChange(e.target.value)}
            placeholder={t.search.placeholder}
            aria-label={t.search.placeholder}
            className="w-full pl-12 pr-28 py-3.5 text-base bg-white border border-[#D9DEE8] rounded-lg focus:outline-none focus:border-[#09182D]"
          />
          {queryText && (
            <button
              type="button"
              onClick={() => handleQueryChange('')}
              className="absolute right-3 inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-[#475569] hover:text-[#09182D]"
            >
              <X className="w-3.5 h-3.5" />
              {t.search.clearBtn}
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: 'all', label: t.search.allTypes },
                { id: 'videos', label: t.nav.videos },
                { id: 'articles', label: t.nav.news },
                { id: 'services', label: t.nav.services },
                { id: 'projects', label: t.nav.portfolio },
              ] as { id: SearchScope; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setScope(tab.id)}
                className={`px-3.5 py-1.5 text-xs font-medium rounded-md border transition-colors ${
                  scope === tab.id
                    ? 'bg-[#09182D] text-white border-[#09182D]'
                    : 'bg-white text-[#475569] border-[#D9DEE8] hover:border-[#09182D]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs text-[#475569]">
            <span>{lang === 'sw' ? 'Mapendekezo:' : 'Quick filters:'}</span>
            {suggestions.map((sug) => (
              <button
                key={sug}
                type="button"
                onClick={() => handleQueryChange(sug)}
                className="underline hover:text-[#09182D]"
              >
                {sug}
              </button>
            ))}
          </div>
        </div>
      </div>

      <p className="text-xs font-medium text-[#475569] tabular-nums">
        {results.total} {t.search.resultsCount}
      </p>

      {results.total === 0 ? (
        <div className="bg-white border border-[#D9DEE8] rounded-lg p-12 text-center space-y-3">
          <p className="text-base text-[#09182D] font-medium">{t.search.noResults}</p>
          <button
            type="button"
            onClick={() => {
              handleQueryChange('');
              setScope('all');
            }}
            className="px-4 py-2 bg-[#09182D] text-white text-xs font-semibold rounded-md"
          >
            {t.search.clearBtn}
          </button>
        </div>
      ) : (
        <div className="space-y-8">
          {results.videos.length > 0 && (
            <section className="space-y-3">
              <h2 className="font-serif text-xl font-semibold text-[#09182D]">
                {t.nav.videos} ({results.videos.length})
              </h2>
              <div className="divide-y divide-[#D9DEE8] bg-white border border-[#D9DEE8] rounded-lg">
                {results.videos.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setSelectedVideo(v)}
                    className="w-full text-left p-5 hover:bg-[#ECEFF4]/70 transition-colors block"
                  >
                    <p className="text-xs text-[#C47D00] font-medium mb-1">{v.category}</p>
                    <p className="font-serif text-lg font-semibold text-[#09182D]">
                      {lang === 'sw' ? v.titleSw : v.titleEn}
                    </p>
                  </button>
                ))}
              </div>
            </section>
          )}

          {results.articles.length > 0 && (
            <section className="space-y-3">
              <h2 className="font-serif text-xl font-semibold text-[#09182D]">
                {t.nav.news} ({results.articles.length})
              </h2>
              <div className="divide-y divide-[#D9DEE8] bg-white border border-[#D9DEE8] rounded-lg">
                {results.articles.map((a) => (
                  <Link
                    key={a.id}
                    to={`/news/${a.id}`}
                    className="p-5 hover:bg-[#ECEFF4]/70 transition-colors block"
                  >
                    <p className="text-xs text-[#C47D00] font-medium mb-1">{a.category}</p>
                    <p className="font-serif text-lg font-semibold text-[#09182D]">
                      {lang === 'sw' ? a.titleSw : a.titleEn}
                    </p>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {results.services.length > 0 && (
            <section className="space-y-3">
              <h2 className="font-serif text-xl font-semibold text-[#09182D]">
                {t.nav.services} ({results.services.length})
              </h2>
              <div className="divide-y divide-[#D9DEE8] bg-white border border-[#D9DEE8] rounded-lg">
                {results.services.map((s) => (
                  <Link
                    key={s.id}
                    to="/services"
                    className="p-5 hover:bg-[#ECEFF4]/70 transition-colors block"
                  >
                    <p className="font-serif text-lg font-semibold text-[#09182D]">
                      {lang === 'sw' ? s.titleSw : s.titleEn}
                    </p>
                    <p className="text-sm text-[#475569] mt-1">
                      {lang === 'sw' ? s.summarySw : s.summaryEn}
                    </p>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {results.projects.length > 0 && (
            <section className="space-y-3">
              <h2 className="font-serif text-xl font-semibold text-[#09182D]">
                {t.nav.portfolio} ({results.projects.length})
              </h2>
              <div className="divide-y divide-[#D9DEE8] bg-white border border-[#D9DEE8] rounded-lg">
                {results.projects.map((p) => (
                  <Link
                    key={p.id}
                    to="/portfolio"
                    className="p-5 hover:bg-[#ECEFF4]/70 transition-colors block"
                  >
                    <p className="text-xs text-[#C47D00] font-medium mb-1">{p.category}</p>
                    <p className="font-serif text-lg font-semibold text-[#09182D]">
                      {lang === 'sw' ? p.titleSw : p.titleEn}
                    </p>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      <VideoPlayerModal
        video={selectedVideo}
        relatedVideos={videos.filter((v) => v.id !== selectedVideo?.id)}
        onClose={() => setSelectedVideo(null)}
        onSelectVideo={(v) => setSelectedVideo(v)}
      />
    </div>
  );
};
