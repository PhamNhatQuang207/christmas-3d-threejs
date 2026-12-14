import * as THREE from 'three';
import { createWrappingPaperTexture } from '../utils/textures';

export interface GiftsRig {
  group: THREE.Group;
  giftBoxes: THREE.Group[];
  bounceGift: (obj: THREE.Object3D) => void;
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

interface BounceState {
  box: THREE.Group;
  baseY: number;
  time: number;
  active: boolean;
}

function createSingleGift(spec: GiftSpec): THREE.Group {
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

  if (spec.cylindrical) {
    const r = spec.w / 2;
    const body = new THREE.Mesh(new THREE.CylinderGeometry(r, r, spec.h, 24), wrapMat);
    body.position.y = spec.h / 2;
    body.castShadow = true;
    body.receiveShadow = true;
    boxGroup.add(body);

    const lid = new THREE.Mesh(new THREE.CylinderGeometry(r + 0.015, r + 0.015, 0.06, 24), wrapMat);
    lid.position.y = spec.h - 0.025;
    lid.castShadow = true;
    boxGroup.add(lid);

    const band = new THREE.Mesh(new THREE.CylinderGeometry(r + 0.018, r + 0.018, 0.045, 24), ribbonMat);
    band.position.y = spec.h * 0.5;
    boxGroup.add(band);
  } else {
    const body = new THREE.Mesh(new THREE.BoxGeometry(spec.w, spec.h, spec.d), wrapMat);
    body.position.y = spec.h / 2;
    body.castShadow = true;
    body.receiveShadow = true;
    boxGroup.add(body);

    const ribW = Math.min(spec.w, spec.d) * 0.16;
    const ribA = new THREE.Mesh(
      new THREE.BoxGeometry(ribW, spec.h + 0.012, spec.d + 0.014),
      ribbonMat
    );
    ribA.position.y = spec.h / 2;
    const ribB = new THREE.Mesh(
      new THREE.BoxGeometry(spec.w + 0.014, spec.h + 0.012, ribW),
      ribbonMat
    );
    ribB.position.y = spec.h / 2;
    boxGroup.add(ribA, ribB);
  }

  // 3D Satin Bow on top
  const bowGroup = new THREE.Group();
  bowGroup.position.y = spec.h + 0.015;
  const bowSize = Math.min(spec.w, spec.d) * 0.22;

  for (let i = 0; i < 4; i++) {
    const loop = new THREE.Mesh(
      new THREE.TorusGeometry(bowSize * 0.55, bowSize * 0.18, 8, 16),
      ribbonMat
    );
    const angle = (i * Math.PI) / 2 + Math.PI / 4;
    loop.position.set(Math.cos(angle) * bowSize * 0.45, bowSize * 0.35, Math.sin(angle) * bowSize * 0.45);
    loop.rotation.y = -angle;
    loop.rotation.x = 0.65;
    bowGroup.add(loop);
  }
  const knot = new THREE.Mesh(new THREE.SphereGeometry(bowSize * 0.24, 10, 10), ribbonMat);
  knot.position.y = bowSize * 0.28;
  bowGroup.add(knot);

  boxGroup.add(bowGroup);
  return boxGroup;
}

export function createGifts(): GiftsRig {
  const group = new THREE.Group();
  group.name = 'Gifts';

  // Carefully positioned around tree (0.65, -1.15) and Santa (-1.35, 0.55), avoiding overlaps
  const specs: GiftSpec[] = [
    // Front & right of tree
    { x: 0.15, z: 0.12, w: 0.52, h: 0.38, d: 0.48, rotY: 0.25, wrapVariant: 0, ribbonColor: 0xe6c166 },
    { x: 0.15, y: 0.38, z: 0.12, w: 0.34, h: 0.26, d: 0.32, rotY: 0.72, wrapVariant: 4, ribbonColor: 0xb61e26 },
    { x: 0.82, z: 0.16, w: 0.46, h: 0.44, d: 0.44, rotY: -0.3, wrapVariant: 1, ribbonColor: 0xebd084 },
    { x: 1.38, z: -0.05, w: 0.58, h: 0.34, d: 0.46, rotY: 0.52, wrapVariant: 2, ribbonColor: 0x195e3a },
    { x: 1.72, z: -0.62, w: 0.44, h: 0.54, d: 0.42, rotY: -0.45, wrapVariant: 3, ribbonColor: 0xe9c46a },
    { x: 1.78, z: -1.35, w: 0.48, h: 0.36, d: 0.48, rotY: 0.18, wrapVariant: 5, ribbonColor: 0xa91c24 },
    { x: 1.48, z: -2.02, w: 0.42, h: 0.32, d: 0.42, rotY: 0.4, wrapVariant: 0, ribbonColor: 0xf4e3b8, cylindrical: true },
    // Left side of tree
    { x: -0.42, z: -0.25, w: 0.5, h: 0.4, d: 0.44, rotY: -0.6, wrapVariant: 3, ribbonColor: 0xf0ca6e },
    { x: -0.42, y: 0.4, z: -0.25, w: 0.3, h: 0.24, d: 0.3, rotY: 0.15, wrapVariant: 2, ribbonColor: 0xc5222a },
    { x: -0.68, z: -0.95, w: 0.46, h: 0.46, d: 0.46, rotY: 0.32, wrapVariant: 4, ribbonColor: 0xb81f27 },
    { x: -0.52, z: -1.75, w: 0.54, h: 0.34, d: 0.44, rotY: -0.2, wrapVariant: 1, ribbonColor: 0xe6bf65 },
    { x: 0.22, z: -2.18, w: 0.46, h: 0.36, d: 0.46, rotY: 0.5, wrapVariant: 5, ribbonColor: 0x9e1a22 },
    // Gifts near Santa's boots & lantern (clear of boots & brass lantern)
    { x: -0.62, z: 1.08, w: 0.4, h: 0.3, d: 0.38, rotY: 0.45, wrapVariant: 2, ribbonColor: 0xe8c368 },
    { x: -1.45, z: 1.25, w: 0.44, h: 0.28, d: 0.36, rotY: -0.35, wrapVariant: 1, ribbonColor: 0xc22028 },
    { x: -1.92, z: 0.28, w: 0.36, h: 0.34, d: 0.36, rotY: 0.2, wrapVariant: 0, ribbonColor: 0xf0d285, cylindrical: true },
    { x: -0.35, z: 0.58, w: 0.34, h: 0.28, d: 0.34, rotY: -0.18, wrapVariant: 5, ribbonColor: 0x195e3a },
  ];

  const giftBoxes: THREE.Group[] = [];
  const bounceStates = new Map<THREE.Group, BounceState>();

  for (const s of specs) {
    const box = createSingleGift(s);
    group.add(box);
    giftBoxes.push(box);
    bounceStates.set(box, {
      box,
      baseY: s.y ?? 0,
      time: 0,
      active: false,
    });
  }

  const bounceGift = (obj: THREE.Object3D) => {
    let curr: THREE.Object3D | null = obj;
    while (curr && !bounceStates.has(curr as THREE.Group)) {
      curr = curr.parent;
    }
    if (curr && bounceStates.has(curr as THREE.Group)) {
      const st = bounceStates.get(curr as THREE.Group)!;
      st.active = true;
      st.time = 0;
    }
  };

  const update = (dt: number) => {
    for (const st of bounceStates.values()) {
      if (!st.active) continue;
      st.time += dt;
      const duration = 0.72;
      if (st.time >= duration) {
        st.active = false;
        st.box.position.y = st.baseY;
        st.box.scale.set(1, 1, 1);
        continue;
      }
      const p = st.time / duration;
      // Smooth spring hop + squash-and-stretch
      const hop = Math.abs(Math.sin(p * Math.PI * 2)) * (1 - p) * 0.28;
      const stretch = Math.sin(p * Math.PI * 3) * (1 - p) * 0.16;
      st.box.position.y = st.baseY + hop;
      st.box.scale.set(1 - stretch * 0.5, 1 + stretch, 1 - stretch * 0.5);
    }
  };

  return { group, giftBoxes, bounceGift, update };
}
