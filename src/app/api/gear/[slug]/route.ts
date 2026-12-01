import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { GEAR_CATEGORIES, GEAR_CONDITIONS } from "@/lib/constants";

type RouteContext = {
  params: Promise<{ slug: string }>;
};

export async function GET(_request: Request, context: RouteContext) {
  try {
    const { slug } = await context.params;
    const gear = await prisma.gear.findFirst({
      where: {
        OR: [{ slug }, { id: slug }],
      },
      include: {
        reviews: {
          include: {
            user: {
              select: { id: true, name: true },
            },
          },
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!gear) {
      return NextResponse.json(
        { error: "Alat tidak ditemukan" },
        { status: 404 }
      );
    }

    const reviewCount = gear.reviews.length;
    const avgRating =
      reviewCount > 0
        ? Number(
            (
              gear.reviews.reduce((sum, r) => sum + r.rating, 0) / reviewCount
            ).toFixed(1)
          )
        : 0;

    return NextResponse.json({
      gear: {
        ...gear,
        avgRating,
        reviewCount,
      },
    });
  } catch (error) {
    console.error("GET /api/gear/[slug] error:", error);
    return NextResponse.json(
      { error: "Gagal mengambil detail alat" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    await requireAdmin();
    const { slug } = await context.params;
    const existing = await prisma.gear.findFirst({
      where: { OR: [{ id: slug }, { slug }] },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Alat tidak ditemukan" },
        { status: 404 }
      );
    }

    const body = await request.json();
    const updateData: Record<string, unknown> = {};

    if (body.name !== undefined) {
      const name = String(body.name).trim();
      if (name.length < 3) {
        return NextResponse.json(
          { error: "Nama alat minimal 3 karakter" },
          { status: 400 }
        );
      }
      updateData.name = name;
    }

    if (body.category !== undefined) {
      const category = String(body.category).trim();
      if (!GEAR_CATEGORIES.includes(category as (typeof GEAR_CATEGORIES)[number])) {
        return NextResponse.json(
          { error: "Kategori alat tidak valid" },
          { status: 400 }
        );
      }
      updateData.category = category;
    }

    if (body.brand !== undefined) {
      const brand = String(body.brand).trim();
      if (!brand) {
        return NextResponse.json(
          { error: "Merek tidak boleh kosong" },
          { status: 400 }
        );
      }
      updateData.brand = brand;
    }

    if (body.description !== undefined) {
      const description = String(body.description).trim();
      if (description.length < 10) {
        return NextResponse.json(
          { error: "Deskripsi minimal 10 karakter" },
          { status: 400 }
        );
      }
      updateData.description = description;
    }

    if (body.specifications !== undefined) {
      updateData.specifications =
        typeof body.specifications === "string"
          ? body.specifications.trim() || "{}"
          : JSON.stringify(body.specifications ?? {});
    }

    if (body.pricePerDay !== undefined) {
      const pricePerDay = Number(body.pricePerDay);
      if (!Number.isInteger(pricePerDay) || pricePerDay < 1000) {
        return NextResponse.json(
          { error: "Harga per hari minimal Rp 1.000" },
          { status: 400 }
        );
      }
      updateData.pricePerDay = pricePerDay;
    }

    if (body.stock !== undefined) {
      const stock = Number(body.stock);
      if (!Number.isInteger(stock) || stock < 0) {
        return NextResponse.json(
          { error: "Stok harus bilangan bulat non-negatif" },
          { status: 400 }
        );
      }
      updateData.stock = stock;
    }

    if (body.condition !== undefined) {
      const condition = String(body.condition).trim();
      if (!GEAR_CONDITIONS.includes(condition as (typeof GEAR_CONDITIONS)[number])) {
        return NextResponse.json(
          { error: "Kondisi alat tidak valid" },
          { status: 400 }
        );
      }
      updateData.condition = condition;
    }

    if (body.imageUrl !== undefined) {
      updateData.imageUrl =
        String(body.imageUrl).trim() || "/images/gear-placeholder.svg";
    }

    if (body.isFeatured !== undefined) {
      updateData.isFeatured = Boolean(body.isFeatured);
    }

    const updated = await prisma.gear.update({
      where: { id: existing.id },
      data: updateData,
    });

    return NextResponse.json({ gear: updated });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Autentikasi diperlukan" }, { status: 401 });
    }
    if (error instanceof Error && error.message === "FORBIDDEN") {
      return NextResponse.json(
        { error: "Hanya Admin yang dapat mengubah data alat" },
        { status: 403 }
      );
    }
    console.error("PATCH /api/gear/[slug] error:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui alat" },
      { status: 500 }
    );
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    await requireAdmin();
    const { slug } = await context.params;
    const existing = await prisma.gear.findFirst({
      where: { OR: [{ id: slug }, { slug }] },
      include: {
        _count: {
          select: { bookingItems: true },
        },
      },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Alat tidak ditemukan" },
        { status: 404 }
      );
    }

    if (existing._count.bookingItems > 0) {
      return NextResponse.json(
        {
          error:
            "Alat tidak dapat dihapus karena memiliki riwayat booking. Ubah stok menjadi 0 jika alat sedang tidak disewakan.",
        },
        { status: 409 }
      );
    }

    await prisma.gear.delete({ where: { id: existing.id } });
    return NextResponse.json({ message: "Alat berhasil dihapus" });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Autentikasi diperlukan" }, { status: 401 });
    }
    if (error instanceof Error && error.message === "FORBIDDEN") {
      return NextResponse.json(
        { error: "Hanya Admin yang dapat menghapus alat" },
        { status: 403 }
      );
    }
    console.error("DELETE /api/gear/[slug] error:", error);
    return NextResponse.json(
      { error: "Gagal menghapus alat" },
      { status: 500 }
    );
  }
}
