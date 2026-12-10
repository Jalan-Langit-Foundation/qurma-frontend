import { describe, expect, it } from "vitest";
import { CS_CONTACT } from "@/config/contact";
import { toMemberMessageDetails } from "@/lib/whatsapp/member-details";
import { WHATSAPP_MESSAGES } from "@/lib/whatsapp/messages";

const user = { name: "Budi Santoso", email: "budi@mail.com" };

describe("toMemberMessageDetails", () => {
  it("tanpa tabungan → hanya nama, email, & ID Peserta", () => {
    const expected = { ...user, participantCode: null };
    expect(toMemberMessageDetails(user, null)).toEqual(expected);
    expect(toMemberMessageDetails(user)).toEqual(expected);
  });

  it("ID Peserta ikut sebagai referensi CS di pesan WhatsApp", () => {
    const text = WHATSAPP_MESSAGES.memberQuestion(
      toMemberMessageDetails({ ...user, participantCode: "QRM-27-000123" }),
    );
    expect(text).toContain("ID Peserta: QRM-27-000123");
  });

  it("konfirmasi setoran awal memuat ID Peserta & ID Transaksi terpisah", () => {
    const text = WHATSAPP_MESSAGES.depositSubmissionConfirmation({
      kind: "initial",
      name: "Budi Santoso",
      participantCode: "QRM-27-000123",
      submissionCode: "TRX-20261208-0001",
      packageName: "Domba Medium",
      mudhohiName: "Siti Aminah",
      methodLabel: "Transfer BSI",
      amount: "Rp500.000",
    });
    expect(text).toContain(`Assalamu'alaikum ${CS_CONTACT.salutation},`);
    expect(text).toContain("ID Peserta: QRM-27-000123");
    expect(text).toContain("ID Transaksi: TRX-20261208-0001");
    expect(text).toContain("Metode: Transfer BSI");
    expect(text).toContain("Nominal: Rp500.000");
    expect(text).toContain("setoran awal");
  });

  it("Tambah Setoran memakai kalimat pembuka berbeda", () => {
    const text = WHATSAPP_MESSAGES.depositSubmissionConfirmation({
      kind: "topup",
      name: "Budi Santoso",
      participantCode: "QRM-27-000123",
      submissionCode: "TRX-20261209-0003",
      packageName: "Domba Medium",
      mudhohiName: null,
      methodLabel: "QRIS JLF",
      amount: "Rp300.000",
    });
    expect(text).toContain("menambah setoran");
    expect(text).toContain("ID Transaksi: TRX-20261209-0003");
    expect(text).not.toContain("Atas nama (mudhohi)");
  });

  it("dengan tabungan → id & nama paket ikut, field lain diabaikan", () => {
    const authUser = { ...user, phone: "081234567890" };
    const saving = {
      id: 7,
      packageName: "Domba Medium",
      targetAmount: 2_200_000,
    };
    expect(toMemberMessageDetails(authUser, saving)).toEqual({
      ...user,
      participantCode: null,
      saving: { id: 7, packageName: "Domba Medium", mudhohiName: null },
    });
  });

  it("pesan WhatsApp menyebut nama mudhohi bila ada", () => {
    const text = WHATSAPP_MESSAGES.depositConfirmation(
      toMemberMessageDetails(user, {
        id: 7,
        packageName: "Domba Medium",
        mudhohiName: "Siti Aminah",
      }),
    );
    expect(text).toContain("Atas nama (mudhohi): Siti Aminah");
  });

  it("pesan WhatsApp menyebut paket & ID tabungan", () => {
    const text = WHATSAPP_MESSAGES.memberQuestion(
      toMemberMessageDetails(user, { id: 7, packageName: "Domba Medium" }),
    );
    expect(text).toContain("Paket: Domba Medium (ID tabungan #7)");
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
