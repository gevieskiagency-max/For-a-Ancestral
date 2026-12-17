import { UtmAttribution } from '../types/portal';

export type ConversionEventName =
  | 'whatsapp_comercial_click'
  | 'instagram_click'
  | 'youtube_click'
  | 'tiktok_click'
  | 'interesse_pacote_essencial'
  | 'interesse_pacote_enterprise'
  | 'interesse_pacote_premium'
  | 'saiba_mais_entrevistas'
  | 'comunidade_whatsapp_click';

declare global {
  interface Window {
    dataLayer?: Array<Record<string, unknown>>;
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
  }
}

export function trackConversion(
  event: ConversionEventName,
  label: string,
  utm: UtmAttribution,
  metadata?: Record<string, string | number | undefined>,
): void {
  if (typeof window === 'undefined') return;

  const payload: Record<string, unknown> = {
    event,
    event_category: 'forca_ancestral_conversion',
    event_label: label,
    utm_source: utm.utm_source || undefined,
    utm_medium: utm.utm_medium || undefined,
    utm_campaign: utm.utm_campaign || undefined,
    ...metadata,
  };

  if (Array.isArray(window.dataLayer)) {
    window.dataLayer.push(payload);
  }

  if (typeof window.gtag === 'function') {
    window.gtag('event', event, payload);
  }

  if (typeof window.fbq === 'function') {
    window.fbq('trackCustom', event, payload);
  }
}
