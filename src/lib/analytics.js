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
    title: 'PoliStep（ポリステップ）｜政治活動マップ・目標逆算・SNS日報の無料DXアプリ',
    description:
      'PoliStep（ポリステップ）は、日々の政治活動（地域訪問・対話記録・駅頭・ビラ配り・2連ポスター管理）をスマホ地図上でワンタップ記録・リアルタイム共有できる無料DXアプリ。目標日からの自動逆算と30秒SNS日報で活動を可視化します。',
    canonical: 'https://polistep.jp/',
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
    title: 'PoliStart（ポリスタート）｜地方選挙の出馬手続き・供託金・公費負担・提出書類＆締切ナビ【無料・登録不要】 | PoliStep',
    description:
      '自治体区分と告示予定日を選ぶだけで、地方選挙の供託金・公費負担上限（令和7年改正対応）・立候補届出書類・逆算スケジュールを無料チェック。そのままPoliStepアカウントで進捗管理＆Googleカレンダー1タップ登録・.ics出力できます。',
    canonical: 'https://polistep.jp/start',
  },
  '/money': {
    title: 'PoliMoney（ポリマネー）｜政治資金収支報告書サポート・領収書AI自動仕分け【無料】 | PoliStep',
    description:
      'レシートをスマホで撮影するだけでAIが法定13費目に自動仕分け。資金管理団体（5万円以上）・その他政治団体・国会議員関係（1万円超）の3区分ルール、企業献金NGアラート、CSV出力・A4領収書台紙印刷に完全対応。',
    canonical: 'https://polistep.jp/money',
  },
  '/money/app': {
    title: 'PoliMoney 収支管理ダッシュボード | PoliStep',
    description: '政治資金収支報告書の記帳・領収書AI仕分け・法令アラート・CSV/A4印刷画面です。',
    canonical: 'https://polistep.jp/money/app',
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

  trackEvent('page_view', {
    page_path: pathname + search,
    page_title: document.title,
    page_location: window.location.href,
  });
}
