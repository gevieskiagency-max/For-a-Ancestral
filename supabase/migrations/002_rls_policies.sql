-- =============================================================================
-- FORÇA ANCESTRAL — Migration 002: Row Level Security (RLS) em todas as tabelas
-- =============================================================================

-- Funções auxiliares SECURITY DEFINER (evitam recursão em políticas da tabela profiles)
CREATE OR REPLACE FUNCTION public.is_staff()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles p
    WHERE p.id = auth.uid()
      AND p.is_active = TRUE
      AND p.role IN ('admin', 'editor')
  );
$$;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles p
    WHERE p.id = auth.uid()
      AND p.is_active = TRUE
      AND p.role = 'admin'
  );
$$;

-- Habilitar RLS obrigatoriamente em TODAS as 14 tabelas
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media_library ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.social_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.homepage_cards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.interview_packages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.videos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cultural_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.partners ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analytics_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- -----------------------------------------------------------------------------
-- 1. PROFILES
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "profiles_select_own_or_admin" ON public.profiles;
CREATE POLICY "profiles_select_own_or_admin" ON public.profiles
  FOR SELECT TO authenticated
  USING (auth.uid() = id OR public.is_admin());

DROP POLICY IF EXISTS "profiles_update_own_safe" ON public.profiles;
CREATE POLICY "profiles_update_own_safe" ON public.profiles
  FOR UPDATE TO authenticated
  USING (auth.uid() = id OR public.is_admin())
  WITH CHECK (auth.uid() = id OR public.is_admin());

-- -----------------------------------------------------------------------------
-- 2. MEDIA_LIBRARY
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "media_library_public_read" ON public.media_library;
CREATE POLICY "media_library_public_read" ON public.media_library
  FOR SELECT TO anon, authenticated
  USING (TRUE);

DROP POLICY IF EXISTS "media_library_staff_insert" ON public.media_library;
CREATE POLICY "media_library_staff_insert" ON public.media_library
  FOR INSERT TO authenticated
  WITH CHECK (public.is_staff());

DROP POLICY IF EXISTS "media_library_staff_update" ON public.media_library;
CREATE POLICY "media_library_staff_update" ON public.media_library
  FOR UPDATE TO authenticated
  USING (public.is_staff())
  WITH CHECK (public.is_staff());

DROP POLICY IF EXISTS "media_library_admin_delete" ON public.media_library;
CREATE POLICY "media_library_admin_delete" ON public.media_library
  FOR DELETE TO authenticated
  USING (public.is_admin());

-- -----------------------------------------------------------------------------
-- 3. SITE_SETTINGS
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "site_settings_public_read" ON public.site_settings;
CREATE POLICY "site_settings_public_read" ON public.site_settings
  FOR SELECT TO anon, authenticated
  USING (TRUE);

DROP POLICY IF EXISTS "site_settings_staff_modify" ON public.site_settings;
CREATE POLICY "site_settings_staff_modify" ON public.site_settings
  FOR ALL TO authenticated
  USING (public.is_staff())
  WITH CHECK (public.is_staff());

-- -----------------------------------------------------------------------------
-- 4. SOCIAL_LINKS
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "social_links_public_read" ON public.social_links;
CREATE POLICY "social_links_public_read" ON public.social_links
  FOR SELECT TO anon, authenticated
  USING (is_active = TRUE OR public.is_staff());

DROP POLICY IF EXISTS "social_links_staff_modify" ON public.social_links;
CREATE POLICY "social_links_staff_modify" ON public.social_links
  FOR ALL TO authenticated
  USING (public.is_staff())
  WITH CHECK (public.is_staff());

-- -----------------------------------------------------------------------------
-- 5. PAGES
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "pages_public_read_published" ON public.pages;
CREATE POLICY "pages_public_read_published" ON public.pages
  FOR SELECT TO anon, authenticated
  USING (is_published = TRUE OR public.is_staff());

