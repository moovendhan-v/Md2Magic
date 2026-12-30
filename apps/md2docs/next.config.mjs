import path from 'node:path';

/** The whole repository: Rush keeps the packages in common/temp. */
const root = path.join(import.meta.dirname, '../..');

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  reactStrictMode: true,
  turbopack: { root },
  outputFileTracingRoot: root,
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
};
export default nextConfig;
