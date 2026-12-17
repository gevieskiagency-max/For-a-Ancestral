import { UtmAttribution } from '../types/portal';

const UTM_STORAGE_KEY = 'fa_utm_attribution_v1';

const UTM_PARAMS = [
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_content',
  'utm_term',
] as const;

export function captureUtmFromLocation(): UtmAttribution {
  const existing = getStoredUtm();
  if (typeof window === 'undefined') {
    return existing;
  }

  const params = new URLSearchParams(window.location.search);
  const hasAnyUtmInUrl = UTM_PARAMS.some((key) => params.has(key));

  if (hasAnyUtmInUrl) {
    const fresh: UtmAttribution = {
      utm_source: params.get('utm_source') || '',
      utm_medium: params.get('utm_medium') || '',
      utm_campaign: params.get('utm_campaign') || '',
      utm_content: params.get('utm_content') || '',
      utm_term: params.get('utm_term') || '',
      referrer: document.referrer || '',
      landing_path: window.location.pathname + window.location.hash,
      captured_at: new Date().toISOString(),
    };
    try {
      window.sessionStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(fresh));
      window.localStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // Ignore storage quota errors
    }
    return fresh;
  }

  return existing;
}

export function getStoredUtm(): UtmAttribution {
  const fallback: UtmAttribution = {
    utm_source: '',
    utm_medium: '',
    utm_campaign: '',
    utm_content: '',
    utm_term: '',
    referrer: typeof document !== 'undefined' ? document.referrer || '' : '',
    landing_path: typeof window !== 'undefined' ? window.location.pathname : '/',
    captured_at: new Date().toISOString(),
  };

  if (typeof window === 'undefined') return fallback;

  try {
    const raw =
      window.sessionStorage.getItem(UTM_STORAGE_KEY) ||
      window.localStorage.getItem(UTM_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<UtmAttribution>;
    return {
      ...fallback,
      ...parsed,
    };
  } catch {
    return fallback;
  }
}

export function appendUtmToUrl(baseUrl: string, utm: UtmAttribution, mediumOverride?: string): string {
  if (!baseUrl) return '';
  try {
    const url = new URL(baseUrl);
    if (utm.utm_source) url.searchParams.set('utm_source', utm.utm_source);
    if (mediumOverride || utm.utm_medium) {
      url.searchParams.set('utm_medium', mediumOverride || utm.utm_medium);
    }
    if (utm.utm_campaign) url.searchParams.set('utm_campaign', utm.utm_campaign);
    return url.toString();
  } catch {
    return baseUrl;
  }
}

export function formatUtmSummary(utm: UtmAttribution): string {
  const parts: string[] = [];
  if (utm.utm_source) parts.push(`origem: ${utm.utm_source}`);
  if (utm.utm_medium) parts.push(`mídia: ${utm.utm_medium}`);
  if (utm.utm_campaign) parts.push(`campanha: ${utm.utm_campaign}`);
  return parts.length > 0 ? parts.join(' | ') : 'acesso direto ao portal';
}

export function buildWhatsAppUrl(phoneDigits: string, message: string): string {
  const cleanPhone = phoneDigits.replace(/\D/g, '');
  if (!cleanPhone) return '';
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
}
