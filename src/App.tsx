import { useCallback, useEffect, useState } from 'react';
import { PageId, PortalConfig, UtmAttribution } from './types/portal';
import { DEFAULT_PORTAL_CONFIG } from './data/defaultPortalData';
import { portalRepository } from './services/portalRepository';
import { captureUtmFromLocation } from './utils/utm';
import { sanitizeSafeUrl } from './utils/validation';
import {
  buildDirectWhatsAppPackageUrl,
  WHATSAPP_MESSAGES,
} from './config/officialLinks';
import { trackConversion } from './utils/analytics';
import { Header, ShareOutcome } from './components/Header';
import { Footer } from './components/Footer';
import { FloatingWhatsAppButton } from './components/FloatingWhatsAppButton';
import { HomePage } from './pages/HomePage';
import { EssenciaPage } from './pages/EssenciaPage';
import { FlorestaPage } from './pages/FlorestaPage';
import { CacauDancePage } from './pages/CacauDancePage';
import { EntrevistasPage } from './pages/EntrevistasPage';
import { ComunidadePage } from './pages/ComunidadePage';
import { ConteudosPage } from './pages/ConteudosPage';
import { AdminPage } from './pages/AdminPage';

const PAGE_META: Record<PageId, { title: string; description: string }> = {
  home: {
    title: 'Força Ancestral — Origem ◆ Conexão ◆ Expansão',
    description:
      'Reconecte-se com a essência. Cultura, experiências e histórias que conectam pessoas e propósitos.',
  },
  essencia: {
    title: 'Nossa Essência — Força Ancestral',
    description:
      'Conheça o manifesto, propósito, visão e valores do movimento Força Ancestral.',
  },
  floresta: {
    title: 'Cultura da Floresta — Força Ancestral',
    description:
      'Editorial sobre ancestralidade, natureza, saberes tradicionais e cultura da floresta.',
  },
  'cacau-dance': {
    title: 'Cacau Dance (Em Breve) — Força Ancestral',
    description:
      'Festas conscientes, Ecstatic Dance, Downtempo, Afro House, Organic House e ritmos ancestrais.',
  },
  entrevistas: {
    title: 'Entrevistas | Branding & Publicidade — Força Ancestral',
    description:
      'Entrevistas audiovisuais, branding, cortes profissionais e divulgação multiplataforma.',
  },
  comunidade: {
    title: 'Comunidade — Força Ancestral',
    description:
      'Faça parte da comunidade oficial no WhatsApp e acompanhe conteúdos, entrevistas e próximas edições do Cacau Dance.',
  },
  conteudos: {
    title: 'Conteúdos — Força Ancestral',
    description:
      'Central de entrevistas, vídeos, artigos e registros culturais do Força Ancestral.',
  },
  admin: {
    title: 'Administração — Força Ancestral',
    description: 'Gestão oficial de configurações, conteúdos e pacotes do portal.',
  },
};

