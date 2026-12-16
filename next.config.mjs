/** @type {import('next').NextConfig} */
const nextConfig = {
  // Optimize production builds
  reactStrictMode: true,

  // Optimize images
  images: {
    formats: ['image/avif', 'image/webp'],
  },

  // Experimental features for better performance
  experimental: {
    // Next 16.5.2 hashes `_rsc` with the `next-url` header on the client but drops that
    // header before verifying it on paths that match an interception route, so every
    // segment prefetch of /diseases/add and /diseases/[id] (ours, via @detail/(.)diseases/[id])
    // 307s and is retried 20 times. The hash only protects CDNs that ignore Vary; we serve
    // these ourselves. Re-test after upgrading Next.
    validateRSCRequestHeaders: false,
    // Take security releases only when upgrading Next.js automatically
    agentUpgrade: 'security',
    // Enable optimized package imports
    optimizePackageImports: ['@heroicons/react'],
  },

  // Compression
  compress: true,
};

export default nextConfig;
