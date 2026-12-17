import React from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { PageId, PortalConfig } from '../types/portal';
import { ResilientImage } from '../components/ResilientImage';

interface EssenciaPageProps {
  config: PortalConfig;
  onNavigate: (page: PageId) => void;
}

const PILLARS = [
  {
    index: '01',
    title: 'Origem',
    description:
      'Honramos a memória da terra, a sabedoria dos povos originários, o ritmo da natureza e a verdade que precede o ruído digital. Nada se sustenta no alto sem raízes profundas.',
  },
  {
    index: '02',
    title: 'Conexão',
    description:
      'Criamos pontes legítimas entre pessoas, terapeutas, artistas, marcas conscientes e públicos que buscam sentido real por meio da cultura, da música e do audiovisual.',
  },
  {
    index: '03',
    title: 'Expansão',
    description:
      'Traduzimos essência em presença contemporânea: estética cinematográfica, posicionamento estratégico e experiências presenciais capazes de prosperar com integridade.',
  },
];

const VALUES = [
  {
    label: 'Autenticidade sem artifícios',
    text: 'Comunicação clara, estética própria e compromisso com aquilo que realmente existe e transforma.',
  },
  {
    label: 'Respeito cultural e simbólico',
    text: 'Aproximação responsável dos saberes tradicionais e da cultura da floresta, sem banalização.',
  },
  {
    label: 'Excelência estética e narrativa',
    text: 'Cada entrevista, evento ou conteúdo carrega direção visual refinada e respeito à audiência.',
  },
  {
    label: 'Prosperidade com propósito',
    text: 'Unimos expressão espiritual e cultural à viabilidade comercial ética para projetos e parceiros.',
  },
];

