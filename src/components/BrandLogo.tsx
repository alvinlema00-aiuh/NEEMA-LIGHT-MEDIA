import React from 'react';
import { useNavigate } from 'react-router-dom';

export const OFFICIAL_LOGO_SRC =
  '/assets/aistudio/WhatsApp_Image_2026-11-28_at_1.59.15_PM_1e29e145.jpeg';

// Shared tap counter across all logo instances so 10 taps anywhere opens /admin silently
let secretTapCount = 0;
let lastSecretTapAt = 0;
const TAP_RESET_MS = 4000;
const REQUIRED_TAPS = 10;

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

/**
 * Official NEEMA LIGHT MEDIA Logo (exact uploaded medallion asset).
 * Preserves 1:1 proportions and secretly opens /admin when tapped 10 times.
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({ size = 'md', className = '' }) => {
  const navigate = useNavigate();

  const dimensions =
    size === 'sm'
      ? 'h-9 w-9'
      : size === 'lg'
        ? 'h-16 w-16'
        : size === 'xl'
          ? 'h-20 w-20'
          : 'h-11 w-11';

  const handleLogoTap = (e: React.MouseEvent) => {
    const now = Date.now();
    if (now - lastSecretTapAt > TAP_RESET_MS) {
      secretTapCount = 0;
    }
    secretTapCount += 1;
    lastSecretTapAt = now;

    if (secretTapCount >= REQUIRED_TAPS) {
      secretTapCount = 0;
      lastSecretTapAt = 0;
      e.preventDefault();
      e.stopPropagation();
      navigate('/admin');
    }
  };

  return (
    <img
      src={OFFICIAL_LOGO_SRC}
      alt="NEEMA LIGHT MEDIA Official Logo"
      onClick={handleLogoTap}
      draggable={false}
      className={`${dimensions} rounded-full object-cover bg-white shrink-0 select-none cursor-pointer ${className}`}
    />
  );
};
