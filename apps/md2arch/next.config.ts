import path from "node:path";
import type { NextConfig } from "next";
import { pageDates } from "../../common/scripts/page-dates.mjs";

/** The whole repository: Rush keeps the packages in common/temp. */
const root = path.join(__dirname, "../..");

const nextConfig: NextConfig = {
  env: { PAGE_DATES: pageDates({ "/": ["src/app/page.tsx", "src/features/front"], "/about": ["src/app/about"] }) },
  turbopack: { root },
  outputFileTracingRoot: root,
  /** The app was at / before the front page was. Links to it still work. */
  async redirects() {
    const app = { source: "/", destination: "/app", permanent: false };
    return [
      { ...app, has: [{ type: "query", key: "repo" }] },
      { ...app, has: [{ type: "query", key: "auth_error" }] },
    ];
  },
};

export default nextConfig;
