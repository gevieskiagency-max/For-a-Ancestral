import React, { useState } from 'react';
import { ArrowLeft, PlayCircle, BookOpen, ExternalLink, X, Film } from 'lucide-react';
import { ContentSlot, PageId, PortalConfig, VideoRecord } from '../types/portal';
import { ResilientImage } from '../components/ResilientImage';
import { extractYouTubeEmbedUrl, sanitizeSafeUrl } from '../utils/validation';

interface ConteudosPageProps {
  config: PortalConfig;
  onNavigate: (page: PageId) => void;
}

type CategoryFilter = 'todos' | 'entrevistas' | 'floresta' | 'bastidores';

const FILTERS: { id: CategoryFilter; label: string }[] = [
  { id: 'todos', label: 'Todos' },
  { id: 'entrevistas', label: 'Entrevistas' },
  { id: 'floresta', label: 'Cultura da Floresta' },
  { id: 'bastidores', label: 'Bastidores & Eventos' },
];

export const ConteudosPage: React.FC<ConteudosPageProps> = ({ config, onNavigate }) => {
  const [filter, setFilter] = useState<CategoryFilter>('todos');
  const [activeContent, setActiveContent] = useState<ContentSlot | null>(null);
  const [activeVideo, setActiveVideo] = useState<VideoRecord | null>(null);

  const filteredContents =
    filter === 'todos'
      ? config.contents
      : config.contents.filter((c) => c.category === filter);

  const filteredVideos = (
    filter === 'todos'
      ? config.videos
      : config.videos.filter((v) => v.category === filter)
  ).filter((v) => v.status === 'published');

  const activeYoutubeEmbed = activeContent
    ? extractYouTubeEmbedUrl(activeContent.youtubeUrl)
    : activeVideo
      ? extractYouTubeEmbedUrl(activeVideo.youtubeUrl)
      : null;

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-12">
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

      {/* Header & Filters */}
      <section className="space-y-6">
        <div className="max-w-3xl space-y-3">
          <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#D99B26]">
            Central Editorial · YouTube · Artigos · Cortes
          </p>
          <h1
            className="font-display font-semibold text-[#F2ECE1] leading-[1.1]"
            style={{ fontSize: 'clamp(2rem, 3.8vw, 3.25rem)', textWrap: 'balance' }}
          >
            Conteúdos Força Ancestral
          </h1>
          <p className="text-base text-[#B4AA99] leading-relaxed">
            Acervo vivo de entrevistas audiovisuais no YouTube, artigos culturais e registros do ecossistema Força Ancestral.
          </p>
        </div>

        {/* Interactive Filter Tabs */}
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filtrar conteúdos">
          {FILTERS.map((f) => {
            const active = filter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(f.id)}
                className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors min-h-[42px] whitespace-nowrap ${
                  active
                    ? 'bg-[#D99B26] text-[#090E0B] font-semibold'
                    : 'border border-[#D99B26]/25 bg-[#121914] text-[#F2ECE1] hover:border-[#E8B145]'
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Published Videos Section (when added in Admin / Supabase) */}
      {filteredVideos.length > 0 && (
        <section className="space-y-5">
          <div className="flex items-center gap-2 text-xs font-medium tracking-[0.2em] uppercase text-[#D99B26]">
            <Film className="h-4 w-4" />
            <span>Vídeos & Entrevistas Publicadas</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredVideos.map((video) => {
              const safeUrl = sanitizeSafeUrl(video.youtubeUrl);
              return (
                <article
                  key={video.id}
                  className="group rounded-2xl border border-[#D99B26]/25 bg-[#121914] overflow-hidden flex flex-col justify-between hover:border-[#E8B145]/60 transition-colors"
                >
                  <div>
                    <div className="aspect-[4/3] w-full overflow-hidden bg-[#0B100D] relative">
                      <ResilientImage
                        src={video.thumbnailUrl}
                        alt={video.title}
                        className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
                        fallbackTitle={video.title}
                      />
                    </div>
                    <div className="p-6 space-y-2">
                      <div className="flex items-center gap-2 text-xs text-[#B4AA99]">
                        <span className="text-[#D99B26] font-medium uppercase">
                          {video.category}
                        </span>
                        {video.durationLabel && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{video.durationLabel}</span>
                          </>
                        )}
                      </div>
                      <h2 className="font-display text-xl font-semibold text-[#F2ECE1]">
                        {video.title}
                      </h2>
                      <p className="text-sm text-[#B4AA99] leading-relaxed">
                        {video.subtitle}
                      </p>
                    </div>
                  </div>
                  <div className="px-6 pb-6 pt-2 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveContent(null);
                        setActiveVideo(video);
                      }}
                      className="inline-flex items-center gap-2 rounded-lg bg-[#D99B26] px-4 py-2.5 text-xs font-semibold text-[#090E0B] hover:bg-[#E8B145] transition-colors min-h-[40px]"
                    >
                      <PlayCircle className="h-4 w-4" />
                      <span>Assistir vídeo</span>
                    </button>
                    {safeUrl && (
                      <a
                        href={safeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#E8B145] hover:underline"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        <span>YouTube</span>
                      </a>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* Editorial Articles Grid */}
      {filteredContents.length === 0 && filteredVideos.length === 0 ? (
        <div className="rounded-2xl border border-[#D99B26]/20 bg-[#121914] p-8 text-center space-y-2">
          <p className="font-display text-lg text-[#F2ECE1]">
            Nenhum conteúdo nesta categoria ainda
          </p>
          <p className="text-sm text-[#B4AA99]">
            Novos artigos e vídeos serão publicados nesta editoria em breve.
          </p>
        </div>
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredContents.map((item) => {
            const safeYt = sanitizeSafeUrl(item.youtubeUrl);
            return (
              <article
                key={item.id}
                className="group rounded-2xl border border-[#D99B26]/25 bg-[#121914] overflow-hidden flex flex-col justify-between hover:border-[#E8B145]/60 transition-colors"
              >
                <div>
                  <div className="aspect-[4/3] w-full overflow-hidden bg-[#0B100D]">
                    <ResilientImage
                      src={item.imagePath}
                      alt={item.title}
                      className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
                      fallbackTitle={item.title}
                    />
                  </div>
                  <div className="p-6 space-y-2.5">
                    <div className="flex items-center gap-2 text-xs text-[#B4AA99]">
                      <span className="text-[#D99B26] font-medium">{item.format}</span>
                      <span aria-hidden="true">·</span>
                      <span>{safeYt ? 'Vídeo conectado' : 'Acervo editorial'}</span>
                    </div>
                    <h2 className="font-display text-xl font-semibold text-[#F2ECE1]">
                      {item.title}
                    </h2>
                    <p className="text-sm text-[#B4AA99] leading-relaxed">
                      {item.subtitle}
                    </p>
                  </div>
                </div>

                <div className="px-6 pb-6 pt-2 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveVideo(null);
                      setActiveContent(item);
                    }}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#1A241C] border border-[#D99B26]/30 px-4 py-2.5 text-xs font-semibold text-[#F2ECE1] hover:border-[#E8B145] transition-colors min-h-[40px]"
                  >
                    <BookOpen className="h-4 w-4 text-[#D99B26]" />
                    <span>Ler editorial</span>
                  </button>
                  {safeYt && (
                    <a
                      href={safeYt}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-lg bg-[#D99B26] px-4 py-2.5 text-xs font-semibold text-[#090E0B] hover:bg-[#E8B145] transition-colors min-h-[40px]"
                    >
                      <PlayCircle className="h-4 w-4" />
                      <span>Assistir</span>
                    </a>
                  )}
                </div>
              </article>
            );
          })}
        </section>
      )}

      {/* Participation CTA */}
      <section className="rounded-2xl border border-[#D99B26]/20 bg-[#101712] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h3 className="font-display text-xl font-semibold text-[#F2ECE1]">
            Quer participar do próximo episódio de Entrevistas?
          </h3>
          <p className="text-sm text-[#B4AA99]">
            Confira os pacotes comerciais para terapeutas, artistas, marcas e estabelecimentos.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('entrevistas')}
          className="inline-flex items-center justify-center rounded-xl bg-[#D99B26] px-5 py-3 text-sm font-semibold text-[#090E0B] hover:bg-[#E8B145] transition-colors min-h-[44px] whitespace-nowrap"
        >
          Ver pacotes de Entrevistas
        </button>
      </section>

      {/* Editorial / Video Reader Modal */}
      {(activeContent || activeVideo) && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reader-title"
        >
          <div className="w-full max-w-2xl max-h-[88vh] overflow-y-auto rounded-2xl border border-[#D99B26]/30 bg-[#101712] text-[#F2ECE1] shadow-2xl">
            <div className="sticky top-0 flex items-center justify-between gap-4 border-b border-[#D99B26]/20 bg-[#101712]/95 backdrop-blur-md px-6 py-4">
              <span className="text-xs font-medium text-[#D99B26]">
                {activeContent ? activeContent.format : `Vídeo · ${activeVideo?.category}`}
              </span>
              <button
                type="button"
                onClick={() => {
                  setActiveContent(null);
                  setActiveVideo(null);
                }}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#D99B26]/25 text-[#B4AA99] hover:text-[#F2ECE1]"
                aria-label="Fechar leitura"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-6 sm:p-8 space-y-6">
              {activeYoutubeEmbed ? (
                <div className="aspect-video overflow-hidden rounded-xl border border-[#D99B26]/25 bg-black">
                  <iframe
                    src={activeYoutubeEmbed}
                    title={activeContent?.title || activeVideo?.title || 'Vídeo Força Ancestral'}
                    className="h-full w-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              ) : (
                <div className="aspect-[4/3] overflow-hidden rounded-xl border border-[#D99B26]/20">
                  <ResilientImage
                    src={activeContent?.imagePath || activeVideo?.thumbnailUrl || ''}
                    alt={activeContent?.title || activeVideo?.title || ''}
                    className="h-full w-full object-cover object-center"
                    fallbackTitle={activeContent?.title || activeVideo?.title || ''}
                  />
                </div>
              )}

              <div className="space-y-2">
                <h2
                  id="reader-title"
                  className="font-display text-2xl sm:text-3xl font-semibold text-[#F2ECE1]"
                >
                  {activeContent?.title || activeVideo?.title}
                </h2>
                <p className="text-sm sm:text-base text-[#B4AA99]">
                  {activeContent?.subtitle || activeVideo?.subtitle}
                </p>
              </div>

              {activeContent && (
                <div className="space-y-4 text-sm sm:text-base text-[#F2ECE1]/90 leading-relaxed max-w-prose">
                  {activeContent.articleBody.map((para, i) => (
                    <p key={i}>{para}</p>
                  ))}
                </div>
              )}

              {(activeContent?.youtubeUrl || activeVideo?.youtubeUrl) && (
                <a
                  href={sanitizeSafeUrl(
                    activeContent?.youtubeUrl || activeVideo?.youtubeUrl || '',
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#D99B26] px-5 py-3 text-sm font-semibold text-[#090E0B] hover:bg-[#E8B145]"
                >
                  <ExternalLink className="h-4 w-4" />
                  <span>Abrir vídeo no YouTube</span>
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
