import * as THREE from 'three';
import { createBarkTexture, createCandyCaneTexture } from '../utils/textures';

export type TreeLightMode = 'warm' | 'festive' | 'music';

export interface ChristmasTreeRig {
  group: THREE.Group;
  starHitbox: THREE.Object3D;
  lightMode: TreeLightMode;
  cycleLightMode: () => TreeLightMode;
  update: (elapsed: number, dt: number, audioEnergy: number) => void;
}

interface FairyBulb {
  mesh: THREE.Mesh;
  mat: THREE.MeshStandardMaterial;
  baseColor: THREE.Color;
  phase: number;
  index: number;
}

export function createChristmasTree(position = new THREE.Vector3(0.65, 0, -1.15)): ChristmasTreeRig {
  const group = new THREE.Group();
  group.name = 'ChristmasTree';
  group.position.copy(position);

  // 1. Tree Skirt & Cast-Iron Stand
  const skirtMat = new THREE.MeshStandardMaterial({
    color: 0x8f1820,
    roughness: 0.85,
  });
  const skirt = new THREE.Mesh(new THREE.ConeGeometry(1.52, 0.11, 40), skirtMat);
  skirt.position.y = 0.055;
  skirt.receiveShadow = true;
  group.add(skirt);

  const skirtTrim = new THREE.Mesh(
    new THREE.TorusGeometry(1.51, 0.025, 10, 48),
    new THREE.MeshStandardMaterial({ color: 0xe0b965, roughness: 0.4, metalness: 0.65 })
  );
  skirtTrim.rotation.x = Math.PI / 2;
  skirtTrim.position.y = 0.025;
  group.add(skirtTrim);

  const standMat = new THREE.MeshStandardMaterial({ color: 0x1b1d20, roughness: 0.5, metalness: 0.7 });
  const standRing = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.16, 16), standMat);
  standRing.position.y = 0.14;
  group.add(standRing);

  // Bark Trunk
  const trunkMat = new THREE.MeshStandardMaterial({
    map: createBarkTexture(),
    roughness: 0.9,
  });
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.21, 1.35, 16), trunkMat);
  trunk.position.y = 0.68;
  trunk.castShadow = true;
  group.add(trunk);

  // 2. Sculpted Multi-Tier Pine Boughs (8 organic tiers with radial fronds & frost tips)
  const foliageGroup = new THREE.Group();
  group.add(foliageGroup);

  const foliageMats = [
    new THREE.MeshStandardMaterial({ color: 0x0e3b22, roughness: 0.84 }),
    new THREE.MeshStandardMaterial({ color: 0x164e2e, roughness: 0.82 }),
    new THREE.MeshStandardMaterial({ color: 0x1f5f3a, roughness: 0.8 }),
  ];
  const frostTipMat = new THREE.MeshStandardMaterial({
    color: 0x386e4c,
    roughness: 0.86,
  });

  const treeBaseY = 0.68;
  const treeTopY = 4.48;
  const maxRadius = 1.44;
  const tierCount = 8;

  // Inner core cone so there are zero see-through gaps
  const coreCone = new THREE.Mesh(
    new THREE.ConeGeometry(maxRadius * 0.76, treeTopY - treeBaseY - 0.15, 18),
    foliageMats[0]
  );
  coreCone.position.y = (treeBaseY + treeTopY) * 0.5;
  coreCone.castShadow = true;
  coreCone.receiveShadow = true;
  foliageGroup.add(coreCone);

  for (let t = 0; t < tierCount; t++) {
    const progress = t / (tierCount - 1); // 0 bottom -> 1 top
    const tierY = treeBaseY + progress * (treeTopY - treeBaseY - 0.32);
    const tierR = maxRadius * (1 - progress * 0.76);
    const boughCount = Math.max(8, Math.round(18 - progress * 9));

    // Main scalloped cone skirt per tier
    const tierCone = new THREE.Mesh(
      new THREE.ConeGeometry(tierR * 0.92, 0.78 - progress * 0.25, boughCount),
      foliageMats[t % foliageMats.length]
    );
    tierCone.position.y = tierY + 0.22;
    tierCone.rotation.y = t * 0.4;
    tierCone.castShadow = true;
    tierCone.receiveShadow = true;
    foliageGroup.add(tierCone);

    // Individual projecting pine bough fronds around the tier circumference
    for (let b = 0; b < boughCount; b++) {
      const angle = (b / boughCount) * Math.PI * 2 + t * 0.35;
      const boughLen = tierR * (0.48 + (b % 2) * 0.08);
      const boughRad = Math.max(0.085, 0.18 - progress * 0.08);

      const frond = new THREE.Mesh(
        new THREE.ConeGeometry(boughRad, boughLen, 7),
        foliageMats[(t + b) % foliageMats.length]
      );
      frond.castShadow = true;
      frond.receiveShadow = true;

      // Orient frond pointing outward and drooping slightly downward
      const rMid = tierR * 0.64;
      frond.position.set(
        Math.cos(angle) * rMid,
        tierY - 0.04 + (b % 2) * 0.04,
        Math.sin(angle) * rMid
      );
      frond.rotation.order = 'YXZ';
      frond.rotation.y = -angle + Math.PI / 2;
      frond.rotation.x = Math.PI * 0.62;
      foliageGroup.add(frond);

      // Subtle snow-frosted tip on every other outer bough
      if ((b + t) % 2 === 0 && t < tierCount - 1) {
        const tip = new THREE.Mesh(
          new THREE.ConeGeometry(boughRad * 0.48, boughLen * 0.28, 6),
          frostTipMat
        );
        tip.position.set(
          Math.cos(angle) * (tierR * 0.88),
          tierY - 0.12,
          Math.sin(angle) * (tierR * 0.88)
        );
        tip.rotation.order = 'YXZ';
        tip.rotation.y = -angle + Math.PI / 2;
        tip.rotation.x = Math.PI * 0.64;
        foliageGroup.add(tip);
      }
    }
  }

  // Helper to get exact outer cone surface radius at height y
  const radiusAtY = (y: number): number => {
    const p = THREE.MathUtils.clamp((y - treeBaseY) / (treeTopY - treeBaseY), 0, 1);
    return maxRadius * (1 - p * 0.84) + 0.04;
  };

  // 3. Dual Helical Garlands (Gold Tinsel + Crimson Velvet Ribbon)
  const buildHelixTube = (
    turns: number,
    phaseOffset: number,
    radiusOffset: number,
    tubeRadius: number,
    mat: THREE.Material
  ) => {
    const pts: THREE.Vector3[] = [];
    const steps = 110;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const y = treeBaseY + 0.15 + u * (treeTopY - treeBaseY - 0.45);
      const r = radiusAtY(y) + radiusOffset;
      const a = u * Math.PI * 2 * turns + phaseOffset;
      // Gentle swag drape between virtual pins
      const swag = Math.sin(u * Math.PI * 12) * 0.045;
      pts.push(new THREE.Vector3(Math.cos(a) * r, y - Math.abs(swag), Math.sin(a) * r));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 160, tubeRadius, 8, false), mat);
    mesh.castShadow = true;
    group.add(mesh);
  };

  const goldGarlandMat = new THREE.MeshStandardMaterial({
    color: 0xf1cc75,
    roughness: 0.28,
    metalness: 0.85,
  });
  const ribbonGarlandMat = new THREE.MeshStandardMaterial({
    color: 0xa61c24,
    roughness: 0.62,
    metalness: 0.12,
  });
  buildHelixTube(4.6, 0, -0.02, 0.036, goldGarlandMat);
  buildHelixTube(4.2, Math.PI, -0.03, 0.028, ribbonGarlandMat);

  // 4. Glossy Metallic Baubles, Candy Canes, Brass Bells & Mini Stars
  const ornamentGroup = new THREE.Group();
  group.add(ornamentGroup);

  const baubleColors = [0xc91e2a, 0xe7bd60, 0xdce4ee, 0x1b5299, 0xd4713a];
  const baubleMats = baubleColors.map(
    (c) =>
      new THREE.MeshPhysicalMaterial({
        color: c,
        roughness: 0.16,
        metalness: 0.72,
        clearcoat: 0.9,
        clearcoatRoughness: 0.12,
      })
  );
  const goldCapMat = new THREE.MeshStandardMaterial({
    color: 0xebd082,
    roughness: 0.25,
    metalness: 0.88,
  });

  const baubleGeo = new THREE.SphereGeometry(0.085, 18, 18);
  const capGeo = new THREE.CylinderGeometry(0.024, 0.028, 0.032, 10);

  const goldenAngle = 2.3999632;
  const baubleCount = 48;
  for (let i = 0; i < baubleCount; i++) {
    const u = (i + 0.5) / baubleCount;
    const y = treeBaseY + 0.18 + u * (treeTopY - treeBaseY - 0.55);
    const r = radiusAtY(y) - 0.04;
    const a = i * goldenAngle;

    const holder = new THREE.Group();
    holder.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
    const scale = 0.82 + ((i * 7) % 5) * 0.09;
    holder.scale.setScalar(scale);

    const ball = new THREE.Mesh(baubleGeo, baubleMats[i % baubleMats.length]);
    ball.castShadow = true;
    const cap = new THREE.Mesh(capGeo, goldCapMat);
    cap.position.y = 0.088;
    holder.add(ball, cap);
    ornamentGroup.add(holder);
  }

  // Candy Canes (10 sculpted spiral hooks)
  const candyTex = createCandyCaneTexture();
  const candyMat = new THREE.MeshStandardMaterial({ map: candyTex, roughness: 0.28 });
  const caneCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.14, 0),
    new THREE.Vector3(0, 0.06, 0),
    new THREE.Vector3(0.03, 0.11, 0),
    new THREE.Vector3(0.075, 0.1, 0),
    new THREE.Vector3(0.09, 0.05, 0),
  ]);
  const caneGeo = new THREE.TubeGeometry(caneCurve, 22, 0.019, 8, false);
  for (let i = 0; i < 10; i++) {
    const u = 0.12 + (i / 10) * 0.72;
    const y = treeBaseY + u * (treeTopY - treeBaseY - 0.4);
    const r = radiusAtY(y) - 0.01;
    const a = i * 1.9 + 0.6;
    const cane = new THREE.Mesh(caneGeo, candyMat);
    cane.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
    cane.rotation.y = -a + Math.PI / 2;
    ornamentGroup.add(cane);
  }

  // Brass Holiday Bells (10)
  const bellGeo = new THREE.ConeGeometry(0.055, 0.09, 14, 1, true);
  const bellMat = new THREE.MeshStandardMaterial({
    color: 0xe6be63,
    roughness: 0.24,
    metalness: 0.88,
    side: THREE.DoubleSide,
  });
  for (let i = 0; i < 10; i++) {
    const u = 0.08 + (i / 10) * 0.76;
    const y = treeBaseY + u * (treeTopY - treeBaseY - 0.4);
    const r = radiusAtY(y) - 0.02;
    const a = i * 2.15 + 1.4;
    const bell = new THREE.Mesh(bellGeo, bellMat);
    bell.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
    bell.rotation.z = (i % 2 === 0 ? 1 : -1) * 0.14;
    ornamentGroup.add(bell);
  }

  // 5. Glowing Fairy Light Bulbs (~84 bulbs spiraling up the tree)
  const bulbs: FairyBulb[] = [];
  const warmPalette = [0xffe09c, 0xffc86b, 0xfff1c9, 0xffaa4c];
  const festivePalette = [0xff4d5a, 0xffd166, 0x38d399, 0x56b4ff, 0xff8fab];
  const bulbSphereGeo = new THREE.SphereGeometry(0.036, 10, 10);

  const bulbCount = 84;
  for (let i = 0; i < bulbCount; i++) {
    const u = i / (bulbCount - 1);
    const y = treeBaseY + 0.1 + u * (treeTopY - treeBaseY - 0.3);
    const r = radiusAtY(y) + 0.015;
    const a = u * Math.PI * 2 * 6.5;

    const baseCol = new THREE.Color(warmPalette[i % warmPalette.length]);
    const mat = new THREE.MeshStandardMaterial({
      color: baseCol,
      emissive: baseCol,
      emissiveIntensity: 2.0,
      roughness: 0.15,
    });
    const mesh = new THREE.Mesh(bulbSphereGeo, mat);
    mesh.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
    group.add(mesh);

    bulbs.push({
      mesh,
      mat,
      baseColor: baseCol,
      phase: i * 0.63,
      index: i,
    });
  }

  // 6. Beveled 5-Point Golden Star Topper
  const starShape = new THREE.Shape();
  const outerR = 0.34;
  const innerR = 0.145;
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = (i * Math.PI) / 5 + Math.PI / 2;
    const sx = Math.cos(a) * r;
    const sy = Math.sin(a) * r;
    if (i === 0) starShape.moveTo(sx, sy);
    else starShape.lineTo(sx, sy);
  }
  starShape.closePath();

  const starGeo = new THREE.ExtrudeGeometry(starShape, {
    depth: 0.06,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.022,
    bevelSegments: 3,
  });
  starGeo.center();

  const starMat = new THREE.MeshStandardMaterial({
    color: 0xffdf80,
    emissive: 0xffb838,
    emissiveIntensity: 2.1,
    roughness: 0.2,
    metalness: 0.78,
  });

  const starGroup = new THREE.Group();
  starGroup.name = 'TreeStar';
  starGroup.position.set(0, treeTopY + 0.12, 0);
  const starMesh = new THREE.Mesh(starGeo, starMat);
  starGroup.add(starMesh);

  // Subtle glowing halo ring around star
  const haloMat = new THREE.MeshBasicMaterial({
    color: 0xffd470,
    transparent: true,
    opacity: 0.34,
    side: THREE.DoubleSide,
  });
  const halo = new THREE.Mesh(new THREE.RingGeometry(0.36, 0.42, 32), haloMat);
  starGroup.add(halo);

  // Star warm point light
  const starLight = new THREE.PointLight(0xffcb6b, 2.1, 7.5, 1.8);
  starLight.position.set(0, 0.05, 0.12);
  starGroup.add(starLight);

  group.add(starGroup);

  // Subtle ambient warm tree light inside canopy
  const treeGlowLight = new THREE.PointLight(0xffbe66, 1.35, 5.8, 1.6);
  treeGlowLight.position.set(0, 2.3, 0.6);
  group.add(treeGlowLight);

  let lightMode: TreeLightMode = 'warm';

  const cycleLightMode = (): TreeLightMode => {
    const order: TreeLightMode[] = ['warm', 'festive', 'music'];
    const next = order[(order.indexOf(lightMode) + 1) % order.length];
    lightMode = next;
    return lightMode;
  };

  const festiveColorTmp = new THREE.Color();

  const update = (elapsed: number, _dt: number, audioEnergy: number) => {
    // Gentle star rotation & pulse
    starGroup.rotation.y = elapsed * 0.55;
    const starBoost = lightMode === 'music' ? audioEnergy * 1.4 : 0;
    starMat.emissiveIntensity = 1.9 + 0.4 * Math.sin(elapsed * 2.8) + starBoost;
    starLight.intensity = 1.9 + 0.35 * Math.sin(elapsed * 2.8) + starBoost * 0.8;
    haloMat.opacity = 0.24 + 0.12 * Math.sin(elapsed * 3.1);

    for (const b of bulbs) {
      if (lightMode === 'warm') {
        b.mat.color.copy(b.baseColor);
        b.mat.emissive.copy(b.baseColor);
        const wave = 0.5 + 0.5 * Math.sin(elapsed * 2.7 + b.phase);
        b.mat.emissiveIntensity = 1.1 + wave * 1.65;
      } else if (lightMode === 'festive') {
        const cHex = festivePalette[b.index % festivePalette.length];
        festiveColorTmp.setHex(cHex);
        b.mat.color.copy(festiveColorTmp);
        b.mat.emissive.copy(festiveColorTmp);
        const chase = 0.5 + 0.5 * Math.sin(elapsed * 4.8 - b.index * 0.42);
        b.mat.emissiveIntensity = 0.8 + chase * 2.1;
      } else {
        // Music-reactive rainbow/gold pulse
        const cHex = festivePalette[b.index % festivePalette.length];
        festiveColorTmp.setHex(cHex).lerp(b.baseColor, 0.35);
        b.mat.color.copy(festiveColorTmp);
        b.mat.emissive.copy(festiveColorTmp);
        const beatWave = 0.5 + 0.5 * Math.sin(elapsed * 5.2 + b.index * 0.35);
        b.mat.emissiveIntensity = 0.75 + beatWave * 0.9 + audioEnergy * 2.5;
      }
    }

    treeGlowLight.intensity = 1.2 + (lightMode === 'music' ? audioEnergy * 1.3 : 0.15 * Math.sin(elapsed * 2.0));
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
