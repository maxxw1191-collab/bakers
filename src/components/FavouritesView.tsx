import { ArrowRight } from 'lucide-react';
import { MENU_ITEMS } from '../data/bakersData';
import type { MenuItem, PageView } from '../types';
import { formatINR, getFavouriteItems } from '../utils/catalog';
import { SafeImage } from './SafeImage';

interface FavouritesViewProps {
  onAddToCart: (item: MenuItem) => void;
  onNavigate: (page: PageView) => void;
}

export function FavouritesView({ onAddToCart, onNavigate }: FavouritesViewProps) {
  const favourites = getFavouriteItems(MENU_ITEMS);

  return (
    <section className="mx-auto max-w-7xl px-6 pb-20 pt-12 lg:px-10 lg:pt-16">
      <div className="border-b border-hairline pb-8">
        <p className="text-xs font-medium tracking-[0.12em] text-brass">Curated Archive</p>
        <h1 className="mt-2 font-display text-4xl font-medium text-espresso sm:text-5xl">
          House Favourites
        </h1>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-stone">
          The signature pours, laminated pastries, and celebration entremets most requested at our
          Kala Ghoda counter.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-x-8 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
        {favourites.map((item) => (
          <article key={item.id} className="group flex flex-col">
            <SafeImage
              image={item.image}
              className="aspect-[4/3] w-full"
              imgClassName="group-hover:scale-105"
            />
            <div className="mt-4 flex items-baseline justify-between gap-4">
              <p className="text-xs text-brass">
                {item.favouriteNote ?? 'House Selection'} · {item.category}
              </p>
              <p className="text-sm font-medium tabular-nums text-espresso">
                {formatINR(item.priceInr)}
              </p>
            </div>
            <h2 className="mt-1.5 font-display text-2xl font-medium text-espresso">{item.name}</h2>
            <p className="mt-2 flex-1 text-sm leading-relaxed text-stone">{item.fullStory}</p>
            <button
              type="button"
              onClick={() => onAddToCart(item)}
              className="mt-5 w-full border border-hairline bg-surface py-2.5 text-xs font-medium text-espresso cursor-pointer transition-colors hover:border-espresso hover:bg-espresso hover:text-alabaster"
            >
              Add to Bag
            </button>
          </article>
        ))}
      </div>

      <div className="mt-16 flex flex-col items-start justify-between gap-6 border border-hairline bg-surface p-8 sm:flex-row sm:items-center lg:p-10">
        <div>
          <h2 className="font-display text-2xl font-medium text-espresso sm:text-3xl">
            Experience these fresh at your table.
          </h2>
          <p className="mt-1 text-sm text-stone">
            Reserve a morning or evening seating and request your favourite slice ahead of time.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('reservations')}
          className="inline-flex items-center gap-2 bg-espresso px-6 py-3 text-sm font-medium text-alabaster whitespace-nowrap shrink-0 cursor-pointer hover:bg-charcoal"
        >
          <span>Reserve a Table</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
