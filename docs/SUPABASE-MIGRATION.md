# Supabase backend (already built in)

The site switches to a shared Supabase database automatically when these two variables exist:

```
VITE_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR-PUBLISHABLE-KEY
```

Without them it runs in browser-only demo mode (data in localStorage, no real login).

The publishable (anon) key is meant to be public. Protection comes from row-level security in the database. Never put the `service_role` key in this project.

## What is stored where

| Data | Where |
|---|---|
| Products, categories, settings | Postgres tables `products`, `categories`, `site_settings` (each row holds the record as JSON) |
| Product and website images | Storage bucket `product-images` (public read). Uploads are compressed in the browser, then stored here; the product keeps the image URL |
| Admin accounts | Supabase Auth, plus the `admins` table |
| Wishlist and language | The visitor's own browser |

## Who can do what (enforced by the database)

* Visitors: read categories, settings and **published** products only.
* The admin (a user listed in `admins`): read everything, create, edit and delete products, categories, settings and images.
* Everyone else, including signed-in strangers: read only.

## First-time owner setup

1. Open `/#admin`, choose "First time? Create the owner account", enter an email and password.
2. Confirm the email if Supabase asks for it, then sign in.
3. Enter the one-time setup code (in the table `admin_setup`; it is deleted once used).
4. Afterwards turn off public sign-ups: Supabase Dashboard > Authentication > Sign In / Providers > "Allow new users to sign up".
5. Set Authentication > URL Configuration > Site URL to your live website address, so confirmation emails link back to it.

To add a second admin later, create the user in Supabase Authentication, then run:

```sql
insert into public.admins (user_id) select id from auth.users where email = 'person@example.com';
```

To get a new setup code (for example for a new client site): `insert into public.admin_setup (code) values ('choose-a-long-random-code');`

## Reusing this for another client

1. Create a new Supabase project and run the SQL files in `supabase/migrations/` in order.
2. Add the project URL and key as environment variables in Vercel (or `.env.local` locally; see `.env.example`).
3. Open `/#admin`, claim ownership with the setup code, and edit the catalogue.

Notes:
* The first time the admin saves anything, the sample catalogue is written to the database so nothing is lost.
* Import and reset in the Backup tab replace the live catalogue for all visitors. Take a JSON export first.
* Images removed from a product stay in Storage (small cost, no visible effect). Delete them in the Supabase dashboard if needed.
