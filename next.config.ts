import type { NextConfig } from "next";

const socialMedoaUrl = (process.env.SOCIAL_MEDOA_URL ?? "http://localhost:3001").replace(/\/$/, "");

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      {
        source: "/api/social-medoa/:path*",
        destination: `${socialMedoaUrl}/api/:path*`,
      },
      {
        source: "/api/connect/:path*",
        destination: `${socialMedoaUrl}/api/connect/:path*`,
      },
    ];
  },
};

export default nextConfig;
