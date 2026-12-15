create table public.categories (
  id text primary key,
  data jsonb not null,
  sort_order int not null default 0,
  updated_at timestamptz not null default now()
);
create table public.products (
  id text primary key,
  data jsonb not null,
  published boolean not null default true,
  updated_at timestamptz not null default now(),
  position int not null default 0
);
create table public.site_settings (
  id int primary key default 1 check (id = 1),
  data jsonb not null,
  updated_at timestamptz not null default now()
);
create table public.admins (user_id uuid primary key references auth.users(id) on delete cascade);
create table public.admin_setup (code text primary key);

alter table public.categories    enable row level security;
alter table public.products      enable row level security;
alter table public.site_settings enable row level security;
alter table public.admins        enable row level security;
alter table public.admin_setup   enable row level security;

create function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where user_id = (select auth.uid()));
$$;
create function public.has_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins);
$$;
create function public.claim_admin(setup_code text) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'Sign in first'; end if;
  if exists (select 1 from public.admins) then raise exception 'An owner already exists'; end if;
  if not exists (select 1 from public.admin_setup where code = trim(setup_code)) then raise exception 'Wrong setup code'; end if;
  insert into public.admins (user_id) values (auth.uid());
  delete from public.admin_setup where code is not null;
  return true;
end $$;
revoke execute on function public.claim_admin(text) from public, anon;
grant execute on function public.claim_admin(text) to authenticated;

create policy "public read categories" on public.categories for select using (true);
create policy "public read products" on public.products for select using (published = true or (select public.is_admin()));
create policy "public read settings" on public.site_settings for select using (true);
create policy "admin insert categories" on public.categories for insert to authenticated with check ((select public.is_admin()));
create policy "admin update categories" on public.categories for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admin delete categories" on public.categories for delete to authenticated using ((select public.is_admin()));
create policy "admin insert products" on public.products for insert to authenticated with check ((select public.is_admin()));
create policy "admin update products" on public.products for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admin delete products" on public.products for delete to authenticated using ((select public.is_admin()));
create policy "admin insert settings" on public.site_settings for insert to authenticated with check ((select public.is_admin()));
create policy "admin update settings" on public.site_settings for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-images', 'product-images', true, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;
create policy "admin upload product images" on storage.objects for insert to authenticated with check (bucket_id = 'product-images' and (select public.is_admin()));
create policy "admin update product images" on storage.objects for update to authenticated using (bucket_id = 'product-images' and (select public.is_admin()));
create policy "admin delete product images" on storage.objects for delete to authenticated using (bucket_id = 'product-images' and (select public.is_admin()));

-- one-time owner setup code (read it with: select code from public.admin_setup;)
insert into public.admin_setup (code) values (substr(replace(gen_random_uuid()::text,'-',''),1,10));
