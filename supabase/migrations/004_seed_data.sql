-- =============================================================================
-- FORÇA ANCESTRAL — Migration 004: Dados Iniciais Oficiais (Idempotente)
-- =============================================================================
-- Preserva integralmente os textos, imagens oficiais, links, pacotes e preços
-- aprovados no portal público sem inventar parceiros ou métricas fictícias.
-- =============================================================================

-- 1. SITE SETTINGS (Singleton ID = 1)
INSERT INTO public.site_settings (
  id,
  brand_name,
  slogan,
  hero_headline,
  hero_subheadline,
  hero_manifesto,
  whatsapp_phone,
  whatsapp_business_short_url,
  whatsapp_community_invite_url,
  contact_email,
  images,
  ga4_measurement_id,
  meta_pixel_id,
  crm_webhook_url
)
VALUES (
  1,
  'Força Ancestral',
  'ORIGEM ◆ CONEXÃO ◆ EXPANSÃO',
  'Reconecte-se com a essência.',
  'Cultura, experiências e histórias que conectam pessoas e propósitos.',
  'Um ecossistema vivo que une saberes da floresta, música consciente, audiovisual de autoridade e posicionamento estratégico para marcas, terapeutas e criadores com propósito.',
  '',
  'https://wa.me/message/CZXX4EWJYXZKN1',
  '',
  '',
  '{
    "symbol": "/assets/brand/logo-symbol-transparent.png",
    "logoHorizontal": "/assets/brand/logo-horizontal-transparent.png",
    "logoVertical": "/assets/brand/logo-vertical-transparent.png",
    "heroBanner": "/src/assets/images/hero_ancestral_canopy_1797475754995.jpg",
    "essencia": "/src/assets/images/essencia_golden_forest_1797475756907.jpg",
    "floresta": "/src/assets/images/floresta_cultural_heritage_1797475757725.jpg",
    "cacauDance": "/src/assets/images/cacau_dance_sunset_1797475756964.jpg",
    "entrevistas": "/src/assets/images/entrevistas_forest_studio_1797475756832.jpg"
  }'::jsonb,
  '',
  '',
  ''
)
ON CONFLICT (id) DO NOTHING;

-- 2. SOCIAL LINKS OFICIAIS
INSERT INTO public.social_links (channel_key, label, handle, url, display_order, is_active)
VALUES
  ('instagram', 'Instagram', '@forcaancestral.oficial', 'https://www.instagram.com/forcaancestral.oficial?avpt=ZmhxZjR3aHQ0aHkz', 1, TRUE),
  ('whatsapp', 'WhatsApp', 'Atendimento comercial oficial', 'https://wa.me/message/CZXX4EWJYXZKN1', 2, TRUE),
  ('youtube', 'YouTube', '@forcaancestral', 'https://youtube.com/@forcaancestral?si=-J6mEZPJMbV546o0', 3, TRUE),
  ('tiktok', 'TikTok', 'Em breve (configurável no Admin)', '', 4, TRUE)
ON CONFLICT (channel_key) DO NOTHING;

