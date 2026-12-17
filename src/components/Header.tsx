import React, { useEffect, useState } from 'react';
import { Menu, X, Share2, Check } from 'lucide-react';
import { PageId, PortalConfig } from '../types/portal';
import { BrandLockup } from './BrandLockup';

export type ShareOutcome = 'shared' | 'copied' | 'none';

interface HeaderProps {
  currentPage: PageId;
  onNavigate: (page: PageId) => void;
  config: PortalConfig;
  onShare: () => Promise<ShareOutcome>;
}

const PRIMARY_NAV_ITEMS: { id: PageId; label: string }[] = [
  { id: 'essencia', label: 'Essência' },
  { id: 'floresta', label: 'Floresta' },
  { id: 'cacau-dance', label: 'Cacau Dance' },
  { id: 'entrevistas', label: 'Entrevistas' },
  { id: 'conteudos', label: 'Conteúdos' },
];

const MOBILE_ALL_PAGES: { id: PageId; label: string }[] = [
  { id: 'home', label: 'Início' },
  { id: 'essencia', label: 'Nossa Essência' },
  { id: 'floresta', label: 'Cultura da Floresta' },
  { id: 'cacau-dance', label: 'Cacau Dance' },
  { id: 'entrevistas', label: 'Entrevistas & Branding' },
  { id: 'conteudos', label: 'Conteúdos' },
  { id: 'comunidade', label: 'Comunidade' },
  { id: 'admin', label: 'Administração' },
];

export const Header: React.FC<HeaderProps> = ({
  currentPage,
  onNavigate,
  config,
  onShare,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [shareState, setShareState] = useState<ShareOutcome>('none');

  useEffect(() => {
    if (!mobileOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileOpen]);

  const handleNav = (page: PageId) => {
    setMobileOpen(false);
    onNavigate(page);
  };

  const handleShareClick = async () => {
    const outcome = await onShare();
    if (outcome !== 'none') {
      setShareState(outcome);
      window.setTimeout(() => setShareState('none'), 2200);
    }
  };

  return (
    <>
      <header className="sticky top-0 z-40 h-[68px] border-b border-[#D99B26]/20 bg-[#090E0B]/95 backdrop-blur-md">
        <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-3 sm:gap-8 px-4 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => handleNav('home')}
            className="flex items-center text-left min-w-0 shrink group focus-visible:rounded-md py-1"
            aria-label="Voltar para a página inicial Força Ancestral"
          >
            <BrandLockup
              src={config.images.logoHorizontal}
              variant="horizontal"
              className="h-9 sm:h-11 w-auto max-w-full transition-transform duration-200 group-hover:scale-[1.02]"
            />
          </button>

          <nav
            aria-label="Navegação principal"
            className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#B4AA99]"
          >
            {PRIMARY_NAV_ITEMS.map((item) => {
              const active = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`relative py-1 whitespace-nowrap shrink-0 transition-colors duration-150 ${
                    active ? 'text-[#E8B145]' : 'text-[#B4AA99] hover:text-[#F2ECE1]'
                  }`}
                >
                  {item.label}
                  <span
                    aria-hidden="true"
                    className={`absolute bottom-0 left-0 h-[1.5px] bg-[#D99B26] transition-transform duration-200 origin-left ${
                      active ? 'w-full scale-x-100' : 'w-full scale-x-0'
                    }`}
                  />
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => handleNav('comunidade')}
              className="hidden sm:inline-flex items-center justify-center rounded-lg bg-[#D99B26] px-4 py-2 text-xs font-semibold tracking-wide text-[#090E0B] hover:bg-[#E8B145] active:scale-[0.98] transition-all duration-150 whitespace-nowrap shrink-0 min-h-[40px]"
            >
              Comunidade
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="lg:hidden inline-flex items-center justify-center rounded-lg border border-[#D99B26]/30 bg-[#151D17] text-[#F2ECE1] min-h-[44px] min-w-[44px] hover:border-[#D99B26]/60 transition-colors"
              aria-expanded={mobileOpen}
              aria-controls="mobile-navigation-drawer"
              aria-label={mobileOpen ? 'Fechar menu' : 'Abrir menu'}
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      {mobileOpen && (
        <div
          id="mobile-navigation-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Menu de navegação"
          className="lg:hidden fixed inset-x-0 top-[68px] bottom-0 z-50 overflow-y-auto bg-[#090E0B] border-t border-[#D99B26]/20 px-4 py-6"
        >
          <div className="mx-auto max-w-md space-y-1.5">
            {MOBILE_ALL_PAGES.map((item) => {
              const active = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`flex w-full items-center justify-between rounded-xl px-4 py-3.5 text-left text-base font-medium transition-colors min-h-[48px] ${
                    active
                      ? 'bg-[#161D17] text-[#E8B145] border border-[#D99B26]/35'
                      : 'text-[#F2ECE1] hover:bg-[#151D17]'
                  }`}
                >
                  <span>{item.label}</span>
                  {active && <span className="text-xs text-[#D99B26]">Atual</span>}
                </button>
              );
            })}
          </div>

          <div className="mx-auto mt-6 max-w-md border-t border-[#D99B26]/20 pt-5 space-y-3 pb-8">
            <button
              type="button"
              onClick={handleShareClick}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#D99B26]/35 bg-[#151D17] px-4 py-3 text-sm font-medium text-[#F2ECE1] min-h-[48px]"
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
            <p className="text-center font-display text-xs tracking-[0.2em] text-[#B4AA99]">
              {config.slogan}
            </p>
          </div>
        </div>
      )}
    </>
  );
};
