import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Users,
  MapPin,
  Megaphone,
  Activity,
  RefreshCw,
  LogOut,
  Search,
  Download,
  ExternalLink,
  FlaskConical,
  Lock,
  ArrowLeft,
  Clock,
  CheckCircle2,
  MessageCircle,
  Mail,
  Building2,
  Pin,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import useNoIndex from '../hooks/useNoIndex';

const PIN_TYPE_META = {
  talked: { label: '訪問・対話', color: '#EA580C', bg: '#FFF7ED' },
  station_flyer: { label: '駅頭・ビラ', color: '#0284C7', bg: '#F0F9FF' },
  absent: { label: '留守・投函', color: '#2563EB', bg: '#EFF6FF' },
  flyer: { label: 'チラシ投函', color: '#2563EB', bg: '#EFF6FF' },
  apartment: { label: 'マンション', color: '#4F46E5', bg: '#EEF2FF' },
  poster: { label: 'ポスター', color: '#DC2626', bg: '#FEF2F2' },
  poster_ok: { label: 'ポスター許可', color: '#DC2626', bg: '#FEF2F2' },
  speech: { label: '街頭演説', color: '#0284C7', bg: '#F0F9FF' },
  tsujidachi: { label: '辻立ち', color: '#0891B2', bg: '#ECFEFF' },
};

function formatJstDate(iso, withTime = false) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return new Intl.DateTimeFormat('ja-JP', {
    timeZone: 'Asia/Tokyo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    ...(withTime ? { hour: '2-digit', minute: '2-digit' } : {}),
  }).format(d);
}

function formatPinMemo(type, memo, actionCount) {
  if (type === 'apartment' && memo && memo.startsWith('{')) {
    try {
      const obj = JSON.parse(memo);
      const name = obj.buildingName || '集合住宅';
      const talked = Number(obj.talkedCount) || 0;
      const absent = Number(obj.absentCount) || 0;
      const note = obj.memo ? ` / ${obj.memo}` : '';
      return `${name}（対話${talked}・留守${absent}）${note}`;
    } catch {
      return memo;
    }
  }
  if (type === 'station_flyer') {
    const countLabel = `${actionCount || 1}枚`;
    return memo ? `${countLabel} · ${memo}` : countLabel;
  }
  return memo || '（メモなし）';
}

const SERVICE_BADGE_META = {
  polistep: { label: 'PoliStep', color: '#0369A1', bg: '#E0F2FE', border: '#BAE6FD' },
  polistart: { label: 'PoliStart', color: '#6D28D9', bg: '#EDE9FE', border: '#DDD6FE' },
  polireport: { label: 'PoliReport', color: '#047857', bg: '#D1FAE5', border: '#A7F3D0' },
};

function getServiceMeta(key) {
  const normalized = String(key || 'polistep').toLowerCase();
  return SERVICE_BADGE_META[normalized] || SERVICE_BADGE_META.polistep;
}

