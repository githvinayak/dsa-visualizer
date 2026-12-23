/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Next.js 16 uses Turbopack by default. The `@/*` alias comes from tsconfig.
  turbopack: {},
};

export default nextConfig;
