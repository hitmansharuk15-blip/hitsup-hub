import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  compress: true,
  poweredByHeader: false,
  devIndicators: false,
  serverExternalPackages: ["@prisma/client", "@prisma/adapter-pg", "pg"],
  allowedDevOrigins: [
    "10.135.207.57",
    "localhost",
    "127.0.0.1",
    "*.trycloudflare.com",
  ],
  outputFileTracingIncludes: {
    "/api/**": ["./data/users.json"],
    "/admin/**": ["./data/users.json"],
  },
  async headers() {
    return [
      {
        source: "/uploads/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
    ];
  },
};

export default nextConfig;