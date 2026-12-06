-- RapidoGo schema. Run FIRST in Supabase SQL Editor, then policies.sql.
create extension if not exists pgcrypto;

create or replace function public.set_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end; $$;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '' check (char_length(full_name) <= 100),
  email text,
  phone text check (phone is null or phone ~ '^[0-9+\- ]{10,15}$'),
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  booking_type text not null check (booking_type in ('bike','auto','cab','parcel')),
  pickup_location text not null check (char_length(pickup_location) between 3 and 300),
  drop_location text not null check (char_length(drop_location) between 3 and 300),
  scheduled_date date,
  scheduled_time time,
  distance_km numeric(6,1) not null check (distance_km > 0),
  estimated_fare numeric(10,2) not null check (estimated_fare >= 0),
  status text not null default 'pending' check (status in ('pending','confirmed','completed','cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (booking_type = 'parcel' or (scheduled_date is not null and scheduled_time is not null))
);

create table if not exists public.parcel_details (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null unique references public.bookings(id) on delete cascade,
  sender_name text not null,
  sender_phone text not null check (sender_phone ~ '^[0-9+\- ]{10,15}$'),
  receiver_name text not null,
  receiver_phone text not null check (receiver_phone ~ '^[0-9+\- ]{10,15}$'),
  parcel_description text not null,
  weight_kg numeric(5,1) not null check (weight_kg > 0 and weight_kg <= 25),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.booking_history (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings(id) on delete cascade,
  old_status text,
  new_status text not null,
  note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_bookings_user_created on public.bookings(user_id, created_at desc);
create index if not exists idx_bookings_status on public.bookings(status);
create index if not exists idx_parcel_booking on public.parcel_details(booking_id);
create index if not exists idx_history_booking on public.booking_history(booking_id, created_at);

create trigger trg_profiles_upd before update on public.profiles for each row execute function public.set_updated_at();
create trigger trg_bookings_upd before update on public.bookings for each row execute function public.set_updated_at();
create trigger trg_parcel_upd before update on public.parcel_details for each row execute function public.set_updated_at();
create trigger trg_history_upd before update on public.booking_history for each row execute function public.set_updated_at();

-- Log status changes automatically
create or replace function public.log_booking_status() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    insert into public.booking_history(booking_id, old_status, new_status, note) values (new.id, null, new.status, 'Booking created');
  elsif new.status is distinct from old.status then
    insert into public.booking_history(booking_id, old_status, new_status, note) values (new.id, old.status, new.status, 'Status changed');
  end if;
  return new;
end; $$;
create trigger trg_booking_history after insert or update on public.bookings for each row execute function public.log_booking_status();

-- Auto-create a profile when a user signs up
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles(id, email, full_name, phone)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'full_name',''),
    case when new.raw_user_meta_data->>'phone' ~ '^[0-9+\- ]{10,15}$' then new.raw_user_meta_data->>'phone' end)
  on conflict (id) do nothing;
  return new;
end; $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();
