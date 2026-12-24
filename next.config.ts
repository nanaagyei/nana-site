import type { NextConfig } from "next";
import createMDX from "@next/mdx";

const nextConfig: NextConfig = {
  pageExtensions: ["ts", "tsx", "mdx"],
  async redirects() {
    return [
      { source: "/projects/gatewise", destination: "/projects", permanent: false },
    ];
  },
};

const withMDX = createMDX();

export default withMDX(nextConfig);
