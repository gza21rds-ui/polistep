import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ExternalLink,
  LogIn,
} from 'lucide-react';
import { buildPoliStepUtmUrl, trackEvent } from '../../lib/analytics';
import { supabase } from '../../lib/supabase';
import './suiteAppBar.css';

/**
 * PoliStep 連携ツール共通アプリ切替バー
 * 1ドメイン・1アカウント・1DB 構想のハブとして、
 * PoliStart / PoliStep / PoliMoney / PoliDash / PoliSide を統一ナビゲートする。
 */
export default function SuiteAppBar({ activeApp = 'polistep', user = null }) {
  const navigate = useNavigate();

  const handleSwitchTrack = (toApp) => {
    trackEvent('suite_app_switch', {
      event_category: 'navigation',
      from_app: activeApp,
      to_app: toApp,
      is_logged_in: Boolean(user),
    });
  };

  const poliStepHref = user ? '/admin' : '/';
  const poliReportHref = user ? '/report/app' : '/report';
  const poliDashUrl = buildPoliStepUtmUrl('https://polidash.jp/', `suite_bar_${activeApp}`, 'suite_switcher');
  const poliSideUrl = buildPoliStepUtmUrl('https://poliside.net/', `suite_bar_${activeApp}`, 'suite_switcher');

  const handlePoliDashClick = async (e) => {
    handleSwitchTrack('polidash');
    if (!user) return;
    e.preventDefault();
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const accessToken = sessionData?.session?.access_token;
      if (!accessToken) {
        window.location.href = poliDashUrl;
        return;
      }
      const res = await fetch('/api/sso-polidash', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.redirectUrl) {
          trackEvent('sso_redirect', {
            event_category: 'auth',
            from_app: activeApp,
            to_app: 'polidash',
          });
          window.location.href = data.redirectUrl;
          return;
        }
      }
    } catch (err) {
      console.error('PoliDash SSO error:', err);
    }
    window.location.href = poliDashUrl;
  };
  const loginHref =
    activeApp === 'polistart'
      ? '/auth?mode=login&from=start'
      : activeApp === 'polireport' || activeApp === 'polimoney'
        ? '/auth?mode=login&from=report'
        : '/auth?mode=login';

  return (
    <nav className="suite-app-bar" aria-label="連携ツール切替">
      <div className="suite-app-bar__inner">
        <div className="suite-app-bar__tabs">
          {/* 1. PoliStart（出馬手続き・最初の一歩） */}
          <Link
            to={user ? '/start/app' : '/start'}
            onClick={() => handleSwitchTrack('polistart')}
            className={`suite-app-tab is-start ${activeApp === 'polistart' ? 'is-active' : ''}`}
          >
            <img src="/brand/polistart-mark.svg?v=20261226c" alt="" className="suite-tab-mark" />
            <span>PoliStart</span>
            <span className="suite-app-tab__sub">出馬手続き</span>
          </Link>

          {/* 2. PoliStep（日々の活動マップ・目標逆算） */}
          <Link
            to={poliStepHref}
            onClick={() => handleSwitchTrack('polistep')}
            className={`suite-app-tab is-step ${activeApp === 'polistep' ? 'is-active' : ''}`}
          >
            <img src="/brand/polistep-mark.svg?v=20261226" alt="" className="suite-tab-mark" />
            <span>PoliStep</span>
            <span className="suite-app-tab__sub">活動マップ</span>
          </Link>

          {/* 3. PoliReport（政治資金収支報告書サポート） */}
          <Link
            to={poliReportHref}
            onClick={() => handleSwitchTrack('polireport')}
            className={`suite-app-tab is-money ${activeApp === 'polireport' || activeApp === 'polimoney' ? 'is-active' : ''}`}
          >
            <img src="/brand/polireport-mark.svg?v=20261226b" alt="" className="suite-tab-mark" />
            <span>PoliReport</span>
            <span className="suite-app-tab__sub">収支管理</span>
            {activeApp !== 'polireport' && activeApp !== 'polimoney' && <span className="suite-badge-new is-money">NEW</span>}
          </Link>

          {/* 4. PoliDash（ポスター管理：SSO連携） */}
          <a
            href={poliDashUrl}
            target={user ? undefined : '_blank'}
            rel={user ? undefined : 'noopener noreferrer'}
            data-cta-location={`suite_bar_${activeApp}_polidash`}
            onClick={handlePoliDashClick}
            className="suite-app-tab is-dash is-external"
          >
            <img src="/brand/polidash-mark.svg?v=20261226" alt="" className="suite-tab-mark" />
            <span>PoliDash</span>
            <span className="suite-app-tab__sub">ポスター</span>
            <ExternalLink size={11} className="suite-ext-icon" />
          </a>
        </div>

        <div className="suite-app-bar__right">
          <a
            href={poliSideUrl}
            target="_blank"
            rel="noopener noreferrer"
            data-cta-location={`suite_bar_${activeApp}_poliside`}
            className="suite-poliside-link"
            title="伴走サポート・候補者HP制作（PoliSide）"
          >
            <img src="/brand/poliside-mark.svg?v=20261226" alt="" className="suite-tab-mark" />
            <span>HP・伴走相談</span>
          </a>

          {user ? (
            <button
              type="button"
              onClick={() => navigate('/admin')}
              className="suite-user-pill"
              title="PoliStep ダッシュボードへ"
            >
              <span className="suite-user-dot" />
              <span>{user.display_name || 'ログイン中'}</span>
            </button>
          ) : (
            <Link to={loginHref} className="suite-login-pill">
              <LogIn size={13} />
              <span>ログイン</span>
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}
