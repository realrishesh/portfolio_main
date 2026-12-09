import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  poweredByHeader: false,
  serverExternalPackages: ["better-sqlite3", "sharp", "nodemailer"],
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
