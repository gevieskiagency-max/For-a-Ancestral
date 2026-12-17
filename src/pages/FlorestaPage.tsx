import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen } from 'lucide-react';
import { PageId, PortalConfig } from '../types/portal';
import { ResilientImage } from '../components/ResilientImage';

interface FlorestaPageProps {
  config: PortalConfig;
  onNavigate: (page: PageId) => void;
}

interface CulturalTopic {
  id: string;
  name: string;
  originNote: string;
  summary: string;
  editorialText: string[];
}

const CULTURAL_TOPICS: CulturalTopic[] = [
  {
    id: 'rape',
    name: 'Rapé',
    originNote: 'Tradição Amazônica · Saberes dos Povos da Floresta',
    summary:
      'Preparo tradicional à base de tabaco e cinzas de árvores sagradas, presente em ritos de silêncio, foco e rezo.',
    editorialText: [
      'Nas diversas etnias amazônicas, o rapé ocupa lugar central na vida comunitária, nas rodas de conversa noturnas e nos momentos de concentração e alinhamento.',
      'Sua preparação artesanal envolve conhecimento botânico profundo sobre a combinação entre folhas secas e cinzas vegetais específicas de cada povo e território.',
      'No olhar editorial do Força Ancestral, valorizamos a procedência ética, a escuta dos guardiões originários e o respeito ao contexto cultural de origem.',
    ],
  },
  {
    id: 'sananga',
    name: 'Sananga',
    originNote: 'Etnobotânica · Tradição Ocular & Caça Tradicional',
    summary:
      'Extrato tradicional extraído de raízes da mata, historicamente utilizado por povos indígenas para clareza e atenção.',
    editorialText: [
      'Conhecida entre povos como os Kaxinawá (Huni Kuin) e Yawanawá, a sananga integra práticas tradicionais associadas à atenção plena e à percepção apurada na floresta.',
      'Sua transmissão ocorre dentro de linhagens que compreendem o tempo de colheita, o preparo cuidadoso e o sentido ritual do uso.',
    ],
  },
  {
    id: 'tabaco',
    name: 'Tabaco Sagrado',
    originNote: 'Planta Mestra · Tradições das Américas',
    summary:
      'Reconhecido em múltiplas culturas indígenas das Américas como elemento de oração, oferenda e abertura de caminhos.',
    editorialText: [
      'Muito distante do consumo industrializado moderno, o tabaco tradicional (Nicotiana rustica / mapacho) é considerado em diversas cosmovisões uma planta de respeito, proteção e rezo.',
      'Em rodas tradicionais, a fumaça simboliza a ponte entre a palavra humana, os ancestrais e o grande mistério da natureza.',
    ],
  },
  {
    id: 'cacau',
    name: 'Cacau',
    originNote: 'Mesoamérica & Amazônia · Alimento dos Deuses',
    summary:
      'Fruto nativo das Américas celebrado há milênios em cerimônias de união comunitária, celebração e abertura do coração.',
    editorialText: [
      'Para maias, astecas e povos amazônicos, o cacau puro sempre foi muito mais do que alimento: serviu como símbolo de vitalidade, celebração coletiva e conexão afetiva.',
      'É essa raiz histórica que inspira o espírito do Cacau Dance — reunindo pessoas em torno do cacau cerimonial, da música orgânica e da presença consciente.',
    ],
  },
  {
    id: 'coca',
    name: 'Folha Sagrada (Coca)',
    originNote: 'Cultura Andina · Memória Milenar dos Andes',
    summary:
      'Folha ancestral das cordilheiras andinas usada tradicionalmente em mastigação, infusões e oferendas à Pachamama.',
    editorialText: [
      'Nos Andes, a folha de coca íntegra é patrimônio cultural vivo há milênios, associada à caminhada em altitude, à resistência física, à partilha comunitária e ao agradecimento à terra.',
      'Distinguir o saber tradicional íntegro dos processos industriais modernos é parte essencial de uma leitura cultural justa e informada.',
    ],
  },
];

