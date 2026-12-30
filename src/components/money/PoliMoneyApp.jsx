import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Camera,
  Plus,
  FileSpreadsheet,
  Printer,
  Settings,
  AlertTriangle,
  List,
  BarChart3,
  Edit3,
  Info,
  ReceiptText,
  LogIn,
  UserPlus,
  Sparkles,
  Image as ImageIcon,
  Loader2,
  ShieldCheck,
  CalendarClock,
  CheckCircle2,
  CreditCard,
  Upload,
  X,
} from 'lucide-react';
import MoneySubNav from './MoneySubNav';
import useNoIndex from '../../hooks/useNoIndex';
import { supabase } from '../../lib/supabase';
import { trackEvent } from '../../lib/analytics';
import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  MONEY_DISCLAIMER_TEXT,
  evaluateTransactionAlerts,
  getCategoryMeta,
  getOrgTypeMeta,
} from '../../data/moneyMasterData';
import { exportTransactionsToCsv, formatDateJp, formatYen, getSubmissionDeadlineInfo } from '../../lib/moneyUtils';
import MoneyOrgSetupModal from './MoneyOrgSetupModal';
import MoneyTransactionModal from './MoneyTransactionModal';
import MoneyReceiptPrintView from './MoneyReceiptPrintView';
import MoneySubmissionGuide from './MoneySubmissionGuide';
import MoneyBankCsvModal from './MoneyBankCsvModal';
import './poliMoney.css';

const DEFAULT_YEARS = [2025, 2026, 2027, 2028];

