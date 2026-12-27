import React, { useState } from 'react';
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  Download,
  FileCode2,
  Edit3,
  FileSpreadsheet,
  Printer,
  ShieldAlert,
  ArrowRight,
  Info,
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
    try {
      await exportSoumuKaikeiXml({ org, fiscalYear, transactions });
      trackEvent('money_export_soumu_xml', {
        event_category: 'export',
        org_type: org?.org_type,
        fiscal_year: fiscalYear,
        count: transactions.length,
      });
      setXmlNotice('総務省「会計帳簿・収支報告書等作成ソフト」取込用XMLをダウンロードしました。公式ソフトの「XMLデータ読込」から取り込めます。');
    } catch (err) {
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
          総務省「会計帳簿・収支報告書等作成ソフト」へそのまま取り込める<strong>会計帳簿XML（Shift_JIS）</strong>をワンクリック出力できます。読込後は公式ソフトの「収支報告書作成」でオンライン提出用XMLや印刷用PDFをすぐ作成できます。あわせて確認・転記用の和暦CSVやA4領収書台紙も出力可能です。
        </p>

        {xmlNotice && (
          <div className="pm-inline-alert" style={{ marginBottom: '0.85rem', background: '#ECFDF5', borderColor: '#A7F3D0', color: '#065F46' }}>
            <CheckCircle2 size={15} style={{ flexShrink: 0, marginTop: '1px' }} />
            <span>{xmlNotice}</span>
          </div>
        )}

        <div className="pm-export-grid">
          <div
            className="pm-export-tile"
            style={{
              gridColumn: '1 / -1',
              background: 'linear-gradient(135deg, #ECFDF5 0%, #FFFFFF 100%)',
              borderColor: '#6EE7B7',
            }}
          >
            <div>
              <strong style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', color: '#065F46' }}>
                <FileCode2 size={16} /> ★ 総務省公式ソフト取込用 XML（一括連携）
              </strong>
              <span>「会計帳簿・収支報告書等作成ソフト（20270101対応）」へそのまま読込可能（収入・支出全{transactions.length}件／Shift_JIS・和暦変換済）</span>
            </div>
            <button
              type="button"
              className="pm-btn pm-btn-primary pm-btn-sm"
              disabled={xmlExporting || transactions.length === 0}
              onClick={handleSoumuXml}
            >
              {xmlExporting ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />}
              XML出力
            </button>
          </div>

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
              <strong>総務省ソフト用XMLを出力し「XMLデータ読込」</strong>
              <span>公式ソフトで取り込むと、収入・支出の13費目がそのまま反映されます（A4領収書台紙もあわせて出力可能）。</span>
            </div>
          </div>
          <div className="pm-submit-step">
            <span className="pm-submit-step-num">3</span>
            <div>
              <strong>公式ソフトで収支報告書作成＆提出（{deadline.label}期限）</strong>
              <span>最終的な添付書類・記載ルール・エラーチェックは公式ソフトおよび管轄の選挙管理委員会の最新手引きでご確認ください。</span>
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
