import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Izinkan import dari node_modules yang butuh transpile
  transpilePackages: [],
  // Matikan strict mode untuk kompatibilitas
  reactStrictMode: false,
};

export default nextConfig;
