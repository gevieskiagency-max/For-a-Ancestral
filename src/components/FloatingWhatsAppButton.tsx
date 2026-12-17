import React from 'react';
import { MessageCircle } from 'lucide-react';

interface FloatingWhatsAppButtonProps {
  href: string;
  onTrackClick?: () => void;
}

export const FloatingWhatsAppButton: React.FC<FloatingWhatsAppButtonProps> = ({
  href,
  onTrackClick,
}) => {
  if (!href) return null;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={onTrackClick}
      aria-label="Falar pelo WhatsApp com o Força Ancestral"
      className="fixed bottom-5 right-5 z-30 inline-flex items-center gap-2.5 rounded-full bg-[#1E4D35] border border-[#D99B26]/45 px-4 py-3 text-sm font-semibold text-[#FAF6EE] shadow-xl shadow-black/40 hover:bg-[#276143] hover:border-[#E8B145] active:scale-[0.97] transition-all duration-150 min-h-[48px]"
    >
      <MessageCircle className="h-5 w-5 text-[#E8B145]" />
      <span className="hidden sm:inline whitespace-nowrap">WhatsApp</span>
    </a>
  );
};
