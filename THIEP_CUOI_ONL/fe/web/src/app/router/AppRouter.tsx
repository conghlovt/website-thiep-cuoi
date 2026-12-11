import { Suspense, lazy, useEffect, useState, type ReactNode } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate, useParams } from 'react-router-dom';
import { cardPreviewCoordinator } from '../../components/common/card-preview/cardPreviewCoordinator';
import { getStoredToken } from '../../services/apiClient';
import { rememberTemplate } from '../../services/templateSelection';
import { useEditorAccountScope } from '../../features/lovea-editor/useEditorAccountScope';
import { Footer } from '../../components/layout/Footer';
import { Header } from '../../components/layout/Header';
import { HomePage } from '../../pages/HomePage';
import { WEDDING_TEMPLATES } from '../../services/catalogData';
import { getAllTemplates, loadPublicTemplateCatalog } from '../../services/catalogService';
import type { WeddingTemplate } from '../../types/domain';
import { PublicRouteState } from '../../components/common/PublicRouteState';
import '../../styles/lovea-public-system.css';
import '../../styles/lovea-public-world.css';

const InvitationDemoModal = lazy(() => import('../../components/common/InvitationDemoModal')
  .then(module => ({ default: module.InvitationDemoModal })));

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const frame = requestAnimationFrame(() => document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start' }));
      return () => cancelAnimationFrame(frame);
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname, hash]);
  return null;
}

const TemplatesPage = lazy(() =>
  import('../../pages/TemplatesPage').then((m) => ({ default: m.TemplatesPage }))
);
const PlansPage = lazy(() => import('../../features/marketing/pages/PlansPage').then(m => ({default: m.PlansPage})));
const CheckoutPage = lazy(() => import('../../features/marketing/pages/CheckoutPage').then(m => ({default: m.CheckoutPage})));
const CatalogPage = lazy(() => import('../../features/marketing/pages/CatalogPage').then(m => ({default: m.CatalogPage})));
const AboutPage = lazy(() => import('../../features/marketing/pages/AboutPage').then(m => ({default: m.AboutPage})));
const SupportPage = lazy(() => import('../../features/marketing/pages/SupportPage').then(m => ({default: m.SupportPage})));
const AccountPage = lazy(() => import('../../features/marketing/pages/AccountPage').then(m => ({default: m.AccountPage})));
const GuidePage = lazy(() =>
  import('../../pages/GuidePage').then((m) => ({ default: m.GuidePage }))
);
const LegalPage = lazy(() =>
  import('../../pages/LegalPage').then((m) => ({ default: m.LegalPage }))
);
const InvitationViewPage = lazy(() =>
  import('../../pages/InvitationViewPage').then((m) => ({ default: m.InvitationViewPage }))
);
const LoveaEditorPage = lazy(() =>
  import('../../features/lovea-editor/LoveaEditorPage').then((m) => ({
    default: m.LoveaEditorPage,
  }))
);
const AccountDashboard = lazy(() => import('../../features/account-dashboard/AccountDashboard').then(module => ({ default: module.AccountDashboard })));
const TemplateFeedPreviewPage = lazy(() =>
  import('../../pages/TemplateFeedPreviewPage').then((m) => ({
    default: m.TemplateFeedPreviewPage,
  }))
);

function RouteLoadingFallback() {
  return (
    <div role="status" className="mx-auto max-w-7xl px-4 py-16 text-center">
      <div className="mx-auto h-10 w-10 animate-spin rounded-full border-2 border-[#8b5e5e] border-t-transparent" />
      <p className="mt-3 text-xs text-[#766b68]">Đang tải trang...</p>
    </div>
  );
}

function AuthenticatedEditor({ children }: { children: ReactNode }) {
  const scope = useEditorAccountScope();
  const { templateId } = useParams<{ templateId?: string }>();
  useEffect(() => { if (templateId) rememberTemplate(templateId); }, [templateId]);
  return scope === 'guest' || scope === 'invalid-session' ? <Navigate to="/dang-nhap" replace /> : children;
}

