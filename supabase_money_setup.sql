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
