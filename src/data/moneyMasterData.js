/**
 * PoliReport（ポリレポート）法定マスタ・クイック診断・法令アラート・比較/FAQデータ
 * 公開LP・プリレンダスクリプト・ログイン後アプリで共通利用する。
 */

export const MONEY_DISCLAIMER_TEXT =
  '本機能は政治資金収支報告書の記帳・整理を補助するツールであり、税務・法務上の判断を代行するものではありません。最終的な費目区分・添付書類・提出要件は必ず管轄の選挙管理委員会の最新要領をご確認ください。';

export const ORG_TYPES = [
  {
    key: 'fund_management',
    label: '資金管理団体',
    shortLabel: '資金管理団体',
    receiptThreshold: 50000, // 50,000円以上（人件費除く）
    ruleBadge: '1件5万円以上で明細＆領収書写し必須',
    description:
      '候補者・議員本人が指定する代表的な政治団体。人件費を除き、1件50,000円以上の支出は相手先・住所・目的・年月日の明細記載と領収書写しの添付が必要です。',
  },
  {
    key: 'other_group',
    label: 'その他の政治団体（後援会等）',
    shortLabel: 'その他政治団体',
    receiptThreshold: null, // 原則総額記載のみ
    ruleBadge: '原則総額記載のみ（帳簿・領収書3年保存）',
    description:
      '後援会や有志の政治団体など。収支報告書には原則として費目ごとの総額のみ記載しますが、会計帳簿と領収書等は提出後3年間の保存義務があります。',
  },
  {
    key: 'diet_related',
    label: '国会議員関係政治団体',
    shortLabel: '国会議員関係',
    receiptThreshold: 10001, // 10,001円以上（1万円超、人件費除く）
    ruleBadge: '1件1万円超で明細＆領収書写し必須',
    description:
      '国会議員・候補者等に係る政治団体。人件費を除き、1件10,000円を超える（10,001円以上）支出すべてに明細記載と領収書写しの添付が義務付けられます。',
  },
];

export const ORG_TYPE_MAP = Object.fromEntries(ORG_TYPES.map((o) => [o.key, o]));

export function getOrgTypeMeta(orgType) {
  return ORG_TYPE_MAP[orgType] || ORG_TYPES[0];
}

