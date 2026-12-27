import { isAllowedOrigin, jsonResponse, stripeRequest, verifySupabaseUser } from './_stripe.js';

export async function onRequestPost({ request, env }) {
  try {
    if (!isAllowedOrigin(request, env)) {
      return jsonResponse({ error: 'Forbidden origin' }, 403);
    }

    const supabaseUrl = (env?.SUPABASE_URL || env?.VITE_SUPABASE_URL || '').replace(/\/$/, '');
    const serviceKey = env?.SUPABASE_SERVICE_ROLE_KEY;
    if (!env?.STRIPE_SECRET_KEY || !supabaseUrl || !serviceKey) {
      return jsonResponse({ error: 'カスタマーポータルは現在準備中です。' }, 503);
    }

    const user = await verifySupabaseUser(request, env);
    if (!user) {
      return jsonResponse({ error: 'ログインが必要です。' }, 401);
    }

    const subRes = await fetch(
      `${supabaseUrl}/rest/v1/money_subscriptions?user_id=eq.${encodeURIComponent(user.id)}&select=stripe_customer_id&limit=1`,
      {
        headers: {
          Authorization: `Bearer ${serviceKey}`,
          apikey: serviceKey,
        },
      }
    );
    const rows = subRes.ok ? await subRes.json().catch(() => []) : [];
    const customerId = rows?.[0]?.stripe_customer_id;

    if (!customerId) {
      return jsonResponse({ error: '有効な有料プラン契約が見つかりません。' }, 404);
    }

    const origin = new URL(request.url).origin;
    const portalBody = {
      customer: customerId,
      return_url: `${origin}/report/app`,
    };
    if (env?.STRIPE_PORTAL_CONFIGURATION_ID) {
      portalBody.configuration = env.STRIPE_PORTAL_CONFIGURATION_ID;
    }

    const portalSession = await stripeRequest(env, '/billing_portal/sessions', {
      method: 'POST',
      body: portalBody,
    });

    if (!portalSession?.url) {
      return jsonResponse({ error: 'ポータルURLの作成に失敗しました。' }, 502);
    }

    return jsonResponse({ url: portalSession.url });
  } catch (err) {
    console.error('stripe-portal error:', err?.message || err);
    return jsonResponse({ error: 'カスタマーポータルの起動に失敗しました。' }, 500);
  }
}
