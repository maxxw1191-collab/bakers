import { useMemo, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  Check,
  Clock,
  Copy,
  Minus,
  Plus,
  Search,
  Users,
} from 'lucide-react';
import { IMG_HERO_INTERIOR } from '../data/bakersData';
import type {
  ReservationFormInput,
  ReservationRecord,
  ReservationValidationErrors,
} from '../types';
import {
  MAX_GUESTS,
  MAX_SPECIAL_REQUEST_LENGTH,
  MIN_GUESTS,
  filterReservationsByLookup,
  formatDisplayDate,
  generateBookingReference,
  getMaxBookingDateISO,
  getSlotAvailability,
  getSlotLabel,
  getTodayISO,
  validateReservationForm,
} from '../utils/reservations';
import { SafeImage } from './SafeImage';

interface ReservationsViewProps {
  reservations: readonly ReservationRecord[];
  onCreateReservation: (record: ReservationRecord) => void;
  onCancelReservation: (id: string) => void;
}

export function ReservationsView({
  reservations,
  onCreateReservation,
  onCancelReservation,
}: ReservationsViewProps) {
  const todayISO = useMemo(() => getTodayISO(), []);
  const maxDateISO = useMemo(() => getMaxBookingDateISO(60), []);

  const [activeTab, setActiveTab] = useState<'book' | 'manage'>('book');
  const [form, setForm] = useState<ReservationFormInput>({
    fullName: '',
    email: '',
    phone: '',
    date: todayISO,
    timeSlot: '',
    guests: 2,
    specialRequests: '',
  });
  const [errors, setErrors] = useState<ReservationValidationErrors>({});
  const [confirmed, setConfirmed] = useState<ReservationRecord | null>(null);
  const [copiedRef, setCopiedRef] = useState(false);
  const [lookupQuery, setLookupQuery] = useState('');

  const slotAvailability = useMemo(
    () => getSlotAvailability(form.date, form.guests, reservations),
    [form.date, form.guests, reservations],
  );

  const groupedSlots = useMemo(() => {
    return {
      Morning: slotAvailability.filter((s) => s.period === 'Morning'),
      Afternoon: slotAvailability.filter((s) => s.period === 'Afternoon'),
      Evening: slotAvailability.filter((s) => s.period === 'Evening'),
    };
  }, [slotAvailability]);

  const filteredBookings = useMemo(
    () => filterReservationsByLookup(reservations, lookupQuery),
    [reservations, lookupQuery],
  );

  const confirmedCount = useMemo(
    () => reservations.filter((r) => r.status === 'confirmed').length,
    [reservations],
  );

  const updateField = <K extends keyof ReservationFormInput>(
    field: K,
    value: ReservationFormInput[K],
  ) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => {
      if (!prev[field] && !prev.duplicate) return prev;
      const next = { ...prev };
      delete next[field];
      delete next.duplicate;
      return next;
    });
  };

  const handleDateChange = (nextDate: string) => {
    setForm((prev) => ({ ...prev, date: nextDate, timeSlot: '' }));
    setErrors((prev) => {
      const next = { ...prev };
      delete next.date;
      delete next.timeSlot;
      delete next.duplicate;
      return next;
    });
  };

  const handleGuestsChange = (nextGuests: number) => {
    const clamped = Math.max(MIN_GUESTS, Math.min(MAX_GUESTS, nextGuests));
    setForm((prev) => ({ ...prev, guests: clamped }));
    setErrors((prev) => {
      const next = { ...prev };
      delete next.guests;
      delete next.timeSlot;
      return next;
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validateReservationForm(form, reservations, todayISO);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    const existingRefs = new Set(reservations.map((r) => r.reference));
    const reference = generateBookingReference(existingRefs);
    const record: ReservationRecord = {
      id: `res-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      reference,
      fullName: form.fullName.trim(),
      email: form.email.trim().toLowerCase(),
      phone: form.phone.trim(),
      date: form.date,
      timeSlot: form.timeSlot,
      guests: form.guests,
      specialRequests: form.specialRequests.trim(),
      status: 'confirmed',
      createdAt: new Date().toISOString(),
    };

    onCreateReservation(record);
    setConfirmed(record);
    setCopiedRef(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCopyRef = async (reference: string) => {
    try {
      await navigator.clipboard.writeText(reference);
      setCopiedRef(true);
      window.setTimeout(() => setCopiedRef(false), 2000);
    } catch {
      // Clipboard unavailable in restricted browser contexts
    }
  };

  const resetForNewBooking = () => {
    setConfirmed(null);
    setErrors({});
    setForm({
      fullName: '',
      email: '',
      phone: '',
      date: todayISO,
      timeSlot: '',
      guests: 2,
      specialRequests: '',
    });
  };

  return (
    <section className="mx-auto max-w-7xl px-6 pb-24 pt-12 lg:px-10 lg:pt-16">
      {/* Header & mode switch */}
      <div className="flex flex-col items-start justify-between gap-6 border-b border-hairline pb-8 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-medium tracking-[0.12em] text-brass">Table Concierge</p>
          <h1 className="mt-2 font-display text-4xl font-medium text-espresso sm:text-5xl">
            Table Reservations
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-stone">
            Reserve an unhurried table inside our Kala Ghoda salon. Live seating counts prevent
            overbooking and every confirmation generates a unique reference code.
          </p>
        </div>

        <div className="flex items-center border border-hairline bg-surface p-1" role="tablist" aria-label="Reservation views">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'book'}
            onClick={() => setActiveTab('book')}
            className={`px-4 py-2 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              activeTab === 'book' ? 'bg-espresso text-alabaster' : 'text-stone hover:text-espresso'
            }`}
          >
            Reserve a Table
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'manage'}
            onClick={() => setActiveTab('manage')}
            className={`px-4 py-2 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              activeTab === 'manage' ? 'bg-espresso text-alabaster' : 'text-stone hover:text-espresso'
            }`}
          >
            Saved Bookings <span className="ml-1 tabular-nums opacity-75">({confirmedCount})</span>
          </button>
        </div>
      </div>

      {activeTab === 'manage' ? (
        <div className="mt-10">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:max-w-md">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone"
                aria-hidden="true"
              />
              <label htmlFor="booking-lookup" className="sr-only">
                Search reservations
              </label>
              <input
                id="booking-lookup"
                type="search"
                value={lookupQuery}
                onChange={(e) => setLookupQuery(e.target.value)}
                placeholder="Search by reference, name, email, or phone..."
                className="w-full border border-hairline bg-surface py-2.5 pl-10 pr-4 text-sm text-espresso placeholder:text-stone/70 focus:border-espresso focus:outline-none"
              />
            </div>
            <p className="text-xs text-stone tabular-nums">
              Showing {filteredBookings.length} of {reservations.length} saved reservation
              {reservations.length === 1 ? '' : 's'}
            </p>
          </div>

          {filteredBookings.length === 0 ? (
            <div className="mt-8 border border-hairline bg-surface px-6 py-14 text-center">
              <p className="font-display text-2xl text-espresso">No reservations found.</p>
              <p className="mt-2 text-sm text-stone">
                Check the booking reference or email address, or make a new reservation.
              </p>
            </div>
          ) : (
            <div className="mt-6 divide-y divide-hairline border border-hairline bg-surface">
              {filteredBookings.map((booking) => (
                <div
                  key={booking.id}
                  className="flex flex-col gap-4 p-6 md:flex-row md:items-center md:justify-between"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                      <span className="font-medium tabular-nums text-espresso">
                        {booking.reference}
                      </span>
                      <span aria-hidden="true" className="text-stone">
                        ·
                      </span>
                      <span
                        className={
                          booking.status === 'confirmed'
                            ? 'font-medium text-forest'
                            : 'font-medium text-crimson'
                        }
                      >
                        {booking.status === 'confirmed' ? 'Confirmed' : 'Cancelled'}
                      </span>
                    </div>
                    <h2 className="font-display text-2xl font-medium text-espresso">
                      {booking.fullName}
                    </h2>
                    <p className="text-sm text-charcoal">
                      <span className="tabular-nums">{formatDisplayDate(booking.date)}</span>
                      <span className="mx-2 text-stone">·</span>
                      <span className="tabular-nums">{getSlotLabel(booking.timeSlot)}</span>
                      <span className="mx-2 text-stone">·</span>
                      <span className="tabular-nums">
                        {booking.guests} guest{booking.guests === 1 ? '' : 's'}
                      </span>
                    </p>
                    <p className="text-xs text-stone">
                      {booking.email} · {booking.phone}
                    </p>
                    {booking.specialRequests && (
                      <p className="pt-1 text-xs italic text-stone">
                        Note: “{booking.specialRequests}”
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    {booking.status === 'confirmed' && (
                      <button
                        type="button"
                        onClick={() => onCancelReservation(booking.id)}
                        className="border border-hairline px-4 py-2 text-xs font-medium text-crimson cursor-pointer transition-colors hover:border-crimson hover:bg-crimson hover:text-white"
                      >
                        Cancel Booking
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : confirmed ? (
        /* Booking Confirmation Card */
        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="border border-hairline bg-surface p-8 lg:col-span-7 lg:p-10">
            <div className="flex items-center gap-3 text-forest">
              <Check className="h-5 w-5" aria-hidden="true" />
              <p className="text-xs font-medium tracking-[0.12em]">Reservation Confirmed</p>
            </div>

            <h2 className="mt-4 font-display text-3xl font-medium text-espresso sm:text-4xl">
              We look forward to hosting you, {confirmed.fullName}.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-stone">
              Your table has been reserved and saved. Present the booking reference below when
              arriving at our Kala Ghoda host stand.
            </p>

            <div className="mt-8 flex flex-col justify-between gap-4 border border-hairline bg-alabaster p-5 sm:flex-row sm:items-center">
              <div>
                <p className="text-xs text-stone">Unique Booking Reference</p>
                <p
                  data-testid="booking-reference"
                  className="mt-1 font-display text-3xl font-medium tracking-wider tabular-nums text-espresso"
                >
                  {confirmed.reference}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleCopyRef(confirmed.reference)}
                className="inline-flex items-center gap-2 border border-espresso bg-surface px-4 py-2.5 text-xs font-medium text-espresso whitespace-nowrap shrink-0 cursor-pointer hover:bg-espresso hover:text-alabaster"
              >
                {copiedRef ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copiedRef ? 'Copied' : 'Copy Reference'}</span>
              </button>
            </div>

            <dl className="mt-8 grid grid-cols-2 gap-6 border-t border-hairline pt-6 text-sm sm:grid-cols-3">
              <div>
                <dt className="text-xs text-stone">Date</dt>
                <dd className="mt-1 font-medium text-espresso">
                  {formatDisplayDate(confirmed.date)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-stone">Time</dt>
                <dd className="mt-1 font-medium tabular-nums text-espresso">
                  {getSlotLabel(confirmed.timeSlot)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-stone">Party Size</dt>
                <dd className="mt-1 font-medium tabular-nums text-espresso">
                  {confirmed.guests} guest{confirmed.guests === 1 ? '' : 's'}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-stone">Email</dt>
                <dd className="mt-1 break-all text-espresso">{confirmed.email}</dd>
              </div>
              <div>
                <dt className="text-xs text-stone">Phone</dt>
                <dd className="mt-1 tabular-nums text-espresso">{confirmed.phone}</dd>
              </div>
              {confirmed.specialRequests && (
                <div className="col-span-2 sm:col-span-3">
                  <dt className="text-xs text-stone">Special Requests</dt>
                  <dd className="mt-1 text-charcoal">{confirmed.specialRequests}</dd>
                </div>
              )}
            </dl>

            <div className="mt-9 flex flex-wrap gap-4">
              <button
                type="button"
                onClick={() => setActiveTab('manage')}
                className="bg-espresso px-6 py-3 text-sm font-medium text-alabaster cursor-pointer hover:bg-charcoal"
              >
                View Saved Bookings
              </button>
              <button
                type="button"
                onClick={resetForNewBooking}
                className="border border-hairline bg-surface px-6 py-3 text-sm font-medium text-espresso cursor-pointer hover:border-espresso"
              >
                Make Another Reservation
              </button>
            </div>
          </div>

          <div className="lg:col-span-5">
            <SafeImage
              image={{
                src: IMG_HERO_INTERIOR,
                alt: 'Warm table setting prepared inside BAKERS salon',
              }}
              className="aspect-[4/3] w-full lg:h-full"
            />
          </div>
        </div>
      ) : (
        /* Reservation Form + Live Slot Picker */
        <div className="mt-10 grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
          <form onSubmit={handleSubmit} noValidate className="space-y-8 lg:col-span-8">
            {errors.duplicate && (
              <div
                role="alert"
                className="flex items-start gap-3 border border-crimson/40 bg-crimson/5 p-4 text-sm text-crimson"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <div>
                  <p className="font-medium">Duplicate Reservation Prevented</p>
                  <p className="mt-0.5 text-xs text-charcoal">{errors.duplicate}</p>
                </div>
              </div>
            )}

            {/* Step 1: Date & Guests */}
            <div className="border-b border-hairline pb-8">
              <h2 className="font-display text-2xl font-medium text-espresso">
                01. Date & Party Size
              </h2>
              <div className="mt-5 grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <label htmlFor="res-date" className="flex items-center gap-2 text-xs font-medium text-espresso">
                    <Calendar className="h-3.5 w-3.5 text-stone" aria-hidden="true" />
                    <span>Reservation date</span>
                  </label>
                  <input
                    id="res-date"
                    type="date"
                    min={todayISO}
                    max={maxDateISO}
                    value={form.date}
                    onChange={(e) => handleDateChange(e.target.value)}
                    className="mt-2 w-full border border-hairline bg-surface px-4 py-3 text-sm tabular-nums text-espresso focus:border-espresso focus:outline-none"
                  />
                  {errors.date && <p className="mt-1.5 text-xs text-crimson">{errors.date}</p>}
                </div>

                <div>
                  <label htmlFor="res-guests" className="flex items-center gap-2 text-xs font-medium text-espresso">
                    <Users className="h-3.5 w-3.5 text-stone" aria-hidden="true" />
                    <span>Number of guests</span>
                  </label>
                  <div className="mt-2 flex items-center border border-hairline bg-surface">
                    <button
                      type="button"
                      onClick={() => handleGuestsChange(form.guests - 1)}
                      disabled={form.guests <= MIN_GUESTS}
                      className="flex h-[46px] w-12 items-center justify-center text-espresso disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed hover:bg-linen"
                      aria-label="Decrease guests"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <input
                      id="res-guests"
                      type="number"
                      min={MIN_GUESTS}
                      max={MAX_GUESTS}
                      value={form.guests}
                      onChange={(e) => handleGuestsChange(Number(e.target.value))}
                      className="w-full border-x border-hairline bg-transparent py-2.5 text-center text-sm font-medium tabular-nums text-espresso focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => handleGuestsChange(form.guests + 1)}
                      disabled={form.guests >= MAX_GUESTS}
                      className="flex h-[46px] w-12 items-center justify-center text-espresso disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed hover:bg-linen"
                      aria-label="Increase guests"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                  {errors.guests && <p className="mt-1.5 text-xs text-crimson">{errors.guests}</p>}
                </div>
              </div>
            </div>

            {/* Step 2: Time Slot Availability */}
            <div className="border-b border-hairline pb-8">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="flex items-center gap-2 font-display text-2xl font-medium text-espresso">
                  <Clock className="h-4 w-4 text-stone" aria-hidden="true" />
                  <span>02. Select Available Time</span>
                </h2>
                <p className="text-xs text-stone">
                  {formatDisplayDate(form.date)} · {form.guests} guest
                  {form.guests === 1 ? '' : 's'}
                </p>
              </div>

              <div className="mt-5 space-y-5">
                {(['Morning', 'Afternoon', 'Evening'] as const).map((period) => (
                  <div key={period}>
                    <p className="mb-2.5 text-xs font-medium text-stone">{period}</p>
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                      {groupedSlots[period].map((slot) => {
                        const selected = form.timeSlot === slot.slot;
                        const disabled = !slot.canFitParty;
                        return (
                          <button
                            key={slot.slot}
                            type="button"
                            disabled={disabled}
                            onClick={() => updateField('timeSlot', slot.slot)}
                            aria-pressed={selected}
                            className={`flex flex-col items-start border px-3.5 py-2.5 text-left transition-colors duration-150 ${
                              disabled
                                ? 'cursor-not-allowed border-hairline bg-linen/70 text-stone/60'
                                : selected
                                  ? 'cursor-pointer border-espresso bg-espresso text-alabaster'
                                  : 'cursor-pointer border-hairline bg-surface text-espresso hover:border-espresso'
                            }`}
                          >
                            <span className="text-sm font-medium tabular-nums">{slot.label}</span>
                            <span
                              className={`mt-0.5 text-[11px] tabular-nums ${
                                selected
                                  ? 'text-alabaster/80'
                                  : slot.status === 'full'
                                    ? 'text-crimson'
                                    : slot.status === 'limited'
                                      ? 'text-brass-dark'
                                      : 'text-stone'
                              }`}
                            >
                              {slot.status === 'full'
                                ? 'Full'
                                : slot.remainingGuests < form.guests
                                  ? `${slot.remainingGuests} left`
                                  : slot.status === 'limited'
                                    ? `Limited · ${slot.remainingGuests} left`
                                    : `Available · ${slot.remainingGuests}`}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
              {errors.timeSlot && (
                <p className="mt-3 text-xs text-crimson" role="alert">
                  {errors.timeSlot}
                </p>
              )}
            </div>

            {/* Step 3: Guest Details */}
            <div className="space-y-5">
              <h2 className="font-display text-2xl font-medium text-espresso">
                03. Guest Details
              </h2>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label htmlFor="res-name" className="block text-xs font-medium text-espresso">
                    Full name
                  </label>
                  <input
                    id="res-name"
                    type="text"
                    autoComplete="name"
                    value={form.fullName}
                    onChange={(e) => updateField('fullName', e.target.value)}
                    placeholder="Ananya Mehta"
                    className="mt-1.5 w-full border border-hairline bg-surface px-4 py-3 text-sm text-espresso placeholder:text-stone/65 focus:border-espresso focus:outline-none"
                  />
                  {errors.fullName && (
                    <p className="mt-1.5 text-xs text-crimson">{errors.fullName}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="res-email" className="block text-xs font-medium text-espresso">
                    Email address
                  </label>
                  <input
                    id="res-email"
                    type="email"
                    autoComplete="email"
                    value={form.email}
                    onChange={(e) => updateField('email', e.target.value)}
                    placeholder="ananya@example.com"
                    className="mt-1.5 w-full border border-hairline bg-surface px-4 py-3 text-sm text-espresso placeholder:text-stone/65 focus:border-espresso focus:outline-none"
                  />
                  {errors.email && <p className="mt-1.5 text-xs text-crimson">{errors.email}</p>}
                </div>

                <div>
                  <label htmlFor="res-phone" className="block text-xs font-medium text-espresso">
                    Phone number
                  </label>
                  <input
                    id="res-phone"
                    type="tel"
                    autoComplete="tel"
                    value={form.phone}
                    onChange={(e) => updateField('phone', e.target.value)}
                    placeholder="+91 98201 44512"
                    className="mt-1.5 w-full border border-hairline bg-surface px-4 py-3 text-sm tabular-nums text-espresso placeholder:text-stone/65 focus:border-espresso focus:outline-none"
                  />
                  {errors.phone && <p className="mt-1.5 text-xs text-crimson">{errors.phone}</p>}
                </div>

                <div className="sm:col-span-2">
                  <div className="flex items-baseline justify-between gap-2">
                    <label htmlFor="res-requests" className="block text-xs font-medium text-espresso">
                      Special requests (optional)
                    </label>
                    <span className="text-[11px] tabular-nums text-stone">
                      {form.specialRequests.length}/{MAX_SPECIAL_REQUEST_LENGTH}
                    </span>
                  </div>
                  <textarea
                    id="res-requests"
                    rows={3}
                    value={form.specialRequests}
                    onChange={(e) => updateField('specialRequests', e.target.value)}
                    placeholder="Window booth, anniversary slice, nut-free preferences, high chair..."
                    className="mt-1.5 w-full border border-hairline bg-surface px-4 py-3 text-sm text-espresso placeholder:text-stone/65 focus:border-espresso focus:outline-none"
                  />
                  {errors.specialRequests && (
                    <p className="mt-1.5 text-xs text-crimson">{errors.specialRequests}</p>
                  )}
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-espresso px-6 py-4 text-sm font-medium tracking-wide text-alabaster cursor-pointer transition-colors duration-150 hover:bg-charcoal sm:w-auto sm:min-w-[260px]"
              >
                Confirm Reservation
              </button>
            </div>
          </form>

          {/* Editorial Aside */}
          <aside className="space-y-6 lg:sticky lg:top-24 lg:col-span-4">
            <SafeImage
              image={{
                src: IMG_HERO_INTERIOR,
                alt: 'Warm oak dining tables inside BAKERS Kala Ghoda',
              }}
              className="aspect-[4/3] w-full"
            />
            <div className="space-y-4 border border-hairline bg-surface p-6 text-sm">
              <h3 className="font-display text-2xl font-medium text-espresso">
                Reservation Summary
              </h3>
              <dl className="space-y-2.5 border-t border-hairline pt-4 text-xs">
                <div className="flex justify-between gap-4">
                  <dt className="text-stone">Date</dt>
                  <dd className="font-medium text-espresso">{formatDisplayDate(form.date)}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-stone">Time</dt>
                  <dd className="font-medium tabular-nums text-espresso">
                    {form.timeSlot ? getSlotLabel(form.timeSlot) : 'Not selected yet'}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-stone">Party</dt>
                  <dd className="font-medium tabular-nums text-espresso">
                    {form.guests} guest{form.guests === 1 ? '' : 's'}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-stone">Location</dt>
                  <dd className="font-medium text-espresso">Kala Ghoda Flagship</dd>
                </div>
              </dl>
              <p className="border-t border-hairline pt-4 text-xs leading-relaxed text-stone">
                Tables are held for 15 minutes past the reserved time. Duplicate bookings under the
                same email or phone for an identical seating are automatically prevented.
              </p>
            </div>
          </aside>
        </div>
      )}
    </section>
  );
}
