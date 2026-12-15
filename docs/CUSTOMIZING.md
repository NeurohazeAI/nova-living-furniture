# Customising the template for a client

Everything below can be done in the admin dashboard (`#admin`) without touching code. To make the changes permanent for a deployed demo, edit `src/data/seed.ts` or use Backup > Export, then import on the live site.

## 1. Branding

Admin > Settings:
* **Business**: business name (English and Arabic), tagline, logo upload. Without a logo the name is shown as a text wordmark (first word large).
* **Colours**: primary (text and buttons), secondary (olive), accent (gold). They apply to the whole site.
* Fonts: change the Google Fonts link in `index.html` and `fontFamily` in `tailwind.config.js`.

## 2. Contact details and maps

Admin > Settings > Contact and social:
* WhatsApp number with country code, for example `+971 50 123 4567`. Every WhatsApp button uses it.
* Phone, email, address, opening hours (English and Arabic).
* Google Maps URL: open the location in Google Maps, press Share, copy the link. "Get Directions" opens it.
* Turn on **Show a live map** to embed Google Maps on your deployed site (no API key needed).
* Instagram and Facebook links.

## 3. Hero, banner, about, services, testimonials

Admin > Settings tabs: Hero (text and slider images), Promo banner, About, Service highlights, Testimonials. The demo claims and testimonials are fictional. **Replace or delete them before launch.**

## 4. Products

Admin > Products:
* Add, edit, duplicate, delete, hide or publish, and mark featured or new.
* Every product has English and Arabic name and descriptions. Arabic falls back to English when empty.
* Price in AED, optional sale price, or "Contact for Price".
* Materials feed the shop's Material filter. Stock status feeds the Availability filter.

To remove the sample catalogue: Products, delete the samples (or edit them into your own pieces). To start from an empty catalogue in code, return empty arrays from `seedProducts()` in `src/data/seed.ts`.

## 5. Images

In the product editor you can upload from the device (resized to max 1400 px and compressed), paste an image link, replace, remove, reorder and choose the primary image (the first one).

For real client photos:
* Demo (localStorage): upload in the editor. About 5 MB total storage, so use 3 to 5 photos per product at most. The dashboard shows a clear error when storage is full.
* Production: use Supabase Storage (see the migration guide) and keep only the public URL in each product.

The built-in `art:` illustrations (`art:sofa?v=studio&c=sage&w=oak`) are placeholders. Delete them from products as you add photos.

## 6. Categories

Admin > Categories: add, rename (English and Arabic), change image, reorder, delete. A category that still contains products cannot be deleted.

## 7. Delivery and care text

Edit per product in the editor. Default sample text lives in `src/data/seed.ts` (`deliveryStandard` and similar).

## 8. Languages

UI text is in `src/lib/i18n.ts` (English and Arabic). Product and settings content is entered in the dashboard. To add a third language, extend the `Lang` type, add a dictionary and add a field to `L`.
