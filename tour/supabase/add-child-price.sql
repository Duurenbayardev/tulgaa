-- Run this ONCE in the Supabase SQL Editor to add the child price column
-- for tours that were created before it existed.

alter table public.tours add column if not exists child_price numeric(16,2) not null default 0;
