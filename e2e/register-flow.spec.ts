import { expect, test, type Page } from "@playwright/test";

const MOCK_API = "http://127.0.0.1:8099/api";
const NEXT = encodeURIComponent("/tabungan/baru?paket=medium");

async function fillAccount(page: Page, email: string) {
  const fields: [string, string][] = [
    ["Nama Lengkap", "Siti Aminah"],
    ["Email", email],
    ["Nomor WhatsApp", "81234567890"],
    ["Kata Sandi", "rahasia123"],
    ["Ulangi Kata Sandi", "rahasia123"],
  ];
  await expect(async () => {
    for (const [label, value] of fields) {
      const input = page.getByLabel(label, { exact: true });
      await input.fill(value);
      await expect(input).toHaveValue(value, { timeout: 500 });
    }
  }).toPass({ timeout: 15_000 });
}

/** Gulir kotak S&K sampai akhir → progress 100%, persetujuan aktif. */
async function readTermsToEnd(page: Page) {
  const reader = page.getByRole("region", { name: /gulir untuk membaca/ });
  await reader.evaluate((el) => el.scrollTo(0, el.scrollHeight));
  await expect(page.getByRole("progressbar", { name: /S&K/ })).toHaveAttribute(
    "aria-valuenow",
    "100",
  );
}

async function agreeBoth(page: Page) {
  await readTermsToEnd(page);
  await page
    .getByLabel(/menyetujui Syarat & Ketentuan Tabungan QURMA/)
    .check({ force: true });
  await page
    .getByLabel(/dialihkan menjadi Sedekah Daging Qurban/)
    .check({ force: true });
  await page.getByRole("button", { name: "Setujui & Lanjutkan" }).click();
  await expect(page).toHaveURL(/\/register\/rekap/);
}

test.describe("Daftar 3 langkah", () => {
  test("isi data → setujui S&K → rekap order → akun & tabungan dibuat", async ({
    page,
  }) => {
    await page.goto(`/register?next=${NEXT}`);
    const steps = page.getByRole("list", { name: "Langkah pendaftaran" });
    await expect(steps.locator('[aria-current="step"]')).toContainText(
      "Isi Data",
    );

    await fillAccount(page, "siti@mail.com");

    // Default atas nama sendiri → nama mudhohi = nama pendaftar
    await expect(
      page.getByRole("radio", { name: /atas nama sendiri/ }),
    ).toBeChecked();
    await expect(page.getByText("Nama mudhohi:")).toContainText("Siti Aminah");

    // Atas nama orang lain → kolom nama mudhohi wajib
    await page.getByRole("radio", { name: /atas nama orang lain/ }).check();
    await page
      .getByRole("button", { name: "Lanjut: Baca & Setujui S&K" })
      .click();
    await expect(page.getByText("Nama mudhohi wajib diisi")).toBeVisible();
    // Pakai role textbox: label radio juga memuat teks "nama mudhohi"
    await page
      .getByRole("textbox", { name: "Nama Mudhohi" })
      .fill("Hj. Fatimah");

    await page
      .getByRole("button", { name: "Lanjut: Baca & Setujui S&K" })
      .click();
    await expect(page).toHaveURL(/\/register\/persetujuan/);

    // Kedua persetujuan tidak tercentang otomatis
    const terms = page.getByLabel(/menyetujui Syarat & Ketentuan/);
    const transfer = page.getByLabel(/dialihkan menjadi Sedekah Daging/);
    await expect(terms).not.toBeChecked();
    await expect(transfer).not.toBeChecked();

    // Belum dibaca 100% → persetujuan & tombol terkunci
    await expect(
      page.getByRole("progressbar", { name: /S&K/ }),
    ).toHaveAttribute("aria-valuenow", "0");
    await expect(terms).toBeDisabled();
    await expect(transfer).toBeDisabled();
    await expect(
      page.getByRole("button", { name: "Setujui & Lanjutkan" }),
    ).toBeDisabled();

    await readTermsToEnd(page);
    await expect(terms).toBeEnabled();

    // Tanpa persetujuan khusus → diarahkan konsultasi CS
    await terms.check({ force: true });
    await page.getByRole("button", { name: "Setujui & Lanjutkan" }).click();
    await expect(
      page.getByText("Persetujuan pengalihan saldo diperlukan"),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: /Konsultasi via WhatsApp/ }),
    ).toHaveAttribute("href", /wa\.me/);

    await transfer.check({ force: true });
    await page.getByRole("button", { name: "Setujui & Lanjutkan" }).click();
    await expect(page).toHaveURL(/\/register\/rekap/);

    // Rekap Order menampilkan nama mudhohi
    // exact: label radio "Berqurban atas nama orang lain" juga memuat teks ini
    await expect(
      page.getByText("Atas nama orang lain", { exact: true }),
    ).toBeVisible();
    await expect(page.getByText("Hj. Fatimah", { exact: true })).toBeVisible();

    // Paket mengikuti pilihan sebelum daftar
    await expect(page.getByText("Rp2.200.000").first()).toBeVisible();
    await expect(
      page.getByText("Tabungan Qurban", { exact: true }),
    ).toBeVisible();

    // Ganti paket → nominal ikut berubah
    await page.getByRole("combobox", { name: "Paket domba" }).click();
    await page.getByRole("option", { name: /Domba Premium/ }).click();
    await expect(page.getByText("Rp2.990.000").first()).toBeVisible();

    await page.getByText("3×", { exact: true }).click();
    await expect(page.getByText("Rp1.000.000", { exact: true })).toBeVisible();

    // Kembali ke langkah 1: data tetap ada
    await page.getByRole("link", { name: "Ubah data" }).click();
    await expect(page.getByLabel("Nama Lengkap")).toHaveValue("Siti Aminah");
    await page
      .getByRole("button", { name: "Lanjut: Baca & Setujui S&K" })
      .click();
    await agreeBoth(page);
    await expect(page.getByText("Rp2.990.000").first()).toBeVisible();

    await page.getByRole("button", { name: "Konfirmasi & Buat Akun" }).click();
    await expect(page).toHaveURL(/\/dashboard/);

    const res = await page.request.get(`${MOCK_API}/_test/last-registration`);
    const { data } = await res.json();
    expect(data.registration).toMatchObject({
      email: "siti@mail.com",
      sedekah_transfer_consent: true,
      terms_version: expect.any(String),
    });
    expect(data.saving.package_code).toBe("premium");
    expect(data.saving).toMatchObject({
      qurban_for: "other",
      mudhohi_name: "Hj. Fatimah",
    });

    // Dashboard menampilkan nama mudhohi
    await expect(page.getByText("a.n. Hj. Fatimah")).toBeVisible();
    expect(data.saving.tenor_months).toBeLessThanOrEqual(3);
  });

  test("email sudah terdaftar → kembali ke Isi Data dengan pesan", async ({
    page,
  }) => {
    await page.goto("/register?paket=standar");
    await fillAccount(page, "sudah@mail.com");
    await page
      .getByRole("button", { name: "Lanjut: Baca & Setujui S&K" })
      .click();
    await agreeBoth(page);
    await page.getByRole("button", { name: "Konfirmasi & Buat Akun" }).click();
    await expect(page).toHaveURL(/\/register(\?|$)/);
    await expect(page.getByText("Email sudah terdaftar")).toBeVisible();
  });

  test("buka langkah 3 langsung tanpa data → kembali ke Isi Data", async ({
    page,
  }) => {
    await page.goto("/register/rekap");
    await expect(page).toHaveURL(/\/register$/);
  });
});
