import { expect, test, type Page } from "@playwright/test";
import { PROOF_FILE } from "./helpers";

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
    const steps = page.getByRole("navigation", { name: "Langkah pendaftaran" });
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
    // Tiga kartu paket terlihat sekaligus (tanpa dropdown)
    const packageCards = page.getByRole("radiogroup", { name: "Paket domba" });
    await expect(packageCards.getByRole("radio")).toHaveCount(3);
    // Klik kartunya seperti pengguna. check({ force }) pada input sr-only
    // mengeklik pojok kartu yang terpotong rounded → tidak mengenai kartu.
    await packageCards.getByText("Domba Premium", { exact: true }).click();
    await expect(
      packageCards.getByRole("radio", { name: /Domba Premium/ }),
    ).toBeChecked();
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

    // Langkah 4: Setoran Awal (akun dibuat, belum aktif)
    await expect(page).toHaveURL(/\/pendaftaran\/setoran-awal/);
    await expect(
      page
        .getByRole("navigation", { name: "Langkah pendaftaran" })
        .locator('[aria-current="step"]'),
    ).toContainText("Setoran");
    await expect(page.getByText("QRM-27-000124")).toBeVisible();

    // Dua kartu metode; detail mengikuti pilihan
    await expect(page.getByText("2422420005")).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Salin Rekening" }),
    ).toBeVisible();
    await page.getByText("QRIS JLF", { exact: true }).first().click();
    await expect(page.getByRole("radio", { name: /QRIS JLF/ })).toBeChecked();
    await expect(page.getByRole("link", { name: "Simpan QRIS" })).toBeVisible();
    await expect(page.getByText("2422420005")).toBeHidden();

    // Tanpa nominal & bukti → pesan wajib
    const submit = page.getByRole("button", {
      name: "Buka WhatsApp Teh Ayu & Konfirmasi",
    });
    await submit.click();
    await expect(page.getByText("Isi nominal setoran.")).toBeVisible();
    await expect(page.getByText("Unggah bukti transaksi.")).toBeVisible();

    await page.getByLabel("Nominal Setoran Awal").fill("500000");
    await expect(page.getByLabel("Nominal Setoran Awal")).toHaveValue(
      "500.000",
    );
    await page.locator('input[type="file"]').setInputFiles(PROOF_FILE);
    // exact: tombol hapus punya teks sr-only "Hapus bukti bukti.png"
    await expect(page.getByText("bukti.png", { exact: true })).toBeVisible();

    // WhatsApp dibuka di tab baru SETELAH pengajuan tersimpan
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

    // Halaman Menunggu Verifikasi
    await expect(page).toHaveURL(/\/pendaftaran\/status/);
    await expect(
      page.getByRole("heading", { name: "Menunggu Verifikasi" }),
    ).toBeVisible();
    // filter visible: halaman langkah sebelumnya tetap ada di DOM
    // (tersembunyi) karena Next.js menyimpan riwayat rute
    await expect(
      page.getByText("TRX-20261208-0001").filter({ visible: true }).first(),
    ).toBeVisible();
    await expect(
      page.getByText("Hj. Fatimah", { exact: true }).filter({ visible: true }),
    ).toBeVisible();

    // Akun belum aktif → dashboard dialihkan ke halaman status
    await page.goto("/dashboard");
    await expect(page).toHaveURL(/\/pendaftaran\/status/);

    // Menunggu verifikasi → bukti boleh diganti, ID Transaksi tetap
    await page
      .getByRole("link", { name: "Ganti Bukti / Perbarui Pengajuan" })
      .filter({ visible: true })
      .click();
    await expect(page).toHaveURL(/\/pendaftaran\/setoran-awal/);
    await expect(
      page.getByRole("heading", { name: "Perbarui setoran awal" }),
    ).toBeVisible();
    await expect(
      page.getByText(/menggantikan pengajuan TRX-20261208-0001/),
    ).toBeVisible();
    await page.getByText("QRIS JLF", { exact: true }).first().click();
    await page.getByLabel("Nominal Setoran Awal").fill("600000");
    await page.locator('input[type="file"]').setInputFiles(PROOF_FILE);
    const replacePopup = page.waitForEvent("popup");
    await page
      .getByRole("button", { name: "Buka WhatsApp Teh Ayu & Konfirmasi" })
      .filter({ visible: true })
      .click();
    await (await replacePopup).close();
    await expect(page).toHaveURL(/\/pendaftaran\/status/);
    await expect(
      page.getByText("Rp600.000").filter({ visible: true }).first(),
    ).toBeVisible();

    const res = await page.request.get(`${MOCK_API}/_test/last-registration`);
    const { data } = await res.json();
    expect(data.registration).toMatchObject({
      email: "siti@mail.com",
      terms_accepted: true,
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
      amount: "600000",
      has_proof: true,
    });

    // Akun belum aktif tetap bisa keluar untuk masuk dengan akun lain
    await expect(
      page
        .getByText("budi@mail.com", { exact: true })
        .filter({ visible: true }),
    ).toBeVisible();
    await page
      .getByRole("button", { name: "Keluar / ganti akun" })
      .filter({ visible: true })
      .click();
    await page.getByRole("button", { name: "Ya, Keluar" }).click();
    await expect(page).toHaveURL(/\/login/);
  });

  test("akun jadi tapi tabungan gagal tersimpan → pilih paket lagi sendiri", async ({
    page,
  }) => {
    await page.goto("/register?paket=standar");
    await fillAccount(page, "tanpa-tabungan@mail.com");
    await page
      .getByRole("button", { name: "Lanjut: Baca & Setujui S&K" })
      .click();
    await agreeBoth(page);
    await page.getByRole("button", { name: "Konfirmasi & Buat Akun" }).click();

    await expect(page).toHaveURL(/\/pendaftaran\/setoran-awal/);
    await expect(
      page.getByText("Pilihan paket belum tersimpan").filter({ visible: true }),
    ).toBeVisible();
    await expect(page.getByLabel("Nominal Setoran Awal")).toHaveCount(0);

    await page
      .getByRole("button", { name: "Buat Tabungan" })
      .filter({ visible: true })
      .click();

    // Tabungan tersimpan → langsung lanjut setoran awal (akun belum aktif)
    await expect(page).toHaveURL(/\/pendaftaran\/setoran-awal/);
    await expect(page.getByLabel("Nominal Setoran Awal")).toBeVisible();
  });

  test("salah ketik domain email → disarankan & bisa diperbaiki sekali klik", async ({
    page,
  }) => {
    await page.goto("/register?paket=standar");
    const email = page.getByLabel("Email", { exact: true });
    const suggestion = page.getByText(/Maksud Anda/).filter({ visible: true });
    // Ulangi isian sampai form selesai hydrate (sama seperti fillAccount)
    await expect(async () => {
      await email.fill("");
      await email.fill("siti@gmial.com");
      await expect(suggestion).toContainText("siti@gmail.com", {
        timeout: 1_000,
      });
    }).toPass({ timeout: 15_000 });
    await page.getByRole("button", { name: "Ya, perbaiki" }).click();
    await expect(email).toHaveValue("siti@gmail.com");
    await expect(suggestion).toHaveCount(0);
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

  test("nama panjang tanpa spasi tidak menjebol layout dan ditolak", async ({
    page,
  }) => {
    await page.goto("/register?paket=standar");
    const longName = "a".repeat(100);
    const nameInput = page.getByLabel("Nama Lengkap", { exact: true });
    await expect(async () => {
      await nameInput.fill(longName);
      await expect(nameInput).toHaveValue(longName, { timeout: 500 });
    }).toPass({ timeout: 15_000 });

    // Preview "Nama mudhohi" dipatahkan, halaman tidak bisa digeser ke samping
    await expect(page.getByText(longName).last()).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);

    await page
      .getByRole("button", { name: "Lanjut: Baca & Setujui S&K" })
      .click();
    await expect(page.getByText(/Setiap kata maksimal 30 huruf/)).toBeVisible();
    await expect(page).toHaveURL(/\/register\?/);
  });

  test("buka langkah 3 langsung tanpa data → kembali ke Isi Data", async ({
    page,
  }) => {
    await page.goto("/register/rekap");
    await expect(page).toHaveURL(/\/register$/);
  });
});
