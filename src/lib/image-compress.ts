/**
 * Compress an image file in the browser using HTML5 Canvas.
 * Max width 800px, JPEG quality 0.7, returning a Base64 Data URL.
 */
export async function compressImageToBase64(
  file: File,
  maxWidth = 800,
  quality = 0.7
): Promise<{ dataUrl: string; sizeKb: number }> {
  if (!file.type.startsWith("image/")) {
    throw new Error("File harus berupa gambar (JPG, PNG, atau WebP).");
  }

  const imageBitmap = await loadImageFromFile(file);

  let targetWidth = imageBitmap.width;
  let targetHeight = imageBitmap.height;

  if (targetWidth > maxWidth) {
    const ratio = maxWidth / targetWidth;
    targetWidth = maxWidth;
    targetHeight = Math.round(targetHeight * ratio);
  }

  const canvas = document.createElement("canvas");
  canvas.width = targetWidth;
  canvas.height = targetHeight;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Browser tidak mendukung pemrosesan gambar Canvas.");
  }

  // Fill white background for transparent PNGs before exporting to JPEG
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, targetWidth, targetHeight);
  ctx.drawImage(imageBitmap, 0, 0, targetWidth, targetHeight);

  const dataUrl = canvas.toDataURL("image/jpeg", quality);
  const base64Length = dataUrl.length - "data:image/jpeg;base64,".length;
  const approxBytes = Math.ceil((base64Length * 3) / 4);
  const sizeKb = Math.max(1, Math.round(approxBytes / 1024));

  return { dataUrl, sizeKb };
}

function loadImageFromFile(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error("Gagal membaca file gambar."));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error("Gagal memuat file gambar."));
    reader.readAsDataURL(file);
  });
}
