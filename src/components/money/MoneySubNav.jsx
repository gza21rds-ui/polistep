import React from 'react';
import { Link } from 'react-router-dom';
import { ReceiptText, PlayCircle, BookOpen, ArrowRight } from 'lucide-react';

/**
 * PoliMoney 内の3ページ構成（/money, /money/demo, /money/guide）を迷わず行き来するコンパクトサブナビ
 */
export default function MoneySubNav({ activePath = '/money', user = null }) {
  const ctaTo = user ? '/money/app' : '/auth?mode=register&from=money';
  const ctaLabel = user ? 'アプリを開く' : '3ヶ月無料で始める';

  return (
    <nav className="pm-subnav pm-no-print" aria-label="PoliMoney ページ切替">
      <div className="pm-container pm-subnav-inner">
        <div className="pm-subnav-links">
          <Link to="/money" className="pm-subnav-brand">
            <ReceiptText size={16} color="#059669" />
            <span>PoliMoney</span>
          </Link>

          <Link
            to="/money"
            className={`pm-subnav-link ${activePath === '/money' ? 'is-active' : ''}`}
          >
            トップ
          </Link>
          <Link
            to="/money/demo"
            className={`pm-subnav-link ${activePath === '/money/demo' ? 'is-active' : ''}`}
          >
            <PlayCircle size={14} /> 操作デモ
          </Link>
          <Link
            to="/money/guide"
            className={`pm-subnav-link ${activePath === '/money/guide' ? 'is-active' : ''}`}
          >
            <BookOpen size={14} /> 機能・法改正詳細
          </Link>
        </div>

        <Link to={ctaTo} className="pm-btn pm-btn-primary pm-btn-sm pm-subnav-cta">
          {ctaLabel} <ArrowRight size={14} />
        </Link>
      </div>
    </nav>
  );
}
