import { Category, PrismaClient, ReportStatus, Role, Urgency } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

function hoursAgo(hours: number): Date {
  return new Date(Date.now() - hours * 60 * 60 * 1000);
}

async function main() {
  console.log("Seeding database ReporTrack...");

  // Clean existing ReporTrack data for idempotent re-seeding
  await prisma.comment.deleteMany();
  await prisma.statusLog.deleteMany();
  await prisma.upvote.deleteMany();
  await prisma.report.deleteMany();
  await prisma.user.deleteMany();

  const adminPassword = await bcrypt.hash("admin123", 10);
  const wargaPassword = await bcrypt.hash("warga123", 10);

  const admin = await prisma.user.create({
    data: {
      name: "Hendra Wijaya (Petugas Dinas)",
      email: "admin@reportrack.id",
      password: adminPassword,
      role: Role.ADMIN,
    },
  });

  const budi = await prisma.user.create({
    data: {
      name: "Budi Santoso",
      email: "budi@reportrack.id",
      password: wargaPassword,
      role: Role.USER,
    },
  });

  const siti = await prisma.user.create({
    data: {
      name: "Siti Rahmawati",
      email: "siti@reportrack.id",
      password: wargaPassword,
      role: Role.USER,
    },
  });

  const seedReports: Array<{
    ticketCode: string;
    title: string;
    description: string;
    category: Category;
    location: string;
    urgency: Urgency;
    status: ReportStatus;
    photoUrl: string;
    resolvedPhotoUrl: string | null;
    isAnonymous: boolean;
    userId: string;
    createdAt: Date;
    upvoters: string[];
    logs: Array<{
      status: ReportStatus;
      note: string;
      updatedBy: string;
      createdAt: Date;
    }>;
    comments: Array<{
      userId: string;
      content: string;
      createdAt: Date;
    }>;
  }> = [
    {
      ticketCode: "RT-2026-001",
      title: "Jalan Berlubang Dalam di Jl. Diponegoro KM 3",
      description:
        "Lubang aspal sedalam kurang lebih 20 cm dengan lebar hampir 1 meter di lajur kiri arah pusat kota. Saat hujan lubang tergenang air sehingga sering tidak terlihat pengendara motor dan sudah menyebabkan beberapa insiden tergelincir.",
      category: Category.JALAN_TROTOAR,
      location: "Jl. Diponegoro No. 84, Kel. Citarum, Kec. Bandung Wetan",
      urgency: Urgency.TINGGI,
      status: ReportStatus.DIPROSES,
      photoUrl: "/images/reports/jalan-berlubang.jpg",
      resolvedPhotoUrl: null,
      isAnonymous: false,
      userId: budi.id,
      createdAt: hoursAgo(120),
      upvoters: [budi.id, siti.id, admin.id],
      logs: [
        {
          status: ReportStatus.MENUNGGU,
          note: "Laporan masuk ke sistem ReporTrack dan diteruskan ke Dinas Pekerjaan Umum.",
          updatedBy: "Sistem ReporTrack",
          createdAt: hoursAgo(120),
        },
        {
          status: ReportStatus.DIPROSES,
          note: "Tim survei lapangan sudah memasang kerucut pengaman sementara. Penambalan aspal hotmix dijadwalkan minggu ini.",
          updatedBy: "Hendra Wijaya (Petugas Dinas)",
          createdAt: hoursAgo(48),
        },
      ],
      comments: [
        {
          userId: siti.id,
          content: "Benar sekali, kemarin malam ada pemotor hampir jatuh di titik ini karena air menggenang.",
          createdAt: hoursAgo(96),
        },
        {
          userId: admin.id,
          content: "Terima kasih atas laporannya. Alat berat dan material aspal sudah dialokasikan ke lokasi.",
          createdAt: hoursAgo(46),
        },
      ],
    },
    {
      ticketCode: "RT-2026-002",
      title: "Lampu Penerangan Jalan Umum (PJU) Padam Total di Simpang Lima",
      description:
        "Tiga unit tiang PJU di sepanjang ruas Simpang Lima hingga depan taman kota padam total sejak 4 hari lalu. Kondisi jalan menjadi sangat gelap dan rawan kecelakaan maupun tindak kejahatan pada malam hari.",
      category: Category.PENERANGAN,
      location: "Kawasan Simpang Lima, Jl. Ahmad Yani, Kec. Semarang Tengah",
      urgency: Urgency.TINGGI,
      status: ReportStatus.SELESAI,
      photoUrl: "/images/reports/pju-padam.jpg",
      resolvedPhotoUrl: "/images/reports/pju-menyala.jpg",
      isAnonymous: false,
      userId: siti.id,
      createdAt: hoursAgo(210),
      upvoters: [budi.id, siti.id],
      logs: [
        {
          status: ReportStatus.MENUNGGU,
          note: "Laporan diterima dan masuk antrean verifikasi bidang PJU.",
          updatedBy: "Sistem ReporTrack",
          createdAt: hoursAgo(210),
        },
        {
          status: ReportStatus.DIPROSES,
          note: "Teknisi kelistrikan dikirim ke lokasi untuk memeriksa panel MCB dan jaringan kabel bawah tanah.",
          updatedBy: "Hendra Wijaya (Petugas Dinas)",
          createdAt: hoursAgo(160),
        },
        {
          status: ReportStatus.SELESAI,
          note: "Modul LED dan kontaktor panel PJU telah diganti baru. Seluruh lampu di ruas Simpang Lima kini menyala normal.",
          updatedBy: "Hendra Wijaya (Petugas Dinas)",
          createdAt: hoursAgo(72),
        },
      ],
      comments: [
        {
          userId: budi.id,
          content: "Mantap, semalam lewat Simpang Lima sudah terang benderang lagi!",
          createdAt: hoursAgo(60),
        },
      ],
    },
    {
      ticketCode: "RT-2026-003",
      title: "Saluran Drainase Tersumbat & Meluap Saat Hujan di Kel. Sukamaju",
      description:
        "Grill besi saluran air di pinggir jalan tertutup endapan lumpur, daun, dan sampah plastik sehingga air selokan meluap ke badan jalan setiap kali hujan deras lebih dari 20 menit.",
      category: Category.AIR_SANITASI,
      location: "Jl. Melati Raya RT 04/RW 02, Kel. Sukamaju",
      urgency: Urgency.TINGGI,
      status: ReportStatus.MENUNGGU,
      photoUrl: "/images/reports/drainase-tersumbat.jpg",
      resolvedPhotoUrl: null,
      isAnonymous: true,
      userId: siti.id,
      createdAt: hoursAgo(18),
      upvoters: [budi.id, siti.id],
      logs: [
        {
          status: ReportStatus.MENUNGGU,
          note: "Laporan diterima oleh sistem dan menunggu penjadwalan tim kebersihan drainase.",
          updatedBy: "Sistem ReporTrack",
          createdAt: hoursAgo(18),
        },
      ],
      comments: [
        {
          userId: budi.id,
          content: "Mohon segera dikeruk sebelum musim hujan makin deras, baunya juga mulai menyengat.",
          createdAt: hoursAgo(10),
        },
      ],
    },
    {
      ticketCode: "RT-2026-004",
      title: "Atap Halte TransKota Bocor dan Bangku Penumpang Rusak",
      description:
        "Atap kanopi halte di depan SMA Negeri 2 mengalami keretakan cukup lebar sehingga penumpang kehujanan saat menunggu bus. Salah satu rangka besi bangku tunggu juga patah dan berkarat.",
      category: Category.GEDUNG_FASILITAS,
      location: "Halte SMAN 2, Jl. Merdeka Barat No. 15",
      urgency: Urgency.SEDANG,
      status: ReportStatus.DIPROSES,
      photoUrl: "/images/reports/halte-rusak.jpg",
      resolvedPhotoUrl: null,
      isAnonymous: false,
      userId: budi.id,
      createdAt: hoursAgo(84),
      upvoters: [budi.id],
      logs: [
        {
          status: ReportStatus.MENUNGGU,
          note: "Laporan fasilitas halte umum berhasil tercatat.",
          updatedBy: "Sistem ReporTrack",
          createdAt: hoursAgo(84),
        },
        {
          status: ReportStatus.DIPROSES,
          note: "Dinas Perhubungan telah melakukan inspeksi fisik. Penggantian lembar atap polikarbonat dan pengelasan bangku sedang dikerjakan.",
          updatedBy: "Hendra Wijaya (Petugas Dinas)",
          createdAt: hoursAgo(24),
        },
      ],
      comments: [
        {
          userId: siti.id,
          content: "Anak sekolah banyak yang berteduh di sini setiap pagi dan sore, semoga cepat rampung.",
          createdAt: hoursAgo(30),
        },
      ],
    },
    {
      ticketCode: "RT-2026-005",
      title: "Penumpukan Sampah Liar di Sudut Pasar Pagi Melati",
      description:
        "Tumpukan sampah rumah tangga dan sisa sayuran pasar meluber keluar dari bak kontainer hingga memakan setengah bahu jalan. Menimbulkan bau tidak sedap dan mengundang lalat di sekitar warung warga.",
      category: Category.KEBERSIHAN,
      location: "Pojok Selatan Pasar Pagi Melati, Jl. Kenanga",
      urgency: Urgency.SEDANG,
      status: ReportStatus.MENUNGGU,
      photoUrl: "/images/reports/sampah-menumpuk.jpg",
      resolvedPhotoUrl: null,
      isAnonymous: true,
      userId: budi.id,
      createdAt: hoursAgo(9),
      upvoters: [siti.id],
      logs: [
        {
          status: ReportStatus.MENUNGGU,
          note: "Laporan masuk dan menunggu penugasan armada pengangkut sampah DLH.",
          updatedBy: "Sistem ReporTrack",
          createdAt: hoursAgo(9),
        },
      ],
      comments: [],
    },
    {
      ticketCode: "RT-2026-006",
      title: "Rambu Lalu Lintas & Cermin Tikungan Miring Menutupi Pandangan",
      description:
        "Tiang cermin cembung keselamatan tikungan dan rambu penunjuk arah di pertigaan Jl. Kartini miring parah akibat tersenggol truk barang. Pengendara dari arah gang tidak bisa melihat kendaraan dari jalan utama.",
      category: Category.KEAMANAN,
      location: "Pertigaan Jl. Kartini & Jl. Pemuda",
      urgency: Urgency.TINGGI,
      status: ReportStatus.SELESAI,
      photoUrl: "/images/reports/rambu-miring.jpg",
      resolvedPhotoUrl: "/images/reports/rambu-diperbaiki.jpg",
      isAnonymous: false,
      userId: siti.id,
      createdAt: hoursAgo(260),
      upvoters: [budi.id, siti.id, admin.id],
      logs: [
        {
          status: ReportStatus.MENUNGGU,
          note: "Laporan kerusakan rambu lalu lintas diterima.",
          updatedBy: "Sistem ReporTrack",
          createdAt: hoursAgo(260),
        },
        {
          status: ReportStatus.DIPROSES,
          note: "Tim Perlengkapan Jalan Dishub sedang membongkar tiang lama dan mengecor pondasi baru.",
          updatedBy: "Hendra Wijaya (Petugas Dinas)",
          createdAt: hoursAgo(190),
        },
        {
          status: ReportStatus.SELESAI,
          note: "Tiang baru, cermin cembung 80cm, dan rambu penunjuk arah sudah terpasang tegak dan dikalibrasi sudut pandangnya.",
          updatedBy: "Hendra Wijaya (Petugas Dinas)",
          createdAt: hoursAgo(140),
        },
      ],
      comments: [
        {
          userId: budi.id,
          content: "Cermin barunya jauh lebih jernih dan posisinya pas. Sangat membantu!",
          createdAt: hoursAgo(120),
        },
      ],
    },
    {
      ticketCode: "RT-2026-007",
      title: "Paving Trotoar Ramah Disabilitas Ambles di Depan Puskesmas Kota",
      description:
        "Ubin pemandu (guiding block) kuning dan paving block trotoar di depan pintu masuk Puskesmas Kota ambles sepanjang 4 meter, membahayakan pejalan kaki lansia dan penyandang disabilitas.",
      category: Category.JALAN_TROTOAR,
      location: "Depan Puskesmas Kota, Jl. Veteran No. 22",
      urgency: Urgency.SEDANG,
      status: ReportStatus.SELESAI,
      photoUrl: "/images/reports/trotoar-rusak.jpg",
      resolvedPhotoUrl: "/images/reports/trotoar-rapi.jpg",
      isAnonymous: false,
      userId: budi.id,
      createdAt: hoursAgo(310),
      upvoters: [budi.id, siti.id],
      logs: [
        {
          status: ReportStatus.MENUNGGU,
          note: "Laporan kerusakan trotoar diterima dan diprioritaskan karena berada di depan fasilitas kesehatan.",
          updatedBy: "Sistem ReporTrack",
          createdAt: hoursAgo(310),
        },
        {
          status: ReportStatus.DIPROSES,
          note: "Tim Bina Marga melakukan pemadatan tanah dasar dan pemasangan ulang paving block serta ubin pemandu.",
          updatedBy: "Hendra Wijaya (Petugas Dinas)",
          createdAt: hoursAgo(250),
        },
        {
          status: ReportStatus.SELESAI,
          note: "Perbaikan trotoar sepanjang 4 meter dan jalur tactile disabilitas telah selesai dirapikan dan siap digunakan kembali.",
          updatedBy: "Hendra Wijaya (Petugas Dinas)",
          createdAt: hoursAgo(200),
        },
      ],
      comments: [
        {
          userId: siti.id,
          content: "Alhamdulillah sekarang ibu-ibu dan lansia yang berobat ke puskesmas jauh lebih aman berjalan.",
          createdAt: hoursAgo(180),
        },
      ],
    },
    {
      ticketCode: "RT-2026-008",
      title: "Kran Air Minum Umum & Wastafel Taman Kota Tidak Berfungsi",
      description:
        "Fasilitas kran air bersih di area jogging track sisi timur Taman Kota tidak mengeluarkan air dan tuas putarannya lepas. Pengunjung taman kesulitan mencuci tangan setelah berolahraga.",
      category: Category.AIR_SANITASI,
      location: "Taman Kota Alun-Alun Sisi Timur",
      urgency: Urgency.RENDAH,
      status: ReportStatus.MENUNGGU,
      photoUrl: "/images/reports/wastafel-taman.jpg",
      resolvedPhotoUrl: null,
      isAnonymous: false,
      userId: siti.id,
      createdAt: hoursAgo(5),
      upvoters: [budi.id],
      logs: [
        {
          status: ReportStatus.MENUNGGU,
          note: "Laporan diterima oleh sistem dan menunggu pengecekan pengelola taman kota.",
          updatedBy: "Sistem ReporTrack",
          createdAt: hoursAgo(5),
        },
      ],
      comments: [],
    },
  ];

  for (const item of seedReports) {
    const report = await prisma.report.create({
      data: {
        ticketCode: item.ticketCode,
        title: item.title,
        description: item.description,
        category: item.category,
        location: item.location,
        urgency: item.urgency,
        status: item.status,
        photoUrl: item.photoUrl,
        resolvedPhotoUrl: item.resolvedPhotoUrl,
        isAnonymous: item.isAnonymous,
        upvoteCount: item.upvoters.length,
        userId: item.userId,
        createdAt: item.createdAt,
        updatedAt: item.logs[item.logs.length - 1]?.createdAt ?? item.createdAt,
      },
    });

    if (item.upvoters.length > 0) {
      await prisma.upvote.createMany({
        data: item.upvoters.map((uid) => ({
          reportId: report.id,
          userId: uid,
        })),
      });
    }

    await prisma.statusLog.createMany({
      data: item.logs.map((log) => ({
        reportId: report.id,
        status: log.status,
        note: log.note,
        updatedBy: log.updatedBy,
        createdAt: log.createdAt,
      })),
    });

    if (item.comments.length > 0) {
      await prisma.comment.createMany({
        data: item.comments.map((c) => ({
          reportId: report.id,
          userId: c.userId,
          content: c.content,
          createdAt: c.createdAt,
        })),
      });
    }
  }

  console.log("Seed ReporTrack selesai: 3 user & 8 laporan publik dibuat.");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
