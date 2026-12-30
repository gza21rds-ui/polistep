import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { Mail, Lock, User, Eye, EyeOff, Loader2, LogIn, UserPlus } from 'lucide-react';
import { supabase } from '../lib/supabase';
import useNoIndex from '../hooks/useNoIndex';
import { captureUtmParams, getStoredUtmParams, trackEvent } from '../lib/analytics';
import { loadLocalStartDraft, syncLocalStartDraftToSupabase } from '../lib/startStorage';
import { getElectionType } from '../data/startMasterData';

const REFERRAL_OPTIONS = [
  { value: 'x', label: 'X（旧Twitter）' },
  { value: 'instagram', label: 'Instagram（リール・投稿）' },
  { value: 'threads', label: 'Threads' },
  { value: 'facebook', label: 'Facebook' },
  { value: 'youtube', label: 'YouTube' },
  { value: 'tiktok', label: 'TikTok' },
  { value: 'search', label: 'Web検索（Google / Yahoo!など）' },
  { value: 'ai_search', label: 'AI検索（ChatGPT / Gemini / Perplexity等）' },
  { value: 'line', label: '公式LINE' },
  { value: 'media', label: 'ニュース・政治系メディア・選挙ドットコム' },
  { value: 'poliside', label: 'PoliSide（HP制作・伴走支援）' },
  { value: 'polidash', label: 'PoliDash（ポスター貼り管理）' },
  { value: 'polistart', label: 'PoliStart（出馬手続きナビ）' },
  { value: 'polistep', label: 'PoliStep（活動記録マップ）' },
  { value: 'polireport', label: 'PoliReport（収支報告書管理）' },
  { value: 'introduction', label: '知人・議員・秘書・陣営からの紹介' },
  { value: 'event', label: '政党・政治塾・勉強会・セミナー' },
  { value: 'other', label: 'その他' },
];

function resolveSignupService(fromSource) {
  const val = String(fromSource || '').trim().toLowerCase();
  if (val === 'start') return { key: 'polistart', label: 'PoliStart' };
  if (val === 'report' || val === 'money') return { key: 'polireport', label: 'PoliReport' };
  return { key: 'polistep', label: 'PoliStep' };
}

const SERVICE_BRAND = {
  polistep: {
    key: 'polistep',
    name: 'PoliStep',
    homeHref: '/',
    backLabel: 'トップページに戻る',
    lightLogo: '/brand/polistep-logo-light.svg?v=20261226d',
    accent: '#0284C7',
    accentBg: '#F0F9FF',
    accentBorder: '#BAE6FD',
    loginTitle: 'ログイン',
    loginSub: 'アカウントにログインします',
    regTitle: 'アカウント作成',
    regSub: 'クレジットカード不要・ずっと無料で利用できます',
    submitRegLabel: '無料アカウントを作成',
    showSharedNote: false,
  },
  polistart: {
    key: 'polistart',
    name: 'PoliStart',
    homeHref: '/start',
    backLabel: 'PoliStartに戻る',
    lightLogo: '/brand/polistart-logo-light.svg?v=20261226d',
    accent: '#5B4AE6',
    accentBg: '#F5F3FF',
    accentBorder: '#DDD6FE',
    loginTitle: 'ログイン',
    loginSub: '保存した出馬準備データを表示します',
    regTitle: 'アカウント作成',
    regSub: 'クレジットカード不要・ずっと無料で利用できます',
    submitRegLabel: '無料アカウントを作成',
    showSharedNote: true,
  },
  polireport: {
    key: 'polireport',
    name: 'PoliReport',
    homeHref: '/report',
    backLabel: 'PoliReportに戻る',
    lightLogo: '/brand/polireport-logo-light.svg?v=20261226d',
    accent: '#109B6B',
    accentBg: '#ECFDF5',
    accentBorder: '#A7F3D0',
    loginTitle: 'ログイン',
    loginSub: '収支ダッシュボードを開きます',
    regTitle: 'アカウント作成',
    regSub: 'クレジットカード不要・初回3ヶ月無料で始められます',
    submitRegLabel: '無料アカウントを作成',
    showSharedNote: true,
  },
};

