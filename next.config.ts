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

  poweredByHeader: false,

  logging: {
    serverFunctions: false,
  },

  experimental: {
    agentUpgrade: "security",

    serverActions: { bodySizeLimit: "4.5mb" },
  },

  images: {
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
