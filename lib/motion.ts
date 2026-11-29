const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

export function scrollBehavior(): ScrollBehavior {
  return prefersReducedMotion() ? "auto" : "smooth";
}

/**
 * Skrip kecil di <head>: menandai <html data-motion="on"> sebelum halaman
 * tampil, hanya bila browser mendukung IntersectionObserver dan pengguna tidak
 * memilih "kurangi gerakan". Tanpa tanda ini, semua konten tampil normal.
 */
export const MOTION_BOOT_SCRIPT = `(function(){try{if(!window.matchMedia("${REDUCED_MOTION_QUERY}").matches&&"IntersectionObserver" in window){document.documentElement.setAttribute("data-motion","on")}}catch(e){}})();`;

/** Pecah kalimat menjadi kata (spasi ganda/awal/akhir diabaikan). */
export function splitWords(text: string): string[] {
  return text.trim().split(/\s+/).filter(Boolean);
}

/** Kurva melambat di akhir, untuk animasi angka. */
export function easeOutCubic(progress: number): number {
  const p = Math.min(1, Math.max(0, progress));
  return 1 - (1 - p) ** 3;
}

/** Nilai angka berjalan pada progres 0–1, dibulatkan ke bilangan bulat. */
export function countUpValue(target: number, progress: number): number {
  return Math.round(target * easeOutCubic(progress));
}
