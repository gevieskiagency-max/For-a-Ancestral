# Configuração Backend Supabase — Portal FORÇA ANCESTRAL

Este diretório contém as migrations SQL completas para transformar o portal **FORÇA ANCESTRAL** em uma aplicação full-stack segura em produção com **PostgreSQL**, **Supabase Auth**, **Row Level Security (RLS)** e **Supabase Storage**.

## 1. Pré-requisitos e Variáveis de Ambiente

1. Crie um projeto no [Supabase](https://supabase.com/).
2. Em **Project Settings → API**, copie:
   - `Project URL` → configure como `VITE_SUPABASE_URL`
   - `anon / public key` → configure como `VITE_SUPABASE_ANON_KEY`
3. Defina essas variáveis no `.env` local (ou nos Secrets / Environment Variables da plataforma de hospedagem). Consulte o arquivo `/.env.example`.
4. **Segurança crítica**: **nunca** utilize `SUPABASE_SERVICE_ROLE_KEY` em variáveis `VITE_*` ou em arquivos importados pelo frontend.

## 2. Execução das Migrations SQL (Ordem Obrigatória)

No **SQL Editor** do painel do Supabase, execute os scripts exatamente nesta sequência:

1. `/supabase/migrations/001_initial_schema.sql` — Cria todas as 14 tabelas (`profiles`, `site_settings`, `social_links`, `pages`, `homepage_cards`, `interview_packages`, `articles`, `videos`, `cultural_events`, `media_library`, `partners`, `leads`, `analytics_events`, `audit_logs`), índices, triggers de `updated_at` e bloqueio de auto-promoção de privilégios.
2. `/supabase/migrations/002_rls_policies.sql` — Ativa **Row Level Security (RLS)** em todas as 14 tabelas, liberando leitura pública somente para conteúdos publicados e restringindo gestão/leads/auditoria exclusivamente a usuários com papel `admin` ou `editor` ativo.
3. `/supabase/migrations/003_storage_buckets.sql` — Cria o bucket `forca-ancestral-media` (limite 5 MB, formatos `JPG`, `PNG`, `WEBP`, `SVG`, `PDF`) com políticas de acesso seguro.
4. `/supabase/migrations/004_seed_data.sql` — Popula de forma idempotente os textos oficiais, links aprovados, pacotes de entrevistas (`R$ 297`, `R$ 597`, `R$ 997`), evento **Cacau Dance**, artigos iniciais e ativos de mídia.

## 3. Criação Segura do Primeiro Administrador

Por segurança, novos usuários cadastrados via Auth recebem automaticamente o papel **`viewer`** (sem acesso ao painel administrativo). Para criar o primeiro administrador:

1. No painel do Supabase, acesse **Authentication → Users → Add user** e crie a conta do administrador com um **e-mail real** e uma **senha forte** (ou cadastre via recuperação/convite por e-mail).
2. Em seguida, no **SQL Editor** (que executa com privilégio administrativo no banco), execute o comando substituindo pelo e-mail real cadastrado:

```sql
UPDATE public.profiles
SET role = 'admin',
    full_name = 'Administrador Força Ancestral',
    is_active = TRUE
WHERE email = LOWER('SEU_EMAIL_REAL@DOMINIO.COM');
```

3. Acesse `#/admin` no portal e entre com o e-mail e a senha definidos no Supabase Auth.

## 4. Recuperação de Senha e Redirecionamento

Em **Authentication → URL Configuration**:
- Adicione a URL do portal em **Site URL** e em **Redirect URLs** (ex.: `https://seu-dominio.com/` e `http://localhost:3000/`).
- Ao solicitar recuperação de senha na tela `#/admin`, o usuário receberá o link oficial do Supabase Auth para redefinir a senha com segurança.
