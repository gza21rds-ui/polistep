import React from 'react';
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  Download,
  Edit3,
  FileSpreadsheet,
  Printer,
  ShieldAlert,
  ArrowRight,
  Info,
} from 'lucide-react';
import { buildPoliStepUtmUrl, trackEvent } from '../../lib/analytics';
import {
  evaluateTransactionAlerts,
  getCategoryMeta,
  getOrgTypeMeta,
} from '../../data/moneyMasterData';
import {
  exportBackupJson,
  exportSoumuExpenseCsv,
  exportSoumuIncomeCsv,
  exportTransactionsToCsv,
  formatDateJp,
  formatYen,
  getSubmissionDeadlineInfo,
  toWarekiDate,
} from '../../lib/moneyUtils';

export default function MoneySubmissionGuide({
  org,
  fiscalYear,
  transactions = [],
  onEditTransaction,
  onGoPrintView,
}) {
  const orgMeta = getOrgTypeMeta(org?.org_type);
  const deadline = getSubmissionDeadlineInfo(fiscalYear, org?.org_type);

  const issueItems = transactions
    .map((tx) => ({
      tx,
      alerts: evaluateTransactionAlerts(tx, org?.org_type, transactions),
    }))
    .filter((item) => item.alerts.length > 0);

  const errorCount = issueItems.filter((i) => i.alerts.some((a) => a.level === 'error')).length;
  const warningCount = issueItems.length - errorCount;

  const expenseCount = transactions.filter((t) => t.tx_type === 'expense').length;
  const incomeCount = transactions.filter((t) => t.tx_type === 'income').length;

  const handleSoumuExpense = () => {
    exportSoumuExpenseCsv({ org, fiscalYear, transactions });
    trackEvent('money_export_soumu_expense', {
      event_category: 'export',
      org_type: org?.org_type,
      fiscal_year: fiscalYear,
      count: expenseCount,
    });
  };

  const handleSoumuIncome = () => {
    exportSoumuIncomeCsv({ org, fiscalYear, transactions });
    trackEvent('money_export_soumu_income', {
      event_category: 'export',
      org_type: org?.org_type,
      fiscal_year: fiscalYear,
      count: incomeCount,
    });
  };

  const handleAllCsv = () => {
    exportTransactionsToCsv({ org, fiscalYear, transactions });
    trackEvent('money_export_csv', {
      event_category: 'export',
      org_type: org?.org_type,
      fiscal_year: fiscalYear,
      count: transactions.length,
    });
  };

  const handleBackupJson = () => {
    exportBackupJson({ org, fiscalYear, transactions });
    trackEvent('money_export_backup', {
      event_category: 'export',
      org_type: org?.org_type,
      fiscal_year: fiscalYear,
      count: transactions.length,
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
      {/* 1. 提出期限カウントダウン & 2027年1月法改正アラート */}
      <section className="pm-panel pm-deadline-panel">
        <div className="pm-deadline-grid">
          <div>
            <div className="pm-org-badge" style={{ marginBottom: '0.5rem' }}>
              <CalendarClock size={13} /> {deadline.isDietNote}
            </div>
            <h2 style={{ fontSize: '1.18rem', fontWeight: 900, margin: '0 0 0.3rem' }}>
              {fiscalYear}年分 収支報告書の提出期限：{deadline.label}
            </h2>
            <p style={{ fontSize: '0.84rem', color: '#475569', margin: 0, lineHeight: 1.65 }}>
              全政治団体の収支報告書がネット公表される時代に向けて、記載ミス・添付漏れ・資金混在を提出前に一括確認できます。提出期限とあわせて計画的に整理しましょう。
            </p>
          </div>
          <div className="pm-deadline-countdown">
            <span>提出期限まで</span>
            <strong>{deadline.daysLeft >= 0 ? `あと ${deadline.daysLeft} 日` : '期限超過'}</strong>
            <small>{orgMeta.shortLabel}</small>
          </div>
        </div>
      </section>

      {/* 2. 提出前エラー一括チェック */}
      <section className="pm-panel">
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '0.6rem', marginBottom: '0.9rem' }}>
          <h2 style={{ fontSize: '1.05rem', fontWeight: 900, margin: 0, display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
            <ShieldAlert size={18} color={errorCount > 0 ? '#B91C1C' : warningCount > 0 ? '#D97706' : '#059669'} />
            提出前エラー一括チェック（総務省ルール準拠）
          </h2>
          <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
            {errorCount > 0 && <span className="pm-badge pm-badge-error">要修正 {errorCount}件</span>}
            {warningCount > 0 && <span className="pm-badge pm-badge-warn">要確認 {warningCount}件</span>}
            {issueItems.length === 0 && (
              <span className="pm-badge pm-badge-income">
                <CheckCircle2 size={12} /> 問題なし（{transactions.length}件確認済）
              </span>
            )}
          </div>
        </div>

        {issueItems.length === 0 ? (
          <div className="pm-ready-banner">
            <CheckCircle2 size={22} color="#059669" style={{ flexShrink: 0 }} />
            <div>
              <strong>提出準備チェックをクリアしました！</strong>
              <span>現在の入力範囲では、領収書画像・住所の添付漏れ、企業献金NG、上限超過などのエラーは検出されていません。</span>
            </div>
          </div>
        ) : (
          <div className="pm-tx-list">
            {issueItems.map(({ tx, alerts }) => {
              const cat = getCategoryMeta(tx.tx_type, tx.category_code);
              const hasErr = alerts.some((a) => a.level === 'error');
              return (
                <article key={tx.id} className={`pm-tx-row ${hasErr ? 'has-error' : 'has-warning'}`}>
                  <div className="pm-tx-date">
                    {formatDateJp(tx.tx_date)}
                    <div style={{ fontSize: '0.7rem', color: '#64748B', fontWeight: 700 }}>{toWarekiDate(tx.tx_date)}</div>
                  </div>
                  <div className="pm-tx-main">
                    <div className="pm-tx-title">
                      [{cat.shortLabel}] {tx.purpose || cat.label}
                    </div>
                    <div className="pm-tx-alerts">
                      {alerts.map((a) => (
                        <div key={a.code} className={`pm-inline-alert is-${a.level}`}>
                          <AlertTriangle size={13} style={{ flexShrink: 0, marginTop: '1px' }} />
                          <span>{a.message}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="pm-tx-amount">{formatYen(tx.amount)}</div>
                  <div className="pm-tx-actions">
                    <button
                      type="button"
                      className="pm-btn pm-btn-outline pm-btn-sm"
                      onClick={() => onEditTransaction?.(tx)}
                    >
                      <Edit3 size={14} /> 修正する
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* 3. 総務省「収支報告書等作成ソフト」・選管様式向けエクスポートセンター */}
      <section className="pm-panel">
        <h2 style={{ fontSize: '1.05rem', fontWeight: 900, margin: '0 0 0.35rem', display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
          <FileSpreadsheet size={18} color="#059669" />
          総務省ソフト・選管様式向け エクスポートセンター
        </h2>
        <p style={{ fontSize: '0.82rem', color: '#475569', margin: '0 0 1rem', lineHeight: 1.65 }}>
          総務省の公式デスクトップアプリ「会計帳簿・収支報告書等作成ソフト」は外部CSVの直接一括インポート仕様を非公開としているため、PoliReport では<strong>和暦日付・整理番号・様式第7号項目順</strong>に整形した転記用CSV（Excel文字化けゼロのBOM付きUTF-8）を出力します。
        </p>

        <div className="pm-export-grid">
          <div className="pm-export-tile">
            <div>
              <strong>① 総務省様式 支出明細CSV</strong>
              <span>様式第7号（その14・15）順／和暦変換・整理番号・写し添付要否付き（{expenseCount}件）</span>
            </div>
            <button
              type="button"
              className="pm-btn pm-btn-primary pm-btn-sm"
              disabled={expenseCount === 0}
              onClick={handleSoumuExpense}
            >
              <Download size={14} /> 支出CSV
            </button>
          </div>

          <div className="pm-export-tile">
            <div>
              <strong>② 総務省様式 収入明細CSV</strong>
              <span>様式第7号（その2〜12）順／和暦・住所・職業・公開対象判定付き（{incomeCount}件）</span>
            </div>
            <button
              type="button"
              className="pm-btn pm-btn-primary pm-btn-sm"
              disabled={incomeCount === 0}
              onClick={handleSoumuIncome}
            >
              <Download size={14} /> 収入CSV
            </button>
          </div>

          <div className="pm-export-tile">
            <div>
              <strong>③ 会計帳簿 全件CSV</strong>
              <span>収入＋支出を時系列で一括出力。税理士・会計責任者との共有バックアップ用（{transactions.length}件）</span>
            </div>
            <button
              type="button"
              className="pm-btn pm-btn-outline pm-btn-sm"
              disabled={transactions.length === 0}
              onClick={handleAllCsv}
            >
              <Download size={14} /> 全件CSV
            </button>
          </div>

          <div className="pm-export-tile">
            <div>
              <strong>④ 領収書写し A4台紙印刷</strong>
              <span>基準額以上の領収書画像を整理番号付きでA4用紙に自動整列してPDF保存・印刷。</span>
            </div>
            <button
              type="button"
              className="pm-btn pm-btn-outline pm-btn-sm"
              onClick={onGoPrintView}
            >
              <Printer size={14} /> 印刷ビューへ <ArrowRight size={13} />
            </button>
          </div>

          <div className="pm-export-tile" style={{ gridColumn: '1 / -1' }}>
            <div>
              <strong>⑤ 3年保存用バックアップ（JSON）</strong>
              <span>法定保存期間を見据えて、団体情報・年度明細一式をいつでも手元へ保存できます（{transactions.length}件）。</span>
            </div>
            <button
              type="button"
              className="pm-btn pm-btn-outline pm-btn-sm"
              disabled={transactions.length === 0}
              onClick={handleBackupJson}
            >
              <Download size={14} /> バックアップ保存
            </button>
          </div>
        </div>

        <div className="pm-submit-steps">
          <div className="pm-submit-step">
            <span className="pm-submit-step-num">1</span>
            <div>
              <strong>上のエラーチェックで「要修正・要確認」を0件にする</strong>
              <span>住所・職業・領収書画像の未登録をここでまとめて解消できます。</span>
            </div>
          </div>
          <div className="pm-submit-step">
            <span className="pm-submit-step-num">2</span>
            <div>
              <strong>支出CSV・収入CSV・領収書A4台紙PDFを出力する</strong>
              <span>Excel等で開き、総務省公式ソフトの支出簿・収入簿または管轄選管のExcel様式へそのまま転記。</span>
            </div>
          </div>
          <div className="pm-submit-step">
            <span className="pm-submit-step-num">3</span>
            <div>
              <strong>提出期限（{deadline.label}）までにオンライン／窓口提出</strong>
              <span>最終的な添付書類・記載ルールは必ず管轄の選挙管理委員会の最新手引きでご確認ください。</span>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.76rem', color: '#64748B', marginTop: '0.85rem' }}>
          <Info size={14} style={{ flexShrink: 0 }} />
          <span>総務省ソフト公式配布元：政治資金関係申請・届出オンラインシステム（https://kyoudou.soumu.go.jp/）</span>
        </div>

        <a
          href={buildPoliStepUtmUrl('https://poliside.net/#pricing', 'report_submission_poliside', 'polireport_app')}
          target="_blank"
          rel="noopener noreferrer"
          className="pm-poliside-bundle-banner"
          style={{ marginTop: '1rem' }}
        >
          <div style={{ flex: '1 1 280px' }}>
            <div style={{ fontSize: '0.73rem', fontWeight: 800, color: '#EA580C', marginBottom: '0.15rem' }}>
              ★ 収支・活動・HP運用までまとめて相談したい方へ
            </div>
            <div style={{ fontSize: '0.86rem', fontWeight: 800, color: '#0F172A', lineHeight: 1.5 }}>
              PoliSide（月額5,000円・税別）なら、月1回60分の個別相談＋候補者HP保守に加え、PoliReportスタンダードを含む全4アプリが使い放題です。
            </div>
          </div>
          <span className="pm-poliside-bundle-cta">PoliSideを見る →</span>
        </a>
      </section>
    </div>
  );
}
