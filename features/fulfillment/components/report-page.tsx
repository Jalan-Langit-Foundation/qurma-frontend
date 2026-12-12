import "server-only";
import * as React from "react";
import { FileClock } from "lucide-react";
import { notFound } from "next/navigation";
import {
  MemberContainer,
  PageHeader,
  PagePlaceholder,
} from "@/components/layout";
import { ROUTES } from "@/config/navigation";
import { parsePositiveId } from "@/lib/params";
import { getShohibulReport } from "../api/fulfillment.api";
import { ReportView } from "./report-view";

export async function ReportPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const savingId = parsePositiveId((await params).id);
  if (!savingId) notFound();

  const report = await getShohibulReport(savingId);

  if (!report) {
    return (
      <PagePlaceholder
        eyebrow="Shohibul Report"
        title="Laporan Qurban"
        heading="Laporan Belum Tersedia"
        icon={<FileClock className="h-6 w-6" aria-hidden="true" />}
        description="Shohibul Report akan tampil di sini setelah qurban dilaksanakan dan laporan dipublikasikan oleh CS QURMA."
        wide
        actions={[
          {
            label: "Lacak Qurban",
            href: ROUTES.qurban(savingId),
            variant: "outline",
          },
        ]}
      />
    );
  }

  return (
    <MemberContainer>
      <div className="flex flex-col gap-6">
        <PageHeader
          eyebrow="Shohibul Report"
          title={`Laporan Qurban ${report.programYear}`}
          description={`Dokumentasi pelaksanaan qurban atas nama ${report.shohibulName}.`}
        />
        <ReportView report={report} />
      </div>
    </MemberContainer>
  );
}
