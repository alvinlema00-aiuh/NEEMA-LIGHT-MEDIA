import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { BrandLogo } from './BrandLogo';
import { PWAInstallButton } from './PWAInstallButton';

export const Header: React.FC = () => {
  const { lang, setLang, t } = useLanguage();
  const [mobileOpen, setMobileOpen] = useState(false);

  const primaryLinks = [
    { to: '/videos', label: lang === 'sw' ? 'Video' : 'Videos' },
    { to: '/services', label: lang === 'sw' ? 'Huduma' : 'Services' },
    { to: '/portfolio', label: lang === 'sw' ? 'Miradi' : 'Portfolio' },
    { to: '/news', label: lang === 'sw' ? 'Habari' : 'News' },
    { to: '/about', label: lang === 'sw' ? 'Kuhusu' : 'About' },
  ];

  // Note: Admin Portal is intentionally hidden (accessible via 10 taps on the official logo)
  const mobileAllLinks = [
    { to: '/', label: t.nav.home },
    { to: '/about', label: t.nav.about },
    { to: '/services', label: t.nav.services },
    { to: '/videos', label: t.nav.videos },
    { to: '/portfolio', label: t.nav.portfolio },
    { to: '/gallery', label: t.nav.gallery },
    { to: '/live', label: t.nav.live },
    { to: '/news', label: t.nav.news },
    { to: '/search', label: t.nav.search },
    { to: '/contact', label: t.nav.contact },
    { to: '/book', label: t.nav.book },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-[#D9DEE8]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Official Logo (10-tap secret Admin trigger) + Single-Line Brand Wordmark */}
        <div className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
          <BrandLogo size="sm" />
          <Link
            to="/"
            onClick={() => setMobileOpen(false)}
            className="font-serif text-base sm:text-lg font-bold tracking-tight text-[#09182D] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5A600] rounded-md"
          >
            NEEMA LIGHT MEDIA
          </Link>
        </div>

        {/* Zone 2: 5 Single-Line Text Navigation Links */}
        <nav className="hidden lg:flex items-center gap-7" aria-label="Primary Navigation">
          {primaryLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `text-sm font-medium whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors duration-150 ${
                  isActive
                    ? 'text-[#09182D] border-[#F5A600]'
                    : 'text-[#475569] border-transparent hover:text-[#09182D] hover:border-[#D9DEE8]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Zone 3: Language Switcher + Primary Action */}
        <div className="flex items-center gap-3 shrink-0">
          <div
            className="flex items-center border border-[#D9DEE8] rounded-md bg-[#F7F8FA] p-0.5 shrink-0"
            role="group"
            aria-label="Language Switcher"
          >
            <button
              type="button"
              onClick={() => setLang('sw')}
              className={`px-2 py-1 text-xs font-semibold rounded transition-colors whitespace-nowrap shrink-0 ${
                lang === 'sw'
                  ? 'bg-[#09182D] text-white'
                  : 'text-[#475569] hover:text-[#09182D]'
              }`}
            >
              SW
            </button>
            <button
              type="button"
              onClick={() => setLang('en')}
              className={`px-2 py-1 text-xs font-semibold rounded transition-colors whitespace-nowrap shrink-0 ${
                lang === 'en'
                  ? 'bg-[#09182D] text-white'
                  : 'text-[#475569] hover:text-[#09182D]'
              }`}
            >
              EN
            </button>
          </div>

          <Link
            to="/book"
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs font-semibold bg-[#09182D] text-white rounded-md hover:bg-[#102645] transition-colors whitespace-nowrap shrink-0"
          >
            {t.nav.book}
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-md border border-[#D9DEE8] bg-white text-[#09182D] hover:bg-[#ECEFF4] transition-colors"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[#D9DEE8] bg-white">
          <nav
            className="max-w-7xl mx-auto px-4 py-4 grid grid-cols-2 gap-2"
            aria-label="Mobile Navigation"
          >
            {mobileAllLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#09182D] text-white'
                      : 'text-[#09182D] hover:bg-[#ECEFF4]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <div className="col-span-2 pt-2 border-t border-[#D9DEE8]">
              <PWAInstallButton variant="gold" className="w-full" />
            </div>
          </nav>
        </div>
      )}
    </header>
  );
};
