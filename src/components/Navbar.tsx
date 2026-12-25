import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { PageView } from '../types';

interface NavbarProps {
  activePage: PageView;
  onNavigate: (page: PageView) => void;
  cartCount: number;
  onOpenCart: () => void;
}

const NAV_ITEMS: { id: PageView; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'menu', label: 'Menu' },
  { id: 'gallery', label: 'Gallery' },
  { id: 'reservations', label: 'Reservations' },
  { id: 'favourites', label: 'Favourites' },
];

export function Navbar({ activePage, onNavigate, cartCount, onOpenCart }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSelect = (page: PageView) => {
    onNavigate(page);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-40 border-b border-hairline bg-alabaster/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-6 lg:px-10">
        {/* Zone 1: Single wordmark */}
        <button
          type="button"
          onClick={() => handleSelect('home')}
          className="font-display text-2xl font-medium tracking-[0.14em] text-espresso whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brass"
          aria-label="BAKERS home"
        >
          BAKERS
        </button>

        {/* Zone 2: Clean single-line text navigation */}
        <nav className="hidden items-center gap-7 md:flex" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => {
            const active = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`relative py-1 text-sm whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brass ${
                  active ? 'font-medium text-espresso' : 'text-stone hover:text-espresso'
                }`}
                aria-current={active ? 'page' : undefined}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 -bottom-0.5 h-px bg-espresso transition-opacity duration-200 ${
                    active ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action (desktop) + mobile menu toggle */}
        <div className="flex items-center gap-3 shrink-0">
          {activePage === 'menu' || cartCount > 0 ? (
            <button
              type="button"
              onClick={onOpenCart}
              className="hidden items-center gap-2 bg-espresso px-5 py-2.5 text-xs font-medium tracking-wide text-alabaster whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 hover:bg-charcoal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brass md:inline-flex"
            >
              <span>Bag</span>
              <span className="tabular-nums opacity-85">({cartCount})</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => handleSelect('reservations')}
              className="hidden bg-espresso px-5 py-2.5 text-xs font-medium tracking-wide text-alabaster whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 hover:bg-charcoal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brass md:inline-flex"
            >
              Reserve Table
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((open) => !open)}
            className="inline-flex h-10 w-10 items-center justify-center text-espresso md:hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brass"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile slide-down drawer */}
      {mobileOpen && (
        <div className="border-t border-hairline bg-alabaster px-6 pb-6 pt-4 md:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {NAV_ITEMS.map((item) => {
              const active = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  className={`flex min-h-[44px] items-center justify-between border-b border-hairline/70 py-2 text-left text-base cursor-pointer ${
                    active ? 'font-medium text-espresso' : 'text-stone'
                  }`}
                  aria-current={active ? 'page' : undefined}
                >
                  <span>{item.label}</span>
                  {active && <span className="text-xs text-brass">Current</span>}
                </button>
              );
            })}
          </nav>
          <div className="mt-5 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={() => handleSelect('reservations')}
              className="min-h-[44px] w-full bg-espresso px-5 py-3 text-sm font-medium text-alabaster cursor-pointer"
            >
              Reserve Table
            </button>
            {cartCount > 0 && (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenCart();
                }}
                className="min-h-[44px] w-full border border-espresso px-5 py-3 text-sm font-medium text-espresso cursor-pointer"
              >
                Open Bag ({cartCount})
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
