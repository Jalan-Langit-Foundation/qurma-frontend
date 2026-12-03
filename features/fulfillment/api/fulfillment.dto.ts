import { z } from "zod";

const trackingStepKeyDtoSchema = z.enum([
  "funds",
  "animal",
  "verification",
  "execution",
  "report",
]);

const trackingStepStateDtoSchema = z.enum(["done", "in_progress", "pending"]);

const fulfillmentStatusDtoSchema = z.enum([
  "animal_preparing",
  "verifying",
  "waiting_execution",
  "executed",
]);

/** Bobot dari Laravel bisa angka atau string desimal ("24.50"). */
const weightDtoSchema = z.union([z.number(), z.string()]).nullable();

/** GET /savings/{id}/fulfillment → data.tracking */
export const trackingDtoSchema = z.object({
  saving_id: z.number().int(),
  available: z.boolean(),
  status: fulfillmentStatusDtoSchema.nullable(),
  steps: z.array(
    z.object({
      key: trackingStepKeyDtoSchema,
      state: trackingStepStateDtoSchema,
    }),
  ),
  details: z.object({
    animal_weight: weightDtoSchema,
    slaughter_date: z.string().nullable(),
    location: z.string().nullable(),
  }),
});
export type TrackingDto = z.infer<typeof trackingDtoSchema>;

export const trackingResponseDtoSchema = z.object({
  tracking: trackingDtoSchema,
});

const reportPhotoDtoSchema = z.object({
  id: z.number().int(),
  url: z.string(),
});
export type ReportPhotoDto = z.infer<typeof reportPhotoDtoSchema>;

/** Grup foto boleh tidak dikirim → dianggap kosong. */
const photoGroupDtoSchema = z.array(reportPhotoDtoSchema).default([]);

/** GET /savings/{id}/report → data.report */
export const reportDtoSchema = z.object({
  saving_id: z.number().int(),
  program_year: z.number().int(),
  shohibul_name: z.string(),
  package: z.object({ code: z.string(), name: z.string() }),
  animal_weight: weightDtoSchema,
  location: z.string().nullable(),
  slaughter_date: z.string().nullable(),
  notes: z.string().nullable(),
  published_at: z.string(),
  photos: z.object({
    animal: photoGroupDtoSchema,
    slaughter: photoGroupDtoSchema,
    distribution: photoGroupDtoSchema,
  }),
});
export type ReportDto = z.infer<typeof reportDtoSchema>;

export const reportResponseDtoSchema = z.object({ report: reportDtoSchema });
