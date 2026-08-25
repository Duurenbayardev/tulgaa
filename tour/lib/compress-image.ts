const MAX_DIMENSION = 1200;
const JPEG_QUALITY = 0.8;
const SKIP_COMPRESS_BELOW = 200 * 1024;

export interface CompressedImage {
  blob: Blob;
  width: number;
  height: number;
  originalSize: number;
  compressedSize: number;
}

export async function compressImage(file: File): Promise<CompressedImage> {
  const originalSize = file.size;

  if (originalSize < SKIP_COMPRESS_BELOW && file.type === "image/jpeg") {
    const bitmap = await createImageBitmap(file);
    const result = {
      blob: file,
      width: bitmap.width,
      height: bitmap.height,
      originalSize,
      compressedSize: originalSize,
    };
    bitmap.close();
    return result;
  }

  const bitmap = await createImageBitmap(file);
  let { width, height } = bitmap;

  if (width > MAX_DIMENSION || height > MAX_DIMENSION) {
    const ratio = Math.min(MAX_DIMENSION / width, MAX_DIMENSION / height);
    width = Math.round(width * ratio);
    height = Math.round(height * ratio);
  }

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  const blob = await new Promise<Blob>((resolve) => {
    canvas.toBlob(
      (b) => resolve(b!),
      "image/jpeg",
      JPEG_QUALITY
    );
  });

  return {
    blob,
    width,
    height,
    originalSize,
    compressedSize: blob.size,
  };
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
