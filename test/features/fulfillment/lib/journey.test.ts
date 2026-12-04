import { describe, expect, it } from "vitest";
import {
  buildTrackingJourney,
  describeExecution,
  trackingToMilestones,
} from "@/features/fulfillment/lib/journey";
import type { Tracking } from "@/features/fulfillment/lib/types";
import {
  buildJourneySteps,
  buildJourneyStepsFromStage,
} from "@/features/savings/lib/journey";

const tracking = (patch: Partial<Tracking> = {}): Tracking => ({
  savingId: 1,
  available: true,
  status: "waiting_execution",
  steps: [
    { key: "funds", state: "done" },
    { key: "animal", state: "done" },
    { key: "verification", state: "done" },
    { key: "execution", state: "in_progress" },
    { key: "report", state: "pending" },
  ],
  animalWeightKg: 24,
  slaughterDate: null,
  location: null,
  ...patch,
});

describe("trackingToMilestones", () => {
  it("menunggu pelaksanaan → tahap 5 sedang berjalan", () => {
    const steps = buildJourneySteps(trackingToMilestones(tracking()));
    expect(steps.find((step) => step.current)?.key).toBe("qurban_done");
    expect(steps.filter((step) => step.completed)).toHaveLength(4);
  });

  it("dana belum lunas → tahap tabungan berikutnya yang berjalan", () => {
    const steps = buildJourneySteps(
      trackingToMilestones(
        tracking({
          available: false,
          status: null,
          steps: tracking().steps.map((step) => ({
            ...step,
            state: "pending",
          })),
        }),
      ),
    );
    expect(steps.find((step) => step.current)?.key).toBe("half_reached");
  });
});

describe("buildTrackingJourney", () => {
  const saving = {
    id: 1,
    targetAmount: 1_600_000,
    totalPaid: 920_000,
    startMonth: "2026-11" as const,
    journey: buildJourneyStepsFromStage(3),
  };

  it("id tabungan cocok → sama persis dengan dashboard (ada nominal)", () => {
    const steps = buildTrackingJourney(tracking({ available: false }), saving);
    expect(steps).toHaveLength(6);
    expect(steps[2]).toMatchObject({
      state: "current",
      note: "Rp680.000 lagi",
    });
  });

  it("tabungan lain → disusun dari tracking, nominal diganti keterangan umum", () => {
    const steps = buildTrackingJourney(tracking(), { ...saving, id: 99 });
    expect(steps[1]).toMatchObject({ state: "done", note: "Tercapai" });
    expect(steps[4]?.state).toBe("current");
  });
});

describe("describeExecution", () => {
  it("status admin dibedakan di tahap Verifikasi & pelaksanaan", () => {
    expect(
      describeExecution({ status: "verifying", slaughterDate: null }),
    ).toBe("Verifikasi spesifikasi domba");
    expect(
      describeExecution({ status: "waiting_execution", slaughterDate: null }),
    ).toBe("Menunggu hari pelaksanaan");
    expect(describeExecution({ status: "executed", slaughterDate: null })).toBe(
      "Qurban sudah dilaksanakan",
    );
  });

  it("tanggal pelaksanaan dari admin ikut ditampilkan", () => {
    expect(
      describeExecution({
        status: "waiting_execution",
        slaughterDate: "2027-05-18",
      }),
    ).toBe("Menunggu pelaksanaan, 18 Mei 2027");
    expect(
      describeExecution({ status: "executed", slaughterDate: "2027-05-18" }),
    ).toBe("Dilaksanakan 18 Mei 2027");
  });

  it("belum ada status / domba masih disiapkan → keterangan bawaan", () => {
    expect(describeExecution({ status: null, slaughterDate: null })).toBeNull();
    expect(
      describeExecution({ status: "animal_preparing", slaughterDate: null }),
    ).toBeNull();
  });

  it("halaman Lacak Qurban memakai keterangan status admin", () => {
    const steps = buildTrackingJourney(tracking(), null);
    expect(steps[4]).toMatchObject({
      state: "current",
      note: "Menunggu hari pelaksanaan",
    });
  });
});