export const FlorestaPage: React.FC<FlorestaPageProps> = ({ config, onNavigate }) => {
  const [selectedId, setSelectedId] = useState<string>(CULTURAL_TOPICS[0].id);
  const activeTopic =
    CULTURAL_TOPICS.find((t) => t.id === selectedId) || CULTURAL_TOPICS[0];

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

      {/* Editorial Lead Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        <div className="lg:col-span-6 space-y-5">
          <p className="text-xs font-medium tracking-[0.22em] uppercase text-[#D99B26]">
            Editorial · Saberes & Tradições
          </p>
          <h1
            className="font-display font-semibold text-[#F2ECE1] leading-[1.1]"
            style={{ fontSize: 'clamp(2rem, 3.8vw, 3.25rem)', textWrap: 'balance' }}
          >
            Cultura da Floresta
          </h1>
          <p className="text-base sm:text-lg text-[#F2ECE1]/90 leading-relaxed">
            Ancestralidade, natureza, memória viva e o respeito profundo pelas tradições que antecedem o mundo moderno.
          </p>
          <p className="text-sm sm:text-base text-[#B4AA99] leading-relaxed">
            Esta editoria documenta, contextualiza e honra saberes botânicos e expressões culturais tradicionais com abordagem educativa, histórica e antropológica.
          </p>
        </div>

        <div className="lg:col-span-6">
          <div className="overflow-hidden rounded-2xl border border-[#D99B26]/30 bg-[#0F1812]">
            <div className="aspect-[4/3] w-full">
              <ResilientImage
                src={config.images.floresta}
                alt="Cultura da Floresta — patrimônio cultural, tecelagem e frutos ancestrais em meio à mata"
                className="h-full w-full object-cover object-center"
                fallbackTitle="Cultura da Floresta"
              />
            </div>
          </div>
          <p className="mt-2.5 text-xs text-[#B4AA99] italic">
            Natureza, memória viva e patrimônio cultural da floresta.
          </p>
        </div>
      </section>

      <div className="ancestral-divider" />

      {/* Interactive Editorial Explorer */}
      <section className="space-y-6">
        <div className="space-y-2">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#F2ECE1]">
            Caderno de Tradições
          </h2>
          <p className="text-sm text-[#B4AA99]">
            Selecione um tema para ler a contextualização cultural e histórica.
          </p>
        </div>

        {/* Interactive Filter Tabs */}
        <div
          className="flex flex-wrap gap-2"
          role="tablist"
          aria-label="Temas da Cultura da Floresta"
        >
          {CULTURAL_TOPICS.map((topic) => {
            const active = topic.id === activeTopic.id;
            return (
              <button
                key={topic.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedId(topic.id)}
                className={`rounded-lg px-4 py-2.5 text-sm font-medium transition-colors min-h-[44px] whitespace-nowrap ${
                  active
                    ? 'bg-[#D99B26] text-[#090E0B] font-semibold'
                    : 'border border-[#D99B26]/25 bg-[#121914] text-[#F2ECE1] hover:border-[#E8B145]'
                }`}
              >
                {topic.name}
              </button>
            );
          })}
        </div>

        {/* Active Topic Reading Panel */}
        <article className="rounded-2xl border border-[#D99B26]/25 bg-[#121914] p-6 sm:p-10 space-y-5">
          <div className="space-y-2 border-b border-[#D99B26]/15 pb-5">
            <p className="text-xs font-medium tracking-wider uppercase text-[#D99B26]">
              {activeTopic.originNote}
            </p>
            <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#F2ECE1]">
              {activeTopic.name}
            </h3>
            <p className="text-base text-[#F2ECE1]/90 leading-relaxed max-w-2xl">
              {activeTopic.summary}
            </p>
          </div>

          <div className="space-y-4 text-sm sm:text-base text-[#B4AA99] leading-relaxed max-w-prose">
            {activeTopic.editorialText.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </div>

          <div className="pt-4 border-t border-[#D99B26]/15 flex items-start gap-2.5 text-xs text-[#B4AA99]/85">
            <BookOpen className="h-4 w-4 text-[#D99B26] shrink-0 mt-0.5" />
            <p>
              Nota editorial: conteúdo de caráter estritamente cultural, informativo e histórico. Não constitui recomendação médica, terapêutica ou comercialização de substâncias.
            </p>
          </div>
        </article>
      </section>

      {/* Conversion Strip */}
      <section className="rounded-2xl border border-[#D99B26]/25 bg-[#101712] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h3 className="font-display text-xl font-semibold text-[#F2ECE1]">
            Acompanhe novas publicações e documentários
          </h3>
          <p className="text-sm text-[#B4AA99]">
            Acesse nossa central de conteúdos ou entre na comunidade para receber os próximos cadernos.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => onNavigate('conteudos')}
            className="inline-flex items-center gap-2 rounded-xl border border-[#D99B26]/35 px-5 py-3 text-sm font-medium text-[#F2ECE1] hover:border-[#E8B145] min-h-[44px]"
          >
            <span>Ver Conteúdos</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('comunidade')}
            className="inline-flex items-center gap-2 rounded-xl bg-[#D99B26] px-5 py-3 text-sm font-semibold text-[#090E0B] hover:bg-[#E8B145] min-h-[44px]"
          >
            <span>Participar</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </section>
    </div>
  );
};
