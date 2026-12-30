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

function escapeSlackMrkdwn(val, fallback = '') {
  return String(val || fallback)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/[\r\n]+/g, ' ')
    .trim()
    .slice(0, 200);
}

const SERVICE_META = {
  polistart: {
    key: 'polistart',
    name: 'PoliStart',
    label: '🚀 PoliStart（出馬手続きナビ）',
    webhookEnv: 'SLACK_WEBHOOK_POLISTART',
  },
  polireport: {
    key: 'polireport',
    name: 'PoliReport',
    label: '🧾 PoliReport（収支報告書管理）',
    webhookEnv: 'SLACK_WEBHOOK_POLIREPORT',
  },
  polistep: {
    key: 'polistep',
    name: 'PoliStep',
    label: '🗺️ PoliStep（活動記録マップ）',
    webhookEnv: 'SLACK_WEBHOOK_POLISTEP',
  },
};

function resolveSignupService(raw) {
  const val = String(raw || '').trim().toLowerCase();
  if (val === 'polistart' || val === 'start') return SERVICE_META.polistart;
  if (val === 'polireport' || val === 'report' || val === 'money' || val === 'polimoney') {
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
    const service = resolveSignupService(data?.signupService || data?.signup_service);
    const slackWebhookUrl = env?.[service.webhookEnv] || env?.SLACK_WEBHOOK_URL;
    if (!slackWebhookUrl) {
      console.warn(`${service.webhookEnv} / SLACK_WEBHOOK_URL is not configured in Cloudflare Pages environment.`);
      return new Response(JSON.stringify({ success: false, skipped: true }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const email = escapeSlackMrkdwn(data?.email, '未設定');
    const displayName = escapeSlackMrkdwn(data?.displayName, '未設定');
    const role = escapeSlackMrkdwn(data?.role, 'unknown');
    const referralText = escapeSlackMrkdwn(data?.referralSource || data?.referral_source, '未回答');

    const roleName = role === 'admin' ? '管理者' : role === 'staff' ? 'スタッフ' : role;
    const message = {
      text: `🎉 *${service.name}に新しいユーザーが登録されました！*\n・登録元サービス: ${service.label}\n・名前: ${displayName}\n・権限: ${roleName}\n・メールアドレス: ${email}\n・認知経路: ${referralText}`,
    };

    const response = await fetch(slackWebhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(message),
    });

    if (!response.ok) {
      console.error(`Slack API error (${service.key}): status=${response.status}`);
      return new Response(JSON.stringify({ error: 'Notification delivery failed' }), {
        status: 502,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify({ success: true, service: service.key }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('notify-slack handler error:', error?.message || error);
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
