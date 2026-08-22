-- =============================================================
-- Seat guard fix — run once in the Supabase SQL Editor.
-- 1) Re-deploys create_booking WITH the seat check (older copies
--    of the function allowed bookings past 0 seats).
-- 2) Clamps any already-negative seat counts back to 0.
-- =============================================================

-- 1) Clamp negative seats to 0 on every departure row
update public.tours
   set departure_dates = coalesce((
         select jsonb_agg(
                  case when coalesce((d ->> 'seats')::integer, 0) < 0
                       then jsonb_set(d, '{seats}', '0')
                       else d end
                )
           from jsonb_array_elements(departure_dates) d
       ), '[]'::jsonb)
 where exists (
         select 1
           from jsonb_array_elements(departure_dates) d
          where coalesce((d ->> 'seats')::integer, 0) < 0
       );

-- 2) create_booking with an explicit no-oversell check
create or replace function public.create_booking(
  p_tour_id          bigint,
  p_departure_index  integer,
  p_first_name       text,
  p_last_name        text,
  p_email            text,
  p_phone            text,
  p_register_number  text default '',
  p_birth_date       text default '',
  p_passport_number  text default '',
  p_passport_expiry  text default '',
  p_adults           integer default 1,
  p_children         integer default 0,
  p_total_price      numeric default 0
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_tour        tours;
  v_dates       jsonb;
  v_dep         jsonb;
  v_seats_left  integer;
  v_needed      integer;
  v_reference   text;
begin
  select * into v_tour from public.tours where id = p_tour_id;
  if not found then
    raise exception 'Аялал олдсонгүй';
  end if;

  v_dates := coalesce(v_tour.departure_dates, '[]'::jsonb);
  if p_departure_index < 0 or p_departure_index >= jsonb_array_length(v_dates) then
    raise exception 'Сонгосон огноо олдсонгүй';
  end if;

  v_dep := v_dates -> p_departure_index;
  v_seats_left := coalesce((v_dep ->> 'seats')::integer, 0);
  v_needed := greatest(p_adults, 0) + greatest(p_children, 0);

  -- Never allow seats to go below zero
  if v_needed < 1 then
    raise exception 'Хамтагааны тоо буруу байна';
  end if;

  if v_seats_left < v_needed then
    raise exception 'Суудал хүрэлцэхгүй байна (Үлдсэн: %)', greatest(v_seats_left, 0);
  end if;

  -- Decrement seats on the selected departure date
  update public.tours
     set departure_dates = jsonb_set(
           v_dates,
           array[p_departure_index::text],
           jsonb_set(v_dep, '{seats}', to_jsonb(v_seats_left - v_needed))
         )
   where id = p_tour_id;

  -- Generate a unique MON-XXXXXX-XXX style reference
  loop
    v_reference := 'MON-'
      || lpad((floor(random() * 900000) + 100000)::text, 6, '0')
      || '-'
      || lpad((floor(random() * 900) + 100)::text, 3, '0');
    exit when not exists (
      select 1 from public.bookings where booking_reference = v_reference
    );
  end loop;

  insert into public.bookings (
    booking_reference, tour_id, tour_title, departure_date,
    first_name, last_name, email, phone,
    register_number, birth_date, passport_number, passport_expiry,
    adults, children, total_price, status
  ) values (
    v_reference, p_tour_id, v_tour.title, coalesce(v_dep ->> 'date', ''),
    p_first_name, p_last_name, p_email, p_phone,
    p_register_number, p_birth_date, p_passport_number, p_passport_expiry,
    p_adults, p_children, p_total_price, 'pending'
  );

  return jsonb_build_object('reference', v_reference);
end;
$$;
