import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import {
  createBurlapTexture,
  createCandyCaneTexture,
  createHoHoTexture,
  createWrappingPaperTexture,
} from '../utils/textures';

export interface SantaRig {
  group: THREE.Group;
  ready: Promise<void>;
  triggerHeartyLaugh: () => void;
  update: (elapsed: number, dt: number) => void;
}

interface FloatingHoHo {
  sprite: THREE.Sprite;
  mat: THREE.SpriteMaterial;
  age: number;
  maxAge: number;
  vx: number;
  vy: number;
}

/**
 * Builds a grounded burlap toy sack packed with wrapped gifts & candy cane.
 */
function createToySackProp(): THREE.Group {
  const sackGroup = new THREE.Group();
  const burlapTex = createBurlapTexture();
  const burlapMat = new THREE.MeshStandardMaterial({
    map: burlapTex.map,
    bumpMap: burlapTex.bumpMap,
    bumpScale: 0.03,
    roughness: 0.92,
  });
  const ropeMat = new THREE.MeshStandardMaterial({
    color: 0xa48556,
    bumpMap: burlapTex.bumpMap,
    bumpScale: 0.02,
    roughness: 0.9,
  });

  const body = new THREE.Mesh(new THREE.SphereGeometry(0.32, 22, 18), burlapMat);
  body.scale.set(1.04, 1.18, 0.96);
  body.position.y = 0.34;
  body.castShadow = true;
  body.receiveShadow = true;
  sackGroup.add(body);

  const rope = new THREE.Mesh(new THREE.TorusGeometry(0.135, 0.022, 10, 22), ropeMat);
  rope.rotation.x = Math.PI / 2;
  rope.position.y = 0.66;
  sackGroup.add(rope);

  const collarMat = burlapMat.clone();
  collarMat.side = THREE.DoubleSide;
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.195, 0.13, 0.13, 18, 1, true), collarMat);
  collar.position.y = 0.72;
  sackGroup.add(collar);

  const miniGifts = [
    { x: -0.06, y: 0.78, z: 0.01, s: [0.15, 0.15, 0.15], rot: [0.2, 0.4, 0.22], wrap: 1, rib: 0xb91d24 },
    { x: 0.07, y: 0.76, z: 0.04, s: [0.13, 0.12, 0.13], rot: [-0.15, -0.3, -0.22], wrap: 0, rib: 0xe6c166 },
    { x: -0.01, y: 0.82, z: -0.07, s: [0.11, 0.11, 0.11], rot: [0.1, 0.6, -0.15], wrap: 3, rib: 0xe8c468 },
  ];
  for (const mg of miniGifts) {
    const gWrap = new THREE.MeshStandardMaterial({ map: createWrappingPaperTexture(mg.wrap), roughness: 0.45 });
    const gRib = new THREE.MeshStandardMaterial({ color: mg.rib, roughness: 0.35 });
    const mgGroup = new THREE.Group();
    mgGroup.position.set(mg.x, mg.y, mg.z);
    mgGroup.rotation.set(mg.rot[0], mg.rot[1], mg.rot[2]);
    const box = new THREE.Mesh(new THREE.BoxGeometry(mg.s[0], mg.s[1], mg.s[2]), gWrap);
    const rA = new THREE.Mesh(new THREE.BoxGeometry(mg.s[0] * 0.18, mg.s[1] + 0.008, mg.s[2] + 0.008), gRib);
    const rB = new THREE.Mesh(new THREE.BoxGeometry(mg.s[0] + 0.008, mg.s[1] + 0.008, mg.s[2] * 0.18), gRib);
    const bow = new THREE.Mesh(new THREE.TorusGeometry(0.025, 0.008, 6, 12), gRib);
    bow.position.y = mg.s[1] / 2 + 0.012;
    mgGroup.add(box, rA, rB, bow);
    sackGroup.add(mgGroup);
  }

  const caneCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0, 0.16, 0),
    new THREE.Vector3(0.03, 0.21, 0),
    new THREE.Vector3(0.07, 0.19, 0),
  ]);
  const cane = new THREE.Mesh(
    new THREE.TubeGeometry(caneCurve, 14, 0.016, 8, false),
    new THREE.MeshStandardMaterial({ map: createCandyCaneTexture(), roughness: 0.3 })
  );
  cane.position.set(0.05, 0.68, -0.04);
  cane.rotation.z = -0.3;
  sackGroup.add(cane);

  return sackGroup;
}

