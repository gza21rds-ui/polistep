import React from 'react';
import {
  Check,
  Calendar,
  Coins,
  FileCheck2,
  Users,
  Building2,
  ClipboardCheck,
  Flag,
  Award,
  Sparkles,
} from 'lucide-react';

/**
 * ヒーロー右側：情報重複を排した洗練1枚ロードマップ・ビジュアルカード
 */
export function HeroRoadmapVisual({ spec, daysUntilNotice }) {
  return (
    <div className="ps-hero-card-wrap" aria-label="出馬準備ロードマップのイメージ">
      <div className="ps-hero-card-glow" aria-hidden="true" />
      <div className="ps-hero-visual-card">
        <img
          src="/start_roadmap.jpg"
          alt="出馬準備ロードマップ"
          className="ps-hero-visual-img"
        />
        <div className="ps-hero-chip-top">
          <Sparkles size={12} color="#F97316" />
          <span>{spec.shortLabel}</span>
        </div>
        <div className="ps-hero-chip-bottom">
          {daysUntilNotice === null
            ? '時期はあとから設定OK'
            : daysUntilNotice > 0
              ? `告示予定まで あと約${daysUntilNotice}日`
              : 'まもなく告示'}
        </div>
      </div>
    </div>
  );
}

/**
 * 統合ナビカード1：ロードマップイラスト
 */
export function RoadmapStepsVisual() {
  return (
    <div className="ps-card-visual-frame warm">
      <img
        src="/start_roadmap.jpg"
        alt="5ステップのロードマップイラスト"
        className="ps-card-visual-img"
        loading="lazy"
      />
    </div>
  );
}

/**
 * 統合ナビカード2：マネー＆公費サポートイラスト
 */
export function MoneySupportVisual() {
  return (
    <div className="ps-card-visual-frame sky">
      <img
        src="/start_money.jpg"
        alt="供託金と公費負担のイラスト"
        className="ps-card-visual-img"
        loading="lazy"
      />
    </div>
  );
}

/**
 * 統合ナビカード3：必須4点セットがひと目でわかる洗練UIビジュアル
 */
export function DocumentsPreviewVisual({ docsDoneCount = 0 }) {
  const docs = [
    { name: '候補者届出書', done: docsDoneCount >= 1 },
    { name: '供託証明書', done: docsDoneCount >= 2 },
    { name: '宣誓書', done: docsDoneCount >= 3 },
    { name: '戸籍抄本', done: docsDoneCount >= 4 },
  ];

  return (
    <div className="ps-card-visual-frame emerald">
      <div className="ps-doc-mock">
        <div className="ps-doc-mock__head">
          <span className="ps-req-pill mini is-required">法的必須</span>
          <span className="ps-doc-mock__sub">立候補 4点セット</span>
        </div>
        <div className="ps-doc-mock__grid">
          {docs.map((d) => (
            <div key={d.name} className={`ps-doc-mock__item ${d.done ? 'is-done' : ''}`}>
              <span className={`ps-doc-mock__check ${d.done ? 'is-done' : ''}`}>
                <Check size={10} strokeWidth={3} />
              </span>
              <span>{d.name}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * 各STEP（1〜5）用のグラデーション・アイコンバッジ
 */
export function StepPhaseBadge({ phaseId = 1 }) {
  const configs = {
    1: { icon: Users, bg: 'linear-gradient(135deg, #0284C7, #38BDF8)', shadow: 'rgba(2, 132, 199, 0.28)' },
    2: { icon: Building2, bg: 'linear-gradient(135deg, #7C3AED, #A78BFA)', shadow: 'rgba(124, 58, 237, 0.28)' },
    3: { icon: ClipboardCheck, bg: 'linear-gradient(135deg, #EA580C, #FB923C)', shadow: 'rgba(234, 88, 12, 0.28)' },
    4: { icon: Flag, bg: 'linear-gradient(135deg, #DC2626, #F87171)', shadow: 'rgba(220, 38, 38, 0.28)' },
    5: { icon: Award, bg: 'linear-gradient(135deg, #059669, #34D399)', shadow: 'rgba(5, 150, 105, 0.28)' },
  };
  const cfg = configs[phaseId] || configs[1];
  const Icon = cfg.icon;

  return (
    <div
      className="ps-phase-badge-icon"
      style={{ background: cfg.bg, boxShadow: `0 8px 18px ${cfg.shadow}` }}
      aria-hidden="true"
    >
      <Icon size={24} color="#FFFFFF" strokeWidth={2.4} />
    </div>
  );
}

export { Calendar, Coins, FileCheck2 };
