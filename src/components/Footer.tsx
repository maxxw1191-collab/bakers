import type { PageView } from '../types';

interface FooterProps {
  onNavigate: (page: PageView) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const go = (page: PageView) => {
    onNavigate(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="border-t border-hairline bg-espresso text-alabaster">
      <div className="mx-auto max-w-7xl px-6 py-16 lg:px-10 lg:py-20">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="font-display text-3xl tracking-[0.14em] text-alabaster">BAKERS</p>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-alabaster/75">
              Artisanal bakery, patisserie, and specialty coffee house in Kala Ghoda. Small-batch
              lamination baked before dawn, single-origin roasts poured through the evening.
            </p>
          </div>

          <div className="md:col-span-2">
            <p className="text-xs font-medium tracking-wider text-alabaster/60">Explore</p>
            <ul className="mt-4 space-y-2.5 text-sm text-alabaster/85">
              <li>
                <button type="button" onClick={() => go('home')} className="hover:text-white cursor-pointer">
                  Home
                </button>
              </li>
              <li>
                <button type="button" onClick={() => go('menu')} className="hover:text-white cursor-pointer">
                  Menu
                </button>
              </li>
              <li>
                <button type="button" onClick={() => go('gallery')} className="hover:text-white cursor-pointer">
                  Gallery
                </button>
              </li>
              <li>
                <button type="button" onClick={() => go('reservations')} className="hover:text-white cursor-pointer">
                  Reservations
                </button>
              </li>
              <li>
                <button type="button" onClick={() => go('favourites')} className="hover:text-white cursor-pointer">
                  House Favourites
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <p className="text-xs font-medium tracking-wider text-alabaster/60">Visit & Hours</p>
            <div className="mt-4 space-y-2 text-sm text-alabaster/85">
              <p>14 Rope Walk Lane, Kala Ghoda</p>
              <p>Mumbai, Maharashtra 400001</p>
              <p className="pt-2 tabular-nums text-alabaster/75">Mon – Sun · 8:00 AM – 10:30 PM</p>
            </div>
          </div>

          <div className="md:col-span-2">
            <p className="text-xs font-medium tracking-wider text-alabaster/60">Concierge</p>
            <div className="mt-4 space-y-2 text-sm text-alabaster/85">
              <p className="tabular-nums">+91 22 4091 2840</p>
              <p>table@bakershouse.in</p>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-alabaster/15 pt-8 text-xs text-alabaster/60 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} BAKERS. All rights reserved.</p>
          <p>Artisanal Bakery · Patisserie · Coffee House</p>
        </div>
      </div>
    </footer>
  );
}
