import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, ExternalLink, Radio } from 'lucide-react';
import { ResilientImage } from '../components/ResilientImage';
import { useLanguage } from '../context/LanguageContext';
import { useSiteData } from '../context/SiteDataContext';
import { extractYouTubeEmbedUrl, STUDIO_MEDIA_ASSETS } from '../services/contentService';

export const LivePage: React.FC = () => {
  const { lang, t } = useLanguage();
  const { broadcasts } = useSiteData();

  const liveStream = broadcasts.find((b) => b.status === 'live');
  const upcoming = broadcasts.filter((b) => b.status === 'upcoming');
  const recorded = broadcasts.filter((b) => b.status === 'recorded');

  const liveEmbed = liveStream ? extractYouTubeEmbedUrl(liveStream.streamUrl) : null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-12">
      <header className="space-y-3 border-b border-[#D9DEE8] pb-8">
        <p className="text-xs font-semibold tracking-widest text-[#C47D00]">
          NEEMA LIGHT MEDIA
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl font-bold text-[#09182D]">
          {t.live.pageTitle}
        </h1>
        <p className="text-base sm:text-lg text-[#475569] max-w-3xl">
          {t.live.pageSubtitle}
        </p>
      </header>

      {/* Main Broadcast Stage */}
      <section className="bg-[#09182D] text-white rounded-lg overflow-hidden border border-[#102645]">
        {liveStream ? (
          <div>
            <div className="px-6 py-3 bg-[#102645] flex items-center justify-between border-b border-white/10">
              <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-white">
                <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                <span>{t.live.liveNow}</span>
              </div>
              <span className="text-xs text-[#FFB800] uppercase">{liveStream.provider}</span>
            </div>
            <div className="aspect-video w-full bg-black">
              {liveEmbed ? (
                <iframe
                  src={liveEmbed}
                  title={lang === 'sw' ? liveStream.titleSw : liveStream.titleEn}
                  className="w-full h-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : liveStream.streamUrl ? (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center">
                  <Radio className="w-10 h-10 text-[#FFB800] mb-3" />
                  <p className="text-base font-medium mb-4">
                    {lang === 'sw' ? liveStream.titleSw : liveStream.titleEn}
                  </p>
                  <a
                    href={liveStream.streamUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#F5A600] text-[#09182D] text-sm font-semibold rounded-md hover:bg-[#FFB800]"
                  >
                    <ExternalLink className="w-4 h-4" />
                    {lang === 'sw' ? 'Tazama Matangazo' : 'Open Live Stream'}
                  </a>
                </div>
              ) : null}
            </div>
            <div className="p-6 sm:p-8">
              <h2 className="font-serif text-2xl font-semibold mb-2">
                {lang === 'sw' ? liveStream.titleSw : liveStream.titleEn}
              </h2>
              <p className="text-sm text-white/80 leading-relaxed">
                {lang === 'sw' ? liveStream.descriptionSw : liveStream.descriptionEn}
              </p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
            <div className="lg:col-span-6 relative">
              <ResilientImage
                src={STUDIO_MEDIA_ASSETS.liveStreaming}
                alt="Broadcast Control Studio"
                aspectClass="aspect-[16/10] lg:h-full"
              />
            </div>
            <div className="lg:col-span-6 p-8 sm:p-10 flex flex-col justify-center space-y-4">
              <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-[#FFB800]">
                <Radio className="w-4 h-4" />
                <span>{lang === 'sw' ? 'HALI YA MATANGAZO: NJE YA HEWA' : 'STREAM STATUS: OFFLINE'}</span>
              </div>
              <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-white">
                {t.live.offlineTitle}
              </h2>
              <p className="text-sm sm:text-base text-white/80 leading-relaxed">
                {t.live.offlineDesc}
              </p>
              <div className="pt-2 flex flex-wrap gap-3">
                <Link
                  to="/videos"
                  className="px-4 py-2.5 bg-[#F5A600] text-[#09182D] text-xs font-semibold rounded-md hover:bg-[#FFB800] transition-colors"
                >
                  {t.hero.watchVideos}
                </Link>
                <Link
                  to="/book?service=Live+Streaming"
                  className="px-4 py-2.5 border border-white/30 text-white text-xs font-semibold rounded-md hover:bg-white/10 transition-colors"
                >
                  {t.nav.book}
                </Link>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Upcoming & Recorded Broadcasts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <section className="bg-white border border-[#D9DEE8] rounded-lg p-6 sm:p-8 space-y-4">
          <h2 className="font-serif text-2xl font-semibold text-[#09182D]">
            {t.live.upcomingTitle}
          </h2>
          {upcoming.length === 0 ? (
            <p className="text-sm text-[#475569] py-4">{t.live.scheduleEmpty}</p>
          ) : (
            <div className="divide-y divide-[#D9DEE8]">
              {upcoming.map((b) => (
                <div key={b.id} className="py-4 first:pt-0 last:pb-0 space-y-1">
                  <div className="flex items-center gap-2 text-xs text-[#C47D00] font-medium">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{b.scheduledAt || 'Scheduled'}</span>
                  </div>
                  <h3 className="font-serif text-lg font-semibold text-[#09182D]">
                    {lang === 'sw' ? b.titleSw : b.titleEn}
                  </h3>
                  <p className="text-sm text-[#475569]">
                    {lang === 'sw' ? b.descriptionSw : b.descriptionEn}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="bg-white border border-[#D9DEE8] rounded-lg p-6 sm:p-8 space-y-4">
          <h2 className="font-serif text-2xl font-semibold text-[#09182D]">
            {t.live.recordedTitle}
          </h2>
          {recorded.length === 0 ? (
            <div className="space-y-3 py-2">
              <p className="text-sm text-[#475569] leading-relaxed">{t.live.visionDesc}</p>
              <Link
                to="/videos"
                className="inline-block text-xs font-semibold text-[#09182D] hover:text-[#C47D00] underline"
              >
                {t.hero.watchVideos}
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-[#D9DEE8]">
              {recorded.map((b) => (
                <div key={b.id} className="py-4 first:pt-0 last:pb-0 space-y-1.5">
                  <h3 className="font-serif text-lg font-semibold text-[#09182D]">
                    {lang === 'sw' ? b.titleSw : b.titleEn}
                  </h3>
                  <p className="text-sm text-[#475569]">
                    {lang === 'sw' ? b.descriptionSw : b.descriptionEn}
                  </p>
                  {b.streamUrl && (
                    <a
                      href={b.streamUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C47D00] hover:underline"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      {t.home.watchNow}
                    </a>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
