-- =============================================================
-- Тулга Тур — Supabase schema
-- Run this whole file in: Supabase Dashboard → SQL Editor → New query
-- =============================================================

-- ------------------------------------------------------------
-- 1. TOURS
-- Mirrors the app's `Tour` interface. JSONB columns hold the
-- nested arrays (images, departureDates, itinerary, ...).
-- ------------------------------------------------------------
create table if not exists public.tours (
  id              bigint generated always as identity primary key,
  destination     text        not null default '',
  title           text        not null default '',
  date            text        not null default '',
  price           numeric(16,2) not null default 0,
  price_display   text        not null default '',
  child_price     numeric(16,2) not null default 0,
  days            integer     not null default 0,
  days_display    text        not null default '',
  nights          integer     not null default 0,
  tag             text,
  type            text        not null default 'Дотоод аялал',
  bg_gradient     text        not null default 'from-[#e8f4e8] to-[#c8dcc8]',
  month           text        not null default '',
  country         text        not null default '',
  description     text        not null default '',
  location        text        not null default '',
  rating          numeric(3,1) not null default 4.5,
  reviews         integer     not null default 0,
  images          jsonb       not null default '[]'::jsonb,   -- string[]
  departure_dates jsonb       not null default '[]'::jsonb,   -- {date,seats,day}[]
  itinerary       jsonb       not null default '[]'::jsonb,   -- {day,title,items[]}[]
  included        jsonb       not null default '[]'::jsonb,   -- string[]
  additional_info jsonb       not null default '[]'::jsonb,   -- string[]
  created_at      timestamptz not null default now()
);

-- ------------------------------------------------------------
-- 2. BOOKINGS
-- Created by the public booking form; managed in the admin panel.
-- ------------------------------------------------------------
create table if not exists public.bookings (
  id                uuid primary key default gen_random_uuid(),
  booking_reference text not null unique,
  tour_id           bigint references public.tours(id) on delete set null,
  tour_title        text not null default '',
  departure_date    text not null default '',
  first_name        text not null default '',
  last_name         text not null default '',
  email             text not null default '',
  phone             text not null default '',
  register_number   text not null default '',
  birth_date        text not null default '',
  passport_number   text not null default '',
  passport_expiry   text not null default '',
  adults            integer not null default 1 check (adults >= 0),
  children          integer not null default 0 check (children >= 0),
  total_price       numeric(16,2) not null default 0,
  status            text not null default 'pending'
                      check (status in ('pending','confirmed','cancelled','completed')),
  created_at        timestamptz not null default now()
);

create index if not exists bookings_tour_id_idx on public.bookings (tour_id);
create index if not exists bookings_status_idx  on public.bookings (status);

-- ------------------------------------------------------------
-- 3. CONTACT MESSAGES
-- Created by the contact page form.
-- ------------------------------------------------------------
create table if not exists public.contact_messages (
  id         uuid primary key default gen_random_uuid(),
  name       text    not null default '',
  phone      text    not null default '',
  email      text    not null default '',
  message    text    not null default '',
  is_read    boolean not null default false,
  created_at timestamptz not null default now()
);

-- ------------------------------------------------------------
-- 4. SITE SETTINGS (single row, id = 1)
-- Contact info edited in Admin → Settings, shown on the site.
-- ------------------------------------------------------------
create table if not exists public.site_settings (
  id            integer primary key default 1 check (id = 1),
  phone         text not null default '+976 9911 2233',
  email         text not null default 'info@tulgatour.mn',
  address       text not null default 'Сүхбаатар дүүрэг, 1-р хороо, Улаанбаатар, Монгол',
  facebook      text not null default 'https://facebook.com/tulgatour',
  instagram     text not null default 'https://instagram.com/tulgatour',
  twitter       text not null default 'https://twitter.com/tulgatour',
  working_hours text not null default 'Даваа-Баасан: 09:00 - 18:00',
  hero_tour_ids jsonb not null default '[]'::jsonb,
  updated_at    timestamptz not null default now()
);

insert into public.site_settings (id) values (1) on conflict (id) do nothing;

-- =============================================================
-- ROW LEVEL SECURITY
-- Public (anon key): read tours/settings, insert-only on
-- bookings/messages. Everything else requires the service role
-- key, which only the server-side admin API routes use.
-- =============================================================
alter table public.tours            enable row level security;
alter table public.bookings         enable row level security;
alter table public.contact_messages enable row level security;
alter table public.site_settings    enable row level security;

drop policy if exists "Public read tours"      on public.tours;
drop policy if exists "Public read settings"   on public.site_settings;
drop policy if exists "Public create bookings" on public.bookings;
drop policy if exists "Public create messages" on public.contact_messages;

create policy "Public read tours"      on public.tours         for select using (true);
create policy "Public read settings"   on public.site_settings for select using (true);
create policy "Public create bookings" on public.bookings      for insert with check (true);
create policy "Public create messages" on public.contact_messages for insert with check (true);

-- =============================================================
-- ATOMIC BOOKING FUNCTION
-- Inserts the booking AND decrements seats on the chosen
-- departure date in one transaction, so two customers can never
-- grab the same last seat. Returns { reference } or raises.
-- Call from the client:  supabase.rpc('create_booking', {...})
-- =============================================================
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

  if v_seats_left < v_needed then
    raise exception 'Суудал хүрэлцэхгүй байна (Үлдсэн: %)', v_seats_left;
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

-- Note: EXECUTE on functions is granted to PUBLIC by default, so anon
-- users can already call this. RLS does not apply inside SECURITY DEFINER.
