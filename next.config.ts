import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: { root: __dirname },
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
