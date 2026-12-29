import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Plain files in out/, for GitHub Pages.
  output: "export",
  trailingSlash: true,
  images: { loader: "custom", loaderFile: "./lib/imageLoader.ts", deviceSizes: [640, 1080, 2400], imageSizes: [] },
  devIndicators: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
