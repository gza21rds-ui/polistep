import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Map,
  Rocket,
  ReceiptText,
  Pin,
  ExternalLink,
  LogIn,
  Sparkles,
  X,
  CheckCircle2,
  HeartHandshake,
} from 'lucide-react';
import { buildPoliStepUtmUrl, trackEvent } from '../../lib/analytics';
import './suiteAppBar.css';

/**
 * PoliStep スイート共通アプリ切替バー
 * 1ドメイン・1アカウント・1DB 構想のハブとして、
 * PoliStep / PoliStart / PoliDash / PoliMoney（準備中）/ PoliSide を統一ナビゲートする。
 */
export default function SuiteAppBar({ activeApp = 'polistep', user = null }) {
  const navigate = useNavigate();
  const [showMoneyModal, setShowMoneyModal] = useState(false);

  const handleSwitchTrack = (toApp) => {
    trackEvent('suite_app_switch', {
      event_category: 'navigation',
      from_app: activeApp,
      to_app: toApp,
      is_logged_in: Boolean(user),
    });
  };

  const poliStepHref = user ? '/admin' : '/';
  const poliDashUrl = buildPoliStepUtmUrl('https://polidash.jp/', `suite_bar_${activeApp}`, 'suite_switcher');
  const poliSideUrl = buildPoliStepUtmUrl('https://poliside.net/', `suite_bar_${activeApp}`, 'suite_switcher');

  return (
    <>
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
              {activeApp !== 'polistart' && <span className="suite-badge-new">NEW</span>}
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

            {/* 3. PoliDash（ポスター管理：外部連携） */}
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

            {/* 4. PoliMoney（収支報告書・領収書AI仕分け：準備中） */}
            <button
              type="button"
              onClick={() => {
                handleSwitchTrack('polimoney_preview');
                setShowMoneyModal(true);
              }}
              className="suite-app-tab is-soon"
            >
              <ReceiptText size={14} />
              <span>PoliMoney</span>
              <span className="suite-badge-soon">準備中</span>
            </button>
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
              <Link
                to={activeApp === 'polistart' ? '/auth?mode=login&from=start' : '/auth?mode=login'}
                className="suite-login-pill"
              >
                <LogIn size={13} />
                <span>ログイン</span>
              </Link>
            )}
          </div>
        </div>
      </nav>

      {/* PoliMoney（次期リリース予定）案内モーダル */}
      {showMoneyModal && (
        <div
          className="suite-modal-backdrop"
          onClick={() => setShowMoneyModal(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="polimoney-modal-title"
        >
          <div className="suite-modal-card" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="suite-modal-close"
              onClick={() => setShowMoneyModal(false)}
              aria-label="閉じる"
            >
              <X size={18} />
            </button>

            <div className="suite-modal-badge">
              <Sparkles size={13} /> 次期スイートアプリ・開発中
            </div>
            <h3 id="polimoney-modal-title" className="suite-modal-title">
              PoliMoney（ポリマネー）
            </h3>
            <p className="suite-modal-desc">
              領収書をスマホで撮るだけで、政治資金収支報告書・選挙運動費用収支報告書向けにAI自動仕分けできる新ツールを <strong>polistep.jp/money</strong> に追加予定です。
            </p>

            <ul className="suite-modal-list">
              <li><CheckCircle2 size={15} color="#059669" /> 領収書スマホ撮影 → 費目・日付・金額をAI自動入力</li>
              <li><CheckCircle2 size={15} color="#059669" /> 選挙運動費用収支報告書（投票日15日以内）の集計補助</li>
              <li><CheckCircle2 size={15} color="#059669" /> PoliStep / PoliStart と同じ無料アカウントでそのまま利用可能</li>
            </ul>

            <div className="suite-modal-actions">
              {!user ? (
                <Link
                  to="/auth?mode=register&from=start"
                  className="btn-primary"
                  style={{ width: '100%', padding: '0.78rem 1rem', fontSize: '0.9rem' }}
                  onClick={() => setShowMoneyModal(false)}
                >
                  PoliStep無料アカウントを作成して公開を待つ
                </Link>
              ) : (
                <a
                  href="https://lin.ee/yF63fbf"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary"
                  style={{ width: '100%', padding: '0.78rem 1rem', fontSize: '0.9rem', background: '#059669' }}
                >
                  PoliSide公式LINEで先行公開のお知らせを受け取る ↗
                </a>
              )}
              <button
                type="button"
                className="btn-outline"
                style={{ width: '100%', padding: '0.68rem 1rem', fontSize: '0.86rem' }}
                onClick={() => setShowMoneyModal(false)}
              >
                閉じる
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
