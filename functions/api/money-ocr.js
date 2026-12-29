const ALLOWED_ORIGINS = [
  'https://polistep.jp',
  'https://www.polistep.jp',
];

const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_IMAGE_BYTES = 3 * 1024 * 1024; // 3MB
const MAX_BODY_BYTES = 4.5 * 1024 * 1024; // base64オーバーヘッド込み4.5MB
const MONTHLY_FREE_LIMIT = 10;
const MONTHLY_STANDARD_LIMIT = 100;
const MINUTE_BURST_LIMIT = 3;
const IP_DAILY_LIMIT = 30;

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

function isAllowedOrigin(request, env) {
  const origin = request.headers.get('Origin') || '';
  const referer = request.headers.get('Referer') || '';
  const allowLocal = env?.ALLOW_LOCAL_ORIGINS === 'true';
  const origins = allowLocal
    ? [...ALLOWED_ORIGINS, 'http://localhost:5173', 'http://127.0.0.1:5173']
    : ALLOWED_ORIGINS;
  const check = (val) =>
    origins.some((o) => val === o || val.startsWith(`${o}/`)) ||
    /^https:\/\/[a-z0-9-]+\.polistep\.pages\.dev(\/|$)/i.test(val);
  if (origin) return check(origin);
  if (referer) return check(referer);
  return false;
}

function jsonResponse(payload, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...extraHeaders,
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
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) {
    const year = Number(s.slice(0, 4));
    if (year >= 2020 && year <= 2100) return s;
  }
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

async function computeIpHash(request, salt) {
  const rawIp =
    request.headers.get('CF-Connecting-IP') ||
    (request.headers.get('X-Forwarded-For') || '').split(',')[0].trim() ||
    '';
  if (!rawIp) return '';
  const data = new TextEncoder().encode(`${salt}:${rawIp}`);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
    .slice(0, 32);
}

