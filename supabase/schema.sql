-- Auto Aksesorë Hoxha: catalogue database. Paste this whole file once into
-- Supabase → SQL Editor → Run, then run seed.sql (the current products).
-- Each row keeps the item exactly as the site reads it (data jsonb).

create table if not exists public.products   (slug text primary key check (slug ~ '^[a-z0-9-]+$'), data jsonb not null, sort int not null default 500, updated_at timestamptz not null default now());
create table if not exists public.categories (slug text primary key check (slug ~ '^[a-z0-9-]+$'), data jsonb not null, sort int not null default 500, updated_at timestamptz not null default now());
create table if not exists public.makes      (slug text primary key check (slug ~ '^[a-z0-9-]+$'), data jsonb not null, sort int not null default 500, updated_at timestamptz not null default now());

-- who may edit: emails of the admin logins
create table if not exists public.admins (email text primary key);

-- one row that changes on every edit, so the site knows it must rebuild
create table if not exists public.site_meta (id int primary key default 1 check (id = 1), changed_at timestamptz not null default now());
insert into public.site_meta (id) values (1) on conflict do nothing;

create or replace function public.touch() returns trigger language plpgsql security definer set search_path = public as $fn$
begin
  if tg_op <> 'DELETE' then new.updated_at = now(); end if;
  update public.site_meta set changed_at = now() where id = 1;
  return coalesce(new, old);
end $fn$;

drop trigger if exists touch_products on public.products;
create trigger touch_products before insert or update or delete on public.products for each row execute function public.touch();
drop trigger if exists touch_categories on public.categories;
create trigger touch_categories before insert or update or delete on public.categories for each row execute function public.touch();
drop trigger if exists touch_makes on public.makes;
create trigger touch_makes before insert or update or delete on public.makes for each row execute function public.touch();

create or replace function public.is_admin() returns boolean language sql stable security definer set search_path = public as $fn$
  select exists (select 1 from public.admins where lower(email) = lower(auth.jwt() ->> 'email'));
$fn$;

grant usage on schema public to anon, authenticated;
grant select on public.products, public.categories, public.makes, public.site_meta to anon, authenticated;
grant insert, update, delete on public.products, public.categories, public.makes to authenticated;
grant select on public.admins to authenticated;
grant execute on function public.is_admin() to anon, authenticated;

-- anyone can read, only admins can change
alter table public.products   enable row level security;
alter table public.categories enable row level security;
alter table public.makes      enable row level security;
alter table public.admins     enable row level security;
alter table public.site_meta  enable row level security;

drop policy if exists "read" on public.products;
create policy "read" on public.products for select using (true);
drop policy if exists "admin" on public.products;
create policy "admin" on public.products for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "read" on public.categories;
create policy "read" on public.categories for select using (true);
drop policy if exists "admin" on public.categories;
create policy "admin" on public.categories for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "read" on public.makes;
create policy "read" on public.makes for select using (true);
drop policy if exists "admin" on public.makes;
create policy "admin" on public.makes for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "read meta" on public.site_meta;
create policy "read meta" on public.site_meta for select using (true);
drop policy if exists "admin sees self" on public.admins;
create policy "admin sees self" on public.admins for select to authenticated using (public.is_admin());

-- photos: public to read, admins upload/delete; max 5 MB (the admin shrinks them to webp first)
insert into storage.buckets (id, name, public) values ('photos', 'photos', true) on conflict (id) do nothing;
update storage.buckets set file_size_limit = 5242880, allowed_mime_types = array['image/webp','image/jpeg','image/png'] where id = 'photos';
drop policy if exists "admin upload" on storage.objects;
create policy "admin upload" on storage.objects for insert to authenticated with check (bucket_id = 'photos' and public.is_admin());
drop policy if exists "admin update" on storage.objects;
create policy "admin update" on storage.objects for update to authenticated using (bucket_id = 'photos' and public.is_admin());
drop policy if exists "admin delete" on storage.objects;
create policy "admin delete" on storage.objects for delete to authenticated using (bucket_id = 'photos' and public.is_admin());

-- The owner's login: create it under Authentication → Users (Auto confirm), then put the email here:
-- insert into public.admins (email) values ('EMAIL') on conflict do nothing;
