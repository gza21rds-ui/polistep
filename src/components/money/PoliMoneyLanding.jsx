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
} from 'lucide-react';
import SuiteAppBar from '../common/SuiteAppBar';
import { supabase } from '../../lib/supabase';
import { trackEvent } from '../../lib/analytics';
import {
  MONEY_COMPARISON_ROWS,
  MONEY_DISCLAIMER_TEXT,
  MONEY_FAQS,
  ORG_TYPES,
  QUICK_CHECK_PRESETS,
  diagnoseExpenseQuick,
} from '../../data/moneyMasterData';
import './poliMoney.css';

export default function PoliMoneyLanding() {
  const [userRow, setUserRow] = useState(null);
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
  const primaryCtaLabel = userRow ? 'PoliMoney アプリを開く' : '完全無料で始める（登録30秒）';

  return (
    <div className="pm-page">
      <SuiteAppBar activeApp="polimoney" user={userRow} />

      <main>
        {/* ヒーロー */}
        <section className="pm-hero">
          <div className="pm-container pm-hero-grid">
            <div>
              <div className="pm-hero-badge">
                <Sparkles size={14} /> 基本機能0円・AI自動仕分けも月10枚まで無料
              </div>
              <h1 className="pm-hero-title">
                レシート撮影だけで、<br />
                <span className="pm-hero-title-accent">政治資金の記帳・仕分け</span>を<br />
                スマホで完結。
              </h1>
              <p className="pm-hero-lead">
                PoliMoney（ポリマネー）は、地方議員・新人候補者・後援会のための政治資金収支報告書サポートアプリです。
                レシートを撮るだけでAIが法定費目に自動仕分け。5万円/1万円明細ルールや企業献金NGを自動警告し、転記用CSVとA4領収書台紙をワンクリック出力できます。
              </p>
              <div className="pm-hero-actions">
                <Link to={primaryCtaTo} className="pm-btn pm-btn-primary">
                  {primaryCtaLabel} <ArrowRight size={17} />
                </Link>
                <a href="#quick-check" className="pm-btn pm-btn-outline">
                  まずは登録不要で費目診断
                </a>
              </div>
              <div className="pm-hero-checks">
                <span><CheckCircle2 size={15} /> 団体3区分に完全対応</span>
                <span><CheckCircle2 size={15} /> PoliStepと1アカウント共通</span>
                <span><CheckCircle2 size={15} /> 本人限定RLSで厳格保護</span>
              </div>
            </div>

            <div className="pm-hero-card">
              <div className="pm-hero-card-title">
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                  <ReceiptText size={16} /> 3ステップで収支整理が完了
                </span>
                <span className="pm-badge pm-badge-income">月10枚AI無料</span>
              </div>
              <div className="pm-mini-steps">
                <div className="pm-mini-step">
                  <div className="pm-mini-step-icon"><Camera size={18} /></div>
                  <div>
                    <strong>1. スマホで領収書をパシャリ</strong>
                    <span>自動リサイズ圧縮して送信。AIが日付・金額・支払先・住所を読み取り。</span>
                  </div>
                </div>
                <div className="pm-mini-step">
                  <div className="pm-mini-step-icon"><ShieldAlert size={18} /></div>
                  <div>
                    <strong>2. 法定13費目へ自動仕分け＆警告</strong>
                    <span>資金管理団体5万円以上・国会議員関係1万円超の添付漏れを即チェック。</span>
                  </div>
                </div>
                <div className="pm-mini-step">
                  <div className="pm-mini-step-icon"><FileSpreadsheet size={18} /></div>
                  <div>
                    <strong>3. CSV ＆ 領収書A4台紙を出力</strong>
                    <span>Excel文字化けゼロのBOM付きCSVと、提出用の領収書写し印刷に対応。</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 登録不要クイック診断 */}
        <section id="quick-check" className="pm-section">
          <div className="pm-container">
            <div className="pm-section-header">
              <span className="pm-eyebrow">登録不要・無料お試し</span>
              <h2 className="pm-section-title">これ、どの費目？領収書添付いる？3秒診断</h2>
              <p className="pm-section-desc">
                団体区分を選んで支出内容と金額を入力すると、総務省様式の法定費目と領収書写し添付の要否をその場でチェックできます。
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

        {/* 主な機能 */}
        <section className="pm-section pm-section-alt">
          <div className="pm-container">
            <div className="pm-section-header">
              <span className="pm-eyebrow">MVP 機能</span>
              <h2 className="pm-section-title">新人・若手地方議員の「経理の不安」をまるごと解消</h2>
              <p className="pm-section-desc">
                高額な専用ソフトは不要。日々の政治活動のスキマ時間にスマホ1台で完結する4つのコア機能を搭載しました。
              </p>
            </div>
            <div className="pm-features-grid">
              <div className="pm-feature-card">
                <div className="pm-feature-icon"><Camera size={21} /></div>
                <h3>レシートAI自動仕分け</h3>
                <p>スマホで撮影した領収書から日付・金額・支払先・住所・法定13費目をAIが自動抽出（月10枚まで無料・超過時は手動＆ローカル無料サジェスト対応）。</p>
              </div>
              <div className="pm-feature-card">
                <div className="pm-feature-icon"><ShieldAlert size={21} /></div>
                <h3>法令ミス防止アラート</h3>
                <p>企業・法人献金NG、パーティー5万円超公開対象、個人寄附5万円超/150万円上限、領収書画像・住所漏れを自動警告。</p>
              </div>
              <div className="pm-feature-card">
                <div className="pm-feature-icon"><FileSpreadsheet size={21} /></div>
                <h3>転記用CSVワンクリック</h3>
                <p>Excelで文字化けしないBOM付きUTF-8で出力。総務省ソフトや選管フォーマットへの転記作業を一気に短縮します。</p>
              </div>
              <div className="pm-feature-card">
                <div className="pm-feature-icon"><Printer size={21} /></div>
                <h3>領収書写しA4台紙印刷</h3>
                <p>基準額以上（5万円以上／1万円超）の領収書画像に整理番号・費目・日付・金額を付けてA4用紙へ自動整列してPDF化。</p>
              </div>
            </div>
          </div>
        </section>

        {/* 競合比較 */}
        <section className="pm-section">
          <div className="pm-container">
            <div className="pm-section-header">
              <span className="pm-eyebrow">比較表</span>
              <h2 className="pm-section-title">他サービス・総務省公式ソフトとの比較</h2>
              <p className="pm-section-desc">
                PoliMoneyは「日々の記帳・仕分け・転記準備」に特化することで、個人・若手地方議員でも0円から使える圧倒的な導入しやすさを実現しました。
              </p>
            </div>
            <div className="pm-table-wrap">
              <table className="pm-compare-table">
                <thead>
                  <tr>
                    <th>比較項目</th>
                    <th className="is-highlight">★ PoliMoney</th>
                    <th>ポリスケ（民間SaaS）</th>
                    <th>汎用会計（freee等）</th>
                    <th>総務省公式ソフト</th>
                  </tr>
                </thead>
                <tbody>
                  {MONEY_COMPARISON_ROWS.map((row) => (
                    <tr key={row.feature}>
                      <th scope="row">{row.feature}</th>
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
        </section>

        {/* FAQ */}
        <section className="pm-section pm-section-alt">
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

            <div style={{ textAlign: 'center', marginTop: '2.25rem' }}>
              <Link to={primaryCtaTo} className="pm-btn pm-btn-primary">
                {primaryCtaLabel} <ArrowRight size={17} />
              </Link>
              <div style={{ marginTop: '0.9rem', fontSize: '0.84rem', color: '#64748B' }}>
                <Link to="/start" style={{ color: '#047857', fontWeight: 700, textDecoration: 'none' }}>
                  <Scale size={13} style={{ verticalAlign: '-2px', marginRight: '3px' }} />
                  出馬手続き・供託金ナビ（PoliStart）も見る →
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="pm-disclaimer-footer">
        <div className="pm-container">
          <div className="pm-disclaimer-box">
            <Info size={16} style={{ flexShrink: 0, marginTop: '2px', color: '#64748B' }} />
            <div>
              <strong>免責事項：</strong>
              {MONEY_DISCLAIMER_TEXT}
              <div style={{ marginTop: '0.4rem' }}>
                <Link to="/terms" style={{ color: '#475569', marginRight: '1rem' }}>利用規約</Link>
                <Link to="/privacy" style={{ color: '#475569', marginRight: '1rem' }}>プライバシーポリシー</Link>
                <Link to="/legal" style={{ color: '#475569', marginRight: '1rem' }}>特定商取引法に基づく表記</Link>
                <Link to="/" style={{ color: '#475569' }}>PoliStep TOP</Link>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
