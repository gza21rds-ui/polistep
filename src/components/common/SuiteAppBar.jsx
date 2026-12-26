import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Map,
  Rocket,
  ReceiptText,
  Pin,
  ExternalLink,
  LogIn,
  HeartHandshake,
} from 'lucide-react';
import { buildPoliStepUtmUrl, trackEvent } from '../../lib/analytics';
import './suiteAppBar.css';

/**
 * PoliStep スイート共通アプリ切替バー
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
  const poliMoneyHref = user ? '/money/app' : '/money';
  const poliDashUrl = buildPoliStepUtmUrl('https://polidash.jp/', `suite_bar_${activeApp}`, 'suite_switcher');
  const poliSideUrl = buildPoliStepUtmUrl('https://poliside.net/', `suite_bar_${activeApp}`, 'suite_switcher');
  const loginHref =
    activeApp === 'polistart'
      ? '/auth?mode=login&from=start'
      : activeApp === 'polimoney'
        ? '/auth?mode=login&from=money'
        : '/auth?mode=login';

  return (
    <nav className="suite-app-bar" aria-label="PoliStepスイート アプリ切替">
      <div className="suite-app-bar__inner">
        <div className="suite-app-bar__tabs">
          {/* 1. PoliStart（出馬手続き・最初の一歩） */}
          <Link
            to="/start"
            onClick={() => handleSwitchTrack('polistart')}
            className={`suite-app-tab ${activeApp === 'polistart' ? 'is-active' : ''}`}
          >
            <Rocket size={14} />
            <span>PoliStart</span>
            <span className="suite-app-tab__sub">出馬手続き</span>
          </Link>

          {/* 2. PoliStep（日々の活動マップ・目標逆算） */}
          <Link
            to={poliStepHref}
            onClick={() => handleSwitchTrack('polistep')}
            className={`suite-app-tab ${activeApp === 'polistep' ? 'is-active' : ''}`}
          >
            <Map size={14} />
            <span>PoliStep</span>
            <span className="suite-app-tab__sub">活動マップ</span>
          </Link>

          {/* 3. PoliMoney（政治資金収支報告書サポート） */}
          <Link
            to={poliMoneyHref}
            onClick={() => handleSwitchTrack('polimoney')}
            className={`suite-app-tab ${activeApp === 'polimoney' ? 'is-active is-money' : ''}`}
          >
            <ReceiptText size={14} />
            <span>PoliMoney</span>
            <span className="suite-app-tab__sub">収支管理</span>
            {activeApp !== 'polimoney' && <span className="suite-badge-new is-money">NEW</span>}
          </Link>

          {/* 4. PoliDash（ポスター管理：外部連携） */}
          <a
            href={poliDashUrl}
            target="_blank"
            rel="noopener noreferrer"
            data-cta-location={`suite_bar_${activeApp}_polidash`}
            onClick={() => handleSwitchTrack('polidash')}
            className="suite-app-tab is-external"
          >
            <Pin size={14} />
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
            <HeartHandshake size={13} />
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
