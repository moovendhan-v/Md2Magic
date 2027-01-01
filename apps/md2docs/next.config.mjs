import path from 'node:path';
import { pageDates } from '../../common/scripts/page-dates.mjs';

/** The whole repository: Rush keeps the packages in common/temp. */
const root = path.join(import.meta.dirname, '../..');

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  env: {
    PAGE_DATES: pageDates({
      '/': ['app/page.tsx', 'src/components/LandingPage.tsx'],
      '/markdown-to-word': ['app/markdown-to-word', 'src/components/front/needs.ts'],
      '/markdown-to-pdf': ['app/markdown-to-pdf', 'src/components/front/needs.ts'],
      '/about': ['app/about'],
    }),
  },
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
