import React, { useState } from 'react';
import { Share2, Check, Lock } from 'lucide-react';
import { PageId, PortalConfig, UtmAttribution } from '../types/portal';
import { BrandLockup } from './BrandLockup';
import { SocialBar } from './SocialBar';
import { ShareOutcome } from './Header';

interface FooterProps {
  config: PortalConfig;
  utm: UtmAttribution;
  onNavigate: (page: PageId) => void;
  onShare: () => Promise<ShareOutcome>;
}

export const Footer: React.FC<FooterProps> = ({
  config,
  utm,
  onNavigate,
  onShare,
}) => {
  const [shareState, setShareState] = useState<ShareOutcome>('none');

  const handleShare = async () => {
    const outcome = await onShare();
    if (outcome !== 'none') {
      setShareState(outcome);
      window.setTimeout(() => setShareState('none'), 2200);
    }
  };

  return (
    <footer className="border-t border-[#D99B26]/20 bg-[#070B08] text-[#B4AA99]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Brand Column */}
          <div className="lg:col-span-5 space-y-5">
            <BrandLockup
              src={config.images.logoHorizontal}
              variant="horizontal"
              className="h-14 sm:h-16 w-auto"
            />
            <p className="text-sm leading-relaxed text-[#B4AA99] max-w-md">
              {config.heroSubheadline} Central digital oficial do ecossistema Força Ancestral.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center gap-2 rounded-lg border border-[#D99B26]/30 bg-[#121914] px-4 py-2 text-xs font-medium text-[#F2ECE1] hover:border-[#E8B145] transition-colors min-h-[40px]"
              >
                {shareState !== 'none' ? (
                  <>
                    <Check className="h-4 w-4 text-[#E8B145]" />
                    <span>
                      {shareState === 'copied'
                        ? 'Link do portal copiado'
                        : 'Portal compartilhado'}
                    </span>
                  </>
                ) : (
                  <>
                    <Share2 className="h-4 w-4 text-[#D99B26]" />
                    <span>Compartilhar Portal</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Navigation Columns */}
          <div className="lg:col-span-4 grid grid-cols-2 gap-6 text-sm">
            <div className="space-y-3">
              <h3 className="font-display text-xs tracking-[0.18em] text-[#D99B26]">
                ECOSSISTEMA
              </h3>
              <ul className="space-y-2">
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('essencia')}
                    className="hover:text-[#F2ECE1] transition-colors text-left"
                  >
                    Nossa Essência
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('floresta')}
                    className="hover:text-[#F2ECE1] transition-colors text-left"
                  >
                    Cultura da Floresta
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('cacau-dance')}
                    className="hover:text-[#F2ECE1] transition-colors text-left"
                  >
                    Cacau Dance
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('conteudos')}
                    className="hover:text-[#F2ECE1] transition-colors text-left"
                  >
                    Conteúdos
                  </button>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <h3 className="font-display text-xs tracking-[0.18em] text-[#D99B26]">
                CONEXÃO & NEGÓCIOS
              </h3>
              <ul className="space-y-2">
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('entrevistas')}
                    className="hover:text-[#F2ECE1] transition-colors text-left"
                  >
                    Entrevistas & Branding
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('comunidade')}
                    className="hover:text-[#F2ECE1] transition-colors text-left"
                  >
                    Comunidade
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('admin')}
                    className="inline-flex items-center gap-1.5 hover:text-[#E8B145] transition-colors text-left"
                  >
                    <Lock className="h-3.5 w-3.5 text-[#D99B26]" />
                    <span>Administração</span>
                  </button>
                </li>
              </ul>
            </div>
          </div>

          {/* Social Channels */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="font-display text-xs tracking-[0.18em] text-[#D99B26]">
              CANAIS OFICIAIS
            </h3>
            <SocialBar
              socialLinks={config.socialLinks}
              whatsappPhone={config.whatsappPhone}
              utm={utm}
              variant="compact"
            />
            {config.contactEmail && (
              <p className="text-xs text-[#B4AA99] pt-2">
                Contato comercial:{' '}
                <span className="text-[#F2ECE1]">{config.contactEmail}</span>
              </p>
            )}
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[#D99B26]/15 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#B4AA99]/80">
          <p>© {new Date().getFullYear()} Força Ancestral. Todos os direitos reservados.</p>
          <p className="font-display tracking-[0.2em] text-[#D99B26]">
            {config.slogan}
          </p>
        </div>
      </div>
    </footer>
  );
};
