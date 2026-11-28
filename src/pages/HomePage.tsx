import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Play, Radio, Search } from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { PWAInstallButton } from '../components/PWAInstallButton';
import { ResilientImage } from '../components/ResilientImage';
import { VideoPlayerModal } from '../components/VideoPlayerModal';
import { useLanguage } from '../context/LanguageContext';
import { useSiteData } from '../context/SiteDataContext';
import {
  formatFirestoreDate,
  STUDIO_MEDIA_ASSETS,
  subscribeNewsletter,
} from '../services/contentService';
import type { VideoItem } from '../types/media';

export const HomePage: React.FC = () => {
  const { lang, t } = useLanguage();
  const {
    videos,
    articles,
    services,
    projects,
    broadcasts,
    announcements,
    usingSampleVideos,
    usingSampleArticles,
    usingSampleProjects,
    usingSampleAnnouncements,
  } = useSiteData();

  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedVideo, setSelectedVideo] = useState<VideoItem | null>(null);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subState, setSubState] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [subError, setSubError] = useState('');

  const handleGlobalSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    navigate(q ? `/search?q=${encodeURIComponent(q)}` : '/search');
  };

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newsletterEmail.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) {
      setSubState('error');
      setSubError(t.home.subscribeError);
      return;
    }
    setSubState('loading');
    setSubError('');
    try {
      await subscribeNewsletter(clean, lang);
      setSubState('success');
      setNewsletterEmail('');
    } catch {
      setSubState('error');
      setSubError(
        lang === 'sw'
          ? 'Imeshindwa kusajili barua pepe kwa sasa. Tafadhali jaribu tena.'
          : 'Subscription failed. Please try again later.'
      );
    }
  };

  const activeLive = broadcasts.find((b) => b.status === 'live');
  const nextUpcoming = broadcasts.find((b) => b.status === 'upcoming');
  const latestVideos = videos.slice(0, 3);
  const bibleTeachings = videos.filter((v) => v.category === 'Bible Teachings').slice(0, 3);
  const teachingsToDisplay = bibleTeachings.length > 0 ? bibleTeachings : videos.slice(0, 2);
  const leadArticle = articles[0];
  const secondaryArticles = articles.slice(1, 4);
  const featuredProjects = projects.slice(0, 3);

  const anySampleShown =
    usingSampleVideos ||
    usingSampleArticles ||
    usingSampleProjects ||
    usingSampleAnnouncements;

  return (
    <div>
      {/* 1. HERO SECTION */}
      <section className="relative bg-[#09182D] text-white overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={STUDIO_MEDIA_ASSETS.heroStudio}
            alt="NEEMA LIGHT MEDIA Broadcast Sanctuary Studio"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#09182D] via-[#09182D]/90 to-[#09182D]/55" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
          <div className="max-w-3xl">
            <div className="flex items-center gap-3.5 mb-6">
              <BrandLogo size="lg" />
              <div>
                <p className="text-xs font-semibold tracking-widest text-[#FFB800]">
                  NURU KWA MATAIFA | LIGHT TO THE NATIONS
                </p>
                <p className="text-xs text-white/75 mt-0.5">
                  {lang === 'sw'
                    ? 'Jukwaa la Kikristo la Habari za Kidijitali & Uzalishaji'
                    : 'Christian Digital Media Platform & Production House'}
                </p>
              </div>
            </div>

            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white leading-[1.1] mb-6">
              NEEMA LIGHT MEDIA
            </h1>

            <p className="text-base sm:text-lg text-white/85 leading-relaxed max-w-2xl mb-8">
              {t.hero.intro}
            </p>

            {/* Primary Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 mb-8">
              <Link
                to="/videos"
                className="inline-flex items-center gap-2 px-5 py-3 bg-[#F5A600] text-[#09182D] text-sm font-semibold rounded-md hover:bg-[#FFB800] transition-colors whitespace-nowrap"
              >
                <Play className="w-4 h-4" />
                {t.hero.watchVideos}
              </Link>
              <Link
                to="/news"
                className="inline-flex items-center gap-2 px-5 py-3 bg-white text-[#09182D] text-sm font-semibold rounded-md hover:bg-[#ECEFF4] transition-colors whitespace-nowrap"
              >
                {t.hero.exploreMedia}
              </Link>
              <Link
                to="/services"
                className="inline-flex items-center gap-2 px-5 py-3 border border-white/30 text-white text-sm font-medium rounded-md hover:bg-white/10 transition-colors whitespace-nowrap"
              >
                {t.hero.ourServices}
              </Link>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 px-5 py-3 border border-white/30 text-white text-sm font-medium rounded-md hover:bg-white/10 transition-colors whitespace-nowrap"
              >
                {t.hero.contactUs}
              </Link>
              <PWAInstallButton variant="outline-light" className="py-3 text-sm" />
            </div>

            {/* Global Search Bar */}
            <form
              onSubmit={handleGlobalSearch}
              className="flex items-center max-w-xl bg-white rounded-md p-1.5 border border-white/20"
            >
              <Search className="w-4 h-4 text-[#475569] ml-2.5 shrink-0" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.hero.searchPlaceholder}
                aria-label={t.hero.searchPlaceholder}
                className="w-full px-3 py-2 text-sm text-[#09182D] bg-transparent focus:outline-none"
              />
              <button
                type="submit"
                className="px-4 py-2 bg-[#09182D] text-white text-xs font-semibold rounded hover:bg-[#102645] transition-colors whitespace-nowrap shrink-0"
              >
                {t.nav.search}
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Secondary Quick Route Strip */}
      <section className="bg-[#ECEFF4] border-b border-[#D9DEE8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-4 text-xs">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-medium text-[#09182D]">
            <Link to="/live" className="inline-flex items-center gap-1.5 hover:text-[#C47D00]">
              <Radio className="w-3.5 h-3.5 text-[#C47D00]" />
              {t.nav.live}
            </Link>
            <Link to="/gallery" className="hover:text-[#C47D00]">
              {t.nav.gallery}
            </Link>
            <Link to="/portfolio" className="hover:text-[#C47D00]">
              {t.nav.portfolio}
            </Link>
            <Link to="/book" className="hover:text-[#C47D00]">
              {t.nav.book}
            </Link>
          </div>
          {anySampleShown && (
            <p className="text-[11px] text-[#475569]">{t.home.sampleBanner}</p>
          )}
        </div>
      </section>

      {/* 2. FEATURED ANNOUNCEMENTS & UPCOMING EVENTS + LIVE BROADCAST PREVIEW */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 border-b border-[#D9DEE8]">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch">
          {/* Announcements & Upcoming Events */}
          <div className="lg:col-span-2 bg-white border border-[#D9DEE8] rounded-lg p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-4 mb-5">
                <h2 className="font-serif text-2xl font-semibold text-[#09182D]">
                  {t.home.announcementsTitle}
                </h2>
                <Link
                  to="/news"
                  className="text-xs font-semibold text-[#C47D00] hover:underline whitespace-nowrap"
                >
                  {t.home.viewAll}
                </Link>
              </div>
              <div className="divide-y divide-[#D9DEE8]">
                {announcements.slice(0, 3).map((item) => (
                  <article key={item.id} className="py-4 first:pt-0 last:pb-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#475569] mb-1">
                      <span>{item.eventDate || '2026'}</span>
                      {item.isSample && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#C47D00] font-medium">
                            {t.home.sampleLabel}
                          </span>
                        </>
                      )}
                    </div>
                    <h3 className="font-serif text-lg font-semibold text-[#09182D] mb-1">
                      {lang === 'sw' ? item.titleSw : item.titleEn}
                    </h3>
                    {(item.bodySw || item.bodyEn) && (
                      <p className="text-sm text-[#475569] leading-relaxed">
                        {lang === 'sw' ? item.bodySw : item.bodyEn}
                      </p>
                    )}
                  </article>
                ))}
              </div>
            </div>
          </div>

          {/* Live Broadcast Preview */}
          <div className="bg-[#09182D] text-white rounded-lg p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-[#FFB800] mb-3">
                {activeLive && (
                  <span
                    className="w-2 h-2 rounded-full bg-red-500 animate-pulse"
                    aria-hidden="true"
                  />
                )}
                <span>
                  {activeLive ? t.live.liveNow : t.home.livePreviewTitle}
                </span>
              </div>

              {activeLive ? (
                <>
                  <h3 className="font-serif text-xl font-semibold mb-2">
                    {lang === 'sw' ? activeLive.titleSw : activeLive.titleEn}
                  </h3>
                  <p className="text-sm text-white/75 leading-relaxed mb-6">
                    {lang === 'sw'
                      ? activeLive.descriptionSw
                      : activeLive.descriptionEn}
                  </p>
                </>
              ) : nextUpcoming ? (
                <>
                  <h3 className="font-serif text-xl font-semibold mb-2">
                    {lang === 'sw' ? nextUpcoming.titleSw : nextUpcoming.titleEn}
                  </h3>
                  <p className="text-xs text-[#FFB800] mb-2">
                    {nextUpcoming.scheduledAt}
                  </p>
                  <p className="text-sm text-white/75 leading-relaxed mb-6">
                    {lang === 'sw'
                      ? nextUpcoming.descriptionSw
                      : nextUpcoming.descriptionEn}
                  </p>
                </>
              ) : (
                <>
                  <h3 className="font-serif text-xl font-semibold mb-2">
                    {t.live.offlineTitle}
                  </h3>
                  <p className="text-sm text-white/75 leading-relaxed mb-6">
                    {t.live.offlineDesc}
                  </p>
                </>
              )}
            </div>

            <Link
              to="/live"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#F5A600] text-[#09182D] text-xs font-semibold rounded-md hover:bg-[#FFB800] transition-colors"
            >
              <Radio className="w-4 h-4" />
              {t.nav.live}
            </Link>
          </div>
        </div>
      </section>

      {/* 3. LATEST VIDEOS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 border-b border-[#D9DEE8]">
        <div className="flex items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="font-serif text-3xl font-semibold text-[#09182D]">
              {t.home.latestVideosTitle}
            </h2>
          </div>
          <Link
            to="/videos"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#09182D] hover:text-[#C47D00] whitespace-nowrap"
          >
            {t.home.viewAll}
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {latestVideos.map((vid) => {
            const title = lang === 'sw' ? vid.titleSw : vid.titleEn;
            const dateStr = formatFirestoreDate(vid.createdAt, lang);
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
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent flex items-end justify-between p-4">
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
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#475569] mb-2">
                      <span className="font-medium text-[#C47D00]">{vid.category}</span>
                      {dateStr && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{dateStr}</span>
                        </>
                      )}
                      {vid.isSample && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{t.home.sampleLabel}</span>
                        </>
                      )}
                    </div>
                    <h3 className="font-serif text-lg font-semibold text-[#09182D] group-hover:underline line-clamp-2">
                      {title}
                    </h3>
                  </div>
                  {vid.speaker && (
                    <p className="text-xs text-[#475569] mt-3">{vid.speaker}</p>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 4. FEATURED BIBLE TEACHINGS */}
      <section className="bg-[#ECEFF4]/70 border-b border-[#D9DEE8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="flex items-end justify-between gap-4 mb-8">
            <h2 className="font-serif text-3xl font-semibold text-[#09182D]">
              {t.home.featuredTeachingsTitle}
            </h2>
            <Link
              to="/videos?category=Bible+Teachings"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#09182D] hover:text-[#C47D00] whitespace-nowrap"
            >
              {t.home.viewAll}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {teachingsToDisplay.map((vid) => {
              const title = lang === 'sw' ? vid.titleSw : vid.titleEn;
              const desc = lang === 'sw' ? vid.descriptionSw : vid.descriptionEn;
              return (
                <button
                  key={vid.id}
                  type="button"
                  onClick={() => setSelectedVideo(vid)}
                  className="text-left bg-white border border-[#D9DEE8] rounded-lg p-5 hover:border-[#09182D]/40 transition-colors grid grid-cols-1 sm:grid-cols-5 gap-5 items-center"
                >
                  <div className="sm:col-span-2 rounded overflow-hidden">
                    <ResilientImage
                      src={vid.thumbnailUrl}
                      alt={title}
                      aspectClass="aspect-video"
                      fallbackTitle={title}
                    />
                  </div>
                  <div className="sm:col-span-3 space-y-2">
                    <p className="text-xs font-medium text-[#C47D00]">
                      {vid.category}
                      {vid.isSample ? ` · ${t.home.sampleLabel}` : ''}
                    </p>
                    <h3 className="font-serif text-xl font-semibold text-[#09182D]">
                      {title}
                    </h3>
                    {desc && (
                      <p className="text-sm text-[#475569] line-clamp-2 leading-relaxed">
                        {desc}
                      </p>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. LATEST CHRISTIAN NEWS (3-Tier Editorial Salience) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 border-b border-[#D9DEE8]">
        <div className="flex items-end justify-between gap-4 mb-8">
          <h2 className="font-serif text-3xl font-semibold text-[#09182D]">
            {t.home.latestNewsTitle}
          </h2>
          <Link
            to="/news"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#09182D] hover:text-[#C47D00] whitespace-nowrap"
          >
            {t.home.viewAll}
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {leadArticle && (
            <Link
              to={`/news/${leadArticle.id}`}
              className="lg:col-span-7 bg-white border border-[#D9DEE8] rounded-lg overflow-hidden hover:border-[#09182D]/40 transition-colors flex flex-col"
            >
              <ResilientImage
                src={leadArticle.coverImageUrl}
                alt={lang === 'sw' ? leadArticle.titleSw : leadArticle.titleEn}
                aspectClass="aspect-[16/9]"
              />
              <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#475569] mb-2">
                    <span className="font-semibold text-[#C47D00]">{leadArticle.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{leadArticle.authorName}</span>
                    {leadArticle.isSample && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{t.home.sampleLabel}</span>
                      </>
                    )}
                  </div>
                  <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-[#09182D] mb-3">
                    {lang === 'sw' ? leadArticle.titleSw : leadArticle.titleEn}
                  </h3>
                  <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
                    {lang === 'sw' ? leadArticle.summarySw : leadArticle.summaryEn}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#09182D] mt-5">
                  {t.home.readMore}
                  <ArrowRight className="w-4 h-4" />
                </span>
              </div>
            </Link>
          )}

          <div className="lg:col-span-5 flex flex-col divide-y divide-[#D9DEE8] bg-white border border-[#D9DEE8] rounded-lg p-6">
            {secondaryArticles.length > 0 ? (
              secondaryArticles.map((art) => (
                <Link
                  key={art.id}
                  to={`/news/${art.id}`}
                  className="py-5 first:pt-0 last:pb-0 group block"
                >
                  <div className="flex items-center gap-2 text-xs text-[#475569] mb-1.5">
                    <span className="font-medium text-[#C47D00]">{art.category}</span>
                    {art.readTimeMinutes && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>
                          {art.readTimeMinutes} {t.news.minRead}
                        </span>
                      </>
                    )}
                    {art.isSample && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{t.home.sampleLabel}</span>
                      </>
                    )}
                  </div>
                  <h3 className="font-serif text-lg font-semibold text-[#09182D] group-hover:underline mb-1.5">
                    {lang === 'sw' ? art.titleSw : art.titleEn}
                  </h3>
                  <p className="text-sm text-[#475569] line-clamp-2">
                    {lang === 'sw' ? art.summarySw : art.summaryEn}
                  </p>
                </Link>
              ))
            ) : (
              <p className="text-sm text-[#475569] py-4">{t.news.noArticles}</p>
            )}
          </div>
        </div>
      </section>

      {/* 6. OUR MAIN SERVICES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 border-b border-[#D9DEE8]">
        <div className="flex items-end justify-between gap-4 mb-8">
          <h2 className="font-serif text-3xl font-semibold text-[#09182D]">
            {t.home.mainServicesTitle}
          </h2>
          <Link
            to="/services"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#09182D] hover:text-[#C47D00] whitespace-nowrap"
          >
            {t.home.viewAll}
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.slice(0, 6).map((svc, idx) => (
            <div
              key={svc.id}
              className="bg-white border border-[#D9DEE8] rounded-lg p-6 flex flex-col justify-between"
            >
              <div>
                <p className="text-xs font-mono tabular-nums text-[#C47D00] font-semibold mb-2">
                  0{idx + 1}.
                </p>
                <h3 className="font-serif text-xl font-semibold text-[#09182D] mb-2.5">
                  {lang === 'sw' ? svc.titleSw : svc.titleEn}
                </h3>
                <p className="text-sm text-[#475569] leading-relaxed mb-5">
                  {lang === 'sw' ? svc.summarySw : svc.summaryEn}
                </p>
              </div>
              <div className="flex items-center justify-between pt-4 border-t border-[#D9DEE8] text-xs font-semibold">
                <Link
                  to={`/book?service=${encodeURIComponent(svc.bookingCategory || 'Other')}`}
                  className="text-[#09182D] hover:text-[#C47D00]"
                >
                  {t.home.requestService}
                </Link>
                <Link to="/services" className="text-[#475569] hover:text-[#09182D]">
                  {t.home.readMore}
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 7. FEATURED MEDIA PROJECTS (PORTFOLIO) */}
      <section className="bg-[#ECEFF4]/70 border-b border-[#D9DEE8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="flex items-end justify-between gap-4 mb-8">
            <h2 className="font-serif text-3xl font-semibold text-[#09182D]">
              {t.home.featuredProjectsTitle}
            </h2>
            <Link
              to="/portfolio"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#09182D] hover:text-[#C47D00] whitespace-nowrap"
            >
              {t.home.viewAll}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredProjects.map((proj) => {
              const title = lang === 'sw' ? proj.titleSw : proj.titleEn;
              return (
                <Link
                  key={proj.id}
                  to="/portfolio"
                  className="bg-white border border-[#D9DEE8] rounded-lg overflow-hidden hover:border-[#09182D]/40 transition-colors group"
                >
                  <ResilientImage
                    src={proj.coverImageUrl}
                    alt={title}
                    aspectClass="aspect-[4/3]"
                    fallbackTitle={title}
                  />
                  <div className="p-5">
                    <p className="text-xs text-[#475569] mb-1.5">
                      <span className="font-medium text-[#C47D00]">{proj.category}</span>
                      {proj.projectDate ? ` · ${proj.projectDate}` : ''}
                      {proj.isSample ? ` · ${t.home.sampleLabel}` : ''}
                    </p>
                    <h3 className="font-serif text-lg font-semibold text-[#09182D] group-hover:underline">
                      {title}
                    </h3>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 8. ABOUT NEEMA LIGHT MEDIA & NEWSLETTER SUBSCRIPTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-stretch">
          <div className="bg-white border border-[#D9DEE8] rounded-lg p-7 sm:p-9 flex flex-col justify-between">
            <div>
              <p className="text-xs font-semibold tracking-wider text-[#C47D00] mb-2">
                NURU KWA MATAIFA | LIGHT TO THE NATIONS
              </p>
              <h2 className="font-serif text-3xl font-semibold text-[#09182D] mb-4">
                {t.home.aboutSectionTitle}
              </h2>
              <p className="text-sm sm:text-base text-[#475569] leading-relaxed mb-4">
                {t.about.whoWeAreText}
              </p>
              <p className="text-sm text-[#09182D] font-medium leading-relaxed">
                {t.about.missionText}
              </p>
            </div>
            <div className="pt-6 mt-6 border-t border-[#D9DEE8] flex flex-wrap gap-4">
              <Link
                to="/about"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#09182D] hover:text-[#C47D00]"
              >
                {t.home.readMore}
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/contact"
                className="text-sm font-semibold text-[#475569] hover:text-[#09182D]"
              >
                {t.nav.contact}
              </Link>
            </div>
          </div>

          <div className="bg-[#09182D] text-white rounded-lg p-7 sm:p-9 flex flex-col justify-between">
            <div>
              <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-white mb-3">
                {t.home.newsletterTitle}
              </h2>
              <p className="text-sm sm:text-base text-white/80 leading-relaxed mb-6">
                {t.home.newsletterDesc}
              </p>
            </div>

            <form onSubmit={handleSubscribe} className="space-y-3">
              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  type="email"
                  required
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder={t.home.emailPlaceholder}
                  aria-label={t.home.emailPlaceholder}
                  className="flex-1 px-4 py-3 rounded-md bg-white text-[#09182D] text-sm focus:outline-none focus:ring-2 focus:ring-[#F5A600]"
                />
                <button
                  type="submit"
                  disabled={subState === 'loading'}
                  className="px-6 py-3 bg-[#F5A600] text-[#09182D] text-sm font-semibold rounded-md hover:bg-[#FFB800] transition-colors disabled:opacity-60 whitespace-nowrap"
                >
                  {subState === 'loading' ? t.home.subscribing : t.home.subscribeBtn}
                </button>
              </div>
              {subState === 'success' && (
                <p className="text-xs text-emerald-300 font-medium">{t.home.subscribeSuccess}</p>
              )}
              {subState === 'error' && (
                <p className="text-xs text-amber-300 font-medium">{subError}</p>
              )}
            </form>
          </div>
        </div>
      </section>

      <VideoPlayerModal
        video={selectedVideo}
        relatedVideos={videos.filter((v) => v.id !== selectedVideo?.id)}
        onClose={() => setSelectedVideo(null)}
        onSelectVideo={(v) => setSelectedVideo(v)}
      />
    </div>
  );
};
