import React from 'react';
import { ResilientImage } from './ResilientImage';

interface BrandLockupProps {
  src: string;
  variant: 'symbol' | 'horizontal' | 'vertical';
  className?: string;
}

/**
 * Renders the truly transparent official Força Ancestral brand assets
 * directly on the canvas with zero background cards, boxes, or borders.
 */
export const BrandLockup: React.FC<BrandLockupProps> = ({
  src,
  variant,
  className = '',
}) => {
  const altText =
    variant === 'symbol'
      ? 'Símbolo oficial Força Ancestral'
      : 'Logotipo oficial Força Ancestral — Origem, Conexão e Expansão';

  return (
    <ResilientImage
      src={src}
      alt={altText}
      className={`object-contain select-none ${className}`}
      fallbackTitle="Força Ancestral"
    />
  );
};
