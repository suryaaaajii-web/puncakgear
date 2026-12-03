import { Category, Prisma, ReportStatus, Urgency } from "@prisma/client";
import { prisma } from "./prisma";

export interface ReportSummaryDTO {
  id: string;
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
  upvoteCount: number;
  hasUpvoted: boolean;
  reporterName: string;
  commentCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface StatusLogDTO {
  id: string;
  status: ReportStatus;
  note: string;
  updatedBy: string;
  createdAt: string;
}

export interface CommentDTO {
  id: string;
  content: string;
  authorName: string;
  authorRole: "USER" | "ADMIN";
  createdAt: string;
}

export interface ReportDetailDTO extends ReportSummaryDTO {
  statusLogs: StatusLogDTO[];
  comments: CommentDTO[];
}

export interface PublicStatsDTO {
  totalReports: number;
  waitingCount: number;
  inProgressCount: number;
  resolvedCount: number;
  rejectedCount: number;
  completionRate: number;
}

export interface CategoryBreakdownDTO {
  category: Category;
  count: number;
  percentage: number;
}

export async function getPublicStats(): Promise<PublicStatsDTO> {
  const [totalReports, waitingCount, inProgressCount, resolvedCount, rejectedCount] =
    await Promise.all([
      prisma.report.count(),
      prisma.report.count({ where: { status: "MENUNGGU" } }),
      prisma.report.count({ where: { status: "DIPROSES" } }),
      prisma.report.count({ where: { status: "SELESAI" } }),
      prisma.report.count({ where: { status: "DITOLAK" } }),
    ]);

  const completionRate =
    totalReports > 0 ? Math.round((resolvedCount / totalReports) * 100) : 0;

  return {
    totalReports,
    waitingCount,
    inProgressCount,
    resolvedCount,
    rejectedCount,
    completionRate,
  };
}

export async function getCategoryBreakdown(): Promise<CategoryBreakdownDTO[]> {
  const grouped = await prisma.report.groupBy({
    by: ["category"],
    _count: { id: true },
  });

  const total = grouped.reduce((acc, g) => acc + g._count.id, 0);
  const categories: Category[] = [
    "JALAN_TROTOAR",
    "PENERANGAN",
    "AIR_SANITASI",
    "GEDUNG_FASILITAS",
    "KEBERSIHAN",
    "KEAMANAN",
  ];

  const countMap = new Map<Category, number>(
    grouped.map((g) => [g.category, g._count.id])
  );

  return categories.map((category) => {
    const count = countMap.get(category) ?? 0;
    const percentage = total > 0 ? Math.round((count / total) * 100) : 0;
    return { category, count, percentage };
  });
}

export async function listReports(params: {
  category?: Category | "ALL";
  status?: ReportStatus | "ALL";
  search?: string;
  sort?: "latest" | "most_upvoted";
  userIdFilter?: string;
  currentUserId?: string | null;
  limit?: number;
}): Promise<ReportSummaryDTO[]> {
  const where: Prisma.ReportWhereInput = {};

  if (params.category && params.category !== "ALL") {
    where.category = params.category;
  }

  if (params.status && params.status !== "ALL") {
    where.status = params.status;
  }

  if (params.userIdFilter) {
    where.userId = params.userIdFilter;
  }

  if (params.search && params.search.trim()) {
    const q = params.search.trim();
    where.OR = [
      { title: { contains: q, mode: "insensitive" } },
      { description: { contains: q, mode: "insensitive" } },
      { location: { contains: q, mode: "insensitive" } },
      { ticketCode: { contains: q, mode: "insensitive" } },
    ];
  }

  const orderBy: Prisma.ReportOrderByWithRelationInput[] =
    params.sort === "most_upvoted"
      ? [{ upvoteCount: "desc" }, { createdAt: "desc" }]
      : [{ createdAt: "desc" }];

  const reports = await prisma.report.findMany({
    where,
    orderBy,
    take: params.limit ?? 50,
    include: {
      user: { select: { name: true } },
      _count: { select: { comments: true } },
      upvotes: params.currentUserId
        ? {
            where: { userId: params.currentUserId },
            select: { id: true },
          }
        : false,
    },
  });

  return reports.map((r) => ({
    id: r.id,
    ticketCode: r.ticketCode,
    title: r.title,
    description: r.description,
    category: r.category,
    location: r.location,
    urgency: r.urgency,
    status: r.status,
    photoUrl: r.photoUrl,
    resolvedPhotoUrl: r.resolvedPhotoUrl,
    isAnonymous: r.isAnonymous,
    upvoteCount: r.upvoteCount,
    hasUpvoted: Array.isArray(r.upvotes) ? r.upvotes.length > 0 : false,
    reporterName: r.isAnonymous ? "Pelapor Anonim" : r.user.name,
    commentCount: r._count.comments,
    createdAt: r.createdAt.toISOString(),
    updatedAt: r.updatedAt.toISOString(),
  }));
}

export async function getReportDetail(
  idOrTicket: string,
  currentUserId?: string | null
): Promise<ReportDetailDTO | null> {
  const normalized = idOrTicket.trim();
  const report = await prisma.report.findFirst({
    where: {
      OR: [
        { id: normalized },
        { ticketCode: { equals: normalized, mode: "insensitive" } },
      ],
    },
    include: {
      user: { select: { name: true } },
      statusLogs: {
        orderBy: { createdAt: "asc" },
      },
      comments: {
        orderBy: { createdAt: "desc" },
        include: {
          user: { select: { name: true, role: true } },
        },
      },
      upvotes: currentUserId
        ? {
            where: { userId: currentUserId },
            select: { id: true },
          }
        : false,
    },
  });

  if (!report) return null;

  return {
    id: report.id,
    ticketCode: report.ticketCode,
    title: report.title,
    description: report.description,
    category: report.category,
    location: report.location,
    urgency: report.urgency,
    status: report.status,
    photoUrl: report.photoUrl,
    resolvedPhotoUrl: report.resolvedPhotoUrl,
    isAnonymous: report.isAnonymous,
    upvoteCount: report.upvoteCount,
    hasUpvoted: Array.isArray(report.upvotes) ? report.upvotes.length > 0 : false,
    reporterName: report.isAnonymous ? "Pelapor Anonim" : report.user.name,
    commentCount: report.comments.length,
    createdAt: report.createdAt.toISOString(),
    updatedAt: report.updatedAt.toISOString(),
    statusLogs: report.statusLogs.map((log) => ({
      id: log.id,
      status: log.status,
      note: log.note,
      updatedBy: log.updatedBy,
      createdAt: log.createdAt.toISOString(),
    })),
    comments: report.comments.map((c) => ({
      id: c.id,
      content: c.content,
      authorName: c.user.name,
      authorRole: c.user.role,
      createdAt: c.createdAt.toISOString(),
    })),
  };
}
