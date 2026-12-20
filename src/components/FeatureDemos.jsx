import React, { useState, useEffect, useRef } from 'react';
import {
  Check,
  Sparkles,
  Share2,
  Users,
  Flame,
  Image as ImageIcon,
  Navigation,
  Building2,
  MessageCircle,
  Mail,
  Megaphone,
  RotateCcw,
  Target,
  Calendar,
  Briefcase,
  Sun,
  Plus,
  Minus,
  FileText,
  Send,
} from 'lucide-react';

/* ==========================================================================
   共通アニメーションフック：滑らかな数値補間 & タイピング演出
   ========================================================================== */
function useAnimatedNumber(target, duration = 480) {
  const [display, setDisplay] = useState(target);
  const fromRef = useRef(target);

  useEffect(() => {
    const startVal = fromRef.current;
    if (startVal === target) return;
    let rafId;
    const startTime = performance.now();

    const tick = (now) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const current = Math.round(startVal + (target - startVal) * eased);
      setDisplay(current);
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        fromRef.current = target;
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      fromRef.current = target;
    };
  }, [target, duration]);

  return display;
}

function useTypewriter(fullText, active, charDelay = 62) {
  const [shown, setShown] = useState('');

  useEffect(() => {
    if (!active) {
      setShown('');
      return;
    }
    let idx = 0;
    setShown('');
    const timer = setInterval(() => {
      idx += 1;
      setShown(fullText.slice(0, idx));
      if (idx >= fullText.length) {
        clearInterval(timer);
      }
    }, charDelay);
    return () => clearInterval(timer);
  }, [fullText, active, charDelay]);

  return shown;
}

/* ==========================================================================
   活動カテゴリ定義（日々の政治活動：駅頭・個別訪問/対話・留守投函・マンション）
   ========================================================================== */
const ACTIVITY_TYPES = [
  { id: 'station', label: '駅頭・ビラ', sub: '演説・枚数', color: '#0284C7', bg: '#F0F9FF' },
  { id: 'talked', label: '訪問・対話', sub: '声・メモ', color: '#EA580C', bg: '#FFF7ED' },
  { id: 'absent', label: '留守・投函', sub: 'ポスティング', color: '#2563EB', bg: '#EFF6FF' },
  { id: 'apartment', label: 'マンション', sub: '戸数まとめ', color: '#4F46E5', bg: '#EEF2FF' },
];

function getActivityIcon(id, size = 12) {
  if (id === 'station') return <Megaphone size={size} strokeWidth={2.5} />;
  if (id === 'talked') return <MessageCircle size={size} strokeWidth={2.5} />;
  if (id === 'absent') return <Mail size={size} strokeWidth={2.5} />;
  return <Building2 size={size} strokeWidth={2.5} />;
}

/* ==========================================================================
   共通：高精細・立体デフォルメ街並みSVGマップ（川・公園・立体建物・幹線道路・駅前）
   ========================================================================== */
