import { z } from "zod";
import { apiDate, apiNumber, apiYearMonth } from "@/lib/api/response-schema";

const lenient = <Schema extends z.ZodType>(schema: Schema) =>
  schema.optional().catch(undefined);

const apiMonth = apiYearMonth.pipe(
  z.templateLiteral([z.number(), "-", z.string()]),
);

const positiveInt = z.number().int().positive();

const apiPackageDtoSchema = z.object({
  code: z.string(),
  name: z.string(),
  price: apiNumber,
  weight_min: apiNumber,
  weight_max: apiNumber,
});

export const programDtoSchema = z.object({
  program: z.object({
    year: lenient(positiveInt),
    default_tenor: lenient(positiveInt),
    max_tenor: lenient(positiveInt),
    rounding: lenient(positiveInt),
    registration_open: lenient(z.boolean()),
    registration_deadline: lenient(apiDate),
    idul_adha_date: lenient(apiDate),
    idul_adha_is_estimate: lenient(z.boolean()),
    payoff_deadline: lenient(apiDate),
    last_installment_month: lenient(apiMonth),
    opening_month: lenient(apiMonth),
    packages: z
      .array(apiPackageDtoSchema.nullable().catch(null))
      .catch([])
      .transform((packages) =>
        packages.filter((pkg): pkg is z.infer<typeof apiPackageDtoSchema> =>
          Boolean(pkg),
        ),
      ),
  }),
});

export type ProgramDtoInput = z.input<typeof programDtoSchema>;
export type ProgramDto = z.output<typeof programDtoSchema>;
