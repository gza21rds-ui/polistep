import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronDown,
  ExternalLink,
  LogIn,
  Menu,
  X,
  ArrowRight,
} from 'lucide-react';
import { buildPoliStepUtmUrl } from '../../lib/analytics';

/**
 * PoliReport 独立サービス専用グローバルヘッダー
 * LP1枚完結の構成に合わせて、各セクションへスムーズに移動するアンカーリンクを提供する。
 */
export default function MoneySubNav({ activePath = '/report', user = null }) {
  const [suiteOpen, setSuiteOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const onDocClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setSuiteOpen(false);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setSuiteOpen(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener('click', onDocClick);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('click', onDocClick);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const isApp = activePath === '/report/app';
  const anchorPrefix = isApp ? '/report' : '';
  const navItems = [
    { label: '操作デモ', href: `${anchorPrefix}#demo` },
    { label: '総務省様式対応', href: `${anchorPrefix}#soumu` },
    { label: '料金・比較', href: `${anchorPrefix}#pricing` },
    { label: 'よくある質問', href: `${anchorPrefix}#faq` },
  ];

  const registerHref = '/auth?mode=register&from=report';
  const loginHref = '/auth?mode=login&from=report';
  const poliDashUrl = buildPoliStepUtmUrl('https://polidash.jp/', 'polireport_header', 'polireport');
  const poliSideUrl = buildPoliStepUtmUrl('https://poliside.net/', 'polireport_header', 'polireport');

  return (
    <header className="pm-header pm-no-print">
      <div className="pm-container pm-header-inner">
        {/* 左：独立サービスロゴ */}
        <Link to={isApp ? '/report/app' : '/report'} className="pm-header-brand" aria-label="PoliReport ホーム">
          <img
            src="/brand/polireport-logo-light.svg?v=20261226d"
            alt="PoliReport"
            className="pm-header-logo"
          />
        </Link>

        {/* 中央：デスクトップナビ */}
        <nav className="pm-header-nav" aria-label="PoliReport ナビゲーション">
          {navItems.map((item) => (
            <a key={item.href} href={item.href} className="pm-header-link">
              {item.label}
            </a>
          ))}

          <div className="pm-suite-wrap" ref={dropdownRef}>
            <button
              type="button"
              className="pm-header-link pm-suite-trigger"
              aria-expanded={suiteOpen}
              onClick={() => setSuiteOpen((prev) => !prev)}
            >
              <span>連携ツール</span>
              <ChevronDown size={14} />
            </button>

            {suiteOpen && (
              <div className="pm-suite-dropdown" role="menu">
                <div className="pm-suite-dd-title">1アカウントで使える姉妹サービス</div>
                <Link to="/start" className="pm-suite-dd-item" onClick={() => setSuiteOpen(false)}>
                  <img src="/brand/polistart-mark.svg?v=20261226c" alt="" />
                  <div>
                    <strong>PoliStart</strong>
                    <span>出馬手続き・供託金＆締切ナビ</span>
                  </div>
                </Link>
                <Link to={user ? '/admin' : '/'} className="pm-suite-dd-item" onClick={() => setSuiteOpen(false)}>
                  <img src="/brand/polistep-mark.svg?v=20261226" alt="" />
                  <div>
                    <strong>PoliStep</strong>
                    <span>日々の政治活動マップ＆日報</span>
                  </div>
                </Link>
                <a
                  href={poliDashUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pm-suite-dd-item"
                  onClick={() => setSuiteOpen(false)}
                >
                  <img src="/brand/polidash-mark.svg?v=20261226" alt="" />
                  <div>
                    <strong>PoliDash <ExternalLink size={11} style={{ verticalAlign: '-1px' }} /></strong>
                    <span>選挙ポスター掲示板＆ルート管理</span>
                  </div>
                </a>
                <a
                  href={poliSideUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pm-suite-dd-item"
                  onClick={() => setSuiteOpen(false)}
                >
                  <img src="/brand/poliside-mark.svg?v=20261226" alt="" />
                  <div>
                    <strong>PoliSide <ExternalLink size={11} style={{ verticalAlign: '-1px' }} /></strong>
                    <span>伴走支援・候補者HP制作（全機能込み）</span>
                  </div>
                </a>
              </div>
            )}
          </div>
        </nav>

        {/* 右：CTA / ユーザー表示 */}
        <div className="pm-header-actions">
          {user ? (
            <>
              {!isApp ? (
                <Link to="/report/app" className="pm-btn pm-btn-primary pm-btn-sm">
                  アプリを開く <ArrowRight size={14} />
                </Link>
              ) : (
                <Link to="/report" className="pm-btn pm-btn-outline pm-btn-sm pm-hide-sm">
                  サービス紹介
                </Link>
              )}
              <Link to="/admin" className="pm-user-chip pm-hide-sm" title="PoliStep アカウントへ">
                <span className="pm-user-dot" />
                <span>{user.display_name || 'ログイン中'}</span>
              </Link>
            </>
          ) : (
            <>
              <Link to={loginHref} className="pm-btn pm-btn-outline pm-btn-sm pm-hide-sm">
                <LogIn size={14} /> ログイン
              </Link>
              <Link to={registerHref} className="pm-btn pm-btn-primary pm-btn-sm">
                3ヶ月無料で始める <ArrowRight size={14} className="pm-hide-sm" />
              </Link>
            </>
          )}

          <button
            type="button"
            className="pm-mobile-menu-btn"
            aria-label={mobileOpen ? 'メニューを閉じる' : 'メニューを開く'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* モバイルメニュー */}
      {mobileOpen && (
        <div className="pm-mobile-drawer">
          <div className="pm-container pm-mobile-drawer-inner">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="pm-mobile-link"
                onClick={() => setMobileOpen(false)}
              >
                {item.label}
              </a>
            ))}

            <div className="pm-mobile-divider">姉妹サービス（1アカウント共通）</div>
            <div className="pm-mobile-suite-grid">
              <Link to="/start" className="pm-mobile-suite-item" onClick={() => setMobileOpen(false)}>
                <img src="/brand/polistart-mark.svg?v=20261226c" alt="" />
                <span>PoliStart</span>
              </Link>
              <Link to={user ? '/admin' : '/'} className="pm-mobile-suite-item" onClick={() => setMobileOpen(false)}>
                <img src="/brand/polistep-mark.svg?v=20261226" alt="" />
                <span>PoliStep</span>
              </Link>
              <a href={poliDashUrl} target="_blank" rel="noopener noreferrer" className="pm-mobile-suite-item">
                <img src="/brand/polidash-mark.svg?v=20261226" alt="" />
                <span>PoliDash ↗</span>
              </a>
              <a href={poliSideUrl} target="_blank" rel="noopener noreferrer" className="pm-mobile-suite-item">
                <img src="/brand/poliside-mark.svg?v=20261226" alt="" />
                <span>PoliSide ↗</span>
              </a>
            </div>

            {!user && (
              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.75rem' }}>
                <Link to={loginHref} className="pm-btn pm-btn-outline pm-btn-sm" style={{ flex: 1 }} onClick={() => setMobileOpen(false)}>
                  ログイン
                </Link>
                <Link to={registerHref} className="pm-btn pm-btn-primary pm-btn-sm" style={{ flex: 1 }} onClick={() => setMobileOpen(false)}>
                  無料で始める
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
