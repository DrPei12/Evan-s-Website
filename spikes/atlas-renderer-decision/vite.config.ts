import { resolve } from 'node:path'
import { defineConfig, type Plugin } from 'vite'

import { handleR0Request } from './src/server/requestLedger.ts'

function atlasR0LedgerPlugin(): Plugin {
  const assetRoot = resolve(import.meta.dirname, 'public')
  return {
    name: 'atlas-r0-request-ledger',
    enforce: 'pre',
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        void handleR0Request(request, response, assetRoot)
          .then((handled) => {
            if (!handled) next()
          })
          .catch(next)
      })
    },
  }
}

export default defineConfig({
  plugins: [atlasR0LedgerPlugin()],
  build: {
    chunkSizeWarningLimit: 6_000,
  },
  css: {
    postcss: {
      plugins: [],
    },
  },
  server: {
    strictPort: true,
  },
  preview: {
    strictPort: true,
  },
})
