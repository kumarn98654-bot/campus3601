import { useState } from 'react';

interface CinematicImageProps {
  src: string;
  alt: string;
  className?: string;
  priority?: boolean;
}

export function CinematicImage({
  src,
  alt,
  className = '',
  priority = false,
}: CinematicImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#121216] via-[#0B0C10] to-[#17130C] text-stone-300 p-6 text-center ${className}`}
      >
        <svg
          viewBox="0 0 48 48"
          className="w-10 h-10 text-[#D4A853]/70 mb-3"
          fill="none"
          aria-hidden="true"
        >
          <rect
            x="6"
            y="10"
            width="36"
            height="28"
            rx="2"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <path
            d="M12 31L20 22L27 29L32 24L36 31"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <p className="text-xs text-stone-400 max-w-xs">{alt}</p>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      loading={priority ? 'eager' : 'lazy'}
      decoding={priority ? 'sync' : 'async'}
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
