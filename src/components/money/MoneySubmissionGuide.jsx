import React, { useState } from 'react';
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  ChevronDown,
  Download,
  ExternalLink,
  FileCode2,
  Edit3,
  Printer,
  ArrowRight,
  Loader2,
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
import { exportSoumuKaikeiXml } from '../../lib/soumuXmlExporter';

export default function MoneySubmissionGuide({
  org,
  fiscalYear,
  transactions = [],
  onEditTransaction,
  onGoPrintView,
}) {
  const [xmlExporting, setXmlExporting] = useState(false);
  const [xmlNotice, setXmlNotice] = useState('');
  const [xmlError, setXmlError] = useState(false);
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

  const handleSoumuXml = async () => {
    setXmlExporting(true);
    setXmlNotice('');
    setXmlError(false);
    try {
      await exportSoumuKaikeiXml({ org, fiscalYear, transactions });
      trackEvent('money_export_soumu_xml', {
        event_category: 'export',
        org_type: org?.org_type,
        fiscal_year: fiscalYear,
        count: transactions.length,
      });
      setXmlNotice('XMLファイルをダウンロードしました。公式ソフトの「XMLデータ読込」から取り込めます。');
    } catch (err) {
      setXmlError(true);
      setXmlNotice(err?.message || 'XML出力に失敗しました。時間をおいて再度お試しください。');
    } finally {
      setXmlExporting(false);
    }
  };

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
    <div className="pm-submit-flow">
      {/* 提出期限バー */}
      <section className="pm-deadline-bar" aria-label="提出期限">
        <div className="pm-deadline-bar-info">
          <span className="pm-org-badge">
            <CalendarClock size={14} /> {orgMeta.shortLabel}
          </span>
          <strong className="pm-deadline-bar-title">
            {fiscalYear}年分 提出期限：{deadline.label}
          </strong>
        </div>
        <div className="pm-deadline-bar-count">
          <span>期限まで</span>
          <strong>{deadline.daysLeft >= 0 ? `あと ${deadline.daysLeft} 日` : '期限超過'}</strong>
        </div>
      </section>

      {/* STEP 1: エラー・添付漏れを0件にする */}
      <section className="pm-panel pm-submit-step-card">
        <div className="pm-submit-step-head">
          <div className="pm-submit-step-title-wrap">
            <span className={`pm-step-pill ${issueItems.length === 0 ? 'is-done' : ''}`}>STEP 1</span>
            <h2>エラー・添付漏れを0件にする</h2>
          </div>
          <div className="pm-submit-step-badges">
            {errorCount > 0 && <span className="pm-badge pm-badge-error">要修正 {errorCount}件</span>}
            {warningCount > 0 && <span className="pm-badge pm-badge-warn">要確認 {warningCount}件</span>}
            {issueItems.length === 0 && (
              <span className="pm-badge pm-badge-income">
                <CheckCircle2 size={13} /> 問題なし
              </span>
            )}
          </div>
        </div>

        {issueItems.length === 0 ? (
          <div className="pm-ready-banner">
            <CheckCircle2 size={24} color="#059669" style={{ flexShrink: 0 }} />
            <div>
              <strong>OK！提出前のエラー・添付漏れはありません</strong>
              <span>全{transactions.length}件を確認済み。そのままSTEP 2へ進めます。</span>
            </div>
          </div>
        ) : (
          <div className="pm-tx-list">
            {issueItems.map(({ tx, alerts }) => {
              const cat = getCategoryMeta(tx.tx_type, tx.category_code);
              const hasErr = alerts.some((a) => a.level === 'error');
              return (
                <article key={tx.id} className={`pm-tx-row pm-submit-issue-row ${hasErr ? 'has-error' : 'has-warning'}`}>
                  <div className="pm-tx-date">
                    {formatDateJp(tx.tx_date)}
                    <div className="pm-submit-wareki">{toWarekiDate(tx.tx_date)}</div>
                  </div>
                  <div className="pm-tx-main">
                    <div className="pm-tx-title">
                      [{cat.shortLabel}] {tx.purpose || cat.label}
                    </div>
                    <div className="pm-tx-alerts">
                      {alerts.map((a) => (
                        <div key={a.code} className={`pm-inline-alert is-${a.level} pm-submit-alert`}>
                          <AlertTriangle size={15} style={{ flexShrink: 0, marginTop: '2px' }} />
                          <span>{a.message}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="pm-tx-amount">{formatYen(tx.amount)}</div>
                  <div className="pm-tx-actions">
                    <button
                      type="button"
                      className="pm-btn pm-btn-outline pm-btn-md"
                      onClick={() => onEditTransaction?.(tx)}
                    >
                      <Edit3 size={15} /> 修正する
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* STEP 2: 総務省ソフト用XMLを出力する */}
      <section className="pm-panel pm-submit-step-card">
        <div className="pm-submit-step-head">
          <div className="pm-submit-step-title-wrap">
            <span className="pm-step-pill">STEP 2</span>
            <h2>総務省ソフト用XMLを出力する</h2>
          </div>
        </div>

        <div className="pm-primary-export-box">
          <div className="pm-primary-export-body">
            <strong>
              <FileCode2 size={20} /> 総務省公式ソフト取込用 XML（全{transactions.length}件）
            </strong>
            <p>公式ソフトの「XMLデータ読込」からそのまま取り込めます。</p>
          </div>
          <button
            type="button"
            className="pm-btn pm-btn-primary pm-btn-export-lg"
            disabled={xmlExporting || transactions.length === 0}
            onClick={handleSoumuXml}
          >
            {xmlExporting ? <Loader2 size={17} className="animate-spin" /> : <Download size={17} />}
            XML出力
          </button>
        </div>

        {xmlNotice && (
          <div
            className={`pm-inline-alert pm-submit-alert ${xmlError ? 'is-error' : 'pm-submit-notice-ok'}`}
            style={{ marginTop: '0.85rem' }}
            role={xmlError ? 'alert' : 'status'}
          >
            {xmlError ? (
              <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: '2px' }} />
            ) : (
              <CheckCircle2 size={16} style={{ flexShrink: 0, marginTop: '2px' }} />
            )}
            <span>{xmlNotice}</span>
          </div>
        )}

        <div className="pm-submit-link-row">
          <a
            href="https://kyoudou.soumu.go.jp/"
            target="_blank"
            rel="noopener noreferrer"
            className="pm-soumu-official-link"
          >
            総務省 公式ソフト配布ページを開く <ExternalLink size={14} />
          </a>
        </div>
      </section>

      {/* STEP 3: 領収書台紙の印刷 ＆ 提出 */}
      <section className="pm-panel pm-submit-step-card">
        <div className="pm-submit-step-head">
          <div className="pm-submit-step-title-wrap">
            <span className="pm-step-pill">STEP 3</span>
            <h2>領収書台紙の印刷 ＆ 提出</h2>
          </div>
        </div>

        <div className="pm-secondary-export-box">
          <div className="pm-primary-export-body">
            <strong>
              <Printer size={19} /> 領収書写し A4台紙印刷
            </strong>
            <p>基準額以上の領収書画像をA4用紙に自動整列してPDF保存・印刷。</p>
          </div>
          <button
            type="button"
            className="pm-btn pm-btn-outline pm-btn-export-lg"
            onClick={onGoPrintView}
          >
            <Printer size={16} /> 印刷ビューへ <ArrowRight size={15} />
          </button>
        </div>

        <p className="pm-submit-done-guide">
          公式ソフトで収支報告書を作成・提出してください（期限：{deadline.label}）。
        </p>
      </section>

      {/* その他の出力（折りたたみ） */}
      <details className="pm-other-exports">
        <summary className="pm-other-exports-summary">
          <span>その他の出力（CSV・3年保存バックアップ）</span>
          <ChevronDown size={19} className="pm-other-exports-chevron" />
        </summary>
        <div className="pm-other-exports-content">
          <div className="pm-export-grid">
            <div className="pm-export-tile pm-export-tile-lg">
              <div>
                <strong>総務省様式 支出明細CSV</strong>
                <span>和暦変換・整理番号付き（{expenseCount}件）</span>
              </div>
              <button
                type="button"
                className="pm-btn pm-btn-primary pm-btn-md"
                disabled={expenseCount === 0}
                onClick={handleSoumuExpense}
              >
                <Download size={15} /> 支出CSV
              </button>
            </div>

            <div className="pm-export-tile pm-export-tile-lg">
              <div>
                <strong>総務省様式 収入明細CSV</strong>
                <span>和暦・住所・職業付き（{incomeCount}件）</span>
              </div>
              <button
                type="button"
                className="pm-btn pm-btn-primary pm-btn-md"
                disabled={incomeCount === 0}
                onClick={handleSoumuIncome}
              >
                <Download size={15} /> 収入CSV
              </button>
            </div>

            <div className="pm-export-tile pm-export-tile-lg">
              <div>
                <strong>会計帳簿 全件CSV</strong>
                <span>時系列で一括出力（{transactions.length}件）</span>
              </div>
              <button
                type="button"
                className="pm-btn pm-btn-outline pm-btn-md"
                disabled={transactions.length === 0}
                onClick={handleAllCsv}
              >
                <Download size={15} /> 全件CSV
              </button>
            </div>

            <div className="pm-export-tile pm-export-tile-lg">
              <div>
                <strong>3年保存用バックアップ（JSON）</strong>
                <span>団体情報・年度明細を一括保存（{transactions.length}件）</span>
              </div>
              <button
                type="button"
                className="pm-btn pm-btn-outline pm-btn-md"
                disabled={transactions.length === 0}
                onClick={handleBackupJson}
              >
                <Download size={15} /> バックアップ保存
              </button>
            </div>
          </div>
        </div>
      </details>

      {/* PoliSide 相談導線（コンパクト） */}
      <a
        href={buildPoliStepUtmUrl('https://poliside.net/#pricing', 'report_submission_poliside', 'polireport_app')}
        target="_blank"
        rel="noopener noreferrer"
        className="pm-poliside-bundle-banner"
        style={{ marginTop: 0 }}
      >
        <div style={{ flex: '1 1 260px' }}>
          <div style={{ fontSize: '0.82rem', fontWeight: 800, color: '#EA580C', marginBottom: '0.15rem' }}>
            ★ 提出や運用まで相談したい方へ
          </div>
          <div style={{ fontSize: '0.92rem', fontWeight: 800, color: '#0F172A', lineHeight: 1.5 }}>
            PoliSideなら個別相談＋HP保守＋全4アプリ使い放題。
          </div>
        </div>
        <span className="pm-poliside-bundle-cta">PoliSideを見る →</span>
      </a>
    </div>
  );
}
