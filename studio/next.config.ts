import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  serverExternalPackages: ['ws', 'obs-websocket-js'],
};

export default nextConfig;
