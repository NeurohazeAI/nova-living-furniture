import { useEffect, useState, useCallback } from 'react';

/**
 * Tiny hash router. The Claude Artifacts preview only supports plain `#name` hashes, so routes are
 * `#shop`, `#product-milano-luxury-sofa`, `#admin`... On a normal host you could swap this for React Router.
 */
export type Route =
  | { name: 'home' }
  | { name: 'shop' }
  | { name: 'collections' }
  | { name: 'about' }
  | { name: 'contact' }
  | { name: 'wishlist' }
  | { name: 'admin' }
  | { name: 'product'; slug: string };

export function parseHash(hash: string): Route {
  const h = hash.replace(/^#/, '').toLowerCase();
  if (h.startsWith('product-')) return { name: 'product', slug: h.slice(8) };
  if (['shop', 'collections', 'about', 'contact', 'wishlist', 'admin'].includes(h)) return { name: h } as Route;
  return { name: 'home' };
}

export const hrefFor = (to: string) => `#${to}`;

export function useRoute() {
  const [route, setRoute] = useState<Route>(() => parseHash(typeof location !== 'undefined' ? location.hash : ''));
  useEffect(() => {
    const on = () => setRoute(parseHash(location.hash));
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return route;
}

export const useNavigate = () =>
  useCallback((to: string) => {
    if (location.hash === `#${to}`) window.scrollTo({ top: 0, behavior: 'smooth' });
    else location.hash = to;
  }, []);
