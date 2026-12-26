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
  title: 'PoliReport（ポリレポート）｜地方議員向け 政治資金収支報告書サポート・領収書AI自動仕分け',
  description:
    '2027年1月改正政治資金規正法対応。初回3ヶ月無料キャンペーン実施中（通常月額1,980円税込・ずっと無料のフリープランあり）。地方議員・後援会・国会議員関係の3区分ルール、レシートAI自動仕分け、提出前エラー一括チェック、総務省様式第7号エクスポート＆A4領収書台紙印刷に対応。',
  keywords:
    'PoliReport, ポリレポート, 政治資金収支報告書, 領収書 AI 仕分け, 地方議員 会計, 資金管理団体 5万円, 総務省 様式第7号 CSV, 政治資金規正法 2027',
  canonical: 'https://polistep.jp/report',
  ogTitle: 'PoliReport（ポリレポート）｜レシート撮影だけで政治資金の記帳・仕分けをスマホ完結【3ヶ月無料】',
  ogDescription:
    '地方自治体議員・新人候補者向け。2027年1月法改正対応、初回3ヶ月無料（その後月額1,980円税込・AI仕分け月10枚無料枠あり）。総務省様式第7号CSV＆A4領収書台紙出力まで対応。',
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
        price: '1980',
        priceCurrency: 'JPY',
        name: 'スタンダードプラン（通常月額1,980円税込・初回3ヶ月無料／PoliSide月額5,000円ご契約者は追加料金なし）',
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
    `<div id="root">\n      ${fallbackHtml}\n    </div>\n    `
  );
  fs.mkdirSync(outDir, { recursive: true });
  const outPath = path.join(outDir, 'index.html');
  fs.writeFileSync(outPath, html, 'utf8');
  console.log(`[prerender_money] Generated ${outPath}`);
}

const DEMO_META = {
  title: 'PoliReport 操作デモ（登録不要・15秒でわかる）｜領収書AI仕分けの流れ',
  description:
    '登録不要・開くだけで自動再生されるPoliReportの操作イメージデモ。レシート撮影からAI自動仕分け、法令ミスチェック、総務省様式CSV＆A4領収書台紙出力までの流れをひと目で確認できます。',
  keywords: 'PoliReport デモ, 政治資金収支報告書 デモ, 領収書 AI 体験, 収支報告書 アプリ イメージ',
  canonical: 'https://polistep.jp/report/demo',
  ogTitle: 'PoliReport 操作デモ（15秒でわかる自動再生）',
  ogDescription: '登録不要でレシート撮影〜提出準備までの操作イメージをご覧いただけます。',
};

const GUIDE_META = {
  title: 'PoliReport 機能・2027年法改正・法定13費目・総務省出力・料金詳細',
  description:
    '政治資金規正法の2027年1月改正ポイント（パーティー5万円超公開・オンライン提出義務化）、地方議員の3区分ルール、総務省様式第7号の支出13費目・収入8費目、CSV出力手順、料金比較を詳しく解説します。',
  keywords: '政治資金規正法 2027, 政治資金 法定費目 一覧, 資金管理団体 5万円, 総務省 収支報告書 CSV, PoliReport 料金',
  canonical: 'https://polistep.jp/report/guide',
  ogTitle: 'PoliReport 機能・2027年法改正・総務省出力・料金詳細',
  ogDescription: '法定13費目・団体3区分ルール・2027年1月法改正・総務省ソフト転記手順を網羅。',
};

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

  renderSubPage({
    baseHtml,
    outDir: path.join(OUT_DIR, 'demo'),
    meta: DEMO_META,
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'WebApplication',
        name: 'PoliReport 操作デモ',
        url: DEMO_META.canonical,
        applicationCategory: 'FinanceApplication',
        operatingSystem: 'Web',
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'JPY' },
        description: DEMO_META.description,
      },
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'PoliStep TOP', item: 'https://polistep.jp/' },
          { '@type': 'ListItem', position: 2, name: 'PoliReport', item: MONEY_META.canonical },
          { '@type': 'ListItem', position: 3, name: '操作デモ', item: DEMO_META.canonical },
        ],
      },
    ],
    fallbackHtml: `<main style="max-width:860px;margin:40px auto;padding:0 20px;font-family:sans-serif;line-height:1.8;color:#0F172A;">
        <h1>PoliReport 操作デモ（登録不要・無料体験）</h1>
        <p>${escapeHtml(DEMO_META.description)}</p>
        <p><a href="/report">PoliReport トップへ</a> / <a href="/report/guide">機能・法改正・料金詳細</a> / <a href="/auth?mode=register&from=report">無料アカウント作成</a></p>
      </main>`,
  });

  renderSubPage({
    baseHtml,
    outDir: path.join(OUT_DIR, 'guide'),
    meta: GUIDE_META,
    jsonLd: [
      JSON_LD[1],
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'PoliStep TOP', item: 'https://polistep.jp/' },
          { '@type': 'ListItem', position: 2, name: 'PoliReport', item: MONEY_META.canonical },
          { '@type': 'ListItem', position: 3, name: '機能・法改正・料金詳細', item: GUIDE_META.canonical },
        ],
      },
    ],
    fallbackHtml: buildFallbackRootHtml(),
  });
}

main();