// 支出の部：総務省様式準拠 13費目
export const EXPENSE_CATEGORIES = [
  // I. 経常経費
  {
    code: 'personnel',
    group: '経常経費',
    groupCode: 'ordinary',
    label: '人件費',
    shortLabel: '人件費',
    description: '給料・手当・社会保険料など（※金額にかかわらず総額記載のみ）',
    keywords: ['給料', '給与', '手当', 'バイト', 'アルバイト', '報酬', '社会保険', '賞与', '人件費'],
  },
  {
    code: 'utilities',
    group: '経常経費',
    groupCode: 'ordinary',
    label: '光熱水費',
    shortLabel: '光熱水費',
    description: '事務所の電気代・ガス代・水道代・灯油代',
    keywords: ['電気', 'ガス', '水道', '光熱', '灯油', '電力'],
  },
  {
    code: 'supplies',
    group: '経常経費',
    groupCode: 'ordinary',
    label: '備品・消耗品費',
    shortLabel: '備品・消耗品費',
    description: 'PC・プリンター・文房具・コピー用紙・ガソリン代・新聞雑誌',
    keywords: [
      '文房具',
      'コピー用紙',
      'トナー',
      'インク',
      'ガソリン',
      '給油',
      '軽油',
      'パソコン',
      'pc',
      'プリンター',
      'マウス',
      'ペン',
      'ファイル',
      '新聞',
      '雑誌',
      'クリアファイル',
      '封筒',
      '消耗品',
      '備品',
      '机',
      '椅子',
      '電池',
      'スマホ',
      '充電器',
      'ケーブル',
      'のぼり',
      '旗',
      'たすき',
    ],
  },
  {
    code: 'office',
    group: '経常経費',
    groupCode: 'ordinary',
    label: '事務所費',
    shortLabel: '事務所費',
    description: '家賃・共益費・駐車場代・電話/ネット通信費・切手・郵送料・修繕費',
    keywords: [
      '家賃',
      '賃料',
      '共益費',
      '駐車場',
      'コインパーキング',
      '駐車',
      '電話',
      '携帯',
      '通信',
      'ネット',
      'wi-fi',
      'wifi',
      'インターネット',
      '切手',
      'はがき',
      '郵送',
      '宅配',
      'レターパック',
      '送料',
      '修繕',
      '修理',
      '鍵',
      '清掃',
      '事務所',
      'server',
      'サーバー',
      'ドメイン',
    ],
  },
  // II. 政治活動費
  {
    code: 'organization',
    group: '政治活動費',
    groupCode: 'political',
    label: '組織活動費',
    shortLabel: '組織活動費',
    description: '大会費・行事費・交際費・会議費・打ち合わせ飲食代・交通費・団体年会費',
    keywords: [
      'カフェ',
      'コーヒー',
      '打ち合わせ',
      '打合せ',
      '会議',
      '懇談',
      '茶菓',
      '弁当',
      'お茶',
      '交際費',
      '会費',
      '年会費',
      '総会',
      '大会',
      '交流会',
      '祝電',
      '電車',
      '新幹線',
      'タクシー',
      '高速',
      'etc',
      '交通費',
      '宿泊',
      'ホテル',
      '出張',
      '会場',
      '貸会議室',
      '支援者',
      '後援会',
    ],
  },
  {
    code: 'election',
    group: '政治活動費',
    groupCode: 'political',
    label: '選挙関係費',
    shortLabel: '選挙関係費',
    description: '陣中見舞い・選挙関連活動費（政治団体として支出する選挙関連経費）',
    keywords: ['陣中見舞い', '陣中見舞', '選挙', '立候補', '出陣式', '選挙カー', 'ウグイス', '公営'],
  },
  {
    code: 'business_paper',
    group: '政治活動費',
    groupCode: 'political',
    label: '機関紙誌の発行事業費',
    shortLabel: '機関紙誌発行',
    description: '討議資料・議会報告紙・市政レポート・ニュースレターの印刷・取材・デザイン費',
    keywords: ['議会報告', '市政報告', '討議資料', '機関紙', 'ニュースレター', 'レポート', '広報紙', 'チラシ印刷', 'ビラ印刷', 'ポスティング', '新聞折込'],
  },
  {
    code: 'business_pr',
    group: '政治活動費',
    groupCode: 'political',
    label: '宣伝事業費',
    shortLabel: '宣伝事業費',
    description: '2連ポスター・看板・HP制作費・SNS広告費・チラシ/ポスター全般・動画制作費',
    keywords: [
      'ポスター',
      '2連',
      '二連',
      '看板',
      '広告',
      'sns広告',
      'youtube広告',
      'meta広告',
      'リスティング',
      'hp',
      'ホームページ',
      'ウェブサイト',
      'サイト制作',
      '動画',
      '撮影',
      '写真',
      'チラシ',
      'ビラ',
      'パンフ',
      '名刺',
      '印刷',
      'デザイン',
      '横断幕',
      '街宣',
      'スピーカー',
      'マイク',
      '拡声器',
    ],
  },
  {
    code: 'business_party',
    group: '政治活動費',
    groupCode: 'political',
    label: '政治資金パーティー開催事業費',
    shortLabel: 'パーティー開催費',
    description: '政治資金パーティーの会場費・案内状・飲食費・設営費',
    keywords: ['パーティー', 'パーティ', '励ます会', '政治資金パーティー', '案内状', 'ケータリング'],
  },
  {
    code: 'business_other',
    group: '政治活動費',
    groupCode: 'political',
    label: 'その他の事業費',
    shortLabel: 'その他事業費',
    description: '機関紙誌・宣伝・パーティー以外の政治資金事業に伴う経費',
    keywords: ['セミナー開催', '講演会開催', '物販', '事業費'],
  },
  {
    code: 'research',
    group: '政治活動費',
    groupCode: 'political',
    label: '調査研究費',
    shortLabel: '調査研究費',
    description: '書籍・資料購入・研修会参加費・視察費・アンケート/調査委託費',
    keywords: ['書籍', '本', '図書', '研修', '勉強会', 'セミナー', '講座', '視察', '調査', 'アンケート', '統計', '白書', '資料代', '参加費', '学会'],
  },
  {
    code: 'donation_grant',
    group: '政治活動費',
    groupCode: 'political',
    label: '寄附・交付金',
    shortLabel: '寄附・交付金',
    description: '他の政治団体・政党支部等への寄附や交付金',
    keywords: ['寄附', '寄付', '交付金', '政党', '支部', 'カンパ'],
  },
  {
    code: 'other_expense',
    group: '政治活動費',
    groupCode: 'political',
    label: 'その他の経費',
    shortLabel: 'その他の経費',
    description: '上記いずれにも当てはまらない経費（借入金返済・振込手数料等）',
    keywords: ['手数料', '振込手数料', '利子', '利息', '返済', 'その他'],
  },
];

