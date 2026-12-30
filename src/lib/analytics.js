const UTM_STORAGE_KEY = 'polistep_attribution_utm';

export function trackEvent(eventName, params = {}) {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') {
    return;
  }
  const clean = {};
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null) clean[k] = v;
  });
  window.gtag('event', eventName, clean);
}

export function captureUtmParams() {
  if (typeof window === 'undefined') return {};
  try {
    const search = new URLSearchParams(window.location.search);
    const incoming = {};
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'].forEach((key) => {
      const val = search.get(key);
      if (val) incoming[key] = val;
    });
    if (Object.keys(incoming).length > 0) {
      window.sessionStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(incoming));
      return incoming;
    }
  } catch {
    // ignore storage errors
  }
  return getStoredUtmParams();
}

export function getStoredUtmParams() {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.sessionStorage.getItem(UTM_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function buildPoliStepUtmUrl(baseUrl, contentLocation, campaign = 'site_nav') {
  try {
    const url = new URL(baseUrl);
    if (!url.searchParams.has('utm_source')) {
      url.searchParams.set('utm_source', 'polistep');
      url.searchParams.set('utm_medium', 'referral');
      url.searchParams.set('utm_campaign', campaign);
      url.searchParams.set('utm_content', contentLocation);
    }
    return url.toString();
  } catch {
    return baseUrl;
  }
}

const ROUTE_SEO = {
  '/': {
    title: '選挙・政治活動の地図記録・目標逆算アプリ【無料】｜PoliStep（ポリステップ）',
    description:
      '選挙準備・日々の政治活動（駅頭・ビラ配り・地域訪問・対話メモ・ポスター管理）をスマホ地図でワンタップ記録・チーム共有できる無料アプリ。目標票数からの1日目安の自動逆算や30秒SNS日報、2027年統一地方選挙の準備まで完全0円でサポートします。',
    canonical: 'https://polistep.jp/',
  },
  '/compare': {
    title: '政治活動・選挙アプリ比較｜紙地図・Googleマイマップ・有料ソフトとの違い | PoliStep',
    description:
      'PoliStep（完全無料）と紙の住宅地図・Googleマイマップ・有料の後援会管理ソフトを機能・料金・導入スピード・重複防止・目標逆算・SNS日報で徹底比較。',
    canonical: 'https://polistep.jp/compare',
  },
  '/touitsu-2027': {
    title: '2027年統一地方選挙の準備ガイド＆無料ツールまとめ | PoliStep',
    description:
      '2027年4月の統一地方選挙に向けた逆算スケジュールと無料ツール（活動マップ・目標シミュレーター・出馬手続きナビPoliStart・収支報告書PoliReport・ポスター管理PoliDash）を一挙にまとめました。',
    canonical: 'https://polistep.jp/touitsu-2027',
  },
  '/security': {
    title: 'セキュリティ・個人情報保護と公選法への配慮 | PoliStep',
    description:
      '陣営ごとのデータ完全分離（RLS）・スタッフへの限定公開・SSL暗号化・CSVデータ出力など、PoliStepの安全設計と公職選挙法への配慮をご案内します。',
    canonical: 'https://polistep.jp/security',
  },
  '/terms': {
    title: '利用規約 | PoliStep',
    description: '政治活動DXアプリ「PoliStep」の利用規約です。',
    canonical: 'https://polistep.jp/terms',
  },
  '/privacy': {
    title: 'プライバシーポリシー | PoliStep',
    description: '政治活動DXアプリ「PoliStep」のプライバシーポリシーです。',
    canonical: 'https://polistep.jp/privacy',
  },
  '/legal': {
    title: '特定商取引法に基づく表記 | PoliStep',
    description: '政治活動DXアプリ「PoliStep」の特定商取引法に基づく表記です。',
    canonical: 'https://polistep.jp/legal',
  },
  '/auth': {
    title: 'ログイン・無料アカウント登録 | PoliStep',
    description: 'PoliStepの無料アカウント登録・ログイン画面です。',
    canonical: 'https://polistep.jp/auth',
  },
  '/start': {
    title: 'PoliStart（ポリスタート）｜地方選挙の出馬手続き・供託金・公費負担・提出書類＆締切ナビ【完全無料】',
    description:
      '自治体区分と告示予定日を選ぶだけで、地方選挙の供託金・公費負担上限（令和7年改正対応）・立候補届出書類・逆算スケジュールを無料チェック。試算は登録不要、進捗保存＆同期はPoliStepの無料アカウント連携で行えます。',
    canonical: 'https://polistep.jp/start',
  },
  '/start/app': {
    title: 'マイページ｜PoliStart（出馬手続き・進捗管理）',
    description: '保存済みの選挙条件・やること進捗・確定日・メモを一覧管理できるPoliStartマイページです。',
    canonical: 'https://polistep.jp/start/app',
  },
  '/report': {
    title: 'PoliReport（ポリレポート）｜政治資金収支報告書サポート・領収書AI自動仕分け',
    description:
      '初回3ヶ月無料キャンペーン実施中（通常月額980円税込・ずっと無料のフリープランあり）。政治団体の3区分ルール、レシートAI自動仕分け・不備チェック、総務省公式ソフト取込用XML・和暦CSV出力＆A4領収書台紙印刷・3年保存バックアップに対応。',
    canonical: 'https://polistep.jp/report',
  },
  '/report/app': {
    title: 'PoliReport 収支管理ダッシュボード | PoliReport',
    description: '政治資金収支報告書の記帳・領収書AI仕分け・法令アラート・CSV/A4印刷画面です。',
    canonical: 'https://polistep.jp/report/app',
  },
};

export function syncRouteSeoAndPageView(pathname, search = '') {
  if (typeof window === 'undefined') return;
  const meta = ROUTE_SEO[pathname];
  if (meta) {
    document.title = meta.title;
    const canonicalEl = document.querySelector('link[rel="canonical"]');
    if (canonicalEl) {
      canonicalEl.setAttribute('href', meta.canonical);
    }
    const descEl = document.querySelector('meta[name="description"]');
    if (descEl) {
      descEl.setAttribute('content', meta.description);
    }
  }

  // PoliReport (/report*)・PoliStart (/start*) 遷移時にファビコン・OGP・theme-color を動的切替
  const isReportRoute = pathname.startsWith('/report');
  const isStartRoute = pathname.startsWith('/start');
  const setAttr = (selector, attr, val) => {
    const el = document.querySelector(selector);
    if (el) el.setAttribute(attr, val);
  };
  if (isReportRoute) {
    setAttr('link[rel="icon"][type="image/svg+xml"]', 'href', '/brand/polireport/favicon.svg?v=20261226b');
    setAttr('link[rel="icon"][type="image/x-icon"]', 'href', '/brand/polireport/favicon.ico?v=20261226b');
    setAttr('link[rel="icon"][sizes="32x32"]', 'href', '/brand/polireport/favicon-32x32.png?v=20261226b');
    setAttr('link[rel="icon"][sizes="16x16"]', 'href', '/brand/polireport/favicon-16x16.png?v=20261226b');
    setAttr('link[rel="apple-touch-icon"]', 'href', '/brand/polireport/apple-touch-icon.png?v=20261226b');
    setAttr('link[rel="manifest"]', 'href', '/brand/polireport/site.webmanifest?v=20261226b');
    setAttr('meta[name="theme-color"]', 'content', '#109B6B');
    setAttr('meta[property="og:image"]', 'content', 'https://polistep.jp/brand/polireport/ogp.png');
    setAttr('meta[property="og:site_name"]', 'content', 'PoliReport');
    setAttr('meta[name="twitter:image"]', 'content', 'https://polistep.jp/brand/polireport/ogp.png');
  } else if (isStartRoute) {
    setAttr('link[rel="icon"][type="image/svg+xml"]', 'href', '/brand/polistart/favicon.svg?v=20261226c');
    setAttr('link[rel="icon"][type="image/x-icon"]', 'href', '/brand/polistart/favicon.ico?v=20261226c');
    setAttr('link[rel="icon"][sizes="32x32"]', 'href', '/brand/polistart/favicon-32x32.png?v=20261226c');
    setAttr('link[rel="icon"][sizes="16x16"]', 'href', '/brand/polistart/favicon-16x16.png?v=20261226c');
    setAttr('link[rel="apple-touch-icon"]', 'href', '/brand/polistart/apple-touch-icon.png?v=20261226c');
    setAttr('link[rel="manifest"]', 'href', '/brand/polistart/site.webmanifest?v=20261226c');
    setAttr('meta[name="theme-color"]', 'content', '#5B4AE6');
    setAttr('meta[property="og:image"]', 'content', 'https://polistep.jp/brand/polistart/ogp.png?v=20261226c');
    setAttr('meta[property="og:site_name"]', 'content', 'PoliStart');
    setAttr('meta[name="twitter:image"]', 'content', 'https://polistep.jp/brand/polistart/ogp.png?v=20261226c');
  } else {
    setAttr('link[rel="icon"][type="image/svg+xml"]', 'href', '/favicon.svg?v=20261226');
    setAttr('link[rel="icon"][type="image/x-icon"]', 'href', '/favicon.ico?v=20261226');
    setAttr('link[rel="icon"][sizes="32x32"]', 'href', '/favicon-32x32.png?v=20261226');
    setAttr('link[rel="icon"][sizes="16x16"]', 'href', '/favicon-16x16.png?v=20261226');
    setAttr('link[rel="apple-touch-icon"]', 'href', '/apple-touch-icon.png?v=20261226');
    setAttr('link[rel="manifest"]', 'href', '/site.webmanifest');
    setAttr('meta[name="theme-color"]', 'content', '#2563EB');
    setAttr('meta[property="og:image"]', 'content', 'https://polistep.jp/ogp.png?v=20261226');
    setAttr('meta[property="og:site_name"]', 'content', 'PoliStep');
    setAttr('meta[name="twitter:image"]', 'content', 'https://polistep.jp/ogp.png?v=20261226');
  }

  trackEvent('page_view', {
    page_path: pathname + search,
    page_title: document.title,
    page_location: window.location.href,
  });
}
