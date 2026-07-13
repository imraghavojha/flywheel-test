import type { NextConfig } from "next";

const isGitHubPages = process.env.GITHUB_PAGES === "true";

const nextConfig: NextConfig = {
  output: "export",
  images: { unoptimized: true },
  basePath: isGitHubPages ? "/flywheel-test" : "",
  assetPrefix: isGitHubPages ? "/flywheel-test/" : "",
  trailingSlash: true,
};

export default nextConfig;
