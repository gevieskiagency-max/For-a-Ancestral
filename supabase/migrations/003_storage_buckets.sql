-- =============================================================================
-- FORÇA ANCESTRAL — Migration 003: Supabase Storage (Bucket e Políticas)
-- =============================================================================

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'forca-ancestral-media',
  'forca-ancestral-media',
  TRUE,
  5242880, -- 5 MB por arquivo
  ARRAY[
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/svg+xml',
    'application/pdf'
  ]
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Leitura pública controlada apenas para o bucket oficial do portal
DROP POLICY IF EXISTS "storage_forca_ancestral_public_read" ON storage.objects;
CREATE POLICY "storage_forca_ancestral_public_read" ON storage.objects
  FOR SELECT TO anon, authenticated
  USING (bucket_id = 'forca-ancestral-media');

-- Upload exclusivo para equipe autorizada (admin/editor)
DROP POLICY IF EXISTS "storage_forca_ancestral_staff_insert" ON storage.objects;
CREATE POLICY "storage_forca_ancestral_staff_insert" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'forca-ancestral-media' AND public.is_staff());

-- Atualização exclusiva para equipe autorizada
DROP POLICY IF EXISTS "storage_forca_ancestral_staff_update" ON storage.objects;
CREATE POLICY "storage_forca_ancestral_staff_update" ON storage.objects
  FOR UPDATE TO authenticated
  USING (bucket_id = 'forca-ancestral-media' AND public.is_staff())
  WITH CHECK (bucket_id = 'forca-ancestral-media' AND public.is_staff());

-- Exclusão exclusiva para administradores ou editores autorizados
DROP POLICY IF EXISTS "storage_forca_ancestral_staff_delete" ON storage.objects;
CREATE POLICY "storage_forca_ancestral_staff_delete" ON storage.objects
  FOR DELETE TO authenticated
  USING (bucket_id = 'forca-ancestral-media' AND public.is_staff());
