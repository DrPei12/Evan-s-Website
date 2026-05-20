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
}

export default nextConfig