function parseHashPage(): PageId {
  if (typeof window === 'undefined') return 'home';
  const raw = window.location.hash.replace(/^#\/?/, '').split('?')[0].trim();
  if (raw in PAGE_META) {
    return raw as PageId;
  }
  return 'home';
}

function copyTextFallback(text: string): boolean {
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '-9999px';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export default function App() {
  const [currentPage, setCurrentPage] = useState<PageId>(() => parseHashPage());
  const [config, setConfig] = useState<PortalConfig>(DEFAULT_PORTAL_CONFIG);
  const [utm] = useState<UtmAttribution>(() => captureUtmFromLocation());

  const reloadPublicConfig = useCallback(async () => {
    const liveConfig = await portalRepository.fetchPublicPortalConfig();
    setConfig(liveConfig);
  }, []);

  useEffect(() => {
    void reloadPublicConfig();
  }, [reloadPublicConfig]);

  useEffect(() => {
    const handleHashChange = () => {
      setCurrentPage(parseHashPage());
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  useEffect(() => {
    const dbPage = config.pages.find((p) => p.slug === currentPage);
    const fallbackMeta = PAGE_META[currentPage] || PAGE_META.home;
    const title = dbPage?.metaTitle || fallbackMeta.title;
    const description = dbPage?.metaDescription || fallbackMeta.description;

    document.title = title;
    const descTag = document.querySelector('meta[name="description"]');
    if (descTag) descTag.setAttribute('content', description);
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', title);
    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute('content', description);
  }, [currentPage, config.pages]);

  const navigate = useCallback((page: PageId) => {
    setCurrentPage(page);
    if (typeof window !== 'undefined') {
      const targetHash = page === 'home' ? '#/' : `#/${page}`;
      if (window.location.hash !== targetHash) {
        window.history.pushState(null, '', targetHash + window.location.search);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const handleSharePortal = useCallback(async (): Promise<ShareOutcome> => {
    if (typeof window === 'undefined') return 'none';

    const cleanOfficial = sanitizeSafeUrl(config.officialPortalUrl).replace(/\/+$/, '');
    const currentHash =
      window.location.hash && window.location.hash !== '#/' ? window.location.hash : '';
    const shareUrl = cleanOfficial
      ? `${cleanOfficial}/${currentHash}`
      : `${window.location.origin}${window.location.pathname}${currentHash}`;

    const shareData = {
      title: config.brandName,
      text: `${config.heroHeadline} ${config.slogan}`,
      url: shareUrl,
    };

    if (typeof navigator.share === 'function') {
      try {
        await navigator.share(shareData);
        return 'shared';
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') {
          return 'none';
        }
      }
    }

    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(shareUrl);
        return 'copied';
      }
    } catch {
      // Fallback handled below
    }

    return copyTextFallback(shareUrl) ? 'copied' : 'none';
  }, [config.brandName, config.heroHeadline, config.officialPortalUrl, config.slogan]);

  const floatingWhatsAppUrl =
    buildDirectWhatsAppPackageUrl(config, WHATSAPP_MESSAGES.atendimentoGeral) ||
    sanitizeSafeUrl(config.whatsappBusinessShortUrl);

  const handleTrackFloatingWhatsApp = useCallback(() => {
    trackConversion('whatsapp_comercial_click', 'Botão Flutuante WhatsApp', utm);
  }, [utm]);

  return (
    <div className="min-h-screen flex flex-col bg-[#090E0B] text-[#F2ECE1] overflow-x-clip">
      <Header
        currentPage={currentPage}
        onNavigate={navigate}
        config={config}
        onShare={handleSharePortal}
      />

      <main className="flex-1">
        {currentPage === 'home' && (
          <HomePage
            config={config}
            utm={utm}
            onNavigate={navigate}
            onShare={handleSharePortal}
          />
        )}
        {currentPage === 'essencia' && (
          <EssenciaPage config={config} onNavigate={navigate} />
        )}
        {currentPage === 'floresta' && (
          <FlorestaPage config={config} onNavigate={navigate} />
        )}
        {currentPage === 'cacau-dance' && (
          <CacauDancePage config={config} onNavigate={navigate} />
        )}
        {currentPage === 'entrevistas' && (
          <EntrevistasPage config={config} utm={utm} onNavigate={navigate} />
        )}
        {currentPage === 'comunidade' && (
          <ComunidadePage config={config} utm={utm} onNavigate={navigate} />
        )}
        {currentPage === 'conteudos' && (
          <ConteudosPage config={config} onNavigate={navigate} />
        )}
        {currentPage === 'admin' && (
          <AdminPage
            config={config}
            onPublicDataChanged={reloadPublicConfig}
            onNavigate={navigate}
          />
        )}
      </main>

      <Footer
        config={config}
        utm={utm}
        onNavigate={navigate}
        onShare={handleSharePortal}
      />

      <FloatingWhatsAppButton
        href={floatingWhatsAppUrl}
        onTrackClick={handleTrackFloatingWhatsApp}
      />
    </div>
  );
}
