#!/usr/bin/env node
/**
 * PoliMoney (/money) ハイブリッド・プリレンダ生成スクリプト
 *
 * `vite build` 後に dist/index.html をベースとして dist/money/index.html を生成する。
 * - Googlebot / AIクローラー(AEO)向け: /money 専用の title, description, canonical, OGP,
 *   JSON-LD (SoftwareApplication + FAQPage + BreadcrumbList) および静的フォールバック HTML を埋め込み
 * - ユーザー(ブラウザ)向け: そのまま Vite ビルド済み React バンドルが起動し、
 *   PoliStep と完全同一の Supabase Auth セッション＆lazy chunk で動作する
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  EXPENSE_CATEGORIES,
  MONEY_COMPARISON_ROWS,
  MONEY_DISCLAIMER_TEXT,
  MONEY_FAQS,
  ORG_TYPES,
} from '../src/data/moneyMasterData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const INDEX_HTML_PATH = path.join(DIST_DIR, 'index.html');
const OUT_DIR = path.join(DIST_DIR, 'report');
const OUT_HTML_PATH = path.join(OUT_DIR, 'index.html');

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const MONEY_META = {
  title: 'PoliReport（ポリレポート）｜政治資金収支報告書サポート・領収書AI自動仕分け',
  description:
    '初回3ヶ月無料キャンペーン実施中（通常月額980円税込・ずっと無料のフリープランあり）。政治団体の3区分ルール、レシートAI自動仕分け・不備チェック、提出前エラー一括チェック、総務省公式ソフト取込用XML・和暦CSV出力＆A4領収書台紙印刷・3年保存バックアップに対応。',
  keywords:
    'PoliReport, ポリレポート, 政治資金収支報告書, 領収書 AI 仕分け, 政治資金 会計, 資金管理団体 5万円, 総務省 XML 出力, 様式第7号 CSV',
  canonical: 'https://polistep.jp/report',
  ogTitle: 'PoliReport（ポリレポート）｜レシート撮影だけで政治資金の記帳・仕分けをスマホ完結【3ヶ月無料】',
  ogDescription:
    '初回3ヶ月無料（その後月額980円税込・AI仕分け月10枚無料枠あり）。領収書不備チェック・総務省公式ソフト取込用XML＆和暦CSV＆A4領収書台紙・3年保存バックアップまで対応。',
};

const JSON_LD = [
  {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'PoliReport（ポリレポート）',
    alternateName: ['ポリレポート', 'polireport', '政治資金収支報告書サポート'],
    url: MONEY_META.canonical,
    applicationCategory: 'FinanceApplication',
    operatingSystem: 'Web',
    inLanguage: 'ja',
    offers: [
      {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'JPY',
        name: 'フリープラン（ずっと0円・記帳無制限・AI自動仕分け月10枚まで無料）',
      },
      {
        '@type': 'Offer',
        price: '980',
        priceCurrency: 'JPY',
        name: 'スタンダードプラン（通常月額980円税込・初回3ヶ月無料／PoliSide月額5,500円税込ご契約者は追加料金なし）',
      },
    ],
    description: MONEY_META.description,
    image: 'https://polistep.jp/brand/polireport/ogp.png',
    publisher: {
      '@type': 'Organization',
      name: 'PoliReport',
      url: 'https://polistep.jp/report',
    },
  },
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: MONEY_FAQS.map((item) => ({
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
      { '@type': 'ListItem', position: 2, name: 'PoliReport（政治資金収支管理）', item: MONEY_META.canonical },
    ],
  },
];

function buildFallbackRootHtml() {
  const orgItems = ORG_TYPES.map(
    (o) => `<li><strong>${escapeHtml(o.label)}</strong>：${escapeHtml(o.ruleBadge)} — ${escapeHtml(o.description)}</li>`
  ).join('\n          ');

  const categoryItems = EXPENSE_CATEGORIES.map(
    (c) => `<li><strong>${escapeHtml(c.label)}</strong>（${escapeHtml(c.group)}）：${escapeHtml(c.description)}</li>`
  ).join('\n          ');

  const compareRows = MONEY_COMPARISON_ROWS.map(
    (r) =>
      `<tr><th>${escapeHtml(r.feature)}</th><td>${escapeHtml(r.polimoney)}</td><td>${escapeHtml(r.polisuke)}</td><td>${escapeHtml(r.generic)}</td><td>${escapeHtml(r.mic)}</td></tr>`
  ).join('\n          ');

  const faqHtml = MONEY_FAQS.map(
    (f) => `<h3>Q. ${escapeHtml(f.q)}</h3><p>${escapeHtml(f.a)}</p>`
  ).join('\n        ');

  return `<main style="max-width:920px;margin:40px auto;padding:0 20px;font-family:sans-serif;line-height:1.8;color:#0F172A;">
        <h1>PoliReport（ポリレポート）｜レシート撮影だけで政治資金の記帳・仕分けをスマホ完結</h1>
        <p>${escapeHtml(MONEY_META.description)}</p>
        <h2>対応する政治団体の3区分</h2>
        <ul>
          ${orgItems}
        </ul>
        <h2>総務省様式準拠 支出13費目</h2>
        <ul>
          ${categoryItems}
        </ul>
        <h2>競合・代替手段との比較</h2>
        <table border="1" cellpadding="6" cellspacing="0" style="border-collapse:collapse;width:100%;">
          <thead><tr><th>比較項目</th><th>PoliReport</th><th>政治資金向け民間SaaS</th><th>汎用クラウド会計</th><th>総務省ソフト</th></tr></thead>
          <tbody>
          ${compareRows}
          </tbody>
        </table>
        <h2>よくある質問（FAQ）</h2>
        ${faqHtml}
        <p><small>免責事項：${escapeHtml(MONEY_DISCLAIMER_TEXT)}</small></p>
        <p><a href="/">PoliStep TOPへ戻る</a> / <a href="/start">PoliStart（出馬手続き・供託金ナビ）</a> / <a href="/guides/">政治活動DX実践ガイド</a></p>
      </main>`;
}

function renderSubPage({ baseHtml, outDir, meta, jsonLd, fallbackHtml }) {
  let html = baseHtml;
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(meta.title)}</title>`);
  html = html.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/>/,
    `<meta name="description" content="${escapeHtml(meta.description)}" />`
  );
  html = html.replace(
    /<meta\s+name="keywords"\s+content="[^"]*"\s*\/>/,
    `<meta name="keywords" content="${escapeHtml(meta.keywords)}" />`
  );
  html = html.replace(
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/>/,
    `<link rel="canonical" href="${meta.canonical}" />`
  );
  html = html.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/>/,
    `<meta property="og:title" content="${escapeHtml(meta.ogTitle)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/>/,
    `<meta property="og:description" content="${escapeHtml(meta.ogDescription)}" />`
  );
  html = html.replace(
    /<link\s+rel="icon"\s+type="image\/svg\+xml"\s+href="[^"]*"\s*\/>/,
    '<link rel="icon" type="image/svg+xml" href="/brand/polireport/favicon.svg?v=20261226b" />'
  );
  html = html.replace(
    /<link\s+rel="icon"\s+type="image\/x-icon"\s+href="[^"]*"\s*\/>/,
    '<link rel="icon" type="image/x-icon" href="/brand/polireport/favicon.ico?v=20261226b" />'
  );
  html = html.replace(
    /<link\s+rel="icon"\s+type="image\/png"\s+sizes="32x32"\s+href="[^"]*"\s*\/>/,
    '<link rel="icon" type="image/png" sizes="32x32" href="/brand/polireport/favicon-32x32.png?v=20261226b" />'
  );
  html = html.replace(
    /<link\s+rel="icon"\s+type="image\/png"\s+sizes="16x16"\s+href="[^"]*"\s*\/>/,
    '<link rel="icon" type="image/png" sizes="16x16" href="/brand/polireport/favicon-16x16.png?v=20261226b" />'
  );
  html = html.replace(
    /<link\s+rel="apple-touch-icon"\s+sizes="180x180"\s+href="[^"]*"\s*\/>/,
    '<link rel="apple-touch-icon" sizes="180x180" href="/brand/polireport/apple-touch-icon.png?v=20261226b" />'
  );
  html = html.replace(
    /<link\s+rel="manifest"\s+href="[^"]*"\s*\/>/,
    '<link rel="manifest" href="/brand/polireport/site.webmanifest?v=20261226b" />'
  );
  html = html.replace(
    /<meta\s+name="theme-color"\s+content="[^"]*"\s*\/>/,
    '<meta name="theme-color" content="#109B6B" />'
  );
  html = html.replace(
    /<meta\s+property="og:image"\s+content="[^"]*"\s*\/>/,
    '<meta property="og:image" content="https://polistep.jp/brand/polireport/ogp.png" />'
  );
  html = html.replace(
    /<meta\s+property="og:site_name"\s+content="[^"]*"\s*\/>/,
    '<meta property="og:site_name" content="PoliReport" />'
  );
  html = html.replace(
    /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/>/,
    '<meta name="twitter:image" content="https://polistep.jp/brand/polireport/ogp.png" />'
  );
  html = html.replace(
    /<meta\s+property="og:url"\s+content="[^"]*"\s*\/>/,
    `<meta property="og:url" content="${meta.canonical}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/>/,
    `<meta name="twitter:title" content="${escapeHtml(meta.ogTitle)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/>/,
    `<meta name="twitter:description" content="${escapeHtml(meta.ogDescription)}" />`
  );
  html = html.replace(
    /<script\s+type="application\/ld\+json">[\s\S]*?<\/script>/,
    `<script type="application/ld+json">\n${JSON.stringify(jsonLd, null, 2).replace(/</g, '\\u003c')}\n    </script>`
  );
  html = html.replace(
    /<div id="root">[\s\S]*?<\/div>\s*(?=<script)/,
    `<div id="root">\n      <div class="boot-splash" aria-hidden="true"><img src="/brand/polireport-mark.svg?v=20261226d" alt="" class="boot-splash-logo" /><div class="boot-splash-bar"></div></div>\n      <div class="seo-fallback-content">${fallbackHtml}</div>\n    </div>\n    `
  );
  fs.mkdirSync(outDir, { recursive: true });
  const outPath = path.join(outDir, 'index.html');
  fs.writeFileSync(outPath, html, 'utf8');
  console.log(`[prerender_money] Generated ${outPath}`);
}

function main() {
  if (!fs.existsSync(INDEX_HTML_PATH)) {
    console.error(`[prerender_money] dist/index.html が見つかりません: ${INDEX_HTML_PATH}`);
    process.exit(1);
  }

  const baseHtml = fs.readFileSync(INDEX_HTML_PATH, 'utf8');

  renderSubPage({
    baseHtml,
    outDir: OUT_DIR,
    meta: MONEY_META,
    jsonLd: JSON_LD,
    fallbackHtml: buildFallbackRootHtml(),
  });
}

main();
