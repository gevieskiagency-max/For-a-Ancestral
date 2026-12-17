export type PageId =
  | 'home'
  | 'essencia'
  | 'floresta'
  | 'cacau-dance'
  | 'entrevistas'
  | 'comunidade'
  | 'conteudos'
  | 'admin';

export type SocialChannelId = 'instagram' | 'whatsapp' | 'youtube' | 'tiktok';
export type UserRole = 'admin' | 'editor' | 'viewer';
export type ContentStatus = 'draft' | 'published' | 'archived';
export type MediaFolder =
  | 'brand'
  | 'banners'
  | 'conteudos'
  | 'eventos'
  | 'documentos'
  | 'geral';

export interface ProfileRecord {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SocialLinkConfig {
  id: SocialChannelId;
  dbId?: string;
  label: string;
  handle: string;
  url: string;
  displayOrder?: number;
  isActive?: boolean;
}

export interface PageRecord {
  id: string;
  slug: Exclude<PageId, 'admin'>;
  title: string;
  subtitle: string;
  heroTitle: string;
  heroSubtitle: string;
  metaTitle: string;
  metaDescription: string;
  isPublished: boolean;
}

export interface HomepageCardRecord {
  id: string;
  slug: string;
  targetPage: Exclude<PageId, 'admin' | 'home'>;
  eyebrow: string;
  title: string;
  description: string;
  ctaLabel: string;
  imageUrl: string;
  gridSpan: 'wide' | 'compact' | 'half';
  displayOrder: number;
  isPublished: boolean;
}

export interface InterviewPackage {
  id: 'essencial' | 'enterprise' | 'premium';
  dbId?: string;
  name: string;
  priceBrl: number;
  durationMinutes: number;
  cutsCount: number;
  summary: string;
  features: string[];
  highlighted?: boolean;
  includesEstablishmentShowcase: boolean;
  includesInstitutionalVideo: boolean;
  includesCustomIdentity: boolean;
  distributionLevel: string;
  whatsappTemplate?: string;
  displayOrder?: number;
  isActive?: boolean;
}

export interface ContentSlot {
  id: string;
  slug?: string;
  category: 'entrevistas' | 'floresta' | 'bastidores';
  title: string;
  subtitle: string;
  format: string;
  status: 'preparado' | 'publicado';
  dbStatus?: ContentStatus;
  youtubeUrl: string;
  articleBody: string[];
  imagePath: string;
  displayOrder?: number;
}

export interface VideoRecord {
  id: string;
  slug: string;
  category: 'entrevistas' | 'floresta' | 'bastidores';
  title: string;
  subtitle: string;
  youtubeUrl: string;
  thumbnailUrl: string;
  durationLabel: string;
  status: ContentStatus;
  displayOrder: number;
  publishedAt?: string | null;
}

export interface CulturalEventRecord {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  statusLabel: string;
  description: string;
  styles: string[];
  eventDate?: string | null;
  location: string;
  imageUrl: string;
  isActive: boolean;
}

export interface MediaAssetRecord {
  id: string;
  title: string;
  altText: string;
  bucketName: string;
  storagePath: string;
  publicUrl: string;
  mimeType: string;
  fileSizeBytes: number;
  folder: MediaFolder;
  createdAt: string;
}

export interface CacauDanceConfig {
  id?: string;
  statusLabel: string;
  headline: string;
  subheadline: string;
  description: string;
  styles: string[];
  location?: string;
  eventDate?: string | null;
}

export interface PortalConfig {
  brandName: string;
  slogan: string;
  heroHeadline: string;
  heroSubheadline: string;
  heroManifesto: string;
  officialPortalUrl: string;
  whatsappPhone: string;
  whatsappBusinessShortUrl: string;
  whatsappCommunityInviteUrl: string;
  contactEmail: string;
  socialLinks: SocialLinkConfig[];
  images: {
    symbol: string;
    logoHorizontal: string;
    logoVertical: string;
    heroBanner: string;
    essencia: string;
    floresta: string;
    cacauDance: string;
    entrevistas: string;
  };
  packages: InterviewPackage[];
  cacauDance: CacauDanceConfig;
  contents: ContentSlot[];
  videos: VideoRecord[];
  pages: PageRecord[];
  homepageCards: HomepageCardRecord[];
  culturalEvents: CulturalEventRecord[];
}

export interface UtmAttribution {
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
  utm_content: string;
  utm_term: string;
  referrer: string;
  landing_path: string;
  captured_at: string;
}

export interface AdminWorkspaceData {
  config: PortalConfig;
  articles: ContentSlot[];
  videos: VideoRecord[];
  culturalEvents: CulturalEventRecord[];
  mediaLibrary: MediaAssetRecord[];
}
