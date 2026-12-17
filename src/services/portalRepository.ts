import { Session, User } from '@supabase/supabase-js';
import { DEFAULT_PORTAL_CONFIG } from '../data/defaultPortalData';
import {
  isSupabaseConfigured,
  STORAGE_BUCKET_NAME,
  supabase,
} from '../lib/supabase';
import {
  AdminWorkspaceData,
  ContentSlot,
  ContentStatus,
  CulturalEventRecord,
  HomepageCardRecord,
  InterviewPackage,
  MediaAssetRecord,
  MediaFolder,
  PageRecord,
  PortalConfig,
  ProfileRecord,
  SocialLinkConfig,
  VideoRecord,
} from '../types/portal';
import {
  sanitizeSafeUrl,
  slugifyText,
  validateEmail,
  validateMediaUploadFile,
} from '../utils/validation';
import {
  isFullWhatsAppPhoneConfigured,
  normalizeWhatsAppDigits,
} from '../config/officialLinks';

function requireSupabase() {
  if (!supabase || !isSupabaseConfigured) {
    throw new Error('Banco de dados não conectado neste ambiente.');
  }
  return supabase;
}

function asStringArray(value: unknown, fallback: string[] = []): string[] {
  if (Array.isArray(value)) {
    return value.map((item) => String(item));
  }
  return fallback;
}

function mapArticleRow(row: Record<string, unknown>): ContentSlot {
  const dbStatus = String(row.status || 'draft') as ContentStatus;
  return {
    id: String(row.id),
    slug: String(row.slug || row.id),
    category: (row.category as ContentSlot['category']) || 'entrevistas',
    title: String(row.title || ''),
    subtitle: String(row.subtitle || ''),
    format: String(row.format_label || 'Artigo Editorial'),
    status: dbStatus === 'published' ? 'publicado' : 'preparado',
    dbStatus,
    youtubeUrl: sanitizeSafeUrl(String(row.youtube_url || '')),
    articleBody: asStringArray(row.body_paragraphs),
    imagePath:
      sanitizeSafeUrl(String(row.cover_image_url || '')) ||
      DEFAULT_PORTAL_CONFIG.images.entrevistas,
    displayOrder: Number(row.display_order || 0),
  };
}

function mapVideoRow(row: Record<string, unknown>): VideoRecord {
  return {
    id: String(row.id),
    slug: String(row.slug || row.id),
    category: (row.category as VideoRecord['category']) || 'entrevistas',
    title: String(row.title || ''),
    subtitle: String(row.subtitle || ''),
    youtubeUrl: sanitizeSafeUrl(String(row.youtube_url || '')),
    thumbnailUrl:
      sanitizeSafeUrl(String(row.thumbnail_url || '')) ||
      DEFAULT_PORTAL_CONFIG.images.entrevistas,
    durationLabel: String(row.duration_label || ''),
    status: (row.status as ContentStatus) || 'draft',
    displayOrder: Number(row.display_order || 0),
    publishedAt: row.published_at ? String(row.published_at) : null,
  };
}

function mapPackageRow(row: Record<string, unknown>): InterviewPackage {
  const slug = String(row.slug || 'essencial') as InterviewPackage['id'];
  return {
    id: slug,
    dbId: String(row.id),
    name: String(row.name || slug.toUpperCase()),
    priceBrl: Number(row.price_brl ?? 0),
    durationMinutes: Number(row.duration_minutes ?? 30),
    cutsCount: Number(row.cuts_count ?? 3),
    summary: String(row.summary || ''),
    features: asStringArray(row.features),
    highlighted: Boolean(row.highlighted),
    includesEstablishmentShowcase: Boolean(row.includes_establishment_showcase),
    includesInstitutionalVideo: Boolean(row.includes_institutional_video),
    includesCustomIdentity: Boolean(row.includes_custom_identity),
    distributionLevel: String(row.distribution_level || ''),
    whatsappTemplate: String(row.whatsapp_template || ''),
    displayOrder: Number(row.display_order ?? 0),
    isActive: row.is_active !== false,
  };
}

function mapSocialLinkRow(row: Record<string, unknown>): SocialLinkConfig {
  return {
    id: String(row.channel_key) as SocialLinkConfig['id'],
    dbId: String(row.id),
    label: String(row.label || ''),
    handle: String(row.handle || ''),
    url: sanitizeSafeUrl(String(row.url || '')),
    displayOrder: Number(row.display_order ?? 0),
    isActive: row.is_active !== false,
  };
}

