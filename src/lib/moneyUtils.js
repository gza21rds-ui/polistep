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

  const safeName = String(org?.name || 'polimoney')
    .replace(/[\\/:*?"<>|\s]+/g, '_')
    .slice(0, 40);
  const a = document.createElement('a');
  a.href = url;
  a.download = `polimoney_${safeName}_${fiscalYear}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
