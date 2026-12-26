import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  Calculator,
  Rocket,
  MapPin,
  Receipt,
  LayoutGrid,
  BookOpen,
} from 'lucide-react';
import SeoPageLayout from './common/SeoPageLayout';
import { buildPoliStepUtmUrl } from '../lib/analytics';

const ROADMAP_PHASES = [
  {
    period: '1年〜6か月前',
    accent: 'sky',
    title: '土台づくりと目標数の設計',
    points: [
      '政治団体設立届や口座準備の全体像を把握する',
      '当選ラインの票数と、1日あたりの活動目安を逆算する',
      '会社員・子育てとの両立スケジュールを決める',
    ],
  },
  {
    period: '6か月〜3か月前',
    accent: 'orange',
    title: '駅頭・地域回りと発信の習慣化',
    points: [
      '朝の駅頭・ビラ配布枚数と反応メモを地図に残す',
      '地域訪問での要望を場所ごとに記録し政策づくりに活かす',
      '毎晩30秒のSNS日報で地域への露出を積み上げる',
    ],
  },
  {
    period: '3か月〜1か月前',
    accent: 'indigo',
    title: '公費負担・提出書類・収支の整理',
    points: [
      '供託金・公費負担（選挙公営）の上限と手続きを確認する',
      '事前審査に向けた届出書類と締切をカレンダーに登録する',
      '領収書や費目を日常的に整理し収支報告の負担を減らす',
    ],
  },
  {
    period: '告示直前〜当日',
    accent: 'emerald',
    title: 'スタッフ動線とポスター管理の最適化',
    points: [
      'ポスター掲示場の配置と担当割り振りを地図で整理する',
      'ボランティアには専用URLをLINEで渡して即稼働する',
      '活動漏れ・重複エリアをリアルタイムで解消する',
    ],
  },
];

const FREE_TOOLS = [
  {
    num: '01',
    name: 'PoliStart（ポリスタート）',
    sub: '出馬手続き・供託金・公費負担＆締切ナビ',
    desc: '自治体区分と告示予定日を選ぶだけで、供託金・公費負担上限・立候補届出書類・逆算スケジュールを無料チェック。',
    icon: Rocket,
    href: '/start',
    internal: true,
    cta: '手続きナビを開く',
  },
  {
    num: '02',
    name: '活動量＆費用シミュレーター',
    sub: '登録不要・10秒で試算',
    desc: '目標票数と残り日数から「1日何件動くべきか」と供託金・DX節約額の目安をその場で試算できます。',
    icon: Calculator,
    href: '/simulator',
    internal: false,
    cta: '10秒で試算する',
  },
  {
    num: '03',
    name: 'PoliStep（本体）',
    sub: '活動マップ・目標逆算・30秒SNS日報',
    desc: '駅頭ビラ枚数や訪問・対話メモをスマホ地図に3秒記録。目標ペース管理とSNS日報画像生成まで完全0円。',
    icon: MapPin,
    href: '/auth?mode=register',
    internal: true,
    cta: '無料で始める',
  },
  {
    num: '04',
    name: 'PoliReport（ポリレポート）',
    sub: '領収書AI自動仕分け・収支報告書サポート',
    desc: 'レシートをスマホで撮るだけで法定13費目に自動仕分け。CSV出力やA4領収書台紙印刷にも対応。',
    icon: Receipt,
    href: '/report',
    internal: true,
    cta: 'PoliReportを見る',
  },
  {
    num: '05',
    name: 'PoliDash（ポリダッシュ）',
    sub: '告示日のポスター貼付マップ＆AIルート',
    desc: 'ポスター掲示場の住所一括登録と最短ルート自動生成で、告示日のポスター貼りを初日で終わらせる無料ツール。',
    icon: LayoutGrid,
    href: buildPoliStepUtmUrl('https://polidash.jp/', 'touitsu2027_polidash', 'touitsu2027'),
    external: true,
    cta: 'PoliDashを見る',
  },
];

