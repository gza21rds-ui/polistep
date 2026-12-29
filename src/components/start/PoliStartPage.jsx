import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Rocket,
  Calendar,
  Printer,
  CheckCircle2,
  CloudCheck,
  ArrowRight,
  SlidersHorizontal,
  Sparkles,
  ChevronDown,
  HelpCircle,
  MessageCircle,
  Table2,
  Coins,
  ListChecks,
  FileCheck2,
  MapPin,
  ReceiptText,
  Pin,
  Zap,
  ShieldCheck,
  Lock,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { trackEvent, buildPoliStepUtmUrl } from '../../lib/analytics';
import StartHeader from './StartHeader';
import StartFooter from './StartFooter';
import StartFeatureShowcase from './StartFeatureShowcase';
import StartSchedulePanel from './StartSchedulePanel';
import StartSaveBar from './StartSaveBar';
import StartCalendarModal from './StartCalendarModal';
import AnimatedNumber from './AnimatedNumber';
import {
  ELECTION_TYPES,
  START_TASKS,
  FILING_DOCUMENTS,
  START_FAQS,
  getElectionType,
  calculatePublicSubsidy,
  computeVotingDateFromNotice,
  formatJapaneseDate,
} from '../../data/startMasterData';
import {
  DEFAULT_START_PROFILE,
  loadLocalStartDraft,
  saveLocalStartDraft,
  fetchUserStartData,
  upsertStartProfile,
  upsertStartTaskState,
  syncLocalStartDraftToSupabase,
  downloadStartIcs,
} from '../../lib/startStorage';
import './poliStart.css';

const PRIMARY_ELECTION_CHOICES = [
  { id: 'city_assembly', title: '市議・特別区議', sub: '供託金 30万円・7日間' },
  { id: 'town_assembly', title: '町村議会議員', sub: '供託金 15万円・5日間' },
  { id: 'city_mayor', title: '市長・特別区長', sub: '供託金 100万円・7日間' },
  { id: 'pref_assembly', title: '都道府県議', sub: '供託金 60万円・9日間' },
];

const OTHER_ELECTION_IDS = ['designated_city_assembly', 'designated_city_mayor', 'town_mayor', 'governor'];

