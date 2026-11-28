import React from 'react';
import { Link } from 'react-router-dom';
import { BrandLogo } from '../components/BrandLogo';
import { ResilientImage } from '../components/ResilientImage';
import { useLanguage } from '../context/LanguageContext';
import { useSiteData } from '../context/SiteDataContext';
import { STUDIO_MEDIA_ASSETS } from '../services/contentService';

export const AboutPage: React.FC = () => {
  const { lang, t } = useLanguage();
  const { settings } = useSiteData();

  const historyText = lang === 'sw' ? settings.historySw : settings.historyEn;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-16">
      {/* Page Header */}
      <header className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center border-b border-[#D9DEE8] pb-12">
        <div className="lg:col-span-7 space-y-4">
          <p className="text-xs font-semibold tracking-widest text-[#C47D00]">
            NURU KWA MATAIFA | LIGHT TO THE NATIONS
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-bold text-[#09182D]">
            {t.about.pageTitle}
          </h1>
          <p className="text-base sm:text-lg text-[#475569] leading-relaxed max-w-2xl">
            {t.about.whoWeAreText}
          </p>
        </div>
        <div className="lg:col-span-5 rounded-lg overflow-hidden border border-[#D9DEE8]">
          <ResilientImage
            src={STUDIO_MEDIA_ASSETS.heroStudio}
            alt="NEEMA LIGHT MEDIA Studio"
            aspectClass="aspect-[16/10]"
          />
        </div>
      </header>

      {/* Who We Are & History */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-10">
        <div className="bg-white border border-[#D9DEE8] rounded-lg p-7 sm:p-8 space-y-3">
          <h2 className="font-serif text-2xl font-semibold text-[#09182D]">
            {t.about.whoWeAre}
          </h2>
          <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
            {t.about.whoWeAreText}
          </p>
        </div>
        <div className="bg-white border border-[#D9DEE8] rounded-lg p-7 sm:p-8 space-y-3">
          <h2 className="font-serif text-2xl font-semibold text-[#09182D]">
            {t.about.historyTitle}
          </h2>
          <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
            {historyText}
          </p>
        </div>
      </section>

      {/* Vision & Mission */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-10">
        <div className="bg-[#09182D] text-white rounded-lg p-8 sm:p-10 space-y-3">
          <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#FFB800]">
            {t.about.visionTitle}
          </h2>
          <p className="text-base text-white/90 leading-relaxed">{t.about.visionText}</p>
        </div>
        <div className="bg-[#ECEFF4] border border-[#D9DEE8] rounded-lg p-8 sm:p-10 space-y-3">
          <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#09182D]">
            {t.about.missionTitle}
          </h2>
          <p className="text-base text-[#09182D] leading-relaxed">{t.about.missionText}</p>
        </div>
      </section>

      {/* Core Values (8 Values) */}
      <section className="space-y-6">
        <h2 className="font-serif text-3xl font-semibold text-[#09182D]">
          {t.about.valuesTitle}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {t.about.values.map((val, index) => (
            <div
              key={val.title}
              className="bg-white border border-[#D9DEE8] rounded-lg p-5 space-y-2"
            >
              <span className="text-xs font-mono tabular-nums text-[#C47D00] font-semibold">
                0{index + 1}.
              </span>
              <h3 className="font-serif text-lg font-semibold text-[#09182D]">{val.title}</h3>
              <p className="text-sm text-[#475569] leading-relaxed">{val.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Objectives, Media Identity & Slogan */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 bg-white border border-[#D9DEE8] rounded-lg p-7 sm:p-8 space-y-4">
          <h2 className="font-serif text-2xl font-semibold text-[#09182D]">
            {t.about.objectivesTitle}
          </h2>
          <ul className="space-y-3">
            {t.about.objectives.map((obj, idx) => (
              <li key={idx} className="flex gap-3 text-sm sm:text-base text-[#09182D]/85 leading-relaxed">
                <span className="font-mono text-xs text-[#C47D00] font-semibold pt-1">
                  0{idx + 1}.
                </span>
                <span>{obj}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-5 bg-white border border-[#D9DEE8] rounded-lg p-7 sm:p-8 flex flex-col justify-between space-y-6">
          <div className="space-y-3">
            <h2 className="font-serif text-2xl font-semibold text-[#09182D]">
              {t.about.identityTitle}
            </h2>
            <p className="text-sm text-[#475569] leading-relaxed">{t.about.identityText}</p>
          </div>

          <div className="pt-5 border-t border-[#D9DEE8] flex items-center gap-4">
            <BrandLogo size="lg" />
            <div>
              <p className="text-xs text-[#475569]">{t.about.sloganTitle}</p>
              <p className="font-serif text-base font-bold text-[#09182D]">
                NURU KWA MATAIFA | LIGHT TO THE NATIONS
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Action Footer */}
      <section className="bg-[#ECEFF4] border border-[#D9DEE8] rounded-lg p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-semibold text-[#09182D]">
            {lang === 'sw'
              ? 'Shirikiana Nasi Katika Huduma ya Habari'
              : 'Partner With NEEMA LIGHT MEDIA'}
          </h2>
          <p className="text-sm text-[#475569] mt-1">
            {lang === 'sw'
              ? 'Wasiliana nasi au omba huduma ya uzalishaji wa video, picha na matangazo mbashara.'
              : 'Request professional video production, photography, or live broadcasting for your ministry or event.'}
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            to="/services"
            className="px-5 py-2.5 bg-white border border-[#D9DEE8] text-sm font-semibold text-[#09182D] rounded-md hover:border-[#09182D]"
          >
            {t.nav.services}
          </Link>
          <Link
            to="/book"
            className="px-5 py-2.5 bg-[#09182D] text-white text-sm font-semibold rounded-md hover:bg-[#102645]"
          >
            {t.nav.book}
          </Link>
        </div>
      </section>
    </div>
  );
};
