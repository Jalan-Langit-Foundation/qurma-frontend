export interface SecurityHeaderOptions {
  isDev: boolean;
  isHttps: boolean;
  isVercelPreview: boolean;
  apiOrigin: string | null;
}

const YOUTUBE_ORIGINS = [
  "https://www.youtube-nocookie.com",
  "https://www.youtube.com",
];
const VERCEL_LIVE = "https://vercel.live";

export function toOrigin(url: string | undefined): string | null {
  if (!url) return null;
  try {
    return new URL(url).origin;
  } catch {
    return null;
  }
}

export function buildContentSecurityPolicy({
  isDev,
  isHttps,
  isVercelPreview,
  apiOrigin,
}: SecurityHeaderOptions): string {
  const preview = isVercelPreview ? [VERCEL_LIVE] : [];
  const api = apiOrigin ? [apiOrigin] : [];

  const directives: Record<string, string[]> = {
    "default-src": ["'self'"],
    "script-src": [
      "'self'",
      "'unsafe-inline'",
      ...(isDev ? ["'unsafe-eval'"] : []),
      ...preview,
    ],
    "style-src": ["'self'", "'unsafe-inline'", ...preview],
    // Foto Shohibul Report dimuat langsung dari storage backend
    "img-src": ["'self'", "data:", "blob:", ...api, ...preview],
    "font-src": ["'self'", "data:", ...preview],
    // Server action & navigasi RSC ke origin sendiri; websocket untuk dev
    "connect-src": ["'self'", ...(isDev ? ["ws:", "wss:"] : []), ...preview],
    // Aftermovie YouTube (dimuat setelah tombol play diklik)
    "frame-src": [...YOUTUBE_ORIGINS, ...preview],
    "media-src": ["'self'"],
    "object-src": ["'none'"],
    "base-uri": ["'self'"],
    "form-action": ["'self'"],
    "frame-ancestors": ["'none'"],
    "manifest-src": ["'self'"],
    "worker-src": ["'self'", "blob:"],
  };

  const policy = Object.entries(directives).map(
    ([name, values]) => `${name} ${values.join(" ")}`,
  );
  if (isHttps && !isDev) policy.push("upgrade-insecure-requests");
  return policy.join("; ");
}

export function buildSecurityHeaders(
  options: SecurityHeaderOptions,
): { key: string; value: string }[] {
  const headers = [
    {
      key: "Content-Security-Policy",
      value: buildContentSecurityPolicy(options),
    },
    // Cadangan frame-ancestors untuk browser lama
    { key: "X-Frame-Options", value: "DENY" },
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    {
      key: "Permissions-Policy",
      value:
        "camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()",
    },
    { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  ];

  // HSTS hanya di HTTPS; tanpa preload agar tidak mengikat domain
  if (options.isHttps && !options.isDev) {
    headers.push({
      key: "Strict-Transport-Security",
      value: "max-age=63072000; includeSubDomains",
    });
  }
  return headers;
}
