# NOVA Living Furniture: catalogue website template

A premium, bilingual (English / Arabic with RTL) furniture catalogue and lead-generation website for UAE showrooms.
React + TypeScript + Tailwind CSS + Framer Motion + Lucide icons. No paid services, no backend needed for the demo.

* Customer site: home, shop (search, category, price, availability, material, sort), product details with lightbox, wishlist, collections, about, contact, quick view, WhatsApp enquiries, floating WhatsApp button.
* Admin dashboard (demo): products, images, categories, website settings, JSON backup and restore.
* Two modes. **Live mode**: when `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are set, products, categories, settings and uploaded images are stored in Supabase and shared by all visitors, with a real owner login. **Demo mode**: without them, data lives in the browser (localStorage). See `docs/SUPABASE-MIGRATION.md`.

> In demo mode the admin dashboard has no real authentication and must not be used in production. In live mode the owner signs in with Supabase Auth and the database enforces who can edit (row-level security).

## Run it

Requires Node.js 18 or newer.

```bash
npm install
npm run dev        # http://localhost:5173
```

## Build and deploy

```bash
npm run build      # multi-file site in /dist  (Netlify, Vercel, Cloudflare Pages, any static host)
npm run build:single   # one self-contained dist/index.html (used for the Claude Artifacts preview)
```

Deploy the `dist` folder to any static host. Because the site uses hash links (`#shop`, `#product-milano-luxury-sofa`), no server redirect rules are needed.

Netlify: build command `npm run build`, publish directory `dist`.
Vercel / Cloudflare Pages: framework preset "Vite".

## Project structure

```
src/
  types.ts                 data shapes (Product, Category, Settings...)
  data/seed.ts             DEMO content: products, categories, settings, Arabic text
  data/repository.ts       storage interface + localStorage demo implementation
  data/supabase.ts         Supabase implementation (database, image storage, admin auth)
  store.tsx                app state: products, settings, wishlist, language, toasts, admin actions
  router.ts                tiny hash router
  lib/i18n.ts              English and Arabic UI strings
  lib/art.ts               built-in furniture illustrations (demo images)
  lib/format.ts            AED formatting, WhatsApp links, helpers
  lib/catalog.ts           search, filters, sorting
  lib/validate.ts          backup import validation
  components/              Header, Footer, ProductCard, QuickView, shared UI
  pages/                   Home, Shop, ProductPage, Wishlist, Pages (Collections, About, Contact)
  pages/admin/             dashboard screens
docs/
  CUSTOMIZING.md           replace products, images, branding, contact details
  SUPABASE-MIGRATION.md    database, auth, image storage, row-level security
```

## Notes

* All prices are AED. Prices can be hidden per product or for the whole site ("Contact for Price").
* WhatsApp buttons open `wa.me` with a pre-filled message. Nothing is sent until the customer presses send.
* Demo images are generated illustrations because the Claude Artifacts preview cannot load remote photos. Replace them with real photography (see `docs/CUSTOMIZING.md`).
* Accessibility: semantic HTML, labelled form controls, keyboard-operable dialogs and menus, visible focus, reduced-motion support.