export default function AuthScreen() {
  useNoIndex();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const mode = searchParams.get('mode');
  const fromSource = searchParams.get('from') || '';
  const signupServiceInfo = resolveSignupService(fromSource);
  const signupService = signupServiceInfo.key;
  const brand = SERVICE_BRAND[signupService] || SERVICE_BRAND.polistep;
  const isLogin = mode !== 'register';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [selectedReferrals, setSelectedReferrals] = useState([]);
  const [simPreset, setSimPreset] = useState(null);
  const [startPreset, setStartPreset] = useState(null);

  const toggleReferral = (val) => {
    setSelectedReferrals((prev) =>
      prev.includes(val) ? prev.filter((item) => item !== val) : [...prev, val]
    );
  };

  useEffect(() => {
    captureUtmParams();
    try {
      const simDays = parseInt(searchParams.get('sim_days') || '', 10);
      const simGoal = parseInt(searchParams.get('sim_goal') || '', 10);
      const simLabel = searchParams.get('sim_label') || '';
      if (simDays > 0 && simGoal > 0) {
        const d = new Date(Date.now() + simDays * 24 * 60 * 60 * 1000);
        const electionDate = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        const preset = { days: simDays, goal: simGoal, dailyAvg: Math.max(1, Math.ceil(simGoal / simDays)), label: simLabel || '地方選挙', electionDate, savedAt: Date.now() };
        localStorage.setItem('polistep_sim_preset', JSON.stringify(preset));
        setSimPreset(preset);
      } else {
        const raw = localStorage.getItem('polistep_sim_preset');
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && parsed.goal && Date.now() - (parsed.savedAt || 0) < 24 * 60 * 60 * 1000) {
            setSimPreset(parsed);
          }
        }
      }
      const startDraft = loadLocalStartDraft();
      if (startDraft?.profile && Date.now() - (startDraft.savedAt || 0) < 7 * 24 * 60 * 60 * 1000) {
        const checkedCount = Object.values(startDraft.taskStates || {}).filter((t) => t?.status === 'done').length;
        setStartPreset({
          label: getElectionType(startDraft.profile.election_type).shortLabel,
          noticeDate: startDraft.profile.notice_date || '',
          checkedCount,
        });
      }
    } catch {
      // ignore storage errors
    }
  }, [searchParams]);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState(null);
  const [resetMode, setResetMode] = useState(false);
  const [recoveryMode, setRecoveryMode] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [newPasswordConfirm, setNewPasswordConfirm] = useState('');

  useEffect(() => {
    const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''));
    if (hashParams.get('type') === 'recovery' || searchParams.get('recovery') === '1') {
      setRecoveryMode(true);
      setResetMode(false);
    }
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') {
        setRecoveryMode(true);
        setResetMode(false);
        setError(null);
        setNotice(null);
      }
    });
    return () => subscription.unsubscribe();
  }, [searchParams]);

  const handleToggleMode = (loginMode) => {
    setError(null);
    setNotice(null);
    setResetMode(false);
    setRecoveryMode(false);
    const nextParams = { mode: loginMode ? 'login' : 'register' };
    if (fromSource) nextParams.from = fromSource;
    setSearchParams(nextParams);
  };

  const handlePasswordReset = async (e) => {
    e.preventDefault();
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail) {
      setError('再設定メールを送るメールアドレスを入力してください。');
      return;
    }
    setLoading(true);
    setError(null);
    setNotice(null);
    try {
      const { error: resetErr } = await supabase.auth.resetPasswordForEmail(normalizedEmail, {
        redirectTo: `${window.location.origin}/auth?mode=login&recovery=1`,
      });
      if (resetErr) throw resetErr;
      setNotice('パスワード再設定用のメールを送信しました。受信トレイ（迷惑メール含む）をご確認ください。');
    } catch (err) {
      setError(err?.message || '再設定メールの送信に失敗しました。時間をおいて再度お試しください。');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      setError('新しいパスワードは6文字以上で入力してください。');
      return;
    }
    if (newPassword !== newPasswordConfirm) {
      setError('確認用パスワードが一致しません。');
      return;
    }
    setLoading(true);
    setError(null);
    setNotice(null);
    try {
      const { error: updateErr } = await supabase.auth.updateUser({ password: newPassword });
      if (updateErr) throw updateErr;
      setRecoveryMode(false);
      setNewPassword('');
      setNewPasswordConfirm('');
      setNotice('パスワードを更新しました。新しいパスワードでログインできます。');
      setSearchParams({ mode: 'login' });
    } catch (err) {
      setError(err?.message || 'パスワードの更新に失敗しました。再設定リンクをもう一度発行してください。');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (isLogin) {
        // --- ログイン処理 ---
        const normalizedEmail = email.trim().toLowerCase();
        const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
          email: normalizedEmail,
          password,
        });

        if (authError) throw authError;

        // ユーザーの権限・初期設定状態を取得（未登録行の場合は自動補完）
        let { data: userData, error: userError } = await supabase
          .from('users')
          .select('role, election_date, target_visits')
          .eq('id', authData.user.id)
          .maybeSingle();

        if (userError) throw userError;

        if (!userData) {
          const fallbackPayload = {
            id: authData.user.id,
            role: 'admin',
            display_name: authData.user.user_metadata?.display_name || '管理者',
            team_id: authData.user.id,
            referral_source: authData.user.user_metadata?.referral_source || null,
            signup_service: authData.user.user_metadata?.signup_service || signupService,
          };
          let { error: ensureErr } = await supabase.from('users').insert(fallbackPayload);
          if (ensureErr && (ensureErr.message?.includes('signup_service') || ensureErr.code === 'PGRST204')) {
            delete fallbackPayload.signup_service;
            const retryService = await supabase.from('users').insert(fallbackPayload);
            ensureErr = retryService.error;
          }
          if (ensureErr && (ensureErr.message?.includes('referral_source') || ensureErr.code === 'PGRST204')) {
            delete fallbackPayload.referral_source;
            const retry = await supabase.from('users').insert(fallbackPayload);
            ensureErr = retry.error;
          }
          if (ensureErr) throw ensureErr;
          userData = { role: 'admin', election_date: null, target_visits: null };
        }

        // PoliStart の未ログイン下書きがあればログイン直後に自動同期
        await syncLocalStartDraftToSupabase(authData.user.id).catch((e) =>
          console.error('PoliStart sync on login failed:', e)
        );

        if (fromSource === 'start') {
          navigate('/start/app?synced=1');
        } else if (fromSource === 'report' || fromSource === 'money') {
          navigate('/report/app');
        } else if (userData.role === 'staff') {
          navigate('/staff');
        } else if (!userData.election_date && !userData.target_visits) {
          navigate('/onboarding');
        } else {
          navigate('/admin');
        }
      } else {
        // --- 新規登録処理（管理者のみ） ---
        const normalizedEmail = email.trim().toLowerCase();
        trackEvent('sign_up_attempt', {
          event_category: 'conversion',
          method: 'email',
          cta_location: 'auth_register_submit',
        });

        const referralSourceText = selectedReferrals
          .map((val) => {
            const matched = REFERRAL_OPTIONS.find((o) => o.value === val);
            return matched ? matched.label : val;
          })
          .join(' / ');

        const { data: authData, error: authError } = await supabase.auth.signUp({
          email: normalizedEmail,
          password,
          options: {
            data: {
              display_name: displayName || '管理者',
              referral_source: referralSourceText || null,
              signup_service: signupService,
            },
          },
        });

        if (authError) throw authError;

        if (authData.user) {
          // メール確認が有効で session 未発行の場合は初回ログイン時に users 行を作成する
          if (authData.session) {
            const userPayload = {
              id: authData.user.id,
              role: 'admin',
              display_name: displayName || '管理者',
              team_id: authData.user.id,
              referral_source: referralSourceText || null,
              signup_service: signupService,
            };

            let { error: insertError } = await supabase.from('users').insert(userPayload);

            // signup_serviceカラムがDBに未追加の場合のフォールバック
            if (insertError && (insertError.message?.includes('signup_service') || insertError.code === 'PGRST204')) {
              delete userPayload.signup_service;
              const retryService = await supabase.from('users').insert(userPayload);
              insertError = retryService.error;
            }

            // referral_sourceカラムがDBに未追加の場合のフォールバック
            if (insertError && (insertError.message?.includes('referral_source') || insertError.code === 'PGRST204')) {
              delete userPayload.referral_source;
              const retry = await supabase.from('users').insert(userPayload);
              insertError = retry.error;
            }

            if (insertError) throw insertError;
          }

          // GA Event Trigger (Conversion + Attribution)
          const utm = getStoredUtmParams();
          trackEvent('sign_up', {
            event_category: 'conversion',
            method: 'email',
            signup_service: signupService,
            referral_source: referralSourceText || 'unspecified',
            utm_source: utm.utm_source || '(direct)',
            utm_medium: utm.utm_medium || '(none)',
            utm_campaign: utm.utm_campaign || '(none)',
          });

          // Slack通知の送信（ユーザー遷移を待たせない非同期発火）
          try {
            fetch('/api/notify-slack', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              keepalive: true,
              body: JSON.stringify({
                email: normalizedEmail,
                displayName: displayName || '管理者',
                role: 'admin',
                signupService,
                signup_service: signupService,
                referralSource: referralSourceText || '未回答',
                referral_source: referralSourceText || '未回答',
              }),
            })
              .then((res) => {
                if (!res.ok) console.error('Slack API notify failed:', res.status);
              })
              .catch((err) => console.error('Slack API notify error:', err));
          } catch (e) {
            console.error('notifySlack error:', e);
          }

          if (!authData.session) {
            setNotice('仮登録が完了しました。送信された確認メール内のリンクをクリックしてログインしてください。');
            return;
          }

          // PoliStart からの登録・または下書き保持時は即座にDBへ自動同期
          const syncRes = await syncLocalStartDraftToSupabase(authData.user.id).catch((e) => {
            console.error('PoliStart sync on signup failed:', e);
            return { synced: false };
          });

          if (fromSource === 'start') {
            navigate(syncRes?.synced ? '/start/app?synced=1' : '/start/app');
          } else if (fromSource === 'report' || fromSource === 'money') {
            navigate('/report/app');
          } else {
            navigate('/onboarding');
          }
        }
      }
    } catch (err) {
      console.error(err);
      // エラーメッセージの日本語化
      let errorMsg = err.message || 'エラーが発生しました。';
      if (errorMsg.includes('Failed to fetch')) {
        errorMsg = 'サーバーとの通信に失敗しました。環境変数（VITE_SUPABASE_URL等）が正しく設定されていないか、ネットワークエラーです。';
      } else if (errorMsg.includes('Invalid login credentials')) {
        errorMsg = 'メールアドレスまたはパスワードが間違っています。';
      } else if (errorMsg.includes('User already registered')) {
        errorMsg = 'このメールアドレスは既に登録されています。';
      } else if (errorMsg.includes('Password should be at least 6 characters')) {
        errorMsg = 'パスワードは6文字以上で入力してください。';
      }
      setError(errorMsg);
      if (!isLogin) {
        trackEvent('sign_up_error', {
          event_category: 'conversion',
          error_reason: String(err?.code || err?.message || 'unknown').slice(0, 80),
        });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '3rem 1rem',
        background: '#F8FAFC',
      }}
    >
      <div style={{ width: '100%', maxWidth: '440px' }}>
        {/* 中央ロゴ */}
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1.75rem' }}>
          <Link to={brand.homeHref} aria-label={`${brand.name} ホーム`} style={{ display: 'inline-flex', alignItems: 'center', lineHeight: 1 }}>
            <img src={brand.lightLogo} alt={brand.name} style={{ height: '38px', width: 'auto', display: 'block' }} />
          </Link>
        </div>

        {/* シンプル中央白カード */}
        <div
          style={{
            background: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: '18px',
            boxShadow: '0 4px 20px rgba(15, 23, 42, 0.04)',
            padding: '2rem 1.75rem',
          }}
        >
          <div style={{ textAlign: 'center', marginBottom: '1.25rem' }}>
            <h1 style={{ fontSize: '1.4rem', fontWeight: 900, color: '#0F172A', margin: '0 0 0.35rem', letterSpacing: '-0.02em' }}>
              {isLogin ? brand.loginTitle : brand.regTitle}
            </h1>
            <p style={{ fontSize: '0.84rem', color: '#64748B', margin: 0, fontWeight: 500 }}>
              {isLogin ? brand.loginSub : brand.regSub}
            </p>
          </div>

          <div className="auth-toggle-group" style={{ marginBottom: '1.25rem' }}>
            <button
              type="button"
              className={`auth-toggle-btn ${isLogin ? 'active' : ''}`}
              onClick={() => handleToggleMode(true)}
            >
              <LogIn size={15} /> ログイン
            </button>
            <button
              type="button"
              className={`auth-toggle-btn ${!isLogin ? 'active' : ''}`}
              onClick={() => handleToggleMode(false)}
            >
              <UserPlus size={15} /> 新規登録
            </button>
          </div>

          {notice && (
            <div style={{ background: '#F0FDF4', color: '#166534', padding: '0.75rem 0.9rem', borderRadius: '10px', marginBottom: '1rem', fontSize: '0.82rem', fontWeight: 600, border: '1px solid #BBF7D0', lineHeight: 1.55 }}>
              ✅ {notice}
            </div>
          )}

          {error && (
            <div style={{ background: '#FEF2F2', color: '#B91C1C', padding: '0.75rem 0.9rem', borderRadius: '10px', marginBottom: '1rem', fontSize: '0.82rem', fontWeight: 600, border: '1px solid #FECACA', display: 'flex', alignItems: 'flex-start', gap: '0.45rem' }}>
              <span style={{ flexShrink: 0, marginTop: '1px' }}>⚠️</span>
              <span>{error}</span>
            </div>
          )}

          {recoveryMode ? (
            <form onSubmit={handleUpdatePassword} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <p style={{ fontSize: '0.84rem', color: '#475569', margin: '0 0 0.25rem', lineHeight: 1.6 }}>
                新しいパスワード（6文字以上）を入力してください。
              </p>
              <div className="auth-input-container">
                <span className="auth-input-icon"><Lock size={18} /></span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  aria-label="新しいパスワード"
                  placeholder="新しいパスワード（6文字以上）"
                  className="input-premium has-icon"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  autoComplete="new-password"
                  minLength={6}
                  required
                />
              </div>
              <div className="auth-input-container">
                <span className="auth-input-icon"><Lock size={18} /></span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  aria-label="新しいパスワード（確認）"
                  placeholder="新しいパスワード（確認）"
                  className="input-premium has-icon"
                  value={newPasswordConfirm}
                  onChange={(e) => setNewPasswordConfirm(e.target.value)}
                  autoComplete="new-password"
                  minLength={6}
                  required
                />
              </div>
              <button type="submit" className="btn-premium tap-scale" disabled={loading}>
                {loading ? '更新中...' : '新しいパスワードを保存する'}
              </button>
              <button
                type="button"
                onClick={() => { setRecoveryMode(false); setError(null); setNotice(null); setSearchParams({ mode: 'login' }); }}
                style={{ background: 'none', border: 'none', color: '#0284C7', fontSize: '0.84rem', fontWeight: 700, cursor: 'pointer', padding: '0.35rem' }}
              >
                ← ログイン画面に戻る
              </button>
            </form>
          ) : resetMode ? (
            <form onSubmit={handlePasswordReset} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <p style={{ fontSize: '0.84rem', color: '#475569', margin: '0 0 0.25rem', lineHeight: 1.6 }}>
                登録済みのメールアドレスを入力してください。パスワード再設定用のリンクをお送りします。
              </p>
              <div className="auth-input-container">
                <span className="auth-input-icon"><Mail size={18} /></span>
                <input
                  type="email"
                  aria-label="メールアドレス"
                  placeholder="メールアドレス"
                  className="input-premium has-icon"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  inputMode="email"
                  required
                />
              </div>
              <button type="submit" className="btn-premium tap-scale" disabled={loading}>
                {loading ? '送信中...' : '再設定メールを送信する'}
              </button>
              <button
                type="button"
                onClick={() => { setResetMode(false); setError(null); setNotice(null); }}
                style={{ background: 'none', border: 'none', color: '#0284C7', fontSize: '0.84rem', fontWeight: 700, cursor: 'pointer', padding: '0.35rem' }}
              >
                ← ログイン画面に戻る
              </button>
            </form>
          ) : (
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column' }}>
              {/* メールアドレス */}
              <div className="auth-input-container">
                <span className="auth-input-icon"><Mail size={18} /></span>
                <input
                  type="email"
                  aria-label="メールアドレス"
                  placeholder="メールアドレス"
                  className="input-premium has-icon"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  inputMode="email"
                  required
                />
              </div>

              {/* パスワード */}
              <div className="auth-input-container">
                <span className="auth-input-icon"><Lock size={18} /></span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  aria-label="パスワード"
                  placeholder={isLogin ? 'パスワード' : 'パスワード（6文字以上）'}
                  className="input-premium has-icon has-toggle"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete={isLogin ? 'current-password' : 'new-password'}
                  minLength={isLogin ? undefined : 6}
                  required
                />
                <button
                  type="button"
                  className="auth-password-toggle-btn"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'パスワードを隠す' : 'パスワードを表示'}
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>

              {isLogin && (
                <div style={{ textAlign: 'right', marginTop: '-0.5rem', marginBottom: '0.75rem' }}>
                  <button
                    type="button"
                    onClick={() => { setResetMode(true); setError(null); setNotice(null); }}
                    style={{ background: 'none', border: 'none', color: brand.accent, fontSize: '0.8rem', fontWeight: 700, cursor: 'pointer', padding: 0 }}
                  >
                    パスワードをお忘れですか？
                  </button>
                </div>
              )}

              {!isLogin && (
                <>
                  {/* お名前 */}
                  <div className="auth-input-container">
                    <span className="auth-input-icon"><User size={18} /></span>
                    <input
                      type="text"
                      aria-label="お名前"
                      placeholder="お名前（例: 山田太郎）"
                      className="input-premium has-icon"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      autoComplete="name"
                      required
                    />
                  </div>

                  {/* どこで知りましたか？（任意・複数選択・常時表示） */}
                  <div
                    style={{
                      background: '#F8FAFC',
                      border: '1px solid #E2E8F0',
                      borderRadius: '12px',
                      padding: '0.75rem 0.85rem',
                      marginBottom: '1rem',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '0.5rem',
                        fontSize: '0.78rem',
                        fontWeight: 700,
                        color: '#475569',
                      }}
                    >
                      <span>どこで{brand.name}を知りましたか？</span>
                      <span style={{ fontSize: '0.7rem', color: '#64748B', fontWeight: 600 }}>
                        {selectedReferrals.length > 0 ? `${selectedReferrals.length}件選択中` : '任意・複数選択可'}
                      </span>
                    </div>
                    <div
                      role="group"
                      aria-label={`どこで${brand.name}を知りましたか？（複数選択可）`}
                      style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', marginTop: '0.6rem' }}
                    >
                      {REFERRAL_OPTIONS.filter((opt) => opt.value !== signupService).map((opt) => {
                        const active = selectedReferrals.includes(opt.value);
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() => toggleReferral(opt.value)}
                            aria-pressed={active}
                            style={{
                              border: `1px solid ${active ? brand.accent : '#CBD5E1'}`,
                              background: active ? brand.accentBg : '#FFFFFF',
                              color: active ? brand.accent : '#475569',
                              borderRadius: '9999px',
                              padding: '0.28rem 0.65rem',
                              fontSize: '0.72rem',
                              fontWeight: active ? 800 : 500,
                              cursor: 'pointer',
                              lineHeight: 1.3,
                            }}
                          >
                            {active ? `✓ ${opt.label}` : opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}

              {!isLogin && startPreset && signupService === 'polistart' && (
                <div style={{ fontSize: '0.78rem', color: '#065F46', background: '#ECFDF5', border: '1px solid #A7F3D0', borderRadius: '10px', padding: '0.55rem 0.75rem', marginBottom: '0.75rem', lineHeight: 1.5, fontWeight: 700 }}>
                  PoliStart の入力内容（{startPreset.label}
                  {startPreset.noticeDate ? `・告示 ${startPreset.noticeDate}` : ''}
                  {startPreset.checkedCount > 0 ? `・済 ${startPreset.checkedCount}件` : ''}）を登録後に保存します
                </div>
              )}

              {!isLogin && simPreset && signupService === 'polistep' && !startPreset && (
                <div style={{ fontSize: '0.78rem', color: '#0369A1', background: '#F0F9FF', border: '1px solid #BAE6FD', borderRadius: '10px', padding: '0.55rem 0.75rem', marginBottom: '0.75rem', lineHeight: 1.5, fontWeight: 700 }}>
                  試算目標（{simPreset.label}・目標 {Number(simPreset.goal).toLocaleString()}件）を登録後にセットします
                </div>
              )}

              <button
                type="submit"
                className="btn-premium tap-scale"
                style={{ marginTop: '0.25rem' }}
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    <span>処理中...</span>
                  </>
                ) : (
                  isLogin ? 'ログインする' : brand.submitRegLabel
                )}
              </button>

              {!isLogin && (
                <p style={{ fontSize: '0.74rem', color: '#64748B', textAlign: 'center', marginTop: '0.85rem', marginBottom: 0, lineHeight: 1.55 }}>
                  登録により
                  <Link to="/terms" target="_blank" rel="noopener noreferrer" style={{ color: brand.accent, textDecoration: 'underline', margin: '0 0.15rem' }}>利用規約</Link>
                  と
                  <Link to="/privacy" target="_blank" rel="noopener noreferrer" style={{ color: brand.accent, textDecoration: 'underline', margin: '0 0.15rem' }}>プライバシーポリシー</Link>
                  に同意したものとみなされます。
                </p>
              )}

              <p style={{ fontSize: '0.72rem', color: '#94A3B8', textAlign: 'center', marginTop: '0.6rem', marginBottom: 0 }}>
                ※ PoliStart / PoliStep / PoliReport / PoliDash で共通利用できます
              </p>
            </form>
          )}
        </div>

        {/* カード下部：戻るリンク */}
        <div style={{ marginTop: '1.25rem', textAlign: 'center' }}>
          <Link to={brand.homeHref} style={{ fontSize: '0.78rem', color: '#64748B', textDecoration: 'none', fontWeight: 600 }}>
            ← {brand.backLabel}
          </Link>
        </div>
      </div>
    </div>
  );
}
