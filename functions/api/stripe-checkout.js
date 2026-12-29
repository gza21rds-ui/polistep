import { isAllowedOrigin, jsonResponse, stripeRequest, verifySupabaseUser } from './_stripe.js';

const DEFAULT_TRIAL_DAYS = 90;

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

    // 既存契約・過去のトライアル履歴をユーザー本人の JWT（SELECT RLS 適用）で照会
    let existingSub = null;
    const authHeader = request.headers.get('Authorization') || '';
    const supabaseUrl = (env?.SUPABASE_URL || env?.VITE_SUPABASE_URL || '').replace(/\/$/, '');
    const supabaseAnonKey = env?.SUPABASE_ANON_KEY || env?.VITE_SUPABASE_ANON_KEY || '';
    if (supabaseUrl && supabaseAnonKey && authHeader.startsWith('Bearer ')) {
      const subRes = await fetch(
        `${supabaseUrl}/rest/v1/money_subscriptions?select=stripe_customer_id,plan_code,status&limit=1`,
        {
          headers: {
            Authorization: authHeader,
            apikey: supabaseAnonKey,
          },
        }
      ).catch(() => null);
      if (subRes && subRes.ok) {
        const rows = await subRes.json().catch(() => []);
        existingSub = rows?.[0] || null;
      }
    }

    if (existingSub && ['active', 'trialing'].includes(existingSub.status)) {
      return jsonResponse(
        {
          error:
            'すでにスタンダードプランをご利用中（または無料トライアル中）です。「契約管理」からご確認ください。',
          code: 'ALREADY_SUBSCRIBED',
        },
        409
      );
    }

    const parsedTrialDays = Number(env?.STRIPE_TRIAL_DAYS);
    const trialDays =
      Number.isFinite(parsedTrialDays) && parsedTrialDays > 0
        ? Math.floor(parsedTrialDays)
        : DEFAULT_TRIAL_DAYS;

    const existingCustomerId = existingSub?.stripe_customer_id || '';
    const origin = new URL(request.url).origin;

    const subscriptionData = {
      metadata: {
        app: 'polireport',
        plan: 'standard_monthly',
        user_id: user.id,
      },
    };

    // 初回申込時のみ 90日（約3ヶ月）無料トライアルを付与（再契約時の重複トライアル防止）
    if (!existingCustomerId) {
      subscriptionData.trial_period_days = trialDays;
      subscriptionData.trial_settings = {
        end_behavior: {
          missing_payment_method: 'cancel',
        },
      };
    }

    const checkoutBody = {
      mode: 'subscription',
      locale: 'ja',
      payment_method_collection: 'always',
      client_reference_id: user.id,
      line_items: [{ price: env.STRIPE_PRICE_ID_POLIREPORT_MONTHLY, quantity: 1 }],
      metadata: {
        app: 'polireport',
        plan: 'standard_monthly',
        user_id: user.id,
      },
      subscription_data: subscriptionData,
      success_url: `${origin}/report/app?checkout=success`,
      cancel_url: `${origin}/report/app?checkout=cancel`,
    };

    if (existingCustomerId) {
      checkoutBody.customer = existingCustomerId;
    } else if (user.email) {
      checkoutBody.customer_email = user.email;
    }

    const session = await stripeRequest(env, '/checkout/sessions', {
      method: 'POST',
      idempotencyKey: `polireport_sub_${user.id}_${Date.now().toString(36).slice(0, 6)}`,
      body: checkoutBody,
    });

    if (!session?.url) {
      return jsonResponse({ error: '決済画面URLの生成に失敗しました。' }, 502);
    }

    return jsonResponse({
      id: session.id,
      url: session.url,
      trial_days: existingCustomerId ? 0 : trialDays,
    });
  } catch (err) {
    console.error('stripe-checkout error:', err?.message || err);
    return jsonResponse({ error: '決済セッションの作成に失敗しました。' }, 500);
  }
}
