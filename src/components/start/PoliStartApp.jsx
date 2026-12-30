import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Check,
  CheckCircle2,
  CloudCheck,
  Loader2,
  AlertCircle,
  Calendar,
  Printer,
  SlidersHorizontal,
  ChevronDown,
  Sparkles,
  LogIn,
  UserPlus,
  Rocket,
  ListChecks,
  Layers,
  FileCheck2,
  Coins,
  BookOpen,
  ExternalLink,
  MinusCircle,
  RotateCcw,
  Calculator,
  Info,
  StickyNote,
  Clock,
  ArrowRight,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import useNoIndex from '../../hooks/useNoIndex';
import { trackEvent, buildPoliStepUtmUrl } from '../../lib/analytics';
import StartHeader from './StartHeader';
import StartFooter from './StartFooter';
import StartSchedulePanel from './StartSchedulePanel';
import StartCalendarModal from './StartCalendarModal';
import StartTaskInlineTool, { getTaskInlineToolMeta } from './StartTaskInlineTools';
import {
  ELECTION_TYPES,
  START_PHASES,
  START_TASKS,
  FILING_DOCUMENTS,
  getElectionType,
  calculatePublicSubsidy,
  computeVotingDateFromNotice,
  computeTaskDueDate,
  formatFuzzyScheduleLabel,
  formatJapaneseDate,
  formatShortJapaneseDate,
  getDaysUntil,
} from '../../data/startMasterData';
import {
  DEFAULT_START_PROFILE,
  fetchUserStartData,
  upsertStartProfile,
  upsertStartTaskState,
  syncLocalStartDraftToSupabase,
  downloadStartIcs,
  buildGoogleCalendarUrl,
} from '../../lib/startStorage';
import './poliStart.css';

const FILTER_OPTIONS = [
  { id: 'all', label: 'すべて' },
  { id: 'todo', label: '未完了' },
  { id: 'done', label: '完了済み' },
  { id: 'required', label: '法的必須' },
  { id: 'has_note', label: '確定日・メモあり' },
];

function getRequirementMeta(task) {
  const type = task.requirementType || (task.required ? 'required' : 'optional');
  const label = task.requirementLabel || (type === 'required' ? '法的必須' : type === 'recommended' ? 'ほぼ必須' : '任意');
  const pillClass =
    type === 'required' ? 'is-required' : type === 'recommended' ? 'is-recommended' : 'is-optional';
  const cardClass =
    type === 'required' ? 'is-req-card' : type === 'recommended' ? 'is-rec-card' : 'is-opt-card';
  return { type, label, pillClass, cardClass };
}

function ToolChipIcon({ icon }) {
  if (icon === 'calc') return <Calculator size={11} />;
  if (icon === 'docs') return <FileCheck2 size={11} />;
  return <Info size={11} />;
}

