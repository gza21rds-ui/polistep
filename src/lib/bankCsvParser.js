import { EXPENSE_CATEGORIES } from '../data/moneyMasterData';

/**
 * 銀行CSVインポート用パーサー（Mac / Windows / スマホ全対応）
 * - 文字コード自動判別（UTF-8 / Shift_JIS / UTF-16 / EUC-JP・BOM除去）
 * - 改行コード吸収（CRLF / LF / CR）
 * - 主要都市銀行・ネット銀行・地銀の列名を自動推定
 * - 半角カナ正規化・法人格検知（企業寄附NG警告）・重複チェック
 */

const HEADER_PATTERNS = {
  date: ['取引日', 'お取引日', '年月日', '取扱日付', '取扱日', '利用日', '決済日', '日付', 'date'],
  income: ['お預かり金額', 'お預り金額', '預入金額', '預かり金額', '入金金額', '入金額', '入金', 'お振込金額', 'deposit', 'credit'],
  expense: ['お引き出し金額', 'お引出し金額', '払出金額', '引出金額', '引き出し金額', '出金金額', '出金額', '出金', 'お支払金額', '支払金額', 'withdrawal', 'debit'],
  amount: ['お取引金額', '取引金額', '入出金金額', '金額', 'amount'],
  desc: ['摘要', 'お取引内容', '取引内容', '入出金先内容', 'お支払先', '振込人', '内容', '明細', '取引先', 'お取扱い内容', 'description'],
  memo: ['メモ', '備考', '摘要2', '摘要２', '補足', 'memo', 'note'],
};

const CORP_PATTERNS = [
  /株式会社|有限会社|合同会社|合資会社|合名会社/,
  /一般社団法人|一般財団法人|公益社団法人|公益財団法人/,
  /特定非営利活動法人|npo法人|医療法人|社会福祉法人|学校法人|宗教法人|協同組合/i,
  /[㈱㈲]/,
  /[（(]\s*(?:株|有|同|合|一社|一財|公社|公財|医|福|学|NPO)\s*[）)]/i,
  /(?:^|[\s\u3000])(?:カ|ユ|ド|シャ|ザイ|イリョウ)\s*[）)]/,
  /[（(]\s*(?:カ|ユ|ド|シャ|ザイ|イリョウ)(?:$|[\s\u3000])/,
  /[（(]\s*(?:カ|ユ|ド)\s*[）)]/,
  /カブシキガイシャ|ユウゲンガイシャ|ゴウドウガイシャ|カブ\)|ユウ\)|ゴウドウ\)/,
];

const EXTRA_EXPENSE_KANA_KEYWORDS = [
  { code: 'utilities', words: ['デンキ', 'ガス', 'スイドウ', 'デンリョク', 'トウユ', 'コウネツ'] },
  { code: 'office', words: ['ヤチン', 'チンリョウ', 'キョウエキヒ', 'デンワ', 'ケイタイ', 'ツウシン', 'プロバイダ', 'インターネット', 'キッテ', 'ユウビン', 'タッキュウ', 'タクハイ', 'docomo', 'au', 'softbank', 'ntt', 'kddi', 'rakuten mobile'] },
  { code: 'supplies', words: ['ガソリン', 'キュウユ', 'ブンボウグ', 'コウニュウ', 'ショウモウヒン', 'アマゾン', 'amazon', 'ヨドバシ', 'アスクル', 'シンブン'] },
  { code: 'business_pr', words: ['インサツ', 'プリント', 'ポスター', 'コウコク', 'ホームページ', 'サーバー', 'ドメイン', 'google ads', 'meta ads', 'facebook ads'] },
  { code: 'business_paper', words: ['キカンシ', 'レポートインサツ', 'カイホウ'] },
  { code: 'personnel', words: ['キュウヨ', 'キュウリョウ', 'テアテ', 'アルバイト', 'シャカイホケン'] },
  { code: 'research', words: ['ショセキ', 'トショ', 'ケンシュウ', 'セミナー', 'コウザ', 'シサツ'] },
  { code: 'other_expense', words: ['テスウリョウ', 'フリコミテスウリョウ', 'リソク', 'リシ', 'ヘンサイ', 'コウザフリカエテスウリョウ'] },
];