-- 3. PÁGINAS DO PORTAL
INSERT INTO public.pages (slug, title, subtitle, hero_title, hero_subtitle, meta_title, meta_description, is_published)
VALUES
  ('home', 'Início', 'Central oficial do ecossistema Força Ancestral', 'Reconecte-se com a essência.', 'Cultura, experiências e histórias que conectam pessoas e propósitos.', 'Força Ancestral — Origem ◆ Conexão ◆ Expansão', 'Reconecte-se com a essência. Cultura, experiências e histórias que conectam pessoas e propósitos.', TRUE),
  ('essencia', 'Nossa Essência', 'Manifesto, visão, propósito e pilares do movimento', 'Nossa Essência', 'Origem ◆ Conexão ◆ Expansão', 'Nossa Essência — Força Ancestral', 'Conheça o manifesto, propósito, visão e valores do movimento Força Ancestral.', TRUE),
  ('floresta', 'Cultura da Floresta', 'Saberes tradicionais, natureza e ancestralidade', 'Cultura da Floresta', 'Respeito histórico, cultural e simbólico às raízes', 'Cultura da Floresta — Força Ancestral', 'Editorial sobre ancestralidade, natureza, saberes tradicionais e cultura da floresta.', TRUE),
  ('cacau-dance', 'Cacau Dance', 'Festas conscientes • Música • Ecstatic Dance', 'Cacau Dance', 'Festas conscientes • Música • Ecstatic Dance', 'Cacau Dance (Em Breve) — Força Ancestral', 'Festas conscientes, Ecstatic Dance, Downtempo, Afro House, Organic House e ritmos ancestrais.', TRUE),
  ('entrevistas', 'Entrevistas & Branding', 'Produção audiovisual, cortes profissionais e posicionamento', 'Entrevistas | Branding & Publicidade', 'Autoridade narrativa e estética cinematográfica', 'Entrevistas | Branding & Publicidade — Força Ancestral', 'Entrevistas audiovisuais, branding, cortes profissionais e divulgação multiplataforma.', TRUE),
  ('parceiros', 'Parceiros e Patrocinadores', 'Alianças estratégicas e oportunidades comerciais', 'Parceiros e Patrocinadores', 'Marcas e espaços alinhados ao propósito', 'Parceiros e Patrocinadores — Força Ancestral', 'Parcerias estratégicas, publicidade e patrocínios alinhados ao ecossistema Força Ancestral.', TRUE),
  ('comunidade', 'Comunidade', 'Grupo cultural oficial no WhatsApp', 'FAÇA PARTE DA NOSSA COMUNIDADE', 'Conecte-se com quem caminha na mesma sintonia', 'Comunidade — Força Ancestral', 'Faça parte da comunidade oficial no WhatsApp e acompanhe conteúdos, entrevistas e próximas edições do Cacau Dance.', TRUE),
  ('conteudos', 'Conteúdos', 'Central de entrevistas, vídeos e artigos culturais', 'Conteúdos Força Ancestral', 'Central Editorial · YouTube · Artigos · Cortes', 'Conteúdos — Força Ancestral', 'Central de entrevistas, vídeos, artigos e registros culturais do Força Ancestral.', TRUE)
ON CONFLICT (slug) DO NOTHING;

-- 4. HOMEPAGE CARDS (Pilares da Página Inicial)
INSERT INTO public.homepage_cards (slug, target_page, eyebrow, title, description, cta_label, image_url, grid_span, display_order, is_published)
VALUES
  (
    'card-entrevistas',
    'entrevistas',
    'Comercial · Posicionamento Audiovisual',
    'Entrevistas | Branding & Publicidade',
    'Para terapeutas, artistas, profissionais, empreendedores e estabelecimentos que buscam autoridade, cortes profissionais e divulgação multiplataforma.',
    'Ver pacotes e tabela comparativa',
    '/src/assets/images/entrevistas_forest_studio_1797475756832.jpg',
    'wide',
    1,
    TRUE
  ),
  (
    'card-cacau-dance',
    'cacau-dance',
    'EM BREVE · Festas Conscientes',
    'Cacau Dance',
    'Ecstatic Dance, Downtempo, Afro House, Organic House e ritmos ancestrais. Cadastre-se na lista de antecipação.',
    'Entrar na lista de interesse',
    '/src/assets/images/cacau_dance_sunset_1797475756964.jpg',
    'compact',
    2,
    TRUE
  ),
  (
    'card-floresta',
    'floresta',
    'Editorial · Saberes Tradicionais',
    'Cultura da Floresta',
    'Ancestralidade, natureza, tradições culturais e o respeito vivo pelos saberes que conectam território e espírito.',
    'Explorar acervo cultural',
    '/src/assets/images/floresta_cultural_heritage_1797475757725.jpg',
    'half',
    3,
    TRUE
  ),
  (
    'card-essencia',
    'essencia',
    'Institucional · Manifesto & Propósito',
    'Nossa Essência',
    'Conheça o manifesto, a visão, o propósito e os três pilares que sustentam nossa jornada: Origem, Conexão e Expansão.',
    'Ler manifesto completo',
    '/src/assets/images/essencia_golden_forest_1797475756907.jpg',
    'half',
    4,
    TRUE
  )
ON CONFLICT (slug) DO NOTHING;

