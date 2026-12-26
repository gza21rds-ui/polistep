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
  Zap,
  PlayCircle,
  BookOpen,
} from 'lucide-react';
import SuiteAppBar from '../common/SuiteAppBar';
import { SeoFooter } from '../common/SeoPageLayout';
import MoneySubNav from './MoneySubNav';
import MoneyFeatureShowcase from './MoneyFeatureShowcase';
import { supabase } from '../../lib/supabase';
import { buildPoliStepUtmUrl, trackEvent } from '../../lib/analytics';
import {
  MONEY_DISCLAIMER_TEXT,
  MONEY_FAQS,
  ORG_TYPES,
  QUICK_CHECK_PRESETS,
  diagnoseExpenseQuick,
} from '../../data/moneyMasterData';
import './poliMoney.css';

export default function PoliMoneyLanding() {
  const [userRow, setUserRow] = useState(null);
  const [showFloatingCta, setShowFloatingCta] = useState(false);
  const [orgType, setOrgType] = useState('fund_management');
  const [expenseText, setExpenseText] = useState(QUICK_CHECK_PRESETS[1].text);
  const [expenseAmount, setExpenseAmount] = useState(String(QUICK_CHECK_PRESETS[1].amount));
  const [diagResult, setDiagResult] = useState(() =>
    diagnoseExpenseQuick({
      text: QUICK_CHECK_PRESETS[1].text,
      amount: QUICK_CHECK_PRESETS[1].amount,
      orgType: 'fund_management',
    })
  );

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

  const runQuickCheck = (text, amount, nextOrgType, source = 'manual') => {
    const res = diagnoseExpenseQuick({
      text,
      amount,
      orgType: nextOrgType,
    });
    setDiagResult(res);
    trackEvent('money_quick_check', {
      event_category: 'engagement',
      org_type: nextOrgType,
      category_code: res.category.code,
      requires_detail: res.requiresDetail,
      amount: res.amount,
      source,
    });
  };

  const handleOrgChange = (nextOrgType) => {
    setOrgType(nextOrgType);
    if (expenseText.trim()) {
      runQuickCheck(expenseText, expenseAmount, nextOrgType, 'org_switch');
    }
  };

  const handlePresetClick = (preset) => {
    setExpenseText(preset.text);
    setExpenseAmount(String(preset.amount));
    runQuickCheck(preset.text, preset.amount, orgType, `preset_${preset.id}`);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    runQuickCheck(expenseText, expenseAmount, orgType, 'manual_submit');
  };

  const primaryCtaTo = userRow ? '/money/app' : '/auth?mode=register&from=money';
  const primaryCtaLabel = userRow ? 'PoliMoney アプリを開く' : '完全無料で始める（30秒）';

  return (
    <div className="pm-page pm-lp-page">
      <SuiteAppBar activeApp="polimoney" user={userRow} />
      <MoneySubNav activePath="/money" user={userRow} />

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
                <strong>地方自治体議員・新人候補者・後援会</strong>のための政治資金収支報告書サポート（国会議員関係団体にも対応）。レシート撮影で法定13費目に自動仕分けし、提出前エラーチェック＆総務省様式第7号エクスポートまでスマホで完結します。
              </p>

              <div className="pm-hero-actions">
                <Link to={primaryCtaTo} className="pm-btn pm-btn-primary pm-btn-lg">
                  {primaryCtaLabel} <ArrowRight size={18} />
                </Link>
                <Link to="/money/demo" className="pm-btn pm-btn-outline pm-btn-lg">
                  <PlayCircle size={17} color="#059669" /> 登録不要で操作デモ
                </Link>
              </div>
              <div style={{ marginBottom: '1rem', fontSize: '0.84rem' }}>
                <a href="#quick-check" style={{ color: '#047857', fontWeight: 800, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                  <Zap size={14} /> 「これ何費目？領収書いる？」3秒クイック診断を試す ↓
                </a>
              </div>

              <div className="pm-hero-checks">
                <span><CheckCircle2 size={15} /> 団体3区分に完全対応</span>
                <span><CheckCircle2 size={15} /> PoliStepと1アカウント共通</span>
                <span><Lock size={14} /> 本人限定RLSで厳格保護</span>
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

              {/* フローティングUIカード 1（右上）：AI仕分け結果 */}
              <div className="pm-float-card pm-float-top" aria-hidden="true">
                <div className="pm-float-icon green">
                  <Sparkles size={15} />
                </div>
                <div>
                  <span className="pm-float-label">AI自動仕分け</span>
                  <strong>宣伝事業費 ・ ¥68,000</strong>
                </div>
              </div>

              {/* フローティングUIカード 2（左下）：法令アラート */}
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
        <section className="pm-pain-strip" aria-label="PoliMoneyが選ばれる理由">
          <div className="pm-container pm-pain-grid">
            <div className="pm-pain-item">
              <div className="pm-pain-icon"><Camera size={20} /></div>
              <div>
                <strong>撮るだけで記帳完了</strong>
                <span>紙の山から解放。スマホ圧縮＆自動仕分けでスキマ時間に整理。</span>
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
                <strong>提出準備を一気に短縮</strong>
                <span>Excel文字化けゼロのCSVとA4領収書台紙をワンクリック出力。</span>
              </div>
            </div>
          </div>
        </section>

        {/* 3. インタラクティブ iPhone デモ（3ステップ） */}
        <section id="how-to-use" className="pm-section pm-section-warm">
          <div className="pm-container">
            <div className="pm-section-header">
              <span className="pm-eyebrow">STEP BY STEP · LIVE DEMO</span>
              <h2 className="pm-section-title">スマホ3ステップで、収支報告の準備まで一直線</h2>
              <p className="pm-section-desc">
                撮影 → AI仕分け＆法令チェック → CSV・A4印刷。実際の操作イメージをタップして体験できます。
              </p>
            </div>
            <MoneyFeatureShowcase />
          </div>
        </section>

        {/* 4. 登録不要クイック診断（マグネット機能） */}
        <section id="quick-check" className="pm-section pm-section-alt">
          <div className="pm-container">
            <div className="pm-section-header">
              <span className="pm-eyebrow">登録不要・無料お試し</span>
              <h2 className="pm-section-title">これ、どの費目？領収書添付いる？3秒診断</h2>
              <p className="pm-section-desc">
                団体区分を選んで支出内容と金額を入力すると、総務省様式の法定費目と領収書写し添付の要否をその場で判定します。
              </p>
            </div>

            <div className="pm-diag-card">
              <div className="pm-org-switch" role="radiogroup" aria-label="政治団体の区分">
                {ORG_TYPES.map((org) => (
                  <button
                    key={org.key}
                    type="button"
                    role="radio"
                    aria-checked={orgType === org.key}
                    onClick={() => handleOrgChange(org.key)}
                    className={`pm-org-pill ${orgType === org.key ? 'is-active' : ''}`}
                  >
                    <strong>{org.shortLabel}</strong>
                    <span>{org.ruleBadge}</span>
                  </button>
                ))}
              </div>

              <p className="pm-preset-label">よくある支出をワンタップで試す：</p>
              <div className="pm-presets">
                {QUICK_CHECK_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handlePresetClick(preset)}
                    className="pm-preset-btn"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              <form onSubmit={handleSubmit} className="pm-diag-form">
                <div className="pm-field">
                  <label htmlFor="pm-diag-text">支出の内容（自由入力）</label>
                  <input
                    id="pm-diag-text"
                    type="text"
                    className="pm-input"
                    value={expenseText}
                    onChange={(e) => setExpenseText(e.target.value)}
                    placeholder="例：駅前のカフェで支援者と打ち合わせ、2連ポスター印刷"
                    required
                  />
                </div>
                <div className="pm-field">
                  <label htmlFor="pm-diag-amount">金額（円・税込）</label>
                  <input
                    id="pm-diag-amount"
                    type="number"
                    min="0"
                    className="pm-input"
                    value={expenseAmount}
                    onChange={(e) => setExpenseAmount(e.target.value)}
                    placeholder="例：68000"
                  />
                </div>
                <button type="submit" className="pm-btn pm-btn-primary">
                  診断する
                </button>
              </form>

              {diagResult && (
                <div className="pm-diag-result" aria-live="polite">
                  <div className="pm-diag-result-grid">
                    <div className="pm-diag-box">
                      <div className="pm-diag-box-label">推奨される法定費目（{diagResult.category.group}）</div>
                      <div className="pm-diag-box-value">{diagResult.category.label}</div>
                      <div className="pm-diag-box-sub">{diagResult.category.description}</div>
                    </div>
                    <div className={`pm-diag-box ${diagResult.requiresDetail ? 'is-warning' : ''}`}>
                      <div className="pm-diag-box-label">領収書写し・明細記載の判定（{diagResult.orgMeta.shortLabel}）</div>
                      <div className="pm-diag-box-value" style={{ display: 'flex', alignItems: 'flex-start', gap: '0.4rem' }}>
                        {diagResult.requiresDetail ? (
                          <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
                        ) : (
                          <CheckCircle2 size={18} color="#059669" style={{ flexShrink: 0, marginTop: '2px' }} />
                        )}
                        <span>{diagResult.receiptStatus}</span>
                      </div>
                      {diagResult.amount > 0 && (
                        <div className="pm-diag-box-sub">判定金額：{diagResult.amount.toLocaleString()}円</div>
                      )}
                    </div>
                  </div>
                  <div className="pm-diag-note">
                    <strong>実務ポイント：</strong>{diagResult.note}
                  </div>
                  <div className="pm-diag-cta-bar">
                    <span style={{ fontSize: '0.84rem', fontWeight: 700, color: '#065F46' }}>
                      領収書を撮って年間集計＆CSV出力するなら、無料アカウント登録へ
                    </span>
                    <Link to={primaryCtaTo} className="pm-btn pm-btn-primary pm-btn-sm">
                      {userRow ? 'アプリで領収書を登録する' : '領収書を撮って集計する（無料登録）'} <ArrowRight size={15} />
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* 5. 地方自治体議員向け 差別化＆料金2プラン比較 */}
        <section id="pricing" className="pm-section pm-section-warm">
          <div className="pm-container">
            <div className="pm-section-header">
              <span className="pm-eyebrow">2027年1月法改正 応援キャンペーン</span>
              <h2 className="pm-section-title">初回3ヶ月無料。その後も月額1,980円。</h2>
              <p className="pm-section-desc">
                秘書がいない地方自治体議員・無所属新人でも導入しやすいシンプル料金。フリープランはずっと0円で、AI自動仕分けは毎月10枚まで無料で使えます。
              </p>
            </div>

            <div className="pm-plan-grid">
              {/* フリープラン */}
              <div className="pm-plan-card">
                <div className="pm-plan-top">
                  <span className="pm-plan-badge free">ずっと無料</span>
                  <h3>フリープラン</h3>
                  <p>まずは小さく試したい後援会・新人候補者に</p>
                </div>
                <div className="pm-plan-price">
                  ¥0<span>/ 月</span>
                </div>
                <ul className="pm-plan-list">
                  <li><CheckCircle2 size={15} color="#059669" /> 収支記帳・領収書画像保管 <strong>無制限</strong></li>
                  <li><CheckCircle2 size={15} color="#059669" /> レシートAI自動仕分け <strong>月10枚まで無料</strong></li>
                  <li><CheckCircle2 size={15} color="#059669" /> ローカル費目サジェスト・支払先補完 <strong>無制限</strong></li>
                  <li><CheckCircle2 size={15} color="#059669" /> 法令アラート・提出期限カウントダウン</li>
                  <li><CheckCircle2 size={15} color="#059669" /> 会計帳簿CSV・領収書A4台紙印刷</li>
                </ul>
                <Link to={primaryCtaTo} className="pm-btn pm-btn-outline pm-btn-block">
                  無料で始める（登録30秒）
                </Link>
              </div>

              {/* スタンダードプラン（メイン訴求） */}
              <div className="pm-plan-card is-featured">
                <div className="pm-plan-ribbon">2027年1月法改正 応援・3ヶ月無料</div>
                <div className="pm-plan-top">
                  <span className="pm-plan-badge pro">地方議員におすすめ</span>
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
                  <li><CheckCircle2 size={15} color="#059669" /> 資金管理団体・後援会・国会議員関係の3区分</li>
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
              href={buildPoliStepUtmUrl('https://poliside.net/#pricing', 'money_pricing_poliside_bundle', 'polimoney_lp')}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.75rem',
                marginTop: '1.25rem',
                padding: '1rem 1.25rem',
                borderRadius: '16px',
                background: 'linear-gradient(135deg, #FFF7ED 0%, #FFFFFF 100%)',
                border: '1.5px solid #FDBA74',
                textDecoration: 'none',
                color: '#1E293B',
                boxShadow: '0 4px 14px rgba(244, 123, 32, 0.08)',
              }}
            >
              <div style={{ flex: '1 1 300px' }}>
                <div style={{ fontSize: '0.74rem', fontWeight: 800, color: '#EA580C', marginBottom: '0.2rem' }}>
                  ★ PoliSide（月額5,000円・税別）ご契約者さま限定
                </div>
                <div style={{ fontSize: '0.92rem', fontWeight: 800, color: '#0F172A', lineHeight: 1.5 }}>
                  候補者HP保守＋月1回相談に加え、PoliMoneyスタンダード（通常1,980円）を含む<span style={{ color: '#EA580C' }}>全4DXアプリが追加料金なし</span>で使い放題。
                </div>
              </div>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.84rem', fontWeight: 800, color: '#FFFFFF', background: '#F47B20', padding: '0.55rem 1.05rem', borderRadius: '9999px', whiteSpace: 'nowrap' }}>
                PoliSideを見る →
              </span>
            </a>

            <div className="pm-pricing-visual-banner">
              <img
                src="/money_pricing_visual.jpg"
                alt="整理整頓されたデスクとスマートフォンのイメージ"
                loading="lazy"
                decoding="async"
              />
              <div className="pm-pricing-visual-banner-body">
                <span className="pm-eyebrow" style={{ marginBottom: '0.45rem' }}>地方自治体議員に特化</span>
                <h3>秘書がいなくても、総務省ソフト転記までミスなく完走。</h3>
                <p>
                  地方議員に多い「資金管理団体（5万円以上明細）」と「後援会（総額計上）」をワンタップ切替。過去の支払先・住所の自動補完、3月31日提出期限カウントダウン、和暦（R8等）入りの様式第7号CSV出力で、年末の帳簿地獄をゼロにします。
                </p>
                <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', marginTop: '1rem' }}>
                  <Link to="/money/demo" className="pm-btn pm-btn-primary pm-btn-sm">
                    <PlayCircle size={15} /> 操作デモを試す
                  </Link>
                  <Link to="/money/guide" className="pm-btn pm-btn-outline pm-btn-sm">
                    <BookOpen size={15} /> 法改正・費目・比較表を見る
                  </Link>
                </div>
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
                駅頭や地域訪問を記録した直後に、そのまま同じアプリでガソリン代や印刷代のレシートを整理できます。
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
                href={buildPoliStepUtmUrl('https://polidash.jp/', 'money_lp_eco_polidash', 'polimoney_lp')}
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
                href={buildPoliStepUtmUrl('https://poliside.net/', 'money_lp_eco_poliside', 'polimoney_lp')}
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

        {/* 7. FAQ */}
        <section className="pm-section pm-section-warm">
          <div className="pm-container">
            <div className="pm-section-header">
              <span className="pm-eyebrow">FAQ</span>
              <h2 className="pm-section-title">よくある質問</h2>
            </div>
            <div className="pm-faq-list">
              {MONEY_FAQS.slice(0, 3).map((item) => (
                <details key={item.q} className="pm-faq-item">
                  <summary>
                    <span>{item.q}</span>
                    <ChevronDown size={17} color="#64748B" />
                  </summary>
                  <p>{item.a}</p>
                </details>
              ))}
            </div>
            <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
              <Link to="/money/guide" className="pm-btn pm-btn-outline">
                <BookOpen size={16} /> すべてのFAQ・法定13費目・2027年法改正・比較表を見る <ArrowRight size={15} />
              </Link>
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
              <a href="#quick-check" className="pm-btn pm-btn-ghost-white pm-btn-lg">
                登録不要の費目診断を試す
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
