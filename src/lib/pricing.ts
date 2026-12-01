import { DISCOUNT_THRESHOLD_DAYS, LONG_RENTAL_DISCOUNT_RATE } from "./constants";

const MS_PER_DAY = 1000 * 60 * 60 * 24;

/**
 * Parse a YYYY-MM-DD string or Date into a UTC midnight Date object.
 * Throws if invalid.
 */
export function normalizeUtcDate(input: string | Date): Date {
  if (input instanceof Date) {
    if (Number.isNaN(input.getTime())) {
      throw new Error("Format tanggal tidak valid");
    }
    return new Date(
      Date.UTC(input.getUTCFullYear(), input.getUTCMonth(), input.getUTCDate(), 0, 0, 0, 0)
    );
  }

  const trimmed = String(input).trim();
  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})/.exec(trimmed);
  if (isoMatch) {
    const year = Number(isoMatch[1]);
    const month = Number(isoMatch[2]) - 1;
    const day = Number(isoMatch[3]);
    const date = new Date(Date.UTC(year, month, day, 0, 0, 0, 0));
    if (
      date.getUTCFullYear() === year &&
      date.getUTCMonth() === month &&
      date.getUTCDate() === day
    ) {
      return date;
    }
  }

  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) {
    throw new Error("Format tanggal tidak valid");
  }
  return new Date(
    Date.UTC(parsed.getUTCFullYear(), parsed.getUTCMonth(), parsed.getUTCDate(), 0, 0, 0, 0)
  );
}

export function toDateInputValue(date: Date): string {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getTodayUtcString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function addDaysUtcString(baseDateStr: string, days: number): string {
  const date = normalizeUtcDate(baseDateStr);
  date.setUTCDate(date.getUTCDate() + days);
  return toDateInputValue(date);
}

/**
 * Calculate rental duration: max(1, endDate - startDate in days).
 */
export function calculateRentalDays(startDate: Date, endDate: Date): number {
  const start = normalizeUtcDate(startDate);
  const end = normalizeUtcDate(endDate);
  if (end.getTime() < start.getTime()) {
    throw new Error("Tanggal selesai tidak boleh lebih awal dari tanggal mulai");
  }
  const diff = Math.round((end.getTime() - start.getTime()) / MS_PER_DAY);
  return Math.max(1, diff);
}

export interface PriceItemInput {
  pricePerDay: number;
  quantity: number;
}

export interface RentalPriceBreakdown {
  totalDays: number;
  grossTotal: number;
  discountEligible: boolean;
  discountRate: number;
  discountAmount: number;
  totalPrice: number;
}

/**
 * Calculate transparent rental pricing with automatic 10% discount when totalDays > 3.
 */
export function calculateRentalPricing(
  items: PriceItemInput[],
  totalDays: number
): RentalPriceBreakdown {
  const safeDays = Math.max(1, totalDays);
  const grossTotal = items.reduce(
    (sum, item) => sum + item.pricePerDay * item.quantity * safeDays,
    0
  );
  const discountEligible = safeDays > DISCOUNT_THRESHOLD_DAYS;
  const discountRate = discountEligible ? LONG_RENTAL_DISCOUNT_RATE : 0;
  const discountAmount = discountEligible ? Math.round(grossTotal * discountRate) : 0;
  const totalPrice = Math.max(0, grossTotal - discountAmount);

  return {
    totalDays: safeDays,
    grossTotal,
    discountEligible,
    discountRate,
    discountAmount,
    totalPrice,
  };
}