// 収入の部：8費目
export const INCOME_CATEGORIES = [
  {
    code: 'membership_fee',
    group: '収入',
    groupCode: 'income',
    label: '個人の負担する党費・会費',
    shortLabel: '党費・会費',
    description: '後援会会員等から徴収する会費・党費',
  },
  {
    code: 'donation_individual',
    group: '収入',
    groupCode: 'income',
    label: '個人からの寄附',
    shortLabel: '個人寄附',
    description: '※年間5万円超で氏名・住所・職業の記載必須／同一人物上限 年150万円',
  },
  {
    code: 'donation_group',
    group: '収入',
    groupCode: 'income',
    label: '政治団体からの寄附',
    shortLabel: '政治団体寄附',
    description: '政党・他政治団体からの寄附や交付金',
  },
  {
    code: 'donation_corp_alert',
    group: '収入',
    groupCode: 'income',
    label: '企業・法人からの寄附（原則禁止）',
    shortLabel: '企業寄附⚠️',
    description: '※資金管理団体・個人政治団体は原則禁止（赤アラート対象）',
  },
  {
    code: 'party_income',
    group: '収入',
    groupCode: 'income',
    label: '政治資金パーティー対価',
    shortLabel: 'パーティー対価',
    description: '※1回1人5万円超の購入で氏名等の公開対象（警告表示）',
  },
  {
    code: 'business_income',
    group: '収入',
    groupCode: 'income',
    label: '機関紙誌・その他の事業収入',
    shortLabel: '事業収入',
    description: '機関紙誌の購読料やその他事業の売上収入',
  },
  {
    code: 'loan_self',
    group: '収入',
    groupCode: 'income',
    label: '借入金・自己資金（本人寄附/貸付）',
    shortLabel: '借入金・自己資金',
    description: '候補者本人からの貸付金・寄附、金融機関等からの借入金',
  },
  {
    code: 'other_income',
    group: '収入',
    groupCode: 'income',
    label: 'その他の収入',
    shortLabel: 'その他の収入',
    description: '預金利子・返戻金など上記以外の収入',
  },
];

export const EXPENSE_CATEGORY_MAP = Object.fromEntries(EXPENSE_CATEGORIES.map((c) => [c.code, c]));
export const INCOME_CATEGORY_MAP = Object.fromEntries(INCOME_CATEGORIES.map((c) => [c.code, c]));

export function getCategoryMeta(txType, code) {
  if (txType === 'income') {
    return INCOME_CATEGORY_MAP[code] || { code, group: '収入', shortLabel: code || '不明', label: code || '不明' };
  }
  return EXPENSE_CATEGORY_MAP[code] || { code, group: '政治活動費', shortLabel: code || '不明', label: code || '不明' };
}

