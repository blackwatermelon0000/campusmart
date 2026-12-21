import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    localPatterns: [
      { pathname: "/products/**", search: "" },
      { pathname: "/uploads/**", search: "" },
    ],
  },
  experimental: {
    serverActions: {
      bodySizeLimit: "27mb",
    },
  },
  async redirects() {
    return [
      { source: "/shop/:id", destination: "/products/:id", permanent: true },
      { source: "/old-help/:path*", destination: "/help/:path*", permanent: true },
    ];
  },
  async rewrites() {
    return [{ source: "/s/:slug", destination: "/vendors/:slug" }];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
