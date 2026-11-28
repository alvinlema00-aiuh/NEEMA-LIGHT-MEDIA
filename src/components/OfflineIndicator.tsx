import React from 'react';
import { WifiOff } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  const { lang } = useLanguage();

  if (isOnline) return null;

  return (
    <div
      className="fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-md bg-[#09182D] border border-[#F5A600] px-3.5 py-2 text-xs font-medium text-white shadow-lg"
      role="status"
    >
      <WifiOff className="w-3.5 h-3.5 text-[#FFB800]" />
      <span>
        {lang === 'sw'
          ? 'Hali ya Nje ya Mtandao — Data iliyohifadhiwa inatumika.'
          : 'Offline Mode — Cached content is displayed.'}
      </span>
    </div>
  );
};
