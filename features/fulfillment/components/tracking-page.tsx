import "server-only";
import * as React from "react";
import { notFound } from "next/navigation";
import { MemberContainer, PageHeader } from "@/components/layout";
import { getCurrentSaving } from "@/features/savings/server";
import { parsePositiveId } from "@/lib/params";
import { getTracking } from "../api/fulfillment.api";
import { buildTrackingJourney } from "../lib/journey";
import { TrackingView } from "./tracking-view";

export async function TrackingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const savingId = parsePositiveId((await params).id);
  if (!savingId) notFound();

  const [tracking, saving] = await Promise.all([
    getTracking(savingId),
    getCurrentSaving(),
  ]);
  if (!tracking) notFound();

  return (
    <MemberContainer>
      <div className="flex flex-col gap-6">
        <PageHeader
          eyebrow="Perjalanan Qurban"
          title="Lacak Qurban"
          description="Enam tahap dari mulai menabung hingga laporan qurban terbit."
        />
        <TrackingView
          tracking={tracking}
          steps={buildTrackingJourney(tracking, saving)}
        />
      </div>
    </MemberContainer>
  );
}
