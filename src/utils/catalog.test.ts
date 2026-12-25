import assert from 'node:assert/strict';
import test from 'node:test';
import type { GalleryItem, MenuItem } from '../types';
import {
  MENU_CATEGORIES,
  addToCart,
  computeCartTotals,
  filterGalleryItems,
  filterMenuItems,
  formatINR,
  generateOrderNumber,
  getCategoryCounts,
  getFavouriteItems,
  getItemQuantityInCart,
  removeFromCart,
  updateCartQuantity,
  validateCheckoutForm,
} from './catalog';

const SAMPLE_ITEMS: MenuItem[] = [
  {
    id: 'coffee-1',
    name: 'Velvet Flat White',
    category: 'Coffee',
    priceInr: 310,
    description: 'Double ristretto with silky microfoam.',
    fullStory: 'Roasted in small batches.',
    serving: '220 ml',
    dietary: 'Veg',
    isFavourite: true,
    allergens: ['Dairy'],
    pairing: 'Butter Croissant',
    image: { src: '/a.jpg', alt: 'Flat white' },
  },
  {
    id: 'pizza-1',
    name: 'Wood-Fired Burrata Margherita',
    category: 'Pizza',
    priceInr: 690,
    description: '48-hour sourdough crust with creamy burrata.',
    fullStory: 'Baked at 450°C.',
    serving: '11-inch',
    dietary: 'Veg',
    isFavourite: true,
    allergens: ['Gluten', 'Dairy'],
    pairing: 'Espresso Tonic',
    image: { src: '/b.jpg', alt: 'Margherita pizza' },
  },
  {
    id: 'burger-1',
    name: 'Chicken Pesto Club',
    category: 'Burgers and Sandwiches',
    priceInr: 520,
    description: 'Grilled herb chicken on toasted sourdough.',
    fullStory: 'Served warm.',
    serving: '1 serving',
    dietary: 'Non-Veg',
    allergens: ['Gluten', 'Dairy', 'Nuts'],
    pairing: 'Iced Matcha',
    image: { src: '/c.jpg', alt: 'Club sandwich' },
  },
];

const SAMPLE_GALLERY: GalleryItem[] = [
  {
    id: 'g1',
    title: 'Main Espresso Bar',
    category: 'Interior',
    caption: 'Walnut and brass.',
    location: 'Mumbai Flagship',
    cameraMeta: '35mm · f/2.0',
    aspect: 'wide',
    image: { src: '/h.jpg', alt: 'Interior' },
  },
  {
    id: 'g2',
    title: 'Mirror Glaze Entremet',
    category: 'Desserts',
    caption: 'Glossy dark chocolate.',
    location: 'Pastry Studio',
    cameraMeta: '50mm · f/2.8',
    aspect: 'standard',
    image: { src: '/d.jpg', alt: 'Cake' },
  },
];

test('all 8 required menu categories are present in exact order', () => {
  assert.deepEqual(MENU_CATEGORIES, [
    'Coffee',
    'Hot Beverages',
    'Cold Beverages',
    'Cakes',
    'Pastries',
    'Burgers and Sandwiches',
    'Pizza',
    'Desserts',
  ]);
});

test('formatINR formats Indian Rupee values with grouping', () => {
  assert.equal(formatINR(310), '₹310');
  assert.equal(formatINR(1650), '₹1,650');
  assert.equal(formatINR(125000), '₹1,25,000');
});

test('filterMenuItems supports category, dietary, and search filtering', () => {
  assert.equal(filterMenuItems(SAMPLE_ITEMS, { category: 'All' }).length, 3);
  assert.equal(filterMenuItems(SAMPLE_ITEMS, { category: 'Pizza' }).length, 1);
  assert.equal(filterMenuItems(SAMPLE_ITEMS, { category: 'All', dietary: 'Veg' }).length, 2);
  assert.equal(filterMenuItems(SAMPLE_ITEMS, { category: 'All', dietary: 'Non-Veg' }).length, 1);
  assert.equal(
    filterMenuItems(SAMPLE_ITEMS, { category: 'All', query: 'burrata' })[0]?.id,
    'pizza-1',
  );
  assert.equal(filterMenuItems(SAMPLE_ITEMS, { category: 'Coffee', query: 'pizza' }).length, 0);
});

