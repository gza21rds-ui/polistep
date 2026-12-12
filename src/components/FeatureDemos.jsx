import React, { useState, useEffect, useRef } from 'react';
import { MapPin, Check, Sparkles, Share2, Users, RefreshCw, Flame, Image as ImageIcon } from 'lucide-react';

const ACTION_TYPES = [
  { id: 'absent', label: '留守', sub: 'チラシ投函', color: '#2563EB', bg: '#EFF6FF', emoji: '📩' },
  { id: 'talked', label: '対話・挨拶', sub: 'メモ記録', color: '#EA580C', bg: '#FFF7ED', emoji: '🤝' },
  { id: 'poster', label: 'ポスター', sub: '許可・貼付', color: '#DC2626', bg: '#FEF2F2', emoji: '📌' },
  { id: 'apartment', label: 'マンション', sub: '戸数まとめ', color: '#4F46E5', bg: '#EEF2FF', emoji: '🏢' },
];

/* ==========================================================================
   1. 地図ワンタップ記録 ライブ操作デモ
   ========================================================================== */
export function MapTapDemo() {
  const initialPins = [
    { id: 1, x: 24, y: 34, color: '#0284C7', label: '' },
    { id: 2, x: 68, y: 28, color: '#EA580C', label: '' },
    { id: 3, x: 78, y: 58, color: '#DC2626', label: '' },
    { id: 4, x: 34, y: 62, color: '#4F46E5', label: '🏢 8戸' },
  ];

  const [pins, setPins] = useState(initialPins);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [pendingSpot, setPendingSpot] = useState(null); // { x, y }
  const [pressedAction, setPressedAction] = useState(null);
  const [toast, setToast] = useState('');
  const [isHovered, setIsHovered] = useState(false);
  const timersRef = useRef([]);

  const clearTimers = () => {
    timersRef.current.forEach((t) => clearTimeout(t));
    timersRef.current = [];
  };

  useEffect(() => () => clearTimers(), []);

  // ホバー時に「地図タップ → シート展開 → 種別タップ → ピン設置」を自動デモ再生
  const runAutoSequence = () => {
    clearTimers();
    const spots = [
      { x: 52, y: 42, action: ACTION_TYPES[1] },
      { x: 40, y: 30, action: ACTION_TYPES[0] },
      { x: 63, y: 48, action: ACTION_TYPES[3] },
    ];
    const nextSpot = spots[pins.length % spots.length];

    setPendingSpot({ x: nextSpot.x, y: nextSpot.y });
    setPressedAction(null);
    setToast('');

    timersRef.current.push(
      setTimeout(() => {
        setSheetOpen(true);
      }, 260)
    );
    timersRef.current.push(
      setTimeout(() => {
        setPressedAction(nextSpot.action.id);
      }, 950)
    );
    timersRef.current.push(
      setTimeout(() => {
        setPins((prev) => {
          const base = prev.length >= 9 ? initialPins : prev;
          return [
            ...base,
            {
              id: Date.now(),
              x: nextSpot.x,
              y: nextSpot.y,
              color: nextSpot.action.color,
              label: nextSpot.action.id === 'apartment' ? '🏢 12戸' : '',
              isNew: true,
            },
          ];
        });
        setSheetOpen(false);
        setPendingSpot(null);
        setPressedAction(null);
        setToast(`${nextSpot.action.emoji} ${nextSpot.action.label}を記録しました`);
      }, 1300)
    );
    timersRef.current.push(
      setTimeout(() => {
        setToast('');
      }, 2900)
    );
  };

  const handleMouseEnter = () => {
    setIsHovered(true);
    if (!sheetOpen) {
      runAutoSequence();
    }
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    clearTimers();
    setSheetOpen(false);
    setPendingSpot(null);
    setPressedAction(null);
  };

  // 手動で地図上の好きな場所をクリック/タップした時
  const handleMapClick = (e) => {
    clearTimers();
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(12, Math.min(88, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(16, Math.min(72, ((e.clientY - rect.top) / rect.height) * 100));
    setPendingSpot({ x, y });
    setSheetOpen(true);
    setToast('');
  };

  const handleSelectAction = (action, e) => {
    e.stopPropagation();
    clearTimers();
    const spot = pendingSpot || { x: 50, y: 42 };
    setPins((prev) => [
      ...(prev.length >= 10 ? initialPins : prev),
      {
        id: Date.now(),
        x: spot.x,
        y: spot.y,
        color: action.color,
        label: action.id === 'apartment' ? '🏢 10戸' : '',
        isNew: true,
      },
    ]);
    setSheetOpen(false);
    setPendingSpot(null);
    setToast(`${action.emoji} ${action.label}を記録しました`);
    timersRef.current.push(setTimeout(() => setToast(''), 2400));
  };

  return (
    <div
      className="demo-frame demo-map-frame"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={handleMapClick}
      role="region"
      aria-label="地図ワンタップ操作デモ"
    >
      {/* 実地図ベースの背景（上下UIを自然にトリミング） */}
      <img src="/feature_team_blue.jpg" alt="" aria-hidden="true" className="demo-map-bg-img" />
      <div className="demo-map-tint" />

      {/* 上部バー */}
      <div className="demo-map-topbar" onClick={(e) => e.stopPropagation()}>
        <span className="demo-live-pill">
          <MapPin size={12} /> 記録 {pins.length}件
        </span>
        <span className="demo-hint-pill">
          {isHovered ? '好きな場所をタップして試せます' : '👆 触れて操作を体験'}
        </span>
      </div>

      {/* 記録済みピン */}
      {pins.map((pin) => (
        <div
          key={pin.id}
          className={`demo-pin ${pin.isNew ? 'is-pop' : ''}`}
          style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
        >
          {pin.label ? (
            <span className="demo-pin-badge" style={{ background: pin.color }}>
              {pin.label}
            </span>
          ) : (
            <span className="demo-pin-dot" style={{ background: pin.color }} />
          )}
        </div>
      ))}

      {/* タップ波紋 */}
      {pendingSpot && (
        <div className="demo-tap-ripple" style={{ left: `${pendingSpot.x}%`, top: `${pendingSpot.y}%` }}>
          <span className="demo-tap-ring" />
          <span className="demo-tap-core" />
        </div>
      )}

      {/* 記録完了トースト */}
      {toast && (
        <div className="demo-toast" onClick={(e) => e.stopPropagation()}>
          <Check size={14} /> {toast}
        </div>
      )}

      {/* 下部ボトムシート（操作デモ） */}
      <div
        className={`demo-bottom-sheet ${sheetOpen ? 'is-open' : ''}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="demo-sheet-handle" />
        <div className="demo-sheet-title">活動内容を選んでピン留め</div>
        <div className="demo-sheet-grid">
          {ACTION_TYPES.map((act) => (
            <button
              key={act.id}
              type="button"
              className={`demo-action-btn ${pressedAction === act.id ? 'is-pressed' : ''}`}
              onClick={(e) => handleSelectAction(act, e)}
            >
              <span className="demo-action-icon" style={{ background: act.bg }}>
                {act.emoji}
              </span>
              <span className="demo-action-texts">
                <strong>{act.label}</strong>
                <small>{act.sub}</small>
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* シート閉じ時の下部ガイド */}
      {!sheetOpen && (
        <button
          type="button"
          className="demo-map-fab"
          onClick={(e) => {
            e.stopPropagation();
            setPendingSpot({ x: 52, y: 42 });
            setSheetOpen(true);
          }}
        >
          ＋ 地図をタップして記録
        </button>
      )}
    </div>
  );
}

/* ==========================================================================
   2. 自動逆算ダッシュボード ライブ操作デモ
   ========================================================================== */
export function QuotaCalcDemo() {
  const presets = [
    { days: 90, done: 820, target: 3000 },
    { days: 60, done: 1260, target: 3000 },
    { days: 30, done: 1860, target: 3000 },
  ];
  const [presetIdx, setPresetIdx] = useState(1);
  const [bonus, setBonus] = useState(0);
  const [pulse, setPulse] = useState(false);

  const current = presets[presetIdx];
  const achieved = current.done + bonus;
  const remaining = Math.max(0, current.target - achieved);
  const dailyQuota = Math.max(1, Math.ceil(remaining / current.days));
  const pct = Math.min(100, Math.round((achieved / current.target) * 100));

  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - pct / 100);

  const handleMouseEnter = () => {
    setBonus((b) => (b >= 60 ? 15 : b + 15));
    setPulse(true);
    setTimeout(() => setPulse(false), 600);
  };

  return (
    <div
      className="demo-frame demo-quota-frame"
      onMouseEnter={handleMouseEnter}
      role="region"
      aria-label="1日ノルマ自動逆算デモ"
    >
      <div className="demo-quota-head">
        <span className="demo-quota-label">決戦日まで</span>
        <div className="demo-quota-tabs">
          {presets.map((p, idx) => (
            <button
              key={p.days}
              type="button"
              className={`demo-quota-tab ${presetIdx === idx ? 'active' : ''}`}
              onClick={() => {
                setPresetIdx(idx);
                setBonus(0);
              }}
            >
              あと{p.days}日
            </button>
          ))}
        </div>
      </div>

      <div className="demo-quota-body">
        {/* SVG円形進捗 */}
        <div className="demo-ring-wrap">
          <svg width="94" height="94" viewBox="0 0 94 94">
            <circle cx="47" cy="47" r={radius} fill="none" stroke="#E2E8F0" strokeWidth="8" />
            <circle
              cx="47"
              cy="47"
              r={radius}
              fill="none"
              stroke="#EA580C"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              transform="rotate(-90 47 47)"
              style={{ transition: 'stroke-dashoffset 0.55s cubic-bezier(0.22, 1, 0.36, 1)' }}
            />
          </svg>
          <div className="demo-ring-center">
            <strong>{pct}%</strong>
            <span>達成率</span>
          </div>
        </div>

        {/* 右側メトリクス */}
        <div className="demo-quota-stats">
          <div className="demo-quota-row">
            <span>実績 / 目標</span>
            <strong>{achieved.toLocaleString()} / {current.target.toLocaleString()}件</strong>
          </div>
          <div className={`demo-quota-pill ${pulse ? 'is-pulse' : ''}`}>
            <Flame size={15} color="#EA580C" />
            <span>1日ノルマ</span>
            <strong>{dailyQuota} 件/日</strong>
          </div>
          <div className="demo-quota-bar-track">
            <div className="demo-quota-bar-fill" style={{ width: `${pct}%` }} />
          </div>
        </div>
      </div>

      <div className="demo-quota-footer">
        <span>残 {remaining.toLocaleString()}件を自動再計算</span>
        <button
          type="button"
          className="demo-mini-add-btn"
          onClick={() => {
            setBonus((b) => b + 20);
            setPulse(true);
            setTimeout(() => setPulse(false), 500);
          }}
        >
          ＋20件 記録テスト
        </button>
      </div>
    </div>
  );
}

/* ==========================================================================
   3. 30秒SNS日報 ライブ生成デモ（縦線・見切れゼロ）
   ========================================================================== */
export function SnsReportDemo() {
  const [withPhotoBg, setWithPhotoBg] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [shared, setShared] = useState(false);

  const triggerGenerate = (toggleBg = true) => {
    setGenerating(true);
    setShared(false);
    setTimeout(() => {
      if (toggleBg) setWithPhotoBg((prev) => !prev);
      setGenerating(false);
    }, 420);
  };

  return (
    <div
      className="demo-frame demo-sns-frame"
      onMouseEnter={() => {
        if (!generating) triggerGenerate(true);
      }}
      role="region"
      aria-label="SNS日報画像生成デモ"
    >
      {/* 上部コントロール */}
      <div className="demo-sns-controls">
        <button
          type="button"
          className={`demo-sns-chip ${!withPhotoBg ? 'active' : ''}`}
          onClick={() => {
            setWithPhotoBg(false);
            triggerGenerate(false);
          }}
        >
          <Sparkles size={12} /> ダーク
        </button>
        <button
          type="button"
          className={`demo-sns-chip ${withPhotoBg ? 'active' : ''}`}
          onClick={() => {
            setWithPhotoBg(true);
            triggerGenerate(false);
          }}
        >
          <ImageIcon size={12} /> 写真背景
        </button>
        <button
          type="button"
          className="demo-sns-share-btn"
          onClick={() => {
            setShared(true);
            setTimeout(() => setShared(false), 1800);
          }}
        >
          {shared ? <><Check size={12} /> 保存OK</> : <><Share2 size={12} /> 出力</>}
        </button>
      </div>

      {/* 美しい縦型SNSレポートカード（実アプリと同デザイン・縦線なし） */}
      <div className={`demo-sns-card ${withPhotoBg ? 'has-photo' : ''} ${generating ? 'is-shimmer' : ''}`}>
        {withPhotoBg && <img src="/story4_success.jpg" alt="" aria-hidden="true" className="demo-sns-photo-bg" />}
        <div className="demo-sns-card-inner">
          <div className="demo-sns-kicker">POLISTEP REPORT</div>
          <div className="demo-sns-title">本日の活動レポート</div>

          <div className="demo-sns-kpi-box">
            <div className="demo-sns-kpi-head blue">🤝 訪問・ご挨拶</div>
            <div className="demo-sns-kpi-cols">
              <div>
                <span>本日</span>
                <strong className="gold">14<small>件</small></strong>
              </div>
              <div className="divider" />
              <div>
                <span>累計</span>
                <strong>1,280<small>件</small></strong>
              </div>
              <div className="divider" />
              <div>
                <span>目標</span>
                <strong>3,000<small>件</small></strong>
              </div>
            </div>
            <div className="demo-sns-bar"><span style={{ width: '43%', background: '#0EA5E9' }} /></div>
          </div>

          <div className="demo-sns-kpi-box">
            <div className="demo-sns-kpi-head amber">📄 ビラ・チラシ配布</div>
            <div className="demo-sns-kpi-cols">
              <div>
                <span>本日</span>
                <strong className="gold">240<small>枚</small></strong>
              </div>
              <div className="divider" />
              <div>
                <span>累計</span>
                <strong>8,450<small>枚</small></strong>
              </div>
              <div className="divider" />
              <div>
                <span>目標</span>
                <strong>20,000<small>枚</small></strong>
              </div>
            </div>
            <div className="demo-sns-bar"><span style={{ width: '42%', background: '#F59E0B' }} /></div>
          </div>

          <div className="demo-sns-foot">Generated by PoliStep</div>
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
   4. チームリアルタイム同期 ライブ操作デモ
   ========================================================================== */
export function TeamSyncDemo() {
  const basePins = [
    { id: 'b1', x: 20, y: 36, color: '#0284C7', who: '田中' },
    { id: 'b2', x: 45, y: 58, color: '#EA580C', who: '佐藤' },
    { id: 'b3', x: 74, y: 34, color: '#DC2626', who: '候補者' },
  ];

  const streamEvents = [
    { id: 's1', x: 33, y: 28, color: '#0284C7', who: 'スタッフ田中', text: '北エリアで「留守・投函」を記録', badge: '📩' },
    { id: 's2', x: 62, y: 52, color: '#EA580C', who: 'スタッフ佐藤', text: '駅前で「対話メモ」を同期', badge: '🤝' },
    { id: 's3', x: 80, y: 60, color: '#4F46E5', who: '候補者', text: 'マンション12戸をまとめて記録', badge: '🏢' },
  ];

  const [step, setStep] = useState(0);
  const [liveFeed, setLiveFeed] = useState(null);
  const intervalRef = useRef(null);

  const stopStream = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  useEffect(() => () => stopStream(), []);

  const startStream = () => {
    stopStream();
    let idx = 0;
    const pushNext = () => {
      const ev = streamEvents[idx % streamEvents.length];
      setStep((prev) => Math.min(streamEvents.length, prev + 1));
      setLiveFeed(ev);
      idx += 1;
      if (idx >= streamEvents.length) {
        stopStream();
      }
    };
    setStep(0);
    pushNext();
    intervalRef.current = setInterval(pushNext, 1050);
  };

  const visibleStreamPins = streamEvents.slice(0, step);

  return (
    <div
      className="demo-frame demo-team-frame"
      onMouseEnter={startStream}
      onMouseLeave={stopStream}
      onClick={startStream}
      role="region"
      aria-label="チームリアルタイム同期デモ"
    >
      <img src="/feature_team_blue.jpg" alt="" aria-hidden="true" className="demo-map-bg-img" />
      <div className="demo-map-tint" />

      {/* 上部ライブステータス */}
      <div className="demo-map-topbar">
        <span className="demo-live-sync-pill">
          <span className="demo-live-dot" /> LIVE 同期中 · 3名稼働
        </span>
        <span className="demo-zero-dup-pill">
          <Users size={12} /> 重複訪問 0件
        </span>
      </div>

      {/* ベースピン */}
      {basePins.map((p) => (
        <div key={p.id} className="demo-pin" style={{ left: `${p.x}%`, top: `${p.y}%` }}>
          <span className="demo-pin-dot" style={{ background: p.color }} />
        </div>
      ))}

      {/* リアルタイム出現ピン */}
      {visibleStreamPins.map((ev) => (
        <div key={ev.id} className="demo-pin is-pop" style={{ left: `${ev.x}%`, top: `${ev.y}%` }}>
          <span className="demo-sync-ping" style={{ borderColor: ev.color }} />
          <span className="demo-pin-badge" style={{ background: ev.color }}>
            {ev.badge} {ev.who.replace('スタッフ', '')}
          </span>
        </div>
      ))}

      {/* 下部ライブ通知バー */}
      <div className="demo-sync-feed">
        {liveFeed ? (
          <div className="demo-sync-feed-inner" key={liveFeed.id}>
            <span className="demo-sync-avatar" style={{ background: liveFeed.color }}>
              {liveFeed.badge}
            </span>
            <div className="demo-sync-text">
              <strong>{liveFeed.who}</strong>
              <span>{liveFeed.text}</span>
            </div>
            <span className="demo-sync-time">たった今</span>
          </div>
        ) : (
          <div className="demo-sync-idle">
            <RefreshCw size={14} /> カーソルまたはタップでチーム同期を再生
          </div>
        )}
      </div>
    </div>
  );
}