function CatalogTemplateRoute({ children }: { children: ReactNode }) {
  const { slug, templateId } = useParams<{ slug?: string; templateId?: string }>();
  const location = useLocation();
  const [catalog, setCatalog] = useState<'loading' | 'ready' | 'error'>('loading');
  const [attempt, setAttempt] = useState(0);
  const raw = (slug || templateId || new URLSearchParams(location.search).get('template') || '').trim().toLowerCase();
  useEffect(() => { if(!raw)return;let active = true; loadPublicTemplateCatalog(true).then(() => { if (active) setCatalog('ready'); }).catch(() => { if (active) setCatalog('error'); }); return () => { active = false; }; }, [attempt,raw]);
  if (!raw) return children;
  if (catalog === 'loading') return <RouteLoadingFallback />;
  if (catalog === 'error') return <div role="alert" className="p-8 text-center"><p>Chưa tải được kho mẫu.</p><button type="button" onClick={() => { setCatalog('loading'); setAttempt(value => value + 1); }}>Thử lại</button></div>;
  const normalized = raw.replace(/^(?:c|cl-?)0*(\d+)$/, (_, number: string) => `thiep-cuoi-${Number(number)}`);
  const exists = getAllTemplates().some(template =>
    [template.id, template.slug, template.originalSlug, template.code, template.rawCode, template.referenceCode]
      .some(value => value?.toLowerCase() === raw || value?.toLowerCase() === normalized),
  );
  return exists ? children : <Navigate to="/mau-thiep" replace />;
}