function mapPageRow(row: Record<string, unknown>): PageRecord | null {
  const slug = String(row.slug || '');
  if (
    slug !== 'home' &&
    slug !== 'essencia' &&
    slug !== 'floresta' &&
    slug !== 'cacau-dance' &&
    slug !== 'entrevistas' &&
    slug !== 'comunidade' &&
    slug !== 'conteudos'
  ) {
    return null;
  }
  return {
    id: String(row.id),
    slug,
    title: String(row.title || ''),
    subtitle: String(row.subtitle || ''),
    heroTitle: String(row.hero_title || ''),
    heroSubtitle: String(row.hero_subtitle || ''),
    metaTitle: String(row.meta_title || ''),
    metaDescription: String(row.meta_description || ''),
    isPublished: row.is_published !== false,
  };
}

function mapHomepageCardRow(row: Record<string, unknown>): HomepageCardRecord | null {
  const targetPage = String(row.target_page || '');
  if (
    targetPage !== 'essencia' &&
    targetPage !== 'floresta' &&
    targetPage !== 'cacau-dance' &&
    targetPage !== 'entrevistas' &&
    targetPage !== 'comunidade' &&
    targetPage !== 'conteudos'
  ) {
    return null;
  }
  return {
    id: String(row.id),
    slug: String(row.slug || ''),
    targetPage,
    eyebrow: String(row.eyebrow || ''),
    title: String(row.title || ''),
    description: String(row.description || ''),
    ctaLabel: String(row.cta_label || 'Explorar'),
    imageUrl:
      sanitizeSafeUrl(String(row.image_url || '')) ||
      DEFAULT_PORTAL_CONFIG.images.essencia,
    gridSpan: String(row.grid_span || 'half') as HomepageCardRecord['gridSpan'],
    displayOrder: Number(row.display_order ?? 0),
    isPublished: row.is_published !== false,
  };
}

function mapCulturalEventRow(row: Record<string, unknown>): CulturalEventRecord {
  return {
    id: String(row.id),
    slug: String(row.slug || ''),
    title: String(row.title || ''),
    subtitle: String(row.subtitle || ''),
    statusLabel: String(row.status_label || 'EM BREVE'),
    description: String(row.description || ''),
    styles: asStringArray(row.styles),
    eventDate: row.event_date ? String(row.event_date) : null,
    location: String(row.location || ''),
    imageUrl:
      sanitizeSafeUrl(String(row.image_url || '')) ||
      DEFAULT_PORTAL_CONFIG.images.cacauDance,
    isActive: row.is_active !== false,
  };
}

function mapMediaRow(row: Record<string, unknown>): MediaAssetRecord {
  return {
    id: String(row.id),
    title: String(row.title || ''),
    altText: String(row.alt_text || ''),
    bucketName: String(row.bucket_name || STORAGE_BUCKET_NAME),
    storagePath: String(row.storage_path || ''),
    publicUrl: sanitizeSafeUrl(String(row.public_url || '')),
    mimeType: String(row.mime_type || ''),
    fileSizeBytes: Number(row.file_size_bytes || 0),
    folder: String(row.folder || 'geral') as MediaFolder,
    createdAt: String(row.created_at || ''),
  };
}

function mapProfileRow(row: Record<string, unknown>): ProfileRecord {
  return {
    id: String(row.id),
    email: String(row.email || ''),
    fullName: String(row.full_name || ''),
    role: String(row.role || 'viewer') as ProfileRecord['role'],
    isActive: row.is_active !== false,
    createdAt: String(row.created_at || ''),
    updatedAt: String(row.updated_at || ''),
  };
}

