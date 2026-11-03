-- ============================================================
-- Personal tags system for saved documents & conversations
-- Run once in Supabase SQL Editor
-- ============================================================

-- 1. Tags (each user owns their own tags)
CREATE TABLE IF NOT EXISTS public.tags (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id     UUID NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
    name        TEXT NOT NULL CHECK (char_length(trim(name)) > 0),
    color       TEXT NOT NULL DEFAULT '#6366f1',
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (user_id, name)
);

-- 2. Links between a tag and a saved item
--    item_type: 'artifact' (saved_artifacts) | 'simulation' (simulation_summaries - chats & practice)
CREATE TABLE IF NOT EXISTS public.item_tags (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id     UUID NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
    tag_id      UUID NOT NULL REFERENCES public.tags(id) ON DELETE CASCADE,
    item_type   TEXT NOT NULL CHECK (item_type IN ('artifact', 'simulation')),
    item_id     TEXT NOT NULL,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (tag_id, item_type, item_id)
);

CREATE INDEX IF NOT EXISTS idx_tags_user      ON public.tags(user_id);
CREATE INDEX IF NOT EXISTS idx_item_tags_user ON public.item_tags(user_id);
CREATE INDEX IF NOT EXISTS idx_item_tags_item ON public.item_tags(item_type, item_id);

-- 3. Row Level Security - every user sees and edits ONLY their own data
ALTER TABLE public.tags      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.item_tags ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "tags_own" ON public.tags;
CREATE POLICY "tags_own" ON public.tags
    FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "item_tags_own" ON public.item_tags;
CREATE POLICY "item_tags_own" ON public.item_tags
    FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
