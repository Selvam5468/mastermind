import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Allow connections from the local network device
  // @ts-ignore - Next.js 16 Canary types might not include this yet depending on the exact version
  allowedDevOrigins: ['192.168.2.225', 'http://192.168.2.225:5001', 'localhost:5001'],
};

export default nextConfig;
