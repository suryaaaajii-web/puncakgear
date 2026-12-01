import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { GEAR_CATEGORIES, GEAR_CONDITIONS } from "@/lib/constants";
import { queryGearCatalog } from "@/lib/gear-queries";

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const q = searchParams.get("q") ?? undefined;
    const category = searchParams.get("category") ?? undefined;
    const minPriceStr = searchParams.get("minPrice");
    const maxPriceStr = searchParams.get("maxPrice");
    const startDate = searchParams.get("startDate") ?? undefined;
    const endDate = searchParams.get("endDate") ?? undefined;
    const sortParam = searchParams.get("sort") ?? "newest";
    const featured = searchParams.get("featured") === "true";
    const onlyAvailable = searchParams.get("onlyAvailable") === "true";
    const page = Number(searchParams.get("page") ?? "1") || 1;
    const limit = Number(searchParams.get("limit") ?? "12") || 12;

    const validSorts = ["newest", "cheapest", "expensive", "rating"] as const;
    const sort = validSorts.includes(sortParam as (typeof validSorts)[number])
      ? (sortParam as (typeof validSorts)[number])
      : "newest";

    const data = await queryGearCatalog({
      q,
      category,
      minPrice: minPriceStr ? Number(minPriceStr) : undefined,
      maxPrice: maxPriceStr ? Number(maxPriceStr) : undefined,
      startDate,
      endDate,
      sort,
      featured,
      onlyAvailable,
      page,
      limit,
    });

    return NextResponse.json(data);
  } catch (error) {
    console.error("GET /api/gear error:", error);
    return NextResponse.json(
      { error: "Gagal mengambil data katalog alat" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    await requireAdmin();
    const body = await request.json();

    const name = String(body.name ?? "").trim();
    const category = String(body.category ?? "").trim();
    const brand = String(body.brand ?? "").trim();
    const description = String(body.description ?? "").trim();
    const condition = String(body.condition ?? "Sangat Baik").trim();
    const pricePerDay = Number(body.pricePerDay);
    const stock = Number(body.stock);
    const isFeatured = Boolean(body.isFeatured);
    const imageUrl =
      String(body.imageUrl ?? "").trim() || "/images/gear-placeholder.svg";

    let specifications = "{}";
    if (typeof body.specifications === "string") {
      specifications = body.specifications.trim() || "{}";
    } else if (body.specifications && typeof body.specifications === "object") {
      specifications = JSON.stringify(body.specifications);
    }

    if (!name || name.length < 3) {
      return NextResponse.json(
        { error: "Nama alat minimal 3 karakter" },
        { status: 400 }
      );
    }

    if (!GEAR_CATEGORIES.includes(category as (typeof GEAR_CATEGORIES)[number])) {
      return NextResponse.json(
        { error: "Kategori alat tidak valid" },
        { status: 400 }
      );
    }

    if (!brand) {
      return NextResponse.json(
        { error: "Merek (brand) wajib diisi" },
        { status: 400 }
      );
    }

    if (!description || description.length < 10) {
      return NextResponse.json(
        { error: "Deskripsi minimal 10 karakter" },
        { status: 400 }
      );
    }

    if (!Number.isInteger(pricePerDay) || pricePerDay < 1000) {
      return NextResponse.json(
        { error: "Harga sewa per hari harus berupa angka minimal Rp 1.000" },
        { status: 400 }
      );
    }

    if (!Number.isInteger(stock) || stock < 0) {
      return NextResponse.json(
        { error: "Stok harus berupa angka bulat non-negatif" },
        { status: 400 }
      );
    }

    if (!GEAR_CONDITIONS.includes(condition as (typeof GEAR_CONDITIONS)[number])) {
      return NextResponse.json(
        { error: "Kondisi alat tidak valid" },
        { status: 400 }
      );
    }

    const baseSlug = slugify(name) || `alat-${Date.now()}`;
    let slug = baseSlug;
    let counter = 2;
    while (await prisma.gear.findUnique({ where: { slug } })) {
      slug = `${baseSlug}-${counter}`;
      counter++;
    }

    const gear = await prisma.gear.create({
      data: {
        name,
        slug,
        category,
        brand,
        description,
        specifications,
        pricePerDay,
        stock,
        condition,
        imageUrl,
        isFeatured,
      },
    });

    return NextResponse.json({ gear }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Autentikasi diperlukan" }, { status: 401 });
    }
    if (error instanceof Error && error.message === "FORBIDDEN") {
      return NextResponse.json(
        { error: "Hanya Admin yang dapat menambah alat" },
        { status: 403 }
      );
    }
    console.error("POST /api/gear error:", error);
    return NextResponse.json(
      { error: "Gagal menambahkan alat baru" },
      { status: 500 }
    );
  }
}
