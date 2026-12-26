import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Repo lives beside other lockfiles; pin the tracing root to this project.
  outputFileTracingRoot: __dirname,
};

export default nextConfig;
