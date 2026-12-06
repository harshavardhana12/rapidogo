-- RapidoGo RLS + Storage policies. Run AFTER schema.sql.
alter table public.profiles enable row level security;
alter table public.bookings enable row level security;
alter table public.parcel_details enable row level security;
alter table public.booking_history enable row level security;

-- profiles
create policy "profiles_select_own" on public.profiles for select using (auth.uid() = id);
create policy "profiles_insert_own" on public.profiles for insert with check (auth.uid() = id);
create policy "profiles_update_own" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);

-- bookings (users can read, create and cancel their own; no hard delete)
create policy "bookings_select_own" on public.bookings for select using (auth.uid() = user_id);
create policy "bookings_insert_own" on public.bookings for insert with check (auth.uid() = user_id and status = 'pending');
create policy "bookings_update_own" on public.bookings for update using (auth.uid() = user_id) with check (auth.uid() = user_id and status = 'cancelled');

-- parcel_details (via parent booking)
create policy "parcel_select_own" on public.parcel_details for select
  using (exists (select 1 from public.bookings b where b.id = booking_id and b.user_id = auth.uid()));
create policy "parcel_insert_own" on public.parcel_details for insert
  with check (exists (select 1 from public.bookings b where b.id = booking_id and b.user_id = auth.uid()));

-- booking_history: read-only for users (written by trigger)
create policy "history_select_own" on public.booking_history for select
  using (exists (select 1 from public.bookings b where b.id = booking_id and b.user_id = auth.uid()));

-- Storage: public bucket for avatars; users may only write inside their own folder (<user-id>/...)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', true, 2097152, array['image/png','image/jpeg','image/webp'])
on conflict (id) do update set public = true, file_size_limit = 2097152, allowed_mime_types = array['image/png','image/jpeg','image/webp'];

create policy "avatars_public_read" on storage.objects for select using (bucket_id = 'avatars');
create policy "avatars_insert_own" on storage.objects for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "avatars_update_own" on storage.objects for update to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "avatars_delete_own" on storage.objects for delete to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
