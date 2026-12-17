export function validateEmail(email: string): boolean {
  const trimmed = email.trim();
  if (!trimmed) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed);
}

export function formatCurrencyBrl(amount: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Prevents javascript:, data:, or vbscript: URI injection in dynamic URLs.
 * Allows empty strings, safe http/https URLs, or local root-relative asset paths (/assets/...).
 */
export function sanitizeSafeUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/assets/') || trimmed.startsWith('/src/assets/')) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

export function extractYouTubeEmbedUrl(rawUrl: string): string | null {
  const safe = sanitizeSafeUrl(rawUrl);
  if (!safe) return null;
  try {
    const parsed = new URL(safe);
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase();
    let videoId = '';
    if (host === 'youtu.be') {
      videoId = parsed.pathname.split('/').filter(Boolean)[0] || '';
    } else if (host === 'youtube.com' || host === 'm.youtube.com') {
      if (parsed.pathname === '/watch') {
        videoId = parsed.searchParams.get('v') || '';
      } else if (
        parsed.pathname.startsWith('/shorts/') ||
        parsed.pathname.startsWith('/embed/')
      ) {
        videoId = parsed.pathname.split('/')[2] || '';
      }
    }
    if (!/^[a-zA-Z0-9_-]{6,20}$/.test(videoId)) return null;
    return `https://www.youtube-nocookie.com/embed/${videoId}`;
  } catch {
    return null;
  }
}

export function slugifyText(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

export const ALLOWED_MEDIA_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/svg+xml',
  'application/pdf',
] as const;

export const MAX_MEDIA_FILE_BYTES = 5 * 1024 * 1024; // 5 MB

export function validateMediaUploadFile(file: File): string | null {
  if (
    !ALLOWED_MEDIA_MIME_TYPES.includes(
      file.type as (typeof ALLOWED_MEDIA_MIME_TYPES)[number],
    )
  ) {
    return 'Formato inválido. Permitidos: JPG, PNG, WEBP, SVG ou PDF.';
  }
  if (file.size <= 0 || file.size > MAX_MEDIA_FILE_BYTES) {
    return 'O arquivo deve ter no máximo 5 MB.';
  }
  return null;
}
