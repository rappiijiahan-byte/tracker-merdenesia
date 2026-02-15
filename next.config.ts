import type { NextConfig } from "next";
import withPWA from "@ducanh2912/next-pwa";

const config: NextConfig = {
  // your next config
};

// const nextConfig = withPWA({
//   dest: "public",
//   disable: process.env.NODE_ENV === "development",
//   register: true,
// })(config);

const nextConfig = config;

export default nextConfig;
