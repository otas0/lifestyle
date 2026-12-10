import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 静态导出，便于部署到阿里云 OSS / 腾讯云 COS / 任意国内 CDN
  output: "export",
  images: {
    unoptimized: true,
  },
  // 避免依赖被墙的遥测
  poweredByHeader: false,
};

export default nextConfig;
