import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { PageId, PortalConfig, UtmAttribution } from '../types/portal';
import { CommunityWhatsappSection } from '../components/CommunityWhatsappSection';

interface ComunidadePageProps {
  config: PortalConfig;
  utm: UtmAttribution;
  onNavigate: (page: PageId) => void;
}

export const ComunidadePage: React.FC<ComunidadePageProps> = ({
  config,
  utm,
  onNavigate,
}) => {
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8">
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

      <CommunityWhatsappSection
        config={config}
        utm={utm}
        headingAs="h1"
      />
    </div>
  );
};