function assemblePortalConfig(params: {
  siteSettingsRow?: Record<string, unknown> | null;
  socialRows?: Record<string, unknown>[];
  pageRows?: Record<string, unknown>[];
  cardRows?: Record<string, unknown>[];
  packageRows?: Record<string, unknown>[];
  articleRows?: Record<string, unknown>[];
  videoRows?: Record<string, unknown>[];
  eventRows?: Record<string, unknown>[];
}): PortalConfig {
  const s = params.siteSettingsRow;
  const rawImages = (s?.images as Record<string, unknown> | undefined) || {};
  const mappedSocials = params.socialRows?.length
    ? params.socialRows.map(mapSocialLinkRow)
    : DEFAULT_PORTAL_CONFIG.socialLinks;
  const mappedPackages = params.packageRows?.length
    ? params.packageRows.map(mapPackageRow)
    : DEFAULT_PORTAL_CONFIG.packages;
  const mappedArticles = params.articleRows?.length
    ? params.articleRows.map(mapArticleRow)
    : DEFAULT_PORTAL_CONFIG.contents;
  const mappedVideos = params.videoRows ? params.videoRows.map(mapVideoRow) : [];
  const mappedPages = (params.pageRows || [])
    .map(mapPageRow)
    .filter((p): p is PageRecord => p !== null);
  const mappedCards = (params.cardRows || [])
    .map(mapHomepageCardRow)
    .filter((c): c is HomepageCardRecord => c !== null);
  const mappedEvents = params.eventRows?.length
    ? params.eventRows.map(mapCulturalEventRow)
    : DEFAULT_PORTAL_CONFIG.culturalEvents;

  const cacauEvent =
    mappedEvents.find((ev) => ev.slug === 'cacau-dance') || mappedEvents[0];

  const officialDomain =
    sanitizeSafeUrl(String(s?.official_portal_url || rawImages.officialPortalUrl || '')) ||
    DEFAULT_PORTAL_CONFIG.officialPortalUrl;

  return {
    brandName: String(s?.brand_name || DEFAULT_PORTAL_CONFIG.brandName),
    slogan: String(s?.slogan || DEFAULT_PORTAL_CONFIG.slogan),
    heroHeadline: String(s?.hero_headline || DEFAULT_PORTAL_CONFIG.heroHeadline),
    heroSubheadline: String(s?.hero_subheadline || DEFAULT_PORTAL_CONFIG.heroSubheadline),
    heroManifesto: String(s?.hero_manifesto || DEFAULT_PORTAL_CONFIG.heroManifesto),
    officialPortalUrl: officialDomain,
    whatsappPhone: isFullWhatsAppPhoneConfigured(String(s?.whatsapp_phone || ''))
      ? normalizeWhatsAppDigits(String(s?.whatsapp_phone || ''))
      : DEFAULT_PORTAL_CONFIG.whatsappPhone,
    whatsappBusinessShortUrl:
      sanitizeSafeUrl(String(s?.whatsapp_business_short_url || '')) ||
      DEFAULT_PORTAL_CONFIG.whatsappBusinessShortUrl,
    whatsappCommunityInviteUrl:
      sanitizeSafeUrl(String(s?.whatsapp_community_invite_url || '')) ||
      DEFAULT_PORTAL_CONFIG.whatsappCommunityInviteUrl,
    contactEmail: String(s?.contact_email || ''),
    socialLinks: mappedSocials,
    images: {
      symbol:
        sanitizeSafeUrl(String(rawImages.symbol || '')) ||
        DEFAULT_PORTAL_CONFIG.images.symbol,
      logoHorizontal:
        sanitizeSafeUrl(String(rawImages.logoHorizontal || '')) ||
        DEFAULT_PORTAL_CONFIG.images.logoHorizontal,
      logoVertical:
        sanitizeSafeUrl(String(rawImages.logoVertical || '')) ||
        DEFAULT_PORTAL_CONFIG.images.logoVertical,
      heroBanner:
        sanitizeSafeUrl(String(rawImages.heroBanner || '')) ||
        DEFAULT_PORTAL_CONFIG.images.heroBanner,
      essencia:
        sanitizeSafeUrl(String(rawImages.essencia || '')) ||
        DEFAULT_PORTAL_CONFIG.images.essencia,
      floresta:
        sanitizeSafeUrl(String(rawImages.floresta || '')) ||
        DEFAULT_PORTAL_CONFIG.images.floresta,
      cacauDance:
        sanitizeSafeUrl(String(rawImages.cacauDance || '')) ||
        DEFAULT_PORTAL_CONFIG.images.cacauDance,
      entrevistas:
        sanitizeSafeUrl(String(rawImages.entrevistas || '')) ||
        DEFAULT_PORTAL_CONFIG.images.entrevistas,
    },
    packages: mappedPackages,
    cacauDance: cacauEvent
      ? {
          id: cacauEvent.id,
          statusLabel: cacauEvent.statusLabel,
          headline: cacauEvent.title,
          subheadline: cacauEvent.subtitle,
          description: cacauEvent.description,
          styles: cacauEvent.styles,
          location: cacauEvent.location,
          eventDate: cacauEvent.eventDate,
        }
      : DEFAULT_PORTAL_CONFIG.cacauDance,
    contents: mappedArticles,
    videos: mappedVideos,
    pages: mappedPages.length ? mappedPages : DEFAULT_PORTAL_CONFIG.pages,
    homepageCards: mappedCards.length ? mappedCards : DEFAULT_PORTAL_CONFIG.homepageCards,
    culturalEvents: mappedEvents,
  };
}

