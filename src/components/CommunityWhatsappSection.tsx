import React, { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { PortalConfig, UtmAttribution } from '../types/portal';
import { ResilientImage } from './ResilientImage';
import { BrandLockup } from './BrandLockup';
import { trackConversion } from '../utils/analytics';
import { sanitizeSafeUrl } from '../utils/validation';
import { OFFICIAL_LINKS } from '../config/officialLinks';

interface CommunityWhatsappSectionProps {
  config: PortalConfig;
  utm: UtmAttribution;
  headingAs?: 'h1' | 'h2';
}

const WhatsAppOfficialIcon: React.FC<{ className?: string }> = ({
  className = 'h-5 w-5',
}) => (
  <svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true" className={className}>
    <path d="M16.004 2.667C8.64 2.667 2.667 8.64 2.667 16.004c0 2.353.615 4.65 1.784 6.674L2.55 29.62l7.12-1.867a13.28 13.28 0 0 0 6.334 1.608h.006c7.363 0 13.336-5.974 13.336-13.338 0-3.562-1.387-6.912-3.907-9.431a13.25 13.25 0 0 0-9.435-3.925Zm7.772 18.967c-.327.92-1.908 1.758-2.64 1.866-.676.1-1.53.142-2.468-.156-.569-.181-1.3-.422-2.238-.827-3.937-1.7-6.508-5.671-6.705-5.934-.196-.263-1.6-2.129-1.6-4.06 0-1.932 1.012-2.882 1.371-3.274.36-.393.784-.491 1.045-.491.262 0 .523.002.752.014.242.012.565-.092.884.674.327.785 1.113 2.716 1.211 2.912.098.197.163.426.033.688-.131.262-.196.426-.392.655-.196.229-.413.511-.589.687-.196.196-.401.409-.172.801.229.393 1.018 1.681 2.187 2.723 1.503 1.341 2.771 1.757 3.164 1.953.392.196.621.164.85-.098.229-.262.981-1.145 1.243-1.538.262-.393.523-.328.883-.197.36.131 2.288 1.079 2.681 1.275.392.197.654.295.752.459.098.163.098.949-.229 1.869Z" />
  </svg>
);

export const CommunityWhatsappSection: React.FC<CommunityWhatsappSectionProps> = ({
  config,
  utm,
  headingAs = 'h2',
}) => {
  const [showPendingNotice, setShowPendingNotice] = useState(false);

  const inviteUrl = sanitizeSafeUrl(
    config.whatsappCommunityInviteUrl || OFFICIAL_LINKS.whatsappCommunityInviteUrl,
  );
  const HeadingTag = headingAs;

  return (
    <section
      aria-labelledby="community-whatsapp-heading"
      className="relative overflow-hidden rounded-2xl border border-[#D99B26]/30 bg-gradient-to-br from-[#0F1812] via-[#0B120D] to-[#17130E] shadow-2xl"
    >
      {/* Atmospheric subtle nature backdrop layer */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-20">
        <ResilientImage
          src={config.images.essencia}
          alt=""
          className="h-full w-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#090E0B] via-[#090E0B]/88 to-[#090E0B]/70" />
      </div>

      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch p-6 sm:p-10 lg:p-12">
        {/* Left Narrative Column */}
        <div className="lg:col-span-6 flex flex-col justify-between gap-7">
          <div className="space-y-5">
            <div className="flex items-center gap-3.5">
              <BrandLockup
                src={config.images.symbol}
                variant="symbol"
                className="h-7 w-auto"
              />
              <span className="text-xs font-medium tracking-[0.22em] uppercase text-[#D99B26]">
                Grupo Cultural Oficial
              </span>
            </div>

            <HeadingTag
              id="community-whatsapp-heading"
              className="font-display font-semibold tracking-tight text-[#F2ECE1] leading-[1.12]"
              style={{ fontSize: 'clamp(1.75rem, 3.2vw, 2.75rem)', textWrap: 'balance' }}
            >
              FAÇA PARTE DA NOSSA COMUNIDADE
            </HeadingTag>

            <p className="text-sm sm:text-base text-[#F2ECE1]/88 leading-relaxed max-w-xl">
              Conecte-se com pessoas que compartilham interesses em ancestralidade, cultura, música e experiências conscientes. Acompanhe nossas novidades, entrevistas, conteúdos culturais e próximas edições do Cacau Dance.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-[#D99B26]/20">
              <div className="space-y-1">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#E8B145]">
                  Pertencimento
                </p>
                <p className="text-xs text-[#B4AA99] leading-relaxed">
                  Troca viva com quem caminha na mesma sintonia.
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#E8B145]">
                  Curiosidade
                </p>
                <p className="text-xs text-[#B4AA99] leading-relaxed">
                  Entrevistas, bastidores e saberes da floresta.
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#E8B145]">
                  Antecipação
                </p>
                <p className="text-xs text-[#B4AA99] leading-relaxed">
                  Primeiras chamadas para o Cacau Dance.
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-3 pt-1">
            {inviteUrl ? (
              <a
                href={inviteUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackConversion(
                    'comunidade_whatsapp_click',
                    'Botão Comunidade Cultural WhatsApp',
                    utm,
                  )
                }
                className="group inline-flex w-full sm:w-auto items-center justify-center gap-3 rounded-xl bg-[#1E4D35] border border-[#328058] px-6 py-4 text-sm font-semibold tracking-wide text-[#FAF6EE] shadow-lg shadow-black/30 hover:bg-[#256042] hover:border-[#E8B145] active:scale-[0.98] transition-all duration-200 min-h-[52px]"
              >
                <WhatsAppOfficialIcon className="h-5 w-5 text-[#25D366] shrink-0 transition-transform duration-200 group-hover:scale-110" />
                <span>ENTRAR NA COMUNIDADE DO WHATSAPP</span>
                <ArrowUpRight className="h-4 w-4 text-[#E8B145] shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => setShowPendingNotice((prev) => !prev)}
                  className="group inline-flex w-full sm:w-auto items-center justify-center gap-3 rounded-xl bg-[#1E4D35] border border-[#328058] px-6 py-4 text-sm font-semibold tracking-wide text-[#FAF6EE] shadow-lg shadow-black/30 hover:bg-[#256042] hover:border-[#E8B145] active:scale-[0.98] transition-all duration-200 min-h-[52px]"
                >
                  <WhatsAppOfficialIcon className="h-5 w-5 text-[#25D366] shrink-0" />
                  <span>ENTRAR NA COMUNIDADE DO WHATSAPP</span>
                </button>
                {showPendingNotice && (
                  <p className="text-xs text-[#B4AA99] leading-relaxed max-w-xl">
                    O grupo oficial da comunidade no WhatsApp está sendo preparado para abertura em breve. Acompanhe nossas novidades pelo Instagram e YouTube.
                  </p>
                )}
              </>
            )}
          </div>
        </div>

        {/* Right Cinematic Visual Composition */}
        <div className="lg:col-span-6 flex items-stretch">
          <div className="relative w-full overflow-hidden rounded-2xl border border-[#D99B26]/30 bg-[#090E0B] group min-h-[280px] sm:min-h-[340px]">
            <div className="h-full w-full aspect-[4/3] lg:aspect-auto">
              <ResilientImage
                src={config.images.cacauDance}
                alt="Conexão humana consciente ao entardecer em meio à natureza"
                className="h-full w-full object-cover object-[50%_42%] transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                fallbackTitle="Comunidade Força Ancestral"
              />
            </div>

            <div className="hidden sm:block absolute top-4 right-4 w-32 aspect-[4/3] overflow-hidden rounded-xl border border-[#D99B26]/40 shadow-xl bg-[#0F1812]">
              <ResilientImage
                src={config.images.essencia}
                alt="Floresta ancestral sob luz dourada"
                className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
              />
            </div>

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#090E0B]/92 via-[#090E0B]/25 to-transparent"
            />

            <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6 flex items-end justify-between gap-4">
              <BrandLockup
                src={config.images.logoHorizontal}
                variant="horizontal"
                className="h-10 sm:h-12 w-auto drop-shadow-[0_6px_18px_rgba(0,0,0,0.9)]"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
