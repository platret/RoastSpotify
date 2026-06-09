import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Repo lives beside other lockfiles; pin the tracing root to this project.
  outputFileTracingRoot: __dirname,
  eslint: {
    // Lint is run separately; never block a deploy on style nits.
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;
