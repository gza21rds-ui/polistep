import {
  evaluateTransactionAlerts,
  getCategoryMeta,
  getOrgTypeMeta,
  isReceiptDetailRequired,
} from '../data/moneyMasterData';

const MAX_UPLOAD_BYTES = 3 * 1024 * 1024; // 3MB

export function formatYen(amount) {
  const num = Number(amount || 0);
  if (!Number.isFinite(num)) return '0円';
  return `${Math.round(num).toLocaleString('ja-JP')}円`;
}

export function formatDateJp(dateStr) {
  if (!dateStr) return '-';
  const parts = String(dateStr).split('-');
  if (parts.length !== 3) return dateStr;
  return `${parts[0]}/${parts[1]}/${parts[2]}`;
}

/**
 * YYYY-MM-DD を和暦表記（例: R8/12/26）へ変換（総務省様式・選管提出向け）
 */
export function toWarekiDate(dateStr) {
  if (!dateStr) return '';
  const m = String(dateStr).match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return String(dateStr);
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  const ymd = y * 10000 + mo * 100 + d;

  if (ymd >= 20190501) {
    return `R${y - 2018}/${mo}/${d}`;
  }
  if (ymd >= 19890108) {
    return `H${y - 1988}/${mo}/${d}`;
  }
  if (ymd >= 19261225) {
    return `S${y - 1925}/${mo}/${d}`;
  }
  return `${y}/${mo}/${d}`;
}

/**
 * 対象年度の収支報告書提出期限（翌年3月31日）と残日数を算出
 * （※国会議員関係政治団体は5月31日の場合あり）
 */
export function getSubmissionDeadlineInfo(fiscalYear, orgType = 'fund_management') {
  const submitYear = Number(fiscalYear || 2026) + 1;
  const isDiet = orgType === 'diet_related';
  const month = isDiet ? 5 : 3;
  const day = 31;
  const deadline = new Date(submitYear, month - 1, day, 23, 59, 59);
  const today = new Date();
  const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const diffMs = deadline.getTime() - todayStart.getTime();
  const daysLeft = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  return {
    submitYear,
    month,
    day,
    label: `${submitYear}年${month}月${day}日`,
    daysLeft,
    isDietNote: isDiet ? '国会議員関係政治団体の法定提出期限' : '地方議員・一般政治団体の法定提出期限',
  };
}

export function getTodayIso() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * 領収書画像をクライアント側でリサイズ・JPEG圧縮する
 * 長辺1280px・品質0.8（3MBを超える場合は段階的に品質を下げる）
 */
export async function compressReceiptImage(file, maxEdge = 1280, quality = 0.8) {
  if (!file) {
    throw new Error('画像ファイルが選択されていません。');
  }
  if (!file.type.startsWith('image/')) {
    throw new Error('画像ファイル（JPEG / PNG / WebP など）を選択してください。');
  }

  const dataUrl = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('画像の読み込みに失敗しました。'));
    reader.readAsDataURL(file);
  });

  const img = await new Promise((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('画像のデコードに失敗しました。別の画像でお試しください。'));
    el.src = dataUrl;
  });

  const ratio = Math.min(1, maxEdge / Math.max(img.width || 1, img.height || 1));
  const targetW = Math.max(1, Math.round(img.width * ratio));
  const targetH = Math.max(1, Math.round(img.height * ratio));

  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('画像圧縮コンテキストを初期化できませんでした。');
  }
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, targetW, targetH);
  ctx.drawImage(img, 0, 0, targetW, targetH);

  let currentQuality = quality;
  let blob = null;
  for (let i = 0; i < 4; i++) {
    blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', currentQuality));
    if (blob && blob.size <= MAX_UPLOAD_BYTES) break;
    currentQuality = Math.max(0.45, currentQuality - 0.12);
  }

  if (!blob) {
    throw new Error('画像のJPEG変換に失敗しました。');
  }
  if (blob.size > MAX_UPLOAD_BYTES) {
    throw new Error('画像サイズが大きすぎます（3MB以下にしてください）。');
  }

  const base64 = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      const commaIdx = result.indexOf(',');
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = () => reject(new Error('画像のエンコードに失敗しました。'));
    reader.readAsDataURL(blob);
  });

  return {
    blob,
    base64,
    mimeType: 'image/jpeg',
    width: targetW,
    height: targetH,
    sizeBytes: blob.size,
    previewUrl: URL.createObjectURL(blob),
  };
}