-- 5. PACOTES DE ENTREVISTAS (Valores oficiais preservados)
INSERT INTO public.interview_packages (
  slug,
  name,
  price_brl,
  duration_minutes,
  cuts_count,
  summary,
  features,
  highlighted,
  includes_establishment_showcase,
  includes_institutional_video,
  includes_custom_identity,
  distribution_level,
  whatsapp_template,
  display_order,
  is_active
)
VALUES
  (
    'essencial',
    'ESSENCIAL',
    297,
    30,
    3,
    'Porta de entrada ideal para terapeutas, artistas e profissionais apresentarem sua história com clareza e estética cinematográfica.',
    '["Entrevista audiovisual de até 30 minutos", "3 cortes profissionais editados para redes sociais", "Divulgação nos canais oficiais Força Ancestral"]'::jsonb,
    FALSE,
    FALSE,
    FALSE,
    FALSE,
    'Divulgação oficial',
    'Olá! Conheci o Força Ancestral através do portal oficial e tenho interesse no Pacote Essencial de entrevistas, no valor de R$ 297. Gostaria de saber mais sobre a contratação e disponibilidade.',
    1,
    TRUE
  ),
  (
    'enterprise',
    'ENTERPRISE',
    597,
    60,
    7,
    'Desenvolvido para marcas, espaços terapêuticos e empreendedores que desejam unir autoridade narrativa e visibilidade comercial.',
    '["Entrevista aprofundada de até 60 minutos", "7 cortes profissionais com narrativa estratégica", "Apresentação dedicada do estabelecimento ou projeto", "Divulgação multiplataforma coordenada"]'::jsonb,
    TRUE,
    TRUE,
    FALSE,
    FALSE,
    'Divulgação multiplataforma',
    'Olá! Conheci o Força Ancestral através do portal oficial e tenho interesse no Pacote Enterprise de entrevistas, no valor de R$ 597. Gostaria de saber mais sobre a contratação e disponibilidade.',
    2,
    TRUE
  ),
  (
    'premium',
    'PREMIUM',
    997,
    90,
    15,
    'Posicionamento completo de marca: profundidade editorial, acervo de cortes, vídeo institucional e identidade visual sob medida.',
    '["Entrevista completa de até 90 minutos", "15 cortes profissionais de alto impacto", "Vídeo institucional exclusivo da marca ou espaço", "Identidade visual personalizada para a campanha", "Divulgação multiplataforma prioritária"]'::jsonb,
    FALSE,
    TRUE,
    TRUE,
    TRUE,
    'Multiplataforma prioritária',
    'Olá! Conheci o Força Ancestral através do portal oficial e tenho interesse no Pacote Premium de entrevistas, no valor de R$ 997. Gostaria de saber mais sobre a contratação e disponibilidade.',
    3,
    TRUE
  )
ON CONFLICT (slug) DO NOTHING;

-- 6. EVENTO CULTURAL INICIAL (Cacau Dance)
INSERT INTO public.cultural_events (
  slug,
  title,
  subtitle,
  status_label,
  description,
  styles,
  image_url,
  waitlist_open,
  is_active
)
VALUES (
  'cacau-dance',
  'Cacau Dance',
  'Festas conscientes • Música • Ecstatic Dance',
  'EM BREVE',
  'Encontros presenciais guiados pela medicina do coração, sem álcool e com presença plena. Uma jornada sonora entre Downtempo, Afro House, Organic House e ritmos ancestrais.',
  '["Ecstatic Dance", "Downtempo", "Afro House", "Organic House", "Ritmos Ancestrais"]'::jsonb,
  '/src/assets/images/cacau_dance_sunset_1797475756964.jpg',
  TRUE,
  TRUE
)
ON CONFLICT (slug) DO NOTHING;

