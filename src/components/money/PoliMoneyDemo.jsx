import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  Camera,
  List,
  BarChart3,
  Printer,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  Trash2,
  RotateCcw,
  ArrowRight,
  Info,
  FileSpreadsheet,
  Download,
  Loader2,
  CalendarClock,
  ReceiptText,
} from 'lucide-react';
import SuiteAppBar from '../common/SuiteAppBar';
import { SeoFooter } from '../common/SeoPageLayout';
import MoneySubNav from './MoneySubNav';
import { supabase } from '../../lib/supabase';
import { trackEvent } from '../../lib/analytics';
import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  MONEY_DISCLAIMER_TEXT,
  ORG_TYPES,
  evaluateTransactionAlerts,
  getCategoryMeta,
  getOrgTypeMeta,
} from '../../data/moneyMasterData';
import {
  exportSoumuExpenseCsv,
  exportSoumuIncomeCsv,
  exportTransactionsToCsv,
  formatDateJp,
  formatYen,
  getSubmissionDeadlineInfo,
  toWarekiDate,
} from '../../lib/moneyUtils';
import './poliMoney.css';

const SAMPLE_RECEIPTS = [
  {
    id: 'sample_poster',
    label: '2連ポスター印刷 ¥68,000',
    badge: '5万円超・添付対象',
    data: {
      tx_type: 'expense',
      tx_date: '2026-12-20',
      amount: 68000,
      category_code: 'business_pr',
      purpose: '政治活動用2連ポスター印刷代',
      counterparty_name: '瀬戸内プリント株式会社',
      counterparty_address: '愛媛県松山市〇〇町2-4-1',
      counterparty_occupation: '',
      receipt_path: 'demo/poster.jpg',
      ai_classified: true,
      memo: 'サンプルAI仕分け',
    },
    aiReason: '政治活動用ポスター印刷のため「宣伝事業費」に自動仕分けしました（5万円以上のため写し添付対象）。',
  },
  {
    id: 'sample_gas',
    label: '活動車ガソリン代 ¥6,200',
    badge: '日常経費',
    data: {
      tx_type: 'expense',
      tx_date: '2026-12-22',
      amount: 6200,
      category_code: 'supplies',
      purpose: '地域訪問用車両ガソリン代',
      counterparty_name: '中央セルフSS',
      counterparty_address: '愛媛県松山市△△町5-1',
      counterparty_occupation: '',
      receipt_path: 'demo/gas.jpg',
      ai_classified: true,
      memo: 'サンプルAI仕分け',
    },
    aiReason: '政治活動車両の燃料費のため「備品・消耗品費」に自動仕分けしました。',
  },
  {
    id: 'sample_stamp',
    label: '後援会案内切手 ¥11,000',
    badge: '国会議員基準で対象',
    data: {
      tx_type: 'expense',
      tx_date: '2026-12-24',
      amount: 11000,
      category_code: 'office',
      purpose: '市政報告会 案内状切手代',
      counterparty_name: '松山中央郵便局',
      counterparty_address: '愛媛県松山市□□町3-5-2',
      counterparty_occupation: '',
      receipt_path: 'demo/stamp.jpg',
      ai_classified: true,
      memo: 'サンプルAI仕分け',
    },
    aiReason: '郵便切手購入のため「事務所費」に仕分けました。国会議員関係団体では1万円超で添付対象です。',
  },
];

