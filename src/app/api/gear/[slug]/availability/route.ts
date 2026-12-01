import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSingleGearAvailability } from "@/lib/availability";
import {
  calculateRentalDays,
  calculateRentalPricing,
  normalizeUtcDate,
  getTodayUtcString,
  addDaysUtcString,
} from "@/lib/pricing";

type RouteContext = {
  params: Promise<{ slug: string }>;
};

export async function GET(request: Request, context: RouteContext) {
  try {
    const { slug } = await context.params;
    const gear = await prisma.gear.findFirst({
      where: { OR: [{ slug }, { id: slug }] },
      select: { id: true, name: true, pricePerDay: true, stock: true },
    });

    if (!gear) {
      return NextResponse.json(
        { error: "Alat tidak ditemukan" },
        { status: 404 }
      );
    }

    const { searchParams } = new URL(request.url);
    const defaultStart = getTodayUtcString();
    const defaultEnd = addDaysUtcString(defaultStart, 2);

    const startDateStr = searchParams.get("startDate") || defaultStart;
    const endDateStr = searchParams.get("endDate") || defaultEnd;
    const quantity = Math.max(1, Number(searchParams.get("quantity") ?? "1") || 1);

    const startDate = normalizeUtcDate(startDateStr);
    const endDate = normalizeUtcDate(endDateStr);
    const totalDays = calculateRentalDays(startDate, endDate);

    const availability = await getSingleGearAvailability(
      gear.id,
      startDate,
      endDate,
      prisma
    );

    const pricing = calculateRentalPricing(
      [{ pricePerDay: gear.pricePerDay, quantity }],
      totalDays
    );

    return NextResponse.json({
      gearId: gear.id,
      startDate: startDateStr,
      endDate: endDateStr,
      totalDays,
      totalStock: availability?.totalStock ?? gear.stock,
      reservedQty: availability?.reservedQty ?? 0,
      availableStock: availability?.availableStock ?? gear.stock,
      pricing,
    });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Gagal memeriksa ketersediaan alat";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