-- 7. ARTIGOS EDITORIAIS INICIAIS (Publicados no portal oficial)
INSERT INTO public.articles (
  slug,
  category,
  title,
  subtitle,
  format_label,
  body_paragraphs,
  cover_image_url,
  youtube_url,
  status,
  display_order,
  published_at
)
VALUES
  (
    'serie-entrevistas-raiz',
    'entrevistas',
    'Conversas em Tons da Terra',
    'Série de entrevistas audiovisuais com terapeutas, artistas, guardiões de saberes e empreendedores conscientes.',
    'Entrevista Audiovisual · YouTube & Cortes',
    '[
      "O quadro Conversas em Tons da Terra nasce para dar voz e estética cinematográfica a quem constrói projetos com alma, responsabilidade cultural e propósito real.",
      "Cada episódio é conduzido em ambiente acolhedor, com captação de áudio e vídeo de padrão estúdio e desdobramento em cortes verticais preparados para alcance orgânico no Instagram, TikTok e YouTube Shorts.",
      "Assim que os episódios iniciais forem publicados, os links de incorporação do YouTube podem ser conectados diretamente pelo Painel Administrativo."
    ]'::jsonb,
    '/src/assets/images/entrevistas_forest_studio_1797475756832.jpg',
    '',
    'published',
    1,
    NOW()
  ),
  (
    'caderno-medicinas-floresta',
    'floresta',
    'Saberes e Tradições da Floresta',
    'Caderno editorial dedicado ao respeito histórico, cultural e simbólico das tradições que inspiram o Força Ancestral.',
    'Artigo Editorial · Cultura da Floresta',
    '[
      "Compreender a floresta exige escuta, respeito às linhagens tradicionais e responsabilidade com a origem de cada saber.",
      "Nesta editoria, reunimos textos educativos sobre a relação entre natureza, ancestralidade, cacau cerimonial, rapé, sananga, tabaco e folhas sagradas sob perspectiva cultural e antropológica.",
      "Novos artigos, guias culturais e registros documentais serão publicados aqui conforme o calendário editorial do portal."
    ]'::jsonb,
    '/src/assets/images/floresta_cultural_heritage_1797475757725.jpg',
    '',
    'published',
    2,
    NOW()
  ),
  (
    'diario-cacau-dance',
    'bastidores',
    'A Construção do Cacau Dance',
    'Curadoria musical, ambientação sensorial e os bastidores da criação das futuras festas conscientes.',
    'Diário de Produção · Experiências',
    '[
      "O Cacau Dance está sendo concebido como um espaço seguro de movimento livre, celebração sem excessos e conexão genuína entre corpo, música e natureza.",
      "A pesquisa sonora combina Organic House, Afro House, Downtempo e percussões orgânicas em arco ritualístico de abertura, êxtase e integração.",
      "Inscreva-se na lista de interesse na página Cacau Dance para receber o convite da primeira edição em primeira mão."
    ]'::jsonb,
    '/src/assets/images/cacau_dance_sunset_1797475756964.jpg',
    '',
    'published',
    3,
    NOW()
  )
ON CONFLICT (slug) DO NOTHING;

-- 8. BIBLIOTECA DE MÍDIA INICIAL (Referência às imagens oficiais do projeto)
INSERT INTO public.media_library (title, alt_text, bucket_name, storage_path, public_url, mime_type, file_size_bytes, folder)
VALUES
  ('Logotipo Horizontal Oficial', 'Força Ancestral — Logotipo horizontal dourado transparente', 'local-assets', 'brand/logo-horizontal-transparent.png', '/assets/brand/logo-horizontal-transparent.png', 'image/png', 0, 'brand'),
  ('Logotipo Vertical Oficial', 'Força Ancestral — Logotipo vertical dourado transparente', 'local-assets', 'brand/logo-vertical-transparent.png', '/assets/brand/logo-vertical-transparent.png', 'image/png', 0, 'brand'),
  ('Símbolo Ancestral Oficial', 'Símbolo geométrico Força Ancestral', 'local-assets', 'brand/logo-symbol-transparent.png', '/assets/brand/logo-symbol-transparent.png', 'image/png', 0, 'brand'),
  ('Banner Principal — Floresta Ancestral', 'Floresta ancestral sob névoa dourada ao entardecer', 'local-assets', 'banners/hero_ancestral_canopy.jpg', '/src/assets/images/hero_ancestral_canopy_1797475754995.jpg', 'image/jpeg', 0, 'banners'),
  ('Nossa Essência — Luz Dourada na Floresta', 'Floresta exuberante atravessada por raios de luz dourada', 'local-assets', 'banners/essencia_golden_forest.jpg', '/src/assets/images/essencia_golden_forest_1797475756907.jpg', 'image/jpeg', 0, 'banners'),
  ('Entrevistas — Estúdio na Floresta', 'Estúdio audiovisual Força Ancestral', 'local-assets', 'conteudos/entrevistas_forest_studio.jpg', '/src/assets/images/entrevistas_forest_studio_1797475756832.jpg', 'image/jpeg', 0, 'conteudos'),
  ('Cacau Dance — Entardecer', 'Cacau Dance — Dança consciente ao entardecer', 'local-assets', 'eventos/cacau_dance_sunset.jpg', '/src/assets/images/cacau_dance_sunset_1797475756964.jpg', 'image/jpeg', 0, 'eventos'),
  ('Cultura da Floresta — Patrimônio', 'Natureza amazônica e patrimônio cultural da floresta', 'local-assets', 'conteudos/floresta_cultural_heritage.jpg', '/src/assets/images/floresta_cultural_heritage_1797475757725.jpg', 'image/jpeg', 0, 'conteudos')
ON CONFLICT (storage_path) DO NOTHING;