export default function PoliStartPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [authUser, setAuthUser] = useState(null);
  const [userRow, setUserRow] = useState(null);
  const [loading, setLoading] = useState(true);

  const [profile, setProfile] = useState(DEFAULT_START_PROFILE);
  const [taskStates, setTaskStates] = useState({});
  const [saveState, setSaveState] = useState('idle');
  const [syncElectionDateChecked, setSyncElectionDateChecked] = useState(true);
  const [syncBanner, setSyncBanner] = useState(null);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [showMoneyBasics, setShowMoneyBasics] = useState(false);
  const [showCalendarModal, setShowCalendarModal] = useState(false);

  const saveTimerRef = useRef(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    let mounted = true;

    const init = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (!mounted) return;

        if (session?.user) {
          setAuthUser(session.user);
          const syncResult = await syncLocalStartDraftToSupabase(session.user.id).catch(() => ({ synced: false }));
          const fetched = await fetchUserStartData(session.user.id);
          if (!mounted) return;

          setUserRow(fetched.userRow);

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

          if (syncResult.synced || searchParams.get('synced') === '1') {
            setSyncBanner({
              message: syncResult.synced
                ? '未ログイン時のチェック進捗と設定をアカウントへ保存しました！'
                : 'アカウントと連携済みです。チェック進捗は自動で保存されます。',
              needsOnboarding: !fetched.userRow?.election_date,
            });
            if (searchParams.get('synced')) {
              const next = new URLSearchParams(searchParams);
              next.delete('synced');
              setSearchParams(next, { replace: true });
            }
          }
        } else {
          const draft = loadLocalStartDraft();
          if (draft?.profile) {
            setProfile({ ...DEFAULT_START_PROFILE, ...draft.profile });
            setTaskStates(draft.taskStates || {});
          }
        }
      } catch (err) {
        console.error('PoliStart init error:', err);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    init();
    return () => {
      mounted = false;
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, []);

  const persistProfile = useCallback(
    (nextProfile, nextTasks, { shouldSyncUsersDate = false } = {}) => {
      if (!authUser) {
        saveLocalStartDraft(nextProfile, nextTasks);
        return;
      }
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
          setSaveState('saved');
        } catch (err) {
          console.error('Profile save error:', err);
          setSaveState('error');
        }
      }, 400);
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
        authUser &&
          patch.notice_date &&
          (syncElectionDateChecked || !userRow?.election_date)
      );
      persistProfile(next, taskStates, { shouldSyncUsersDate: shouldSyncDate });

      trackEvent('start_config_change', {
        event_category: 'engagement',
        election_type: next.election_type,
        has_notice_date: Boolean(next.notice_date),
        car_contract_type: next.car_contract_type,
      });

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
    const prevItem = taskStates[taskKey] || {};
    const nextItem = {
      ...prevItem,
      status: nextStatus,
      completed_at: nextStatus === 'done' ? new Date().toISOString() : null,
    };
    const nextMap = { ...taskStates, [taskKey]: nextItem };
    setTaskStates(nextMap);

    trackEvent('start_task_toggle', {
      event_category: 'engagement',
      task_key: taskKey,
      new_status: nextStatus,
      is_logged_in: Boolean(authUser),
    });

    if (!authUser) {
      saveLocalStartDraft(profile, nextMap);
      return;
    }

    setSaveState('saving');
    try {
      await upsertStartTaskState(authUser.id, taskKey, nextItem);
      setSaveState('saved');
    } catch (err) {
      console.error('Task toggle save error:', err);
      setSaveState('error');
    }
  };

  const handleSaveTaskDetail = async (taskKey, detailPatch) => {
    const prevItem = taskStates[taskKey] || { status: 'todo' };
    const nextItem = { ...prevItem, ...detailPatch };
    const nextMap = { ...taskStates, [taskKey]: nextItem };
    setTaskStates(nextMap);

    if (!authUser) {
      saveLocalStartDraft(profile, nextMap);
      return;
    }

    setSaveState('saving');
    try {
      await upsertStartTaskState(authUser.id, taskKey, nextItem);
      setSaveState('saved');
    } catch (err) {
      console.error('Task detail save error:', err);
      setSaveState('error');
    }
  };

  const handleExportIcs = () => {
    downloadStartIcs(profile, taskStates);
    trackEvent('start_ics_export', {
      event_category: 'engagement',
      election_type: profile.election_type,
      is_logged_in: Boolean(authUser),
    });
  };

  const handleSaveBeforeAuth = () => {
    saveLocalStartDraft(profile, taskStates);
  };

  const handleSyncCheckboxChange = async (checked) => {
    setSyncElectionDateChecked(checked);
    if (checked && authUser && profile.notice_date) {
      setSaveState('saving');
      try {
        await upsertStartProfile(authUser.id, profile, { syncUsersElectionDate: true });
        setUserRow((prev) => (prev ? { ...prev, election_date: profile.notice_date } : prev));
        setSaveState('saved');
      } catch {
        setSaveState('error');
      }
    }
  };

  const spec = getElectionType(profile.election_type);
  const subsidy = calculatePublicSubsidy({
    electionType: profile.election_type,
    posterBoardsCount: profile.poster_boards_count,
    carContractType: profile.car_contract_type,
  });

  const activeScheduleTasks = START_TASKS.filter((t) => taskStates[t.key]?.status !== 'not_applicable');
  const scheduleDoneCount = activeScheduleTasks.filter((t) => taskStates[t.key]?.status === 'done').length;
  const allDocItems = FILING_DOCUMENTS.flatMap((g) => g.items);
  const activeDocItems = allDocItems.filter((item) => taskStates[item.key]?.status !== 'not_applicable');
  const docsDoneCount = activeDocItems.filter((item) => taskStates[item.key]?.status === 'done').length;
  const totalCheckedAll = scheduleDoneCount + docsDoneCount;
  const totalActiveAll = activeScheduleTasks.length + activeDocItems.length;
  const isUnifiedDate = profile.notice_date === spec.unified2027Notice;
  const isOtherElection = OTHER_ELECTION_IDS.includes(profile.election_type);
  const primaryCtaTo = authUser ? '/admin' : '/auth?mode=register&from=start';

  return (
    <div className="ps-page">
      {/* 共通アプリ切替バー */}
      <StartHeader user={authUser ? userRow || { display_name: 'ログイン中' } : null} onBeforeRegister={handleSaveBeforeAuth} />

      <main>
        {/* ===== 1. ビジュアルスプリット・ヒーロー（PoliStep / PoliMoney 統一） ===== */}
        <section className="ps-hero-v2">
          <div className="ps-container ps-hero-v2-grid">
            <div className="ps-hero-v2-copy">
              <div className="ps-eyebrow-row">
                <span className="ps-pill">
                  <Sparkles size={13} /> 完全無料 · 試算はそのままOK（保存は無料登録）
                </span>
                {authUser && (
                  <span className="ps-pill emerald">
                    <CloudCheck size={14} />
                    {saveState === 'saving' ? '保存中...' : 'クラウド同期中'}
                  </span>
                )}
              </div>

              <h1 className="ps-hero-v2-title">
                はじめての立候補を、
                <br />
                <span className="ps-hero-accent">迷わず一歩ずつ</span>、
                <br />
                スマホで整理。
              </h1>
              <p className="ps-hero-v2-lead">
                選挙区分と告示日を選ぶだけで、供託金・公費負担上限・必須書類・逆算スケジュールが一目でわかります。
              </p>

              <div className="ps-hero-actions">
                <Link
                  to={primaryCtaTo}
                  className="ps-btn-lg ps-btn-primary-lg"
                  data-cta-location="start_hero_signup"
                  onClick={() => {
                    if (!authUser) {
                      handleSaveBeforeAuth();
                      trackEvent('start_save_cta_click', {
                        event_category: 'conversion',
                        checked_count: totalCheckedAll,
                        election_type: profile.election_type,
                        cta_location: 'start_hero_signup',
                      });
                    }
                  }}
                >
                  <span>{authUser ? 'マイページを開く' : '無料で進捗を保存する'}</span>
                  <ArrowRight size={18} />
                </Link>
                <a href="#start-nav-tool" className="ps-btn-lg ps-btn-outline-lg">
                  <Zap size={16} color="#5B4AE6" />
                  <span>まずは無料で試算する</span>
                </a>
              </div>

              <div className="ps-hero-sub-actions">
                <button
                  type="button"
                  onClick={() => setShowCalendarModal(true)}
                  className="ps-action-btn"
                  style={{ borderRadius: '9999px', padding: '0.48rem 0.9rem', fontSize: '0.78rem' }}
                >
                  <Calendar size={14} /> Googleカレンダーに登録
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="ps-action-btn"
                  style={{ borderRadius: '9999px', padding: '0.48rem 0.9rem', fontSize: '0.78rem' }}
                >
                  <Printer size={14} /> 印刷
                </button>
              </div>

              <div className="ps-hero-checks">
                <span><CheckCircle2 size={15} /> 全国8選挙区分に対応</span>
                <span><CheckCircle2 size={15} /> Googleカレンダー1タップ登録</span>
                <span><Lock size={14} /> 無料アカウントでスマホ・PC同期</span>
              </div>
            </div>

            <div className="ps-hero-visual-stage">
              <div className="ps-hero-photo-frame">
                <img
                  src="/start_roadmap.jpg"
                  alt="地方選挙の出馬準備ロードマップのイメージ"
                  className="ps-hero-photo"
                  fetchPriority="high"
                  decoding="async"
                />
                <div className="ps-hero-photo-shade" aria-hidden="true" />
              </div>

              {/* フローティングUIカード 1（右上）：公費補助上限 */}
              <div className="ps-float-card ps-float-top" aria-hidden="true">
                <div className="ps-float-icon sky">
                  <Coins size={16} />
                </div>
                <div>
                  <span className="ps-float-label">公費補助上限（目安）</span>
                  <strong>最大約{Math.round(subsidy.grandTotal / 10000)}万円</strong>
                </div>
              </div>

              {/* フローティングUIカード 2（左下）：立候補 必須4点セット */}
              <div className="ps-float-card ps-float-bottom" aria-hidden="true">
                <div className="ps-float-icon orange">
                  <FileCheck2 size={16} />
                </div>
                <div>
                  <span className="ps-float-label">立候補 必須4点セット</span>
                  <strong>{spec.shortLabel}・{spec.campaignDays}日間 ✓</strong>
                </div>
              </div>
            </div>
          </div>

          {syncBanner && (
            <div className="ps-container">
              <div className="ps-sync-banner">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <CheckCircle2 size={18} color="#059669" />
                  <span>{syncBanner.message}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Link
                    to={syncBanner.needsOnboarding ? '/onboarding' : '/admin'}
                    className="ps-action-btn primary"
                    style={{ padding: '0.4rem 0.85rem', fontSize: '0.78rem' }}
                  >
                    {syncBanner.needsOnboarding
                      ? '活動マップ目標も設定する →'
                      : 'マイページへ →'}
                  </Link>
                  <button
                    type="button"
                    onClick={() => setSyncBanner(null)}
                    style={{ background: 'none', border: 'none', color: '#065F46', cursor: 'pointer', fontWeight: 800, fontSize: '0.8rem' }}
                  >
                    閉じる
                  </button>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* ===== 2. 課題解決ポイント 3枚ストリップ（ダークネイビー帯） ===== */}
        <section className="ps-pain-strip" aria-label="PoliStartが選ばれる理由">
          <div className="ps-container ps-pain-grid">
            <div className="ps-pain-item">
              <div className="ps-pain-icon"><Coins size={20} /></div>
              <div>
                <strong>お金の不安を3秒で解消</strong>
                <span>供託金・公費負担上限・没収ラインを自動試算。</span>
              </div>
            </div>
            <div className="ps-pain-item">
              <div className="ps-pain-icon"><ListChecks size={20} /></div>
              <div>
                <strong>必須と任意が一目でわかる</strong>
                <span>法的必須／ほぼ必須／任意を色分け。不要項目は除外OK。</span>
              </div>
            </div>
            <div className="ps-pain-item">
              <div className="ps-pain-icon"><Calendar size={20} /></div>
              <div>
                <strong>Googleカレンダー＆無料保存</strong>
                <span>法定日を1タップ登録。無料アカウントでスマホ・PC同期。</span>
              </div>
            </div>
          </div>
        </section>

        {/* ===== 3. インタラクティブ iPhone デモ（3ステップ） ===== */}
        <section id="how-to-use" className="ps-section ps-section-warm">
          <div className="ps-container">
            <div className="ps-section-header">
              <span className="ps-eyebrow">STEP BY STEP · LIVE DEMO</span>
              <h2 className="ps-section-title">スマホ3ステップで、出馬準備の全体像がスッキリ。</h2>
              <p className="ps-section-desc">
                条件選択 → やることチェック＆試算 → カレンダー登録。実際の画面イメージをタップして体験できます。
              </p>
            </div>
            <StartFeatureShowcase />
          </div>
        </section>

        {/* ===== 4. 実践ツール本体：かんたん2タップ設定 ＋ 5ステップやることリスト ===== */}
        <section id="start-nav-tool" className="ps-section ps-section-tool">
          <div className="ps-container">
            <div className="ps-section-header">
              <span className="ps-eyebrow orange">試算はそのままOK（保存は無料登録）</span>
              <h2 className="ps-section-title">あなたの選挙に合わせた「やること＆お金」を作成</h2>
              <p className="ps-section-desc">
                2つ選ぶだけで供託金・公費負担・提出スケジュールを自動反映。気になる行をタップすると詳細ツールが開きます。
              </p>
            </div>

            {/* かんたん2タップ設定 ＋ 1行目安サマリー */}
            <div className="ps-setup-box" aria-label="かんたん条件設定">
              <div className="ps-step-question">
                <div className="ps-q-label">
                  <span className="ps-q-num">1</span>
                  <span>どの選挙にチャレンジしますか？</span>
                  <span className="ps-req-pill mini is-required">必須</span>
                </div>
                <div className="ps-choice-grid">
                  {PRIMARY_ELECTION_CHOICES.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      className={`ps-choice-card ${profile.election_type === c.id ? 'is-active' : ''}`}
                      onClick={() => handleProfileChange({ election_type: c.id })}
                    >
                      <span className="ps-choice-card__title">{c.title}</span>
                      <span className="ps-choice-card__sub">{c.sub}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="ps-step-question">
                <div className="ps-q-label">
                  <span className="ps-q-num">2</span>
                  <span>いつ頃を目標にしていますか？</span>
                  <span className="ps-req-pill mini is-required">必須</span>
                </div>
                <div className="ps-date-row">
                  <button
                    type="button"
                    className={`ps-unified-btn ${isUnifiedDate ? 'is-active' : ''}`}
                    onClick={handleApplyUnified2027}
                  >
                    <Sparkles size={15} />
                    <span>2027年 統一地方選（予定・自治体により対象外あり）</span>
                  </button>

                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
                    <label htmlFor="ps-notice-date" style={{ fontSize: '0.78rem', fontWeight: 800, color: '#475569', whiteSpace: 'nowrap' }}>
                      告示予定日：
                    </label>
                    <input
                      id="ps-notice-date"
                      type="date"
                      className="ps-input"
                      style={{ width: 'auto', padding: '0.52rem 0.7rem' }}
                      value={profile.notice_date || ''}
                      onChange={(e) => handleProfileChange({ notice_date: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              <div className="ps-advanced-toggle">
                <button
                  type="button"
                  className="ps-text-toggle-btn"
                  onClick={() => setShowAdvanced((v) => !v)}
                  aria-expanded={showAdvanced}
                >
                  <SlidersHorizontal size={14} />
                  <span className="ps-req-pill mini is-optional">任意</span>
                  <span>
                    {showAdvanced
                      ? 'くわしい設定をとじる'
                      : `政令市・知事・掲示場数などを調整する${isOtherElection ? `（選択中：${spec.shortLabel}）` : ''}`}
                  </span>
                  <ChevronDown
                    size={15}
                    style={{ transform: showAdvanced ? 'rotate(180deg)' : 'none', transition: 'transform 0.15s' }}
                  />
                </button>

                <span style={{ fontSize: '0.76rem', color: '#64748B', fontWeight: 700 }}>
                  選択中：<strong>{spec.label}</strong>（告示予定 {formatJapaneseDate(profile.notice_date)}）
                </span>
              </div>

              {showAdvanced && (
                <div className="ps-advanced-grid ps-slide-in">
                  <div className="ps-field">
                    <label htmlFor="ps-election-type">すべての選挙区分（8種）</label>
                    <select
                      id="ps-election-type"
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
                    <label htmlFor="ps-boards-count">ポスター掲示場数（目安）</label>
                    <input
                      id="ps-boards-count"
                      type="number"
                      min="0"
                      max="20000"
                      className="ps-input"
                      value={profile.poster_boards_count}
                      onChange={(e) => handleProfileChange({ poster_boards_count: Number(e.target.value) || 0 })}
                    />
                  </div>

                  <div className="ps-field">
                    <label htmlFor="ps-muni-name">自治体名メモ（任意）</label>
                    <input
                      id="ps-muni-name"
                      type="text"
                      className="ps-input"
                      placeholder="例：〇〇市 / △△町"
                      value={profile.municipality_name || ''}
                      onChange={(e) => handleProfileChange({ municipality_name: e.target.value })}
                    />
                  </div>

                  {authUser && (
                    <label
                      style={{
                        gridColumn: '1 / -1',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.45rem',
                        fontSize: '0.8rem',
                        fontWeight: 700,
                        color: '#3730A3',
                        cursor: 'pointer',
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={syncElectionDateChecked}
                        onChange={(e) => handleSyncCheckboxChange(e.target.checked)}
                      />
                      <span>PoliStep活動マップの目標日（現在：{userRow?.election_date || '未設定'}）もこの告示日に連動する</span>
                    </label>
                  )}
                </div>
              )}

              {/* 1行だけの「あなたの目安サマリー」＋ 供託金・公費負担30秒ガイド */}
              <div className="ps-summary-strip" aria-label="現在の選択条件の目安">
                <div className="ps-summary-top-row">
                  <div className="ps-summary-items">
                    <span>
                      供託金 <strong><AnimatedNumber value={spec.deposit / 10000} />万円</strong>
                    </span>
                    <span className="ps-summary-sep" aria-hidden="true">/</span>
                    <span>
                      公費補助上限 <strong className="sky">最大約<AnimatedNumber value={Math.round(subsidy.grandTotal / 10000)} />万円</strong>
                    </span>
                    <span className="ps-summary-sep" aria-hidden="true">/</span>
                    <span>
                      選挙期間 <strong>{spec.campaignDays}日間</strong>
                    </span>
                    <span className="ps-summary-sep" aria-hidden="true">/</span>
                    <span>
                      進捗 <strong className="emerald">{scheduleDoneCount} / {activeScheduleTasks.length}</strong>
                    </span>
                  </div>

                  <button
                    type="button"
                    className={`ps-basics-btn ${showMoneyBasics ? 'is-open' : ''}`}
                    onClick={() => setShowMoneyBasics((v) => !v)}
                    aria-expanded={showMoneyBasics}
                  >
                    <HelpCircle size={14} />
                    <span>{showMoneyBasics ? '基礎解説をとじる' : 'そもそも供託金・公費負担とは？（30秒でわかる）'}</span>
                    <ChevronDown size={14} className="ps-basics-chevron" />
                  </button>
                </div>

                <div className="ps-summary-hint">
                  ※STEP 2・STEP 3 の該当項目をタップすると、公費試算・返還ライン・必須4点セットが開きます
                </div>

                {showMoneyBasics && (
                  <div className="ps-basics-drawer ps-slide-in">
                    <div className="ps-basics-head">
                      <img
                        src="/start_money.jpg"
                        alt="供託金と公費負担のイラスト"
                        className="ps-basics-thumb"
                      />
                      <div>
                        <strong>「選挙ってお金がすごくかかる…」と思っていませんか？</strong>
                        <span>
                          実は、仕組みを知るだけで自己負担のイメージが大きく変わります。最初にこの2つだけ知っておくと安心です。
                        </span>
                      </div>
                    </div>
                    <div className="ps-basics-grid">
                      <div className="ps-basics-card sky">
                        <span className="ps-basics-tag sky">公費負担（選挙公営）とは？</span>
                        <p>
                          実は<strong>選挙カー・選挙ポスター・法定ビラ</strong>の費用は、上限額まで税金（自治体）から業者へ直接支払われます！知らずに全額自腹だと思い込んで諦める方が多い、挑戦者の一番の味方です。
                          <small>（※一定票以上の獲得・自治体条例の適用が条件。町村は任意導入）</small>
                        </p>
                        <a href="/guides/public-subsidy-election-car-poster-flyer-limits" className="ps-basics-link">
                          くわしく読む <ArrowRight size={13} />
                        </a>
                      </div>

                      <div className="ps-basics-card orange">
                        <span className="ps-basics-tag orange">供託金とは？</span>
                        <p>
                          立候補するときに法務局へ<strong>一時的に預けるお金</strong>です。一定の得票数（没収ライン）を超えれば<strong>選挙後に全額戻ってきます</strong>。
                          <small>（※没収ライン未満だと供託金は没収され、公費負担も自己負担になります）</small>
                        </p>
                        <a href="/guides/local-election-deposit-and-forfeiture-line-guide" className="ps-basics-link">
                          くわしく読む <ArrowRight size={13} />
                        </a>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* 1本道のやること5ステップ */}
            <div className="ps-section-heading">
              <div>
                <h2>3. やることリストを上から進めよう</h2>
                <p>最初はシンプル。気になる行をタップすると、計算機・書類チェック・詳しい解説が開きます</p>
              </div>
            </div>

            {loading ? (
              <div className="ps-card" style={{ textAlign: 'center', padding: '2.5rem', color: '#64748B', fontWeight: 700 }}>
                読み込み中...
              </div>
            ) : (
              <StartSchedulePanel
                profile={profile}
                taskStates={taskStates}
                onProfileChange={handleProfileChange}
                onToggleTask={handleToggleTask}
                onSaveTaskDetail={handleSaveTaskDetail}
                authUser={authUser}
                onSaveBeforeAuth={handleSaveBeforeAuth}
              />
            )}
          </div>
        </section>

        {/* ===== 5. ビジュアル ¥0 料金カード ===== */}
        <section id="pricing" className="ps-section ps-section-warm">
          <div className="ps-container">
            <div className="ps-section-header">
              <span className="ps-eyebrow">PRICING</span>
              <h2 className="ps-section-title">全機能、ずっと完全0円。</h2>
              <p className="ps-section-desc">
                はじめての挑戦で「調べるだけで疲れる」をなくすために、出馬手続きナビはすべて無料で開放しています。
              </p>
            </div>

            <div className="ps-pricing-card">
              <div className="ps-pricing-media">
                <img
                  src="/start_money.jpg"
                  alt="供託金と公費負担をわかりやすく整理するイメージ"
                  loading="lazy"
                  decoding="async"
                />
                <div className="ps-pricing-overlay">
                  <span className="ps-pricing-pill">● 2027 統一地方選 応援</span>
                  <div className="ps-pricing-caption">クレカ不要・保存は無料登録</div>
                </div>
              </div>

              <div className="ps-pricing-body">
                <div className="ps-pricing-head">
                  <div>
                    <h3>PoliStart フル機能</h3>
                    <p>出馬準備チェック・試算・カレンダー</p>
                  </div>
                  <div className="ps-pricing-amount">
                    ¥0<span>/ 月</span>
                  </div>
                </div>

                <div className="ps-pricing-chips">
                  <div className="ps-pricing-chip"><ListChecks size={15} color="#5B4AE6" /> 全24項目ロードマップ</div>
                  <div className="ps-pricing-chip"><Coins size={15} color="#EA580C" /> 公費・没収ライン試算</div>
                  <div className="ps-pricing-chip"><FileCheck2 size={15} color="#059669" /> 必須4点セット確認</div>
                  <div className="ps-pricing-chip"><Calendar size={15} color="#7C3AED" /> Googleカレンダー連携</div>
                </div>

                <Link
                  to={primaryCtaTo}
                  className="ps-btn-lg ps-btn-primary-lg ps-btn-block"
                  onClick={() => {
                    if (!authUser) handleSaveBeforeAuth();
                  }}
                >
                  {authUser ? 'マイページを開く' : '無料で進捗をクラウド保存'} <ArrowRight size={17} />
                </Link>
                <div className="ps-pricing-foot-note">
                  ※ チェックリストの閲覧・試算・カレンダー登録はアカウント登録なしでもそのままご利用いただけます。
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ===== 6. 連携ツール（写真付き3カード）＋ 統一・大型 PoliSide バナー ===== */}
        <section className="ps-section ps-section-white">
          <div className="ps-container">
            <div className="ps-section-header">
              <span className="ps-eyebrow">ECOSYSTEM · 1 ACCOUNT</span>
              <h2 className="ps-section-title">同じ無料アカウントで、準備・活動・収支までひとつに。</h2>
              <p className="ps-section-desc">
                出馬手続きが終わったら、日々の駅頭・ポスター貼り・領収書整理までそのまま同じアカウントで連携できます。{' '}
                <a
                  href={buildPoliStepUtmUrl('https://poliside.net/services', 'start_eco_all_services', 'polistart')}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ color: '#EA580C', fontWeight: 800, textDecoration: 'none', whiteSpace: 'nowrap' }}
                >
                  全5サービス一覧を見る ↗
                </a>
              </p>
            </div>

            <div className="ps-eco-grid">
              <a
                href={buildPoliStepUtmUrl('https://poliside.net/services#polistep', 'start_eco_polistep', 'polistart')}
                target="_blank"
                rel="noopener noreferrer"
                className="ps-eco-card"
              >
                <div className="ps-eco-thumb">
                  <img src="/auth_visual_modern.jpg" alt="PoliStep 政治活動マップ" loading="lazy" decoding="async" />
                  <span className="ps-eco-badge sky">完全0円 · 活動マップ</span>
                </div>
                <div className="ps-eco-body">
                  <h3><MapPin size={16} color="#0284C7" /> PoliStep</h3>
                  <p>地域訪問・駅頭・対話ログをスマホ地図に記録＆30秒SNS日報生成。</p>
                  <span className="ps-eco-link sky">PoliStepの詳細を見る →</span>
                </div>
              </a>

              <a
                href={buildPoliStepUtmUrl('https://poliside.net/services#polireport', 'start_eco_polireport', 'polistart')}
                target="_blank"
                rel="noopener noreferrer"
                className="ps-eco-card"
              >
                <div className="ps-eco-thumb">
                  <img src="/money_hero_visual.jpg" alt="PoliReport 政治資金収支報告書サポート" loading="lazy" decoding="async" />
                  <span className="ps-eco-badge emerald">3ヶ月無料 · 収支報告書</span>
                </div>
                <div className="ps-eco-body">
                  <h3><ReceiptText size={16} color="#109B6B" /> PoliReport</h3>
                  <p>レシート撮影で法定13費目へAI自動仕分け（月10枚無料）＆総務省様式CSV出力。</p>
                  <span className="ps-eco-link emerald">PoliReportの詳細を見る →</span>
                </div>
              </a>

              <a
                href={buildPoliStepUtmUrl('https://poliside.net/services#polidash', 'start_eco_polidash', 'polistart')}
                target="_blank"
                rel="noopener noreferrer"
                className="ps-eco-card"
              >
                <div className="ps-eco-thumb">
                  <img src="/ecosystem_polidash.jpg" alt="PoliDash ポスター管理" loading="lazy" decoding="async" />
                  <span className="ps-eco-badge orange">CP中0円 · ポスター管理</span>
                </div>
                <div className="ps-eco-body">
                  <h3><Pin size={16} color="#EA580C" /> PoliDash</h3>
                  <p>掲示板の一括地図化・AI最短ルート生成・スタッフ共有で初日完了。</p>
                  <span className="ps-eco-link orange">PoliDashの詳細を見る →</span>
                </div>
              </a>
            </div>

            {/* 統一・大型 PoliSide 伴走サポート誘導（ページ内1箇所に集約） */}
            <section className="ps-poliside-banner" aria-label="PoliSide 伴走サポート・候補者HP制作">
              <div className="ps-poliside-banner__media">
                <img
                  src="/ecosystem_poliside.jpg"
                  alt="PoliSide 伴走サポート・候補者HP制作のイメージ"
                  loading="lazy"
                  decoding="async"
                />
              </div>

              <div className="ps-poliside-banner__content">
                <div className="ps-poliside-banner__badge">
                  <MessageCircle size={14} />
                  <span>PoliSide（ポリサイド）伴走サポート・候補者HP制作</span>
                </div>
                <h2 className="ps-poliside-banner__title">
                  「やることが多すぎて不安…」と感じたら、プロと壁打ちしませんか？
                </h2>
                <p className="ps-poliside-banner__lead">
                  手続きの進め方、チラシや選挙公報の言葉選び、候補者ホームページ制作まで、無所属新人・若手挑戦者に特化して伴走します。
                </p>
                <ul className="ps-poliside-banner__list">
                  <li>
                    <CheckCircle2 size={16} />
                    <span>初回60分 無料LINE相談（疑問の整理・壁打ちだけでもOK）</span>
                  </li>
                  <li>
                    <CheckCircle2 size={16} />
                    <span>候補者HP保守＆月1回60分相談（月額5,500円税込・税抜5,000円・先着で初期制作0円モニター※）</span>
                  </li>
                  <li>
                    <CheckCircle2 size={16} />
                    <span><strong>PoliDash 1選挙パス・PoliReportスタンダードプランの有料機能もすべて込み</strong>（追加料金なし）</span>
                  </li>
                </ul>
                <p className="ps-poliside-banner__note">
                  ※初期HP制作費0円モニターは先着枠・継続サポート等の適用条件があります。詳細はPoliSide公式サイトをご確認ください。
                </p>
              </div>

              <div className="ps-poliside-banner__actions">
                <a
                  href={buildPoliStepUtmUrl('https://poliside.net/services#poliside', 'start_poliside_banner', 'polistart')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ps-poliside-primary-btn"
                  onClick={() =>
                    trackEvent('start_poliside_cta_click', {
                      event_category: 'conversion',
                      cta_location: 'start_poliside_banner',
                      election_type: profile.election_type,
                    })
                  }
                >
                  <span>PoliSideの詳細・無料相談を見る ↗</span>
                </a>
                <a
                  href="https://lin.ee/en5smI7"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ps-poliside-line-btn"
                  onClick={() =>
                    trackEvent('start_poliside_cta_click', {
                      event_category: 'conversion',
                      cta_location: 'start_poliside_banner_line',
                      election_type: profile.election_type,
                    })
                  }
                >
                  <MessageCircle size={16} />
                  <span>公式LINEで60分無料相談 ↗</span>
                </a>
              </div>
            </section>
          </div>
        </section>

        {/* ===== 7. 深い階層：全8区分比較表 ＆ よくある質問 ===== */}
        <section id="faq" className="ps-section ps-section-warm">
          <div className="ps-container">
            <div className="ps-section-header">
              <span className="ps-eyebrow">FAQ &amp; COMPARISON</span>
              <h2 className="ps-section-title">よくある質問・全8区分比較</h2>
            </div>

            <div style={{ maxWidth: '880px', margin: '0 auto' }}>
              <details className="ps-accordion">
                <summary>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                    <Table2 size={17} color="#5B4AE6" />
                    <span>地方選挙 全8区分の供託金・期間・上限を比較する</span>
                  </span>
                  <ChevronDown size={17} color="#64748B" />
                </summary>
                <div className="ps-accordion__body" style={{ overflowX: 'auto', paddingTop: '0.75rem' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.82rem' }}>
                    <thead>
                      <tr style={{ background: '#F1F5F9', textAlign: 'left' }}>
                        <th style={{ padding: '0.55rem 0.65rem', borderBottom: '1px solid #E2E8F0' }}>選挙区分</th>
                        <th style={{ padding: '0.55rem 0.65rem', borderBottom: '1px solid #E2E8F0' }}>供託金</th>
                        <th style={{ padding: '0.55rem 0.65rem', borderBottom: '1px solid #E2E8F0' }}>期間</th>
                        <th style={{ padding: '0.55rem 0.65rem', borderBottom: '1px solid #E2E8F0' }}>ハガキ</th>
                        <th style={{ padding: '0.55rem 0.65rem', borderBottom: '1px solid #E2E8F0' }}>ビラ</th>
                        <th style={{ padding: '0.55rem 0.65rem', borderBottom: '1px solid #E2E8F0' }}>2027統一選（予定）</th>
                      </tr>
                    </thead>
                    <tbody>
                      {ELECTION_TYPES.map((t) => (
                        <tr
                          key={t.id}
                          style={{
                            background: t.id === profile.election_type ? '#F5F3FF' : '#FFFFFF',
                            fontWeight: t.id === profile.election_type ? 800 : 500,
                          }}
                        >
                          <td style={{ padding: '0.55rem 0.65rem', borderBottom: '1px solid #E2E8F0' }}>{t.label}</td>
                          <td style={{ padding: '0.55rem 0.65rem', borderBottom: '1px solid #E2E8F0' }}>{(t.deposit / 10000).toLocaleString()}万円</td>
                          <td style={{ padding: '0.55rem 0.65rem', borderBottom: '1px solid #E2E8F0' }}>{t.campaignDays}日</td>
                          <td style={{ padding: '0.55rem 0.65rem', borderBottom: '1px solid #E2E8F0' }}>{t.postcardLimit.toLocaleString()}枚</td>
                          <td style={{ padding: '0.55rem 0.65rem', borderBottom: '1px solid #E2E8F0' }}>{t.flyerLimit.toLocaleString()}枚</td>
                          <td style={{ padding: '0.55rem 0.65rem', borderBottom: '1px solid #E2E8F0', whiteSpace: 'nowrap' }}>{t.unified2027Half}（{t.unified2027Notice.slice(5)}）</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </details>

              <details className="ps-accordion">
                <summary>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                    <HelpCircle size={17} color="#5B4AE6" />
                    <span>はじめての方のよくある質問（全{START_FAQS.length}問）</span>
                  </span>
                  <ChevronDown size={17} color="#64748B" />
                </summary>
                <div className="ps-accordion__body" style={{ paddingTop: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {START_FAQS.map((item, idx) => (
                    <div key={idx} style={{ background: '#F8FAFC', borderRadius: '10px', padding: '0.8rem 0.95rem' }}>
                      <div style={{ fontWeight: 800, fontSize: '0.86rem', color: '#0F172A', marginBottom: '0.25rem' }}>
                        Q. {item.q}
                      </div>
                      <p style={{ margin: 0, fontSize: '0.82rem', color: '#475569', lineHeight: 1.65 }}>
                        {item.a}
                      </p>
                    </div>
                  ))}
                </div>
              </details>
            </div>
          </div>
        </section>

        {/* ===== 8. クロージング CTA バンド ===== */}
        <section className="ps-final-cta">
          <div className="ps-container ps-final-cta-inner">
            <span className="ps-final-badge">
              <ShieldCheck size={14} /> 試算はそのまま・無料アカウントで進捗をクラウド保存
            </span>
            <h2>
              出馬手続きの迷いをなくして、
              <br />
              地域に向き合う時間をつくろう。
            </h2>
            <p>
              まずは自分の選挙区分を選ぶところから。30秒で供託金・公費負担・やることリストが手元に揃います。
            </p>
            <div className="ps-final-actions">
              <Link
                to={primaryCtaTo}
                className="ps-btn-lg ps-btn-white"
                onClick={() => {
                  if (!authUser) handleSaveBeforeAuth();
                }}
              >
                {authUser ? 'マイページを開く' : '無料で進捗を保存する'} <ArrowRight size={18} />
              </Link>
              <a href="#start-nav-tool" className="ps-btn-lg ps-btn-ghost-white">
                <Rocket size={16} /> やることリストに戻る
              </a>
            </div>
          </div>
        </section>

        {/* 免責事項バンド */}
        <div className="ps-disclaimer-band">
          <div className="ps-container">
            <div className="ps-disclaimer" style={{ marginTop: 0 }}>
              <strong>【ご注意】</strong>
              金額や時期の目安は令和7年6月公職選挙法施行令改正基準・2026年1月施行規格にもとづく一般的な参考です。説明会・事前審査の日程、戸籍の有効期限、公費負担の有無（特に町村は任意導入）や上限単価は<strong>各自治体により異なります</strong>。実際の手続きは必ず管轄の選挙管理委員会が配布する最新の手引きをご確認ください。
            </div>
          </div>
        </div>
      </main>

      {/* PoliStart 独自フッター */}
      <StartFooter />

      {/* 未ログイン時に常時表示されるスリム保存バー（閉じるボタン付き） */}
      {!authUser && !loading && (
        <StartSaveBar
          checkedCount={totalCheckedAll}
          totalCount={totalActiveAll}
          electionType={profile.election_type}
          onSaveBeforeAuth={handleSaveBeforeAuth}
        />
      )}

      {/* Googleカレンダー1タップ登録モーダル（.icsは折りたたみで併用） */}
      <StartCalendarModal
        isOpen={showCalendarModal}
        onClose={() => setShowCalendarModal(false)}
        profile={profile}
        onExportIcs={handleExportIcs}
        isLoggedIn={Boolean(authUser)}
      />
    </div>
  );
}
