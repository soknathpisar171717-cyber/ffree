import { useState } from 'react';

interface PortfolioImageProps {
  src?: string;
  alt: string;
  title: string;
  visualType?: 'image' | 'svg-vektor';
  className?: string;
}

export function PortfolioImage({
  src,
  alt,
  title,
  visualType = 'image',
  className = '',
}: PortfolioImageProps) {
  const [hasError, setHasError] = useState(false);

  if (visualType === 'svg-vektor') {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`relative w-full h-full overflow-hidden bg-[#ECEAE4] dark:bg-[#141418] flex items-center justify-center p-6 ${className}`}
      >
        <svg
          viewBox="0 0 480 360"
          className="w-full h-full max-w-[420px] text-[#141413] dark:text-[#F4F3EF]"
          fill="none"
          aria-hidden="true"
        >
          {/* Architectural grid */}
          <g stroke="currentColor" strokeOpacity="0.09" strokeWidth="1">
            <line x1="40" y1="60" x2="440" y2="60" />
            <line x1="40" y1="120" x2="440" y2="120" />
            <line x1="40" y1="180" x2="440" y2="180" />
            <line x1="40" y1="240" x2="440" y2="240" />
            <line x1="40" y1="300" x2="440" y2="300" />
            <line x1="120" y1="30" x2="120" y2="330" />
            <line x1="240" y1="30" x2="240" y2="330" />
            <line x1="360" y1="30" x2="360" y2="330" />
          </g>
          {/* Command bar wireframe */}
          <rect
            x="64"
            y="72"
            width="352"
            height="216"
            rx="10"
            className="fill-[#FAF9F6] dark:fill-[#1B1B21]"
            stroke="currentColor"
            strokeOpacity="0.18"
            strokeWidth="1.5"
          />
          <line x1="64" y1="118" x2="416" y2="118" stroke="currentColor" strokeOpacity="0.14" strokeWidth="1" />
          <rect x="86" y="88" width="140" height="12" rx="2" fill="#1D4ED8" fillOpacity="0.85" />
          <rect x="358" y="87" width="38" height="14" rx="3" stroke="currentColor" strokeOpacity="0.28" strokeWidth="1" />
          {/* Indexed command rows */}
          <rect x="86" y="138" width="220" height="9" rx="2" fill="currentColor" fillOpacity="0.72" />
          <rect x="364" y="138" width="32" height="9" rx="2" fill="currentColor" fillOpacity="0.22" />
          <rect x="76" y="164" width="328" height="34" rx="5" fill="#1D4ED8" fillOpacity="0.12" />
          <rect x="86" y="177" width="184" height="9" rx="2" fill="#1D4ED8" />
          <rect x="352" y="177" width="44" height="9" rx="2" fill="#1D4ED8" fillOpacity="0.55" />
          <rect x="86" y="216" width="160" height="9" rx="2" fill="currentColor" fillOpacity="0.55" />
          <rect x="364" y="216" width="32" height="9" rx="2" fill="currentColor" fillOpacity="0.22" />
          <rect x="86" y="248" width="196" height="9" rx="2" fill="currentColor" fillOpacity="0.4" />
          <rect x="364" y="248" width="32" height="9" rx="2" fill="currentColor" fillOpacity="0.22" />
        </svg>
      </div>
    );
  }

  if (!src || hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`relative w-full h-full bg-[#EAE7DF] dark:bg-[#17171C] flex flex-col items-center justify-center p-6 text-center ${className}`}
      >
        <svg
          width="36"
          height="36"
          viewBox="0 0 36 36"
          fill="none"
          className="text-[#5C5A55] dark:text-[#9A9892] mb-3"
          aria-hidden="true"
        >
          <rect x="3" y="3" width="30" height="30" rx="4" stroke="currentColor" strokeWidth="1.5" />
          <line x1="3" y1="13" x2="33" y2="13" stroke="currentColor" strokeWidth="1.2" />
          <line x1="14" y1="13" x2="14" y2="33" stroke="currentColor" strokeWidth="1.2" />
        </svg>
        <span className="text-sm font-medium text-[#141413] dark:text-[#F4F3EF]">{title}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={`w-full h-full object-cover ${className}`}
    />
  );
}
