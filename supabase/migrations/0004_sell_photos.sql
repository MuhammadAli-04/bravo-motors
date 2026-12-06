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
