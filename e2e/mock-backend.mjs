import http from "node:http";

const PORT = Number(process.env.MOCK_BACKEND_PORT ?? 8099);

const USER = {
  id: 1,
  name: "Budi Santoso",
  email: "budi@mail.com",
  phone: "081234567890",
  role: "user",
};
const RATE_LIMITED_EMAIL = "batas@mail.com";
let PASSWORD = "rahasia123";
/** Daftar dengan email ini → akun jadi, tapi pembuatan tabungan gagal sekali */
const TANPA_TABUNGAN_EMAIL = "tanpa-tabungan@mail.com";

/** Token yang "dikirim" lewat email lupa kata sandi (e2e) */
const RESET_TOKEN = "reset-token-e2e";
let lastRegistration = null;
let lastSavingRequest = null;
let lastInitialDeposit = null;
let lastPaymentSubmission = null;

/** Riwayat pengajuan pembayaran tabungan contoh (akun aktif). */
const paymentSubmissions = [
  {
    id: 2,
    code: "TRX-20261205-0002",
    kind: "topup",
    method: "qris",
    amount: 250000,
    status: "needs_clarification",
    note: "Nominal di bukti berbeda dengan yang diisi.",
    submitted_at: "2026-12-05T09:00:00+07:00",
  },
  {
    id: 1,
    code: "TRX-20261105-0001",
    kind: "initial",
    method: "bsi",
    amount: 230000,
    status: "verified",
    note: null,
    submitted_at: "2026-11-05T09:00:00+07:00",
  },
];
// Salinan awal untuk reset antar-tes (state mock dipakai bersama)
const PAYMENT_SUBMISSIONS_SEED = structuredClone(paymentSubmissions);

/**
 * Akun hasil daftar berstatus pending sampai setoran awal diverifikasi.
 * Kunci: token sesi akun baru → status aktivasi & pengajuan terakhir.
 */
const pendingAccounts = new Map();
const userFor = (token) => {
  const pending = pendingAccounts.get(token);
  return pending
    ? {
        ...USER,
        name: pending.name,
        participant_code: "QRM-27-000124",
        account_status: pending.status,
      }
    : { ...USER, participant_code: "QRM-27-000001", account_status: "active" };
};

async function readRaw(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  return Buffer.concat(chunks).toString("latin1");
}

/** Ambil nilai field teks dari body multipart (cukup untuk mock). */
const multipartField = (raw, name) =>
  raw.match(new RegExp(`name="${name}"\\r\\n\\r\\n([^\\r]*)`))?.[1] ?? null;

const months = [
  "2026-11",
  "2026-12",
  "2027-01",
  "2027-02",
  "2027-03",
  "2027-04",
  "2027-05",
];
const schedule = months.map((month, i) => ({
  installment_no: i + 1,
  month,
  amount: i === 6 ? 220000 : 230000,
  paid_amount: i < 4 ? 230000 : 0,
  remaining_amount: i < 4 ? 0 : i === 6 ? 220000 : 230000,
  status: i < 4 ? "paid" : i === 4 ? "next" : "scheduled",
  is_final: i === 6,
}));

const saving = {
  id: 1,
  package: { code: "standar", name: "Domba Standar" },
  qurban_for: "other",
  mudhohi_name: "Hj. Fatimah",
  program_year: 2027,
  status: "active",
  target_amount: 1600000,
  total_paid: 920000,
  paid_this_month: 230000,
  remaining_amount: 680000,
  progress_percent: 57,
  tenor_months: 7,
  start_month: "2026-11",
  end_month: "2027-05",
  monthly_amount: 230000,
  last_installment_amount: 220000,
  next_installment: { month: "2027-03", amount: 230000 },
  journey: {
    target_selected: true,
    saving_started: true,
    half_reached: true,
    target_reached: false,
    animal_prepared: false,
    qurban_done: false,
    report_received: false,
  },
};
const SAVING_MUDHOHI_SEED = {
  qurban_for: saving.qurban_for,
  mudhohi_name: saving.mudhohi_name,
  mudhohi_confirmed: false,
};