function DeformedVectorMap({ showZones = false, showRoute = true }) {
  return (
    <svg
      className="rich-vector-map"
      viewBox="0 0 420 380"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="pdRiverGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#BAE6FD" />
          <stop offset="50%" stopColor="#7DD3FC" />
          <stop offset="100%" stopColor="#BAE6FD" />
        </linearGradient>
        <linearGradient id="pdParkGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#DCFCE7" />
          <stop offset="100%" stopColor="#BBF7D0" />
        </linearGradient>
        <radialGradient id="pdGpsBeam" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#0EA5E9" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#0EA5E9" stopOpacity="0" />
        </radialGradient>
        <filter id="pdBldgShadow" x="-10%" y="-10%" width="130%" height="130%">
          <feDropShadow dx="0" dy="2" stdDeviation="1.5" floodColor="#64748B" floodOpacity="0.14" />
        </filter>
      </defs>

      <rect width="420" height="380" fill="#F1F5F9" />

      {/* 公園エリア */}
      <rect x="18" y="34" width="108" height="76" rx="14" fill="url(#pdParkGrad)" />
      <circle cx="42" cy="58" r="11" fill="#86EFAC" opacity="0.85" />
      <circle cx="58" cy="50" r="8" fill="#4ADE80" opacity="0.65" />
      <circle cx="96" cy="82" r="10" fill="#86EFAC" opacity="0.8" />

      <rect x="292" y="214" width="112" height="78" rx="14" fill="url(#pdParkGrad)" />
      <circle cx="324" cy="246" r="12" fill="#86EFAC" opacity="0.85" />
      <circle cx="346" cy="258" r="9" fill="#4ADE80" opacity="0.65" />
      <circle cx="380" cy="236" r="10" fill="#86EFAC" opacity="0.8" />

      {/* 川 */}
      <path
        d="M -10 326 Q 110 302, 215 316 T 435 294 L 435 332 Q 320 344, 215 340 T -10 356 Z"
        fill="url(#pdRiverGrad)"
      />

      {/* チーム担当ゾーン */}
      {showZones && (
        <g opacity="0.92" className="pd-zone-fade">
          <rect x="22" y="72" width="154" height="106" rx="18" fill="#2563EB" fillOpacity="0.1" stroke="#3B82F6" strokeOpacity="0.4" strokeDasharray="5 4" strokeWidth="1.5" />
          <rect x="188" y="122" width="148" height="106" rx="18" fill="#0EA5E9" fillOpacity="0.1" stroke="#0284C7" strokeOpacity="0.42" strokeDasharray="5 4" strokeWidth="1.5" />
          <rect x="24" y="184" width="144" height="96" rx="18" fill="#4F46E5" fillOpacity="0.1" stroke="#6366F1" strokeOpacity="0.4" strokeDasharray="5 4" strokeWidth="1.5" />
        </g>
      )}

      {/* 立体建物ブロック */}
      <g filter="url(#pdBldgShadow)">
        <rect x="150" y="38" width="38" height="24" rx="5" fill="#FFFFFF" stroke="#E2E8F0" />
        <rect x="196" y="38" width="28" height="34" rx="5" fill="#FFFFFF" stroke="#E2E8F0" />
        <rect x="248" y="34" width="46" height="28" rx="6" fill="#E0F2FE" stroke="#BAE6FD" />
        <rect x="304" y="36" width="36" height="32" rx="5" fill="#FFFFFF" stroke="#E2E8F0" />
        <rect x="350" y="38" width="48" height="28" rx="6" fill="#FFFFFF" stroke="#E2E8F0" />

        <rect x="24" y="132" width="44" height="30" rx="6" fill="#FFFFFF" stroke="#E2E8F0" />
        <rect x="78" y="134" width="42" height="26" rx="5" fill="#FFFFFF" stroke="#E2E8F0" />
        <rect x="148" y="90" width="48" height="32" rx="6" fill="#FFFFFF" stroke="#E2E8F0" />
        <rect x="248" y="88" width="52" height="34" rx="7" fill="#FFFFFF" stroke="#CBD5E1" />
        <rect x="312" y="90" width="44" height="30" rx="5" fill="#FFFFFF" stroke="#E2E8F0" />
        <rect x="366" y="94" width="38" height="36" rx="6" fill="#FFFFFF" stroke="#E2E8F0" />

        {/* 集合住宅 */}
        <rect x="26" y="196" width="58" height="38" rx="7" fill="#EEF2FF" stroke="#A5B4FC" strokeWidth="1.4" />
        <rect x="94" y="198" width="34" height="28" rx="5" fill="#FFFFFF" stroke="#E2E8F0" />
        <rect x="148" y="182" width="44" height="36" rx="6" fill="#FFFFFF" stroke="#E2E8F0" />
        <rect x="150" y="232" width="40" height="28" rx="5" fill="#FFFFFF" stroke="#E2E8F0" />
        <rect x="244" y="178" width="36" height="38" rx="6" fill="#FFFFFF" stroke="#E2E8F0" />
        <rect x="242" y="230" width="38" height="32" rx="5" fill="#FFFFFF" stroke="#E2E8F0" />
        <rect x="38" y="250" width="46" height="28" rx="5" fill="#FFFFFF" stroke="#E2E8F0" />
        <rect x="94" y="248" width="36" height="30" rx="5" fill="#FFFFFF" stroke="#E2E8F0" />
      </g>

      {/* 生活道路 */}
      <g fill="none" stroke="#FFFFFF" strokeWidth="7" strokeLinecap="round">
        <path d="M 136 0 L 136 310" />
        <path d="M 294 0 L 294 300" />
        <path d="M 0 124 L 420 124" />
        <path d="M 0 230 L 294 230" />
      </g>

      {/* 幹線道路 */}
      <path d="M 216 -10 L 228 390" fill="none" stroke="#E2E8F0" strokeWidth="18" />
      <path d="M 216 -10 L 228 390" fill="none" stroke="#FEF9C3" strokeWidth="13" />
      <path d="M 216 -10 L 228 390" fill="none" stroke="#FDE047" strokeWidth="1.2" strokeDasharray="6 6" opacity="0.7" />

      <path d="M -10 164 Q 210 152, 430 140" fill="none" stroke="#E2E8F0" strokeWidth="16" />
      <path d="M -10 164 Q 210 152, 430 140" fill="none" stroke="#FEF9C3" strokeWidth="11" />

      {/* 駅前ロータリー */}
      <circle cx="222" cy="153" r="18" fill="#FEF9C3" stroke="#E2E8F0" strokeWidth="3" />
      <circle cx="222" cy="153" r="7" fill="#DCFCE7" stroke="#86EFAC" strokeWidth="1.5" />

      {/* 鉄道ライン */}
      <path d="M -10 216 Q 210 202, 430 182" fill="none" stroke="#94A3B8" strokeWidth="3.5" />
      <path d="M -10 216 Q 210 202, 430 182" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeDasharray="7 7" />

      {/* 駅バッジ */}
      <g transform="translate(248, 128)">
        <rect x="0" y="0" width="54" height="18" rx="9" fill="#0F172A" opacity="0.82" />
        <circle cx="10" cy="9" r="3" fill="#38BDF8" />
        <text x="17" y="12.5" fill="#FFFFFF" fontSize="8.5" fontWeight="800" fontFamily="sans-serif">中央駅</text>
      </g>

      {/* 活動ルート＆GPSビーム */}
      {showRoute && (
        <>
          <path
            d="M 96 124 L 136 124 L 136 160 L 220 153 L 224 206 L 178 206"
            fill="none"
            stroke="#0EA5E9"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="6 6"
            opacity="0.72"
            className="rich-map-route"
          />
          <circle cx="220" cy="153" r="34" fill="url(#pdGpsBeam)" />
        </>
      )}
    </svg>
  );
}

/* 立体ティアドロップ型マップピン */
function TeardropPin({ color, icon, label, isNew, style }) {
  return (
    <div className={`rich-pin-wrap ${isNew ? 'is-pop' : ''}`} style={style}>
      {label ? (
        <div className="rich-pin-pill" style={{ background: color }}>
          {icon}
          <span>{label}</span>
        </div>
      ) : (
        <div className="rich-teardrop">
          <svg width="30" height="36" viewBox="0 0 32 38" fill="none">
            <ellipse cx="16" cy="35" rx="7" ry="2.5" fill="rgba(15,23,42,0.22)" />
            <path
              d="M16 2C8.82 2 3 7.82 3 15C3 24.2 16 34 16 34C16 34 29 24.2 29 15C29 7.82 23.18 2 16 2Z"
              fill={color}
              stroke="#FFFFFF"
              strokeWidth="2.5"
            />
          </svg>
          <span className="rich-teardrop-icon">{icon}</span>
        </div>
      )}
    </div>
  );
}

/* ==========================================================================
   STAGE 1：目標からの逆算 3ステップ（GoalReverseCalcShowcase）
   ① 目標票数・日数を指定 → ② 活動状況を選択 → ③ 1日の活動目安を算出
   ========================================================================== */
const GOAL_STEP_DURATION = 5600;

const GOAL_STEPS = [
  {
    idx: 0,
    tabLabel: '① 目標・日数',
    badge: 'STEP 01 · ゴールを数値化',
    badgeStyle: { background: '#F0F9FF', color: '#0369A1', borderColor: '#BAE6FD' },
    title: '目標票数と残り日数を指定',
    desc: '目指す当選ラインと選挙までの日数を入力するだけ。必要な活動件数の総量を自動で見積もります。',
  },
  {
    idx: 1,
    tabLabel: '② 活動状況',
    badge: 'STEP 02 · 働き方に合わせる',
    badgeStyle: { background: '#FFF7ED', color: '#C2410C', borderColor: '#FED7AA' },
    title: '稼働スタイルと人数を選択',
    desc: '会社員・子育てとの両立か、毎日稼働か、協力スタッフは何名か。無理なく続けられる配分を自動調整します。',
  },
  {
    idx: 2,
    tabLabel: '③ 1日の目安',
    badge: 'STEP 03 · 今日の行動へ落とし込む',
    badgeStyle: { background: '#ECFDF5', color: '#047857', borderColor: '#A7F3D0' },
    title: '「今日やるべき活動目安」を自動算出',
    desc: '平日・土日別の1日目標と週間リズムを可視化。活動ログを登録するたびに残りペースがリアルタイム更新されます。',
  },
];

