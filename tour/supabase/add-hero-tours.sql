-- =============================================================
-- Hero tour picker: which 3 tours show in the home hero slider
-- Run once in the Supabase SQL Editor.
-- =============================================================

alter table public.site_settings
  add column if not exists hero_tour_ids jsonb not null default '[]'::jsonb;