function createInitialDemoTransactions() {
  return [
    {
      id: 'demo-1',
      fiscal_year: 2026,
      tx_type: 'income',
      tx_date: '2026-04-10',
      amount: 120000,
      category_code: 'loan_self',
      purpose: '候補者本人からの借入金（活動資金）',
      counterparty_name: '山田 太郎',
      counterparty_address: '愛媛県松山市〇〇町1-1-1',
      counterparty_occupation: '市議会議員',
      receipt_path: null,
      ai_classified: false,
      memo: 'デモデータ',
    },
    {
      id: 'demo-2',
      fiscal_year: 2026,
      tx_type: 'income',
      tx_date: '2026-06-15',
      amount: 60000,
      category_code: 'donation_individual',
      purpose: '個人寄附（後援会活動応援）',
      counterparty_name: '佐藤 花子',
      counterparty_address: '',
      counterparty_occupation: '',
      receipt_path: null,
      ai_classified: false,
      memo: 'デモデータ（5万円超・住所/職業未入力の例）',
    },
    {
      id: 'demo-3',
      fiscal_year: 2026,
      tx_type: 'expense',
      tx_date: '2026-05-08',
      amount: 54000,
      category_code: 'business_paper',
      purpose: '議会報告紙（春夏号）印刷代',
      counterparty_name: 'みかん印刷有限会社',
      counterparty_address: '',
      counterparty_occupation: '',
      receipt_path: null,
      ai_classified: true,
      memo: 'デモデータ（5万円超・住所/画像漏れの例）',
    },
    {
      id: 'demo-4',
      fiscal_year: 2026,
      tx_type: 'expense',
      tx_date: '2026-07-12',
      amount: 15000,
      category_code: 'office',
      purpose: '事務所インターネット・電話回線費',
      counterparty_name: '四国通信サービス',
      counterparty_address: '愛媛県松山市〇〇町4-2',
      counterparty_occupation: '',
      receipt_path: 'demo/telecom.jpg',
      ai_classified: true,
      memo: 'デモデータ',
    },
    {
      id: 'demo-5',
      fiscal_year: 2026,
      tx_type: 'expense',
      tx_date: '2026-09-03',
      amount: 1800,
      category_code: 'organization',
      purpose: '駅頭ボランティアとの打ち合わせ茶菓代',
      counterparty_name: '駅前カフェテラス',
      counterparty_address: '愛媛県松山市△△1-3',
      counterparty_occupation: '',
      receipt_path: 'demo/cafe.jpg',
      ai_classified: true,
      memo: '参加者3名・次回活動日程調整',
    },
    {
      id: 'demo-6',
      fiscal_year: 2026,
      tx_type: 'expense',
      tx_date: '2026-10-18',
      amount: 3300,
      category_code: 'research',
      purpose: '自治体財政・決算分析の専門書購入',
      counterparty_name: '伊予書店本店',
      counterparty_address: '愛媛県松山市〇〇町6-1',
      counterparty_occupation: '',
      receipt_path: 'demo/book.jpg',
      ai_classified: true,
      memo: '一般質問作成資料',
    },
    {
      id: 'demo-7',
      fiscal_year: 2026,
      tx_type: 'expense',
      tx_date: '2026-11-28',
      amount: 12800,
      category_code: 'supplies',
      purpose: 'コピー用紙・トナーカートリッジ代',
      counterparty_name: 'オフィスサプライ四国',
      counterparty_address: '愛媛県松山市□□町2-8',
      counterparty_occupation: '',
      receipt_path: 'demo/toner.jpg',
      ai_classified: false,
      memo: 'デモデータ（国会議員基準で1万円超）',
    },
  ];
}

