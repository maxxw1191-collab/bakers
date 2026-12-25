import type {
  CartItem,
  CartTotals,
  CheckoutFormInput,
  CheckoutValidationErrors,
  DietaryType,
  FulfillmentMode,
  GalleryCategory,
  GalleryItem,
  MenuCategory,
  MenuItem,
} from '../types';

export const MENU_CATEGORIES: readonly MenuCategory[] = [
  'Coffee',
  'Hot Beverages',
  'Cold Beverages',
  'Cakes',
  'Pastries',
  'Burgers and Sandwiches',
  'Pizza',
  'Desserts',
] as const;

export const GALLERY_CATEGORIES: readonly GalleryCategory[] = [
  'All',
  'Interior',
  'Coffee & Bakery',
  'Desserts',
  'Food Presentation',
] as const;

export const GST_RATE = 0.05;
export const DELIVERY_FEE_INR = 99;
export const FREE_DELIVERY_THRESHOLD_INR = 999;

export function formatINR(amount: number): string {
  const safeAmount = Number.isFinite(amount) ? Math.round(amount) : 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(safeAmount);
}

export interface MenuFilterOptions {
  category: MenuCategory | 'All';
  query?: string;
  dietary?: DietaryType | 'All';
}

export function filterMenuItems(items: readonly MenuItem[], options: MenuFilterOptions): MenuItem[] {
  const normalizedQuery = (options.query ?? '').trim().toLowerCase();
  const dietary = options.dietary ?? 'All';

  return items.filter((item) => {
    if (options.category !== 'All' && item.category !== options.category) {
      return false;
    }
    if (dietary !== 'All' && item.dietary !== dietary) {
      return false;
    }
    if (normalizedQuery.length > 0) {
      const haystack = `${item.name} ${item.category} ${item.description} ${item.pairing}`.toLowerCase();
      return haystack.includes(normalizedQuery);
    }
    return true;
  });
}

export function getCategoryCounts(items: readonly MenuItem[]): Record<MenuCategory | 'All', number> {
  const counts: Record<string, number> = { All: items.length };
  for (const category of MENU_CATEGORIES) {
    counts[category] = 0;
  }
  for (const item of items) {
    counts[item.category] = (counts[item.category] ?? 0) + 1;
  }
  return counts as Record<MenuCategory | 'All', number>;
}

export function getFavouriteItems(items: readonly MenuItem[]): MenuItem[] {
  return items.filter((item) => Boolean(item.isFavourite));
}

export function filterGalleryItems(
  items: readonly GalleryItem[],
  category: GalleryCategory,
): GalleryItem[] {
  if (category === 'All') {
    return [...items];
  }
  return items.filter((item) => item.category === category);
}

export function addToCart(cart: readonly CartItem[], item: MenuItem, quantity = 1): CartItem[] {
  const safeQty = Math.max(1, Math.floor(quantity));
  const existingIndex = cart.findIndex((entry) => entry.item.id === item.id);
  if (existingIndex === -1) {
    return [...cart, { item, quantity: safeQty }];
  }
  return cart.map((entry, idx) =>
    idx === existingIndex ? { ...entry, quantity: entry.quantity + safeQty } : entry,
  );
}

export function updateCartQuantity(cart: readonly CartItem[], itemId: string, delta: number): CartItem[] {
  return cart
    .map((entry) =>
      entry.item.id === itemId ? { ...entry, quantity: entry.quantity + delta } : entry,
    )
    .filter((entry) => entry.quantity > 0);
}

export function removeFromCart(cart: readonly CartItem[], itemId: string): CartItem[] {
  return cart.filter((entry) => entry.item.id !== itemId);
}

export function getItemQuantityInCart(cart: readonly CartItem[], itemId: string): number {
  return cart.find((entry) => entry.item.id === itemId)?.quantity ?? 0;
}

export function computeCartTotals(
  cart: readonly CartItem[],
  fulfillment: FulfillmentMode,
): CartTotals {
  const itemCount = cart.reduce((sum, entry) => sum + entry.quantity, 0);
  const subtotal = cart.reduce((sum, entry) => sum + entry.item.priceInr * entry.quantity, 0);
  const gst = Math.round(subtotal * GST_RATE);

  const deliveryFee =
    subtotal === 0 || fulfillment === 'pickup' || subtotal >= FREE_DELIVERY_THRESHOLD_INR
      ? 0
      : DELIVERY_FEE_INR;

  const remainingForFreeDelivery =
    fulfillment === 'delivery' && subtotal > 0 && subtotal < FREE_DELIVERY_THRESHOLD_INR
      ? FREE_DELIVERY_THRESHOLD_INR - subtotal
      : 0;

  return {
    itemCount,
    subtotal,
    gst,
    deliveryFee,
    freeDeliveryThreshold: FREE_DELIVERY_THRESHOLD_INR,
    remainingForFreeDelivery,
    grandTotal: subtotal + gst + deliveryFee,
  };
}

export function validateCheckoutForm(input: CheckoutFormInput): CheckoutValidationErrors {
  const errors: CheckoutValidationErrors = {};
  const name = input.customerName.trim();
  const digits = input.phone.replace(/\D/g, '');
  const email = input.email.trim();
  const address = input.address.trim();

  if (name.length < 2) {
    errors.customerName = 'Please enter your full name.';
  }

  if (digits.length < 10 || digits.length > 12) {
    errors.phone = 'Enter a valid 10-digit mobile number.';
  }

  if (email.length > 0 && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = 'Enter a valid email address or leave blank.';
  }

  if (input.fulfillment === 'delivery' && address.length < 10) {
    errors.address = 'Please enter your complete delivery address.';
  }

  return errors;
}

export function generateOrderNumber(timestamp = Date.now()): string {
  const tail = String(timestamp).slice(-4);
  return `BKR-${tail}`;
}