export const QUICK_CHECK_PRESETS = [
  {
    id: 'cafe',
    label: '支援者とカフェ打ち合わせ 1,800円',
    text: '駅前のカフェで支援者と打ち合わせ',
    amount: 1800,
    categoryCode: 'organization',
    purpose: '支援者との打ち合わせ・茶菓代',
    note: '私的な飲食と混同されないよう、領収書裏面やメモに「相手方・議題・人数」を残しておくと安心です。',
  },
  {
    id: 'poster',
    label: '2連ポスター印刷 68,000円',
    text: '2連ポスター印刷代',
    amount: 68000,
    categoryCode: 'business_pr',
    purpose: '政治活動用2連ポスター印刷代',
    note: '街頭宣伝・告知目的のポスター印刷は「宣伝事業費」が一般的です。ネット印刷の場合は発行元住所入りの領収書PDFを必ず保存してください。',
  },
  {
    id: 'gas',
    label: '活動車のガソリン代 6,200円',
    text: '地域訪問のガソリン代',
    amount: 6200,
    categoryCode: 'supplies',
    purpose: '政治活動用車両ガソリン代',
    note: '政治活動用の車両燃料費は「備品・消耗品費」で計上するのが標準的です。プライベート利用と按分する場合はメモに根拠を残しましょう。',
  },
  {
    id: 'report',
    label: '議会報告紙の印刷 54,000円',
    text: '議会報告チラシの印刷代',
    amount: 54000,
    categoryCode: 'business_paper',
    purpose: '議会報告紙（機関紙誌）印刷代',
    note: '議会報告・討議資料など定期的な広報紙は「機関紙誌の発行事業費」に区分されることが多いです（自治体選管の要領もご確認ください）。',
  },
  {
    id: 'book',
    label: '自治体財政の専門書 3,300円',
    text: '自治体予算・政策の専門書購入',
    amount: 3300,
    categoryCode: 'research',
    purpose: '調査研究用書籍購入代',
    note: '政策立案・一般質問のための書籍・資料購入や研修会参加費は「調査研究費」が該当します。',
  },
  {
    id: 'stamp',
    label: '後援会案内用の切手 11,000円',
    text: '案内状郵送の切手代',
    amount: 11000,
    categoryCode: 'office',
    purpose: '郵便切手購入代',
    note: '切手・郵送料・事務所の電話/ネット通信費は経常経費の「事務所費」に区分されます。国会議員関係団体では1万円超のため明細記載・写し添付対象です。',
  },
];

/**
 * 領収書写し添付・明細記載が必要かを判定
 */
export function isReceiptDetailRequired(tx, orgType) {
  if (!tx || tx.tx_type !== 'expense') return false;
  if (tx.category_code === 'personnel') return false; // 人件費は金額にかかわらず総額記載のみ
  const meta = getOrgTypeMeta(orgType);
  if (meta.receiptThreshold === null) return false;
  return Number(tx.amount || 0) >= meta.receiptThreshold;
}

/**
 * LP上の登録不要クイック診断（ローカル0円・即時判定）
 */
