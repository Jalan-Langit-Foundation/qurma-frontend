import { expect, test } from "@playwright/test";
import { fillLogin } from "./helpers";

// e2e menyalakan NEXT_PUBLIC_FEATURE_PASSWORD_RESET (lihat playwright.config.ts)
test.describe("Lupa kata sandi", () => {
  test("masuk → lupa kata sandi → tautan terkirim", async ({ page }) => {
    await page.goto("/login");
    await page.getByRole("link", { name: "Lupa kata sandi?" }).click();
    await expect(page).toHaveURL("/lupa-kata-sandi");

    // Validasi di klien
    await page.getByRole("button", { name: "Kirim Tautan" }).click();
    await expect(page.getByText("Email wajib diisi")).toBeVisible();

    // Halaman masuk sebelumnya masih ada di DOM (tersembunyi)
    await page
      .getByLabel("Email", { exact: true })
      .filter({ visible: true })
      .fill("budi@mail.com");
    await page.getByRole("button", { name: "Kirim Tautan" }).click();
    await expect(page.getByText("Periksa email Anda")).toBeVisible();
    await expect(
      page.getByRole("button", { name: "kirim ulang" }),
    ).toBeVisible();
  });

  test("tautan email → kata sandi baru → kembali masuk", async ({ page }) => {
    await page.goto(
      "/reset-password?token=reset-token-e2e&email=budi%40mail.com",
    );
    await expect(
      page.getByRole("heading", { name: "Buat kata sandi baru" }),
    ).toBeVisible();

    const baru = page.getByLabel("Kata Sandi Baru", { exact: true });
    const ulang = page.getByLabel("Ulangi Kata Sandi Baru", { exact: true });
    await baru.fill("rahasia123");
    await ulang.fill("beda12345");
    await page.getByRole("button", { name: "Simpan Kata Sandi" }).click();
    await expect(
      page.getByText("Konfirmasi kata sandi tidak cocok"),
    ).toBeVisible();

    await ulang.fill("rahasia123");
    await page.getByRole("button", { name: "Simpan Kata Sandi" }).click();
    await expect(page).toHaveURL("/login?reset=1");
    await expect(
      page
        .getByText(
          "Kata sandi baru tersimpan. Silakan masuk dengan kata sandi baru.",
        )
        .filter({ visible: true }),
    ).toBeVisible();

    await fillLogin(page);
    await page.getByRole("button", { name: "Masuk", exact: true }).click();
    await expect(page).toHaveURL("/dashboard");
  });

  test("tautan kedaluwarsa atau tidak lengkap → minta tautan baru", async ({
    page,
  }) => {
    await page.goto("/reset-password?token=salah&email=budi%40mail.com");
    await page
      .getByLabel("Kata Sandi Baru", { exact: true })
      .fill("rahasia123");
    await page
      .getByLabel("Ulangi Kata Sandi Baru", { exact: true })
      .fill("rahasia123");
    await page.getByRole("button", { name: "Simpan Kata Sandi" }).click();
    await expect(
      page.getByRole("heading", { name: "Tautan tidak berlaku" }),
    ).toBeVisible();

    await page.goto("/reset-password");
    await page.getByRole("link", { name: "Minta Tautan Baru" }).click();
    await expect(page).toHaveURL("/lupa-kata-sandi");
  });
});