export default function PoliMoneyApp() {
  useNoIndex();

  const [authLoading, setAuthLoading] = useState(true);
  const [sessionUser, setSessionUser] = useState(null);
  const [userRow, setUserRow] = useState(null);

  const [org, setOrg] = useState(null);
  const [orgLoading, setOrgLoading] = useState(false);
  const [fiscalYear, setFiscalYear] = useState(2026);
  const [yearCounts, setYearCounts] = useState({});
  const [transactions, setTransactions] = useState([]);
  const [txLoading, setTxLoading] = useState(false);
  const [dbError, setDbError] = useState('');
  const [toastMsg, setToastMsg] = useState('');

  const [activeTab, setActiveTab] = useState('list'); // 'list' | 'summary' | 'print'
  const [filterType, setFilterType] = useState('all'); // 'all' | 'expense' | 'income' | 'alert'
  const [searchQuery, setSearchQuery] = useState('');

  const [showOrgModal, setShowOrgModal] = useState(false);
  const [showCsvModal, setShowCsvModal] = useState(false);
  const [subscription, setSubscription] = useState(null);
  const [billingLoading, setBillingLoading] = useState(false);
  const [txModalState, setTxModalState] = useState({
    open: false,
    mode: 'expense',
    tx: null,
  });

  const showToast = useCallback((msg) => {
    setToastMsg(msg);
  }, []);

  useEffect(() => {
    if (!toastMsg) return;
    const timer = setTimeout(() => setToastMsg(''), 4500);
    return () => clearTimeout(timer);
  }, [toastMsg]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const { data } = await supabase.auth.getSession();
        const u = data?.session?.user || null;
        if (!active) return;
        setSessionUser(u);
        if (u) {
          const { data: profile } = await supabase
            .from('users')
            .select('id, display_name, role')
            .eq('id', u.id)
            .maybeSingle();
          if (active) {
            setUserRow(profile || { id: u.id, display_name: u.user_metadata?.display_name || 'ログイン中' });
          }
        }
      } catch {
        if (active) setSessionUser(null);
      } finally {
        if (active) setAuthLoading(false);
      }
    })();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      const nextUser = session?.user || null;
      setSessionUser(nextUser);
      if (!nextUser) {
        setUserRow(null);
        setOrg(null);
        setTransactions([]);
        setYearCounts({});
        setSubscription(null);
      }
    });
    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const loadOrganization = useCallback(async (uid) => {
    if (!uid) return;
    setOrgLoading(true);
    setDbError('');
    try {
      const { data, error } = await supabase
        .from('money_organizations')
        .select('*')
        .eq('user_id', uid)
        .order('created_at', { ascending: true })
        .limit(1)
        .maybeSingle();
      if (error) throw error;
      if (data) {
        setOrg(data);
        setFiscalYear(Number(data.fiscal_year || 2026));
      } else {
        setOrg(null);
        setShowOrgModal(true);
      }
    } catch (err) {
      setDbError(
        err?.message?.includes('does not exist') || err?.code === '42P01'
          ? 'PoliReport のデータベーステーブルが未作成です。supabase_money_setup.sql を Supabase SQL Editor で実行してください。'
          : err?.message || '政治団体設定の読み込みに失敗しました。'
      );
    } finally {
      setOrgLoading(false);
    }
  }, []);

  const loadYearCounts = useCallback(async (uid, orgId) => {
    if (!uid || !orgId) return;
    try {
      const { data, error } = await supabase
        .from('money_transactions')
        .select('fiscal_year')
        .eq('user_id', uid)
        .eq('org_id', orgId);
      if (error || !Array.isArray(data)) return;
      const counts = {};
      data.forEach((row) => {
        const y = Number(row.fiscal_year);
        if (Number.isFinite(y)) {
          counts[y] = (counts[y] || 0) + 1;
        }
      });
      setYearCounts(counts);
    } catch {
      // ignore count fetch error
    }
  }, []);

  const loadTransactions = useCallback(async (uid, orgId, year) => {
    if (!uid || !orgId) return;
    setTxLoading(true);
    setDbError('');
    try {
      const { data, error } = await supabase
        .from('money_transactions')
        .select('*')
        .eq('user_id', uid)
        .eq('org_id', orgId)
        .eq('fiscal_year', year)
        .order('tx_date', { ascending: false })
        .order('created_at', { ascending: false });
      if (error) throw error;
      setTransactions(data || []);
    } catch (err) {
      setDbError(err?.message || '収支明細の読み込みに失敗しました。');
    } finally {
      setTxLoading(false);
    }
  }, []);

  const loadSubscription = useCallback(async (uid) => {
    if (!uid) return;
    try {
      const { data, error } = await supabase
        .from('money_subscriptions')
        .select('plan_code, status, current_period_end, cancel_at_period_end')
        .eq('user_id', uid)
        .maybeSingle();
      if (!error) {
        setSubscription(data || null);
      }
    } catch {
      // ignore subscription lookup errors
    }
  }, []);

  useEffect(() => {
    if (sessionUser?.id) {
      loadOrganization(sessionUser.id);
      loadSubscription(sessionUser.id);
    }
  }, [sessionUser?.id, loadOrganization, loadSubscription]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const checkout = params.get('checkout');
    if (!checkout) return;
    if (checkout === 'success') {
      showToast('スタンダードプランのお手続きを受け付けました。まもなく3ヶ月無料トライアル（AI月100枚）が反映されます。');
      if (sessionUser?.id) {
        setTimeout(() => loadSubscription(sessionUser.id), 1500);
      }
    } else if (checkout === 'cancel') {
      showToast('クレジットカード登録をキャンセルしました。引き続きフリープラン（0円・AI月10枚）でご利用いただけます。');
    }
    params.delete('checkout');
    const nextSearch = params.toString();
    const nextUrl = `${window.location.pathname}${nextSearch ? `?${nextSearch}` : ''}${window.location.hash}`;
    window.history.replaceState({}, '', nextUrl);
  }, [sessionUser?.id, showToast, loadSubscription]);

  const handleStartCheckout = async () => {
    setBillingLoading(true);
    setDbError('');
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const accessToken = sessionData?.session?.access_token;
      if (!accessToken) {
        showToast('お手続きには再ログインが必要です。');
        return;
      }
      const res = await fetch('/api/stripe-checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok || !payload?.url) {
        setDbError(payload?.error || '決済画面の起動に失敗しました。');
        return;
      }
      trackEvent('money_checkout_start', { event_category: 'billing', source: 'app_banner' });
      window.location.href = payload.url;
    } catch {
      setDbError('決済画面の起動に失敗しました。時間をおいて再度お試しください。');
    } finally {
      setBillingLoading(false);
    }
  };

  const handleOpenPortal = async () => {
    setBillingLoading(true);
    setDbError('');
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const accessToken = sessionData?.session?.access_token;
      if (!accessToken) {
        showToast('契約管理を開くには再ログインが必要です。');
        return;
      }
      const res = await fetch('/api/stripe-portal', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok || !payload?.url) {
        setDbError(payload?.error || '契約管理画面の起動に失敗しました。');
        return;
      }
      trackEvent('money_portal_open', { event_category: 'billing', source: 'app_banner' });
      window.location.href = payload.url;
    } catch {
      setDbError('契約管理画面の起動に失敗しました。時間をおいて再度お試しください。');
    } finally {
      setBillingLoading(false);
    }
  };

  useEffect(() => {
    if (sessionUser?.id && org?.id) {
      loadTransactions(sessionUser.id, org.id, fiscalYear);
      loadYearCounts(sessionUser.id, org.id);
    }
  }, [sessionUser?.id, org?.id, fiscalYear, loadTransactions, loadYearCounts]);

  const handleSaveOrg = async (payload) => {
    if (!sessionUser?.id) return;
    if (org?.id) {
      const { data, error } = await supabase
        .from('money_organizations')
        .update(payload)
        .eq('id', org.id)
        .eq('user_id', sessionUser.id)
        .select()
        .single();
      if (error) throw error;
      setOrg(data);
      setFiscalYear(Number(data.fiscal_year || fiscalYear));
    } else {
      const { data, error } = await supabase
        .from('money_organizations')
        .insert({ ...payload, user_id: sessionUser.id })
        .select()
        .single();
      if (error) throw error;
      setOrg(data);
      setFiscalYear(Number(data.fiscal_year || fiscalYear));
    }
    setShowOrgModal(false);
  };

  const handleSaveTx = async (payload) => {
    if (!sessionUser?.id || !org?.id) return;
    const { id, _previousReceiptPath, ...fields } = payload;
    if (id) {
      const { error } = await supabase
        .from('money_transactions')
        .update({ ...fields, user_id: sessionUser.id })
        .eq('id', id)
        .eq('user_id', sessionUser.id);
      if (error) throw error;
      if (_previousReceiptPath && _previousReceiptPath !== fields.receipt_path) {
        supabase.storage.from('money-receipts').remove([_previousReceiptPath]).catch(() => {});
      }
    } else {
      const { error } = await supabase
        .from('money_transactions')
        .insert({ ...fields, user_id: sessionUser.id });
      if (error) throw error;
    }

    const savedYear = Number(fields.fiscal_year) || fiscalYear;
    setTxModalState({ open: false, mode: 'expense', tx: null });
    await loadYearCounts(sessionUser.id, org.id);

    if (savedYear !== fiscalYear) {
      setFiscalYear(savedYear);
      await loadTransactions(sessionUser.id, org.id, savedYear);
      showToast(`${savedYear}年分に登録し、表示年度を「${savedYear}年分」に自動切替しました`);
    } else {
      await loadTransactions(sessionUser.id, org.id, fiscalYear);
      showToast(id ? '収支明細を更新しました' : `${savedYear}年分に収支明細を登録しました`);
    }
  };

  const handleDeleteTx = async (tx) => {
    if (!sessionUser?.id || !tx?.id) return;
    const { error } = await supabase
      .from('money_transactions')
      .delete()
      .eq('id', tx.id)
      .eq('user_id', sessionUser.id);
    if (error) throw error;
    if (tx.receipt_path) {
      await supabase.storage.from('money-receipts').remove([tx.receipt_path]).catch(() => {});
    }
    setTxModalState({ open: false, mode: 'expense', tx: null });
    await Promise.all([
      loadTransactions(sessionUser.id, org.id, fiscalYear),
      loadYearCounts(sessionUser.id, org.id),
    ]);
    showToast('収支明細を削除しました');
  };

  const handleBulkImportTx = async (rows) => {
    if (!sessionUser?.id || !org?.id || !Array.isArray(rows) || rows.length === 0) return;
    const payloads = rows.map((row) => {
      const parsedYear = Number(String(row.tx_date || '').slice(0, 4));
      const rowYear = Number.isFinite(parsedYear) && parsedYear >= 2000 && parsedYear <= 2100 ? parsedYear : fiscalYear;
      return {
        user_id: sessionUser.id,
        org_id: org.id,
        fiscal_year: rowYear,
        tx_type: row.tx_type === 'income' ? 'income' : 'expense',
        tx_date: row.tx_date,
        amount: Math.round(Number(row.amount || 0)),
        category_code: row.category_code,
        purpose: String(row.purpose || '').trim(),
        counterparty_name: String(row.counterparty_name || '').trim(),
        counterparty_address: '',
        counterparty_occupation: '',
        receipt_path: null,
        ai_classified: false,
        memo: String(row.memo || '').trim(),
      };
    });

    const { error } = await supabase.from('money_transactions').insert(payloads);
    if (error) throw error;

    await Promise.all([
      loadTransactions(sessionUser.id, org.id, fiscalYear),
      loadYearCounts(sessionUser.id, org.id),
    ]);
    trackEvent('money_bank_csv_import', {
      event_category: 'transaction',
      org_type: org.org_type,
      fiscal_year: fiscalYear,
      count: payloads.length,
    });
    const otherYears = [...new Set(payloads.map((p) => p.fiscal_year).filter((y) => y !== fiscalYear))];
    if (otherYears.length > 0) {
      showToast(`銀行CSVから${payloads.length}件を一括登録しました（${otherYears.join('・')}年分の明細は年度切替で確認できます）`);
    } else {
      showToast(`銀行CSVから${payloads.length}件の収支明細を一括登録しました`);
    }
  };

  const annotatedTransactions = useMemo(() => {
    return transactions.map((tx) => ({
      tx,
      alerts: evaluateTransactionAlerts(tx, org?.org_type, transactions),
    }));
  }, [transactions, org?.org_type]);

  const stats = useMemo(() => {
    const carryover = Number(org?.carryover_amount || 0);
    let totalIncome = 0;
    let totalExpense = 0;
    let alertCount = 0;
    let errorCount = 0;

    annotatedTransactions.forEach(({ tx, alerts }) => {
      if (tx.tx_type === 'income') {
        totalIncome += Number(tx.amount || 0);
      } else {
        totalExpense += Number(tx.amount || 0);
      }
      if (alerts.length > 0) {
        alertCount += 1;
        if (alerts.some((a) => a.level === 'error')) errorCount += 1;
      }
    });

    return {
      carryover,
      totalIncome,
      incomeWithCarryover: carryover + totalIncome,
      totalExpense,
      balance: carryover + totalIncome - totalExpense,
      alertCount,
      errorCount,
    };
  }, [annotatedTransactions, org?.carryover_amount]);

  const filteredTransactions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return annotatedTransactions.filter(({ tx, alerts }) => {
      if (filterType === 'expense' && tx.tx_type !== 'expense') return false;
      if (filterType === 'income' && tx.tx_type !== 'income') return false;
      if (filterType === 'alert' && alerts.length === 0) return false;
      if (!q) return true;
      const cat = getCategoryMeta(tx.tx_type, tx.category_code);
      const hay = [
        tx.purpose,
        tx.counterparty_name,
        tx.counterparty_address,
        tx.memo,
        cat.label,
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [annotatedTransactions, filterType, searchQuery]);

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
    const ordinaryTotal = ordinaryCats.reduce((s, c) => s + (expenseTotals[c.code] || 0), 0);
    const politicalTotal = politicalCats.reduce((s, c) => s + (expenseTotals[c.code] || 0), 0);
    return {
      expenseTotals,
      incomeTotals,
      ordinaryCats,
      politicalCats,
      ordinaryTotal,
      politicalTotal,
    };
  }, [transactions]);

  const handleExportCsv = () => {
    if (!org) return;
    exportTransactionsToCsv({ org, fiscalYear, transactions });
    trackEvent('money_export_csv', {
      event_category: 'export',
      org_type: org.org_type,
      fiscal_year: fiscalYear,
      count: transactions.length,
    });
  };

  const availableYears = useMemo(() => {
    const set = new Set([...DEFAULT_YEARS, Number(fiscalYear)]);
    Object.keys(yearCounts).forEach((y) => {
      const num = Number(y);
      if (Number.isFinite(num)) set.add(num);
    });
    return Array.from(set).sort((a, b) => a - b);
  }, [yearCounts, fiscalYear]);

  const otherYearsWithData = useMemo(() => {
    return Object.entries(yearCounts)
      .map(([y, c]) => ({ year: Number(y), count: Number(c) }))
      .filter((item) => item.year !== Number(fiscalYear) && item.count > 0)
      .sort((a, b) => b.year - a.year);
  }, [yearCounts, fiscalYear]);

  const orgMeta = getOrgTypeMeta(org?.org_type);
  const deadlineInfo = getSubmissionDeadlineInfo(fiscalYear, org?.org_type);
  const isStandardActive =
    subscription?.plan_code === 'standard' && ['active', 'trialing'].includes(subscription?.status);
  const isTrialing = isStandardActive && subscription?.status === 'trialing';
  const nextBillingLabel = subscription?.current_period_end
    ? new Date(subscription.current_period_end).toLocaleDateString('ja-JP')
    : '';

  // 1. 認証読み込み中
  if (authLoading) {
    return (
      <div className="pm-page">
        <MoneySubNav activePath="/report/app" user={null} />
        <div className="pm-container" style={{ padding: '4rem 1rem', textAlign: 'center', color: '#64748B', fontWeight: 700 }}>
          <Loader2 size={24} className="animate-spin" style={{ marginBottom: '0.5rem' }} />
          <div>アカウントを確認中...</div>
        </div>
      </div>
    );
  }

  // 2. 未ログイン時のガード表示
  if (!sessionUser) {
    return (
      <div className="pm-page">
        <MoneySubNav activePath="/report/app" user={null} />
        <main className="pm-container">
          <div className="pm-auth-guard">
            <div className="pm-hero-badge" style={{ marginBottom: '0.75rem' }}>
              <ReceiptText size={14} /> PoliReport 収支管理アプリ
            </div>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 900, margin: '0 0 0.65rem' }}>
              ログインして政治資金の記帳を始めましょう
            </h1>
            <p style={{ fontSize: '0.92rem', color: '#475569', lineHeight: 1.7, margin: '0 0 1.5rem' }}>
              領収書AI自動仕分け・法令アラート・CSV出力・A4領収書印刷は、PoliStep・PoliStart と共通の無料アカウントでご利用いただけます。データは本人アカウント以外からは一切閲覧できません。
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              <Link to="/auth?mode=register&from=report" className="pm-btn pm-btn-primary">
                <UserPlus size={16} /> 無料アカウントを作成して始める
              </Link>
              <Link to="/auth?mode=login&from=report" className="pm-btn pm-btn-outline">
                <LogIn size={16} /> 既存アカウントでログイン
              </Link>
              <Link to="/report" style={{ marginTop: '0.5rem', fontSize: '0.84rem', color: '#0D8259', fontWeight: 700, textDecoration: 'none' }}>
                ← PoliReport サービス紹介へ戻る
              </Link>
            </div>
          </div>
        </main>
      </div>
    );
  }

  // 3. ログイン後メイン画面
  return (
    <div className="pm-page">
      <MoneySubNav activePath="/report/app" user={userRow} />

      <main className="pm-container pm-app-main">
        {/* 団体ヘッダー */}
        <header className="pm-app-header pm-no-print">
          <div>
            <div className="pm-app-title-row">
              <h1>{org?.name || 'PoliReport（初期設定待ち）'}</h1>
              {org && <span className="pm-org-badge">{orgMeta.shortLabel}</span>}
              <span className="pm-deadline-pill">
                <CalendarClock size={12} /> {deadlineInfo.label}提出（{deadlineInfo.daysLeft >= 0 ? `あと${deadlineInfo.daysLeft}日` : '期限超過'}）
              </span>
            </div>
            <div className="pm-app-header-meta">
              {org ? orgMeta.ruleBadge : '政治団体の名称と区分を設定してください'}
            </div>
          </div>

          <div className="pm-app-header-actions">
            <select
              aria-label="対象年度切替"
              className="pm-select"
              style={{ width: 'auto', padding: '0.48rem 0.8rem', fontSize: '0.84rem', fontWeight: 800 }}
              value={fiscalYear}
              onChange={(e) => setFiscalYear(Number(e.target.value))}
            >
              {availableYears.map((y) => (
                <option key={y} value={y}>
                  {y}年分{yearCounts[y] ? ` (${yearCounts[y]}件)` : ''}
                </option>
              ))}
            </select>
            <button
              type="button"
              className="pm-btn pm-btn-outline pm-btn-sm"
              onClick={() => setShowOrgModal(true)}
            >
              <Settings size={15} /> 団体設定
            </button>
          </div>
        </header>

        {toastMsg && (
          <div className="pm-toast pm-no-print" role="status" aria-live="polite">
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
              <CheckCircle2 size={16} color="#059669" />
              {toastMsg}
            </span>
            <button type="button" onClick={() => setToastMsg('')} aria-label="通知を閉じる" className="pm-toast-close">
              <X size={15} />
            </button>
          </div>
        )}

        {dbError && (
          <div className="pm-inline-alert is-error pm-no-print" style={{ marginBottom: '1rem' }} role="alert">
            <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: '1px' }} />
            <span>{dbError}</span>
          </div>
        )}

        {/* プラン・決済ステータスバー */}
        <section
          className="pm-panel pm-no-print"
          aria-label="ご利用プラン状況"
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.75rem',
            padding: '0.85rem 1.15rem',
            marginBottom: '1rem',
            background: isStandardActive ? '#ECFDF5' : '#FFFFFF',
            borderColor: isStandardActive ? '#A7F3D0' : '#E2E8F0',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', flexWrap: 'wrap', fontSize: '0.86rem' }}>
            <CreditCard size={16} color={isStandardActive ? '#059669' : '#64748B'} />
            {isTrialing ? (
              <span style={{ fontWeight: 800, color: '#065F46' }}>
                スタンダード（3ヶ月無料トライアル中・AI月100枚）
                {nextBillingLabel ? `：${nextBillingLabel} から月額980円（税込）` : ''}
                {subscription?.cancel_at_period_end ? '（※解約予約済み・自動課金なし）' : ''}
              </span>
            ) : isStandardActive ? (
              <span style={{ fontWeight: 800, color: '#065F46' }}>
                スタンダード契約中（AI月100枚・月額980円税込）
                {nextBillingLabel ? `／次回更新日：${nextBillingLabel}` : ''}
                {subscription?.cancel_at_period_end ? '（※解約予約済み）' : ''}
              </span>
            ) : (
              <span style={{ fontWeight: 700, color: '#334155' }}>
                現在のプラン：<strong>フリープラン</strong>（0円・AI自動仕分け月10枚まで無料）
              </span>
            )}
          </div>
          <div>
            {isStandardActive ? (
              <button
                type="button"
                className="pm-btn pm-btn-outline pm-btn-sm"
                disabled={billingLoading}
                onClick={handleOpenPortal}
              >
                {billingLoading ? <Loader2 size={14} className="animate-spin" /> : null}
                契約管理・解約
              </button>
            ) : (
              <button
                type="button"
                className="pm-btn pm-btn-primary pm-btn-sm"
                style={{ whiteSpace: 'normal', textAlign: 'center', lineHeight: 1.35, maxWidth: '100%' }}
                disabled={billingLoading}
                onClick={handleStartCheckout}
              >
                {billingLoading ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} style={{ flexShrink: 0 }} />}
                <span>初回3ヶ月無料でスタンダード開始（クレカ登録）</span>
              </button>
            )}
          </div>
        </section>

        {/* 4枚サマリーカード */}
        <section className="pm-summary-grid pm-no-print" aria-label="年間収支サマリー">
          <div className="pm-summary-card">
            <div className="pm-summary-label">前年繰越 ＋ 収入合計</div>
            <div className="pm-summary-value">{formatYen(stats.incomeWithCarryover)}</div>
            <div className="pm-summary-sub">
              繰越 {formatYen(stats.carryover)} ／ 収入 {formatYen(stats.totalIncome)}
            </div>
          </div>
          <div className="pm-summary-card">
            <div className="pm-summary-label">支出合計（{fiscalYear}年）</div>
            <div className="pm-summary-value">{formatYen(stats.totalExpense)}</div>
            <div className="pm-summary-sub">
              登録件数 {transactions.filter((t) => t.tx_type === 'expense').length}件
            </div>
          </div>
          <div className="pm-summary-card is-balance">
            <div className="pm-summary-label">翌年繰越残高（見込）</div>
            <div className="pm-summary-value" style={{ color: stats.balance < 0 ? '#B91C1C' : '#065F46' }}>
              {formatYen(stats.balance)}
            </div>
            <div className="pm-summary-sub">繰越＋収入−支出</div>
          </div>
          <div
            className={`pm-summary-card is-clickable ${stats.alertCount > 0 ? 'is-alert' : ''}`}
            role="button"
            tabIndex={0}
            onClick={() => {
              setActiveTab('list');
              setFilterType(stats.alertCount > 0 ? 'alert' : 'all');
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setActiveTab('list');
                setFilterType(stats.alertCount > 0 ? 'alert' : 'all');
              }
            }}
          >
            <div className="pm-summary-label">要確認アラート件数</div>
            <div className="pm-summary-value" style={{ color: stats.errorCount > 0 ? '#991B1B' : stats.alertCount > 0 ? '#92400E' : '#065F46' }}>
              {stats.alertCount}件
            </div>
            <div className="pm-summary-sub">
              {stats.alertCount > 0 ? 'タップして対象明細を表示 →' : '現在のアラートはありません'}
            </div>
          </div>
        </section>

        {/* タブ＆登録・出力アクション */}
        <div className="pm-toolbar pm-no-print">
          <div className="pm-tabs" role="tablist" aria-label="表示切替">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'list'}
              className={`pm-tab-btn ${activeTab === 'list' ? 'is-active' : ''}`}
              onClick={() => setActiveTab('list')}
            >
              <List size={15} /> 明細一覧
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'summary'}
              className={`pm-tab-btn ${activeTab === 'summary' ? 'is-active' : ''}`}
              onClick={() => setActiveTab('summary')}
            >
              <BarChart3 size={15} /> 費目別集計
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'print'}
              className={`pm-tab-btn ${activeTab === 'print' ? 'is-active' : ''}`}
              onClick={() => setActiveTab('print')}
            >
              <Printer size={15} /> 領収書A4印刷
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'submit'}
              className={`pm-tab-btn ${activeTab === 'submit' ? 'is-active' : ''}`}
              onClick={() => setActiveTab('submit')}
            >
              <ShieldCheck size={15} /> 提出チェック＆総務省出力
              {stats.alertCount > 0 && (
                <span className="pm-tab-count">{stats.alertCount}</span>
              )}
            </button>
          </div>

          <div className="pm-toolbar-actions">
            <button
              type="button"
              className="pm-btn pm-btn-primary pm-btn-sm"
              disabled={!org}
              onClick={() =>
                setTxModalState({ open: true, mode: 'expense', tx: null })
              }
            >
              <Camera size={15} /> レシート撮影登録
            </button>
            <button
              type="button"
              className="pm-btn pm-btn-outline pm-btn-sm"
              disabled={!org}
              onClick={() =>
                setTxModalState({ open: true, mode: 'expense', tx: null })
              }
            >
              <Plus size={15} /> 手動登録
            </button>
            <button
              type="button"
              className="pm-btn pm-btn-outline pm-btn-sm"
              disabled={!org}
              onClick={() => setShowCsvModal(true)}
            >
              <Upload size={15} /> 銀行CSV取込
            </button>
            <button
              type="button"
              className="pm-btn pm-btn-outline pm-btn-sm"
              disabled={!org || transactions.length === 0}
              onClick={handleExportCsv}
            >
              <FileSpreadsheet size={15} /> CSV出力
            </button>
          </div>
        </div>

        {/* タブ内容 */}
        {orgLoading || txLoading ? (
          <div className="pm-panel" style={{ textAlign: 'center', padding: '2.5rem', color: '#64748B' }}>
            <Loader2 size={22} className="animate-spin" style={{ marginBottom: '0.4rem' }} />
            <div>データを読み込み中...</div>
          </div>
        ) : activeTab === 'list' ? (
          <section className="pm-panel">
            <div className="pm-filter-bar">
              <div className="pm-tabs">
                <button
                  type="button"
                  className={`pm-tab-btn ${filterType === 'all' ? 'is-active' : ''}`}
                  onClick={() => setFilterType('all')}
                >
                  すべて ({transactions.length})
                </button>
                <button
                  type="button"
                  className={`pm-tab-btn ${filterType === 'expense' ? 'is-active' : ''}`}
                  onClick={() => setFilterType('expense')}
                >
                  支出
                </button>
                <button
                  type="button"
                  className={`pm-tab-btn ${filterType === 'income' ? 'is-active' : ''}`}
                  onClick={() => setFilterType('income')}
                >
                  収入
                </button>
                <button
                  type="button"
                  className={`pm-tab-btn ${filterType === 'alert' ? 'is-active' : ''}`}
                  onClick={() => setFilterType('alert')}
                >
                  要確認 ({stats.alertCount})
                </button>
              </div>
              <input
                type="search"
                className="pm-input"
                style={{ maxWidth: '280px', padding: '0.45rem 0.8rem', fontSize: '0.84rem' }}
                placeholder="目的・支払先・費目で検索"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            {filteredTransactions.length === 0 ? (
              <div className="pm-empty-state">
                <ReceiptText size={36} color="#94A3B8" />
                <h3>{fiscalYear}年分に表示できる収支明細がありません</h3>
                <p style={{ fontSize: '0.86rem', margin: '0 0 1rem' }}>
                  「レシート撮影登録」または「手動登録」から日々の支出・収入を記録できます。
                </p>
                {otherYearsWithData.length > 0 && transactions.length === 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', justifyContent: 'center', marginBottom: '1rem' }}>
                    {otherYearsWithData.map((item) => (
                      <button
                        key={item.year}
                        type="button"
                        className="pm-btn pm-btn-outline pm-btn-sm"
                        style={{ borderColor: '#059669', color: '#047857', background: '#ECFDF5' }}
                        onClick={() => setFiscalYear(item.year)}
                      >
                        {item.year}年分に {item.count}件 のデータがあります → 表示する
                      </button>
                    ))}
                  </div>
                )}
                {org && (
                  <button
                    type="button"
                    className="pm-btn pm-btn-primary pm-btn-sm"
                    onClick={() =>
                      setTxModalState({ open: true, mode: 'expense', tx: null })
                    }
                  >
                    <Plus size={15} /> 最初の収支を登録する
                  </button>
                )}
              </div>
            ) : (
              <div className="pm-tx-list">
                {filteredTransactions.map(({ tx, alerts }) => {
                  const cat = getCategoryMeta(tx.tx_type, tx.category_code);
                  const hasError = alerts.some((a) => a.level === 'error');
                  const hasWarn = !hasError && alerts.length > 0;
                  return (
                    <article
                      key={tx.id}
                      className={`pm-tx-row ${hasError ? 'has-error' : hasWarn ? 'has-warning' : ''}`}
                    >
                      <div className="pm-tx-date">{formatDateJp(tx.tx_date)}</div>
                      <div className="pm-tx-main">
                        <div className="pm-tx-tags">
                          <span className={`pm-badge ${tx.tx_type === 'income' ? 'pm-badge-income' : 'pm-badge-expense'}`}>
                            {tx.tx_type === 'income' ? '収入' : '支出'}・{cat.shortLabel}
                          </span>
                          {tx.ai_classified && (
                            <span className="pm-badge pm-badge-ai">
                              <Sparkles size={11} /> AI仕分け
                            </span>
                          )}
                          {tx.receipt_path && (
                            <span className="pm-badge pm-badge-receipt">
                              <ImageIcon size={11} /> 領収書あり
                            </span>
                          )}
                        </div>
                        <div className="pm-tx-title">{tx.purpose || cat.label}</div>
                        <div className="pm-tx-sub">
                          {tx.counterparty_name || '相手先未入力'}
                          {tx.counterparty_address ? ` ／ ${tx.counterparty_address}` : ''}
                        </div>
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
                        <button
                          type="button"
                          className="pm-btn pm-btn-outline pm-btn-sm"
                          onClick={() =>
                            setTxModalState({ open: true, mode: tx.tx_type, tx })
                          }
                        >
                          <Edit3 size={14} /> 編集
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        ) : activeTab === 'summary' ? (
          <section className="pm-panel">
            <h2 style={{ fontSize: '1.05rem', fontWeight: 900, margin: '0 0 0.9rem' }}>
              費目別集計表（総務省様式順・{fiscalYear}年分）
            </h2>

            <div className="pm-table-wrap" style={{ marginBottom: '1.5rem' }}>
              <table className="pm-summary-table">
                <thead>
                  <tr>
                    <th>支出の部（法定費目）</th>
                    <th className="num">金額（円）</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="is-group-row">
                    <td>I. 経常経費 計</td>
                    <td className="num">{formatYen(categorySummary.ordinaryTotal)}</td>
                  </tr>
                  {categorySummary.ordinaryCats.map((cat) => (
                    <tr key={cat.code}>
                      <td style={{ paddingLeft: '1.5rem' }}>{cat.label}</td>
                      <td className="num">{formatYen(categorySummary.expenseTotals[cat.code] || 0)}</td>
                    </tr>
                  ))}
                  <tr className="is-group-row">
                    <td>II. 政治活動費 計</td>
                    <td className="num">{formatYen(categorySummary.politicalTotal)}</td>
                  </tr>
                  {categorySummary.politicalCats.map((cat) => (
                    <tr key={cat.code}>
                      <td style={{ paddingLeft: '1.5rem' }}>{cat.label}</td>
                      <td className="num">{formatYen(categorySummary.expenseTotals[cat.code] || 0)}</td>
                    </tr>
                  ))}
                  <tr className="is-total-row">
                    <td>支出合計</td>
                    <td className="num">{formatYen(stats.totalExpense)}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="pm-table-wrap">
              <table className="pm-summary-table">
                <thead>
                  <tr>
                    <th>収入の部（法定費目）</th>
                    <th className="num">金額（円）</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>前年からの繰越額</td>
                    <td className="num">{formatYen(stats.carryover)}</td>
                  </tr>
                  {INCOME_CATEGORIES.map((cat) => (
                    <tr key={cat.code}>
                      <td>{cat.label}</td>
                      <td className="num">{formatYen(categorySummary.incomeTotals[cat.code] || 0)}</td>
                    </tr>
                  ))}
                  <tr className="is-total-row">
                    <td>収入総額（繰越含む）</td>
                    <td className="num">{formatYen(stats.incomeWithCarryover)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>
        ) : activeTab === 'print' ? (
          <MoneyReceiptPrintView org={org} fiscalYear={fiscalYear} transactions={transactions} />
        ) : (
          <MoneySubmissionGuide
            org={org}
            fiscalYear={fiscalYear}
            transactions={transactions}
            onEditTransaction={(tx) =>
              setTxModalState({ open: true, mode: tx.tx_type, tx })
            }
            onGoPrintView={() => setActiveTab('print')}
          />
        )}
      </main>

      <footer className="pm-disclaimer-footer pm-no-print">
        <div className="pm-container">
          <div className="pm-disclaimer-box">
            <Info size={16} style={{ flexShrink: 0, marginTop: '2px', color: '#64748B' }} />
            <div>
              <strong>免責事項：</strong>
              {MONEY_DISCLAIMER_TEXT}
            </div>
          </div>
        </div>
      </footer>

      <MoneyOrgSetupModal
        isOpen={showOrgModal}
        initialOrg={org}
        canClose={Boolean(org)}
        onSave={handleSaveOrg}
        onClose={() => setShowOrgModal(false)}
      />

      <MoneyTransactionModal
        isOpen={txModalState.open}
        mode={txModalState.mode}
        initialTx={txModalState.tx}
        org={org}
        fiscalYear={fiscalYear}
        userId={sessionUser?.id}
        allTransactions={transactions}
        onSave={handleSaveTx}
        onDelete={handleDeleteTx}
        onClose={() =>
          setTxModalState({ open: false, mode: 'expense', tx: null })
        }
      />

      <MoneyBankCsvModal
        isOpen={showCsvModal}
        org={org}
        fiscalYear={fiscalYear}
        existingTransactions={transactions}
        onImport={handleBulkImportTx}
        onClose={() => setShowCsvModal(false)}
      />
    </div>
  );
}
