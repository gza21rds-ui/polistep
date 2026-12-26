import React, { useState } from 'react';
import {
  Check,
  Calendar,
  BookOpen,
  ExternalLink,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Rocket,
  CheckCircle2,
  Filter,
  Calculator,
  FileCheck2,
  Info,
  CloudUpload,
  CloudCheck,
  MinusCircle,
  RotateCcw,
  HeartHandshake,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  START_PHASES,
  START_TASKS,
  computeTaskDueDate,
  formatFuzzyScheduleLabel,
  formatShortJapaneseDate,
} from '../../data/startMasterData';
import { buildPoliStepUtmUrl, trackEvent } from '../../lib/analytics';
import { buildGoogleCalendarUrl } from '../../lib/startStorage';
import { StepPhaseBadge } from './StartIllustrations';
import StartTaskInlineTool, { getTaskInlineToolMeta } from './StartTaskInlineTools';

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

export default function StartSchedulePanel({
  profile,
  taskStates,
  onProfileChange,
  onToggleTask,
  onSaveTaskDetail,
  authUser,
  onSaveBeforeAuth,
}) {
  const [activePhaseId, setActivePhaseId] = useState(1);
  const [onlyRequired, setOnlyRequired] = useState(false);
  const [expandedKey, setExpandedKey] = useState(null);
  const [draftDates, setDraftDates] = useState({});
  const [draftMemos, setDraftMemos] = useState({});

  const activePhase = START_PHASES.find((p) => p.id === activePhaseId) || START_PHASES[0];
  const allPhaseTasks = START_TASKS.filter((t) => t.phase === activePhase.id);
  const activePhaseTasks = allPhaseTasks.filter((t) => taskStates[t.key]?.status !== 'not_applicable');
  const skippedPhaseTasks = allPhaseTasks.filter((t) => taskStates[t.key]?.status === 'not_applicable');

  const legalReqCount = activePhaseTasks.filter((t) => getRequirementMeta(t).type === 'required').length;
  const recCount = activePhaseTasks.filter((t) => getRequirementMeta(t).type === 'recommended').length;
  const optCount = activePhaseTasks.length - legalReqCount - recCount;
  const visibleTasks = onlyRequired
    ? activePhaseTasks.filter((t) => getRequirementMeta(t).type === 'required')
    : activePhaseTasks;

  const phaseDoneCount = activePhaseTasks.filter((t) => taskStates[t.key]?.status === 'done').length;
  const isPhaseAllDone = phaseDoneCount === activePhaseTasks.length && activePhaseTasks.length > 0;
  const totalActiveTasks = START_TASKS.filter((t) => taskStates[t.key]?.status !== 'not_applicable');
  const totalDoneCount = totalActiveTasks.filter((t) => taskStates[t.key]?.status === 'done').length;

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

  const handleSaveDetail = (taskKey) => {
    onSaveTaskDetail(taskKey, {
      custom_due_date: draftDates[taskKey] || '',
      memo: (draftMemos[taskKey] || '').trim(),
    });
  };

  const handleSkipTask = (taskKey) => {
    if (expandedKey === taskKey) setExpandedKey(null);
    onToggleTask(taskKey, 'not_applicable');
  };

  const renderSupportAction = (linkDef, isPrimary) => {
    if (!linkDef) return null;
    const cls = isPrimary ? 'ps-action-btn primary' : 'ps-action-btn';
    if (linkDef.external) {
      return (
        <a
          href={buildPoliStepUtmUrl(linkDef.href, `start_support_step${activePhase.id}`, 'polistart')}
          target="_blank"
          rel="noopener noreferrer"
          className={cls}
          style={{ fontSize: '0.78rem', padding: '0.46rem 0.85rem' }}
        >
          {linkDef.label}
        </a>
      );
    }
    if (linkDef.isAnchor) {
      return (
        <a
          href={linkDef.href}
          className={cls}
          style={{ fontSize: '0.78rem', padding: '0.46rem 0.85rem' }}
        >
          {linkDef.label}
        </a>
      );
    }
    const targetTo = authUser && linkDef.loggedInHref ? linkDef.loggedInHref : linkDef.href;
    return (
      <Link
        to={targetTo}
        className={cls}
        style={{ fontSize: '0.78rem', padding: '0.46rem 0.85rem' }}
        onClick={() => {
          if (!authUser && onSaveBeforeAuth) onSaveBeforeAuth();
        }}
      >
        {linkDef.label}
      </Link>
    );
  };

  return (
    <div className="ps-stepper-wrap ps-slide-in">
      {/* 横並び5ステップバー（not_applicable を分母から除外） */}
      <div className="ps-stepper-bar" role="tablist" aria-label="出馬準備の5ステップ">
        {START_PHASES.map((phase) => {
          const phaseAll = START_TASKS.filter((t) => t.phase === phase.id && taskStates[t.key]?.status !== 'not_applicable');
          const doneInPhase = phaseAll.filter((t) => taskStates[t.key]?.status === 'done').length;
          const complete = doneInPhase === phaseAll.length && phaseAll.length > 0;
          const active = phase.id === activePhaseId;

          return (
            <button
              key={phase.id}
              type="button"
              role="tab"
              aria-selected={active}
              className={`ps-step-pill ${active ? 'is-active' : ''} ${complete ? 'is-complete' : ''}`}
              onClick={() => {
                setActivePhaseId(phase.id);
                setExpandedKey(null);
                setOnlyRequired(false);
              }}
            >
              <div className="ps-step-pill__top">
                <span>{phase.badge}</span>
                <span>{complete ? '✓ 完了' : `${doneInPhase}/${phaseAll.length}`}</span>
              </div>
              <div className="ps-step-pill__name">{phase.shortTitle}</div>
              <div className="ps-step-pill__time">{phase.subtitle}</div>
            </button>
          );
        })}
      </div>

      {/* 選択中ステップのバナー＋法的必須フィルタ */}
      <div
        key={activePhase.id}
        className="ps-phase-intro ps-slide-in"
        style={{ background: activePhase.bg, border: `1px solid ${activePhase.color}30` }}
      >
        <StepPhaseBadge phaseId={activePhase.id} />
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.2rem' }}>
            <span style={{ fontSize: '0.73rem', fontWeight: 900, color: activePhase.color }}>
              {activePhase.badge}・{activePhase.subtitle}（
              法的必須 {legalReqCount} / ほぼ必須 {recCount} / 任意 {optCount}）
            </span>

            {legalReqCount > 0 && legalReqCount < activePhaseTasks.length && (
              <button
                type="button"
                className={`ps-req-filter-btn ${onlyRequired ? 'is-active' : ''}`}
                onClick={() => setOnlyRequired((v) => !v)}
              >
                <Filter size={12} />
                <span>{onlyRequired ? '法的必須のみ表示中（すべて表示）' : '法的必須だけ表示'}</span>
              </button>
            )}
          </div>
          <h3 className="ps-phase-intro__title">{activePhase.title}</h3>
          <p className="ps-phase-intro__lead">{activePhase.beginnerLead}</p>
        </div>
      </div>

      {/* 3段階バッジ凡例＋日程目安の注記 */}
      <div className="ps-req-legend">
        <span>
          <span className="ps-req-pill mini is-required">法的必須</span> 法律でかならず必要
        </span>
        <span>
          <span className="ps-req-pill mini is-recommended">ほぼ必須</span> 実務上やっておくと安全
        </span>
        <span>
          <span className="ps-req-pill mini is-optional">任意</span> やらない（対象外）にできます
        </span>
      </div>
      <div className="ps-approx-note">
        ※「ごろ目安」の日程は一般的な参考です。説明会や事前審査の日程は<strong>自治体ごとに必ず異なります</strong>。各行をタップすると詳細解説・計算ツール・書類チェックが開きます。
      </div>

      {/* このステップのやること一覧 */}
      <div className="ps-task-list">
        {visibleTasks.map((task) => {
          const state = taskStates[task.key] || {};
          const isDone = state.status === 'done';
          const isOpen = expandedKey === task.key;
          const autoDue = computeTaskDueDate(
            task,
            profile.notice_date,
            profile.voting_date,
            profile.election_type
          );
          const isCustom = Boolean(state.custom_due_date);
          const displaySchedule = isCustom
            ? `確定 ${formatShortJapaneseDate(state.custom_due_date)}`
            : formatFuzzyScheduleLabel(
                task,
                profile.notice_date,
                profile.voting_date,
                profile.election_type
              );
          const dueClass = isCustom ? 'custom' : task.isFixedLegalDate ? 'legal' : 'approx';
          const reqMeta = getRequirementMeta(task);
          const toolMeta = getTaskInlineToolMeta(task.key);
          const isOptionalTask = reqMeta.type === 'optional';
          const calDateYmd = state.custom_due_date || (task.isFixedLegalDate ? autoDue : '');
          const gcalUrl = calDateYmd
            ? buildGoogleCalendarUrl({
                title: `${profile.municipality_name ? `【${profile.municipality_name}】` : ''}[PoliStart] ${task.title}`,
                startYmd: calDateYmd,
                details: [
                  task.description,
                  state.memo ? `メモ: ${state.memo}` : '',
                  '詳細・進捗管理: https://polistep.jp/start',
                ]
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
                  onClick={() => onToggleTask(task.key, isDone ? 'todo' : 'done')}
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
                    <span className={`ps-req-pill ${reqMeta.pillClass}`}>
                      {reqMeta.label}
                    </span>
                    <div>
                      <div className="ps-task-title">{task.title}</div>
                      {state.memo && !isOpen && (
                        <div style={{ fontSize: '0.73rem', color: '#0369A1', fontWeight: 700, marginTop: '0.15rem' }}>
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

                {isOptionalTask && (
                  <button
                    type="button"
                    className="ps-skip-btn"
                    onClick={() => handleSkipTask(task.key)}
                    aria-label={`${task.title}をやらない（対象外にする）`}
                    title="この任意項目をやらない（リストから外す）"
                  >
                    <MinusCircle size={12} />
                    <span>やらない</span>
                  </button>
                )}
              </div>

              {/* 深い階層：タップしたときだけ詳細解説＋インラインサポートツール＋メモを展開 */}
              {isOpen && (
                <div className="ps-task-detail">
                  <p className="ps-task-desc">{task.description}</p>

                  <StartTaskInlineTool
                    taskKey={task.key}
                    profile={profile}
                    taskStates={taskStates}
                    onProfileChange={onProfileChange}
                    onToggleTask={onToggleTask}
                  />

                  <div className="ps-task-meta" style={{ marginTop: '0.7rem' }}>
                    <span className="ps-meta-tag">時期の目安：{task.deadlineLabel}</span>

                    {task.guideHref && (
                      <a href={task.guideHref} className="ps-meta-tag guide">
                        <BookOpen size={12} /> {task.guideLabel} →
                      </a>
                    )}

                    {task.suiteBadge && (
                      task.suiteBadge.comingSoon ? (
                        <span className="ps-meta-tag suite">
                          <Sparkles size={12} /> {task.suiteBadge.label}
                        </span>
                      ) : task.suiteBadge.external ? (
                        <a
                          href={buildPoliStepUtmUrl(task.suiteBadge.href, `start_task_${task.key}`, 'polistart')}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="ps-meta-tag suite"
                        >
                          <Rocket size={12} /> {task.suiteBadge.label}
                        </a>
                      ) : (
                        <Link to={task.suiteBadge.href} className="ps-meta-tag suite">
                          <Rocket size={12} /> {task.suiteBadge.label}
                        </Link>
                      )
                    )}

                    {task.externalLink && (
                      <a
                        href={buildPoliStepUtmUrl(task.externalLink.href, `start_task_${task.key}`, 'polistart')}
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
                      <label htmlFor={`due-${task.key}`}>選管確定日・目標日（任意）</label>
                      <input
                        id={`due-${task.key}`}
                        type="date"
                        className="ps-input"
                        style={{ padding: '0.45rem 0.6rem', fontSize: '0.82rem' }}
                        value={draftDates[task.key] ?? ''}
                        onChange={(e) => setDraftDates((prev) => ({ ...prev, [task.key]: e.target.value }))}
                      />
                    </div>
                    <div className="ps-field">
                      <label htmlFor={`memo-${task.key}`}>メモ（場所・持ち物など・任意）</label>
                      <input
                        id={`memo-${task.key}`}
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
                      onClick={() => handleSaveDetail(task.key)}
                    >
                      メモ保存
                    </button>
                  </div>

                  {gcalUrl && (
                    <div className="ps-task-gcal-row">
                      <a
                        href={gcalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ps-gcal-btn is-compact"
                        onClick={() =>
                          trackEvent('start_gcal_click', {
                            event_category: 'engagement',
                            event_type: `task_${task.key}`,
                            election_type: profile.election_type,
                            is_logged_in: Boolean(authUser),
                          })
                        }
                      >
                        <Calendar size={13} />
                        <span>この予定をGoogleカレンダーに追加 ↗</span>
                      </a>
                    </div>
                  )}

                  {!authUser && (
                    <div style={{ marginTop: '0.55rem', display: 'flex', justifyContent: 'flex-end' }}>
                      <Link
                        to="/auth?mode=register&from=start"
                        onClick={() => {
                          if (onSaveBeforeAuth) onSaveBeforeAuth();
                          trackEvent('start_save_cta_click', {
                            event_category: 'conversion',
                            checked_count: totalDoneCount,
                            election_type: profile.election_type,
                            cta_location: `start_task_detail_${task.key}`,
                          });
                        }}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.3rem',
                          fontSize: '0.76rem',
                          fontWeight: 800,
                          color: '#0284C7',
                          textDecoration: 'none',
                        }}
                      >
                        <CloudUpload size={13} />
                        <span>この進捗・メモを無料でクラウド保存する →</span>
                      </Link>
                    </div>
                  )}
                </div>
              )}
            </article>
          );
        })}
      </div>

      {/* やらない（対象外）にした任意項目の折りたたみ復元エリア */}
      {skippedPhaseTasks.length > 0 && (
        <details className="ps-skipped-box">
          <summary>
            <span>やらない（対象外）にした任意項目（{skippedPhaseTasks.length}件）を表示・戻す</span>
            <ChevronDown size={16} color="#64748B" />
          </summary>
          <div className="ps-skipped-list">
            {skippedPhaseTasks.map((task) => (
              <div key={task.key} className="ps-skipped-item">
                <span>{task.title}</span>
                <button
                  type="button"
                  className="ps-restore-btn"
                  onClick={() => onToggleTask(task.key, 'todo')}
                >
                  <RotateCcw size={12} /> 元に戻す
                </button>
              </div>
            ))}
          </div>
        </details>
      )}

      {isPhaseAllDone && (
        <div
          className="ps-slide-in"
          style={{
            marginTop: '1rem',
            padding: '0.85rem 1rem',
            borderRadius: '14px',
            background: '#ECFDF5',
            border: '1.5px solid #6EE7B7',
            color: '#065F46',
            display: 'flex',
            alignItems: 'center',
            gap: '0.55rem',
            fontSize: '0.88rem',
            fontWeight: 800,
          }}
        >
          <CheckCircle2 size={18} color="#059669" />
          <span>
            {activePhase.badge} をすべて完了しました！
            {activePhaseId < START_PHASES.length ? 'このまま次のステップへ進みましょう。' : 'すべての出馬手続きチェックが完了です！'}
          </span>
        </div>
      )}

      {/* ステップ別：絶望させない PoliStep / PoliDash / PoliSide 安心サポートカード */}
      {activePhase.supportBox && (
        <div className="ps-step-support-card">
          <div className="ps-step-support-card__body">
            <div className="ps-step-support-card__badge">
              <HeartHandshake size={13} />
              <span>{activePhase.supportBox.badge}</span>
            </div>
            <strong className="ps-step-support-card__title">{activePhase.supportBox.title}</strong>
            <p className="ps-step-support-card__text">{activePhase.supportBox.text}</p>
          </div>
          <div className="ps-step-support-card__actions">
            {renderSupportAction(activePhase.supportBox.primaryLink, true)}
            {renderSupportAction(activePhase.supportBox.secondaryLink, false)}
          </div>
        </div>
      )}

      {/* ステップ末尾ナビゲーション（保存導線も配置） */}
      <div className="ps-step-footer-nav">
        <button
          type="button"
          className="ps-action-btn"
          disabled={activePhaseId <= 1}
          style={{ opacity: activePhaseId <= 1 ? 0.45 : 1 }}
          onClick={() => {
            setActivePhaseId((prev) => Math.max(1, prev - 1));
            setExpandedKey(null);
            setOnlyRequired(false);
          }}
        >
          <ChevronLeft size={15} /> 前のステップ
        </button>

        {authUser ? (
          <span className="ps-pill emerald" style={{ fontSize: '0.76rem' }}>
            <CloudCheck size={14} /> 自動保存中
          </span>
        ) : (
          <Link
            to="/auth?mode=register&from=start"
            className="ps-action-btn"
            style={{ borderColor: '#0284C7', color: '#0284C7', background: '#F0F9FF' }}
            onClick={() => {
              if (onSaveBeforeAuth) onSaveBeforeAuth();
              trackEvent('start_save_cta_click', {
                event_category: 'conversion',
                checked_count: totalDoneCount,
                election_type: profile.election_type,
                cta_location: 'start_step_footer',
              });
            }}
          >
            <CloudUpload size={14} /> 進捗を無料保存
          </Link>
        )}

        {activePhaseId < START_PHASES.length ? (
          <button
            type="button"
            className="ps-action-btn primary"
            onClick={() => {
              setActivePhaseId((prev) => Math.min(START_PHASES.length, prev + 1));
              setExpandedKey(null);
              setOnlyRequired(false);
            }}
          >
            次の STEP {activePhaseId + 1} へ <ChevronRight size={15} />
          </button>
        ) : (
          <span className="ps-pill emerald">最終ステップ</span>
        )}
      </div>
    </div>
  );
}
