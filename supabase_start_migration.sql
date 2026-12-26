-- PoliStart (polistep.jp/start) データベース構築・マイグレーションSQL
-- PoliStep と同一の Supabase プロジェクト (1DB・1Auth) 上で運用します。

-- 1. start_profiles テーブル
-- ユーザーごとの出馬区分・告示予定日・公費負担試算条件を保存（1ユーザー1レコード）
CREATE TABLE IF NOT EXISTS public.start_profiles (
  user_id UUID PRIMARY KEY REFERENCES public.users(id) ON DELETE CASCADE,
  election_type TEXT NOT NULL DEFAULT 'city_assembly' CHECK (
    election_type IN (
      'town_assembly', 'town_mayor',
      'city_assembly', 'city_mayor',
      'designated_city_assembly', 'designated_city_mayor',
      'pref_assembly', 'governor'
    )
  ),
  municipality_name TEXT,
  notice_date DATE,
  voting_date DATE,
  poster_boards_count INTEGER NOT NULL DEFAULT 120 CHECK (poster_boards_count >= 0 AND poster_boards_count <= 20000),
  car_contract_type TEXT NOT NULL DEFAULT 'hire' CHECK (car_contract_type IN ('hire', 'individual', 'none')),
  estimated_valid_votes INTEGER CHECK (estimated_valid_votes IS NULL OR estimated_valid_votes > 0),
  seat_count INTEGER CHECK (seat_count IS NULL OR seat_count > 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. start_task_states テーブル
-- チェックリスト進捗・選管確定日でのカスタム期限・メモを保存
CREATE TABLE IF NOT EXISTS public.start_task_states (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  task_key TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'todo' CHECK (status IN ('todo', 'in_progress', 'done', 'not_applicable')),
  custom_due_date DATE,
  memo TEXT,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, task_key)
);

-- 3. updated_at 自動更新トリガー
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

DROP TRIGGER IF EXISTS trg_start_profiles_updated_at ON public.start_profiles;
CREATE TRIGGER trg_start_profiles_updated_at
  BEFORE UPDATE ON public.start_profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_start_task_states_updated_at ON public.start_task_states;
CREATE TRIGGER trg_start_task_states_updated_at
  BEFORE UPDATE ON public.start_task_states
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 4. RLS (Row Level Security)
-- Supabase Postgres Best Practices 準拠: (select auth.uid()) ラップで行ごとの関数再評価を防止
ALTER TABLE public.start_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.start_task_states ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can manage own start_profiles" ON public.start_profiles;
CREATE POLICY "Users can manage own start_profiles" ON public.start_profiles
  FOR ALL
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can manage own start_task_states" ON public.start_task_states;
CREATE POLICY "Users can manage own start_task_states" ON public.start_task_states
  FOR ALL
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);