export function diagnoseExpenseQuick({ text = '', amount = 0, orgType = 'fund_management' }) {
  const normalized = String(text || '').trim().toLowerCase();
  const parsedAmount = Number(String(amount || 0).replace(/[^0-9]/g, '')) || 0;
  const orgMeta = getOrgTypeMeta(orgType);

  let matchedCat = null;
  let extraNote = '';

  // プリセット完全一致を優先
  const preset = QUICK_CHECK_PRESETS.find((p) => p.text.toLowerCase() === normalized);
  if (preset) {
    matchedCat = EXPENSE_CATEGORY_MAP[preset.categoryCode];
    extraNote = preset.note;
  } else {
    // キーワードスコアリング（複数語ヒットを優先）
    let bestScore = 0;
    for (const cat of EXPENSE_CATEGORIES) {
      let score = 0;
      for (const kw of cat.keywords) {
        if (normalized.includes(kw.toLowerCase())) {
          score += kw.length;
        }
      }
      if (score > bestScore) {
        bestScore = score;
        matchedCat = cat;
      }
    }
  }

  if (!matchedCat) {
    matchedCat = EXPENSE_CATEGORY_MAP.other_expense;
    extraNote =
      '入力された内容から特定の法定費目を断定できなかったため「その他の経費」を仮表示しています。より近い費目（宣伝・消耗品・事務所費など）はログイン後のAI自動仕分けや選管要領でご確認ください。';
  } else if (!extraNote) {
    extraNote = `「${matchedCat.label}」（${matchedCat.group}）に分類される可能性が高い支出です。領収書には「日付・金額・支払先・住所・但し書き（具体的な用途）」を残しておきましょう。`;
  }

  const requiresDetail =
    matchedCat.code !== 'personnel' &&
    orgMeta.receiptThreshold !== null &&
    parsedAmount >= orgMeta.receiptThreshold;

  let receiptStatus;
  let receiptLevel;
  if (matchedCat.code === 'personnel') {
    receiptStatus = '人件費は金額にかかわらず原則「総額記載のみ」（領収書保管は必須）';
    receiptLevel = 'info';
  } else if (orgMeta.receiptThreshold === null) {
    receiptStatus = 'その他の政治団体は原則「総額記載のみ」（領収書・帳簿の3年保存は必須）';
    receiptLevel = 'info';
  } else if (parsedAmount <= 0) {
    receiptStatus = `${orgMeta.shortLabel}は ${orgMeta.receiptThreshold.toLocaleString()}円以上で明細記載＆領収書写し添付が必要です`;
    receiptLevel = 'neutral';
  } else if (requiresDetail) {
    receiptStatus = `明細記載＆領収書写しの添付が必要です（${orgMeta.shortLabel}基準: ${orgMeta.receiptThreshold.toLocaleString()}円以上）`;
    receiptLevel = 'warning';
  } else {
    receiptStatus = `領収書写しの添付は不要です（${orgMeta.shortLabel}基準: ${orgMeta.receiptThreshold.toLocaleString()}円未満）※保管は3年必須`;
    receiptLevel = 'ok';
  }

  return {
    category: matchedCat,
    amount: parsedAmount,
    orgMeta,
    requiresDetail,
    receiptStatus,
    receiptLevel,
    note: extraNote,
  };
}

/**
 * 取引1件に対する法令ミス防止アラートを判定
 * @returns Array<{ level: 'error' | 'warning', code: string, message: string }>
 */
export function evaluateTransactionAlerts(tx, orgType, allTransactions = []) {
  const alerts = [];
  if (!tx) return alerts;

  const amount = Number(tx.amount || 0);

  if (tx.tx_type === 'expense') {
    if (isReceiptDetailRequired(tx, orgType)) {
      const orgMeta = getOrgTypeMeta(orgType);
      const missingAddress = !String(tx.counterparty_address || '').trim();
      const missingReceipt = !tx.receipt_path;

      if (missingAddress || missingReceipt) {
        const missingParts = [];
        if (missingAddress) missingParts.push('支払先住所');
        if (missingReceipt) missingParts.push('領収書画像');
        alerts.push({
          level: 'warning',
          code: 'receipt_detail_missing',
          message: `領収書写し添付対象（${orgMeta.shortLabel}基準）ですが、${missingParts.join('・')}が未登録です`,
        });
      }
    }
    return alerts;
  }

  // 収入のチェック
  if (tx.category_code === 'donation_corp_alert') {
    alerts.push({
      level: 'error',
      code: 'corp_donation_ng',
      message: '企業・法人からの寄附は資金管理団体・個人政治団体では原則禁止です（政党・政治資金団体以外への寄附NG）',
    });
  }

  if (tx.category_code === 'party_income') {
    const normalizedName = String(tx.counterparty_name || '')
      .trim()
      .replace(/[\s\u3000]+/g, '');
    let partyTotal = amount;

    if (normalizedName && Array.isArray(allTransactions) && allTransactions.length > 0) {
      partyTotal = allTransactions.reduce((sum, item) => {
        if (
          item.tx_type === 'income' &&
          item.category_code === 'party_income' &&
          Number(item.fiscal_year) === Number(tx.fiscal_year) &&
          String(item.counterparty_name || '')
            .trim()
            .replace(/[\s\u3000]+/g, '') === normalizedName
        ) {
          return sum + Number(item.amount || 0);
        }
        return sum;
      }, 0);
    }

    if (partyTotal > 50000) {
      const missingParts = [];
      if (!String(tx.counterparty_address || '').trim()) missingParts.push('住所');
      if (!String(tx.counterparty_occupation || '').trim()) missingParts.push('職業');
      const totalNote =
        normalizedName && partyTotal !== amount
          ? `同一購入者の名寄せ累計が${partyTotal.toLocaleString()}円`
          : `金額が${partyTotal.toLocaleString()}円`;
      alerts.push({
        level: 'warning',
        code: 'party_disclosure',
        message:
          missingParts.length > 0
            ? `政治資金パーティー対価の${totalNote}（5万円超）のため公開対象です（未入力: ${missingParts.join('・')}）`
            : `政治資金パーティー対価の${totalNote}（5万円超）のため、氏名・住所・職業等の公開対象です`,
      });
    }
  }

  if (tx.category_code === 'donation_individual') {
    const normalizedName = String(tx.counterparty_name || '')
      .trim()
      .replace(/[\s\u3000]+/g, '');
    let annualTotal = amount;

    if (normalizedName && Array.isArray(allTransactions) && allTransactions.length > 0) {
      annualTotal = allTransactions.reduce((sum, item) => {
        if (
          item.tx_type === 'income' &&
          item.category_code === 'donation_individual' &&
          Number(item.fiscal_year) === Number(tx.fiscal_year) &&
          String(item.counterparty_name || '')
            .trim()
            .replace(/[\s\u3000]+/g, '') === normalizedName
        ) {
          return sum + Number(item.amount || 0);
        }
        return sum;
      }, 0);
    }

    if (annualTotal > 1500000) {
      alerts.push({
        level: 'error',
        code: 'individual_limit_exceeded',
        message: `同一寄附者の年間累計が上限150万円を超えています（累計 ${annualTotal.toLocaleString()}円）`,
      });
    } else if (annualTotal > 50000) {
      const missingParts = [];
      if (!String(tx.counterparty_address || '').trim()) missingParts.push('住所');
      if (!String(tx.counterparty_occupation || '').trim()) missingParts.push('職業');
      alerts.push({
        level: 'warning',
        code: 'individual_disclosure',
        message:
          missingParts.length > 0
            ? `個人寄附の年間累計が5万円超（${annualTotal.toLocaleString()}円）のため氏名・住所・職業の記載必須です（未入力: ${missingParts.join('・')}）`
            : `個人寄附の年間累計が5万円超（${annualTotal.toLocaleString()}円）のため公開対象です`,
      });
    }
  }

  return alerts;
}

