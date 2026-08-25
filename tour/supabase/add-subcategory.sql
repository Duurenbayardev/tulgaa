-- Add subcategory column to tours table
ALTER TABLE public.tours
  ADD COLUMN IF NOT EXISTS subcategory text not null default '';

-- Migrate existing tours where type is a subcategory value
UPDATE public.tours
SET subcategory = type, type = 'Дотоод аялал'
WHERE type IN ('Морин аялал', 'Мото аялал', 'Хүүхдийн аялал', 'Үнэгүй аялал');
