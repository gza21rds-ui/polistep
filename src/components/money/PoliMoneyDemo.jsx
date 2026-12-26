import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Camera,
  Sparkles,
  ShieldAlert,
  FileSpreadsheet,
  Printer,
  CheckCircle2,
  AlertTriangle,
  ScanLine,
  ArrowRight,
  Pause,
  Play,
  Info,
  ReceiptText,
  Download,
  Lock,
} from 'lucide-react';
import { SeoFooter } from '../common/SeoPageLayout';
import MoneySubNav from './MoneySubNav';
import { supabase } from '../../lib/supabase';
import { trackEvent } from '../../lib/analytics';
import { MONEY_DISCLAIMER_TEXT } from '../../data/moneyMasterData';
import './poliMoney.css';

const AUTOPLAY_MS = 3500;

const DEMO_RECEIPTS = [
  {
    id: 'poster',
    label: '2連ポスター印刷 ¥68,000',
    title: '2連ポスター印刷',
    amount: '¥68,000',
    category: '宣伝事業費',
    date: '2026/12/20（R8/12/20）',
    shop: '瀬戸内プリント株式会社',
    address: '愛媛県松山市〇〇町2-4-1',
    purpose: '政治活動用2連ポスター印刷代',
    alertType: 'warning',
    alertTitle: '5万円以上の支出です',
    alertText: '明細の記載と領収書写しの添付が必要です。画像もあわせて保存されるので提出前も安心。',
    aiReason: '政治活動用ポスターの印刷のため「宣伝事業費」と判断しました。',
  },
  {
    id: 'gas',
    label: '活動車ガソリン代 ¥6,200',
    title: 'ガソリン給油代',
    amount: '¥6,200',
    category: '備品・消耗品費',
    date: '2026/12/22（R8/12/22）',
    shop: '中央セルフSS',
    address: '愛媛県松山市△△町5-1',
    purpose: '地域訪問用車両ガソリン代',
    alertType: 'ok',
    alertTitle: 'チェック完了・問題なし',
    alertText: '資金管理団体の基準（5万円未満）のため写し添付は不要。領収書画像は3年保存用に保管されます。',
    aiReason: '活動車両の燃料費のため「備品・消耗品費」と判断しました。',
  },
  {
    id: 'cafe',
    label: '支援者カフェ打合せ ¥1,800',
    title: 'カフェ打ち合わせ',
    amount: '¥1,800',
    category: '組織活動費',
    date: '2026/12/24（R8/12/24）',
    shop: '駅前カフェテラス',
    address: '愛媛県松山市□□1-3',
    purpose: 'ボランティア打ち合わせ茶菓代',
    alertType: 'ok',
    alertTitle: 'チェック完了・メモ記録済',
    alertText: '私的飲食と誤解されないよう、メモ欄に「相手・議題」も一緒に残せます。',
    aiReason: '支援者との打ち合わせ飲食のため「組織活動費」と判断しました。',
  },
];

const DEMO_STEPS = [
  {
    id: 0,
    badge: 'STEP 1',
    title: 'レシートをスマホで撮る',
    desc: '受け取ったらその場でパシャリ。斜めや少し暗い写真でもそのまま取り込めます。',
    icon: Camera,
  },
  {
    id: 1,
    badge: 'STEP 2',
    title: 'AIが法定費目へ自動仕分け',
    desc: '日付・金額・支払先・住所・費目を一瞬で読み取り。手入力の手間がグッと減ります。',
    icon: Sparkles,
  },
  {
    id: 2,
    badge: 'STEP 3',
    title: '法令ミス・添付漏れを自動チェック',
    desc: '5万円以上の写し添付や企業献金NGなど、うっかりしやすいルールをその場でお知らせ。',
    icon: ShieldAlert,
  },
  {
    id: 3,
    badge: 'STEP 4',
    title: '総務省様式CSV＆A4台紙を出力',
    desc: '和暦付きの転記用CSVと、整理番号入りの領収書A4印刷台紙をワンタップで準備できます。',
    icon: FileSpreadsheet,
  },
];

