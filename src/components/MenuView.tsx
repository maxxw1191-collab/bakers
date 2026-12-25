import { useMemo, useState } from 'react';
import { Minus, Plus, Search, X } from 'lucide-react';
import { MENU_ITEMS } from '../data/bakersData';
import type { CartItem, DietaryType, MenuCategory, MenuItem } from '../types';
import {
  MENU_CATEGORIES,
  filterMenuItems,
  formatINR,
  getCategoryCounts,
  getItemQuantityInCart,
} from '../utils/catalog';
import { SafeImage } from './SafeImage';

interface MenuViewProps {
  cart: readonly CartItem[];
  onAddToCart: (item: MenuItem) => void;
  onUpdateQty: (itemId: string, delta: number) => void;
  onOpenCart: () => void;
}

export function MenuView({ cart, onAddToCart, onUpdateQty, onOpenCart }: MenuViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<MenuCategory | 'All'>('All');
  const [dietary, setDietary] = useState<DietaryType | 'All'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);

  const counts = useMemo(() => getCategoryCounts(MENU_ITEMS), []);
  const filtered = useMemo(
    () =>
      filterMenuItems(MENU_ITEMS, {
        category: selectedCategory,
        query: searchQuery,
        dietary,
      }),
    [selectedCategory, searchQuery, dietary],
  );

  const totalBagItems = cart.reduce((sum, entry) => sum + entry.quantity, 0);

  return (
    <section className="mx-auto max-w-7xl px-6 pb-20 pt-12 lg:px-10 lg:pt-16">
      <div className="flex flex-col items-start justify-between gap-6 border-b border-hairline pb-8 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-medium tracking-[0.12em] text-brass">Daily Offerings</p>
          <h1 className="mt-2 font-display text-4xl font-medium text-espresso sm:text-5xl">
            Our Menu
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-stone">
            Handcrafted specialty coffees, viennoiserie laminated with Normandy butter, celebration
            entremets, and wood-fired sourdough plates.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenCart}
          className="inline-flex items-center gap-2 border border-espresso bg-espresso px-5 py-3 text-xs font-medium tracking-wide text-alabaster whitespace-nowrap shrink-0 cursor-pointer hover:bg-charcoal"
        >
          <span>View Order Bag</span>
          <span className="tabular-nums">({totalBagItems})</span>
        </button>
      </div>

      {/* Category tabs */}
      <div className="mt-7 flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar" role="tablist" aria-label="Menu categories">
        {(['All', ...MENU_CATEGORIES] as const).map((cat) => {
          const active = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelectedCategory(cat)}
              className={`border px-4 py-2 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 ${
                active
                  ? 'border-espresso bg-espresso text-alabaster'
                  : 'border-hairline bg-surface text-stone hover:border-espresso hover:text-espresso'
              }`}
            >
              {cat} <span className="ml-1 tabular-nums opacity-75">{counts[cat] ?? 0}</span>
            </button>
          );
        })}
      </div>

      {/* Search & dietary filters */}
      <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone"
            aria-hidden="true"
          />
          <label htmlFor="menu-search" className="sr-only">
            Search menu items
          </label>
          <input
            id="menu-search"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search coffee, croissant, burrata..."
            className="w-full border border-hairline bg-surface py-2.5 pl-10 pr-4 text-sm text-espresso placeholder:text-stone/70 focus:border-espresso focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-1 border border-hairline bg-surface p-1">
          {(['All', 'Veg', 'Non-Veg'] as const).map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => setDietary(opt)}
              className={`px-3.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                dietary === opt ? 'bg-espresso text-alabaster' : 'text-stone hover:text-espresso'
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
      </div>

      {/* Results grid */}
      {filtered.length === 0 ? (
        <div className="mt-16 border border-hairline bg-surface px-6 py-16 text-center">
          <p className="font-display text-2xl text-espresso">No dishes match your filter.</p>
          <p className="mt-2 text-sm text-stone">
            Try clearing the search query or switching to another category.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('All');
              setDietary('All');
              setSearchQuery('');
            }}
            className="mt-6 border border-espresso px-5 py-2.5 text-xs font-medium text-espresso cursor-pointer hover:bg-espresso hover:text-alabaster"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => {
            const qty = getItemQuantityInCart(cart, item.id);
            return (
              <article key={item.id} className="group flex flex-col">
                <button
                  type="button"
                  onClick={() => setSelectedItem(item)}
                  className="text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brass"
                >
                  <SafeImage
                    image={item.image}
                    className="aspect-[4/3] w-full"
                    imgClassName="group-hover:scale-105"
                  />
                </button>

                <div className="mt-4 flex items-baseline justify-between gap-3">
                  <p className="text-xs text-stone">
                    {item.category} · {item.dietary}
                  </p>
                  <p className="text-sm font-medium tabular-nums text-espresso">
                    {formatINR(item.priceInr)}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedItem(item)}
                  className="mt-1.5 text-left font-display text-2xl font-medium text-espresso hover:text-brass cursor-pointer"
                >
                  {item.name}
                </button>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-stone">{item.description}</p>

                <div className="mt-5">
                  {qty === 0 ? (
                    <button
                      type="button"
                      onClick={() => onAddToCart(item)}
                      className="w-full border border-hairline bg-surface py-2.5 text-xs font-medium text-espresso cursor-pointer transition-colors hover:border-espresso hover:bg-espresso hover:text-alabaster"
                    >
                      Add to Bag
                    </button>
                  ) : (
                    <div className="flex items-center justify-between border border-espresso bg-surface">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.id, -1)}
                        className="flex h-10 w-12 items-center justify-center text-espresso hover:bg-linen cursor-pointer"
                        aria-label={`Remove one ${item.name}`}
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="text-xs font-medium tabular-nums text-espresso">
                        {qty} in bag
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.id, 1)}
                        className="flex h-10 w-12 items-center justify-center text-espresso hover:bg-linen cursor-pointer"
                        aria-label={`Add one more ${item.name}`}
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Item detail modal */}
      {selectedItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-espresso/70 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="menu-item-detail-title"
          onClick={() => setSelectedItem(null)}
        >
          <div
            className="grid max-h-[90vh] w-full max-w-3xl grid-cols-1 overflow-y-auto bg-alabaster md:grid-cols-2"
            onClick={(e) => e.stopPropagation()}
          >
            <SafeImage image={selectedItem.image} className="aspect-[4/3] w-full md:aspect-auto md:h-full" />
            <div className="flex flex-col p-7">
              <div className="flex items-start justify-between gap-4">
                <p className="text-xs text-stone">
                  {selectedItem.category} · {selectedItem.serving}
                </p>
                <button
                  type="button"
                  onClick={() => setSelectedItem(null)}
                  className="text-stone hover:text-espresso cursor-pointer"
                  aria-label="Close details"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <h2
                id="menu-item-detail-title"
                className="mt-2 font-display text-3xl font-medium text-espresso"
              >
                {selectedItem.name}
              </h2>
              <p className="mt-2 text-lg font-medium tabular-nums text-brass">
                {formatINR(selectedItem.priceInr)}
              </p>
              <p className="mt-4 text-sm leading-relaxed text-charcoal">{selectedItem.fullStory}</p>
              <div className="mt-6 space-y-2 border-t border-hairline pt-4 text-xs text-stone">
                <p>
                  <span className="font-medium text-espresso">Recommended pairing:</span>{' '}
                  {selectedItem.pairing}
                </p>
                <p>
                  <span className="font-medium text-espresso">Allergens:</span>{' '}
                  {selectedItem.allergens.length > 0 ? selectedItem.allergens.join(', ') : 'None declared'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onAddToCart(selectedItem);
                  setSelectedItem(null);
                }}
                className="mt-7 w-full bg-espresso py-3 text-sm font-medium text-alabaster cursor-pointer hover:bg-charcoal"
              >
                Add to Bag · {formatINR(selectedItem.priceInr)}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
