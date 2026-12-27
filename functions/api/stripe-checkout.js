import { isAllowedOrigin, jsonResponse, stripeRequest, verifySupabaseUser } from './_stripe.js';

export async function onRequestPost({ request, env }) {
  try {
    if (!isAllowedOrigin(request, env)) {
      return jsonResponse({ error: 'Forbidden origin' }, 403);
    }

    if (!env?.STRIPE_SECRET_KEY || !env?.STRIPE_PRICE_ID_POLIREPORT_MONTHLY) {
      return jsonResponse(
        { error: 'オンライン決済機能は現在準備中です（キャンペーン期間中は無料です）。' },
        503
      );
    }

    const user = await verifySupabaseUser(request, env);
    if (!user) {
      return jsonResponse({ error: 'ログインが必要です。' }, 401);
    }

    const origin = new URL(request.url).origin;
    const session = await stripeRequest(env, '/checkout/sessions', {
      method: 'POST',
      idempotencyKey: `polireport_sub_${user.id}_${Date.now().toString(36).slice(0, 6)}`,
      body: {
        mode: 'subscription',
        customer_email: user.email || undefined,
        client_reference_id: user.id,
        line_items: [{ price: env.STRIPE_PRICE_ID_POLIREPORT_MONTHLY, quantity: 1 }],
        metadata: {
          app: 'polireport',
          plan: 'standard_monthly',
          user_id: user.id,
        },
        subscription_data: {
          metadata: {
            app: 'polireport',
            plan: 'standard_monthly',
            user_id: user.id,
          },
        },
        success_url: `${origin}/report/app?checkout=success`,
        cancel_url: `${origin}/report/app?checkout=cancel`,
      },
    });

    if (!session?.url) {
      return jsonResponse({ error: '決済画面URLの生成に失敗しました。' }, 502);
    }

    return jsonResponse({ id: session.id, url: session.url });
  } catch (err) {
    console.error('stripe-checkout error:', err?.message || err);
    return jsonResponse({ error: '決済セッションの作成に失敗しました。' }, 500);
  }
}