function escapeCsvCell(value) {
  const str = String(value ?? '');
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * 収支一覧を BOM 付き UTF-8 CSV としてダウンロード（Excel 文字化け防止）
 */
export function exportTransactionsToCsv({ org, fiscalYear, transactions = [] }) {
  const orgMeta = getOrgTypeMeta(org?.org_type);
  const header = [
    '区分',
    '日付',
    '費目区分',
    '費目',
    '金額（円）',
    '支出の目的／内容',
    '相手先名称',
    '相手先住所',
    '相手先職業（個人寄附等）',
    '明細・領収書写し要否',
    '領収書画像添付',
    'AI仕分け',
    'アラート・確認事項',
    'メモ',
  ];

  const sorted = [...transactions].sort((a, b) => {
    const dateDiff = String(a.tx_date || '').localeCompare(String(b.tx_date || ''));
    if (dateDiff !== 0) return dateDiff;
    return String(a.created_at || '').localeCompare(String(b.created_at || ''));
  });

  const rows = sorted.map((tx) => {
    const cat = getCategoryMeta(tx.tx_type, tx.category_code);
    const detailRequired = isReceiptDetailRequired(tx, org?.org_type);
    const alerts = evaluateTransactionAlerts(tx, org?.org_type, transactions);
    return [
      tx.tx_type === 'income' ? '収入' : '支出',
      tx.tx_date || '',
      cat.group || '',
      cat.label || '',
      Number(tx.amount || 0),
      tx.purpose || '',
      tx.counterparty_name || '',
      tx.counterparty_address || '',
      tx.counterparty_occupation || '',
      tx.tx_type === 'expense' ? (detailRequired ? '明細・写し要' : '総額記載のみ') : '-',
      tx.receipt_path ? 'あり' : 'なし',
      tx.ai_classified ? 'AI' : '手動',
      alerts.map((a) => a.message).join(' / '),
      tx.memo || '',
    ];
  });

  const summaryRows = [
    ['団体名', org?.name || '', '団体区分', orgMeta.label, '対象年度', `${fiscalYear}年`],
    header,
    ...rows,
  ];

  const csvBody = summaryRows.map((row) => row.map(escapeCsvCell).join(',')).join('\r\n');
  const bom = '\uFEFF';
  const blob = new Blob([bom + csvBody], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const safeName = String(org?.name || 'polireport')
    .replace(/[\\/:*?"<>|\s]+/g, '_')
    .slice(0, 40);
  const a = document.createElement('a');
  a.href = url;
  a.download = `polireport_${safeName}_${fiscalYear}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function downloadUtf8BomCsv(filename, rows) {
  const csvBody = rows.map((row) => row.map(escapeCsvCell).join(',')).join('\r\n');
  const bom = '\uFEFF';
  const blob = new Blob([bom + csvBody], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function safeOrgFilename(orgName) {
  return String(orgName || 'polireport')
    .replace(/[\\/:*?"<>|\s]+/g, '_')
    .slice(0, 40);
}

/**
 * 総務省「会計帳簿・収支報告書等作成ソフト」／様式第7号（その14・15）転記用 支出明細 CSV
 */
export function exportSoumuExpenseCsv({ org, fiscalYear, transactions = [] }) {
  const orgMeta = getOrgTypeMeta(org?.org_type);
  const expenses = transactions
    .filter((t) => t.tx_type === 'expense')
    .sort((a, b) => {
      const catDiff = String(a.category_code || '').localeCompare(String(b.category_code || ''));
      if (catDiff !== 0) return catDiff;
      return String(a.tx_date || '').localeCompare(String(b.tx_date || ''));
    });

  const header = [
    '整理番号',
    '大区分（経常/政治活動）',
    '法定費目（様式第7号）',
    '支出の目的',
    '金額（円）',
    '年月日（和暦）',
    '年月日（西暦）',
    '支出を受けた者の氏名・名称',
    '所在地（住所）',
    '明細記載・領収書写し要否',
    '領収書画像添付',
    '備考・チェック結果',
  ];

  const dataRows = expenses.map((tx, idx) => {
    const cat = getCategoryMeta('expense', tx.category_code);
    const detailRequired = isReceiptDetailRequired(tx, org?.org_type);
    const alerts = evaluateTransactionAlerts(tx, org?.org_type, transactions);
    return [
      idx + 1,
      cat.group || '',
      cat.label || '',
      tx.purpose || cat.label || '',
      Number(tx.amount || 0),
      toWarekiDate(tx.tx_date),
      tx.tx_date || '',
      tx.counterparty_name || '',
      tx.counterparty_address || '',
      detailRequired ? '明細記載・写し添付要' : '総額記載のみ',
      tx.receipt_path ? 'あり' : 'なし',
      [tx.memo || '', ...alerts.map((a) => `【要確認】${a.message}`)].filter(Boolean).join(' / '),
    ];
  });

  const metaRows = [
    ['様式', '総務省 政治資金収支報告書（様式第7号 その14・15 支出簿転記用）'],
    ['団体名', org?.name || '', '団体区分', orgMeta.label, '対象年度', `${fiscalYear}年分`],
    header,
    ...dataRows,
  ];

  downloadUtf8BomCsv(`soumu_expense_${safeOrgFilename(org?.name)}_${fiscalYear}.csv`, metaRows);
}

/**
 * 総務省「会計帳簿・収支報告書等作成ソフト」／様式第7号（その2〜12）転記用 収入明細 CSV
 */
export function exportSoumuIncomeCsv({ org, fiscalYear, transactions = [] }) {
  const orgMeta = getOrgTypeMeta(org?.org_type);
  const incomes = transactions
    .filter((t) => t.tx_type === 'income')
    .sort((a, b) => {
      const catDiff = String(a.category_code || '').localeCompare(String(b.category_code || ''));
      if (catDiff !== 0) return catDiff;
      return String(a.tx_date || '').localeCompare(String(b.tx_date || ''));
    });

  const header = [
    '整理番号',
    '収入区分（様式第7号）',
    '内容・摘要',
    '金額（円）',
    '年月日（和暦）',
    '年月日（西暦）',
    '寄附者・支払者の氏名',
    '住所',
    '職業（個人寄附等）',
    '公開対象・注意事項',
    '備考',
  ];

  const dataRows = incomes.map((tx, idx) => {
    const cat = getCategoryMeta('income', tx.category_code);
    const alerts = evaluateTransactionAlerts(tx, org?.org_type, transactions);
    return [
      idx + 1,
      cat.label || '',
      tx.purpose || '',
      Number(tx.amount || 0),
      toWarekiDate(tx.tx_date),
      tx.tx_date || '',
      tx.counterparty_name || '',
      tx.counterparty_address || '',
      tx.counterparty_occupation || '',
      alerts.map((a) => a.message).join(' / ') || '問題なし',
      tx.memo || '',
    ];
  });

  const metaRows = [
    ['様式', '総務省 政治資金収支報告書（様式第7号 その2〜12 収入簿転記用）'],
    ['団体名', org?.name || '', '団体区分', orgMeta.label, '対象年度', `${fiscalYear}年分`],
    header,
    ...dataRows,
  ];

  downloadUtf8BomCsv(`soumu_income_${safeOrgFilename(org?.name)}_${fiscalYear}.csv`, metaRows);
}

/**
 * 法定3年保存・会計責任者共有用 JSON バックアップをダウンロード
 */
export function exportBackupJson({ org, fiscalYear, transactions = [] }) {
  const orgMeta = getOrgTypeMeta(org?.org_type);
  const payload = {
    exported_at: new Date().toISOString(),
    app: 'PoliReport',
    fiscal_year: Number(fiscalYear),
    organization: {
      name: org?.name || '',
      org_type: org?.org_type || 'fund_management',
      org_type_label: orgMeta.label,
      carryover_amount: Number(org?.carryover_amount || 0),
    },
    transactions_count: transactions.length,
    transactions: transactions.map((tx) => {
      const cat = getCategoryMeta(tx.tx_type, tx.category_code);
      return {
        id: tx.id,
        tx_type: tx.tx_type,
        tx_date: tx.tx_date,
        wareki_date: toWarekiDate(tx.tx_date),
        category_group: cat.group || '',
        category_code: tx.category_code,
        category_label: cat.label || '',
        amount: Number(tx.amount || 0),
        purpose: tx.purpose || '',
        counterparty_name: tx.counterparty_name || '',
        counterparty_address: tx.counterparty_address || '',
        counterparty_occupation: tx.counterparty_occupation || '',
        has_receipt: Boolean(tx.receipt_path),
        receipt_path: tx.receipt_path || null,
        ai_classified: Boolean(tx.ai_classified),
        memo: tx.memo || '',
      };
    }),
  };

  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `polireport_backup_${safeOrgFilename(org?.name)}_${fiscalYear}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
