import { Suspense, lazy, useEffect, useState, type ReactNode } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate, useParams } from 'react-router-dom';
import { Footer } from '../../components/layout/Footer';
import { Header } from '../../components/layout/Header';
import { HomePage } from '../../pages/HomePage';
import { WEDDING_TEMPLATES } from '../../services/catalogData';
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
const CineLoveEditorPage = lazy(() =>
  import('../../features/cinelove-editor/CineLoveEditorPage').then((m) => ({
    default: m.CineLoveEditorPage,
  }))
);
const MyPagesPage = lazy(() =>
  import('../../pages/MyPagesPage').then((m) => ({ default: m.MyPagesPage }))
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

function CatalogTemplateRoute({ children }: { children: ReactNode }) {
  const { slug, templateId } = useParams<{ slug?: string; templateId?: string }>();
  const location = useLocation();
  const raw = (slug || templateId || new URLSearchParams(location.search).get('template') || '').trim().toLowerCase();
  if (!raw) return children;
  const normalized = raw.replace(/^(?:c|cl-?)0*(\d+)$/, (_, number: string) => `thiep-cuoi-${Number(number)}`);
  const exists = WEDDING_TEMPLATES.some(template =>
    [template.id, template.slug, template.originalSlug, template.code, template.rawCode, template.referenceCode]
      .some(value => value?.toLowerCase() === raw || value?.toLowerCase() === normalized),
  );
  return exists ? children : <Navigate to="/mau-thiep/cinelove" replace />;
}

function AppContent() {
  const navigate = useNavigate();
  const location = useLocation();
  const publicVariant = location.pathname === '/ve-lovea' ? 'about' : 'default';
  const isAccountPage = ['/dang-nhap', '/dang-ky'].includes(location.pathname);
  const [previewTemplate, setPreviewTemplate] = useState<WeddingTemplate | null>(null);
  const [autoPlayDemoVideo, setAutoPlayDemoVideo] = useState<boolean>(false);

  const handleSelectTemplate = (template?: WeddingTemplate) => {
    const tpl =
      template ??
      WEDDING_TEMPLATES.find((t) => t.source === 'CINELOVE') ??
      WEDDING_TEMPLATES[0];
    setPreviewTemplate(null);
    setAutoPlayDemoVideo(false);
    navigate(`/editor-template/${tpl.id}`);
  };

  const handlePreviewTemplate = (tpl: WeddingTemplate) => {
    setAutoPlayDemoVideo(false);
    setPreviewTemplate(tpl);
  };

  const handleOpenVideoDemo = (tpl: WeddingTemplate) => {
    setAutoPlayDemoVideo(true);
    setPreviewTemplate(tpl);
  };

  return (
    <>
      <ScrollToTop />
      <Routes>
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

        {/* 2. Không gian chỉnh sửa trực tiếp chuẩn CineLove (Toàn màn hình 3 vùng) */}
        <Route
          path="/editor-template/:templateId"
          element={
            <CatalogTemplateRoute>
              <Suspense fallback={<RouteLoadingFallback />}>
                <CineLoveEditorPage />
              </Suspense>
            </CatalogTemplateRoute>
          }
        />
        <Route
          path="/editor/:pageId"
          element={
            <Suspense fallback={<RouteLoadingFallback />}>
              <CineLoveEditorPage />
            </Suspense>
          }
        />

        {/* Tương thích các đường dẫn cũ */}
        <Route path="/tao-thiep" element={<Navigate to="/mau-thiep" replace />} />
        <Route path="/edit/:slug" element={<Navigate to="/pages" replace />} />

        {/* 3. Xem trước mẫu chuẩn CineLove Feed Layout (?layout=feed) */}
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
              <Header variant={publicVariant} onOpenQuickCreator={() => navigate('/pages')} />

              <main id="lovea-main" style={{ minHeight: publicVariant === 'about' || isAccountPage ? 'auto' : '100svh' }} className="flex-1">
                <Suspense fallback={publicVariant === 'about' ? <div role="status" aria-label="Đang tải trang Về Lovea" style={{ minHeight: '100svh', background: '#3b050e' }} /> : <RouteLoadingFallback />}>
                  <Routes>
                    <Route
                      path="/"
                      element={
                        <HomePage
                          onPreviewTemplate={handlePreviewTemplate}
                          onSelectTemplate={handleSelectTemplate}
                          onVideoDemo={handleOpenVideoDemo}
                        />
                      }
                    />
                    <Route path="/ve-lovea" element={<AboutPage />} />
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
                          onVideoDemo={handleOpenVideoDemo}
                        />
                      }
                    />
                    <Route path="/pages" element={<MyPagesPage />} />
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
                key={`${previewTemplate.id}:${autoPlayDemoVideo}`}
                template={previewTemplate}
                initialPlayMotionDemo={autoPlayDemoVideo}
                onClose={() => {
                  setPreviewTemplate(null);
                  setAutoPlayDemoVideo(false);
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
