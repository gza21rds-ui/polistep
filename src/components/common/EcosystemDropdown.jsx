import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, ExternalLink } from 'lucide-react';
import { buildPoliStepUtmUrl, trackEvent } from '../../lib/analytics';

/**
 * StartHeader 準拠の「連携ツール ▾」ドロップダウン
 */
export default function EcosystemDropdown({ activeApp = 'polistep', user = null }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  useEffect(() => {
    const onDocClick = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('click', onDocClick);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('click', onDocClick);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const poliDashUrl = buildPoliStepUtmUrl('https://polidash.jp/', `${activeApp}_header`, activeApp);
  const poliSideUrl = buildPoliStepUtmUrl('https://poliside.net/', `${activeApp}_header`, activeApp);

  const items = [
    { key: 'polistart', to: user ? '/start/app' : '/start', mark: 'polistart-mark.svg', name: 'PoliStart', desc: '出馬手続き・供託金＆締切ナビ' },
    { key: 'polireport', to: user ? '/report/app' : '/report', mark: 'polireport-mark.svg', name: 'PoliReport', desc: '政治資金の収支報告書サポート' },
    { key: 'polidash', href: poliDashUrl, mark: 'polidash-mark.svg', name: 'PoliDash', desc: '選挙ポスター掲示板＆ルート管理' },
    { key: 'poliside', href: poliSideUrl, mark: 'poliside-mark.svg', name: 'PoliSide', desc: '伴走支援・候補者HP制作' },
  ].filter((item) => item.key !== activeApp);

  const handleTrack = (toApp) => {
    trackEvent('suite_app_switch', {
      event_category: 'navigation',
      from_app: activeApp,
      to_app: toApp,
      is_logged_in: Boolean(user),
    });
    setOpen(false);
  };

  return (
    <div className="ps-suite-wrap desktop-only" ref={wrapRef} style={{ position: 'relative' }}>
      <button
        type="button"
        className="header-nav-link ps-suite-trigger"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '0.2rem', fontFamily: 'inherit' }}
      >
        <span>連携ツール</span>
        <ChevronDown size={14} />
      </button>

      {open && (
        <div
          className="ps-suite-dropdown"
          role="menu"
          style={{
            position: 'absolute',
            top: 'calc(100% + 10px)',
            right: 0,
            width: '280px',
            background: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: '16px',
            padding: '0.6rem',
            boxShadow: '0 20px 45px rgba(15, 23, 42, 0.14)',
            zIndex: 200,
          }}
        >
          <div style={{ fontSize: '0.68rem', fontWeight: 800, color: '#64748B', padding: '0.35rem 0.6rem 0.45rem', letterSpacing: '0.02em' }}>
            同じ無料アカウントで使える姉妹サービス
          </div>
          {items.map((item) => {
            const inner = (
              <>
                <img
                  src={`/brand/${item.mark}?v=20261226d`}
                  alt=""
                  style={{ width: '28px', height: '28px', flexShrink: 0, display: 'block' }}
                />
                <div style={{ minWidth: 0, textAlign: 'left' }}>
                  <strong style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.86rem', color: '#0F172A', lineHeight: 1.3 }}>
                    {item.name} {item.href && <ExternalLink size={11} style={{ opacity: 0.6 }} />}
                  </strong>
                  <span style={{ display: 'block', fontSize: '0.72rem', color: '#64748B', lineHeight: 1.35, marginTop: '1px' }}>
                    {item.desc}
                  </span>
                </div>
              </>
            );
            const rowStyle = {
              display: 'flex',
              alignItems: 'center',
              gap: '0.65rem',
              padding: '0.55rem 0.6rem',
              borderRadius: '11px',
              textDecoration: 'none',
            };
            return item.href ? (
              <a
                key={item.key}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="eco-dd-link"
                style={rowStyle}
                onClick={() => handleTrack(item.key)}
              >
                {inner}
              </a>
            ) : (
              <Link
                key={item.key}
                to={item.to}
                className="eco-dd-link"
                style={rowStyle}
                onClick={() => handleTrack(item.key)}
              >
                {inner}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
