import React, { useEffect } from 'react';
import { Calendar, Download, ExternalLink, X, ChevronDown, Info } from 'lucide-react';
import {
  addDaysToYmd,
  computeVotingDateFromNotice,
  formatJapaneseDate,
  getElectionType,
} from '../../data/startMasterData';
import { buildGoogleCalendarUrl } from '../../lib/startStorage';
import { trackEvent } from '../../lib/analytics';

export default function StartCalendarModal({
  isOpen,
  onClose,
  profile,
  onExportIcs,
  isLoggedIn,
}) {
  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const spec = getElectionType(profile.election_type);
  const noticeDate = profile.notice_date || '';
  const votingDate = profile.voting_date || (noticeDate ? computeVotingDateFromNotice(noticeDate, spec.id) : '');
  const expenseDeadline = votingDate ? addDaysToYmd(votingDate, 15) : '';
  const muniPrefix = profile.municipality_name ? `【${profile.municipality_name}】` : '';

  const calendarEvents = [
    {
      id: 'notice_day',
      label: '告示日（立候補届出 8:30〜17:00）',
      sub: '届出順の抽選・七つ道具の受領・ポスター一斉貼付の開始日',
      ymd: noticeDate,
      title: `${muniPrefix}【告示日】${spec.shortLabel} 立候補届出（8:30〜17:00）`,
      details: `${spec.label}の告示日です。立候補届出（必須4点セット持参）・届出順抽選・出納責任者選任届の提出を行います。\n詳細: https://polistep.jp/start`,
    },
    {
      id: 'voting_day',
      label: '投票日（選挙期日）',
      sub: '当日の新たな選挙運動・SNS更新は公選法で禁止',
      ymd: votingDate,
      title: `${muniPrefix}【投票日】${spec.shortLabel}`,
      details: `${spec.label}の投票日です。投票日当日の新たな投票依頼・SNS投稿・更新は公職選挙法で禁止されています。\n詳細: https://polistep.jp/start`,
    },
    {
      id: 'expense_report',
      label: '選挙運動費用収支報告書 締切（投票後15日以内）',
      sub: '法定・厳守（収支0円でも提出必須）',
      ymd: expenseDeadline,
      title: `${muniPrefix}【法定締切】選挙運動費用収支報告書（投票後15日以内）`,
      details: `${spec.label}の選挙運動費用収支報告書の提出期限（投票日から15日以内）です。出納責任者が領収書写しを添付して選管へ提出します。\n詳細: https://polistep.jp/start`,
    },
  ];

  const handleGcalClick = (eventId) => {
    trackEvent('start_gcal_click', {
      event_category: 'engagement',
      event_type: eventId,
      election_type: profile.election_type,
      is_logged_in: isLoggedIn,
    });
  };

  return (
    <div
      className="ps-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ps-cal-modal-title"
      onClick={onClose}
    >
      <div className="ps-modal-card ps-slide-in" onClick={(e) => e.stopPropagation()}>
        <div className="ps-modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span className="ps-modal-icon">
              <Calendar size={18} color="#0284C7" />
            </span>
            <div>
              <h3 id="ps-cal-modal-title" className="ps-modal-title">
                Googleカレンダーに法定日を登録
              </h3>
              <p className="ps-modal-subtitle">
                スマホ・PCどちらからでも1タップで追加できます（アプリ不要）
              </p>
            </div>
          </div>
          <button
            type="button"
            className="ps-modal-close"
            onClick={onClose}
            aria-label="閉じる"
          >
            <X size={18} />
          </button>
        </div>

        <div className="ps-modal-body">
          {!noticeDate ? (
            <div className="ps-cal-empty">
              <Info size={16} color="#B45309" />
              <span>
                まずは画面上の「2. いつ頃を目標にしていますか？」で<strong>告示予定日</strong>を選ぶと、ここにGoogleカレンダー登録リンクが表示されます。
              </span>
            </div>
          ) : (
            <div className="ps-cal-list">
              {calendarEvents.map((ev) => {
                const url = buildGoogleCalendarUrl({
                  title: ev.title,
                  startYmd: ev.ymd,
                  details: ev.details,
                });
                return (
                  <div key={ev.id} className="ps-cal-row">
                    <div className="ps-cal-row__info">
                      <div className="ps-cal-row__date">{formatJapaneseDate(ev.ymd)}</div>
                      <div className="ps-cal-row__label">{ev.label}</div>
                      <div className="ps-cal-row__sub">{ev.sub}</div>
                    </div>
                    <a
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ps-gcal-btn"
                      onClick={() => handleGcalClick(ev.id)}
                    >
                      <span>Googleカレンダーに追加</span>
                      <ExternalLink size={13} />
                    </a>
                  </div>
                );
              })}
            </div>
          )}

          <div className="ps-cal-note">
            <Info size={14} style={{ flexShrink: 0, marginTop: '0.15rem' }} />
            <span>
              説明会や事前審査など<strong>自治体ごとに日程が違う予定</strong>は、各やること項目を開いて「選管確定日」を保存すると、その行から1タップでGoogleカレンダーに追加できます。
            </span>
          </div>

          <details className="ps-cal-ics-details">
            <summary>
              <span>Mac標準カレンダー・PC向け一括ファイル（.ics）</span>
              <ChevronDown size={15} color="#64748B" />
            </summary>
            <div className="ps-cal-ics-body">
              <p>
                <code>.ics</code>ファイルをダウンロードして開くと、Macでは標準の「カレンダー」アプリに追加されます。普段Googleカレンダーをお使いの方やスマホの方は、上の<strong>1タップ登録</strong>がかんたんで確実です（PC版Googleカレンダーなら「設定 ＞ インポート」で一括読込も可能）。
              </p>
              <button
                type="button"
                className="ps-action-btn"
                onClick={() => {
                  onExportIcs();
                }}
              >
                <Download size={14} /> 一括スケジュール(.ics)をダウンロード
              </button>
            </div>
          </details>
        </div>
      </div>
    </div>
  );
}
