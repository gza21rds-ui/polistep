const ALLOWED_ORIGINS = [
  'https://polistep.jp',
  'https://www.polistep.jp',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
];

const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_IMAGE_BYTES = 3 * 1024 * 1024; // 3MB

const VALID_EXPENSE_CODES = new Set([
  'personnel',
  'utilities',
  'supplies',
  'office',
  'organization',
  'election',
  'business_paper',
  'business_pr',
  'business_party',
  'business_other',
  'research',
  'donation_grant',
  'other_expense',
]);

function isAllowedOrigin(request) {
  const origin = request.headers.get('Origin') || '';
  const referer = request.headers.get('Referer') || '';
  const check = (val) =>
    ALLOWED_ORIGINS.some((o) => val === o || val.startsWith(`${o}/`)) ||
    /^https:\/\/[a-z0-9-]+\.polistep\.pages\.dev(\/|$)/i.test(val);
  if (origin) return check(origin);
  if (referer) return check(referer);
  return false;
}

function jsonResponse(payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

function estimateBase64Bytes(base64Str) {
  const clean = base64Str.replace(/\s+/g, '');
  const padding = clean.endsWith('==') ? 2 : clean.endsWith('=') ? 1 : 0;
  return Math.floor((clean.length * 3) / 4) - padding;
}

function sanitizeDate(val) {
  const s = String(val || '').trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function sanitizeAmount(val) {
  const num = Number(String(val ?? '').replace(/[^0-9.-]/g, ''));
  if (!Number.isFinite(num) || num <= 0) return 0;
  return Math.min(999999999, Math.round(num));
}

function sanitizeText(val, maxLen = 120) {
  return String(val ?? '')
    .replace(/[\r\n]+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

export async function onRequestPost(context) {
  const { request, env } = context;

  try {
    if (!isAllowedOrigin(request)) {
      return jsonResponse({ error: 'Forbidden origin' }, 403);
    }

    // 1. Supabase JWT 検証（未ログインによる無制限 OCR 悪用を防止）
    const authHeader = request.headers.get('Authorization') || '';
    if (!authHeader.startsWith('Bearer ')) {
      return jsonResponse({ error: '認証トークンが必要です。ログインし直してください。' }, 401);
    }
    const token = authHeader.slice(7).trim();
    if (!token) {
      return jsonResponse({ error: '認証トークンが空です。' }, 401);
    }

    const supabaseUrl = env?.SUPABASE_URL || env?.VITE_SUPABASE_URL;
    const supabaseAnonKey = env?.SUPABASE_ANON_KEY || env?.VITE_SUPABASE_ANON_KEY;
    if (!supabaseUrl || !supabaseAnonKey) {
      console.error('Supabase env vars are missing in money-ocr function.');
      return jsonResponse({ error: 'サーバー認証設定が未完了です。', code: 'AUTH_CONFIG_MISSING' }, 503);
    }

    const authCheck = await fetch(`${supabaseUrl.replace(/\/$/, '')}/auth/v1/user`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
        apikey: supabaseAnonKey,
      },
    });
    if (!authCheck.ok) {
      return jsonResponse({ error: 'セッションが無効か期限切れです。再ログインしてください。' }, 401);
    }

    // 2. Gemini API キー確認
    const geminiApiKey = env?.GEMINI_API_KEY;
    if (!geminiApiKey) {
      return jsonResponse(
        {
          error: '現在 AI-OCR 機能が未設定です。お手数ですが手動入力をご利用ください。',
          code: 'AI_NOT_CONFIGURED',
        },
        503
      );
    }

    // 3. リクエストボディ検証
    const body = await request.json().catch(() => null);
    const rawBase64 = String(body?.imageBase64 || '').trim();
    const mimeType = String(body?.mimeType || 'image/jpeg').trim().toLowerCase();

    if (!rawBase64) {
      return jsonResponse({ error: '画像データが送信されていません。' }, 400);
    }
    if (!ALLOWED_MIME_TYPES.has(mimeType)) {
      return jsonResponse({ error: '対応していない画像形式です（JPEG/PNG/WebP）。' }, 400);
    }

    const imageBase64 = rawBase64.includes(',') ? rawBase64.split(',')[1] : rawBase64;
    if (!/^[A-Za-z0-9+/=\s]+$/.test(imageBase64)) {
      return jsonResponse({ error: '不正な画像データです。' }, 400);
    }
    const approxBytes = estimateBase64Bytes(imageBase64);
    if (approxBytes <= 0 || approxBytes > MAX_IMAGE_BYTES) {
      return jsonResponse({ error: '画像サイズは3MB以下にしてください。' }, 413);
    }

    // 4. Gemini 2.5 Flash 呼び出し（構造化 JSON 抽出）
    const systemPrompt = [
      'あなたは日本の政治資金収支報告書（総務省様式）の領収書OCR・費目仕分けアシスタントです。',
      '添付された領収書画像から以下の情報を抽出し、必ず指定キーのJSONオブジェクトのみで回答してください。',
      '- tx_date: 支払日（YYYY-MM-DD形式。不明な場合は空文字）',
      '- amount: 税込合計金額（整数・円。不明な場合は0）',
      '- counterparty_name: 支払先名称（店舗・企業名）',
      '- counterparty_address: 領収書に記載された住所（読み取れた場合のみ。なければ空文字）',
      '- category_code: 以下の13費目コードから最も適切な1つを必ず選択:',
      '  personnel(人件費), utilities(光熱水費), supplies(備品・消耗品費/ガソリン代/文房具/新聞雑誌), office(事務所費/家賃/駐車場/通信費/切手/修繕),',
      '  organization(組織活動費/会議・打ち合わせ飲食/交通費/会費/行事), election(選挙関係費),',
      '  business_paper(機関紙誌の発行事業費/議会報告紙・討議資料印刷), business_pr(宣伝事業費/ポスター/看板/HP/SNS広告/名刺),',
      '  business_party(政治資金パーティー開催事業費), business_other(その他の事業費),',
      '  research(調査研究費/書籍/研修/視察), donation_grant(寄附・交付金), other_expense(その他の経費)',
      '- purpose: 支出の目的（短く具体的に。例: ガソリン代、2連ポスター印刷代、支援者との打ち合わせ茶菓代）',
      '- confidence: 読み取り自信度（"high" | "medium" | "low"）',
      '- ai_reason: その費目に仕分けた簡潔な1行理由（日本語40文字程度）',
    ].join('\n');

    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(geminiApiKey)}`;
    const geminiRes = await fetch(geminiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [
          {
            role: 'user',
            parts: [
              { text: systemPrompt },
              {
                inlineData: {
                  mimeType,
                  data: imageBase64,
                },
              },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.1,
          responseMimeType: 'application/json',
        },
      }),
    });

    if (!geminiRes.ok) {
      const errText = await geminiRes.text().catch(() => '');
      console.error(`Gemini OCR error: status=${geminiRes.status}`, errText.slice(0, 300));
      return jsonResponse({ error: 'AI読み取り処理に失敗しました。手動入力をご利用ください。' }, 502);
    }

    const geminiJson = await geminiRes.json();
    const rawText = geminiJson?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    if (!rawText) {
      return jsonResponse({ error: '領収書から文字を読み取れませんでした。' }, 422);
    }

    let parsed;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      const cleaned = rawText.replace(/^```json\s*/i, '').replace(/```\s*$/, '').trim();
      parsed = JSON.parse(cleaned);
    }

    const rawCategory = String(parsed?.category_code || '').trim();
    const categoryCode = VALID_EXPENSE_CODES.has(rawCategory) ? rawCategory : 'other_expense';
    const rawConfidence = String(parsed?.confidence || 'medium').toLowerCase();
    const confidence = ['high', 'medium', 'low'].includes(rawConfidence) ? rawConfidence : 'medium';

    return jsonResponse({
      tx_date: sanitizeDate(parsed?.tx_date),
      amount: sanitizeAmount(parsed?.amount),
      counterparty_name: sanitizeText(parsed?.counterparty_name, 100),
      counterparty_address: sanitizeText(parsed?.counterparty_address, 180),
      category_code: categoryCode,
      purpose: sanitizeText(parsed?.purpose, 100),
      confidence,
      ai_reason: sanitizeText(parsed?.ai_reason, 120),
    });
  } catch (error) {
    console.error('money-ocr handler error:', error?.message || error);
    return jsonResponse({ error: 'サーバー内部エラーが発生しました。' }, 500);
  }
}