const RECOMMENDED_GUIDES = [
  {
    href: '/guides/side-job-company-employee-election-preparation',
    tag: 'スケジュール',
    title: '会社員のまま地方選挙へ出馬準備する現実的スケジュール',
  },
  {
    href: '/guides/independent-newcomer-6month-activity-budget',
    tag: '半年計画',
    title: '地盤なしの無所属新人が半年間でやるべき活動と費用配分',
  },
  {
    href: '/guides/local-election-deposit-and-forfeiture-line-guide',
    tag: '供託金',
    title: '地方選挙の供託金と没収ラインの計算方法',
  },
  {
    href: '/guides/public-subsidy-election-car-poster-flyer-limits',
    tag: '公費負担',
    title: '選挙公営（公費負担）で無料になる項目と上限額の仕組み',
  },
  {
    href: '/guides/political-group-registration-steps-for-beginners',
    tag: '手続き',
    title: '政治団体設立届の出し方完全ガイド（最小2名体制）',
  },
  {
    href: '/guides/pre-election-activity-legal-checklist',
    tag: '法令確認',
    title: '政治活動の事前運動違反ライン完全チェックリスト',
  },
];

export default function Touitsu2027Page() {
  return (
    <SeoPageLayout activePath="/touitsu-2027">
      <section className="seo-hero">
        <div className="seo-container">
          <span className="pd-eyebrow sky">2027 UNIFIED LOCAL ELECTIONS</span>
          <h1 className="seo-h1">
            2027年統一地方選挙の準備を、
            <br />
            <span className="text-gradient-animated">無料でぜんぶ揃える</span>。
          </h1>
          <p className="seo-lead">
            出馬の手続き確認、目標からの逆算、日々の駅頭・訪問記録、収支整理、ポスター貼りまで。初めて挑戦する方でも迷わず進められるよう、時期別のやることと無料ツールを1ページにまとめました。
          </p>
          <div className="seo-hero-links">
            <a href="#roadmap" className="seo-inline-pill">
              <Calendar size={14} /> 時期別ロードマップを見る
            </a>
            <a href="#tools" className="seo-inline-pill">
              <Rocket size={14} /> 無料ツール5選へ
            </a>
          </div>
        </div>
      </section>

      <section id="roadmap" className="pd-section pd-bg-warm">
        <div className="seo-container">
          <div className="pd-section-head">
            <span className="pd-eyebrow orange">ROADMAP</span>
            <h2>告示日から逆算する4つの準備ステップ</h2>
          </div>

          <div className="seo-roadmap-grid">
            {ROADMAP_PHASES.map((phase) => (
              <div key={phase.period} className={`seo-roadmap-card accent-${phase.accent}`}>
                <span className={`seo-period-badge ${phase.accent}`}>{phase.period}</span>
                <h3>{phase.title}</h3>
                <ul>
                  {phase.points.map((pt) => (
                    <li key={pt}>{pt}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="tools" className="pd-section pd-bg-white">
        <div className="seo-container">
          <div className="pd-section-head">
            <span className="pd-eyebrow sky">FREE TOOLKIT</span>
            <h2>すべて無料で使える5つの準備ツール</h2>
          </div>

          <div className="seo-tools-grid">
            {FREE_TOOLS.map((tool) => {
              const Icon = tool.icon;
              return (
                <div key={tool.num} className="seo-tool-card">
                  <div className="seo-tool-head">
                    <span className="seo-tool-icon">
                      <Icon size={20} color="#0284C7" />
                    </span>
                    <span className="seo-tool-num">TOOL {tool.num}</span>
                  </div>
                  <h3>{tool.name}</h3>
                  <div className="seo-tool-sub">{tool.sub}</div>
                  <p>{tool.desc}</p>
                  {tool.internal ? (
                    <Link to={tool.href} className="btn-outline tap-scale seo-tool-btn">
                      {tool.cta} <ArrowRight size={14} />
                    </Link>
                  ) : (
                    <a
                      href={tool.href}
                      className="btn-outline tap-scale seo-tool-btn"
                      {...(tool.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                    >
                      {tool.cta} <ArrowRight size={14} />
                    </a>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="pd-section pd-bg-warm">
        <div className="seo-container">
          <div className="pd-section-head">
            <span className="pd-eyebrow orange">GUIDES</span>
            <h2>2027統一地方選におすすめの実践ガイド</h2>
          </div>

          <div className="seo-guide-grid">
            {RECOMMENDED_GUIDES.map((g) => (
              <a key={g.href} href={g.href} className="seo-guide-card">
                <span className="seo-guide-tag">
                  <BookOpen size={11} /> {g.tag}
                </span>
                <h3>{g.title}</h3>
                <span className="seo-guide-more">記事を読む →</span>
              </a>
            ))}
          </div>

          <div style={{ textAlign: 'center', marginTop: '1.75rem' }}>
            <a href="/guides/" className="btn-outline tap-scale seo-more-guides-btn">
              すべての実践ガイドを見る <ArrowRight size={15} />
            </a>
          </div>
        </div>
      </section>
    </SeoPageLayout>
  );
}
