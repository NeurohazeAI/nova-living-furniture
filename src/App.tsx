import { lazy, Suspense, useEffect } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { StoreProvider, useStore } from './store';
import { useRoute } from './router';
import { Header } from './components/Header';
import { Footer, FloatingActions } from './components/Footer';
import { QuickViewProvider } from './components/ProductCard';
import { Toasts } from './components/ui';
import Home from './pages/Home';
import Shop from './pages/Shop';
import ProductPage from './pages/ProductPage';
import Wishlist from './pages/Wishlist';
import { About, Collections, Contact } from './pages/Pages';

const AdminApp = lazy(() => import('./pages/admin/AdminApp'));

function Shell() {
  const route = useRoute();
  const { t, p, settings, setAdmin, ready, backend } = useStore();

  useEffect(() => { if (route.name === 'admin') setAdmin(true); }, [route.name, setAdmin]);
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'auto' }); }, [route.name, route.name === 'product' ? route.slug : '']);
  useEffect(() => {
    if (route.name === 'product') return; // product page sets its own title
    const names = { home: '', shop: t('shop'), collections: t('collections'), about: t('about'), contact: t('contact'), wishlist: t('wishlist'), admin: 'Admin' } as const;
    const page = names[route.name];
    document.title = page ? `${page} | ${p(settings.businessName)}` : `${p(settings.businessName)} | ${p(settings.tagline)}`;
  }, [route, t, p, settings.businessName, settings.tagline]);

  if (backend === 'supabase' && !ready && route.name !== 'admin') {
    return <div className="grid min-h-[100dvh] place-items-center bg-ivory" role="status" aria-label="Loading"><div className="h-10 w-10 animate-spin rounded-full border-2 border-ink/15 border-t-ink" /></div>;
  }
  if (route.name === 'admin') {
    return (
      <Suspense fallback={<div className="grid min-h-screen place-items-center text-ink/60">Loading…</div>}>
        <AdminApp />
      </Suspense>
    );
  }
  const key = route.name === 'product' ? `product-${route.slug}` : route.name;
  return (
    <>
      <button type="button" className="sr-only z-[100] rounded-full bg-ink px-5 py-3 text-ivory focus:not-sr-only focus:fixed focus:start-4 focus:top-4"
        onClick={() => { const m = document.getElementById('main'); m?.focus(); m?.scrollIntoView(); }}>{t('skipToContent')}</button>
      <Header route={route} />
      <main id="main" tabIndex={-1} className="outline-none">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={key} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.28, ease: 'easeOut' }}>
            {route.name === 'home' && <Home />}
            {route.name === 'shop' && <Shop />}
            {route.name === 'product' && <ProductPage slug={route.slug} />}
            {route.name === 'collections' && <Collections />}
            {route.name === 'about' && <About />}
            {route.name === 'contact' && <Contact />}
            {route.name === 'wishlist' && <Wishlist />}
          </motion.div>
        </AnimatePresence>
      </main>
      <Footer />
      <FloatingActions />
    </>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <StoreProvider>
        <QuickViewProvider>
          <Shell />
          <Toasts />
        </QuickViewProvider>
      </StoreProvider>
    </MotionConfig>
  );
}
