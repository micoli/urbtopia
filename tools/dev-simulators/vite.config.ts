import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import { MANAGED_MODELS_DIR } from '../../scripts/assetPacks.ts'
import { managedModelFile } from '../../scripts/managedModels.ts'

const appDir = dirname(fileURLToPath(import.meta.url))
const rootDir = resolve(appDir, '../..')
const modelsDir = resolve(rootDir, MANAGED_MODELS_DIR)

// Serves the managed models from their folders, at /glb/<theme>/<name>.glb, the way the glb-viewer does, so that the puzzle lab loads the files the game ships.
const managedModels = (): Plugin => ({
  name: 'managed-models',
  configureServer(server) {
    server.middlewares.use('/glb', (req, res, next) => {
      const path = decodeURIComponent((req.url ?? '').split('?')[0]!).replace(/^\//, '')
      const [, key = '', suffix = ''] = path.match(/^(.+?)(\.glb)$/) ?? []
      const file = managedModelFile(key, suffix, modelsDir)
      if (!key || !resolve(file).startsWith(modelsDir) || !existsSync(file)) return next()
      res.setHeader('Content-Type', 'model/gltf-binary')
      res.setHeader('Cache-Control', 'no-store')
      res.end(readFileSync(file))
    })
  },
})

// The slot models of the architect studio live outside the root: watch them so that a regenerated or new model is picked up.
const slotModels = (): Plugin => ({
  name: 'watch-slot-models',
  configureServer: (server) => void server.watcher.add(resolve(modelsDir, 'architect')),
})

export default defineConfig({
  root: appDir,
  cacheDir: resolve(rootDir, 'node_modules/.vite-dev-simulators'),
  define: { __BUILD_ID__: JSON.stringify('dev-simulators') },
  plugins: [react(), tailwindcss(), managedModels(), slotModels()],
  // The port is the one the architect studio had: its saved plans live in the localStorage of that origin.
  server: { port: 5303, strictPort: true, fs: { allow: [rootDir] } },
})
