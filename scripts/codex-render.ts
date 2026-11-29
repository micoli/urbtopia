import * as THREE from 'three';
import { PEDESTRIAN_ACCESS_MODEL } from '../src/core/infrastructure/infrastructure';
import { SURFACE } from '../src/core';
import { CODEX_ENTRIES, codexConstructionImageKey, codexConstructionPhasesOf, codexImageKey, HOME_COLOR_VARIANTS, isHomeCodexId, validateCodex } from '../src/codex/catalog';
import { codexSnapshot } from '../src/codex/snapshot';
import { BridgeLayer } from '../src/scene/BridgeLayer';
import { ChunkedWorld } from '../src/scene/ChunkedWorld';
import { EcologyLayer } from '../src/scene/EcologyLayer';
import { UndergroundLayer } from '../src/scene/UndergroundLayer';
import { ModelLibrary } from '../src/scene/modelLibrary';
import { renderItemsOf } from '../src/scene/renderItems';

validateCodex();
const library = new ModelLibrary();
const canvas = document.querySelector('canvas')!;
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setSize(256, 256, false);
renderer.setPixelRatio(1);
renderer.setClearColor(0x000000, 0);
const scene = new THREE.Scene();
const sun = new THREE.DirectionalLight(0xffffff, 2.2);
sun.position.set(20, 40, 10);
const world = new ChunkedWorld(library);
const ecology = new EcologyLayer(library);
const bridges = new BridgeLayer(library);
const underground = new UndergroundLayer(library);
underground.setLevel(SURFACE);
const objects = new THREE.Group();
objects.add(world.root, ecology.root, bridges.root, underground.accessesRoot);
scene.add(objects, sun, new THREE.AmbientLight(0xffffff, 1.2));
const camera = new THREE.OrthographicCamera(-3, 3, 3, -3, 0.01, 1000);

const variants = CODEX_ENTRIES.flatMap(({ id, levels }) => {
  const colors = isHomeCodexId(id) ? HOME_COLOR_VARIANTS : [undefined];
  const tiers = levels.flatMap(level => colors.map(colorVariant => ({ id, level, colorVariant, constructionPhase: undefined, key: codexImageKey(id, level, colorVariant) })));
  const phases = (codexConstructionPhasesOf(id) ?? []).map((_, constructionPhase) => ({
    id, level: 1, colorVariant: undefined, constructionPhase, key: codexConstructionImageKey(id, constructionPhase),
  }));
  return [...tiers, ...phases];
}).map(variant => {
  const state = codexSnapshot(variant.id, variant.level, variant.colorVariant, variant.constructionPhase);
  const signature = JSON.stringify([
    renderItemsOf(state), state.brtRoads, state.bridges, state.pedestrianAccesses,
    state.buildings.map(b => ({ type: b.type, x: b.x, y: b.y, rotation: b.rotation })),
  ]);
  return { ...variant, signature };
});

async function render(key: string): Promise<string> {
  const variant = variants.find(variant => variant.key === key);
  if (!variant) throw new Error(`Unknown codex variant: ${key}`);
  const state = codexSnapshot(variant.id, variant.level, variant.colorVariant, variant.constructionPhase);
  const items = renderItemsOf(state);
  await library.ensure([...new Set([...items.map(item => item.model), ...(state.pedestrianAccesses?.length ? [PEDESTRIAN_ACCESS_MODEL] : [])])]);
  await library.ensureTextureVariants(items.flatMap(item => item.textureVariant ? [item.textureVariant] : []));
  world.sync(items);
  ecology.sync(state, null);
  bridges.sync(state);
  underground.sync(state);
  objects.updateMatrixWorld(true);
  const bounds = new THREE.Box3().setFromObject(objects);
  if (bounds.isEmpty()) throw new Error(`Empty codex model: ${key}`);
  const sphere = bounds.getBoundingSphere(new THREE.Sphere());
  const extent = Math.max(0.1, sphere.radius) * 1.15;
  camera.left = -extent; camera.right = extent; camera.top = extent; camera.bottom = -extent;
  camera.position.copy(sphere.center).add(new THREE.Vector3(1, 1, 1).normalize().multiplyScalar(extent * 4));
  camera.lookAt(sphere.center);
  camera.updateProjectionMatrix();
  renderer.render(scene, camera);
  return canvas.toDataURL('image/png');
}

export interface CodexRenderer {
  variants: typeof variants;
  render: typeof render;
}

declare global {
  interface Window { codexRenderer: CodexRenderer; }
}

window.codexRenderer = { variants, render };
