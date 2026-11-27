import { isBookableDate, todayIso } from "./validators";

export type SlotDefinition = {
  slotTime: string;
  isActive: boolean;
  maxBookings: number;
};

export type SlotBookingCount = {
  preferredTime: string;
  count: number;
};

export type BlockedDateRow = {
  date: string;
  reason?: string | null;
};

export type SlotAvailability = {
  time: string;
  available: boolean;
  remaining: number;
};

export type AvailabilityResult = {
  date: string;
  blocked: boolean;
  reason: string | null;
  slots: SlotAvailability[];
};

function dhakaNow(now: Date): { date: string; minutes: number } {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Dhaka",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(now);
  const get = (type: Intl.DateTimeFormatPartTypes): string =>
    parts.find((part) => part.type === type)?.value ?? "00";
  const date = `${get("year")}-${get("month")}-${get("day")}`;
  const hour = Number(get("hour")) % 24;
  const minute = Number(get("minute"));
  return { date, minutes: hour * 60 + minute };
}

function timeToMinutes(value: string): number {
  const [hour, minute] = value.split(":");
  return Number(hour) * 60 + Number(minute);
}

export function buildAvailability(
  date: string,
  slots: SlotDefinition[],
  blockedDates: BlockedDateRow[],
  bookingCounts: SlotBookingCount[],
  now: Date = new Date(),
): AvailabilityResult {
  const blocked = blockedDates.find((entry) => entry.date === date);
  const isValid = isBookableDate(date, now) && date >= todayIso(now);
  const local = dhakaNow(now);
  const isToday = date === local.date;
  const counts = new Map(bookingCounts.map((entry) => [entry.preferredTime, entry.count]));

  const result = slots.map((slot) => {
    const booked = counts.get(slot.slotTime) ?? 0;
    const remaining = Math.max(0, slot.maxBookings - booked);
    const isFuture = !isToday || timeToMinutes(slot.slotTime) > local.minutes;
    return {
      time: slot.slotTime,
      remaining,
      available: isValid && !blocked && slot.isActive && remaining > 0 && isFuture,
    };
  });

  return {
    date,
    blocked: Boolean(blocked),
    reason: blocked?.reason ?? null,
    slots: result,
  };
}

export function isSlotAvailable(
  date: string,
  time: string,
  slots: SlotDefinition[],
  blockedDates: BlockedDateRow[],
  bookingCounts: SlotBookingCount[],
  now?: Date,
): boolean {
  return (
    buildAvailability(date, slots, blockedDates, bookingCounts, now).slots.find(
      (slot) => slot.time === time,
    )?.available ?? false
  );
}

export function nextReferenceCode(year: number, sequence: number): string {
  return `OC-${year}-${String(sequence).padStart(6, "0")}`;
}
