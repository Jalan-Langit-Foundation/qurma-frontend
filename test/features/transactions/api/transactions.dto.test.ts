import { describe, expect, it } from "vitest";
import { transactionListDtoSchema } from "@/features/transactions/api/transactions.dto";
import { paginationMetaDtoSchema } from "@/lib/api/pagination";

const list = {
  total_amount: "920000",
  transactions: [
    {
      id: 7,
      saving_id: 1,
      package: { code: "standar", name: "Domba Standar" },
      amount: "230000",
      paid_at: "2027-01-05",
      note: null,
    },
  ],
};

describe("transactions DTO", () => {
  it("angka string dari Laravel diubah menjadi number", () => {
    const parsed = transactionListDtoSchema.parse(list);
    expect(parsed.total_amount).toBe(920_000);
    expect(parsed.transactions[0]?.amount).toBe(230_000);
  });

  it("tanggal setor di luar format YYYY-MM-DD ditolak", () => {
    const [first] = list.transactions;
    expect(
      transactionListDtoSchema.safeParse({
        ...list,
        transactions: [{ ...first, paid_at: "5 Jan 2027" }],
      }).success,
    ).toBe(false);
  });

  it("meta pagination wajib lengkap", () => {
    expect(
      paginationMetaDtoSchema.safeParse({
        current_page: 1,
        per_page: 15,
        total: 1,
        last_page: 1,
      }).success,
    ).toBe(true);
    expect(paginationMetaDtoSchema.safeParse({ current_page: 1 }).success).toBe(
      false,
    );
  });
});
