import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Play, Search } from 'lucide-react';
import { ResilientImage } from '../components/ResilientImage';
import { VideoPlayerModal } from '../components/VideoPlayerModal';
import { useLanguage } from '../context/LanguageContext';
import { useSiteData } from '../context/SiteDataContext';
import { formatFirestoreDate } from '../services/contentService';
import { VIDEO_CATEGORIES, type VideoItem } from '../types/media';

type VideoTab = 'latest' | 'featured' | 'most_viewed';

export const VideosPage: React.FC = () => {
  const { lang, t } = useLanguage();
  const { videos, usingSampleVideos } = useSiteData();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialCat = searchParams.get('category') || 'All';
  const [activeCategory, setActiveCategory] = useState(initialCat);
  const [activeTab, setActiveTab] = useState<VideoTab>('latest');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedVideo, setSelectedVideo] = useState<VideoItem | null>(null);

  const handleCategoryChange = (cat: string) => {
    setActiveCategory(cat);
    if (cat === 'All') {
      searchParams.delete('category');
      setSearchParams(searchParams);
    } else {
      setSearchParams({ category: cat });
    }
  };

  const filteredVideos = useMemo(() => {
    let list = [...videos];

    if (activeTab === 'featured') {
      const feat = list.filter((v) => v.featured);
      if (feat.length > 0) list = feat;
    } else if (activeTab === 'most_viewed') {
      list.sort((a, b) => (b.viewCount ?? 0) - (a.viewCount ?? 0));
    }

    if (activeCategory !== 'All') {
      list = list.filter((v) => v.category === activeCategory);
    }

    const q = searchQuery.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (v) =>
          v.titleSw.toLowerCase().includes(q) ||
          v.titleEn.toLowerCase().includes(q) ||
          (v.descriptionSw || '').toLowerCase().includes(q) ||
          (v.descriptionEn || '').toLowerCase().includes(q) ||
          (v.speaker || '').toLowerCase().includes(q)
      );
    }

    return list;
  }, [videos, activeTab, activeCategory, searchQuery]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-10">
      <header className="space-y-3 border-b border-[#D9DEE8] pb-8">
        <p className="text-xs font-semibold tracking-widest text-[#C47D00]">
          NEEMA LIGHT MEDIA
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl font-bold text-[#09182D]">
          {t.videos.pageTitle}
        </h1>
        <p className="text-base sm:text-lg text-[#475569] max-w-3xl">
          {t.videos.pageSubtitle}
        </p>
        {usingSampleVideos && (
          <p className="text-xs text-[#C47D00] font-medium pt-1">{t.home.sampleBanner}</p>
        )}
      </header>

      {/* Toolbar: Tabs + Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div
          className="inline-flex items-center gap-1 p-1 bg-[#ECEFF4] rounded-lg border border-[#D9DEE8] self-start"
          role="tablist"
        >
          <button
            type="button"
            onClick={() => setActiveTab('latest')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
              activeTab === 'latest'
                ? 'bg-white text-[#09182D] shadow-sm'
                : 'text-[#475569] hover:text-[#09182D]'
            }`}
          >
            {t.videos.latestTab}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('featured')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
              activeTab === 'featured'
                ? 'bg-white text-[#09182D] shadow-sm'
                : 'text-[#475569] hover:text-[#09182D]'
            }`}
          >
            {t.videos.featuredTab}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('most_viewed')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
              activeTab === 'most_viewed'
                ? 'bg-white text-[#09182D] shadow-sm'
                : 'text-[#475569] hover:text-[#09182D]'
            }`}
          >
            {t.videos.mostViewedTab}
          </button>
        </div>

        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-[#475569] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.videos.searchPlaceholder}
            aria-label={t.videos.searchPlaceholder}
            className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-[#D9DEE8] rounded-md focus:outline-none focus:border-[#09182D]"
          />
        </div>
      </div>

      {/* Category Filter Buttons */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => handleCategoryChange('All')}
          className={`px-3.5 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap ${
            activeCategory === 'All'
              ? 'bg-[#09182D] text-white border-[#09182D]'
              : 'bg-white text-[#475569] border-[#D9DEE8] hover:border-[#09182D]'
          }`}
        >
          {t.videos.allCategories}
        </button>
        {VIDEO_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => handleCategoryChange(cat.id)}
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

      {/* Video Grid */}
      {filteredVideos.length === 0 ? (
        <div className="bg-white border border-[#D9DEE8] rounded-lg p-12 text-center space-y-3">
          <p className="text-base font-medium text-[#09182D]">{t.videos.noResults}</p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              handleCategoryChange('All');
            }}
            className="px-4 py-2 text-xs font-semibold bg-[#09182D] text-white rounded-md"
          >
            {t.search.clearBtn}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredVideos.map((vid) => {
            const title = lang === 'sw' ? vid.titleSw : vid.titleEn;
            const desc = lang === 'sw' ? vid.descriptionSw : vid.descriptionEn;
            const dateLabel = formatFirestoreDate(vid.createdAt, lang);
            return (
              <button
                key={vid.id}
                type="button"
                onClick={() => setSelectedVideo(vid)}
                className="group text-left bg-white border border-[#D9DEE8] rounded-lg overflow-hidden hover:border-[#09182D]/40 transition-colors flex flex-col"
              >
                <div className="relative w-full">
                  <ResilientImage
                    src={vid.thumbnailUrl}
                    alt={title}
                    aspectClass="aspect-video"
                    fallbackTitle={title}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent flex items-end justify-between p-4">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-white">
                      <Play className="w-3.5 h-3.5 fill-white" />
                      {t.home.watchNow}
                    </span>
                    {vid.duration && (
                      <span className="text-xs font-mono tabular-nums text-white/90">
                        {vid.duration}
                      </span>
                    )}
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#475569] mb-1.5">
                      <span className="font-medium text-[#C47D00]">{vid.category}</span>
                      {dateLabel && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{dateLabel}</span>
                        </>
                      )}
                      {vid.isSample && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{t.home.sampleLabel}</span>
                        </>
                      )}
                    </div>
                    <h2 className="font-serif text-lg font-semibold text-[#09182D] group-hover:underline">
                      {title}
                    </h2>
                    {desc && (
                      <p className="text-sm text-[#475569] line-clamp-2 mt-1.5">{desc}</p>
                    )}
                  </div>
                  <div className="flex items-center justify-between text-xs text-[#475569] pt-3 border-t border-[#D9DEE8]">
                    <span>{vid.speaker || 'NEEMA LIGHT MEDIA'}</span>
                    {typeof vid.viewCount === 'number' && vid.viewCount > 0 && (
                      <span className="tabular-nums">
                        {vid.viewCount} {t.videos.views}
                      </span>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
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
