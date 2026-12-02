import { PrismaClient, BookingStatus, Role } from "@prisma/client";
import bcrypt from "bcryptjs";
import { calculateRentalPricing } from "../src/lib/pricing";

const prisma = new PrismaClient();

function utcDateOffset(daysFromToday: number): Date {
  const now = new Date();
  return new Date(
    Date.UTC(
      now.getUTCFullYear(),
      now.getUTCMonth(),
      now.getUTCDate() + daysFromToday,
      0,
      0,
      0,
      0
    )
  );
}

async function main() {
  console.log("Seeding database PuncakGear...");

  const adminPassword = await bcrypt.hash("admin123", 10);
  const userPassword = await bcrypt.hash("user123", 10);

  const admin = await prisma.user.upsert({
    where: { email: "admin@puncakgear.id" },
    update: {},
    create: {
      name: "Raka Pratama (Admin)",
      email: "admin@puncakgear.id",
      password: adminPassword,
      phone: "081234567890",
      role: Role.ADMIN,
    },
  });

  const pendaki = await prisma.user.upsert({
    where: { email: "pendaki@puncakgear.id" },
    update: {},
    create: {
      name: "Dimas Aditya",
      email: "pendaki@puncakgear.id",
      password: userPassword,
      phone: "085678901234",
      role: Role.USER,
    },
  });

  const siti = await prisma.user.upsert({
    where: { email: "siti@pendaki.id" },
    update: {},
    create: {
      name: "Siti Nurhaliza",
      email: "siti@pendaki.id",
      password: userPassword,
      phone: "082198765432",
      role: Role.USER,
    },
  });

  const gearList = [
    {
      name: "Tenda Dome Kapasitas 4P",
      slug: "tenda-dome-kapasitas-4p-naturehike",
      category: "Tenda",
      brand: "Naturehike",
      description:
        "Tenda dome double-layer berkapasitas 4 orang dengan ketahanan angin tinggi dan lapisan waterproof PU3000mm. Cocok untuk pendakian gunung berapi maupun camping keluarga di dataran tinggi.",
      specifications: JSON.stringify({
        Kapasitas: "4 Orang",
        Layer: "Double Layer (210T Polyester)",
        "Ketahanan Air": "PU 3000mm",
        Frame: "Aluminium Alloy 7001",
        Berat: "3.1 kg",
        "Ukuran Terpasang": "210 x 210 x 135 cm",
      }),
      pricePerDay: 65000,
      stock: 5,
      condition: "Sangat Baik",
      imageUrl: "/images/gear/tenda-dome-4p.jpg",
      isFeatured: true,
    },
    {
      name: "Tenda Ultralight 2P",
      slug: "tenda-ultralight-2p-eiger",
      category: "Tenda",
      brand: "Eiger",
      description:
        "Tenda ultralight ringkas untuk 2 pendaki dengan ventilasi mesh anti-kondensasi dan pemasangan cepat di medan berangin. Ideal untuk pendakian cepat (tektok/2H1M).",
      specifications: JSON.stringify({
        Kapasitas: "2 Orang",
        Layer: "Double Layer Ripstop Nylon",
        "Ketahanan Air": "PU 3500mm",
        Frame: "Duralumin Alloy",
        Berat: "1.85 kg",
        "Ukuran Terpasang": "210 x 130 x 110 cm",
      }),
      pricePerDay: 50000,
      stock: 6,
      condition: "Baru",
      imageUrl: "/images/gear/tenda-ultralight-2p.jpg",
      isFeatured: true,
    },
    {
      name: "Carrier 60L",
      slug: "carrier-60l-consina",
      category: "Carrier",
      brand: "Consina",
      description:
        "Tas carrier ekspedisi berkapasitas 60 liter dengan backsystem ergonomis berventilasi dan frame aluminium ganda. Dilengkapi kompartemen sleeping bag dan rain cover bawaan.",
      specifications: JSON.stringify({
        Kapasitas: "60 Liter",
        Material: "Cordura 420D Ripstop",
        Backsystem: "Adjustable Air-Mesh Frame",
        "Rain Cover": "Termasuk (Waterproof)",
        Berat: "1.9 kg",
      }),
      pricePerDay: 35000,
      stock: 7,
      condition: "Sangat Baik",
      imageUrl: "/images/gear/carrier-60l.jpg",
      isFeatured: true,
    },
    {
      name: "Carrier 45L",
      slug: "carrier-45l-arei",
      category: "Carrier",
      brand: "Arei",
      description:
        "Carrier ringkas 45 liter yang nyaman untuk pendakian 1-2 malam. Bobot ringan dengan hip-belt empuk dan akses kompartemen depan yang praktis.",
      specifications: JSON.stringify({
        Kapasitas: "45 Liter",
        Material: "Nylon Ripstop Water-Repellent",
        Backsystem: "EVA Foam Breathable",
        "Rain Cover": "Termasuk",
        Berat: "1.45 kg",
      }),
      pricePerDay: 28000,
      stock: 8,
      condition: "Sangat Baik",
      imageUrl: "/images/gear/carrier-45l.svg",
      isFeatured: false,
    },
    {
      name: "Sleeping Bag Polar Dacron",
      slug: "sleeping-bag-polar-dacron",
      category: "Sleeping System",
      brand: "Eiger",
      description:
        "Sleeping bag model mummy dengan lapisan dalam polar fleece lembut dan isian dacron hangat. Menjaga suhu tubuh tetap nyaman hingga suhu malam puncak 5°C.",
      specifications: JSON.stringify({
        Model: "Mummy / Hooded",
        "Lapisan Dalam": "Polar Fleece Tebal",
        "Suhu Nyaman": "5°C - 15°C",
        "Bahan Luar": "Polyester Ripstop",
        Berat: "950 gram",
      }),
      pricePerDay: 18000,
      stock: 12,
      condition: "Sangat Baik",
      imageUrl: "/images/gear/sleeping-bag.jpg",
      isFeatured: false,
    },
    {
      name: "Matras Aluminium Foil",
      slug: "matras-aluminium-foil",
      category: "Sleeping System",
      brand: "Naturehike",
      description:
        "Matras insulasi berlapis aluminium foil dua sisi yang efektif memantulkan panas tubuh dan menahan dingin serta lembab dari permukaan tanah atau lantai tenda.",
      specifications: JSON.stringify({
        Ukuran: "180 x 60 cm",
        Ketebalan: "6 mm XPE Foam",
        Lapisan: "Double-Sided Aluminium Foil",
        Berat: "220 gram",
      }),
      pricePerDay: 8000,
      stock: 15,
      condition: "Baik",
      imageUrl: "/images/gear/matras-foil.jpg",
      isFeatured: false,
    },
    {
      name: "Kompor Portable Windproof + Nesting Set",
      slug: "kompor-portable-windproof-nesting-set",
      category: "Alat Masak",
      brand: "Kovar & Cooking Set DS-300",
      description:
        "Paket lengkap masak di gunung: kompor portable dengan kelopak penahan angin (windproof) dan 1 set panci-wajan anodized aluminium anti-lengket untuk 2-3 orang.",
      specifications: JSON.stringify({
        Tipe: "Kompor Windproof Lipat + Nesting 3 Pcs",
        Pemantik: "Piezo Elektrik Bawaan",
        "Material Nesting": "Hard Anodized Aluminium",
        "Kapasitas Masak": "2 - 3 Orang",
        Berat: "780 gram (total)",
      }),
      pricePerDay: 25000,
      stock: 10,
      condition: "Sangat Baik",
      imageUrl: "/images/gear/kompor-nesting.jpg",
      isFeatured: true,
    },
    {
      name: "Headlamp LED Rechargeable",
      slug: "headlamp-led-rechargeable",
      category: "Penerangan",
      brand: "Sunrei",
      description:
        "Lampu kepala LED 400 lumens dengan baterai tanam isi ulang USB Type-C, tahan percikan air IPX5, serta mode cahaya putih jarak jauh dan merah untuk camp malam.",
      specifications: JSON.stringify({
        Kecerahan: "400 Lumens",
        "Daya Tahan Baterai": "6 - 24 Jam",
        Pengisian: "USB Type-C Rechargeable",
        "Ketahanan Air": "IPX5 Splashproof",
        Berat: "85 gram",
      }),
      pricePerDay: 15000,
      stock: 14,
      condition: "Baru",
      imageUrl: "/images/gear/headlamp-led.svg",
      isFeatured: false,
    },
    {
      name: "Trekking Pole Carbon (Sepasang)",
      slug: "trekking-pole-carbon-sepasang",
      category: "Sepatu & Apparel",
      brand: "Naturehike",
      description:
        "Sepasang tongkat gunung berbahan carbon fiber super ringan dengan pegangan gabus (cork) anti-selip dan sistem pengunci cepat flip-lock. Mengurangi beban lutut saat turun gunung.",
      specifications: JSON.stringify({
        Material: "3K Carbon Fiber",
        "Panjang Terlipat": "62 cm (maksimal 135 cm)",
        Grip: "EVA + Natural Cork",
        Isi: "1 Pasang (2 Batang) + Mud Basket",
        Berat: "370 gram (sepasang)",
      }),
      pricePerDay: 22000,
      stock: 9,
      condition: "Sangat Baik",
      imageUrl: "/images/gear/trekking-pole.jpg",
      isFeatured: false,
    },
    {
      name: "Jaket Gunung Waterproof Gore-Tex",
      slug: "jaket-gunung-waterproof-gore-tex",
      category: "Sepatu & Apparel",
      brand: "The North Face",
      description:
        "Jaket hardshell windproof & waterproof dengan membran breathable 3-layer dan jahitan full seam-sealed. Melindungi maksimal dari hujan deras dan angin badai puncak.",
      specifications: JSON.stringify({
        Membran: "Gore-Tex 3-Layer Waterproof",
        Ukuran: "Tersedia M / L / XL",
        "Seam Sealed": "Full Tape Seam-Sealed",
        Fitur: "Ventilasi Ketiak (Pit-Zip) & Storm Hood",
        Berat: "480 gram",
      }),
      pricePerDay: 45000,
      stock: 6,
      condition: "Sangat Baik",
      imageUrl: "/images/gear/jaket-goretex.jpg",
      isFeatured: true,
    },
    {
      name: "Sepatu Tracking Size 42",
      slug: "sepatu-tracking-size-42",
      category: "Sepatu & Apparel",
      brand: "Eiger Pollock",
      description:
        "Sepatu hiking mid-cut ukuran 42 dengan sol Vibram berdaya cengkeram tinggi di jalur berlumpur dan berbatu, dilengkapi pelindung engkel serta membran tahan air.",
      specifications: JSON.stringify({
        Ukuran: "EU 42 (Insole 27 cm)",
        Outsole: "Vibram Rubber Lug 5mm",
        Upper: "Nubuck Leather + Mesh Water-Resistant",
        Tipe: "Mid-Cut Ankle Support",
        Berat: "1.1 kg (sepasang)",
      }),
      pricePerDay: 40000,
      stock: 5,
      condition: "Baik",
      imageUrl: "/images/gear/sepatu-tracking.svg",
      isFeatured: false,
    },
    {
      name: "Paket Bundling Solo Hiker",
      slug: "paket-bundling-solo-hiker",
      category: "Paket Bundling",
      brand: "PuncakGear Bundle",
      description:
        "Paket hemat siap mendaki untuk 1 orang (lebih hemat 20% dibanding sewa satuan!). Berisi Tenda Ultralight 2P, Carrier 45L, Sleeping Bag Polar, Matras Foil, Kompor + Nesting, dan Headlamp LED.",
      specifications: JSON.stringify({
        "Isi Paket": "Tenda 2P + Carrier 45L + SB + Matras + Kompor Set + Headlamp",
        "Rekomendasi": "1 Pendaki (2-4 Hari)",
        "Estimasi Hemat": "Hemat hingga Rp 35.000/hari",
        "Total Bobot Paket": "± 5.4 kg",
      }),
      pricePerDay: 95000,
      stock: 4,
      condition: "Sangat Baik",
      imageUrl: "/images/bundle-adventure.jpg",
      isFeatured: true,
    },
    {
      name: "Paket Bundling Pendaki Berdua (2P)",
      slug: "paket-bundling-pendaki-berdua-2p",
      category: "Paket Bundling",
      brand: "PuncakGear Bundle",
      description:
        "Solusi praktis pendakian berdua! Termasuk 1 Tenda Ultralight 2P, 2 Carrier (60L & 45L), 2 Sleeping Bag, 2 Matras Foil, 1 Kompor + Nesting Set, dan 2 Headlamp.",
      specifications: JSON.stringify({
        "Isi Paket": "1 Tenda 2P + 2 Carrier + 2 SB + 2 Matras + 1 Kompor Set + 2 Headlamp",
        "Rekomendasi": "2 Pendaki (Partner / Couple)",
        "Estimasi Hemat": "Hemat hingga Rp 55.000/hari",
        "Bonus": "Gratis 1 Pasang Gaiter Anti-Lumpur",
      }),
      pricePerDay: 145000,
      stock: 4,
      condition: "Sangat Baik",
      imageUrl: "/images/gear/paket-bundling-duo.svg",
      isFeatured: false,
    },
  ];

  const gearMap = new Map<string, { id: string; pricePerDay: number }>();
  for (const g of gearList) {
    const saved = await prisma.gear.upsert({
      where: { slug: g.slug },
      update: {
        name: g.name,
        category: g.category,
        brand: g.brand,
        description: g.description,
        specifications: g.specifications,
        pricePerDay: g.pricePerDay,
        stock: g.stock,
        condition: g.condition,
        imageUrl: g.imageUrl,
        isFeatured: g.isFeatured,
      },
      create: g,
    });
    gearMap.set(saved.slug, { id: saved.id, pricePerDay: saved.pricePerDay });
  }

  // Helper to seed idempotent bookings
  async function ensureBooking(input: {
    bookingCode: string;
    userId: string;
    startOffset: number;
    endOffset: number;
    guaranteeType: string;
    pickupMethod: string;
    notes: string;
    status: BookingStatus;
    items: Array<{ slug: string; quantity: number }>;
  }) {
    const existing = await prisma.booking.findUnique({
      where: { bookingCode: input.bookingCode },
      include: { items: true },
    });
    if (existing) return existing;

    const startDate = utcDateOffset(input.startOffset);
    const endDate = utcDateOffset(input.endOffset);
    const totalDays = Math.max(1, input.endOffset - input.startOffset);

    const resolvedItems = input.items.map((item) => {
      const gear = gearMap.get(item.slug)!;
      return {
        gearId: gear.id,
        quantity: item.quantity,
        pricePerDay: gear.pricePerDay,
        subtotal: gear.pricePerDay * item.quantity * totalDays,
      };
    });

    const pricing = calculateRentalPricing(
      resolvedItems.map((i) => ({
        pricePerDay: i.pricePerDay,
        quantity: i.quantity,
      })),
      totalDays
    );

    return prisma.booking.create({
      data: {
        bookingCode: input.bookingCode,
        userId: input.userId,
        startDate,
        endDate,
        totalDays: pricing.totalDays,
        discountAmount: pricing.discountAmount,
        totalPrice: pricing.totalPrice,
        guaranteeType: input.guaranteeType,
        pickupMethod: input.pickupMethod,
        notes: input.notes,
        paymentProofUrl: "/images/gear-placeholder.svg",
        status: input.status,
        createdAt: startDate,
        items: {
          create: resolvedItems,
        },
      },
      include: { items: true },
    });
  }

  // 1. Completed booking ~2 months ago (4 days -> 10% discount)
  const b1 = await ensureBooking({
    bookingCode: "PG-2026-001",
    userId: pendaki.id,
    startOffset: -62,
    endOffset: -58,
    guaranteeType: "KTP",
    pickupMethod: "Ambil di Basecamp",
    notes: "Pendakian Gunung Prau bersama 3 teman kampus",
    status: BookingStatus.COMPLETED,
    items: [
      { slug: "tenda-dome-kapasitas-4p-naturehike", quantity: 1 },
      { slug: "kompor-portable-windproof-nesting-set", quantity: 1 },
      { slug: "sleeping-bag-polar-dacron", quantity: 2 },
    ],
  });

  // 2. Completed booking ~1 month ago (2 days)
  const b2 = await ensureBooking({
    bookingCode: "PG-2026-002",
    userId: siti.id,
    startOffset: -34,
    endOffset: -32,
    guaranteeType: "KTM",
    pickupMethod: "Antar Kurir",
    notes: "Antar ke daerah Pogung sebelum jam 17.00",
    status: BookingStatus.COMPLETED,
    items: [
      { slug: "carrier-60l-consina", quantity: 1 },
      { slug: "jaket-gunung-waterproof-gore-tex", quantity: 1 },
      { slug: "trekking-pole-carbon-sepasang", quantity: 1 },
    ],
  });

  // 3. Completed booking ~12 days ago (3 days) - leaves 1 item unreviewed for Pendaki demo!
  const b3 = await ensureBooking({
    bookingCode: "PG-2026-003",
    userId: pendaki.id,
    startOffset: -15,
    endOffset: -12,
    guaranteeType: "SIM",
    pickupMethod: "Ambil di Basecamp",
    notes: "Trip Merbabu via Selo 3H2M",
    status: BookingStatus.COMPLETED,
    items: [
      { slug: "tenda-ultralight-2p-eiger", quantity: 1 },
      { slug: "headlamp-led-rechargeable", quantity: 2 },
      { slug: "paket-bundling-solo-hiker", quantity: 1 },
    ],
  });

  // 4. Active RENTED booking (overlapping today..today+3) -> affects current stock!
  await ensureBooking({
    bookingCode: "PG-2026-004",
    userId: siti.id,
    startOffset: -1,
    endOffset: 3,
    guaranteeType: "KTP",
    pickupMethod: "Ambil di Basecamp",
    notes: "Ekspedisi Semeru Ranu Kumbolo",
    status: BookingStatus.RENTED,
    items: [
      { slug: "tenda-dome-kapasitas-4p-naturehike", quantity: 2 },
      { slug: "carrier-60l-consina", quantity: 2 },
      { slug: "sleeping-bag-polar-dacron", quantity: 3 },
    ],
  });

  // 5. CONFIRMED booking upcoming (today+1..today+5, 4 days -> 10% discount)
  await ensureBooking({
    bookingCode: "PG-2026-005",
    userId: pendaki.id,
    startOffset: 1,
    endOffset: 5,
    guaranteeType: "KTP",
    pickupMethod: "Ambil di Basecamp",
    notes: "Ambil pagi jam 07.00 WIB sebelum berangkat ke Dieng",
    status: BookingStatus.CONFIRMED,
    items: [
      { slug: "paket-bundling-solo-hiker", quantity: 2 },
      { slug: "jaket-gunung-waterproof-gore-tex", quantity: 1 },
    ],
  });

  // 6. PENDING booking today (today..today+2) -> user can test cancel or admin can confirm!
  await ensureBooking({
    bookingCode: "PG-2026-006",
    userId: pendaki.id,
    startOffset: 0,
    endOffset: 2,
    guaranteeType: "KTM",
    pickupMethod: "Antar Kurir",
    notes: "Mohon konfirmasi ongkir kurir ke area Seturan",
    status: BookingStatus.PENDING,
    items: [
      { slug: "tenda-dome-kapasitas-4p-naturehike", quantity: 1 },
      { slug: "kompor-portable-windproof-nesting-set", quantity: 2 },
    ],
  });

  // Seed 6 realistic Reviews on Completed bookings
  const seedReviews = [
    {
      userId: pendaki.id,
      gearSlug: "tenda-dome-kapasitas-4p-naturehike",
      bookingId: b1.id,
      rating: 5,
      comment:
        "Tenda bersih banget, pas kena hujan angin di Prau sama sekali tidak rembes. Pemasangannya juga cepat dan pas untuk berempat.",
    },
    {
      userId: pendaki.id,
      gearSlug: "kompor-portable-windproof-nesting-set",
      bookingId: b1.id,
      rating: 5,
      comment:
        "Api kompornya stabil walau angin kencang di camp. Panci nestingnya juga bersih dan anti lengket.",
    },
    {
      userId: pendaki.id,
      gearSlug: "sleeping-bag-polar-dacron",
      bookingId: b1.id,
      rating: 4,
      comment:
        "Hangat dan wangi habis dicuci. Resleting lancar, cuma pas packing harus agak ditekan biar muat di carrier.",
    },
    {
      userId: siti.id,
      gearSlug: "carrier-60l-consina",
      bookingId: b2.id,
      rating: 5,
      comment:
        "Backsystemnya nyaman banget di pundak, tidak bikin pegal meski bawa beban logistik 3 hari. Sudah dapat rain cover juga.",
    },
    {
      userId: siti.id,
      gearSlug: "jaket-gunung-waterproof-gore-tex",
      bookingId: b2.id,
      rating: 5,
      comment:
        "Penyelamat waktu gerimis di jalur sabana! Tahan angin dan tetap adem dipakai jalan menanjak.",
    },
    {
      userId: pendaki.id,
      gearSlug: "tenda-ultralight-2p-eiger",
      bookingId: b3.id,
      rating: 5,
      comment:
        "Enteng parah buat dibawa solo/berdua. Packing ringkas dan tidak makan tempat di dalam tas.",
    },
  ];

  for (const r of seedReviews) {
    const gear = gearMap.get(r.gearSlug);
    if (!gear) continue;
    await prisma.review.upsert({
      where: {
        userId_gearId_bookingId: {
          userId: r.userId,
          gearId: gear.id,
          bookingId: r.bookingId,
        },
      },
      update: {},
      create: {
        userId: r.userId,
        gearId: gear.id,
        bookingId: r.bookingId,
        rating: r.rating,
        comment: r.comment,
      },
    });
  }

  console.log(
    `Seeding selesai! Admin: ${admin.email}, Penyewa: ${pendaki.email}, Alat: ${gearList.length} item.`
  );
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
