#!/usr/bin/env node
/**
 * PoliStart (/start) ハイブリッド・プリレンダ生成スクリプト
 *
 * `vite build` 後に dist/index.html をベースとして dist/start/index.html を生成する。
 * - Googlebot / AIクローラー(AEO)向け: /start 専用の title, description, canonical, OGP,
 *   JSON-LD (WebApplication + FAQPage + BreadcrumbList) および静的フォールバック HTML を埋め込み
 * - ユーザー(ブラウザ)向け: そのまま Vite ビルド済み React バンドルが起動し、
 *   PoliStep と完全同一の Supabase Auth セッション＆lazy chunk で動作する
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ELECTION_TYPES, FILING_DOCUMENTS, START_FAQS, START_PHASES } from '../src/data/startMasterData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const INDEX_HTML_PATH = path.join(DIST_DIR, 'index.html');
const OUT_DIR = path.join(DIST_DIR, 'start');
const OUT_HTML_PATH = path.join(OUT_DIR, 'index.html');

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const START_META = {
  title: 'PoliStart（ポリスタート）｜地方選挙の出馬手続き・供託金・公費負担・提出書類＆締切ナビ【完全無料】',
  description:
    '自治体区分と告示予定日を選ぶだけで、地方選挙の供託金・公費負担上限（令和7年改正対応）・立候補届出書類・逆算スケジュールを無料チェック。試算は登録不要、進捗の保存・スマホPC同期はPoliStepの無料アカウント連携で行えます。',
  keywords:
    'PoliStart, ポリスタート, 地方選挙 出馬手続き, 立候補 必要書類, 供託金 計算, 公費負担 上限, 選挙公営, 統一地方選挙 2027 準備, PoliStep',
  canonical: 'https://polistep.jp/start',
  ogTitle: 'PoliStart（ポリスタート）｜地方選挙の出馬手続き・供託金・公費負担＆締切ナビ【完全無料】',
  ogDescription:
    '選挙区分と告示予定日を選ぶだけで、供託金・公費負担上限・必要書類・告示日からの逆算スケジュールが一目で分かる無料DXナビ。',
};

const JSON_LD = [
  {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'PoliStart（ポリスタート）',
    alternateName: ['ポリスタート', 'polistart', '出馬手続き・締切ナビ'],
    url: START_META.canonical,
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Web',
    inLanguage: 'ja',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'JPY',
      name: '完全無料（試算はそのまま・進捗保存は無料アカウント連携）',
    },
    description: START_META.description,
    image: 'https://polistep.jp/brand/polistart/ogp.png',
    publisher: {
      '@type': 'Organization',
      name: 'PoliStart',
      url: 'https://polistep.jp/start',
    },
  },
  {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name: '地方選挙の立候補・出馬手続き 5ステップ',
    description: '告示6ヶ月前の政治団体設立届から、説明会・供託金納付・事前審査・告示日届出・選挙後15日以内の収支報告書提出までの手順。',
    inLanguage: 'ja',
    step: START_PHASES.map((phase, index) => ({
      '@type': 'HowToStep',
      position: index + 1,
      name: `${phase.badge}：${phase.title}（${phase.subtitle}）`,
      text: phase.beginnerLead,
      url: `${START_META.canonical}#step-${phase.id}`,
    })),
  },
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: START_FAQS.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.a,
      },
    })),
  },
  {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'PoliStep TOP', item: 'https://polistep.jp/' },
      { '@type': 'ListItem', position: 2, name: 'PoliStart（出馬手続き・締切ナビ）', item: START_META.canonical },
    ],
  },
];

function buildFallbackRootHtml() {
  const tableRows = ELECTION_TYPES.map(
    (t) =>
      `<tr><td>${escapeHtml(t.label)}</td><td>${(t.deposit / 10000).toLocaleString()}万円</td><td>${t.campaignDays}日間</td><td>${t.postcardLimit.toLocaleString()}枚</td><td>${t.flyerLimit.toLocaleString()}枚</td><td>${escapeHtml(t.unified2027Half)}（告示 ${escapeHtml(t.unified2027Notice)}）</td></tr>`
  ).join('\n          ');

  const requiredDocs = FILING_DOCUMENTS[0].items
    .map((d) => `<li><strong>${escapeHtml(d.name)}</strong>（${escapeHtml(d.where)}）：${escapeHtml(d.note)}</li>`)
    .join('\n          ');

  const phaseStepsHtml = START_PHASES.map(
    (p) => `<li><strong>${escapeHtml(p.badge)}：${escapeHtml(p.title)}（${escapeHtml(p.subtitle)}）</strong> — ${escapeHtml(p.beginnerLead)}</li>`
  ).join('\n          ');

  const faqHtml = START_FAQS.map(
    (f) => `<h3>Q. ${escapeHtml(f.q)}</h3><p>${escapeHtml(f.a)}</p>`
  ).join('\n        ');

  return `<main style="max-width:920px;margin:40px auto;padding:0 20px;font-family:sans-serif;line-height:1.8;color:#0F172A;">
        <h1>PoliStart（ポリスタート）｜地方選挙の出馬手続き・供託金・公費負担＆締切ナビ</h1>
        <p>${escapeHtml(START_META.description)}</p>
        <h2>地方選挙の立候補・出馬手続き 5ステップ</h2>
        <ol>
          ${phaseStepsHtml}
        </ol>
        <h2>地方選挙 8区分の供託金・選挙運動期間・ビラ／はがき上限 早見表（2027年統一地方選対応）</h2>
        <table border="1" cellpadding="6" cellspacing="0" style="border-collapse:collapse;width:100%;">
          <thead><tr><th>選挙区分</th><th>供託金</th><th>選挙期間</th><th>通常葉書</th><th>法定ビラ</th><th>2027統一選</th></tr></thead>
          <tbody>
          ${tableRows}
          </tbody>
        </table>
        <h2>公費負担（選挙公営）標準上限・法改正ルール要点</h2>
        <ul>
          <li>選挙運動用自動車（令和7年6月改正・2026年1月施行規格）：ハイヤー方式 64,500円/日、個別契約方式（車両 16,100円＋燃料 7,700円＋運転手 12,500円＝最大36,300円/日）。車両は乗車定員10人以下・車両総重量3.5トン未満に統一。</li>
          <li>選挙運動用ポスター作成：掲示場500箇所以下の単価上限＝ceil((586.88円×掲示場数＋316,250円)÷掲示場数)。規格は長さ42cm×幅40cm以内に統一、品位保持規定あり。</li>
          <li>選挙運動用ビラ作成：8.38円/枚（5万枚超は5.62円/枚）</li>
          <li>出納責任者・選挙事務所：出納責任者の選任・届出は法的必須（本人兼任可）。選挙事務所の設置は任意で、自宅を事務所として指定することも可能（1箇所まで・投票所から300m以上離れた場所）。</li>
        </ul>
        <h2>立候補届出の必須4点セット</h2>
        <ul>
          ${requiredDocs}
        </ul>
        <h2>よくある質問（FAQ）</h2>
        ${faqHtml}
        <p><a href="/">PoliStep TOPへ戻る</a> / <a href="/simulator">活動ノルマ＆費用シミュレーター</a> / <a href="/guides/">政治活動DX実践ガイド</a></p>
      </main>`;
}

function main() {
  if (!fs.existsSync(INDEX_HTML_PATH)) {
    console.error(`[prerender_start] dist/index.html が見つかりません: ${INDEX_HTML_PATH}`);
    process.exit(1);
  }

  let html = fs.readFileSync(INDEX_HTML_PATH, 'utf8');

  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(START_META.title)}</title>`);
  html = html.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/>/,
    `<meta name="description" content="${escapeHtml(START_META.description)}" />`
  );
  html = html.replace(
    /<meta\s+name="keywords"\s+content="[^"]*"\s*\/>/,
    `<meta name="keywords" content="${escapeHtml(START_META.keywords)}" />`
  );
  html = html.replace(
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/>/,
    `<link rel="canonical" href="${START_META.canonical}" />`
  );
  html = html.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/>/,
    `<meta property="og:title" content="${escapeHtml(START_META.ogTitle)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/>/,
    `<meta property="og:description" content="${escapeHtml(START_META.ogDescription)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:url"\s+content="[^"]*"\s*\/>/,
    `<meta property="og:url" content="${START_META.canonical}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/>/,
    `<meta name="twitter:title" content="${escapeHtml(START_META.ogTitle)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/>/,
    `<meta name="twitter:description" content="${escapeHtml(START_META.ogDescription)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:image"\s+content="[^"]*"\s*\/>/,
    `<meta property="og:image" content="https://polistep.jp/brand/polistart/ogp.png?v=20261226c" />`
  );
  html = html.replace(
    /<meta\s+property="og:site_name"\s+content="[^"]*"\s*\/>/,
    `<meta property="og:site_name" content="PoliStart" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/>/,
    `<meta name="twitter:image" content="https://polistep.jp/brand/polistart/ogp.png?v=20261226c" />`
  );
  html = html.replace(
    /<link\s+rel="icon"\s+type="image\/svg\+xml"\s+href="[^"]*"\s*\/>/,
    `<link rel="icon" type="image/svg+xml" href="/brand/polistart/favicon.svg?v=20261226c" />`
  );
  html = html.replace(
    /<link\s+rel="icon"\s+type="image\/x-icon"\s+href="[^"]*"\s*\/>/,
    `<link rel="icon" type="image/x-icon" href="/brand/polistart/favicon.ico?v=20261226c" />`
  );
  html = html.replace(
    /<link\s+rel="icon"\s+type="image\/png"\s+sizes="32x32"\s+href="[^"]*"\s*\/>/,
    `<link rel="icon" type="image/png" sizes="32x32" href="/brand/polistart/favicon-32x32.png?v=20261226c" />`
  );
  html = html.replace(
    /<link\s+rel="icon"\s+type="image\/png"\s+sizes="16x16"\s+href="[^"]*"\s*\/>/,
    `<link rel="icon" type="image/png" sizes="16x16" href="/brand/polistart/favicon-16x16.png?v=20261226c" />`
  );
  html = html.replace(
    /<link\s+rel="apple-touch-icon"\s+sizes="180x180"\s+href="[^"]*"\s*\/>/,
    `<link rel="apple-touch-icon" sizes="180x180" href="/brand/polistart/apple-touch-icon.png?v=20261226c" />`
  );
  html = html.replace(
    /<link\s+rel="manifest"\s+href="[^"]*"\s*\/>/,
    `<link rel="manifest" href="/brand/polistart/site.webmanifest?v=20261226c" />`
  );
  html = html.replace(
    /<meta\s+name="theme-color"\s+content="[^"]*"\s*\/>/,
    `<meta name="theme-color" content="#5B4AE6" />`
  );
  html = html.replace(
    /<script\s+type="application\/ld\+json">[\s\S]*?<\/script>/,
    `<script type="application/ld+json">\n${JSON.stringify(JSON_LD, null, 2).replace(/</g, '\\u003c')}\n    </script>`
  );
  html = html.replace(
    /<div id="root">[\s\S]*?<\/div>\s*(?=<script)/,
    `<div id="root">\n      <div class="boot-splash" aria-hidden="true"><img src="/brand/polistart-mark.svg?v=20261226d" alt="" class="boot-splash-logo" /><div class="boot-splash-bar"></div></div>\n      <div class="seo-fallback-content">${buildFallbackRootHtml()}</div>\n    </div>\n    `
  );

  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.writeFileSync(OUT_HTML_PATH, html, 'utf8');
  console.log(`[prerender_start] Generated ${OUT_HTML_PATH}`);
}

main();
