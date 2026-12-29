-- PoliMoney (polistep.jp/money) データベース構築・マイグレーションSQL
-- PoliStep / PoliStart と同一の Supabase プロジェクト (1DB・1Auth) 上で運用します。
-- すべてのテーブルと領収書 Storage バケットは厳格な本人限定 RLS (auth.uid() = user_id) で保護されます。

-- 1. money_organizations テーブル（政治団体設定）
CREATE TABLE IF NOT EXISTS public.money_organizations (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  org_type TEXT NOT NULL DEFAULT 'fund_management' CHECK (
    org_type IN ('fund_management', 'other_group', 'diet_related')
  ),
  fiscal_year INTEGER NOT NULL DEFAULT 2026 CHECK (fiscal_year >= 2020 AND fiscal_year <= 2100),
  carryover_amount INTEGER NOT NULL DEFAULT 0 CHECK (carryover_amount >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. money_transactions テーブル（収支明細）
CREATE TABLE IF NOT EXISTS public.money_transactions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  org_id UUID REFERENCES public.money_organizations(id) ON DELETE CASCADE NOT NULL,
  fiscal_year INTEGER NOT NULL CHECK (fiscal_year >= 2020 AND fiscal_year <= 2100),
  tx_type TEXT NOT NULL CHECK (tx_type IN ('expense', 'income')),
  tx_date DATE NOT NULL,
  amount INTEGER NOT NULL CHECK (amount > 0),
  category_code TEXT NOT NULL,
  purpose TEXT NOT NULL DEFAULT '',
  counterparty_name TEXT NOT NULL DEFAULT '',
  counterparty_address TEXT NOT NULL DEFAULT '',
  counterparty_occupation TEXT DEFAULT '',
  receipt_path TEXT, -- Private Storage path: {user_id}/{uuid}.jpg
  ai_classified BOOLEAN NOT NULL DEFAULT false,
  memo TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. インデックス
CREATE INDEX IF NOT EXISTS idx_money_org_user_id
  ON public.money_organizations (user_id);

CREATE INDEX IF NOT EXISTS idx_money_tx_user_year
  ON public.money_transactions (user_id, fiscal_year, tx_date DESC);

CREATE INDEX IF NOT EXISTS idx_money_tx_org_id
  ON public.money_transactions (org_id);

-- 4. updated_at 自動更新トリガー
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_money_organizations_updated_at ON public.money_organizations;
CREATE TRIGGER trg_money_organizations_updated_at
  BEFORE UPDATE ON public.money_organizations
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_money_transactions_updated_at ON public.money_transactions;
CREATE TRIGGER trg_money_transactions_updated_at
  BEFORE UPDATE ON public.money_transactions
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 5. RLS (Row Level Security)
-- Supabase Postgres Best Practices 準拠: (select auth.uid()) ラップで行ごとの関数再評価を防止
ALTER TABLE public.money_organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.money_transactions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Owner only money_organizations" ON public.money_organizations;
CREATE POLICY "Owner only money_organizations" ON public.money_organizations
  FOR ALL
  TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Owner only money_transactions" ON public.money_transactions;
CREATE POLICY "Owner only money_transactions" ON public.money_transactions
  FOR ALL
  TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

-- 6. Storage バケット (money-receipts: Private)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'money-receipts',
  'money-receipts',
  false,
  5242880, -- 5MB
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE
SET
  public = false,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Storage RLS: 本人フォルダ ({auth.uid()}/...) のみ読み書き削除可能
DROP POLICY IF EXISTS "Owner select money receipts" ON storage.objects;
CREATE POLICY "Owner select money receipts" ON storage.objects
  FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'money-receipts'
    AND (storage.foldername(name))[1] = (select auth.uid())::text
  );

DROP POLICY IF EXISTS "Owner insert money receipts" ON storage.objects;
CREATE POLICY "Owner insert money receipts" ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'money-receipts'
    AND (storage.foldername(name))[1] = (select auth.uid())::text
  );

DROP POLICY IF EXISTS "Owner update money receipts" ON storage.objects;
CREATE POLICY "Owner update money receipts" ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'money-receipts'
    AND (storage.foldername(name))[1] = (select auth.uid())::text
  )
  WITH CHECK (
    bucket_id = 'money-receipts'
    AND (storage.foldername(name))[1] = (select auth.uid())::text
  );

