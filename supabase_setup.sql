-- PoliStep専用 データベース構築SQL
-- このSQLをSupabaseダッシュボードの「SQL Editor」で実行してください。

-- 1. users テーブル
-- ユーザー（候補者）の権限や情報を管理するテーブル
CREATE TABLE IF NOT EXISTS public.users (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  role TEXT NOT NULL CHECK (role IN ('admin')),
  display_name TEXT,
  team_id UUID, -- 管理者(admin)のidと同じUUIDを入れてチームを識別する
  election_date DATE,
  target_votes INTEGER,
  target_visits INTEGER,
  target_flyers INTEGER,
  target_actions INTEGER,
  referral_source TEXT, -- 認知経路（どこでサービスを知ったか）
  signup_service TEXT NOT NULL DEFAULT 'polistep', -- 新規登録元サービス（polistep / polistart / polireport）
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 既存DB用 マイグレーション（既にテーブルを作成済みの場合に実行）
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS referral_source TEXT;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS signup_service TEXT NOT NULL DEFAULT 'polistep';
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS is_test BOOLEAN NOT NULL DEFAULT false;

-- オーナー専用管理画面（/owner）向け非公開スキーマ・RPC は
-- マイグレーション add_owner_management_and_referral_source で適用済み。

-- 2. pins テーブル
-- 地図上に打たれたピンの情報を管理するテーブル
CREATE TABLE IF NOT EXISTS public.pins (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  team_id UUID NOT NULL, -- どの候補者の地図のピンか
  lat DOUBLE PRECISION NOT NULL,
  lng DOUBLE PRECISION NOT NULL,
  type TEXT NOT NULL, -- 例: 'visited', 'absent', 'support'
  memo TEXT,
  action_count INTEGER DEFAULT 1,
  created_by UUID REFERENCES public.users(id), -- NULLの場合は匿名スタッフ
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 3. RLS (Row Level Security) の設定
-- セキュリティのため、各テーブルのアクセス権限を設定します。

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pins ENABLE ROW LEVEL SECURITY;

-- usersテーブルのアクセス権限
DROP POLICY IF EXISTS "Users can read own team users" ON public.users;
CREATE POLICY "Users can read own team users" ON public.users
  FOR SELECT USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can insert their own profile" ON public.users;
CREATE POLICY "Users can insert their own profile" ON public.users
  FOR INSERT WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "Users can update their own profile" ON public.users;
CREATE POLICY "Users can update their own profile" ON public.users
  FOR UPDATE USING (auth.uid() = id);

-- pinsテーブルのアクセス権限（team_id スコープの RLS 保護）
-- 共有マップURL(/m/:teamId)保有者のみ x-team-id ヘッダー経由で対象チームに限定アクセス可能。
-- team_id を知らない第三者による全陣営ピンの一括読み取り・無差別改ざんを防止します。
CREATE OR REPLACE FUNCTION public.request_team_id()
RETURNS TEXT
LANGUAGE sql
STABLE
AS $$
  SELECT COALESCE(
    NULLIF(current_setting('request.headers', true)::json->>'x-team-id', ''),
    ''
  );
$$;

DROP POLICY IF EXISTS "Anyone can read pins by team_id" ON public.pins;
DROP POLICY IF EXISTS "Scoped read pins by team_id" ON public.pins;
CREATE POLICY "Scoped read pins by team_id" ON public.pins
  FOR SELECT USING (
    auth.uid() = team_id
    OR team_id::text = public.request_team_id()
    OR EXISTS (
      SELECT 1 FROM public.users u
      WHERE u.id = auth.uid() AND u.team_id = pins.team_id
    )
  );

DROP POLICY IF EXISTS "Anyone can insert pins" ON public.pins;
DROP POLICY IF EXISTS "Scoped insert pins by team_id" ON public.pins;
CREATE POLICY "Scoped insert pins by team_id" ON public.pins
  FOR INSERT WITH CHECK (
    auth.uid() = team_id
    OR team_id::text = public.request_team_id()
    OR EXISTS (
      SELECT 1 FROM public.users u
      WHERE u.id = auth.uid() AND u.team_id = pins.team_id
    )
  );

-- ピンの削除はチーム管理者（オーナー）のみ許可（未認証ユーザーによる全ピン削除を防止）
DROP POLICY IF EXISTS "Anyone can delete pins" ON public.pins;
DROP POLICY IF EXISTS "Team owner can delete pins" ON public.pins;
CREATE POLICY "Team owner can delete pins" ON public.pins
  FOR DELETE USING (auth.uid() = team_id);

DROP POLICY IF EXISTS "Anyone can update pins" ON public.pins;
DROP POLICY IF EXISTS "Scoped update pins by team_id" ON public.pins;
CREATE POLICY "Scoped update pins by team_id" ON public.pins
  FOR UPDATE USING (
    auth.uid() = team_id
    OR team_id::text = public.request_team_id()
    OR EXISTS (
      SELECT 1 FROM public.users u
      WHERE u.id = auth.uid() AND u.team_id = pins.team_id
    )
  )
  WITH CHECK (
    auth.uid() = team_id
    OR team_id::text = public.request_team_id()
    OR EXISTS (
      SELECT 1 FROM public.users u
      WHERE u.id = auth.uid() AND u.team_id = pins.team_id
    )
  );

-- 以前の誤ったポリシーがあれば削除
DROP POLICY IF EXISTS "Authenticated users can update pins" ON public.pins;

-- Realtimeの有効化 (地図での即時反映のため)
BEGIN;
  DROP PUBLICATION IF EXISTS supabase_realtime;
  CREATE PUBLICATION supabase_realtime;
COMMIT;
ALTER PUBLICATION supabase_realtime ADD TABLE public.pins;
