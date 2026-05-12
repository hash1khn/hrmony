import type { NextConfig } from "next";

/** Upstream Nest API (no trailing slash). Used only for the dev/prod rewrite below. */
const backendOrigin =
  process.env.BACKEND_URL?.replace(/\/$/, "") || "http://127.0.0.1:8080";

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      {
        source: "/api/backend/:path*",
        destination: `${backendOrigin}/:path*`,
      },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "i.pravatar.cc",
      },
      {
        protocol: "https",
        hostname: "avatar.iran.liara.run",
      },
    ],
  },
};

export default nextConfig;
