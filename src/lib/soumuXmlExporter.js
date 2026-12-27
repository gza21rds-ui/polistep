/**
 * 総務省公式デスクトップアプリ「会計帳簿・収支報告書等作成ソフト（VERSION: 20270101）」互換
 * 会計帳簿 XML（Shift_JIS・CRLF）エクスポーター
 */

const SYSTEM_VERSION = '20270101';

// 支出13費目 → 総務省 XML セクション＆公式見出し名（1対1対応）
const EXPENSE_SECTION_MAP = [
  { code: 'personnel', tag: 'KAIKEI_OUT01_1', himoku: '人件費', group: 'ordinary' },
  { code: 'utilities', tag: 'KAIKEI_OUT01_2', himoku: '光熱水費', group: 'ordinary' },
  { code: 'supplies', tag: 'KAIKEI_OUT01_3', himoku: '備品・消耗品費', group: 'ordinary' },
  { code: 'office', tag: 'KAIKEI_OUT01_4', himoku: '事務所費', group: 'ordinary' },
  { code: 'organization', tag: 'KAIKEI_OUT02_1', himoku: '組織活動費', group: 'political' },
  { code: 'election', tag: 'KAIKEI_OUT02_2', himoku: '選挙関係費', group: 'political' },
  { code: 'business_paper', tag: 'KAIKEI_OUT02_3_1', himoku: '機関紙誌の発行事業費', group: 'political_biz' },
  { code: 'business_pr', tag: 'KAIKEI_OUT02_3_2', himoku: '宣伝事業費', group: 'political_biz' },
  { code: 'business_party', tag: 'KAIKEI_OUT02_3_3', himoku: '政治資金パーティー開催事業費', group: 'political_biz' },
  { code: 'business_other', tag: 'KAIKEI_OUT02_3_4', himoku: 'その他の事業費', group: 'political_biz' },
  { code: 'research', tag: 'KAIKEI_OUT02_4', himoku: '調査研究費', group: 'political' },
  { code: 'donation_grant', tag: 'KAIKEI_OUT02_5', himoku: '寄附・交付金', group: 'political' },
  { code: 'other_expense', tag: 'KAIKEI_OUT02_6', himoku: 'その他の経費', group: 'political' },
];

/**
 * Shift_JIS で文字化けしやすい Unicode 記号を Windows-31J/Shift_JIS 互換文字へ正規化
 */
export function normalizeForShiftJis(value) {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/\r\n|\r|\n/g, ' ')
    .replace(/\u301C/g, '\uFF5E') // 波ダッシュ 〜 → 全角チルダ ～
    .replace(/\u2212/g, '\uFF0D') // マイナス − → 全角ハイフン －
    .replace(/\u2014/g, '\u2015') // em dash — → horizontal bar ―
    .replace(/\u2016/g, '\u2225') // double vertical line
    .replace(/\u00A2/g, '\uFFE0') // ¢
    .replace(/\u00A3/g, '\uFFE1') // £
    .replace(/\u00AC/g, '\uFFE2') // ¬
    .replace(/\u00A0/g, ' ')
    .trim();
}

