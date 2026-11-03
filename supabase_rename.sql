-- ============================================================
-- Rename saved documents / conversations / practice summaries
-- Run once in Supabase SQL Editor
-- ============================================================

-- 1. Custom name for practice summaries
--    (their "cluster" field must stay unchanged so "continue practice" keeps working)
ALTER TABLE public.simulation_summaries
    ADD COLUMN IF NOT EXISTS custom_title TEXT;

-- 2. Allow every user to UPDATE only their own rows
DROP POLICY IF EXISTS "saved_artifacts_update_own" ON public.saved_artifacts;
CREATE POLICY "saved_artifacts_update_own" ON public.saved_artifacts
    FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "simulation_summaries_update_own" ON public.simulation_summaries;
CREATE POLICY "simulation_summaries_update_own" ON public.simulation_summaries
    FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
