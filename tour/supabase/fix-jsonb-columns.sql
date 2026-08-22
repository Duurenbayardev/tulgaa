-- Run this ONCE in the Supabase SQL Editor if you created tours BEFORE
-- the double-encoding fix. It re-parses jsonb columns that were stored
-- as strings (e.g. "[{...}]" instead of a real array) back into arrays.
-- Safe to run multiple times: only string-typed values are converted.

update public.tours
   set images = case when jsonb_typeof(images) = 'string' then (images #>> '{}')::jsonb else images end,
       departure_dates = case when jsonb_typeof(departure_dates) = 'string' then (departure_dates #>> '{}')::jsonb else departure_dates end,
       itinerary = case when jsonb_typeof(itinerary) = 'string' then (itinerary #>> '{}')::jsonb else itinerary end,
       included = case when jsonb_typeof(included) = 'string' then (included #>> '{}')::jsonb else included end,
       additional_info = case when jsonb_typeof(additional_info) = 'string' then (additional_info #>> '{}')::jsonb else additional_info end;
