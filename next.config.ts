import type { NextConfig } from "next";

// GitHub Pages build (see .github/workflows/deploy-pages.yml):
// a static export with no server, so the API routes are removed before building
// and register/login are unavailable. Local dev and normal builds are unaffected.
const isGitHubPages = process.env.GITHUB_PAGES === "true";

const nextConfig: NextConfig = isGitHubPages
  ? {
      output: "export",
      // e.g. "/single-page-web-app-01" — the repo's sub-path on github.io
      basePath: process.env.PAGES_BASE_PATH || "",
      trailingSlash: true,
      images: { unoptimized: true },
      env: { NEXT_PUBLIC_STATIC_DEMO: "true" },
      // cacheComponents / partialPrefetching are not supported with static exports.
    }
  : {
      cacheComponents: true,
      partialPrefetching: true,
    };

export default nextConfig;
