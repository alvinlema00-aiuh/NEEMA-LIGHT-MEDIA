import React, { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { ResilientImage } from '../components/ResilientImage';
import { useLanguage } from '../context/LanguageContext';
import { useSiteData } from '../context/SiteDataContext';
import { GALLERY_CATEGORIES } from '../types/media';

export const GalleryPage: React.FC = () => {
  const { lang, t } = useLanguage();
  const { gallery, usingSampleGallery } = useSiteData();
  const [activeCategory, setActiveCategory] = useState('All');
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const filtered = useMemo(() => {
    if (activeCategory === 'All') return gallery;
    return gallery.filter((g) => g.category === activeCategory);
  }, [gallery, activeCategory]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (selectedIndex === null) return;
      if (e.key === 'Escape') setSelectedIndex(null);
      if (e.key === 'ArrowRight') {
        setSelectedIndex((prev) =>
          prev === null ? null : (prev + 1) % filtered.length
        );
      }
      if (e.key === 'ArrowLeft') {
        setSelectedIndex((prev) =>
          prev === null ? null : (prev - 1 + filtered.length) % filtered.length
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedIndex, filtered.length]);

  const activeItem = selectedIndex !== null ? filtered[selectedIndex] : null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-10">
      <header className="space-y-3 border-b border-[#D9DEE8] pb-8">
        <p className="text-xs font-semibold tracking-widest text-[#C47D00]">
          NEEMA LIGHT MEDIA
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl font-bold text-[#09182D]">
          {t.gallery.pageTitle}
        </h1>
        <p className="text-base sm:text-lg text-[#475569] max-w-3xl">
          {t.gallery.pageSubtitle}
        </p>
        {usingSampleGallery && (
          <p className="text-xs text-[#C47D00] font-medium pt-1">{t.home.sampleBanner}</p>
        )}
      </header>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => {
            setActiveCategory('All');
            setSelectedIndex(null);
          }}
          className={`px-3.5 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap ${
            activeCategory === 'All'
              ? 'bg-[#09182D] text-white border-[#09182D]'
              : 'bg-white text-[#475569] border-[#D9DEE8] hover:border-[#09182D]'
          }`}
        >
          {t.gallery.allCategories}
        </button>
        {GALLERY_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => {
              setActiveCategory(cat.id);
              setSelectedIndex(null);
            }}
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

      {filtered.length === 0 ? (
        <div className="bg-white border border-[#D9DEE8] rounded-lg p-12 text-center">
          <p className="text-base text-[#475569]">{t.gallery.noImages}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((item, idx) => {
            const title = lang === 'sw' ? item.titleSw : item.titleEn;
            const desc = lang === 'sw' ? item.descriptionSw : item.descriptionEn;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedIndex(idx)}
                className="text-left bg-white border border-[#D9DEE8] rounded-lg overflow-hidden hover:border-[#09182D]/40 transition-colors group"
              >
                <ResilientImage
                  src={item.imageUrl}
                  alt={title}
                  aspectClass="aspect-[4/3]"
                  fallbackTitle={title}
                />
                <div className="p-4">
                  <p className="text-xs text-[#475569] mb-1">
                    <span className="font-medium text-[#C47D00]">{item.category}</span>
                    {item.eventDate ? ` · ${item.eventDate}` : ''}
                    {item.isSample ? ` · ${t.home.sampleLabel}` : ''}
                  </p>
                  <h2 className="font-serif text-base font-semibold text-[#09182D] group-hover:underline">
                    {title}
                  </h2>
                  {desc && (
                    <p className="text-xs text-[#475569] mt-1 line-clamp-2">{desc}</p>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Full-size Lightbox Preview */}
      {activeItem && (
        <div
          className="fixed inset-0 z-50 bg-[#09182D]/90 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-w-4xl w-full bg-[#F7F8FA] border border-[#D9DEE8] rounded-lg overflow-hidden">
            <div className="px-5 py-3 bg-white border-b border-[#D9DEE8] flex items-center justify-between">
              <div className="text-xs text-[#475569]">
                <span className="font-semibold text-[#09182D]">{activeItem.category}</span>
                {activeItem.eventDate ? ` · ${activeItem.eventDate}` : ''}
              </div>
              <div className="flex items-center gap-2">
                {filtered.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedIndex(
                          (selectedIndex! - 1 + filtered.length) % filtered.length
                        )
                      }
                      className="p-1.5 border border-[#D9DEE8] rounded hover:bg-[#ECEFF4]"
                      aria-label="Previous"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedIndex((selectedIndex! + 1) % filtered.length)
                      }
                      className="p-1.5 border border-[#D9DEE8] rounded hover:bg-[#ECEFF4]"
                      aria-label="Next"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => setSelectedIndex(null)}
                  className="p-1.5 border border-[#D9DEE8] rounded hover:bg-[#ECEFF4]"
                  aria-label="Close"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="bg-[#09182D] flex items-center justify-center max-h-[70vh] overflow-hidden">
              <img
                src={activeItem.imageUrl}
                alt={lang === 'sw' ? activeItem.titleSw : activeItem.titleEn}
                referrerPolicy="no-referrer"
                className="max-h-[70vh] w-auto object-contain"
              />
            </div>
            <div className="p-5 bg-white border-t border-[#D9DEE8]">
              <h3 className="font-serif text-xl font-semibold text-[#09182D]">
                {lang === 'sw' ? activeItem.titleSw : activeItem.titleEn}
              </h3>
              {(activeItem.descriptionSw || activeItem.descriptionEn) && (
                <p className="text-sm text-[#475569] mt-1">
                  {lang === 'sw' ? activeItem.descriptionSw : activeItem.descriptionEn}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