const DESC_PREFIX_REGEX = /^(?:口座振替|口振|自動引落|自振|振込|フリコミ|振替|フリカエ|カード|デビット|atm|cd|普通預金|送金|入金|出金)[\s\u3000・:：-]*/i;

/**
 * ArrayBuffer を自動文字コード判別して UTF-8 文字列に変換する
 */
export async function decodeBankCsvBufferWithMeta(arrayBuffer) {
  const bytes = new Uint8Array(arrayBuffer);
  if (bytes.length === 0) return { text: '', encoding: 'UTF-8' };

  // BOM を優先確認
  if (bytes.length >= 3 && bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf) {
    return { text: new TextDecoder('utf-8').decode(bytes.subarray(3)), encoding: 'UTF-8 (BOM)' };
  }
  if (bytes.length >= 2 && bytes[0] === 0xff && bytes[1] === 0xfe) {
    return { text: new TextDecoder('utf-16le').decode(bytes.subarray(2)), encoding: 'UTF-16LE' };
  }
  if (bytes.length >= 2 && bytes[0] === 0xfe && bytes[1] === 0xff) {
    return { text: new TextDecoder('utf-16be').decode(bytes.subarray(2)), encoding: 'UTF-16BE' };
  }

  const EncodingModule = await import('encoding-japanese');
  const Encoding = EncodingModule.default || EncodingModule;

  const detected = Encoding.detect(bytes);
  let targetFrom;
  let label;
  if (detected === 'UTF8' || detected === 'ASCII') {
    targetFrom = 'UTF8';
    label = detected === 'ASCII' ? 'ASCII / UTF-8' : 'UTF-8';
  } else if (detected === 'SJIS') {
    targetFrom = 'SJIS';
    label = 'Shift_JIS';
  } else if (detected === 'EUCJP') {
    targetFrom = 'EUCJP';
    label = 'EUC-JP';
  } else if (detected === 'JIS') {
    targetFrom = 'JIS';
    label = 'JIS';
  } else if (detected === 'UTF16' || detected === 'UTF16BE' || detected === 'UTF16LE') {
    targetFrom = detected;
    label = 'UTF-16';
  } else {
    // 判別不能時は UTF-8 の厳格デコードを試み、失敗したら Shift_JIS へ
    try {
      return { text: new TextDecoder('utf-8', { fatal: true }).decode(bytes), encoding: 'UTF-8' };
    } catch {
      targetFrom = 'SJIS';
      label = 'Shift_JIS';
    }
  }

  const unicodeCodes = Encoding.convert(bytes, {
    to: 'UNICODE',
    from: targetFrom,
  });
  return {
    text: Encoding.codeToString(unicodeCodes).replace(/^\uFEFF/, ''),
    encoding: label,
  };
}

export async function decodeBankCsvBuffer(arrayBuffer) {
  const { text } = await decodeBankCsvBufferWithMeta(arrayBuffer);
  return text;
}

/**
 * 区切り文字（カンマ / タブ）を自動判別する
 */
