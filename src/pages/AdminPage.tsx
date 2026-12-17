import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  Database,
  ExternalLink,
  Film,
  Image as ImageIcon,
  KeyRound,
  LayoutDashboard,
  Loader2,
  Lock,
  LogOut,
  Mail,
  Music,
  Package,
  Plus,
  RefreshCw,
  Save,
  Settings,
  Share2,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { portalRepository } from '../services/portalRepository';
import {
  AdminWorkspaceData,
  ContentSlot,
  ContentStatus,
  CulturalEventRecord,
  MediaAssetRecord,
  MediaFolder,
  PageId,
  PortalConfig,
  ProfileRecord,
  VideoRecord,
} from '../types/portal';
import {
  isFullWhatsAppPhoneConfigured,
  normalizeWhatsAppDigits,
} from '../config/officialLinks';
import { formatCurrencyBrl, sanitizeSafeUrl } from '../utils/validation';

interface AdminPageProps {
  config: PortalConfig;
  onPublicDataChanged: () => Promise<void>;
  onNavigate: (page: PageId) => void;
}

type AdminTab =
  | 'visao-geral'
  | 'configuracoes'
  | 'redes-sociais'
  | 'conteudos'
  | 'entrevistas';

const TABS: { id: AdminTab; label: string; icon: React.FC<{ className?: string }> }[] = [
  { id: 'visao-geral', label: 'Visão geral', icon: LayoutDashboard },
  { id: 'configuracoes', label: 'Configurações do portal', icon: Settings },
  { id: 'redes-sociais', label: 'Redes sociais', icon: Share2 },
  { id: 'conteudos', label: 'Imagens e conteúdos', icon: ImageIcon },
  { id: 'entrevistas', label: 'Entrevistas e preços', icon: Package },
];

