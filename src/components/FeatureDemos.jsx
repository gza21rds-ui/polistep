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
  Pin,
  RotateCcw,
  Send,
  Smartphone,
} from 'lucide-react';

const ACTION_TYPES = [
  { id: 'absent', label: '留守', sub: 'チラシ投函', color: '#2563EB', bg: '#EFF6FF' },
  { id: 'talked', label: '対話・挨拶', sub: 'メモ記録', color: '#EA580C', bg: '#FFF7ED' },
  { id: 'poster', label: 'ポスター', sub: '貼付・許可', color: '#DC2626', bg: '#FEF2F2' },
  { id: 'apartment', label: 'マンション', sub: '戸数まとめ', color: '#4F46E5', bg: '#EEF2FF' },
];

function getActionIcon(id, size = 12) {
  if (id === 'absent') return <Mail size={size} strokeWidth={2.5} />;
  if (id === 'talked') return <MessageCircle size={size} strokeWidth={2.5} />;
  if (id === 'poster') return <Pin size={size} strokeWidth={2.5} />;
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
        <g opacity="0.92">
          <rect x="22" y="72" width="154" height="106" rx="18" fill="#2563EB" fillOpacity="0.1" stroke="#3B82F6" strokeOpacity="0.38" strokeDasharray="5 4" strokeWidth="1.5" />
          <rect x="188" y="128" width="148" height="106" rx="18" fill="#EA580C" fillOpacity="0.1" stroke="#F97316" strokeOpacity="0.42" strokeDasharray="5 4" strokeWidth="1.5" />
          <rect x="262" y="182" width="138" height="98" rx="18" fill="#4F46E5" fillOpacity="0.1" stroke="#6366F1" strokeOpacity="0.38" strokeDasharray="5 4" strokeWidth="1.5" />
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

        {/* 集合住宅（インディゴ枠で際立たせる） */}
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

      {/* 歩行軌跡＆GPSビーム */}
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
   統一タブ切替①：地図上で動く 3ステップ（iPhone Pro ベゼル）
   PC: 左 iPhone / 右 タブ＋解説  |  スマホ: 1画面収容（上部タブ→iPhone→解説）
   ========================================================================== */
const MAP_STEP_DURATION = 5200;

const MAP_STEPS = [
  {
    idx: 0,
    tabLabel: '① 3秒ピン記録',
    badge: 'STEP 01 · 片手で完結',
    badgeStyle: { background: '#F0F9FF', color: '#0369A1', borderColor: '#BAE6FD' },
    title: '歩いた場所を3秒で地図に記録',
    desc: '現在地をタップして「留守・対話・ポスター」を選ぶだけ。対話メモや写真もその場で残せます。',
  },
  {
    idx: 1,
    tabLabel: '② マンション一括',
    badge: 'STEP 02 · 集合住宅対応',
    badgeStyle: { background: '#EEF2FF', color: '#4338CA', borderColor: '#C7D2FE' },
    title: 'マンションは1ピンで戸数＆部屋メモ管理',
    desc: '同じ場所で何戸も回る集合住宅も、対話・留守の戸数カウンターと部屋別メモを1つに集約できます。',
  },
  {
    idx: 2,
    tabLabel: '③ チーム同期',
    badge: 'STEP 03 · 重複訪問ゼロ',
    badgeStyle: { background: '#ECFDF5', color: '#047857', borderColor: '#A7F3D0' },
    title: 'スタッフ全員のピンがリアルタイム反映',
    desc: '誰がどのエリアを回ったか即座に地図へ共有。確認の電話や同じ家への重複訪問をなくします。',
  },
];

export function MapLivePhoneShowcase() {
  const [step, setStep] = useState(0);
  const [phase, setPhase] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);

  useEffect(() => {
    setPhase(0);
    const t1 = setTimeout(() => setPhase(1), 650);
    const t2 = setTimeout(() => setPhase(2), 1450);
    const t3 = setTimeout(() => setPhase(3), 2450);
    const tNext = autoPlay
      ? setTimeout(() => {
          setStep((prev) => (prev + 1) % 3);
        }, MAP_STEP_DURATION)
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

  const current = MAP_STEPS[step];

  // Cursor positions per step & phase
  const cursorCfg =
    step === 0
      ? phase === 0
        ? { x: 74, y: 54, show: true, tap: false }
        : phase === 1
        ? { x: 52, y: 44, show: true, tap: true }
        : phase === 2
        ? { x: 72, y: 74, show: true, tap: true }
        : { x: 72, y: 74, show: false, tap: false }
      : step === 1
      ? phase === 0
        ? { x: 50, y: 45, show: true, tap: false }
        : phase === 1
        ? { x: 26, y: 56, show: true, tap: true }
        : phase === 2
        ? { x: 34, y: 74, show: true, tap: true }
        : { x: 34, y: 74, show: false, tap: false }
      : { x: 50, y: 50, show: false, tap: false };

  const teamEvents = [
    { id: 't1', x: 26, y: 34, color: '#2563EB', initial: '田', who: '田中', area: '北エリア', text: '留守・チラシ投函を記録' },
    { id: 't2', x: 58, y: 47, color: '#EA580C', initial: '佐', who: '佐藤', area: '中央駅前', text: '対話メモをリアルタイム共有' },
    { id: 't3', x: 75, y: 60, color: '#4F46E5', initial: '本', who: '候補者', area: '南住宅街', text: 'マンション12戸を同期' },
  ];
  const visibleTeamCount = step === 2 ? Math.min(3, phase + 1) : 0;
  const activeTeamFeed = step === 2 ? teamEvents[Math.max(0, visibleTeamCount - 1)] : null;

  const tabsBar = (
    <div className="pd-tab-bar" role="tablist" aria-label="地図ライブデモステップ">
      {MAP_STEPS.map((tab) => {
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
                key={`map-prog-${step}`}
                className="pd-tab-prog"
                style={{ animationDuration: `${MAP_STEP_DURATION}ms` }}
              />
            )}
          </button>
        );
      })}
    </div>
  );

  const captionCard = (
    <div key={`map-cap-${step}`} className="pd-caption-card is-fade-in">
      <span className="pd-caption-badge" style={current.badgeStyle}>
        {current.badge}
      </span>
      <h3 className="pd-caption-title">{current.title}</h3>
      <p className="pd-caption-desc">{current.desc}</p>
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
            <div className="pd-iphone-screen">
              <DeformedVectorMap showZones={step === 2} showRoute={step !== 2} />

              {/* ステータスバー＆ダイナミックアイランド */}
              <div className="pd-statusbar">
                <span>9:41</span>
                <div className="pd-island" />
                <span>5G</span>
              </div>

              {/* アプリ上部HUD */}
              <div className="pd-map-hud">
                <div className="rich-app-chip">
                  <img src="/polistep_logo_new.jpg?v=4" alt="" />
                  <span>{step === 2 ? 'チーム共有マップ' : '活動マップ'}</span>
                  <strong className="rich-count-tag">
                    {step === 0 ? (phase >= 3 ? '5件' : '4件') : step === 1 ? '🏢 12戸' : '3名稼働'}
                  </strong>
                </div>
                {step === 2 ? (
                  <span className="demo-zero-dup-pill">
                    <Users size={11} /> 重複 0件
                  </span>
                ) : (
                  <span className="rich-gps-chip">
                    <Navigation size={10} /> GPS
                  </span>
                )}
              </div>

              {/* ===== STEP 0: 3秒ピン記録 ===== */}
              {step === 0 && (
                <>
                  <TeardropPin color="#2563EB" icon={getActionIcon('absent', 11)} style={{ left: '22%', top: '38%' }} />
                  <TeardropPin color="#DC2626" icon={getActionIcon('poster', 11)} style={{ left: '78%', top: '58%' }} />
                  <TeardropPin color="#4F46E5" icon={getActionIcon('apartment', 11)} label="8戸" style={{ left: '24%', top: '63%' }} />

                  {phase >= 1 && phase < 3 && (
                    <div className="demo-tap-ripple" style={{ left: '52%', top: '44%' }}>
                      <span className="demo-tap-ring" />
                      <span className="demo-tap-core" />
                    </div>
                  )}

                  {phase >= 3 && (
                    <>
                      <TeardropPin color="#EA580C" icon={getActionIcon('talked', 11)} isNew style={{ left: '52%', top: '44%' }} />
                      <div className="rich-confirm-card pd-confirm-pos">
                        <span className="rich-confirm-check" style={{ background: '#EA580C' }}>
                          <Check size={12} strokeWidth={3} />
                        </span>
                        <div className="rich-confirm-texts">
                          <strong>対話・ご挨拶を記録</strong>
                          <span>通学路の安全について対話</span>
                        </div>
                      </div>
                    </>
                  )}

                  <div className={`demo-bottom-sheet pd-phone-sheet ${phase === 1 || phase === 2 ? 'is-open' : ''}`}>
                    <div className="demo-sheet-handle" />
                    <div className="demo-sheet-title">活動内容を選択</div>
                    <div className="demo-sheet-grid">
                      {ACTION_TYPES.map((act) => (
                        <div
                          key={act.id}
                          className={`demo-action-btn ${phase === 2 && act.id === 'talked' ? 'is-pressed' : ''}`}
                        >
                          <span className="demo-action-dotbox" style={{ background: act.bg, color: act.color }}>
                            {getActionIcon(act.id, 13)}
                          </span>
                          <span className="demo-action-texts">
                            <strong>{act.label}</strong>
                            <small>{act.sub}</small>
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {/* ===== STEP 1: マンション一括 ===== */}
              {step === 1 && (
                <>
                  <TeardropPin color="#2563EB" icon={getActionIcon('absent', 11)} style={{ left: '72%', top: '34%' }} />
                  <TeardropPin color="#EA580C" icon={getActionIcon('talked', 11)} style={{ left: '76%', top: '56%' }} />
                  <TeardropPin
                    color="#4F46E5"
                    icon={getActionIcon('apartment', 11)}
                    label={phase >= 3 ? '12戸 (対話4)' : 'マンション'}
                    isNew={phase >= 3}
                    style={{ left: '26%', top: '56%' }}
                  />

                  {phase >= 3 && (
                    <div className="rich-confirm-card pd-confirm-pos">
                      <span className="rich-confirm-check" style={{ background: '#4F46E5' }}>
                        <Building2 size={12} strokeWidth={2.5} />
                      </span>
                      <div className="rich-confirm-texts">
                        <strong>サンハイツ 12戸を保存</strong>
                        <span>302号室メモ＋留守8戸を1ピン集約</span>
                      </div>
                    </div>
                  )}

                  {/* マンション専用カウンターシート */}
                  <div className={`demo-bottom-sheet pd-phone-sheet ${phase === 1 || phase === 2 ? 'is-open' : ''}`}>
                    <div className="demo-sheet-handle" />
                    <div className="pd-apt-head">
                      <span>🏢 サンハイツ 2F〜4F</span>
                      <strong>計 {phase >= 2 ? '12' : '11'}戸</strong>
                    </div>
                    <div className="pd-apt-counters">
                      <div className={`pd-apt-box orange ${phase === 2 ? 'is-bump' : ''}`}>
                        <span>対話</span>
                        <strong>{phase >= 2 ? '4' : '3'}戸</strong>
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

              {/* ===== STEP 2: チーム即時同期 ===== */}
              {step === 2 && (
                <>
                  {teamEvents.slice(0, visibleTeamCount).map((ev) => (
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
                  {activeTeamFeed && (
                    <div className="demo-sync-feed pd-phone-feed">
                      <div className="demo-sync-feed-inner" key={`${activeTeamFeed.id}-${visibleTeamCount}`}>
                        <span className="rich-feed-avatar" style={{ background: activeTeamFeed.color }}>
                          {activeTeamFeed.initial}
                        </span>
                        <div className="demo-sync-text">
                          <strong>{activeTeamFeed.who} · {activeTeamFeed.area}</strong>
                          <span>{activeTeamFeed.text}</span>
                        </div>
                        <span className="demo-sync-time">同期済</span>
                      </div>
                    </div>
                  )}
                </>
              )}

              {/* 自動タッチカーソル */}
              <div
                className={`auto-touch-cursor ${cursorCfg.show ? 'is-show' : ''} ${cursorCfg.tap ? 'is-tap' : ''}`}
                style={{ left: `${cursorCfg.x}%`, top: `${cursorCfg.y}%` }}
              >
                <span className="auto-touch-ripple" />
                <span className="auto-touch-dot" />
              </div>

              <div className="pd-homebar" />
            </div>
          </div>
        </div>
      </div>

      {/* 右カラム（PC：タブ＋解説 / スマホ：直下に解説） */}
      <div className="pd-col-info">
        <div className="pd-desktop-only">{tabsBar}</div>
        {captionCard}
        <div className="pd-hint-row">
          <span className="pd-hint-dot" />
          <span>タブで画面と説明を切り替えできます</span>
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

/* ==========================================================================
   実務UI 個別デモA：1日ペース自動逆算（アークゲージ＋週間棒グラフ）
   ========================================================================== */
function PaceBoardDemo() {
  const presets = [
    { days: 90, done: 1020, target: 3000, week: [42, 56, 38, 64, 52, 84, 72] },
    { days: 60, done: 1500, target: 3000, week: [55, 68, 48, 76, 62, 92, 85] },
    { days: 30, done: 1980, target: 3000, week: [70, 82, 65, 90, 78, 98, 94] },
  ];
  const weekLabels = ['月', '火', '水', '木', '金', '土', '日'];
  const [presetIdx, setPresetIdx] = useState(1);
  const [tickBonus, setTickBonus] = useState(0);
  const manualUntilRef = useRef(0);

  useEffect(() => {
    const loop = setInterval(() => {
      if (Date.now() < manualUntilRef.current) return;
      setTickBonus((b) => (b >= 120 ? 0 : b + 40));
    }, 1700);
    return () => clearInterval(loop);
  }, []);

  const current = presets[presetIdx];
  const achieved = Math.min(current.target, current.done + tickBonus);
  const remaining = Math.max(0, current.target - achieved);
  const dailyQuota = Math.max(1, Math.ceil(remaining / current.days));
  const pct = Math.min(100, Math.round((achieved / current.target) * 100));

  const r = 46;
  const semiCircum = Math.PI * r;
  const dashOffset = semiCircum * (1 - pct / 100);

  return (
    <div className="rich-device-shell pace-shell">
      <div className="rich-pace-topbar">
        <span className="rich-pace-badge">
          <Flame size={12} /> 自動逆算
        </span>
        <div className="demo-quota-tabs">
          {presets.map((p, idx) => (
            <button
              key={p.days}
              type="button"
              className={`demo-quota-tab ${presetIdx === idx ? 'active' : ''}`}
              onClick={() => {
                manualUntilRef.current = Date.now() + 6000;
                setPresetIdx(idx);
                setTickBonus(0);
              }}
            >
              {p.days}日
            </button>
          ))}
        </div>
      </div>

      <div className="rich-pace-maincard">
        <div className="rich-pace-arc-wrap">
          <svg width="118" height="72" viewBox="0 0 118 72">
            <defs>
              <linearGradient id="pdArcGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#34D399" />
                <stop offset="60%" stopColor="#38BDF8" />
                <stop offset="100%" stopColor="#FDE047" />
              </linearGradient>
            </defs>
            <path d="M 13 60 A 46 46 0 0 1 105 60" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="10" strokeLinecap="round" />
            <path
              d="M 13 60 A 46 46 0 0 1 105 60"
              fill="none"
              stroke="url(#pdArcGrad)"
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={semiCircum}
              strokeDashoffset={dashOffset}
              style={{ transition: 'stroke-dashoffset 0.6s cubic-bezier(0.22, 1, 0.36, 1)' }}
            />
          </svg>
          <div className="rich-pace-arc-val">
            <strong>{pct}%</strong>
            <span>達成</span>
          </div>
        </div>
        <div className="rich-pace-numbers">
          <div className="rich-pace-kicker">1日のペース目安</div>
          <div className="rich-pace-big">
            <small>約</small>
            <strong>{dailyQuota}</strong>
            <small>件/日</small>
          </div>
          <div className="rich-pace-sub">
            {achieved.toLocaleString()} / {current.target.toLocaleString()}件（残 {remaining.toLocaleString()}）
          </div>
        </div>
      </div>

      <div className="rich-week-card">
        <div className="rich-week-head">
          <span>今週の活動リズム</span>
          <button
            type="button"
            className="demo-mini-add-btn"
            onClick={() => {
              manualUntilRef.current = Date.now() + 6000;
              setTickBonus((b) => (b >= 300 ? 0 : b + 60));
            }}
          >
            ＋60件テスト
          </button>
        </div>
        <div className="rich-week-bars">
          {current.week.map((val, i) => {
            const boosted = Math.min(100, val + (i === 6 ? Math.round(tickBonus / 8) : 0));
            return (
              <div key={weekLabels[i]} className="rich-week-col">
                <div className="rich-week-track">
                  <div className={`rich-week-fill ${i >= 5 ? 'is-peak' : ''}`} style={{ height: `${boosted}%` }} />
                </div>
                <span>{weekLabels[i]}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
   実務UI 個別デモB：30秒SNS日報（ダーク⇔写真背景シマー切替）
   ========================================================================== */
function SnsReportPanelDemo() {
  const [withPhotoBg, setWithPhotoBg] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [shared, setShared] = useState(false);
  const manualUntilRef = useRef(0);

  const triggerToggle = (nextVal) => {
    setGenerating(true);
    setShared(false);
    setTimeout(() => {
      setWithPhotoBg((prev) => (typeof nextVal === 'boolean' ? nextVal : !prev));
      setGenerating(false);
    }, 360);
  };

  useEffect(() => {
    const loop = setInterval(() => {
      if (Date.now() < manualUntilRef.current) return;
      triggerToggle();
    }, 2600);
    return () => clearInterval(loop);
  }, []);

  return (
    <div className="rich-device-shell sns-shell">
      <div className="demo-sns-controls">
        <button
          type="button"
          className={`demo-sns-chip ${!withPhotoBg ? 'active' : ''}`}
          onClick={() => {
            manualUntilRef.current = Date.now() + 6000;
            triggerToggle(false);
          }}
        >
          <Sparkles size={12} /> ダーク
        </button>
        <button
          type="button"
          className={`demo-sns-chip ${withPhotoBg ? 'active' : ''}`}
          onClick={() => {
            manualUntilRef.current = Date.now() + 6000;
            triggerToggle(true);
          }}
        >
          <ImageIcon size={12} /> 写真合成
        </button>
        <button
          type="button"
          className="demo-sns-share-btn"
          onClick={() => {
            manualUntilRef.current = Date.now() + 4500;
            setShared(true);
            setTimeout(() => setShared(false), 1800);
          }}
        >
          {shared ? <><Check size={12} /> 保存OK</> : <><Share2 size={12} /> シェア</>}
        </button>
      </div>

      <div className={`demo-sns-card rich-sns-card ${withPhotoBg ? 'has-photo' : ''} ${generating ? 'is-shimmer' : ''}`}>
        {withPhotoBg && <img src="/story4_success.jpg" alt="" aria-hidden="true" className="demo-sns-photo-bg" />}
        <div className="demo-sns-card-inner">
          <div className="rich-sns-top">
            <img src="/polistep_logo_new.jpg?v=4" alt="" className="rich-sns-mini-logo" />
            <div>
              <div className="demo-sns-kicker">POLISTEP REPORT</div>
              <div className="demo-sns-title">本日の活動レポート</div>
            </div>
          </div>

          <div className="demo-sns-kpi-box">
            <div className="demo-sns-kpi-head blue">🤝 訪問・ご挨拶</div>
            <div className="demo-sns-kpi-cols">
              <div><span>本日</span><strong className="gold">14<small>件</small></strong></div>
              <div className="divider" />
              <div><span>累計</span><strong>1,280<small>件</small></strong></div>
              <div className="divider" />
              <div><span>目標</span><strong>3,000<small>件</small></strong></div>
            </div>
            <div className="demo-sns-bar"><span style={{ width: '43%', background: '#0EA5E9' }} /></div>
          </div>

          <div className="demo-sns-kpi-box">
            <div className="demo-sns-kpi-head amber">📄 ビラ・チラシ</div>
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

      <div className="rich-sns-channels">
        <span className="rich-ch-pill x">𝕏 ポスト</span>
        <span className="rich-ch-pill line">LINE 陣営共有</span>
        <span className="rich-ch-pill ig">Instagram</span>
      </div>
    </div>
  );
}

/* ==========================================================================
   実務UI 個別デモC：LINEで専用URL共有モック（PoliDash スタイル完全再現）
   ========================================================================== */
function LineSharePanelDemo() {
  const [opened, setOpened] = useState(false);

  useEffect(() => {
    setOpened(false);
    const t1 = setTimeout(() => setOpened(true), 1700);
    const t2 = setTimeout(() => setOpened(false), 4500);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  return (
    <div className="pd-line-shell">
      {/* LINE トーク風ヘッダー */}
      <div className="pd-line-header">
        <div className="pd-line-title">
          <span className="pd-line-group-dot" />
          <strong>地域活動チーム（6）</strong>
        </div>
        <span className="pd-line-tag">登録・アプリ不要</span>
      </div>

      {/* トークエリア */}
      <div className="pd-line-chat">
        {/* 管理者（右側グリーン吹き出し） */}
        <div className="pd-line-row right">
          <div className="pd-line-bubble mine">
            <p>本日の活動マップURLです！<br />ログイン不要でそのままピン留めできます👇</p>
            <button
              type="button"
              onClick={() => setOpened((v) => !v)}
              className="pd-line-link-card"
            >
              <img src="/polistep_logo_new.jpg?v=4" alt="" />
              <div>
                <strong>PoliStep 専用活動マップ</strong>
                <span>polistep.jp/m/team-2027</span>
              </div>
              <Send size={13} />
            </button>
          </div>
        </div>

        {/* スタッフ返信（左側白吹き出し） */}
        <div className={`pd-line-row left ${opened ? 'is-visible' : ''}`}>
          <span className="pd-line-avatar">佐</span>
          <div className="pd-line-bubble other">
            <div className="pd-line-opened-chip">
              <Smartphone size={12} /> 3秒でマップ参加完了！
            </div>
            <p>開けました！今すぐ北エリアから回ります🏃‍♂️</p>
          </div>
        </div>
      </div>

      {/* 下部メリットバー */}
      <div className="pd-line-footer">
        <span>✓ スタッフの会員登録ゼロ</span>
        <span>✓ ブラウザだけで即稼働</span>
      </div>
    </div>
  );
}

/* ==========================================================================
   統一タブ切替②：管理・発信の実務UI 3選（PC2カラム / スマホ1画面収容）
   ========================================================================== */
const FEATURE_DURATION = 5400;

const FEATURE_TABS = [
  {
    idx: 0,
    tabLabel: '① ペース逆算',
    badge: 'POINT 01 · 迷わない目標設計',
    badgeStyle: { background: '#FFF7ED', color: '#C2410C', borderColor: '#FED7AA' },
    title: '決戦日から「1日の目安」を自動逆算',
    desc: '目標日と件数を入れるだけで、今日あと何件動くべきか進捗ゲージと週間グラフでひと目でわかります。',
  },
  {
    idx: 1,
    tabLabel: '② 30秒SNS日報',
    badge: 'POINT 02 · 発信の自動化',
    badgeStyle: { background: '#FAF5FF', color: '#6D28D9', borderColor: '#E9D5FF' },
    title: '活動ログを1タップでSNSレポート画像に',
    desc: '実績の縦型画像を自動合成。現場写真の背景合成もワンタップで、毎晩のXやLINE報告が30秒で終わります。',
  },
  {
    idx: 2,
    tabLabel: '③ LINE共有',
    badge: 'POINT 03 · アプリ不要',
    badgeStyle: { background: '#ECFDF5', color: '#047857', borderColor: '#A7F3D0' },
    title: 'LINEで専用URLを送るだけでチーム稼働',
    desc: 'ボランティアのアカウント作成やアプリDLは不要。URLをタップした瞬間から同じ地図に記録できます。',
  },
];

export function TabbedFeatureShowcase() {
  const [activeTab, setActiveTab] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);

  useEffect(() => {
    if (!autoPlay) return;
    const t = setTimeout(() => {
      setActiveTab((prev) => (prev + 1) % 3);
    }, FEATURE_DURATION);
    return () => clearTimeout(t);
  }, [activeTab, autoPlay]);

  const current = FEATURE_TABS[activeTab];

  const tabsBar = (
    <div className="pd-tab-bar" role="tablist" aria-label="実務UIデモ切替">
      {FEATURE_TABS.map((tab) => {
        const active = activeTab === tab.idx;
        return (
          <button
            key={tab.idx}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => {
              setAutoPlay(false);
              setActiveTab(tab.idx);
            }}
            className={`pd-tab-btn ${active ? 'active' : ''}`}
          >
            <span>{tab.tabLabel}</span>
            {active && autoPlay && (
              <span
                key={`feat-prog-${activeTab}`}
                className="pd-tab-prog"
                style={{ animationDuration: `${FEATURE_DURATION}ms` }}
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

      {/* 左カラム（PC）：切り替わる実務UI画面 */}
      <div className="pd-col-visual">
        <div className="pd-panel-stage">
          <div key={`panel-${activeTab}`} className="is-fade-in" style={{ width: '100%' }}>
            {activeTab === 0 && <PaceBoardDemo />}
            {activeTab === 1 && <SnsReportPanelDemo />}
            {activeTab === 2 && <LineSharePanelDemo />}
          </div>
        </div>
      </div>

      {/* 右カラム（PC：タブ＋解説 / スマホ：直下に解説） */}
      <div className="pd-col-info">
        <div className="pd-desktop-only">{tabsBar}</div>
        <div key={`feat-cap-${activeTab}`} className="pd-caption-card is-fade-in">
          <span className="pd-caption-badge" style={current.badgeStyle}>
            {current.badge}
          </span>
          <h3 className="pd-caption-title">{current.title}</h3>
          <p className="pd-caption-desc">{current.desc}</p>
        </div>
        <div className="pd-hint-row">
          <span className="pd-hint-dot orange" />
          <span>タブで画面と説明を切り替えできます</span>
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
