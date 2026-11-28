import React from 'react';
import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';
import { ResilientImage } from '../components/ResilientImage';
import { useLanguage } from '../context/LanguageContext';
import { useSiteData } from '../context/SiteDataContext';
import { DEFAULT_SERVICES_CATALOG } from '../services/contentService';

export const ServicesPage: React.FC = () => {
  const { lang, t } = useLanguage();
  const { services } = useSiteData();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-14">
      <header className="max-w-3xl space-y-3 border-b border-[#D9DEE8] pb-8">
        <p className="text-xs font-semibold tracking-widest text-[#C47D00]">
          NEEMA LIGHT MEDIA
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl font-bold text-[#09182D]">
          {t.services.pageTitle}
        </h1>
        <p className="text-base sm:text-lg text-[#475569] leading-relaxed">
          {t.services.pageSubtitle}
        </p>
      </header>

      <div className="space-y-12">
        {services.map((svc, idx) => {
          const fallbackDefault =
            DEFAULT_SERVICES_CATALOG.find((d) => d.slug === svc.slug) ||
            DEFAULT_SERVICES_CATALOG[idx];
          const deliverables =
            lang === 'sw'
              ? svc.deliverablesSw || fallbackDefault?.deliverablesSw || []
              : svc.deliverablesEn || fallbackDefault?.deliverablesEn || [];
          const benefits =
            lang === 'sw'
              ? svc.benefitsSw || fallbackDefault?.benefitsSw || []
              : svc.benefitsEn || fallbackDefault?.benefitsEn || [];
          const title = lang === 'sw' ? svc.titleSw : svc.titleEn;
          const details =
            (lang === 'sw' ? svc.detailsSw : svc.detailsEn) ||
            (lang === 'sw' ? svc.summarySw : svc.summaryEn);
          const bookingCategory =
            svc.bookingCategory || fallbackDefault?.bookingCategory || 'Other';

          return (
            <section
              key={svc.id}
              className="bg-white border border-[#D9DEE8] rounded-lg overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch"
            >
              <div className="lg:col-span-5">
                <ResilientImage
                  src={svc.imageUrl || fallbackDefault?.imageUrl}
                  alt={title}
                  aspectClass="aspect-[4/3] lg:h-full"
                  fallbackTitle={title}
                />
              </div>

              <div className="lg:col-span-7 p-6 sm:p-9 flex flex-col justify-between space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center gap-3 text-xs font-mono text-[#C47D00] font-semibold">
                    <span>0{idx + 1}.</span>
                    <span className="uppercase tracking-wider">{svc.slug.replace(/-/g, ' ')}</span>
                  </div>
                  <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#09182D]">
                    {title}
                  </h2>
                  <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
                    {details}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-3">
                    {deliverables.length > 0 && (
                      <div>
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#09182D] mb-2.5">
                          {t.services.deliverables}
                        </h3>
                        <ul className="space-y-1.5 text-sm text-[#09182D]/85">
                          {deliverables.map((item, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <Check className="w-4 h-4 text-[#C47D00] shrink-0 mt-0.5" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {benefits.length > 0 && (
                      <div>
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#09182D] mb-2.5">
                          {t.services.benefits}
                        </h3>
                        <ul className="space-y-1.5 text-sm text-[#475569]">
                          {benefits.map((b, i) => (
                            <li key={i} className="leading-relaxed">
                              · {b}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>

                <div className="pt-5 border-t border-[#D9DEE8] flex flex-wrap items-center justify-between gap-4">
                  <Link
                    to={`/book?service=${encodeURIComponent(bookingCategory)}`}
                    className="inline-flex items-center justify-center px-5 py-2.5 bg-[#09182D] text-white text-sm font-semibold rounded-md hover:bg-[#102645] transition-colors"
                  >
                    {t.services.requestBtn}
                  </Link>
                  <Link
                    to="/portfolio"
                    className="text-xs font-semibold text-[#475569] hover:text-[#09182D]"
                  >
                    {t.nav.portfolio}
                  </Link>
                </div>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
};
