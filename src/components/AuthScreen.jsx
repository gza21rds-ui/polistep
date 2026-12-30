import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { ArrowLeft, Mail, Lock, User, Eye, EyeOff, Loader2, Sparkles, CheckCircle2, Users, LogIn, UserPlus, Compass, ShieldCheck } from 'lucide-react';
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
    backLabel: 'ホームへ',
    darkLogo: '/brand/polistep-logo-dark-accent.svg?v=20261226d',
    lightLogo: '/brand/polistep-logo-light.svg?v=20261226d',
    accent: '#0284C7',
    accentBg: '#F0F9FF',
    accentBorder: '#BAE6FD',
    chipColor: '#38BDF8',
    badge: 'ずっと完全無料・0円',
    quote: 'チームの歩みが、\n地域を変える。',
    desc: 'ドブ板活動をデジタル地図とデータで可視化し、\n陣営の一体感と推進力を最大化する政治活動DXツール。',
    pills: ['GPSリアルタイム同期', '目標自動逆算', '日報画像ワンタップ生成'],
    loginTitle: 'おかえりなさい 👋',
    loginSub: 'アカウントにログインして、本日の活動を開始しましょう。',
    regTitle: '管理者アカウント作成 ✨',
    regSub: '陣営の代表者としてチームをデジタル化し、効率的に管理しましょう。',
    trustNote: 'クレジットカード不要・登録後30秒で活動マップを作成できます（完全0円）',
    submitRegLabel: '登録して始める',
    footerBoxType: 'staff',
  },
  polistart: {
    key: 'polistart',
    name: 'PoliStart',
    homeHref: '/start',
    backLabel: 'PoliStartへ',
    darkLogo: '/brand/polistart-logo-dark-accent.svg?v=20261226d',
    lightLogo: '/brand/polistart-logo-light.svg?v=20261226d',
    accent: '#5B4AE6',
    accentBg: '#F5F3FF',
    accentBorder: '#DDD6FE',
    chipColor: '#A78BFA',
    badge: 'ずっと完全無料・0円',
    quote: '出馬準備の不安を、\n見える安心へ。',
    desc: '告示日から必要書類・供託金・締切を自動逆算。\n初めての立候補でも迷わず準備を進められます。',
    pills: ['告示日から自動逆算', '必要書類チェックリスト', 'クラウド進捗保存'],
    loginTitle: 'PoliStart にログイン',
    loginSub: '保存した出馬準備スケジュール・チェックリストを開きます。',
    regTitle: 'PoliStart 無料アカウント作成',
    regSub: '出馬手続きの進捗やチェック内容をクラウドに安全保存できます。',
    trustNote: 'ずっと完全無料・登録後すぐに出馬手続きデータを自動保存できます',
    submitRegLabel: '登録して進捗を保存する',
    footerBoxType: 'shared',
  },
  polireport: {
    key: 'polireport',
    name: 'PoliReport',
    homeHref: '/report',
    backLabel: 'PoliReportへ',
    darkLogo: '/brand/polireport-logo-dark-accent.svg?v=20261226d',
    lightLogo: '/brand/polireport-logo-light.svg?v=20261226d',
    accent: '#109B6B',
    accentBg: '#ECFDF5',
    accentBorder: '#A7F3D0',
    chipColor: '#34D399',
    badge: '初回3ヶ月0円・フリーずっと無料',
    quote: '収支報告の手間と不安を、\nスマホでスマートに。',
    desc: 'レシートを撮るだけで法定13費目へAI自動仕分け。\n総務省ソフト取込用XML・和暦CSVまでワンストップ対応。',
    pills: ['AIレシート自動仕分け', '法定13費目チェック', '総務省XML / 和暦CSV'],
    loginTitle: 'PoliReport にログイン',
    loginSub: '政治資金の記帳・収支ダッシュボードを開きます。',
    regTitle: 'PoliReport 無料アカウント作成',
    regSub: '登録後そのまま団体初期設定＆レシートAI仕分けが使えます。',
    trustNote: 'クレジットカード不要・フリープランはずっと0円（初回3ヶ月は標準プランも0円）',
    submitRegLabel: '登録して収支管理を始める',
    footerBoxType: 'shared',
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
          navigate('/start?synced=1');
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
            navigate(syncRes?.synced ? '/start?synced=1' : '/start');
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
    <div className="auth-page-container">
      {/* ===== 左側: ビジュアルエリア (PCのみ) ===== */}
      <div className="auth-visual-side">
        <img src="/auth_visual_modern.jpg" alt={`${brand.name} 背景ビジュアル`} className="auth-visual-img" />
        <div className="auth-visual-overlay"></div>

        {/* 上部ロゴ */}
        <Link to={brand.homeHref} className="auth-logo tap-scale" aria-label={`${brand.name} ホーム`} style={{ display: 'inline-flex', alignItems: 'center', lineHeight: 1 }}>
          <img src={brand.darkLogo} alt={brand.name} style={{ height: '38px', width: 'auto', display: 'block' }} />
        </Link>

        {/* 下部メッセージ＆ハイライト */}
        <div className="auth-quote-box">
          <div className="auth-quote-badge">
            <Sparkles size={14} />
            <span>{brand.badge}</span>
          </div>
          <div className="auth-quote" style={{ whiteSpace: 'pre-line' }}>
            {brand.quote}
          </div>
          <div className="auth-quote-author" style={{ whiteSpace: 'pre-line' }}>
            {brand.desc}
          </div>

          <div className="auth-feature-pills">
            {brand.pills.map((pill) => (
              <span key={pill} className="auth-pill-item">
                <CheckCircle2 size={13} color={brand.chipColor} /> {pill}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* ===== 右側: フォームエリア ===== */}
      <div className="auth-form-side">
        <Link to={brand.homeHref} className="auth-back-btn tap-scale">
          <ArrowLeft size={16} /> {brand.backLabel}
        </Link>
        
        <div className="auth-form-wrapper">
          
          {/* モバイル用ロゴ表示 */}
          <div className="auth-mobile-logo" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.75rem' }}>
            <img src={brand.lightLogo} alt={brand.name} style={{ height: '40px', width: 'auto', display: 'block' }} />
          </div>

          <h2 className="auth-title" style={{ textAlign: 'center' }}>
            {isLogin ? brand.loginTitle : brand.regTitle}
          </h2>
          <p className="auth-subtitle" style={{ textAlign: 'center' }}>
            {isLogin ? brand.loginSub : brand.regSub}
          </p>

          <div className="auth-toggle-group">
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
            <div style={{ background: '#F0FDF4', color: '#166534', padding: '0.875rem 1rem', borderRadius: '12px', marginBottom: '1.25rem', fontSize: '0.875rem', fontWeight: 600, border: '1px solid #BBF7D0', lineHeight: 1.6 }}>
              ✅ {notice}
            </div>
          )}

          {error && (
            <div style={{ background: '#FEF2F2', color: '#B91C1C', padding: '0.875rem 1rem', borderRadius: '12px', marginBottom: '1.25rem', fontSize: '0.875rem', fontWeight: 600, border: '1px solid #FECACA', display: 'flex', alignItems: 'flex-start', gap: '0.5rem', animation: 'shake 0.4s ease-in-out' }}>
              <span style={{ flexShrink: 0, marginTop: '2px' }}>⚠️</span>
              <span>{error}</span>
            </div>
          )}

          {recoveryMode ? (
            <form onSubmit={handleUpdatePassword} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <p style={{ fontSize: '0.85rem', color: '#475569', margin: '0 0 0.25rem', lineHeight: 1.6 }}>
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
                style={{ background: 'none', border: 'none', color: '#0284C7', fontSize: '0.85rem', fontWeight: 700, cursor: 'pointer', padding: '0.4rem' }}
              >
                ← ログイン画面に戻る
              </button>
            </form>
          ) : resetMode ? (
            <form onSubmit={handlePasswordReset} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <p style={{ fontSize: '0.85rem', color: '#475569', margin: '0 0 0.25rem', lineHeight: 1.6 }}>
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
                style={{ background: 'none', border: 'none', color: '#0284C7', fontSize: '0.85rem', fontWeight: 700, cursor: 'pointer', padding: '0.4rem' }}
              >
                ← ログイン画面に戻る
              </button>
            </form>
          ) : (
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column' }}>
            {/* メールアドレス入力 */}
            <div className="auth-input-container">
              <span className="auth-input-icon">
                <Mail size={18} />
              </span>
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

            {/* パスワード入力 */}
            <div className="auth-input-container">
              <span className="auth-input-icon">
                <Lock size={18} />
              </span>
              <input 
                type={showPassword ? 'text' : 'password'} 
                aria-label="パスワード"
                placeholder={isLogin ? "パスワード" : "パスワード (6文字以上)"} 
                className="input-premium has-icon has-toggle" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={isLogin ? "current-password" : "new-password"}
                minLength={isLogin ? undefined : 6}
                required 
              />
              <button
                type="button"
                className="auth-password-toggle-btn"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "パスワードを隠す" : "パスワードを表示"}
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
                  style={{ background: 'none', border: 'none', color: '#0284C7', fontSize: '0.8rem', fontWeight: 700, cursor: 'pointer', padding: 0 }}
                >
                  パスワードをお忘れですか？
                </button>
              </div>
            )}
            
            {/* 候補者・代表者名入力（新規登録時のみ） */}
            {!isLogin && (
              <>
                <div className="auth-input-container" style={{ animation: 'popIn 0.25s ease-out' }}>
                  <span className="auth-input-icon">
                    <User size={18} />
                  </span>
                  <input 
                    type="text" 
                    aria-label="代表者・候補者名"
                    placeholder="代表者・候補者名（例: 山田太郎）" 
                    className="input-premium has-icon" 
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    autoComplete="name"
                    required 
                  />
                </div>

                {/* どこで知りましたか？（任意・複数選択） */}
                <div
                  style={{
                    background: '#F8FAFC',
                    border: '1px solid #E2E8F0',
                    borderRadius: '14px',
                    padding: '0.85rem 0.95rem',
                    marginBottom: '1rem',
                    animation: 'popIn 0.3s ease-out',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '0.5rem',
                      marginBottom: '0.6rem',
                    }}
                  >
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.35rem',
                        fontSize: '0.8rem',
                        fontWeight: 800,
                        color: '#0F172A',
                      }}
                    >
                      <Compass size={14} color={brand.accent} />
                      どこで{brand.name}を知りましたか？
                    </span>
                    <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#64748B' }}>
                      任意・複数選択可
                    </span>
                  </div>
                  <div
                    role="group"
                    aria-label={`どこで${brand.name}を知りましたか？（複数選択可）`}
                    style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}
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
                            border: `1.5px solid ${active ? brand.accent : '#CBD5E1'}`,
                            background: active ? brand.accentBg : '#FFFFFF',
                            color: active ? brand.accent : '#334155',
                            borderRadius: '9999px',
                            padding: '0.34rem 0.72rem',
                            fontSize: '0.75rem',
                            fontWeight: active ? 800 : 600,
                            cursor: 'pointer',
                            lineHeight: 1.3,
                            transition: 'all 0.14s ease',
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
              <div style={{ fontSize: '0.8rem', color: '#065F46', background: 'linear-gradient(135deg, #ECFDF5, #F0F9FF)', border: '1.5px solid #6EE7B7', borderRadius: '12px', padding: '0.7rem 0.85rem', marginBottom: '0.75rem', lineHeight: 1.5, fontWeight: 700 }}>
                🚀 PoliStart の出馬手続き設定を引き継ぎます<br />
                <span style={{ fontSize: '0.76rem', fontWeight: 600, color: '#047857' }}>
                  {startPreset.label}
                  {startPreset.noticeDate ? `（告示予定 ${startPreset.noticeDate}）` : ''}
                  {startPreset.checkedCount > 0 ? `・チェック済み ${startPreset.checkedCount}件` : ''}を登録後に自動保存
                </span>
              </div>
            )}

            {!isLogin && simPreset && signupService === 'polistep' && !startPreset && (
              <div style={{ fontSize: '0.8rem', color: '#1E40AF', background: 'linear-gradient(135deg, #F0F9FF, #E0F2FE)', border: '1.5px solid #7DD3FC', borderRadius: '12px', padding: '0.7rem 0.85rem', marginBottom: '0.75rem', lineHeight: 1.5, fontWeight: 700 }}>
                🎯 シミュレーターの目標を引き継ぎます<br />
                <span style={{ fontSize: '0.76rem', fontWeight: 600, color: '#0C4A6E' }}>
                  {simPreset.label}・残り{simPreset.days}日 / 目標 {Number(simPreset.goal).toLocaleString()}件（1日約{simPreset.dailyAvg}件）を登録後に自動セット
                </span>
              </div>
            )}

            {!isLogin && (
              <div style={{ fontSize: '0.78rem', color: brand.accent, background: brand.accentBg, border: `1px solid ${brand.accentBorder}`, borderRadius: '10px', padding: '0.55rem 0.75rem', marginBottom: '0.75rem', textAlign: 'center', fontWeight: 700 }}>
                {brand.trustNote}
              </div>
            )}

            <button 
              type="submit" 
              className="btn-premium tap-scale" 
              style={{ marginTop: '0.5rem' }} 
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
              <p style={{ fontSize: '0.78rem', color: '#64748B', textAlign: 'center', marginTop: '0.85rem', lineHeight: 1.5 }}>
                アカウント作成により、
                <Link to="/terms" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--primary)', textDecoration: 'underline' }}>利用規約</Link>
                および
                <Link to="/privacy" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--primary)', textDecoration: 'underline' }}>プライバシーポリシー</Link>
                に同意したものとみなされます。
              </p>
            )}
          </form>
          )}

          {/* 下部ガイダンス（サービスごとに適切に切替） */}
          {brand.footerBoxType === 'staff' ? (
            <div style={{ marginTop: '2rem', padding: '1rem 1.15rem', background: '#F8FAFC', borderRadius: '14px', border: '1px solid #E2E8F0', display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
              <div style={{ background: '#F0F9FF', color: '#0284C7', padding: '0.45rem', borderRadius: '8px', flexShrink: 0 }}>
                <Users size={18} />
              </div>
              <div style={{ fontSize: '0.825rem', color: '#475569', lineHeight: 1.5 }}>
                <strong style={{ color: '#0F172A', display: 'block', marginBottom: '0.2rem', fontSize: '0.85rem' }}>ボランティアスタッフの方へ</strong>
                スタッフのアカウント登録は不要です。陣営の管理者から共有された専用マップURLに直接アクセスしてください。
              </div>
            </div>
          ) : (
            <div style={{ marginTop: '2rem', padding: '1rem 1.15rem', background: brand.accentBg, borderRadius: '14px', border: `1px solid ${brand.accentBorder}`, display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
              <div style={{ background: '#FFFFFF', color: brand.accent, padding: '0.45rem', borderRadius: '8px', flexShrink: 0 }}>
                <ShieldCheck size={18} />
              </div>
              <div style={{ fontSize: '0.825rem', color: '#334155', lineHeight: 1.55 }}>
                <strong style={{ color: '#0F172A', display: 'block', marginBottom: '0.2rem', fontSize: '0.85rem' }}>1つのアカウントで連携ツール共通利用</strong>
                このアカウントは <strong>PoliStart / PoliStep / PoliReport</strong> の共通アカウントです。一度登録すれば、追加登録なしで行き来できます。
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
