import React, { useMemo, useState } from 'react';
import { ExternalLink, X } from 'lucide-react';
import { ResilientImage } from '../components/ResilientImage';
import { useLanguage } from '../context/LanguageContext';
import { useSiteData } from '../context/SiteDataContext';
import { PORTFOLIO_CATEGORIES, type ProjectItem } from '../types/media';

export const PortfolioPage: React.FC = () => {
  const { lang, t } = useLanguage();
  const { projects, usingSampleProjects } = useSiteData();
  const [activeCategory, setActiveCategory] = useState('All');
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);

  const filtered = useMemo(() => {
    if (activeCategory === 'All') return projects;
    return projects.filter((p) => p.category === activeCategory);
  }, [projects, activeCategory]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-10">
      <header className="space-y-3 border-b border-[#D9DEE8] pb-8">
        <p className="text-xs font-semibold tracking-widest text-[#C47D00]">
          NEEMA LIGHT MEDIA
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl font-bold text-[#09182D]">
          {t.portfolio.pageTitle}
        </h1>
        <p className="text-base sm:text-lg text-[#475569] max-w-3xl">
          {t.portfolio.pageSubtitle}
        </p>
        {usingSampleProjects && (
          <p className="text-xs text-[#C47D00] font-medium pt-1">{t.home.sampleBanner}</p>
        )}
      </header>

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
          {t.portfolio.allCategories}
        </button>
        {PORTFOLIO_CATEGORIES.map((cat) => (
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

      {filtered.length === 0 ? (
        <div className="bg-white border border-[#D9DEE8] rounded-lg p-12 text-center">
          <p className="text-base text-[#475569]">{t.portfolio.noProjects}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((proj) => {
            const title = lang === 'sw' ? proj.titleSw : proj.titleEn;
            const desc = lang === 'sw' ? proj.descriptionSw : proj.descriptionEn;
            return (
              <button
                key={proj.id}
                type="button"
                onClick={() => setSelectedProject(proj)}
                className="text-left bg-white border border-[#D9DEE8] rounded-lg overflow-hidden hover:border-[#09182D]/40 transition-colors flex flex-col group"
              >
                <ResilientImage
                  src={proj.coverImageUrl}
                  alt={title}
                  aspectClass="aspect-[4/3]"
                  fallbackTitle={title}
                />
                <div className="p-6 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <p className="text-xs text-[#475569] mb-1.5">
                      <span className="font-medium text-[#C47D00]">{proj.category}</span>
                      {proj.projectDate ? ` · ${proj.projectDate}` : ''}
                      {proj.isSample ? ` · ${t.home.sampleLabel}` : ''}
                    </p>
                    <h2 className="font-serif text-xl font-semibold text-[#09182D] group-hover:underline">
                      {title}
                    </h2>
                    {desc && (
                      <p className="text-sm text-[#475569] line-clamp-3 mt-2 leading-relaxed">
                        {desc}
                      </p>
                    )}
                  </div>
                  <span className="text-xs font-semibold text-[#09182D] pt-2">
                    {t.portfolio.viewDetails}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Project Detail Modal */}
      {selectedProject && (
        <div
          className="fixed inset-0 z-50 bg-[#09182D]/80 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-[#F7F8FA] border border-[#D9DEE8] rounded-lg max-w-3xl w-full overflow-hidden">
            <div className="px-6 py-4 bg-white border-b border-[#D9DEE8] flex items-center justify-between">
              <p className="text-xs font-medium text-[#475569]">
                <span className="text-[#C47D00]">{selectedProject.category}</span>
                {selectedProject.projectDate ? ` · ${selectedProject.projectDate}` : ''}
              </p>
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                className="p-1.5 rounded-md border border-[#D9DEE8] hover:bg-[#ECEFF4]"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <ResilientImage
              src={selectedProject.coverImageUrl}
              alt={lang === 'sw' ? selectedProject.titleSw : selectedProject.titleEn}
              aspectClass="aspect-[16/9]"
            />
            <div className="p-6 sm:p-8 space-y-4">
              <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#09182D]">
                {lang === 'sw' ? selectedProject.titleSw : selectedProject.titleEn}
              </h2>
              <p className="text-sm sm:text-base text-[#475569] leading-relaxed whitespace-pre-line">
                {lang === 'sw'
                  ? selectedProject.descriptionSw
                  : selectedProject.descriptionEn}
              </p>
              {selectedProject.videoPreviewUrl && (
                <a
                  href={selectedProject.videoPreviewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 bg-[#09182D] text-white text-xs font-semibold rounded-md hover:bg-[#102645]"
                >
                  <ExternalLink className="w-4 h-4" />
                  {lang === 'sw' ? 'Tazama Muhtasari wa Video' : 'Open Video Preview'}
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
