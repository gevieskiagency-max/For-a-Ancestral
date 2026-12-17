import React, { useEffect, useState } from 'react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  loading?: 'eager' | 'lazy';
}

export const ResilientImage: React.FC<ResilientImageProps> = ({
  src,
  alt,
  className = '',
  fallbackTitle,
  loading = 'eager',
}) => {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  if (hasError || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#151D17] via-[#0F1812] to-[#1C1713] p-6 text-center border border-[#D99B26]/20 ${className}`}
        role="img"
        aria-label={alt}
      >
        <span className="font-display text-sm tracking-[0.2em] text-[#D99B26]">
          FORÇA ANCESTRAL
        </span>
        {fallbackTitle && (
          <span className="mt-2 text-xs text-[#B4AA99]">{fallbackTitle}</span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
};