export function detectDelimiter(rawText) {
  const sampleLines = String(rawText || '')
    .replace(/^\uFEFF/, '')
    .split(/\r\n|\r|\n/)
    .filter((line) => line.trim() !== '')
    .slice(0, 10);

  let commaCount = 0;
  let tabCount = 0;
  sampleLines.forEach((line) => {
    let inQuotes = false;
    for (let i = 0; i < line.length; i += 1) {
      const ch = line[i];
      if (ch === '"') {
        if (inQuotes && line[i + 1] === '"') {
          i += 1;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (!inQuotes) {
        if (ch === ',') commaCount += 1;
        else if (ch === '\t') tabCount += 1;
      }
    }
  });

  return tabCount > commaCount ? '\t' : ',';
}

/**
 * RFC 4180 準拠の CSV / TSV パーサー（CRLF / LF / CR すべて対応）
 */
export function parseCsvText(rawText, delimiterOverride) {
  const text = String(rawText || '').replace(/^\uFEFF/, '');
  const delimiter = delimiterOverride || detectDelimiter(text);
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];

    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === delimiter) {
      row.push(field.trim());
      field = '';
    } else if (ch === '\r') {
      row.push(field.trim());
      if (row.some((cell) => cell !== '')) rows.push(row);
      row = [];
      field = '';
      if (text[i + 1] === '\n') i += 1;
    } else if (ch === '\n') {
      row.push(field.trim());
      if (row.some((cell) => cell !== '')) rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }

  row.push(field.trim());
  if (row.some((cell) => cell !== '')) rows.push(row);
  return rows;
}

/**
 * 全角・半角・記号を正規化した文字列を返す
 */
