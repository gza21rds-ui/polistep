import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Camera,
  ShieldAlert,
  FileSpreadsheet,
  Printer,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  AlertTriangle,
  Info,
  ChevronDown,
  ReceiptText,
  Scale,
  Lock,
  Rocket,
  MapPin,
  Pin,
  HeartHandshake,
  ScanLine,
  Download,
  Pause,
  Play,
  CalendarClock,
  FileCheck2,
  Building2,
} from 'lucide-react';
import MoneySubNav from './MoneySubNav';
import { supabase } from '../../lib/supabase';
import { SeoFooter } from '../common/SeoPageLayout';
import { buildPoliStepUtmUrl, trackEvent } from '../../lib/analytics';
import {
  MONEY_COMPARISON_ROWS,
  MONEY_DISCLAIMER_TEXT,
  MONEY_FAQS,
  ORG_TYPES,
} from '../../data/moneyMasterData';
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

const FORM7_SAMPLE_ROWS = [
  {
    no: '1',
    group: '経常経費',
    category: '備品・消耗品費',
    purpose: '地域訪問用車両ガソリン代',
    amount: '¥6,200',
    wareki: 'R8/12/22',
    payee: '中央セルフSS（松山市△△町5-1）',
    attach: '不要',
    attachOk: false,
  },
  {
    no: '2',
    group: '経常経費',
    category: '事務所費',
    purpose: '案内状郵送用 切手代',
    amount: '¥11,000',
    wareki: 'R8/12/23',
    payee: '中央郵便局（松山市〇〇1-1）',
    attach: '区分により要',
    attachOk: false,
  },
  {
    no: '3',
    group: '政治活動費',
    category: '宣伝事業費',
    purpose: '2連ポスター印刷代',
    amount: '¥68,000',
    wareki: 'R8/12/20',
    payee: '瀬戸内プリント㈱（松山市〇〇町2-4-1）',
    attach: '写し添付 ✓',
    attachOk: true,
  },
  {
    no: '4',
    group: '政治活動費',
    category: '機関紙誌の発行事業費',
    purpose: '活動レポート印刷代',
    amount: '¥54,000',
    wareki: 'R8/12/18',
    payee: '瀬戸内プリント㈱（松山市〇〇町2-4-1）',
    attach: '写し添付 ✓',
    attachOk: true,
  },
];

