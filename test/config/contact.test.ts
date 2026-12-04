import { describe, expect, it } from "vitest";
import {
  CS_CONTACT,
  toMemberMessageDetails,
  WHATSAPP_MESSAGES,
} from "@/config/contact";

const user = { name: "Budi Santoso", email: "budi@mail.com" };

describe("toMemberMessageDetails", () => {
  it("tanpa tabungan → hanya nama & email", () => {
    expect(toMemberMessageDetails(user, null)).toEqual(user);
    expect(toMemberMessageDetails(user)).toEqual(user);
  });

  it("dengan tabungan → ID peserta & nama paket ikut, field lain diabaikan", () => {
    const authUser = { ...user, phone: "081234567890" };
    const saving = {
      id: 7,
      code: "QURMA27-0007",
      packageName: "Domba Medium",
      targetAmount: 2_200_000,
    };
    expect(toMemberMessageDetails(authUser, saving)).toEqual({
      ...user,
      saving: { participantId: "QURMA27-0007", packageName: "Domba Medium" },
    });
  });

  it("tanpa kode dari backend → ID peserta memakai nomor tabungan", () => {
    expect(
      toMemberMessageDetails(user, { id: 7, packageName: "Domba Medium" })
        .saving?.participantId,
    ).toBe("#0007");
  });

  it("pesan WhatsApp menyebut ID peserta & paket", () => {
    const text = WHATSAPP_MESSAGES.memberQuestion(
      toMemberMessageDetails(user, {
        id: 7,
        code: "QURMA27-0007",
        packageName: "Domba Medium",
      }),
    );
    expect(text).toContain("ID peserta: QURMA27-0007");
    expect(text).toContain("Paket: Domba Medium");
  });
});

describe("template pesan WhatsApp personal (arahan Direktur)", () => {
  const member = toMemberMessageDetails(user, {
    id: 7,
    packageName: "Domba Medium",
  });
  const upgrade = {
    fromPackage: "Domba Standar",
    toPackage: "Domba Medium",
    additionalAmount: "Rp600.000",
  };
  const all = [
    WHATSAPP_MESSAGES.general,
    WHATSAPP_MESSAGES.consultation,
    WHATSAPP_MESSAGES.forgotPassword,
    WHATSAPP_MESSAGES.depositConfirmation(member),
    WHATSAPP_MESSAGES.profileChange(member),
    WHATSAPP_MESSAGES.memberQuestion(member),
    WHATSAPP_MESSAGES.upgradeRequest(member, upgrade),
    WHATSAPP_MESSAGES.fullPayment({
      packageName: "Domba Premium",
      weight: "30–35 kg",
      price: "Rp2.990.000",
    }),
    WHATSAPP_MESSAGES.savingPlan({
      packageName: "Domba Standar",
      target: "Rp1.600.000",
    }),
  ];

  it("semua pesan menyapa CS dengan nama, tidak lagi 'CS QURMA'", () => {
    expect(CS_CONTACT.salutation).toBe("Teh Ayu");
    for (const text of all) {
      expect(text.startsWith("Assalamu'alaikum Teh Ayu, ")).toBe(true);
      expect(text).not.toContain("CS QURMA");
    }
  });

  it("pesan konsultasi sesuai contoh Direktur", () => {
    expect(WHATSAPP_MESSAGES.consultation).toBe(
      "Assalamu'alaikum Teh Ayu, saya ingin menunaikan qurban melalui QURMA 2027. Boleh minta informasi paket dan cara pendaftarannya?",
    );
  });

  it("simulasi 1 kali setoran ditulis wajar", () => {
    const text = WHATSAPP_MESSAGES.savingPlan({
      packageName: "Domba Standar",
      target: "Rp1.600.000",
      depositCount: 1,
      depositAmount: "Rp1.600.000",
      lastAmount: "Rp1.600.000",
    });
    expect(text).toContain("Rencana setoran: 1 kali setoran Rp1.600.000");
  });

  it("pindah paket tidak memakai kata 'upgrade'", () => {
    const text = WHATSAPP_MESSAGES.upgradeRequest(member, upgrade);
    expect(text).toContain("pindah ke paket yang lebih tinggi");
    expect(text).toContain("Paket tujuan: Domba Medium (tambahan Rp600.000)");
    expect(text).not.toMatch(/upgrade/i);
  });
});
