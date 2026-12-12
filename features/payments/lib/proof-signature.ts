export type ProofKind =
  "image/jpeg" | "image/png" | "image/webp" | "application/pdf";

const HEADER_BYTES = 16;

const startsWith = (
  bytes: Uint8Array,
  signature: readonly number[],
  offset = 0,
) => signature.every((value, index) => bytes[offset + index] === value);

const ascii = (text: string) => [...text].map((char) => char.charCodeAt(0));

/** Jenis file dari byte awal; null bila bukan JPG/PNG/WEBP/PDF. */
export function detectProofKind(bytes: Uint8Array): ProofKind | null {
  if (startsWith(bytes, [0xff, 0xd8, 0xff])) return "image/jpeg";
  if (startsWith(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) {
    return "image/png";
  }
  if (startsWith(bytes, ascii("RIFF")) && startsWith(bytes, ascii("WEBP"), 8)) {
    return "image/webp";
  }
  if (startsWith(bytes, ascii("%PDF-"))) return "application/pdf";
  return null;
}

/** true bila isi file benar-benar gambar/PDF yang diterima. */
export async function hasValidProofSignature(file: Blob): Promise<boolean> {
  const header = new Uint8Array(
    await file.slice(0, HEADER_BYTES).arrayBuffer(),
  );
  return detectProofKind(header) !== null;
}