export default function PoliMoneyLanding() {
  const [userRow, setUserRow] = useState(null);
  const [showFloatingCta, setShowFloatingCta] = useState(false);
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
    const onScroll = () => {
      setShowFloatingCta(window.scrollY > 360);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const scrollToHash = () => {
      const hash = window.location.hash;
      if (!hash) return;
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    };
    const t = setTimeout(scrollToHash, 80);
    window.addEventListener('hashchange', scrollToHash);
    return () => {
      clearTimeout(t);
      window.removeEventListener('hashchange', scrollToHash);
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
  const primaryCtaLabel = userRow ? 'PoliReport アプリを開く' : '3ヶ月無料で始める';

  return (
    <div className="pm-page pm-lp-page">
      <MoneySubNav activePath="/report" user={userRow} />

      <main>
        {/* 1. ビジュアルスプリット ヒーロー */}
        <section className="pm-hero-v2">
          <div className="pm-container pm-hero-v2-grid">
            <div className="pm-hero-v2-copy">
              <div className="pm-hero-badge">
                <Sparkles size={14} /> 2027年1月法改正対応・3ヶ月無料キャンペーン実施中
              </div>
              <h1 className="pm-hero-title">
                レシート撮影だけで、<br />
                <span className="pm-hero-title-accent">政治資金の記帳・仕分け</span>を<br />
                スマホで完結。
              </h1>
              <p className="pm-hero-lead">
                撮ったレシートを法定13費目にAI自動仕分け。法令アラート・提出前エラーチェックから、<strong>総務省様式第7号（和暦CSV）＆A4領収書台紙</strong>の出力までスムーズにつながります。
              </p>

              <div className="pm-hero-actions">
                <Link to={primaryCtaTo} className="pm-btn pm-btn-primary pm-btn-lg">
                  {primaryCtaLabel} <ArrowRight size={18} />
                </Link>
                <a href="#demo" className="pm-btn pm-btn-outline pm-btn-lg">
                  <Play size={16} color="#109B6B" /> 操作デモを見る
                </a>
              </div>

              <div className="pm-hero-checks">
                <span><CheckCircle2 size={15} /> 団体3区分に完全対応</span>
                <span><CheckCircle2 size={15} /> PoliStepと1アカウント共通</span>
                <span><Lock size={14} /> 本人アカウントのみ閲覧可能</span>
              </div>
            </div>

            <div className="pm-hero-visual-stage">
              <div className="pm-hero-photo-frame">
                <img
                  src="/money_hero_visual.jpg"
                  alt="スマホでレシートを撮影して政治資金の記帳を行うイメージ"
                  className="pm-hero-photo"
                  fetchPriority="high"
                  decoding="async"
                />
                <div className="pm-hero-photo-shade" aria-hidden="true" />
              </div>

              <div className="pm-float-card pm-float-top" aria-hidden="true">
                <div className="pm-float-icon green">
                  <Sparkles size={15} />
                </div>
                <div>
                  <span className="pm-float-label">AI自動仕分け</span>
                  <strong>宣伝事業費 ・ ¥68,000</strong>
                </div>
              </div>

              <div className="pm-float-card pm-float-bottom" aria-hidden="true">
                <div className="pm-float-icon amber">
                  <AlertTriangle size={15} />
                </div>
                <div>
                  <span className="pm-float-label">5万円以上チェック</span>
                  <strong>領収書写し添付対象 ✓</strong>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. 課題解決ポイント 3枚ストリップ */}
        <section className="pm-pain-strip" aria-label="PoliReportが選ばれる理由">
          <div className="pm-container pm-pain-grid">
            <div className="pm-pain-item">
              <div className="pm-pain-icon"><Camera size={20} /></div>
              <div>
                <strong>撮るだけで記帳完了</strong>
                <span>紙の山から解放。スマホ撮影＆自動仕分けでスキマ時間に整理。</span>
              </div>
            </div>
            <div className="pm-pain-item">
              <div className="pm-pain-icon"><ShieldAlert size={20} /></div>
              <div>
                <strong>法令ミスを事前に防止</strong>
                <span>企業献金NG・パーティー5万円超・領収書添付漏れを自動警告。</span>
              </div>
            </div>
            <div className="pm-pain-item">
              <div className="pm-pain-icon"><Printer size={20} /></div>
              <div>
                <strong>総務省様式＆A4台紙を一発出力</strong>
                <span>和暦入りの様式第7号CSVと領収書A4台紙をワンクリック準備。</span>
              </div>
            </div>
          </div>
        </section>

        {/* 3. オートプレイ操作デモ（#demo） */}
        <section id="demo" className="pm-section pm-section-warm pm-anchor-section">
          <div className="pm-container">
            <div className="pm-section-header">
              <span className="pm-eyebrow">15秒でわかる操作イメージ</span>
              <h2 className="pm-section-title">レシートを撮ってから提出準備まで、自動で流れます。</h2>
              <p className="pm-section-desc">
                難しい操作はありません。サンプルレシートを切り替えると、実際の画面の流れをそのままご覧いただけます。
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

            <div className="pm-theater-grid" aria-label="PoliReport 自動再生操作デモ">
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
            </div>
          </div>
        </section>

        {/* 4. 総務省様式第7号 Before / After ビジュアルセクション（#soumu） */}
        <section id="soumu" className="pm-section pm-section-alt pm-anchor-section">
          <div className="pm-container">
            <div className="pm-section-header">
              <span className="pm-eyebrow">BEFORE / AFTER · 総務省様式対応</span>
              <h2 className="pm-section-title">溜まったレシートが、そのまま「総務省 様式第7号」の形に整う。</h2>
              <p className="pm-section-desc">
                経常経費・政治活動費の並び順、和暦日付（R8等）、整理番号を自動で整列。Excelで文字化けしないCSVと、提出用のA4領収書台紙をワンクリックで出力できます。
              </p>
            </div>

            {/* Before -> Transform -> After フロー */}
            <div className="pm-ba-flow">
              <div className="pm-ba-card is-before">
                <div className="pm-ba-tag before">BEFORE：普段のレシート</div>
                <div className="pm-ba-receipt-stack">
                  <div className="pm-ba-mini-receipt">
                    <span>領収書 · ガソリン</span>
                    <strong>¥6,200</strong>
                  </div>
                  <div className="pm-ba-mini-receipt">
                    <span>領収書 · 2連ポスター</span>
                    <strong>¥68,000</strong>
                  </div>
                  <div className="pm-ba-mini-receipt">
                    <span>領収書 · 切手代</span>
                    <strong>¥11,000</strong>
                  </div>
                </div>
                <p className="pm-ba-caption">
                  費目の判定・和暦変換・5万円以上の仕分け・台紙への糊付けが毎年大変…
                </p>
              </div>

              <div className="pm-ba-arrow" aria-hidden="true">
                <div className="pm-ba-arrow-circle">
                  <Sparkles size={18} />
                </div>
                <span>自動整列</span>
              </div>

              <div className="pm-ba-card is-after">
                <div className="pm-ba-tag after">AFTER：様式第7号 出力イメージ</div>
                <div className="pm-form7-wrap">
                  <div className="pm-form7-head">
                    <span><FileSpreadsheet size={15} /> 支出簿（総務省 様式第7号 準拠・BOM付きUTF-8 CSV）</span>
                    <span className="pm-form7-badge">和暦自動変換</span>
                  </div>
                  <div className="pm-form7-scroll">
                    <table className="pm-form7-table">
                      <thead>
                        <tr>
                          <th>No.</th>
                          <th>大区分</th>
                          <th>法定費目</th>
                          <th>支出の目的</th>
                          <th className="num">金額</th>
                          <th>和暦</th>
                          <th>支払先・住所</th>
                          <th>写し</th>
                        </tr>
                      </thead>
                      <tbody>
                        {FORM7_SAMPLE_ROWS.map((row) => (
                          <tr key={row.no}>
                            <td>{row.no}</td>
                            <td>{row.group}</td>
                            <td><span className="pm-form7-cat">{row.category}</span></td>
                            <td>{row.purpose}</td>
                            <td className="num"><strong>{row.amount}</strong></td>
                            <td>{row.wareki}</td>
                            <td>{row.payee}</td>
                            <td>
                              <span className={`pm-form7-attach ${row.attachOk ? 'is-ok' : ''}`}>
                                {row.attach}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* A4 領収書台紙ミニプレビュー */}
                <div className="pm-a4-preview-bar">
                  <div className="pm-a4-preview-icon">
                    <Printer size={18} />
                  </div>
                  <div className="pm-a4-preview-text">
                    <strong>あわせて「領収書写し A4印刷台紙」も自動整列</strong>
                    <span>整理番号・日付・金額・支払先・法定費目と画像をA4縦にレイアウトし、そのままPDF保存・印刷できます。</span>
                  </div>
                  <div className="pm-a4-mini-pages" aria-hidden="true">
                    <div className="pm-a4-mini-page">
                      <span>No.3</span>
                      <strong>¥68,000</strong>
                    </div>
                    <div className="pm-a4-mini-page">
                      <span>No.4</span>
                      <strong>¥54,000</strong>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <p className="pm-soumu-note">
              ※ 総務省公式デスクトップソフトは外部CSVの直接一括取込仕様が非公開のため、PoliReportでは様式第7号の項目順・和暦日付に揃えた転記用CSVを出力し、手作業の転記ミス・時間ロスを大幅に削減します。
            </p>

            {/* 3つの法令・実務サポートカード */}
            <div className="pm-rule-strip">
              <div className="pm-rule-card">
                <div className="pm-rule-icon"><Building2 size={19} /></div>
                <h3>政治団体の3区分に対応</h3>
                <p>
                  {ORG_TYPES.map((o) => o.shortLabel).join('・')}を初期設定で選択可能（あとから切替OK）。基準額（5万円以上／1万円超／総額計上）を自動判定します。
                </p>
              </div>
              <div className="pm-rule-card">
                <div className="pm-rule-icon"><Scale size={19} /></div>
                <h3>2027年1月法改正アラート</h3>
                <p>
                  政治資金パーティー対価1回1人5万円超の公開対象警告、企業・法人寄附NG警告、個人寄附の年5万円超／150万円上限チェックを標準搭載。
                </p>
              </div>
              <div className="pm-rule-card">
                <div className="pm-rule-icon"><CalendarClock size={19} /></div>
                <h3>提出前チェック＆期限管理</h3>
                <p>
                  毎年3月31日の提出期限カウントダウンと、添付漏れ・住所未入力を一括抽出する提出前チェックで直前の慌てを防ぎます。
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 5. 料金2プラン＆比較表（#pricing） */}
        <section id="pricing" className="pm-section pm-section-warm pm-anchor-section">
          <div className="pm-container">
            <div className="pm-section-header">
              <span className="pm-eyebrow">PRICING & COMPARE</span>
              <h2 className="pm-section-title">初回3ヶ月無料。その後も月額1,980円。</h2>
              <p className="pm-section-desc">
                はじめての収支報告書準備から継続運用まで、無理なく続けられるシンプル料金。フリープランはずっと0円で、AI自動仕分けも毎月10枚まで無料です。
              </p>
            </div>

            <div className="pm-plan-grid">
              {/* フリープラン */}
              <div className="pm-plan-card">
                <div className="pm-plan-top">
                  <span className="pm-plan-badge free">ずっと無料</span>
                  <h3>フリープラン</h3>
                  <p>まずは小さく試したい候補者・後援会に</p>
                </div>
                <div className="pm-plan-price">
                  ¥0<span>/ 月</span>
                </div>
                <ul className="pm-plan-list">
                  <li><CheckCircle2 size={15} color="#059669" /> 収支記帳・領収書画像保管 <strong>無制限</strong></li>
                  <li><CheckCircle2 size={15} color="#059669" /> レシートAI自動仕分け <strong>月10枚まで無料</strong></li>
                  <li><CheckCircle2 size={15} color="#059669" /> 費目の自動候補・支払先補完 <strong>無制限</strong></li>
                  <li><CheckCircle2 size={15} color="#059669" /> 法令アラート・提出期限カウントダウン</li>
                  <li><CheckCircle2 size={15} color="#059669" /> 会計帳簿CSV・領収書A4台紙印刷</li>
                </ul>
                <Link to={primaryCtaTo} className="pm-btn pm-btn-outline pm-btn-block">
                  無料で始める（登録30秒）
                </Link>
              </div>

              {/* スタンダードプラン */}
              <div className="pm-plan-card is-featured">
                <div className="pm-plan-ribbon">2027年1月法改正 応援・3ヶ月無料</div>
                <div className="pm-plan-top">
                  <span className="pm-plan-badge pro">おすすめ</span>
                  <h3>スタンダードプラン</h3>
                  <p>初回3ヶ月 0円 → 4ヶ月目以降も月1,980円（税込）</p>
                </div>
                <div className="pm-plan-price">
                  ¥1,980<span>/ 月（税込）</span>
                </div>
                <div className="pm-plan-campaign-note">
                  今なら開始キャンペーンで <strong>最初の3ヶ月間 ¥0</strong>（期間内いつでも停止可）
                </div>
                <ul className="pm-plan-list">
                  <li><CheckCircle2 size={15} color="#059669" /> レシートAI自動仕分け <strong>月100枚まで</strong></li>
                  <li><CheckCircle2 size={15} color="#059669" /> <strong>総務省 様式第7号エクスポート（和暦CSV）</strong></li>
                  <li><CheckCircle2 size={15} color="#059669" /> 提出前エラー一括チェック（添付漏れ・上限）</li>
                  <li><CheckCircle2 size={15} color="#059669" /> 領収書写し A4台紙印刷（整理番号自動付番）</li>
                  <li><CheckCircle2 size={15} color="#059669" /> 資金管理団体・その他政治団体・国会議員関係の3区分</li>
                </ul>
                <Link to={primaryCtaTo} className="pm-btn pm-btn-primary pm-btn-block">
                  {userRow ? 'アプリを開いて使う' : '3ヶ月無料で始めてみる'} <ArrowRight size={17} />
                </Link>
                <div className="pm-pricing-foot-note">
                  ※ 現在は先行公開中のため、アカウント登録後そのまま機能をお試しいただけます（課金開始前に必ずご案内します）。
                </div>
              </div>
            </div>

            <a
              href={buildPoliStepUtmUrl('https://poliside.net/#pricing', 'money_pricing_poliside_bundle', 'polireport_lp')}
              target="_blank"
              rel="noopener noreferrer"
              className="pm-poliside-bundle-banner"
            >
              <div style={{ flex: '1 1 300px' }}>
                <div style={{ fontSize: '0.74rem', fontWeight: 800, color: '#EA580C', marginBottom: '0.2rem' }}>
                  ★ PoliSide（月額5,000円・税別）ご契約者さま限定
                </div>
                <div style={{ fontSize: '0.92rem', fontWeight: 800, color: '#0F172A', lineHeight: 1.5 }}>
                  候補者HP保守＋月1回相談に加え、PoliReportスタンダード（通常1,980円）を含む<span style={{ color: '#EA580C' }}>全4DXアプリが追加料金なし</span>で使い放題。
                </div>
              </div>
              <span className="pm-poliside-bundle-cta">
                PoliSideを見る →
              </span>
            </a>

            {/* 比較テーブル */}
            <div className="pm-compare-block">
              <div className="pm-compare-head">
                <h3><FileCheck2 size={18} color="#059669" /> 他の管理方法との比較</h3>
                <p>エクセル・汎用会計・公式デスクトップソフトと、実務のしやすさを比較しました。</p>
              </div>
              <div className="pm-table-wrap">
                <table className="pm-compare-table">
                  <thead>
                    <tr>
                      <th>比較項目</th>
                      <th className="is-highlight">PoliReport</th>
                      <th>政治資金向け民間SaaS</th>
                      <th>汎用クラウド会計</th>
                      <th>総務省ソフト</th>
                    </tr>
                  </thead>
                  <tbody>
                    {MONEY_COMPARISON_ROWS.map((row) => (
                      <tr key={row.feature}>
                        <th>{row.feature}</th>
                        <td className="is-highlight">{row.polimoney}</td>
                        <td>{row.polisuke}</td>
                        <td>{row.generic}</td>
                        <td>{row.mic}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>

        {/* 6. 連携ツール（写真付きビジュアルカード） */}
        <section className="pm-section pm-section-alt">
          <div className="pm-container">
            <div className="pm-section-header">
              <span className="pm-eyebrow">ECOSYSTEM · 1 ACCOUNT</span>
              <h2 className="pm-section-title">同じ無料アカウントで、選挙準備も活動もひとつに。</h2>
              <p className="pm-section-desc">
                駅頭や地域訪問を記録した直後に、そのまま同じアカウントでガソリン代や印刷代のレシートを整理できます。
              </p>
            </div>

            <div className="pm-eco-grid">
              <Link to="/start" className="pm-eco-card">
                <div className="pm-eco-thumb">
                  <img src="/start_roadmap.jpg" alt="PoliStart 出馬手続きナビ" loading="lazy" decoding="async" />
                  <span className="pm-eco-badge sky">完全0円 · 出馬手続き</span>
                </div>
                <div className="pm-eco-body">
                  <h3><Rocket size={16} color="#0284C7" /> PoliStart</h3>
                  <p>供託金・公費負担上限・必要書類＆逆算スケジュールを一括管理。</p>
                  <span className="pm-eco-link">PoliStart を開く →</span>
                </div>
              </Link>

              <Link to={userRow ? '/admin' : '/'} className="pm-eco-card">
                <div className="pm-eco-thumb">
                  <img src="/auth_visual_modern.jpg" alt="PoliStep 政治活動マップ" loading="lazy" decoding="async" />
                  <span className="pm-eco-badge sky">完全0円 · 活動マップ</span>
                </div>
                <div className="pm-eco-body">
                  <h3><MapPin size={16} color="#0284C7" /> PoliStep</h3>
                  <p>地域訪問・駅頭・対話ログをスマホ地図に記録＆30秒SNS日報生成。</p>
                  <span className="pm-eco-link">PoliStep を開く →</span>
                </div>
              </Link>

              <a
                href={buildPoliStepUtmUrl('https://polidash.jp/', 'report_lp_eco_polidash', 'polireport_lp')}
                target="_blank"
                rel="noopener noreferrer"
                className="pm-eco-card"
              >
                <div className="pm-eco-thumb">
                  <img src="/ecosystem_polidash.jpg" alt="PoliDash ポスター管理" loading="lazy" decoding="async" />
                  <span className="pm-eco-badge emerald">完全0円 · ポスター管理</span>
                </div>
                <div className="pm-eco-body">
                  <h3><Pin size={16} color="#059669" /> PoliDash</h3>
                  <p>掲示板の一括地図化・AI最短ルート生成・スタッフ共有で初日完了。</p>
                  <span className="pm-eco-link">PoliDash を見る →</span>
                </div>
              </a>

              <a
                href={buildPoliStepUtmUrl('https://poliside.net/', 'report_lp_eco_poliside', 'polireport_lp')}
                target="_blank"
                rel="noopener noreferrer"
                className="pm-eco-card dark"
              >
                <div className="pm-eco-thumb">
                  <img src="/ecosystem_poliside.jpg" alt="PoliSide 伴走支援・HP制作" loading="lazy" decoding="async" />
                  <span className="pm-eco-badge dark">伴走支援 · 候補者HP</span>
                </div>
                <div className="pm-eco-body">
                  <h3><HeartHandshake size={16} color="#38BDF8" /> PoliSide</h3>
                  <p>候補者HP制作＆月1回の壁打ち伴走で、ひとりで抱えない準備を。</p>
                  <span className="pm-eco-link light">PoliSide を見る →</span>
                </div>
              </a>
            </div>
          </div>
        </section>

        {/* 7. FAQ（全件表示） */}
        <section id="faq" className="pm-section pm-section-warm pm-anchor-section">
          <div className="pm-container">
            <div className="pm-section-header">
              <span className="pm-eyebrow">FAQ</span>
              <h2 className="pm-section-title">よくある質問</h2>
            </div>
            <div className="pm-faq-list">
              {MONEY_FAQS.map((item) => (
                <details key={item.q} className="pm-faq-item">
                  <summary>
                    <span>{item.q}</span>
                    <ChevronDown size={17} color="#64748B" />
                  </summary>
                  <p>{item.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* 8. 最終CTA バンド */}
        <section className="pm-final-cta">
          <div className="pm-container pm-final-cta-inner">
            <span className="pm-final-badge">
              <Scale size={14} /> 2027年3月31日 提出期限に向けて
            </span>
            <h2>
              溜まった領収書の整理は、<br />
              今日からスマホで終わらせよう。
            </h2>
            <p>
              まずは無料アカウントで政治団体の初期設定（30秒）。レシート1枚からその軽快さを体験できます。
            </p>
            <div className="pm-final-actions">
              <Link to={primaryCtaTo} className="pm-btn pm-btn-white pm-btn-lg">
                {primaryCtaLabel} <ArrowRight size={18} />
              </Link>
              <a href="#demo" className="pm-btn pm-btn-ghost-white pm-btn-lg">
                操作デモを見返す
              </a>
            </div>
          </div>
        </section>

        {/* 必須免責事項 */}
        <div className="pm-disclaimer-band">
          <div className="pm-container">
            <div className="pm-disclaimer-box">
              <Info size={16} style={{ flexShrink: 0, marginTop: '2px', color: '#64748B' }} />
              <div>
                <strong>免責事項：</strong>
                {MONEY_DISCLAIMER_TEXT}
              </div>
            </div>
          </div>
        </div>
      </main>

      <SeoFooter />

      {/* スマホ固定フローティングCTA */}
      {showFloatingCta && (
        <div className="pm-mobile-float-bar">
          <div className="pm-mobile-float-text">
            <span>2027年法改正 応援</span>
            <strong>3ヶ月無料 → 月1,980円</strong>
          </div>
          <Link to={primaryCtaTo} className="pm-btn pm-btn-primary pm-btn-sm">
            無料で始める <ArrowRight size={15} />
          </Link>
        </div>
      )}
    </div>
  );
}