async function callRefundRpc(baseUrl, anonKey, token, usageId, serviceRoleKey, userId) {
  if (!usageId) return;
  const authKey = serviceRoleKey || anonKey;
  const bearer = serviceRoleKey || token;
  try {
    await fetch(`${baseUrl}/rest/v1/rpc/refund_money_ocr_quota`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${bearer}`,
        apikey: authKey,
      },
      body: JSON.stringify(
        userId ? { p_usage_id: usageId, p_user_id: userId } : { p_usage_id: usageId }
      ),
    });
  } catch (err) {
    console.error('refund_money_ocr_quota error:', err?.message || err);
  }
}

export async function onRequestPost(context) {
  const { request, env } = context;

  try {
    if (!isAllowedOrigin(request, env)) {
      return jsonResponse({ error: 'Forbidden origin' }, 403);
    }

    // 0. Content-Length 事前チェック（巨大ボディによるメモリ圧迫・DoS予防）
    const contentLengthHeader = Number(request.headers.get('Content-Length') || '0');
    if (Number.isFinite(contentLengthHeader) && contentLengthHeader > MAX_BODY_BYTES) {
      return jsonResponse({ error: '画像サイズが大きすぎます（3MB以下にしてください）。' }, 413);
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

    const supabaseUrl = (env?.SUPABASE_URL || env?.VITE_SUPABASE_URL || '').replace(/\/$/, '');
    const supabaseAnonKey = env?.SUPABASE_ANON_KEY || env?.VITE_SUPABASE_ANON_KEY || '';
    if (!supabaseUrl || !supabaseAnonKey) {
      console.error('Supabase env vars are missing in money-ocr function.');
      return jsonResponse({ error: 'サーバー認証設定が未完了です。', code: 'AUTH_CONFIG_MISSING' }, 503);
    }

    const authCheck = await fetch(`${supabaseUrl}/auth/v1/user`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
        apikey: supabaseAnonKey,
      },
    });
    if (!authCheck.ok) {
      return jsonResponse({ error: 'セッションが無効か期限切れです。再ログインしてください。' }, 401);
    }
    const authUser = await authCheck.json().catch(() => null);
    const verifiedUserId = typeof authUser?.id === 'string' ? authUser.id : null;

    // 2. Gemini API キー確認
    const geminiApiKey = env?.GEMINI_API_KEY;
    if (!geminiApiKey) {
      return jsonResponse(
        {
          error: '現在 AI-OCR 機能が未設定です。お手数ですが手動入力・ローカル費目サジェストをご利用ください。',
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

    // 4. サブスクリプション契約状態を確認し月間AI枠を決定（standard: 100枚 / free: 10枚）
    let monthlyLimit = MONTHLY_FREE_LIMIT;
    try {
      const subRes = await fetch(
        `${supabaseUrl}/rest/v1/money_subscriptions?select=plan_code,status&limit=1`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            apikey: supabaseAnonKey,
          },
        }
      );
      if (subRes.ok) {
        const subRows = await subRes.json().catch(() => []);
        const sub = subRows?.[0];
        if (sub?.plan_code === 'standard' && ['active', 'trialing'].includes(sub.status)) {
          monthlyLimit = MONTHLY_STANDARD_LIMIT;
        }
      }
    } catch {
      // ignore subscription lookup failure and fall back to free limit
    }

    // 5. 多層レート制限 ＆ 月間無料枠/スタンダード枠チェック（Advisory Lock で並列突破防止）
    const ipHash = await computeIpHash(request, env?.OCR_IP_SALT || supabaseUrl);
    const quotaRes = await fetch(`${supabaseUrl}/rest/v1/rpc/consume_money_ocr_quota`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
        apikey: supabaseAnonKey,
      },
      body: JSON.stringify({
        p_ip_hash: ipHash,
        p_monthly_limit: monthlyLimit,
        p_minute_limit: MINUTE_BURST_LIMIT,
        p_ip_daily_limit: IP_DAILY_LIMIT,
      }),
    });

    if (!quotaRes.ok) {
      console.error('consume_money_ocr_quota failed:', quotaRes.status);
      return jsonResponse({ error: '利用枠の確認に失敗しました。時間をおいて再度お試しください。' }, 503);
    }

    const quotaData = await quotaRes.json().catch(() => null);
    if (!quotaData || !quotaData.allowed) {
      const reason = quotaData?.reason || 'unknown';
      if (reason === 'monthly_limit_exceeded') {
        const isStandard = monthlyLimit >= MONTHLY_STANDARD_LIMIT;
        return jsonResponse(
          {
            error: isStandard
              ? `今月のスタンダードプランAI自動仕分け上限（${monthlyLimit}枚）に達しました。来月に枠がリセットされます。領収書画像の添付・手動入力・費目の自動候補は引き続き無制限にご利用いただけます。`
              : `今月のAI自動仕分け無料枠（${MONTHLY_FREE_LIMIT}枚）に達しました。11枚目以降はスタンダードプラン（月額980円税込・初回3ヶ月無料トライアル／月100枚までAI自動仕分け）でご利用いただけます。領収書画像の添付・手動入力・費目の自動候補は引き続き無料で無制限にご利用いただけます。`,
            code: 'QUOTA_EXCEEDED',
            quota: {
              used: quotaData?.used ?? monthlyLimit,
              limit: quotaData?.limit ?? monthlyLimit,
              remaining: 0,
              usage_month: quotaData?.usage_month || '',
            },
          },
          402
        );
      }
      if (reason === 'rate_limited_minute' || reason === 'rate_limited_ip') {
        return jsonResponse(
          {
            error:
              reason === 'rate_limited_minute'
                ? '短時間に連続して読み取りが行われました。1分ほど待ってから再度お試しください。'
                : '本日の利用回数上限（同一ネットワーク）に達しました。明日以降または手動入力をご利用ください。',
            code: 'RATE_LIMITED',
          },
          429,
          { 'Retry-After': '60' }
        );
      }
      return jsonResponse({ error: '認証を確認できませんでした。再ログインしてください。' }, 401);
    }

    const usageId = quotaData.usage_id;
    const quotaSummary = {
      used: quotaData.used,
      limit: quotaData.limit,
      remaining: quotaData.remaining,
      usage_month: quotaData.usage_month,
    };

    // 5. Gemini 呼び出し（構造化 JSON 抽出）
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
      '- receipt_warnings: 領収書の不備や確認が必要な点の文字列配列（最大5件・各60文字程度）。例: 「宛名が空欄または『上様』のため正式名称の確認が必要」「但し書きが『お品代』等あいまいなため具体用途の記入推奨」「日付が読み取れない／欠落」「発行元住所の記載なし」。不備が見当たらなければ空配列 []',
    ].join('\n');

    const primaryModel = String(env?.GEMINI_OCR_MODEL || 'gemini-3.5-flash-lite').trim();
    const candidateModels =
      primaryModel === 'gemini-flash-latest' ? [primaryModel] : [primaryModel, 'gemini-flash-latest'];
    const requestPayload = JSON.stringify({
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
    });

    let geminiRes = null;
    try {
      for (let i = 0; i < candidateModels.length; i++) {
        const model = candidateModels[i];
        const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(geminiApiKey)}`;
        geminiRes = await fetch(geminiUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: requestPayload,
        });
        if (geminiRes.status !== 404 || i === candidateModels.length - 1) {
          break;
        }
        console.warn(`Gemini model ${model} returned 404; retrying with fallback model.`);
      }
    } catch (fetchErr) {
      await callRefundRpc(supabaseUrl, supabaseAnonKey, token, usageId, env?.SUPABASE_SERVICE_ROLE_KEY, verifiedUserId);
      console.error('Gemini fetch error:', fetchErr?.message || fetchErr);
      return jsonResponse({ error: 'AI読み取りサーバーへの接続に失敗しました。無料枠は消費されていません。' }, 502);
    }

    if (!geminiRes || !geminiRes.ok) {
      await callRefundRpc(supabaseUrl, supabaseAnonKey, token, usageId, env?.SUPABASE_SERVICE_ROLE_KEY, verifiedUserId);
      const errText = geminiRes ? await geminiRes.text().catch(() => '') : '';
      console.error(`Gemini OCR error: status=${geminiRes?.status || 'none'}`, errText.slice(0, 300));
      return jsonResponse(
        { error: 'AI読み取り処理に失敗しました。無料枠は消費されていません。手動入力をご利用ください。' },
        502
      );
    }

    const geminiJson = await geminiRes.json().catch(() => null);
    const parts = geminiJson?.candidates?.[0]?.content?.parts || [];
    const rawText = parts.find((p) => typeof p?.text === 'string' && !p.thought)?.text || parts[0]?.text || '';
    if (!rawText) {
      await callRefundRpc(supabaseUrl, supabaseAnonKey, token, usageId, env?.SUPABASE_SERVICE_ROLE_KEY, verifiedUserId);
      return jsonResponse({ error: '領収書から文字を読み取れませんでした。無料枠は消費されていません。' }, 422);
    }

    let parsed;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      try {
        const cleaned = rawText.replace(/^```json\s*/i, '').replace(/```\s*$/, '').trim();
        parsed = JSON.parse(cleaned);
      } catch {
        await callRefundRpc(supabaseUrl, supabaseAnonKey, token, usageId, env?.SUPABASE_SERVICE_ROLE_KEY, verifiedUserId);
        return jsonResponse({ error: 'AI読み取り結果の解析に失敗しました。無料枠は消費されていません。' }, 502);
      }
    }

    const rawCategory = String(parsed?.category_code || '').trim();
    const categoryCode = VALID_EXPENSE_CODES.has(rawCategory) ? rawCategory : 'other_expense';
    const rawConfidence = String(parsed?.confidence || 'medium').toLowerCase();
    const confidence = ['high', 'medium', 'low'].includes(rawConfidence) ? rawConfidence : 'medium';
    const receiptWarnings = Array.isArray(parsed?.receipt_warnings)
      ? parsed.receipt_warnings
          .map((w) => sanitizeText(w, 80))
          .filter(Boolean)
          .slice(0, 5)
      : [];

    return jsonResponse({
      tx_date: sanitizeDate(parsed?.tx_date),
      amount: sanitizeAmount(parsed?.amount),
      counterparty_name: sanitizeText(parsed?.counterparty_name, 100),
      counterparty_address: sanitizeText(parsed?.counterparty_address, 180),
      category_code: categoryCode,
      purpose: sanitizeText(parsed?.purpose, 100),
      confidence,
      ai_reason: sanitizeText(parsed?.ai_reason, 120),
      receipt_warnings: receiptWarnings,
      quota: quotaSummary,
    });
  } catch (error) {
    console.error('money-ocr handler error:', error?.message || error);
    return jsonResponse({ error: 'サーバー内部エラーが発生しました。' }, 500);
  }
}
