import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  images: {
    // Admins can paste tour image URLs from any host, so allow all.
    remotePatterns: [
      { protocol: 'https', hostname: '**' },
      { protocol: 'http', hostname: '**' },
    ],
  },
  // ... any other configurations you have
};

export default nextConfig;