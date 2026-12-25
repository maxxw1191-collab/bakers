import type {
  ReservationFormInput,
  ReservationRecord,
  ReservationValidationErrors,
  TimeSlotAvailability,
} from '../types';

export interface ReservationSlotDefinition {
  slot: string; // HH:mm (24h)
  label: string; // 12h display
  period: 'Morning' | 'Afternoon' | 'Evening';
  capacityGuests: number;
}

export const MIN_GUESTS = 1;
export const MAX_GUESTS = 12;
export const MAX_SPECIAL_REQUEST_LENGTH = 300;
export const DEFAULT_SLOT_CAPACITY = 16;

export const RESERVATION_SLOTS: readonly ReservationSlotDefinition[] = [
  { slot: '08:30', label: '8:30 AM', period: 'Morning', capacityGuests: 16 },
  { slot: '09:30', label: '9:30 AM', period: 'Morning', capacityGuests: 16 },
  { slot: '10:30', label: '10:30 AM', period: 'Morning', capacityGuests: 16 },
  { slot: '11:30', label: '11:30 AM', period: 'Morning', capacityGuests: 16 },
  { slot: '12:30', label: '12:30 PM', period: 'Afternoon', capacityGuests: 18 },
  { slot: '13:30', label: '1:30 PM', period: 'Afternoon', capacityGuests: 18 },
  { slot: '15:00', label: '3:00 PM', period: 'Afternoon', capacityGuests: 16 },
  { slot: '16:30', label: '4:30 PM', period: 'Afternoon', capacityGuests: 16 },
  { slot: '18:00', label: '6:00 PM', period: 'Evening', capacityGuests: 18 },
  { slot: '19:30', label: '7:30 PM', period: 'Evening', capacityGuests: 18 },
  { slot: '20:30', label: '8:30 PM', period: 'Evening', capacityGuests: 16 },
] as const;

export function formatDateISO(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getTodayISO(): string {
  return formatDateISO(new Date());
}

export function getMaxBookingDateISO(daysAhead = 60, baseDate = new Date()): string {
  const d = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate());
  d.setDate(d.getDate() + daysAhead);
  return formatDateISO(d);
}

