import type { NextConfig } from "next";
import { buildSecurityHeaders, toOrigin } from "./config/security-headers";

const securityHeaders = buildSecurityHeaders({
  isDev: process.env.NODE_ENV === "development",
  isHttps: (process.env.NEXT_PUBLIC_SITE_URL ?? "").startsWith("https://"),
  isVercelPreview: process.env.VERCEL_ENV === "preview",
  apiOrigin: toOrigin(process.env.API_BASE_URL),
});

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: false,
  // Jangan umumkan framework lewat header X-Powered-By
  poweredByHeader: false,

  logging: {
    serverFunctions: false,
  },

  experimental: {
    agentUpgrade: "security",
  },

  images: {
    // 60 untuk foto dekoratif di bawah lipatan (thumbnail video, galeri),
    // 85 untuk foto dokumentasi utama yang harus tajam ("Mengapa QURMA").
    qualities: [60, 75, 85],
  },

  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
      },
    },
  },

  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },

  async redirects() {
    return [
      {
        source: "/registrasi",
        destination: "/tabungan/baru",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