/**
 * Builds a grounded antique brass oil lantern with flickering flame & warm light.
 */
function createBrassLanternProp(): {
  lanternGroup: THREE.Group;
  flameMesh: THREE.Mesh;
  light: THREE.PointLight;
} {
  const lanternGroup = new THREE.Group();
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xd4a952,
    roughness: 0.28,
    metalness: 0.86,
  });

  const baseFoot = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.108, 0.03, 18), brassMat);
  baseFoot.position.y = 0.015;
  baseFoot.castShadow = true;
  const baseTop = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.098, 0.045, 18), brassMat);
  baseTop.position.y = 0.052;
  lanternGroup.add(baseFoot, baseTop);

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xfff3db,
    transparent: true,
    opacity: 0.34,
    roughness: 0.08,
    metalness: 0.05,
  });
  const glass = new THREE.Mesh(new THREE.SphereGeometry(0.072, 16, 14), glassMat);
  glass.scale.set(1, 1.32, 1);
  glass.position.y = 0.15;
  lanternGroup.add(glass);

  const flameMat = new THREE.MeshStandardMaterial({
    color: 0xffe9a6,
    emissive: 0xffa62b,
    emissiveIntensity: 3.2,
  });
  const flameMesh = new THREE.Mesh(new THREE.ConeGeometry(0.016, 0.048, 8), flameMat);
  flameMesh.position.y = 0.14;
  lanternGroup.add(flameMesh);

  const light = new THREE.PointLight(0xffb452, 1.85, 4.6, 1.65);
  light.position.set(0, 0.18, 0.04);
  lanternGroup.add(light);

  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + Math.PI / 4;
    const guard = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.19, 6), brassMat);
    guard.position.set(Math.cos(a) * 0.082, 0.15, Math.sin(a) * 0.082);
    lanternGroup.add(guard);
  }

  const hood = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.082, 0.055, 16), brassMat);
  hood.position.y = 0.255;
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.045, 0.045, 16), brassMat);
  cap.position.y = 0.3;
  const bailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.085, 0.23, 0),
    new THREE.Vector3(-0.078, 0.35, 0),
    new THREE.Vector3(0, 0.42, 0),
    new THREE.Vector3(0.078, 0.35, 0),
    new THREE.Vector3(0.085, 0.23, 0),
  ]);
  const bail = new THREE.Mesh(new THREE.TubeGeometry(bailCurve, 16, 0.0048, 6, false), brassMat);
  lanternGroup.add(hood, cap, bail);

  return { lanternGroup, flameMesh, light };
}

