import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CloudUpload, ArrowRight, X } from 'lucide-react';
import { trackEvent } from '../../lib/analytics';

export default function StartSaveBar({ checkedCount, totalCount, electionType, onSaveBeforeAuth }) {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  return (
    <div className="ps-save-bar" role="region" aria-label="チェックリスト保存のご案内">
      <div className="ps-save-bar__inner">
        <div style={{ flex: '1 1 220px', minWidth: 0 }}>
          <div className="ps-save-bar__text" style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <CloudUpload size={17} color="#38BDF8" style={{ flexShrink: 0 }} />
            <span>
              {checkedCount > 0
                ? `${checkedCount} / ${totalCount} 件チェック済み（ブラウザ一時保存中）`
                : 'この出馬リストとメモを無料で保存できます'}
            </span>
          </div>
          <div className="ps-save-bar__sub">
            PoliStep無料アカウント（0円・30秒）でスマホ・PC同期＆選管確定日メモが残せます
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Link
            to="/auth?mode=register&from=start"
            className="ps-save-bar__cta"
            data-cta-location="start_sticky_save_bar"
            onClick={() => {
              if (onSaveBeforeAuth) onSaveBeforeAuth();
              trackEvent('start_save_cta_click', {
                event_category: 'conversion',
                checked_count: checkedCount,
                election_type: electionType,
                cta_location: 'start_sticky_save_bar',
              });
            }}
          >
            <span>無料で進捗を保存する</span>
            <ArrowRight size={15} />
          </Link>
          <button
            type="button"
            className="ps-save-bar__close"
            onClick={() => setDismissed(true)}
            aria-label="保存バーを一時的に閉じる"
          >
            <X size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
