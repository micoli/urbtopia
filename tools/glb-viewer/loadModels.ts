import type { LoadModels } from '@micoli/glb-viewer/client'
import type { Mesh } from 'three'
import { ModelLibrary } from '../../src/scene/modelLibrary'

// Goes through the library of the game, so the models show as the game renders them.
const loadModels: LoadModels = async (models, tone) => {
  const library = new ModelLibrary('/glb/')
  const variantOf = (key: string) => `tone:${key}:${tone}` as never
  const withTone = new Set(models.filter(({ tones }) => tone && tone !== 'a' && tones?.includes(tone)).map(({ key }) => key))
  await library.ensure(models.map(({ key }) => key))
  await library.ensureTextureVariants([...withTone].map(variantOf))
  return models.map(({ key }) => {
    const object = library.get(key).clone(true)
    const clips = library.clipsOf(key)
    if (!withTone.has(key)) return { object, clips }
    object.traverse((node) => {
      const mesh = node as Mesh
      if (mesh.isMesh) mesh.material = library.withTextureVariant(mesh.material, variantOf(key))
    })
    return { object, clips }
  })
}

export default loadModels
