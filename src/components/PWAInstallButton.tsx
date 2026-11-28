import React, { useState } from 'react';
import { Check, Copy, Download, Monitor, Share, Smartphone, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'gold' | 'navy' | 'outline-light' | 'outline-dark';
  className?: string;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  variant = 'gold',
  className = '',
}) => {
  const { lang } = useLanguage();
  const { canNativePrompt, isInstalled, platform, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const [copied, setCopied] = useState(false);

  if (isInstalled) {
    return null;
  }

  const label = lang === 'sw' ? 'Sakinisha App' : 'Install App';

  const buttonStyles =
    variant === 'gold'
      ? 'bg-[#F5A600] text-[#09182D] hover:bg-[#FFB800]'
      : variant === 'navy'
        ? 'bg-[#09182D] text-white hover:bg-[#102645]'
        : variant === 'outline-light'
          ? 'border border-white/35 text-white hover:bg-white/10'
          : 'border border-[#D9DEE8] bg-white text-[#09182D] hover:bg-[#ECEFF4]';

  const handleClick = async () => {
    if (canNativePrompt) {
      const outcome = await install();
      if (outcome === 'accepted') return;
    }
    setShowGuide(true);
  };

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(window.location.origin);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${buttonStyles} ${className}`}
      >
        <Download className="w-3.5 h-3.5 shrink-0" />
        <span>{label}</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 bg-[#09182D]/80 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={label}
        >
          <div className="w-full max-w-md bg-white border border-[#D9DEE8] rounded-lg overflow-hidden text-[#09182D]">
            <div className="px-6 py-4 bg-[#09182D] text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Download className="w-4 h-4 text-[#FFB800]" />
                <h2 className="font-serif text-lg font-semibold">
                  {lang === 'sw'
                    ? 'Sakinisha NEEMA LIGHT MEDIA'
                    : 'Install NEEMA LIGHT MEDIA'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="p-1 rounded hover:bg-white/10 text-white"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-5 text-sm">
              <p className="text-[#475569] leading-relaxed">
                {lang === 'sw'
                  ? 'Unaweza kusakinisha jukwaa hili kwenye simu yako (Android / iPhone) au kompyuta ili lifunguke kama programu kamili.'
                  : 'Install this platform on your phone (Android / iPhone) or computer for quick one-tap access like a native app.'}
              </p>

              {/* iOS / iPhone / iPad */}
              <div
                className={`p-4 rounded-md border ${
                  platform === 'ios'
                    ? 'border-[#F5A600] bg-[#FFFBEB]'
                    : 'border-[#D9DEE8] bg-[#F7F8FA]'
                }`}
              >
                <div className="flex items-center gap-2 font-semibold text-[#09182D] mb-1.5">
                  <Share className="w-4 h-4 text-[#C47D00]" />
                  <span>iPhone / iPad (Safari)</span>
                </div>
                <ol className="list-decimal list-inside space-y-1 text-xs text-[#475569]">
                  <li>
                    {lang === 'sw'
                      ? 'Fungua tovuti hii kwenye kivinjari cha Safari.'
                      : 'Open this site in Safari browser.'}
                  </li>
                  <li>
                    {lang === 'sw'
                      ? 'Bonyeza alama ya Share chini au juu ya skrini.'
                      : 'Tap the Share icon in the Safari toolbar.'}
                  </li>
                  <li>
                    {lang === 'sw'
                      ? 'Chagua "Add to Home Screen" kisha bonyeza "Add".'
                      : 'Scroll down and tap "Add to Home Screen", then tap "Add".'}
                  </li>
                </ol>
              </div>

              {/* Android */}
              <div
                className={`p-4 rounded-md border ${
                  platform === 'android'
                    ? 'border-[#F5A600] bg-[#FFFBEB]'
                    : 'border-[#D9DEE8] bg-[#F7F8FA]'
                }`}
              >
                <div className="flex items-center gap-2 font-semibold text-[#09182D] mb-1.5">
                  <Smartphone className="w-4 h-4 text-[#C47D00]" />
                  <span>Android (Chrome / Edge)</span>
                </div>
                <ol className="list-decimal list-inside space-y-1 text-xs text-[#475569]">
                  <li>
                    {lang === 'sw'
                      ? 'Bonyeza menyu ya nukta tatu (⋮) juu kulia.'
                      : 'Tap the three-dot menu (⋮) in the top right corner.'}
                  </li>
                  <li>
                    {lang === 'sw'
                      ? 'Chagua "Install App" au "Add to Home screen".'
                      : 'Tap "Install App" or "Add to Home screen".'}
                  </li>
                </ol>
              </div>

              {/* Desktop */}
              <div
                className={`p-4 rounded-md border ${
                  platform === 'desktop'
                    ? 'border-[#F5A600] bg-[#FFFBEB]'
                    : 'border-[#D9DEE8] bg-[#F7F8FA]'
                }`}
              >
                <div className="flex items-center gap-2 font-semibold text-[#09182D] mb-1.5">
                  <Monitor className="w-4 h-4 text-[#C47D00]" />
                  <span>Desktop (Chrome / Edge)</span>
                </div>
                <p className="text-xs text-[#475569]">
                  {lang === 'sw'
                    ? 'Bonyeza alama ya Sakinisha (Install) upande wa kulia wa sehemu ya anwani (URL bar), au fungua kiungo kwenye dirisha jipya ikiwa uko ndani ya hakikisho.'
                    : 'Click the Install icon on the right side of the browser address bar, or open the link in a standalone tab if viewing inside an embedded frame.'}
                </p>
              </div>

              <div className="flex items-center justify-between gap-3 pt-2 border-t border-[#D9DEE8]">
                <button
                  type="button"
                  onClick={handleCopyUrl}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border border-[#D9DEE8] rounded-md hover:bg-[#ECEFF4]"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-700" />
                      {lang === 'sw' ? 'Kiungo Kimenakiliwa' : 'Link Copied'}
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      {lang === 'sw' ? 'Nakili Kiungo cha App' : 'Copy App URL'}
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setShowGuide(false)}
                  className="px-5 py-2 bg-[#09182D] text-white text-xs font-semibold rounded-md hover:bg-[#102645]"
                >
                  {lang === 'sw' ? 'Funga' : 'Close'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
