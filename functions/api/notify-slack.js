const ALLOWED_ORIGINS = [
  'https://polistep.jp',
  'https://www.polistep.jp',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
];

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

function escapeSlackMrkdwn(val, fallback = '') {
  return String(val || fallback)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/[\r\n]+/g, ' ')
    .trim()
    .slice(0, 200);
}

export async function onRequestPost(context) {
  const { request, env } = context;

  try {
    if (!isAllowedOrigin(request)) {
      return new Response(JSON.stringify({ error: 'Forbidden origin' }), {
        status: 403,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const slackWebhookUrl = env?.SLACK_WEBHOOK_URL;
    if (!slackWebhookUrl) {
      console.warn('SLACK_WEBHOOK_URL is not configured in Cloudflare Pages environment.');
      return new Response(JSON.stringify({ success: false, skipped: true }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const data = await request.json();
    const email = escapeSlackMrkdwn(data?.email, '未設定');
    const displayName = escapeSlackMrkdwn(data?.displayName, '未設定');
    const role = escapeSlackMrkdwn(data?.role, 'unknown');
    const referralText = escapeSlackMrkdwn(data?.referralSource || data?.referral_source, '未回答');

    const roleName = role === 'admin' ? '管理者' : role === 'staff' ? 'スタッフ' : role;
    const message = {
      text: `🎉 *PoliStepに新しいユーザーが登録されました！*\n・名前: ${displayName}\n・権限: ${roleName}\n・メールアドレス: ${email}\n・認知経路: ${referralText}`,
    };

    const response = await fetch(slackWebhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(message),
    });

    if (!response.ok) {
      console.error(`Slack API error: status=${response.status}`);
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
    console.error('notify-slack handler error:', error?.message || error);
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
