import { expect, test } from "@playwright/test";
import { fillLogin, gotoLogin, login, openMenu, PROOF_FILE } from "./helpers";

const NETWORK_ERROR = "Terjadi kendala jaringan";

test.describe("Area penabung", () => {
  test("login → Ringkasan → Jadwal → Paket → Keluar", async ({
    page,
    isMobile,
  }) => {
    await login(page);
    await expect(
      page.getByRole("heading", { name: "Assalamualaikum, Budi!" }),
    ).toBeVisible();
    await expect(page.getByText("2 dari 6 tahap selesai")).toBeVisible();

    // Jadwal setoran
    let menu = await openMenu(page, isMobile);
    await menu.getByRole("link", { name: /Jadwal setoran/ }).click();
    await expect(page).toHaveURL("/tabungan/jadwal");
    await expect(
      page.getByRole("heading", { name: "Jadwal Setoran", level: 1 }),
    ).toBeVisible();
    // Tabel (desktop) dan daftar kartu (ponsel) sama-sama ada di DOM
    await expect(
      page.getByText("Bulan ke-7").filter({ visible: true }),
    ).toBeVisible();
    await expect(
      page.getByText("5 November 2026").filter({ visible: true }),
    ).toBeVisible();

    // Paket qurban
    menu = await openMenu(page, isMobile);
    await expect(
      menu.getByRole("link", { name: /Jadwal setoran/ }),
    ).toHaveAttribute("aria-current", "page");
    await menu.getByRole("link", { name: "Paket qurban" }).click();
    await expect(page).toHaveURL("/tabungan/paket");
    await expect(
      page.getByRole("heading", { name: "Paket Qurban", level: 1 }),
    ).toBeVisible();
    await expect(page.getByText("Naik ke Domba Medium?")).toBeVisible();

    // Keluar (dengan konfirmasi)
    menu = await openMenu(page, isMobile);
    if (isMobile) {
      await menu.getByRole("button", { name: "Keluar" }).click();
    } else {
      await menu.getByRole("button", { name: /Menu akun/ }).click();
      await menu.getByRole("button", { name: "Keluar" }).click();
    }
    const confirm = page.getByRole("dialog", { name: "Keluar dari akun?" });
    await expect(confirm).toBeVisible();
    await confirm.getByRole("button", { name: "Ya, Keluar" }).click();
    await expect(page).toHaveURL(/\/login/);
    // redirect() dari loginAction bukan kegagalan: halaman login yang
    // dipulihkan setelah keluar tidak boleh menyimpan pesan galat lama
    await expect(
      page.getByText(NETWORK_ERROR).filter({ visible: true }),
    ).toHaveCount(0);

    // Sesi benar-benar berakhir
    await page.goto("/dashboard");
    await expect(page).toHaveURL(/\/login\?next=%2Fdashboard/);
  });

  test("Tambah Setoran: CTA di bawah salam → unggah bukti → status Menunggu Verifikasi", async ({
    page,
  }) => {
    await login(page);

    // Kartu CTA utama tepat di bawah salam
    const ctaCard = page.getByRole("region", {
      name: "Siap melanjutkan tabungan qurbanmu?",
    });
    await expect(ctaCard).toBeVisible();

    // Riwayat: status yang dipahami peserta, termasuk Perlu Klarifikasi
    const history = page.getByRole("region", { name: "Riwayat Pembayaran" });
    await expect(
      history.getByText("Perlu Klarifikasi", { exact: true }),
    ).toBeVisible();
    await expect(
      history.getByText("Terverifikasi", { exact: true }),
    ).toBeVisible();
    await expect(
      history.getByText("Nominal di bukti berbeda dengan yang diisi."),
    ).toBeVisible();
    // Pengajuan menunggu tidak ikut saldo
    await expect(
      page.getByText(/menunggu verifikasi Finance, belum dihitung di saldo/),
    ).toBeVisible();

    // Riwayat Pembayaran (pengajuan) ↔ Riwayat Setoran (dana masuk saldo)
    await history.getByRole("link", { name: "Riwayat Setoran" }).click();
    await expect(page).toHaveURL("/tabungan/jadwal#riwayat-setoran");
    const deposits = page.getByRole("region", { name: "Riwayat Setoran" });
    await expect(deposits.getByText("TRX-20261105-0001")).toBeVisible();
    await deposits.getByRole("link", { name: "Riwayat Pembayaran" }).click();
    await expect(page).toHaveURL("/dashboard#riwayat-pembayaran");

    // Pengajuan yang diminta klarifikasi: ada jalan untuk memperbaruinya
    await expect(
      history.getByRole("link", { name: "Perbarui Setoran" }),
    ).toBeVisible();

    await ctaCard.getByRole("link", { name: "Tambah Setoran" }).click();
    await expect(page).toHaveURL("/tabungan/setor");
    await expect(
      page.getByRole("heading", { name: "Tambah Setoran", level: 1 }),
    ).toBeVisible();
    await expect(
      page
        .getByText("Memperbarui pengajuan TRX-20261205-0002")
        .filter({ visible: true }),
    ).toBeVisible();

    await page.getByLabel("Nominal Setoran").fill("300000");
    await page.locator('input[type="file"]').setInputFiles(PROOF_FILE);

    await page
      .context()
      .route(/wa\.me/, (route) =>
        route.fulfill({ status: 200, body: "WhatsApp" }),
      );
    const popupPromise = page.waitForEvent("popup");
    await page
      .getByRole("button", { name: "Buka WhatsApp Teh Ayu & Konfirmasi" })
      .click();
    const popup = await popupPromise;
    await popup.waitForURL(/wa\.me/);
    expect(decodeURIComponent(popup.url())).toContain("menambah setoran");
    await popup.close();

    // Kembali ke Ringkasan: pengajuan baru berstatus Menunggu Verifikasi
    await expect(page).toHaveURL(/\/dashboard\?setoran=TRX-/);
    await expect(
      page.getByText("Pengajuan setoran tersimpan").filter({ visible: true }),
    ).toBeVisible();
    await expect(
      history.getByText("Menunggu Verifikasi", { exact: true }).first(),
    ).toBeVisible();

    const data = await (
      await page.request.get(
        "http://127.0.0.1:8099/api/_test/last-registration",
      )
    ).json();
    expect(data.data.payment_submission).toEqual({
      method: "bsi",
      amount: "300000",
      has_proof: true,
    });

    // Selama masih ada Tambah Setoran pending, pengajuan baru ditahan
    const pendingCard = page.getByRole("region", {
      name: "Setoran Anda sedang diverifikasi",
    });
    await expect(pendingCard).toBeVisible();
    await expect(
      pendingCard.getByRole("link", { name: "Lihat Status Pengajuan" }),
    ).toBeVisible();
    await page.goto("/tabungan/setor");
    await expect(
      page.getByRole("heading", {
        name: "Setoran sebelumnya masih diverifikasi",
      }),
    ).toBeVisible();
    await expect(page.getByLabel("Nominal Setoran")).toHaveCount(0);

    // Finance menolak → alasan tampil + bisa kirim ulang
    await page.request.post(
      "http://127.0.0.1:8099/api/_test/review-submission",
      { data: { status: "rejected", note: "Bukti transfer buram." } },
    );
    await page.goto("/dashboard");
    await expect(
      history.getByText("Bukti transfer buram.").filter({ visible: true }),
    ).toBeVisible();
    await history.getByRole("link", { name: "Kirim Ulang Setoran" }).click();
    await expect(page).toHaveURL("/tabungan/setor");
    await expect(
      page
        .getByText("Setoran sebelumnya tidak diterima")
        .filter({ visible: true }),
    ).toBeVisible();
    await expect(page.getByLabel("Nominal Setoran")).toBeVisible();

    await page.request.post(
      "http://127.0.0.1:8099/api/_test/reset-submissions",
    );
  });

  test("nama mudhohi bisa diubah sendiri sebelum dikonfirmasi CS", async ({
    page,
  }) => {
    await login(page);
    // Buka halaman Paket lalu kembali: kartu Paket Saya ada di kedua halaman
    // dan Next menyimpan halaman sebelumnya tersembunyi di DOM
    await page
      .getByRole("link", { name: "Lihat paket lain" })
      .filter({ visible: true })
      .click();
    await expect(page).toHaveURL("/tabungan/paket");
    await page.goBack();
    await expect(page).toHaveURL("/dashboard");

    const card = page
      .getByRole("region", { name: "Paket Saya" })
      .filter({ visible: true });
    await card.getByRole("button", { name: "Ubah nama" }).click();

    const dialog = page.getByRole("dialog", { name: "Ubah nama mudhohi" });
    // Pilihan radio yang diklik benar-benar terisi (tidak dikosongkan salinan tersembunyi)
    const self = dialog.getByRole("radio", { name: /atas nama sendiri/ });
    await self.check();
    await expect(self).toBeChecked();
    await dialog.getByRole("radio", { name: /atas nama orang lain/ }).check();
    await expect(
      dialog.getByRole("radio", { name: /atas nama orang lain/ }),
    ).toBeChecked();
    await dialog.getByRole("textbox", { name: "Nama Mudhohi" }).fill("");
    await dialog.getByRole("button", { name: "Simpan Nama" }).click();
    await expect(dialog.getByText("Nama mudhohi wajib diisi")).toBeVisible();

    await dialog
      .getByRole("textbox", { name: "Nama Mudhohi" })
      .fill("Hj. Khadijah");
    await dialog.getByRole("button", { name: "Simpan Nama" }).click();
    await expect(dialog).toBeHidden();
    await expect(
      card.getByText("Hj. Khadijah", { exact: true }).first(),
    ).toBeVisible();

    await page.request.post(
      "http://127.0.0.1:8099/api/_test/reset-submissions",
    );
  });

  test("halaman member tanpa sesi diarahkan ke login lalu kembali", async ({
    page,
  }) => {
    await page.goto("/tabungan/jadwal");
    await expect(page).toHaveURL(/\/login\?next=%2Ftabungan%2Fjadwal/);
    await login(page, "/tabungan/jadwal");
  });

  test("terlalu banyak percobaan (429) → tombol Masuk dikunci sementara", async ({
    page,
  }) => {
    await gotoLogin(page);
    const email = page.getByLabel("Email", { exact: true });
    const sandi = page.getByLabel("Kata Sandi", { exact: true });
    await expect(async () => {
      await email.fill("batas@mail.com");
      await sandi.fill("rahasia123");
      await expect(email).toHaveValue("batas@mail.com", { timeout: 500 });
    }).toPass({ timeout: 15_000 });
    await page.getByRole("button", { name: "Masuk", exact: true }).click();

    await expect(
      page.getByText("Terlalu banyak percobaan masuk"),
    ).toBeVisible();
    const locked = page.getByRole("button", {
      name: /Coba lagi dalam \d+ detik/,
    });
    await expect(locked).toBeVisible();
    await expect(locked).toBeDisabled();
  });

  test("login gagal menampilkan pesan dari backend", async ({ page }) => {
    await gotoLogin(page);
    await fillLogin(page, "salah-sandi");
    await page.getByRole("button", { name: "Masuk", exact: true }).click();
    await expect(page.getByText("Email atau kata sandi salah.")).toBeVisible();
    await expect(page).toHaveURL(/\/login/);
  });
});

