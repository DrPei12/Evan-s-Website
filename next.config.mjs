/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    return [
      {
        source: '/blog/:slug.md',
        destination: '/blog/:slug/markdown',
      },
    ]
  },
  async headers() {
    return [
      {
        source: '/knowledge',
        headers: [{ key: 'Link', value: '</third-party-notices>; rel="describedby"' }],
      },
      {
        source: '/universe-player/index.html',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=0, must-revalidate' }],
      },
      {
        source: '/universe-player/assets/:asset([A-Za-z0-9_-]+\\.[a-f0-9]{16}\\.webp)',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      },
    ]
  },
}

export default nextConfig
