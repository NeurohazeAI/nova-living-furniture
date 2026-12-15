# Moving from localStorage to Supabase

The app talks to storage only through `Repository` in `src/data/repository.ts`. To go to production, implement the same interface with Supabase and change the last line of that file:

```ts
export const repository: Repository = new SupabaseRepository();
```

Supabase has a free tier. No other paid service is needed.

## 1. Create the project

1. Create a project at supabase.com.
2. `npm install @supabase/supabase-js`
3. Add `.env` (never commit it):

```
VITE_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR-ANON-KEY
```

The anon key is safe in the browser **only because row-level security (below) restricts what it can do**. Never put the service-role key in the front end.

## 2. Database schema

Run in the Supabase SQL editor.

```sql
create table categories (
  id text primary key,
  slug text unique not null,
  name_en text not null,
  name_ar text not null default '',
  image text not null default '',
  sort_order int not null default 0
);

create table products (
  id text primary key,
  slug text unique not null,
  sku text unique not null,
  category_id text not null references categories(id) on delete restrict,
  name_en text not null, name_ar text not null default '',
  short_en text not null default '', short_ar text not null default '',
  description_en text not null default '', description_ar text not null default '',
  price numeric(10,2) not null check (price >= 0),
  sale_price numeric(10,2) check (sale_price is null or sale_price < price),
  price_on_request boolean not null default false,
  dimensions text not null default '',
  materials text[] not null default '{}',
  colours jsonb not null default '[]',
  stock text not null default 'in_stock' check (stock in ('in_stock','low_stock','out_of_stock')),
  delivery_en text not null default '', delivery_ar text not null default '',
  care_en text not null default '', care_ar text not null default '',
  customizable boolean not null default false,
  featured boolean not null default false,
  is_new boolean not null default false,
  published boolean not null default true,
  images text[] not null default '{}',          -- public URLs, first = primary
  created_at timestamptz not null default now()
);

-- One row holding all website settings (the Settings object as JSON)
create table site_settings (
  id int primary key default 1 check (id = 1),
  data jsonb not null
);

-- Who is allowed to edit. Add the owner's auth user id after they sign up.
create table admins (user_id uuid primary key references auth.users(id) on delete cascade);
```

The `Product` type uses `{ en, ar }` pairs; map to and from the `_en` / `_ar` columns inside `SupabaseRepository`. Keep `Product.id` as text so existing backups still import.

## 3. Authentication

1. Supabase Dashboard > Authentication > Providers: enable **Email** (magic link or password). Disable public sign-ups under Authentication > Settings so strangers cannot create accounts.
2. Invite the business owner by email (Authentication > Users > Invite).
3. Insert their id into `admins`:

```sql
insert into admins (user_id) select id from auth.users where email = 'owner@example.com';
```

4. Replace the demo gate in `src/pages/admin/AdminApp.tsx` with a real sign-in form calling `supabase.auth.signInWithPassword` (or `signInWithOtp`), and render the dashboard only when `supabase.auth.getSession()` returns a session. This is only for user experience. **Real protection comes from the policies below**, because anyone can call the API directly.

## 4. Row-level security

```sql
alter table categories    enable row level security;
alter table products      enable row level security;
alter table site_settings enable row level security;
alter table admins        enable row level security;

create function is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from admins where user_id = auth.uid());
$$;

-- Public (anonymous) visitors: read only what the website shows
create policy "public read categories" on categories for select using (true);
create policy "public read published products" on products for select using (published = true or is_admin());
create policy "public read settings" on site_settings for select using (true);

-- Admins only: write
create policy "admin write categories" on categories for all using (is_admin()) with check (is_admin());
create policy "admin write products"   on products   for all using (is_admin()) with check (is_admin());
create policy "admin write settings"   on site_settings for all using (is_admin()) with check (is_admin());

-- The admins table is not readable or writable from the browser
create policy "no client access" on admins for select using (false);
```

Test it: with the anon key and no session, `insert` and `update` on `products` must fail, and unpublished products must not be returned.

## 5. Image storage

1. Storage > New bucket `product-images`, **public** (read) so the website can show photos by URL.
2. Policies on `storage.objects`:

```sql
create policy "public read product images" on storage.objects for select using (bucket_id = 'product-images');
create policy "admin upload product images" on storage.objects for insert with check (bucket_id = 'product-images' and is_admin());
create policy "admin update product images" on storage.objects for update using (bucket_id = 'product-images' and is_admin());
create policy "admin delete product images" on storage.objects for delete using (bucket_id = 'product-images' and is_admin());
```

3. In the dashboard, replace `compressImage()` use in `src/pages/admin/ui.tsx` and `ProductEditor.tsx`: upload the (still resized) file with `supabase.storage.from('product-images').upload(path, blob)`, then store `getPublicUrl(path).data.publicUrl` in `product.images`. The localStorage size limit then disappears.

## 6. The `SupabaseRepository`

```ts
import { createClient } from '@supabase/supabase-js';
const sb = createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY);

export class SupabaseRepository implements Repository {
  async load() {
    const [p, c, s] = await Promise.all([
      sb.from('products').select('*'), sb.from('categories').select('*').order('sort_order'),
      sb.from('site_settings').select('data').eq('id', 1).maybeSingle(),
    ]);
    if (p.error || c.error) throw new Error('Could not load the catalogue.');
    return { products: p.data.map(rowToProduct), categories: c.data.map(rowToCategory), settings: withDefaults(s.data?.data ?? null) };
  }
  async saveProducts(products) { /* upsert changed rows; delete removed ids */ }
  async saveCategories(categories) { /* upsert */ }
  async saveSettings(settings) { await sb.from('site_settings').upsert({ id: 1, data: settings }); }
  async replaceAll(data) { /* run in an RPC / transaction so a failure does not leave partial data */ }
  usage() { return null; }
}
```

`saveProducts` receives the full list today. For efficiency change the store to call `upsertProduct(p)` and `deleteProduct(id)` on the repository instead; the store already commits changes one product at a time.

## 7. Go-live checklist

* [ ] Demo gate replaced by real sign-in; sign-ups disabled.
* [ ] RLS enabled on every table and tested with the anon key.
* [ ] Service-role key is not in the front-end code or repo.
* [ ] Sample products, claims, testimonials and placeholder contact details replaced.
* [ ] Real WhatsApp number tested on a phone.
* [ ] Backups: schedule Supabase backups or export JSON regularly.
* [ ] Add the live domain to Authentication > URL Configuration.
