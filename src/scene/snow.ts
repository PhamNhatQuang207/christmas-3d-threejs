import * as THREE from 'three';
import { createSnowflakeTexture } from '../utils/textures';

export type SnowDensity = 'gentle' | 'heavy' | 'off';

export interface SnowRig {
  group: THREE.Group;
  density: SnowDensity;
  cycleDensity: () => SnowDensity;
  update: (elapsed: number, dt: number) => void;
}

interface SnowLayer {
  points: THREE.Points;
  geo: THREE.BufferGeometry;
  mat: THREE.PointsMaterial;
  count: number;
  bounds: { minX: number; maxX: number; minY: number; maxY: number; minZ: number; maxZ: number };
  speeds: Float32Array;
  phases: Float32Array;
  baseOpacity: number;
}

function createSnowLayer(
  count: number,
  bounds: { minX: number; maxX: number; minY: number; maxY: number; minZ: number; maxZ: number },
  size: number,
  textureType: 'soft' | 'crystal',
  baseOpacity: number,
  speedMin: number,
  speedMax: number
): SnowLayer {
  const positions = new Float32Array(count * 3);
  const speeds = new Float32Array(count);
  const phases = new Float32Array(count);

  const spanX = bounds.maxX - bounds.minX;
  const spanY = bounds.maxY - bounds.minY;
  const spanZ = bounds.maxZ - bounds.minZ;

  for (let i = 0; i < count; i++) {
    positions[i * 3] = bounds.minX + Math.random() * spanX;
    positions[i * 3 + 1] = bounds.minY + Math.random() * spanY;
    positions[i * 3 + 2] = bounds.minZ + Math.random() * spanZ;
    speeds[i] = speedMin + Math.random() * (speedMax - speedMin);
    phases[i] = Math.random() * Math.PI * 2;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

  const mat = new THREE.PointsMaterial({
    map: createSnowflakeTexture(textureType),
    color: 0xf4f9ff,
    size,
    transparent: true,
    opacity: baseOpacity,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const points = new THREE.Points(geo, mat);
  return { points, geo, mat, count, bounds, speeds, phases, baseOpacity };
}

export function createSnowfall(): SnowRig {
  const group = new THREE.Group();
  group.name = 'Snowfall';

  // Layer 1: Outdoor winter blizzard outside panoramic window
  const outdoorLayer = createSnowLayer(
    820,
    { minX: -4.2, maxX: 7.2, minY: 0.4, maxY: 7.4, minZ: -11.5, maxZ: -4.15 },
    0.13,
    'soft',
    0.82,
    0.95,
    1.9
  );
  group.add(outdoorLayer.points);

  // Layer 2: Soft glowing snow drifting gently across the entire 3D diorama
  const ambientSoft = createSnowLayer(
    360,
    { minX: -5.4, maxX: 5.4, minY: 0.05, maxY: 6.8, minZ: -3.5, maxZ: 5.6 },
    0.095,
    'soft',
    0.58,
    0.42,
    0.92
  );
  group.add(ambientSoft.points);

  // Layer 3: Crisp 6-pointed ice crystals catching the light
  const ambientCrystal = createSnowLayer(
    140,
    { minX: -5.2, maxX: 5.2, minY: 0.1, maxY: 6.6, minZ: -3.4, maxZ: 5.4 },
    0.14,
    'crystal',
    0.52,
    0.34,
    0.72
  );
  group.add(ambientCrystal.points);

  const layers = [outdoorLayer, ambientSoft, ambientCrystal];
  let density: SnowDensity = 'gentle';

  const cycleDensity = (): SnowDensity => {
    const order: SnowDensity[] = ['gentle', 'heavy', 'off'];
    density = order[(order.indexOf(density) + 1) % order.length];
    return density;
  };

  const update = (elapsed: number, dt: number) => {
    const targetMult = density === 'heavy' ? 1.2 : density === 'gentle' ? 0.78 : 0.0;
    const speedMult = density === 'heavy' ? 1.45 : 1.0;

    for (let l = 0; l < layers.length; l++) {
      const layer = layers[l];
      const desiredOpacity = layer.baseOpacity * targetMult;
      layer.mat.opacity += (desiredOpacity - layer.mat.opacity) * Math.min(1, dt * 6);
      layer.points.visible = layer.mat.opacity > 0.01;
      if (!layer.points.visible) continue;

      const posAttr = layer.geo.getAttribute('position') as THREE.BufferAttribute;
      const b = layer.bounds;
      const spanX = b.maxX - b.minX;
      const spanZ = b.maxZ - b.minZ;
      const windX = l === 0 ? 0.35 : 0.08;

      for (let i = 0; i < layer.count; i++) {
        let x = posAttr.getX(i);
        let y = posAttr.getY(i);
        let z = posAttr.getZ(i);

        const spd = layer.speeds[i] * speedMult;
        const ph = layer.phases[i];

        y -= spd * dt;
        x += (windX + Math.sin(elapsed * 0.85 + ph) * 0.22) * dt;
        z += Math.cos(elapsed * 0.7 + ph * 1.3) * 0.14 * dt;

        if (y < b.minY) {
          y = b.maxY;
          x = b.minX + Math.random() * spanX;
          z = b.minZ + Math.random() * spanZ;
        }
        if (x > b.maxX) x = b.minX;
        else if (x < b.minX) x = b.maxX;

        posAttr.setXYZ(i, x, y, z);
      }
      posAttr.needsUpdate = true;
    }
  };

  return {
    group,
    get density() {
      return density;
    },
    cycleDensity,
    update,
  };
}
