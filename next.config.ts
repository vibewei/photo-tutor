import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // 模拟器底图是项目内置的 SVG
    dangerouslyAllowSVG: true,
    contentDispositionType: "attachment",
  },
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
