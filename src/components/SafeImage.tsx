import { useState } from 'react';
import { Coffee } from 'lucide-react';
import type { ImageFraming } from '../types';

interface SafeImageProps {
  image: ImageFraming;
  className?: string;
  imgClassName?: string;
  loading?: 'eager' | 'lazy';
}

export function SafeImage({
  image,
  className = '',
  imgClassName = '',
  loading = 'lazy',
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-linen text-stone ${className}`}
        role="img"
        aria-label={image.alt}
      >
        <Coffee className="h-6 w-6 stroke-[1.25] opacity-60" aria-hidden="true" />
        <span className="mt-2 px-4 text-center text-xs tracking-wide">{image.alt}</span>
      </div>
    );
  }

  return (
    <div className={`overflow-hidden bg-linen ${className}`}>
      <img
        src={image.src}
        alt={image.alt}
        loading={loading}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        style={{
          transformOrigin: image.origin ?? 'center center',
          transform: image.scale && image.scale > 1 ? `scale(${image.scale})` : undefined,
          filter: image.filter,
          objectPosition: image.position ?? 'center',
        }}
        className={`h-full w-full object-cover transition-transform duration-500 ease-out ${imgClassName}`}
      />
    </div>
  );
}
