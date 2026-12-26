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

function toBase64Url(bytes) {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

async function signHmacSha256(message, secret) {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, encoder.encode(message));
  return toBase64Url(new Uint8Array(sig));
}

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
    },
  });
}

export async function onRequestPost(context) {
  const { request, env } = context;

  try {
    if (!isAllowedOrigin(request, env)) {
      return jsonResponse({ error: 'Forbidden origin' }, 403);
    }

    const ssoSecret = env?.POLI_SSO_SECRET;
    if (!ssoSecret) {
      return jsonResponse({ error: 'SSO not configured' }, 503);
    }

    const supabaseUrl = (env?.SUPABASE_URL || env?.VITE_SUPABASE_URL || '').replace(/\/+$/, '');
    const supabaseAnonKey = env?.SUPABASE_ANON_KEY || env?.VITE_SUPABASE_ANON_KEY || '';
    if (!supabaseUrl || !supabaseAnonKey) {
      return jsonResponse({ error: 'Auth backend not configured' }, 503);
    }

    const authHeader = request.headers.get('Authorization') || '';
    const match = authHeader.match(/^Bearer\s+(.+)$/i);
    if (!match || !match[1]) {
      return jsonResponse({ error: 'Unauthorized' }, 401);
    }
    const accessToken = match[1].trim();

    const userRes = await fetch(`${supabaseUrl}/auth/v1/user`, {
      method: 'GET',
      headers: {
        apikey: supabaseAnonKey,
        Authorization: `Bearer ${accessToken}`,
      },
    });

    if (!userRes.ok) {
      return jsonResponse({ error: 'Invalid session' }, 401);
    }

    const userData = await userRes.json();
    const email = typeof userData?.email === 'string' ? userData.email.trim().toLowerCase() : '';
    if (!userData?.id || !email) {
      return jsonResponse({ error: 'Invalid user data' }, 401);
    }

    const rawName = userData?.user_metadata?.display_name || '';
    const name = typeof rawName === 'string' ? rawName.trim().slice(0, 100) : '';

    const payloadObj = {
      sub: String(userData.id),
      email,
      name,
      exp: Math.floor(Date.now() / 1000) + 60,
    };

    const encoder = new TextEncoder();
    const payloadB64 = toBase64Url(encoder.encode(JSON.stringify(payloadObj)));
    const sigB64 = await signHmacSha256(payloadB64, ssoSecret);
    const token = `${payloadB64}.${sigB64}`;

    const redirectUrl = `https://polidash.jp/auth/sso?token=${encodeURIComponent(token)}`;
    return jsonResponse({ redirectUrl }, 200);
  } catch (error) {
    console.error('sso-polidash error:', error?.message || error);
    return jsonResponse({ error: 'Internal server error' }, 500);
  }
}
