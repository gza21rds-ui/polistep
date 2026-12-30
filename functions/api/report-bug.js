const ALLOWED_ORIGINS = [
  'https://polistep.jp',
  'https://www.polistep.jp',
];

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

function escapeSlackMrkdwn(val, fallback = '', maxLen = 200) {
  return String(val || fallback)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\r/g, '')
    .trim()
    .slice(0, maxLen);
}

function escapeSlackSingleLine(val, fallback = '', maxLen = 240) {
  return escapeSlackMrkdwn(val, fallback, maxLen).replace(/\n+/g, ' ');
}

const SERVICE_META = {
  polistart: { name: 'PoliStart', label: '🚀 PoliStart（出馬手続きナビ）' },
  polireport: { name: 'PoliReport', label: '🧾 PoliReport（収支報告書管理）' },
  polistep: { name: 'PoliStep', label: '🗺️ PoliStep（活動記録マップ）' },
};

const CATEGORY_LABELS = {
  bug: 'バグ・不具合',
  feature: '改善要望',
  question: '使い方がわからない',
};

function resolveService(rawService, pageUrl) {
  const s = String(rawService || '').trim().toLowerCase();
  const u = String(pageUrl || '').toLowerCase();
  if (s === 'polistart' || s === 'start' || u.includes('/start')) return SERVICE_META.polistart;
  if (
    s === 'polireport' ||
    s === 'report' ||
    s === 'money' ||
    u.includes('/report') ||
    u.includes('/money')
  ) {
    return SERVICE_META.polireport;
  }
  return SERVICE_META.polistep;
}

export async function onRequestPost(context) {
  const { request, env } = context;

  try {
    if (!isAllowedOrigin(request, env)) {
      return new Response(JSON.stringify({ error: 'Forbidden origin' }), {
        status: 403,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const contentLength = Number(request.headers.get('Content-Length') || 0);
    if (contentLength > 4096) {
      return new Response(JSON.stringify({ error: 'Payload too large' }), {
        status: 413,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const data = await request.json();

    // ボット対策ハニーポット（入力があった場合はSlack送信せず正常終了）
    if (data?.honeypot && String(data.honeypot).trim().length > 0) {
      return new Response(JSON.stringify({ success: true }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const rawMessage = typeof data?.message === 'string' ? data.message.trim() : '';
    if (rawMessage.length < 2 || rawMessage.length > 1000) {
      return new Response(
        JSON.stringify({ error: '報告内容は2〜1000文字で入力してください。' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const slackWebhookUrl = env?.SLACK_WEBHOOK_BUG_REPORT || env?.SLACK_WEBHOOK_URL;
    if (!slackWebhookUrl) {
      console.warn('SLACK_WEBHOOK_BUG_REPORT / SLACK_WEBHOOK_URL is not configured.');
      return new Response(JSON.stringify({ success: false, skipped: true }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const service = resolveService(data?.service, data?.pageUrl);
    const categoryKey = String(data?.category || 'bug');
    const categoryLabel = CATEGORY_LABELS[categoryKey] || CATEGORY_LABELS.bug;
    const pageUrl = escapeSlackSingleLine(data?.pageUrl, '不明', 300);
    const email = escapeSlackSingleLine(data?.email, '未入力', 160);
    const viewport = escapeSlackSingleLine(data?.viewport, '不明', 60);
    const userAgent = escapeSlackSingleLine(data?.userAgent, '不明', 180);
    const safeMessage = escapeSlackMrkdwn(rawMessage, '', 1000)
      .split('\n')
      .map((line) => `> ${line}`)
      .join('\n');

    const payload = {
      text:
        `🐛 *[${service.name}] ${categoryLabel}が届きました*\n` +
        `・サービス: ${service.label}\n` +
        `・種別: ${categoryLabel}\n` +
        `・発生URL: ${pageUrl}\n` +
        `・返信先メール: ${email}\n` +
        `・端末情報: ${viewport} / ${userAgent}\n` +
        `・内容:\n${safeMessage}`,
    };

    const response = await fetch(slackWebhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      console.error(`Slack bug-report error (${service.name}): status=${response.status}`);
      return new Response(JSON.stringify({ error: 'Notification delivery failed' }), {
        status: 502,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('report-bug handler error:', error?.message || error);
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