function AppContent() {
  const navigate = useNavigate();
  const location = useLocation();
  useEffect(() => { cardPreviewCoordinator.stopAll(); }, [location.pathname]);
  const publicVariant = location.pathname === '/ve-lovea' ? 'about' : 'default';
  const isAccountPage = ['/dang-nhap', '/dang-ky'].includes(location.pathname);
  const [previewTemplate, setPreviewTemplate] = useState<WeddingTemplate | null>(null);
  const [autoPlayLivePreview, setAutoPlayLivePreview] = useState<boolean>(false);
  const [, refreshCatalog] = useState(0);
  useEffect(() => { let active = true; loadPublicTemplateCatalog().then(() => { if (active) refreshCatalog(value => value + 1); }).catch(() => { /* Catalog routes expose their own retry state. */ }); return () => { active = false; }; }, []);

  const handleSelectTemplate = (template?: WeddingTemplate) => {
    const tpl =
      template ??
      WEDDING_TEMPLATES.find((t) => t.source === 'LOVEA') ??
      WEDDING_TEMPLATES[0];
    cardPreviewCoordinator.stopAll();
    setPreviewTemplate(null);
    setAutoPlayLivePreview(false);
    rememberTemplate(tpl.id);
    navigate(getStoredToken() ? `/editor-template/${tpl.id}` : '/dang-nhap');
  };

  const handlePreviewTemplate = (tpl: WeddingTemplate) => {
    cardPreviewCoordinator.stopAll();
    setAutoPlayLivePreview(false);
    setPreviewTemplate(tpl);
  };

  const handleOpenLivePreview = (tpl: WeddingTemplate) => {
    cardPreviewCoordinator.stopAll();
    setAutoPlayLivePreview(true);
    setPreviewTemplate(tpl);
  };

  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/pages" element={<Navigate to="/dashboard/invitations" replace />} />
        <Route path="/dashboard/*" element={<Suspense fallback={<RouteLoadingFallback />}><AccountDashboard /></Suspense>} />
        {/* 1. Trang thiệp cưới công khai (/thiep/:slug) — hiển thị toàn màn hình */}
        <Route
          path="/thiep/:slug"
          element={
            <Suspense fallback={<RouteLoadingFallback />}>
              <InvitationViewPage />
            </Suspense>
          }
        />
        <Route
          path="/thiep-mau"
          element={
            <Suspense fallback={<RouteLoadingFallback />}>
              <InvitationViewPage />
            </Suspense>
          }
        />

        {/* 2. Không gian chỉnh sửa trực tiếp chuẩn Lovea (Toàn màn hình 3 vùng) */}
        <Route
          path="/editor-template/:templateId"
          element={
            <CatalogTemplateRoute>
              <Suspense fallback={<RouteLoadingFallback />}>
                <AuthenticatedEditor><LoveaEditorPage /></AuthenticatedEditor>
              </Suspense>
            </CatalogTemplateRoute>
          }
        />
        <Route
          path="/editor/:pageId"
          element={
            <CatalogTemplateRoute>
            <Suspense fallback={<RouteLoadingFallback />}>
              <AuthenticatedEditor><LoveaEditorPage /></AuthenticatedEditor>
            </Suspense>
            </CatalogTemplateRoute>
          }
        />

        {/* Tương thích các đường dẫn cũ */}
        <Route path="/tao-thiep" element={<Navigate to="/mau-thiep" replace />} />
        <Route path="/edit/:slug" element={<Navigate to="/dashboard/invitations" replace />} />

        {/* 3. Xem trước mẫu chuẩn Lovea Feed Layout (?layout=feed) */}
        <Route
          path="/template/:slug/preview"
          element={
            <CatalogTemplateRoute>
              <Suspense fallback={<RouteLoadingFallback />}>
                <TemplateFeedPreviewPage />
              </Suspense>
            </CatalogTemplateRoute>
          }
        />
        <Route
          path="/preview/:slug"
          element={
            <CatalogTemplateRoute>
              <Suspense fallback={<RouteLoadingFallback />}>
                <TemplateFeedPreviewPage />
              </Suspense>
            </CatalogTemplateRoute>
          }
        />
        <Route
          path="/preview"
          element={
            <CatalogTemplateRoute>
              <Suspense fallback={<RouteLoadingFallback />}>
                <TemplateFeedPreviewPage />
              </Suspense>
            </CatalogTemplateRoute>
          }
        />

        {/* 4. Trang chính của website với Header & Footer */}
        <Route
          path="*"
          element={
            <div className="lovea-public-shell flex min-h-screen flex-col">
              <Header variant={publicVariant} onOpenQuickCreator={() => navigate('/dashboard/invitations')} />

              <main id="lovea-main" style={{ minHeight: publicVariant === 'about' || isAccountPage ? 'auto' : '100svh' }} className="flex-1">
                <Suspense fallback={publicVariant === 'about' ? <div role="status" aria-label="Đang tải trang Về Lovea" style={{ minHeight: '100svh', background: '#3b050e' }} /> : <RouteLoadingFallback />}>
                  <Routes>
                    <Route
                      path="/"
                      element={
                        <HomePage
                          onPreviewTemplate={handlePreviewTemplate}
                          onSelectTemplate={handleSelectTemplate}
                          onLivePreview={handleOpenLivePreview}
                        />
                      }
                    />
                    <Route path="/ve-lovea" element={<AboutPage />} />
                    <Route path="/thanh-toan" element={<CheckoutPage />} />
                    <Route path="/ho-tro" element={<SupportPage />} />
                    <Route path="/dang-nhap" element={<AccountPage key="login" mode="login" />} />
                    <Route path="/dang-ky" element={<AccountPage key="register" mode="register" />} />
                    <Route path="/mau-thiep" element={<CatalogPage onSelectTemplate={handleSelectTemplate} onPreviewTemplate={handlePreviewTemplate} />} />
                    <Route
                      path="/mau-thiep/:collection"
                      element={
                        <TemplatesPage
                          onPreviewTemplate={handlePreviewTemplate}
                          onSelectTemplate={handleSelectTemplate}
                          onLivePreview={handleOpenLivePreview}
                        />
                      }
                    />
                    <Route
                      path="/bang-gia"
                      element={
                        <PlansPage />
                      }
                    />
                    <Route
                      path="/huong-dan"
                      element={
                        <GuidePage
                          onSelectTemplate={(tpl) => handleSelectTemplate(tpl)}
                        />
                      }
                    />
                    <Route path="/phap-ly" element={<LegalPage />} />
                    <Route path="*" element={<PublicRouteState />} />
                  </Routes>
                </Suspense>
              </main>

              <Footer variant={isAccountPage ? 'account' : publicVariant} />

              {/* Modal Demo Thiệp Cưới Thực Tế */}
              {previewTemplate && <Suspense fallback={<RouteLoadingFallback />}><InvitationDemoModal
                key={`${previewTemplate.id}:${autoPlayLivePreview}`}
                template={previewTemplate}
                initialPlayMotionDemo={autoPlayLivePreview}
                onClose={() => {
                  setPreviewTemplate(null);
                  setAutoPlayLivePreview(false);
                }}
                onSelectTemplate={(tpl) => handleSelectTemplate(tpl)}
              /></Suspense>}
            </div>
          }
        />
      </Routes>
    </>
  );
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}
