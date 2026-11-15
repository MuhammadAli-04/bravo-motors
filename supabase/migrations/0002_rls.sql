-- Bravo Motors: Row Level Security
-- Public visitors can read published cars only. Only authenticated staff can write.
-- Leads, counters and audit entries are written by the server with the service
-- role key after validation and rate limiting, so anon has no insert rights.

create or replace function public.is_staff() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.staff where user_id = auth.uid());
$$;

create or replace function public.is_owner() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.staff where user_id = auth.uid() and role = 'owner');
$$;

alter table public.staff         enable row level security;
alter table public.makes         enable row level security;
alter table public.models        enable row level security;
alter table public.cars          enable row level security;
alter table public.car_images    enable row level security;
alter table public.tags          enable row level security;
alter table public.car_tags      enable row level security;
alter table public.price_history enable row level security;
alter table public.leads         enable row level security;
alter table public.settings      enable row level security;
alter table public.audit_log     enable row level security;

-- staff: members can see the team; only the owner manages it
create policy staff_read  on public.staff for select to authenticated using (public.is_staff());
create policy staff_owner on public.staff for all    to authenticated using (public.is_owner()) with check (public.is_owner());

-- reference data: readable by everyone, writable by staff
create policy makes_read   on public.makes  for select using (true);
create policy makes_write  on public.makes  for all to authenticated using (public.is_staff()) with check (public.is_staff());
create policy models_read  on public.models for select using (true);
create policy models_write on public.models for all to authenticated using (public.is_staff()) with check (public.is_staff());
create policy tags_read    on public.tags   for select using (true);
create policy tags_write   on public.tags   for all to authenticated using (public.is_staff()) with check (public.is_staff());

-- cars: public reads published only; staff read and write everything
create policy cars_public_read on public.cars for select using (published or public.is_staff());
create policy cars_staff_write on public.cars for all to authenticated using (public.is_staff()) with check (public.is_staff());

-- child tables follow their car's visibility
create policy images_read  on public.car_images for select using (exists (select 1 from public.cars c where c.id = car_id and (c.published or public.is_staff())));
create policy images_write on public.car_images for all to authenticated using (public.is_staff()) with check (public.is_staff());
create policy car_tags_read  on public.car_tags for select using (exists (select 1 from public.cars c where c.id = car_id and (c.published or public.is_staff())));
create policy car_tags_write on public.car_tags for all to authenticated using (public.is_staff()) with check (public.is_staff());
create policy history_read  on public.price_history for select using (exists (select 1 from public.cars c where c.id = car_id and (c.published or public.is_staff())));
create policy history_write on public.price_history for all to authenticated using (public.is_staff()) with check (public.is_staff());

-- settings: public needs dealer details (hours, phone); staff edits
create policy settings_read  on public.settings for select using (true);
create policy settings_write on public.settings for all to authenticated using (public.is_staff()) with check (public.is_staff());

-- leads and audit: staff only (inserts arrive via the service role)
create policy leads_staff on public.leads     for all    to authenticated using (public.is_staff()) with check (public.is_staff());
create policy audit_read  on public.audit_log for select to authenticated using (public.is_staff());
create policy audit_write on public.audit_log for insert to authenticated with check (public.is_staff());

-- counters: server only
revoke execute on function public.track_car(uuid, text) from public, anon, authenticated;

-- ── Storage: car photos ────────────────────────────────────────────────────
insert into storage.buckets (id, name, public) values ('car-images', 'car-images', true)
on conflict (id) do nothing;

create policy "car images public read" on storage.objects for select using (bucket_id = 'car-images');
create policy "car images staff insert" on storage.objects for insert to authenticated with check (bucket_id = 'car-images' and public.is_staff());
create policy "car images staff update" on storage.objects for update to authenticated using (bucket_id = 'car-images' and public.is_staff());
create policy "car images staff delete" on storage.objects for delete to authenticated using (bucket_id = 'car-images' and public.is_staff());

-- ── Realtime: let the public site refresh when stock changes ───────────────
alter publication supabase_realtime add table public.cars;
