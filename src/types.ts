/** Text that exists in both supported languages. `ar` may be empty; the UI then falls back to `en`. */
export type L = { en: string; ar: string };

export type StockStatus = 'in_stock' | 'low_stock' | 'out_of_stock';
export type Lang = 'en' | 'ar';

export interface Colour {
  name: string; // English name, e.g. "Sage"
  hex: string; // #RRGGBB
}

export interface Category {
  id: string;
  slug: string;
  name: L;
  /** Image reference: data: URI, https URL or built-in `art:` illustration. */
  image: string;
  order: number;
}

export interface Product {
  id: string;
  slug: string;
  sku: string;
  name: L;
  categoryId: string;
  /** Regular price in AED. */
  price: number;
  /** Discounted price in AED. Only shown when lower than `price`. */
  salePrice: number | null;
  /** When true the price is replaced by "Contact for Price". */
  priceOnRequest: boolean;
  shortDescription: L;
  description: L;
  dimensions: string;
  /** Material names, English. Used by the Material filter. */
  materials: string[];
  colours: Colour[];
  stock: StockStatus;
  delivery: L;
  care: L;
  customizable: boolean;
  featured: boolean;
  isNew: boolean;
  published: boolean;
  /** First image is the primary image. */
  images: string[];
  createdAt: number;
}

export interface ServiceHighlight {
  id: string;
  icon: 'gem' | 'truck' | 'ruler' | 'headset' | 'shield' | 'sparkles';
  title: L;
  description: L;
}

export interface Testimonial {
  id: string;
  name: string;
  location: string;
  text: L;
}

export interface Settings {
  businessName: L;
  /** Optional logo image (data: URI or URL). Empty means a text wordmark is used. */
  logo: string;
  tagline: L;
  primaryColour: string;
  secondaryColour: string;
  accentColour: string;
  heroHeading: L;
  heroDescription: L;
  heroImages: string[];
  promo: {
    enabled: boolean;
    badge: L;
    title: L;
    description: L;
    image: string;
    buttonLabel: L;
  };
  hidePrices: boolean;
  whatsapp: string;
  phone: string;
  email: string;
  address: L;
  mapsUrl: string;
  showMapEmbed: boolean;
  openingHours: L;
  instagram: string;
  facebook: string;
  aboutHeading: L;
  aboutBody: L;
  aboutImage: string;
  services: ServiceHighlight[];
  testimonials: Testimonial[];
}

export interface BackupFile {
  app: 'nova-living-furniture';
  version: 1;
  exportedAt: string;
  products: Product[];
  categories: Category[];
  settings: Settings;
}

export type ProductFilters = {
  query: string;
  categoryId: string; // '' = all
  /** null = no limit */
  minPrice: number | null;
  maxPrice: number | null;
  stock: StockStatus[];
  materials: string[];
  sort: 'featured' | 'newest' | 'price-asc' | 'price-desc';
};
