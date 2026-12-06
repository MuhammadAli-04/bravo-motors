-- Bravo Motors: the whole database in one file, for pasting into the Supabase SQL editor once.
-- It is migrations 0001 to 0004 joined in order (nothing else). Run this OR the four files, not both.
-- Regenerate after changing a migration: cat supabase/migrations/*.sql > supabase/setup.sql (keep this header).

-- ════════════════════════════════════════════════════════════════════════
-- 0001_schema.sql
-- ════════════════════════════════════════════════════════════════════════
-- Bravo Motors: schema
-- Run with `supabase db push` or paste into the Supabase SQL editor in order.

create extension if not exists "pgcrypto";

-- ── Staff and roles ────────────────────────────────────────────────────────
create table public.staff (
  user_id     uuid primary key references auth.users(id) on delete cascade,
  email       text not null unique,
  role        text not null check (role in ('owner', 'staff')) default 'staff',
  created_at  timestamptz not null default now()
);

-- ── Makes and models ───────────────────────────────────────────────────────
create table public.makes (
  id    serial primary key,
  name  text not null unique
);

create table public.models (
  id       serial primary key,
  make_id  int not null references public.makes(id) on delete cascade,
  name     text not null,
  unique (make_id, name)
);

-- ── Cars ───────────────────────────────────────────────────────────────────
create sequence public.car_stock_no_seq start 1;

create table public.cars (
  id                  uuid primary key default gen_random_uuid(),
  stock_no            int not null unique default nextval('public.car_stock_no_seq'),
  slug                text not null unique,
  make_id             int not null references public.makes(id),
  model_id            int not null references public.models(id),
  variant             text not null default '',
  year                int not null check (year between 1950 and 2100),
  registration_date   date,
  reg                 text,
  vin                 text,
  mileage             int not null check (mileage >= 0),
  fuel                text not null check (fuel in ('petrol','diesel','hybrid','plug_in_hybrid','electric')),
  transmission        text not null check (transmission in ('manual','automatic')),
  body                text not null check (body in ('suv','saloon','hatchback','coupe','pickup','estate','mpv','convertible')),
  drivetrain          text not null check (drivetrain in ('fwd','rwd','awd','4x4')),
  engine_cc           int,
  engine_label        text not null default '',
  power_bhp           int,
  colour              text not null default '',
  seats               int not null default 5,
  doors               int not null default 5,
  owners              int,
  mot_until           date,
  ulez                boolean not null default false,
  vat_qualifying      boolean not null default false,
  price               int not null check (price >= 0),
  was_price           int check (was_price is null or was_price >= 0),
  discount_starts_at  timestamptz,
  discount_ends_at    timestamptz,
  price_reduced_at    timestamptz,
  status              text not null default 'available' check (status in ('available','reserved','sold','coming_soon')),
  status_changed_at   timestamptz not null default now(),
  sold_at             timestamptz,
  featured            boolean not null default false,
  pinned_new          boolean not null default false,
  description         text not null default '',
  features            text[] not null default '{}',
  service_history     text not null default '',
  video_url           text,
  spin_frames         int not null default 0,
  published           boolean not null default false,
  added_at            timestamptz not null default now(),
  updated_at          timestamptz not null default now(),
  view_count          int not null default 0,
  save_count          int not null default 0
);

create index cars_status_idx on public.cars (status);
create index cars_added_idx on public.cars (added_at desc);
create index cars_published_idx on public.cars (published) where published;

create table public.car_images (
  id          uuid primary key default gen_random_uuid(),
  car_id      uuid not null references public.cars(id) on delete cascade,
  url         text not null,
  alt         text not null default '',
  width       int not null default 1600,
  height      int not null default 1067,
  position    int not null default 0,
  credit      jsonb
);
create index car_images_car_idx on public.car_images (car_id, position);

create table public.tags (
  slug   text primary key check (slug ~ '^[a-z0-9-]+$'),
  label  text not null
);

create table public.car_tags (
  car_id  uuid not null references public.cars(id) on delete cascade,
  tag     text not null references public.tags(slug) on delete cascade,
  primary key (car_id, tag)
);

create table public.price_history (
  id      bigserial primary key,
  car_id  uuid not null references public.cars(id) on delete cascade,
  price   int not null,
  at      timestamptz not null default now()
);
create index price_history_car_idx on public.price_history (car_id, at);

-- ── Leads ──────────────────────────────────────────────────────────────────
create table public.leads (
  id          uuid primary key default gen_random_uuid(),
  kind        text not null check (kind in ('enquiry','test_drive','part_exchange','notify','reserve','sell','newsletter','finance','similar')),
  status      text not null default 'new' check (status in ('new','contacted','closed')),
  name        text,
  email       text,
  phone       text,
  message     text,
  car_id      uuid references public.cars(id) on delete set null,
  car_title   text,
  car_slug    text,
  meta        jsonb not null default '{}',
  created_at  timestamptz not null default now()
);
create index leads_created_idx on public.leads (created_at desc);

-- ── Settings (single row per key) ──────────────────────────────────────────
create table public.settings (
  key         text primary key,
  value       jsonb not null,
  updated_at  timestamptz not null default now()
);

-- ── Audit log ──────────────────────────────────────────────────────────────
create table public.audit_log (
  id          uuid primary key default gen_random_uuid(),
  actor       text not null,
  action      text not null,
  entity      text not null,
  entity_id   text,
  summary     text not null,
  before      jsonb,
  after       jsonb,
  created_at  timestamptz not null default now()
);
create index audit_created_idx on public.audit_log (created_at desc);

-- ── Rules enforced in the database too ─────────────────────────────────────
-- Lowering the price records history and stamps price_reduced_at;
-- status changes stamp status_changed_at / sold_at.
create or replace function public.cars_before_update() returns trigger
language plpgsql as $$
begin
  new.updated_at := now();
  if new.status is distinct from old.status then
    new.status_changed_at := now();
    new.sold_at := case when new.status = 'sold' then now() else null end;
  end if;
  if new.price is distinct from old.price then
    insert into public.price_history (car_id, price) values (new.id, new.price);
    if new.price < old.price and new.was_price is null then
      new.price_reduced_at := now();
    elsif new.price > old.price then
      new.price_reduced_at := null;
    end if;
  end if;
  return new;
end $$;

create trigger cars_before_update before update on public.cars
for each row execute function public.cars_before_update();

create or replace function public.cars_after_insert() returns trigger
language plpgsql as $$
begin
  insert into public.price_history (car_id, price, at) values (new.id, new.price, new.added_at);
  return new;
end $$;

create trigger cars_after_insert after insert on public.cars
for each row execute function public.cars_after_insert();

-- ── Read model: one row per car with everything the site needs ─────────────
create or replace view public.car_listing with (security_invoker = true) as
select
  c.*,
  mk.name as make,
  md.name as model,
  coalesce((select jsonb_agg(jsonb_build_object('id', i.id, 'url', i.url, 'alt', i.alt, 'width', i.width, 'height', i.height, 'position', i.position, 'credit', i.credit) order by i.position)
            from public.car_images i where i.car_id = c.id), '[]'::jsonb) as images,
  coalesce((select array_agg(t.tag order by t.tag) from public.car_tags t where t.car_id = c.id), '{}') as tags,
  coalesce((select jsonb_agg(jsonb_build_object('price', p.price, 'at', p.at) order by p.at)
            from public.price_history p where p.car_id = c.id), '[]'::jsonb) as price_history
from public.cars c
join public.makes mk on mk.id = c.make_id
join public.models md on md.id = c.model_id;

-- Counters, callable by the server only (see grants in 0002).
create or replace function public.track_car(p_car uuid, p_kind text) returns void
language sql security definer set search_path = public as $$
  update public.cars set
    view_count = view_count + case when p_kind = 'view' then 1 else 0 end,
    save_count = greatest(0, save_count + case when p_kind = 'save' then 1 when p_kind = 'unsave' then -1 else 0 end)
  where id = p_car and published;
$$;

-- ════════════════════════════════════════════════════════════════════════
-- 0002_rls.sql
-- ════════════════════════════════════════════════════════════════════════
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

-- ════════════════════════════════════════════════════════════════════════
-- 0003_first_owner.sql
-- ════════════════════════════════════════════════════════════════════════
-- Bravo Motors: make the first person to sign in the Owner.
-- After that, the owner adds staff from Admin → Settings → Team.
-- Anyone else who requests a magic link gets an account with no staff row,
-- so RLS gives them nothing.

create or replace function public.claim_first_owner() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from public.staff) then
    insert into public.staff (user_id, email, role) values (new.id, new.email, 'owner');
  elsif exists (select 1 from public.settings where key = 'invites' and value ? lower(new.email)) then
    insert into public.staff (user_id, email, role)
    values (new.id, new.email, coalesce((select value ->> lower(new.email) from public.settings where key = 'invites'), 'staff'));
  end if;
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
for each row execute function public.claim_first_owner();

-- ════════════════════════════════════════════════════════════════════════
-- 0004_sell_photos.sql
-- ════════════════════════════════════════════════════════════════════════
-- Bravo Motors: fields the site uses that 0001 did not have, and photos on the sell form.
-- Run after 0001 to 0003 (Supabase SQL editor, or `supabase db push`).

-- ── Car fields used by the detail page ─────────────────────────────────────
alter table public.cars add column if not exists condition jsonb;              -- condition report marks: [{image,x,y,area,note}]
alter table public.cars add column if not exists keys      int check (keys is null or keys between 0 and 9);
alter table public.car_images add column if not exists focus text;             -- CSS object-position for the crop, e.g. "50% 60%"

-- The listing view selected c.* when it was created, so it has to be rebuilt to pick up
-- the new columns, and its image objects now carry the focus point.
drop view if exists public.car_listing;
create view public.car_listing with (security_invoker = true) as
select
  c.*,
  mk.name as make,
  md.name as model,
  coalesce((select jsonb_agg(jsonb_build_object('id', i.id, 'url', i.url, 'alt', i.alt, 'width', i.width, 'height', i.height, 'position', i.position, 'focus', i.focus, 'credit', i.credit) order by i.position)
            from public.car_images i where i.car_id = c.id), '[]'::jsonb) as images,
  coalesce((select array_agg(t.tag order by t.tag) from public.car_tags t where t.car_id = c.id), '{}') as tags,
  coalesce((select jsonb_agg(jsonb_build_object('price', p.price, 'at', p.at) order by p.at)
            from public.price_history p where p.car_id = c.id), '[]'::jsonb) as price_history
from public.cars c
join public.makes mk on mk.id = c.make_id
join public.models md on md.id = c.model_id;

-- ── Photos sent with "Sell your car" ───────────────────────────────────────
-- One row per photo, linked to its lead. The files live in the private bucket
-- lead-photos at <lead id>/<file>; staff see them through short-lived signed URLs.
create table if not exists public.lead_photos (
  id          uuid primary key default gen_random_uuid(),
  lead_id     uuid not null references public.leads(id) on delete cascade,
  path        text not null unique,
  position    int  not null default 0,
  created_at  timestamptz not null default now()
);
create index if not exists lead_photos_lead_idx on public.lead_photos (lead_id, position);

alter table public.lead_photos enable row level security;
-- Inserts come from the server with the service role key (after validation), like leads.
drop policy if exists lead_photos_staff on public.lead_photos;
create policy lead_photos_staff on public.lead_photos for all to authenticated using (public.is_staff()) with check (public.is_staff());

-- Private bucket: not public, 10 MB a file, images only.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('lead-photos', 'lead-photos', false, 10485760, array['image/webp', 'image/jpeg', 'image/png'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "lead photos staff read" on storage.objects;
create policy "lead photos staff read" on storage.objects for select to authenticated using (bucket_id = 'lead-photos' and public.is_staff());
drop policy if exists "lead photos staff delete" on storage.objects;
create policy "lead photos staff delete" on storage.objects for delete to authenticated using (bucket_id = 'lead-photos' and public.is_staff());
