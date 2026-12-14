import * as THREE from 'three';
import { createCandyCaneTexture, createHoHoTexture } from '../utils/textures';

export interface SantaRig {
  group: THREE.Group;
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

export function createSantaClaus(position = new THREE.Vector3(-1.35, 0, 0.55)): SantaRig {
  const group = new THREE.Group();
  group.name = 'SantaClaus';
  group.position.copy(position);
  group.rotation.y = 0.42;

  // Materials
  const suitRedMat = new THREE.MeshStandardMaterial({ color: 0xb91b22, roughness: 0.72 });
  const furWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf7f4ee, roughness: 0.92 });
  const bootBlackMat = new THREE.MeshStandardMaterial({ color: 0x161618, roughness: 0.32, metalness: 0.15 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xe7c167, roughness: 0.28, metalness: 0.85 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xf6c4a4, roughness: 0.65 });
  const cheekMat = new THREE.MeshStandardMaterial({ color: 0xeb7f7f, roughness: 0.7 });
  const mouthInnerMat = new THREE.MeshStandardMaterial({ color: 0x4b0f14, roughness: 0.8 });
  const tongueMat = new THREE.MeshStandardMaterial({ color: 0xd94e5a, roughness: 0.6 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x1a1414, roughness: 0.3 });

  // 1. Boots & Trousers
  for (const side of [-1, 1]) {
    const leg = new THREE.Group();
    leg.position.set(side * 0.2, 0, 0);

    const bootSole = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.07, 0.34), bootBlackMat);
    bootSole.position.set(0, 0.035, 0.05);
    bootSole.castShadow = true;

    const bootShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.34, 16), bootBlackMat);
    bootShaft.position.y = 0.2;
    bootShaft.castShadow = true;

    const bootBuckle = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 0.03), goldMat);
    bootBuckle.position.set(0, 0.26, 0.115);

    const pant = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.12, 0.32, 16), suitRedMat);
    pant.position.y = 0.48;
    pant.castShadow = true;

    const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.035, 10, 18), furWhiteMat);
    cuff.rotation.x = Math.PI / 2;
    cuff.position.y = 0.36;

    leg.add(bootSole, bootShaft, bootBuckle, pant, cuff);
    group.add(leg);
  }

  // 2. Plump Animated Torso / Belly
  const torsoPivot = new THREE.Group();
  torsoPivot.position.set(0, 0.62, 0);
  group.add(torsoPivot);

  // Coat skirt flare
  const coatSkirt = new THREE.Mesh(new THREE.CylinderGeometry(0.39, 0.47, 0.38, 24), suitRedMat);
  coatSkirt.position.y = 0.08;
  coatSkirt.castShadow = true;
  torsoPivot.add(coatSkirt);

  const skirtFur = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.055, 12, 28), furWhiteMat);
  skirtFur.rotation.x = Math.PI / 2;
  skirtFur.position.y = -0.09;
  torsoPivot.add(skirtFur);

  // Main round jolly belly
  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.44, 24, 20), suitRedMat);
  belly.scale.set(1.04, 1.08, 1.06);
  belly.position.set(0, 0.36, 0.03);
  belly.castShadow = true;
  torsoPivot.add(belly);

  // Center white fur coat placket + gold buttons
  const placket = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.62, 0.06), furWhiteMat);
  placket.position.set(0, 0.34, 0.45);
  torsoPivot.add(placket);

  for (const by of [0.46, 0.58]) {
    const btn = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 10), goldMat);
    btn.position.set(0, by, 0.48);
    torsoPivot.add(btn);
  }

  // Wide black leather belt + gold buckle
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.465, 0.465, 0.11, 28), bootBlackMat);
  belt.scale.set(1.02, 1, 1.04);
  belt.position.set(0, 0.24, 0.03);
  torsoPivot.add(belt);

  const buckleFrame = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.14, 0.05), goldMat);
  buckleFrame.position.set(0, 0.24, 0.48);
  const buckleHole = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.075, 0.06), bootBlackMat);
  buckleHole.position.set(0, 0.24, 0.482);
  torsoPivot.add(buckleFrame, buckleHole);

  // Shoulder fur collar
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.06, 12, 24), furWhiteMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.set(0, 0.72, 0.02);
  torsoPivot.add(collar);

  // 3. Articulated Arms (Left hand on belly, Right arm waving joyfully!)
  // Left Arm (resting on belly)
  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(0.36, 0.62, 0.04);
  const leftSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.095, 0.4, 14), suitRedMat);
  leftSleeve.position.set(0.06, -0.17, 0.09);
  leftSleeve.rotation.set(-0.35, 0, 0.25);
  leftSleeve.castShadow = true;
  const leftCuff = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.038, 10, 16), furWhiteMat);
  leftCuff.position.set(0.02, -0.34, 0.17);
  leftCuff.rotation.x = Math.PI / 2 - 0.35;
  const leftMitten = new THREE.Mesh(new THREE.SphereGeometry(0.09, 14, 14), furWhiteMat);
  leftMitten.position.set(-0.04, -0.38, 0.25);
  leftArmPivot.add(leftSleeve, leftCuff, leftMitten);
  torsoPivot.add(leftArmPivot);

  // Right Arm (waving hello!)
  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(-0.38, 0.64, 0.02);
  const rightSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.095, 0.38, 14), suitRedMat);
  rightSleeve.position.set(-0.14, 0.14, 0.04);
  rightSleeve.rotation.z = 0.85;
  rightSleeve.castShadow = true;
  const rightCuff = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.036, 10, 16), furWhiteMat);
  rightCuff.position.set(-0.29, 0.25, 0.05);
  rightCuff.rotation.z = 0.85;
  const rightMitten = new THREE.Mesh(new THREE.SphereGeometry(0.092, 14, 14), suitRedMat);
  rightMitten.position.set(-0.37, 0.31, 0.06);
  const rightThumb = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 10), suitRedMat);
  rightThumb.position.set(-0.33, 0.38, 0.08);
  rightArmPivot.add(rightSleeve, rightCuff, rightMitten, rightThumb);
  torsoPivot.add(rightArmPivot);

  // 4. Expressive Laughing Head
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.85, 0.03);
  torsoPivot.add(headPivot);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 24, 22), skinMat);
  head.position.y = 0.14;
  head.castShadow = true;
  headPivot.add(head);

  // Rosy cheeks & button nose
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.05, 14, 14), cheekMat);
  nose.position.set(0, 0.14, 0.24);
  headPivot.add(nose);

  for (const side of [-1, 1]) {
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 12), cheekMat);
    cheek.scale.set(1.1, 0.8, 0.5);
    cheek.position.set(side * 0.125, 0.11, 0.2);
    headPivot.add(cheek);

    // Happy crescent laughing eyes (^ ^)
    const eyeArc = new THREE.Mesh(
      new THREE.TorusGeometry(0.032, 0.01, 8, 12, Math.PI),
      eyeMat
    );
    eyeArc.position.set(side * 0.082, 0.19, 0.21);
    eyeArc.rotation.z = 0.05 * side;
    headPivot.add(eyeArc);

    // Fluffy white eyebrows
    const brow = new THREE.Mesh(new THREE.CapsuleGeometry(0.015, 0.045, 4, 8), furWhiteMat);
    brow.rotation.z = Math.PI / 2 - side * 0.18;
    brow.position.set(side * 0.085, 0.245, 0.21);
    headPivot.add(brow);
  }

  // Laughing open mouth + tongue + bobbing beard jaw
  const mouthPivot = new THREE.Group();
  mouthPivot.position.set(0, 0.05, 0.21);
  headPivot.add(mouthPivot);

  const mouthBg = new THREE.Mesh(new THREE.SphereGeometry(0.055, 14, 12), mouthInnerMat);
  mouthBg.scale.set(1.2, 0.85, 0.45);
  mouthPivot.add(mouthBg);

  const tongue = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 10), tongueMat);
  tongue.scale.set(1.1, 0.5, 0.6);
  tongue.position.set(0, -0.02, 0.015);
  mouthPivot.add(tongue);

  // Volumetric fluffy white beard attached to jaw pivot so it bobs with laughter
  const beardPivot = new THREE.Group();
  beardPivot.position.set(0, 0.03, 0.14);
  headPivot.add(beardPivot);

  const beardPuffs = [
    { x: 0, y: -0.09, z: 0.07, r: 0.13 },
    { x: -0.09, y: -0.05, z: 0.05, r: 0.1 },
    { x: 0.09, y: -0.05, z: 0.05, r: 0.1 },
    { x: 0, y: -0.19, z: 0.04, r: 0.11 },
    { x: -0.13, y: 0.02, z: -0.01, r: 0.085 },
    { x: 0.13, y: 0.02, z: -0.01, r: 0.085 },
  ];
  for (const p of beardPuffs) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(p.r, 14, 14), furWhiteMat);
    puff.position.set(p.x, p.y, p.z);
    puff.castShadow = true;
    beardPivot.add(puff);
  }

  // Fluffy white hair along sides & back of head under Santa's hat
  const hairPuffs = [
    { x: 0, y: 0.16, z: -0.21, r: 0.125 },
    { x: -0.17, y: 0.16, z: -0.1, r: 0.095 },
    { x: 0.17, y: 0.16, z: -0.1, r: 0.095 },
    { x: -0.12, y: 0.09, z: -0.18, r: 0.095 },
    { x: 0.12, y: 0.09, z: -0.18, r: 0.095 },
  ];
  for (const hp of hairPuffs) {
    const hMesh = new THREE.Mesh(new THREE.SphereGeometry(hp.r, 12, 12), furWhiteMat);
    hMesh.position.set(hp.x, hp.y, hp.z);
    headPivot.add(hMesh);
  }

  // Sculpted handlebar mustache
  for (const side of [-1, 1]) {
    const stache = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.13, 10), furWhiteMat);
    stache.position.set(side * 0.062, 0.09, 0.24);
    stache.rotation.z = side * -1.25;
    stache.rotation.x = 0.2;
    headPivot.add(stache);
  }

  // 5. Santa Hat with Springy Pom-Pom
  const hatBase = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.052, 12, 24), furWhiteMat);
  hatBase.rotation.x = Math.PI / 2 - 0.12;
  hatBase.position.set(0, 0.32, -0.01);
  headPivot.add(hatBase);

  const hatLower = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.34, 18), suitRedMat);
  hatLower.position.set(0, 0.46, -0.03);
  hatLower.rotation.x = -0.22;
  hatLower.castShadow = true;
  headPivot.add(hatLower);

  const hatTipPivot = new THREE.Group();
  hatTipPivot.position.set(0, 0.6, -0.08);
  headPivot.add(hatTipPivot);

  const hatTip = new THREE.Mesh(new THREE.ConeGeometry(0.095, 0.26, 14), suitRedMat);
  hatTip.position.set(0.06, -0.04, -0.11);
  hatTip.rotation.set(-1.35, 0, -0.38);
  hatTipPivot.add(hatTip);

  const pomPom = new THREE.Mesh(new THREE.SphereGeometry(0.068, 14, 14), furWhiteMat);
  pomPom.position.set(0.11, -0.12, -0.22);
  hatTipPivot.add(pomPom);

  // 6. Plump Red Toy Sack beside Santa
  const sackGroup = new THREE.Group();
  sackGroup.position.set(-0.72, 0, -0.15);
  sackGroup.rotation.y = 0.3;
  group.add(sackGroup);

  const sackBody = new THREE.Mesh(new THREE.SphereGeometry(0.36, 20, 18), suitRedMat);
  sackBody.scale.set(1.05, 1.18, 0.96);
  sackBody.position.y = 0.38;
  sackBody.castShadow = true;
  sackGroup.add(sackBody);

  const sackNeck = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.03, 10, 20), goldMat);
  sackNeck.rotation.x = Math.PI / 2;
  sackNeck.position.y = 0.72;
  sackGroup.add(sackNeck);

  const sackRuffle = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.13, 0.14, 16, 1, true), suitRedMat);
  sackRuffle.material = suitRedMat.clone();
  sackRuffle.material.side = THREE.DoubleSide;
  sackRuffle.position.y = 0.79;
  sackGroup.add(sackRuffle);

  // Peeking candy cane & mini gift from toy sack
  const caneCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0, 0.22, 0),
    new THREE.Vector3(0.04, 0.28, 0),
    new THREE.Vector3(0.09, 0.26, 0),
    new THREE.Vector3(0.11, 0.2, 0),
  ]);
  const sackCane = new THREE.Mesh(
    new THREE.TubeGeometry(caneCurve, 20, 0.025, 8, false),
    new THREE.MeshStandardMaterial({ map: createCandyCaneTexture(), roughness: 0.3 })
  );
  sackCane.position.set(-0.04, 0.68, 0.02);
  sackCane.rotation.z = 0.24;
  sackGroup.add(sackCane);

  const sackMiniBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.18, 0.18),
    new THREE.MeshStandardMaterial({ color: 0x1e603d, roughness: 0.45 })
  );
  sackMiniBox.position.set(0.08, 0.76, -0.02);
  sackMiniBox.rotation.set(0.25, 0.4, -0.32);
  sackGroup.add(sackMiniBox);

  // Hearty laugh state + floating "Ho! Ho! Ho!" sprites
  let laughBoost = 0;
  const hohoTex = createHoHoTexture('Ho! Ho! Ho!');
  const activeHoHos: FloatingHoHo[] = [];

  const triggerHeartyLaugh = () => {
    laughBoost = 2.4;
    for (let i = 0; i < 2; i++) {
      const mat = new THREE.SpriteMaterial({
        map: hohoTex,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
      const sprite = new THREE.Sprite(mat);
      sprite.position.set(
        (Math.random() - 0.5) * 0.45,
        1.85 + i * 0.26,
        0.15 + i * 0.1
      );
      sprite.scale.set(0.95, 0.38, 1);
      group.add(sprite);
      activeHoHos.push({
        sprite,
        mat,
        age: -i * 0.22,
        maxAge: 2.0,
        vx: (Math.random() - 0.5) * 0.18,
        vy: 0.48 + Math.random() * 0.12,
      });
    }
  };

  const update = (elapsed: number, dt: number) => {
    if (laughBoost > 0) {
      laughBoost = Math.max(0, laughBoost - dt);
    }
    const amp = 1 + Math.min(1.1, laughBoost * 0.55);

    // Jolly chuckling cadence (~4.4 Hz bouncy belly chuckle)
    const chuckle = Math.sin(elapsed * 8.2);
    const chuckleFast = Math.sin(elapsed * 12.6);
    const sway = Math.sin(elapsed * 1.9);

    // Belly bounce & jovial expansion
    torsoPivot.position.y = 0.62 + Math.abs(chuckle) * 0.024 * amp;
    torsoPivot.rotation.x = -0.04 - Math.max(0, chuckle) * 0.045 * amp;
    torsoPivot.rotation.z = sway * 0.032;
    belly.scale.set(
      1.04 + Math.max(0, chuckleFast) * 0.032 * amp,
      1.08 - Math.max(0, chuckleFast) * 0.015 * amp,
      1.06 + Math.max(0, chuckleFast) * 0.042 * amp
    );

    // Head tilts back cheerfully while beard & mouth bob
    headPivot.rotation.x = -0.06 - (0.5 + 0.5 * chuckle) * 0.08 * amp;
    headPivot.rotation.y = sway * 0.1;
    mouthPivot.scale.y = 0.65 + (0.5 + 0.5 * chuckleFast) * 0.65 * amp;
    beardPivot.position.y = 0.03 - (0.5 + 0.5 * chuckleFast) * 0.025 * amp;

    // Left hand pats belly, right arm waves warmly
    leftArmPivot.rotation.x = -Math.max(0, chuckleFast) * 0.08 * amp;
    rightArmPivot.rotation.z = 0.14 * Math.sin(elapsed * 3.1) + (laughBoost > 0 ? Math.sin(elapsed * 9.0) * 0.15 : 0);
    rightArmPivot.rotation.x = 0.12 * Math.sin(elapsed * 2.2);

    // Delayed spring motion on Santa's hat tip & pom-pom
    hatTipPivot.rotation.x = Math.sin(elapsed * 8.2 - 0.8) * 0.09 * amp;
    hatTipPivot.rotation.z = Math.sin(elapsed * 1.9 - 0.5) * 0.08;

    // Animate floating "Ho! Ho! Ho!" sprites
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

  return { group, triggerHeartyLaugh, update };
}
