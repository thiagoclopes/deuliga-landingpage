import { getIsoDateOffset } from '../../data/mockArenas';
import type { Arena, BlockedSlot, Booking } from '../../data/types';

export const FULL_DAY_TIME_SLOTS = [
  '08:00',
  '09:00',
  '10:00',
  '11:00',
  '12:00',
  '13:00',
  '14:00',
  '15:00',
  '16:00',
  '17:00',
  '18:00',
  '19:00',
  '20:00',
  '21:00',
  '22:00',
] as const;

export interface DayOption {
  iso: string;
  weekday: string;
  dayNumber: string;
  shortDate: string;
  isToday: boolean;
}

const WEEKDAYS_PT = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

export function getNext7Days(): DayOption[] {
  return Array.from({ length: 7 }, (_, offset) => {
    const iso = getIsoDateOffset(offset);
    const [year, month, day] = iso.split('-').map(Number);
    const dateObj = new Date(year, month - 1, day, 12, 0, 0);
    return {
      iso,
      weekday: offset === 0 ? 'Hoje' : WEEKDAYS_PT[dateObj.getDay()],
      dayNumber: String(day).padStart(2, '0'),
      shortDate: `${String(day).padStart(2, '0')}/${String(month).padStart(2, '0')}`,
      isToday: offset === 0,
    };
  });
}

export function addDaysToIso(iso: string, days: number): string {
  const [year, month, day] = iso.split('-').map(Number);
  const date = new Date(year, month - 1, day, 12, 0, 0);
  date.setDate(date.getDate() + days);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatIsoDatePtBr(iso: string): string {
  const today = getIsoDateOffset(0);
  const tomorrow = getIsoDateOffset(1);
  const [year, month, day] = iso.split('-').map(Number);
  const dateObj = new Date(year, month - 1, day, 12, 0, 0);
  const ddmm = `${String(day).padStart(2, '0')}/${String(month).padStart(2, '0')}`;

  if (iso === today) return `Hoje, ${ddmm}`;
  if (iso === tomorrow) return `Amanhã, ${ddmm}`;
  return `${WEEKDAYS_PT[dateObj.getDay()]}, ${ddmm}`;
}

export function formatCurrency(value: number): string {
  return `R$ ${value.toLocaleString('pt-BR')}`;
}

export type SlotAvailability = 'free' | 'booked' | 'blocked';

export function getSlotAvailability(
  arenaId: string,
  courtId: string,
  date: string,
  timeSlot: string,
  bookings: Booking[],
  blockedSlots: BlockedSlot[],
): SlotAvailability {
  const isBooked = bookings.some(
    (b) =>
      b.status === 'confirmed' &&
      b.arenaId === arenaId &&
      b.courtId === courtId &&
      b.date === date &&
      b.timeSlot === timeSlot,
  );
  if (isBooked) return 'booked';

  const isBlocked = blockedSlots.some(
    (s) =>
      s.arenaId === arenaId &&
      s.courtId === courtId &&
      s.date === date &&
      s.timeSlot === timeSlot,
  );
  if (isBlocked) return 'blocked';

  return 'free';
}

export interface QuickSlotPreview {
  courtId: string;
  courtName: string;
  timeSlot: string;
  pricePerHour: number;
}

const PREFERRED_PREVIEW_SLOTS = [
  '18:00',
  '19:00',
  '20:00',
  '21:00',
  '22:00',
  '17:00',
  '16:00',
  '10:00',
  '09:00',
  '08:00',
];

export function getNextFreeSlotsForArenaToday(
  arena: Arena,
  bookings: Booking[],
  blockedSlots: BlockedSlot[],
  limit = 3,
): QuickSlotPreview[] {
  const today = getIsoDateOffset(0);
  const results: QuickSlotPreview[] = [];
  const usedTimes = new Set<string>();

  for (const timeSlot of PREFERRED_PREVIEW_SLOTS) {
    if (results.length >= limit) break;
    for (const court of arena.courts) {
      if (usedTimes.has(timeSlot)) break;
      const status = getSlotAvailability(
        arena.id,
        court.id,
        today,
        timeSlot,
        bookings,
        blockedSlots,
      );
      if (status === 'free') {
        usedTimes.add(timeSlot);
        results.push({
          courtId: court.id,
          courtName: court.name,
          timeSlot,
          pricePerHour: court.pricePerHour,
        });
        break;
      }
    }
  }

  return results.sort((a, b) => a.timeSlot.localeCompare(b.timeSlot));
}

export function getMinArenaPrice(arena: Arena): number {
  if (arena.courts.length === 0) return 0;
  return Math.min(...arena.courts.map((c) => c.pricePerHour));
}

export function buildWhatsAppInvite(params: {
  arenaName: string;
  neighborhood: string;
  courtName: string;
  sport: string;
  date: string;
  timeSlot: string;
  playerName?: string;
}): string {
  const formattedDate = formatIsoDatePtBr(params.date);
  return [
    `⚽ *DeuLiga! Jogo confirmado!*`,
    ``,
    `📍 *Arena:* ${params.arenaName} (${params.neighborhood})`,
    `🏟️ *Quadra:* ${params.courtName} (${params.sport})`,
    `📅 *Data:* ${formattedDate} às ${params.timeSlot}`,
    params.playerName ? `👤 *Reserva por:* ${params.playerName}` : null,
    ``,
    `Bora confirmar presença e chegar 10 min antes! 🔥`,
  ]
    .filter(Boolean)
    .join('\n');
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);
    return true;
  } catch {
    return false;
  }
}