test.describe("Banner upgrade", () => {
  test.skip(({ isMobile }) => isMobile, "Banner sidebar diuji di desktop");

  test("ditutup bertahan saat reload, muncul lagi setelah login ulang", async ({
    page,
  }) => {
    await login(page);
    const sidebar = page.getByRole("complementary", { name: "Sidebar" });
    const banner = sidebar.getByRole("region", {
      name: "Penawaran naik paket",
    });

    await expect(banner).toBeVisible();
    await expect(banner).toContainText("Naik ke Domba Medium");
    // Tunggu server action selesai menyimpan cookie sebelum reload
    await Promise.all([
      page.waitForResponse(
        (response) => response.request().method() === "POST",
      ),
      sidebar.getByRole("button", { name: "Tutup penawaran" }).click(),
    ]);
    await expect(banner).toBeHidden();

    await page.reload();
    await expect(
      page.getByRole("heading", { name: "Assalamualaikum, Budi!" }),
    ).toBeVisible();
    await expect(banner).toBeHidden();

    // Login ulang → token baru → banner tampil lagi
    await sidebar.getByRole("button", { name: /Menu akun/ }).click();
    await sidebar.getByRole("button", { name: "Keluar" }).click();
    await page
      .getByRole("dialog", { name: "Keluar dari akun?" })
      .getByRole("button", { name: "Ya, Keluar" })
      .click();
    await expect(page).toHaveURL(/\/login/);

    await login(page);
    await expect(banner).toBeVisible();
  });

  test("sidebar diciutkan tetap diingat setelah reload", async ({ page }) => {
    await login(page);
    await page.getByRole("button", { name: "Ciutkan sidebar" }).click();
    await page.reload();
    await expect(
      page.getByRole("button", { name: "Buka sidebar", exact: true }),
    ).toBeVisible();
  });
});
