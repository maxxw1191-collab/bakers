/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { CartDrawer } from './components/CartDrawer';
import { FavouritesView } from './components/FavouritesView';
import { Footer } from './components/Footer';
import { GalleryView } from './components/GalleryView';
import { HomeView } from './components/HomeView';
import { MenuView } from './components/MenuView';
import { Navbar } from './components/Navbar';
import { ReservationsView } from './components/ReservationsView';
import type { CartItem, MenuItem, PageView, ReservationRecord } from './types';
import { addToCart, removeFromCart, updateCartQuantity } from './utils/catalog';
import {
  cancelReservationRecord,
  createReservationRecord,
  loadReservations,
} from './utils/reservationStore';

const CART_STORAGE_KEY = 'bakers_cart_v1';

function loadInitialCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [activePage, setActivePage] = useState<PageView>('home');
  const [cart, setCart] = useState<CartItem[]>(() => loadInitialCart());
  const [cartOpen, setCartOpen] = useState(false);
  const [reservations, setReservations] = useState<ReservationRecord[]>(() => loadReservations());

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore restricted storage errors
    }
  }, [cart]);

  const cartCount = cart.reduce((sum, entry) => sum + entry.quantity, 0);

  const handleAddToCart = (item: MenuItem) => {
    setCart((prev) => addToCart(prev, item, 1));
  };

  const handleUpdateQty = (itemId: string, delta: number) => {
    setCart((prev) => updateCartQuantity(prev, itemId, delta));
  };

  const handleRemoveFromCart = (itemId: string) => {
    setCart((prev) => removeFromCart(prev, itemId));
  };

  const handleClearCart = () => {
    setCart([]);
  };

  const handleCreateReservation = (record: ReservationRecord) => {
    setReservations((prev) => createReservationRecord(prev, record));
  };

  const handleCancelReservation = (id: string) => {
    setReservations((prev) => cancelReservationRecord(prev, id));
  };

  return (
    <div className="flex min-h-screen flex-col bg-alabaster text-espresso">
      <Navbar
        activePage={activePage}
        onNavigate={setActivePage}
        cartCount={cartCount}
        onOpenCart={() => setCartOpen(true)}
      />

      <main className="flex-1">
        {activePage === 'home' && (
          <HomeView onNavigate={setActivePage} onAddToCart={handleAddToCart} />
        )}
        {activePage === 'menu' && (
          <MenuView
            cart={cart}
            onAddToCart={handleAddToCart}
            onUpdateQty={handleUpdateQty}
            onOpenCart={() => setCartOpen(true)}
          />
        )}
        {activePage === 'gallery' && <GalleryView />}
        {activePage === 'reservations' && (
          <ReservationsView
            reservations={reservations}
            onCreateReservation={handleCreateReservation}
            onCancelReservation={handleCancelReservation}
          />
        )}
        {activePage === 'favourites' && (
          <FavouritesView onAddToCart={handleAddToCart} onNavigate={setActivePage} />
        )}
      </main>

      <Footer onNavigate={setActivePage} />

      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        cart={cart}
        onUpdateQty={handleUpdateQty}
        onRemove={handleRemoveFromCart}
        onClearCart={handleClearCart}
      />
    </div>
  );
}