export default function PoliStartApp() {
  useNoIndex();

  const [searchParams, setSearchParams] = useSearchParams();
  const [authLoading, setAuthLoading] = useState(true);
  const [authUser, setAuthUser] = useState(null);
  const [userRow, setUserRow] = useState(null);

  const [profile, setProfile] = useState(DEFAULT_START_PROFILE);
  const [taskStates, setTaskStates] = useState({});
  const [saveState, setSaveState] = useState('saved'); // 'saved' | 'saving' | 'error'
  const [lastSavedAt, setLastSavedAt] = useState('');
  const [syncElectionDateChecked, setSyncElectionDateChecked] = useState(true);
  const [syncBanner, setSyncBanner] = useState('');

  const [activeTab, setActiveTab] = useState('all'); // 'all' | 'steps' | 'docs' | 'money'
  const [listFilter, setListFilter] = useState('all');
  const [showProfileEditor, setShowProfileEditor] = useState(false);
  const [showCalendarModal, setShowCalendarModal] = useState(false);
  const [expandedKey, setExpandedKey] = useState(null);
  const [draftDates, setDraftDates] = useState({});
  const [draftMemos, setDraftMemos] = useState({});

  const saveTimerRef = useRef(null);

  const markSavedNow = () => {
    const now = new Date();
    setLastSavedAt(
      `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
    );
    setSaveState('saved');
  };

  useEffect(() => {
    window.scrollTo(0, 0);
    let mounted = true;

    const loadUserWorkspace = async (user) => {
      try {
        const syncResult = await syncLocalStartDraftToSupabase(user.id).catch(() => ({ synced: false }));
        const fetched = await fetchUserStartData(user.id);
        if (!mounted) return;

        setUserRow(
          fetched.userRow || {
            id: user.id,
            display_name: user.user_metadata?.display_name || 'ログイン中',
          }
        );

        if (fetched.profile) {
          const notice = fetched.profile.notice_date || fetched.userRow?.election_date || DEFAULT_START_PROFILE.notice_date;
          setProfile({
            ...DEFAULT_START_PROFILE,
            ...fetched.profile,
            municipality_name: fetched.profile.municipality_name || '',
            notice_date: notice,
            voting_date:
              fetched.profile.voting_date ||
              computeVotingDateFromNotice(notice, fetched.profile.election_type),
          });
          setSyncElectionDateChecked(
            !fetched.userRow?.election_date || fetched.userRow.election_date === fetched.profile.notice_date
          );
        } else {
          const initialNotice = fetched.userRow?.election_date || DEFAULT_START_PROFILE.notice_date;
          setProfile({
            ...DEFAULT_START_PROFILE,
            notice_date: initialNotice,
            voting_date: computeVotingDateFromNotice(initialNotice, DEFAULT_START_PROFILE.election_type),
          });
          setSyncElectionDateChecked(!fetched.userRow?.election_date);
        }

        setTaskStates(fetched.taskStates || {});
        markSavedNow();

        if (syncResult.synced || searchParams.get('synced') === '1') {
          setSyncBanner(
            syncResult.synced
              ? '未ログイン時のチェック進捗・条件をクラウドへ保存しました！'
              : 'アカウントと連携済みです。変更内容は自動でクラウド保存されます。'
          );
          if (searchParams.get('synced')) {
            const next = new URLSearchParams(searchParams);
            next.delete('synced');
            setSearchParams(next, { replace: true });
          }
        }
      } catch (err) {
        console.error('PoliStartApp load error:', err);
        if (mounted) setSaveState('error');
      } finally {
        if (mounted) setAuthLoading(false);
      }
    };

    const init = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (!mounted) return;
        if (session?.user) {
          setAuthUser(session.user);
          await loadUserWorkspace(session.user);
        } else {
          setAuthUser(null);
          setAuthLoading(false);
        }
      } catch {
        if (mounted) {
          setAuthUser(null);
          setAuthLoading(false);
        }
      }
    };

    init();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;
      if (!session?.user) {
        setAuthUser(null);
        setUserRow(null);
      } else {
        setAuthUser(session.user);
      }
    });

    return () => {
      mounted = false;
      subscription?.unsubscribe?.();
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, []);

  const persistProfile = useCallback(
    (nextProfile, { shouldSyncUsersDate = false } = {}) => {
      if (!authUser) return;
      setSaveState('saving');
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
      saveTimerRef.current = setTimeout(async () => {
        try {
          await upsertStartProfile(authUser.id, nextProfile, {
            syncUsersElectionDate: shouldSyncUsersDate,
          });
          if (shouldSyncUsersDate && nextProfile.notice_date) {
            setUserRow((prev) => (prev ? { ...prev, election_date: nextProfile.notice_date } : prev));
          }
          markSavedNow();
        } catch (err) {
          console.error('Profile save error:', err);
          setSaveState('error');
        }
      }, 350);
    },
    [authUser]
  );

  const handleProfileChange = (patch) => {
    setProfile((prev) => {
      const next = { ...prev, ...patch };
      if (patch.election_type && patch.election_type !== prev.election_type) {
        const spec = getElectionType(patch.election_type);
        next.poster_boards_count = spec.defaultBoards;
        next.seat_count = spec.defaultSeats;
        next.estimated_valid_votes = spec.defaultValidVotes;
        if (next.notice_date) {
          next.voting_date = computeVotingDateFromNotice(next.notice_date, spec.id);
        }
      }
      if (patch.notice_date !== undefined) {
        next.voting_date = patch.notice_date
          ? computeVotingDateFromNotice(patch.notice_date, next.election_type)
          : '';
      }
      const shouldSyncDate = Boolean(
        authUser && patch.notice_date && (syncElectionDateChecked || !userRow?.election_date)
      );
      persistProfile(next, { shouldSyncUsersDate: shouldSyncDate });
      return next;
    });
  };

  const handleApplyUnified2027 = () => {
    const spec = getElectionType(profile.election_type);
    handleProfileChange({
      notice_date: spec.unified2027Notice,
      voting_date: spec.unified2027Voting,
    });
  };

  const handleToggleTask = async (taskKey, nextStatus) => {
    if (!authUser) return;
    const prevItem = taskStates[taskKey] || {};
    const nextItem = {
      ...prevItem,
      status: nextStatus,
      completed_at: nextStatus === 'done' ? new Date().toISOString() : null,
    };
    setTaskStates((prev) => ({ ...prev, [taskKey]: nextItem }));
    trackEvent('start_task_toggle', {
      event_category: 'engagement',
      task_key: taskKey,
      new_status: nextStatus,
      is_logged_in: true,
      page: 'app',
    });

    setSaveState('saving');
    try {
      await upsertStartTaskState(authUser.id, taskKey, nextItem);
      markSavedNow();
    } catch (err) {
      console.error('Task toggle save error:', err);
      setSaveState('error');
    }
  };

  const handleSaveTaskDetail = async (taskKey, detailPatch) => {
    if (!authUser) return;
    const prevItem = taskStates[taskKey] || { status: 'todo' };
    const nextItem = { ...prevItem, ...detailPatch };
    setTaskStates((prev) => ({ ...prev, [taskKey]: nextItem }));

    setSaveState('saving');
    try {
      await upsertStartTaskState(authUser.id, taskKey, nextItem);
      markSavedNow();
    } catch (err) {
      console.error('Task detail save error:', err);
      setSaveState('error');
    }
  };

  const handleSyncCheckboxChange = async (checked) => {
    setSyncElectionDateChecked(checked);
    if (checked && authUser && profile.notice_date) {
      setSaveState('saving');
      try {
        await upsertStartProfile(authUser.id, profile, { syncUsersElectionDate: true });
        setUserRow((prev) => (prev ? { ...prev, election_date: profile.notice_date } : prev));
        markSavedNow();
      } catch {
        setSaveState('error');
      }
    }
  };

  const handleExportIcs = () => {
    downloadStartIcs(profile, taskStates);
    trackEvent('start_ics_export', {
      event_category: 'engagement',
      election_type: profile.election_type,
      is_logged_in: Boolean(authUser),
      page: 'app',
    });
  };

  const toggleExpand = (task, autoDue) => {
    if (expandedKey === task.key) {
      setExpandedKey(null);
      return;
    }
    const cur = taskStates[task.key] || {};
    setDraftDates((prev) => ({ ...prev, [task.key]: cur.custom_due_date || autoDue || '' }));
    setDraftMemos((prev) => ({ ...prev, [task.key]: cur.memo || '' }));
    setExpandedKey(task.key);
  };

  const spec = getElectionType(profile.election_type);
  const subsidy = calculatePublicSubsidy({
    electionType: profile.election_type,
    posterBoardsCount: profile.poster_boards_count,
    carContractType: profile.car_contract_type,
  });
  const daysUntilNotice = getDaysUntil(profile.notice_date);
  const isUnifiedDate = profile.notice_date === spec.unified2027Notice;

  const stats = useMemo(() => {
    const activeTasks = START_TASKS.filter((t) => taskStates[t.key]?.status !== 'not_applicable');
    const doneTasks = activeTasks.filter((t) => taskStates[t.key]?.status === 'done');
    const reqTasks = activeTasks.filter((t) => getRequirementMeta(t).type === 'required');
    const reqDone = reqTasks.filter((t) => taskStates[t.key]?.status === 'done');

    const allDocs = FILING_DOCUMENTS.flatMap((g) => g.items);
    const activeDocs = allDocs.filter((d) => taskStates[d.key]?.status !== 'not_applicable');
    const doneDocs = activeDocs.filter((d) => taskStates[d.key]?.status === 'done');

    const customDateCount = Object.values(taskStates).filter((s) => Boolean(s?.custom_due_date)).length;
    const memoCount = Object.values(taskStates).filter((s) => Boolean((s?.memo || '').trim())).length;

    const pct = activeTasks.length > 0 ? Math.round((doneTasks.length / activeTasks.length) * 100) : 0;
    return {
      activeCount: activeTasks.length,
      doneCount: doneTasks.length,
      reqTotal: reqTasks.length,
      reqDone: reqDone.length,
      docsActive: activeDocs.length,
      docsDone: doneDocs.length,
      customDateCount,
      memoCount,
      pct,
    };
  }, [taskStates]);

  const filterTask = (task) => {
    const state = taskStates[task.key] || {};
    if (state.status === 'not_applicable') return false;
    if (listFilter === 'todo') return state.status !== 'done';
    if (listFilter === 'done') return state.status === 'done';
    if (listFilter === 'required') return getRequirementMeta(task).type === 'required';
    if (listFilter === 'has_note') return Boolean(state.custom_due_date || (state.memo || '').trim());
    return true;
  };

  if (authLoading) {
    return (
      <div className="ps-page">
        <StartHeader activePath="/start/app" user={null} />
        <div className="ps-app-auth-gate">
          <Loader2 size={28} className="ps-spin" color="#5B4AE6" />
          <p>マイページを読み込み中...</p>
        </div>
        <StartFooter />
      </div>
    );
  }

  if (!authUser) {
    return (
      <div className="ps-page">
        <StartHeader activePath="/start/app" user={null} />
        <main className="ps-app-main">
          <div className="ps-container">
            <div className="ps-app-auth-card">
              <div className="ps-app-auth-icon">
                <Rocket size={28} color="#5B4AE6" />
              </div>
              <h1>PoliStart マイページ</h1>
              <p>
                ログインすると、あなたの選挙区分・チェック進捗・選管確定日・メモを一覧で確認・クラウド保存できます。
              </p>
              <div className="ps-app-auth-actions">
                <Link to="/auth?mode=login&from=start" className="ps-btn-lg ps-btn-primary-lg">
                  <LogIn size={17} /> ログインして開く
                </Link>
                <Link to="/auth?mode=register&from=start" className="ps-btn-lg ps-btn-outline-lg">
                  <UserPlus size={17} /> 無料アカウント登録（30秒）
                </Link>
              </div>
              <Link to="/start" className="ps-app-auth-back">
                登録不要で試算・確認する（LPへ） <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </main>
        <StartFooter />
      </div>
    );
  }

  const displayName = userRow?.display_name || authUser.user_metadata?.display_name || 'あなた';

  return (
    <div className="ps-page">
      <StartHeader activePath="/start/app" user={userRow} />

      <main className="ps-app-main">
        <div className="ps-container">
          {/* 同期完了バナー */}
          {syncBanner && (
            <div className="ps-sync-banner" style={{ marginTop: 0, marginBottom: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <CheckCircle2 size={17} color="#059669" />
                <span>{syncBanner}</span>
              </div>
              <button
                type="button"
                onClick={() => setSyncBanner('')}
                style={{ background: 'none', border: 'none', color: '#065F46', cursor: 'pointer', fontWeight: 800, fontSize: '0.78rem' }}
              >
                閉じる
              </button>
            </div>
          )}

          {/* 1. パーソナルヘッダー＆保存ステータス帯 */}
          <section className="ps-app-top" aria-label="マイページ概要">
            <div className="ps-app-top__row">
              <div>
                <div className="ps-app-status-row">
                  <span className="ps-app-badge">マイページ</span>
                  <span className={`ps-app-save-pill is-${saveState}`}>
                    {saveState === 'saving' && <><Loader2 size={12} className="ps-spin" /> 保存中...</>}
                    {saveState === 'saved' && (
                      <><CloudCheck size={13} /> クラウド保存済み{lastSavedAt ? `（${lastSavedAt}）` : ''}</>
                    )}
                    {saveState === 'error' && <><AlertCircle size={13} /> 保存エラー（再操作してください）</>}
                  </span>
                </div>
                <h1 className="ps-app-title">{displayName}さんの出馬準備</h1>
              </div>

              <div className="ps-app-top__actions">
                <button
                  type="button"
                  onClick={() => setShowProfileEditor((v) => !v)}
                  className={`ps-action-btn ${showProfileEditor ? 'primary' : ''}`}
                >
                  <SlidersHorizontal size={14} /> {showProfileEditor ? '編集をとじる' : '条件を編集'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowCalendarModal(true)}
                  className="ps-action-btn"
                >
                  <Calendar size={14} /> Googleカレンダー
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="ps-action-btn"
                >
                  <Printer size={14} /> 印刷
                </button>
              </div>
            </div>

            {/* 保存済み条件サマリーピル */}
            <div className="ps-app-profile-bar">
              <span className="ps-app-profile-chip is-primary">
                {profile.municipality_name ? `${profile.municipality_name} ` : ''}
                {spec.label}
              </span>
              <span className="ps-app-profile-chip">
                告示予定：{formatJapaneseDate(profile.notice_date)}
              </span>
              <span className="ps-app-profile-chip">
                投票予定：{formatJapaneseDate(profile.voting_date)}
              </span>
              <span className="ps-app-profile-chip">
                掲示場目安：{profile.poster_boards_count}箇所
              </span>
            </div>

            {/* 展開式：選挙条件エディター */}
            {showProfileEditor && (
              <div className="ps-app-editor ps-slide-in">
                <div className="ps-advanced-grid" style={{ marginTop: 0 }}>
                  <div className="ps-field">
                    <label htmlFor="ps-app-election-type">選挙区分（8種）</label>
                    <select
                      id="ps-app-election-type"
                      className="ps-select"
                      value={profile.election_type}
                      onChange={(e) => handleProfileChange({ election_type: e.target.value })}
                    >
                      {ELECTION_TYPES.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="ps-field">
                    <label htmlFor="ps-app-notice-date">告示予定日</label>
                    <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                      <input
                        id="ps-app-notice-date"
                        type="date"
                        className="ps-input"
                        style={{ flex: '1 1 140px' }}
                        value={profile.notice_date || ''}
                        onChange={(e) => handleProfileChange({ notice_date: e.target.value })}
                      />
                      <button
                        type="button"
                        className={`ps-unified-btn ${isUnifiedDate ? 'is-active' : ''}`}
                        style={{ padding: '0.45rem 0.7rem', fontSize: '0.75rem' }}
                        onClick={handleApplyUnified2027}
                      >
                        <Sparkles size={13} /> 2027統一選
                      </button>
                    </div>
                  </div>

                  <div className="ps-field">
                    <label htmlFor="ps-app-muni-name">自治体名メモ</label>
                    <input
                      id="ps-app-muni-name"
                      type="text"
                      className="ps-input"
                      placeholder="例：松山市"
                      value={profile.municipality_name || ''}
                      onChange={(e) => handleProfileChange({ municipality_name: e.target.value })}
                    />
                  </div>

                  <div className="ps-field">
                    <label htmlFor="ps-app-boards">ポスター掲示場数</label>
                    <input
                      id="ps-app-boards"
                      type="number"
                      min="0"
                      max="20000"
                      className="ps-input"
                      value={profile.poster_boards_count}
                      onChange={(e) => handleProfileChange({ poster_boards_count: Number(e.target.value) || 0 })}
                    />
                  </div>

                  <label className="ps-app-sync-check">
                    <input
                      type="checkbox"
                      checked={syncElectionDateChecked}
                      onChange={(e) => handleSyncCheckboxChange(e.target.checked)}
                    />
                    <span>PoliStep活動マップの目標日（現在：{userRow?.election_date || '未設定'}）もこの告示日に連動する</span>
                  </label>
                </div>
              </div>
            )}
          </section>

          {/* 2. 4枚のマイ進捗KPIカード */}
          <section className="ps-app-kpi-grid" aria-label="進捗サマリー">
            <div className="ps-app-kpi-card is-accent">
              <div className="ps-app-kpi-label">全体進捗</div>
              <div className="ps-app-kpi-value">
                {stats.doneCount}<span> / {stats.activeCount}件（{stats.pct}%）</span>
              </div>
              <div className="ps-app-progress-track">
                <div className="ps-app-progress-fill" style={{ width: `${stats.pct}%` }} />
              </div>
              <div className="ps-app-kpi-sub">法的必須 {stats.reqDone} / {stats.reqTotal} 完了</div>
            </div>

            <div className="ps-app-kpi-card">
              <div className="ps-app-kpi-label"><Clock size={13} /> 告示予定日まで</div>
              <div className="ps-app-kpi-value">
                {daysUntilNotice === null
                  ? '未設定'
                  : daysUntilNotice > 0
                    ? <>あと{daysUntilNotice}<span>日</span></>
                    : daysUntilNotice === 0
                      ? '本日告示'
                      : '告示後'}
              </div>
              <div className="ps-app-kpi-sub">選挙期間 {spec.campaignDays}日間</div>
            </div>

            <div className="ps-app-kpi-card">
              <div className="ps-app-kpi-label"><Coins size={13} /> 供託金・公費上限</div>
              <div className="ps-app-kpi-value">
                {spec.deposit / 10000}<span>万円</span>
              </div>
              <div className="ps-app-kpi-sub">公費上限 最大約{Math.round(subsidy.grandTotal / 10000)}万円</div>
            </div>

            <div className="ps-app-kpi-card">
              <div className="ps-app-kpi-label"><StickyNote size={13} /> 保存済みデータ</div>
              <div className="ps-app-kpi-value">
                {stats.customDateCount + stats.memoCount}<span>件</span>
              </div>
              <div className="ps-app-kpi-sub">
                確定日 {stats.customDateCount}件 ／ メモ {stats.memoCount}件
              </div>
            </div>
          </section>

          {/* 3. 4タブ切替ワークスペース */}
          <div className="ps-app-tabs" role="tablist" aria-label="表示切替">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'all'}
              className={`ps-app-tab ${activeTab === 'all' ? 'is-active' : ''}`}
              onClick={() => setActiveTab('all')}
            >
              <ListChecks size={15} /> すべて一覧
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'steps'}
              className={`ps-app-tab ${activeTab === 'steps' ? 'is-active' : ''}`}
              onClick={() => setActiveTab('steps')}
            >
              <Layers size={15} /> ステップ別
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'docs'}
              className={`ps-app-tab ${activeTab === 'docs' ? 'is-active' : ''}`}
              onClick={() => setActiveTab('docs')}
            >
              <FileCheck2 size={15} /> 必須書類一覧（{stats.docsDone}/{stats.docsActive}）
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'money'}
              className={`ps-app-tab ${activeTab === 'money' ? 'is-active' : ''}`}
              onClick={() => setActiveTab('money')}
            >
              <Coins size={15} /> お金・公費試算
            </button>
          </div>

          {/* タブ1：全5フェーズ一望リスト */}
          {activeTab === 'all' && (
            <div className="ps-app-panel ps-slide-in">
              <div className="ps-app-filter-bar">
                {FILTER_OPTIONS.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    className={`ps-app-filter-pill ${listFilter === f.id ? 'is-active' : ''}`}
                    onClick={() => setListFilter(f.id)}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              {START_PHASES.map((phase) => {
                const phaseAll = START_TASKS.filter((t) => t.phase === phase.id);
                const phaseVisible = phaseAll.filter(filterTask);
                const phaseSkipped = phaseAll.filter((t) => taskStates[t.key]?.status === 'not_applicable');
                const phaseActive = phaseAll.filter((t) => taskStates[t.key]?.status !== 'not_applicable');
                const phaseDone = phaseActive.filter((t) => taskStates[t.key]?.status === 'done').length;

                if (phaseVisible.length === 0 && (listFilter !== 'all' || phaseSkipped.length === 0)) {
                  return null;
                }

                return (
                  <section key={phase.id} className="ps-app-group">
                    <div className="ps-app-group-head">
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', flexWrap: 'wrap' }}>
                        <span className="ps-app-phase-tag" style={{ background: phase.color }}>
                          {phase.badge}
                        </span>
                        <h2 className="ps-app-group-title">{phase.title}</h2>
                        <span className="ps-app-group-time">{phase.subtitle}</span>
                      </div>
                      <span className="ps-app-group-count">
                        {phaseDone} / {phaseActive.length}
                      </span>
                    </div>

                    <div className="ps-task-list">
                      {phaseVisible.map((task) => {
                        const state = taskStates[task.key] || {};
                        const isDone = state.status === 'done';
                        const isOpen = expandedKey === task.key;
                        const autoDue = computeTaskDueDate(task, profile.notice_date, profile.voting_date, profile.election_type);
                        const isCustom = Boolean(state.custom_due_date);
                        const displaySchedule = isCustom
                          ? `確定 ${formatShortJapaneseDate(state.custom_due_date)}`
                          : formatFuzzyScheduleLabel(task, profile.notice_date, profile.voting_date, profile.election_type);
                        const dueClass = isCustom ? 'custom' : task.isFixedLegalDate ? 'legal' : 'approx';
                        const reqMeta = getRequirementMeta(task);
                        const toolMeta = getTaskInlineToolMeta(task.key);
                        const calDateYmd = state.custom_due_date || (task.isFixedLegalDate ? autoDue : '');
                        const gcalUrl = calDateYmd
                          ? buildGoogleCalendarUrl({
                              title: `${profile.municipality_name ? `【${profile.municipality_name}】` : ''}[PoliStart] ${task.title}`,
                              startYmd: calDateYmd,
                              details: [task.description, state.memo ? `メモ: ${state.memo}` : '', 'https://polistep.jp/start/app']
                                .filter(Boolean)
                                .join('\n'),
                            })
                          : '';

                        return (
                          <article
                            key={task.key}
                            className={`ps-task-card ${isDone ? 'is-done' : ''} ${isOpen ? 'is-open' : ''} ${reqMeta.cardClass}`}
                          >
                            <div className="ps-task-row">
                              <button
                                type="button"
                                className={`ps-check-btn ${isDone ? 'is-done' : ''}`}
                                onClick={() => handleToggleTask(task.key, isDone ? 'todo' : 'done')}
                                aria-label={`${task.title}を${isDone ? '未完了に戻す' : '完了にする'}`}
                              >
                                {isDone && <Check size={15} strokeWidth={3} />}
                              </button>

                              <button
                                type="button"
                                className="ps-task-summary-btn"
                                onClick={() => toggleExpand(task, autoDue)}
                                aria-expanded={isOpen}
                              >
                                <div className="ps-task-title-wrap">
                                  <span className={`ps-req-pill ${reqMeta.pillClass}`}>{reqMeta.label}</span>
                                  <div>
                                    <div className="ps-task-title">{task.title}</div>
                                    {state.memo && !isOpen && (
                                      <div style={{ fontSize: '0.73rem', color: '#4338CA', fontWeight: 700, marginTop: '0.15rem' }}>
                                        メモ：{state.memo}
                                      </div>
                                    )}
                                  </div>
                                </div>

                                <div className="ps-task-right">
                                  {toolMeta && (
                                    <span className="ps-tool-chip">
                                      <ToolChipIcon icon={toolMeta.icon} />
                                      <span>{toolMeta.badge}</span>
                                    </span>
                                  )}
                                  <span className={`ps-due-pill ${dueClass}`}>
                                    <Calendar size={11} />
                                    <span>{displaySchedule}</span>
                                  </span>
                                  <ChevronDown size={17} className="ps-expand-icon" />
                                </div>
                              </button>

                              {reqMeta.type === 'optional' && (
                                <button
                                  type="button"
                                  className="ps-skip-btn"
                                  onClick={() => handleToggleTask(task.key, 'not_applicable')}
                                  title="やらない（対象外にする）"
                                >
                                  <MinusCircle size={12} />
                                  <span>やらない</span>
                                </button>
                              )}
                            </div>

                            {isOpen && (
                              <div className="ps-task-detail">
                                <p className="ps-task-desc">{task.description}</p>
                                <StartTaskInlineTool
                                  taskKey={task.key}
                                  profile={profile}
                                  taskStates={taskStates}
                                  onProfileChange={handleProfileChange}
                                  onToggleTask={handleToggleTask}
                                />
                                <div className="ps-task-meta" style={{ marginTop: '0.7rem' }}>
                                  <span className="ps-meta-tag">時期目安：{task.deadlineLabel}</span>
                                  {task.guideHref && (
                                    <a href={task.guideHref} className="ps-meta-tag guide">
                                      <BookOpen size={12} /> {task.guideLabel} →
                                    </a>
                                  )}
                                  {task.externalLink && (
                                    <a
                                      href={buildPoliStepUtmUrl(task.externalLink.href, `start_app_${task.key}`, 'polistart')}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="ps-meta-tag guide"
                                    >
                                      <ExternalLink size={12} /> {task.externalLink.label}
                                    </a>
                                  )}
                                </div>
                                <div className="ps-task-editor">
                                  <div className="ps-field">
                                    <label htmlFor={`app-due-${task.key}`}>選管確定日・目標日</label>
                                    <input
                                      id={`app-due-${task.key}`}
                                      type="date"
                                      className="ps-input"
                                      style={{ padding: '0.45rem 0.6rem', fontSize: '0.82rem' }}
                                      value={draftDates[task.key] ?? ''}
                                      onChange={(e) => setDraftDates((prev) => ({ ...prev, [task.key]: e.target.value }))}
                                    />
                                  </div>
                                  <div className="ps-field">
                                    <label htmlFor={`app-memo-${task.key}`}>メモ（場所・持ち物など）</label>
                                    <input
                                      id={`app-memo-${task.key}`}
                                      type="text"
                                      className="ps-input"
                                      style={{ padding: '0.45rem 0.6rem', fontSize: '0.82rem' }}
                                      placeholder="例：市役所3F 選管窓口"
                                      value={draftMemos[task.key] ?? ''}
                                      onChange={(e) => setDraftMemos((prev) => ({ ...prev, [task.key]: e.target.value }))}
                                    />
                                  </div>
                                  <button
                                    type="button"
                                    className="ps-action-btn primary"
                                    style={{ padding: '0.52rem 0.9rem' }}
                                    onClick={() =>
                                      handleSaveTaskDetail(task.key, {
                                        custom_due_date: draftDates[task.key] || '',
                                        memo: (draftMemos[task.key] || '').trim(),
                                      })
                                    }
                                  >
                                    保存
                                  </button>
                                </div>
                                {gcalUrl && (
                                  <div className="ps-task-gcal-row">
                                    <a
                                      href={gcalUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="ps-gcal-btn is-compact"
                                    >
                                      <Calendar size={13} />
                                      <span>Googleカレンダーに追加 ↗</span>
                                    </a>
                                  </div>
                                )}
                              </div>
                            )}
                          </article>
                        );
                      })}
                    </div>

                    {listFilter === 'all' && phaseSkipped.length > 0 && (
                      <details className="ps-skipped-box" style={{ marginTop: '0.55rem' }}>
                        <summary>
                          <span>対象外にした任意項目（{phaseSkipped.length}件）</span>
                          <ChevronDown size={15} color="#64748B" />
                        </summary>
                        <div className="ps-skipped-list">
                          {phaseSkipped.map((t) => (
                            <div key={t.key} className="ps-skipped-item">
                              <span>{t.title}</span>
                              <button
                                type="button"
                                className="ps-restore-btn"
                                onClick={() => handleToggleTask(t.key, 'todo')}
                              >
                                <RotateCcw size={12} /> 戻す
                              </button>
                            </div>
                          ))}
                        </div>
                      </details>
                    )}
                  </section>
                );
              })}

              {START_TASKS.filter(filterTask).length === 0 && (
                <div className="ps-app-empty">
                  条件に一致する項目はありません。
                  <button
                    type="button"
                    className="ps-action-btn"
                    style={{ marginLeft: '0.6rem' }}
                    onClick={() => setListFilter('all')}
                  >
                    すべて表示に戻す
                  </button>
                </div>
              )}
            </div>
          )}

          {/* タブ2：ステップ別ビュー */}
          {activeTab === 'steps' && (
            <div className="ps-app-panel ps-slide-in">
              <StartSchedulePanel
                profile={profile}
                taskStates={taskStates}
                onProfileChange={handleProfileChange}
                onToggleTask={handleToggleTask}
                onSaveTaskDetail={handleSaveTaskDetail}
                authUser={authUser}
              />
            </div>
          )}

          {/* タブ3：必須書類一覧 */}
          {activeTab === 'docs' && (
            <div className="ps-app-panel ps-slide-in">
              <div className="ps-app-docs-grid">
                {FILING_DOCUMENTS.map((group) => {
                  const activeItems = group.items.filter((i) => taskStates[i.key]?.status !== 'not_applicable');
                  const doneCount = activeItems.filter((i) => taskStates[i.key]?.status === 'done').length;
                  return (
                    <section key={group.group} className="ps-app-group">
                      <div className="ps-app-group-head">
                        <div>
                          <h2 className="ps-app-group-title">{group.groupTitle}</h2>
                          <p style={{ margin: '0.15rem 0 0', fontSize: '0.78rem', color: '#64748B', fontWeight: 600 }}>
                            {group.groupDesc}
                          </p>
                        </div>
                        <span className="ps-app-group-count">
                          {doneCount} / {activeItems.length}
                        </span>
                      </div>

                      <div className="ps-task-list">
                        {group.items.map((item) => {
                          const state = taskStates[item.key] || {};
                          const isDone = state.status === 'done';
                          const isSkipped = state.status === 'not_applicable';
                          const badgeType = item.badgeType || (group.group === 'required' ? 'required' : 'optional');
                          const badgeLabel = item.badge || (group.group === 'required' ? '法的必須' : '任意');
                          const pillClass =
                            badgeType === 'required'
                              ? 'is-required'
                              : badgeType === 'recommended'
                                ? 'is-recommended'
                                : 'is-optional';
                          return (
                            <article
                              key={item.key}
                              className={`ps-task-card ${isDone ? 'is-done' : ''} ${isSkipped ? 'is-opt-card' : ''}`}
                              style={isSkipped ? { opacity: 0.62 } : undefined}
                            >
                              <div className="ps-task-row">
                                <button
                                  type="button"
                                  className={`ps-check-btn ${isDone ? 'is-done' : ''}`}
                                  disabled={isSkipped}
                                  onClick={() => handleToggleTask(item.key, isDone ? 'todo' : 'done')}
                                  aria-label={`${item.name}を${isDone ? '未完了に戻す' : '完了にする'}`}
                                >
                                  {isDone && <Check size={15} strokeWidth={3} />}
                                </button>
                                <div style={{ flex: 1, minWidth: 0 }}>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
                                    <span className={`ps-req-pill mini ${pillClass}`}>{badgeLabel}</span>
                                    <strong className="ps-task-title" style={isSkipped ? { textDecoration: 'line-through' } : undefined}>
                                      {item.name}
                                    </strong>
                                  </div>
                                  <div style={{ fontSize: '0.75rem', color: '#475569', marginTop: '0.2rem' }}>
                                    入手・提出先：{item.where} ／ {item.note}
                                  </div>
                                </div>
                                {badgeType === 'optional' && (
                                  <button
                                    type="button"
                                    className={isSkipped ? 'ps-restore-btn' : 'ps-skip-btn'}
                                    onClick={() => handleToggleTask(item.key, isSkipped ? 'todo' : 'not_applicable')}
                                  >
                                    {isSkipped ? <><RotateCcw size={12} /> 戻す</> : <><MinusCircle size={12} /> 不要</>}
                                  </button>
                                )}
                              </div>
                            </article>
                          );
                        })}
                      </div>
                    </section>
                  );
                })}
              </div>
            </div>
          )}

          {/* タブ4：お金・公費試算 */}
          {activeTab === 'money' && (
            <div className="ps-app-panel ps-slide-in">
              <div className="ps-app-money-grid">
                <StartTaskInlineTool
                  taskKey="vendor_quotes_subsidy"
                  profile={profile}
                  taskStates={taskStates}
                  onProfileChange={handleProfileChange}
                  onToggleTask={handleToggleTask}
                />
                <StartTaskInlineTool
                  taskKey="deposit_payment"
                  profile={profile}
                  taskStates={taskStates}
                  onProfileChange={handleProfileChange}
                  onToggleTask={handleToggleTask}
                />
              </div>
            </div>
          )}

          <div className="ps-disclaimer" style={{ marginTop: '1.5rem' }}>
            <strong>【ご注意】</strong>
            金額・日程は令和7年改正基準の一般的な目安です。公費負担の有無や提出期限は<strong>各自治体で異なる</strong>ため、必ず管轄の選挙管理委員会の最新案内をご確認ください。
          </div>
        </div>
      </main>

      <StartFooter />

      <StartCalendarModal
        isOpen={showCalendarModal}
        onClose={() => setShowCalendarModal(false)}
        profile={profile}
        onExportIcs={handleExportIcs}
        isLoggedIn={true}
      />
    </div>
  );
}
