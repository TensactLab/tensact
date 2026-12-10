import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  async redirects() {
    return [{ source: "/blog", destination: "/news", permanent: true }];
  },
};

export default nextConfig;