DROP POLICY IF EXISTS "Owner delete money receipts" ON storage.objects;
CREATE POLICY "Owner delete money receipts" ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'money-receipts'
    AND (storage.foldername(name))[1] = (select auth.uid())::text
  );

-- 7. money_ocr_usage テーブル（AI-OCR 回数制限・攻撃予防ログ）
CREATE TABLE IF NOT EXISTS public.money_ocr_usage (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  usage_month TEXT NOT NULL, -- JST YYYY-MM
  ip_hash TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_money_ocr_usage_user_month
  ON public.money_ocr_usage (user_id, usage_month, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_money_ocr_usage_ip_created
  ON public.money_ocr_usage (ip_hash, created_at DESC);

-- RLS: 本人SELECTのみ許可（INSERT/UPDATE/DELETEはRPC経由のみ・直接改ざん禁止）
ALTER TABLE public.money_ocr_usage ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Owner select money_ocr_usage" ON public.money_ocr_usage;
CREATE POLICY "Owner select money_ocr_usage" ON public.money_ocr_usage
  FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = user_id);

-- 8. AI-OCR 利用枠照会 RPC
CREATE OR REPLACE FUNCTION public.get_money_ocr_quota()
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_month TEXT := to_char(now() AT TIME ZONE 'Asia/Tokyo', 'YYYY-MM');
  v_limit INTEGER := 10;
  v_used INTEGER := 0;
  v_is_standard BOOLEAN := false;
BEGIN
  IF v_user_id IS NULL THEN
    RETURN jsonb_build_object(
      'authenticated', false,
      'used', 0,
      'limit', v_limit,
      'remaining', 0,
      'usage_month', v_month,
      'plan_code', 'free'
    );
  END IF;

  SELECT EXISTS (
    SELECT 1
      FROM public.money_subscriptions
     WHERE user_id = v_user_id
       AND plan_code = 'standard'
       AND status IN ('active', 'trialing')
  ) INTO v_is_standard;

  IF v_is_standard THEN
    v_limit := 100;
  END IF;

  SELECT COUNT(*)::INTEGER
    INTO v_used
    FROM public.money_ocr_usage
   WHERE user_id = v_user_id
     AND usage_month = v_month;

  RETURN jsonb_build_object(
    'authenticated', true,
    'used', v_used,
    'limit', v_limit,
    'remaining', GREATEST(0, v_limit - v_used),
    'usage_month', v_month,
    'plan_code', CASE WHEN v_is_standard THEN 'standard' ELSE 'free' END
  );
END;
$$;

-- 9. AI-OCR 利用枠消費・多層レート制限 RPC
CREATE OR REPLACE FUNCTION public.consume_money_ocr_quota(
  p_ip_hash TEXT DEFAULT '',
  p_monthly_limit INTEGER DEFAULT 10,
  p_minute_limit INTEGER DEFAULT 3,
  p_ip_daily_limit INTEGER DEFAULT 30
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_month TEXT := to_char(now() AT TIME ZONE 'Asia/Tokyo', 'YYYY-MM');
  v_used INTEGER := 0;
  v_recent_user_count INTEGER := 0;
  v_recent_ip_count INTEGER := 0;
  v_usage_id UUID;
  v_ip_hash TEXT := COALESCE(NULLIF(trim(p_ip_hash), ''), '');
BEGIN
  IF v_user_id IS NULL THEN
    RETURN jsonb_build_object('allowed', false, 'reason', 'unauthenticated');
  END IF;

  -- 並列リクエストによる無料枠突破を防ぐユーザー単位トランザクションロック
  PERFORM pg_advisory_xact_lock(hashtext('money_ocr:' || v_user_id::text));

  -- 1分間バースト制限（連打・スクリプト攻撃予防）
  SELECT COUNT(*)::INTEGER
    INTO v_recent_user_count
    FROM public.money_ocr_usage
   WHERE user_id = v_user_id
     AND created_at >= now() - interval '1 minute';

  IF v_recent_user_count >= p_minute_limit THEN
    RETURN jsonb_build_object(
      'allowed', false,
      'reason', 'rate_limited_minute',
      'usage_month', v_month
    );
  END IF;

  -- 同一IP 24時間制限（複数捨てアカウントによる攻撃予防）
  IF v_ip_hash <> '' THEN
    SELECT COUNT(*)::INTEGER
      INTO v_recent_ip_count
      FROM public.money_ocr_usage
     WHERE ip_hash = v_ip_hash
       AND created_at >= now() - interval '24 hours';

    IF v_recent_ip_count >= p_ip_daily_limit THEN
      RETURN jsonb_build_object(
        'allowed', false,
        'reason', 'rate_limited_ip',
        'usage_month', v_month
      );
    END IF;
  END IF;

  -- 月間無料枠チェック（JST YYYY-MM）
  SELECT COUNT(*)::INTEGER
    INTO v_used
    FROM public.money_ocr_usage
   WHERE user_id = v_user_id
     AND usage_month = v_month;

  IF v_used >= p_monthly_limit THEN
    RETURN jsonb_build_object(
      'allowed', false,
      'reason', 'monthly_limit_exceeded',
      'used', v_used,
      'limit', p_monthly_limit,
      'remaining', 0,
      'usage_month', v_month
    );
  END IF;

  INSERT INTO public.money_ocr_usage (user_id, usage_month, ip_hash)
  VALUES (v_user_id, v_month, v_ip_hash)
  RETURNING id INTO v_usage_id;

  v_used := v_used + 1;

  RETURN jsonb_build_object(
    'allowed', true,
    'usage_id', v_usage_id,
    'used', v_used,
    'limit', p_monthly_limit,
    'remaining', GREATEST(0, p_monthly_limit - v_used),
    'usage_month', v_month
  );
END;
$$;

-- 10. AI-OCR 失敗時の無料枠返還 RPC（service_role 専用）
DROP FUNCTION IF EXISTS public.refund_money_ocr_quota(UUID);

CREATE OR REPLACE FUNCTION public.refund_money_ocr_quota(
  p_usage_id UUID,
  p_user_id UUID DEFAULT NULL
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_user_id UUID := COALESCE(p_user_id, auth.uid());
  v_deleted INTEGER := 0;
BEGIN
  IF p_usage_id IS NULL THEN
    RETURN false;
  END IF;

  IF v_user_id IS NOT NULL THEN
    DELETE FROM public.money_ocr_usage
     WHERE id = p_usage_id
       AND user_id = v_user_id;
  ELSE
    DELETE FROM public.money_ocr_usage
     WHERE id = p_usage_id;
  END IF;

  GET DIAGNOSTICS v_deleted = ROW_COUNT;
  RETURN v_deleted > 0;
END;
$$;

REVOKE ALL ON FUNCTION public.get_money_ocr_quota() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.consume_money_ocr_quota(TEXT, INTEGER, INTEGER, INTEGER) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.refund_money_ocr_quota(UUID, UUID) FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.get_money_ocr_quota() TO authenticated;
GRANT EXECUTE ON FUNCTION public.consume_money_ocr_quota(TEXT, INTEGER, INTEGER, INTEGER) TO authenticated;
GRANT EXECUTE ON FUNCTION public.refund_money_ocr_quota(UUID, UUID) TO service_role;

-- 11. PoliReport Stripe サブスクリプション状態テーブル（2027年4月以降の有償化用）
CREATE TABLE IF NOT EXISTS public.money_subscriptions (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  stripe_customer_id TEXT UNIQUE,
  stripe_subscription_id TEXT UNIQUE,
  plan_code TEXT NOT NULL DEFAULT 'free' CHECK (plan_code IN ('free', 'standard')),
  status TEXT NOT NULL DEFAULT 'inactive',
  current_period_end TIMESTAMPTZ,
  cancel_at_period_end BOOLEAN NOT NULL DEFAULT false,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.money_subscriptions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can read own money subscription" ON public.money_subscriptions;
CREATE POLICY "Users can read own money subscription"
  ON public.money_subscriptions
  FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = user_id);

-- 書き込みは Stripe Webhook（service_role）のみ許可
REVOKE INSERT, UPDATE, DELETE ON public.money_subscriptions FROM anon, authenticated;