export const EssenciaPage: React.FC<EssenciaPageProps> = ({ config, onNavigate }) => {
  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-16">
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

      {/* Institutional Header */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        <div className="lg:col-span-6 space-y-5">
          <p className="font-display text-xs tracking-[0.24em] text-[#D99B26]">
            NOSSA ESSÊNCIA · {config.slogan}
          </p>
          <h1
            className="font-display font-semibold text-[#F2ECE1] leading-[1.1]"
            style={{ fontSize: 'clamp(2rem, 3.8vw, 3.25rem)', textWrap: 'balance' }}
          >
            Um portal nascido para unir raiz ancestral e linguagem contemporânea.
          </h1>
          <p className="text-base sm:text-lg text-[#B4AA99] leading-relaxed max-w-2xl">
            O Força Ancestral não é apenas um canal de conteúdo ou uma página de links: é uma casa digital construída para dar contorno, voz e escala a movimentos, saberes e projetos com alma.
          </p>
        </div>

        <div className="lg:col-span-6">
          <div className="overflow-hidden rounded-2xl border border-[#D99B26]/25 bg-[#0F1812]">
            <div className="aspect-[4/3] w-full">
              <ResilientImage
                src={config.images.essencia}
                alt="Floresta ancestral iluminada por raios dourados e rio sereno"
                className="h-full w-full object-cover object-center"
                fallbackTitle="Nossa Essência"
              />
            </div>
          </div>
        </div>
      </section>

      <div className="ancestral-divider" />

      {/* Manifesto Reading Column */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-4 space-y-3">
          <h2 className="font-display text-2xl font-semibold text-[#F2ECE1]">
            Manifesto
          </h2>
          <p className="text-sm text-[#B4AA99] leading-relaxed">
            Por que existimos e para onde caminhamos como movimento cultural, editorial e de experiências.
          </p>
        </div>

        <div className="lg:col-span-8 space-y-6 text-base text-[#F2ECE1]/90 leading-[1.8] max-w-prose">
          <p className="first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:font-display first-letter:text-5xl first-letter:font-semibold first-letter:text-[#D99B26]">
            Vivemos um tempo de excesso de informação e escassez de presença. Entre feeds acelerados e discursos descartáveis, cresce em silêncio um chamado por aquilo que é verdadeiro, orgânico e profundamente humano.
          </p>
          <p>
            O Força Ancestral nasce desse reencontro. Olhamos para a sabedoria da floresta, para a força do som que desperta o corpo, para as histórias que merecem ser ouvidas sem pressa e para a estética que honra quem cria com propósito.
          </p>
          <blockquote className="py-5 border-y border-[#D99B26]/30 font-display text-xl sm:text-2xl text-[#E8B145] leading-snug">
            “Quando a origem é respeitada e a conexão é verdadeira, a expansão acontece como consequência natural.”
          </blockquote>
          <p>
            Construímos este portal como ponto de convergência: aqui se encontram leitores em busca de profundidade, participantes de futuras vivências musicais conscientes, marcas alinhadas e profissionais prontos para posicionar sua mensagem com autoridade.
          </p>
        </div>
      </section>

      {/* Propósito & Visão */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-[#D99B26]/25 bg-[#121914] p-7 space-y-3">
          <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#D99B26]">
            Propósito
          </p>
          <h3 className="font-display text-xl font-semibold text-[#F2ECE1]">
            Reconectar pessoas à sua própria essência por meio da cultura, da arte e da palavra.
          </h3>
          <p className="text-sm text-[#B4AA99] leading-relaxed">
            Gerar espaços digitais e presenciais onde conhecimento ancestral, expressão artística e negócios conscientes coexistam com integridade.
          </p>
        </div>

        <div className="rounded-2xl border border-[#D99B26]/25 bg-[#121914] p-7 space-y-3">
          <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#D99B26]">
            Visão
          </p>
          <h3 className="font-display text-xl font-semibold text-[#F2ECE1]">
            Consolidar uma rede referência em cultura consciente, mídia autoral e experiências transformadoras.
          </h3>
          <p className="text-sm text-[#B4AA99] leading-relaxed">
            Expandir um ecossistema sustentável que impulsione criadores, terapeutas, projetos culturais e encontros presenciais em todo o Brasil.
          </p>
        </div>
      </section>

      {/* Três Pilares: Origem, Conexão, Expansão */}
      <section className="space-y-6">
        <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#F2ECE1]">
          Os três pilares da marca
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {PILLARS.map((pillar) => (
            <div
              key={pillar.index}
              className="rounded-2xl border border-[#D99B26]/20 bg-[#121914] p-6 space-y-3"
            >
              <span className="font-mono text-xs text-[#D99B26] tabular-nums">
                {pillar.index}
              </span>
              <h3 className="font-display text-xl font-semibold text-[#F2ECE1]">
                {pillar.title}
              </h3>
              <p className="text-sm text-[#B4AA99] leading-relaxed">
                {pillar.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Valores */}
      <section className="rounded-2xl border border-[#D99B26]/20 bg-[#101712] p-6 sm:p-8 space-y-6">
        <h2 className="font-display text-2xl font-semibold text-[#F2ECE1]">
          Valores que nos guiam
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {VALUES.map((val) => (
            <div key={val.label} className="space-y-1.5 border-t border-[#D99B26]/15 pt-4">
              <h3 className="text-base font-semibold text-[#E8B145]">{val.label}</h3>
              <p className="text-sm text-[#B4AA99] leading-relaxed">{val.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Next Step */}
      <section className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-t border-[#D99B26]/20 pt-8">
        <div>
          <h3 className="font-display text-lg font-semibold text-[#F2ECE1]">
            Continue explorando o portal
          </h3>
          <p className="text-sm text-[#B4AA99]">
            Conheça a editoria Cultura da Floresta ou participe da nossa Comunidade.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => onNavigate('floresta')}
            className="inline-flex items-center gap-2 rounded-xl border border-[#D99B26]/35 px-5 py-3 text-sm font-medium text-[#F2ECE1] hover:border-[#E8B145] transition-colors min-h-[44px]"
          >
            <span>Cultura da Floresta</span>
            <ArrowRight className="h-4 w-4 text-[#D99B26]" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate('comunidade')}
            className="inline-flex items-center gap-2 rounded-xl bg-[#D99B26] px-5 py-3 text-sm font-semibold text-[#090E0B] hover:bg-[#E8B145] transition-colors min-h-[44px]"
          >
            <span>Entrar na Comunidade</span>
          </button>
        </div>
      </section>
    </div>
  );
};
