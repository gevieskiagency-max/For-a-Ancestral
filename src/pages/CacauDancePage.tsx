import React from 'react';
import { ArrowLeft, ArrowRight, Music, Sparkles, CalendarClock } from 'lucide-react';
import { PageId, PortalConfig } from '../types/portal';
import { ResilientImage } from '../components/ResilientImage';
import { sanitizeSafeUrl } from '../utils/validation';
import { OFFICIAL_LINKS } from '../config/officialLinks';

interface CacauDancePageProps {
  config: PortalConfig;
  onNavigate: (page: PageId) => void;
}

const EXPERIENCE_ELEMENTS = [
  {
    index: '01',
    title: 'Cacau Cerimonial na Abertura',
    text: 'Recepção sensorial com cacau puro para aquecer o corpo, abrir a presença e conectar os participantes antes da pista começar.',
  },
  {
    index: '02',
    title: 'Pista Consciente e Livre de Álcool',
    text: 'Ambiente seguro, sem julgamentos e sem excessos, convidando à expressão corporal autêntica do início ao fim da jornada.',
  },
  {
    index: '03',
    title: 'Curadoria Sonora em Arco Ritual',
    text: 'Sets desenhados em camadas progressivas que integram Downtempo, Afro House, Organic House, Ecstatic Dance e ritmos ancestrais.',
  },
];

export const CacauDancePage: React.FC<CacauDancePageProps> = ({
  config,
  onNavigate,
}) => {
  const { cacauDance } = config;
  const communityInviteUrl = sanitizeSafeUrl(
    config.whatsappCommunityInviteUrl || OFFICIAL_LINKS.whatsappCommunityInviteUrl,
  );

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-14">
      <div>
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="inline-flex items-center gap-2 text-xs font-medium text-[#B4AA99] hover:text-[#E8B145] transition-colors min-h-[40px]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Voltar à central</span>
        </button>
      </div>

      {/* Hero Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        <div className="lg:col-span-6 space-y-5">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold tracking-[0.2em] uppercase text-[#E8B145]">
            <CalendarClock className="h-4 w-4 text-[#D99B26]" />
            <span>{cacauDance.statusLabel}</span>
            <span aria-hidden="true">·</span>
            <span className="text-[#B4AA99]">{cacauDance.subheadline}</span>
          </div>

          <h1
            className="font-display font-semibold text-[#F2ECE1] leading-[1.08]"
            style={{ fontSize: 'clamp(2.25rem, 4vw, 3.5rem)', textWrap: 'balance' }}
          >
            {cacauDance.headline}
          </h1>

          <p className="text-base sm:text-lg text-[#F2ECE1]/90 leading-relaxed">
            {cacauDance.description}
          </p>

          <div className="pt-2 space-y-2">
            <p className="text-xs font-medium tracking-wider uppercase text-[#D99B26]">
              Paisagem sonora prevista
            </p>
            <p className="text-sm text-[#B4AA99]">
              {cacauDance.styles.join('  ·  ')}
            </p>
            {(cacauDance.location || cacauDance.eventDate) && (
              <p className="text-xs text-[#E8B145] pt-1">
                {cacauDance.location ? `${cacauDance.location}` : ''}
                {cacauDance.location && cacauDance.eventDate ? ' · ' : ''}
                {cacauDance.eventDate
                  ? new Date(cacauDance.eventDate).toLocaleDateString('pt-BR', {
                      day: '2-digit',
                      month: 'long',
                      year: 'numeric',
                    })
                  : ''}
              </p>
            )}
          </div>

          <div className="pt-2">
            <button
              type="button"
              onClick={() => onNavigate('comunidade')}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#D99B26] px-6 py-3.5 text-sm font-semibold text-[#090E0B] hover:bg-[#E8B145] transition-colors min-h-[48px]"
            >
              <Sparkles className="h-4 w-4" />
              <span>Acompanhar novidades na Comunidade</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="overflow-hidden rounded-2xl border border-[#D99B26]/30 bg-[#1C1713]">
            <div className="aspect-[4/3] w-full">
              <ResilientImage
                src={config.images.cacauDance}
                alt="Cacau Dance — Dança consciente ao entardecer na floresta com tigela cerimonial de cacau"
                className="h-full w-full object-cover object-[50%_45%]"
                fallbackTitle="Cacau Dance — Em Breve"
              />
            </div>
          </div>
        </div>
      </section>

      <div className="ancestral-divider" />

      {/* Pillars of Experience */}
      <section className="space-y-6">
        <div className="space-y-2">
          <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#D99B26]">
            Arquitetura da Experiência
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#F2ECE1]">
            O encontro entre o cacau, o corpo e o ritmo
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {EXPERIENCE_ELEMENTS.map((el) => (
            <div
              key={el.index}
              className="rounded-2xl border border-[#D99B26]/20 bg-[#121914] p-6 space-y-3"
            >
              <span className="font-mono text-xs text-[#D99B26] tabular-nums">
                {el.index}
              </span>
              <h3 className="font-display text-lg font-semibold text-[#F2ECE1]">
                {el.title}
              </h3>
              <p className="text-sm text-[#B4AA99] leading-relaxed">{el.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Community Anticipation Invitation (No form) */}
      <section className="rounded-2xl border border-[#D99B26]/30 bg-gradient-to-br from-[#151D17] via-[#101712] to-[#1C1713] p-6 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-3 max-w-2xl">
          <div className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.2em] uppercase text-[#D99B26]">
            <Music className="h-4 w-4" />
            <span>{cacauDance.statusLabel} · Primeiras Edições</span>
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#F2ECE1]">
            Receba o anúncio da primeira edição em primeira mão
          </h2>
          <p className="text-sm sm:text-base text-[#B4AA99] leading-relaxed">
            As datas, cidades e chamados iniciais serão comunicados primeiro dentro da nossa comunidade oficial no WhatsApp e nos nossos canais no Instagram e YouTube.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 shrink-0">
          {communityInviteUrl ? (
            <a
              href={communityInviteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#D99B26] px-6 py-3.5 text-sm font-semibold text-[#090E0B] hover:bg-[#E8B145] transition-colors min-h-[48px] whitespace-nowrap"
            >
              <span>Entrar na Comunidade</span>
              <ArrowRight className="h-4 w-4" />
            </a>
          ) : (
            <button
              type="button"
              onClick={() => onNavigate('comunidade')}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#D99B26] px-6 py-3.5 text-sm font-semibold text-[#090E0B] hover:bg-[#E8B145] transition-colors min-h-[48px] whitespace-nowrap"
            >
              <span>Conhecer a Comunidade</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </section>
    </div>
  );
};
