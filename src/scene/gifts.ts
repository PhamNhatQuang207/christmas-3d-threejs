import * as THREE from 'three';
import { createSnowflakeTexture, createWrappingPaperTexture } from '../utils/textures';
import { drawRandomGiftReward, type GiftReward } from '../data/giftRewards';

export interface OpenedGiftResult {
  boxId: number;
  alreadyOpened: boolean;
  reward: GiftReward;
  openedCount: number;
  totalCount: number;
}

export interface GiftsRig {
  group: THREE.Group;
  giftBoxes: THREE.Group[];
  totalCount: number;
  getOpenedCount: () => number;
  isGiftOpened: (obj: THREE.Object3D) => boolean;
  openGift: (obj: THREE.Object3D) => OpenedGiftResult | null;
  openRandomUnopenedGift: () => OpenedGiftResult | null;
  rewrapAllGifts: () => void;
  update: (dt: number) => void;
}

interface GiftSpec {
  x: number;
  y?: number;
  z: number;
  w: number;
  h: number;
  d: number;
  rotY: number;
  wrapVariant: number;
  ribbonColor: number;
  cylindrical?: boolean;
}

interface GiftBoxRuntime {
  id: number;
  box: THREE.Group;
  lidPivot: THREE.Group;
  innerGlowMat: THREE.MeshStandardMaterial;
  baseY: number;
  topY: number;
  opened: boolean;
  reward: GiftReward | null;
  lidProgress: number;
  bounceTime: number;
  bounceActive: boolean;
}

interface SparkleParticle {
  sprite: THREE.Sprite;
  mat: THREE.SpriteMaterial;
  age: number;
  maxAge: number;
  vx: number;
  vy: number;
  vz: number;
  baseScale: number;
}

const MAX_LID_ANGLE = -1.52;