function escapeXml(value) {
  return normalizeForShiftJis(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * YYYY-MM-DD を総務省公式ソフト Kubun42 形式（例: R8/02/04）へ変換
 */
export function toSoumuWarekiDate(dateStr) {
  if (!dateStr) return '';
  const m = String(dateStr).match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return '';
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  const ymd = y * 10000 + mo * 100 + d;
  const mm = String(mo).padStart(2, '0');
  const dd = String(d).padStart(2, '0');

  if (ymd >= 20190501) {
    return `R${y - 2018}/${mm}/${dd}`;
  }
  if (ymd >= 19890108) {
    return `H${y - 1988}/${mm}/${dd}`;
  }
  if (ymd >= 19261225) {
    return `S${y - 1925}/${mm}/${dd}`;
  }
  return `${y}/${mm}/${dd}`;
}

function xmlTag(name, value, indent = '\t\t') {
  const s = value === null || value === undefined ? '' : String(value);
  if (s === '') return `${indent}<${name}></${name}>`;
  return `${indent}<${name}>${escapeXml(s)}</${name}>`;
}

function sumAmounts(list) {
  return list.reduce((sum, tx) => sum + (Number(tx?.amount) || 0), 0);
}

function sortByDate(list) {
  return [...list].sort((a, b) => {
    const d = String(a.tx_date || '').localeCompare(String(b.tx_date || ''));
    if (d !== 0) return d;
    return String(a.created_at || '').localeCompare(String(b.created_at || ''));
  });
}

function buildOrgXmlSection(org) {
  const orgType = org?.org_type || 'fund_management';
  const sikinUmu = orgType === 'fund_management' ? '1' : '0';
  const dietKbn = orgType === 'diet_related' ? '1' : '0';
  const kifuDantaiKbn = '2'; // その他の政治団体（政党・政治資金団体以外）

  const lines = [
    '\t<KAIKEI_DANTAI_INFO>',
    '\t\t<SHEET>',
    xmlTag('DANTAI_KANA', '', '\t\t\t'),
    xmlTag('DANTAI_NM', org?.name || '', '\t\t\t'),
    xmlTag('JIM_ADR', '', '\t\t\t'),
    xmlTag('JIM_APA_ADR', '', '\t\t\t'),
    xmlTag('DAI_NM1', '', '\t\t\t'),
    xmlTag('DAI_NM2', '', '\t\t\t'),
    xmlTag('KAI_NM1', '', '\t\t\t'),
    xmlTag('KAI_NM2', '', '\t\t\t'),
    xmlTag('TANTOU1_NM1', '', '\t\t\t'),
    xmlTag('TANTOU1_NM2', '', '\t\t\t'),
    xmlTag('TANTOU1_TEL', '', '\t\t\t'),
    xmlTag('TANTOU2_NM1', '', '\t\t\t'),
    xmlTag('TANTOU2_NM2', '', '\t\t\t'),
    xmlTag('TANTOU2_TEL', '', '\t\t\t'),
    xmlTag('TANTOU3_NM1', '', '\t\t\t'),
    xmlTag('TANTOU3_NM2', '', '\t\t\t'),
    xmlTag('TANTOU3_TEL', '', '\t\t\t'),
    xmlTag('DANTAI_KBN', '05', '\t\t\t'), // 05: その他の政治団体（資金管理団体・後援会等の標準区分）
    xmlTag('KATU_KUKI', '2', '\t\t\t'), // 2: 同一の都道府県の区域内（都道府県選管届出の標準区分）
    xmlTag('SIKIN_UMU', sikinUmu, '\t\t\t'),
    xmlTag('SIKIN_KIKAN1', '', '\t\t\t'),
    xmlTag('SIKIN_KIKAN2', '', '\t\t\t'),
    xmlTag('SIKIN_KIKAN_FUKUSU', '', '\t\t\t'),
    xmlTag('KOSYOKU_NM', '', '\t\t\t'),
    xmlTag('KOSYOKU_KBN', '', '\t\t\t'),
    xmlTag('SIKIN_TODOKE_NM1', '', '\t\t\t'),
    xmlTag('SIKIN_TODOKE_NM2', '', '\t\t\t'),
    xmlTag('KOKKAI_GIIN_DANTAI_KBN', dietKbn, '\t\t\t'),
    xmlTag('GIIN_KIKAN1', '', '\t\t\t'),
    xmlTag('GIIN_KIKAN2', '', '\t\t\t'),
    xmlTag('GIIN_KIKAN_FUKUSU', '', '\t\t\t'),
    xmlTag('GIIN1_KOSYOKU_NM_1', '', '\t\t\t'),
    xmlTag('GIIN1_KOSYOKU_NM_2', '', '\t\t\t'),
    xmlTag('GIIN1_KOSYOKU_NM', '', '\t\t\t'),
    xmlTag('GIIN1_KOSYOKU_KBN', '', '\t\t\t'),
    xmlTag('GIIN2_KOSYOKU_NM_1', '', '\t\t\t'),
    xmlTag('GIIN2_KOSYOKU_NM_2', '', '\t\t\t'),
    xmlTag('GIIN2_KOSYOKU_NM', '', '\t\t\t'),
    xmlTag('GIIN2_KOSYOKU_KBN', '', '\t\t\t'),
    xmlTag('GIIN3_KOSYOKU_NM_1', '', '\t\t\t'),
    xmlTag('GIIN3_KOSYOKU_NM_2', '', '\t\t\t'),
    xmlTag('GIIN3_KOSYOKU_NM', '', '\t\t\t'),
    xmlTag('GIIN3_KOSYOKU_KBN', '', '\t\t\t'),
    xmlTag('GIIN4_KOSYOKU_NM_1', '', '\t\t\t'),
    xmlTag('GIIN4_KOSYOKU_NM_2', '', '\t\t\t'),
    xmlTag('GIIN4_KOSYOKU_NM', '', '\t\t\t'),
    xmlTag('GIIN4_KOSYOKU_KBN', '1', '\t\t\t'),
    xmlTag('GIIN5_KOSYOKU_NM_1', '', '\t\t\t'),
    xmlTag('GIIN5_KOSYOKU_NM_2', '', '\t\t\t'),
    xmlTag('GIIN5_KOSYOKU_NM', '', '\t\t\t'),
    xmlTag('GIIN5_KOSYOKU_KBN', '1', '\t\t\t'),
    xmlTag('GIIN6_KOSYOKU_NM_1', '', '\t\t\t'),
    xmlTag('GIIN6_KOSYOKU_NM_2', '', '\t\t\t'),
    xmlTag('GIIN6_KOSYOKU_NM', '', '\t\t\t'),
    xmlTag('GIIN6_KOSYOKU_KBN', '1', '\t\t\t'),
    xmlTag('KIFU_DANTAI_KUBUN', kifuDantaiKbn, '\t\t\t'),
    '\t\t\t<ZEI411713>',
    xmlTag('GIIN_NM', '', '\t\t\t\t'),
    '\t\t\t</ZEI411713>',
    '\t\t\t<ZEI411714>',
    xmlTag('NM', '', '\t\t\t\t'),
    xmlTag('SENKYO', '', '\t\t\t\t'),
    xmlTag('DT', '', '\t\t\t\t'),
    '\t\t\t</ZEI411714>',
    xmlTag('PATYI_KIJUNGAKU', '1', '\t\t\t'),
    xmlTag('DIET_LAWMAKER_KIFU_YEAR', '0', '\t\t\t'),
    '\t\t</SHEET>',
    '\t</KAIKEI_DANTAI_INFO>',
  ];
  return lines.join('\n');
}

function buildDonationKubunXml(kubunNo, rows) {
  const sum = sumAmounts(rows);
  const lines = [
    `\t\t\t<KUBUN${kubunNo}>`,
    xmlTag('KUBUN_SKEI_GK', sum, '\t\t\t\t'),
  ];

  rows.forEach((tx, idx) => {
    lines.push('\t\t\t\t<ROW>');
    lines.push(xmlTag('ICHIREN_NO', idx + 1, '\t\t\t\t\t'));
    lines.push(xmlTag('TEKIYOU_TOKU', '0', '\t\t\t\t\t'));
    lines.push(xmlTag('TEKIYOU', tx.counterparty_name || tx.purpose || '', '\t\t\t\t\t'));
    lines.push(xmlTag('KINGAKU', Number(tx.amount) || 0, '\t\t\t\t\t'));
    lines.push(xmlTag('DT', toSoumuWarekiDate(tx.tx_date), '\t\t\t\t\t'));
    lines.push(xmlTag('ADR', tx.counterparty_address || '', '\t\t\t\t\t'));
    if (kubunNo === 1) {
      lines.push(xmlTag('ADR_OAZA', '', '\t\t\t\t\t'));
    }
    lines.push(xmlTag('SYOKUGYO', tx.counterparty_occupation || '', '\t\t\t\t\t'));
    lines.push(xmlTag('BIKOU', tx.purpose || '', '\t\t\t\t\t'));
    lines.push(xmlTag('SEQ_NO', '', '\t\t\t\t\t'));
    lines.push(xmlTag('ZEIGAKUKOUJYO', '', '\t\t\t\t\t'));
    lines.push(xmlTag('MEMO', tx.memo || '', '\t\t\t\t\t'));
    if (kubunNo === 3) {
      lines.push(xmlTag('DIET_LAWMAKER_KIFU', '0', '\t\t\t\t\t'));
    }
    lines.push(xmlTag('ROWKBN', '0', '\t\t\t\t\t'));
    lines.push('\t\t\t\t</ROW>');
  });

  lines.push(`\t\t\t</KUBUN${kubunNo}>`);
  return lines.join('\n');
}

function buildExpenseSectionXml({
  tag,
  himoku,
  rows,
  extraHeaderTags = [],
}) {
  const total = sumAmounts(rows);
  const hasRows = rows.length > 0;
  const lines = [
    `\t<${tag}>`,
    '\t\t<SHEET>',
    ...extraHeaderTags.map(([k, v]) => xmlTag(k, v, '\t\t\t')),
    xmlTag('KINGAKU_GK', total, '\t\t\t'),
    xmlTag('KINGAKU_GK_KOUFU', 0, '\t\t\t'),
    xmlTag('KINGAKU_GK_KIKIN', 0, '\t\t\t'),
    '\t\t\t<GROUP>',
    xmlTag('HIMOKU', hasRows ? himoku : '', '\t\t\t\t'),
    xmlTag('GROUP_SKEI', total, '\t\t\t\t'),
  ];
  if (hasRows) {
    lines.push(xmlTag('GROUP_SKEI_KOUFU', 0, '\t\t\t\t'));
    lines.push(xmlTag('GROUP_SKEI_KIKIN', 0, '\t\t\t\t'));
  }

  rows.forEach((tx, idx) => {
    lines.push('\t\t\t\t<ROW>');
    lines.push(xmlTag('ICHIREN_NO', idx + 1, '\t\t\t\t\t'));
    lines.push(xmlTag('TEKIYOU', tx.purpose || himoku, '\t\t\t\t\t'));
    lines.push(xmlTag('KINGAKU', Number(tx.amount) || 0, '\t\t\t\t\t'));
    lines.push(xmlTag('KINGAKU_KOUFU', '', '\t\t\t\t\t'));
    lines.push(xmlTag('KINGAKU_KIKIN', '', '\t\t\t\t\t'));
    lines.push(xmlTag('DT', toSoumuWarekiDate(tx.tx_date), '\t\t\t\t\t'));
    lines.push(xmlTag('KOUFU_UMU', '0', '\t\t\t\t\t'));
    lines.push(xmlTag('NM', tx.counterparty_name || '', '\t\t\t\t\t'));
    lines.push(xmlTag('ADR', tx.counterparty_address || '', '\t\t\t\t\t'));
    lines.push(xmlTag('BIKOU', '', '\t\t\t\t\t'));
    lines.push(xmlTag('SEQ_NO', '', '\t\t\t\t\t'));
    lines.push(xmlTag('RYOUSYU_NO', idx + 1, '\t\t\t\t\t'));
    lines.push(xmlTag('RYOUSYU', 0, '\t\t\t\t\t'));
    lines.push(xmlTag('JIJYOU', '', '\t\t\t\t\t'));
    lines.push(xmlTag('MEMO', tx.memo || '', '\t\t\t\t\t'));
    lines.push(xmlTag('ROWKBN', '0', '\t\t\t\t\t'));
    lines.push('\t\t\t\t</ROW>');
  });

  lines.push('\t\t\t</GROUP>');
  lines.push('\t\t</SHEET>');
  lines.push(`\t</${tag}>`);
  return lines.join('\n');
}

/**
 * 総務省「会計帳簿作成ソフト」完全互換 XML 文字列（UTF-8・CRLF）を生成する純粋関数
 */
export function buildSoumuKaikeiXmlString({ org, fiscalYear, transactions = [] }) {
  const year = Number(fiscalYear || org?.fiscal_year || new Date().getFullYear());
  const carryover = Number(org?.carryover_amount || 0);
  const orgType = org?.org_type || 'fund_management';
  const baseline = orgType === 'diet_related' ? 10000 : orgType === 'fund_management' ? 50000 : 0;

  const incomes = sortByDate(transactions.filter((t) => t.tx_type === 'income'));
  const expenses = sortByDate(transactions.filter((t) => t.tx_type === 'expense'));

  // 収入分類
  const inMembership = incomes.filter((t) => t.category_code === 'membership_fee');
  const inDonationInd = incomes.filter((t) => t.category_code === 'donation_individual');
  const inDonationCorp = incomes.filter((t) => t.category_code === 'donation_corp_alert');
  const inDonationGroup = incomes.filter((t) => t.category_code === 'donation_group');
  const inBusiness = incomes.filter((t) => t.category_code === 'business_income');
  const inParty = incomes.filter((t) => t.category_code === 'party_income');
  const inLoan = incomes.filter((t) => t.category_code === 'loan_self');
  const inOther = incomes.filter(
    (t) =>
      ![
        'membership_fee',
        'donation_individual',
        'donation_corp_alert',
        'donation_group',
        'business_income',
        'party_income',
        'loan_self',
      ].includes(t.category_code)
  );

  const inDonationAll = [...inDonationInd, ...inDonationCorp, ...inDonationGroup];

  // 支出分類（13費目1対1）
  const knownExpenseCodes = new Set(EXPENSE_SECTION_MAP.map((s) => s.code));
  const expenseByTag = {};
  EXPENSE_SECTION_MAP.forEach((sec) => {
    expenseByTag[sec.tag] = expenses.filter((t) =>
      sec.code === 'other_expense'
        ? t.category_code === 'other_expense' || !knownExpenseCodes.has(t.category_code)
        : t.category_code === sec.code
    );
  });

  const totalIncomeCurrent = sumAmounts(incomes);
  const totalIncomeWithCarryover = carryover + totalIncomeCurrent;
  const totalExpense = sumAmounts(expenses);
  const nextCarryover = totalIncomeWithCarryover - totalExpense;

  const ordinaryTotal = EXPENSE_SECTION_MAP.filter((s) => s.group === 'ordinary').reduce(
    (sum, s) => sum + sumAmounts(expenseByTag[s.tag]),
    0
  );
  const bizTotal = EXPENSE_SECTION_MAP.filter((s) => s.group === 'political_biz').reduce(
    (sum, s) => sum + sumAmounts(expenseByTag[s.tag]),
    0
  );
  const politicalTotal = totalExpense - ordinaryTotal;

  // 31桁の KAIKEI_UMU ビットフラグ（公式 GA010101M 順序完全一致）
  const hasBit = (cond) => (cond ? '1' : '0');
  const bitData = [
    '1', // 01: KAIKEI_DANTAI_INFO
    hasBit(inMembership.length > 0), // 02: KAIKEI_IN01
    hasBit(inDonationAll.length > 0), // 03: KAIKEI_IN02_1_1
    '0', // 04: KAIKEI_IN02_1_2
    '0', // 05: KAIKEI_IN02_2
    hasBit(inBusiness.length > 0), // 06: KAIKEI_IN03_1
    hasBit(inParty.length > 0), // 07: KAIKEI_IN03_2_1
    '0', // 08: KAIKEI_IN03_2_2
    '0', // 09: KAIKEI_IN03_2_3
    '0', // 10: KAIKEI_IN03_3
    hasBit(inLoan.length > 0), // 11: KAIKEI_IN04
    '0', // 12: KAIKEI_IN05
    hasBit(inOther.length > 0), // 13: KAIKEI_IN06
    ...EXPENSE_SECTION_MAP.map((sec) => hasBit(expenseByTag[sec.tag].length > 0)), // 14-26: OUT01_1..OUT02_6
    '0', // 27: KAIKEI_UNYOU01
    '0', // 28: KAIKEI_SYUUSHI07_18
    '0', // 29: KAIKEI_SYUUSHI07_19
    '0', // 30: KAIKEI_SEITO_KIKIN
    '0', // 31: KAIKEI_KOSYOKU
  ].join('');

  const sections = [];

  // 宣言 & BOOK 開始
  sections.push('<?xml version="1.0" encoding="Shift_JIS"?>');
  sections.push('<BOOK>');

  // HEAD
  sections.push(
    [
      '\t<HEAD>',
      xmlTag('VERSION', SYSTEM_VERSION, '\t\t'),
      xmlTag('APP', '会計帳簿作成ソフト', '\t\t'),
      xmlTag('FILE_FORMAT_NO', '1', '\t\t'),
      '\t</HEAD>',
    ].join('\n')
  );

  // KAIKEI_CHOUBO
  sections.push(
    [
      '\t<KAIKEI_CHOUBO>',
      xmlTag('KAIKEI_UMU', bitData, '\t\t'),
      xmlTag('HOUKOKU_NEN', String(year), '\t\t'),
      xmlTag('SYUNYU_SGK', totalIncomeWithCarryover, '\t\t'),
      xmlTag('ZENNEN_KKS_GK', carryover, '\t\t'),
      xmlTag('HONNEN_SYUNYU_GK', totalIncomeCurrent, '\t\t'),
      xmlTag('SISYUTU_SGK', totalExpense, '\t\t'),
      xmlTag('YOKUNEN_KKS_GK', nextCarryover, '\t\t'),
      xmlTag('SISYUTU_KJGK', baseline, '\t\t'),
      '\t</KAIKEI_CHOUBO>',
    ].join('\n')
  );

  // KAIKEI_DANTAI_INFO
  sections.push(buildOrgXmlSection(org));

  // KAIKEI_IN01（個人の負担する党費・会費）
  {
    const lines = [
      '\t<KAIKEI_IN01>',
      '\t\t<SHEET>',
      xmlTag('KOJIN_FUTAN_SU', inMembership.length > 0 ? inMembership.length : '', '\t\t\t'),
      xmlTag('KINGAKU_GK', sumAmounts(inMembership), '\t\t\t'),
    ];
    inMembership.forEach((tx, idx) => {
      lines.push('\t\t\t<ROW>');
      lines.push(xmlTag('ICHIREN_NO', idx + 1, '\t\t\t\t'));
      lines.push(xmlTag('TEKIYOU', tx.purpose || tx.counterparty_name || '党費・会費', '\t\t\t\t'));
      lines.push(xmlTag('KINGAKU', Number(tx.amount) || 0, '\t\t\t\t'));
      lines.push(xmlTag('DT', toSoumuWarekiDate(tx.tx_date), '\t\t\t\t'));
      lines.push(xmlTag('BIKOU', tx.memo || '', '\t\t\t\t'));
      lines.push(xmlTag('INSU', 1, '\t\t\t\t'));
      lines.push('\t\t\t</ROW>');
    });
    lines.push('\t\t</SHEET>');
    lines.push('\t</KAIKEI_IN01>');
    sections.push(lines.join('\n'));
  }

  // KAIKEI_IN02_1_1（寄附）
  sections.push(
    [
      '\t<KAIKEI_IN02_1_1>',
      '\t\t<SHEET>',
      xmlTag('KINGAKU_GK', sumAmounts(inDonationAll), '\t\t\t'),
      buildDonationKubunXml(1, inDonationInd),
      buildDonationKubunXml(2, inDonationCorp),
      buildDonationKubunXml(3, inDonationGroup),
      '\t\t</SHEET>',
      '\t</KAIKEI_IN02_1_1>',
    ].join('\n')
  );

  // KAIKEI_IN02_1_2（寄附のあっせん：空シート）
  sections.push(
    [
      '\t<KAIKEI_IN02_1_2>',
      '\t\t<SHEET>',
      xmlTag('KINGAKU_GK', 0, '\t\t\t'),
      '\t\t\t<KUBUN1>',
      xmlTag('KUBUN_SKEI_GK', 0, '\t\t\t\t'),
      '\t\t\t</KUBUN1>',
      '\t\t\t<KUBUN2>',
      xmlTag('KUBUN_SKEI_GK', 0, '\t\t\t\t'),
      '\t\t\t</KUBUN2>',
      '\t\t\t<KUBUN3>',
      xmlTag('KUBUN_SKEI_GK', 0, '\t\t\t\t'),
      '\t\t\t</KUBUN3>',
      '\t\t</SHEET>',
      '\t</KAIKEI_IN02_1_2>',
    ].join('\n')
  );

  // KAIKEI_IN02_2（政党匿名寄附：空シート）
  sections.push(
    [
      '\t<KAIKEI_IN02_2>',
      '\t\t<SHEET>',
      xmlTag('KINGAKU_GK', 0, '\t\t\t'),
      '\t\t</SHEET>',
      '\t</KAIKEI_IN02_2>',
    ].join('\n')
  );

  // KAIKEI_IN03_1（機関紙誌の発行その他の事業収入）
  {
    const bizSum = sumAmounts(inBusiness);
    const lines = [
      '\t<KAIKEI_IN03_1>',
      '\t\t<SHEET>',
      xmlTag('SONOTA_JIGYO_GK', bizSum, '\t\t\t'),
      xmlTag('HAKKOU_JIGYO_SKEI_GK', bizSum, '\t\t\t'),
      '\t\t\t<GROUP>',
      xmlTag('GIGYOU_SYURUI', inBusiness.length > 0 ? '機関紙誌・その他の事業収入' : '', '\t\t\t\t'),
      xmlTag('GROUP_SKEI', bizSum, '\t\t\t\t'),
    ];
    inBusiness.forEach((tx, idx) => {
      lines.push('\t\t\t\t<ROW>');
      lines.push(xmlTag('ICHIREN_NO', idx + 1, '\t\t\t\t\t'));
      lines.push(xmlTag('TEKIYOU', tx.purpose || tx.counterparty_name || '事業収入', '\t\t\t\t\t'));
      lines.push(xmlTag('KINGAKU', Number(tx.amount) || 0, '\t\t\t\t\t'));
      lines.push(xmlTag('DT', toSoumuWarekiDate(tx.tx_date), '\t\t\t\t\t'));
      lines.push(xmlTag('BIKOU', tx.counterparty_name || '', '\t\t\t\t\t'));
      lines.push(xmlTag('MEMO', tx.memo || '', '\t\t\t\t\t'));
      lines.push('\t\t\t\t</ROW>');
    });
    lines.push('\t\t\t</GROUP>');
    lines.push('\t\t</SHEET>');
    lines.push('\t</KAIKEI_IN03_1>');
    sections.push(lines.join('\n'));
  }

  // KAIKEI_IN03_2_1（政治資金パーティー対価）
  {
    const lines = [
      '\t<KAIKEI_IN03_2_1>',
      '\t\t<SHEET>',
      xmlTag('KAISAI_SKEI_GK', sumAmounts(inParty), '\t\t\t'),
    ];
    inParty.forEach((tx, idx) => {
      lines.push('\t\t\t<ROW>');
      lines.push(xmlTag('ICHIREN_NO', idx + 1, '\t\t\t\t'));
      lines.push(xmlTag('TEKIYOU', tx.purpose || '政治資金パーティー対価', '\t\t\t\t'));
      lines.push(xmlTag('KINGAKU', Number(tx.amount) || 0, '\t\t\t\t'));
      lines.push(xmlTag('DT', toSoumuWarekiDate(tx.tx_date), '\t\t\t\t'));
      lines.push(xmlTag('KAISAI_BASYO', tx.counterparty_address || '', '\t\t\t\t'));
      lines.push(xmlTag('BIKOU', tx.counterparty_name || '', '\t\t\t\t'));
      lines.push(xmlTag('SHIHARAI_SU', '', '\t\t\t\t'));
      lines.push(xmlTag('SHIHARAI_SU_ZENNEN', '', '\t\t\t\t'));
      lines.push(xmlTag('ZENNEN_KINGAKU', '', '\t\t\t\t'));
      lines.push(xmlTag('TOKUTEI_PATYI', '0', '\t\t\t\t'));
      lines.push(xmlTag('MEMO', [tx.counterparty_occupation, tx.memo].filter(Boolean).join(' / '), '\t\t\t\t'));
      lines.push(xmlTag('PATYI_NO', `P${idx + 1}`, '\t\t\t\t'));
      lines.push(xmlTag('PATYI_ASSEN_NO', '', '\t\t\t\t'));
      lines.push('\t\t\t</ROW>');
    });
    lines.push('\t\t</SHEET>');
    lines.push('\t</KAIKEI_IN03_2_1>');
    sections.push(lines.join('\n'));
  }

  // KAIKEI_IN03_2_2（パーティー内訳：空シート）
  sections.push(
    [
      '\t<KAIKEI_IN03_2_2>',
      '\t\t<SHEET>',
      xmlTag('PATYI_NM', '', '\t\t\t'),
      xmlTag('PATYI_GK', 0, '\t\t\t'),
      xmlTag('PATYI_NO', '', '\t\t\t'),
      '\t\t\t<KUBUN1>',
      xmlTag('KUBUN_SKEI_GK', 0, '\t\t\t\t'),
      '\t\t\t</KUBUN1>',
      '\t\t\t<KUBUN2>',
      xmlTag('KUBUN_SKEI_GK', 0, '\t\t\t\t'),
      '\t\t\t</KUBUN2>',
      '\t\t\t<KUBUN3>',
      xmlTag('KUBUN_SKEI_GK', 0, '\t\t\t\t'),
      '\t\t\t</KUBUN3>',
      '\t\t</SHEET>',
      '\t</KAIKEI_IN03_2_2>',
    ].join('\n')
  );

  // KAIKEI_IN03_2_3（パーティーあっせん：空シート）
  sections.push(
    [
      '\t<KAIKEI_IN03_2_3>',
      '\t\t<SHEET>',
      xmlTag('PATYI_NM', '', '\t\t\t'),
      xmlTag('PATYI_GK', 0, '\t\t\t'),
      xmlTag('PATYI_NO', '', '\t\t\t'),
      xmlTag('PATYI_ASSEN_NO', '', '\t\t\t'),
      '\t\t\t<KUBUN1>',
      xmlTag('KUBUN_SKEI_GK', 0, '\t\t\t\t'),
      '\t\t\t</KUBUN1>',
      '\t\t\t<KUBUN2>',
      xmlTag('KUBUN_SKEI_GK', 0, '\t\t\t\t'),
      '\t\t\t</KUBUN2>',
      '\t\t\t<KUBUN3>',
      xmlTag('KUBUN_SKEI_GK', 0, '\t\t\t\t'),
      '\t\t\t</KUBUN3>',
      '\t\t</SHEET>',
      '\t</KAIKEI_IN03_2_3>',
    ].join('\n')
  );

  // KAIKEI_IN03_3（その他の事業：空シート）
  sections.push(
    [
      '\t<KAIKEI_IN03_3>',
      '\t\t<SHEET>',
      xmlTag('KINGAKU_SKEI_GK', 0, '\t\t\t'),
      '\t\t\t<GROUP>',
      xmlTag('GIGYOU_SYURUI', '', '\t\t\t\t'),
      xmlTag('GROUP_SKEI', 0, '\t\t\t\t'),
      '\t\t\t</GROUP>',
      '\t\t</SHEET>',
      '\t</KAIKEI_IN03_3>',
    ].join('\n')
  );

  // KAIKEI_IN04（借入金）
  {
    const lines = [
      '\t<KAIKEI_IN04>',
      '\t\t<SHEET>',
      xmlTag('KINGAKU_GK', sumAmounts(inLoan), '\t\t\t'),
    ];
    inLoan.forEach((tx, idx) => {
      lines.push('\t\t\t<ROW>');
      lines.push(xmlTag('ICHIREN_NO', idx + 1, '\t\t\t\t'));
      lines.push(xmlTag('TEKIYOU', tx.counterparty_name || tx.purpose || '借入金', '\t\t\t\t'));
      lines.push(xmlTag('KINGAKU', Number(tx.amount) || 0, '\t\t\t\t'));
      lines.push(xmlTag('DT', toSoumuWarekiDate(tx.tx_date), '\t\t\t\t'));
      lines.push(xmlTag('BIKOU', tx.purpose || '', '\t\t\t\t'));
      lines.push(xmlTag('MEMO', tx.memo || '', '\t\t\t\t'));
      lines.push('\t\t\t</ROW>');
    });
    lines.push('\t\t</SHEET>');
    lines.push('\t</KAIKEI_IN04>');
    sections.push(lines.join('\n'));
  }

  // KAIKEI_IN05（本部又は支部から供与された交付金に係る収入：空シート）
  sections.push(
    [
      '\t<KAIKEI_IN05>',
      '\t\t<SHEET>',
      xmlTag('KINGAKU_GK', 0, '\t\t\t'),
      xmlTag('KINGAKU_GK_KOUFU', 0, '\t\t\t'),
      '\t\t</SHEET>',
      '\t</KAIKEI_IN05>',
    ].join('\n')
  );

  // KAIKEI_IN06（その他の収入）
  {
    const lines = [
      '\t<KAIKEI_IN06>',
      '\t\t<SHEET>',
      xmlTag('KINGAKU_GK', sumAmounts(inOther), '\t\t\t'),
      xmlTag('KINGAKU_GK_KOUFU', 0, '\t\t\t'),
    ];
    inOther.forEach((tx, idx) => {
      lines.push('\t\t\t<ROW>');
      lines.push(xmlTag('ICHIREN_NO', idx + 1, '\t\t\t\t'));
      lines.push(xmlTag('TEKIYOU', tx.purpose || tx.counterparty_name || 'その他の収入', '\t\t\t\t'));
      lines.push(xmlTag('KINGAKU', Number(tx.amount) || 0, '\t\t\t\t'));
      lines.push(xmlTag('KINGAKU_KOUFU', '', '\t\t\t\t'));
      lines.push(xmlTag('DT', toSoumuWarekiDate(tx.tx_date), '\t\t\t\t'));
      lines.push(xmlTag('BIKOU', tx.counterparty_name || '', '\t\t\t\t'));
      lines.push(xmlTag('SEQ_NO', '', '\t\t\t\t'));
      lines.push(xmlTag('MEMO', tx.memo || '', '\t\t\t\t'));
      lines.push(xmlTag('ROWKBN', '0', '\t\t\t\t'));
      lines.push('\t\t\t</ROW>');
    });
    lines.push('\t\t</SHEET>');
    lines.push('\t</KAIKEI_IN06>');
    sections.push(lines.join('\n'));
  }

  // KAIKEI_OUT01_1 〜 KAIKEI_OUT02_6（支出13費目・完全1対1）
  EXPENSE_SECTION_MAP.forEach((sec) => {
    let extraHeaderTags = [];
    if (sec.tag === 'KAIKEI_OUT01_1') {
      extraHeaderTags = [
        ['KEIHI_SOUKEI_GK', ordinaryTotal],
        ['KEIHI_SOUKEI_GK_KOUFU', 0],
        ['KEIHI_SOUKEI_GK_KIKIN', 0],
      ];
    } else if (sec.tag === 'KAIKEI_OUT02_1') {
      extraHeaderTags = [
        ['KATUDOU_SOUKEI_GK', politicalTotal],
        ['KATUDOU_SOUKEI_GK_KOUFU', 0],
        ['KATUDOU_SOUKEI_GK_KIKIN', 0],
      ];
    } else if (sec.tag === 'KAIKEI_OUT02_3_1') {
      extraHeaderTags = [
        ['SONOTA_JIGYO_GK', bizTotal],
        ['SONOTA_JIGYO_GK_KOUFU', 0],
        ['SONOTA_JIGYO_GK_KIKIN', 0],
      ];
    }
    sections.push(
      buildExpenseSectionXml({
        tag: sec.tag,
        himoku: sec.himoku,
        rows: expenseByTag[sec.tag],
        extraHeaderTags,
      })
    );
  });

  // 残余5セクション（公式空シート）
  sections.push('\t<KAIKEI_UNYOU01>\n\t\t<SHEET></SHEET>\n\t</KAIKEI_UNYOU01>');
  sections.push(
    [
      '\t<KAIKEI_SYUUSHI07_18>',
      '\t\t<SHEET>',
      ...Array.from({ length: 12 }, (_, i) => `\t\t\t<KUBUN${i + 1}></KUBUN${i + 1}>`),
      '\t\t</SHEET>',
      '\t</KAIKEI_SYUUSHI07_18>',
    ].join('\n')
  );
  sections.push(
    [
      '\t<KAIKEI_SYUUSHI07_19>',
      '\t\t<SHEET>',
      ...Array.from({ length: 12 }, (_, i) => `\t\t\t<KUBUN${i + 1}></KUBUN${i + 1}>`),
      '\t\t</SHEET>',
      '\t</KAIKEI_SYUUSHI07_19>',
    ].join('\n')
  );
  sections.push('\t<KAIKEI_SEITO_KIKIN>\n\t\t<SHEET></SHEET>\n\t</KAIKEI_SEITO_KIKIN>');
  sections.push('\t<KAIKEI_KOSYOKU>\n\t\t<SHEET></SHEET>\n\t</KAIKEI_KOSYOKU>');

  sections.push('</BOOK>');

  return sections.join('\r\n').replace(/\r\n/g, '\n').replace(/\n/g, '\r\n') + '\r\n';
}

function safeOrgFilename(orgName) {
  return String(orgName || 'polireport')
    .replace(/[\\/:*?"<>|\s]+/g, '_')
    .slice(0, 40);
}

/**
 * ブラウザで総務省公式ソフト取込用 XML（Shift_JIS・CRLF）をダウンロードする
 * encoding-japanese はクリック時のみ動的 import する（LP初期バンドル影響ゼロ）
 */
export async function exportSoumuKaikeiXml({ org, fiscalYear, transactions = [] }) {
  const xmlString = buildSoumuKaikeiXmlString({ org, fiscalYear, transactions });
  const encodingMod = await import('encoding-japanese');
  const Encoding = encodingMod.default || encodingMod;

  const unicodeArray = Encoding.stringToCode(xmlString);
  const sjisArray = Encoding.convert(unicodeArray, {
    to: 'SJIS',
    from: 'UNICODE',
    fallback: 'ignore',
  });
  const uint8 = new Uint8Array(sjisArray);

  const blob = new Blob([uint8], { type: 'application/xml;charset=Shift_JIS' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `soumu_kaikei_${safeOrgFilename(org?.name)}_${fiscalYear}.xml`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
