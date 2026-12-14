import * as THREE from 'three';
import {
  createBarkTexture,
  createCandyCaneTexture,
  createOrnamentTexture,
  createPineBoughTexture,
} from '../utils/textures';

export type TreeLightMode = 'warm' | 'festive' | 'music';

export interface ChristmasTreeRig {
  group: THREE.Group;
  starHitbox: THREE.Object3D;
  lightMode: TreeLightMode;
  cycleLightMode: () => TreeLightMode;
  update: (elapsed: number, dt: number, audioEnergy: number) => void;
}

interface FairyBulb {
  mat: THREE.MeshStandardMaterial;
  baseColor: THREE.Color;
  phase: number;
  index: number;
}

/**
 * Creates an arched, crossed 3D pine sprig geometry (origin at stem base, extending along +Z).
 * Two intersecting curved planes (V-wing + tilted cross-plane) prevent flat paper look from any angle.
 */
function createPineSprigGeometry(): THREE.BufferGeometry {
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  let vOffset = 0;

  const addCurvedSheet = (tiltAngle: number, vLift: number) => {
    const segsZ = 3;
    const segsX = 2; // left (-0.5), center (0), right (+0.5)
    const cosT = Math.cos(tiltAngle);
    const sinT = Math.sin(tiltAngle);

    for (let iz = 0; iz <= segsZ; iz++) {
      const tz = iz / segsZ; // 0 at stem -> 1 at tip
      const z = tz;
      const archY = Math.sin(tz * Math.PI) * 0.075 - tz * 0.04;

      for (let ix = 0; ix <= segsX; ix++) {
        const tx = ix / segsX; // 0, 0.5, 1
        const localX = (tx - 0.5) * 0.96;
        // Subtle V-fold upward at outer edges
        const localY = Math.abs(tx - 0.5) * vLift;

        const rx = localX * cosT - localY * sinT;
        const ry = localX * sinT + localY * cosT + archY;

        positions.push(rx, ry, z);
        normals.push(-sinT * 0.3, cosT, 0.15);
        // Canvas top (v=1) is tip, bottom (v=0) is stem
        uvs.push(tx, tz);
      }
    }

    const rowStride = segsX + 1;
    for (let iz = 0; iz < segsZ; iz++) {
      for (let ix = 0; ix < segsX; ix++) {
        const a = vOffset + iz * rowStride + ix;
        const b = a + 1;
        const c = a + rowStride;
        const d = c + 1;
        indices.push(a, c, b, b, c, d);
      }
    }
    vOffset += (segsZ + 1) * (segsX + 1);
  };

  // Primary horizontal V-winged bough + tilted diagonal fin for 360° volumetric fullness
  addCurvedSheet(0.0, 0.14);
  addCurvedSheet(0.62, 0.06);
  addCurvedSheet(-0.62, 0.06);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds a sculpted crimson velvet ribbon bow with two loops, knot & tails.
 */
function createVelvetBow(mat: THREE.Material): THREE.Group {
  const bow = new THREE.Group();
  for (const side of [-1, 1]) {
    const loop = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.016, 8, 16), mat);
    loop.position.set(side * 0.042, 0.01, 0);
    loop.rotation.y = side * 0.35;
    loop.scale.set(1.25, 0.78, 0.65);
    bow.add(loop);

    const tailCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.012, -0.01, 0.005),
      new THREE.Vector3(side * 0.038, -0.075, 0.02),
      new THREE.Vector3(side * 0.055, -0.14, 0.01),
    ]);
    const tail = new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 10, 0.013, 6, false), mat);
    bow.add(tail);
  }
  const knot = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 10), mat);
  bow.add(knot);
  return bow;
}

/**
 * Builds a natural layered pinecone with frost dusting.
 */
