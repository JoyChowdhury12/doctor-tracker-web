import type { NextConfig } from 'next';

const API_URL = (process.env.API_URL ?? 'http://localhost:5000').replace(/\/$/, '');

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
  /**
   * The browser only ever talks to this app's own origin. /api/* is forwarded
   * to the Express server, which means:
   *  - the auth cookie is first-party (no third-party-cookie blocking in Safari/Chrome),
   *  - no CORS preflight on every request,
   *  - the backend URL can change without rebuilding client code.
   */
  async rewrites() {
    return [{ source: '/api/:path*', destination: `${API_URL}/api/:path*` }];
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        ],
      },
    ];
  },
};

export default nextConfig;
