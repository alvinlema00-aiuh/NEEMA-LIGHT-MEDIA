import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { useSiteData } from '../context/SiteDataContext';
import { BrandLogo } from './BrandLogo';
import { PWAInstallButton } from './PWAInstallButton';

export const Footer: React.FC = () => {
  const { lang, t } = useLanguage();
  const { settings } = useSiteData();
  const year = new Date().getFullYear();

  const socialItems = [
    { name: 'YouTube', url: settings.youtubeUrl },
    { name: 'Facebook', url: settings.facebookUrl },
    { name: 'Instagram', url: settings.instagramUrl },
    { name: 'TikTok', url: settings.tiktokUrl },
    {
      name: 'WhatsApp',
      url: settings.whatsapp
        ? `https://wa.me/${settings.whatsapp.replace(/[^0-9]/g, '')}`
        : '',
    },
  ];

  return (
    <footer className="bg-[#09182D] text-white border-t border-[#102645]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-white/10">
          {/* Institutional Identity */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <BrandLogo size="md" />
              <div>
                <p className="font-serif text-lg font-bold tracking-tight text-white">
                  NEEMA LIGHT MEDIA
                </p>
                <p className="text-[11px] tracking-wider text-[#FFB800] font-medium">
                  NURU KWA MATAIFA | LIGHT TO THE NATIONS
                </p>
              </div>
            </div>
            <p className="text-sm text-white/75 leading-relaxed">{t.footer.missionBrief}</p>
            <PWAInstallButton variant="gold" />
          </div>

          {/* Explore Links */}
          <div>
            <h3 className="font-serif text-sm font-semibold text-[#FFB800] tracking-wide mb-4">
              {t.footer.explore}
            </h3>
            <ul className="space-y-2.5 text-sm text-white/80">
              <li>
                <Link to="/" className="hover:text-white transition-colors">
                  {t.nav.home}
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-white transition-colors">
                  {t.nav.about}
                </Link>
              </li>
              <li>
                <Link to="/services" className="hover:text-white transition-colors">
                  {t.nav.services}
                </Link>
              </li>
              <li>
                <Link to="/portfolio" className="hover:text-white transition-colors">
                  {t.nav.portfolio}
                </Link>
              </li>
              <li>
                <Link to="/book" className="hover:text-white transition-colors">
                  {t.nav.book}
                </Link>
              </li>
            </ul>
          </div>

          {/* Media & Broadcast Links */}
          <div>
            <h3 className="font-serif text-sm font-semibold text-[#FFB800] tracking-wide mb-4">
              {t.footer.mediaLinks}
            </h3>
            <ul className="space-y-2.5 text-sm text-white/80">
              <li>
                <Link to="/videos" className="hover:text-white transition-colors">
                  {t.nav.videos}
                </Link>
              </li>
              <li>
                <Link to="/live" className="hover:text-white transition-colors">
                  {t.nav.live}
                </Link>
              </li>
              <li>
                <Link to="/news" className="hover:text-white transition-colors">
                  {t.nav.news}
                </Link>
              </li>
              <li>
                <Link to="/gallery" className="hover:text-white transition-colors">
                  {t.nav.gallery}
                </Link>
              </li>
              <li>
                <Link to="/search" className="hover:text-white transition-colors">
                  {t.nav.search}
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact & Social Channels (Admin Portal link intentionally hidden) */}
          <div>
            <h3 className="font-serif text-sm font-semibold text-[#FFB800] tracking-wide mb-4">
              {t.footer.connect}
            </h3>
            <div className="space-y-2 text-sm text-white/80 mb-5">
              <p>
                {settings.email ? (
                  <a href={`mailto:${settings.email}`} className="hover:text-white">
                    {settings.email}
                  </a>
                ) : (
                  <span className="text-white/55">
                    {lang === 'sw'
                      ? 'Barua pepe rasmi: [Inasubiri Msimamizi]'
                      : 'Official email: [Pending Admin Setup]'}
                  </span>
                )}
              </p>
              <p>
                {settings.phone ? (
                  <a href={`tel:${settings.phone}`} className="hover:text-white">
                    {settings.phone}
                  </a>
                ) : (
                  <span className="text-white/55">
                    {lang === 'sw'
                      ? 'Simu rasmi: [Inasubiri Msimamizi]'
                      : 'Official phone: [Pending Admin Setup]'}
                  </span>
                )}
              </p>
              <p className="text-white/65">
                {lang === 'sw' ? settings.locationSw : settings.locationEn}
              </p>
            </div>

            <div className="flex flex-wrap gap-3 text-xs text-white/75 mb-4">
              {socialItems.map((item) =>
                item.url ? (
                  <a
                    key={item.name}
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline decoration-[#F5A600]/70 underline-offset-4 hover:text-white"
                  >
                    {item.name}
                  </a>
                ) : (
                  <span
                    key={item.name}
                    className="text-white/40"
                    title={t.contact.pendingNotice}
                  >
                    {item.name}
                  </span>
                )
              )}
            </div>

            <div className="pt-2 border-t border-white/10 text-xs">
              <Link to="/contact" className="text-[#FFB800] hover:underline">
                {t.nav.contact}
              </Link>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-white/60">
          <p>
            © {year} NEEMA LIGHT MEDIA. {t.footer.rights}
          </p>
          <p>{t.footer.architectureNote}</p>
        </div>
      </div>
    </footer>
  );
};
