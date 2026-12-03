import { describe, expect, it } from "vitest";
import { buildFaqContent } from "@/features/landing/lib/content/faq";
import {
  describeDistributionAreas,
  DISTRIBUTION_POINTS,
  DISTRIBUTION_REGENCIES,
} from "@/features/landing/lib/content/distribution";
import {
  JAVA_MAP,
  projectToJavaMap,
} from "@/features/landing/lib/content/java-map";
import { STORIES_CONTENT } from "@/features/landing/lib/content/stories";
import { FALLBACK_PACKAGES } from "@/features/packages";
import { FALLBACK_SCHEDULE, getPaymentDeadline } from "@/features/program";

describe("Jejak Kebaikan QURMA (arahan tim, 2 Des 2026)", () => {
  it("judul & narasi pengantar sesuai usulan", () => {
    expect(STORIES_CONTENT.headline).toEqual({
      line1: "Jejak Kebaikan",
      line2: "QURMA.",
    });
    expect(STORIES_CONTENT.description).toMatch(
      /^Setiap qurban memiliki perjalanan\./,
    );
    expect(STORIES_CONTENT.description).toMatch(
      /cerita kebaikan yang telah hadir melalui QURMA\.$/,
    );
  });

  it("aftermovie memakai video resmi & thumbnail lokal", () => {
    const { video } = STORIES_CONTENT;
    expect(video.youtubeId).toBe("s-VCtVOf8-s");
    expect(video.thumbnail).toBeDefined();
    expect(video.playLabel).toMatch(/^Putar video/);
  });

  it("peta: lima titik di tiga kabupaten QURMA 2026", () => {
    expect(DISTRIBUTION_POINTS.map((p) => p.name)).toEqual([
      "Pangalengan",
      "Ciwidey",
      "Cimaung",
      "Boyolali",
      "Tuban",
    ]);
    expect(DISTRIBUTION_REGENCIES.map((r) => r.name)).toEqual([
      "Kab. Bandung",
      "Kab. Boyolali",
      "Kab. Tuban",
    ]);
    expect(STORIES_CONTENT.map.title).toBe("5 titik penyaluran QURMA 2026");
  });

  it("semua titik berada di dalam area peta", () => {
    const [, , width, height] = JAVA_MAP.viewBox.split(" ").map(Number);
    for (const point of DISTRIBUTION_POINTS) {
      const { x, y } = projectToJavaMap(point.lat, point.lng);
      expect(x).toBeGreaterThan(0);
      expect(x).toBeLessThan(width ?? 0);
      expect(y).toBeGreaterThan(0);
      expect(y).toBeLessThan(height ?? 0);
    }
  });

  it("galeri ringkas: satu foto per tahap, alt jelas", () => {
    const { photos } = STORIES_CONTENT.gallery;
    expect(photos.map((photo) => photo.category)).toEqual([
      "pengadaan",
      "pelaksanaan",
      "penyaluran",
      "penerima",
    ]);
    for (const photo of photos) {
      expect(photo.alt.length).toBeGreaterThan(20);
      expect(photo.caption.length).toBeGreaterThan(0);
    }
  });

  it("FAQ lokasi menyebut kelima titik QURMA 2026", () => {
    expect(describeDistributionAreas()).toBe(
      "Kabupaten Bandung (Pangalengan, Ciwidey, Cimaung), Kabupaten Boyolali, dan Kabupaten Tuban",
    );
    const faq = buildFaqContent(
      FALLBACK_PACKAGES,
      getPaymentDeadline(FALLBACK_SCHEDULE),
    );
    const answers = faq.items.map((item) => String(item.answer)).join(" ");
    expect(answers).toContain(
      "Pada QURMA 2026, qurban disalurkan di Kabupaten Bandung (Pangalengan, Ciwidey, Cimaung), Kabupaten Boyolali, dan Kabupaten Tuban.",
    );
  });
});
