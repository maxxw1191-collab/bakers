export type MenuCategory =
  | 'Coffee'
  | 'Hot Beverages'
  | 'Cold Beverages'
  | 'Cakes'
  | 'Pastries'
  | 'Burgers and Sandwiches'
  | 'Pizza'
  | 'Desserts';

export type DietaryType = 'Veg' | 'Non-Veg';

export type GalleryCategory =
  | 'All'
  | 'Interior'
  | 'Coffee & Bakery'
  | 'Desserts'
  | 'Food Presentation';

export type ShowcaseGalleryCategory =
  | 'All'
  | 'Coffee Photography'
  | 'Cakes & Pastries'
  | 'Cafe Interiors'
  | 'Bakery Preparation'
  | 'Customer Experiences';

export type PageView = 'home' | 'menu' | 'gallery' | 'reservations' | 'favourites';

export type FulfillmentMode = 'delivery' | 'pickup';

export interface ImageFraming {
  src: string;
  alt: string;
  /** CSS transform-origin percentage, e.g. '28% 58%' to frame a specific subject */
  origin?: string;
  /** Subtle scale multiplier >= 1 to tighten framing on individual subjects */
  scale?: number;
  /** Optional subtle color grading adjustment */
  filter?: string;
  /** Object-position fallback */
  position?: string;
}

export interface MenuItem {
  id: string;
  name: string;
  category: MenuCategory;
  priceInr: number;
  description: string;
  fullStory: string;
  serving: string;
  dietary: DietaryType;
  isFavourite?: boolean;
  favouriteNote?: string;
  allergens: string[];
  pairing: string;
  image: ImageFraming;
}

export interface CartItem {
  item: MenuItem;
  quantity: number;
}

export interface GalleryItem {
  id: string;
  title: string;
  category: Exclude<GalleryCategory, 'All'>;
  caption: string;
  location: string;
  cameraMeta: string;
  aspect: 'wide' | 'tall' | 'standard';
  image: ImageFraming;
}

export interface ShowcaseGalleryItem {
  id: string;
  title: string;
  category: Exclude<ShowcaseGalleryCategory, 'All'>;
  caption: string;
  location: string;
  cameraMeta: string;
  heightClass: string;
  image: ImageFraming;
}

export type ReservationStatus = 'confirmed' | 'cancelled';

export interface ReservationRecord {
  id: string;
  reference: string;
  fullName: string;
  email: string;
  phone: string;
  date: string; // YYYY-MM-DD
  timeSlot: string; // e.g. "10:30"
  guests: number;
  specialRequests: string;
  status: ReservationStatus;
  createdAt: string;
}

export interface ReservationFormInput {
  fullName: string;
  email: string;
  phone: string;
  date: string;
  timeSlot: string;
  guests: number;
  specialRequests: string;
}

export interface ReservationValidationErrors {
  fullName?: string;
  email?: string;
  phone?: string;
  date?: string;
  timeSlot?: string;
  guests?: string;
  specialRequests?: string;
  duplicate?: string;
}

export interface TimeSlotAvailability {
  slot: string;
  label: string;
  period: 'Morning' | 'Afternoon' | 'Evening';
  bookedGuests: number;
  capacityGuests: number;
  remainingGuests: number;
  status: 'available' | 'limited' | 'full';
  canFitParty: boolean;
}

export interface CheckoutFormInput {
  customerName: string;
  phone: string;
  email: string;
  address: string;
  notes: string;
  fulfillment: FulfillmentMode;
}

export interface CheckoutValidationErrors {
  customerName?: string;
  phone?: string;
  email?: string;
  address?: string;
}

export interface CartTotals {
  itemCount: number;
  subtotal: number;
  gst: number;
  deliveryFee: number;
  freeDeliveryThreshold: number;
  remainingForFreeDelivery: number;
  grandTotal: number;
}

export interface OrderReceipt {
  orderNumber: string;
  placedAt: string;
  customerName: string;
  phone: string;
  fulfillment: FulfillmentMode;
  address?: string;
  items: CartItem[];
  totals: CartTotals;
}
