import React, { useState, useEffect, useRef } from 'react';
import { MapPin, Check, Sparkles, Share2, Users, Flame, Image as ImageIcon, Navigation, Building2, MessageCircle, Mail, Pin } from 'lucide-react';

const ACTION_TYPES = [
  { id: 'absent', label: '留守', sub: 'チラシ投函', color: '#2563EB', bg: '#EFF6FF', note: 'ポスティング完了' },
  { id: 'talked', label: '対話・挨拶', sub: 'メモ記録', color: '#EA580C', bg: '#FFF7ED', note: '通学路の安全について対話' },
  { id: 'poster', label: 'ポスター', sub: '貼付・許可', color: '#DC2626', bg: '#FEF2F2', note: '掲示OK・貼付完了' },
  { id: 'apartment', label: 'マンション', sub: '戸数まとめ', color: '#4F46E5', bg: '#EEF2FF', note: 'サンハイツ 12戸記録' },
];

/* ==========================================================================
   高精細・立体デフォルメ街並みSVGマップ（川・公園・立体建物・幹線道路・駅前）
   ========================================================================== */
function DeformedVectorMap({ showZones = false, showRoute = true }) {
  return (
    <svg
      className="rich-vector-map"
      viewBox="0 0 420 320"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="riverGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#BAE6FD" />
          <stop offset="50%" stopColor="#7DD3FC" />
          <stop offset="100%" stopColor="#BAE6FD" />
        </linearGradient>
        <linearGradient id="parkGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#DCFCE7" />
          <stop offset="100%" stopColor="#BBF7D0" />
        </linearGradient>
        <radialGradient id="gpsBeam" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#0EA5E9" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#0EA5E9" stopOpacity="0" />
        </radialGradient>
        <filter id="bldgShadow" x="-10%" y="-10%" width="130%" height="130%">
          <feDropShadow dx="0" dy="2" stdDeviation="1.5" floodColor="#64748B" floodOpacity="0.14" />
        </filter>
      </defs>

      {/* ベース地表 */}
      <rect width="420" height="320" fill="#F1F5F9" />

      {/* 公園エリア（左上・右下） */}
      <rect x="18" y="22" width="108" height="72" rx="14" fill="url(#parkGrad)" />
      <circle cx="42" cy="46" r="11" fill="#86EFAC" opacity="0.85" />
      <circle cx="58" cy="39" r="8" fill="#4ADE80" opacity="0.65" />
      <circle cx="96" cy="70" r="10" fill="#86EFAC" opacity="0.8" />
      <circle cx="108" cy="56" r="7" fill="#4ADE80" opacity="0.6" />

      <rect x="292" y="182" width="112" height="76" rx="14" fill="url(#parkGrad)" />
      <circle cx="322" cy="212" r="12" fill="#86EFAC" opacity="0.85" />
      <circle cx="342" cy="224" r="9" fill="#4ADE80" opacity="0.65" />
      <circle cx="378" cy="204" r="10" fill="#86EFAC" opacity="0.8" />

      {/* 緩やかにカーブする川 */}
      <path
        d="M -10 278 Q 110 256, 215 268 T 435 248 L 435 284 Q 320 296, 215 292 T -10 306 Z"
        fill="url(#riverGrad)"
      />
      <path
        d="M -10 278 Q 110 256, 215 268 T 435 248"
        fill="none"
        stroke="#38BDF8"
        strokeWidth="1.5"
        opacity="0.45"
      />

      {/* チーム担当ゾーン（TeamSyncDemo 用） */}
      {showZones && (
        <g opacity="0.9">
          <rect x="24" y="28" width="152" height="106" rx="18" fill="#2563EB" fillOpacity="0.09" stroke="#3B82F6" strokeOpacity="0.35" strokeDasharray="5 4" strokeWidth="1.5" />
          <rect x="192" y="96" width="146" height="108" rx="18" fill="#EA580C" fillOpacity="0.09" stroke="#F97316" strokeOpacity="0.4" strokeDasharray="5 4" strokeWidth="1.5" />
          <rect x="268" y="148" width="132" height="96" rx="18" fill="#4F46E5" fillOpacity="0.09" stroke="#6366F1" strokeOpacity="0.35" strokeDasharray="5 4" strokeWidth="1.5" />
        </g>
      )}

      {/* 立体建物ブロック群（影＋上面2レイヤー） */}
      <g filter="url(#bldgShadow)">
        {/* 上部エリアの住宅・ビル */}
        <rect x="150" y="24" width="38" height="24" rx="5" fill="#FFFFFF" stroke="#E2E8F0" />
        <rect x="196" y="24" width="28" height="34" rx="5" fill="#FFFFFF" stroke="#E2E8F0" />
        <rect x="248" y="20" width="46" height="28" rx="6" fill="#E0F2FE" stroke="#BAE6FD" />
        <rect x="304" y="22" width="36" height="32" rx="5" fill="#FFFFFF" stroke="#E2E8F0" />
        <rect x="350" y="24" width="48" height="28" rx="6" fill="#FFFFFF" stroke="#E2E8F0" />

        {/* 中央・駅前エリア */}
        <rect x="24" y="114" width="44" height="30" rx="6" fill="#FFFFFF" stroke="#E2E8F0" />
        <rect x="78" y="116" width="42" height="26" rx="5" fill="#FFFFFF" stroke="#E2E8F0" />
        <rect x="148" y="72" width="48" height="32" rx="6" fill="#FFFFFF" stroke="#E2E8F0" />
        <rect x="248" y="68" width="52" height="34" rx="7" fill="#FFFFFF" stroke="#CBD5E1" />
        <rect x="312" y="70" width="44" height="30" rx="5" fill="#FFFFFF" stroke="#E2E8F0" />
        <rect x="366" y="74" width="38" height="36" rx="6" fill="#FFFFFF" stroke="#E2E8F0" />

        {/* 下部住宅街・マンション */}
        <rect x="22" y="170" width="52" height="34" rx="6" fill="#EEF2FF" stroke="#C7D2FE" />
        <rect x="86" y="172" width="38" height="28" rx="5" fill="#FFFFFF" stroke="#E2E8F0" />
        <rect x="148" y="156" width="44" height="36" rx="6" fill="#FFFFFF" stroke="#E2E8F0" />
        <rect x="150" y="204" width="40" height="28" rx="5" fill="#FFFFFF" stroke="#E2E8F0" />
        <rect x="244" y="152" width="36" height="38" rx="6" fill="#FFFFFF" stroke="#E2E8F0" />
        <rect x="242" y="202" width="38" height="32" rx="5" fill="#FFFFFF" stroke="#E2E8F0" />
        <rect x="38" y="218" width="46" height="28" rx="5" fill="#FFFFFF" stroke="#E2E8F0" />
        <rect x="94" y="216" width="36" height="30" rx="5" fill="#FFFFFF" stroke="#E2E8F0" />
      </g>

      {/* 生活道路（白い細道） */}
      <g fill="none" stroke="#FFFFFF" strokeWidth="7" strokeLinecap="round">
        <path d="M 136 0 L 136 266" />
        <path d="M 294 0 L 294 260" />
        <path d="M 0 106 L 420 106" />
        <path d="M 0 202 L 294 202" />
      </g>

      {/* 幹線道路（縁取り＋淡いクリームイエロー） */}
      <path d="M 216 -10 L 228 330" fill="none" stroke="#E2E8F0" strokeWidth="18" />
      <path d="M 216 -10 L 228 330" fill="none" stroke="#FEF9C3" strokeWidth="13" />
      <path d="M 216 -10 L 228 330" fill="none" stroke="#FDE047" strokeWidth="1.2" strokeDasharray="6 6" opacity="0.7" />

      <path d="M -10 144 Q 210 132, 430 120" fill="none" stroke="#E2E8F0" strokeWidth="16" />
      <path d="M -10 144 Q 210 132, 430 120" fill="none" stroke="#FEF9C3" strokeWidth="11" />

      {/* 駅前ロータリー */}
      <circle cx="222" cy="133" r="18" fill="#FEF9C3" stroke="#E2E8F0" strokeWidth="3" />
      <circle cx="222" cy="133" r="7" fill="#DCFCE7" stroke="#86EFAC" strokeWidth="1.5" />

      {/* 鉄道ライン */}
      <path d="M -10 190 Q 210 176, 430 156" fill="none" stroke="#94A3B8" strokeWidth="3.5" />
      <path d="M -10 190 Q 210 176, 430 156" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeDasharray="7 7" />

      {/* 駅バッジ */}
      <g transform="translate(248, 108)">
        <rect x="0" y="0" width="54" height="18" rx="9" fill="#0F172A" opacity="0.82" />
        <circle cx="10" cy="9" r="3" fill="#38BDF8" />
        <text x="17" y="12.5" fill="#FFFFFF" fontSize="8.5" fontWeight="800" fontFamily="sans-serif">中央駅</text>
      </g>

      {/* 歩行軌跡の青い破線ルート */}
      {showRoute && (
        <>
          <path
            d="M 96 108 L 136 108 L 136 140 L 220 133 L 224 180 L 178 180"
            fill="none"
            stroke="#0EA5E9"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="6 6"
            opacity="0.72"
            className="rich-map-route"
          />
          {/* 現在地GPSレーダー */}
          <circle cx="220" cy="133" r="34" fill="url(#gpsBeam)" />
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
        <div className="rich-teardrop" style={{ '--pin-color': color }}>
          <svg width="32" height="38" viewBox="0 0 32 38" fill="none">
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

function getActionIcon(id, size = 12) {
  if (id === 'absent') return <Mail size={size} strokeWidth={2.5} />;
  if (id === 'talked') return <MessageCircle size={size} strokeWidth={2.5} />;
  if (id === 'poster') return <Pin size={size} strokeWidth={2.5} />;
  return <Building2 size={size} strokeWidth={2.5} />;
}

/* ==========================================================================
   1. 地図ワンタップ記録（立体スマホフレーム＋高精細デフォルメ街並み＋自動操作）
   ========================================================================== */
export function MapTapDemo() {
  const initialPins = [
    { id: 1, x: 23, y: 34, type: 'absent', color: '#2563EB', label: '' },
    { id: 2, x: 74, y: 28, type: 'talked', color: '#EA580C', label: '' },
    { id: 3, x: 78, y: 58, type: 'poster', color: '#DC2626', label: '' },
    { id: 4, x: 24, y: 63, type: 'apartment', color: '#4F46E5', label: '8戸' },
  ];

  const [pins, setPins] = useState(initialPins);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [pendingSpot, setPendingSpot] = useState(null);
  const [pressedAction, setPressedAction] = useState(null);
  const [confirmCard, setConfirmCard] = useState(null);
  const [cursor, setCursor] = useState({ x: 64, y: 50, visible: false, tap: false });
  const manualPauseUntilRef = useRef(0);
  const stepIdxRef = useRef(0);
  const timersRef = useRef([]);

  const clearTimers = () => {
    timersRef.current.forEach((t) => clearTimeout(t));
    timersRef.current = [];
  };

  useEffect(() => {
    const spots = [
      { x: 52, y: 42, action: ACTION_TYPES[1], btnX: 73, btnY: 66 },
      { x: 40, y: 32, action: ACTION_TYPES[0], btnX: 28, btnY: 66 },
      { x: 61, y: 48, action: ACTION_TYPES[3], btnX: 73, btnY: 84 },
    ];

    const runCycle = () => {
      if (Date.now() < manualPauseUntilRef.current) return;
      clearTimers();
      const s = spots[stepIdxRef.current % spots.length];
      stepIdxRef.current += 1;

      setConfirmCard(null);
      setCursor({ x: s.x, y: s.y, visible: true, tap: false });
      timersRef.current.push(
        setTimeout(() => {
          setCursor({ x: s.x, y: s.y, visible: true, tap: true });
          setPendingSpot({ x: s.x, y: s.y });
        }, 420)
      );
      timersRef.current.push(
        setTimeout(() => {
          setSheetOpen(true);
          setCursor({ x: s.btnX, y: s.btnY, visible: true, tap: false });
        }, 840)
      );
      timersRef.current.push(
        setTimeout(() => {
          setCursor({ x: s.btnX, y: s.btnY, visible: true, tap: true });
          setPressedAction(s.action.id);
        }, 1480)
      );
      timersRef.current.push(
        setTimeout(() => {
          setPins((prev) => [
            ...(prev.length >= 7 ? initialPins : prev),
            {
              id: Date.now(),
              x: s.x,
              y: s.y,
              type: s.action.id,
              color: s.action.color,
              label: s.action.id === 'apartment' ? '12戸' : '',
              isNew: true,
            },
          ]);
          setSheetOpen(false);
          setPendingSpot(null);
          setPressedAction(null);
          setCursor((c) => ({ ...c, visible: false, tap: false }));
          setConfirmCard({ title: s.action.label, note: s.action.note, color: s.action.color });
        }, 1860)
      );
      timersRef.current.push(setTimeout(() => setConfirmCard(null), 3700));
    };

    const startTimer = setTimeout(runCycle, 550);
    const loop = setInterval(runCycle, 4500);
    return () => {
      clearTimeout(startTimer);
      clearInterval(loop);
      clearTimers();
    };
  }, []);

  const handleMapClick = (e) => {
    manualPauseUntilRef.current = Date.now() + 7500;
    clearTimers();
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(14, Math.min(86, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(22, Math.min(68, ((e.clientY - rect.top) / rect.height) * 100));
    setCursor({ x, y, visible: false, tap: false });
    setConfirmCard(null);
    setPendingSpot({ x, y });
    setSheetOpen(true);
  };

  const handleSelectAction = (action, e) => {
    e.stopPropagation();
    manualPauseUntilRef.current = Date.now() + 6500;
    clearTimers();
    const spot = pendingSpot || { x: 52, y: 42 };
    setPins((prev) => [
      ...(prev.length >= 9 ? initialPins : prev),
      {
        id: Date.now(),
        x: spot.x,
        y: spot.y,
        type: action.id,
        color: action.color,
        label: action.id === 'apartment' ? '10戸' : '',
        isNew: true,
      },
    ]);
    setSheetOpen(false);
    setPendingSpot(null);
    setConfirmCard({ title: action.label, note: action.note, color: action.color });
    timersRef.current.push(setTimeout(() => setConfirmCard(null), 2600));
  };

  return (
    <div className="rich-stage stage-sky">
      <div className="rich-stage-glow sky" />
      <div
        className="rich-device-shell map-shell"
        onClick={handleMapClick}
        role="region"
        aria-label="地図ワンタップ操作デモ"
      >
        <DeformedVectorMap showRoute />

        {/* アプリ風トップバー */}
        <div className="rich-map-topbar" onClick={(e) => e.stopPropagation()}>
          <div className="rich-app-chip">
            <img src="/polistep_logo_new.jpg?v=4" alt="" />
            <span>活動マップ</span>
            <strong className="rich-count-tag">{pins.length}件</strong>
          </div>
          <span className="rich-gps-chip">
            <Navigation size={11} /> GPS連動
          </span>
        </div>

        {/* 立体ティアドロップピン */}
        {pins.map((pin) => (
          <TeardropPin
            key={pin.id}
            color={pin.color}
            icon={getActionIcon(pin.type, 12)}
            label={pin.label}
            isNew={pin.isNew}
            style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
          />
        ))}

        {/* タップ波紋 */}
        {pendingSpot && (
          <div className="demo-tap-ripple" style={{ left: `${pendingSpot.x}%`, top: `${pendingSpot.y}%` }}>
            <span className="demo-tap-ring" />
            <span className="demo-tap-core" />
          </div>
        )}

        {/* リッチな記録完了カード */}
        {confirmCard && (
          <div className="rich-confirm-card" onClick={(e) => e.stopPropagation()}>
            <span className="rich-confirm-check" style={{ background: confirmCard.color }}>
              <Check size={13} strokeWidth={3} />
            </span>
            <div className="rich-confirm-texts">
              <strong>{confirmCard.title}を記録</strong>
              <span>{confirmCard.note}</span>
            </div>
          </div>
        )}

        {/* グラスモーフィズム操作ボトムシート */}
        <div
          className={`demo-bottom-sheet rich-sheet ${sheetOpen ? 'is-open' : ''}`}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="demo-sheet-handle" />
          <div className="demo-sheet-title">タップしてピン留め</div>
          <div className="demo-sheet-grid">
            {ACTION_TYPES.map((act) => (
              <button
                key={act.id}
                type="button"
                className={`demo-action-btn ${pressedAction === act.id ? 'is-pressed' : ''}`}
                onClick={(e) => handleSelectAction(act, e)}
              >
                <span className="demo-action-dotbox" style={{ background: act.bg, color: act.color }}>
                  {getActionIcon(act.id, 14)}
                </span>
                <span className="demo-action-texts">
                  <strong>{act.label}</strong>
                  <small>{act.sub}</small>
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* 自動指カーソル */}
        <div
          className={`auto-touch-cursor ${cursor.visible ? 'is-show' : ''} ${cursor.tap ? 'is-tap' : ''}`}
          style={{ left: `${cursor.x}%`, top: `${cursor.y}%` }}
        >
          <span className="auto-touch-ripple" />
          <span className="auto-touch-dot" />
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
   2. 自動逆算ペース管理（発光アークゲージ＋7日間アクティビティ棒グラフ）
   ========================================================================== */
export function QuotaCalcDemo() {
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
    }, 1800);
    return () => clearInterval(loop);
  }, []);

  const current = presets[presetIdx];
  const achieved = Math.min(current.target, current.done + tickBonus);
  const remaining = Math.max(0, current.target - achieved);
  const dailyQuota = Math.max(1, Math.ceil(remaining / current.days));
  const pct = Math.min(100, Math.round((achieved / current.target) * 100));

  // 半円アークゲージ計算
  const r = 46;
  const semiCircum = Math.PI * r;
  const dashOffset = semiCircum * (1 - pct / 100);

  return (
    <div className="rich-stage stage-amber">
      <div className="rich-stage-glow amber" />
      <div className="rich-device-shell pace-shell" role="region" aria-label="1日ペース自動逆算デモ">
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

        {/* 立体グラデーション＆発光SVGアークゲージカード */}
        <div className="rich-pace-maincard">
          <div className="rich-pace-arc-wrap">
            <svg width="118" height="72" viewBox="0 0 118 72">
              <defs>
                <linearGradient id="arcGrad" x1="0%" y1="0%" x2="100%" y2="0%">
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
                stroke="url(#arcGrad)"
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={semiCircum}
                strokeDashoffset={dashOffset}
                style={{ transition: 'stroke-dashoffset 0.65s cubic-bezier(0.22, 1, 0.36, 1)' }}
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

        {/* 週間アクティビティミニ棒グラフ */}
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
              const isPeak = i >= 5;
              return (
                <div key={weekLabels[i]} className="rich-week-col">
                  <div className="rich-week-track">
                    <div
                      className={`rich-week-fill ${isPeak ? 'is-peak' : ''}`}
                      style={{ height: `${boosted}%` }}
                    />
                  </div>
                  <span>{weekLabels[i]}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
   3. 30秒SNS日報（立体浮遊レポートカード＋写真オーバーレイ＋SNSシェア演出）
   ========================================================================== */
export function SnsReportDemo() {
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
    }, 380);
  };

  useEffect(() => {
    const loop = setInterval(() => {
      if (Date.now() < manualUntilRef.current) return;
      triggerToggle();
    }, 3400);
    return () => clearInterval(loop);
  }, []);

  return (
    <div className="rich-stage stage-violet">
      <div className="rich-stage-glow violet" />
      <div className="rich-device-shell sns-shell" role="region" aria-label="SNS日報画像生成デモ">
        <div className="demo-sns-controls">
          <button
            type="button"
            className={`demo-sns-chip ${!withPhotoBg ? 'active' : ''}`}
            onClick={() => {
              manualUntilRef.current = Date.now() + 7000;
              triggerToggle(false);
            }}
          >
            <Sparkles size={12} /> ダーク
          </button>
          <button
            type="button"
            className={`demo-sns-chip ${withPhotoBg ? 'active' : ''}`}
            onClick={() => {
              manualUntilRef.current = Date.now() + 7000;
              triggerToggle(true);
            }}
          >
            <ImageIcon size={12} /> 写真合成
          </button>
          <button
            type="button"
            className="demo-sns-share-btn"
            onClick={() => {
              manualUntilRef.current = Date.now() + 5000;
              setShared(true);
              setTimeout(() => setShared(false), 1800);
            }}
          >
            {shared ? <><Check size={12} /> 保存OK</> : <><Share2 size={12} /> シェア</>}
          </button>
        </div>

        {/* 立体レポートカード */}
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

        {/* 下部SNS出力先バッジ */}
        <div className="rich-sns-channels">
          <span className="rich-ch-pill x">𝕏 ポスト</span>
          <span className="rich-ch-pill line">LINE 陣営共有</span>
          <span className="rich-ch-pill ig">Instagram</span>
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
   4. チームリアルタイム同期（3エリア担当ゾーン＋立体アバターピン＋ライブ通知）
   ========================================================================== */
export function TeamSyncDemo() {
  const streamEvents = [
    { id: 's1', x: 26, y: 31, color: '#2563EB', initial: '田', who: 'スタッフ田中', area: '北エリア', text: '留守・チラシ投函を記録' },
    { id: 's2', x: 58, y: 45, color: '#EA580C', initial: '佐', who: 'スタッフ佐藤', area: '中央駅前', text: '対話メモをリアルタイム共有' },
    { id: 's3', x: 76, y: 60, color: '#4F46E5', initial: '本', who: '候補者 本人', area: '南住宅街', text: 'マンション12戸をまとめて記録' },
  ];

  const [step, setStep] = useState(1);

  useEffect(() => {
    const loop = setInterval(() => {
      setStep((prev) => (prev >= streamEvents.length ? 1 : prev + 1));
    }, 1750);
    return () => clearInterval(loop);
  }, []);

  const visibleStreamPins = streamEvents.slice(0, step);
  const liveFeed = streamEvents[step - 1];

  return (
    <div className="rich-stage stage-emerald">
      <div className="rich-stage-glow emerald" />
      <div
        className="rich-device-shell team-shell"
        onClick={() => setStep((prev) => (prev >= streamEvents.length ? 1 : prev + 1))}
        role="region"
        aria-label="チームリアルタイム同期デモ"
      >
        <DeformedVectorMap showZones showRoute={false} />

        {/* 上部ライブステータス */}
        <div className="rich-map-topbar">
          <span className="demo-live-sync-pill">
            <span className="demo-live-dot" /> LIVE 3名同期中
          </span>
          <span className="demo-zero-dup-pill">
            <Users size={12} /> 重複 0件
          </span>
        </div>

        {/* リアルタイム出現アバターピン */}
        {visibleStreamPins.map((ev) => (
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

        {/* 下部ライブ通知カード */}
        {liveFeed && (
          <div className="demo-sync-feed">
            <div className="demo-sync-feed-inner" key={`${liveFeed.id}-${step}`}>
              <span className="rich-feed-avatar" style={{ background: liveFeed.color }}>
                {liveFeed.initial}
              </span>
              <div className="demo-sync-text">
                <strong>{liveFeed.who} · {liveFeed.area}</strong>
                <span>{liveFeed.text}</span>
              </div>
              <span className="demo-sync-time">同期済</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
