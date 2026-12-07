import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  serverExternalPackages: ['ws', 'obs-websocket-js'],
  turbopack: {
    root: __dirname,
  },
  experimental: {
    turbopackPluginRuntimeStrategy: 'workerThreads',
  },
};

export default nextConfig;