DROP POLICY IF EXISTS "pages_staff_modify" ON public.pages;
CREATE POLICY "pages_staff_modify" ON public.pages
  FOR ALL TO authenticated
  USING (public.is_staff())
  WITH CHECK (public.is_staff());

-- -----------------------------------------------------------------------------
-- 6. HOMEPAGE_CARDS
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "homepage_cards_public_read_published" ON public.homepage_cards;
CREATE POLICY "homepage_cards_public_read_published" ON public.homepage_cards
  FOR SELECT TO anon, authenticated
  USING (is_published = TRUE OR public.is_staff());

DROP POLICY IF EXISTS "homepage_cards_staff_modify" ON public.homepage_cards;
CREATE POLICY "homepage_cards_staff_modify" ON public.homepage_cards
  FOR ALL TO authenticated
  USING (public.is_staff())
  WITH CHECK (public.is_staff());

-- -----------------------------------------------------------------------------
-- 7. INTERVIEW_PACKAGES
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "interview_packages_public_read_active" ON public.interview_packages;
CREATE POLICY "interview_packages_public_read_active" ON public.interview_packages
  FOR SELECT TO anon, authenticated
  USING (is_active = TRUE OR public.is_staff());

DROP POLICY IF EXISTS "interview_packages_staff_modify" ON public.interview_packages;
CREATE POLICY "interview_packages_staff_modify" ON public.interview_packages
  FOR ALL TO authenticated
  USING (public.is_staff())
  WITH CHECK (public.is_staff());

-- -----------------------------------------------------------------------------
-- 8. ARTICLES (Público lê somente status = 'published')
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "articles_public_read_published" ON public.articles;
CREATE POLICY "articles_public_read_published" ON public.articles
  FOR SELECT TO anon, authenticated
  USING (status = 'published' OR public.is_staff());

DROP POLICY IF EXISTS "articles_staff_insert" ON public.articles;
CREATE POLICY "articles_staff_insert" ON public.articles
  FOR INSERT TO authenticated
  WITH CHECK (public.is_staff());

DROP POLICY IF EXISTS "articles_staff_update" ON public.articles;
CREATE POLICY "articles_staff_update" ON public.articles
  FOR UPDATE TO authenticated
  USING (public.is_staff())
  WITH CHECK (public.is_staff());

DROP POLICY IF EXISTS "articles_admin_delete" ON public.articles;
CREATE POLICY "articles_admin_delete" ON public.articles
  FOR DELETE TO authenticated
  USING (public.is_admin());

-- -----------------------------------------------------------------------------
-- 9. VIDEOS (Público lê somente status = 'published')
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "videos_public_read_published" ON public.videos;
CREATE POLICY "videos_public_read_published" ON public.videos
  FOR SELECT TO anon, authenticated
  USING (status = 'published' OR public.is_staff());

DROP POLICY IF EXISTS "videos_staff_insert" ON public.videos;
CREATE POLICY "videos_staff_insert" ON public.videos
  FOR INSERT TO authenticated
  WITH CHECK (public.is_staff());

DROP POLICY IF EXISTS "videos_staff_update" ON public.videos;
CREATE POLICY "videos_staff_update" ON public.videos
  FOR UPDATE TO authenticated
  USING (public.is_staff())
  WITH CHECK (public.is_staff());

DROP POLICY IF EXISTS "videos_admin_delete" ON public.videos;
CREATE POLICY "videos_admin_delete" ON public.videos
  FOR DELETE TO authenticated
  USING (public.is_admin());

-- -----------------------------------------------------------------------------
-- 10. CULTURAL_EVENTS
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "cultural_events_public_read_active" ON public.cultural_events;
CREATE POLICY "cultural_events_public_read_active" ON public.cultural_events
  FOR SELECT TO anon, authenticated
  USING (is_active = TRUE OR public.is_staff());

