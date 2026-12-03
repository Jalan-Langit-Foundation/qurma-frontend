import { describe, expect, it } from "vitest";
import {
  reportResponseDtoSchema,
  trackingResponseDtoSchema,
} from "@/features/fulfillment/api/fulfillment.dto";

const tracking = {
  saving_id: 1,
  available: true,
  status: "verifying",
  steps: [
    { key: "funds", state: "done" },
    { key: "animal", state: "in_progress" },
  ],
  details: { animal_weight: "24.50", slaughter_date: null, location: null },
};

const report = {
  saving_id: 1,
  program_year: 2027,
  shohibul_name: "Budi Santoso",
  package: { code: "standar", name: "Domba Standar" },
  animal_weight: 24,
  location: "Cimaung",
  slaughter_date: "2027-05-17",
  notes: null,
  published_at: "2027-05-19T10:00:00+07:00",
  photos: { animal: [{ id: 1, url: "https://x.id/1.jpg" }] },
};

describe("fulfillment DTO", () => {
  it("tracking: bobot boleh angka atau string desimal", () => {
    expect(trackingResponseDtoSchema.safeParse({ tracking }).success).toBe(
      true,
    );
  });

  it("tracking: status atau langkah di luar kontrak ditolak", () => {
    expect(
      trackingResponseDtoSchema.safeParse({
        tracking: { ...tracking, status: "selesai" },
      }).success,
    ).toBe(false);
    expect(
      trackingResponseDtoSchema.safeParse({
        tracking: { ...tracking, steps: [{ key: "lain", state: "done" }] },
      }).success,
    ).toBe(false);
  });

  it("report: grup foto yang tidak dikirim dianggap kosong", () => {
    const parsed = reportResponseDtoSchema.parse({ report });
    expect(parsed.report.photos.slaughter).toEqual([]);
    expect(parsed.report.photos.distribution).toEqual([]);
  });

  it("report: nama shohibul wajib ada", () => {
    const withoutName = { ...report, shohibul_name: undefined };
    expect(
      reportResponseDtoSchema.safeParse({ report: withoutName }).success,
    ).toBe(false);
  });
});
