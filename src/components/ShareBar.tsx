import React, { useState } from 'react';
import { Check, Copy, Share2 } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

interface ShareBarProps {
  title: string;
  url?: string;
}

export const ShareBar: React.FC<ShareBarProps> = ({ title, url }) => {
  const { lang } = useLanguage();
  const [copied, setCopied] = useState(false);

  const shareUrl = url || (typeof window !== 'undefined' ? window.location.href : '');
  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedText = encodeURIComponent(`${title} — NEEMA LIGHT MEDIA`);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard restriction
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#475569] mr-1">
        <Share2 className="w-3.5 h-3.5" />
        {lang === 'sw' ? 'Shiriki:' : 'Share:'}
      </span>
      <a
        href={`https://wa.me/?text=${encodedText}%20${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        className="px-3 py-1.5 text-xs font-medium border border-[#D9DEE8] bg-white text-[#09182D] rounded-md hover:border-[#09182D] transition-colors"
      >
        WhatsApp
      </a>
      <a
        href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        className="px-3 py-1.5 text-xs font-medium border border-[#D9DEE8] bg-white text-[#09182D] rounded-md hover:border-[#09182D] transition-colors"
      >
        Facebook
      </a>
      <button
        type="button"
        onClick={handleCopy}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-[#D9DEE8] bg-white text-[#09182D] rounded-md hover:border-[#09182D] transition-colors"
      >
        {copied ? (
          <>
            <Check className="w-3.5 h-3.5 text-emerald-700" />
            {lang === 'sw' ? 'Imenakiliwa' : 'Copied'}
          </>
        ) : (
          <>
            <Copy className="w-3.5 h-3.5" />
            {lang === 'sw' ? 'Nakili Kiungo' : 'Copy Link'}
          </>
        )}
      </button>
    </div>
  );
};
