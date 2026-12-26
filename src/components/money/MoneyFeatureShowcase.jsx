import React, { useState } from 'react';
import {
  Camera,
  Sparkles,
  FileSpreadsheet,
  Printer,
  AlertTriangle,
  CheckCircle2,
  ScanLine,
  ShieldCheck,
  Download,
  ReceiptText,
} from 'lucide-react';

const STEPS = [
  {
    id: 'scan',
    badge: 'STEP 1',
    title: 'レシートをスマホでパシャリ',
    desc: '移動中や帰宅後でもその場で撮影。自動で軽量圧縮して安全に送信・保管します。',
    icon: Camera,
  },
  {
    id: 'classify',
    badge: 'STEP 2',
    title: 'AIが法定費目へ自動仕分け＆警告',
    desc: '日付・金額・支払先・住所・13費目を自動抽出。5万円以上や1万円超の添付漏れも即検知します。',
    icon: Sparkles,
  },
  {
    id: 'export',
    badge: 'STEP 3',
    title: 'CSV ＆ 領収書A4台紙を即出力',
    desc: '総務省ソフト転記用のBOM付きCSVと、整理番号付きの領収書写し印刷ビューをワンクリック生成。',
    icon: FileSpreadsheet,
  },
];

export default function MoneyFeatureShowcase() {
  const [activeStep, setActiveStep] = useState('scan');

  return (
    <div className="pm-showcase-grid">
      {/* 左：iPhone Pro 風インタラクティブ画面 */}
      <div className="pm-phone-stage" aria-label="PoliReport 操作イメージデモ">
        <div className="pm-phone-glow" aria-hidden="true" />
        <div className="pm-iphone-frame">
          <div className="pm-iphone-island" aria-hidden="true" />
          <div className="pm-iphone-screen">
            <div className="pm-iphone-statusbar">
              <span>9:41</span>
              <span className="pm-iphone-app-tag">PoliReport</span>
              <span className="pm-iphone-dots">•••</span>
            </div>

            {activeStep === 'scan' && (
              <div className="pm-demo-pane" key="scan">
                <div className="pm-demo-cam-view">
                  <div className="pm-demo-receipt-paper">
                    <div className="pm-demo-receipt-head">領 収 書</div>
                    <div className="pm-demo-receipt-line w80" />
                    <div className="pm-demo-receipt-row">
                      <span>2連ポスター印刷</span>
                      <strong>¥68,000</strong>
                    </div>
                    <div className="pm-demo-receipt-line w60" />
                    <div className="pm-demo-receipt-line w70" />
                    <div className="pm-demo-receipt-foot">松山市〇〇町1-2-3</div>
                  </div>
                  <div className="pm-demo-scan-line" aria-hidden="true" />
                  <div className="pm-demo-corner tl" aria-hidden="true" />
                  <div className="pm-demo-corner tr" aria-hidden="true" />
                  <div className="pm-demo-corner bl" aria-hidden="true" />
                  <div className="pm-demo-corner br" aria-hidden="true" />
                </div>

                <div className="pm-demo-cam-footer">
                  <div className="pm-demo-status-pill">
                    <ScanLine size={13} /> 自動圧縮＆AI読み取り準備OK
                  </div>
                  <div className="pm-demo-shutter-row">
                    <span className="pm-demo-mini-note">月10枚まで無料</span>
                    <div className="pm-demo-shutter-btn" aria-hidden="true">
                      <Camera size={18} color="#FFFFFF" />
                    </div>
                    <span className="pm-demo-mini-note">非公開保管</span>
                  </div>
                </div>
              </div>
            )}

            {activeStep === 'classify' && (
              <div className="pm-demo-pane" key="classify">
                <div className="pm-demo-ai-banner">
                  <Sparkles size={14} /> AI読み取り完了（精度: high）
                </div>

                <div className="pm-demo-field-card">
                  <div className="pm-demo-field-row">
                    <span>法定費目</span>
                    <strong className="pm-demo-cat-chip">宣伝事業費</strong>
                  </div>
                  <div className="pm-demo-field-row">
                    <span>金額（税込）</span>
                    <strong className="pm-demo-price">¥68,000</strong>
                  </div>
                  <div className="pm-demo-field-row">
                    <span>支出の目的</span>
                    <strong>2連ポスター印刷代</strong>
                  </div>
                  <div className="pm-demo-field-row">
                    <span>支払先</span>
                    <strong>〇〇印刷株式会社</strong>
                  </div>
                  <div className="pm-demo-field-row">
                    <span>住所</span>
                    <strong>愛媛県松山市〇〇町1-2-3</strong>
                  </div>
                </div>

                <div className="pm-demo-alert-box">
                  <AlertTriangle size={15} style={{ flexShrink: 0, marginTop: '1px' }} />
                  <div>
                    <strong>資金管理団体 5万円以上アラート</strong>
                    <span>明細記載＆領収書写しの添付対象です。画像保存で完了！</span>
                  </div>
                </div>

                <div className="pm-demo-save-btn">
                  <ShieldCheck size={15} /> 本人限定RLSで安全に保存
                </div>
              </div>
            )}

            {activeStep === 'export' && (
              <div className="pm-demo-pane" key="export">
                <div className="pm-demo-summary-head">
                  <span>2026年分 収支サマリー</span>
                  <span className="pm-demo-org-tag">資金管理団体</span>
                </div>

                <div className="pm-demo-kpi-row">
                  <div className="pm-demo-kpi">
                    <span>支出合計</span>
                    <strong>¥482,600</strong>
                  </div>
                  <div className="pm-demo-kpi ok">
                    <span>添付漏れ</span>
                    <strong>0件 ✓</strong>
                  </div>
                </div>

                <div className="pm-demo-export-card">
                  <div className="pm-demo-export-icon csv">
                    <FileSpreadsheet size={18} />
                  </div>
                  <div className="pm-demo-export-body">
                    <strong>収支一覧 CSV（BOM付きUTF-8）</strong>
                    <span>Excel文字化けゼロ・総務省ソフト転記用</span>
                  </div>
                  <Download size={15} color="#059669" />
                </div>

                <div className="pm-demo-export-card">
                  <div className="pm-demo-export-icon print">
                    <Printer size={18} />
                  </div>
                  <div className="pm-demo-export-body">
                    <strong>領収書写し A4台紙印刷</strong>
                    <span>整理番号・日付・金額付きで自動整列</span>
                  </div>
                  <CheckCircle2 size={15} color="#059669" />
                </div>

                <div className="pm-demo-sheet-preview">
                  <div className="pm-demo-sheet-card">
                    <span>No.1</span>
                    <ReceiptText size={16} color="#047857" />
                    <strong>¥68,000</strong>
                  </div>
                  <div className="pm-demo-sheet-card">
                    <span>No.2</span>
                    <ReceiptText size={16} color="#047857" />
                    <strong>¥54,000</strong>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 右：3ステップ切替リスト */}
      <div className="pm-showcase-steps" role="tablist" aria-label="使い方の3ステップ">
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
              className={`pm-step-tab ${isActive ? 'is-active' : ''}`}
            >
              <div className="pm-step-tab-icon">
                <Icon size={20} />
              </div>
              <div className="pm-step-tab-body">
                <span className="pm-step-tab-badge">{step.badge}</span>
                <h3>{step.title}</h3>
                <p>{step.desc}</p>
              </div>
            </button>
          );
        })}

        <div className="pm-showcase-hint">
          <CheckCircle2 size={15} color="#059669" />
          <span>各ステップをタップすると、左のスマホ画面が切り替わります。</span>
        </div>
      </div>
    </div>
  );
}