export default function PoliMoneyDemo() {
  const [userRow, setUserRow] = useState(null);
  const [receiptIdx, setReceiptIdx] = useState(0);
  const [stepIdx, setStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);

  const currentReceipt = DEMO_RECEIPTS[receiptIdx];

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const { data } = await supabase.auth.getSession();
        const sessionUser = data?.session?.user;
        if (!sessionUser || !active) return;
        const { data: u } = await supabase
          .from('users')
          .select('id, display_name, role')
          .eq('id', sessionUser.id)
          .maybeSingle();
        if (active) {
          setUserRow(u || { id: sessionUser.id, display_name: sessionUser.user_metadata?.display_name || 'ログイン中' });
        }
      } catch {
        // ignore unauthenticated lookup errors
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!isPlaying) return undefined;
    const timer = setInterval(() => {
      setStepIdx((prev) => (prev + 1) % DEMO_STEPS.length);
    }, AUTOPLAY_MS);
    return () => clearInterval(timer);
  }, [isPlaying, stepIdx, receiptIdx]);

  const handleReceiptSelect = (idx) => {
    setReceiptIdx(idx);
    setStepIdx(0);
    setIsPlaying(true);
    trackEvent('money_demo_action', { action: 'receipt_switch', receipt_id: DEMO_RECEIPTS[idx].id });
  };

  const handleStepSelect = (idx) => {
    setStepIdx(idx);
    trackEvent('money_demo_action', { action: 'step_select', step: idx + 1 });
  };

  const primaryCtaTo = userRow ? '/report/app' : '/auth?mode=register&from=report';
  const primaryCtaLabel = userRow ? 'アプリを開く' : '3ヶ月無料で始めてみる';

  return (
    <div className="pm-page">
      <MoneySubNav activePath="/report/demo" user={userRow} />

      <main className="pm-container pm-demo-theater-wrap">
        {/* シンプル見出し */}
        <div className="pm-demo-hero-head">
          <span className="pm-eyebrow">15秒でわかる操作イメージ</span>
          <h1>レシートを撮ってから提出準備まで、自動で流れます。</h1>
          <p>
            難しい操作はありません。下のレシートを切り替えると、実際の画面の流れをそのままご覧いただけます。
          </p>

          <div className="pm-demo-chip-bar" role="group" aria-label="サンプルレシート切替">
            {DEMO_RECEIPTS.map((r, idx) => (
              <button
                key={r.id}
                type="button"
                onClick={() => handleReceiptSelect(idx)}
                className={`pm-demo-receipt-chip ${receiptIdx === idx ? 'is-active' : ''}`}
              >
                <ReceiptText size={14} /> {r.label}
              </button>
            ))}
          </div>
        </div>

        {/* オートプレイ・ビジュアルシアター */}
        <section className="pm-theater-grid" aria-label="PoliReport 自動再生操作デモ">
          {/* 左：iPhone モックアップ */}
          <div className="pm-phone-stage">
            <div className="pm-phone-glow" aria-hidden="true" />
            <div className="pm-iphone-frame">
              <div className="pm-iphone-island" aria-hidden="true" />
              <div className="pm-iphone-screen">
                <div className="pm-iphone-statusbar">
                  <span>9:41</span>
                  <span className="pm-iphone-app-tag">PoliReport</span>
                  <span className="pm-iphone-dots">•••</span>
                </div>

                {/* 自動進行バー */}
                <div className="pm-autoplay-track" aria-hidden="true">
                  <div
                    key={`${receiptIdx}-${stepIdx}-${isPlaying}`}
                    className={`pm-autoplay-fill ${isPlaying ? 'is-running' : ''}`}
                    style={{ animationDuration: `${AUTOPLAY_MS}ms` }}
                  />
                </div>

                {stepIdx === 0 && (
                  <div className="pm-demo-pane" key={`s0-${currentReceipt.id}`}>
                    <div className="pm-demo-cam-view">
                      <div className="pm-demo-receipt-paper">
                        <div className="pm-demo-receipt-head">領 収 書</div>
                        <div className="pm-demo-receipt-line w80" />
                        <div className="pm-demo-receipt-row">
                          <span>{currentReceipt.title}</span>
                          <strong>{currentReceipt.amount}</strong>
                        </div>
                        <div className="pm-demo-receipt-line w60" />
                        <div className="pm-demo-receipt-line w70" />
                        <div className="pm-demo-receipt-foot">{currentReceipt.shop}</div>
                      </div>
                      <div className="pm-demo-scan-line" aria-hidden="true" />
                      <div className="pm-demo-corner tl" aria-hidden="true" />
                      <div className="pm-demo-corner tr" aria-hidden="true" />
                      <div className="pm-demo-corner bl" aria-hidden="true" />
                      <div className="pm-demo-corner br" aria-hidden="true" />
                    </div>
                    <div className="pm-demo-cam-footer">
                      <div className="pm-demo-status-pill">
                        <ScanLine size={13} /> レシートを読み取り中...
                      </div>
                      <div className="pm-demo-shutter-row">
                        <span className="pm-demo-mini-note">カメラ撮影</span>
                        <div className="pm-demo-shutter-btn" aria-hidden="true">
                          <Camera size={18} color="#FFFFFF" />
                        </div>
                        <span className="pm-demo-mini-note">画像選択OK</span>
                      </div>
                    </div>
                  </div>
                )}

                {stepIdx === 1 && (
                  <div className="pm-demo-pane" key={`s1-${currentReceipt.id}`}>
                    <div className="pm-demo-ai-banner">
                      <Sparkles size={14} /> AIが自動で入力しました
                    </div>
                    <div className="pm-demo-field-card">
                      <div className="pm-demo-field-row">
                        <span>法定費目</span>
                        <strong className="pm-demo-cat-chip">{currentReceipt.category}</strong>
                      </div>
                      <div className="pm-demo-field-row">
                        <span>金額（税込）</span>
                        <strong className="pm-demo-price">{currentReceipt.amount}</strong>
                      </div>
                      <div className="pm-demo-field-row">
                        <span>日付</span>
                        <strong>{currentReceipt.date}</strong>
                      </div>
                      <div className="pm-demo-field-row">
                        <span>支払先</span>
                        <strong>{currentReceipt.shop}</strong>
                      </div>
                      <div className="pm-demo-field-row">
                        <span>住所</span>
                        <strong>{currentReceipt.address}</strong>
                      </div>
                    </div>
                    <div className="pm-demo-reason-note">
                      <strong>仕分けメモ：</strong>{currentReceipt.aiReason}
                    </div>
                    <div className="pm-demo-save-btn">
                      <CheckCircle2 size={15} /> 確認して保存
                    </div>
                  </div>
                )}

                {stepIdx === 2 && (
                  <div className="pm-demo-pane" key={`s2-${currentReceipt.id}`}>
                    <div className="pm-demo-summary-head">
                      <span>法令・添付チェック</span>
                      <span className="pm-demo-org-tag">資金管理団体</span>
                    </div>

                    <div className={`pm-demo-check-big ${currentReceipt.alertType}`}>
                      {currentReceipt.alertType === 'warning' ? (
                        <AlertTriangle size={28} />
                      ) : (
                        <CheckCircle2 size={28} />
                      )}
                      <strong>{currentReceipt.alertTitle}</strong>
                      <span>{currentReceipt.alertText}</span>
                    </div>

                    <div className="pm-demo-field-card">
                      <div className="pm-demo-field-row">
                        <span>目的</span>
                        <strong>{currentReceipt.purpose}</strong>
                      </div>
                      <div className="pm-demo-field-row">
                        <span>企業献金NGチェック</span>
                        <strong style={{ color: '#0D8259' }}>OK ✓</strong>
                      </div>
                      <div className="pm-demo-field-row">
                        <span>パーティー5万円超</span>
                        <strong style={{ color: '#0D8259' }}>OK ✓</strong>
                      </div>
                    </div>

                    <div className="pm-demo-save-btn">
                      <Lock size={14} /> 本人専用で安全に保存済
                    </div>
                  </div>
                )}

                {stepIdx === 3 && (
                  <div className="pm-demo-pane" key={`s3-${currentReceipt.id}`}>
                    <div className="pm-demo-summary-head">
                      <span>提出準備まとめ</span>
                      <span className="pm-demo-org-tag">3月31日期限</span>
                    </div>

                    <div className="pm-demo-kpi-row">
                      <div className="pm-demo-kpi">
                        <span>登録済み支出</span>
                        <strong>¥482,600</strong>
                      </div>
                      <div className="pm-demo-kpi ok">
                        <span>確認漏れ</span>
                        <strong>0件 ✓</strong>
                      </div>
                    </div>

                    <div className="pm-demo-export-card">
                      <div className="pm-demo-export-icon csv">
                        <FileSpreadsheet size={18} />
                      </div>
                      <div className="pm-demo-export-body">
                        <strong>総務省 様式第7号 CSV</strong>
                        <span>和暦日付・整理番号付きで出力</span>
                      </div>
                      <Download size={15} color="#109B6B" />
                    </div>

                    <div className="pm-demo-export-card">
                      <div className="pm-demo-export-icon print">
                        <Printer size={18} />
                      </div>
                      <div className="pm-demo-export-body">
                        <strong>領収書写し A4台紙印刷</strong>
                        <span>そのままPDF保存・印刷OK</span>
                      </div>
                      <CheckCircle2 size={15} color="#109B6B" />
                    </div>

                    <div className="pm-demo-sheet-preview">
                      <div className="pm-demo-sheet-card">
                        <span>No.1</span>
                        <ReceiptText size={16} color="#0D8259" />
                        <strong>{currentReceipt.amount}</strong>
                      </div>
                      <div className="pm-demo-sheet-card">
                        <span>No.2</span>
                        <ReceiptText size={16} color="#0D8259" />
                        <strong>¥54,000</strong>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 右：4ステップ進行リスト */}
          <div className="pm-showcase-steps">
            <div className="pm-autoplay-controls">
              <button
                type="button"
                className="pm-autoplay-btn"
                onClick={() => setIsPlaying((prev) => !prev)}
              >
                {isPlaying ? <Pause size={14} /> : <Play size={14} />}
                <span>{isPlaying ? '自動再生中（一時停止）' : '一時停止中（再開）'}</span>
              </button>
              <span className="pm-autoplay-step-num">
                {stepIdx + 1} / {DEMO_STEPS.length}
              </span>
            </div>

            {DEMO_STEPS.map((step, idx) => {
              const Icon = step.icon;
              const isActive = stepIdx === idx;
              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => handleStepSelect(idx)}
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
          </div>
        </section>

        {/* 下部スッキリCTA */}
        <section className="pm-demo-bottom-cta">
          <div>
            <h2>イメージが掴めたら、さっそく始めてみませんか？</h2>
            <p>初回3ヶ月無料キャンペーン実施中。フリープランはずっと0円で、AI自動仕分けも月10枚まで無料です。</p>
          </div>
          <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
            <Link to={primaryCtaTo} className="pm-btn pm-btn-white">
              {primaryCtaLabel} <ArrowRight size={16} />
            </Link>
            <Link to="/report/guide" className="pm-btn pm-btn-ghost-white">
              機能・法改正・料金を見る
            </Link>
          </div>
        </section>

        <div className="pm-disclaimer-box" style={{ marginTop: '1.5rem' }}>
          <Info size={16} style={{ flexShrink: 0, marginTop: '2px', color: '#64748B' }} />
          <div><strong>免責事項：</strong>{MONEY_DISCLAIMER_TEXT}</div>
        </div>
      </main>

      <SeoFooter />
    </div>
  );
}
