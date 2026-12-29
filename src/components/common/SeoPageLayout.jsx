import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calculator, ChevronDown, Sparkles } from 'lucide-react';
import { buildPoliStepUtmUrl } from '../../lib/analytics';
import EcosystemDropdown from './EcosystemDropdown';

export function SeoFooter() {
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(min-width: 769px)').matches : true
  );

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 769px)');
    const onChange = (e) => setIsDesktop(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return (
    <footer className="footer-clean">
      <div className="footer-inner-clean">
        <div className="footer-disclaimer-box">
          <strong>【ご利用について】</strong>
          平時の政治活動（地域対話・後援会等）向けの無料βツールです。公選法上の選挙運動を直接目的とするものではありません。
        </div>

        <div className="footer-seo-grid">
          <details className="footer-seo-col" open={isDesktop}>
            <summary className="footer-seo-heading">
              <span>PoliStepについて</span>
              <ChevronDown size={15} className="footer-seo-chevron" aria-hidden="true" />
            </summary>
            <ul className="footer-seo-list">
              <li><Link to="/auth?mode=register" data-cta-location="footer_signup" className="footer-seo-accent">無料で始める</Link></li>
              <li><Link to="/compare" data-cta-location="footer_compare">他社・紙地図と比較</Link></li>
              <li><Link to="/touitsu-2027" data-cta-location="footer_touitsu_2027">2027統一地方選の準備</Link></li>
              <li><Link to="/security" data-cta-location="footer_security">セキュリティ・安全設計</Link></li>
            </ul>
          </details>

          <details className="footer-seo-col" open={isDesktop}>
            <summary className="footer-seo-heading">
              <span>連携ツール</span>
              <ChevronDown size={15} className="footer-seo-chevron" aria-hidden="true" />
            </summary>
            <ul className="footer-seo-list">
              <li><Link to="/start" data-cta-location="footer_polistart">PoliStart（出馬手続き）</Link></li>
              <li><Link to="/report" data-cta-location="footer_polireport">PoliReport（収支報告書）</Link></li>
              <li><a href={buildPoliStepUtmUrl('https://polidash.jp/', 'footer_polidash', 'footer')} data-cta-location="footer_polidash" target="_blank" rel="noopener noreferrer">PoliDash（ポスター管理）</a></li>
              <li><a href={buildPoliStepUtmUrl('https://poliside.net/', 'footer_poliside', 'footer')} data-cta-location="footer_poliside" target="_blank" rel="noopener noreferrer">PoliSide（伴走支援・HP）</a></li>
            </ul>
          </details>

          <details className="footer-seo-col" open={isDesktop}>
            <summary className="footer-seo-heading">
              <span>人気の実践ガイド</span>
              <ChevronDown size={15} className="footer-seo-chevron" aria-hidden="true" />
            </summary>
            <ul className="footer-seo-list">
              <li><a href="/guides/door-to-door-activity-map-dx" data-cta-location="footer_guide_map">紙地図卒業・重複ゼロ</a></li>
              <li><a href="/guides/daily-activity-goal-reverse-calculation" data-cta-location="footer_guide_goal">目標逆算ノルマ設計</a></li>
              <li><a href="/guides/station-speech-3minute-script-template" data-cta-location="footer_guide_speech">朝の駅頭3分台本</a></li>
              <li><a href="/guides/side-job-company-employee-election-preparation" data-cta-location="footer_guide_sidejob">会社員の出馬準備</a></li>
              <li><a href="/guides/local-election-deposit-and-forfeiture-line-guide" data-cta-location="footer_guide_deposit">供託金・公費負担ガイド</a></li>
              <li><a href="/guides/" data-cta-location="footer_guides">実践ガイド一覧</a></li>
            </ul>
          </details>

          <details className="footer-seo-col" open={isDesktop}>
            <summary className="footer-seo-heading">
              <span>運営・法務</span>
              <ChevronDown size={15} className="footer-seo-chevron" aria-hidden="true" />
            </summary>
            <ul className="footer-seo-list">
              <li><a href={buildPoliStepUtmUrl('https://poliside.net/', 'footer_poliside', 'footer')} data-cta-location="footer_poliside" target="_blank" rel="noopener noreferrer">PoliSide（伴走支援）</a></li>
              <li><Link to="/terms">利用規約</Link></li>
              <li><Link to="/privacy">プライバシーポリシー</Link></li>
              <li><Link to="/legal">特定商取引法に基づく表記</Link></li>
              <li><Link to="/auth?mode=login">ログイン</Link></li>
            </ul>
          </details>
        </div>

        <div className="footer-seo-bottom">
          <img
            src="/brand/polistep-logo-dark-accent.svg?v=20261226d"
            alt="PoliStep"
            className="brand-footer-logo"
          />
          <div style={{ fontSize: '0.76rem', color: '#64748B' }}>
            &copy; {new Date().getFullYear()} PoliStep運営事務局. All rights reserved.
          </div>
        </div>
      </div>
    </footer>
  );
}