DROP POLICY IF EXISTS "cultural_events_staff_modify" ON public.cultural_events;
CREATE POLICY "cultural_events_staff_modify" ON public.cultural_events
  FOR ALL TO authenticated
  USING (public.is_staff())
  WITH CHECK (public.is_staff());

-- -----------------------------------------------------------------------------
-- 11. PARTNERS (Público lê somente status = 'active')
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "partners_public_read_active" ON public.partners;
CREATE POLICY "partners_public_read_active" ON public.partners
  FOR SELECT TO anon, authenticated
  USING (status = 'active' OR public.is_staff());

DROP POLICY IF EXISTS "partners_staff_insert" ON public.partners;
CREATE POLICY "partners_staff_insert" ON public.partners
  FOR INSERT TO authenticated
  WITH CHECK (public.is_staff());

DROP POLICY IF EXISTS "partners_staff_update" ON public.partners;
CREATE POLICY "partners_staff_update" ON public.partners
  FOR UPDATE TO authenticated
  USING (public.is_staff())
  WITH CHECK (public.is_staff());

DROP POLICY IF EXISTS "partners_admin_delete" ON public.partners;
CREATE POLICY "partners_admin_delete" ON public.partners
  FOR DELETE TO authenticated
  USING (public.is_admin());

-- -----------------------------------------------------------------------------
-- 12. LEADS (Público pode APENAS inserir com consentimento LGPD; leitura apenas staff)
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "leads_public_insert_with_consent" ON public.leads;
CREATE POLICY "leads_public_insert_with_consent" ON public.leads
  FOR INSERT TO anon, authenticated
  WITH CHECK (consent_accepted = TRUE);

DROP POLICY IF EXISTS "leads_staff_select" ON public.leads;
CREATE POLICY "leads_staff_select" ON public.leads
  FOR SELECT TO authenticated
  USING (public.is_staff());

DROP POLICY IF EXISTS "leads_staff_update" ON public.leads;
CREATE POLICY "leads_staff_update" ON public.leads
  FOR UPDATE TO authenticated
  USING (public.is_staff())
  WITH CHECK (public.is_staff());

DROP POLICY IF EXISTS "leads_admin_delete" ON public.leads;
CREATE POLICY "leads_admin_delete" ON public.leads
  FOR DELETE TO authenticated
  USING (public.is_admin());

-- -----------------------------------------------------------------------------
-- 13. ANALYTICS_EVENTS (Público pode APENAS registrar cliques; leitura apenas staff)
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "analytics_events_public_insert" ON public.analytics_events;
CREATE POLICY "analytics_events_public_insert" ON public.analytics_events
  FOR INSERT TO anon, authenticated
  WITH CHECK (char_length(trim(event_name)) > 0);

DROP POLICY IF EXISTS "analytics_events_staff_select" ON public.analytics_events;
CREATE POLICY "analytics_events_staff_select" ON public.analytics_events
  FOR SELECT TO authenticated
  USING (public.is_staff());

DROP POLICY IF EXISTS "analytics_events_admin_delete" ON public.analytics_events;
CREATE POLICY "analytics_events_admin_delete" ON public.analytics_events
  FOR DELETE TO authenticated
  USING (public.is_admin());

-- -----------------------------------------------------------------------------
-- 14. AUDIT_LOGS (Somente staff lê e insere registros do próprio actor_id; imutável)
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "audit_logs_staff_select" ON public.audit_logs;
CREATE POLICY "audit_logs_staff_select" ON public.audit_logs
  FOR SELECT TO authenticated
  USING (public.is_staff());

DROP POLICY IF EXISTS "audit_logs_staff_insert" ON public.audit_logs;
CREATE POLICY "audit_logs_staff_insert" ON public.audit_logs
  FOR INSERT TO authenticated
  WITH CHECK (public.is_staff() AND (actor_id = auth.uid() OR actor_id IS NULL));