export const AdminPage: React.FC<AdminPageProps> = ({
  config,
  onPublicDataChanged,
  onNavigate,
}) => {
  const configured = portalRepository.isConfigured();

  // Auth State
  const [authLoading, setAuthLoading] = useState(true);
  const [profile, setProfile] = useState<ProfileRecord | null>(null);
  const [authMode, setAuthMode] = useState<'login' | 'forgot' | 'recovery'>('login');
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [newPasswordInput, setNewPasswordInput] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authNotice, setAuthNotice] = useState('');

  // Workspace State
  const [activeTab, setActiveTab] = useState<AdminTab>('visao-geral');
  const [workspaceLoading, setWorkspaceLoading] = useState(false);
  const [workspace, setWorkspace] = useState<AdminWorkspaceData | null>(null);
  const [draftConfig, setDraftConfig] = useState<PortalConfig>(config);
  const [savingMsg, setSavingMsg] = useState('');
  const [actionError, setActionError] = useState('');
  const [busyAction, setBusyAction] = useState(false);

  // Article Editor State
  const [editingArticle, setEditingArticle] = useState<{
    id?: string;
    slug?: string;
    category: ContentSlot['category'];
    title: string;
    subtitle: string;
    format: string;
    status: ContentStatus;
    youtubeUrl: string;
    imagePath: string;
    bodyText: string;
  } | null>(null);

  // Video Editor State
  const [editingVideo, setEditingVideo] = useState<{
    id?: string;
    slug?: string;
    category: VideoRecord['category'];
    title: string;
    subtitle: string;
    youtubeUrl: string;
    thumbnailUrl: string;
    durationLabel: string;
    status: ContentStatus;
  } | null>(null);

  // Cultural Event Editor State
  const [editingEvent, setEditingEvent] = useState<{
    id?: string;
    slug: string;
    title: string;
    subtitle: string;
    statusLabel: string;
    description: string;
    stylesText: string;
    location: string;
    eventDate: string;
    imageUrl: string;
    isActive: boolean;
  } | null>(null);

  // Media Upload State
  const [uploadFolder, setUploadFolder] = useState<MediaFolder>('conteudos');
  const [uploadTitle, setUploadTitle] = useState('');
  const [uploadAlt, setUploadAlt] = useState('');
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [copiedMediaId, setCopiedMediaId] = useState<string | null>(null);

  const flashSuccess = (msg: string) => {
    setActionError('');
    setSavingMsg(msg);
    window.setTimeout(() => setSavingMsg(''), 3200);
  };

  const loadWorkspace = useCallback(async () => {
    if (!configured) return;
    setWorkspaceLoading(true);
    setActionError('');
    try {
      const data = await portalRepository.fetchAdminWorkspaceData();
      setWorkspace(data);
      setDraftConfig(data.config);
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : 'Erro ao carregar os registros do banco de dados.',
      );
    } finally {
      setWorkspaceLoading(false);
    }
  }, [configured]);

  useEffect(() => {
    let mounted = true;
    const initAuth = async () => {
      if (!configured || !supabase) {
        if (mounted) setAuthLoading(false);
        return;
      }
      try {
        const { profile: currentProfile } = await portalRepository.getCurrentSession();
        if (!mounted) return;
        setProfile(currentProfile);
        if (
          currentProfile &&
          currentProfile.isActive &&
          (currentProfile.role === 'admin' || currentProfile.role === 'editor')
        ) {
          await loadWorkspace();
        }
      } finally {
        if (mounted) setAuthLoading(false);
      }
    };

    void initAuth();

    if (!supabase) return;
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') {
        setAuthMode('recovery');
      } else if (event === 'SIGNED_OUT') {
        setProfile(null);
        setWorkspace(null);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [configured, loadWorkspace]);

  const isStaff =
    Boolean(profile) &&
    Boolean(profile?.isActive) &&
    (profile?.role === 'admin' || profile?.role === 'editor');

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthNotice('');
    setAuthBusy(true);
    try {
      const signedProfile = await portalRepository.signInAdmin(emailInput, passwordInput);
      setProfile(signedProfile);
      setPasswordInput('');
      await loadWorkspace();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Falha na autenticação.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthNotice('');
    setAuthBusy(true);
    try {
      await portalRepository.requestPasswordReset(emailInput);
      setAuthNotice(
        'Se o e-mail estiver cadastrado, enviamos um link seguro de redefinição de senha.',
      );
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Não foi possível enviar a recuperação.',
      );
    } finally {
      setAuthBusy(false);
    }
  };

  const handleCompleteRecovery = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthNotice('');
    setAuthBusy(true);
    try {
      await portalRepository.updatePassword(newPasswordInput);
      setNewPasswordInput('');
      setAuthMode('login');
      const { profile: updatedProfile } = await portalRepository.getCurrentSession();
      setProfile(updatedProfile);
      setAuthNotice('Senha atualizada com sucesso.');
      if (
        updatedProfile &&
        updatedProfile.isActive &&
        (updatedProfile.role === 'admin' || updatedProfile.role === 'editor')
      ) {
        await loadWorkspace();
      }
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Erro ao atualizar senha.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogout = async () => {
    await portalRepository.signOut();
    setProfile(null);
    setWorkspace(null);
  };

  const runMutation = async (fn: () => Promise<void>, successMessage: string) => {
    setBusyAction(true);
    setActionError('');
    try {
      await fn();
      await Promise.all([loadWorkspace(), onPublicDataChanged()]);
      flashSuccess(successMessage);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Erro ao salvar alteração.');
    } finally {
      setBusyAction(false);
    }
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadFile) {
      setActionError('Selecione um arquivo antes de enviar.');
      return;
    }
    await runMutation(async () => {
      await portalRepository.uploadMediaAsset({
        file: uploadFile,
        folder: uploadFolder,
        title: uploadTitle || uploadFile.name,
        altText: uploadAlt,
      });
      setUploadFile(null);
      setUploadTitle('');
      setUploadAlt('');
    }, 'Arquivo enviado com sucesso.');
  };

  const handleCopyMediaUrl = async (asset: MediaAssetRecord) => {
    try {
      await navigator.clipboard.writeText(asset.publicUrl);
      setCopiedMediaId(asset.id);
      window.setTimeout(() => setCopiedMediaId(null), 2000);
    } catch {
      // Clipboard fallback ignored
    }
  };

  // ===========================================================================
  // VIEW 1: BACKEND NOT CONNECTED (NO TECHNICAL INSTRUCTIONS EXPOSED IN UI)
  // ===========================================================================
  if (!configured) {
    return (
      <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8 py-14 space-y-6">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="inline-flex items-center gap-2 text-xs font-medium text-[#B4AA99] hover:text-[#E8B145] transition-colors min-h-[40px]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Voltar à central</span>
        </button>

        <section className="rounded-2xl border border-[#D99B26]/30 bg-[#121914] p-6 sm:p-8 space-y-4">
          <div className="flex items-start gap-4">
            <Database className="h-6 w-6 text-[#E8B145] shrink-0 mt-0.5" />
            <div className="space-y-2">
              <h1 className="font-display text-2xl font-semibold text-[#F2ECE1]">
                Administração Indisponível no Momento
              </h1>
              <p className="text-sm text-[#B4AA99] leading-relaxed">
                A área administrativa exige conexão ativa com o banco de dados do servidor. O portal público segue operando normalmente.
              </p>
            </div>
          </div>
        </section>
      </div>
    );
  }

  // ===========================================================================
  // VIEW 2: LOADING SESSION
  // ===========================================================================
  if (authLoading) {
    return (
      <div className="mx-auto max-w-md px-4 py-24 text-center space-y-3">
        <Loader2 className="h-8 w-8 text-[#D99B26] animate-spin mx-auto" />
        <p className="text-sm text-[#B4AA99]">Verificando sessão administrativa...</p>
      </div>
    );
  }

  // ===========================================================================
  // VIEW 3: AUTHENTICATION GATE
  // ===========================================================================
  if (!isStaff || authMode === 'recovery') {
    const signedInNonStaff = Boolean(profile) && !isStaff && authMode !== 'recovery';

    return (
      <div className="mx-auto max-w-md px-4 py-14 space-y-6">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="inline-flex items-center gap-2 text-xs font-medium text-[#B4AA99] hover:text-[#E8B145] transition-colors min-h-[40px]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Voltar à central</span>
        </button>

        <div className="rounded-2xl border border-[#D99B26]/30 bg-[#121914] p-6 sm:p-8 space-y-6 shadow-2xl">
          <div className="space-y-2 text-center">
            <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-xl border border-[#D99B26]/30 bg-[#090E0B] text-[#E8B145]">
              <Lock className="h-5 w-5" />
            </div>
            <h1 className="font-display text-2xl font-semibold text-[#F2ECE1]">
              {authMode === 'forgot'
                ? 'Recuperar Senha'
                : authMode === 'recovery'
                  ? 'Definir Nova Senha'
                  : 'Acesso Administrativo'}
            </h1>
            <p className="text-xs text-[#B4AA99] leading-relaxed">
              Área exclusiva para administradores autorizados do Força Ancestral.
            </p>
          </div>

          {signedInNonStaff ? (
            <div className="space-y-4 text-center">
              <div className="rounded-xl border border-[#B4532A]/40 bg-[#B4532A]/10 p-4 text-xs text-[#E8846B]">
                A conta <strong>{profile?.email}</strong> não possui permissão administrativa ativa.
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-[#D99B26]/35 px-4 py-3 text-sm font-medium text-[#F2ECE1] hover:border-[#E8B145]"
              >
                <LogOut className="h-4 w-4" />
                <span>Encerrar sessão e trocar conta</span>
              </button>
            </div>
          ) : authMode === 'recovery' ? (
            <form onSubmit={handleCompleteRecovery} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#B4AA99] mb-1.5">
                  Nova senha (mínimo 8 caracteres)
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={newPasswordInput}
                  onChange={(e) => setNewPasswordInput(e.target.value)}
                  className="w-full rounded-xl border border-[#D99B26]/25 bg-[#090E0B] px-3.5 py-2.5 text-sm text-[#F2ECE1] focus:border-[#E8B145] focus:outline-none min-h-[44px]"
                />
              </div>
              {authError && <p className="text-xs text-[#E8846B]">{authError}</p>}
              {authNotice && <p className="text-xs text-[#E8B145]">{authNotice}</p>}
              <button
                type="submit"
                disabled={authBusy}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#D99B26] px-4 py-3 text-sm font-semibold text-[#090E0B] hover:bg-[#E8B145] disabled:opacity-60 min-h-[46px]"
              >
                <KeyRound className="h-4 w-4" />
                <span>{authBusy ? 'Salvando...' : 'Confirmar nova senha'}</span>
              </button>
            </form>
          ) : authMode === 'forgot' ? (
            <form onSubmit={handleForgotPassword} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#B4AA99] mb-1.5">
                  E-mail cadastrado
                </label>
                <input
                  type="email"
                  required
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="admin@sua-marca.com"
                  className="w-full rounded-xl border border-[#D99B26]/25 bg-[#090E0B] px-3.5 py-2.5 text-sm text-[#F2ECE1] focus:border-[#E8B145] focus:outline-none min-h-[44px]"
                />
              </div>
              {authError && <p className="text-xs text-[#E8846B]">{authError}</p>}
              {authNotice && <p className="text-xs text-[#E8B145]">{authNotice}</p>}
              <button
                type="submit"
                disabled={authBusy}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#D99B26] px-4 py-3 text-sm font-semibold text-[#090E0B] hover:bg-[#E8B145] disabled:opacity-60 min-h-[46px]"
              >
                <Mail className="h-4 w-4" />
                <span>{authBusy ? 'Enviando...' : 'Enviar link de recuperação'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMode('login');
                  setAuthError('');
                  setAuthNotice('');
                }}
                className="w-full text-center text-xs text-[#B4AA99] hover:text-[#E8B145]"
              >
                Voltar para o login
              </button>
            </form>
          ) : (
            <form onSubmit={handleSignIn} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#B4AA99] mb-1.5">
                  E-mail administrativo
                </label>
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="seu@email.com"
                  className="w-full rounded-xl border border-[#D99B26]/25 bg-[#090E0B] px-3.5 py-2.5 text-sm text-[#F2ECE1] focus:border-[#E8B145] focus:outline-none min-h-[44px]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#B4AA99] mb-1.5">
                  Senha
                </label>
                <input
                  type="password"
                  required
                  autoComplete="current-password"
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  className="w-full rounded-xl border border-[#D99B26]/25 bg-[#090E0B] px-3.5 py-2.5 text-sm text-[#F2ECE1] focus:border-[#E8B145] focus:outline-none min-h-[44px]"
                />
              </div>

              {authError && (
                <p className="text-xs text-[#E8846B]" role="alert">
                  {authError}
                </p>
              )}
              {authNotice && <p className="text-xs text-[#E8B145]">{authNotice}</p>}

              <button
                type="submit"
                disabled={authBusy}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#D99B26] px-4 py-3 text-sm font-semibold text-[#090E0B] hover:bg-[#E8B145] disabled:opacity-60 min-h-[46px]"
              >
                {authBusy ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Autenticando...</span>
                  </>
                ) : (
                  <span>Entrar no Painel</span>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setAuthMode('forgot');
                  setAuthError('');
                  setAuthNotice('');
                }}
                className="w-full text-center text-xs text-[#B4AA99] hover:text-[#E8B145]"
              >
                Esqueci minha senha
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  const hasFullPhone = isFullWhatsAppPhoneConfigured(draftConfig.whatsappPhone);
  const phoneDigits = normalizeWhatsAppDigits(draftConfig.whatsappPhone);

  // ===========================================================================
  // VIEW 4: AUTHENTICATED ADMIN WORKSPACE (5 ESSENTIAL TABS)
  // ===========================================================================
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="inline-flex items-center gap-2 text-xs font-medium text-[#B4AA99] hover:text-[#E8B145] transition-colors min-h-[40px]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Ver portal público</span>
        </button>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => void loadWorkspace()}
            disabled={workspaceLoading}
            className="inline-flex items-center gap-2 rounded-lg border border-[#D99B26]/25 px-3.5 py-2 text-xs font-medium text-[#B4AA99] hover:text-[#F2ECE1] min-h-[40px]"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${workspaceLoading ? 'animate-spin' : ''}`} />
            <span>Atualizar</span>
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 rounded-lg border border-[#B4532A]/40 px-3.5 py-2 text-xs font-medium text-[#E8846B] hover:bg-[#B4532A]/15 min-h-[40px]"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sair</span>
          </button>
        </div>
      </div>

      {/* Header */}
      <section className="rounded-2xl border border-[#328058]/45 bg-[#101E15] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <ShieldCheck className="h-6 w-6 text-[#E8B145] shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h1 className="font-display text-xl sm:text-2xl font-semibold text-[#F2ECE1]">
              Administração · Força Ancestral
            </h1>
            <p className="text-xs sm:text-sm text-[#B4AA99]">
              Sessão ativa: <span className="font-mono text-[#F2ECE1]">{profile?.email}</span>
            </p>
          </div>
        </div>
        {(savingMsg || actionError) && (
          <div
            className={`rounded-xl px-4 py-2 text-xs font-medium flex items-center gap-2 ${
              actionError
                ? 'border border-[#B4532A]/50 bg-[#B4532A]/15 text-[#E8846B]'
                : 'border border-[#328058]/60 bg-[#1E4D35]/40 text-[#E8B145]'
            }`}
            role="status"
          >
            {actionError ? (
              <span>{actionError}</span>
            ) : (
              <>
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{savingMsg}</span>
              </>
            )}
          </div>
        )}
      </section>

      {/* Simplified 5-Tab Navigation */}
      <div className="flex flex-wrap gap-2 border-b border-[#D99B26]/20 pb-4" role="tablist">
        {TABS.map((tab) => {
          const active = activeTab === tab.id;
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs sm:text-sm font-medium transition-colors min-h-[40px] whitespace-nowrap ${
                active
                  ? 'bg-[#D99B26] text-[#090E0B] font-semibold'
                  : 'border border-[#D99B26]/20 bg-[#121914] text-[#F2ECE1] hover:border-[#E8B145]'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Main Content Container */}
      <div className="rounded-2xl border border-[#D99B26]/25 bg-[#121914] p-6 sm:p-8">
        {workspaceLoading && !workspace ? (
          <div className="py-12 text-center space-y-2">
            <Loader2 className="h-7 w-7 text-[#D99B26] animate-spin mx-auto" />
            <p className="text-xs text-[#B4AA99]">Carregando configurações...</p>
          </div>
        ) : null}

        {/* =================================================================== */}
        {/* TAB 1: VISÃO GERAL                                                  */}
        {/* =================================================================== */}
        {activeTab === 'visao-geral' && workspace && (
          <div className="space-y-8">
            <div>
              <h2 className="font-display text-xl font-semibold text-[#F2ECE1]">
                Resumo do Portal
              </h2>
              <p className="text-xs text-[#B4AA99] mt-1">
                Acompanhe o status das configurações essenciais e acesse rapidamente os módulos de edição.
              </p>
            </div>

            {/* Admin-only pending setup alerts */}
            {(!hasFullPhone ||
              !draftConfig.whatsappCommunityInviteUrl ||
              !draftConfig.officialPortalUrl) && (
              <div className="space-y-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#E8B145]">
                  Pendências de Configuração (Visível apenas no Admin)
                </p>

                {!hasFullPhone && (
                  <div className="rounded-xl border border-[#D99B26]/45 bg-[#1D160B] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-start gap-3">
                      <AlertTriangle className="h-5 w-5 text-[#E8B145] shrink-0 mt-0.5" />
                      <div className="space-y-1 text-xs">
                        <p className="font-semibold text-[#F2ECE1]">
                          Número completo do WhatsApp comercial não configurado
                        </p>
                        <p className="text-[#B4AA99] leading-relaxed">
                          Os botões de contratação e “Saiba mais” da página de Entrevistas precisam do número completo (DDI + DDD + número) para gerar links diretos com mensagem preenchida.
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveTab('configuracoes')}
                      className="rounded-lg bg-[#D99B26] px-3.5 py-2 text-xs font-semibold text-[#090E0B] hover:bg-[#E8B145] whitespace-nowrap shrink-0"
                    >
                      Configurar número
                    </button>
                  </div>
                )}

                {!draftConfig.whatsappCommunityInviteUrl && (
                  <div className="rounded-xl border border-[#D99B26]/25 bg-[#0D130F] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1 text-xs">
                      <p className="font-semibold text-[#F2ECE1]">
                        Link de convite da Comunidade no WhatsApp pendente
                      </p>
                      <p className="text-[#B4AA99]">
                        Adicione o link oficial do grupo para ativar o botão de entrada imediata na Comunidade.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveTab('configuracoes')}
                      className="rounded-lg border border-[#D99B26]/35 px-3.5 py-2 text-xs font-medium text-[#F2ECE1] hover:border-[#E8B145] whitespace-nowrap shrink-0"
                    >
                      Configurar convite
                    </button>
                  </div>
                )}

                {!draftConfig.officialPortalUrl && (
                  <div className="rounded-xl border border-[#D99B26]/25 bg-[#0D130F] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1 text-xs">
                      <p className="font-semibold text-[#F2ECE1]">
                        Domínio oficial para compartilhamento ainda não informado
                      </p>
                      <p className="text-[#B4AA99]">
                        Defina a URL principal (ex: https://forcaancestral.com.br) para que “Compartilhar Portal” use sempre o endereço oficial.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveTab('configuracoes')}
                      className="rounded-lg border border-[#D99B26]/35 px-3.5 py-2 text-xs font-medium text-[#F2ECE1] hover:border-[#E8B145] whitespace-nowrap shrink-0"
                    >
                      Definir domínio
                    </button>
                  </div>
                )}
              </div>
            )}

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="rounded-xl border border-[#D99B26]/20 bg-[#0D130F] p-5 space-y-1">
                <p className="text-xs text-[#B4AA99]">Pacotes de Entrevistas</p>
                <p className="font-display text-3xl font-semibold text-[#F2ECE1] tabular-nums">
                  {draftConfig.packages.filter((p) => p.isActive !== false).length}
                </p>
                <p className="text-[11px] text-[#E8B145]">
                  {hasFullPhone ? 'WhatsApp direto ativo' : 'Aguardando número'}
                </p>
              </div>

              <div className="rounded-xl border border-[#D99B26]/20 bg-[#0D130F] p-5 space-y-1">
                <p className="text-xs text-[#B4AA99]">Artigos Publicados</p>
                <p className="font-display text-3xl font-semibold text-[#F2ECE1] tabular-nums">
                  {workspace.articles.filter((a) => a.dbStatus === 'published').length}
                </p>
                <p className="text-[11px] text-[#B4AA99]">
                  {workspace.articles.length} no total
                </p>
              </div>

              <div className="rounded-xl border border-[#D99B26]/20 bg-[#0D130F] p-5 space-y-1">
                <p className="text-xs text-[#B4AA99]">Vídeos Publicados</p>
                <p className="font-display text-3xl font-semibold text-[#F2ECE1] tabular-nums">
                  {workspace.videos.filter((v) => v.status === 'published').length}
                </p>
                <p className="text-[11px] text-[#B4AA99]">
                  {workspace.videos.length} no total
                </p>
              </div>

              <div className="rounded-xl border border-[#D99B26]/20 bg-[#0D130F] p-5 space-y-1">
                <p className="text-xs text-[#B4AA99]">Redes Sociais</p>
                <p className="font-display text-3xl font-semibold text-[#F2ECE1] tabular-nums">
                  {draftConfig.socialLinks.filter((s) => Boolean(s.url)).length}
                </p>
                <p className="text-[11px] text-[#B4AA99]">de {draftConfig.socialLinks.length} canais</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
              {TABS.filter((t) => t.id !== 'visao-geral').map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className="flex items-center gap-3 rounded-xl border border-[#D99B26]/20 bg-[#0D130F] p-4 text-left hover:border-[#E8B145] transition-colors"
                  >
                    <Icon className="h-5 w-5 text-[#D99B26] shrink-0" />
                    <span className="text-sm font-medium text-[#F2ECE1]">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* =================================================================== */}
        {/* TAB 2: CONFIGURAÇÕES DO PORTAL                                      */}
        {/* =================================================================== */}
        {activeTab === 'configuracoes' && (
          <div className="space-y-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-xl font-semibold text-[#F2ECE1]">
                  Configurações Gerais, Textos e WhatsApp
                </h2>
                <p className="text-xs text-[#B4AA99]">
                  Defina os textos principais, o domínio oficial para compartilhamento e os contatos do WhatsApp.
                </p>
              </div>
              <button
                type="button"
                disabled={busyAction}
                onClick={() =>
                  void runMutation(
                    () => portalRepository.saveSiteSettings(draftConfig),
                    'Configurações do portal salvas.',
                  )
                }
                className="inline-flex items-center gap-2 rounded-xl bg-[#D99B26] px-5 py-2.5 text-sm font-semibold text-[#090E0B] hover:bg-[#E8B145] disabled:opacity-60 min-h-[44px]"
              >
                <Save className="h-4 w-4" />
                <span>{busyAction ? 'Salvando...' : 'Salvar configurações'}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#B4AA99] mb-1.5">
                  Slogan da Marca
                </label>
                <input
                  type="text"
                  value={draftConfig.slogan}
                  onChange={(e) =>
                    setDraftConfig({ ...draftConfig, slogan: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#D99B26]/25 bg-[#090E0B] px-3.5 py-2.5 text-sm text-[#F2ECE1] min-h-[44px]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#B4AA99] mb-1.5">
                  Domínio Oficial do Portal (para “Compartilhar Portal”)
                </label>
                <input
                  type="url"
                  value={draftConfig.officialPortalUrl}
                  onChange={(e) =>
                    setDraftConfig({
                      ...draftConfig,
                      officialPortalUrl: e.target.value,
                    })
                  }
                  placeholder="https://forcaancestral.com.br"
                  className="w-full rounded-xl border border-[#D99B26]/25 bg-[#090E0B] px-3.5 py-2.5 text-sm text-[#F2ECE1] min-h-[44px]"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-medium text-[#B4AA99] mb-1.5">
                  Headline Principal (Hero)
                </label>
                <input
                  type="text"
                  value={draftConfig.heroHeadline}
                  onChange={(e) =>
                    setDraftConfig({ ...draftConfig, heroHeadline: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#D99B26]/25 bg-[#090E0B] px-3.5 py-2.5 text-sm text-[#F2ECE1] min-h-[44px]"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-medium text-[#B4AA99] mb-1.5">
                  Subtítulo Principal
                </label>
                <input
                  type="text"
                  value={draftConfig.heroSubheadline}
                  onChange={(e) =>
                    setDraftConfig({ ...draftConfig, heroSubheadline: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#D99B26]/25 bg-[#090E0B] px-3.5 py-2.5 text-sm text-[#F2ECE1] min-h-[44px]"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-medium text-[#B4AA99] mb-1.5">
                  Manifesto / Descrição Inicial
                </label>
                <textarea
                  rows={3}
                  value={draftConfig.heroManifesto}
                  onChange={(e) =>
                    setDraftConfig({ ...draftConfig, heroManifesto: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#D99B26]/25 bg-[#090E0B] px-3.5 py-2.5 text-sm text-[#F2ECE1]"
                />
              </div>
            </div>

            <div className="border-t border-[#D99B26]/15 pt-6 space-y-4">
              <h3 className="text-sm font-semibold text-[#E8B145]">
                WhatsApp Comercial & Comunidade
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#B4AA99] mb-1.5">
                    Número WhatsApp Completo (DDI + DDD + Número — somente dígitos)
                  </label>
                  <input
                    type="text"
                    value={draftConfig.whatsappPhone}
                    onChange={(e) =>
                      setDraftConfig({
                        ...draftConfig,
                        whatsappPhone: normalizeWhatsAppDigits(e.target.value),
                      })
                    }
                    placeholder="5511999999999"
                    className="w-full rounded-xl border border-[#D99B26]/25 bg-[#090E0B] px-3.5 py-2.5 text-sm font-mono text-[#F2ECE1] min-h-[44px]"
                  />
                  <p className="text-[11px] text-[#B4AA99] mt-1">
                    {hasFullPhone
                      ? `Ativo para links diretos: https://wa.me/${phoneDigits}?text=...`
                      : 'Informe ao menos 10 dígitos (ex: 5511999999999) para ativar os botões de contratação em Entrevistas.'}
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#B4AA99] mb-1.5">
                    Link Curto WhatsApp (Atendimento Geral)
                  </label>
                  <input
                    type="url"
                    value={draftConfig.whatsappBusinessShortUrl}
                    onChange={(e) =>
                      setDraftConfig({
                        ...draftConfig,
                        whatsappBusinessShortUrl: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-[#D99B26]/25 bg-[#090E0B] px-3.5 py-2.5 text-sm text-[#F2ECE1] min-h-[44px]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#B4AA99] mb-1.5">
                    Convite do Grupo Cultural (WhatsApp)
                  </label>
                  <input
                    type="url"
                    value={draftConfig.whatsappCommunityInviteUrl}
                    onChange={(e) =>
                      setDraftConfig({
                        ...draftConfig,
                        whatsappCommunityInviteUrl: e.target.value,
                      })
                    }
                    placeholder="https://chat.whatsapp.com/..."
                    className="w-full rounded-xl border border-[#D99B26]/25 bg-[#090E0B] px-3.5 py-2.5 text-sm text-[#F2ECE1] min-h-[44px]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#B4AA99] mb-1.5">
                    E-mail de Contato (Opcional)
                  </label>
                  <input
                    type="email"
                    value={draftConfig.contactEmail}
                    onChange={(e) =>
                      setDraftConfig({ ...draftConfig, contactEmail: e.target.value })
                    }
                    placeholder="contato@forcaancestral.com"
                    className="w-full rounded-xl border border-[#D99B26]/25 bg-[#090E0B] px-3.5 py-2.5 text-sm text-[#F2ECE1] min-h-[44px]"
                  />
                </div>
              </div>
            </div>

            {/* Cards da Página Inicial */}
            <div className="border-t border-[#D99B26]/15 pt-6 space-y-4">
              <h3 className="text-sm font-semibold text-[#E8B145]">
                Cards da Página Inicial
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {draftConfig.homepageCards.map((card, idx) => (
                  <div
                    key={card.id}
                    className="rounded-xl border border-[#D99B26]/20 bg-[#0D130F] p-5 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs text-[#D99B26]">{card.slug}</span>
                      <label className="inline-flex items-center gap-1.5 text-xs text-[#B4AA99]">
                        <input
                          type="checkbox"
                          checked={card.isPublished}
                          onChange={(e) => {
                            const updated = [...draftConfig.homepageCards];
                            updated[idx] = { ...card, isPublished: e.target.checked };
                            setDraftConfig({ ...draftConfig, homepageCards: updated });
                          }}
                          className="accent-[#D99B26]"
                        />
                        Exibir
                      </label>
                    </div>
                    <input
                      type="text"
                      value={card.title}
                      onChange={(e) => {
                        const updated = [...draftConfig.homepageCards];
                        updated[idx] = { ...card, title: e.target.value };
                        setDraftConfig({ ...draftConfig, homepageCards: updated });
                      }}
                      placeholder="Título"
                      className="w-full rounded-lg border border-[#D99B26]/20 bg-[#090E0B] px-3 py-2 text-xs text-[#F2ECE1]"
                    />
                    <textarea
                      rows={2}
                      value={card.description}
                      onChange={(e) => {
                        const updated = [...draftConfig.homepageCards];
                        updated[idx] = { ...card, description: e.target.value };
                        setDraftConfig({ ...draftConfig, homepageCards: updated });
                      }}
                      placeholder="Descrição"
                      className="w-full rounded-lg border border-[#D99B26]/20 bg-[#090E0B] px-3 py-2 text-xs text-[#F2ECE1]"
                    />
                    <input
                      type="text"
                      value={card.imageUrl}
                      onChange={(e) => {
                        const updated = [...draftConfig.homepageCards];
                        updated[idx] = { ...card, imageUrl: e.target.value };
                        setDraftConfig({ ...draftConfig, homepageCards: updated });
                      }}
                      placeholder="URL ou caminho da imagem"
                      className="w-full rounded-lg border border-[#D99B26]/20 bg-[#090E0B] px-3 py-2 text-xs font-mono text-[#F2ECE1]"
                    />
                    <button
                      type="button"
                      disabled={busyAction}
                      onClick={() =>
                        void runMutation(
                          () => portalRepository.saveHomepageCard(card),
                          `Card "${card.title}" salvo.`,
                        )
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#D99B26] px-3.5 py-2 text-xs font-semibold text-[#090E0B] hover:bg-[#E8B145]"
                    >
                      <Save className="h-3.5 w-3.5" />
                      <span>Salvar card</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Metadados SEO das Páginas */}
            <div className="border-t border-[#D99B26]/15 pt-6 space-y-4">
              <h3 className="text-sm font-semibold text-[#E8B145]">
                Títulos e Descrições das Páginas (SEO)
              </h3>
              <div className="space-y-3">
                {draftConfig.pages.map((page, idx) => (
                  <div
                    key={page.id}
                    className="rounded-xl border border-[#D99B26]/20 bg-[#0D130F] p-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
                  >
                    <div className="md:col-span-4">
                      <label className="block text-[11px] text-[#D99B26] font-mono mb-1">
                        /{page.slug === 'home' ? '' : page.slug}
                      </label>
                      <input
                        type="text"
                        value={page.metaTitle}
                        onChange={(e) => {
                          const updated = [...draftConfig.pages];
                          updated[idx] = { ...page, metaTitle: e.target.value };
                          setDraftConfig({ ...draftConfig, pages: updated });
                        }}
                        placeholder="Meta Title"
                        className="w-full rounded-lg border border-[#D99B26]/20 bg-[#090E0B] px-3 py-2 text-xs text-[#F2ECE1]"
                      />
                    </div>
                    <div className="md:col-span-6">
                      <label className="block text-[11px] text-[#B4AA99] mb-1">
                        Descrição
                      </label>
                      <input
                        type="text"
                        value={page.metaDescription}
                        onChange={(e) => {
                          const updated = [...draftConfig.pages];
                          updated[idx] = { ...page, metaDescription: e.target.value };
                          setDraftConfig({ ...draftConfig, pages: updated });
                        }}
                        placeholder="Meta Description"
                        className="w-full rounded-lg border border-[#D99B26]/20 bg-[#090E0B] px-3 py-2 text-xs text-[#F2ECE1]"
                      />
                    </div>
                    <div className="md:col-span-2 flex justify-end">
                      <button
                        type="button"
                        disabled={busyAction}
                        onClick={() =>
                          void runMutation(
                            () => portalRepository.savePageRecord(page),
                            `Página "${page.title}" salva.`,
                          )
                        }
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#D99B26]/35 px-3 py-2 text-xs font-medium text-[#F2ECE1] hover:border-[#E8B145] min-h-[38px]"
                      >
                        <Save className="h-3.5 w-3.5 text-[#D99B26]" />
                        <span>Salvar</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* =================================================================== */}
        {/* TAB 3: REDES SOCIAIS                                                */}
        {/* =================================================================== */}
        {activeTab === 'redes-sociais' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-xl font-semibold text-[#F2ECE1]">
                  Redes Sociais Oficiais
                </h2>
                <p className="text-xs text-[#B4AA99]">
                  Atualize os links oficiais exibidos no topo, Hero e rodapé do portal.
                </p>
              </div>
              <button
                type="button"
                disabled={busyAction}
                onClick={() =>
                  void runMutation(
                    () => portalRepository.saveSocialLinks(draftConfig.socialLinks),
                    'Redes sociais atualizadas.',
                  )
                }
                className="inline-flex items-center gap-2 rounded-xl bg-[#D99B26] px-5 py-2.5 text-sm font-semibold text-[#090E0B] hover:bg-[#E8B145] min-h-[44px]"
              >
                <Save className="h-4 w-4" />
                <span>Salvar redes sociais</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {draftConfig.socialLinks.map((link, idx) => (
                <div
                  key={link.id}
                  className="rounded-xl border border-[#D99B26]/20 bg-[#0D130F] p-5 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-display text-base font-semibold text-[#E8B145]">
                      {link.label}
                    </span>
                    <label className="inline-flex items-center gap-1.5 text-xs text-[#B4AA99]">
                      <input
                        type="checkbox"
                        checked={link.isActive !== false}
                        onChange={(e) => {
                          const updated = [...draftConfig.socialLinks];
                          updated[idx] = { ...link, isActive: e.target.checked };
                          setDraftConfig({ ...draftConfig, socialLinks: updated });
                        }}
                        className="accent-[#D99B26]"
                      />
                      Ativo
                    </label>
                  </div>
                  <div>
                    <label className="block text-xs text-[#B4AA99] mb-1">
                      Identificador (@handle ou rótulo)
                    </label>
                    <input
                      type="text"
                      value={link.handle}
                      onChange={(e) => {
                        const updated = [...draftConfig.socialLinks];
                        updated[idx] = { ...link, handle: e.target.value };
                        setDraftConfig({ ...draftConfig, socialLinks: updated });
                      }}
                      className="w-full rounded-lg border border-[#D99B26]/20 bg-[#090E0B] px-3 py-2 text-sm text-[#F2ECE1] min-h-[42px]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#B4AA99] mb-1">URL Oficial</label>
                    <input
                      type="url"
                      value={link.url}
                      onChange={(e) => {
                        const updated = [...draftConfig.socialLinks];
                        updated[idx] = { ...link, url: e.target.value };
                        setDraftConfig({ ...draftConfig, socialLinks: updated });
                      }}
                      placeholder="https://..."
                      className="w-full rounded-lg border border-[#D99B26]/20 bg-[#090E0B] px-3 py-2 text-sm text-[#F2ECE1] min-h-[42px]"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* =================================================================== */}
        {/* TAB 4: IMAGENS E CONTEÚDOS (BANNERS, STORAGE, CACAU DANCE, EDITORIA)*/}
        {/* =================================================================== */}
        {activeTab === 'conteudos' && workspace && (
          <div className="space-y-10">
            {/* Imagens Principais */}
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-xl font-semibold text-[#F2ECE1]">
                    Imagens Principais do Portal
                  </h2>
                  <p className="text-xs text-[#B4AA99]">
                    Substitua os caminhos dos banners ou cole URLs da biblioteca de mídia abaixo.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={busyAction}
                  onClick={() =>
                    void runMutation(
                      () => portalRepository.saveSiteSettings(draftConfig),
                      'Imagens do portal atualizadas.',
                    )
                  }
                  className="inline-flex items-center gap-2 rounded-xl bg-[#D99B26] px-4 py-2 text-xs font-semibold text-[#090E0B] hover:bg-[#E8B145] min-h-[40px]"
                >
                  <Save className="h-4 w-4" />
                  <span>Salvar imagens</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {(
                  [
                    ['heroBanner', 'Banner Principal (Hero)'],
                    ['essencia', 'Imagem Nossa Essência'],
                    ['floresta', 'Imagem Cultura da Floresta'],
                    ['cacauDance', 'Imagem Cacau Dance'],
                    ['entrevistas', 'Imagem Entrevistas'],
                    ['logoHorizontal', 'Logotipo Horizontal (Transparente)'],
                    ['logoVertical', 'Logotipo Completo Hero (Transparente)'],
                    ['symbol', 'Símbolo da Marca'],
                  ] as const
                ).map(([key, label]) => (
                  <div key={key}>
                    <label className="block text-xs text-[#B4AA99] mb-1">{label}</label>
                    <input
                      type="text"
                      value={draftConfig.images[key]}
                      onChange={(e) =>
                        setDraftConfig({
                          ...draftConfig,
                          images: { ...draftConfig.images, [key]: e.target.value },
                        })
                      }
                      className="w-full rounded-xl border border-[#D99B26]/25 bg-[#090E0B] px-3 py-2 text-xs font-mono text-[#F2ECE1] min-h-[40px]"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Biblioteca de Mídia & Upload */}
            <div className="border-t border-[#D99B26]/15 pt-8 space-y-5">
              <div>
                <h3 className="font-display text-lg font-semibold text-[#F2ECE1]">
                  Biblioteca de Imagens (Upload)
                </h3>
                <p className="text-xs text-[#B4AA99]">
                  Envie arquivos (JPG, PNG, WEBP, SVG ou PDF até 5 MB) e copie o link público para usar nas páginas ou artigos.
                </p>
              </div>

              <form
                onSubmit={handleUploadSubmit}
                className="rounded-xl border border-[#D99B26]/25 bg-[#0D130F] p-5 grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
              >
                <div className="md:col-span-3">
                  <label className="block text-xs text-[#B4AA99] mb-1">Pasta</label>
                  <select
                    value={uploadFolder}
                    onChange={(e) => setUploadFolder(e.target.value as MediaFolder)}
                    className="w-full rounded-lg border border-[#D99B26]/20 bg-[#090E0B] px-3 py-2 text-xs text-[#F2ECE1] min-h-[40px]"
                  >
                    <option value="conteudos">Conteúdos</option>
                    <option value="banners">Banners</option>
                    <option value="eventos">Eventos</option>
                    <option value="brand">Logotipos / Marca</option>
                    <option value="documentos">Documentos</option>
                    <option value="geral">Geral</option>
                  </select>
                </div>
                <div className="md:col-span-3">
                  <label className="block text-xs text-[#B4AA99] mb-1">Título</label>
                  <input
                    type="text"
                    value={uploadTitle}
                    onChange={(e) => setUploadTitle(e.target.value)}
                    placeholder="Ex: Capa Entrevista"
                    className="w-full rounded-lg border border-[#D99B26]/20 bg-[#090E0B] px-3 py-2 text-xs text-[#F2ECE1] min-h-[40px]"
                  />
                </div>
                <div className="md:col-span-4">
                  <label className="block text-xs text-[#B4AA99] mb-1">Arquivo</label>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/svg+xml,application/pdf"
                    onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
                    className="w-full text-xs text-[#B4AA99] file:mr-3 file:rounded-lg file:border-0 file:bg-[#1E4D35] file:px-3 file:py-2 file:text-xs file:font-semibold file:text-[#FAF6EE]"
                  />
                </div>
                <div className="md:col-span-2">
                  <button
                    type="submit"
                    disabled={busyAction || !uploadFile}
                    className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#D99B26] px-4 py-2 text-xs font-semibold text-[#090E0B] hover:bg-[#E8B145] disabled:opacity-50 min-h-[40px]"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    <span>Enviar</span>
                  </button>
                </div>
              </form>

              {workspace.mediaLibrary.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {workspace.mediaLibrary.map((asset) => {
                    const isImage = asset.mimeType.startsWith('image/');
                    return (
                      <div
                        key={asset.id}
                        className="rounded-xl border border-[#D99B26]/20 bg-[#0D130F] overflow-hidden flex flex-col justify-between"
                      >
                        {isImage ? (
                          <div className="aspect-[16/10] bg-[#090E0B] overflow-hidden">
                            <img
                              src={asset.publicUrl}
                              alt={asset.altText || asset.title}
                              className="h-full w-full object-cover"
                            />
                          </div>
                        ) : (
                          <div className="aspect-[16/10] bg-[#090E0B] flex items-center justify-center text-xs font-mono text-[#D99B26]">
                            {asset.mimeType}
                          </div>
                        )}
                        <div className="p-4 space-y-2.5">
                          <p className="text-xs font-semibold text-[#F2ECE1] truncate">
                            {asset.title}
                          </p>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => void handleCopyMediaUrl(asset)}
                              className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#D99B26]/25 px-2.5 py-1.5 text-xs text-[#F2ECE1] hover:border-[#E8B145]"
                            >
                              {copiedMediaId === asset.id ? (
                                <>
                                  <Check className="h-3.5 w-3.5 text-[#E8B145]" />
                                  <span>Copiado</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="h-3.5 w-3.5 text-[#D99B26]" />
                                  <span>Copiar URL</span>
                                </>
                              )}
                            </button>
                            <button
                              type="button"
                              disabled={busyAction}
                              onClick={() => {
                                if (window.confirm(`Remover "${asset.title}"?`)) {
                                  void runMutation(
                                    () => portalRepository.deleteMediaAsset(asset),
                                    'Arquivo removido.',
                                  );
                                }
                              }}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#B4532A]/40 text-[#E8846B] hover:bg-[#B4532A]/15"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Evento Cultural (Cacau Dance) */}
            <div className="border-t border-[#D99B26]/15 pt-8 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Music className="h-4 w-4 text-[#D99B26]" />
                  <h3 className="font-display text-lg font-semibold text-[#F2ECE1]">
                    Evento Cultural (Cacau Dance)
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setEditingEvent({
                      slug: '',
                      title: '',
                      subtitle: 'Festas conscientes • Música • Ecstatic Dance',
                      statusLabel: 'EM BREVE',
                      description: '',
                      stylesText:
                        'Ecstatic Dance, Downtempo, Afro House, Organic House, Ritmos Ancestrais',
                      location: '',
                      eventDate: '',
                      imageUrl: draftConfig.images.cacauDance,
                      isActive: true,
                    })
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#D99B26]/30 px-3 py-1.5 text-xs font-medium text-[#E8B145]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Novo evento</span>
                </button>
              </div>

              {editingEvent && (
                <div className="rounded-xl border border-[#E8B145]/40 bg-[#0D130F] p-5 space-y-3">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <input
                      type="text"
                      placeholder="Título"
                      value={editingEvent.title}
                      onChange={(e) =>
                        setEditingEvent({ ...editingEvent, title: e.target.value })
                      }
                      className="rounded-lg border border-[#D99B26]/20 bg-[#090E0B] px-3 py-2 text-xs text-[#F2ECE1]"
                    />
                    <input
                      type="text"
                      placeholder="Status (ex: EM BREVE)"
                      value={editingEvent.statusLabel}
                      onChange={(e) =>
                        setEditingEvent({ ...editingEvent, statusLabel: e.target.value })
                      }
                      className="rounded-lg border border-[#D99B26]/20 bg-[#090E0B] px-3 py-2 text-xs text-[#F2ECE1]"
                    />
                    <input
                      type="text"
                      placeholder="Local / Cidade"
                      value={editingEvent.location}
                      onChange={(e) =>
                        setEditingEvent({ ...editingEvent, location: e.target.value })
                      }
                      className="rounded-lg border border-[#D99B26]/20 bg-[#090E0B] px-3 py-2 text-xs text-[#F2ECE1]"
                    />
                    <input
                      type="date"
                      value={editingEvent.eventDate}
                      onChange={(e) =>
                        setEditingEvent({ ...editingEvent, eventDate: e.target.value })
                      }
                      className="rounded-lg border border-[#D99B26]/20 bg-[#090E0B] px-3 py-2 text-xs text-[#F2ECE1]"
                    />
                    <input
                      type="text"
                      placeholder="Estilos separados por vírgula"
                      value={editingEvent.stylesText}
                      onChange={(e) =>
                        setEditingEvent({ ...editingEvent, stylesText: e.target.value })
                      }
                      className="md:col-span-2 rounded-lg border border-[#D99B26]/20 bg-[#090E0B] px-3 py-2 text-xs text-[#F2ECE1]"
                    />
                  </div>
                  <textarea
                    rows={3}
                    placeholder="Descrição do evento"
                    value={editingEvent.description}
                    onChange={(e) =>
                      setEditingEvent({ ...editingEvent, description: e.target.value })
                    }
                    className="w-full rounded-lg border border-[#D99B26]/20 bg-[#090E0B] px-3 py-2 text-xs text-[#F2ECE1]"
                  />
                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={busyAction}
                      onClick={() => {
                        const payload: CulturalEventRecord = {
                          id: editingEvent.id || editingEvent.slug || 'cacau-dance',
                          slug: editingEvent.slug,
                          title: editingEvent.title,
                          subtitle: editingEvent.subtitle,
                          statusLabel: editingEvent.statusLabel,
                          description: editingEvent.description,
                          styles: editingEvent.stylesText
                            .split(',')
                            .map((s) => s.trim())
                            .filter(Boolean),
                          eventDate: editingEvent.eventDate || null,
                          location: editingEvent.location,
                          imageUrl: editingEvent.imageUrl,
                          isActive: editingEvent.isActive,
                        };
                        void runMutation(async () => {
                          await portalRepository.upsertCulturalEvent(payload);
                          setEditingEvent(null);
                        }, 'Evento cultural salvo.');
                      }}
                      className="rounded-lg bg-[#D99B26] px-4 py-2 text-xs font-semibold text-[#090E0B]"
                    >
                      Salvar evento
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingEvent(null)}
                      className="rounded-lg border border-[#D99B26]/25 px-4 py-2 text-xs text-[#B4AA99]"
                    >
                      Cancelar
                    </button>
                  </div>
                </div>
              )}

              <div className="space-y-2.5">
                {workspace.culturalEvents.map((ev) => (
                  <div
                    key={ev.id}
                    className="rounded-xl border border-[#D99B26]/20 bg-[#0D130F] p-4 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-display text-sm font-semibold text-[#F2ECE1]">
                          {ev.title}
                        </span>
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-[#E8B145]">
                          {ev.statusLabel}
                        </span>
                      </div>
                      <p className="text-xs text-[#B4AA99]">{ev.description}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setEditingEvent({
                          id: ev.id,
                          slug: ev.slug,
                          title: ev.title,
                          subtitle: ev.subtitle,
                          statusLabel: ev.statusLabel,
                          description: ev.description,
                          stylesText: ev.styles.join(', '),
                          location: ev.location,
                          eventDate: ev.eventDate ? ev.eventDate.slice(0, 10) : '',
                          imageUrl: ev.imageUrl,
                          isActive: ev.isActive,
                        })
                      }
                      className="rounded-lg border border-[#D99B26]/30 px-3 py-1.5 text-xs font-medium text-[#F2ECE1] hover:border-[#E8B145]"
                    >
                      Editar
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Artigos & Vídeos */}
            <div className="border-t border-[#D99B26]/15 pt-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Artigos */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-lg font-semibold text-[#F2ECE1]">
                    Artigos Editoriais ({workspace.articles.length})
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      setEditingArticle({
                        category: 'floresta',
                        title: '',
                        subtitle: '',
                        format: 'Artigo Editorial',
                        status: 'published',
                        youtubeUrl: '',
                        imagePath: draftConfig.images.floresta,
                        bodyText: '',
                      })
                    }
                    className="inline-flex items-center gap-1 rounded-lg bg-[#D99B26] px-3 py-1.5 text-xs font-semibold text-[#090E0B]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Novo artigo</span>
                  </button>
                </div>

                {editingArticle && (
                  <div className="rounded-xl border border-[#E8B145]/40 bg-[#0D130F] p-4 space-y-3">
                    <input
                      type="text"
                      placeholder="Título do artigo"
                      value={editingArticle.title}
                      onChange={(e) =>
                        setEditingArticle({ ...editingArticle, title: e.target.value })
                      }
                      className="w-full rounded-lg border border-[#D99B26]/20 bg-[#090E0B] px-3 py-2 text-xs text-[#F2ECE1]"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <select
                        value={editingArticle.category}
                        onChange={(e) =>
                          setEditingArticle({
                            ...editingArticle,
                            category: e.target.value as ContentSlot['category'],
                          })
                        }
                        className="rounded-lg border border-[#D99B26]/20 bg-[#090E0B] px-2.5 py-2 text-xs text-[#F2ECE1]"
                      >
                        <option value="entrevistas">Entrevistas</option>
                        <option value="floresta">Cultura da Floresta</option>
                        <option value="bastidores">Bastidores & Eventos</option>
                      </select>
                      <select
                        value={editingArticle.status}
                        onChange={(e) =>
                          setEditingArticle({
                            ...editingArticle,
                            status: e.target.value as ContentStatus,
                          })
                        }
                        className="rounded-lg border border-[#D99B26]/20 bg-[#090E0B] px-2.5 py-2 text-xs text-[#F2ECE1]"
                      >
                        <option value="published">Publicado</option>
                        <option value="draft">Rascunho</option>
                        <option value="archived">Arquivado</option>
                      </select>
                    </div>
                    <input
                      type="text"
                      placeholder="Subtítulo"
                      value={editingArticle.subtitle}
                      onChange={(e) =>
                        setEditingArticle({ ...editingArticle, subtitle: e.target.value })
                      }
                      className="w-full rounded-lg border border-[#D99B26]/20 bg-[#090E0B] px-3 py-2 text-xs text-[#F2ECE1]"
                    />
                    <input
                      type="url"
                      placeholder="URL do YouTube (opcional)"
                      value={editingArticle.youtubeUrl}
                      onChange={(e) =>
                        setEditingArticle({
                          ...editingArticle,
                          youtubeUrl: e.target.value,
                        })
                      }
                      className="w-full rounded-lg border border-[#D99B26]/20 bg-[#090E0B] px-3 py-2 text-xs text-[#F2ECE1]"
                    />
                    <input
                      type="text"
                      placeholder="URL da imagem de capa"
                      value={editingArticle.imagePath}
                      onChange={(e) =>
                        setEditingArticle({ ...editingArticle, imagePath: e.target.value })
                      }
                      className="w-full rounded-lg border border-[#D99B26]/20 bg-[#090E0B] px-3 py-2 text-xs font-mono text-[#F2ECE1]"
                    />
                    <textarea
                      rows={4}
                      placeholder="Parágrafos separados por uma linha em branco..."
                      value={editingArticle.bodyText}
                      onChange={(e) =>
                        setEditingArticle({ ...editingArticle, bodyText: e.target.value })
                      }
                      className="w-full rounded-lg border border-[#D99B26]/20 bg-[#090E0B] px-3 py-2 text-xs text-[#F2ECE1]"
                    />
                    <div className="flex gap-2">
                      <button
                        type="button"
                        disabled={busyAction}
                        onClick={() =>
                          void runMutation(async () => {
                            await portalRepository.upsertArticle({
                              ...editingArticle,
                              articleBody: editingArticle.bodyText.split(/\n\s*\n/),
                            });
                            setEditingArticle(null);
                          }, 'Artigo salvo.')
                        }
                        className="rounded-lg bg-[#D99B26] px-4 py-2 text-xs font-semibold text-[#090E0B]"
                      >
                        Salvar artigo
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingArticle(null)}
                        className="rounded-lg border border-[#D99B26]/25 px-4 py-2 text-xs text-[#B4AA99]"
                      >
                        Cancelar
                      </button>
                    </div>
                  </div>
                )}

                <div className="space-y-2.5">
                  {workspace.articles.map((art) => (
                    <div
                      key={art.id}
                      className="rounded-xl border border-[#D99B26]/20 bg-[#0D130F] p-4 flex items-start justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-sm text-[#F2ECE1]">
                            {art.title}
                          </span>
                          <span className="text-[10px] font-mono uppercase text-[#E8B145]">
                            {art.dbStatus}
                          </span>
                        </div>
                        <p className="text-xs text-[#B4AA99]">{art.subtitle}</p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            setEditingArticle({
                              id: art.id,
                              slug: art.slug,
                              category: art.category,
                              title: art.title,
                              subtitle: art.subtitle,
                              format: art.format,
                              status: art.dbStatus || 'published',
                              youtubeUrl: art.youtubeUrl,
                              imagePath: art.imagePath,
                              bodyText: art.articleBody.join('\n\n'),
                            })
                          }
                          className="rounded-lg border border-[#D99B26]/25 px-2.5 py-1.5 text-xs text-[#F2ECE1]"
                        >
                          Editar
                        </button>
                        <button
                          type="button"
                          disabled={busyAction}
                          onClick={() => {
                            if (window.confirm(`Excluir artigo "${art.title}"?`)) {
                              void runMutation(
                                () => portalRepository.deleteArticle(art.id),
                                'Artigo excluído.',
                              );
                            }
                          }}
                          className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[#B4532A]/40 text-[#E8846B]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Vídeos */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-lg font-semibold text-[#F2ECE1] flex items-center gap-2">
                    <Film className="h-4 w-4 text-[#D99B26]" />
                    <span>Vídeos do YouTube ({workspace.videos.length})</span>
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      setEditingVideo({
                        category: 'entrevistas',
                        title: '',
                        subtitle: '',
                        youtubeUrl: '',
                        thumbnailUrl: draftConfig.images.entrevistas,
                        durationLabel: '',
                        status: 'published',
                      })
                    }
                    className="inline-flex items-center gap-1 rounded-lg bg-[#D99B26] px-3 py-1.5 text-xs font-semibold text-[#090E0B]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Novo vídeo</span>
                  </button>
                </div>

                {editingVideo && (
                  <div className="rounded-xl border border-[#E8B145]/40 bg-[#0D130F] p-4 space-y-3">
                    <input
                      type="text"
                      placeholder="Título do vídeo"
                      value={editingVideo.title}
                      onChange={(e) =>
                        setEditingVideo({ ...editingVideo, title: e.target.value })
                      }
                      className="w-full rounded-lg border border-[#D99B26]/20 bg-[#090E0B] px-3 py-2 text-xs text-[#F2ECE1]"
                    />
                    <input
                      type="url"
                      placeholder="URL do YouTube (https://...)"
                      value={editingVideo.youtubeUrl}
                      onChange={(e) =>
                        setEditingVideo({ ...editingVideo, youtubeUrl: e.target.value })
                      }
                      className="w-full rounded-lg border border-[#D99B26]/20 bg-[#090E0B] px-3 py-2 text-xs text-[#F2ECE1]"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <select
                        value={editingVideo.category}
                        onChange={(e) =>
                          setEditingVideo({
                            ...editingVideo,
                            category: e.target.value as VideoRecord['category'],
                          })
                        }
                        className="rounded-lg border border-[#D99B26]/20 bg-[#090E0B] px-2.5 py-2 text-xs text-[#F2ECE1]"
                      >
                        <option value="entrevistas">Entrevistas</option>
                        <option value="floresta">Cultura da Floresta</option>
                        <option value="bastidores">Bastidores & Eventos</option>
                      </select>
                      <select
                        value={editingVideo.status}
                        onChange={(e) =>
                          setEditingVideo({
                            ...editingVideo,
                            status: e.target.value as ContentStatus,
                          })
                        }
                        className="rounded-lg border border-[#D99B26]/20 bg-[#090E0B] px-2.5 py-2 text-xs text-[#F2ECE1]"
                      >
                        <option value="published">Publicado</option>
                        <option value="draft">Rascunho</option>
                      </select>
                    </div>
                    <input
                      type="text"
                      placeholder="Subtítulo / descrição breve"
                      value={editingVideo.subtitle}
                      onChange={(e) =>
                        setEditingVideo({ ...editingVideo, subtitle: e.target.value })
                      }
                      className="w-full rounded-lg border border-[#D99B26]/20 bg-[#090E0B] px-3 py-2 text-xs text-[#F2ECE1]"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        placeholder="URL da miniatura"
                        value={editingVideo.thumbnailUrl}
                        onChange={(e) =>
                          setEditingVideo({
                            ...editingVideo,
                            thumbnailUrl: e.target.value,
                          })
                        }
                        className="rounded-lg border border-[#D99B26]/20 bg-[#090E0B] px-3 py-2 text-xs font-mono text-[#F2ECE1]"
                      />
                      <input
                        type="text"
                        placeholder="Duração (ex: 32 min)"
                        value={editingVideo.durationLabel}
                        onChange={(e) =>
                          setEditingVideo({
                            ...editingVideo,
                            durationLabel: e.target.value,
                          })
                        }
                        className="rounded-lg border border-[#D99B26]/20 bg-[#090E0B] px-3 py-2 text-xs text-[#F2ECE1]"
                      />
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        disabled={busyAction}
                        onClick={() =>
                          void runMutation(async () => {
                            await portalRepository.upsertVideo(editingVideo);
                            setEditingVideo(null);
                          }, 'Vídeo salvo.')
                        }
                        className="rounded-lg bg-[#D99B26] px-4 py-2 text-xs font-semibold text-[#090E0B]"
                      >
                        Salvar vídeo
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingVideo(null)}
                        className="rounded-lg border border-[#D99B26]/25 px-4 py-2 text-xs text-[#B4AA99]"
                      >
                        Cancelar
                      </button>
                    </div>
                  </div>
                )}

                {workspace.videos.length === 0 ? (
                  <div className="rounded-xl border border-[#D99B26]/15 bg-[#0D130F] p-5 text-xs text-[#B4AA99]">
                    Nenhum vídeo cadastrado ainda.
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {workspace.videos.map((vid) => {
                      const safeYt = sanitizeSafeUrl(vid.youtubeUrl);
                      return (
                        <div
                          key={vid.id}
                          className="rounded-xl border border-[#D99B26]/20 bg-[#0D130F] p-4 flex items-start justify-between gap-3"
                        >
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="font-semibold text-sm text-[#F2ECE1]">
                                {vid.title}
                              </span>
                              <span className="text-[10px] font-mono uppercase text-[#E8B145]">
                                {vid.status}
                              </span>
                            </div>
                            <p className="text-xs text-[#B4AA99]">{vid.subtitle}</p>
                            {safeYt && (
                              <a
                                href={safeYt}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-[11px] text-[#E8B145] hover:underline"
                              >
                                <ExternalLink className="h-3 w-3" />
                                <span>Abrir no YouTube</span>
                              </a>
                            )}
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() =>
                                setEditingVideo({
                                  id: vid.id,
                                  slug: vid.slug,
                                  category: vid.category,
                                  title: vid.title,
                                  subtitle: vid.subtitle,
                                  youtubeUrl: vid.youtubeUrl,
                                  thumbnailUrl: vid.thumbnailUrl,
                                  durationLabel: vid.durationLabel,
                                  status: vid.status,
                                })
                              }
                              className="rounded-lg border border-[#D99B26]/25 px-2.5 py-1.5 text-xs text-[#F2ECE1]"
                            >
                              Editar
                            </button>
                            <button
                              type="button"
                              disabled={busyAction}
                              onClick={() => {
                                if (window.confirm(`Excluir vídeo "${vid.title}"?`)) {
                                  void runMutation(
                                    () => portalRepository.deleteVideo(vid.id),
                                    'Vídeo excluído.',
                                  );
                                }
                              }}
                              className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[#B4532A]/40 text-[#E8846B]"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* =================================================================== */}
        {/* TAB 5: ENTREVISTAS E PREÇOS                                         */}
        {/* =================================================================== */}
        {activeTab === 'entrevistas' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-xl font-semibold text-[#F2ECE1]">
                  Pacotes de Entrevistas & Preços
                </h2>
                <p className="text-xs text-[#B4AA99]">
                  Gerencie valores, entregas e mensagens personalizadas enviadas diretamente ao WhatsApp.
                </p>
              </div>
              <button
                type="button"
                disabled={busyAction}
                onClick={() =>
                  void runMutation(
                    () => portalRepository.saveInterviewPackages(draftConfig.packages),
                    'Pacotes de entrevistas atualizados.',
                  )
                }
                className="inline-flex items-center gap-2 rounded-xl bg-[#D99B26] px-5 py-2.5 text-sm font-semibold text-[#090E0B] hover:bg-[#E8B145] min-h-[44px]"
              >
                <Save className="h-4 w-4" />
                <span>Salvar pacotes</span>
              </button>
            </div>

            {!hasFullPhone && (
              <div className="rounded-xl border border-[#D99B26]/40 bg-[#1D160B] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <p className="text-[#F2ECE1]">
                  Configure o número completo do WhatsApp em <strong>Configurações do portal</strong> para ativar os links diretos nos botões de contratação.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab('configuracoes')}
                  className="rounded-lg border border-[#D99B26]/40 px-3 py-1.5 text-xs font-medium text-[#E8B145] whitespace-nowrap"
                >
                  Ir para Configurações
                </button>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              {draftConfig.packages.map((pkg, idx) => (
                <div
                  key={pkg.id}
                  className="rounded-xl border border-[#D99B26]/20 bg-[#0D130F] p-5 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-display text-lg font-semibold text-[#E8B145]">
                      {pkg.name}
                    </span>
                    <span className="text-xs font-mono text-[#F2ECE1]">
                      {formatCurrencyBrl(pkg.priceBrl)}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="block text-[11px] text-[#B4AA99] mb-1">
                        Valor (R$)
                      </label>
                      <input
                        type="number"
                        value={pkg.priceBrl}
                        onChange={(e) => {
                          const updated = [...draftConfig.packages];
                          updated[idx] = {
                            ...pkg,
                            priceBrl: Number(e.target.value) || 0,
                          };
                          setDraftConfig({ ...draftConfig, packages: updated });
                        }}
                        className="w-full rounded-lg border border-[#D99B26]/20 bg-[#090E0B] px-2.5 py-2 text-xs font-mono text-[#F2ECE1]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-[#B4AA99] mb-1">
                        Minutos
                      </label>
                      <input
                        type="number"
                        value={pkg.durationMinutes}
                        onChange={(e) => {
                          const updated = [...draftConfig.packages];
                          updated[idx] = {
                            ...pkg,
                            durationMinutes: Number(e.target.value) || 10,
                          };
                          setDraftConfig({ ...draftConfig, packages: updated });
                        }}
                        className="w-full rounded-lg border border-[#D99B26]/20 bg-[#090E0B] px-2.5 py-2 text-xs font-mono text-[#F2ECE1]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-[#B4AA99] mb-1">
                        Cortes
                      </label>
                      <input
                        type="number"
                        value={pkg.cutsCount}
                        onChange={(e) => {
                          const updated = [...draftConfig.packages];
                          updated[idx] = {
                            ...pkg,
                            cutsCount: Number(e.target.value) || 1,
                          };
                          setDraftConfig({ ...draftConfig, packages: updated });
                        }}
                        className="w-full rounded-lg border border-[#D99B26]/20 bg-[#090E0B] px-2.5 py-2 text-xs font-mono text-[#F2ECE1]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] text-[#B4AA99] mb-1">
                      Resumo do Pacote
                    </label>
                    <textarea
                      rows={2}
                      value={pkg.summary}
                      onChange={(e) => {
                        const updated = [...draftConfig.packages];
                        updated[idx] = { ...pkg, summary: e.target.value };
                        setDraftConfig({ ...draftConfig, packages: updated });
                      }}
                      className="w-full rounded-lg border border-[#D99B26]/20 bg-[#090E0B] px-2.5 py-2 text-xs text-[#F2ECE1]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] text-[#B4AA99] mb-1">
                      Entregas (1 por linha)
                    </label>
                    <textarea
                      rows={4}
                      value={pkg.features.join('\n')}
                      onChange={(e) => {
                        const updated = [...draftConfig.packages];
                        updated[idx] = {
                          ...pkg,
                          features: e.target.value.split('\n').filter(Boolean),
                        };
                        setDraftConfig({ ...draftConfig, packages: updated });
                      }}
                      className="w-full rounded-lg border border-[#D99B26]/20 bg-[#090E0B] px-2.5 py-2 text-xs text-[#F2ECE1]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] text-[#B4AA99] mb-1">
                      Mensagem WhatsApp Personalizada (opcional)
                    </label>
                    <textarea
                      rows={3}
                      value={pkg.whatsappTemplate || ''}
                      onChange={(e) => {
                        const updated = [...draftConfig.packages];
                        updated[idx] = { ...pkg, whatsappTemplate: e.target.value };
                        setDraftConfig({ ...draftConfig, packages: updated });
                      }}
                      placeholder="Deixe vazio para usar a mensagem oficial padrão do pacote."
                      className="w-full rounded-lg border border-[#D99B26]/20 bg-[#090E0B] px-2.5 py-2 text-xs text-[#F2ECE1]"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
