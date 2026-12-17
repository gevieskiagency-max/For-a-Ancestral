import React from 'react';
import { ArrowLeft, Check, Minus, MessageCircle, Video, Megaphone, Sparkles } from 'lucide-react';
import { InterviewPackage, PageId, PortalConfig, UtmAttribution } from '../types/portal';
import { ResilientImage } from '../components/ResilientImage';
import { formatCurrencyBrl } from '../utils/validation';
import {
  resolveInterviewWhatsAppUrl,
  WHATSAPP_MESSAGES,
} from '../config/officialLinks';
import { trackConversion } from '../utils/analytics';

interface EntrevistasPageProps {
  config: PortalConfig;
  utm: UtmAttribution;
  onNavigate: (page: PageId) => void;
}

const TARGET_AUDIENCES = [
  {
    index: '01',
    title: 'Terapeutas e Facilitadores',
    text: 'Construa confiança e profundidade antes mesmo do primeiro atendimento, apresentando sua abordagem com seriedade estética.',
  },
  {
    index: '02',
    title: 'Artistas, Músicos e Criadores',
    text: 'Transforme sua trajetória e obra em conversa cinematográfica e cortes estratégicos prontos para Reels, TikTok e YouTube.',
  },
  {
    index: '03',
    title: 'Empreendedores e Profissionais',
    text: 'Posicione sua marca pessoal com autoridade narrativa, clareza de oferta e presença audiovisual diferenciada.',
  },
  {
    index: '04',
    title: 'Estabelecimentos e Espaços',
    text: 'Mostre a atmosfera real do seu espaço terapêutico, café, estúdio ou casa cultural com apresentação dedicada e vídeo institucional.',
  },
];

const LEGACY_SEEDED_TEMPLATES = new Set([
  'Olá! Conheci o Força Ancestral através do portal oficial e tenho interesse no Pacote Essencial de entrevistas, no valor de R$ 297. Gostaria de saber mais sobre a contratação e disponibilidade.',
  'Olá! Conheci o Força Ancestral através do portal oficial e tenho interesse no Pacote Enterprise de entrevistas, no valor de R$ 597. Gostaria de saber mais sobre a contratação e disponibilidade.',
  'Olá! Conheci o Força Ancestral através do portal oficial e tenho interesse no Pacote Premium de entrevistas, no valor de R$ 997. Gostaria de saber mais sobre a contratação e disponibilidade.',
]);

function buildPackageMessage(pkg: InterviewPackage): string {
  const defaultPrice =
    pkg.id === 'essencial' ? 297 : pkg.id === 'enterprise' ? 597 : 997;
  const customTemplate = pkg.whatsappTemplate?.trim() || '';
  if (
    customTemplate &&
    !LEGACY_SEEDED_TEMPLATES.has(customTemplate) &&
    pkg.priceBrl === defaultPrice
  ) {
    return customTemplate;
  }
  if (pkg.priceBrl === defaultPrice) {
    return WHATSAPP_MESSAGES[pkg.id];
  }
  return `Olá! Vim através do site oficial do Força Ancestral e tenho interesse em contratar o Pacote ${pkg.name} de entrevistas, no valor de ${formatCurrencyBrl(
    pkg.priceBrl,
  )}. Gostaria de verificar a disponibilidade para agendamento.`;
}

