// PoliStart マスタデータ＆公職選挙法（令和7年6月政令改正・2026年1月施行基準）計算ロジック

export const ELECTION_TYPES = [
  {
    id: 'town_assembly',
    label: '町村議会議員選挙',
    shortLabel: '町村議選',
    category: 'assembly',
    deposit: 150000,
    campaignDays: 5,
    postcardLimit: 800,
    flyerLimit: 1600,
    flyerLimitNote: '2種類以内・A4以内・証紙貼付必須',
    defaultBoards: 40,
    defaultSeats: 12,
    defaultValidVotes: 5000,
    unified2027Notice: '2027-04-20',
    unified2027Voting: '2027-04-25',
    unified2027Half: '後半戦',
  },
  {
    id: 'town_mayor',
    label: '町村長選挙',
    shortLabel: '町村長選',
    category: 'mayor',
    deposit: 500000,
    campaignDays: 5,
    postcardLimit: 2500,
    flyerLimit: 5000,
    flyerLimitNote: '2種類以内・A4以内・証紙貼付必須',
    defaultBoards: 40,
    defaultSeats: 1,
    defaultValidVotes: 5000,
    unified2027Notice: '2027-04-20',
    unified2027Voting: '2027-04-25',
    unified2027Half: '後半戦',
  },
  {
    id: 'city_assembly',
    label: '一般市議・特別区議会議員選挙',
    shortLabel: '一般市議・区議選',
    category: 'assembly',
    deposit: 300000,
    campaignDays: 7,
    postcardLimit: 2000,
    flyerLimit: 4000,
    flyerLimitNote: '2種類以内・A4以内・証紙貼付必須',
    defaultBoards: 120,
    defaultSeats: 24,
    defaultValidVotes: 40000,
    unified2027Notice: '2027-04-18',
    unified2027Voting: '2027-04-25',
    unified2027Half: '後半戦',
  },
  {
    id: 'city_mayor',
    label: '一般市長・特別区長選挙',
    shortLabel: '一般市長・区長選',
    category: 'mayor',
    deposit: 1000000,
    campaignDays: 7,
    postcardLimit: 8000,
    flyerLimit: 16000,
    flyerLimitNote: '2種類以内・A4以内・証紙貼付必須',
    defaultBoards: 150,
    defaultSeats: 1,
    defaultValidVotes: 40000,
    unified2027Notice: '2027-04-18',
    unified2027Voting: '2027-04-25',
    unified2027Half: '後半戦',
  },
  {
    id: 'designated_city_assembly',
    label: '政令指定都市 市議会議員選挙',
    shortLabel: '政令市議選',
    category: 'assembly',
    deposit: 500000,
    campaignDays: 9,
    postcardLimit: 4000,
    flyerLimit: 8000,
    flyerLimitNote: '2種類以内・A4以内・証紙貼付必須',
    defaultBoards: 220,
    defaultSeats: 10,
    defaultValidVotes: 70000,
    unified2027Notice: '2027-04-02',
    unified2027Voting: '2027-04-11',
    unified2027Half: '前半戦',
  },
  {
    id: 'designated_city_mayor',
    label: '政令指定都市 市長選挙',
    shortLabel: '政令市長選',
    category: 'mayor',
    deposit: 2400000,
    campaignDays: 14,
    postcardLimit: 35000,
    flyerLimit: 70000,
    flyerLimitNote: '2種類以内・A4以内・証紙貼付必須',
    defaultBoards: 1200,
    defaultSeats: 1,
    defaultValidVotes: 450000,
    unified2027Notice: '2027-03-28',
    unified2027Voting: '2027-04-11',
    unified2027Half: '前半戦',
  },
  {
    id: 'pref_assembly',
    label: '都道府県議会議員選挙',
    shortLabel: '都道府県議選',
    category: 'assembly',
    deposit: 600000,
    campaignDays: 9,
    postcardLimit: 8000,
    flyerLimit: 16000,
    flyerLimitNote: '2種類以内・A4以内・証紙貼付必須',
    defaultBoards: 250,
    defaultSeats: 5,
    defaultValidVotes: 60000,
    unified2027Notice: '2027-04-02',
    unified2027Voting: '2027-04-11',
    unified2027Half: '前半戦',
  },
  {
    id: 'governor',
    label: '都道府県知事選挙',
    shortLabel: '知事選',
    category: 'mayor',
    deposit: 3000000,
    campaignDays: 17,
    postcardLimit: 35000,
    flyerLimit: 100000,
    flyerLimitNote: '小選挙区数に応じて最大30万枚（ハガキも加算あり）',
    defaultBoards: 3000,
    defaultSeats: 1,
    defaultValidVotes: 600000,
    unified2027Notice: '2027-03-25',
    unified2027Voting: '2027-04-11',
    unified2027Half: '前半戦',
  },
];

export const ELECTION_TYPE_MAP = Object.fromEntries(ELECTION_TYPES.map((t) => [t.id, t]));

export function getElectionType(id) {
  return ELECTION_TYPE_MAP[id] || ELECTION_TYPE_MAP.city_assembly;
}

// 令和7年（2025年）6月公職選挙法施行令改正基準・標準単価
export const SUBSIDY_RATES = {
  carHireDaily: 64500,        // 一般運送契約（ハイヤー方式・1日上限）
  carRentalDaily: 16100,      // 個別：自動車借入れ（1日上限）
  carFuelDaily: 7700,         // 個別：燃料供給（1日上限）
  carDriverDaily: 12500,      // 個別：運転手雇用（1日上限）
  posterVarUnder500: 586.88,  // ポスター変動単価（掲示場500以下）
  posterFixedBase: 316250,    // ポスター固定費ベース
  posterVarOver500: 30.73,    // ポスター変動単価（500超分）
  posterOver500Base: 609690,  // 586.88 * 500 + 316250
  flyerUnder50k: 8.38,        // ビラ作成単価（5万枚以下）
  flyerOver50k: 5.62,         // ビラ作成単価（5万枚超分）
};

