import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  images: {
    loader: "custom",
    loaderFile: "./src/lib/image/loader.ts",
    deviceSizes: [480, 960, 1600, 2000],
    imageSizes: [240, 384],
  },
};

export default nextConfig;
