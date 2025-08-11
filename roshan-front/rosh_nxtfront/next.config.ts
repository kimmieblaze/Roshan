import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    domains: ['images.unsplash.com', 'api.dicebear.com'],
  },
  experimental: {
    optimizePackageImports: ['lucide-react'],
  },
};


export default nextConfig;
