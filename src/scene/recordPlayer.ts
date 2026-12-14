import * as THREE from 'three';
import { createMusicNoteTexture, createVinylTexture } from '../utils/textures';

export interface RecordPlayerRig {
  group: THREE.Group;
  update: (elapsed: number, dt: number, isPlaying: boolean, bassEnergy: number) => void;
}

interface FloatingNote {
  sprite: THREE.Sprite;
  mat: THREE.SpriteMaterial;
  age: number;
  maxAge: number;
  startX: number;
  startZ: number;
  phase: number;
  driftX: number;
}

export function createRecordPlayer(position = new THREE.Vector3(3.1, 0, 1.35)): RecordPlayerRig {
  const group = new THREE.Group();
  group.name = 'RecordPlayer';
  group.position.copy(position);
  group.rotation.y = -0.58;

  const walnutMat = new THREE.MeshStandardMaterial({
    color: 0x452616,
    roughness: 0.4,
    metalness: 0.08,
  });
  const darkWoodMat = new THREE.MeshStandardMaterial({
    color: 0x26140b,
    roughness: 0.5,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xe2bc64,
    roughness: 0.25,
    metalness: 0.88,
  });
  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xd9dfe6,
    roughness: 0.18,
    metalness: 0.92,
  });

  // 1. Mid-Century Walnut Side Table (tabletop top at y = 0.88)
  const tableW = 1.24;
  const tableD = 0.92;
  const topY = 0.88;

  const tableTop = new THREE.Mesh(new THREE.BoxGeometry(tableW, 0.06, tableD), walnutMat);
  tableTop.position.y = topY - 0.03;
  tableTop.castShadow = true;
  tableTop.receiveShadow = true;
  group.add(tableTop);

  // Lower magazine / vinyl shelf
  const lowerShelf = new THREE.Mesh(new THREE.BoxGeometry(tableW - 0.16, 0.035, tableD - 0.16), walnutMat);
  lowerShelf.position.y = 0.3;
  lowerShelf.castShadow = true;
  lowerShelf.receiveShadow = true;
  group.add(lowerShelf);

  // 4 Tapered Legs with brass foot ferrules
  const legOffsets = [
    [-tableW / 2 + 0.1, -tableD / 2 + 0.1],
    [tableW / 2 - 0.1, -tableD / 2 + 0.1],
    [-tableW / 2 + 0.1, tableD / 2 - 0.1],
    [tableW / 2 - 0.1, tableD / 2 - 0.1],
  ];
  for (const [lx, lz] of legOffsets) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.02, topY - 0.05, 12), darkWoodMat);
    leg.position.set(lx, (topY - 0.05) / 2, lz);
    leg.castShadow = true;
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.023, 0.02, 0.09, 12), brassMat);
    cap.position.set(lx, 0.045, lz);
    group.add(leg, cap);
  }

  // Stack of festive LP record sleeves on the lower shelf
  const sleeveColors = [0x9e1c24, 0x184f32, 0xd8b164];
  sleeveColors.forEach((col, i) => {
    const sleeve = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.022, 0.46),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.65 })
    );
    sleeve.position.set(-0.18 + i * 0.02, 0.33 + i * 0.024, 0.02);
    sleeve.rotation.y = (i - 1) * 0.14;
    group.add(sleeve);
  });

  // 2. Vintage Hi-Fi Wooden Turntable Unit (sits on topY = 0.88)
  const playerGroup = new THREE.Group();
  playerGroup.position.set(0, topY, 0);
  group.add(playerGroup);

  const plinthW = 0.94;
  const plinthH = 0.16;
  const plinthD = 0.72;

  const cabinet = new THREE.Mesh(new THREE.BoxGeometry(plinthW, plinthH, plinthD), walnutMat);
  cabinet.position.y = plinthH / 2;
  cabinet.castShadow = true;
  cabinet.receiveShadow = true;
  playerGroup.add(cabinet);

  // Dark recessed top deck plate
  const deck = new THREE.Mesh(
    new THREE.BoxGeometry(plinthW - 0.06, 0.015, plinthD - 0.06),
    new THREE.MeshStandardMaterial({ color: 0x1b191a, roughness: 0.4, metalness: 0.2 })
  );
  deck.position.y = plinthH + 0.005;
  playerGroup.add(deck);

  // Front woven gold speaker grille (pulses subtly with bass!)
  const speakerMat = new THREE.MeshStandardMaterial({
    color: 0xc99f54,
    roughness: 0.78,
    metalness: 0.18,
  });
  const speakerGrille = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.085, 0.02), speakerMat);
  speakerGrille.position.set(-0.18, plinthH / 2, plinthD / 2 + 0.004);
  playerGroup.add(speakerGrille);

  // Brass control knobs + glowing warm amber power/tube indicator
  for (let i = 0; i < 2; i++) {
    const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.028, 0.028, 16), brassMat);
    knob.rotation.x = Math.PI / 2;
    knob.position.set(0.18 + i * 0.1, plinthH / 2, plinthD / 2 + 0.012);
    playerGroup.add(knob);
  }
  const dialGlowMat = new THREE.MeshStandardMaterial({
    color: 0xffc66e,
    emissive: 0xff8c28,
    emissiveIntensity: 0.4,
    roughness: 0.3,
  });
  const dialGlow = new THREE.Mesh(new THREE.SphereGeometry(0.015, 10, 10), dialGlowMat);
  dialGlow.position.set(0.36, plinthH / 2, plinthD / 2 + 0.006);
  playerGroup.add(dialGlow);

  // Hinged open tinted acrylic dust cover
  const coverPivot = new THREE.Group();
  coverPivot.position.set(0, plinthH + 0.01, -plinthD / 2 + 0.02);
  coverPivot.rotation.x = -0.82; // Open at ~47 degrees
  const acrylicMat = new THREE.MeshPhysicalMaterial({
    color: 0xe6effa,
    transparent: true,
    opacity: 0.22,
    roughness: 0.1,
    metalness: 0.05,
    side: THREE.DoubleSide,
  });
  const coverTop = new THREE.Mesh(new THREE.BoxGeometry(plinthW - 0.02, 0.012, plinthD - 0.02), acrylicMat);
  coverTop.position.set(0, 0.06, plinthD / 2 - 0.02);
  coverPivot.add(coverTop);
  playerGroup.add(coverPivot);

  // 3. Spinning Brushed Platter & Glossy Vinyl LP ("All I Want for Christmas Is You")
  const platterPivot = new THREE.Group();
  platterPivot.position.set(-0.08, plinthH + 0.018, 0.0);
  playerGroup.add(platterPivot);

  const platter = new THREE.Mesh(new THREE.CylinderGeometry(0.285, 0.292, 0.022, 40), chromeMat);
  platter.castShadow = true;
  platterPivot.add(platter);

  const vinylTex = createVinylTexture();
  const vinylMat = new THREE.MeshPhysicalMaterial({
    map: vinylTex,
    roughness: 0.18,
    metalness: 0.12,
    clearcoat: 0.85,
    clearcoatRoughness: 0.12,
  });
  const vinylDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.275, 0.275, 0.007, 48), vinylMat);
  vinylDisc.position.y = 0.014;
  platterPivot.add(vinylDisc);

  const spindle = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.036, 12), chromeMat);
  spindle.position.y = 0.024;
  platterPivot.add(spindle);

  // 4. Articulated Chrome S-Shaped Tonearm
  const tonearmBase = new THREE.Group();
  tonearmBase.position.set(0.32, plinthH + 0.015, -0.18);
  playerGroup.add(tonearmBase);

  const gimbalRing = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.058, 0.038, 18), darkWoodMat);
  gimbalRing.position.y = 0.018;
  tonearmBase.add(gimbalRing);

  const armYawPivot = new THREE.Group();
  armYawPivot.position.y = 0.048;
  tonearmBase.add(armYawPivot);

  const armDropPivot = new THREE.Group();
  armYawPivot.add(armDropPivot);

  // Counterweight at rear
  const counterWeight = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.042, 14), chromeMat);
  counterWeight.rotation.x = Math.PI / 2;
  counterWeight.position.set(0, 0.01, -0.055);
  armDropPivot.add(counterWeight);

  // Curved S-arm tube
  const armCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.01, -0.04),
    new THREE.Vector3(0, 0.012, 0.08),
    new THREE.Vector3(-0.035, 0.012, 0.2),
    new THREE.Vector3(-0.07, 0.006, 0.31),
  ]);
  const armTube = new THREE.Mesh(new THREE.TubeGeometry(armCurve, 22, 0.007, 8, false), chromeMat);
  armDropPivot.add(armTube);

  // Cartridge Headshell + subtle ruby stylus LED
  const headshell = new THREE.Mesh(
    new THREE.BoxGeometry(0.028, 0.016, 0.052),
    new THREE.MeshStandardMaterial({ color: 0x161618, roughness: 0.3, metalness: 0.4 })
  );
  headshell.position.set(-0.078, 0.002, 0.335);
  headshell.rotation.y = 0.28;
  armDropPivot.add(headshell);

  const stylusGlowMat = new THREE.MeshStandardMaterial({
    color: 0xff7043,
    emissive: 0xff5222,
    emissiveIntensity: 0.2,
  });
  const stylusGlow = new THREE.Mesh(new THREE.SphereGeometry(0.007, 8, 8), stylusGlowMat);
  stylusGlow.position.set(-0.082, -0.004, 0.352);
  armDropPivot.add(stylusGlow);

  // Warm accent light above turntable
  const playerGlow = new THREE.PointLight(0xffcb82, 0.75, 3.2, 1.8);
  playerGlow.position.set(0, plinthH + 0.55, 0.25);
  playerGroup.add(playerGlow);

  // 5. Floating 3D Musical Notes (♪ ♫)
  const noteTexSingle = createMusicNoteTexture('♪');
  const noteTexDouble = createMusicNoteTexture('♫');
  const activeNotes: FloatingNote[] = [];
  let noteSpawnCooldown = 0;

  let spinVelocity = 0;
  let armBlend = 0; // 0 = parked on rest, 1 = tracking vinyl groove

  const spawnNote = () => {
    const tex = Math.random() > 0.45 ? noteTexDouble : noteTexSingle;
    const mat = new THREE.SpriteMaterial({
      map: tex,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const sprite = new THREE.Sprite(mat);
    const sx = -0.05 + (Math.random() - 0.5) * 0.32;
    const sz = 0.05 + (Math.random() - 0.5) * 0.26;
    sprite.position.set(sx, plinthH + 0.16, sz);
    sprite.scale.set(0.18, 0.18, 1);
    playerGroup.add(sprite);

    activeNotes.push({
      sprite,
      mat,
      age: 0,
      maxAge: 2.3 + Math.random() * 0.6,
      startX: sx,
      startZ: sz,
      phase: Math.random() * Math.PI * 2,
      driftX: (Math.random() - 0.5) * 0.22,
    });
  };

  const update = (elapsed: number, dt: number, isPlaying: boolean, bassEnergy: number) => {
    // 33 1/3 RPM = 3.49 rad/s (visually pleasant slightly smooth 2.6 rad/s)
    const targetSpeed = isPlaying ? 2.75 : 0;
    spinVelocity += (targetSpeed - spinVelocity) * Math.min(1, dt * 3.4);
    platterPivot.rotation.y -= spinVelocity * dt;

    // Smoothly pivot & lower tonearm onto the vinyl groove
    const targetArm = isPlaying ? 1 : 0;
    armBlend += (targetArm - armBlend) * Math.min(1, dt * 4.2);

    // Rest position: yaw = -0.25 (parked to the right), lifted slightly
    // Playing position: yaw = 0.38 (over outer/mid vinyl groove), lowered onto disc
    const grooveTrack = isPlaying ? Math.sin(elapsed * 0.08) * 0.04 : 0;
    armYawPivot.rotation.y = THREE.MathUtils.lerp(-0.26, 0.4 + grooveTrack, armBlend);
    // Drop tip downward slightly after yaw approaches disc
    const dropFactor = THREE.MathUtils.smoothstep(armBlend, 0.55, 1.0);
    armDropPivot.rotation.x = THREE.MathUtils.lerp(-0.09, 0.032, dropFactor);

    // Dial & speaker reaction
    dialGlowMat.emissiveIntensity = isPlaying ? 1.8 + bassEnergy * 1.4 : 0.35;
    stylusGlowMat.emissiveIntensity = isPlaying ? 2.2 : 0.15;
    const pulse = 1 + (isPlaying ? bassEnergy * 0.045 : 0);
    speakerGrille.scale.set(pulse, pulse, 1);
    playerGlow.intensity = isPlaying ? 0.95 + bassEnergy * 0.55 : 0.55;

    // Spawn & animate floating golden music notes when playing
    if (isPlaying) {
      noteSpawnCooldown -= dt;
      if (noteSpawnCooldown <= 0) {
        spawnNote();
        noteSpawnCooldown = 0.42 - Math.min(0.18, bassEnergy * 0.16);
      }
    }

    for (let i = activeNotes.length - 1; i >= 0; i--) {
      const n = activeNotes[i];
      n.age += dt;
      const p = n.age / n.maxAge;
      if (p >= 1) {
        playerGroup.remove(n.sprite);
        n.mat.dispose();
        activeNotes.splice(i, 1);
        continue;
      }
      n.sprite.position.y = plinthH + 0.16 + p * 0.95;
      n.sprite.position.x = n.startX + n.driftX * p + Math.sin(elapsed * 2.8 + n.phase) * 0.07;
      n.sprite.position.z = n.startZ + Math.cos(elapsed * 2.1 + n.phase) * 0.05;

      const fade = Math.min(1, p * 4.5) * (1 - Math.pow(p, 2.2));
      n.mat.opacity = fade * 0.92;
      const scale = 0.16 + Math.sin(p * Math.PI) * 0.08;
      n.sprite.scale.set(scale, scale, 1);
    }
  };

  return { group, update };
}
