import { jsonResponse, stripeRequest, verifyStripeWebhookSignature } from './_stripe.js';

async function upsertSubscription(env, payload) {
  const supabaseUrl = (env?.SUPABASE_URL || env?.VITE_SUPABASE_URL || '').replace(/\/$/, '');
  const serviceKey = env?.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceKey) {
    throw new Error('SUPABASE_SERVICE_ROLE_KEY is missing');
  }

  const res = await fetch(`${supabaseUrl}/rest/v1/money_subscriptions?on_conflict=user_id`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${serviceKey}`,
      apikey: serviceKey,
      Prefer: 'resolution=merge-duplicates,return=minimal',
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Supabase upsert failed (${res.status}): ${errText.slice(0, 200)}`);
  }
}

export async function onRequestPost({ request, env }) {
  const webhookSecret = env?.STRIPE_WEBHOOK_SECRET;
  if (!webhookSecret || !env?.STRIPE_SECRET_KEY) {
    return jsonResponse({ error: 'Webhook is not configured' }, 503);
  }

  const rawBody = await request.text();
  const sigHeader = request.headers.get('stripe-signature');
  const valid = await verifyStripeWebhookSignature(rawBody, sigHeader, webhookSecret);
  if (!valid) {
    return jsonResponse({ error: 'Invalid Stripe signature' }, 400);
  }

  let event;
  try {
    event = JSON.parse(rawBody);
  } catch {
    return jsonResponse({ error: 'Invalid JSON payload' }, 400);
  }

  try {
    const type = event?.type;
    let subscriptionId = null;

    if (type === 'checkout.session.completed') {
      const sessionId = event?.data?.object?.id;
      if (!sessionId) return jsonResponse({ error: 'Missing session ID' }, 400);
      const freshSession = await stripeRequest(
        env,
        `/checkout/sessions/${encodeURIComponent(sessionId)}`
      );
      if (freshSession?.metadata?.app !== 'polireport' || freshSession?.mode !== 'subscription') {
        return jsonResponse({ received: true, ignored: 'not_polireport_subscription' });
      }
      subscriptionId =
        typeof freshSession.subscription === 'string'
          ? freshSession.subscription
          : freshSession.subscription?.id;
    } else if (
      type === 'customer.subscription.updated' ||
      type === 'customer.subscription.deleted'
    ) {
      subscriptionId = event?.data?.object?.id;
    } else {
      return jsonResponse({ received: true, ignored: type });
    }

    if (!subscriptionId) {
      return jsonResponse({ received: true, ignored: 'no_subscription_id' });
    }

    // 常に最新の Subscription を Stripe から再取得
    const sub = await stripeRequest(
      env,
      `/subscriptions/${encodeURIComponent(subscriptionId)}`
    );
    const userId = sub?.metadata?.user_id;
    if (!userId || sub?.metadata?.app !== 'polireport') {
      return jsonResponse({ received: true, ignored: 'missing_polireport_metadata' });
    }

    const periodEndTs =
      sub.status === 'trialing'
        ? sub.trial_end || sub.current_period_end
        : sub.current_period_end || sub.trial_end;
    const periodEnd = periodEndTs
      ? new Date(periodEndTs * 1000).toISOString()
      : null;

    await upsertSubscription(env, {
      user_id: userId,
      stripe_customer_id: typeof sub.customer === 'string' ? sub.customer : sub.customer?.id,
      stripe_subscription_id: sub.id,
      plan_code: ['active', 'trialing'].includes(sub.status) ? 'standard' : 'free',
      status: sub.status || 'incomplete',
      current_period_end: periodEnd,
      cancel_at_period_end: Boolean(sub.cancel_at_period_end),
      updated_at: new Date().toISOString(),
    });

    return jsonResponse({ received: true });
  } catch (err) {
    console.error('stripe-webhook error:', err?.message || err);
    return jsonResponse({ error: 'Webhook processing failed' }, 500);
  }
}
