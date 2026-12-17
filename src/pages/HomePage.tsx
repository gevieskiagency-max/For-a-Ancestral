import React, { useState } from 'react';
import { ArrowRight, Share2, Check, PlayCircle } from 'lucide-react';
import { PageId, PortalConfig, UtmAttribution } from '../types/portal';
import { ResilientImage } from '../components/ResilientImage';
import { BrandLockup } from '../components/BrandLockup';
import { SocialBar } from '../components/SocialBar';
import { CommunityWhatsappSection } from '../components/CommunityWhatsappSection';
import { ShareOutcome } from '../components/Header';
import { formatCurrencyBrl } from '../utils/validation';

interface HomePageProps {
  config: PortalConfig;
  utm: UtmAttribution;
  onNavigate: (page: PageId) => void;
  onShare: () => Promise<ShareOutcome>;
}

export const HomePage: React.FC<HomePageProps> = ({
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
    <div className="space-y-20 pb-20">
      {/* Cinematic Hero with Integrated Transparent Complete Logo */}
      <section className="relative overflow-hidden border-b border-[#D99B26]/20 bg-[#090E0B]">
        {/* Atmospheric Rainforest Backdrop (text-free, logo-free) */}
        <div className="relative min-h-[440px] sm:min-h-[500px] lg:min-h-[560px] flex items-center">
          <div className="absolute inset-0">
            <ResilientImage
              src={config.images.heroBanner}
              alt="Floresta ancestral sob névoa dourada ao entardecer"
              className="h-full w-full object-cover object-center"
              fallbackTitle="Força Ancestral"
            />
            {/* Measured cinematic scrims for contrast and seamless dark blend */}
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-b from-[#090E0B]/65 via-[#090E0B]/45 to-[#090E0B]"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(9,14,11,0.58)_0%,rgba(9,14,11,0.18)_60%,rgba(9,14,11,0.75)_100%)]"
            />
          </div>

          {/* Foreground Hero Composition */}
          <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 pt-12 pb-10 sm:py-16">
            <div className="flex flex-col items-center text-center space-y-6">
              {/* Complete Transparent Official Logo (zero box, zero white background) */}
              <BrandLockup
                src={config.images.logoVertical}
                variant="vertical"
                className="w-[230px] sm:w-[300px] lg:w-[340px] h-auto drop-shadow-[0_12px_32px_rgba(0,0,0,0.9)]"
              />

              <div className="space-y-3 max-w-2xl pt-1">
                <h1
                  className="font-display font-semibold tracking-tight text-[#F2ECE1] leading-[1.08] drop-shadow-[0_2px_16px_rgba(0,0,0,0.85)]"
                  style={{ fontSize: 'clamp(2rem, 4vw, 3.35rem)', textWrap: 'balance' }}
                >
                  {config.heroHeadline}
                </h1>
                <p className="text-base sm:text-lg text-[#F2ECE1]/92 leading-relaxed">
                  {config.heroSubheadline}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Manifesto, Primary Actions & Direct Social Access */}
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-2 pb-14 sm:pb-16 space-y-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
            <p className="lg:col-span-7 text-sm sm:text-base text-[#B4AA99] leading-relaxed max-w-2xl text-center lg:text-left mx-auto lg:mx-0">
              {config.heroManifesto}
            </p>

            <div className="lg:col-span-5 flex flex-col sm:flex-row items-stretch sm:items-center justify-center lg:justify-end gap-3">
              <button
                type="button"
                onClick={() => onNavigate('comunidade')}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#D99B26] px-6 py-3.5 text-sm font-semibold text-[#090E0B] hover:bg-[#E8B145] active:scale-[0.98] transition-all duration-150 min-h-[48px] whitespace-nowrap"
              >
                <span>Entrar na Comunidade</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#D99B26]/35 bg-[#121914] px-5 py-3.5 text-sm font-medium text-[#F2ECE1] hover:border-[#E8B145] transition-colors min-h-[48px] whitespace-nowrap"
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
                    <span>Compartilhar</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Direct Social Hub Strip (Instagram, WhatsApp, YouTube, TikTok) */}
          <div className="pt-8 border-t border-[#D99B26]/15 space-y-3">
            <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#B4AA99]">
              Canais oficiais do ecossistema
            </p>
            <SocialBar
              socialLinks={config.socialLinks}
              whatsappPhone={config.whatsappPhone}
              utm={utm}
            />
          </div>
        </div>
      </section>

      {/* Ecossistema Visual Cards (Consistent 4:3 Editorial Photography) */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2">
            <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#D99B26]">
              Navegue pelo universo
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#F2ECE1]">
              Pilares do Força Ancestral
            </h2>
          </div>
          <p className="text-sm text-[#B4AA99] max-w-md">
            Cada portal abaixo abre uma experiência completa dentro da nossa central oficial.
          </p>
        </div>

        {/* Balanced Editorial Bento Grid with Clean 4:3 Framing */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {config.homepageCards
            .filter((card) => card.isPublished)
            .map((card) => {
              const spanClass =
                card.gridSpan === 'wide'
                  ? 'lg:col-span-7'
                  : card.gridSpan === 'compact'
                    ? 'lg:col-span-5'
                    : 'lg:col-span-6';
              const isHorizontalSplit = card.gridSpan !== 'compact';
              const isEntrevistas = card.targetPage === 'entrevistas';
              const isCacau = card.targetPage === 'cacau-dance';

              return (
                <article
                  key={card.id}
                  className={`${spanClass} group rounded-2xl border border-[#D99B26]/25 bg-[#121914] overflow-hidden hover:border-[#E8B145]/60 transition-all duration-200 flex flex-col`}
                >
                  <button
                    type="button"
                    onClick={() => onNavigate(card.targetPage)}
                    className="text-left flex-1 flex flex-col focus:outline-none"
                  >
                    {isHorizontalSplit ? (
                      <div
                        className={`grid grid-cols-1 ${
                          card.gridSpan === 'wide' ? 'md:grid-cols-12' : 'sm:grid-cols-12'
                        } flex-1 items-stretch`}
                      >
                        <div
                          className={`${
                            card.gridSpan === 'wide'
                              ? 'md:col-span-6 aspect-[4/3] md:aspect-auto md:min-h-[300px]'
                              : 'sm:col-span-6 aspect-[4/3] sm:aspect-auto sm:min-h-[240px]'
                          } overflow-hidden bg-[#0B100D]`}
                        >
                          <ResilientImage
                            src={card.imageUrl}
                            alt={card.title}
                            className={`h-full w-full object-cover ${
                              isEntrevistas ? 'object-[50%_35%]' : 'object-center'
                            } transition-transform duration-300 group-hover:scale-[1.03]`}
                            fallbackTitle={card.title}
                          />
                        </div>
                        <div
                          className={`${
                            card.gridSpan === 'wide' ? 'md:col-span-6 p-6 sm:p-7' : 'sm:col-span-6 p-6'
                          } flex flex-col justify-between gap-4`}
                        >
                          <div className="space-y-2.5">
                            <div className="text-xs text-[#D99B26] font-medium">
                              {card.eyebrow}
                            </div>
                            <h3
                              className={`font-display ${
                                card.gridSpan === 'wide' ? 'text-xl sm:text-2xl' : 'text-xl'
                              } font-semibold text-[#F2ECE1] group-hover:text-[#E8B145] transition-colors`}
                            >
                              {card.title}
                            </h3>
                            <p className="text-sm text-[#B4AA99] leading-relaxed">
                              {card.description}
                            </p>
                            {isEntrevistas && (
                              <p className="text-xs text-[#F2ECE1]/85 tabular-nums pt-1">
                                Pacotes a partir de{' '}
                                {formatCurrencyBrl(config.packages[0]?.priceBrl ?? 297)}
                              </p>
                            )}
                          </div>
                          <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#E8B145]">
                            <span>{card.ctaLabel}</span>
                            <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-1" />
                          </div>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="aspect-[4/3] w-full overflow-hidden bg-[#1C1713]">
                          <ResilientImage
                            src={card.imageUrl}
                            alt={card.title}
                            className="h-full w-full object-cover object-[50%_42%] transition-transform duration-300 group-hover:scale-[1.03]"
                            fallbackTitle={card.title}
                          />
                        </div>
                        <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                          <div className="space-y-2">
                            <div className="flex items-center gap-2 text-xs text-[#D99B26] font-medium">
                              <span>
                                {isCacau ? config.cacauDance.statusLabel : card.eyebrow}
                              </span>
                              {isCacau && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span>Festas Conscientes</span>
                                </>
                              )}
                            </div>
                            <h3 className="font-display text-xl font-semibold text-[#F2ECE1] group-hover:text-[#E8B145] transition-colors">
                              {card.title}
                            </h3>
                            <p className="text-sm text-[#B4AA99] leading-relaxed">
                              {card.description}
                            </p>
                          </div>
                          <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#E8B145]">
                            <span>{card.ctaLabel}</span>
                            <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-1" />
                          </div>
                        </div>
                      </>
                    )}
                  </button>
                </article>
              );
            })}
        </div>
      </section>

      {/* Seção de Conteúdos e Vídeos */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="ancestral-divider" />
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pt-4">
          <div className="space-y-2">
            <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#D99B26]">
              Editorial & Audiovisual
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#F2ECE1]">
              Conteúdos e Vídeos
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('conteudos')}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#E8B145] hover:underline self-start sm:self-auto"
          >
            <span>Abrir central de conteúdos</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {config.contents.map((item) => (
            <article
              key={item.id}
              className="group rounded-2xl border border-[#D99B26]/20 bg-[#121914] overflow-hidden flex flex-col justify-between hover:border-[#D99B26]/50 transition-colors"
            >
              <button
                type="button"
                onClick={() => onNavigate('conteudos')}
                className="text-left flex-1 flex flex-col focus:outline-none"
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-[#0B100D]">
                  <ResilientImage
                    src={item.imagePath}
                    alt={item.title}
                    className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
                    fallbackTitle={item.title}
                  />
                </div>
                <div className="p-5 space-y-2.5 flex-1">
                  <div className="flex items-center gap-2 text-xs text-[#B4AA99]">
                    <span className="text-[#D99B26] font-medium">{item.format}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.youtubeUrl ? 'Vídeo disponível' : 'Acervo preparado'}</span>
                  </div>
                  <h3 className="font-display text-lg font-semibold text-[#F2ECE1] group-hover:text-[#E8B145] transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[#B4AA99] leading-relaxed">
                    {item.subtitle}
                  </p>
                </div>
                <div className="px-5 pb-5 pt-2 inline-flex items-center gap-2 text-xs font-semibold text-[#E8B145]">
                  <PlayCircle className="h-4 w-4" />
                  <span>Acessar editoria</span>
                </div>
              </button>
            </article>
          ))}
        </div>
      </section>

      {/* Comunidade Cultural no WhatsApp */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <CommunityWhatsappSection config={config} utm={utm} />
      </div>
    </div>
  );
};
