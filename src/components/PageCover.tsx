import { useState } from 'react';
import { PLATFORM_LABELS, formatCompactNumber } from '../lib/constants';
import type { Platform } from '../types';

interface PageCoverProps {
  imageUrl: string;
  title: string;
  handle: string;
  platform: Platform;
  followers: number;
  className?: string;
}

const COVER_PALETTES: Record<Platform, { bg: string; accent: string; ink: string; stroke: string }> = {
  instagram: { bg: '#EFECE6', accent: '#0D6B4F', ink: '#161618', stroke: '#D8D2C6' },
  tiktok: { bg: '#161618', accent: '#0D6B4F', ink: '#FAF9F7', stroke: '#2C2C30' },
  youtube: { bg: '#F2EEE8', accent: '#B42318', ink: '#161618', stroke: '#DFD8CC' },
  facebook: { bg: '#ECEFE9', accent: '#0D6B4F', ink: '#161618', stroke: '#D1D9CE' },
  snapchat: { bg: '#F4F1E4', accent: '#B88424', ink: '#161618', stroke: '#E2DCC6' },
  x: { bg: '#1C1D1F', accent: '#E6F2ED', ink: '#FAF9F7', stroke: '#323438' },
};

export function PageCover({
  imageUrl,
  title,
  handle,
  platform,
  followers,
  className = '',
}: PageCoverProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (imageUrl && !imgFailed) {
    return (
      <div className={`relative overflow-hidden bg-[#F2F0EB] ${className}`}>
        <img
          src={imageUrl}
          alt={title}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
          loading="lazy"
        />
      </div>
    );
  }

  const palette = COVER_PALETTES[platform];

  return (
    <div
      className={`relative overflow-hidden flex flex-col justify-between p-6 select-none ${className}`}
      style={{ backgroundColor: palette.bg, color: palette.ink }}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 400 300"
        className="absolute inset-0 w-full h-full opacity-55 pointer-events-none"
        preserveAspectRatio="none"
      >
        <defs>
          <pattern id={`grid-${platform}`} width="40" height="40" patternUnits="userSpaceOnUse">
            <path
              d="M 40 0 L 0 0 0 40"
              fill="none"
              stroke={palette.stroke}
              strokeWidth="0.8"
            />
          </pattern>
        </defs>
        <rect width="400" height="300" fill={`url(#grid-${platform})`} />
        <path
          d="M0 245 C 85 235, 130 165, 220 155 C 295 145, 340 85, 400 58"
          fill="none"
          stroke={palette.accent}
          strokeWidth="2.2"
          opacity="0.7"
        />
        <circle cx="220" cy="155" r="4" fill={palette.accent} />
        <circle cx="340" cy="96" r="3" fill={palette.accent} opacity="0.65" />
      </svg>

      <div className="relative z-10 flex items-center justify-between text-xs opacity-75">
        <span className="font-medium">{PLATFORM_LABELS[platform]}</span>
        <span dir="ltr" className="font-mono tracking-tight">
          {handle}
        </span>
      </div>

      <div className="relative z-10 pt-8">
        <div
          dir="ltr"
          className="font-mono text-4xl font-medium tracking-tight tabular-nums leading-none text-right"
        >
          {formatCompactNumber(followers)}
        </div>
        <div className="text-xs opacity-70 mt-1.5">متابع حقيقي موثّق</div>
      </div>
    </div>
  );
}