export default function PoliMoneyDemo() {
  const [userRow, setUserRow] = useState(null);
  const [orgType, setOrgType] = useState('fund_management');
  const [transactions, setTransactions] = useState(() => createInitialDemoTransactions());
  const [activeTab, setActiveTab] = useState('list'); // 'list' | 'summary' | 'print' | 'submit'
  const [scanningId, setScanningId] = useState('');
  const [lastScanned, setLastScanned] = useState(null);

  const demoOrg = useMemo(
    () => ({
      name: '〇〇市議会議員 山田太郎後援会（デモ団体）',
      org_type: orgType,
      fiscal_year: 2026,
      carryover_amount: 150000,
    }),
    [orgType]
  );

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const { data } = await supabase.auth.getSession();
        const sessionUser = data?.session?.user;
        if (!sessionUser || !active) return;
        const { data: u } = await supabase
          .from('users')
          .select('id, display_name, role')
          .eq('id', sessionUser.id)
          .maybeSingle();
        if (active) {
          setUserRow(u || { id: sessionUser.id, display_name: sessionUser.user_metadata?.display_name || 'ログイン中' });
        }
      } catch {
        // ignore unauthenticated lookup errors
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const orgMeta = getOrgTypeMeta(orgType);
  const deadlineInfo = getSubmissionDeadlineInfo(2026, orgType);

  const annotatedTransactions = useMemo(
    () =>
      transactions.map((tx) => ({
        tx,
        alerts: evaluateTransactionAlerts(tx, orgType, transactions),
      })),
    [transactions, orgType]
  );

  const stats = useMemo(() => {
    let totalIncome = 0;
    let totalExpense = 0;
    let alertCount = 0;
    annotatedTransactions.forEach(({ tx, alerts }) => {
      if (tx.tx_type === 'income') totalIncome += Number(tx.amount || 0);
      else totalExpense += Number(tx.amount || 0);
      if (alerts.length > 0) alertCount += 1;
    });
    return {
      carryover: demoOrg.carryover_amount,
      totalIncome,
      incomeWithCarryover: demoOrg.carryover_amount + totalIncome,
      totalExpense,
      balance: demoOrg.carryover_amount + totalIncome - totalExpense,
      alertCount,
    };
  }, [annotatedTransactions, demoOrg.carryover_amount]);

  const categorySummary = useMemo(() => {
    const expenseTotals = {};
    const incomeTotals = {};
    transactions.forEach((tx) => {
      if (tx.tx_type === 'income') {
        incomeTotals[tx.category_code] = (incomeTotals[tx.category_code] || 0) + Number(tx.amount || 0);
      } else {
        expenseTotals[tx.category_code] = (expenseTotals[tx.category_code] || 0) + Number(tx.amount || 0);
      }
    });
    const ordinaryCats = EXPENSE_CATEGORIES.filter((c) => c.groupCode === 'ordinary');
    const politicalCats = EXPENSE_CATEGORIES.filter((c) => c.groupCode === 'political');
    return {
      expenseTotals,
      incomeTotals,
      ordinaryCats,
      politicalCats,
      ordinaryTotal: ordinaryCats.reduce((s, c) => s + (expenseTotals[c.code] || 0), 0),
      politicalTotal: politicalCats.reduce((s, c) => s + (expenseTotals[c.code] || 0), 0),
    };
  }, [transactions]);

  const handleOrgTypeChange = (nextType) => {
    setOrgType(nextType);
    trackEvent('money_demo_action', { action: 'org_switch', org_type: nextType });
  };

  const handleSampleScan = (sample) => {
    if (scanningId) return;
    setScanningId(sample.id);
    setLastScanned(null);
    trackEvent('money_demo_action', { action: 'sample_ocr_scan', sample_id: sample.id });
    setTimeout(() => {
      setScanningId('');
      setLastScanned(sample);
    }, 450);
  };

  const handleAddSampleToLedger = () => {
    if (!lastScanned) return;
    const newTx = {
      ...lastScanned.data,
      id: `demo-added-${Date.now()}`,
      fiscal_year: 2026,
    };
    setTransactions((prev) => [newTx, ...prev]);
    setLastScanned(null);
    setActiveTab('list');
    trackEvent('money_demo_action', { action: 'sample_ocr_add', sample_id: lastScanned.id });
  };

  const handleDelete = (id) => {
    setTransactions((prev) => prev.filter((t) => t.id !== id));
  };

  const handleReset = () => {
    setTransactions(createInitialDemoTransactions());
    setLastScanned(null);
    setOrgType('fund_management');
  };

  const issueItems = annotatedTransactions.filter((i) => i.alerts.length > 0);
  const receiptTargets = transactions.filter((tx) => {
    if (tx.tx_type !== 'expense') return false;
    if (orgMeta.receiptThreshold === null) return Boolean(tx.receipt_path);
    if (tx.category_code === 'personnel') return false;
    return Number(tx.amount || 0) >= orgMeta.receiptThreshold;
  });

  const primaryCtaTo = userRow ? '/money/app' : '/auth?mode=register&from=money';
  const primaryCtaLabel = userRow ? '自分の団体でアプリを開く' : '3ヶ月無料で自分の団体を作る';

  return (
    <div className="pm-page">
      <SuiteAppBar activeApp="polimoney" user={userRow} />
      <MoneySubNav activePath="/money/demo" user={userRow} />

      <main className="pm-container pm-app-main">
        {/* デモ案内バナー */}
        <div className="pm-demo-banner">
          <div>
            <span className="pm-hero-badge" style={{ marginBottom: '0.45rem' }}>
              <Sparkles size={13} /> 登録不要・インタラクティブ体験デモ（APIトークン消費ゼロ）
            </span>
            <h1 style={{ fontSize: 'clamp(1.35rem, 2.5vw, 1.8rem)', fontWeight: 900, margin: '0 0 0.3rem' }}>
              PoliMoney の操作感を、そのままお試しください。
            </h1>
            <p style={{ fontSize: '0.88rem', color: '#475569', margin: 0, lineHeight: 1.6 }}>
              架空の地方議員データ（7件）で、レシートAI仕分け・団体3区分切替・法令アラート・総務省様式CSV出力まで体験できます。データはブラウザ内のみの一時表示です。
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.55rem', flexWrap: 'wrap' }}>
            <Link to={primaryCtaTo} className="pm-btn pm-btn-primary pm-btn-sm">
              {primaryCtaLabel} <ArrowRight size={15} />
            </Link>
            <button type="button" className="pm-btn pm-btn-outline pm-btn-sm" onClick={handleReset}>
              <RotateCcw size={14} /> 初期データに戻す
            </button>
          </div>
        </div>

        {/* サンプルレシート AI自動仕分け体験ボックス */}
        <section className="pm-panel pm-demo-ocr-panel" aria-label="サンプルレシートAI仕分け体験">
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem', marginBottom: '0.85rem' }}>
            <div>
              <h2 style={{ fontSize: '1.02rem', fontWeight: 900, margin: '0 0 0.2rem', display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                <Camera size={17} color="#059669" />
                ① サンプルレシートで「AI自動仕分け」を体験
              </h2>
              <p style={{ fontSize: '0.8rem', color: '#475569', margin: 0 }}>
                いずれかのレシートを押すと、日付・金額・支払先・住所・法定費目の自動抽出イメージを試せます。
              </p>
            </div>
          </div>

          <div className="pm-demo-sample-grid">
            {SAMPLE_RECEIPTS.map((sample) => (
              <button
                key={sample.id}
                type="button"
                className={`pm-demo-sample-btn ${lastScanned?.id === sample.id ? 'is-selected' : ''}`}
                onClick={() => handleSampleScan(sample)}
                disabled={Boolean(scanningId)}
              >
                <div className="pm-demo-sample-icon">
                  {scanningId === sample.id ? <Loader2 size={17} className="animate-spin" /> : <ReceiptText size={17} />}
                </div>
                <div style={{ textAlign: 'left' }}>
                  <strong>{sample.label}</strong>
                  <span>{sample.badge}</span>
                </div>
              </button>
            ))}
          </div>

          {lastScanned && (
            <div className="pm-demo-extract-card" aria-live="polite">
              <div className="pm-demo-extract-head">
                <span><Sparkles size={14} /> AI読み取り結果（サンプル）</span>
                <button type="button" className="pm-btn pm-btn-primary pm-btn-sm" onClick={handleAddSampleToLedger}>
                  この仕分けを下の帳簿に追加する ＋
                </button>
              </div>
              <div className="pm-demo-extract-grid">
                <div><span>日付</span><strong>{formatDateJp(lastScanned.data.tx_date)}（{toWarekiDate(lastScanned.data.tx_date)}）</strong></div>
                <div><span>金額</span><strong>{formatYen(lastScanned.data.amount)}</strong></div>
                <div><span>法定費目</span><strong style={{ color: '#059669' }}>{getCategoryMeta('expense', lastScanned.data.category_code).label}</strong></div>
                <div><span>支払先</span><strong>{lastScanned.data.counterparty_name}</strong></div>
                <div><span>住所</span><strong>{lastScanned.data.counterparty_address}</strong></div>
                <div><span>目的</span><strong>{lastScanned.data.purpose}</strong></div>
              </div>
              <div className="pm-ai-reason" style={{ marginTop: '0.65rem' }}>
                <strong>AI仕分け理由：</strong>{lastScanned.aiReason}
              </div>
            </div>
          )}
        </section>

        {/* 団体3区分リアルタイム切替 */}
        <section className="pm-panel" style={{ marginBottom: '1.1rem' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '0.6rem', marginBottom: '0.65rem' }}>
            <strong style={{ fontSize: '0.92rem' }}>② 政治団体の区分を切り替えて、アラート変化を体験</strong>
            <span className="pm-deadline-pill">
              <CalendarClock size={12} /> 提出期限：{deadlineInfo.label}（あと{Math.max(0, deadlineInfo.daysLeft)}日）
            </span>
          </div>
          <div className="pm-org-switch" style={{ marginBottom: 0 }} role="radiogroup" aria-label="デモ団体区分">
            {ORG_TYPES.map((org) => (
              <button
                key={org.key}
                type="button"
                role="radio"
                aria-checked={orgType === org.key}
                onClick={() => handleOrgTypeChange(org.key)}
                className={`pm-org-pill ${orgType === org.key ? 'is-active' : ''}`}
              >
                <strong>{org.shortLabel}</strong>
                <span>{org.ruleBadge}</span>
              </button>
            ))}
          </div>
        </section>

        {/* サマリー4枚 */}
        <section className="pm-summary-grid" aria-label="デモ収支サマリー">
          <div className="pm-summary-card">
            <div className="pm-summary-label">前年繰越 ＋ 収入合計</div>
            <div className="pm-summary-value">{formatYen(stats.incomeWithCarryover)}</div>
            <div className="pm-summary-sub">繰越 {formatYen(stats.carryover)} ／ 収入 {formatYen(stats.totalIncome)}</div>
          </div>
          <div className="pm-summary-card">
            <div className="pm-summary-label">支出合計（2026年）</div>
            <div className="pm-summary-value">{formatYen(stats.totalExpense)}</div>
            <div className="pm-summary-sub">登録件数 {transactions.filter((t) => t.tx_type === 'expense').length}件</div>
          </div>
          <div className="pm-summary-card is-balance">
            <div className="pm-summary-label">翌年繰越残高（見込）</div>
            <div className="pm-summary-value" style={{ color: '#065F46' }}>{formatYen(stats.balance)}</div>
            <div className="pm-summary-sub">繰越＋収入−支出</div>
          </div>
          <div className={`pm-summary-card ${stats.alertCount > 0 ? 'is-alert' : ''}`}>
            <div className="pm-summary-label">要確認アラート件数</div>
            <div className="pm-summary-value" style={{ color: stats.alertCount > 0 ? '#92400E' : '#065F46' }}>
              {stats.alertCount}件
            </div>
            <div className="pm-summary-sub">上の3区分切替で件数が変化</div>
          </div>
        </section>

        {/* 4タブ */}
        <div className="pm-toolbar">
          <div className="pm-tabs" role="tablist" aria-label="デモ表示切替">
            <button type="button" role="tab" aria-selected={activeTab === 'list'} className={`pm-tab-btn ${activeTab === 'list' ? 'is-active' : ''}`} onClick={() => setActiveTab('list')}>
              <List size={15} /> 明細一覧 ({transactions.length})
            </button>
            <button type="button" role="tab" aria-selected={activeTab === 'summary'} className={`pm-tab-btn ${activeTab === 'summary' ? 'is-active' : ''}`} onClick={() => setActiveTab('summary')}>
              <BarChart3 size={15} /> 費目別集計
            </button>
            <button type="button" role="tab" aria-selected={activeTab === 'print'} className={`pm-tab-btn ${activeTab === 'print' ? 'is-active' : ''}`} onClick={() => setActiveTab('print')}>
              <Printer size={15} /> 領収書A4台紙 ({receiptTargets.length})
            </button>
            <button type="button" role="tab" aria-selected={activeTab === 'submit'} className={`pm-tab-btn ${activeTab === 'submit' ? 'is-active' : ''}`} onClick={() => setActiveTab('submit')}>
              <ShieldCheck size={15} /> 提出チェック＆総務省CSV
              {stats.alertCount > 0 && <span className="pm-tab-count">{stats.alertCount}</span>}
            </button>
          </div>
        </div>

        {activeTab === 'list' && (
          <section className="pm-panel">
            <div className="pm-tx-list">
              {annotatedTransactions.map(({ tx, alerts }) => {
                const cat = getCategoryMeta(tx.tx_type, tx.category_code);
                const hasError = alerts.some((a) => a.level === 'error');
                const hasWarn = !hasError && alerts.length > 0;
                return (
                  <article key={tx.id} className={`pm-tx-row ${hasError ? 'has-error' : hasWarn ? 'has-warning' : ''}`}>
                    <div className="pm-tx-date">
                      {formatDateJp(tx.tx_date)}
                      <div style={{ fontSize: '0.7rem', color: '#64748B' }}>{toWarekiDate(tx.tx_date)}</div>
                    </div>
                    <div className="pm-tx-main">
                      <div className="pm-tx-tags">
                        <span className={`pm-badge ${tx.tx_type === 'income' ? 'pm-badge-income' : 'pm-badge-expense'}`}>
                          {tx.tx_type === 'income' ? '収入' : '支出'}・{cat.shortLabel}
                        </span>
                        {tx.ai_classified && <span className="pm-badge pm-badge-ai"><Sparkles size={11} /> AI仕分け</span>}
                        {tx.receipt_path && <span className="pm-badge pm-badge-receipt">領収書あり</span>}
                      </div>
                      <div className="pm-tx-title">{tx.purpose}</div>
                      <div className="pm-tx-sub">{tx.counterparty_name}{tx.counterparty_address ? ` ／ ${tx.counterparty_address}` : ''}</div>
                      {alerts.length > 0 && (
                        <div className="pm-tx-alerts">
                          {alerts.map((a) => (
                            <div key={a.code} className={`pm-inline-alert is-${a.level}`}>
                              <AlertTriangle size={13} style={{ flexShrink: 0, marginTop: '1px' }} />
                              <span>{a.message}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className={`pm-tx-amount ${tx.tx_type === 'income' ? 'is-income' : ''}`}>
                      {tx.tx_type === 'income' ? '+' : ''}{formatYen(tx.amount)}
                    </div>
                    <div className="pm-tx-actions">
                      <button type="button" className="pm-btn pm-btn-danger pm-btn-sm" onClick={() => handleDelete(tx.id)}>
                        <Trash2 size={14} /> 削除
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {activeTab === 'summary' && (
          <section className="pm-panel">
            <h2 style={{ fontSize: '1.05rem', fontWeight: 900, margin: '0 0 0.85rem' }}>費目別集計表（総務省様式順・デモ）</h2>
            <div className="pm-table-wrap" style={{ marginBottom: '1.25rem' }}>
              <table className="pm-summary-table">
                <thead><tr><th>支出の部（法定費目）</th><th className="num">金額（円）</th></tr></thead>
                <tbody>
                  <tr className="is-group-row"><td>I. 経常経費 計</td><td className="num">{formatYen(categorySummary.ordinaryTotal)}</td></tr>
                  {categorySummary.ordinaryCats.map((c) => (
                    <tr key={c.code}><td style={{ paddingLeft: '1.5rem' }}>{c.label}</td><td className="num">{formatYen(categorySummary.expenseTotals[c.code] || 0)}</td></tr>
                  ))}
                  <tr className="is-group-row"><td>II. 政治活動費 計</td><td className="num">{formatYen(categorySummary.politicalTotal)}</td></tr>
                  {categorySummary.politicalCats.map((c) => (
                    <tr key={c.code}><td style={{ paddingLeft: '1.5rem' }}>{c.label}</td><td className="num">{formatYen(categorySummary.expenseTotals[c.code] || 0)}</td></tr>
                  ))}
                  <tr className="is-total-row"><td>支出合計</td><td className="num">{formatYen(stats.totalExpense)}</td></tr>
                </tbody>
              </table>
            </div>
            <div className="pm-table-wrap">
              <table className="pm-summary-table">
                <thead><tr><th>収入の部（法定費目）</th><th className="num">金額（円）</th></tr></thead>
                <tbody>
                  <tr><td>前年からの繰越額</td><td className="num">{formatYen(stats.carryover)}</td></tr>
                  {INCOME_CATEGORIES.map((c) => (
                    <tr key={c.code}><td>{c.label}</td><td className="num">{formatYen(categorySummary.incomeTotals[c.code] || 0)}</td></tr>
                  ))}
                  <tr className="is-total-row"><td>収入総額（繰越含む）</td><td className="num">{formatYen(stats.incomeWithCarryover)}</td></tr>
                </tbody>
              </table>
            </div>
          </section>
        )}

        {activeTab === 'print' && (
          <section className="pm-panel">
            <h2 style={{ fontSize: '1.05rem', fontWeight: 900, margin: '0 0 0.4rem' }}>領収書写し A4台紙プレビュー（{receiptTargets.length}件）</h2>
            <p style={{ fontSize: '0.82rem', color: '#475569', margin: '0 0 1rem' }}>
              本番アプリでは、保存した実領収書画像に整理番号・日付・金額・支払先を自動で並べて A4 PDF 保存・印刷できます。
            </p>
            {receiptTargets.length === 0 ? (
              <div className="pm-empty-state">
                <CheckCircle2 size={32} color="#059669" />
                <h3>現在の団体区分（{orgMeta.shortLabel}）では添付対象がありません</h3>
              </div>
            ) : (
              <div className="pm-print-grid">
                {receiptTargets.map((tx, idx) => (
                  <div key={tx.id} className="pm-print-card">
                    <div className="pm-print-card-meta">
                      <div>
                        <span className="pm-print-card-num">No.{idx + 1}</span>
                        <strong>{getCategoryMeta('expense', tx.category_code).label}</strong>
                        <span style={{ float: 'right', fontWeight: 900 }}>{formatYen(tx.amount)}</span>
                      </div>
                      <div style={{ marginTop: '0.2rem' }}>日付：{formatDateJp(tx.tx_date)}（{toWarekiDate(tx.tx_date)}）</div>
                      <div>支払先：{tx.counterparty_name}（{tx.counterparty_address || '住所未入力'}）</div>
                    </div>
                    <div className="pm-print-card-img-wrap" style={{ flexDirection: 'column', gap: '0.35rem', color: tx.receipt_path ? '#047857' : '#92400E', fontSize: '0.78rem', fontWeight: 700 }}>
                      <ReceiptText size={26} />
                      <span>{tx.receipt_path ? '（サンプル領収書画像エリア）' : '⚠️ 領収書画像が未添付です'}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {activeTab === 'submit' && (
          <section className="pm-panel">
            <h2 style={{ fontSize: '1.05rem', fontWeight: 900, margin: '0 0 0.4rem', display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
              <FileSpreadsheet size={18} color="#059669" /> 提出チェック＆総務省様式CSV（実際にダウンロード可能）
            </h2>
            <p style={{ fontSize: '0.82rem', color: '#475569', margin: '0 0 1rem' }}>
              現在のデモデータから、和暦（R8等）・整理番号入りの総務省様式第7号CSVを実際にダウンロードして Excel 等で確認できます。
            </p>
            <div className="pm-export-grid" style={{ marginBottom: '1rem' }}>
              <div className="pm-export-tile">
                <div><strong>総務省様式 支出明細CSV</strong><span>様式第7号（その14・15）項目順・和暦付き</span></div>
                <button type="button" className="pm-btn pm-btn-primary pm-btn-sm" onClick={() => exportSoumuExpenseCsv({ org: demoOrg, fiscalYear: 2026, transactions })}>
                  <Download size={14} /> 試す
                </button>
              </div>
              <div className="pm-export-tile">
                <div><strong>総務省様式 収入明細CSV</strong><span>様式第7号（その2〜12）項目順・公開対象判定付き</span></div>
                <button type="button" className="pm-btn pm-btn-primary pm-btn-sm" onClick={() => exportSoumuIncomeCsv({ org: demoOrg, fiscalYear: 2026, transactions })}>
                  <Download size={14} /> 試す
                </button>
              </div>
              <div className="pm-export-tile">
                <div><strong>会計帳簿 全件CSV</strong><span>収支時系列一括（BOM付きUTF-8）</span></div>
                <button type="button" className="pm-btn pm-btn-outline pm-btn-sm" onClick={() => exportTransactionsToCsv({ org: demoOrg, fiscalYear: 2026, transactions })}>
                  <Download size={14} /> 試す
                </button>
              </div>
            </div>

            {issueItems.length > 0 && (
              <div style={{ marginTop: '0.75rem' }}>
                <h3 style={{ fontSize: '0.9rem', fontWeight: 900, margin: '0 0 0.5rem', color: '#92400E' }}>
                  検出中の要確認アラート（{issueItems.length}件）
                </h3>
                <div className="pm-tx-alerts">
                  {issueItems.map(({ tx, alerts }) =>
                    alerts.map((a) => (
                      <div key={`${tx.id}-${a.code}`} className={`pm-inline-alert is-${a.level}`}>
                        <AlertTriangle size={14} style={{ flexShrink: 0, marginTop: '1px' }} />
                        <span><strong>{tx.purpose}（{formatYen(tx.amount)}）</strong>：{a.message}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </section>
        )}

        {/* 下部CTA */}
        <section className="pm-demo-bottom-cta">
          <div>
            <h2>自分の政治団体のデータで始めてみませんか？</h2>
            <p>2027年1月法改正応援でスタンダードプランが初回3ヶ月無料。まずはフリープラン（ずっと0円・AI仕分け月10枚無料）から試せます。</p>
          </div>
          <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
            <Link to={primaryCtaTo} className="pm-btn pm-btn-white">
              {primaryCtaLabel} <ArrowRight size={16} />
            </Link>
            <Link to="/money/guide" className="pm-btn pm-btn-ghost-white">
              機能・法改正・料金詳細を見る
            </Link>
          </div>
        </section>

        <div className="pm-disclaimer-box" style={{ marginTop: '1.5rem' }}>
          <Info size={16} style={{ flexShrink: 0, marginTop: '2px', color: '#64748B' }} />
          <div><strong>免責事項：</strong>{MONEY_DISCLAIMER_TEXT}</div>
        </div>
      </main>

      <SeoFooter />
    </div>
  );
}
