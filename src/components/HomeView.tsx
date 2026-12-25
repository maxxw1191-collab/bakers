import { ArrowRight } from 'lucide-react';
import {
  IMG_HERO_INTERIOR,
  MENU_ITEMS,
  SHOWCASE_GALLERY_ITEMS,
} from '../data/bakersData';
import type { MenuItem, PageView } from '../types';
import { formatINR } from '../utils/catalog';
import { SafeImage } from './SafeImage';

interface HomeViewProps {
  onNavigate: (page: PageView) => void;
  onAddToCart: (item: MenuItem) => void;
}

export function HomeView({ onNavigate, onAddToCart }: HomeViewProps) {
  const featured = MENU_ITEMS.filter((item) => item.isFavourite).slice(0, 3);
  const previewGallery = SHOWCASE_GALLERY_ITEMS.slice(0, 3);

  return (
    <div>
      {/* Hero Split */}
      <section className="mx-auto max-w-7xl px-6 pb-16 pt-10 lg:px-10 lg:pb-24 lg:pt-14">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="flex flex-col justify-center lg:col-span-5">
            <p className="text-xs font-medium tracking-[0.12em] text-brass">
              Kala Ghoda · Established 2018
            </p>
            <h1 className="mt-4 font-display text-[clamp(2.6rem,4.4vw,4rem)] font-medium leading-[1.06] tracking-tight text-espresso">
              Slow fermentation, quiet mornings, and warm tables.
            </h1>
            <p className="mt-6 max-w-md text-base leading-relaxed text-stone">
              BAKERS brings together Normandy-butter viennoiserie, single-origin Chikmagalur
              espresso, and an intimate dining salon crafted for lingering conversations.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate('reservations')}
                className="inline-flex items-center gap-2 bg-espresso px-6 py-3.5 text-sm font-medium text-alabaster cursor-pointer transition-colors duration-150 hover:bg-charcoal"
              >
                <span>Reserve a Table</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('gallery')}
                className="inline-flex items-center gap-2 border border-hairline bg-surface px-6 py-3.5 text-sm font-medium text-espresso cursor-pointer transition-colors duration-150 hover:border-espresso"
              >
                <span>Explore Gallery</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-7">
            <SafeImage
              image={{
                src: IMG_HERO_INTERIOR,
                alt: 'Sunlit BAKERS luxury bakery dining salon with fluted oak and brass pendants',
              }}
              loading="eager"
              className="aspect-[16/10] w-full lg:h-full lg:min-h-[500px]"
            />
          </div>
        </div>

        {/* Full-width quiet metrics strip below split */}
        <div className="mt-12 grid grid-cols-2 gap-8 border-t border-hairline pt-8 md:grid-cols-4">
          <div>
            <p className="font-display text-3xl font-medium tabular-nums text-espresso">72 Hours</p>
            <p className="mt-1 text-xs text-stone">Cold-proofed sourdough lamination</p>
          </div>
          <div>
            <p className="font-display text-3xl font-medium tabular-nums text-espresso">5:30 AM</p>
            <p className="mt-1 text-xs text-stone">First deck-oven batch daily</p>
          </div>
          <div>
            <p className="font-display text-3xl font-medium tabular-nums text-espresso">11 Slots</p>
            <p className="mt-1 text-xs text-stone">Daily reserved table seatings</p>
          </div>
          <div>
            <p className="font-display text-3xl font-medium tabular-nums text-espresso">15 Plates</p>
            <p className="mt-1 text-xs text-stone">Curated gallery archive</p>
          </div>
        </div>
      </section>

      {/* Signature Selections */}
      <section className="border-t border-hairline bg-surface py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-medium tracking-[0.12em] text-brass">From the Counter</p>
              <h2 className="mt-2 font-display text-3xl font-medium text-espresso sm:text-4xl">
                House Favourites
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('menu')}
              className="inline-flex items-center gap-1.5 border-b border-espresso pb-1 text-sm font-medium text-espresso cursor-pointer transition-opacity hover:opacity-75"
            >
              <span>View Full Menu</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-3">
            {featured.map((item) => (
              <article key={item.id} className="group flex flex-col">
                <SafeImage
                  image={item.image}
                  className="aspect-[4/3] w-full"
                  imgClassName="group-hover:scale-105"
                />
                <div className="mt-4 flex items-baseline justify-between gap-4">
                  <p className="text-xs text-stone">
                    {item.category} · {item.dietary}
                  </p>
                  <p className="text-sm font-medium tabular-nums text-espresso">
                    {formatINR(item.priceInr)}
                  </p>
                </div>
                <h3 className="mt-1.5 font-display text-2xl font-medium text-espresso">
                  {item.name}
                </h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-stone">{item.description}</p>
                <button
                  type="button"
                  onClick={() => onAddToCart(item)}
                  className="mt-5 w-full border border-hairline py-2.5 text-xs font-medium tracking-wide text-espresso cursor-pointer transition-colors duration-150 hover:border-espresso hover:bg-espresso hover:text-alabaster"
                >
                  Add to Bag
                </button>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Gallery Preview & Reservation Split */}
      <section className="mx-auto max-w-7xl px-6 py-16 lg:px-10 lg:py-24">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="text-xs font-medium tracking-[0.12em] text-brass">The Salon & Table</p>
            <h2 className="mt-2 font-display text-3xl font-medium text-espresso sm:text-4xl">
              Reserve your corner by the morning window.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-stone">
              Whether booking an unhurried espresso tasting, a weekend brunch table for six, or an
              evening dessert pairing, our reservation calendar shows live seating availability and
              confirms every booking with a unique reference number.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <button
                type="button"
                onClick={() => onNavigate('reservations')}
                className="bg-espresso px-6 py-3 text-sm font-medium text-alabaster cursor-pointer transition-colors hover:bg-charcoal"
              >
                Book a Table
              </button>
              <button
                type="button"
                onClick={() => onNavigate('gallery')}
                className="border-b border-espresso px-1 py-3 text-sm font-medium text-espresso cursor-pointer hover:opacity-75"
              >
                Browse 15 Photographs
              </button>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 lg:col-span-7">
            {previewGallery.map((frame, index) => (
              <button
                key={frame.id}
                type="button"
                onClick={() => onNavigate('gallery')}
                className={`group text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brass ${
                  index === 1 ? 'mt-8' : ''
                }`}
              >
                <SafeImage
                  image={frame.image}
                  className="aspect-[3/4] w-full"
                  imgClassName="group-hover:scale-105"
                />
                <p className="mt-2.5 text-xs text-stone truncate">{frame.title}</p>
              </button>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