export function normalizeBankText(str) {
  return String(str || '')
    .normalize('NFKC')
    .replace(/\u3000/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * 銀行CSVの各種日付表現を YYYY-MM-DD へ正規化する
 */
export function normalizeBankDate(raw) {
  const s = normalizeBankText(raw);
  if (!s) return '';

  // 令和 / 平成 / R / H
  const warekiMatch = s.match(/^(令和|R|平成|H)\s*(元|\d{1,2})\s*[年./-]\s*(\d{1,2})\s*[月./-]\s*(\d{1,2})\s*日?$/i);
  if (warekiMatch) {
    const era = warekiMatch[1].toUpperCase();
    const eraYear = warekiMatch[2] === '元' ? 1 : Number(warekiMatch[2]);
    const baseYear = era === '令和' || era === 'R' ? 2018 : 1988;
    const y = baseYear + eraYear;
    const m = Number(warekiMatch[3]);
    const d = Number(warekiMatch[4]);
    return formatValidIsoDate(y, m, d);
  }

  // YYYYMMDD
  const compactMatch = s.match(/^(\d{4})(\d{2})(\d{2})$/);
  if (compactMatch) {
    return formatValidIsoDate(Number(compactMatch[1]), Number(compactMatch[2]), Number(compactMatch[3]));
  }

  // YYYY/MM/DD, YYYY-M-D, YYYY.MM.DD, YYYY年M月D日
  const isoMatch = s.match(/^(\d{4})\s*[年./-]\s*(\d{1,2})\s*[月./-]\s*(\d{1,2})\s*日?/);
  if (isoMatch) {
    return formatValidIsoDate(Number(isoMatch[1]), Number(isoMatch[2]), Number(isoMatch[3]));
  }

  return '';
}

function formatValidIsoDate(y, m, d) {
  if (!Number.isInteger(y) || y < 1990 || y > 2100) return '';
  if (!Number.isInteger(m) || m < 1 || m > 12) return '';
  if (!Number.isInteger(d) || d < 1 || d > 31) return '';
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) return '';
  return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

/**
 * 銀行CSVの金額文字列を数値（符号付き）へ変換
 */
export function parseBankAmount(raw) {
  const s = normalizeBankText(raw);
  if (!s) return 0;
  const isNegative = /^-|▲|△|−|\(.*\)$/.test(s);
  const cleaned = s.replace(/[^0-9.]/g, '');
  if (!cleaned) return 0;
  const num = Math.round(Number(cleaned));
  if (!Number.isFinite(num) || num === 0) return 0;
  return isNegative ? -Math.abs(num) : num;
}

function scoreHeaderCell(cellText, keywords) {
  const norm = normalizeBankText(cellText).toLowerCase();
  if (!norm) return 0;
  for (let i = 0; i < keywords.length; i += 1) {
    const kw = keywords[i].toLowerCase();
    if (norm === kw) return 100 - i;
    if (norm.includes(kw)) return 60 - i;
  }
  return 0;
}

/**
 * ヘッダー行から列マッピングを自動推定
 */
export function detectColumnMapping(headers = []) {
  const mapping = {
    dateCol: -1,
    incomeCol: -1,
    expenseCol: -1,
    amountCol: -1,
    descCol: -1,
    memoCol: -1,
  };

  const bestScore = {
    dateCol: 0,
    incomeCol: 0,
    expenseCol: 0,
    amountCol: 0,
    descCol: 0,
    memoCol: 0,
  };

  headers.forEach((cell, idx) => {
    const dateS = scoreHeaderCell(cell, HEADER_PATTERNS.date);
    if (dateS > bestScore.dateCol) {
      bestScore.dateCol = dateS;
      mapping.dateCol = idx;
    }

    const incS = scoreHeaderCell(cell, HEADER_PATTERNS.income);
    if (incS > bestScore.incomeCol) {
      bestScore.incomeCol = incS;
      mapping.incomeCol = idx;
    }

    const expS = scoreHeaderCell(cell, HEADER_PATTERNS.expense);
    if (expS > bestScore.expenseCol) {
      bestScore.expenseCol = expS;
      mapping.expenseCol = idx;
    }

    // 残高列は金額列の誤候補から除外
    const normCell = normalizeBankText(cell).toLowerCase();
    if (!normCell.includes('残高') && !normCell.includes('balance')) {
      const amtS = scoreHeaderCell(cell, HEADER_PATTERNS.amount);
      if (amtS > bestScore.amountCol) {
        bestScore.amountCol = amtS;
        mapping.amountCol = idx;
      }
    }

    const descS = scoreHeaderCell(cell, HEADER_PATTERNS.desc);
    if (descS > bestScore.descCol) {
      bestScore.descCol = descS;
      mapping.descCol = idx;
    }

    const memoS = scoreHeaderCell(cell, HEADER_PATTERNS.memo);
    if (memoS > bestScore.memoCol) {
      bestScore.memoCol = memoS;
      mapping.memoCol = idx;
    }
  });

  // 入金/出金列が確定していれば、誤って同じ列をamountColにしない
  if (mapping.incomeCol >= 0 || mapping.expenseCol >= 0) {
    if (mapping.amountCol === mapping.incomeCol || mapping.amountCol === mapping.expenseCol) {
      mapping.amountCol = -1;
    }
  }
  if (mapping.memoCol === mapping.descCol) {
    mapping.memoCol = -1;
  }

  return mapping;
}

/**
 * 先頭20行から銀行CSVのヘッダー行を自動検出
 */
export function detectHeaderAndMapping(matrix = []) {
  const maxScan = Math.min(matrix.length, 20);
  let bestIdx = 0;
  let bestTotal = -1;
  let bestMapping = detectColumnMapping(matrix[0] || []);

  for (let i = 0; i < maxScan; i += 1) {
    const row = matrix[i];
    if (!row || row.length < 2) continue;
    const m = detectColumnMapping(row);
    let score = 0;
    if (m.dateCol >= 0) score += 5;
    if (m.incomeCol >= 0) score += 4;
    if (m.expenseCol >= 0) score += 4;
    if (m.amountCol >= 0) score += 2;
    if (m.descCol >= 0) score += 3;
    if (score > bestTotal) {
      bestTotal = score;
      bestIdx = i;
      bestMapping = m;
    }
  }

  return { headerRowIdx: bestIdx, mapping: bestMapping };
}

/**
 * 摘要から法人格っぽさ（企業・法人からの寄附注意）を検出
 */
export function looksLikeCorporation(text) {
  const norm = normalizeBankText(text);
  if (!norm) return false;
  return CORP_PATTERNS.some((re) => re.test(norm));
}

function classifyIncome(descNorm) {
  if (looksLikeCorporation(descNorm)) {
    return { category_code: 'donation_corp_alert', corpWarning: true };
  }
  if (/会費|カイヒ|党費|トウヒ/.test(descNorm)) {
    return { category_code: 'membership_fee', corpWarning: false };
  }
  if (/政党|セイトウ|支部|シブ|交付金|コウフキン|後援会|コウエンカイ|政治団体/.test(descNorm)) {
    return { category_code: 'donation_group', corpWarning: false };
  }
  if (/パーティー|パーティ|励ます会|懇親会/.test(descNorm)) {
    return { category_code: 'party_income', corpWarning: false };
  }
  if (/利息|リソク|利子|リシ|返金|ヘンキン|キャッシュバック|還付|カンプ/.test(descNorm)) {
    return { category_code: 'other_income', corpWarning: false };
  }
  if (/借入|カリイレ|自己資金|貸付|カシツケ/.test(descNorm)) {
    return { category_code: 'loan_self', corpWarning: false };
  }
  if (/購読|コウドク|機関紙|売上|ウリアゲ/.test(descNorm)) {
    return { category_code: 'business_income', corpWarning: false };
  }
  return { category_code: 'donation_individual', corpWarning: false };
}

function classifyExpense(descNorm) {
  const lower = descNorm.toLowerCase();

  for (const item of EXTRA_EXPENSE_KANA_KEYWORDS) {
    if (item.words.some((w) => lower.includes(w.toLowerCase()))) {
      return item.code;
    }
  }

  for (const cat of EXPENSE_CATEGORIES) {
    if (Array.isArray(cat.keywords) && cat.keywords.some((kw) => lower.includes(kw.toLowerCase()))) {
      return cat.code;
    }
  }

  return 'other_expense';
}

function splitCounterpartyAndPurpose(descNorm, txType) {
  if (!descNorm) {
    return {
      counterparty_name: '',
      purpose: txType === 'income' ? '銀行入金' : '口座引落・振込支出',
    };
  }
  const hasPrefix = DESC_PREFIX_REGEX.test(descNorm);
  const stripped = descNorm.replace(DESC_PREFIX_REGEX, '').trim();
  const counterparty = stripped || descNorm;

  let purpose = descNorm;
  if (txType === 'income') {
    if (/振込|フリコミ/.test(descNorm)) {
      purpose = '銀行振込入金';
    } else if (/会費|カイヒ/.test(descNorm)) {
      purpose = '会費入金';
    } else if (/利息|リソク|利子|リシ/.test(descNorm)) {
      purpose = '預金利息';
    } else if (hasPrefix) {
      purpose = '銀行入金';
    }
  } else if (/口座振替|口振|自動引落|自振/.test(descNorm)) {
    purpose = `口座振替（${counterparty}）`;
  } else if (/テスウリョウ|手数料/.test(descNorm)) {
    purpose = '振込手数料';
  }

  return {
    counterparty_name: counterparty,
    purpose,
  };
}

function normalizeForDup(val) {
  return normalizeBankText(val).toLowerCase().replace(/\s+/g, '');
}

function buildDuplicateKeySet(existingTransactions = []) {
  const keys = new Set();
  existingTransactions.forEach((tx) => {
    const base = `${tx.tx_date}|${tx.tx_type}|${Number(tx.amount || 0)}`;
    keys.add(`${base}|${normalizeForDup(tx.counterparty_name)}`);
    keys.add(`${base}|${normalizeForDup(tx.purpose)}`);
  });
  return keys;
}

/**
 * マッピングに基づいてインポート候補行を構築する
 */
export function buildBankImportRows(matrix = [], headerRowIdx = 0, mapping = {}, existingTransactions = []) {
  const dupKeys = buildDuplicateKeySet(existingTransactions);
  const rows = [];

  for (let i = headerRowIdx + 1; i < matrix.length; i += 1) {
    const cols = matrix[i];
    if (!cols || cols.length === 0) continue;

    const rawDate = mapping.dateCol >= 0 ? cols[mapping.dateCol] : '';
    const tx_date = normalizeBankDate(rawDate);
    if (!tx_date) continue;

    let tx_type;
    let amount;

    if (mapping.incomeCol >= 0 || mapping.expenseCol >= 0) {
      const incVal = mapping.incomeCol >= 0 ? Math.abs(parseBankAmount(cols[mapping.incomeCol])) : 0;
      const expVal = mapping.expenseCol >= 0 ? Math.abs(parseBankAmount(cols[mapping.expenseCol])) : 0;
      if (incVal > 0 && expVal === 0) {
        tx_type = 'income';
        amount = incVal;
      } else if (expVal > 0 && incVal === 0) {
        tx_type = 'expense';
        amount = expVal;
      } else if (incVal > 0) {
        tx_type = 'income';
        amount = incVal;
      } else {
        continue;
      }
    } else if (mapping.amountCol >= 0) {
      const rawAmt = parseBankAmount(cols[mapping.amountCol]);
      if (rawAmt === 0) continue;
      tx_type = rawAmt > 0 ? 'income' : 'expense';
      amount = Math.abs(rawAmt);
    } else {
      continue;
    }

    const rawDesc = mapping.descCol >= 0 ? cols[mapping.descCol] : '';
    const rawMemo = mapping.memoCol >= 0 ? cols[mapping.memoCol] : '';
    const descNorm = normalizeBankText(rawDesc);
    const memoNorm = normalizeBankText(rawMemo);

    const { counterparty_name, purpose } = splitCounterpartyAndPurpose(descNorm, tx_type);

    let category_code;
    let corpWarning = false;
    if (tx_type === 'income') {
      const res = classifyIncome(descNorm);
      category_code = res.category_code;
      corpWarning = res.corpWarning;
    } else {
      category_code = classifyExpense(descNorm);
    }

    const dupBase = `${tx_date}|${tx_type}|${amount}`;
    const isDuplicate =
      dupKeys.has(`${dupBase}|${normalizeForDup(counterparty_name)}`) ||
      dupKeys.has(`${dupBase}|${normalizeForDup(purpose)}`);

    rows.push({
      rowId: `bank-${i}-${tx_date}-${amount}`,
      selected: !isDuplicate,
      isDuplicate,
      corpWarning,
      tx_date,
      tx_type,
      amount,
      category_code,
      counterparty_name,
      purpose,
      memo: [descNorm, memoNorm].filter(Boolean).join(' / '),
    });
  }

  return rows;
}

/**
 * ArrayBuffer から一括パースし、UI用の初期状態を返す
 */
export async function parseBankCsvBuffer(arrayBuffer, existingTransactions = []) {
  const { text, encoding } = await decodeBankCsvBufferWithMeta(arrayBuffer);
  const delimiter = detectDelimiter(text);
  const matrix = parseCsvText(text, delimiter);
  if (matrix.length < 2) {
    throw new Error('有効なデータ行が見つかりませんでした。1行目に見出し、2行目以降に明細が入ったCSV（.csv / .txt）か確認してください。');
  }
  const { headerRowIdx, mapping } = detectHeaderAndMapping(matrix);
  const headers = matrix[headerRowIdx] || [];
  const rows = buildBankImportRows(matrix, headerRowIdx, mapping, existingTransactions);
  return {
    matrix,
    headerRowIdx,
    headers,
    mapping,
    rows,
    detectedEncoding: encoding,
    delimiter: delimiter === '\t' ? 'TSV' : 'CSV',
  };
}

/**
 * 銀行CSV取込の見本テンプレート（BOM付きUTF-8・CRLF）をダウンロードする
 * Windows Excel / Mac Numbers のどちらで開いても文字化けしない形式。
 */
export function downloadBankCsvTemplate() {
  const lines = [
    '取引日,入金金額,出金金額,摘要',
    '2026/05/10,30000,,振込 ヤマダ タロウ（個人寄附）',
    '2026/05/15,5000,,後援会 会費',
    '2026/05/20,,8500,口座振替 電気料金',
  ];
  const csvContent = `\uFEFF${lines.join('\r\n')}\r\n`;
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'polireport_bank_template.csv';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
