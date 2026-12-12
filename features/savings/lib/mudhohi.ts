import { z } from "zod";
import { nameSchema, normalizeName } from "@/lib/validation";

export const QURBAN_FOR_VALUES = ["self", "other"] as const;
export type QurbanFor = (typeof QURBAN_FOR_VALUES)[number];

export const QURBAN_FOR_OPTIONS: readonly {
  value: QurbanFor;
  label: string;
  description: string;
}[] = [
  {
    value: "self",
    label: "Berqurban atas nama sendiri",
    description: "Nama mudhohi otomatis mengikuti nama pendaftar.",
  },
  {
    value: "other",
    label: "Berqurban atas nama orang lain",
    description: "Mis. orang tua, pasangan, anak, atau almarhum/almarhumah.",
  },
];

export const QURBAN_FOR_LABELS: Record<QurbanFor, string> = {
  self: "Atas nama sendiri",
  other: "Atas nama orang lain",
};

export function isQurbanFor(value: unknown): value is QurbanFor {
  return QURBAN_FOR_VALUES.includes(value as QurbanFor);
}

export function resolveMudhohiName(
  qurbanFor: QurbanFor,
  registrantName: string,
  mudhohiName: string,
): string {
  return normalizeName(qurbanFor === "self" ? registrantName : mudhohiName);
}

export const mudhohiFieldsSchema = z.object({
  qurban_for: z.enum(QURBAN_FOR_VALUES, "Pilih atas nama siapa qurban ini"),
  mudhohi_name: z.string(),
});

export type MudhohiFields = z.infer<typeof mudhohiFieldsSchema>;

/** Nama mudhohi wajib & divalidasi seperti nama lengkap bila atas nama orang lain. */
export function refineMudhohiName(
  data: MudhohiFields,
  ctx: z.RefinementCtx,
): void {
  if (data.qurban_for !== "other") return;
  const result = nameSchema.safeParse(data.mudhohi_name);
  if (!result.success) {
    const issue = result.error.issues[0];
    ctx.addIssue({
      code: "custom",
      path: ["mudhohi_name"],
      message:
        issue?.code === "too_small"
          ? "Nama mudhohi wajib diisi"
          : (issue?.message ?? "Nama mudhohi tidak valid"),
    });
  }
}

export const mudhohiInputSchema =
  mudhohiFieldsSchema.superRefine(refineMudhohiName);

/** Pesan galat nama mudhohi; null bila valid. */
export function validateMudhohiInput(input: MudhohiFields): string | null {
  const result = mudhohiInputSchema.safeParse(input);
  if (result.success) return null;
  return (
    result.error.issues[0]?.message ?? "Data atas nama qurban belum sesuai."
  );
}

export const EMPTY_MUDHOHI_FIELDS: MudhohiFields = {
  qurban_for: "self",
  mudhohi_name: "",
};