export function formatDisplayDate(isoDate: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return isoDate;
  const [y, m, d] = isoDate.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function getSlotLabel(slot: string): string {
  const found = RESERVATION_SLOTS.find((s) => s.slot === slot);
  return found ? found.label : slot;
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function normalizePhoneDigits(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  // Normalize 12-digit India country code prefix if present
  if (digits.length === 12 && digits.startsWith('91')) {
    return digits.slice(2);
  }
  return digits;
}

export function getSlotAvailability(
  date: string,
  guests: number,
  reservations: readonly ReservationRecord[],
): TimeSlotAvailability[] {
  const safeGuests = Math.max(MIN_GUESTS, Math.min(MAX_GUESTS, Math.floor(guests || 1)));

  return RESERVATION_SLOTS.map((def) => {
    const bookedGuests = reservations
      .filter((r) => r.status === 'confirmed' && r.date === date && r.timeSlot === def.slot)
      .reduce((sum, r) => sum + r.guests, 0);

    const remainingGuests = Math.max(0, def.capacityGuests - bookedGuests);
    let status: TimeSlotAvailability['status'] = 'available';
    if (remainingGuests === 0) {
      status = 'full';
    } else if (remainingGuests <= 6) {
      status = 'limited';
    }

    return {
      slot: def.slot,
      label: def.label,
      period: def.period,
      bookedGuests,
      capacityGuests: def.capacityGuests,
      remainingGuests,
      status,
      canFitParty: remainingGuests >= safeGuests,
    };
  });
}

export function findDuplicateReservation(
  input: Pick<ReservationFormInput, 'email' | 'phone' | 'date' | 'timeSlot'>,
  reservations: readonly ReservationRecord[],
): ReservationRecord | null {
  const email = normalizeEmail(input.email);
  const phoneDigits = normalizePhoneDigits(input.phone);

  if (!input.date || !input.timeSlot) return null;

  return (
    reservations.find((r) => {
      if (r.status !== 'confirmed') return false;
      if (r.date !== input.date || r.timeSlot !== input.timeSlot) return false;
      const sameEmail = email.length > 0 && normalizeEmail(r.email) === email;
      const samePhone = phoneDigits.length >= 10 && normalizePhoneDigits(r.phone) === phoneDigits;
      return sameEmail || samePhone;
    }) ?? null
  );
}

export function validateReservationForm(
  input: ReservationFormInput,
  reservations: readonly ReservationRecord[],
  todayISO = getTodayISO(),
): ReservationValidationErrors {
  const errors: ReservationValidationErrors = {};
  const fullName = input.fullName.trim();
  const email = input.email.trim();
  const phoneDigits = input.phone.replace(/\D/g, '');
  const specialRequests = input.specialRequests.trim();

  if (fullName.length < 2) {
    errors.fullName = 'Please enter your full name (at least 2 characters).';
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (phoneDigits.length < 10 || phoneDigits.length > 13) {
    errors.phone = 'Please enter a valid phone number (10 digits minimum).';
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.date)) {
    errors.date = 'Please select a reservation date.';
  } else if (input.date < todayISO) {
    errors.date = 'Please choose today or a future date.';
  }

  if (!input.timeSlot || !RESERVATION_SLOTS.some((s) => s.slot === input.timeSlot)) {
    errors.timeSlot = 'Please select an available time slot.';
  }

  if (!Number.isInteger(input.guests) || input.guests < MIN_GUESTS || input.guests > MAX_GUESTS) {
    errors.guests = `Party size must be between ${MIN_GUESTS} and ${MAX_GUESTS} guests.`;
  }

  if (specialRequests.length > MAX_SPECIAL_REQUEST_LENGTH) {
    errors.specialRequests = `Special requests must be under ${MAX_SPECIAL_REQUEST_LENGTH} characters.`;
  }

  // Check slot capacity if date, timeSlot, and guests are valid
  const hasValidDate = !errors.date;
  const hasValidSlot =
    Boolean(input.timeSlot) && RESERVATION_SLOTS.some((s) => s.slot === input.timeSlot);

  if (hasValidDate && hasValidSlot && !errors.guests) {
    const availability = getSlotAvailability(input.date, input.guests, reservations).find(
      (s) => s.slot === input.timeSlot,
    );
    if (availability && !availability.canFitParty) {
      errors.timeSlot =
        availability.remainingGuests === 0
          ? 'This time slot is fully booked. Please select another time.'
          : `Only ${availability.remainingGuests} seat${availability.remainingGuests === 1 ? '' : 's'} left for this slot.`;
    }
  }

  // Prevent duplicate reservation for the same person on the same date & time
  if (hasValidDate && hasValidSlot && (!errors.email || !errors.phone)) {
    const duplicate = findDuplicateReservation(input, reservations);
    if (duplicate) {
      errors.duplicate = `A reservation already exists for this email or phone at ${getSlotLabel(
        duplicate.timeSlot,
      )} on ${formatDisplayDate(duplicate.date)} (Ref: ${duplicate.reference}).`;
    }
  }

  return errors;
}

export function generateBookingReference(
  existingReferences: ReadonlySet<string> = new Set(),
  seed?: number,
): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let attempt = 0;

  while (attempt < 50) {
    let code = '';
    for (let i = 0; i < 6; i++) {
      const idx =
        seed !== undefined && attempt === 0
          ? Math.abs((seed * (i + 7) + i * 31) % alphabet.length)
          : Math.floor(Math.random() * alphabet.length);
      code += alphabet[idx];
    }
    const reference = `BKR-${code.slice(0, 3)}-${code.slice(3)}`;
    if (!existingReferences.has(reference)) {
      return reference;
    }
    attempt += 1;
  }

  return `BKR-${Date.now().toString(36).toUpperCase().slice(-6)}`;
}

export function filterReservationsByLookup(
  reservations: readonly ReservationRecord[],
  query: string,
): ReservationRecord[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) {
    return [...reservations].sort((a, b) =>
      `${b.date} ${b.timeSlot}`.localeCompare(`${a.date} ${a.timeSlot}`),
    );
  }
  const phoneDigits = normalizePhoneDigits(query);

  return reservations
    .filter((r) => {
      if (r.reference.toLowerCase().includes(normalized)) return true;
      if (r.email.toLowerCase().includes(normalized)) return true;
      if (r.fullName.toLowerCase().includes(normalized)) return true;
      if (phoneDigits.length >= 4 && normalizePhoneDigits(r.phone).includes(phoneDigits)) return true;
      return false;
    })
    .sort((a, b) => `${b.date} ${b.timeSlot}`.localeCompare(`${a.date} ${a.timeSlot}`));
}
