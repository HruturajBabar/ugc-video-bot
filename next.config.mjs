/** @type {import('next').NextConfig} */
const nextConfig = {
  // Rendered videos are large-ish binary files written under /public/output.
  // Keep server actions body size generous in case we ever stream uploads.
  experimental: {
    serverComponentsExternalPackages: ['@remotion/renderer', '@remotion/bundler'],
  },
};

export default nextConfig;