export function calculatePublicSubsidy({
  electionType = 'city_assembly',
  posterBoardsCount,
  carContractType = 'hire',
}) {
  const spec = getElectionType(electionType);
  const days = spec.campaignDays;
  const boards = Math.max(0, Number.isFinite(Number(posterBoardsCount)) ? Number(posterBoardsCount) : spec.defaultBoards);

  // 1. 選挙運動用自動車
  let carTotal = 0;
  let carBreakdown = [];
  if (carContractType === 'hire') {
    carTotal = SUBSIDY_RATES.carHireDaily * days;
    carBreakdown = [
      { label: '一般運送契約（ハイヤー方式）', formula: `64,500円 × ${days}日`, amount: carTotal },
    ];
  } else if (carContractType === 'individual') {
    const rental = SUBSIDY_RATES.carRentalDaily * days;
    const fuel = SUBSIDY_RATES.carFuelDaily * days;
    const driver = SUBSIDY_RATES.carDriverDaily * days;
    carTotal = rental + fuel + driver;
    carBreakdown = [
      { label: '自動車借入れ（レンタカー等）', formula: `16,100円 × ${days}日`, amount: rental },
      { label: '燃料供給（ガソリン代等）', formula: `7,700円 × ${days}日`, amount: fuel },
      { label: '運転手雇用報酬', formula: `12,500円 × ${days}日`, amount: driver },
    ];
  } else {
    carBreakdown = [
      { label: '選挙カーを使用しない（徒歩・自転車）', formula: '公費負担対象外', amount: 0 },
    ];
  }

  // 2. 選挙運動用ポスター作成費
  let posterUnitPrice = 0;
  let posterTotal = 0;
  if (boards > 0) {
    if (boards <= 500) {
      posterUnitPrice = Math.ceil((SUBSIDY_RATES.posterVarUnder500 * boards + SUBSIDY_RATES.posterFixedBase) / boards);
    } else {
      posterUnitPrice = Math.ceil((SUBSIDY_RATES.posterVarOver500 * (boards - 500) + SUBSIDY_RATES.posterOver500Base) / boards);
    }
    posterTotal = posterUnitPrice * boards;
  }

  // 3. 選挙運動用ビラ作成費（法定上限枚数フル作成時の目安）
  const flyerCount = spec.flyerLimit;
  let flyerTotal = 0;
  if (flyerCount <= 50000) {
    flyerTotal = Math.ceil(flyerCount * SUBSIDY_RATES.flyerUnder50k);
  } else {
    flyerTotal = Math.ceil(50000 * SUBSIDY_RATES.flyerUnder50k + (flyerCount - 50000) * SUBSIDY_RATES.flyerOver50k);
  }

  return {
    spec,
    days,
    boards,
    carTotal,
    carBreakdown,
    posterUnitPrice,
    posterTotal,
    flyerCount,
    flyerTotal,
    grandTotal: carTotal + posterTotal + flyerTotal,
  };
}

export function calculateForfeitureLine({ electionType = 'city_assembly', validVotes, seatCount }) {
  const spec = getElectionType(electionType);
  const votes = Math.max(0, Number(validVotes) || 0);
  if (votes <= 0) return null;

  if (spec.category === 'mayor') {
    const line = votes / 10;
    return {
      lineVotes: Math.ceil(line),
      rawLine: line,
      formulaText: `有効投票総数 ${votes.toLocaleString()}票 ÷ 10`,
    };
  }
  const seats = Math.max(1, Number(seatCount) || spec.defaultSeats || 1);
  const line = votes / seats / 10;
  return {
    lineVotes: Math.ceil(line),
    rawLine: line,
    formulaText: `有効投票総数 ${votes.toLocaleString()}票 ÷ 定数 ${seats}名 ÷ 10`,
  };
}

// 日付ユーティリティ（ローカルタイムゾーンずれ防止のため YYYY-MM-DD を整数分解して扱う）
export function parseYmd(ymd) {
  if (!ymd || !/^\d{4}-\d{2}-\d{2}$/.test(ymd)) return null;
  const [y, m, d] = ymd.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function formatYmd(date) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) return '';
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDaysToYmd(ymd, deltaDays) {
  const dt = parseYmd(ymd);
  if (!dt) return '';
  dt.setDate(dt.getDate() + deltaDays);
  return formatYmd(dt);
}

export function computeVotingDateFromNotice(noticeYmd, electionType) {
  const spec = getElectionType(electionType);
  if (!noticeYmd) return '';
  return addDaysToYmd(noticeYmd, spec.campaignDays);
}

const WEEKDAYS_JA = ['日', '月', '火', '水', '木', '金', '土'];

export function formatJapaneseDate(ymd) {
  const dt = parseYmd(ymd);
  if (!dt) return '未設定';
  const y = dt.getFullYear();
  const m = dt.getMonth() + 1;
  const d = dt.getDate();
  const w = WEEKDAYS_JA[dt.getDay()];
  return `${y}年${m}月${d}日(${w})`;
}

export function formatShortJapaneseDate(ymd) {
  const dt = parseYmd(ymd);
  if (!dt) return '未設定';
  return `${dt.getMonth() + 1}/${dt.getDate()}(${WEEKDAYS_JA[dt.getDay()]})`;
}