const packages = [
  {
    code: "standar",
    name: "Domba Standar",
    price: 1600000,
    weight_min: 20,
    weight_max: 25,
  },
  {
    code: "medium",
    name: "Domba Medium",
    price: 2200000,
    weight_min: 26,
    weight_max: 29,
  },
  {
    code: "premium",
    name: "Domba Premium",
    price: 2990000,
    weight_min: 30,
    weight_max: 35,
  },
];

const ok = (data, message = "OK") => ({ success: true, message, data });
const fail = (message) => ({ success: false, message, errors: null });

/** Token aktif. Setiap login memberi token baru (dipakai banner "muncul lagi tiap login"). */
const tokens = new Set();
let loginCount = 0;

function authed(req) {
  const token = (req.headers.authorization ?? "").replace(/^Bearer\s+/i, "");
  return tokens.has(token) ? token : null;
}

async function readJson(req) {
  let body = "";
  for await (const chunk of req) body += chunk;
  try {
    return JSON.parse(body || "{}");
  } catch {
    return {};
  }
}

const routes = {
  "GET /api/program": () => [
    200,
    ok({
      program: {
        year: 2027,
        default_tenor: 7,
        max_tenor: 12,
        rounding: 5000,
        registration_open: true,
        registration_deadline: "2027-04-30",
        idul_adha_date: "2027-05-17",
        idul_adha_is_estimate: true,
        payoff_deadline: "2027-05-07",
        last_installment_month: "2027-05",
        packages,
      },
    }),
  ],
  "POST /api/auth/login": async (req) => {
    const { email, password } = await readJson(req);
    // Simulasi rate limit Laravel (429 + Retry-After)
    if (email === RATE_LIMITED_EMAIL) {
      return [
        429,
        fail("Terlalu banyak percobaan masuk. Coba lagi nanti."),
        { "retry-after": "30" },
      ];
    }
    if (email !== USER.email || password !== PASSWORD) {
      return [401, fail("Email atau kata sandi salah.")];
    }
    const token = `${USER.id}|e2e-token-${++loginCount}`;
    tokens.add(token);
    return [200, ok({ token, user: USER }, "Login berhasil")];
  },
  "POST /api/auth/forgot-password": async (req) => {
    const { email } = await readJson(req);
    if (!email) {
      return [
        422,
        {
          success: false,
          message: "Data tidak valid",
          errors: { email: ["Email wajib diisi"] },
        },
      ];
    }
    return [
      200,
      { success: true, message: "Jika email terdaftar, tautan telah dikirim." },
    ];
  },
  "POST /api/auth/reset-password": async (req) => {
    const body = await readJson(req);
    if (body.token !== RESET_TOKEN || body.email !== USER.email) {
      return [
        422,
        {
          success: false,
          message: "Data tidak valid",
          errors: {
            token: ["Tautan atur ulang tidak valid atau sudah kedaluwarsa."],
          },
        },
      ];
    }
    PASSWORD = body.password;
    return [200, { success: true, message: "Kata sandi berhasil diubah." }];
  },
  "POST /api/auth/register": async (req) => {
    const body = await readJson(req);
    if (body.email === "sudah@mail.com") {
      return [
        422,
        {
          success: false,
          message: "Data tidak valid",
          errors: { email: ["Email sudah terdaftar"] },
        },
      ];
    }
    lastRegistration = body;
    const token = `${USER.id}|e2e-token-${++loginCount}`;
    tokens.add(token);
    pendingAccounts.set(token, {
      name: body.name,
      status: "unpaid",
      submission: null,
      // Simulasi koneksi putus: akun jadi, tabungan gagal sekali
      noSaving: body.email === TANPA_TABUNGAN_EMAIL,
    });
    return [201, ok({ token, user: userFor(token) })];
  },
  "POST /api/savings": async (req, token) => {
    const pending = pendingAccounts.get(token);
    if (pending?.noSaving && !pending.savingAttempted) {
      pending.savingAttempted = true;
      return [503, fail("Server sedang sibuk")];
    }
    if (pending) pending.noSaving = false;
    lastSavingRequest = await readJson(req);
    return [201, ok({ saving }, "Tabungan berhasil dibuat")];
  },
  // Kembalikan riwayat pengajuan ke data awal (state mock dipakai bersama)
  "POST /api/_test/reset-submissions": () => {
    paymentSubmissions.splice(
      0,
      paymentSubmissions.length,
      ...structuredClone(PAYMENT_SUBMISSIONS_SEED),
    );
    Object.assign(saving, SAVING_MUDHOHI_SEED);
    return [200, ok(null)];
  },
  // Simulasi Finance memproses Tambah Setoran pending terbaru
  "POST /api/_test/review-submission": async (req) => {
    const { status, note } = await readJson(req);
    const target = paymentSubmissions.find(
      (s) =>
        s.kind === "topup" &&
        (s.status === "pending" || s.status === "needs_clarification"),
    );
    if (!target) return [404, fail("Tidak ada pengajuan pending")];
    target.status = status;
    target.note = note ?? null;
    return [200, ok({ submission: target })];
  },
  "GET /api/_test/last-registration": () => [
    200,
    ok({
      registration: lastRegistration,
      saving: lastSavingRequest,
      initial_deposit: lastInitialDeposit,
      payment_submission: lastPaymentSubmission,
    }),
  ],
  "POST /api/registration/initial-deposit": async (req, token) => {
    const pending = pendingAccounts.get(token);
    if (!pending) return [409, fail("Akun sudah aktif.")];
    // Sama dengan backend: selama menunggu verifikasi, pengajuan pending
    // diganti (ID Transaksi tetap); setelah diverifikasi tidak bisa lagi.
    const raw = await readRaw(req);
    lastInitialDeposit = {
      saving_id: multipartField(raw, "saving_id"),
      method: multipartField(raw, "method"),
      amount: multipartField(raw, "amount"),
      has_proof: /name="proof"; filename="[^"]+"/.test(raw),
    };
    pending.status = "pending_verification";
    pending.submission = {
      id: 1,
      kind: "initial",
      code: "TRX-20261208-0001",
      method: lastInitialDeposit.method,
      amount: Number(lastInitialDeposit.amount),
      status: "pending",
      note: null,
      submitted_at: "2026-12-08T10:00:00+07:00",
    };
    return [
      201,
      ok({
        submission: pending.submission,
        account_status: pending.status,
        participant_code: "QRM-27-000124",
      }),
    ];
  },
  "GET /api/registration/status": (req, token) => {
    const pending = pendingAccounts.get(token);
    return [
      200,
      ok({
        account_status: pending?.status ?? "active",
        participant_code: userFor(token).participant_code,
        status_note: null,
        latest_submission: pending?.submission ?? null,
      }),
    ];
  },
  "POST /api/auth/logout": (req, token) => {
    tokens.delete(token);
    return [200, ok(null, "Logout berhasil")];
  },
  "GET /api/auth/me": (req, token) => [200, ok({ user: userFor(token) })],
  "GET /api/user/dashboard": () => [
    200,
    ok({
      user: { name: USER.name, email: USER.email },
      savings_count: 1,
      has_saving: true,
      saving,
      insights: {
        month_summary: {
          month: "2027-02",
          installment: {
            amount: 230000,
            paid_amount: 230000,
            remaining_amount: 0,
            status: "paid",
          },
          deposited: 230000,
        },
        daily_estimate: 7667,
        schedule_position: {
          status: "on_track",
          amount_behind: 0,
          months_ahead: 0,
        },
        // null: frontend tetap menawarkan paket berikutnya dari katalog
        upgrade_suggestion: null,
      },
    }),
  ],
  // Sama dengan backend: bisa diubah selama belum dikonfirmasi final oleh CS
  "PUT /api/savings/1/mudhohi": async (req) => {
    if (saving.mudhohi_confirmed) {
      return [409, fail("Nama mudhohi sudah dikonfirmasi final oleh CS.")];
    }
    const body = await readJson(req);
    saving.qurban_for = body.qurban_for;
    saving.mudhohi_name =
      body.qurban_for === "self" ? USER.name : body.mudhohi_name;
    return [200, ok({ saving }, "Nama mudhohi berhasil diperbarui")];
  },
  "GET /api/savings/current": (req, token) =>
    pendingAccounts.get(token)?.noSaving
      ? [404, fail("Tabungan tidak ditemukan")]
      : [200, ok({ saving })],
  "GET /api/savings/1/payment-submissions": () => [
    200,
    ok({ submissions: paymentSubmissions }),
  ],
  "POST /api/savings/1/payment-submissions": async (req) => {
    // Sama dengan backend: satu Tambah Setoran pending per tabungan
    if (
      paymentSubmissions.some(
        (s) => s.kind === "topup" && s.status === "pending",
      )
    ) {
      return [
        409,
        fail("Masih ada pengajuan top-up yang menunggu verifikasi."),
      ];
    }
    const raw = await readRaw(req);
    lastPaymentSubmission = {
      method: multipartField(raw, "method"),
      amount: multipartField(raw, "amount"),
      has_proof: /name="proof"; filename="[^"]+"/.test(raw),
    };
    // Sama dengan backend: pengajuan yang diminta klarifikasi diperbarui (ID tetap)
    const clarification = paymentSubmissions.find(
      (s) => s.kind === "topup" && s.status === "needs_clarification",
    );
    if (clarification) {
      Object.assign(clarification, {
        method: lastPaymentSubmission.method,
        amount: Number(lastPaymentSubmission.amount),
        status: "pending",
        submitted_at: "2026-12-09T10:00:00+07:00",
      });
      return [200, ok({ submission: clarification })];
    }
    const submission = {
      id: paymentSubmissions.length + 1,
      code: `TRX-20261209-000${paymentSubmissions.length + 1}`,
      kind: "topup",
      method: lastPaymentSubmission.method,
      amount: Number(lastPaymentSubmission.amount),
      status: "pending",
      note: null,
      submitted_at: "2026-12-10T10:00:00+07:00",
    };
    paymentSubmissions.unshift(submission);
    return [201, ok({ submission })];
  },
  "GET /api/savings/1/deposits": () => [
    200,
    ok({
      saving_id: 1,
      target_amount: 1600000,
      total_paid: 920000,
      schedule,
      deposits: [
        {
          id: 1,
          code: "TRX-20261105-0001",
          amount: 230000,
          paid_at: "2026-11-05",
          note: null,
        },
        { id: 2, amount: 230000, paid_at: "2026-12-08", note: null },
        { id: 3, amount: 230000, paid_at: "2027-01-10", note: null },
        { id: 4, amount: 230000, paid_at: "2027-02-03", note: null },
      ],
    }),
  ],
  "GET /api/savings/1/fulfillment": () => [
    200,
    ok({
      tracking: {
        saving_id: 1,
        available: false,
        status: null,
        steps: ["funds", "animal", "verification", "execution", "report"].map(
          (key) => ({ key, state: "pending" }),
        ),
        details: { animal_weight: null, slaughter_date: null, location: null },
      },
    }),
  ],
};

const PUBLIC = new Set([
  "GET /api/program",
  "POST /api/_test/reset-submissions",
  "POST /api/_test/review-submission",
  "POST /api/auth/login",
  "POST /api/auth/register",
  "POST /api/auth/forgot-password",
  "POST /api/auth/reset-password",
  "GET /api/_test/last-registration",
]);

http
  .createServer(async (req, res) => {
    const key = `${req.method} ${(req.url ?? "").split("?")[0]}`;
    const handler = routes[key];
    const send = (status, body, headers = {}) => {
      res.writeHead(status, { "content-type": "application/json", ...headers });
      res.end(JSON.stringify(body));
    };

    if (!handler) return send(404, fail("Tidak ditemukan."));
    const token = authed(req);
    if (!PUBLIC.has(key) && !token) return send(401, fail("Unauthenticated."));

    const [status, body, headers] = await handler(req, token);
    send(status, body, headers);
  })
  .listen(PORT, "127.0.0.1", () => {
    console.warn(`[mock-backend] http://127.0.0.1:${PORT}/api`);
  });