export const EntrevistasPage: React.FC<EntrevistasPageProps> = ({
  config,
  utm,
  onNavigate,
}) => {
  const { packages } = config;
  const learnMoreTarget = resolveInterviewWhatsAppUrl(
    config,
    WHATSAPP_MESSAGES.saibaMaisEntrevistas,
  );

  const packageEventMap = {
    essencial: 'interesse_pacote_essencial',
    enterprise: 'interesse_pacote_enterprise',
    premium: 'interesse_pacote_premium',
  } as const;

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-16">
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

      {/* Commercial Hero Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        <div className="lg:col-span-6 space-y-5">
          <p className="text-xs font-medium tracking-[0.22em] uppercase text-[#D99B26]">
            Entrevistas · Branding · Publicidade · Cortes Audiovisuais
          </p>
          <h1
            className="font-display font-semibold text-[#F2ECE1] leading-[1.08]"
            style={{ fontSize: 'clamp(2rem, 3.8vw, 3.35rem)', textWrap: 'balance' }}
          >
            Autoridade, posicionamento e estética cinematográfica para a sua marca.
          </h1>
          <p className="text-base sm:text-lg text-[#F2ECE1]/90 leading-relaxed">
            Produzimos entrevistas audiovisuais em atmosfera acolhedora, cortes estratégicos para redes sociais e ações de divulgação multiplataforma dentro do ecossistema Força Ancestral.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <a
              href="#pacotes-entrevistas"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#D99B26] px-6 py-3.5 text-sm font-semibold text-[#090E0B] hover:bg-[#E8B145] transition-colors min-h-[48px]"
            >
              <span>Escolher pacote</span>
            </a>

            <a
              href={learnMoreTarget.url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() =>
                trackConversion(
                  'saiba_mais_entrevistas',
                  'Saiba Mais — Entrevistas',
                  utm,
                )
              }
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1E4D35] border border-[#328058] px-5 py-3.5 text-sm font-semibold text-[#FAF6EE] hover:bg-[#256042] hover:border-[#E8B145] transition-colors min-h-[48px]"
            >
              <MessageCircle className="h-4 w-4 text-[#25D366]" />
              <span>Saiba mais</span>
            </a>

            <a
              href="#comparativo-pacotes"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#D99B26]/35 px-5 py-3.5 text-sm font-medium text-[#F2ECE1] hover:border-[#E8B145] transition-colors min-h-[48px]"
            >
              <span>Comparar entregas</span>
            </a>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="overflow-hidden rounded-2xl border border-[#D99B26]/30 bg-[#0B100D]">
            <div className="aspect-[4/3] w-full">
              <ResilientImage
                src={config.images.entrevistas}
                alt="Estúdio de entrevistas em ambiente tropical com captação audiovisual profissional"
                className="h-full w-full object-cover object-[50%_35%]"
                fallbackTitle="Entrevistas | Branding & Publicidade"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Who it is for */}
      <section className="space-y-6">
        <div className="space-y-2">
          <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#D99B26]">
            Para quem é este posicionamento
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#F2ECE1]">
            Narrativa e presença comercial sob medida
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {TARGET_AUDIENCES.map((item) => (
            <div
              key={item.index}
              className="rounded-2xl border border-[#D99B26]/20 bg-[#121914] p-6 space-y-3"
            >
              <span className="font-mono text-xs text-[#D99B26] tabular-nums">
                {item.index}
              </span>
              <h3 className="font-display text-lg font-semibold text-[#F2ECE1]">
                {item.title}
              </h3>
              <p className="text-sm text-[#B4AA99] leading-relaxed">{item.text}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="ancestral-divider" />

      {/* Three Commercial Packages */}
      <section id="pacotes-entrevistas" className="space-y-8 scroll-mt-20">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#D99B26]">
            Investimento & Entregas
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#F2ECE1]">
            Pacotes de Entrevistas, Branding & Publicidade
          </h2>
          <p className="text-sm sm:text-base text-[#B4AA99]">
            Selecione o formato mais alinhado ao seu momento e inicie a contratação diretamente pelo WhatsApp.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
          {packages.map((pkg) => {
            const message = buildPackageMessage(pkg);
            const target = resolveInterviewWhatsAppUrl(config, message);
            const btnClass = `w-full inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-sm font-semibold transition-all duration-150 min-h-[48px] ${
              pkg.highlighted
                ? 'bg-[#D99B26] text-[#090E0B] hover:bg-[#E8B145]'
                : 'bg-[#1E4D35] text-[#FAF6EE] border border-[#328058] hover:bg-[#265F42] hover:border-[#E8B145]'
            }`;

            return (
              <article
                key={pkg.id}
                className={`rounded-2xl border p-6 sm:p-8 flex flex-col justify-between gap-6 transition-colors ${
                  pkg.highlighted
                    ? 'border-[#E8B145] bg-gradient-to-b from-[#1A241B] to-[#121914]'
                    : 'border-[#D99B26]/25 bg-[#121914]'
                }`}
              >
                <div className="space-y-5">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display text-xl font-semibold tracking-wider text-[#F2ECE1]">
                        {pkg.name}
                      </h3>
                      {pkg.highlighted && (
                        <span className="text-xs font-semibold tracking-wider uppercase text-[#E8B145]">
                          Mais procurado
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#B4AA99]">
                      Até {pkg.durationMinutes} min · {pkg.cutsCount} cortes profissionais
                    </p>
                  </div>

                  <div className="border-y border-[#D99B26]/20 py-4">
                    <div className="flex items-baseline gap-2">
                      <span className="font-display text-3xl sm:text-4xl font-semibold text-[#E8B145] tabular-nums">
                        {formatCurrencyBrl(pkg.priceBrl)}
                      </span>
                      <span className="text-xs text-[#B4AA99]">investimento único</span>
                    </div>
                  </div>

                  <p className="text-sm text-[#B4AA99] leading-relaxed">
                    {pkg.summary}
                  </p>

                  <ul className="space-y-3 pt-1">
                    {pkg.features.map((feat, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-sm text-[#F2ECE1]">
                        <Check className="h-4 w-4 text-[#D99B26] shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <a
                  href={target.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    trackConversion(
                      packageEventMap[pkg.id],
                      `Pacote ${pkg.name} (${formatCurrencyBrl(pkg.priceBrl)})`,
                      utm,
                      { package_id: pkg.id, price_brl: pkg.priceBrl },
                    )
                  }
                  className={btnClass}
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Contratar {pkg.name} via WhatsApp</span>
                </a>
              </article>
            );
          })}
        </div>
      </section>

      {/* Comparative Table */}
      <section id="comparativo-pacotes" className="space-y-6 scroll-mt-20">
        <div className="space-y-2">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#F2ECE1]">
            Tabela comparativa de entregas
          </h2>
          <p className="text-sm text-[#B4AA99]">
            Visualize lado a lado o escopo incluído em cada modalidade.
          </p>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-[#D99B26]/25 bg-[#121914]">
          <table className="w-full min-w-[640px] text-left border-collapse">
            <thead>
              <tr className="border-b border-[#D99B26]/20 bg-[#0D130F]">
                <th className="py-4 px-5 text-xs font-semibold uppercase tracking-wider text-[#B4AA99]">
                  Recurso / Entrega
                </th>
                {packages.map((pkg) => (
                  <th
                    key={pkg.id}
                    className="py-4 px-5 text-sm font-display font-semibold text-[#F2ECE1] tabular-nums"
                  >
                    <div>{pkg.name}</div>
                    <div className="text-xs font-sans font-semibold text-[#E8B145] mt-0.5">
                      {formatCurrencyBrl(pkg.priceBrl)}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D99B26]/15 text-sm">
              <tr>
                <td className="py-4 px-5 text-[#F2ECE1]">Duração da entrevista audiovisual</td>
                {packages.map((pkg) => (
                  <td key={pkg.id} className="py-4 px-5 font-mono text-[#F2ECE1] tabular-nums">
                    Até {pkg.durationMinutes} min
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-4 px-5 text-[#F2ECE1]">Cortes profissionais para redes sociais</td>
                {packages.map((pkg) => (
                  <td key={pkg.id} className="py-4 px-5 font-mono text-[#F2ECE1] tabular-nums">
                    {pkg.cutsCount} cortes
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-4 px-5 text-[#F2ECE1]">Apresentação do estabelecimento / projeto</td>
                {packages.map((pkg) => (
                  <td key={pkg.id} className="py-4 px-5">
                    {pkg.includesEstablishmentShowcase ? (
                      <span className="inline-flex items-center gap-1.5 text-[#E8B145] font-medium">
                        <Check className="h-4 w-4" /> Incluído
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-[#B4AA99]/60">
                        <Minus className="h-4 w-4" /> Não incluso
                      </span>
                    )}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-4 px-5 text-[#F2ECE1]">Vídeo institucional exclusivo</td>
                {packages.map((pkg) => (
                  <td key={pkg.id} className="py-4 px-5">
                    {pkg.includesInstitutionalVideo ? (
                      <span className="inline-flex items-center gap-1.5 text-[#E8B145] font-medium">
                        <Check className="h-4 w-4" /> Incluído
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-[#B4AA99]/60">
                        <Minus className="h-4 w-4" /> Não incluso
                      </span>
                    )}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-4 px-5 text-[#F2ECE1]">Identidade visual personalizada</td>
                {packages.map((pkg) => (
                  <td key={pkg.id} className="py-4 px-5">
                    {pkg.includesCustomIdentity ? (
                      <span className="inline-flex items-center gap-1.5 text-[#E8B145] font-medium">
                        <Check className="h-4 w-4" /> Incluído
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-[#B4AA99]/60">
                        <Minus className="h-4 w-4" /> Não incluso
                      </span>
                    )}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-4 px-5 text-[#F2ECE1]">Escopo de divulgação</td>
                {packages.map((pkg) => (
                  <td key={pkg.id} className="py-4 px-5 text-[#B4AA99]">
                    {pkg.distributionLevel}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Editorial Method Summary */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="rounded-2xl border border-[#D99B26]/20 bg-[#101712] p-6 space-y-2.5">
          <Video className="h-5 w-5 text-[#D99B26]" />
          <h3 className="font-display text-lg font-semibold text-[#F2ECE1]">
            Captação e direção de cena
          </h3>
          <p className="text-sm text-[#B4AA99] leading-relaxed">
            Condução de entrevista estruturada para extrair suas melhores histórias sem parecer um roteiro engessado.
          </p>
        </div>
        <div className="rounded-2xl border border-[#D99B26]/20 bg-[#101712] p-6 space-y-2.5">
          <Sparkles className="h-5 w-5 text-[#D99B26]" />
          <h3 className="font-display text-lg font-semibold text-[#F2ECE1]">
            Cortes orientados à retenção
          </h3>
          <p className="text-sm text-[#B4AA99] leading-relaxed">
            Edição vertical com ritmo, legendagem legível e estética alinhada ao universo visual da sua marca.
          </p>
        </div>
        <div className="rounded-2xl border border-[#D99B26]/20 bg-[#101712] p-6 space-y-2.5">
          <Megaphone className="h-5 w-5 text-[#D99B26]" />
          <h3 className="font-display text-lg font-semibold text-[#F2ECE1]">
            Distribuição e posicionamento
          </h3>
          <p className="text-sm text-[#B4AA99] leading-relaxed">
            Inserção coordenada nos canais do Força Ancestral para ampliar alcance qualificado e conexão comercial.
          </p>
        </div>
      </section>
    </div>
  );
};