export const portalRepository = {
  isConfigured(): boolean {
    return isSupabaseConfigured;
  },

  // ---------------------------------------------------------------------------
  // AUTHENTICATION & AUTHORIZATION
  // ---------------------------------------------------------------------------
  async getCurrentSession(): Promise<{
    session: Session | null;
    user: User | null;
    profile: ProfileRecord | null;
  }> {
    if (!supabase || !isSupabaseConfigured) {
      return { session: null, user: null, profile: null };
    }
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (!session?.user) {
      return { session: null, user: null, profile: null };
    }
    const { data: profileRow } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', session.user.id)
      .maybeSingle();

    return {
      session,
      user: session.user,
      profile: profileRow ? mapProfileRow(profileRow as Record<string, unknown>) : null,
    };
  },

  async signInAdmin(email: string, password: string): Promise<ProfileRecord> {
    const client = requireSupabase();
    const trimmedEmail = email.trim().toLowerCase();
    if (!validateEmail(trimmedEmail)) {
      throw new Error('Informe um endereço de e-mail válido.');
    }
    if (!password || password.length < 6) {
      throw new Error('Informe sua senha administrativa.');
    }

    const { data, error } = await client.auth.signInWithPassword({
      email: trimmedEmail,
      password,
    });
    if (error || !data.user) {
      throw new Error('Credenciais inválidas ou acesso não autorizado.');
    }

    const { data: profileRow, error: profileError } = await client
      .from('profiles')
      .select('*')
      .eq('id', data.user.id)
      .maybeSingle();

    if (profileError || !profileRow) {
      await client.auth.signOut();
      throw new Error('Perfil administrativo não localizado.');
    }

    const profile = mapProfileRow(profileRow as Record<string, unknown>);
    if (!profile.isActive || (profile.role !== 'admin' && profile.role !== 'editor')) {
      await client.auth.signOut();
      throw new Error('Acesso restrito a administradores autorizados.');
    }

    return profile;
  },

  async signOut(): Promise<void> {
    if (!supabase) return;
    await supabase.auth.signOut();
  },

  async requestPasswordReset(email: string): Promise<void> {
    const client = requireSupabase();
    const trimmedEmail = email.trim().toLowerCase();
    if (!validateEmail(trimmedEmail)) {
      throw new Error('Informe um e-mail válido para recuperação.');
    }
    const redirectTo =
      typeof window !== 'undefined' ? `${window.location.origin}/#/admin` : undefined;
    const { error } = await client.auth.resetPasswordForEmail(trimmedEmail, {
      redirectTo,
    });
    if (error) {
      throw new Error('Não foi possível enviar o e-mail de recuperação.');
    }
  },

  async updatePassword(newPassword: string): Promise<void> {
    const client = requireSupabase();
    if (newPassword.length < 8) {
      throw new Error('A nova senha deve ter pelo menos 8 caracteres.');
    }
    const { error } = await client.auth.updateUser({ password: newPassword });
    if (error) {
      throw new Error('Não foi possível atualizar a senha. Solicite um novo link.');
    }
  },

  // ---------------------------------------------------------------------------
  // PUBLIC READS (ESSENTIAL PUBLISHED DATA WITH STATIC FALLBACK)
  // ---------------------------------------------------------------------------
  async fetchPublicPortalConfig(): Promise<PortalConfig> {
    if (!supabase || !isSupabaseConfigured) {
      return DEFAULT_PORTAL_CONFIG;
    }

    try {
      const [
        settingsRes,
        socialsRes,
        pagesRes,
        cardsRes,
        packagesRes,
        articlesRes,
        videosRes,
        eventsRes,
      ] = await Promise.all([
        supabase.from('site_settings').select('*').eq('id', 1).maybeSingle(),
        supabase
          .from('social_links')
          .select('*')
          .eq('is_active', true)
          .order('display_order', { ascending: true }),
        supabase.from('pages').select('*').eq('is_published', true),
        supabase
          .from('homepage_cards')
          .select('*')
          .eq('is_published', true)
          .order('display_order', { ascending: true }),
        supabase
          .from('interview_packages')
          .select('*')
          .eq('is_active', true)
          .order('display_order', { ascending: true }),
        supabase
          .from('articles')
          .select('*')
          .eq('status', 'published')
          .order('display_order', { ascending: true }),
        supabase
          .from('videos')
          .select('*')
          .eq('status', 'published')
          .order('display_order', { ascending: true }),
        supabase.from('cultural_events').select('*').eq('is_active', true),
      ]);

      return assemblePortalConfig({
        siteSettingsRow: settingsRes.data as Record<string, unknown> | null,
        socialRows: (socialsRes.data as Record<string, unknown>[] | null) || undefined,
        pageRows: (pagesRes.data as Record<string, unknown>[] | null) || undefined,
        cardRows: (cardsRes.data as Record<string, unknown>[] | null) || undefined,
        packageRows: (packagesRes.data as Record<string, unknown>[] | null) || undefined,
        articleRows: (articlesRes.data as Record<string, unknown>[] | null) || undefined,
        videoRows: (videosRes.data as Record<string, unknown>[] | null) || undefined,
        eventRows: (eventsRes.data as Record<string, unknown>[] | null) || undefined,
      });
    } catch {
      return DEFAULT_PORTAL_CONFIG;
    }
  },

  // ---------------------------------------------------------------------------
  // ADMIN WORKSPACE (5 ESSENTIAL MODULES)
  // ---------------------------------------------------------------------------
  async fetchAdminWorkspaceData(): Promise<AdminWorkspaceData> {
    const client = requireSupabase();

    const [
      settingsRes,
      socialsRes,
      pagesRes,
      cardsRes,
      packagesRes,
      articlesRes,
      videosRes,
      eventsRes,
      mediaRes,
    ] = await Promise.all([
      client.from('site_settings').select('*').eq('id', 1).maybeSingle(),
      client
        .from('social_links')
        .select('*')
        .order('display_order', { ascending: true }),
      client.from('pages').select('*').order('slug', { ascending: true }),
      client
        .from('homepage_cards')
        .select('*')
        .order('display_order', { ascending: true }),
      client
        .from('interview_packages')
        .select('*')
        .order('display_order', { ascending: true }),
      client
        .from('articles')
        .select('*')
        .order('display_order', { ascending: true }),
      client
        .from('videos')
        .select('*')
        .order('display_order', { ascending: true }),
      client.from('cultural_events').select('*').order('created_at', { ascending: false }),
      client
        .from('media_library')
        .select('*')
        .order('created_at', { ascending: false }),
    ]);

    const config = assemblePortalConfig({
      siteSettingsRow: settingsRes.data as Record<string, unknown> | null,
      socialRows: (socialsRes.data as Record<string, unknown>[] | null) || [],
      pageRows: (pagesRes.data as Record<string, unknown>[] | null) || [],
      cardRows: (cardsRes.data as Record<string, unknown>[] | null) || [],
      packageRows: (packagesRes.data as Record<string, unknown>[] | null) || [],
      articleRows: (articlesRes.data as Record<string, unknown>[] | null) || [],
      videoRows: (videosRes.data as Record<string, unknown>[] | null) || [],
      eventRows: (eventsRes.data as Record<string, unknown>[] | null) || [],
    });

    return {
      config,
      articles: ((articlesRes.data as Record<string, unknown>[] | null) || []).map(
        mapArticleRow,
      ),
      videos: ((videosRes.data as Record<string, unknown>[] | null) || []).map(mapVideoRow),
      culturalEvents: ((eventsRes.data as Record<string, unknown>[] | null) || []).map(
        mapCulturalEventRow,
      ),
      mediaLibrary: ((mediaRes.data as Record<string, unknown>[] | null) || []).map(
        mapMediaRow,
      ),
    };
  },

  async saveSiteSettings(draft: PortalConfig): Promise<void> {
    const client = requireSupabase();
    const {
      data: { session },
    } = await client.auth.getSession();

    const cleanOfficialUrl = sanitizeSafeUrl(draft.officialPortalUrl);
    if (draft.officialPortalUrl.trim() && !cleanOfficialUrl) {
      throw new Error('Domínio oficial inválido. Utilize https://...');
    }

    const cleanImages = {
      symbol: sanitizeSafeUrl(draft.images.symbol) || DEFAULT_PORTAL_CONFIG.images.symbol,
      logoHorizontal:
        sanitizeSafeUrl(draft.images.logoHorizontal) ||
        DEFAULT_PORTAL_CONFIG.images.logoHorizontal,
      logoVertical:
        sanitizeSafeUrl(draft.images.logoVertical) ||
        DEFAULT_PORTAL_CONFIG.images.logoVertical,
      heroBanner:
        sanitizeSafeUrl(draft.images.heroBanner) ||
        DEFAULT_PORTAL_CONFIG.images.heroBanner,
      essencia:
        sanitizeSafeUrl(draft.images.essencia) || DEFAULT_PORTAL_CONFIG.images.essencia,
      floresta:
        sanitizeSafeUrl(draft.images.floresta) || DEFAULT_PORTAL_CONFIG.images.floresta,
      cacauDance:
        sanitizeSafeUrl(draft.images.cacauDance) ||
        DEFAULT_PORTAL_CONFIG.images.cacauDance,
      entrevistas:
        sanitizeSafeUrl(String(draft.images.entrevistas)) ||
        DEFAULT_PORTAL_CONFIG.images.entrevistas,
      officialPortalUrl: cleanOfficialUrl,
    };

    const payload = {
      id: 1,
      brand_name: draft.brandName.trim() || 'Força Ancestral',
      slogan: draft.slogan.trim(),
      hero_headline: draft.heroHeadline.trim(),
      hero_subheadline: draft.heroSubheadline.trim(),
      hero_manifesto: draft.heroManifesto.trim(),
      whatsapp_phone: draft.whatsappPhone.replace(/\D/g, ''),
      whatsapp_business_short_url:
        sanitizeSafeUrl(draft.whatsappBusinessShortUrl) ||
        DEFAULT_PORTAL_CONFIG.whatsappBusinessShortUrl,
      whatsapp_community_invite_url: sanitizeSafeUrl(draft.whatsappCommunityInviteUrl),
      contact_email: draft.contactEmail.trim(),
      images: cleanImages,
      updated_by: session?.user.id || null,
    };

    const { error } = await client.from('site_settings').upsert(payload, { onConflict: 'id' });
    if (error) throw new Error(`Erro ao salvar configurações: ${error.message}`);
  },

  async saveSocialLinks(links: SocialLinkConfig[]): Promise<void> {
    const client = requireSupabase();
    for (let idx = 0; idx < links.length; idx += 1) {
      const link = links[idx];
      const cleanUrl = sanitizeSafeUrl(link.url);
      if (link.url.trim() && !cleanUrl) {
        throw new Error(`URL inválida para o canal ${link.label}. Use https://...`);
      }
      const { error } = await client.from('social_links').upsert(
        {
          channel_key: link.id,
          label: link.label.trim(),
          handle: link.handle.trim(),
          url: cleanUrl,
          display_order: idx + 1,
          is_active: link.isActive !== false,
        },
        { onConflict: 'channel_key' },
      );
      if (error) throw new Error(`Erro ao salvar canal ${link.label}: ${error.message}`);
    }
  },

  async savePageRecord(page: PageRecord): Promise<void> {
    const client = requireSupabase();
    const {
      data: { session },
    } = await client.auth.getSession();

    const { error } = await client.from('pages').upsert(
      {
        slug: page.slug,
        title: page.title.trim(),
        subtitle: page.subtitle.trim(),
        hero_title: page.heroTitle.trim(),
        hero_subtitle: page.heroSubtitle.trim(),
        meta_title: page.metaTitle.trim(),
        meta_description: page.metaDescription.trim(),
        is_published: page.isPublished,
        updated_by: session?.user.id || null,
      },
      { onConflict: 'slug' },
    );
    if (error) throw new Error(`Erro ao salvar página ${page.slug}: ${error.message}`);
  },

  async saveHomepageCard(card: HomepageCardRecord): Promise<void> {
    const client = requireSupabase();
    const cleanImage = sanitizeSafeUrl(card.imageUrl);
    if (card.imageUrl.trim() && !cleanImage) {
      throw new Error(`URL de imagem inválida no card "${card.title}".`);
    }

    const { error } = await client.from('homepage_cards').upsert(
      {
        slug: card.slug || slugifyText(card.title),
        target_page: card.targetPage,
        eyebrow: card.eyebrow.trim(),
        title: card.title.trim(),
        description: card.description.trim(),
        cta_label: card.ctaLabel.trim(),
        image_url: cleanImage,
        grid_span: card.gridSpan,
        display_order: card.displayOrder,
        is_published: card.isPublished,
      },
      { onConflict: 'slug' },
    );
    if (error) throw new Error(`Erro ao salvar card "${card.title}": ${error.message}`);
  },

  async saveInterviewPackages(packages: InterviewPackage[]): Promise<void> {
    const client = requireSupabase();
    for (let idx = 0; idx < packages.length; idx += 1) {
      const pkg = packages[idx];
      if (pkg.priceBrl < 0 || pkg.durationMinutes < 5 || pkg.cutsCount < 1) {
        throw new Error(`Valores inválidos no pacote ${pkg.name}.`);
      }
      const { error } = await client.from('interview_packages').upsert(
        {
          slug: pkg.id,
          name: pkg.name.trim(),
          price_brl: Number(pkg.priceBrl),
          duration_minutes: Math.round(pkg.durationMinutes),
          cuts_count: Math.round(pkg.cutsCount),
          summary: pkg.summary.trim(),
          features: pkg.features,
          highlighted: Boolean(pkg.highlighted),
          includes_establishment_showcase: Boolean(pkg.includesEstablishmentShowcase),
          includes_institutional_video: Boolean(pkg.includesInstitutionalVideo),
          includes_custom_identity: Boolean(pkg.includesCustomIdentity),
          distribution_level: pkg.distributionLevel.trim(),
          whatsapp_template: pkg.whatsappTemplate?.trim() || '',
          display_order: idx + 1,
          is_active: pkg.isActive !== false,
        },
        { onConflict: 'slug' },
      );
      if (error) throw new Error(`Erro ao salvar pacote ${pkg.name}: ${error.message}`);
    }
  },

  async upsertCulturalEvent(event: CulturalEventRecord): Promise<void> {
    const client = requireSupabase();
    const cleanImage = sanitizeSafeUrl(event.imageUrl);
    if (event.imageUrl.trim() && !cleanImage) {
      throw new Error('URL de imagem inválida para o evento.');
    }

    const slug = event.slug.trim() || slugifyText(event.title) || 'evento';
    const { error } = await client.from('cultural_events').upsert(
      {
        slug,
        title: event.title.trim(),
        subtitle: event.subtitle.trim(),
        status_label: event.statusLabel.trim(),
        description: event.description.trim(),
        styles: event.styles,
        event_date: event.eventDate || null,
        location: event.location.trim(),
        image_url: cleanImage,
        waitlist_open: false,
        is_active: event.isActive,
      },
      { onConflict: 'slug' },
    );
    if (error) throw new Error(`Erro ao salvar evento: ${error.message}`);
  },

  async upsertArticle(article: {
    id?: string;
    slug?: string;
    category: ContentSlot['category'];
    title: string;
    subtitle: string;
    format: string;
    status: ContentStatus;
    youtubeUrl: string;
    imagePath: string;
    articleBody: string[];
    displayOrder?: number;
  }): Promise<void> {
    const client = requireSupabase();
    if (article.title.trim().length < 3) {
      throw new Error('O título do artigo deve ter pelo menos 3 caracteres.');
    }
    const cleanYt = sanitizeSafeUrl(article.youtubeUrl);
    if (article.youtubeUrl.trim() && !cleanYt) {
      throw new Error('URL do YouTube inválida. Utilize https://...');
    }
    const cleanImg = sanitizeSafeUrl(article.imagePath);
    if (article.imagePath.trim() && !cleanImg) {
      throw new Error('URL da imagem de capa inválida.');
    }

    const {
      data: { session },
    } = await client.auth.getSession();

    const slug =
      article.slug?.trim() || `${slugifyText(article.title)}-${Date.now().toString(36)}`;
    const payload = {
      ...(article.id && /^[0-9a-f-]{36}$/i.test(article.id) ? { id: article.id } : {}),
      slug,
      category: article.category,
      title: article.title.trim(),
      subtitle: article.subtitle.trim(),
      format_label: article.format.trim() || 'Artigo Editorial',
      body_paragraphs: article.articleBody.filter((p) => p.trim().length > 0),
      cover_image_url: cleanImg || DEFAULT_PORTAL_CONFIG.images.entrevistas,
      youtube_url: cleanYt,
      status: article.status,
      display_order: article.displayOrder ?? 10,
      published_at: article.status === 'published' ? new Date().toISOString() : null,
      author_id: session?.user.id || null,
    };

    const { error } = await client.from('articles').upsert(payload, { onConflict: 'slug' });
    if (error) throw new Error(`Erro ao salvar artigo: ${error.message}`);
  },

  async deleteArticle(id: string): Promise<void> {
    const client = requireSupabase();
    const { error } = await client.from('articles').delete().eq('id', id);
    if (error) throw new Error(`Erro ao excluir artigo: ${error.message}`);
  },

  async upsertVideo(
    video: Partial<VideoRecord> & { title: string; youtubeUrl: string },
  ): Promise<void> {
    const client = requireSupabase();
    if (video.title.trim().length < 3) {
      throw new Error('O título do vídeo deve ter pelo menos 3 caracteres.');
    }
    const cleanYt = sanitizeSafeUrl(video.youtubeUrl);
    if (!cleanYt) {
      throw new Error('Informe uma URL válida do YouTube (https://...).');
    }
    const cleanThumb = sanitizeSafeUrl(video.thumbnailUrl || '');

    const slug =
      video.slug?.trim() || `${slugifyText(video.title)}-${Date.now().toString(36)}`;
    const status = video.status || 'published';

    const { error } = await client.from('videos').upsert(
      {
        ...(video.id && /^[0-9a-f-]{36}$/i.test(video.id) ? { id: video.id } : {}),
        slug,
        category: video.category || 'entrevistas',
        title: video.title.trim(),
        subtitle: (video.subtitle || '').trim(),
        youtube_url: cleanYt,
        thumbnail_url: cleanThumb || DEFAULT_PORTAL_CONFIG.images.entrevistas,
        duration_label: (video.durationLabel || '').trim(),
        status,
        display_order: video.displayOrder ?? 10,
        published_at: status === 'published' ? new Date().toISOString() : null,
      },
      { onConflict: 'slug' },
    );
    if (error) throw new Error(`Erro ao salvar vídeo: ${error.message}`);
  },

  async deleteVideo(id: string): Promise<void> {
    const client = requireSupabase();
    const { error } = await client.from('videos').delete().eq('id', id);
    if (error) throw new Error(`Erro ao excluir vídeo: ${error.message}`);
  },

  // ---------------------------------------------------------------------------
  // SUPABASE STORAGE + MEDIA LIBRARY
  // ---------------------------------------------------------------------------
  async uploadMediaAsset(params: {
    file: File;
    folder: MediaFolder;
    title: string;
    altText: string;
  }): Promise<MediaAssetRecord> {
    const client = requireSupabase();
    const validationErr = validateMediaUploadFile(params.file);
    if (validationErr) {
      throw new Error(validationErr);
    }

    const ext = (params.file.name.split('.').pop() || 'bin')
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '');
    const safeSlug =
      slugifyText(params.title || params.file.name.replace(/\.[^.]+$/, '')) || 'arquivo';
    const storagePath = `${params.folder}/${Date.now()}-${safeSlug}.${ext}`;

    const { error: uploadError } = await client.storage
      .from(STORAGE_BUCKET_NAME)
      .upload(storagePath, params.file, {
        contentType: params.file.type,
        cacheControl: '3600',
        upsert: false,
      });

    if (uploadError) {
      throw new Error(`Falha no envio da mídia: ${uploadError.message}`);
    }

    const {
      data: { publicUrl },
    } = client.storage.from(STORAGE_BUCKET_NAME).getPublicUrl(storagePath);

    const {
      data: { session },
    } = await client.auth.getSession();

    const { data: row, error: dbError } = await client
      .from('media_library')
      .insert({
        title: params.title.trim() || params.file.name,
        alt_text: params.altText.trim(),
        bucket_name: STORAGE_BUCKET_NAME,
        storage_path: storagePath,
        public_url: publicUrl,
        mime_type: params.file.type,
        file_size_bytes: params.file.size,
        folder: params.folder,
        uploaded_by: session?.user.id || null,
      })
      .select()
      .single();

    if (dbError || !row) {
      await client.storage.from(STORAGE_BUCKET_NAME).remove([storagePath]);
      throw new Error(`Erro ao catalogar mídia: ${dbError?.message || ''}`);
    }

    return mapMediaRow(row as Record<string, unknown>);
  },

  async deleteMediaAsset(asset: MediaAssetRecord): Promise<void> {
    const client = requireSupabase();
    if (asset.bucketName === STORAGE_BUCKET_NAME && asset.storagePath) {
      const { error: storageErr } = await client.storage
        .from(STORAGE_BUCKET_NAME)
        .remove([asset.storagePath]);
      if (storageErr) {
        throw new Error(`Erro ao remover arquivo: ${storageErr.message}`);
      }
    }

    const { error: dbErr } = await client
      .from('media_library')
      .delete()
      .eq('id', asset.id);
    if (dbErr) {
      throw new Error(`Erro ao remover registro da biblioteca: ${dbErr.message}`);
    }
  },
};
