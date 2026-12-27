const STRIPE_API_BASE = 'https://api.stripe.com/v1';
const WEBHOOK_TOLERANCE_SECONDS = 300;
const ALLOWED_ORIGINS = ['https://polistep.jp', 'https://www.polistep.jp'];

export function isAllowedOrigin(request, env) {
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

export function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

function appendFormParams(params, value, prefix = '') {
  if (value === undefined || value === null) return;
  if (Array.isArray(value)) {
    value.forEach((item, index) => appendFormParams(params, item, `${prefix}[${index}]`));
    return;
  }
  if (typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) {
      appendFormParams(params, v, prefix ? `${prefix}[${k}]` : k);
    }
    return;
  }
  params.append(prefix, String(value));
}

export async function stripeRequest(env, path, { method = 'GET', body, idempotencyKey } = {}) {
  const secretKey = env?.STRIPE_SECRET_KEY;
  if (!secretKey) throw new Error('STRIPE_SECRET_KEY is not configured');

  const headers = { Authorization: `Bearer ${secretKey}` };
  if (idempotencyKey) headers['Idempotency-Key'] = idempotencyKey;

  let encodedBody;
  if (body && method === 'POST') {
    headers['Content-Type'] = 'application/x-www-form-urlencoded';
    const params = new URLSearchParams();
    appendFormParams(params, body);
    encodedBody = params.toString();
  }

  const res = await fetch(`${STRIPE_API_BASE}${path}`, {
    method,
    headers,
    body: encodedBody,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error?.message || `Stripe API error (${res.status})`);
  }
  return data;
}

function hexFromBytes(bytes) {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function timingSafeEqualStr(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export async function verifyStripeWebhookSignature(rawBody, signatureHeader, webhookSecret) {
  if (!signatureHeader || !webhookSecret) return false;

  let timestamp = '';
  const signatures = [];
  for (const part of signatureHeader.split(',')) {
    const trimmed = part.trim();
    const eqIndex = trimmed.indexOf('=');
    if (eqIndex <= 0) continue;
    const key = trimmed.slice(0, eqIndex);
    const val = trimmed.slice(eqIndex + 1);
    if (key === 't') timestamp = val;
    if (key === 'v1') signatures.push(val);
  }

  const tsNum = Number(timestamp);
  if (!timestamp || !Number.isFinite(tsNum) || signatures.length === 0) return false;
  const nowSec = Math.floor(Date.now() / 1000);
  if (Math.abs(nowSec - tsNum) > WEBHOOK_TOLERANCE_SECONDS) return false;

  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(webhookSecret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sigBytes = await crypto.subtle.sign('HMAC', key, encoder.encode(`${timestamp}.${rawBody}`));
  const expectedHex = hexFromBytes(new Uint8Array(sigBytes));

  return signatures.some((sig) => timingSafeEqualStr(sig, expectedHex));
}

export async function verifySupabaseUser(request, env) {
  const authHeader = request.headers.get('Authorization') || '';
  if (!authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  if (!token) return null;

  const supabaseUrl = (env?.SUPABASE_URL || env?.VITE_SUPABASE_URL || '').replace(/\/$/, '');
  const supabaseAnonKey = env?.SUPABASE_ANON_KEY || env?.VITE_SUPABASE_ANON_KEY || '';
  if (!supabaseUrl || !supabaseAnonKey) return null;

  const res = await fetch(`${supabaseUrl}/auth/v1/user`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
      apikey: supabaseAnonKey,
    },
  });
  if (!res.ok) return null;
  const user = await res.json().catch(() => null);
  return user?.id ? user : null;
}