export function getDaysUntil(ymd) {
  const dt = parseYmd(ymd);
  if (!dt) return null;
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((dt.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

// 5フェーズ定義（初心者向けにやさしいひとことガイドを併記）
export const START_PHASES = [
  {
    id: 1,
    badge: 'STEP 1',
    shortTitle: '活動をはじめる',
    title: '政治活動スタート・体制づくり',
    subtitle: '告示の6〜3ヶ月前',
    beginnerLead: 'まずは「政治団体」の届出から。2人いれば最短1日で適法に活動を始められます。',
    color: '#0284C7',
    bg: '#F0F9FF',
    supportBox: {
      badge: 'PoliStep（完全0円）でサポート',
      title: '日々の駅頭・地域回りも、スマホ地図でラクに続けられます',
      text: '駅頭・ポスティング・2連ポスター管理は PoliStep（完全0円）でワンタップ記録。目標日からの1日ノルマも自動で逆算できます。',
      primaryLink: { label: 'PoliStep活動マップを見る', href: '/auth?mode=register&from=start', loggedInHref: '/admin' },
    },
  },
  {
    id: 2,
    badge: 'STEP 2',
    shortTitle: '説明会＆業者探し',
    title: '選管説明会・業者手配・契約準備',
    subtitle: '告示の2〜1ヶ月前',
    beginnerLead: '市役所（選管）の説明会に出て、手引きをもらい、ポスターや車の段取りを進めます。',
    color: '#7C3AED',
    bg: '#F5F3FF',
    supportBox: {
      badge: '無料シミュレーターでサポート',
      title: '「いくら必要？」「毎日どれだけ動く？」の不安を数字で解消',
      text: '自治体規模と残日数を入れるだけで、1日の活動ノルマや自己資金の目安を登録不要・10秒で試算できます。',
      primaryLink: { label: '活動ノルマ＆費用を10秒試算', href: '/simulator', isAnchor: true },
    },
  },
  {
    id: 3,
    badge: 'STEP 3',
    shortTitle: '供託金＆事前審査',
    title: '供託金納付・事前審査・掲示板準備',
    subtitle: '告示の3〜1週間前',
    beginnerLead: '法務局にお金を預けて、市役所の事前審査へ。ここで書類ミスをゼロにします。',
    color: '#EA580C',
    bg: '#FFF7ED',
    supportBox: {
      badge: 'PoliDash（完全0円）でサポート',
      title: '掲示板100〜300箇所の手作業ルート分けは、ツールにおまかせ',
      text: 'ポスター掲示板の住所リストを姉妹アプリ PoliDash（完全0円）に入れるだけで、地図化と貼付ルートの自動最適化ができます。',
      primaryLink: { label: 'PoliDash（ポスター管理）を見る ↗', href: 'https://polidash.jp/', external: true },
    },
  },
  {
    id: 4,
    badge: 'STEP 4',
    shortTitle: '告示日＆本番',
    title: '告示日届出・選挙期間中の手続き',
    subtitle: '告示日〜投票日前日',
    beginnerLead: 'いよいよ本番！告示日の朝8:30に立候補届出をして、ポスター貼りが一斉スタート。',
    color: '#DC2626',
    bg: '#FEF2F2',
    supportBox: {
      badge: 'PoliDash・PoliStepでサポート',
      title: '少人数でも、当日の情報共有をラクに回せます',
      text: '告示日当日のポスター貼りは、スタッフ登録不要の PoliDash でリアルタイム進捗共有。日々の活動発信は PoliStep の30秒SNS日報で続けられます。',
      primaryLink: { label: 'PoliDash を見る ↗', href: 'https://polidash.jp/', external: true },
      secondaryLink: { label: 'PoliStep管理画面へ', href: '/auth?mode=register&from=start', loggedInHref: '/admin' },
    },
  },
  {
    id: 5,
    badge: 'STEP 5',
    shortTitle: '選挙後の報告',
    title: '選挙後の収支報告・公費請求・供託金返還',
    subtitle: '投票日〜15日以内',
    beginnerLead: '投票日から15日以内に収支報告書を出せば完了！条件を満たせば供託金も戻ってきます。',
    color: '#059669',
    bg: '#ECFDF5',
    supportBox: {
      badge: 'PoliReport（初回3ヶ月無料）でサポート',
      title: '領収書整理・収支報告書づくりもスマホ撮影でラクラク',
      text: 'レシート撮影で法定13費目へAI自動仕分け（月10枚無料）。CSV・A4領収書台紙出力まで同じPoliStepアカウントで使えます。',
      primaryLink: { label: 'PoliReport（収支報告書サポート）を開く', href: '/report', loggedInHref: '/report/app' },
    },
  },
];

// 全24タスク（自治体差のある日程はピンポイント日付を出さず目安表記に統一）
export const START_TASKS = [
  // Phase 1
  {
    key: 'political_group_setup',
    phase: 1,
    title: '政治団体の設立届を提出する（設立後7日以内）',
    description: '立候補の届出だけなら不要ですが、告示前に討議資料（政治活動チラシ）を配ったり寄附を受けたりする場合は、政治資金規正法により設立後7日以内の届出が必須です。代表者・会計責任者の最小2名体制で届け出ます。',
    offsetType: 'notice',
    offsetDays: -150,
    deadlineLabel: '政治活動を始める時期（設立7日以内・法定）',
    fuzzyTimingLabel: '活動開始時ごろ（設立7日以内）',
    isFixedLegalDate: false,
    required: false,
    requirementType: 'recommended',
    requirementLabel: 'ほぼ必須（活動時）',
    category: 'political_group',
    guideHref: '/guides/political-group-registration-steps-for-beginners',
    guideLabel: '政治団体設立届の出し方ガイド',
  },
  {
    key: 'dedicated_bank_account',
    phase: 1,
    title: '政治団体名義（または選挙専用）の銀行口座を開設する',
    description: '個人の生活費と資金が混ざらないよう専用口座を用意するのが実務上おすすめです。設立届の控え（受理印付き）があるとスムーズです。',
    offsetType: 'notice',
    offsetDays: -135,
    deadlineLabel: '告示の4〜5ヶ月前ごろ',
    fuzzyTimingLabel: '告示の4〜5ヶ月前ごろ',
    isFixedLegalDate: false,
    required: false,
    requirementType: 'optional',
    requirementLabel: '任意・推奨',
    category: 'money',
  },
  {
    key: 'employment_rules_check',
    phase: 1,
    title: '就業規則・休職／退職タイミングの確認（会社員の方）',
    description: '兼業・政治活動規定を確認し、告示前後の有給取得や退職手続きの段取りを早めに整理しておきます。',
    offsetType: 'notice',
    offsetDays: -120,
    deadlineLabel: '告示の3〜5ヶ月前ごろ',
    fuzzyTimingLabel: '告示の3〜5ヶ月前ごろ',
    isFixedLegalDate: false,
    required: false,
    requirementType: 'optional',
    requirementLabel: '任意・会社員の方',
    category: 'political_group',
    guideHref: '/guides/side-job-company-employee-election-preparation',
    guideLabel: '会社員の出馬準備スケジュール',
  },
  {
    key: 'pre_election_rules_review',
    phase: 1,
    title: '事前運動の禁止ラインと討議資料・2連ポスターのルール確認',
    description: '告示日前の投票依頼や戸別訪問違反を防ぎつつ、討議資料チラシ・2連ポスター・駅立ちを適法に運用する基準を陣営全員で共有します。',
    offsetType: 'notice',
    offsetDays: -105,
    deadlineLabel: '告示の3〜4ヶ月前ごろ',
    fuzzyTimingLabel: '告示の3〜4ヶ月前ごろ',
    isFixedLegalDate: false,
    required: false,
    requirementType: 'recommended',
    requirementLabel: 'ほぼ必須',
    category: 'political_group',
    guideHref: '/guides/pre-election-activity-legal-checklist',
    guideLabel: '事前運動違反チェックリスト',
    suiteBadge: { app: 'PoliStep', label: 'PoliStepで活動マップ開始', href: '/admin' },
  },
  {
    key: 'website_and_line_setup',
    phase: 1,
    title: '公式ホームページ・公式LINE・SNSの立ち上げ',
    description: '名刺や討議資料のQRコードの受け皿となる公式HPと公式LINEを整備します。AEO（AI検索）対策としてプロフィールと政策3本柱を明記します。',
    offsetType: 'notice',
    offsetDays: -90,
    deadlineLabel: '告示の2〜4ヶ月前ごろ',
    fuzzyTimingLabel: '告示の2〜4ヶ月前ごろ',
    isFixedLegalDate: false,
    required: false,
    requirementType: 'optional',
    requirementLabel: '任意・推奨',
    category: 'materials',
    externalLink: { label: 'PoliSide（HP構築・伴走相談）', href: 'https://poliside.net/' },
  },

  // Phase 2
  {
    key: 'senkan_briefing_schedule',
    phase: 2,
    title: '管轄の選挙管理委員会へ「立候補予定者説明会」の日程を確認・参加',
    description: '開催時期は自治体ごとに大きく異なります（告示1〜2ヶ月前ごろが多い）。説明会で届出書類一式・公費負担マニュアル・掲示板リスト入手手順が配布されるため出席（または代理出席）しましょう。',
    offsetType: 'notice',
    offsetDays: -55,
    deadlineLabel: '告示の1〜2ヶ月前ごろ（自治体により異なる）',
    fuzzyTimingLabel: '告示の1〜2ヶ月前ごろ（選管要確認）',
    isFixedLegalDate: false,
    required: false,
    requirementType: 'recommended',
    requirementLabel: 'ほぼ必須',
    category: 'senkan',
  },
  {
    key: 'koseki_certificate',
    phase: 2,
    title: '戸籍謄本または戸籍抄本を取得する',
    description: '本籍地が遠方の場合はコンビニ交付または郵送請求が必要です。発行期限の目安は「告示日から逆算して3ヶ月以内」が多いですが、住民票の添付要否ふくめ自治体ごとに異なるため選管の案内を確認してください。',
    offsetType: 'notice',
    offsetDays: -45,
    deadlineLabel: '発行3ヶ月以内目安（自治体要確認）',
    fuzzyTimingLabel: '告示の1〜2ヶ月前ごろ',
    isFixedLegalDate: false,
    required: true,
    requirementType: 'required',
    requirementLabel: '法的必須',
    category: 'senkan',
  },
  {
    key: 'treasurer_and_office',
    phase: 2,
    title: '出納責任者を決める（選挙事務所は任意・自宅指定も可）',
    description: 'お金の出し入れを管理する「出納責任者」の選任は法律上の必須事項です（候補者本人の兼任も可・実務上は信頼できる別人が安心）。一方、「選挙事務所」の設置は必須ではなく任意です。費用をかけたくない場合は自宅を事務所として指定することもできます（1箇所まで・投票所から300m以上離れた場所）。',
    offsetType: 'notice',
    offsetDays: -45,
    deadlineLabel: '告示の1〜2ヶ月前ごろ',
    fuzzyTimingLabel: '告示の1〜2ヶ月前ごろ',
    isFixedLegalDate: false,
    required: true,
    requirementType: 'required',
    requirementLabel: '法的必須',
    category: 'money',
  },
  {
    key: 'vendor_quotes_subsidy',
    phase: 2,
    title: 'ポスター・ビラ印刷＆選挙カー業者の見積と公費負担対応確認',
    description: 'ネット印刷や地元業者が「選挙公営（公費負担）の請求書・証明書作成」に対応しているか事前確認します。公費負担の有無（特に町村は任意導入）や上限額は自治体の条例により異なります。',
    offsetType: 'notice',
    offsetDays: -40,
    deadlineLabel: '告示の1〜2ヶ月前ごろ',
    fuzzyTimingLabel: '告示の1〜2ヶ月前ごろ',
    isFixedLegalDate: false,
    required: false,
    requirementType: 'recommended',
    requirementLabel: 'ほぼ必須',
    category: 'materials',
    guideHref: '/guides/public-subsidy-election-car-poster-flyer-limits',
    guideLabel: '公費負担の上限と手続き手順',
  },
  {
    key: 'poster_flyer_design',
    phase: 2,
    title: '選挙ポスター・法定ビラ・選挙はがきのデザイン制作と入稿準備',
    description: '2026年1月1日施行の法改正により、ポスター規格は全選挙で「長さ42cm×幅40cm以内」に統一されています。また、品位保持規定（候補者氏名の見やすい表示義務・商品の広告など営業宣伝の禁止）および掲示責任者・印刷者の氏名住所記載も必ず確認してください。',
    offsetType: 'notice',
    offsetDays: -30,
    deadlineLabel: '告示の1ヶ月前ごろ',
    fuzzyTimingLabel: '告示の1ヶ月前ごろ',
    isFixedLegalDate: false,
    required: false,
    requirementType: 'recommended',
    requirementLabel: 'ほぼ必須',
    category: 'materials',
  },

  // Phase 3
  {
    key: 'deposit_payment',
    phase: 3,
    title: '法務局で供託金を納付し「供託証明書」を受け取る',
    description: '管轄の法務局（供託所）で法定の供託金を納付します。法律上の期限は立候補届出時までですが、平日窓口のみのため事前審査前までに余裕を持って完了させておくと安心です。',
    offsetType: 'notice',
    offsetDays: -21,
    deadlineLabel: '事前審査前〜告示前ごろ（法定は届出時まで）',
    fuzzyTimingLabel: '事前審査前〜告示前ごろ',
    isFixedLegalDate: false,
    required: true,
    requirementType: 'required',
    requirementLabel: '法的必須',
    category: 'money',
    guideHref: '/guides/local-election-deposit-and-forfeiture-line-guide',
    guideLabel: '供託金と没収ラインの解説',
  },
  {
    key: 'filing_four_docs',
    phase: 3,
    title: '立候補届出「必須4点セット」の記入・押印を完了する',
    description: '①候補者届出書（投票日現在の年齢を記入）②供託証明書 ③宣誓書 ④戸籍謄本/抄本。政党公認時は所属党派証明書、通称希望時は通称認定申請書も揃えます。',
    offsetType: 'notice',
    offsetDays: -18,
    deadlineLabel: '事前審査の前までごろ',
    fuzzyTimingLabel: '事前審査の前までごろ',
    isFixedLegalDate: false,
    required: true,
    requirementType: 'required',
    requirementLabel: '法的必須',
    category: 'senkan',
  },
  {
    key: 'election_bulletin_draft',
    phase: 3,
    title: '選挙公報の掲載申請書・原稿・顔写真データを作成する',
    description: '全世帯に配布される選挙公報は、事前審査時に確認を受けるのが一般的です。最終期限は多くの自治体で告示日17時までですが、事前審査時の提出を求められる場合もあります。',
    offsetType: 'notice',
    offsetDays: -18,
    deadlineLabel: '事前審査〜告示日17時ごろ（自治体要確認）',
    fuzzyTimingLabel: '事前審査〜告示日ごろ',
    isFixedLegalDate: false,
    required: false,
    requirementType: 'recommended',
    requirementLabel: 'ほぼ必須',
    category: 'materials',
  },
  {
    key: 'pre_examination',
    phase: 3,
    title: '選挙管理委員会の「立候補届出 事前審査」を受審する',
    description: '法律上の必須手続きではありませんが、告示日本番の書類不備（不受理リスク）を防ぐため全国ほぼすべての自治体で行われる実務上必須のステップです。開催日は選管の指定日をご確認ください。',
    offsetType: 'notice',
    offsetDays: -14,
    deadlineLabel: '告示の1〜3週間前ごろ（自治体指定日）',
    fuzzyTimingLabel: '告示の1〜3週間前ごろ（選管指定日）',
    isFixedLegalDate: false,
    required: false,
    requirementType: 'recommended',
    requirementLabel: 'ほぼ必須',
    category: 'senkan',
  },
  {
    key: 'poster_board_list_polidash',
    phase: 3,
    title: '公営ポスター掲示板の住所リストを入手し貼付ルート＆人員を割り振る',
    description: '選管から配布される掲示板リストの配布時期や形式（紙／CSV等）は自治体により異なります。入手したら早めに地図化して担当エリアを割り振っておきます。',
    offsetType: 'notice',
    offsetDays: -14,
    deadlineLabel: '告示の1〜3週間前ごろ（自治体により異なる）',
    fuzzyTimingLabel: '告示の1〜3週間前ごろ（選管要確認）',
    isFixedLegalDate: false,
    required: false,
    requirementType: 'recommended',
    requirementLabel: 'ほぼ必須',
    category: 'materials',
    suiteBadge: { app: 'PoliDash', label: 'PoliDashで掲示板ルート作成 ↗', href: 'https://polidash.jp/', external: true },
  },
  {
    key: 'two_shot_poster_removal',
    phase: 3,
    title: '2連ポスター等の政治活動用掲示物の撤去・切替スケジュール確認',
    description: '任期満了の6ヶ月前ルールや告示日以降の掲示制限に抵触しないよう、貼付箇所リストをもとに撤去漏れゼロで対応します。',
    offsetType: 'notice',
    offsetDays: -7,
    deadlineLabel: '告示前の適切な時期（選管要確認）',
    fuzzyTimingLabel: '告示前の適切な時期',
    isFixedLegalDate: false,
    required: false,
    requirementType: 'optional',
    requirementLabel: '任意・掲示中の方',
    category: 'political_group',
    guideHref: '/guides/two-shot-poster-rules-and-negotiation-tips',
    guideLabel: '2連ポスターの公選法ルール',
  },

  // Phase 4
  {
    key: 'notice_day_filing',
    phase: 4,
    title: '【告示日】立候補届出（8:30〜17:00）＆届出順抽選・七つ道具受領',
    description: '8:30集合のくじ引きで届出順（ポスター掲示板番号）が確定します。受理後、腕章・標旗・証紙交付票などの「七つ道具」を受け取り選挙運動がスタートします。',
    offsetType: 'notice',
    offsetDays: 0,
    deadlineLabel: '告示日 8:30〜17:00（法定）',
    fuzzyTimingLabel: '法定：告示日当日',
    isFixedLegalDate: true,
    required: true,
    requirementType: 'required',
    requirementLabel: '法的必須',
    category: 'campaign',
  },
  {
    key: 'notice_day_poster_pasting',
    phase: 4,
    title: '【告示日】掲示板番号を陣営へ一斉連絡し公営ポスターを一斉貼付',
    description: '抽選で決まった番号を即座にボランティアへ共有し、PoliDashで貼付完了状況をリアルタイム確認しながら初日中に貼り切ります。',
    offsetType: 'notice',
    offsetDays: 0,
    deadlineLabel: '告示日当日（届出受理後）',
    fuzzyTimingLabel: '法定：告示日当日',
    isFixedLegalDate: true,
    required: false,
    requirementType: 'recommended',
    requirementLabel: 'ほぼ必須',
    category: 'campaign',
    suiteBadge: { app: 'PoliDash', label: 'PoliDashで貼付進捗を同期 ↗', href: 'https://polidash.jp/', external: true },
  },
  {
    key: 'office_and_treasurer_filing',
    phase: 4,
    title: '出納責任者選任届（必須）＋ 設置時は選挙事務所設置届・公費契約届出',
    description: '出納責任者を選任して届け出る前は、寄附の受け取りや費用の支出が原則できないため最優先で提出します。選挙事務所を設置する場合（自宅指定を含む）は「選挙事務所設置届」も直ちに提出します。公費負担を利用する場合は業者との契約書写しの提出期限も当日中に済ませるのが鉄則です。',
    offsetType: 'notice',
    offsetDays: 0,
    deadlineLabel: '告示日当日（届出と同時推奨）',
    fuzzyTimingLabel: '法定：告示日当日',
    isFixedLegalDate: true,
    required: true,
    requirementType: 'required',
    requirementLabel: '法的必須',
    category: 'senkan',
  },
  {
    key: 'flyer_seal_and_postcard',
    phase: 4,
    title: '選挙運動用ビラの証紙交付・貼付＆選挙はがきの郵便局差出し',
    description: '選管から交付された「証紙」を法定ビラ1枚ずつに貼付します（証紙なし配布は違反・ポスティング不可）。選挙はがきは指定郵便局で「選挙用」表示を受けて差し出します。',
    offsetType: 'notice',
    offsetDays: 1,
    deadlineLabel: '告示日〜選挙期間中',
    fuzzyTimingLabel: '告示日〜選挙期間中',
    isFixedLegalDate: false,
    required: true,
    requirementType: 'required',
    requirementLabel: '法的必須',
    category: 'campaign',
  },
  {
    key: 'campaign_end_rules',
    phase: 4,
    title: '【投票日前日】20:00マイク納め・23:59ネット更新終了の確認',
    description: '街頭演説・連呼は20:00まで、SNSやHPの新規更新は23:59まで。投票日当日の新たな投票依頼・更新・RT等は公選法違反になるため陣営全員へ周知します。',
    offsetType: 'voting',
    offsetDays: -1,
    deadlineLabel: '投票日前日 20:00 / 23:59（法定）',
    fuzzyTimingLabel: '法定：投票日前日',
    isFixedLegalDate: true,
    required: true,
    requirementType: 'required',
    requirementLabel: '法的必須',
    category: 'campaign',
  },

  // Phase 5
  {
    key: 'campaign_expense_report',
    phase: 5,
    title: '選挙運動費用収支報告書を提出する（投票日から15日以内）',
    description: '出納責任者が選挙運動に関する全収入・支出をまとめ、領収書写しを添付して選管へ提出します。提出義務違反は罰則対象となり得る最重要期限です（収支0円でも提出必須）。',
    offsetType: 'voting',
    offsetDays: 15,
    deadlineLabel: '投票日から15日以内（法定・厳守）',
    fuzzyTimingLabel: '法定：投票日から15日以内',
    isFixedLegalDate: true,
    required: true,
    requirementType: 'required',
    requirementLabel: '法的必須',
    category: 'after',
    suiteBadge: { app: 'PoliReport', label: 'PoliReportで領収書をAI仕分け →', href: '/report' },
  },
  {
    key: 'subsidy_claim_completion',
    phase: 5,
    title: '公費負担（選挙公営）の実績確認・証明書交付と業者請求フォロー',
    description: 'ポスター・ビラ・選挙カーの納入証明書・確認書を選管へ提出し、契約業者から自治体への公費請求が滞りなく完了するようフォローします（没収点超え・条例導入自治体が条件）。',
    offsetType: 'voting',
    offsetDays: 14,
    deadlineLabel: '選挙終了後すみやかに（自治体期限確認）',
    fuzzyTimingLabel: '選挙後すみやかに（自治体要確認）',
    isFixedLegalDate: false,
    required: false,
    requirementType: 'optional',
    requirementLabel: '任意・公費利用時',
    category: 'after',
  },
  {
    key: 'deposit_refund_claim',
    phase: 5,
    title: '法務局へ供託金の返還（取戻し）請求を行う',
    description: '没収点以上の得票があれば、選管から返還される供託証明書（返還事由証明付き）を持って法務局で口座振込による払渡請求を行います。',
    offsetType: 'voting',
    offsetDays: 21,
    deadlineLabel: '当選証書付与後・証明書返還後',
    fuzzyTimingLabel: '選挙後（証明書返還後）',
    isFixedLegalDate: false,
    required: false,
    requirementType: 'optional',
    requirementLabel: '任意・返還対象時',
    category: 'after',
    guideHref: '/guides/local-election-deposit-and-forfeiture-line-guide',
    guideLabel: '供託金の返還手続きまとめ',
  },
];

// 提出書類チェックマスタ
export const FILING_DOCUMENTS = [
  {
    group: 'required',
    groupTitle: '必ず必要な立候補届出「必須4点セット」',
    groupDesc: '1点でも欠けると立候補が受理されません。必ず事前審査で選管チェックを受けましょう。',
    items: [
      {
        key: 'doc_candidate_form',
        name: '候補者届出書',
        where: '選管（立候補予定者説明会で配布）',
        note: '年齢は「投票日現在」の満年齢を記入。印鑑は鮮明に押印。',
      },
      {
        key: 'doc_deposit_cert',
        name: '供託証明書（原本）',
        where: '管轄の法務局（供託所）',
        note: '供託金を納付した際に発行される原本。コピー不可。',
      },
      {
        key: 'doc_oath',
        name: '宣誓書（被選挙権・欠格事由非該当）',
        where: '選管（説明会で配布）',
        note: '被選挙権を有し、公職選挙法上の欠格事由に該当しない旨を宣誓。',
      },
      {
        key: 'doc_koseki',
        name: '戸籍謄本または戸籍抄本',
        where: '本籍地の市区町村役所・コンビニ交付',
        note: '発行から3ヶ月以内（自治体により異なる）のものを用意。',
      },
    ],
  },
  {
    group: 'conditional',
    groupTitle: '実務上ほぼ必須／条件付きで必要な届出書類',
    groupDesc: '選挙公報・公費負担・通称使用など、該当する手続きごとに用意します。',
    items: [
      {
        key: 'doc_bulletin',
        name: '選挙公報掲載申請書・原稿・顔写真',
        where: '選管（締切：告示日17時まで）',
        note: '事前審査時に完全版を持ち込むのが安全。サイズ・解像度規定を厳守。',
        badge: 'ほぼ必須',
        badgeType: 'recommended',
      },
      {
        key: 'doc_treasurer_notice',
        name: '出納責任者選任届',
        where: '選管（寄附受領・支出前／告示日までに提出）',
        note: '全候補者必須（候補者本人の兼任も可）。選任届の提出前は原則として寄附の受け取りや支出ができません。他者を選任する場合は承諾書が必要です。',
        badge: '法的必須',
        badgeType: 'required',
      },
      {
        key: 'doc_office_notice',
        name: '選挙事務所設置届（設置する場合のみ）',
        where: '選管（設置後直ちに提出）',
        note: '事務所の設置は必須ではありません。自宅を事務所指定することも可能です（地方選は1箇所まで・投票所から300m以内は設置不可）。',
        badge: '任意・設置時のみ',
        badgeType: 'optional',
      },
      {
        key: 'doc_subsidy_contracts',
        name: '公費負担に係る契約届出書・契約書写し',
        where: '選管（告示日〜契約締結後直ちに）',
        note: '選挙カー・ポスター・ビラそれぞれ業者と締結した契約書写しが必要。',
        badge: '公費利用時',
        badgeType: 'optional',
      },
      {
        key: 'doc_alias',
        name: '通称認定申請書（ひらがな名・旧姓等を使う場合）',
        where: '選管（事前審査で根拠資料提示）',
        note: '名刺・チラシ・SNS等で日常的に通称を使用している疎明資料の添付が必要。',
        badge: '任意・希望者のみ',
        badgeType: 'optional',
      },
      {
        key: 'doc_party_cert',
        name: '所属党派証明書（政党・政治団体公認の場合）',
        where: '所属政党・政治団体の代表者',
        note: '完全無所属で出馬する場合は不要です。',
        badge: '任意・公認のみ',
        badgeType: 'optional',
      },
      {
        key: 'doc_staff_compensation',
        name: '選挙運動員（事務員・車上運動員等）報酬支給届出書',
        where: '選管（支給対象者を事前に届出）',
        note: 'ウグイス嬢・事務員・手話通訳者等に法定上限内で報酬を支払う場合は事前届出が必須。',
        badge: '任意・有償時のみ',
        badgeType: 'optional',
      },
    ],
  },
  {
    group: 'after',
    groupTitle: '選挙後に必ず提出する書類',
    groupDesc: '当選・落選を問わず、すべての候補者に提出義務があります。',
    items: [
      {
        key: 'doc_expense_report',
        name: '選挙運動費用収支報告書 ＋ 領収書写し一式',
        where: '選管（投票日から15日以内・厳守）',
        note: '出納責任者が提出。選挙運動の収入・支出が0円でも提出必須。',
        badge: '全員必須',
        badgeType: 'required',
      },
      {
        key: 'doc_subsidy_claim',
        name: '公費負担 枚数確認申請書・作成証明書・請求書',
        where: '選管（候補者→業者経由で自治体へ請求）',
        note: '没収点以上の得票が必要。必要部数・証明書の様式は自治体ごとに異なる。',
        badge: '公費利用時',
        badgeType: 'optional',
      },
    ],
  },
];

export const SENKAN_QUESTIONS_TEMPLATE = `【選挙管理委員会 事前確認メモ（PoliStart作成）】
1. 次回選挙の「立候補予定者説明会」と「事前審査」の開催予定日・申込方法
2. 最新の「選挙運動の公費負担（選挙公営）に関する条例」の上限単価と予備枚数の規定
   - 選挙カー（ハイヤー／個別契約の上限額）
   - ポスター作成費（掲示場数・予備枚数倍率・単価上限）
   - 選挙運動用ビラ作成費（単価上限・証紙交付場所）
3. 選挙公報の原稿仕様（紙提出／データ入稿の可否・サイズ・締切日時）
4. 公営ポスター掲示板の住所リスト（CSV／Excel・地図データの配布有無と時期）
5. 戸籍抄本の発行有効期限（3ヶ月以内等）および通称認定に必要な疎明資料の目安
6. 選挙運動費用収支報告書の様式（Excel配布の有無）と提出期限`;

export const START_FAQS = [
  {
    q: 'PoliStart（ポリスタート）は本当に無料で登録不要で使えますか？',
    a: 'はい。自治体区分と告示予定日を選ぶだけで、供託金・公費負担上限・必要書類・告示日からの逆算スケジュール確認やGoogleカレンダー1タップ登録・.ics書き出しまで、アカウント登録不要・完全無料で今すぐご利用いただけます。チェックリストの保存やスマホ・PC間の同期をしたい場合のみ、PoliStepの無料アカウント（完全0円）で保存できます。',
  },
  {
    q: '公費負担（選挙公営）の上限額は令和7年（2025年）の法改正に対応していますか？',
    a: 'はい。令和7年6月の公職選挙法施行令改正（ビラ上限8.38円/枚、ポスター変動586.88円・定額316,250円、選挙カー ハイヤー64,500円/日・個別契約計36,300円/日）および2026年1月施行の選挙カー規格統一を反映した標準基準で試算しています。最終的な上限額は各自治体の条例で定められるため、管轄の選挙管理委員会の最新手引きも必ずご確認ください。',
  },
  {
    q: '供託金没収ラインを下回ると公費負担はどうなりますか？',
    a: '得票数が供託物没収点（首長選：有効投票総数の1/10、議員選：有効投票総数÷定数÷10）に満たなかった場合、供託金が没収されるだけでなく、選挙カー・ポスター・ビラ等の公費負担もすべて対象外（全額自己負担）となります。PoliStart内の没収点シミュレーターで事前に確認できます。',
  },
  {
    q: 'PoliStepの活動マップやPoliDash（ポスター管理）とどう連携しますか？',
    a: 'PoliStepと同じアカウント・データベース（1アカウント・1DB）で動作するため、PoliStartで設定した告示予定日はPoliStepの目標日と連動できます。また、掲示板リスト準備タスクからは姉妹アプリのPoliDash（ポスター貼りルート最適化）へ、選挙後の収支報告タスクからはPoliReport（領収書AI仕分け・収支報告書サポート）へスムーズに接続できます。',
  },
];

export function computeTaskDueDate(task, noticeDateYmd, votingDateYmd, electionType) {
  const effectiveVoting = votingDateYmd || computeVotingDateFromNotice(noticeDateYmd, electionType);
  if (task.offsetType === 'voting') {
    if (!effectiveVoting) return '';
    return addDaysToYmd(effectiveVoting, task.offsetDays);
  }
  if (!noticeDateYmd) return '';
  return addDaysToYmd(noticeDateYmd, task.offsetDays);
}

/**
 * 自治体差のある日程をピンポイント日付にせず「ごろ」「上旬／中旬／下旬」で濁して返す。
 * 法律で明確に決まる日（isFixedLegalDate: true）のみ具体的な日付・法定表現を表示する。
 */
export function formatFuzzyScheduleLabel(task, noticeDateYmd, votingDateYmd, electionType) {
  const effectiveVoting = votingDateYmd || computeVotingDateFromNotice(noticeDateYmd, electionType);

  if (task.isFixedLegalDate) {
    if (task.offsetType === 'notice' && task.offsetDays === 0) {
      const dt = parseYmd(noticeDateYmd);
      return dt ? `法定：告示日（${dt.getMonth() + 1}月${dt.getDate()}日）` : '法定：告示日当日';
    }
    if (task.offsetType === 'voting' && task.offsetDays === -1) {
      const dt = parseYmd(effectiveVoting ? addDaysToYmd(effectiveVoting, -1) : '');
      return dt ? `法定：投票日前日（${dt.getMonth() + 1}月${dt.getDate()}日）` : '法定：投票日前日';
    }
    if (task.offsetType === 'voting' && task.offsetDays === 15) {
      const dt = parseYmd(effectiveVoting ? addDaysToYmd(effectiveVoting, 15) : '');
      return dt ? `法定：投票後15日以内（${dt.getMonth() + 1}月${dt.getDate()}日頃まで）` : '法定：投票日から15日以内';
    }
    return task.fuzzyTimingLabel || task.deadlineLabel;
  }

  // 自治体や状況によって変わる準備項目は具体的な「○日」を出さず、ざっくり月・上中下旬で濁す
  if (task.key === 'flyer_seal_and_postcard') {
    return '告示日〜選挙期間中ごろ';
  }
  if (task.key === 'subsidy_claim_completion' || task.key === 'deposit_refund_claim') {
    return task.fuzzyTimingLabel || '選挙後（自治体要確認）';
  }
  if (task.key === 'political_group_setup') {
    return '活動開始時ごろ（設立7日以内）';
  }

  const dueYmd = computeTaskDueDate(task, noticeDateYmd, effectiveVoting, electionType);
  const dt = parseYmd(dueYmd);
  if (!dt) {
    return task.fuzzyTimingLabel || task.deadlineLabel;
  }

  const y = dt.getFullYear();
  const m = dt.getMonth() + 1;
  const d = dt.getDate();
  const part = d <= 10 ? '上旬' : d <= 20 ? '中旬' : '下旬';
  const curYear = new Date().getFullYear();
  const yearPrefix = y !== curYear ? `${y}年` : '';
  return `${yearPrefix}${m}月${part}ごろ目安`;
}