export default function SeoPageLayout({ activePath, children }) {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const navItems = [
    { to: '/compare', label: '比較' },
    { to: '/touitsu-2027', label: '2027統一選' },
    { to: '/security', label: '安全設計' },
  ];

  return (
    <div className="page-container seo-page-wrap">
      <header className="glass-header seo-header">
        <Link to="/" className="seo-header-brand" aria-label="PoliStep ホーム" style={{ display: 'inline-flex', alignItems: 'center', lineHeight: 1, flexShrink: 0 }}>
          <img
            src="/brand/polistep-logo-light.svg?v=20261226d"
            alt="PoliStep"
            className="brand-header-logo"
          />
        </Link>

        <nav className="seo-header-nav" aria-label="ページ切替">
          {navItems.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={`desktop-only seo-nav-pill ${activePath === item.to ? 'active' : ''}`}
            >
              {item.label}
            </Link>
          ))}
          <a href="/simulator" className="desktop-only header-nav-link" data-cta-location="seo_header_simulator">
            試算ツール
          </a>
          <EcosystemDropdown activeApp="polistep" />
          <Link
            to="/auth?mode=register"
            data-cta-location="seo_header_signup"
            className="btn-primary header-signup-btn tap-scale"
            style={{ padding: '0.46rem 0.9rem', fontSize: '0.8rem', borderRadius: '9999px', whiteSpace: 'nowrap' }}
          >
            無料で始める <ArrowRight size={13} className="desktop-only" />
          </Link>
        </nav>
      </header>

      <main className="seo-page-main">
        <div className="seo-mobile-subnav" aria-label="サブページ切替（モバイル）">
          <Link to="/" className="seo-subnav-chip">トップ</Link>
          {navItems.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={`seo-subnav-chip ${activePath === item.to ? 'active' : ''}`}
            >
              {item.label}
            </Link>
          ))}
        </div>

        {children}

        <section className="pd-closing-cta">
          <div className="pd-closing-inner">
            <span className="pd-closing-pill">
              <Sparkles size={13} color="#F97316" />
              <span>30秒で登録完了・クレジットカード不要</span>
            </span>
            <h2>まずは0円で、活動を見える化しよう。</h2>
            <p>登録不要のシミュレーターから試すことも、そのまま活動マップを始めることもできます。</p>
            <div className="seo-cta-row">
              <Link
                to="/auth?mode=register"
                data-cta-location="seo_bottom_signup"
                className="pd-cta-primary tap-scale"
              >
                <span>無料でアカウント作成</span>
                <ArrowRight size={18} />
              </Link>
              <a
                href="/simulator"
                data-cta-location="seo_bottom_simulator"
                className="pd-cta-secondary tap-scale"
              >
                <Calculator size={16} color="#0284C7" />
                <span>10秒で活動量＆費用を試算</span>
              </a>
            </div>
          </div>
        </section>
      </main>

      <SeoFooter />
    </div>
  );
}
