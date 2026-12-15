import { Heart, Trash2 } from 'lucide-react';
import { useStore } from '../store';
import { ProductCard } from '../components/ProductCard';
import { WhatsAppIcon } from '../components/icons';
import { Reveal } from '../components/ui';
import { whatsappLink, wishlistMessage } from '../lib/format';

export default function Wishlist() {
  const { products, wishlist, settings, t, lang, clearWishlist } = useStore();
  const items = wishlist.map((id) => products.find((p) => p.id === id && p.published)).filter((x): x is NonNullable<typeof x> => !!x);
  return (
    <div className="container-x pb-8 pt-8 sm:pt-12">
      <header className="mb-10 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow mb-3">{t('wishlist')}</p>
          <h1 className="h-display text-[2.6rem] sm:text-[3.4rem]">{t('wishlistTitle')}</h1>
          <p className="mt-2 text-ink-soft" data-testid="wish-count"><span className="font-medium text-ink">{items.length}</span> {t('savedItems')}</p>
        </div>
        {items.length > 0 && (
          <div className="flex flex-col gap-3 sm:flex-row">
            <a href={whatsappLink(settings.whatsapp, wishlistMessage(items, settings, lang))} target="_blank" rel="noopener noreferrer" className="btn-olive" data-testid="wa-wishlist"><WhatsAppIcon size={18} />{t('enquireAll')}</a>
            <button onClick={clearWishlist} className="btn-outline"><Trash2 size={16} />{t('clearAll')}</button>
          </div>
        )}
      </header>
      {items.length === 0 ? (
        <Reveal>
          <div className="flex flex-col items-center rounded-card bg-white px-6 py-20 text-center shadow-soft" data-testid="wish-empty">
            <span className="flex h-20 w-20 items-center justify-center rounded-full bg-gold/15 text-gold-deep"><Heart size={34} strokeWidth={1.4} /></span>
            <h2 className="mt-6 font-serif text-[1.9rem]">{t('wishlistEmpty')}</h2>
            <p className="mt-2 max-w-sm text-ink-soft">{t('wishlistEmptyText')}</p>
            <a href="#shop" className="btn-primary mt-7">{t('shopNow')}</a>
          </div>
        </Reveal>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{items.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}</div>
      )}
    </div>
  );
}
