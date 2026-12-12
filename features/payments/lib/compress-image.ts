export const PROOF_COMPRESSION = {
  minBytes: 1024 * 1024,
  maxDimension: 1600,
  quality: 0.8,
  mimeTypes: ["image/jpeg", "image/png", "image/webp"],
} as const;

export function needsCompression(file: { type: string; size: number }) {
  return (
    (PROOF_COMPRESSION.mimeTypes as readonly string[]).includes(file.type) &&
    file.size > PROOF_COMPRESSION.minBytes
  );
}

export function fitWithin(width: number, height: number, max: number) {
  const scale = Math.min(1, max / Math.max(width, height));
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
}

export function toJpegName(name: string): string {
  const base = name.replace(/\.[^./\\]+$/, "") || "bukti";
  return `${base}.jpg`;
}

export async function compressProofImage(file: File): Promise<File> {
  if (!needsCompression(file) || typeof createImageBitmap !== "function") {
    return file;
  }

  try {
    const bitmap = await createImageBitmap(file, {
      imageOrientation: "from-image",
    });
    const { width, height } = fitWithin(
      bitmap.width,
      bitmap.height,
      PROOF_COMPRESSION.maxDimension,
    );

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    if (!context) {
      bitmap.close();
      return file;
    }

    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, width, height);
    context.drawImage(bitmap, 0, 0, width, height);
    bitmap.close();

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", PROOF_COMPRESSION.quality),
    );
    if (!blob || blob.size >= file.size) return file;

    return new File([blob], toJpegName(file.name), {
      type: "image/jpeg",
      lastModified: Date.now(),
    });
  } catch {
    return file;
  }
}