const ELECTION_PRESETS = [
  { id: 'town', label: '町村議選', votes: 600, days: 120 },
  { id: 'city', label: '市議選', votes: 2500, days: 180 },
  { id: 'pref', label: '県議選', votes: 6000, days: 240 },
];

export function GoalReverseCalcShowcase() {
  const [step, setStep] = useState(0);
  const [phase, setPhase] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);

  // Interactive parameters shared across the 3 steps!
  const [presetId, setPresetId] = useState('city');
  const [targetVotes, setTargetVotes] = useState(1800);
  const [daysLeft, setDaysLeft] = useState(120);
  const [workStyle, setWorkStyle] = useState('full'); // 'part' | 'full'
  const [teamCount, setTeamCount] = useState(1);
  const [loggedBonus, setLoggedBonus] = useState(0);
  const manualInteractedRef = useRef(false);

  // Step auto-play & phase choreography
  useEffect(() => {
    setPhase(0);
    const t1 = setTimeout(() => setPhase(1), 700);
    const t2 = setTimeout(() => setPhase(2), 1850);
    const t3 = setTimeout(() => setPhase(3), 3150);

    const tNext = autoPlay
      ? setTimeout(() => {
          setStep((prev) => (prev + 1) % 3);
        }, GOAL_STEP_DURATION)
      : undefined;

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      if (tNext) clearTimeout(tNext);
    };
  }, [step, autoPlay]);

  // Drive live animated state changes during auto-play (unless user manually took over)
  useEffect(() => {
    if (manualInteractedRef.current) return;

    if (step === 0) {
      if (phase === 0) {
        setPresetId('city');
        setTargetVotes(2500);
        setDaysLeft(180);
      } else if (phase === 1) {
        setPresetId('town');
        setTargetVotes(600);
        setDaysLeft(120);
      } else if (phase === 2) {
        setPresetId('city');
        setTargetVotes(2500);
        setDaysLeft(180);
      }
    } else if (step === 1) {
      if (phase === 0) {
        setWorkStyle('full');
        setTeamCount(1);
      } else if (phase === 1) {
        setWorkStyle('part');
      } else if (phase === 2) {
        setTeamCount(2);
      } else if (phase === 3) {
        setTeamCount(3);
      }
    } else if (step === 2) {
      if (phase === 0) {
        setLoggedBonus(0);
      } else if (phase === 1) {
        setLoggedBonus(60);
      } else if (phase === 2) {
        setLoggedBonus(140);
      } else if (phase === 3) {
        setLoggedBonus(220);
      }
    }
  }, [step, phase]);

  const selectStep = (idx) => {
    setAutoPlay(false);
    setStep(idx);
  };

  // Calculations
  const totalActions = Math.round(targetVotes * 1.2); // 1.2x contact benchmark
  const baseAchieved = Math.round(totalActions * 0.44);
  const achieved = Math.min(totalActions, baseAchieved + loggedBonus);
  const remaining = Math.max(0, totalActions - achieved);
  const rawDaily = Math.max(1, Math.ceil(remaining / Math.max(1, daysLeft)));
  const perPersonDaily = Math.max(1, Math.ceil(rawDaily / teamCount));
  const weekdayDaily = workStyle === 'part' ? Math.max(4, Math.round(perPersonDaily * 0.62)) : perPersonDaily;
  const weekendDaily = workStyle === 'part' ? Math.max(12, Math.round(perPersonDaily * 1.95)) : Math.round(perPersonDaily * 1.15);
  const pct = Math.min(100, Math.round((achieved / Math.max(1, totalActions)) * 100));

  // Smooth animated numbers
  const animVotes = useAnimatedNumber(targetVotes, 460);
  const animDays = useAnimatedNumber(daysLeft, 460);
  const animTotalActions = useAnimatedNumber(totalActions, 480);
  const animWeekday = useAnimatedNumber(weekdayDaily, 440);
  const animWeekend = useAnimatedNumber(weekendDaily, 440);
  const animPerPerson = useAnimatedNumber(perPersonDaily, 440);
  const animAchieved = useAnimatedNumber(achieved, 460);
  const animRemaining = useAnimatedNumber(remaining, 460);
  const animPct = useAnimatedNumber(pct, 520);

  // Semi-circle gauge geometry
  const r = 46;
  const semiCircum = Math.PI * r;
  const dashOffset = semiCircum * (1 - animPct / 100);

  // Slider percentages
  const votesPct = Math.min(100, Math.max(6, Math.round(((targetVotes - 500) / (6000 - 500)) * 100)));
  const daysPct = Math.min(100, Math.max(8, Math.round(((daysLeft - 30) / (300 - 30)) * 100)));

  // Animated cursor inside Goal panel
  const cursorCfg =
    !autoPlay
      ? { x: 50, y: 50, show: false, tap: false }
      : step === 0
      ? phase === 0
        ? { x: 50, y: 22, show: true, tap: false }
        : phase === 1
        ? { x: 50, y: 22, show: true, tap: true }
        : phase === 2
        ? { x: 64, y: 66, show: true, tap: true }
        : { x: 64, y: 66, show: false, tap: false }
      : step === 1
      ? phase === 0
        ? { x: 28, y: 34, show: true, tap: false }
        : phase === 1
        ? { x: 28, y: 34, show: true, tap: true }
        : phase === 2 || phase === 3
        ? { x: 84, y: 62, show: true, tap: true }
        : { x: 84, y: 62, show: false, tap: false }
      : step === 2
      ? phase === 0
        ? { x: 80, y: 64, show: true, tap: false }
        : phase === 1 || phase === 2
        ? { x: 80, y: 64, show: true, tap: true }
        : { x: 80, y: 64, show: false, tap: false }
      : { x: 50, y: 50, show: false, tap: false };

  const weekLabels = ['月', '火', '水', '木', '金', '土', '日'];
  const weekHeights =
    workStyle === 'part'
      ? [36, 42, 34, 46, 40, 88, Math.min(100, 74 + Math.round(loggedBonus / 10))]
      : [66, 72, 64, 76, 70, 84, Math.min(100, 76 + Math.round(loggedBonus / 10))];

  const current = GOAL_STEPS[step];

  const tabsBar = (
    <div className="pd-tab-bar" role="tablist" aria-label="目標逆算ステップ">
      {GOAL_STEPS.map((tab) => {
        const active = step === tab.idx;
        return (
          <button
            key={tab.idx}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => selectStep(tab.idx)}
            className={`pd-tab-btn ${active ? 'active' : ''}`}
          >
            <span>{tab.tabLabel}</span>
            {active && autoPlay && (
              <span
                key={`goal-prog-${step}`}
                className="pd-tab-prog"
                style={{ animationDuration: `${GOAL_STEP_DURATION}ms` }}
              />
            )}
          </button>
        );
      })}
    </div>
  );

  return (
    <div className="pd-showcase-grid">
      {/* スマホ専用：上部タブ */}
      <div className="pd-mobile-only pd-tab-wrap-mobile">{tabsBar}</div>

      {/* 左カラム（PC）：目標逆算ライブUI */}
      <div className="pd-col-visual">
        <div className="pd-panel-stage">
          <div className="pd-goal-shell">
            {/* 共通ミニヘッダー */}
            <div className="pd-goal-header">
              <div className="pd-goal-brand">
                <img src="/polistep_logo_new.jpg?v=4" alt="" />
                <span>目標ペース逆算</span>
              </div>
              <div className="pd-goal-step-dots">
                {[0, 1, 2].map((i) => (
                  <span key={i} className={`pd-goal-dot ${step === i ? 'active' : step > i ? 'done' : ''}`} />
                ))}
              </div>
            </div>

            {/* ===== TAB 0: ① 目標票数・日数を指定 ===== */}
            {step === 0 && (
              <div key="goal-pane-0" className="pd-goal-pane is-fade-in">
                <div className="pd-preset-row">
                  {ELECTION_PRESETS.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      className={`pd-preset-chip ${presetId === p.id ? 'active' : ''}`}
                      onClick={() => {
                        manualInteractedRef.current = true;
                        setAutoPlay(false);
                        setPresetId(p.id);
                        setTargetVotes(p.votes);
                        setDaysLeft(p.days);
                      }}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>

                {/* スライダー1：目標票数 */}
                <div className="pd-slider-card">
                  <div className="pd-slider-head">
                    <span className="pd-slider-label">
                      <Target size={13} color="#0284C7" /> 目標票数
                    </span>
                    <strong className="pd-slider-val sky">
                      {animVotes.toLocaleString()}
                      <small>票</small>
                    </strong>
                  </div>
                  <div className="pd-slider-track">
                    <div className="pd-slider-fill sky" style={{ width: `${votesPct}%` }} />
                    <div className="pd-slider-thumb sky" style={{ left: `${votesPct}%` }} />
                  </div>
                  <div className="pd-slider-scale">
                    <span>500票</span>
                    <span>3,000票</span>
                    <span>6,000票</span>
                  </div>
                </div>

                {/* スライダー2：残り日数 */}
                <div className="pd-slider-card">
                  <div className="pd-slider-head">
                    <span className="pd-slider-label">
                      <Calendar size={13} color="#EA580C" /> 決戦までの日数
                    </span>
                    <strong className="pd-slider-val orange">
                      {animDays}
                      <small>日</small>
                    </strong>
                  </div>
                  <div className="pd-slider-track">
                    <div className="pd-slider-fill orange" style={{ width: `${daysPct}%` }} />
                    <div className="pd-slider-thumb orange" style={{ left: `${daysPct}%` }} />
                  </div>
                  <div className="pd-slider-scale">
                    <span>30日</span>
                    <span>180日</span>
                    <span>300日</span>
                  </div>
                </div>

                {/* 自動換算バー */}
                <div className="pd-goal-summary-bar">
                  <span>必要な活動目安（総接触数）</span>
                  <strong>
                    約 {animTotalActions.toLocaleString()}
                    <small>件</small>
                  </strong>
                </div>
              </div>
            )}

            {/* ===== TAB 1: ② 活動状況を選択 ===== */}
            {step === 1 && (
              <div key="goal-pane-1" className="pd-goal-pane is-fade-in">
                <div className="pd-style-grid">
                  <button
                    type="button"
                    className={`pd-style-card ${workStyle === 'part' ? 'active' : ''}`}
                    onClick={() => {
                      manualInteractedRef.current = true;
                      setAutoPlay(false);
                      setWorkStyle('part');
                    }}
                  >
                    <div className="pd-style-icon sky">
                      <Briefcase size={15} />
                    </div>
                    <strong>会社員・子育て両立</strong>
                    <span>平日朝夜 ＋ 土日集中</span>
                  </button>

                  <button
                    type="button"
                    className={`pd-style-card ${workStyle === 'full' ? 'active' : ''}`}
                    onClick={() => {
                      manualInteractedRef.current = true;
                      setAutoPlay(false);
                      setWorkStyle('full');
                    }}
                  >
                    <div className="pd-style-icon orange">
                      <Sun size={15} />
                    </div>
                    <strong>毎日フル稼働</strong>
                    <span>平日も土日も均等活動</span>
                  </button>
                </div>

                {/* 稼働人数ステッパー */}
                <div className="pd-stepper-row">
                  <div className="pd-stepper-label">
                    <Users size={14} color="#0284C7" />
                    <div>
                      <strong>稼働メンバー人数</strong>
                      <span>候補者＋協力スタッフ</span>
                    </div>
                  </div>
                  <div className="pd-stepper-ctrl">
                    <button
                      type="button"
                      aria-label="人数を減らす"
                      onClick={() => {
                        manualInteractedRef.current = true;
                        setAutoPlay(false);
                        setTeamCount((c) => Math.max(1, c - 1));
                      }}
                    >
                      <Minus size={13} />
                    </button>
                    <strong>{teamCount}名</strong>
                    <button
                      type="button"
                      aria-label="人数を増やす"
                      className={phase >= 2 && autoPlay ? 'is-pulse' : ''}
                      onClick={() => {
                        manualInteractedRef.current = true;
                        setAutoPlay(false);
                        setTeamCount((c) => Math.min(5, c + 1));
                      }}
                    >
                      <Plus size={13} />
                    </button>
                  </div>
                </div>

                {/* 平日・土日の自動配分バー */}
                <div className="pd-split-card">
                  <div className="pd-split-head">
                    <span>1人あたりの推奨配分</span>
                    {teamCount > 1 && (
                      <em className="pd-saving-badge">
                        負荷 -{Math.round((1 - 1 / teamCount) * 100)}%
                      </em>
                    )}
                  </div>
                  <div className="pd-split-bars">
                    <div className="pd-split-item">
                      <span>平日</span>
                      <div className="pd-split-track">
                        <div
                          className="pd-split-fill sky"
                          style={{ width: `${Math.min(100, Math.max(18, animWeekday * 3.2))}%` }}
                        />
                      </div>
                      <strong>{animWeekday}件/日</strong>
                    </div>
                    <div className="pd-split-item">
                      <span>土日</span>
                      <div className="pd-split-track">
                        <div
                          className="pd-split-fill orange"
                          style={{ width: `${Math.min(100, Math.max(24, animWeekend * 2.2))}%` }}
                        />
                      </div>
                      <strong>{animWeekend}件/日</strong>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ===== TAB 2: ③ 1日の活動目安を算出 ===== */}
            {step === 2 && (
              <div key="goal-pane-2" className="pd-goal-pane is-fade-in">
                <div className="rich-pace-maincard pd-pace-compact">
                  <div className="rich-pace-arc-wrap">
                    <svg width="112" height="68" viewBox="0 0 118 72">
                      <defs>
                        <linearGradient id="pdGoalArcGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                          <stop offset="0%" stopColor="#34D399" />
                          <stop offset="60%" stopColor="#38BDF8" />
                          <stop offset="100%" stopColor="#FDE047" />
                        </linearGradient>
                      </defs>
                      <path
                        d="M 13 60 A 46 46 0 0 1 105 60"
                        fill="none"
                        stroke="rgba(255,255,255,0.2)"
                        strokeWidth="10"
                        strokeLinecap="round"
                      />
                      <path
                        d="M 13 60 A 46 46 0 0 1 105 60"
                        fill="none"
                        stroke="url(#pdGoalArcGrad)"
                        strokeWidth="10"
                        strokeLinecap="round"
                        strokeDasharray={semiCircum}
                        strokeDashoffset={dashOffset}
                        style={{ transition: 'stroke-dashoffset 0.55s cubic-bezier(0.22, 1, 0.36, 1)' }}
                      />
                    </svg>
                    <div className="rich-pace-arc-val">
                      <strong>{animPct}%</strong>
                      <span>達成</span>
                    </div>
                  </div>
                  <div className="rich-pace-numbers">
                    <div className="rich-pace-kicker">
                      <Flame size={11} style={{ verticalAlign: '-1px', marginRight: '3px', color: '#FDE047' }} />
                      1日の活動目安（{teamCount}名稼働）
                    </div>
                    <div className="rich-pace-big">
                      <small>約</small>
                      <strong>{animPerPerson}</strong>
                      <small>件/日</small>
                    </div>
                    <div className="rich-pace-sub">
                      平日 {animWeekday}件 ・ 土日 {animWeekend}件（残 {animRemaining.toLocaleString()}）
                    </div>
                  </div>
                </div>

                {/* 週間リズム＋ライブ記録テスト */}
                <div className="rich-week-card">
                  <div className="rich-week-head">
                    <span>
                      今週の活動リズム（累計 {animAchieved.toLocaleString()}件）
                    </span>
                    <button
                      type="button"
                      className="demo-mini-add-btn"
                      onClick={() => {
                        manualInteractedRef.current = true;
                        setAutoPlay(false);
                        setLoggedBonus((b) => (b >= 360 ? 0 : b + 60));
                      }}
                    >
                      ＋60件記録
                    </button>
                  </div>
                  <div className="rich-week-bars">
                    {weekHeights.map((h, i) => (
                      <div key={weekLabels[i]} className="rich-week-col">
                        <div className="rich-week-track">
                          <div className={`rich-week-fill ${i >= 5 ? 'is-peak' : ''}`} style={{ height: `${h}%` }} />
                        </div>
                        <span>{weekLabels[i]}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 自動タッチカーソル */}
            <div
              className={`auto-touch-cursor ${cursorCfg.show ? 'is-show' : ''} ${cursorCfg.tap ? 'is-tap' : ''}`}
              style={{ left: `${cursorCfg.x}%`, top: `${cursorCfg.y}%` }}
            >
              <span className="auto-touch-ripple" />
              <span className="auto-touch-dot" />
            </div>
          </div>
        </div>
      </div>

      {/* 右カラム（PC：タブ＋解説 / スマホ：直下に解説） */}
      <div className="pd-col-info">
        <div className="pd-desktop-only">{tabsBar}</div>
        <div key={`goal-cap-${step}`} className="pd-caption-card is-fade-in">
          <span className="pd-caption-badge" style={current.badgeStyle}>
            {current.badge}
          </span>
          <h3 className="pd-caption-title">{current.title}</h3>
          <p className="pd-caption-desc">{current.desc}</p>
        </div>
        <div className="pd-hint-row">
          <span className="pd-hint-dot" />
          <span>ボタンやタブを触って試算を体験できます</span>
          {!autoPlay && (
            <button
              type="button"
              onClick={() => {
                manualInteractedRef.current = false;
                setAutoPlay(true);
              }}
              className="pd-replay-btn"
            >
              <RotateCcw size={11} /> 自動再生
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
   STAGE 2：日々の活動登録・チーム共有・SNS日報（iPhone Pro ライブデモ）
   ① 駅頭・対話メモ → ② マンション・チーム同期 → ③ 30秒SNS日報
   ========================================================================== */
const ACTIVITY_STEP_DURATION = 6200;

const ACTIVITY_STEPS = [
  {
    idx: 0,
    tabLabel: '① 駅頭・対話',
    badge: 'LOG 01 · 日々の活動を蓄積',
    badgeStyle: { background: '#FFF7ED', color: '#C2410C', borderColor: '#FED7AA' },
    title: '駅頭・個別訪問・対話メモをその場で記録',
    desc: '駅頭ビラ枚数や個別訪問での住民の声・要望を、地図とセットで3秒記録。活動資産が毎日貯まります。',
  },
  {
    idx: 1,
    tabLabel: '② マンション同期',
    badge: 'LOG 02 · 集合住宅＆即時同期',
    badgeStyle: { background: '#EEF2FF', color: '#4338CA', borderColor: '#C7D2FE' },
    title: 'マンション一括記録＆LINE共有で重複ゼロ',
    desc: '集合住宅の戸数・部屋メモを1ピンに集約。LINEでURLを送るだけでスタッフ全員の記録がリアルタイム同期します。',
  },
  {
    idx: 2,
    tabLabel: '③ 30秒SNS',
    badge: 'LOG 03 · 発信の自動化',
    badgeStyle: { background: '#FAF5FF', color: '#6D28D9', borderColor: '#E9D5FF' },
    title: '日々の記録を1タップでSNS日報化',
    desc: 'その日の訪問件数・駅頭ビラ枚数を自動でレポート画像化。現場写真の背景合成もワンタップで完了します。',
  },
];

const MEMO_SAMPLE_TEXT = '通学路のカーブミラー設置を要望';

export function DailyActivityPhoneShowcase() {
  const [step, setStep] = useState(0);
  const [phase, setPhase] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const [withPhotoBg, setWithPhotoBg] = useState(false);

  useEffect(() => {
    setPhase(0);
    if (step === 2) setWithPhotoBg(false);

    const t1 = setTimeout(() => setPhase(1), 650);
    const t2 = setTimeout(() => setPhase(2), 1550);
    const t3 = setTimeout(() => {
      setPhase(3);
      if (step === 2) setWithPhotoBg(true);
    }, 3650);

    const tNext = autoPlay
      ? setTimeout(() => {
          setStep((prev) => (prev + 1) % 3);
        }, ACTIVITY_STEP_DURATION)
      : undefined;

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      if (tNext) clearTimeout(tNext);
    };
  }, [step, autoPlay]);

  const selectStep = (idx) => {
    setAutoPlay(false);
    setStep(idx);
  };

  // Typewriter memo text in Step 0 Phase 2
  const typedMemo = useTypewriter(MEMO_SAMPLE_TEXT, step === 0 && phase === 2, 72);

  // Smooth animated counters in phone HUD
  const hudLogCount = useAnimatedNumber(step === 0 ? (phase >= 3 ? 6 : 5) : 12, 360);
  const aptTalkCount = useAnimatedNumber(step === 1 && phase >= 1 ? 4 : 3, 300);
  const aptTotalCount = useAnimatedNumber(step === 1 && phase >= 1 ? 12 : 11, 300);

  const current = ACTIVITY_STEPS[step];

  // Cursor positions per step & phase
  const cursorCfg =
    step === 0
      ? phase === 0
        ? { x: 74, y: 54, show: true, tap: false }
        : phase === 1
        ? { x: 73, y: 71, show: true, tap: true }
        : phase === 2
        ? { x: 78, y: 88, show: true, tap: typedMemo.length >= MEMO_SAMPLE_TEXT.length }
        : { x: 78, y: 88, show: false, tap: false }
      : step === 1
      ? phase === 0
        ? { x: 34, y: 74, show: true, tap: false }
        : phase === 1
        ? { x: 34, y: 74, show: true, tap: true }
        : { x: 50, y: 50, show: false, tap: false }
      : step === 2
      ? phase === 0
        ? { x: 50, y: 78, show: true, tap: false }
        : phase === 1
        ? { x: 50, y: 78, show: true, tap: true }
        : phase === 2
        ? { x: 66, y: 18, show: true, tap: false }
        : { x: 66, y: 18, show: false, tap: false }
      : { x: 50, y: 50, show: false, tap: false };

  const teamEvents = [
    { id: 't1', x: 26, y: 38, color: '#2563EB', initial: '田', who: '田中', area: '北住宅街', text: '留守・ビラ投函 18件を同期' },
    { id: 't2', x: 64, y: 49, color: '#0284C7', initial: '佐', who: '佐藤', area: '中央駅前', text: '駅頭ビラ 240枚を即時共有' },
    { id: 't3', x: 30, y: 64, color: '#4F46E5', initial: '本', who: '候補者', area: 'サンハイツ', text: 'マンション 12戸・メモを同期' },
  ];

  const tabsBar = (
    <div className="pd-tab-bar" role="tablist" aria-label="日々の活動ライブデモ">
      {ACTIVITY_STEPS.map((tab) => {
        const active = step === tab.idx;
        return (
          <button
            key={tab.idx}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => selectStep(tab.idx)}
            className={`pd-tab-btn ${active ? 'active' : ''}`}
          >
            <span>{tab.tabLabel}</span>
            {active && autoPlay && (
              <span
                key={`act-prog-${step}`}
                className="pd-tab-prog"
                style={{ animationDuration: `${ACTIVITY_STEP_DURATION}ms` }}
              />
            )}
          </button>
        );
      })}
    </div>
  );

  return (
    <div className="pd-showcase-grid">
      {/* スマホ専用：上部タブ */}
      <div className="pd-mobile-only pd-tab-wrap-mobile">{tabsBar}</div>

      {/* 左カラム（PC）：iPhone Pro ライブデモ本体 */}
      <div className="pd-col-visual">
        <div className="pd-iphone-outer">
          <div className="pd-iphone-glow" />
          <div className="pd-iphone-bezel">
            <div className={`pd-iphone-screen ${step === 2 ? 'is-dark-screen' : ''}`}>
              {step !== 2 && (
                <DeformedVectorMap showZones={step === 1 && phase >= 2} showRoute={step === 0} />
              )}

              {/* ステータスバー＆ダイナミックアイランド */}
              <div className={`pd-statusbar ${step === 2 ? 'light' : ''}`}>
                <span>9:41</span>
                <div className="pd-island" />
                <span>5G</span>
              </div>

              {/* マップ系HUD（Tab 0 & Tab 1） */}
              {step !== 2 && (
                <div className="pd-map-hud">
                  <div className="rich-app-chip pd-hud-chip">
                    <img src="/polistep_logo_new.jpg?v=4" alt="" />
                    <span>{step === 1 && phase >= 2 ? 'チーム共有' : '活動ログ'}</span>
                    <strong className="rich-count-tag">
                      {step === 0
                        ? `本日 ${hudLogCount}件`
                        : phase >= 2
                        ? '3名'
                        : `🏢 ${aptTotalCount}戸`}
                    </strong>
                  </div>
                  {step === 1 && phase >= 2 ? (
                    <span className="demo-zero-dup-pill pd-hud-pill">
                      <Users size={11} /> 重複0件
                    </span>
                  ) : (
                    <span className="rich-gps-chip pd-hud-pill">
                      <Navigation size={10} /> GPS
                    </span>
                  )}
                </div>
              )}

              {/* =========================================================
                  STEP 0: 駅頭・個別訪問・対話メモのライブ入力
                 ========================================================= */}
              {step === 0 && (
                <>
                  {/* 既存の駅頭活動バッジ＆他ピン */}
                  <TeardropPin
                    color="#0284C7"
                    icon={getActivityIcon('station', 11)}
                    label="駅頭 180枚"
                    style={{ left: '66%', top: '34%' }}
                  />
                  <TeardropPin color="#2563EB" icon={getActivityIcon('absent', 11)} style={{ left: '22%', top: '42%' }} />
                  <TeardropPin color="#4F46E5" icon={getActivityIcon('apartment', 11)} label="8戸" style={{ left: '24%', top: '63%' }} />

                  {/* タップ波紋 */}
                  {(phase === 1 || phase === 2) && (
                    <div className="demo-tap-ripple" style={{ left: '48%', top: '48%' }}>
                      <span className="demo-tap-ring" />
                      <span className="demo-tap-core" />
                    </div>
                  )}

                  {/* 保存後のピン＆対話メモカード */}
                  {phase >= 3 && (
                    <>
                      <TeardropPin
                        color="#EA580C"
                        icon={getActivityIcon('talked', 11)}
                        isNew
                        style={{ left: '48%', top: '48%' }}
                      />
                      <div className="rich-confirm-card pd-confirm-pos">
                        <span className="rich-confirm-check" style={{ background: '#EA580C' }}>
                          <Check size={12} strokeWidth={3} />
                        </span>
                        <div className="rich-confirm-texts">
                          <strong>対話メモを保存しました</strong>
                          <span>「{MEMO_SAMPLE_TEXT}」</span>
                        </div>
                      </div>
                    </>
                  )}

                  {/* Phase 1: 活動種別ボトムシート */}
                  <div className={`demo-bottom-sheet pd-phone-sheet ${phase === 1 ? 'is-open' : ''}`}>
                    <div className="demo-sheet-handle" />
                    <div className="demo-sheet-title">日々の活動を登録</div>
                    <div className="demo-sheet-grid">
                      {ACTIVITY_TYPES.map((act) => (
                        <div
                          key={act.id}
                          className={`demo-action-btn ${phase === 1 && act.id === 'talked' ? 'is-pressed' : ''}`}
                        >
                          <span className="demo-action-dotbox" style={{ background: act.bg, color: act.color }}>
                            {getActivityIcon(act.id, 13)}
                          </span>
                          <span className="demo-action-texts">
                            <strong>{act.label}</strong>
                            <small>{act.sub}</small>
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Phase 2: 対話メモライブ入力シート（タイプライター演出） */}
                  <div className={`demo-bottom-sheet pd-phone-sheet pd-memo-sheet ${phase === 2 ? 'is-open' : ''}`}>
                    <div className="demo-sheet-handle" />
                    <div className="pd-memo-head">
                      <span className="pd-memo-cat">
                        <MessageCircle size={11} /> 訪問・対話メモ
                      </span>
                      <span className="pd-memo-tags">
                        <em>#子育て</em>
                        <em>#安全対策</em>
                      </span>
                    </div>
                    <div className="pd-memo-input-box">
                      <span>{typedMemo}</span>
                      <span className="pd-memo-caret" />
                    </div>
                    <div className="pd-memo-footer">
                      <span className="pd-memo-loc">📍 中央町2丁目付近</span>
                      <span
                        className={`pd-memo-save-btn ${typedMemo.length >= MEMO_SAMPLE_TEXT.length ? 'is-ready' : ''}`}
                      >
                        <Check size={11} strokeWidth={3} /> 地図に保存
                      </span>
                    </div>
                  </div>
                </>
              )}

              {/* =========================================================
                  STEP 1: マンション一括 ＆ LINE URLチーム即時同期
                 ========================================================= */}
              {step === 1 && (
                <>
                  {/* Phase 0-1: マンション一括カウンター */}
                  {phase < 2 && (
                    <>
                      <TeardropPin color="#0284C7" icon={getActivityIcon('station', 11)} label="駅頭" style={{ left: '72%', top: '34%' }} />
                      <TeardropPin
                        color="#4F46E5"
                        icon={getActivityIcon('apartment', 11)}
                        label={`サンハイツ ${aptTotalCount}戸`}
                        isNew={phase === 1}
                        style={{ left: '28%', top: '52%' }}
                      />
                      <div className="demo-bottom-sheet pd-phone-sheet is-open">
                        <div className="demo-sheet-handle" />
                        <div className="pd-apt-head">
                          <span>🏢 サンハイツ 2F〜4F</span>
                          <strong>計 {aptTotalCount}戸</strong>
                        </div>
                        <div className="pd-apt-counters">
                          <div className={`pd-apt-box orange ${phase === 1 ? 'is-bump' : ''}`}>
                            <span>対話</span>
                            <strong>{aptTalkCount}戸</strong>
                            <small>+1</small>
                          </div>
                          <div className="pd-apt-box blue">
                            <span>留守</span>
                            <strong>8戸</strong>
                            <small>+5</small>
                          </div>
                        </div>
                        <div className="pd-apt-memo">
                          <span>📝 302号室：子育て支援に共感</span>
                        </div>
                      </div>
                    </>
                  )}

                  {/* Phase 2-3: LINE共有URLからチーム全員が即時同期 */}
                  {phase >= 2 && (
                    <>
                      <div className="pd-line-mini-toast">
                        <span className="pd-line-mini-dot">LINE</span>
                        <span>URL共有だけで登録不要・即同期</span>
                        <Send size={11} color="#16A34A" />
                      </div>

                      {teamEvents.slice(0, phase === 2 ? 2 : 3).map((ev) => (
                        <div key={ev.id} className="rich-avatar-pin is-pop" style={{ left: `${ev.x}%`, top: `${ev.y}%` }}>
                          <span className="demo-sync-ping" style={{ borderColor: ev.color }} />
                          <div className="rich-avatar-pill" style={{ borderColor: ev.color }}>
                            <span className="rich-avatar-circle" style={{ background: ev.color }}>
                              {ev.initial}
                            </span>
                            <span className="rich-avatar-name">{ev.area}</span>
                          </div>
                        </div>
                      ))}

                      <div className="demo-sync-feed pd-phone-feed">
                        <div className="demo-sync-feed-inner" key={`sync-ev-${phase}`}>
                          <span
                            className="rich-feed-avatar"
                            style={{ background: teamEvents[phase === 2 ? 1 : 2].color }}
                          >
                            {teamEvents[phase === 2 ? 1 : 2].initial}
                          </span>
                          <div className="demo-sync-text">
                            <strong>
                              {teamEvents[phase === 2 ? 1 : 2].who} · {teamEvents[phase === 2 ? 1 : 2].area}
                            </strong>
                            <span>{teamEvents[phase === 2 ? 1 : 2].text}</span>
                          </div>
                          <span className="demo-sync-time">同期済</span>
                        </div>
                      </div>
                    </>
                  )}
                </>
              )}

              {/* =========================================================
                  STEP 2: 30秒SNS日報（iPhone画面内で1タップ生成＆写真合成）
                 ========================================================= */}
              {step === 2 && (
                <div className="pd-phone-sns-wrap">
                  {phase < 2 ? (
                    /* 生成前：本日の活動サマリー → 1タップ生成ボタン */
                    <div className="pd-sns-prep is-fade-in">
                      <div className="pd-sns-prep-head">
                        <img src="/polistep_logo_new.jpg?v=4" alt="" />
                        <div>
                          <strong>本日の活動まとめ</strong>
                          <span>ワンタップでSNS画像を自動作成</span>
                        </div>
                      </div>

                      <div className="pd-sns-prep-list">
                        <div className="pd-sns-prep-row">
                          <span className="dot orange"><MessageCircle size={12} /></span>
                          <span>訪問・対話</span>
                          <strong>14件</strong>
                        </div>
                        <div className="pd-sns-prep-row">
                          <span className="dot sky"><Megaphone size={12} /></span>
                          <span>駅頭・ビラ配布</span>
                          <strong>240枚</strong>
                        </div>
                        <div className="pd-sns-prep-row">
                          <span className="dot indigo"><FileText size={12} /></span>
                          <span>住民の声メモ</span>
                          <strong>8件</strong>
                        </div>
                      </div>

                      <button
                        type="button"
                        className={`pd-sns-gen-btn ${phase === 1 ? 'is-pressed' : ''}`}
                        onClick={() => {
                          setAutoPlay(false);
                          setPhase(2);
                        }}
                      >
                        <Sparkles size={14} />
                        <span>{phase === 1 ? 'レポート画像を生成中...' : 'SNS日報画像を生成'}</span>
                      </button>
                    </div>
                  ) : (
                    /* 生成後：縦型SNSレポートカード（ダーク⇔写真背景切替可） */
                    <div className="pd-sns-result is-fade-in">
                      <div className="pd-sns-mini-ctrl">
                        <button
                          type="button"
                          className={`pd-sns-mode-pill ${!withPhotoBg ? 'active' : ''}`}
                          onClick={() => {
                            setAutoPlay(false);
                            setWithPhotoBg(false);
                          }}
                        >
                          <Sparkles size={11} /> ダーク
                        </button>
                        <button
                          type="button"
                          className={`pd-sns-mode-pill ${withPhotoBg ? 'active' : ''}`}
                          onClick={() => {
                            setAutoPlay(false);
                            setWithPhotoBg(true);
                          }}
                        >
                          <ImageIcon size={11} /> 写真合成
                        </button>
                      </div>

                      <div className={`demo-sns-card pd-phone-sns-card ${withPhotoBg ? 'has-photo' : ''}`}>
                        {withPhotoBg && (
                          <img src="/story4_success.jpg" alt="" aria-hidden="true" className="demo-sns-photo-bg" />
                        )}
                        <div className="demo-sns-card-inner pd-phone-sns-inner">
                          <div className="rich-sns-top">
                            <img src="/polistep_logo_new.jpg?v=4" alt="" className="rich-sns-mini-logo" />
                            <div>
                              <div className="demo-sns-kicker">POLISTEP REPORT</div>
                              <div className="demo-sns-title">本日の活動レポート</div>
                            </div>
                          </div>

                          <div className="demo-sns-kpi-box pd-kpi-tight">
                            <div className="demo-sns-kpi-head blue">🤝 訪問・対話</div>
                            <div className="demo-sns-kpi-cols">
                              <div><span>本日</span><strong className="gold">14<small>件</small></strong></div>
                              <div className="divider" />
                              <div><span>累計</span><strong>1,280<small>件</small></strong></div>
                              <div className="divider" />
                              <div><span>目標</span><strong>3,000<small>件</small></strong></div>
                            </div>
                            <div className="demo-sns-bar"><span style={{ width: '43%', background: '#0EA5E9' }} /></div>
                          </div>

                          <div className="demo-sns-kpi-box pd-kpi-tight">
                            <div className="demo-sns-kpi-head amber">🎤 駅頭・ビラ配布</div>
                            <div className="demo-sns-kpi-cols">
                              <div><span>本日</span><strong className="gold">240<small>枚</small></strong></div>
                              <div className="divider" />
                              <div><span>累計</span><strong>8,450<small>枚</small></strong></div>
                              <div className="divider" />
                              <div><span>目標</span><strong>20,000<small>枚</small></strong></div>
                            </div>
                            <div className="demo-sns-bar"><span style={{ width: '42%', background: '#F97316' }} /></div>
                          </div>
                        </div>
                      </div>

                      <div className="rich-sns-channels pd-phone-channels">
                        <span className="rich-ch-pill x">𝕏 ポスト</span>
                        <span className="rich-ch-pill line">LINE 共有</span>
                        <span className="rich-ch-pill ig">Instagram</span>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* 自動タッチカーソル */}
              <div
                className={`auto-touch-cursor ${cursorCfg.show ? 'is-show' : ''} ${cursorCfg.tap ? 'is-tap' : ''}`}
                style={{ left: `${cursorCfg.x}%`, top: `${cursorCfg.y}%` }}
              >
                <span className="auto-touch-ripple" />
                <span className="auto-touch-dot" />
              </div>

              <div className={`pd-homebar ${step === 2 ? 'light' : ''}`} />
            </div>
          </div>
        </div>
      </div>

      {/* 右カラム（PC：タブ＋解説 / スマホ：直下に解説） */}
      <div className="pd-col-info">
        <div className="pd-desktop-only">{tabsBar}</div>
        <div key={`act-cap-${step}`} className="pd-caption-card is-fade-in">
          <span className="pd-caption-badge" style={current.badgeStyle}>
            {current.badge}
          </span>
          <h3 className="pd-caption-title">{current.title}</h3>
          <p className="pd-caption-desc">{current.desc}</p>
        </div>
        <div className="pd-hint-row">
          <span className="pd-hint-dot orange" />
          <span>タブで活動登録からSNS発信まで体験できます</span>
          {!autoPlay && (
            <button type="button" onClick={() => setAutoPlay(true)} className="pd-replay-btn">
              <RotateCcw size={11} /> 自動再生
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
