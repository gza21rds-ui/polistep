import React, { useState, useEffect, useRef } from 'react';
import { MapPin, Check, Sparkles, Share2, Users, Flame, Image as ImageIcon } from 'lucide-react';

const ACTION_TYPES = [
  { id: 'absent', label: '留守', sub: 'チラシ投函', color: '#2563EB', bg: '#EFF6FF' },
  { id: 'talked', label: '対話・ご挨拶', sub: '有権者と会話', color: '#EA580C', bg: '#FFF7ED' },
  { id: 'poster', label: 'ポスター', sub: '貼付・許可', color: '#DC2626', bg: '#FEF2F2' },
  { id: 'apartment', label: 'マンション', sub: '戸数まとめ', color: '#4F46E5', bg: '#EEF2FF' },
];

/* ==========================================================================
   0. Hero 主役：マーケ動画そのままの「自動再生デフォルメiPhoneデモ」
   Screen 0: 地図タップ → ボトムシート → 「対話・ご挨拶」押下 → ピン確定
   Screen 1: 1日の活動ペース目安（約45ヶ所/日）＋ 進捗バー自動伸長
   ========================================================================== */
export function HeroPhoneShowcase() {
  const [phase, setPhase] = useState(0);
  // phase 0..5: Screen 0 (Map), phase 6..8: Screen 1 (Pace)
  // 0: cursor approaching map
  // 1: tap map -> ripple
  // 2: bottom sheet opens, cursor moves to 対話・ご挨拶
  // 3: press 対話・ご挨拶
  // 4: pin confirmed + toast
  // 5: hold map result
  // 6: slide to Pace screen (52%)
  // 7: Pace bar grows (64%) + checkpoints pop
  // 8: hold Pace screen

  const [manualScreen, setManualScreen] = useState(null); // null | 0 | 1

  useEffect(() => {
    const durations = [750, 500, 900, 480, 1450, 700, 650, 1950, 1200];
    const timer = setTimeout(() => {
      setPhase((prev) => {
        if (manualScreen === 0) return (prev + 1) % 6;
        if (manualScreen === 1) return prev < 6 || prev >= 8 ? 6 : prev + 1;
        return (prev + 1) % 9;
      });
    }, durations[phase] || 900);
    return () => clearTimeout(timer);
  }, [phase, manualScreen]);

  const activeScreen = manualScreen !== null ? manualScreen : phase >= 6 ? 1 : 0;
  const mapTapped = activeScreen === 0 && phase >= 1;
  const sheetOpen = activeScreen === 0 && (phase === 2 || phase === 3);
  const cardPressed = activeScreen === 0 && phase === 3;
  const pinConfirmed = activeScreen === 0 && (phase === 4 || phase === 5);

  const cursorPos =
    phase === 0
      ? { x: 74, y: 58, visible: true, tap: false }
      : phase === 1
      ? { x: 50, y: 42, visible: true, tap: true }
      : phase === 2
      ? { x: 73, y: 74, visible: true, tap: false }
      : phase === 3
      ? { x: 73, y: 74, visible: true, tap: true }
      : { x: 73, y: 74, visible: false, tap: false };

  const paceGrown = activeScreen === 1 && phase >= 7;

  return (
    <div className="hero-phone-showcase">
      <div className="hero-phone-device">
        <div className="hero-phone-screen">
          {/* ステータスバー＆ダイナミックアイランド */}
          <div className="hero-phone-statusbar">
            <span>9:41</span>
            <div className="hero-phone-notch" />
            <span className="hero-phone-battery">
              <i />
            </span>
          </div>

          {/* ---- Screen 0: デフォルメ活動マップ ---- */}
          <div className={`hero-screen-pane ${activeScreen === 0 ? 'is-active' : 'is-left'}`}>
            <img src="/clean_map_polistep.jpg" alt="" aria-hidden="true" className="deformed-map-bg" />

            {/* アプリ内ヘッダー */}
            <div className="hero-app-header">
              <div className="hero-app-brand">
                <img src="/polistep_logo_new.jpg?v=4" alt="PoliStep" />
                <span>PoliStep</span>
              </div>
              <span className="hero-app-tag">活動マップ</span>
            </div>

            {/* フィルタピル */}
            <div className="hero-filter-row">
              <span className="hero-fpill active">すべて</span>
              <span className="hero-fpill"><i style={{ background: '#2563EB' }} />留守</span>
              <span className="hero-fpill"><i style={{ background: '#EA580C' }} />対話</span>
              <span className="hero-fpill"><i style={{ background: '#DC2626' }} />ポスター</span>
            </div>

            {/* 既存ピン */}
            <span className="hpin" style={{ left: '22%', top: '34%', background: '#2563EB' }} />
            <span className="hpin" style={{ left: '78%', top: '32%', background: '#10B981' }} />
            <span className="hpin" style={{ left: '28%', top: '56%', background: '#EF4444' }} />
            <span className="hpin" style={{ left: '76%', top: '53%', background: '#EA580C' }} />

            {/* タップ位置マーカー */}
            {mapTapped && !pinConfirmed && (
              <div className="hero-tap-marker" style={{ left: '50%', top: '42%' }}>
                <span className="hero-tap-marker-ring" />
                <span className="hero-tap-marker-dot" />
              </div>
            )}

            {/* 確定ピン＆ポップアップ */}
            {pinConfirmed && (
              <>
                <span className="hpin is-confirmed" style={{ left: '50%', top: '42%', background: '#EA580C' }} />
                <div className="hero-confirm-bubble" style={{ left: '50%', top: '42%' }}>
                  <Check size={13} strokeWidth={3} /> 対話・ご挨拶を記録
                </div>
              </>
            )}

            {/* 下部ボトムシート */}
            <div className={`hero-mini-sheet ${sheetOpen ? 'is-open' : ''}`}>
              <div className="hero-mini-handle" />
              <div className="hero-mini-sheet-title">活動内容を選択</div>
              <div className="hero-mini-grid">
                {ACTION_TYPES.map((act) => {
                  const isActive = act.id === 'talked' && cardPressed;
                  return (
                    <div
                      key={act.id}
                      className={`hero-mini-card ${isActive ? 'is-pressed' : ''}`}
                    >
                      <span
                        className="hero-mini-dot-box"
                        style={{ background: isActive ? 'rgba(255,255,255,0.22)' : act.bg }}
                      >
                        <i style={{ background: isActive ? '#FFFFFF' : act.color }} />
                      </span>
                      <div>
                        <strong>{act.label}</strong>
                        <small>{act.sub}</small>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 自動で動く指カーソル */}
            <div
              className={`auto-touch-cursor ${cursorPos.visible ? 'is-show' : ''} ${cursorPos.tap ? 'is-tap' : ''}`}
              style={{ left: `${cursorPos.x}%`, top: `${cursorPos.y}%` }}
            >
              <span className="auto-touch-ripple" />
              <span className="auto-touch-dot" />
            </div>
          </div>

          {/* ---- Screen 1: デフォルメ活動ペース管理 ---- */}
          <div className={`hero-screen-pane hero-pace-pane ${activeScreen === 1 ? 'is-active' : 'is-right'}`}>
            <div className="hero-pace-header">
              <img src="/polistep_logo_new.jpg?v=4" alt="PoliStep" />
              <span>活動のペース管理</span>
            </div>

            <div className="hero-pace-card">
              <div className="hero-pace-top">
                <span>目標日から自動算出</span>
                <span className="hero-pace-days">あと 142日</span>
              </div>
              <div className="hero-pace-label">1日の活動ペース目安</div>
              <div className="hero-pace-number">
                <small>約</small>
                <strong>45</strong>
                <small>ヶ所 / 日</small>
              </div>
              <div className="hero-pace-progress-meta">
                <span>歩み {paceGrown ? '1,920' : '1,560'} / 3,000</span>
                <strong>{paceGrown ? '64%' : '52%'}</strong>
              </div>
              <div className="hero-pace-bar">
                <div className="hero-pace-bar-fill" style={{ width: paceGrown ? '64%' : '52%' }} />
              </div>
            </div>

            <div className="hero-pace-checks">
              {[
                '日々の歩みが地図で見える',
                '本番までのペースが掴める',
                '仲間ともURLですぐ共有',
              ].map((txt, idx) => (
                <div
                  key={txt}
                  className={`hero-pace-check-item ${paceGrown ? 'is-in' : ''}`}
                  style={{ transitionDelay: `${idx * 130}ms` }}
                >
                  <span className="hero-pace-check-icon"><Check size={12} strokeWidth={3} /></span>
                  <span>{txt}</span>
                </div>
              ))}
            </div>
          </div>

          {/* ホームインジケータ */}
          <div className="hero-phone-homebar" />
        </div>
      </div>

      {/* 画面切り替えミニタブ */}
      <div className="hero-phone-switcher" role="tablist" aria-label="デモ画面切替">
        <button
          type="button"
          className={`hero-switch-pill ${activeScreen === 0 ? 'active' : ''}`}
          onClick={() => {
            setManualScreen(0);
            setPhase(0);
          }}
        >
          01 活動マップ
        </button>
        <button
          type="button"
          className={`hero-switch-pill ${activeScreen === 1 ? 'active' : ''}`}
          onClick={() => {
            setManualScreen(1);
            setPhase(6);
          }}
        >
          02 ペース管理
        </button>
      </div>
    </div>
  );
}

/* ==========================================================================
   1. 地図ワンタップ記録（デフォルメ地図・スマホでも自動再生＋タップ体験OK）
   ========================================================================== */
export function MapTapDemo() {
  const initialPins = [
    { id: 1, x: 22, y: 34, color: '#2563EB', label: '' },
    { id: 2, x: 74, y: 28, color: '#EA580C', label: '' },
    { id: 3, x: 78, y: 58, color: '#DC2626', label: '' },
    { id: 4, x: 30, y: 60, color: '#4F46E5', label: '🏢 8戸' },
  ];

  const [pins, setPins] = useState(initialPins);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [pendingSpot, setPendingSpot] = useState(null);
  const [pressedAction, setPressedAction] = useState(null);
  const [toast, setToast] = useState('');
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
      { x: 52, y: 40, action: ACTION_TYPES[1], btnX: 73, btnY: 66 },
      { x: 38, y: 30, action: ACTION_TYPES[0], btnX: 28, btnY: 66 },
      { x: 62, y: 46, action: ACTION_TYPES[3], btnX: 73, btnY: 84 },
    ];

    const runCycle = () => {
      if (Date.now() < manualPauseUntilRef.current) return;
      clearTimers();
      const s = spots[stepIdxRef.current % spots.length];
      stepIdxRef.current += 1;

      setCursor({ x: s.x, y: s.y, visible: true, tap: false });
      timersRef.current.push(
        setTimeout(() => {
          setCursor({ x: s.x, y: s.y, visible: true, tap: true });
          setPendingSpot({ x: s.x, y: s.y });
          setToast('');
        }, 420)
      );
      timersRef.current.push(
        setTimeout(() => {
          setSheetOpen(true);
          setCursor({ x: s.btnX, y: s.btnY, visible: true, tap: false });
        }, 820)
      );
      timersRef.current.push(
        setTimeout(() => {
          setCursor({ x: s.btnX, y: s.btnY, visible: true, tap: true });
          setPressedAction(s.action.id);
        }, 1450)
      );
      timersRef.current.push(
        setTimeout(() => {
          setPins((prev) => [
            ...(prev.length >= 7 ? initialPins : prev),
            {
              id: Date.now(),
              x: s.x,
              y: s.y,
              color: s.action.color,
              label: s.action.id === 'apartment' ? '🏢 12戸' : '',
              isNew: true,
            },
          ]);
          setSheetOpen(false);
          setPendingSpot(null);
          setPressedAction(null);
          setCursor((c) => ({ ...c, visible: false, tap: false }));
          setToast(`${s.action.label}を記録`);
        }, 1820)
      );
      timersRef.current.push(setTimeout(() => setToast(''), 3400));
    };

    const startTimer = setTimeout(runCycle, 600);
    const loop = setInterval(runCycle, 4300);
    return () => {
      clearTimeout(startTimer);
      clearInterval(loop);
      clearTimers();
    };
  }, []);

  const handleMapClick = (e) => {
    manualPauseUntilRef.current = Date.now() + 7000;
    clearTimers();
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(14, Math.min(86, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(20, Math.min(68, ((e.clientY - rect.top) / rect.height) * 100));
    setCursor({ x, y, visible: false, tap: false });
    setPendingSpot({ x, y });
    setSheetOpen(true);
    setToast('');
  };

  const handleSelectAction = (action, e) => {
    e.stopPropagation();
    manualPauseUntilRef.current = Date.now() + 6000;
    clearTimers();
    const spot = pendingSpot || { x: 50, y: 40 };
    setPins((prev) => [
      ...(prev.length >= 9 ? initialPins : prev),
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
    setToast(`${action.label}を記録`);
    timersRef.current.push(setTimeout(() => setToast(''), 2200));
  };

  return (
    <div
      className="demo-frame demo-map-frame"
      onClick={handleMapClick}
      role="region"
      aria-label="地図ワンタップ操作デモ"
    >
      <img src="/clean_map_polistep.jpg" alt="" aria-hidden="true" className="deformed-map-bg" />

      <div className="demo-map-topbar" onClick={(e) => e.stopPropagation()}>
        <span className="demo-live-pill">
          <MapPin size={12} /> 記録 {pins.length}件
        </span>
        <span className="demo-hint-pill">タップで体験OK</span>
      </div>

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

      {pendingSpot && (
        <div className="demo-tap-ripple" style={{ left: `${pendingSpot.x}%`, top: `${pendingSpot.y}%` }}>
          <span className="demo-tap-ring" />
          <span className="demo-tap-core" />
        </div>
      )}

      {toast && (
        <div className="demo-toast" onClick={(e) => e.stopPropagation()}>
          <Check size={14} strokeWidth={3} /> {toast}
        </div>
      )}

      <div
        className={`demo-bottom-sheet ${sheetOpen ? 'is-open' : ''}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="demo-sheet-handle" />
        <div className="demo-sheet-title">活動内容を選択</div>
        <div className="demo-sheet-grid">
          {ACTION_TYPES.map((act) => (
            <button
              key={act.id}
              type="button"
              className={`demo-action-btn ${pressedAction === act.id ? 'is-pressed' : ''}`}
              onClick={(e) => handleSelectAction(act, e)}
            >
              <span className="demo-action-dotbox" style={{ background: act.bg }}>
                <i style={{ background: act.color }} />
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
  );
}

/* ==========================================================================
   2. 自動逆算ペース管理（動画の爽やか巨大カード・自動アニメーション＋手動切替）
   ========================================================================== */
export function QuotaCalcDemo() {
  const presets = [
    { days: 90, done: 960, target: 3000 },
    { days: 60, done: 1440, target: 3000 },
    { days: 30, done: 1920, target: 3000 },
  ];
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

  return (
    <div className="demo-frame demo-quota-frame" role="region" aria-label="1日ペース自動逆算デモ">
      <div className="demo-quota-head">
        <span className="demo-quota-label">目標日まで</span>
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
              あと{p.days}日
            </button>
          ))}
        </div>
      </div>

      {/* 動画と同じ爽やかスカイブルーの巨大ペースカード */}
      <div className="demo-pace-hero-card">
        <div className="demo-pace-hero-label">1日の活動ペース目安</div>
        <div className="demo-pace-hero-num">
          <small>約</small>
          <strong>{dailyQuota}</strong>
          <small>ヶ所 / 日</small>
        </div>
        <div className="demo-pace-hero-meta">
          <span>歩み {achieved.toLocaleString()} / {current.target.toLocaleString()}</span>
          <strong>{pct}%</strong>
        </div>
        <div className="demo-pace-hero-bar">
          <div className="demo-pace-hero-fill" style={{ width: `${pct}%` }} />
        </div>
      </div>

      <div className="demo-quota-footer">
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
          <Flame size={14} color="#F97316" /> 残 {remaining.toLocaleString()}件を自動再計算
        </span>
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
    </div>
  );
}

/* ==========================================================================
   3. 30秒SNS日報（自動で背景合成＆シマー再生＋手動切替OK）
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
    <div className="demo-frame demo-sns-frame" role="region" aria-label="SNS日報画像生成デモ">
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
          {shared ? <><Check size={12} /> 完了</> : <><Share2 size={12} /> 出力</>}
        </button>
      </div>

      <div className={`demo-sns-card ${withPhotoBg ? 'has-photo' : ''} ${generating ? 'is-shimmer' : ''}`}>
        {withPhotoBg && <img src="/story4_success.jpg" alt="" aria-hidden="true" className="demo-sns-photo-bg" />}
        <div className="demo-sns-card-inner">
          <div className="demo-sns-kicker">POLISTEP REPORT</div>
          <div className="demo-sns-title">本日の活動レポート</div>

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

          <div className="demo-sns-foot">Generated by PoliStep</div>
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
   4. チームリアルタイム同期（デフォルメ地図・自動で次々ピン同期）
   ========================================================================== */
export function TeamSyncDemo() {
  const basePins = [
    { id: 'b1', x: 20, y: 38, color: '#2563EB' },
    { id: 'b2', x: 46, y: 58, color: '#EA580C' },
    { id: 'b3', x: 74, y: 34, color: '#DC2626' },
  ];

  const streamEvents = [
    { id: 's1', x: 33, y: 30, color: '#2563EB', who: '田中', text: '北エリアで「留守」を記録', badge: '📩' },
    { id: 's2', x: 61, y: 50, color: '#EA580C', who: '佐藤', text: '駅前で「対話」を共有', badge: '🤝' },
    { id: 's3', x: 78, y: 58, color: '#4F46E5', who: '本人', text: 'マンション12戸を記録', badge: '🏢' },
  ];

  const [step, setStep] = useState(1);

  useEffect(() => {
    const loop = setInterval(() => {
      setStep((prev) => (prev >= streamEvents.length ? 1 : prev + 1));
    }, 1700);
    return () => clearInterval(loop);
  }, []);

  const visibleStreamPins = streamEvents.slice(0, step);
  const liveFeed = streamEvents[step - 1];

  return (
    <div
      className="demo-frame demo-team-frame"
      onClick={() => setStep((prev) => (prev >= streamEvents.length ? 1 : prev + 1))}
      role="region"
      aria-label="チームリアルタイム同期デモ"
    >
      <img src="/clean_map_polistep.jpg" alt="" aria-hidden="true" className="deformed-map-bg" />

      <div className="demo-map-topbar">
        <span className="demo-live-sync-pill">
          <span className="demo-live-dot" /> LIVE 3名同期中
        </span>
        <span className="demo-zero-dup-pill">
          <Users size={12} /> 重複 0件
        </span>
      </div>

      {basePins.map((p) => (
        <div key={p.id} className="demo-pin" style={{ left: `${p.x}%`, top: `${p.y}%` }}>
          <span className="demo-pin-dot" style={{ background: p.color }} />
        </div>
      ))}

      {visibleStreamPins.map((ev) => (
        <div key={ev.id} className="demo-pin is-pop" style={{ left: `${ev.x}%`, top: `${ev.y}%` }}>
          <span className="demo-sync-ping" style={{ borderColor: ev.color }} />
          <span className="demo-pin-badge" style={{ background: ev.color }}>
            {ev.badge} {ev.who}
          </span>
        </div>
      ))}

      {liveFeed && (
        <div className="demo-sync-feed">
          <div className="demo-sync-feed-inner" key={`${liveFeed.id}-${step}`}>
            <span className="demo-sync-avatar" style={{ background: liveFeed.color }}>
              {liveFeed.badge}
            </span>
            <div className="demo-sync-text">
              <strong>{liveFeed.who}</strong>
              <span>{liveFeed.text}</span>
            </div>
            <span className="demo-sync-time">たった今</span>
          </div>
        </div>
      )}
    </div>
  );
}
