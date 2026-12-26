import React, { useState } from 'react';
import {
  SlidersHorizontal,
  ListChecks,
  Calendar,
  CheckCircle2,
  Coins,
  Calculator,
  FileCheck2,
  CloudCheck,
  Sparkles,
  Plus,
} from 'lucide-react';

const STEPS = [
  {
    id: 'setup',
    badge: 'STEP 1',
    title: '選挙区分と告示日を選ぶ',
    desc: '2タップで供託金・公費補助上限・選挙期間を自動計算。',
    icon: SlidersHorizontal,
  },
  {
    id: 'tasks',
    badge: 'STEP 2',
    title: '必須・お金・書類を1本道で確認',
    desc: '法的必須と任意を色分け。気になる行をタップすると試算機や書類チェックが開きます。',
    icon: ListChecks,
  },
  {
    id: 'calendar',
    badge: 'STEP 3',
    title: 'Googleカレンダー登録＆無料保存',
    desc: '告示日・投票日・収支報告の法定日を1タップ登録。PoliStepと同じアカウントで同期できます。',
    icon: Calendar,
  },
];

export default function StartFeatureShowcase() {
  const [activeStep, setActiveStep] = useState('setup');

  return (
    <div className="ps-showcase-grid">
      {/* 左：iPhone Pro 風インタラクティブ画面 */}
      <div className="ps-phone-stage" aria-label="PoliStart 操作イメージデモ">
        <div className="ps-phone-glow" aria-hidden="true" />
        <div className="ps-iphone-frame">
          <div className="ps-iphone-island" aria-hidden="true" />
          <div className="ps-iphone-screen">
            <div className="ps-iphone-statusbar">
              <span>9:41</span>
              <span className="ps-iphone-app-tag">PoliStart</span>
              <span className="ps-iphone-dots">•••</span>
            </div>

            {activeStep === 'setup' && (
              <div className="ps-demo-pane" key="setup">
                <div className="ps-demo-top-pill">
                  <Sparkles size={13} /> 2タップで自動試算
                </div>

                <div className="ps-demo-section-label">1. どの選挙にチャレンジ？</div>
                <div className="ps-demo-choice-row">
                  <div className="ps-demo-choice is-selected">
                    <strong>市議・区議</strong>
                    <span>30万円・7日</span>
                  </div>
                  <div className="ps-demo-choice">
                    <strong>町村議</strong>
                    <span>15万円・5日</span>
                  </div>
                </div>

                <div className="ps-demo-section-label">2. いつ頃を目標？</div>
                <div className="ps-demo-unified-pill">
                  <Calendar size={13} />
                  <span>2027年 統一地方選（予定）</span>
                </div>

                <div className="ps-demo-kpi-grid">
                  <div className="ps-demo-kpi-box">
                    <span>供託金</span>
                    <strong>30万円</strong>
                  </div>
                  <div className="ps-demo-kpi-box sky">
                    <span>公費上限</span>
                    <strong>約109万円</strong>
                  </div>
                  <div className="ps-demo-kpi-box orange">
                    <span>選挙期間</span>
                    <strong>7日間</strong>
                  </div>
                </div>

                <div className="ps-demo-bottom-note">
                  <Coins size={14} color="#0284C7" />
                  <span>公費負担の条件や没収ラインも自動連動 ✓</span>
                </div>
              </div>
            )}

            {activeStep === 'tasks' && (
              <div className="ps-demo-pane" key="tasks">
                <div className="ps-demo-progress-card">
                  <div className="ps-demo-progress-head">
                    <span>STEP 3 · 供託金＆事前審査</span>
                    <strong>2 / 4 完了</strong>
                  </div>
                  <div className="ps-demo-progress-track">
                    <div className="ps-demo-progress-fill" style={{ width: '58%' }} />
                  </div>
                </div>

                <div className="ps-demo-task-list">
                  <div className="ps-demo-task-card is-req">
                    <span className="ps-demo-badge req">法的必須</span>
                    <div className="ps-demo-task-text">
                      <strong>法務局で供託金を納付</strong>
                      <span><Calculator size={11} /> 没収ライン試算つき</span>
                    </div>
                    <CheckCircle2 size={15} color="#059669" />
                  </div>

                  <div className="ps-demo-task-card is-req">
                    <span className="ps-demo-badge req">法的必須</span>
                    <div className="ps-demo-task-text">
                      <strong>必須4点セットを準備</strong>
                      <span><FileCheck2 size={11} /> 候補者届出書ほか</span>
                    </div>
                    <span className="ps-demo-open-chip">開く</span>
                  </div>

                  <div className="ps-demo-task-card is-opt">
                    <span className="ps-demo-badge opt">任意</span>
                    <div className="ps-demo-task-text">
                      <strong>専用銀行口座の開設</strong>
                      <span>不要なら「やらない」除外OK</span>
                    </div>
                  </div>
                </div>

                <div className="ps-demo-mini-docs">
                  <div className="ps-demo-mini-doc done">✓ 候補者届出書</div>
                  <div className="ps-demo-mini-doc done">✓ 供託証明書</div>
                  <div className="ps-demo-mini-doc">○ 宣誓書</div>
                  <div className="ps-demo-mini-doc">○ 戸籍抄本</div>
                </div>
              </div>
            )}

            {activeStep === 'calendar' && (
              <div className="ps-demo-pane" key="calendar">
                <div className="ps-demo-top-pill emerald">
                  <Calendar size={13} /> 法定日を1タップ登録
                </div>

                <div className="ps-demo-cal-list">
                  <div className="ps-demo-cal-card">
                    <div>
                      <span className="ps-demo-cal-date">4/18（日）</span>
                      <strong>告示日（立候補届出）</strong>
                    </div>
                    <span className="ps-demo-gcal-pill">
                      <Plus size={11} /> Googleカレンダー
                    </span>
                  </div>

                  <div className="ps-demo-cal-card">
                    <div>
                      <span className="ps-demo-cal-date">4/25（日）</span>
                      <strong>投票日（選挙期日）</strong>
                    </div>
                    <span className="ps-demo-gcal-pill">
                      <Plus size={11} /> Googleカレンダー
                    </span>
                  </div>

                  <div className="ps-demo-cal-card urgent">
                    <div>
                      <span className="ps-demo-cal-date">5/10（月）</span>
                      <strong>収支報告書 締切</strong>
                    </div>
                    <span className="ps-demo-gcal-pill">
                      <Plus size={11} /> Googleカレンダー
                    </span>
                  </div>
                </div>

                <div className="ps-demo-sync-bar">
                  <CloudCheck size={16} />
                  <span>PoliStepクラウド同期中 ✓</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 右：3ステップ切替リスト */}
      <div className="ps-showcase-steps" role="tablist" aria-label="使い方の3ステップ">
        {STEPS.map((step) => {
          const Icon = step.icon;
          const isActive = activeStep === step.id;
          return (
            <button
              key={step.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveStep(step.id)}
              className={`ps-step-tab ${isActive ? 'is-active' : ''}`}
            >
              <div className="ps-step-tab-icon">
                <Icon size={20} />
              </div>
              <div className="ps-step-tab-body">
                <span className="ps-step-tab-badge">{step.badge}</span>
                <h3>{step.title}</h3>
                <p>{step.desc}</p>
              </div>
            </button>
          );
        })}

        <div className="ps-showcase-hint">
          <CheckCircle2 size={15} color="#0284C7" />
          <span>各ステップをタップすると、左のスマホ画面が切り替わります。</span>
        </div>
      </div>
    </div>
  );
}
