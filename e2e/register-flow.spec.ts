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
    const steps = page.getByRole("navigation", { name: "Langkah pendaftaran" });
    await expect(steps.locator('[aria-current="step"]')).toContainText(
      "Isi Data",
    );

    await fillAccount(page, "siti@mail.com");

    await expect(
      page.getByRole("radio", { name: /atas nama sendiri/ }),
    ).toBeChecked();
    await expect(page.getByText("Nama mudhohi:")).toContainText("Siti Aminah");

    await page.getByRole("radio", { name: /atas nama orang lain/ }).check();
    await page
      .getByRole("button", { name: "Lanjut: Baca & Setujui S&K" })
      .click();
    await expect(page.getByText("Nama mudhohi wajib diisi")).toBeVisible();

    await page
      .getByRole("textbox", { name: "Nama Mudhohi" })
      .fill("Hj. Fatimah");

    await page
      .getByRole("button", { name: "Lanjut: Baca & Setujui S&K" })
      .click();
    await expect(page).toHaveURL(/\/register\/persetujuan/);

    const terms = page.getByLabel(/menyetujui Syarat & Ketentuan/);
    const transfer = page.getByLabel(/dialihkan menjadi Sedekah Daging/);
    await expect(terms).not.toBeChecked();
    await expect(transfer).not.toBeChecked();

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

    await expect(
      page.getByText("Atas nama orang lain", { exact: true }),
    ).toBeVisible();
    await expect(page.getByText("Hj. Fatimah", { exact: true })).toBeVisible();

    await expect(page.getByText("Rp2.200.000").first()).toBeVisible();
    await expect(
      page.getByText("Tabungan Qurban", { exact: true }),
    ).toBeVisible();

    const packageCards = page.getByRole("radiogroup", { name: "Paket domba" });
    await expect(packageCards.getByRole("radio")).toHaveCount(3);

    await packageCards.getByText("Domba Premium", { exact: true }).click();
    await expect(
      packageCards.getByRole("radio", { name: /Domba Premium/ }),
    ).toBeChecked();
    await expect(page.getByText("Rp2.990.000").first()).toBeVisible();

    await page.getByText("3×", { exact: true }).click();
    await expect(page.getByText("Rp1.000.000", { exact: true })).toBeVisible();

    await page.getByRole("link", { name: "Ubah data" }).click();
    await expect(page.getByLabel("Nama Lengkap")).toHaveValue("Siti Aminah");
    await page
      .getByRole("button", { name: "Lanjut: Baca & Setujui S&K" })
      .click();
    await agreeBoth(page);
    await expect(page.getByText("Rp2.990.000").first()).toBeVisible();

    await page.getByRole("button", { name: "Konfirmasi & Buat Akun" }).click();

    await expect(page).toHaveURL(/\/pendaftaran\/setoran-awal/);
    await expect(
      page
        .getByRole("navigation", { name: "Langkah pendaftaran" })
        .locator('[aria-current="step"]'),
    ).toContainText("Setoran");
    await expect(page.getByText("QRM-27-000124")).toBeVisible();

    await expect(page.getByText("2422420005")).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Salin Rekening" }),
    ).toBeVisible();
    await page.getByText("QRIS JLF", { exact: true }).first().click();
    await expect(page.getByRole("radio", { name: /QRIS JLF/ })).toBeChecked();
    await expect(page.getByRole("link", { name: "Simpan QRIS" })).toBeVisible();
    await expect(page.getByText("2422420005")).toBeHidden();

    const submit = page.getByRole("button", {
      name: "Buka WhatsApp Teh Ayu & Konfirmasi",
    });
    await submit.click();
    await expect(page.getByText("Isi nominal setoran awal.")).toBeVisible();
    await expect(page.getByText("Unggah bukti transaksi.")).toBeVisible();

    await page.getByLabel("Nominal Setoran Awal").fill("500000");
    await expect(page.getByLabel("Nominal Setoran Awal")).toHaveValue(
      "500.000",
    );
    await page.locator('input[type="file"]').setInputFiles({
      name: "bukti.png",
      mimeType: "image/png",
      buffer: Buffer.from("bukti-transfer"),
    });

    await expect(page.getByText("bukti.png", { exact: true })).toBeVisible();

    await page
      .context()
      .route(/wa\.me/, (route) =>
        route.fulfill({ status: 200, body: "WhatsApp" }),
      );
    const popupPromise = page.waitForEvent("popup");
    await submit.click();
    const popup = await popupPromise;
    await popup.waitForURL(/wa\.me/);
    expect(decodeURIComponent(popup.url())).toContain(
      "ID Transaksi: TRX-20261208-0001",
    );
    await popup.close();

    await expect(page).toHaveURL(/\/pendaftaran\/status/);
    await expect(
      page.getByRole("heading", { name: "Menunggu Verifikasi" }),
    ).toBeVisible();

    await expect(
      page.getByText("TRX-20261208-0001").filter({ visible: true }).first(),
    ).toBeVisible();
    await expect(
      page.getByText("Hj. Fatimah", { exact: true }).filter({ visible: true }),
    ).toBeVisible();

    await page.goto("/dashboard");
    await expect(page).toHaveURL(/\/pendaftaran\/status/);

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

    expect(data.saving.tenor_months).toBeLessThanOrEqual(3);
    expect(data.initial_deposit).toEqual({
      saving_id: "1",
      method: "qris",
      amount: "500000",
      has_proof: true,
    });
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