function createPinecone(woodMat: THREE.Material, frostMat: THREE.Material): THREE.Group {
  const cone = new THREE.Group();
  const layers = [
    { y: 0.032, r: 0.022, h: 0.032 },
    { y: 0.008, r: 0.03, h: 0.036 },
    { y: -0.018, r: 0.028, h: 0.036 },
    { y: -0.042, r: 0.02, h: 0.032 },
  ];
  for (const l of layers) {
    const tier = new THREE.Mesh(new THREE.ConeGeometry(l.r, l.h, 8), woodMat);
    tier.position.y = l.y;
    tier.rotation.x = Math.PI; // Scales point downward
    cone.add(tier);
  }
  const frostCap = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), frostMat);
  frostCap.scale.set(1.1, 0.5, 1.1);
  frostCap.position.y = 0.042;
  cone.add(frostCap);
  return cone;
}

export function createChristmasTree(position = new THREE.Vector3(0.65, 0, -1.15)): ChristmasTreeRig {
  const group = new THREE.Group();
  group.name = 'ChristmasTree';
  group.position.copy(position);

  // =========================================================================
  // 1. Velvet Tree Skirt, Cast-Iron Stand & Gnarled Trunk + Interior Limbs
  // =========================================================================
  const skirtMat = new THREE.MeshStandardMaterial({ color: 0x8a161e, roughness: 0.88 });
  const skirt = new THREE.Mesh(new THREE.ConeGeometry(1.56, 0.11, 44), skirtMat);
  skirt.position.y = 0.055;
  skirt.receiveShadow = true;
  group.add(skirt);

  const skirtTrim = new THREE.Mesh(
    new THREE.TorusGeometry(1.55, 0.024, 10, 52),
    new THREE.MeshStandardMaterial({ color: 0xdfb764, roughness: 0.36, metalness: 0.72 })
  );
  skirtTrim.rotation.x = Math.PI / 2;
  skirtTrim.position.y = 0.022;
  group.add(skirtTrim);

  const standMat = new THREE.MeshStandardMaterial({ color: 0x1a1c20, roughness: 0.5, metalness: 0.75 });
  const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.35, 0.17, 16), standMat);
  stand.position.y = 0.14;
  group.add(stand);

  const barkMat = new THREE.MeshStandardMaterial({
    map: createBarkTexture(),
    roughness: 0.92,
  });
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.21, 3.85, 16), barkMat);
  trunk.position.y = 1.98;
  trunk.castShadow = true;
  group.add(trunk);

  const treeBaseY = 0.62;
  const treeTopY = 4.46;
  const maxRadius = 1.5;

  const radiusAtY = (y: number): number => {
    const p = THREE.MathUtils.clamp((y - treeBaseY) / (treeTopY - treeBaseY), 0, 1);
    // Natural Norwegian spruce silhouette: full broad skirt tapering gracefully to spire
    return maxRadius * Math.pow(1 - p * 0.92, 0.88) + 0.03;
  };

  // Narrow deep-shadowed inner core (keeps interior depth without exposing any cone edges)
  const innerShadowCore = new THREE.Mesh(
    new THREE.ConeGeometry(maxRadius * 0.44, treeTopY - treeBaseY - 0.55, 14),
    new THREE.MeshStandardMaterial({ color: 0x071d10, roughness: 0.95 })
  );
  innerShadowCore.position.y = (treeBaseY + treeTopY) * 0.48;
  innerShadowCore.castShadow = true;
  group.add(innerShadowCore);

  // Dark woody radiating interior limbs
  for (let t = 0; t < 11; t++) {
    const p = t / 10;
    const y = treeBaseY + 0.12 + p * (treeTopY - treeBaseY - 0.55);
    const r = radiusAtY(y) * 0.72;
    const limbCount = Math.max(5, Math.round(10 - p * 5));
    for (let b = 0; b < limbCount; b++) {
      const a = (b / limbCount) * Math.PI * 2 + t * 0.6;
      const limb = new THREE.Mesh(
        new THREE.CylinderGeometry(0.012, 0.028 * (1 - p * 0.5), r, 6),
        barkMat
      );
      limb.position.set(Math.cos(a) * (r * 0.45), y, Math.sin(a) * (r * 0.45));
      limb.rotation.order = 'YXZ';
      limb.rotation.y = -a + Math.PI / 2;
      limb.rotation.x = Math.PI * 0.46;
      group.add(limb);
    }
  }

  // =========================================================================
  // 2. ~1,370 Instanced Botanical Pine Sprays (Feathery Real Foliage)
  // =========================================================================
  const sprigGeo = createPineSprigGeometry();
  const greenBoughMat = new THREE.MeshStandardMaterial({
    map: createPineBoughTexture(false),
    alphaTest: 0.36,
    side: THREE.DoubleSide,
    roughness: 0.78,
    metalness: 0.02,
  });
  const frostBoughMat = new THREE.MeshStandardMaterial({
    map: createPineBoughTexture(true),
    alphaTest: 0.36,
    side: THREE.DoubleSide,
    roughness: 0.82,
    metalness: 0.02,
  });

  interface SprigTransform {
    pos: THREE.Vector3;
    quat: THREE.Quaternion;
    scale: THREE.Vector3;
    color: THREE.Color;
  }

  const greenSprigs: SprigTransform[] = [];
  const frostSprigs: SprigTransform[] = [];

  // Deterministic pseudo-random generator so tree shape is balanced & repeatable
  let seed = 2026;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  const tierCount = 15;
  const tmpEuler = new THREE.Euler(0, 0, 0, 'YXZ');
  const tintPalette = [0xffffff, 0xe8f5eb, 0xd8ebdd, 0xf2faf4];

  for (let t = 0; t < tierCount; t++) {
    const p = t / (tierCount - 1);
    const y = treeBaseY + p * (treeTopY - treeBaseY - 0.14);
    const tierR = radiusAtY(y);
    const mainBranches = Math.max(7, Math.round(24 - p * 16));

    // Inner & mid-ring lush sprays + outer feathery sprays
    for (let ring = 0; ring < 2; ring++) {
      const count = ring === 0 ? mainBranches : Math.max(6, Math.round(mainBranches * 1.15));
      for (let b = 0; b < count; b++) {
        const angle = (b / count) * Math.PI * 2 + t * 0.48 + ring * 0.24 + (rand() - 0.5) * 0.16;
        const rStart = ring === 0 ? tierR * 0.16 : tierR * 0.36;
        const len = (tierR - rStart) * (ring === 0 ? 0.88 : 0.74) * (0.9 + rand() * 0.24);
        const widthScale = Math.max(0.24, len * (0.68 + rand() * 0.2));

        // Main sprig pointing outward with natural slight downward droop
        const droop = 0.22 + (1 - p) * 0.24 + (rand() - 0.5) * 0.1;
        const roll = (rand() - 0.5) * 0.45;

        tmpEuler.set(droop, -angle + Math.PI / 2, roll);
        const quat = new THREE.Quaternion().setFromEuler(tmpEuler);
        const pos = new THREE.Vector3(
          Math.cos(angle) * rStart,
          y + (rand() - 0.5) * 0.1,
          Math.sin(angle) * rStart
        );
        const scale = new THREE.Vector3(widthScale, widthScale * 0.9, Math.max(0.26, len));
        const col = new THREE.Color(tintPalette[(rand() * tintPalette.length) | 0]);

        const isFrost = ring === 1 && rand() > 0.62;
        (isFrost ? frostSprigs : greenSprigs).push({ pos, quat, scale, color: col });

        // Sub-lateral secondary sprays fanning left/right off main branches for dense organic silhouette
        if (ring === 1 && p < 0.9) {
          for (const side of [-1, 1]) {
            if (rand() < 0.25) continue;
            const subAngle = angle + side * (0.28 + rand() * 0.18);
            const subR = tierR * (0.45 + rand() * 0.18);
            const subLen = (tierR - subR) * 0.82 * (0.85 + rand() * 0.25);
            const subW = Math.max(0.2, subLen * 0.75);

            tmpEuler.set(droop + 0.08, -subAngle + Math.PI / 2, side * 0.28 + (rand() - 0.5) * 0.2);
            const subQuat = new THREE.Quaternion().setFromEuler(tmpEuler);
            const subPos = new THREE.Vector3(
              Math.cos(subAngle) * subR,
              y - 0.04 + (rand() - 0.5) * 0.08,
              Math.sin(subAngle) * subR
            );
            const subScale = new THREE.Vector3(subW, subW * 0.85, Math.max(0.22, subLen));
            const subCol = new THREE.Color(tintPalette[(rand() * tintPalette.length) | 0]);
            (rand() > 0.68 ? frostSprigs : greenSprigs).push({
              pos: subPos,
              quat: subQuat,
              scale: subScale,
              color: subCol,
            });
          }
        }
      }
    }
  }

  // Crown spire tuft at the very top
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    tmpEuler.set(-0.95, -a + Math.PI / 2, 0);
    greenSprigs.push({
      pos: new THREE.Vector3(Math.cos(a) * 0.03, treeTopY - 0.22, Math.sin(a) * 0.03),
      quat: new THREE.Quaternion().setFromEuler(tmpEuler),
      scale: new THREE.Vector3(0.18, 0.18, 0.34),
      color: new THREE.Color(0xffffff),
    });
  }

  const buildSprigInstancedMesh = (items: SprigTransform[], mat: THREE.Material) => {
    const mesh = new THREE.InstancedMesh(sprigGeo, mat, items.length);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    const m4 = new THREE.Matrix4();
    items.forEach((it, idx) => {
      m4.compose(it.pos, it.quat, it.scale);
      mesh.setMatrixAt(idx, m4);
      mesh.setColorAt(idx, it.color);
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    return mesh;
  };

  group.add(buildSprigInstancedMesh(greenSprigs, greenBoughMat));
  group.add(buildSprigInstancedMesh(frostSprigs, frostBoughMat));

  // =========================================================================
  // 3. Delicate Champagne-Gold Beaded Garland (Instanced Metallic Pearls)
  // =========================================================================
  const pearlMat = new THREE.MeshStandardMaterial({
    color: 0xf1cf7a,
    roughness: 0.22,
    metalness: 0.88,
  });
  const pearlGeo = new THREE.SphereGeometry(0.022, 8, 8);
  const pearlCount = 340;
  const pearlMesh = new THREE.InstancedMesh(pearlGeo, pearlMat, pearlCount);
  pearlMesh.castShadow = true;
  const pMat4 = new THREE.Matrix4();
  const pPos = new THREE.Vector3();
  const pQuat = new THREE.Quaternion();
  const pScale = new THREE.Vector3(1, 1, 1);

  for (let i = 0; i < pearlCount; i++) {
    const u = i / (pearlCount - 1);
    const y = treeBaseY + 0.22 + u * (treeTopY - treeBaseY - 0.48);
    const swag = Math.abs(Math.sin(u * Math.PI * 18)) * 0.065;
    const r = radiusAtY(y) - 0.02;
    const a = u * Math.PI * 2 * 5.2;
    pPos.set(Math.cos(a) * r, y - swag, Math.sin(a) * r);
    const s = 1.05 - u * 0.28;
    pScale.setScalar(s);
    pMat4.compose(pPos, pQuat, pScale);
    pearlMesh.setMatrixAt(i, pMat4);
  }
  pearlMesh.instanceMatrix.needsUpdate = true;
  group.add(pearlMesh);

  // =========================================================================
  // 4. Artisanal Glass Baubles, Velvet Bows, Pinecones, Icicles, Candy Canes & Bells
  // =========================================================================
  const ornamentGroup = new THREE.Group();
  group.add(ornamentGroup);

  const ornamentTextures = [0, 1, 2].map((v) => createOrnamentTexture(v));
  const baubleMats = [
    new THREE.MeshPhysicalMaterial({ map: ornamentTextures[0], roughness: 0.14, metalness: 0.45, clearcoat: 0.92 }),
    new THREE.MeshPhysicalMaterial({ map: ornamentTextures[1], roughness: 0.16, metalness: 0.65, clearcoat: 0.9 }),
    new THREE.MeshPhysicalMaterial({ map: ornamentTextures[2], roughness: 0.15, metalness: 0.45, clearcoat: 0.92 }),
    new THREE.MeshPhysicalMaterial({ color: 0xd4222c, roughness: 0.14, metalness: 0.68, clearcoat: 0.95 }),
    new THREE.MeshPhysicalMaterial({ color: 0xdde5ef, roughness: 0.14, metalness: 0.82, clearcoat: 0.95 }),
  ];
  const brassCapMat = new THREE.MeshStandardMaterial({ color: 0xebd082, roughness: 0.24, metalness: 0.88 });
  const baubleGeo = new THREE.SphereGeometry(0.082, 18, 18);
  const capGeo = new THREE.CylinderGeometry(0.022, 0.026, 0.03, 10);
  const goldenAngle = 2.3999632;

  for (let i = 0; i < 54; i++) {
    const u = (i + 0.5) / 54;
    const y = treeBaseY + 0.2 + u * (treeTopY - treeBaseY - 0.52);
    const r = radiusAtY(y) - 0.05;
    const a = i * goldenAngle;

    const holder = new THREE.Group();
    holder.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
    holder.scale.setScalar(0.78 + ((i * 5) % 5) * 0.085);

    const ball = new THREE.Mesh(baubleGeo, baubleMats[i % baubleMats.length]);
    ball.castShadow = true;
    const cap = new THREE.Mesh(capGeo, brassCapMat);
    cap.position.y = 0.084;
    holder.add(ball, cap);
    ornamentGroup.add(holder);
  }

  // 12 Sculpted Crimson Velvet Ribbon Bows
  const velvetBowMat = new THREE.MeshStandardMaterial({ color: 0x9b1820, roughness: 0.72 });
  for (let i = 0; i < 12; i++) {
    const u = 0.1 + (i / 12) * 0.74;
    const y = treeBaseY + u * (treeTopY - treeBaseY - 0.4);
    const r = radiusAtY(y) - 0.01;
    const a = i * 2.45 + 0.4;
    const bow = createVelvetBow(velvetBowMat);
    bow.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
    bow.rotation.y = -a + Math.PI / 2;
    ornamentGroup.add(bow);
  }

  // 14 Natural Snow-Dusted Pinecones
  const pineconeWoodMat = new THREE.MeshStandardMaterial({ color: 0x5c3a22, roughness: 0.88 });
  const coneFrostMat = new THREE.MeshStandardMaterial({ color: 0xe6eff6, roughness: 0.9 });
  for (let i = 0; i < 14; i++) {
    const u = 0.08 + (i / 14) * 0.76;
    const y = treeBaseY + u * (treeTopY - treeBaseY - 0.42);
    const r = radiusAtY(y) - 0.04;
    const a = i * 1.92 + 0.9;
    const pc = createPinecone(pineconeWoodMat, coneFrostMat);
    pc.position.set(Math.cos(a) * r, y - 0.04, Math.sin(a) * r);
    pc.rotation.z = (i % 2 === 0 ? 1 : -1) * 0.12;
    ornamentGroup.add(pc);
  }

  // 12 Faceted Crystal Glass Icicles
  const icicleMat = new THREE.MeshPhysicalMaterial({
    color: 0xdff2ff,
    transparent: true,
    opacity: 0.72,
    roughness: 0.08,
    metalness: 0.1,
    clearcoat: 1.0,
  });
  const icicleGeo = new THREE.ConeGeometry(0.018, 0.18, 6);
  for (let i = 0; i < 12; i++) {
    const u = 0.14 + (i / 12) * 0.72;
    const y = treeBaseY + u * (treeTopY - treeBaseY - 0.4);
    const r = radiusAtY(y) - 0.01;
    const a = i * 2.7 + 1.2;
    const icicle = new THREE.Mesh(icicleGeo, icicleMat);
    icicle.position.set(Math.cos(a) * r, y - 0.1, Math.sin(a) * r);
    icicle.rotation.x = Math.PI;
    ornamentGroup.add(icicle);
  }

  // 12 Spiral Candy Canes
  const candyTex = createCandyCaneTexture();
  const candyMat = new THREE.MeshStandardMaterial({ map: candyTex, roughness: 0.28 });
  const caneCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.13, 0),
    new THREE.Vector3(0, 0.05, 0),
    new THREE.Vector3(0.03, 0.1, 0),
    new THREE.Vector3(0.072, 0.09, 0),
    new THREE.Vector3(0.086, 0.04, 0),
  ]);
  const caneGeo = new THREE.TubeGeometry(caneCurve, 20, 0.018, 8, false);
  for (let i = 0; i < 12; i++) {
    const u = 0.1 + (i / 12) * 0.72;
    const y = treeBaseY + u * (treeTopY - treeBaseY - 0.42);
    const r = radiusAtY(y) - 0.02;
    const a = i * 1.85 + 0.35;
    const cane = new THREE.Mesh(caneGeo, candyMat);
    cane.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
    cane.rotation.y = -a + Math.PI / 2;
    ornamentGroup.add(cane);
  }

  // 10 Vintage Brass Bells
  const bellGeo = new THREE.ConeGeometry(0.05, 0.085, 14, 1, true);
  const bellMat = new THREE.MeshStandardMaterial({
    color: 0xe6be63,
    roughness: 0.24,
    metalness: 0.88,
    side: THREE.DoubleSide,
  });
  for (let i = 0; i < 10; i++) {
    const u = 0.09 + (i / 10) * 0.74;
    const y = treeBaseY + u * (treeTopY - treeBaseY - 0.4);
    const r = radiusAtY(y) - 0.03;
    const a = i * 2.25 + 1.5;
    const bell = new THREE.Mesh(bellGeo, bellMat);
    bell.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
    bell.rotation.z = (i % 2 === 0 ? 1 : -1) * 0.14;
    ornamentGroup.add(bell);
  }

  // =========================================================================
  // 5. 140 Micro Fairy Light Bulbs (Nestled Deep & On Tips)
  // =========================================================================
  const bulbs: FairyBulb[] = [];
  const warmPalette = [0xffe09c, 0xffc86b, 0xfff1c9, 0xffaa4c];
  const festivePalette = [0xff4d5a, 0xffd166, 0x38d399, 0x56b4ff, 0xff8fab];
  const bulbSphereGeo = new THREE.SphereGeometry(0.028, 8, 8);

  const bulbCount = 140;
  for (let i = 0; i < bulbCount; i++) {
    const u = i / (bulbCount - 1);
    const y = treeBaseY + 0.14 + u * (treeTopY - treeBaseY - 0.34);
    // Alternate between inner branch depth and outer needles for genuine layered glow
    const depthOffset = i % 2 === 0 ? 0.0 : -0.18;
    const r = Math.max(0.12, radiusAtY(y) + depthOffset);
    const a = u * Math.PI * 2 * 8.5 + (i % 2) * 0.4;

    const baseCol = new THREE.Color(warmPalette[i % warmPalette.length]);
    const mat = new THREE.MeshStandardMaterial({
      color: baseCol,
      emissive: baseCol,
      emissiveIntensity: 2.1,
      roughness: 0.15,
    });
    const mesh = new THREE.Mesh(bulbSphereGeo, mat);
    mesh.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
    group.add(mesh);

    bulbs.push({ mat, baseColor: baseCol, phase: i * 0.57, index: i });
  }

  // =========================================================================
  // 6. Layered Filigree Golden Star Topper
  // =========================================================================
  const starShape = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? 0.34 : 0.145;
    const a = (i * Math.PI) / 5 + Math.PI / 2;
    const sx = Math.cos(a) * r;
    const sy = Math.sin(a) * r;
    if (i === 0) starShape.moveTo(sx, sy);
    else starShape.lineTo(sx, sy);
  }
  starShape.closePath();

  const starGeo = new THREE.ExtrudeGeometry(starShape, {
    depth: 0.055,
    bevelEnabled: true,
    bevelThickness: 0.024,
    bevelSize: 0.02,
    bevelSegments: 3,
  });
  starGeo.center();

  const starMat = new THREE.MeshStandardMaterial({
    color: 0xffdf80,
    emissive: 0xffb838,
    emissiveIntensity: 2.1,
    roughness: 0.2,
    metalness: 0.82,
  });

  const starGroup = new THREE.Group();
  starGroup.name = 'TreeStar';
  starGroup.position.set(0, treeTopY + 0.14, 0);

  const starMesh = new THREE.Mesh(starGeo, starMat);
  const innerStar = new THREE.Mesh(starGeo, starMat);
  innerStar.scale.set(0.55, 0.55, 1.35);
  innerStar.rotation.z = Math.PI / 5;

  const finialMount = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.045, 0.22, 12), brassCapMat);
  finialMount.position.y = -0.26;

  const haloMat = new THREE.MeshBasicMaterial({
    color: 0xffd470,
    transparent: true,
    opacity: 0.3,
    side: THREE.DoubleSide,
  });
  const halo = new THREE.Mesh(new THREE.RingGeometry(0.37, 0.42, 32), haloMat);

  const starLight = new THREE.PointLight(0xffcb6b, 2.2, 7.8, 1.75);
  starLight.position.set(0, 0.05, 0.12);

  starGroup.add(starMesh, innerStar, finialMount, halo, starLight);
  group.add(starGroup);

  const treeGlowLight = new THREE.PointLight(0xffbe66, 1.45, 6.2, 1.55);
  treeGlowLight.position.set(0, 2.35, 0.65);
  group.add(treeGlowLight);

  let lightMode: TreeLightMode = 'warm';

  const cycleLightMode = (): TreeLightMode => {
    const order: TreeLightMode[] = ['warm', 'festive', 'music'];
    lightMode = order[(order.indexOf(lightMode) + 1) % order.length];
    return lightMode;
  };

  const festiveColorTmp = new THREE.Color();

  const update = (elapsed: number, _dt: number, audioEnergy: number) => {
    starGroup.rotation.y = elapsed * 0.52;
    const starBoost = lightMode === 'music' ? audioEnergy * 1.4 : 0;
    starMat.emissiveIntensity = 1.9 + 0.4 * Math.sin(elapsed * 2.8) + starBoost;
    starLight.intensity = 1.95 + 0.35 * Math.sin(elapsed * 2.8) + starBoost * 0.8;
    haloMat.opacity = 0.22 + 0.11 * Math.sin(elapsed * 3.1);

    for (const b of bulbs) {
      if (lightMode === 'warm') {
        b.mat.color.copy(b.baseColor);
        b.mat.emissive.copy(b.baseColor);
        const wave = 0.5 + 0.5 * Math.sin(elapsed * 2.7 + b.phase);
        b.mat.emissiveIntensity = 1.15 + wave * 1.65;
      } else if (lightMode === 'festive') {
        const cHex = festivePalette[b.index % festivePalette.length];
        festiveColorTmp.setHex(cHex);
        b.mat.color.copy(festiveColorTmp);
        b.mat.emissive.copy(festiveColorTmp);
        const chase = 0.5 + 0.5 * Math.sin(elapsed * 4.8 - b.index * 0.38);
        b.mat.emissiveIntensity = 0.85 + chase * 2.1;
      } else {
        const cHex = festivePalette[b.index % festivePalette.length];
        festiveColorTmp.setHex(cHex).lerp(b.baseColor, 0.35);
        b.mat.color.copy(festiveColorTmp);
        b.mat.emissive.copy(festiveColorTmp);
        const beatWave = 0.5 + 0.5 * Math.sin(elapsed * 5.2 + b.index * 0.32);
        b.mat.emissiveIntensity = 0.8 + beatWave * 0.9 + audioEnergy * 2.5;
      }
    }

    treeGlowLight.intensity = 1.3 + (lightMode === 'music' ? audioEnergy * 1.3 : 0.15 * Math.sin(elapsed * 2.0));
  };

  return {
    group,
    starHitbox: starGroup,
    get lightMode() {
      return lightMode;
    },
    cycleLightMode,
    update,
  };
}
