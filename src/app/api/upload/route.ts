import { NextResponse } from "next/server";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import crypto from "crypto";
import { requireAuth } from "@/lib/auth";

const ALLOWED_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp", ".svg"]);
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB
const MAX_BASE64_FILE_SIZE_BYTES = 3 * 1024 * 1024; // 3MB to keep base64 JSON under Vercel's 4.5MB limit

const MIME_TO_EXT: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/jpg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/svg+xml": ".svg",
};

const EXT_TO_MIME: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
};

export async function POST(request: Request) {
  try {
    await requireAuth();

    const formData = await request.formData();
    const file = formData.get("file");

    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        { error: "File gambar tidak ditemukan" },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      return NextResponse.json(
        { error: "Ukuran file maksimal 5 MB" },
        { status: 400 }
      );
    }

    const originalExt = path.extname(file.name).toLowerCase();
    const ext = ALLOWED_EXTENSIONS.has(originalExt)
      ? originalExt
      : MIME_TO_EXT[file.type];

    if (!ext || !ALLOWED_EXTENSIONS.has(ext)) {
      return NextResponse.json(
        { error: "Format gambar harus JPG, PNG, WebP, atau SVG" },
        { status: 400 }
      );
    }

    const mimeType = EXT_TO_MIME[ext] ?? "image/jpeg";
    const filename = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${ext}`;
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Vercel serverless filesystem is read-only / non-persistent across requests
    const isVercel =
      process.env.VERCEL === "1" || process.env.VERCEL === "true";

    if (!isVercel) {
      try {
        const uploadDir = path.join(process.cwd(), "public", "uploads");
        await mkdir(uploadDir, { recursive: true });
        const filePath = path.join(uploadDir, filename);
        await writeFile(filePath, buffer);

        return NextResponse.json({
          url: `/uploads/${filename}`,
          filename,
          storage: "local",
        });
      } catch (fsError) {
        // Fallback to base64 Data URL when public/uploads is read-only or cannot be written
        console.warn(
          "Upload fallback ke base64 Data URL karena public/uploads tidak dapat ditulis:",
          fsError instanceof Error ? fsError.message : fsError
        );
      }
    }

    if (buffer.byteLength > MAX_BASE64_FILE_SIZE_BYTES) {
      return NextResponse.json(
        {
          error:
            "Ukuran file maksimal 3 MB pada mode penyimpanan read-only (Vercel/Base64). Perkecil gambar atau gunakan input URL.",
        },
        { status: 400 }
      );
    }

    const dataUrl = `data:${mimeType};base64,${buffer.toString("base64")}`;
    return NextResponse.json({
      url: dataUrl,
      filename,
      storage: "base64",
    });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json(
        { error: "Silakan masuk terlebih dahulu untuk mengunggah gambar" },
        { status: 401 }
      );
    }
    console.error("Upload error:", error);
    return NextResponse.json(
      { error: "Gagal mengunggah file gambar" },
      { status: 500 }
    );
  }
}
