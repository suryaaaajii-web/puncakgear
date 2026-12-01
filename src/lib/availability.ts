import type { Prisma, PrismaClient } from "@prisma/client";
import { ACTIVE_BOOKING_STATUSES } from "./constants";
import { normalizeUtcDate } from "./pricing";

type DbClient = PrismaClient | Prisma.TransactionClient;

export interface GearAvailabilityInfo {
  gearId: string;
  totalStock: number;
  reservedQty: number;
  availableStock: number;
}

/**
 * Compute remaining available stock for a set of gear IDs on [startDate, endDate].
 * Overlap condition (inclusive): existing.startDate <= reqEnd && existing.endDate >= reqStart.
 * Only bookings with status PENDING, CONFIRMED, or RENTED reserve stock.
 */
export async function getGearAvailabilityMap(
  gearIds: string[],
  startDateInput: string | Date,
  endDateInput: string | Date,
  db: DbClient
): Promise<Map<string, GearAvailabilityInfo>> {
  const startDate = normalizeUtcDate(startDateInput);
  const endDate = normalizeUtcDate(endDateInput);

  if (endDate.getTime() < startDate.getTime()) {
    throw new Error("Tanggal selesai tidak boleh lebih awal dari tanggal mulai");
  }

  const gears = await db.gear.findMany({
    where: { id: { in: gearIds } },
    select: { id: true, stock: true },
  });

  const overlappingItems = await db.bookingItem.findMany({
    where: {
      gearId: { in: gearIds },
      booking: {
        status: { in: [...ACTIVE_BOOKING_STATUSES] },
        startDate: { lte: endDate },
        endDate: { gte: startDate },
      },
    },
    select: {
      gearId: true,
      quantity: true,
    },
  });

  const reservedByGear = new Map<string, number>();
  for (const item of overlappingItems) {
    reservedByGear.set(
      item.gearId,
      (reservedByGear.get(item.gearId) ?? 0) + item.quantity
    );
  }

  const result = new Map<string, GearAvailabilityInfo>();
  for (const gear of gears) {
    const reservedQty = reservedByGear.get(gear.id) ?? 0;
    const availableStock = Math.max(0, gear.stock - reservedQty);
    result.set(gear.id, {
      gearId: gear.id,
      totalStock: gear.stock,
      reservedQty,
      availableStock,
    });
  }

  return result;
}

export async function getSingleGearAvailability(
  gearId: string,
  startDateInput: string | Date,
  endDateInput: string | Date,
  db: DbClient
): Promise<GearAvailabilityInfo | null> {
  const map = await getGearAvailabilityMap([gearId], startDateInput, endDateInput, db);
  return map.get(gearId) ?? null;
}