/**
 * 提出エラー件数には含めない実務コンプライアンス確認ガイド（モーダル内表示用）
 * 資金混在防止・外国人からの寄附／購入禁止の確認などを返す
 */
export function getComplianceTips(tx) {
  if (!tx || tx.tx_type !== 'income') return [];
  const tips = [];
  if (tx.category_code === 'donation_group') {
    tips.push({
      code: 'fund_separation_party',
      text: '政党・支部からの寄附は政治団体専用の銀行口座で管理し、個人資金と混在させないようにしてください。',
    });
  }
  if (tx.category_code === 'loan_self') {
    tips.push({
      code: 'fund_separation_self',
      text: '本人からの自己資金は「寄附」か「借入金（要返済）」かを明確にし、個人口座と団体口座を分けて記帳してください。',
    });
  }
  if (tx.category_code === 'donation_individual') {
    tips.push({
      code: 'foreign_donation_check',
      text: '政治資金規正法により、外国人・外国法人からの寄附は原則禁止されています。',
    });
  }
  if (tx.category_code === 'party_income') {
    tips.push({
      code: 'foreign_party_check',
      text: '外国人・外国法人へのパーティー券販売は原則禁止です。同一購入者の年・回あたりの合算（名寄せ）5万円超にもご注意ください。',
    });
  }
  return tips;
}