function createSingleGift(spec: GiftSpec): {
  boxGroup: THREE.Group;
  lidPivot: THREE.Group;
  innerGlowMat: THREE.MeshStandardMaterial;
} {
  const boxGroup = new THREE.Group();
  boxGroup.name = 'GiftBox';
  boxGroup.position.set(spec.x, spec.y ?? 0, spec.z);
  boxGroup.rotation.y = spec.rotY;

  const wrapMat = new THREE.MeshStandardMaterial({
    map: createWrappingPaperTexture(spec.wrapVariant),
    roughness: 0.45,
    metalness: 0.05,
  });
  const ribbonMat = new THREE.MeshStandardMaterial({
    color: spec.ribbonColor,
    roughness: 0.34,
    metalness: 0.25,
  });
  const velvetInnerMat = new THREE.MeshStandardMaterial({
    color: 0x261216,
    roughness: 0.9,
    metalness: 0.04,
  });
  const innerGlowMat = new THREE.MeshStandardMaterial({
    color: 0xffe4a8,
    emissive: 0xffcf70,
    emissiveIntensity: 0,
    roughness: 0.3,
  });

  const lidPivot = new THREE.Group();
  const lidH = Math.min(0.055, spec.h * 0.22);
  const baseH = Math.max(0.08, spec.h - lidH * 0.6);

  if (spec.cylindrical) {
    const r = spec.w / 2;
    const body = new THREE.Mesh(new THREE.CylinderGeometry(r, r, baseH, 24), wrapMat);
    body.position.y = baseH / 2;
    body.castShadow = true;
    body.receiveShadow = true;
    boxGroup.add(body);

    const band = new THREE.Mesh(
      new THREE.CylinderGeometry(r + 0.012, r + 0.012, Math.min(0.045, baseH * 0.22), 24),
      ribbonMat
    );
    band.position.y = baseH * 0.52;
    boxGroup.add(band);

    // Velvet top interior + glowing gift core
    const velvetDisc = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.86, r * 0.86, 0.01, 20), velvetInnerMat);
    velvetDisc.position.y = baseH - 0.002;
    const glowDisc = new THREE.Mesh(new THREE.CircleGeometry(r * 0.72, 20), innerGlowMat);
    glowDisc.rotation.x = -Math.PI / 2;
    glowDisc.position.y = baseH + 0.004;
    boxGroup.add(velvetDisc, glowDisc);

    // Hinged lid on back rim (local -Z)
    lidPivot.position.set(0, baseH, -r);
    const lidCap = new THREE.Mesh(new THREE.CylinderGeometry(r + 0.015, r + 0.015, lidH, 24), wrapMat);
    lidCap.position.set(0, lidH * 0.35, r);
    lidCap.castShadow = true;
    lidPivot.add(lidCap);

    const lidTopRibA = new THREE.Mesh(
      new THREE.BoxGeometry(r * 0.24, 0.012, (r + 0.016) * 2),
      ribbonMat
    );
    lidTopRibA.position.set(0, lidH * 0.85, r);
    const lidTopRibB = new THREE.Mesh(
      new THREE.BoxGeometry((r + 0.016) * 2, 0.012, r * 0.24),
      ribbonMat
    );
    lidTopRibB.position.set(0, lidH * 0.85, r);
    lidPivot.add(lidTopRibA, lidTopRibB);
  } else {
    const body = new THREE.Mesh(new THREE.BoxGeometry(spec.w, baseH, spec.d), wrapMat);
    body.position.y = baseH / 2;
    body.castShadow = true;
    body.receiveShadow = true;
    boxGroup.add(body);

    const ribW = Math.min(spec.w, spec.d) * 0.16;
    const ribA = new THREE.Mesh(
      new THREE.BoxGeometry(ribW, baseH + 0.006, spec.d + 0.012),
      ribbonMat
    );
    ribA.position.y = baseH / 2;
    const ribB = new THREE.Mesh(
      new THREE.BoxGeometry(spec.w + 0.012, baseH + 0.006, ribW),
      ribbonMat
    );
    ribB.position.y = baseH / 2;
    boxGroup.add(ribA, ribB);

    // Velvet interior trim & warm reveal glow when lid swings open
    const velvetPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(spec.w * 0.86, spec.d * 0.86),
      velvetInnerMat
    );
    velvetPlane.rotation.x = -Math.PI / 2;
    velvetPlane.position.y = baseH + 0.002;
    const glowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(spec.w * 0.7, spec.d * 0.7),
      innerGlowMat
    );
    glowPlane.rotation.x = -Math.PI / 2;
    glowPlane.position.y = baseH + 0.004;
    boxGroup.add(velvetPlane, glowPlane);

    // Hinged lid on back edge (local -Z)
    lidPivot.position.set(0, baseH, -spec.d / 2);
    const lidCap = new THREE.Mesh(
      new THREE.BoxGeometry(spec.w + 0.024, lidH, spec.d + 0.024),
      wrapMat
    );
    lidCap.position.set(0, lidH * 0.35, spec.d / 2);
    lidCap.castShadow = true;
    lidCap.receiveShadow = true;
    lidPivot.add(lidCap);

    const lidRibA = new THREE.Mesh(
      new THREE.BoxGeometry(ribW, lidH + 0.008, spec.d + 0.032),
      ribbonMat
    );
    lidRibA.position.set(0, lidH * 0.36, spec.d / 2);
    const lidRibB = new THREE.Mesh(
      new THREE.BoxGeometry(spec.w + 0.032, lidH + 0.008, ribW),
      ribbonMat
    );
    lidRibB.position.set(0, lidH * 0.36, spec.d / 2);
    lidPivot.add(lidRibA, lidRibB);
  }

  // 3D Satin Bow mounted on the hinged lid
  const bowGroup = new THREE.Group();
  bowGroup.position.set(0, lidH * 0.88, spec.cylindrical ? spec.w / 2 : spec.d / 2);
  const bowSize = Math.min(spec.w, spec.d) * 0.22;

  for (let i = 0; i < 4; i++) {
    const loop = new THREE.Mesh(
      new THREE.TorusGeometry(bowSize * 0.55, bowSize * 0.18, 8, 16),
      ribbonMat
    );
    const angle = (i * Math.PI) / 2 + Math.PI / 4;
    loop.position.set(
      Math.cos(angle) * bowSize * 0.45,
      bowSize * 0.35,
      Math.sin(angle) * bowSize * 0.45
    );
    loop.rotation.y = -angle;
    loop.rotation.x = 0.65;
    bowGroup.add(loop);
  }
  const knot = new THREE.Mesh(new THREE.SphereGeometry(bowSize * 0.24, 10, 10), ribbonMat);
  knot.position.y = bowSize * 0.28;
  bowGroup.add(knot);

  lidPivot.add(bowGroup);
  boxGroup.add(lidPivot);

  return { boxGroup, lidPivot, innerGlowMat };
}

