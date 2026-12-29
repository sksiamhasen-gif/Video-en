import {Film} from 'lucide-react';
import {useState} from 'react';
import {formatSafeHttpUrl} from '../lib/media';

interface SafeImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function SafeImage({
  src,
  alt,
  className = '',
  fallbackLabel,
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);
  const safeSrc = src ? formatSafeHttpUrl(src) : null;

  if (!safeSrc || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#1f1942] via-[#171c3a] to-[#11152b] text-[#98a2c8] ${className}`}
        role="img"
        aria-label={alt}
      >
        <Film className="h-7 w-7 opacity-75" />
        {fallbackLabel && (
          <span className="mt-1.5 px-2 text-center text-xs font-medium opacity-80 line-clamp-1">
            {fallbackLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={safeSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
