import type { ReservationRecord } from '../types';
import { formatDateISO } from './reservations';

const STORAGE_KEY = 'bakers_reservations_v1';

function buildSeedReservations(): ReservationRecord[] {
  const today = new Date();
  const tomorrow = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
  const todayISO = formatDateISO(today);
  const tomorrowISO = formatDateISO(tomorrow);

  return [
    {
      id: 'seed-1',
      reference: 'BKR-K8M-4P2',
      fullName: 'Aarav Kulkarni',
      email: 'aarav.k@example.com',
      phone: '+91 98201 33445',
      date: todayISO,
      timeSlot: '10:30',
      guests: 10,
      specialRequests: 'Morning tasting flight for team gathering',
      status: 'confirmed',
      createdAt: new Date(today.getTime() - 1000 * 60 * 180).toISOString(),
    },
    {
      id: 'seed-2',
      reference: 'BKR-S5R-9D1',
      fullName: 'Ishita Deshmukh',
      email: 'ishita.d@example.com',
      phone: '+91 98204 77812',
      date: todayISO,
      timeSlot: '19:30',
      guests: 18,
      specialRequests: 'Private evening dessert table near the courtyard window',
      status: 'confirmed',
      createdAt: new Date(today.getTime() - 1000 * 60 * 240).toISOString(),
    },
    {
      id: 'seed-3',
      reference: 'BKR-N3V-7H6',
      fullName: 'Rohan Malhotra',
      email: 'rohan.m@example.com',
      phone: '+91 98112 66409',
      date: tomorrowISO,
      timeSlot: '12:30',
      guests: 12,
      specialRequests: 'Anniversary table — nut-free entremet slice',
      status: 'confirmed',
      createdAt: new Date(today.getTime() - 1000 * 60 * 90).toISOString(),
    },
  ];
}

export function loadReservations(): ReservationRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seeded = buildSeedReservations();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
      return seeded;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed;
    }
  } catch {
    // Fallback to seed list if storage is unavailable
  }
  return buildSeedReservations();
}

export function saveReservations(records: ReservationRecord[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  } catch {
    // Ignore storage quota errors in restricted sandboxes
  }
}

export function createReservationRecord(
  records: ReservationRecord[],
  newRecord: ReservationRecord,
): ReservationRecord[] {
  const next = [newRecord, ...records];
  saveReservations(next);
  return next;
}

export function cancelReservationRecord(
  records: ReservationRecord[],
  id: string,
): ReservationRecord[] {
  const next = records.map((r) => (r.id === id ? { ...r, status: 'cancelled' as const } : r));
  saveReservations(next);
  return next;
}
