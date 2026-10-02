import { fileURLToPath } from 'node:url'

/** @type {import('next').NextConfig} */
const nextConfig = {
  turbopack: { root: fileURLToPath(new URL('.', import.meta.url)) },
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
