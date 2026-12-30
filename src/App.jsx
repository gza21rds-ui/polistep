import React, { useEffect, lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Link, Navigate, useLocation } from 'react-router-dom';
import LandingPage from './components/LandingPage';
import BugReportWidget from './components/common/BugReportWidget';
import useNoIndex from './hooks/useNoIndex';
import {
  captureUtmParams,
  syncRouteSeoAndPageView,
  trackEvent,
  buildPoliStepUtmUrl,
} from './lib/analytics';

// 重い画面・下層ルート・Supabase利用コンポーネントはすべて遅延読み込み（LP初期JSを最小化）
const PublicMapApp = lazy(() => import('./components/PublicMapApp'));
const AuthenticatedMapRedirect = lazy(() =>
  import('./components/PublicMapApp').then((m) => ({ default: m.AuthenticatedMapRedirect }))
);
const AuthScreen = lazy(() => import('./components/AuthScreen'));
const AdminDashboard = lazy(() => import('./components/AdminDashboard'));
const OwnerDashboard = lazy(() => import('./components/OwnerDashboard'));
const Onboarding = lazy(() => import('./components/Onboarding'));
const Terms = lazy(() => import('./components/Terms'));
const Privacy = lazy(() => import('./components/Privacy'));
const Legal = lazy(() => import('./components/Legal'));
const StaffDashboard = lazy(() => import('./components/StaffDashboard'));
const PoliStartPage = lazy(() => import('./components/start/PoliStartPage'));
const PoliStartApp = lazy(() => import('./components/start/PoliStartApp'));
const PoliMoneyLanding = lazy(() => import('./components/money/PoliMoneyLanding'));
const PoliMoneyApp = lazy(() => import('./components/money/PoliMoneyApp'));
const ComparePage = lazy(() => import('./components/ComparePage'));
const Touitsu2027Page = lazy(() => import('./components/Touitsu2027Page'));
const SecurityPage = lazy(() => import('./components/SecurityPage'));

function RouteAnalyticsSync() {
  const location = useLocation();

  useEffect(() => {
    captureUtmParams();
    syncRouteSeoAndPageView(location.pathname, location.search);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const handleClick = (e) => {
      const link = e.target?.closest?.('a');
      if (!link) return;
      const href = link.getAttribute('href') || '';
      const text = (link.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 60);
      const ctaLocation =
        link.dataset?.ctaLocation ||
        (link.closest('header')
          ? 'header'
          : link.closest('footer')
            ? 'footer'
            : 'body');
      const currentPath = window.location.pathname;

      if (href.includes('/auth?mode=register')) {
        trackEvent('cta_signup_click', {
          event_category: 'CTA',
          cta_location: ctaLocation,
          page_path: currentPath,
          event_label: text || href,
        });
        return;
      }

      if (href.includes('poliside.net') || href.includes('polidash.jp')) {
        const targetProduct = href.includes('polidash.jp') ? 'polidash' : 'poliside';
        const finalUrl = buildPoliStepUtmUrl(href, ctaLocation, currentPath === '/' ? 'homepage' : currentPath.replace(/^\//, ''));
        if (finalUrl !== href) {
          link.setAttribute('href', finalUrl);
        }
        trackEvent('ecosystem_outbound_click', {
          event_category: 'ecosystem',
          target_product: targetProduct,
          cta_location: ctaLocation,
          page_path: currentPath,
          event_label: text || finalUrl,
          link_url: finalUrl,
        });
        return;
      }

      if (href.startsWith('/simulator')) {
        trackEvent('cta_simulator_click', {
          event_category: 'CTA',
          cta_location: ctaLocation,
          page_path: currentPath,
          event_label: text || href,
        });
        return;
      }

      if (href.startsWith('/start')) {
        trackEvent('cta_polistart_click', {
          event_category: 'CTA',
          cta_location: ctaLocation,
          page_path: currentPath,
          event_label: text || href,
        });
        return;
      }

      if (href.startsWith('/report') || href.startsWith('/money')) {
        trackEvent('cta_polireport_click', {
          event_category: 'CTA',
          cta_location: ctaLocation,
          page_path: currentPath,
          event_label: text || href,
        });
        return;
      }

      if (href.startsWith('/guides')) {
        trackEvent('guide_navigation_click', {
          event_category: 'Navigation',
          target_path: href,
          page_path: currentPath,
          cta_location: ctaLocation,
          event_label: text || href,
        });
      }
    };

    document.addEventListener('click', handleClick);
    return () => document.removeEventListener('click', handleClick);
  }, []);

  return null;
}

function NotFoundPage() {
  useNoIndex();
  return (
    <main style={{ minHeight: '75vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '2rem', textAlign: 'center', background: '#F8FAFC', color: '#0F172A' }}>
      <div style={{ fontSize: '0.85rem', fontWeight: 800, color: '#0284C7', marginBottom: '0.5rem' }}>404 NOT FOUND</div>
      <h1 style={{ fontSize: '1.6rem', fontWeight: 900, margin: '0 0 0.75rem' }}>お探しのページが見つかりませんでした</h1>
      <p style={{ color: '#475569', fontSize: '0.95rem', maxWidth: '460px', margin: '0 0 1.75rem', lineHeight: 1.7 }}>
        URLが変更されたか、ページが削除された可能性があります。PoliStepのトップページや無料ツールからお探しください。
      </p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', justifyContent: 'center' }}>
        <Link to="/" className="btn-primary" style={{ padding: '0.75rem 1.5rem', borderRadius: '9999px', textDecoration: 'none', fontWeight: 800 }}>PoliStep トップへ</Link>
        <a href="/simulator" className="btn-outline" style={{ padding: '0.75rem 1.25rem', borderRadius: '9999px', textDecoration: 'none', fontWeight: 700 }}>無料シミュレーター</a>
        <a href="/guides/" className="btn-outline" style={{ padding: '0.75rem 1.25rem', borderRadius: '9999px', textDecoration: 'none', fontWeight: 700 }}>実践ガイド一覧</a>
      </div>
    </main>
  );
}

// App コンポーネントはルーティングを担当
export default function App() {
  return (
    <BrowserRouter>
      <RouteAnalyticsSync />
      <Suspense fallback={<div style={{ padding: '3rem', textAlign: 'center', color: '#64748B', fontWeight: 700 }}>読み込み中...</div>}>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/auth" element={<AuthScreen />} />
          <Route path="/start" element={<PoliStartPage />} />
          <Route path="/start/app" element={<PoliStartApp />} />
          <Route path="/report" element={<PoliMoneyLanding />} />
          <Route path="/report/demo" element={<Navigate to="/report" replace />} />
          <Route path="/report/guide" element={<Navigate to="/report" replace />} />
          <Route path="/report/app" element={<PoliMoneyApp />} />
          <Route path="/money" element={<Navigate to="/report" replace />} />
          <Route path="/money/demo" element={<Navigate to="/report" replace />} />
          <Route path="/money/guide" element={<Navigate to="/report" replace />} />
          <Route path="/money/app" element={<Navigate to="/report/app" replace />} />
          <Route path="/compare" element={<ComparePage />} />
          <Route path="/touitsu-2027" element={<Touitsu2027Page />} />
          <Route path="/security" element={<SecurityPage />} />
          <Route path="/onboarding" element={<Onboarding />} />
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/owner" element={<OwnerDashboard />} />
          <Route path="/staff" element={<StaffDashboard />} />
          <Route path="/m/:teamId" element={<PublicMapApp />} />
          <Route path="/map" element={<AuthenticatedMapRedirect />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/legal" element={<Legal />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
      <BugReportWidget />
    </BrowserRouter>
  );
}
