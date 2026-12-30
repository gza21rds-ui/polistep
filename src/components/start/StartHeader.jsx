import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, ExternalLink, LogIn, Menu, X, ArrowRight } from 'lucide-react';
import { buildPoliStepUtmUrl, trackEvent } from '../../lib/analytics';

/**
 * PoliStart 独立サービス専用グローバルヘッダー
 * PoliSide / PoliReport と同じ「ロゴ＋自サービスのナビ＋CTA」構成。
 * 姉妹サービスへは「連携ツール ▾」からのみ控えめに誘導する。
 */
export default function StartHeader({ activePath = '/start', user = null, onBeforeRegister }) {
  const isApp = activePath === '/start/app';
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

  const registerHref = '/auth?mode=register&from=start';
  const loginHref = '/auth?mode=login&from=start';
  const poliDashUrl = buildPoliStepUtmUrl('https://polidash.jp/', 'polistart_header', 'polistart');
  const poliSideUrl = buildPoliStepUtmUrl('https://poliside.net/', 'polistart_header', 'polistart');

  const navItems = [
    { href: '#how-to-use', label: '使い方' },
    { href: '#start-nav-tool', label: 'やることリスト' },
    { href: '#ecosystem', label: '姉妹ツール' },
    { href: '#faq', label: 'FAQ' },
  ];

  const suiteItems = [
    { key: 'polireport', to: user ? '/report/app' : '/report', mark: 'polireport-mark.svg', name: 'PoliReport', desc: '政治資金の収支報告書サポート' },
    { key: 'polistep', to: user ? '/admin' : '/', mark: 'polistep-mark.svg', name: 'PoliStep', desc: '日々の政治活動マップ＆日報' },
    { key: 'polidash', href: poliDashUrl, mark: 'polidash-mark.svg', name: 'PoliDash', desc: '選挙ポスター掲示板＆ルート管理' },
    { key: 'poliside', href: poliSideUrl, mark: 'poliside-mark.svg', name: 'PoliSide', desc: '伴走支援・候補者HP制作' },
  ];

  const trackSuite = (toApp) => {
    trackEvent('suite_app_switch', {
      event_category: 'navigation',
      from_app: 'polistart',
      to_app: toApp,
      is_logged_in: Boolean(user),
    });
  };

  const handleRegisterClick = () => {
    if (onBeforeRegister) onBeforeRegister();
    trackEvent('start_save_cta_click', { event_category: 'conversion', cta_location: 'start_header' });
  };

  const renderSuiteItem = (item, variant) => {
    const isDd = variant === 'dropdown';
    const className = isDd ? 'ps-suite-dd-item' : 'ps-mobile-suite-item';
    const onClick = () => {
      trackSuite(item.key);
      setSuiteOpen(false);
      setMobileOpen(false);
    };
    const inner = isDd ? (
      <>
        <img src={`/brand/${item.mark}?v=20261226`} alt="" />
        <div>
          <strong>
            {item.name} {item.href && <ExternalLink size={11} style={{ verticalAlign: '-1px' }} />}
          </strong>
          <span>{item.desc}</span>
        </div>
      </>
    ) : (
      <>
        <img src={`/brand/${item.mark}?v=20261226`} alt="" />
        <span>{item.name}{item.href ? ' ↗' : ''}</span>
      </>
    );
    return item.href ? (
      <a key={item.key} href={item.href} target="_blank" rel="noopener noreferrer" className={className} onClick={onClick}>
        {inner}
      </a>
    ) : (
      <Link key={item.key} to={item.to} className={className} onClick={onClick}>
        {inner}
      </Link>
    );
  };

  return (
    <header className="ps-header">
      <div className="ps-container ps-header-inner">
        {/* 左：独立サービスロゴ */}
        <Link to={isApp ? '/start/app' : '/start'} className="ps-header-brand" aria-label="PoliStart ホーム">
          <img src="/brand/polistart-logo-light.svg?v=20261226d" alt="PoliStart" className="ps-header-logo" />
        </Link>

        {/* 中央：デスクトップナビ */}
        <nav className="ps-header-nav" aria-label="PoliStart ナビゲーション">
          {isApp ? (
            <>
              <Link to="/start/app" className="ps-header-link is-active">
                マイページ
              </Link>
              <Link to="/start" className="ps-header-link">
                LP・使い方
              </Link>
            </>
          ) : (
            navItems.map((item) => (
              <a key={item.href} href={item.href} className="ps-header-link">
                {item.label}
              </a>
            ))
          )}

          <div className="ps-suite-wrap" ref={dropdownRef}>
            <button
              type="button"
              className="ps-header-link ps-suite-trigger"
              aria-expanded={suiteOpen}
              onClick={() => setSuiteOpen((prev) => !prev)}
            >
              <span>連携ツール</span>
              <ChevronDown size={14} />
            </button>
            {suiteOpen && (
              <div className="ps-suite-dropdown" role="menu">
                <div className="ps-suite-dd-title">同じ無料アカウントで使える姉妹サービス</div>
                {suiteItems.map((item) => renderSuiteItem(item, 'dropdown'))}
              </div>
            )}
          </div>
        </nav>

        {/* 右：CTA / ユーザー表示 */}
        <div className="ps-header-actions">
          {user ? (
            <>
              {!isApp && (
                <Link to="/start/app" className="ps-header-btn ps-header-btn-primary">
                  マイページを開く <ArrowRight size={14} className="ps-hide-sm" />
                </Link>
              )}
              <span className="ps-user-chip ps-hide-sm" title="ログイン中">
                <span className="ps-user-dot" />
                <span>{user.display_name || 'ログイン中'}</span>
              </span>
            </>
          ) : (
            <>
              <Link to={loginHref} className="ps-header-btn ps-header-btn-outline ps-hide-sm">
                <LogIn size={14} /> ログイン
              </Link>
              <Link to={registerHref} className="ps-header-btn ps-header-btn-primary" onClick={handleRegisterClick}>
                無料で保存する <ArrowRight size={14} className="ps-hide-sm" />
              </Link>
            </>
          )}

          <button
            type="button"
            className="ps-mobile-menu-btn"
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
        <div className="ps-mobile-drawer">
          <div className="ps-container ps-mobile-drawer-inner">
            {isApp ? (
              <>
                <Link to="/start/app" className="ps-mobile-link" onClick={() => setMobileOpen(false)}>
                  マイページ（一覧管理）
                </Link>
                <Link to="/start" className="ps-mobile-link" onClick={() => setMobileOpen(false)}>
                  LP・使い方を見る
                </Link>
              </>
            ) : (
              navItems.map((item) => (
                <a key={item.href} href={item.href} className="ps-mobile-link" onClick={() => setMobileOpen(false)}>
                  {item.label}
                </a>
              ))
            )}

            {user && !isApp && (
              <Link
                to="/start/app"
                className="ps-header-btn ps-header-btn-primary"
                style={{ marginTop: '0.35rem' }}
                onClick={() => setMobileOpen(false)}
              >
                マイページを開く <ArrowRight size={14} />
              </Link>
            )}

            <div className="ps-mobile-divider">姉妹サービス（同じ無料アカウントで利用可）</div>
            <div className="ps-mobile-suite-grid">{suiteItems.map((item) => renderSuiteItem(item, 'mobile'))}</div>

            {!user && (
              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.75rem' }}>
                <Link to={loginHref} className="ps-header-btn ps-header-btn-outline" style={{ flex: 1 }} onClick={() => setMobileOpen(false)}>
                  ログイン
                </Link>
                <Link
                  to={registerHref}
                  className="ps-header-btn ps-header-btn-primary"
                  style={{ flex: 1 }}
                  onClick={() => {
                    handleRegisterClick();
                    setMobileOpen(false);
                  }}
                >
                  無料で保存する
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