export function createSantaClaus(
  position = new THREE.Vector3(-1.35, 0, 0.55),
  onProgress?: (ratio: number) => void
): SantaRig {
  const group = new THREE.Group();
  group.name = 'SantaClaus';
  group.position.copy(position);
  group.rotation.y = 0.35;

  let resolveReady!: () => void;
  const ready = new Promise<void>((resolve) => {
    resolveReady = resolve;
  });

  // Grounded companion props beside Santa
  const sackProp = createToySackProp();
  sackProp.position.set(-0.62, 0, -0.08);
  sackProp.rotation.y = 0.28;
  group.add(sackProp);

  const { lanternGroup, flameMesh: lanternFlame, light: lanternLight } = createBrassLanternProp();
  lanternGroup.position.set(0.54, 0, 0.24);
  group.add(lanternGroup);

  // Soft warm portrait light so Santa's 3D sculpted face & beard look clear and luminous
  const portraitLight = new THREE.PointLight(0xffe5c8, 1.15, 4.2, 1.7);
  portraitLight.position.set(0.25, 1.95, 1.05);
  group.add(portraitLight);

  // Skinned GLTF animation state
  let mixer: THREE.AnimationMixer | null = null;
  let idleAction: THREE.AnimationAction | null = null;
  let activeAction: THREE.AnimationAction | null = null;
  const talkActions: THREE.AnimationAction[] = [];
  const skinnedMeshes: THREE.SkinnedMesh[] = [];
  let laughBoost = 0;

  // Load high-poly rigged CC0-1.0 Santa GLB
  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);
  const modelUrl = `${import.meta.env.BASE_URL}models/santa.glb`;

  loader.load(
    modelUrl,
    (gltf) => {
      const model = gltf.scene;

      // Normalize scale to ~1.82m tall and ground cleanly at y = 0
      const box = new THREE.Box3().setFromObject(model);
      const size = new THREE.Vector3();
      const center = new THREE.Vector3();
      box.getSize(size);
      const scale = size.y > 0.01 ? 1.82 / size.y : 1;
      model.scale.setScalar(scale);

      model.updateMatrixWorld(true);
      box.setFromObject(model);
      box.getCenter(center);
      model.position.set(-center.x, -box.min.y, -center.z);

      model.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          const mesh = child as THREE.Mesh;
          mesh.castShadow = true;
          mesh.receiveShadow = true;
          mesh.frustumCulled = false;

          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          for (const m of mats) {
            if (m && 'roughness' in m) {
              const std = m as THREE.MeshStandardMaterial;
              std.roughness = Math.max(std.roughness, 0.48);
            }
          }
        }
        if ((child as THREE.SkinnedMesh).isSkinnedMesh) {
          skinnedMeshes.push(child as THREE.SkinnedMesh);
        }
      });

      group.add(model);

      // Setup skeletal AnimationMixer
      mixer = new THREE.AnimationMixer(model);
      const findClip = (name: string) =>
        gltf.animations.find((c) => c.name.trim().toLowerCase() === name.trim().toLowerCase());

      const idleClip = findClip('Idle') ?? gltf.animations[0];
      if (idleClip) {
        idleAction = mixer.clipAction(idleClip);
        idleAction.play();
        activeAction = idleAction;
      }

      for (const talkName of ['Talking', 'Talking 2 ', 'Talking 3']) {
        const clip = findClip(talkName);
        if (clip) {
          talkActions.push(mixer.clipAction(clip));
        }
      }
      resolveReady();
    },
    (xhr) => {
      if (onProgress && xhr.total > 0) {
        onProgress(Math.min(1, xhr.loaded / xhr.total));
      }
    },
    (err) => {
      console.error('Failed to load Santa GLB model:', err);
      resolveReady();
    }
  );

  // Smooth morph target helper
  const setMorph = (name: string, targetValue: number, alpha: number) => {
    for (const sm of skinnedMeshes) {
      const dict = sm.morphTargetDictionary;
      const infl = sm.morphTargetInfluences;
      if (!dict || !infl) continue;
      const idx = dict[name];
      if (idx !== undefined) {
        infl[idx] = THREE.MathUtils.lerp(infl[idx], targetValue, alpha);
      }
    }
  };

  // Interactive "Ho! Ho! Ho!" sprites + animation crossfade
  const hohoTex = createHoHoTexture('Ho! Ho! Ho!');
  const activeHoHos: FloatingHoHo[] = [];

  const switchAction = (nextAction: THREE.AnimationAction | null) => {
    if (!nextAction || nextAction === activeAction) return;
    if (activeAction) {
      activeAction.fadeOut(0.35);
    }
    nextAction.reset().fadeIn(0.35).play();
    activeAction = nextAction;
  };

  const triggerHeartyLaugh = () => {
    laughBoost = 2.6;
    if (talkActions.length > 0) {
      const pick = talkActions[Math.floor(Math.random() * talkActions.length)];
      switchAction(pick);
    }

    for (let i = 0; i < 2; i++) {
      const mat = new THREE.SpriteMaterial({
        map: hohoTex,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
      const sprite = new THREE.Sprite(mat);
      sprite.position.set((Math.random() - 0.5) * 0.45, 1.95 + i * 0.25, 0.16);
      sprite.scale.set(0.95, 0.38, 1);
      group.add(sprite);
      activeHoHos.push({
        sprite,
        mat,
        age: -i * 0.22,
        maxAge: 2.0,
        vx: (Math.random() - 0.5) * 0.18,
        vy: 0.46 + Math.random() * 0.12,
      });
    }
  };

  const update = (elapsed: number, dt: number) => {
    const wasLaughing = laughBoost > 0;
    if (laughBoost > 0) {
      laughBoost = Math.max(0, laughBoost - dt);
      if (laughBoost === 0 && wasLaughing && idleAction) {
        switchAction(idleAction);
      }
    }

    if (mixer) {
      mixer.update(dt);
    }

    // Drive expressive smiling & chuckling blend shapes smoothly
    if (skinnedMeshes.length > 0) {
      const morphAlpha = Math.min(1, dt * 10);
      const isHearty = laughBoost > 0;
      const laughPulse = Math.max(0, Math.sin(elapsed * (isHearty ? 10.5 : 6.2)));

      // Warm cheerful smile + crinkled happy eyes
      const smileVal = isHearty ? 0.92 : 0.74;
      setMorph('mouthSmileLeft', smileVal, morphAlpha);
      setMorph('mouthSmileRight', smileVal, morphAlpha);
      setMorph('cheekSquintLeft', isHearty ? 0.65 : 0.45, morphAlpha);
      setMorph('cheekSquintRight', isHearty ? 0.65 : 0.45, morphAlpha);
      setMorph('eyeSquintLeft', isHearty ? 0.42 : 0.24, morphAlpha);
      setMorph('eyeSquintRight', isHearty ? 0.42 : 0.24, morphAlpha);

      // Rhythmic "Ho! Ho! Ho!" chuckling mouth movement
      const jawTarget = isHearty ? 0.18 + laughPulse * 0.42 : 0.08 + laughPulse * 0.18;
      setMorph('jawOpen', jawTarget, morphAlpha);
      setMorph('viseme_O', isHearty ? laughPulse * 0.48 : laughPulse * 0.22, morphAlpha);

      // Natural eye blink every ~3.6 seconds
      const blinkCycle = elapsed % 3.6;
      const blinkVal =
        blinkCycle > 3.44 ? Math.sin(((blinkCycle - 3.44) / 0.16) * Math.PI) : 0;
      setMorph('eyeBlinkLeft', blinkVal, Math.min(1, dt * 24));
      setMorph('eyeBlinkRight', blinkVal, Math.min(1, dt * 24));
    }

    // Flickering lantern flame & light
    const flicker = 0.9 + 0.15 * Math.sin(elapsed * 10.5) + 0.08 * Math.cos(elapsed * 17.3);
    lanternFlame.scale.set(1, flicker, 1);
    lanternLight.intensity = 1.75 * flicker;

    // Floating "Ho! Ho! Ho!" sprites
    for (let i = activeHoHos.length - 1; i >= 0; i--) {
      const h = activeHoHos[i];
      h.age += dt;
      if (h.age < 0) continue;
      const p = h.age / h.maxAge;
      if (p >= 1) {
        group.remove(h.sprite);
        h.mat.dispose();
        activeHoHos.splice(i, 1);
        continue;
      }
      h.sprite.position.x += h.vx * dt;
      h.sprite.position.y += h.vy * dt;
      const fadeIn = Math.min(1, p * 4);
      const fadeOut = 1 - Math.pow(p, 2);
      h.mat.opacity = fadeIn * fadeOut;
      const s = 0.95 + p * 0.22;
      h.sprite.scale.set(s, s * 0.4, 1);
    }
  };

  return { group, ready, triggerHeartyLaugh, update };
}
