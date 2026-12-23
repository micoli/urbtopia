import { readdirSync, statSync } from 'node:fs'
import { basename, dirname, resolve } from 'node:path'
import { glbViewer, type Lighting, type LightingSet } from '@micoli/glb-viewer'
import { defineConfig } from 'vite'
import { MANAGED_MODELS_DIR } from '../../scripts/assetPacks.ts'
import { managedModelFile, managedModelKeys } from '../../scripts/managedModels.ts'
import { lightingOf } from '../../src/scene/dayLighting.ts'

const modelsDir = resolve(import.meta.dirname, '../..', MANAGED_MODELS_DIR)

const tonesOf = (key: string) => {
  const folder = dirname(managedModelFile(key, '.glb', modelsDir))
  const prefix = `${basename(key)}.tone-`
  const letters = readdirSync(folder).filter((file) => file.startsWith(prefix) && file.endsWith('.png')).map((file) => file.slice(prefix.length, -'.png'.length))
  return ['a', ...letters.sort()]
}

const listModels = () => managedModelKeys(modelsDir).map((key) => ({ key, tones: tonesOf(key), modified: statSync(managedModelFile(key, '.glb', modelsDir)).mtimeMs }))

const resolvePath = (path: string) => {
  const [, key, suffix] = path.match(/^(.+?)(\.(?:glb|tone-.\.png))$/) ?? []
  return key && managedModelFile(key, suffix, modelsDir)
}

const gameLighting = (daylight: number, shadowed: boolean): Lighting => {
  const lighting = lightingOf(daylight, shadowed)
  return {
    background: lighting.background,
    sun: { color: lighting.sunColor, intensity: lighting.sunIntensity },
    hemisphere: { sky: lighting.skyColor, ground: lighting.groundColor, intensity: lighting.hemisphereIntensity },
    environment: lighting.environmentIntensity,
  }
}

const lightingSet = (daylight: number): LightingSet => ({ shadowed: gameLighting(daylight, true), flat: gameLighting(daylight, false) })

export default defineConfig(glbViewer({
  root: import.meta.dirname,
  modelsDir,
  loader: 'tools/glb-viewer/loadModels.ts',
  listModels,
  resolvePath,
  look: {
    camera: 'isometric',
    exposure: 0.8,
    ground: 0x7d9a62,
    grid: [0x4d5d3c, 0x6a8350],
    sunPosition: [-20, 40, 10],
    gap: 1.5,
    margin: 6,
    lighting: lightingSet(1),
    alternate: { label: 'Night', ...lightingSet(0) },
  },
}))
