import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Lint separately with `npm run lint`; a style warning should not block a deploy.
  eslint: { ignoreDuringBuilds: true },
};

export default nextConfig;
