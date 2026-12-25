import { useState } from 'react';
import { Check, Minus, Plus, Trash2, X } from 'lucide-react';
import type {
  CartItem,
  CheckoutFormInput,
  CheckoutValidationErrors,
  FulfillmentMode,
  OrderReceipt,
} from '../types';
import {
  computeCartTotals,
  formatINR,
  generateOrderNumber,
  validateCheckoutForm,
} from '../utils/catalog';
import { SafeImage } from './SafeImage';

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  cart: readonly CartItem[];
  onUpdateQty: (itemId: string, delta: number) => void;
  onRemove: (itemId: string) => void;
  onClearCart: () => void;
}

export function CartDrawer({
  open,
  onClose,
  cart,
  onUpdateQty,
  onRemove,
  onClearCart,
}: CartDrawerProps) {
  const [fulfillment, setFulfillment] = useState<FulfillmentMode>('delivery');
  const [showCheckout, setShowCheckout] = useState(false);
  const [receipt, setReceipt] = useState<OrderReceipt | null>(null);
  const [errors, setErrors] = useState<CheckoutValidationErrors>({});
  const [form, setForm] = useState<Omit<CheckoutFormInput, 'fulfillment'>>({
    customerName: '',
    phone: '',
    email: '',
    address: '',
    notes: '',
  });

  if (!open) return null;

  const totals = computeCartTotals(cart, fulfillment);

  const handleClose = () => {
    onClose();
  };

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validateCheckoutForm({ ...form, fulfillment });
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setReceipt({
      orderNumber: generateOrderNumber(),
      placedAt: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
      customerName: form.customerName.trim(),
      phone: form.phone.trim(),
      fulfillment,
      address: fulfillment === 'delivery' ? form.address.trim() : undefined,
      items: [...cart],
      totals,
    });
    onClearCart();
    setShowCheckout(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-espresso/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Order bag"
      onClick={handleClose}
    >
      <div
        className="flex h-full w-full max-w-md flex-col bg-alabaster shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-hairline px-6 py-5">
          <div>
            <h2 className="font-display text-2xl font-medium text-espresso">
              {receipt ? 'Order Confirmed' : showCheckout ? 'Checkout' : 'Your Bag'}
            </h2>
            {!receipt && (
              <p className="text-xs text-stone tabular-nums">
                {totals.itemCount} item{totals.itemCount === 1 ? '' : 's'}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="flex h-9 w-9 items-center justify-center text-stone hover:text-espresso cursor-pointer"
            aria-label="Close bag"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {receipt ? (
            <div className="space-y-6">
              <div className="flex items-start gap-3 border border-forest/30 bg-surface p-4">
                <Check className="mt-0.5 h-5 w-5 shrink-0 text-forest" aria-hidden="true" />
                <div>
                  <p className="text-sm font-medium text-espresso">
                    Thank you, {receipt.customerName}
                  </p>
                  <p className="mt-1 text-xs text-stone">
                    Order <span className="font-medium tabular-nums text-espresso">{receipt.orderNumber}</span>{' '}
                    received at {receipt.placedAt}.
                  </p>
                </div>
              </div>

              <div className="space-y-3 border-t border-hairline pt-4 text-sm">
                {receipt.items.map((entry) => (
                  <div key={entry.item.id} className="flex justify-between gap-4">
                    <span className="text-charcoal">
                      {entry.quantity} × {entry.item.name}
                    </span>
                    <span className="tabular-nums text-espresso">
                      {formatINR(entry.item.priceInr * entry.quantity)}
                    </span>
                  </div>
                ))}
                <div className="border-t border-hairline pt-3 flex justify-between font-medium text-espresso">
                  <span>Total Paid on {receipt.fulfillment === 'delivery' ? 'Delivery' : 'Pickup'}</span>
                  <span className="tabular-nums">{formatINR(receipt.totals.grandTotal)}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setReceipt(null);
                  handleClose();
                }}
                className="w-full bg-espresso py-3 text-sm font-medium text-alabaster cursor-pointer hover:bg-charcoal"
              >
                Done
              </button>
            </div>
          ) : cart.length === 0 ? (
            <div className="py-16 text-center">
              <p className="font-display text-2xl text-espresso">Your bag is empty.</p>
              <p className="mt-2 text-sm text-stone">
                Add coffees, pastries, or celebration cakes from the menu to begin.
              </p>
            </div>
          ) : showCheckout ? (
            <form id="checkout-form" onSubmit={handlePlaceOrder} className="space-y-4">
              <div>
                <label htmlFor="co-name" className="block text-xs font-medium text-espresso">
                  Full name
                </label>
                <input
                  id="co-name"
                  type="text"
                  value={form.customerName}
                  onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                  className="mt-1.5 w-full border border-hairline bg-surface px-3.5 py-2.5 text-sm text-espresso focus:border-espresso focus:outline-none"
                />
                {errors.customerName && (
                  <p className="mt-1 text-xs text-crimson">{errors.customerName}</p>
                )}
              </div>

              <div>
                <label htmlFor="co-phone" className="block text-xs font-medium text-espresso">
                  Mobile number
                </label>
                <input
                  id="co-phone"
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+91 98201 44512"
                  className="mt-1.5 w-full border border-hairline bg-surface px-3.5 py-2.5 text-sm text-espresso focus:border-espresso focus:outline-none"
                />
                {errors.phone && <p className="mt-1 text-xs text-crimson">{errors.phone}</p>}
              </div>

              <div>
                <label htmlFor="co-email" className="block text-xs font-medium text-espresso">
                  Email (optional)
                </label>
                <input
                  id="co-email"
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="mt-1.5 w-full border border-hairline bg-surface px-3.5 py-2.5 text-sm text-espresso focus:border-espresso focus:outline-none"
                />
                {errors.email && <p className="mt-1 text-xs text-crimson">{errors.email}</p>}
              </div>

              {fulfillment === 'delivery' && (
                <div>
                  <label htmlFor="co-address" className="block text-xs font-medium text-espresso">
                    Delivery address
                  </label>
                  <textarea
                    id="co-address"
                    rows={3}
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                    className="mt-1.5 w-full border border-hairline bg-surface px-3.5 py-2.5 text-sm text-espresso focus:border-espresso focus:outline-none"
                  />
                  {errors.address && <p className="mt-1 text-xs text-crimson">{errors.address}</p>}
                </div>
              )}

              <button
                type="button"
                onClick={() => setShowCheckout(false)}
                className="text-xs text-stone underline hover:text-espresso cursor-pointer"
              >
                Back to bag items
              </button>
            </form>
          ) : (
            <div className="space-y-5">
              <div className="grid grid-cols-2 border border-hairline bg-surface p-1">
                {(['delivery', 'pickup'] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setFulfillment(mode)}
                    className={`py-2 text-xs font-medium capitalize cursor-pointer ${
                      fulfillment === mode ? 'bg-espresso text-alabaster' : 'text-stone'
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>

              {totals.remainingForFreeDelivery > 0 && (
                <p className="text-xs text-stone">
                  Add <span className="font-medium tabular-nums text-espresso">{formatINR(totals.remainingForFreeDelivery)}</span>{' '}
                  more for complimentary delivery.
                </p>
              )}

              <ul className="divide-y divide-hairline">
                {cart.map((entry) => (
                  <li key={entry.item.id} className="flex gap-4 py-4">
                    <SafeImage image={entry.item.image} className="h-20 w-20 shrink-0" />
                    <div className="flex flex-1 flex-col">
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-display text-lg leading-snug text-espresso">
                          {entry.item.name}
                        </p>
                        <button
                          type="button"
                          onClick={() => onRemove(entry.item.id)}
                          className="text-stone hover:text-crimson cursor-pointer"
                          aria-label={`Remove ${entry.item.name}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <p className="mt-0.5 text-xs tabular-nums text-stone">
                        {formatINR(entry.item.priceInr)} each
                      </p>
                      <div className="mt-auto flex items-center justify-between pt-2">
                        <div className="flex items-center border border-hairline bg-surface">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(entry.item.id, -1)}
                            className="flex h-7 w-7 items-center justify-center text-espresso cursor-pointer"
                            aria-label={`Decrease quantity of ${entry.item.name}`}
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="w-7 text-center text-xs tabular-nums text-espresso">
                            {entry.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(entry.item.id, 1)}
                            className="flex h-7 w-7 items-center justify-center text-espresso cursor-pointer"
                            aria-label={`Increase quantity of ${entry.item.name}`}
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                        <p className="text-sm font-medium tabular-nums text-espresso">
                          {formatINR(entry.item.priceInr * entry.quantity)}
                        </p>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {!receipt && cart.length > 0 && (
          <div className="border-t border-hairline bg-surface px-6 py-5">
            <div className="space-y-1.5 text-xs text-stone">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="tabular-nums text-espresso">{formatINR(totals.subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span>GST (5%)</span>
                <span className="tabular-nums text-espresso">{formatINR(totals.gst)}</span>
              </div>
              <div className="flex justify-between">
                <span>Delivery</span>
                <span className="tabular-nums text-espresso">
                  {totals.deliveryFee === 0 ? 'Complimentary' : formatINR(totals.deliveryFee)}
                </span>
              </div>
              <div className="flex justify-between border-t border-hairline pt-2.5 text-sm font-medium text-espresso">
                <span>Total</span>
                <span className="tabular-nums">{formatINR(totals.grandTotal)}</span>
              </div>
            </div>

            {showCheckout ? (
              <button
                type="submit"
                form="checkout-form"
                className="mt-4 w-full bg-espresso py-3 text-sm font-medium text-alabaster cursor-pointer hover:bg-charcoal"
              >
                Confirm Order · {formatINR(totals.grandTotal)}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setShowCheckout(true)}
                className="mt-4 w-full bg-espresso py-3 text-sm font-medium text-alabaster cursor-pointer hover:bg-charcoal"
              >
                Proceed to Checkout
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
