import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  FileSpreadsheet,
  Info,
  PlayCircle,
  Scale,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import SuiteAppBar from '../common/SuiteAppBar';
import { SeoFooter } from '../common/SeoPageLayout';
import MoneySubNav from './MoneySubNav';
import { supabase } from '../../lib/supabase';
import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  MONEY_COMPARISON_ROWS,
  MONEY_DISCLAIMER_TEXT,
  MONEY_FAQS,
  ORG_TYPES,
} from '../../data/moneyMasterData';
import './poliMoney.css';

const TOC_ITEMS = [
  { href: '#org-rules', label: '団体3区分ルール' },
  { href: '#categories', label: '法定費目一覧' },
  { href: '#law-2027', label: '2027年1月法改正' },
  { href: '#soumu-export', label: '総務省ソフト出力' },
  { href: '#pricing-detail', label: '料金・比較表' },
  { href: '#faq', label: 'FAQ' },
];

export default function PoliMoneyGuide() {
  const [userRow, setUserRow] = useState(null);

  useEffect(() => {
    window.scrollTo(0, 0);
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

  const primaryCtaTo = userRow ? '/money/app' : '/auth?mode=register&from=money';
  const primaryCtaLabel = userRow ? 'アプリを開く' : '3ヶ月無料で始める';
  const ordinaryCats = EXPENSE_CATEGORIES.filter((c) => c.groupCode === 'ordinary');
  const politicalCats = EXPENSE_CATEGORIES.filter((c) => c.groupCode === 'political');

  return (
    <div className="pm-page">
      <SuiteAppBar activeApp="polimoney" user={userRow} />
      <MoneySubNav activePath="/money/guide" user={userRow} />

      <main>
        {/* ガイド見出し */}
        <section className="pm-guide-hero">
          <div className="pm-container">
            <span className="pm-eyebrow">DETAILS &amp; GUIDE</span>
            <h1 style={{ fontSize: 'clamp(1.65rem, 3vw, 2.25rem)', fontWeight: 900, margin: '0.2rem 0 0.65rem', lineHeight: 1.3 }}>
              PoliMoney 機能・2027年法改正・総務省出力・料金詳細
            </h1>
            <p style={{ fontSize: '0.94rem', color: '#475569', maxWidth: '760px', lineHeight: 1.75, margin: '0 0 1.25rem' }}>
              地方自治体議員・無所属新人・後援会の方が迷わず政治資金収支報告書を準備できるよう、法定費目マスタ・3区分ルール・2027年1月法改正・総務省ソフトへの転記手順を1ページにまとめました。
            </p>

            <div className="pm-toc-row" aria-label="ページ内目次">
              {TOC_ITEMS.map((item) => (
                <a key={item.href} href={item.href} className="pm-toc-chip">
                  {item.label}
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* 1. 団体3区分ルール */}
        <section id="org-rules" className="pm-section pm-section-alt">
          <div className="pm-container">
            <div className="pm-guide-sec-head">
              <span className="pm-eyebrow">RULE 01</span>
              <h2>対応する政治団体の3区分（いつでも切替OK）</h2>
            </div>
            <div className="pm-guide-3col">
              {ORG_TYPES.map((org) => (
                <div key={org.key} className="pm-feature-card">
                  <span className="pm-org-badge" style={{ marginBottom: '0.6rem' }}>{org.shortLabel}</span>
                  <h3 style={{ fontSize: '1rem', marginBottom: '0.45rem' }}>{org.ruleBadge}</h3>
                  <p>{org.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 2. 法定費目一覧 */}
        <section id="categories" className="pm-section pm-section-warm">
          <div className="pm-container">
            <div className="pm-guide-sec-head">
              <span className="pm-eyebrow">RULE 02</span>
              <h2>総務省様式準拠 法定費目一覧（支出13費目・収入8費目）</h2>
            </div>

            <div className="pm-table-wrap" style={{ marginBottom: '1.5rem' }}>
              <table className="pm-compare-table">
                <thead>
                  <tr>
                    <th style={{ width: '160px' }}>大区分</th>
                    <th style={{ width: '240px' }}>法定費目</th>
                    <th>主な対象支出・実務メモ</th>
                  </tr>
                </thead>
                <tbody>
                  {ordinaryCats.map((c) => (
                    <tr key={c.code}>
                      <td><span className="pm-badge pm-badge-expense">I. 経常経費</span></td>
                      <th scope="row">{c.label}</th>
                      <td>{c.description}</td>
                    </tr>
                  ))}
                  {politicalCats.map((c) => (
                    <tr key={c.code}>
                      <td><span className="pm-badge pm-badge-income">II. 政治活動費</span></td>
                      <th scope="row">{c.label}</th>
                      <td>{c.description}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="pm-table-wrap">
              <table className="pm-compare-table">
                <thead>
                  <tr>
                    <th style={{ width: '160px' }}>区分</th>
                    <th style={{ width: '240px' }}>収入の費目</th>
                    <th>公開基準・注意点</th>
                  </tr>
                </thead>
                <tbody>
                  {INCOME_CATEGORIES.map((c) => (
                    <tr key={c.code}>
                      <td><span className="pm-badge pm-badge-income">収入の部</span></td>
                      <th scope="row">{c.label}</th>
                      <td>{c.description}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* 3. 2027年1月法改正 */}
        <section id="law-2027" className="pm-section pm-section-alt">
          <div className="pm-container">
            <div className="pm-guide-sec-head">
              <span className="pm-eyebrow">RULE 03 · 2027年1月施行</span>
              <h2>改正政治資金規正法（2027年1月1日〜）と自動チェック対応</h2>
            </div>

            <div className="pm-guide-3col">
              <div className="pm-feature-card">
                <div className="pm-feature-icon"><Scale size={20} /></div>
                <h3>パーティー公開基準「5万円超」</h3>
                <p>2027年1月1日以降の政治資金パーティー対価は、1回1人5万円超（従来20万円超）で公開対象になります。PoliMoneyは5万円超入力時に自動で警告表示します。</p>
              </div>
              <div className="pm-feature-card">
                <div className="pm-feature-icon"><ShieldAlert size={20} /></div>
                <h3>企業献金NG・個人寄附上限チェック</h3>
                <p>資金管理団体・個人政治団体での企業・法人からの寄附を赤アラートで検知。個人寄附は同一人物の年間累計5万円超・上限150万円超を自動判定します。</p>
              </div>
              <div className="pm-feature-card">
                <div className="pm-feature-icon"><FileSpreadsheet size={20} /></div>
                <h3>オンライン提出・デジタル化対応</h3>
                <p>政党・政治資金団体・国会議員関係政治団体はオンライン提出が義務化。地方自治体でもデジタル記帳と様式第7号転記データの整備が急務です。</p>
              </div>
            </div>
          </div>
        </section>

        {/* 4. 総務省ソフト出力 */}
        <section id="soumu-export" className="pm-section pm-section-warm">
          <div className="pm-container">
            <div className="pm-guide-sec-head">
              <span className="pm-eyebrow">EXPORT</span>
              <h2>総務省「収支報告書等作成ソフト」・選管様式への出力手順</h2>
              <p style={{ fontSize: '0.9rem', color: '#475569', marginTop: '0.4rem', lineHeight: 1.7 }}>
                総務省の公式デスクトップアプリは外部CSVの直接一括インポート仕様を非公開としているため、PoliMoneyでは<strong>様式第7号の項目順・和暦（R8等）・整理番号</strong>を揃えたBOM付きUTF-8 CSVを出力し、転記時間を大幅に削減します。
              </p>
            </div>

            <div className="pm-submit-steps">
              <div className="pm-submit-step">
                <span className="pm-submit-step-num">1</span>
                <div>
                  <strong>「提出チェック」でエラー0件にする</strong>
                  <span>住所・職業・領収書画像の漏れや企業献金NGをアプリ内でまとめて解消します。</span>
                </div>
              </div>
              <div className="pm-submit-step">
                <span className="pm-submit-step-num">2</span>
                <div>
                  <strong>支出CSV・収入CSV・領収書A4台紙を出力</strong>
                  <span>Excel文字化けゼロのCSVを並べて、総務省ソフトや都道府県選管Excelへスピーディーに転記。</span>
                </div>
              </div>
              <div className="pm-submit-step">
                <span className="pm-submit-step-num">3</span>
                <div>
                  <strong>提出期限までにオンライン／窓口提出</strong>
                  <span>地方議員・一般政治団体は原則3月31日、国会議員関係政治団体は5月31日が提出期限です。</span>
                </div>
              </div>
            </div>

            <div style={{ marginTop: '1.25rem', display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              <Link to="/money/demo" className="pm-btn pm-btn-outline">
                <PlayCircle size={16} /> 操作デモでサンプルCSVを試す
              </Link>
              <Link to={primaryCtaTo} className="pm-btn pm-btn-primary">
                <Sparkles size={16} /> {primaryCtaLabel}
              </Link>
            </div>
          </div>
        </section>

        {/* 5. 料金・比較表 */}
        <section id="pricing-detail" className="pm-section pm-section-alt">
          <div className="pm-container">
            <div className="pm-guide-sec-head">
              <span className="pm-eyebrow">PRICING &amp; COMPARISON</span>
              <h2>料金詳細と他手段との比較</h2>
            </div>

            <div className="pm-plan-grid" style={{ marginBottom: '2rem' }}>
              <div className="pm-plan-card">
                <span className="pm-plan-badge free">ずっと無料</span>
                <h3 style={{ margin: '0 0 0.25rem' }}>フリープラン（月額 ¥0）</h3>
                <ul className="pm-plan-list">
                  <li><CheckCircle2 size={15} color="#059669" /> 記帳・領収書保管・法令アラート無制限</li>
                  <li><CheckCircle2 size={15} color="#059669" /> レシートAI自動仕分け <strong>月10枚まで無料</strong></li>
                  <li><CheckCircle2 size={15} color="#059669" /> ローカル費目サジェスト・支払先補完無制限</li>
                </ul>
              </div>
              <div className="pm-plan-card is-featured">
                <span className="pm-plan-badge pro">初回3ヶ月無料</span>
                <h3 style={{ margin: '0 0 0.25rem' }}>スタンダードプラン（月額 ¥1,980税込）</h3>
                <ul className="pm-plan-list">
                  <li><CheckCircle2 size={15} color="#059669" /> レシートAI自動仕分け <strong>月100枚まで</strong>（11枚目以降対応）</li>
                  <li><CheckCircle2 size={15} color="#059669" /> 総務省様式第7号エクスポート（和暦CSV）</li>
                  <li><CheckCircle2 size={15} color="#059669" /> 提出前エラー一括チェック・A4領収書台紙印刷</li>
                </ul>
              </div>
            </div>

            <div
              style={{
                marginBottom: '1.75rem',
                padding: '0.95rem 1.15rem',
                borderRadius: '14px',
                background: '#FFF7ED',
                border: '1.5px solid #FDBA74',
                fontSize: '0.86rem',
                color: '#7C2D12',
                lineHeight: 1.6,
              }}
            >
              <strong>★ PoliSide（月額5,000円・税別）ご契約者さま：</strong>
              候補者HP保守・月1回相談に加え、PoliMoneyスタンダード（通常月額1,980円）とPoliStart / PoliStep / PoliDashの全有料機能が追加料金なしで利用できます。
            </div>

            <div className="pm-table-wrap">
              <table className="pm-compare-table">
                <thead>
                  <tr>
                    <th>比較項目</th>
                    <th className="is-highlight">★ PoliMoney</th>
                    <th>政治資金向け民間SaaS</th>
                    <th>汎用クラウド会計</th>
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

        {/* 6. 全FAQ */}
        <section id="faq" className="pm-section pm-section-warm">
          <div className="pm-container">
            <div className="pm-section-header">
              <span className="pm-eyebrow">FAQ</span>
              <h2 className="pm-section-title">よくある質問（すべて）</h2>
            </div>
            <div className="pm-faq-list">
              {MONEY_FAQS.map((item) => (
                <details key={item.q} className="pm-faq-item" open>
                  <summary>
                    <span>{item.q}</span>
                    <ChevronDown size={17} color="#64748B" />
                  </summary>
                  <p>{item.a}</p>
                </details>
              ))}
            </div>

            <div style={{ textAlign: 'center', marginTop: '2.25rem', display: 'flex', justifyContent: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
              <Link to={primaryCtaTo} className="pm-btn pm-btn-primary">
                {primaryCtaLabel} <ArrowRight size={17} />
              </Link>
              <Link to="/money/demo" className="pm-btn pm-btn-outline">
                登録不要の操作デモを試す
              </Link>
            </div>
          </div>
        </section>

        <div className="pm-disclaimer-band">
          <div className="pm-container">
            <div className="pm-disclaimer-box">
              <Info size={16} style={{ flexShrink: 0, marginTop: '2px', color: '#64748B' }} />
              <div><strong>免責事項：</strong>{MONEY_DISCLAIMER_TEXT}</div>
            </div>
          </div>
        </div>
      </main>

      <SeoFooter />
    </div>
  );
}