function csvEscape(val) {
  const str = String(val ?? '');
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export default function OwnerDashboard() {
  useNoIndex();

  // auth state: 'checking' | 'guest' | 'forbidden' | 'ready'
  const [authState, setAuthState] = useState('checking');
  const [sessionEmail, setSessionEmail] = useState('');
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);

  // dashboard data
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [generatedAt, setGeneratedAt] = useState(null);
  const [users, setUsers] = useState([]);
  const [recentPins, setRecentPins] = useState([]);

  // filters & UI state
  const [hideTest, setHideTest] = useState(true);
  const [serviceFilter, setServiceFilter] = useState('all'); // 'all' | 'polistep' | 'polistart' | 'polireport'
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('created_at'); // 'created_at' | 'pin_count' | 'last_sign_in_at' | 'last_pin_at'
  const [activeTab, setActiveTab] = useState('users'); // 'users' | 'activity'
  const [togglingId, setTogglingId] = useState(null);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const { data, error } = await supabase.rpc('owner_get_dashboard_data');
      if (error) throw error;
      setGeneratedAt(data?.generated_at || new Date().toISOString());
      setUsers(Array.isArray(data?.users) ? data.users : []);
      setRecentPins(Array.isArray(data?.recent_pins) ? data.recent_pins : []);
    } catch (err) {
      setErrorMsg(err?.message || 'データの取得に失敗しました');
    } finally {
      setLoading(false);
    }
  }, []);

  const checkAccess = useCallback(async () => {
    setAuthState('checking');
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      setSessionEmail('');
      setAuthState('guest');
      return;
    }
    setSessionEmail(session.user?.email || '');
    const { data: isOwner, error } = await supabase.rpc('owner_is_me');
    if (error || !isOwner) {
      setAuthState('forbidden');
      return;
    }
    setAuthState('ready');
    loadDashboard();
  }, [loadDashboard]);

  useEffect(() => {
    checkAccess();
  }, [checkAccess]);

  const handleOwnerLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    setLoginLoading(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: loginEmail.trim(),
        password: loginPassword,
      });
      if (error) {
        setLoginError('メールアドレスまたはパスワードが正しくありません。');
        return;
      }
      await checkAccess();
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUsers([]);
    setRecentPins([]);
    setSessionEmail('');
    setAuthState('guest');
  };

  const handleToggleTestFlag = async (userRow) => {
    const nextFlag = !userRow.is_test;
    setTogglingId(userRow.id);
    try {
      const { error } = await supabase.rpc('owner_set_user_test_flag', {
        target_user_id: userRow.id,
        flag: nextFlag,
      });
      if (error) throw error;
      setUsers((prev) =>
        prev.map((u) => (u.id === userRow.id ? { ...u, is_test: nextFlag } : u))
      );
      setRecentPins((prev) =>
        prev.map((p) => (p.team_id === userRow.team_id ? { ...p, is_test: nextFlag } : p))
      );
    } catch (err) {
      setErrorMsg(err?.message || 'テストフラグの更新に失敗しました');
    } finally {
      setTogglingId(null);
    }
  };

  const baseUsers = useMemo(
    () => (hideTest ? users.filter((u) => !u.is_test) : users),
    [users, hideTest]
  );

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    const byService =
      serviceFilter === 'all'
        ? baseUsers
        : baseUsers.filter((u) => (u.signup_service || 'polistep') === serviceFilter);
    const list = q
      ? byService.filter((u) => {
          const hay = [
            u.display_name,
            u.email,
            u.referral_source,
            getServiceMeta(u.signup_service).label,
          ]
            .filter(Boolean)
            .join(' ')
            .toLowerCase();
          return hay.includes(q);
        })
      : [...byService];

    list.sort((a, b) => {
      if (sortBy === 'pin_count') return (b.pin_count || 0) - (a.pin_count || 0);
      const ta = a[sortBy] ? new Date(a[sortBy]).getTime() : 0;
      const tb = b[sortBy] ? new Date(b[sortBy]).getTime() : 0;
      return tb - ta;
    });
    return list;
  }, [baseUsers, serviceFilter, search, sortBy]);

  const filteredRecentPins = useMemo(
    () => (hideTest ? recentPins.filter((p) => !p.is_test) : recentPins),
    [recentPins, hideTest]
  );

  const kpis = useMemo(() => {
    const total = baseUsers.length;
    const activeTeams = baseUsers.filter((u) => (u.pin_count || 0) > 0).length;
    const totalPins = baseUsers.reduce((sum, u) => sum + (u.pin_count || 0), 0);
    const pins7d = baseUsers.reduce((sum, u) => sum + (u.pins_7d || 0), 0);
    const totalFlyers = baseUsers.reduce((sum, u) => sum + (u.flyer_sheets || 0), 0);
    const testCount = users.filter((u) => u.is_test).length;
    return {
      total,
      allTotal: users.length,
      testCount,
      activeTeams,
      activeRate: total > 0 ? Math.round((activeTeams / total) * 100) : 0,
      totalPins,
      pins7d,
      totalFlyers,
    };
  }, [baseUsers, users]);

  const referralBreakdown = useMemo(() => {
    const counts = new Map();
    baseUsers.forEach((u) => {
      const key = u.referral_source?.trim() || '未回答';
      counts.set(key, (counts.get(key) || 0) + 1);
    });
    return Array.from(counts.entries())
      .map(([label, count]) => ({ label, count }))
      .sort((a, b) => b.count - a.count);
  }, [baseUsers]);

  const serviceBreakdown = useMemo(() => {
    const keys = ['polistep', 'polistart', 'polireport'];
    return keys.map((key) => ({
      key,
      meta: SERVICE_BADGE_META[key],
      count: baseUsers.filter((u) => (u.signup_service || 'polistep') === key).length,
    }));
  }, [baseUsers]);

  const handleExportCsv = () => {
    const headers = [
      '表示名',
      'メールアドレス',
      '登録元サービス',
      '種別',
      '登録日(JST)',
      '最終ログイン(JST)',
      '選挙日',
      '目標活動件数',
      '認知経路',
      '総ピン数',
      '対話',
      '駅頭回数',
      'ビラ枚数',
      '留守投函',
      'マンション',
      'ポスター',
      '最終活動日(JST)',
      'マップURL',
    ];
    const rows = filteredUsers.map((u) => [
      u.display_name || '',
      u.email || '',
      getServiceMeta(u.signup_service).label,
      u.is_test ? 'テスト' : '実ユーザー',
      formatJstDate(u.created_at, true),
      formatJstDate(u.last_sign_in_at, true),
      u.election_date || '',
      u.target_actions ?? '',
      u.referral_source || '',
      u.pin_count || 0,
      u.talked_count || 0,
      u.station_count || 0,
      u.flyer_sheets || 0,
      u.absent_count || 0,
      u.apartment_count || 0,
      u.poster_count || 0,
      formatJstDate(u.last_pin_at, true),
      `${window.location.origin}/m/${u.team_id}`,
    ]);
    const csv = '\uFEFF' + [headers, ...rows].map((r) => r.map(csvEscape).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `polistep_users_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  /* ===== ローディング ===== */
  if (authState === 'checking') {
    return (
      <div className="owner-gate-wrap">
        <div className="owner-gate-card">
          <div className="owner-gate-icon">
            <ShieldCheck size={28} color="#0284C7" />
          </div>
          <p style={{ margin: 0, fontWeight: 800, color: '#475569' }}>オーナー権限を確認しています...</p>
        </div>
      </div>
    );
  }

  /* ===== 未ログイン：オーナーログインフォーム ===== */
  if (authState === 'guest') {
    return (
      <div className="owner-gate-wrap">
        <div className="owner-gate-card">
          <div className="owner-gate-icon">
            <Lock size={26} color="#0284C7" />
          </div>
          <span className="owner-pill-eyebrow">OWNER CONSOLE</span>
          <h1>PoliStep 運営管理ログイン</h1>
          <p>オーナー権限が付与されたアカウントのみアクセスできます。</p>

          <form onSubmit={handleOwnerLogin} className="owner-login-form">
            <label>
              <span>メールアドレス</span>
              <input
                type="email"
                required
                autoComplete="email"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="owner@example.com"
              />
            </label>
            <label>
              <span>パスワード</span>
              <input
                type="password"
                required
                autoComplete="current-password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="••••••••"
              />
            </label>

            {loginError && <div className="owner-error-box">{loginError}</div>}

            <button type="submit" disabled={loginLoading} className="owner-primary-btn">
              {loginLoading ? '認証中...' : 'オーナー管理画面へ入る'}
            </button>
          </form>

          <Link to="/" className="owner-back-link">
            <ArrowLeft size={14} /> トップページへ戻る
          </Link>
        </div>
      </div>
    );
  }

  /* ===== 非オーナー：アクセス拒否 ===== */
  if (authState === 'forbidden') {
    return (
      <div className="owner-gate-wrap">
        <div className="owner-gate-card">
          <div className="owner-gate-icon danger">
            <Lock size={26} color="#DC2626" />
          </div>
          <span className="owner-pill-eyebrow danger">ACCESS DENIED</span>
          <h1>オーナー権限がありません</h1>
          <p>
            現在 <strong>{sessionEmail}</strong> でログイン中です。運営者アカウントでログインし直してください。
          </p>
          <div style={{ display: 'flex', gap: '0.6rem', justifyContent: 'center', flexWrap: 'wrap', marginTop: '1.25rem' }}>
            <button type="button" onClick={handleLogout} className="owner-primary-btn">
              <LogOut size={15} /> ログアウトして切替
            </button>
            <Link to="/admin" className="owner-outline-btn">
              通常の管理画面へ
            </Link>
          </div>
        </div>
      </div>
    );
  }

  /* ===== オーナー管理画面本体 ===== */
  return (
    <div className="owner-page">
      <header className="owner-header">
        <div className="owner-header-inner">
          <div className="owner-brand">
            <img src="/brand/polistep-mark.svg?v=20261226" alt="PoliStep" />
            <div>
              <div className="owner-brand-title">
                PoliStep <span className="owner-badge">OWNER</span>
              </div>
              <div className="owner-brand-sub">{sessionEmail}</div>
            </div>
          </div>

          <div className="owner-header-actions">
            <button
              type="button"
              onClick={loadDashboard}
              disabled={loading}
              className="owner-outline-btn"
              title="最新データに更新"
            >
              <RefreshCw size={14} className={loading ? 'owner-spin' : ''} />
              <span className="owner-hide-xs">更新</span>
            </button>
            <Link to="/admin" className="owner-outline-btn">
              <ArrowLeft size={14} />
              <span className="owner-hide-xs">通常画面</span>
            </Link>
            <button type="button" onClick={handleLogout} className="owner-outline-btn">
              <LogOut size={14} />
              <span className="owner-hide-xs">ログアウト</span>
            </button>
          </div>
        </div>
      </header>

      <main className="owner-main">
        {errorMsg && <div className="owner-error-box" style={{ marginBottom: '1rem' }}>{errorMsg}</div>}

        {/* KPI 4カード */}
        <section className="owner-kpi-grid" aria-label="主要指標">
          <div className="owner-kpi-card accent">
            <div className="owner-kpi-top">
              <span>{hideTest ? '実登録ユーザー' : '総登録ユーザー'}</span>
              <Users size={16} color="#0284C7" />
            </div>
            <div className="owner-kpi-val">
              {kpis.total}
              <small>名</small>
            </div>
            <div className="owner-kpi-sub">
              全{kpis.allTotal}名（うちテスト {kpis.testCount}名）
            </div>
          </div>

          <div className="owner-kpi-card">
            <div className="owner-kpi-top">
              <span>ピン稼働ユーザー</span>
              <Activity size={16} color="#16A34A" />
            </div>
            <div className="owner-kpi-val">
              {kpis.activeTeams}
              <small>名</small>
            </div>
            <div className="owner-kpi-sub">稼働率 {kpis.activeRate}%（1件以上記録）</div>
          </div>

          <div className="owner-kpi-card">
            <div className="owner-kpi-top">
              <span>総活動ピン数</span>
              <MapPin size={16} color="#EA580C" />
            </div>
            <div className="owner-kpi-val">
              {kpis.totalPins.toLocaleString()}
              <small>件</small>
            </div>
            <div className="owner-kpi-sub">直近7日間：+{kpis.pins7d.toLocaleString()}件</div>
          </div>

          <div className="owner-kpi-card">
            <div className="owner-kpi-top">
              <span>駅頭ビラ総配布</span>
              <Megaphone size={16} color="#4F46E5" />
            </div>
            <div className="owner-kpi-val">
              {kpis.totalFlyers.toLocaleString()}
              <small>枚</small>
            </div>
            <div className="owner-kpi-sub">
              最終更新：{generatedAt ? formatJstDate(generatedAt, true) : '—'}
            </div>
          </div>
        </section>

        {/* タブ＋コントロールバー */}
        <section className="owner-toolbar">
          <div className="owner-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'users'}
              onClick={() => setActiveTab('users')}
              className={`owner-tab ${activeTab === 'users' ? 'active' : ''}`}
            >
              <Users size={14} /> ユーザー一覧 ({filteredUsers.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'activity'}
              onClick={() => setActiveTab('activity')}
              className={`owner-tab ${activeTab === 'activity' ? 'active' : ''}`}
            >
              <Clock size={14} /> 直近の活動ログ ({filteredRecentPins.length})
            </button>
          </div>

          <div className="owner-filters">
            <label className="owner-toggle">
              <input
                type="checkbox"
                checked={hideTest}
                onChange={(e) => setHideTest(e.target.checked)}
              />
              <span>テスト除外 ({kpis.testCount})</span>
            </label>

            {activeTab === 'users' && (
              <>
                <div className="owner-search-box">
                  <Search size={14} color="#64748B" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="名前・メールで検索"
                  />
                </div>

                <select
                  className="owner-select"
                  value={serviceFilter}
                  onChange={(e) => setServiceFilter(e.target.value)}
                  aria-label="登録元サービスで絞り込み"
                >
                  <option value="all">全サービス</option>
                  <option value="polistep">PoliStep</option>
                  <option value="polistart">PoliStart</option>
                  <option value="polireport">PoliReport</option>
                </select>

                <select
                  className="owner-select"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  aria-label="並び替え"
                >
                  <option value="created_at">登録が新しい順</option>
                  <option value="pin_count">ピン数が多い順</option>
                  <option value="last_sign_in_at">最終ログイン順</option>
                  <option value="last_pin_at">最終活動順</option>
                </select>

                <button type="button" onClick={handleExportCsv} className="owner-outline-btn">
                  <Download size={14} /> CSV
                </button>
              </>
            )}
          </div>
        </section>

        {/* ===== TAB 1: ユーザー一覧 ===== */}
        {activeTab === 'users' && (
          <>
            <section className="owner-card">
              {filteredUsers.length === 0 ? (
                <div className="owner-empty">該当するユーザーがいません。</div>
              ) : (
                <>
                  {/* PC用テーブル */}
                  <div className="owner-table-wrap owner-desktop-table">
                    <table className="owner-table">
                      <thead>
                        <tr>
                          <th>ユーザー</th>
                          <th>登録 / ログイン</th>
                          <th>活動実績</th>
                          <th>選挙日・認知経路</th>
                          <th>操作</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredUsers.map((u) => {
                          const svc = getServiceMeta(u.signup_service);
                          return (
                          <tr key={u.id} className={u.is_test ? 'is-test-row' : ''}>
                            <td>
                              <div className="owner-user-name">
                                <strong>{u.display_name || '（未設定）'}</strong>
                                <span
                                  style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    padding: '1px 7px',
                                    borderRadius: '999px',
                                    fontSize: '0.68rem',
                                    fontWeight: 800,
                                    color: svc.color,
                                    background: svc.bg,
                                    border: `1px solid ${svc.border}`,
                                  }}
                                >
                                  {svc.label}
                                </span>
                                {u.is_test && <span className="owner-test-chip">TEST</span>}
                                {u.email_confirmed_at && (
                                  <CheckCircle2 size={13} color="#16A34A" title="メール確認済" />
                                )}
                              </div>
                              <div className="owner-user-email">{u.email || '—'}</div>
                            </td>
                            <td>
                              <div className="owner-date-main">登録：{formatJstDate(u.created_at)}</div>
                              <div className="owner-date-sub">
                                ログイン：{formatJstDate(u.last_sign_in_at)}
                              </div>
                            </td>
                            <td>
                              <div className="owner-pin-total">
                                <strong>{u.pin_count || 0}</strong> 件
                                {u.last_pin_at && (
                                  <span className="owner-last-pin">
                                    最終 {formatJstDate(u.last_pin_at)}
                                  </span>
                                )}
                              </div>
                              <div className="owner-breakdown-chips">
                                {u.talked_count > 0 && (
                                  <span className="chip orange">
                                    <MessageCircle size={10} /> 対話 {u.talked_count}
                                  </span>
                                )}
                                {u.flyer_sheets > 0 && (
                                  <span className="chip sky">
                                    <Megaphone size={10} /> ビラ {u.flyer_sheets}枚
                                  </span>
                                )}
                                {u.absent_count > 0 && (
                                  <span className="chip blue">
                                    <Mail size={10} /> 投函 {u.absent_count}
                                  </span>
                                )}
                                {u.apartment_count > 0 && (
                                  <span className="chip indigo">
                                    <Building2 size={10} /> 集合 {u.apartment_count}
                                  </span>
                                )}
                                {u.poster_count > 0 && (
                                  <span className="chip red">
                                    <Pin size={10} /> ポスター {u.poster_count}
                                  </span>
                                )}
                              </div>
                            </td>
                            <td>
                              <div className="owner-date-main">
                                選挙日：{u.election_date || '未設定'}
                              </div>
                              <div className="owner-date-sub">
                                経路：{u.referral_source || '未回答'}
                              </div>
                            </td>
                            <td>
                              <div className="owner-row-actions">
                                <a
                                  href={`/m/${u.team_id}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="owner-mini-btn"
                                >
                                  <ExternalLink size={12} /> マップ
                                </a>
                                <button
                                  type="button"
                                  disabled={togglingId === u.id}
                                  onClick={() => handleToggleTestFlag(u)}
                                  className={`owner-mini-btn ${u.is_test ? 'active-test' : ''}`}
                                  title="テストアカウント指定を切替"
                                >
                                  <FlaskConical size={12} /> {u.is_test ? 'テスト解除' : 'テスト扱い'}
                                </button>
                              </div>
                            </td>
                          </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {/* スマホ用カードリスト */}
                  <div className="owner-mobile-cards">
                    {filteredUsers.map((u) => {
                      const svc = getServiceMeta(u.signup_service);
                      return (
                      <div key={u.id} className={`owner-m-card ${u.is_test ? 'is-test-row' : ''}`}>
                        <div className="owner-m-head">
                          <div>
                            <div className="owner-user-name">
                              <strong>{u.display_name || '（未設定）'}</strong>
                              <span
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  padding: '1px 7px',
                                  borderRadius: '999px',
                                  fontSize: '0.68rem',
                                  fontWeight: 800,
                                  color: svc.color,
                                  background: svc.bg,
                                  border: `1px solid ${svc.border}`,
                                }}
                              >
                                {svc.label}
                              </span>
                              {u.is_test && <span className="owner-test-chip">TEST</span>}
                              {u.email_confirmed_at && <CheckCircle2 size={13} color="#16A34A" />}
                            </div>
                            <div className="owner-user-email">{u.email || '—'}</div>
                          </div>
                          <div className="owner-m-pins">
                            <strong>{u.pin_count || 0}</strong>
                            <span>件</span>
                          </div>
                        </div>

                        <div className="owner-m-meta">
                          <span>登録：{formatJstDate(u.created_at)}</span>
                          <span>ログイン：{formatJstDate(u.last_sign_in_at)}</span>
                          <span>選挙日：{u.election_date || '未設定'}</span>
                          <span>経路：{u.referral_source || '未回答'}</span>
                        </div>

                        <div className="owner-breakdown-chips">
                          {u.talked_count > 0 && (
                            <span className="chip orange">
                              <MessageCircle size={10} /> 対話 {u.talked_count}
                            </span>
                          )}
                          {u.flyer_sheets > 0 && (
                            <span className="chip sky">
                              <Megaphone size={10} /> ビラ {u.flyer_sheets}枚
                            </span>
                          )}
                          {u.absent_count > 0 && (
                            <span className="chip blue">
                              <Mail size={10} /> 投函 {u.absent_count}
                            </span>
                          )}
                          {u.apartment_count > 0 && (
                            <span className="chip indigo">
                              <Building2 size={10} /> 集合 {u.apartment_count}
                            </span>
                          )}
                          {u.poster_count > 0 && (
                            <span className="chip red">
                              <Pin size={10} /> ポスター {u.poster_count}
                            </span>
                          )}
                        </div>

                        <div className="owner-row-actions" style={{ marginTop: '0.6rem' }}>
                          <a
                            href={`/m/${u.team_id}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="owner-mini-btn"
                          >
                            <ExternalLink size={12} /> マップを開く
                          </a>
                          <button
                            type="button"
                            disabled={togglingId === u.id}
                            onClick={() => handleToggleTestFlag(u)}
                            className={`owner-mini-btn ${u.is_test ? 'active-test' : ''}`}
                          >
                            <FlaskConical size={12} /> {u.is_test ? 'テスト解除' : 'テスト扱い'}
                          </button>
                        </div>
                      </div>
                      );
                    })}
                  </div>
                </>
              )}
            </section>

            {/* 登録元サービス内訳サマリー */}
            <section className="owner-card" style={{ marginTop: '1rem', padding: '1.15rem 1.25rem' }}>
              <h2 className="owner-subhead">登録元サービスの内訳（{hideTest ? '実ユーザー' : '全ユーザー'}）</h2>
              <div className="owner-ref-list">
                {serviceBreakdown.map((item) => {
                  const pct = kpis.total > 0 ? Math.round((item.count / kpis.total) * 100) : 0;
                  return (
                    <div key={item.key} className="owner-ref-row">
                      <span className="owner-ref-label">{item.meta.label}</span>
                      <div className="owner-ref-track">
                        <div
                          className="owner-ref-fill"
                          style={{ width: `${item.count > 0 ? Math.max(4, pct) : 0}%`, background: item.meta.color }}
                        />
                      </div>
                      <strong className="owner-ref-val">
                        {item.count}名 ({pct}%)
                      </strong>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* 認知経路サマリー */}
            <section className="owner-card" style={{ marginTop: '1rem', padding: '1.15rem 1.25rem' }}>
              <h2 className="owner-subhead">認知経路の内訳（{hideTest ? '実ユーザー' : '全ユーザー'}）</h2>
              <div className="owner-ref-list">
                {referralBreakdown.map((item) => {
                  const pct = kpis.total > 0 ? Math.round((item.count / kpis.total) * 100) : 0;
                  return (
                    <div key={item.label} className="owner-ref-row">
                      <span className="owner-ref-label">{item.label}</span>
                      <div className="owner-ref-track">
                        <div className="owner-ref-fill" style={{ width: `${Math.max(4, pct)}%` }} />
                      </div>
                      <strong className="owner-ref-val">
                        {item.count}名 ({pct}%)
                      </strong>
                    </div>
                  );
                })}
              </div>
            </section>
          </>
        )}

        {/* ===== TAB 2: 直近の活動ログ（全陣営横断） ===== */}
        {activeTab === 'activity' && (
          <section className="owner-card" style={{ padding: '1rem 1.15rem' }}>
            {filteredRecentPins.length === 0 ? (
              <div className="owner-empty">表示できる活動ログがありません。</div>
            ) : (
              <div className="owner-feed-list">
                {filteredRecentPins.map((pin) => {
                  const meta = PIN_TYPE_META[pin.type] || {
                    label: pin.type,
                    color: '#475569',
                    bg: '#F1F5F9',
                  };
                  return (
                    <div key={pin.id} className="owner-feed-item">
                      <div className="owner-feed-top">
                        <span
                          className="owner-feed-type"
                          style={{ color: meta.color, background: meta.bg }}
                        >
                          {meta.label}
                        </span>
                        <strong className="owner-feed-team">
                          {pin.team_name || '（不明）'}
                          {pin.is_test && <span className="owner-test-chip">TEST</span>}
                        </strong>
                        <span className="owner-feed-time">{formatJstDate(pin.created_at, true)}</span>
                      </div>
                      <div className="owner-feed-memo">
                        {formatPinMemo(pin.type, pin.memo, pin.action_count)}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
}
