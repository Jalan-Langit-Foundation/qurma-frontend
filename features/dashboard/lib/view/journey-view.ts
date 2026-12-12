import {
  buildJourneyTimeline,
  type JourneyTimelineStep,
  type Saving,
} from "@/features/savings";

export interface JourneyView {
  completed: number;
  total: number;
  steps: JourneyTimelineStep[];
}

/** Kartu "Perjalanan qurban": 6 tahap dari dana hingga laporan. */
export function buildJourneyView(
  saving: Saving,
  executionNote: string | null,
): JourneyView {
  const steps = buildJourneyTimeline({
    journey: saving.journey,
    targetAmount: saving.targetAmount,
    totalPaid: saving.totalPaid,
    startMonth: saving.startMonth,
    executionNote,
  });
  return {
    completed: steps.filter((step) => step.state === "done").length,
    total: steps.length,
    steps,
  };
}