test('getCategoryCounts and getFavouriteItems compute accurate slices', () => {
  const counts = getCategoryCounts(SAMPLE_ITEMS);
  assert.equal(counts.All, 3);
  assert.equal(counts.Coffee, 1);
  assert.equal(counts.Pizza, 1);
  assert.equal(counts['Burgers and Sandwiches'], 1);
  assert.equal(counts.Desserts, 0);
  assert.equal(getFavouriteItems(SAMPLE_ITEMS).length, 2);
});

test('filterGalleryItems filters by gallery category', () => {
  assert.equal(filterGalleryItems(SAMPLE_GALLERY, 'All').length, 2);
  assert.equal(filterGalleryItems(SAMPLE_GALLERY, 'Interior').length, 1);
  assert.equal(filterGalleryItems(SAMPLE_GALLERY, 'Desserts').length, 1);
  assert.equal(filterGalleryItems(SAMPLE_GALLERY, 'Food Presentation').length, 0);
});

test('cart state transitions handle add, increment, decrement, remove, and lookup', () => {
  let cart = addToCart([], SAMPLE_ITEMS[0]);
  assert.equal(getItemQuantityInCart(cart, 'coffee-1'), 1);

  cart = addToCart(cart, SAMPLE_ITEMS[0], 2);
  assert.equal(getItemQuantityInCart(cart, 'coffee-1'), 3);

  cart = addToCart(cart, SAMPLE_ITEMS[1], 1);
  assert.equal(cart.length, 2);

  cart = updateCartQuantity(cart, 'coffee-1', -2);
  assert.equal(getItemQuantityInCart(cart, 'coffee-1'), 1);

  cart = updateCartQuantity(cart, 'coffee-1', -1);
  assert.equal(cart.length, 1);
  assert.equal(getItemQuantityInCart(cart, 'coffee-1'), 0);

  cart = removeFromCart(cart, 'pizza-1');
  assert.equal(cart.length, 0);
});

test('computeCartTotals computes GST, free delivery threshold, and pickup correctly', () => {
  const emptyTotals = computeCartTotals([], 'delivery');
  assert.equal(emptyTotals.grandTotal, 0);
  assert.equal(emptyTotals.deliveryFee, 0);

  const smallOrder = addToCart([], SAMPLE_ITEMS[0], 2); // 620 INR
  const deliverySmall = computeCartTotals(smallOrder, 'delivery');
  assert.equal(deliverySmall.subtotal, 620);
  assert.equal(deliverySmall.gst, 31);
  assert.equal(deliverySmall.deliveryFee, 99);
  assert.equal(deliverySmall.remainingForFreeDelivery, 379);
  assert.equal(deliverySmall.grandTotal, 750);

  const pickupSmall = computeCartTotals(smallOrder, 'pickup');
  assert.equal(pickupSmall.deliveryFee, 0);
  assert.equal(pickupSmall.remainingForFreeDelivery, 0);
  assert.equal(pickupSmall.grandTotal, 651);

  const largeOrder = addToCart(smallOrder, SAMPLE_ITEMS[1], 1); // 1310 INR
  const deliveryLarge = computeCartTotals(largeOrder, 'delivery');
  assert.equal(deliveryLarge.deliveryFee, 0);
  assert.equal(deliveryLarge.remainingForFreeDelivery, 0);
  assert.equal(deliveryLarge.gst, 66);
  assert.equal(deliveryLarge.grandTotal, 1376);
});

test('validateCheckoutForm enforces required customer fields per fulfillment mode', () => {
  const invalidDelivery = validateCheckoutForm({
    customerName: 'A',
    phone: '12345',
    email: 'bad-email',
    address: 'short',
    notes: '',
    fulfillment: 'delivery',
  });
  assert.ok(invalidDelivery.customerName);
  assert.ok(invalidDelivery.phone);
  assert.ok(invalidDelivery.email);
  assert.ok(invalidDelivery.address);

  const validPickup = validateCheckoutForm({
    customerName: 'Ananya Mehta',
    phone: '+91 98201 44512',
    email: '',
    address: '',
    notes: 'No sugar',
    fulfillment: 'pickup',
  });
  assert.deepEqual(validPickup, {});

  assert.equal(generateOrderNumber(1700004821), 'BKR-4821');
});
