import assert from 'node:assert/strict';
import test from 'node:test';
import type { ReservationRecord } from '../types';
import {
  filterReservationsByLookup,
  findDuplicateReservation,
  generateBookingReference,
  getSlotAvailability,
  normalizePhoneDigits,
  validateReservationForm,
} from './reservations';

const BASE_RESERVATIONS: ReservationRecord[] = [
  {
    id: 'res-1',
    reference: 'BKR-A4K-7P2',
    fullName: 'Meera Kapoor',
    email: 'meera@example.com',
    phone: '+91 98201 11223',
    date: '2026-12-26',
    timeSlot: '10:30',
    guests: 12,
    specialRequests: 'Window booth please',
    status: 'confirmed',
    createdAt: '2026-12-24T10:00:00.000Z',
  },
  {
    id: 'res-2',
    reference: 'BKR-M9T-3W5',
    fullName: 'Kabir Shah',
    email: 'kabir@example.com',
    phone: '9820199887',
    date: '2026-12-26',
    timeSlot: '10:30',
    guests: 4,
    specialRequests: '',
    status: 'confirmed',
    createdAt: '2026-12-24T11:00:00.000Z',
  },
  {
    id: 'res-3',
    reference: 'BKR-C7N-2Q8',
    fullName: 'Riya Nair',
    email: 'riya@example.com',
    phone: '9811122233',
    date: '2026-12-26',
    timeSlot: '19:30',
    guests: 6,
    specialRequests: 'Anniversary cake',
    status: 'cancelled',
    createdAt: '2026-12-24T12:00:00.000Z',
  },
];

test('normalizePhoneDigits strips formatting and +91 country prefix', () => {
  assert.equal(normalizePhoneDigits('+91 98201 11223'), '9820111223');
  assert.equal(normalizePhoneDigits('98201-11223'), '9820111223');
});

test('getSlotAvailability marks full slots and ignores cancelled bookings', () => {
  const slots = getSlotAvailability('2026-12-26', 2, BASE_RESERVATIONS);
  const slot1030 = slots.find((s) => s.slot === '10:30');
  const slot1930 = slots.find((s) => s.slot === '19:30');

  assert.equal(slot1030?.bookedGuests, 16);
  assert.equal(slot1030?.remainingGuests, 0);
  assert.equal(slot1030?.status, 'full');
  assert.equal(slot1030?.canFitParty, false);

  assert.equal(slot1930?.bookedGuests, 0);
  assert.equal(slot1930?.status, 'available');
  assert.equal(slot1930?.canFitParty, true);
});

test('findDuplicateReservation detects same email or phone on same date and time only', () => {
  const byEmail = findDuplicateReservation(
    {
      email: 'MEERA@example.com',
      phone: '9999988888',
      date: '2026-12-26',
      timeSlot: '10:30',
    },
    BASE_RESERVATIONS,
  );
  assert.equal(byEmail?.reference, 'BKR-A4K-7P2');

  const byPhone = findDuplicateReservation(
    {
      email: 'other@example.com',
      phone: '+91 98201 99887',
      date: '2026-12-26',
      timeSlot: '10:30',
    },
    BASE_RESERVATIONS,
  );
  assert.equal(byPhone?.reference, 'BKR-M9T-3W5');

  const cancelledIgnored = findDuplicateReservation(
    {
      email: 'riya@example.com',
      phone: '9811122233',
      date: '2026-12-26',
      timeSlot: '19:30',
    },
    BASE_RESERVATIONS,
  );
  assert.equal(cancelledIgnored, null);

  const differentTimeAllowed = findDuplicateReservation(
    {
      email: 'meera@example.com',
      phone: '9820111223',
      date: '2026-12-26',
      timeSlot: '12:30',
    },
    BASE_RESERVATIONS,
  );
  assert.equal(differentTimeAllowed, null);
});

test('validateReservationForm catches invalid inputs, past dates, full slots, and duplicates', () => {
  const invalid = validateReservationForm(
    {
      fullName: 'A',
      email: 'not-an-email',
      phone: '123',
      date: '2026-12-20',
      timeSlot: '',
      guests: 20,
      specialRequests: 'x'.repeat(350),
    },
    BASE_RESERVATIONS,
    '2026-12-24',
  );

  assert.ok(invalid.fullName);
  assert.ok(invalid.email);
  assert.ok(invalid.phone);
  assert.ok(invalid.date);
  assert.ok(invalid.timeSlot);
  assert.ok(invalid.guests);
  assert.ok(invalid.specialRequests);

  const dupAndFull = validateReservationForm(
    {
      fullName: 'Meera Kapoor',
      email: 'meera@example.com',
      phone: '9820111223',
      date: '2026-12-26',
      timeSlot: '10:30',
      guests: 2,
      specialRequests: '',
    },
    BASE_RESERVATIONS,
    '2026-12-24',
  );
  assert.ok(dupAndFull.timeSlot);
  assert.ok(dupAndFull.duplicate);

  const valid = validateReservationForm(
    {
      fullName: 'Ananya Verma',
      email: 'ananya@example.com',
      phone: '+91 98765 43210',
      date: '2026-12-26',
      timeSlot: '12:30',
      guests: 4,
      specialRequests: 'Quiet corner table',
    },
    BASE_RESERVATIONS,
    '2026-12-24',
  );
  assert.deepEqual(valid, {});
});

test('generateBookingReference creates unique formatted references', () => {
  const existing = new Set<string>();
  const ref1 = generateBookingReference(existing);
  existing.add(ref1);
  const ref2 = generateBookingReference(existing);

  assert.match(ref1, /^BKR-[A-Z0-9]{3}-[A-Z0-9]{3}$/);
  assert.match(ref2, /^BKR-[A-Z0-9]{3}-[A-Z0-9]{3}$/);
  assert.notEqual(ref1, ref2);
});

test('filterReservationsByLookup matches reference, email, name, and phone suffix', () => {
  assert.equal(filterReservationsByLookup(BASE_RESERVATIONS, 'BKR-A4K').length, 1);
  assert.equal(filterReservationsByLookup(BASE_RESERVATIONS, 'kabir@').length, 1);
  assert.equal(filterReservationsByLookup(BASE_RESERVATIONS, '11223').length, 1);
  assert.equal(filterReservationsByLookup(BASE_RESERVATIONS, '').length, 3);
});