export const MONEY_COMPARISON_ROWS = [
  {
    feature: '月額料金',
    polimoney: '3ヶ月無料 → 月980円（無料プランあり）',
    polisuke: '4,400〜9,800円（税抜）',
    generic: '1,000〜3,000円前後',
    mic: '無料',
  },
  {
    feature: 'スマホでレシート撮影→AI仕分け',
    polimoney: '◎ 月10枚無料 / 標準プラン月100枚',
    polisuke: '◎ 対応',
    generic: '△ 汎用費目のみ',
    mic: '× PC専用',
  },
  {
    feature: '団体3区分＆法定費目ルール',
    polimoney: '◎ 3区分完全対応',
    polisuke: '◎ 対応',
    generic: '× 非対応',
    mic: '◎ 公式様式準拠',
  },
  {
    feature: '提出前エラー一括チェック・企業献金NG警告',
    polimoney: '◎ 自動チェック＋期限カウントダウン',
    polisuke: '◎ 対応',
    generic: '× 非対応',
    mic: '△ 一部チェックのみ',
  },
  {
    feature: '総務省ソフト連携＆A4台紙',
    polimoney: '◎ 公式ソフト取込用XML＋和暦CSV＋A4台紙',
    polisuke: '◎ 一括連携',
    generic: '× 非対応',
    mic: '△ 手動貼付',
  },
  {
    feature: '日々の政治活動マップと連携',
    polimoney: '◎ PoliStepと1アカウント',
    polisuke: '× 単体',
    generic: '× 単体',
    mic: '× 単体',
  },
];

export const MONEY_FAQS = [
  {
    q: '料金体系と「3ヶ月無料キャンペーン」の内容を教えてください。',
    a: 'スタンダードプラン（通常 月額980円・税込）は、利用開始時にクレジットカードをご登録（Stripe）いただくと、登録日から90日間（約3ヶ月）は0円でご利用いただけ、4ヶ月目（91日目）から月額980円（税込）が自動決済されます。無料期間内にアプリ内の「契約管理・解約」画面から解約していただければ、料金は一切かかりません。また、クレジットカード登録不要のフリープラン（月額0円）でも記帳・領収書保管・法令アラート・会計帳簿CSV・A4領収書台紙印刷・3年保存用バックアップは無制限、レシートAI自動仕分けは毎月10枚までずっと無料で使えます。なお、PoliSide（月額5,500円・税込）をご契約の方は、スタンダードプランを含む有料機能が追加料金なしで利用可能です。',
  },
  {
    q: 'レシートAI自動仕分けが11枚目以降になった場合はどうなりますか？',
    a: 'フリープランでは11枚目以降も「領収書画像の添付＋手動入力＋費目の自動候補」は無制限にご利用いただけます。AI自動仕分けを月100枚まで使いたい場合は、スタンダードプラン（月額980円・税込／初回3ヶ月無料キャンペーン）または有料機能込みのPoliSide（月額5,500円税込・税抜5,000円）をご利用ください。',
  },
  {
    q: '総務省の「収支報告書等作成ソフト」へエクスポートできますか？',
    a: 'はい。総務省公式デスクトップアプリ「会計帳簿・収支報告書等作成ソフト（VERSION: 20270101）」の「XMLデータ読込」へそのまま一括インポートできる XML（Shift_JIS・CRLF）をワンクリック出力できます。あわせて、確認・転記用の様式第7号（支出簿・収入簿）BOM付きUTF-8 CSVも出力可能です。',
  },
  {
    q: 'どの政治団体の区分に対応していますか？',
    a: '「資金管理団体（5万円以上明細）」「その他の政治団体（原則総額記載）」「国会議員関係政治団体（1万円超明細）」の3区分に対応しています。初期設定で選択でき、あとからいつでも切り替えられます。',
  },
  {
    q: 'ネット公表や法改正への対応・領収書不備チェックはありますか？',
    a: 'はい。全政治団体の収支報告書がネット公表される時代に向けて、AI読み取り時の領収書不備チェック（宛名の空欄・『上様』、但し書きのあいまいさ、日付や住所の欠落など）、企業・法人寄附NG警告、個人資金と団体口座の分離ガイド、個人寄附・パーティー対価の名寄せ5万円超チェックを標準搭載しています。',
  },
  {
    q: '撮影した領収書画像や収支データは他のユーザーに見られませんか？法定3年保存にも使えますか？',
    a: '見られません。収支データと領収書画像は厳重なアクセス制御のもとで管理され、ご本人のアカウント以外からは一切閲覧できません。また、法定3年保存を見据えて、いつでもCSV・A4領収書PDF・JSONバックアップを手元に保存できます。',
  },
];
