import "server-only";
import type { Saving } from "@/features/savings";
import { describeExecution } from "../lib/journey";
import { getTracking } from "./fulfillment.api";

export async function getExecutionNote(
  saving: Pick<Saving, "id" | "journey">,
): Promise<string | null> {
  const current = saving.journey.find((step) => step.current);
  if (current?.key !== "qurban_done") return null;

  const tracking = await getTracking(saving.id);
  return tracking ? describeExecution(tracking) : null;
}
