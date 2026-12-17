import { PortalConfig } from '../types/portal';

/**
 * Arquivo único e centralizado para todos os links oficiais,
 * mensagens comerciais personalizadas e configurações de WhatsApp
 * do ecossistema FORÇA ANCESTRAL.
 */
export const OFFICIAL_LINKS = {
  /**
   * Número comercial completo (somente dígitos: DDI + DDD + número, ex: 554199115245)
   * Obrigatório para abertura direta de mensagens dinâmicas via https://wa.me/NUMERO?text=...
   */
  whatsappPhone: '554199115245',
  /**
   * Domínio oficial de produção (ex: https://forcaancestral.com.br)
   * Quando configurado, evita compartilhar URLs temporárias de desenvolvimento.
   */
  officialPortalUrl: '',
  whatsappBusinessShortUrl: 'https://wa.me/message/CZXX4EWJYXZKN1',
  whatsappCommunityInviteUrl:
    'https://chat.whatsapp.com/Dniixx47z6i8PBHIGjnc2B?s=cl&p=a&iam=2',
  instagramUrl:
    'https://www.instagram.com/forcaancestral.oficial?avpt=ZmhxZjR3aHQ0aHkz',
  youtubeUrl: 'https://youtube.com/@forcaancestral?si=-J6mEZPJMbV546o0',
  tiktokUrl: '',
} as const;

export const WHATSAPP_MESSAGES = {
  essencial:
    'Olá! Vim através do site oficial do Força Ancestral e tenho interesse em contratar o Pacote ESSENCIAL de entrevistas, no valor de R$ 297, que inclui entrevista de até 30 minutos, 3 cortes profissionais e divulgação. Gostaria de verificar a disponibilidade para agendamento.',
  enterprise:
    'Olá! Vim através do site oficial do Força Ancestral e tenho interesse em contratar o Pacote ENTERPRISE de entrevistas, no valor de R$ 597, que inclui entrevista de até 60 minutos, 7 cortes profissionais, apresentação do estabelecimento e divulgação multiplataforma. Gostaria de verificar a disponibilidade para agendamento.',
  premium:
    'Olá! Vim através do site oficial do Força Ancestral e tenho interesse em contratar o Pacote PREMIUM de entrevistas, no valor de R$ 997, que inclui entrevista de até 90 minutos, 15 cortes profissionais, vídeo institucional, identidade visual personalizada e divulgação multiplataforma. Gostaria de verificar a disponibilidade para agendamento.',
  saibaMaisEntrevistas:
    'Olá! Conheci o portal do Força Ancestral e gostaria de saber mais sobre os serviços de entrevistas, branding, publicidade e produção audiovisual.',
  atendimentoGeral:
    'Olá! Acessei o portal oficial do Força Ancestral e gostaria de conversar com o atendimento comercial.',
} as const;

export function normalizeWhatsAppDigits(phone: string): string {
  return phone.replace(/\D/g, '');
}

export function isFullWhatsAppPhoneConfigured(phone: string): boolean {
  return normalizeWhatsAppDigits(phone).length >= 10;
}

export function buildDirectWhatsAppPackageUrl(
  config: Pick<PortalConfig, 'whatsappPhone'>,
  message: string,
): string {
  const digits = normalizeWhatsAppDigits(
    config.whatsappPhone || OFFICIAL_LINKS.whatsappPhone,
  );
  if (digits.length < 10) return '';
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function resolveInterviewWhatsAppUrl(
  config: Pick<PortalConfig, 'whatsappPhone' | 'whatsappBusinessShortUrl'>,
  message: string,
): { url: string; supportsPrefilledText: boolean } {
  const directUrl = buildDirectWhatsAppPackageUrl(config, message);
  if (directUrl) {
    return { url: directUrl, supportsPrefilledText: true };
  }
  const fallback =
    config.whatsappBusinessShortUrl?.trim() || OFFICIAL_LINKS.whatsappBusinessShortUrl;
  return { url: fallback, supportsPrefilledText: false };
}