export function createGifts(): GiftsRig {
  const group = new THREE.Group();
  group.name = 'Gifts';

  // 36 non-overlapping gift boxes distributed across 6 zones of the house
  const specs: GiftSpec[] = [
    // 1. Christmas Tree zone (12 boxes)
    { x: 0.15, z: 0.12, w: 0.5, h: 0.38, d: 0.46, rotY: 0.25, wrapVariant: 0, ribbonColor: 0xe6c166 },
    { x: 0.48, z: 0.65, w: 0.38, h: 0.28, d: 0.36, rotY: 0.72, wrapVariant: 4, ribbonColor: 0xb61e26 },
    { x: 0.82, z: 0.16, w: 0.46, h: 0.44, d: 0.44, rotY: -0.3, wrapVariant: 1, ribbonColor: 0xebd084 },
    { x: 1.38, z: -0.05, w: 0.54, h: 0.34, d: 0.44, rotY: 0.52, wrapVariant: 2, ribbonColor: 0x195e3a },
    { x: 1.72, z: -0.62, w: 0.44, h: 0.52, d: 0.42, rotY: -0.45, wrapVariant: 3, ribbonColor: 0xe9c46a },
    { x: 1.78, z: -1.35, w: 0.48, h: 0.36, d: 0.46, rotY: 0.18, wrapVariant: 5, ribbonColor: 0xa91c24 },
    { x: 1.48, z: -2.02, w: 0.42, h: 0.32, d: 0.42, rotY: 0.4, wrapVariant: 0, ribbonColor: 0xf4e3b8, cylindrical: true },
    { x: -0.42, z: -0.25, w: 0.48, h: 0.4, d: 0.42, rotY: -0.6, wrapVariant: 3, ribbonColor: 0xf0ca6e },
    { x: -0.98, z: -0.32, w: 0.36, h: 0.28, d: 0.34, rotY: 0.15, wrapVariant: 2, ribbonColor: 0xc5222a },
    { x: -0.68, z: -0.95, w: 0.44, h: 0.46, d: 0.44, rotY: 0.32, wrapVariant: 4, ribbonColor: 0xb81f27 },
    { x: -0.52, z: -1.75, w: 0.52, h: 0.34, d: 0.42, rotY: -0.2, wrapVariant: 1, ribbonColor: 0xe6bf65 },
    { x: 0.22, z: -2.18, w: 0.46, h: 0.36, d: 0.44, rotY: 0.5, wrapVariant: 5, ribbonColor: 0x9e1a22 },

    // 2. Santa Claus & Front-Left Rug zone (6 boxes)
    { x: -0.62, z: 1.08, w: 0.4, h: 0.3, d: 0.38, rotY: 0.45, wrapVariant: 2, ribbonColor: 0xe8c368 },
    { x: -1.45, z: 1.25, w: 0.44, h: 0.28, d: 0.36, rotY: -0.35, wrapVariant: 1, ribbonColor: 0xc22028 },
    { x: -1.92, z: 0.28, w: 0.36, h: 0.34, d: 0.36, rotY: 0.2, wrapVariant: 0, ribbonColor: 0xf0d285, cylindrical: true },
    { x: -0.35, z: 0.58, w: 0.34, h: 0.28, d: 0.34, rotY: -0.18, wrapVariant: 5, ribbonColor: 0x195e3a },
    { x: -2.35, z: 1.38, w: 0.44, h: 0.34, d: 0.4, rotY: 0.38, wrapVariant: 3, ribbonColor: 0xd94858 },
    { x: -0.92, z: 1.92, w: 0.48, h: 0.32, d: 0.42, rotY: -0.48, wrapVariant: 4, ribbonColor: 0xe6c166 },

    // 3. Fireplace Corners & Walnut Mantel zone (7 boxes)
    { x: -3.85, z: -2.72, w: 0.44, h: 0.34, d: 0.42, rotY: 0.62, wrapVariant: 0, ribbonColor: 0xe6c166 },
    { x: -3.12, z: -3.05, w: 0.38, h: 0.32, d: 0.38, rotY: 0.15, wrapVariant: 2, ribbonColor: 0xf0d285, cylindrical: true },
    { x: -2.38, z: -2.88, w: 0.48, h: 0.3, d: 0.42, rotY: -0.28, wrapVariant: 5, ribbonColor: 0xc22028 },
    { x: -3.85, z: 1.15, w: 0.44, h: 0.38, d: 0.42, rotY: 0.42, wrapVariant: 1, ribbonColor: 0xe8c368 },
    { x: -3.68, z: 1.95, w: 0.38, h: 0.3, d: 0.38, rotY: -0.25, wrapVariant: 4, ribbonColor: 0x195e3a, cylindrical: true },
    { x: -3.22, z: 2.75, w: 0.46, h: 0.34, d: 0.44, rotY: 0.24, wrapVariant: 3, ribbonColor: 0xe6c166 },
    { x: -3.72, y: 1.785, z: -0.92, w: 0.2, h: 0.16, d: 0.2, rotY: Math.PI / 2, wrapVariant: 0, ribbonColor: 0xf2d388 },

    // 4. Under Panoramic Window & Back-Right Corner zone (4 boxes)
    { x: -1.42, z: -3.05, w: 0.46, h: 0.36, d: 0.42, rotY: 0.22, wrapVariant: 4, ribbonColor: 0xe6c166 },
    { x: 2.55, z: -2.95, w: 0.5, h: 0.34, d: 0.44, rotY: -0.34, wrapVariant: 2, ribbonColor: 0xc22028 },
    { x: 3.35, z: -3.08, w: 0.42, h: 0.42, d: 0.4, rotY: 0.46, wrapVariant: 1, ribbonColor: 0xf0ca6e },
    { x: 4.08, z: -2.72, w: 0.38, h: 0.34, d: 0.38, rotY: -0.15, wrapVariant: 5, ribbonColor: 0x195e3a, cylindrical: true },

    // 5. Around Record Player Side Table zone (4 boxes)
    { x: 3.98, z: -0.35, w: 0.44, h: 0.36, d: 0.42, rotY: -0.52, wrapVariant: 3, ribbonColor: 0xe9c46a },
    { x: 4.18, z: 0.55, w: 0.4, h: 0.3, d: 0.38, rotY: 0.28, wrapVariant: 0, ribbonColor: 0xb81f27 },
    { x: 3.92, z: 2.68, w: 0.38, h: 0.32, d: 0.38, rotY: 0.6, wrapVariant: 4, ribbonColor: 0xf0d285, cylindrical: true },
    { x: 2.45, z: 2.82, w: 0.48, h: 0.34, d: 0.44, rotY: -0.22, wrapVariant: 1, ribbonColor: 0xc5222a },

    // 6. Cozy Foreground Living Area zone (3 boxes)
    { x: -2.15, z: 2.75, w: 0.46, h: 0.34, d: 0.42, rotY: 0.35, wrapVariant: 5, ribbonColor: 0xe6c166 },
    { x: -0.22, z: 2.72, w: 0.4, h: 0.3, d: 0.4, rotY: -0.4, wrapVariant: 2, ribbonColor: 0xf4e3b8, cylindrical: true },
    { x: 0.88, z: 2.48, w: 0.48, h: 0.36, d: 0.44, rotY: 0.16, wrapVariant: 3, ribbonColor: 0xa91c24 },
  ];

  const giftBoxes: THREE.Group[] = [];
  const boxStates = new Map<THREE.Group, GiftBoxRuntime>();
  const stateById: GiftBoxRuntime[] = [];

  specs.forEach((s, idx) => {
    const { boxGroup, lidPivot, innerGlowMat } = createSingleGift(s);
    group.add(boxGroup);
    giftBoxes.push(boxGroup);

    const state: GiftBoxRuntime = {
      id: idx,
      box: boxGroup,
      lidPivot,
      innerGlowMat,
      baseY: s.y ?? 0,
      topY: (s.y ?? 0) + s.h,
      opened: false,
      reward: null,
      lidProgress: 0,
      bounceTime: 0,
      bounceActive: false,
    };
    boxStates.set(boxGroup, state);
    stateById.push(state);
  });

  const sparkleTex = createSnowflakeTexture('soft');
  const activeSparkles: SparkleParticle[] = [];
  const sparkleColors = [0xffdf85, 0xf7b2c4, 0xfff3d4, 0xe6c27a];

  const spawnSparkleBurst = (state: GiftBoxRuntime) => {
    const origin = new THREE.Vector3(
      state.box.position.x,
      state.topY + 0.04,
      state.box.position.z
    );
    for (let i = 0; i < 16; i++) {
      const mat = new THREE.SpriteMaterial({
        map: sparkleTex,
        color: sparkleColors[i % sparkleColors.length],
        transparent: true,
        opacity: 0.95,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const sprite = new THREE.Sprite(mat);
      const angle = (i / 16) * Math.PI * 2 + Math.random() * 0.35;
      const speed = 0.28 + Math.random() * 0.42;
      sprite.position.set(
        origin.x + Math.cos(angle) * 0.06,
        origin.y,
        origin.z + Math.sin(angle) * 0.06
      );
      const baseScale = 0.1 + Math.random() * 0.08;
      sprite.scale.set(baseScale, baseScale, 1);
      group.add(sprite);

      activeSparkles.push({
        sprite,
        mat,
        age: 0,
        maxAge: 0.85 + Math.random() * 0.3,
        vx: Math.cos(angle) * speed,
        vy: 0.72 + Math.random() * 0.55,
        vz: Math.sin(angle) * speed,
        baseScale,
      });
    }
  };

  const resolveState = (obj: THREE.Object3D): GiftBoxRuntime | null => {
    let curr: THREE.Object3D | null = obj;
    while (curr && !boxStates.has(curr as THREE.Group)) {
      curr = curr.parent;
    }
    return curr ? boxStates.get(curr as THREE.Group) ?? null : null;
  };

  const getOpenedCount = () => stateById.filter((s) => s.opened).length;

  const isGiftOpened = (obj: THREE.Object3D) => resolveState(obj)?.opened ?? false;

  const triggerBounce = (st: GiftBoxRuntime) => {
    st.bounceActive = true;
    st.bounceTime = 0;
  };

  const openState = (st: GiftBoxRuntime): OpenedGiftResult => {
    const alreadyOpened = st.opened && st.reward !== null;
    if (!alreadyOpened) {
      st.opened = true;
      st.reward = drawRandomGiftReward();
      spawnSparkleBurst(st);
    }
    triggerBounce(st);

    return {
      boxId: st.id,
      alreadyOpened,
      reward: st.reward!,
      openedCount: getOpenedCount(),
      totalCount: stateById.length,
    };
  };

  const openGift = (obj: THREE.Object3D): OpenedGiftResult | null => {
    const st = resolveState(obj);
    if (!st) return null;
    return openState(st);
  };

  const openRandomUnopenedGift = (): OpenedGiftResult | null => {
    const unopened = stateById.filter((s) => !s.opened);
    if (unopened.length === 0) return null;
    const pick = unopened[Math.floor(Math.random() * unopened.length)];
    return openState(pick);
  };

  const rewrapAllGifts = () => {
    for (const st of stateById) {
      st.opened = false;
      st.reward = null;
      triggerBounce(st);
    }
  };

  const update = (dt: number) => {
    for (const st of stateById) {
      // Smooth hinged lid open / close
      const targetLid = st.opened ? 1 : 0;
      if (Math.abs(targetLid - st.lidProgress) > 0.001) {
        st.lidProgress += (targetLid - st.lidProgress) * Math.min(1, dt * 8.5);
        st.lidPivot.rotation.x = MAX_LID_ANGLE * st.lidProgress;
        st.innerGlowMat.emissiveIntensity = 1.15 * st.lidProgress;
      }

      // Spring hop + squash-and-stretch
      if (!st.bounceActive) continue;
      st.bounceTime += dt;
      const duration = 0.72;
      if (st.bounceTime >= duration) {
        st.bounceActive = false;
        st.box.position.y = st.baseY;
        st.box.scale.set(1, 1, 1);
        continue;
      }
      const p = st.bounceTime / duration;
      const hop = Math.abs(Math.sin(p * Math.PI * 2)) * (1 - p) * 0.24;
      const stretch = Math.sin(p * Math.PI * 3) * (1 - p) * 0.14;
      st.box.position.y = st.baseY + hop;
      st.box.scale.set(1 - stretch * 0.45, 1 + stretch, 1 - stretch * 0.45);
    }

    // Animate golden sparkle bursts on opened gifts
    for (let i = activeSparkles.length - 1; i >= 0; i--) {
      const sp = activeSparkles[i];
      sp.age += dt;
      const p = sp.age / sp.maxAge;
      if (p >= 1) {
        group.remove(sp.sprite);
        sp.mat.dispose();
        activeSparkles.splice(i, 1);
        continue;
      }
      sp.sprite.position.x += sp.vx * dt;
      sp.sprite.position.y += sp.vy * dt;
      sp.sprite.position.z += sp.vz * dt;
      sp.vy -= 0.95 * dt;
      sp.mat.opacity = Math.max(0, 1 - Math.pow(p, 1.6));
      const s = sp.baseScale * (1 + Math.sin(p * Math.PI) * 0.45);
      sp.sprite.scale.set(s, s, 1);
    }
  };

  return {
    group,
    giftBoxes,
    totalCount: stateById.length,
    getOpenedCount,
    isGiftOpened,
    openGift,
    openRandomUnopenedGift,
    rewrapAllGifts,
    update,
  };
}
