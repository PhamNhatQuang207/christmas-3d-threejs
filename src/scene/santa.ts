import * as THREE from 'three';
import {
  createBurlapTexture,
  createCandyCaneTexture,
  createHoHoTexture,
  createKnitMittenTexture,
  createLeatherTexture,
  createSantaCoatTexture,
  createSantaSkinTexture,
  createShearlingFurTexture,
  createWrappingPaperTexture,
} from '../utils/textures';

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

/**
 * Builds an organic fluffy fur ring or trim strip out of subtle overlapping wool tufts.
 */
function buildFluffyFurRing(
  radiusX: number,
  radiusZ: number,
  y: number,
  count: number,
  tuftRadius: number,
  mat: THREE.Material,
  seedOffset = 0
): THREE.Group {
  const ring = new THREE.Group();
  // Continuous soft fleece core inside tufts so it never looks like separate beads
  const core = new THREE.Mesh(
    new THREE.TorusGeometry((radiusX + radiusZ) * 0.5, tuftRadius * 0.72, 10, Math.max(20, count)),
    mat
  );
  core.rotation.x = Math.PI / 2;
  core.position.y = y;
  core.scale.set(radiusX / Math.max(0.01, (radiusX + radiusZ) * 0.5), radiusZ / Math.max(0.01, (radiusX + radiusZ) * 0.5), 0.92);
  core.castShadow = true;
  ring.add(core);

  const geo = new THREE.SphereGeometry(tuftRadius * 0.88, 8, 8);
  const denseCount = Math.round(count * 1.45);
  for (let i = 0; i < denseCount; i++) {
    const a = (i / denseCount) * Math.PI * 2;
    const jitter = Math.sin(i * 5.7 + seedOffset) * 0.014;
    const puff = new THREE.Mesh(geo, mat);
    puff.position.set(
      Math.cos(a) * (radiusX + jitter),
      y + Math.cos(i * 4.1 + seedOffset) * 0.01,
      Math.sin(a) * (radiusZ + jitter)
    );
    puff.scale.set(
      1.15 + Math.sin(i * 2.7) * 0.25,
      0.82 + Math.cos(i * 3.5) * 0.18,
      1.15 + Math.cos(i * 2.3) * 0.25
    );
    puff.castShadow = true;
    puff.receiveShadow = true;
    ring.add(puff);
  }
  return ring;
}

/**
 * Builds a single tapered wavy curly beard ringlet using TubeGeometry.
 */
function createBeardCurl(
  start: THREE.Vector3,
  length: number,
  spreadX: number,
  curveZ: number,
  waveAmp: number,
  baseRadius: number,
  mat: THREE.Material
): THREE.Mesh {
  const pts: THREE.Vector3[] = [];
  const steps = 6;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = start.x + spreadX * t + Math.sin(t * Math.PI * 2.4) * waveAmp;
    const y = start.y - length * t;
    const z = start.z + Math.sin(t * Math.PI) * curveZ - t * 0.025;
    pts.push(new THREE.Vector3(x, y, z));
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  const geo = new THREE.TubeGeometry(curve, 14, baseRadius, 7, false);

  // Taper radius gently toward the bottom tip
  const pos = geo.attributes.position;
  const center = new THREE.Vector3();
  const v = new THREE.Vector3();
  const radialSegs = 8;
  for (let i = 0; i < pos.count; i++) {
    const ringIdx = Math.floor(i / radialSegs);
    const t = Math.min(1, ringIdx / 14);
    curve.getPointAt(t, center);
    v.fromBufferAttribute(pos, i);
    const taper = 1.05 - Math.pow(t, 1.35) * 0.72;
    v.sub(center).multiplyScalar(taper).add(center);
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

export function createSantaClaus(position = new THREE.Vector3(-1.35, 0, 0.55)): SantaRig {
  const group = new THREE.Group();
  group.name = 'SantaClaus';
  group.position.copy(position);
  group.rotation.y = 0.35;

  // High-detail procedural materials
  const coatTex = createSantaCoatTexture();
  const coatMat = new THREE.MeshStandardMaterial({
    map: coatTex.map,
    bumpMap: coatTex.bumpMap,
    bumpScale: 0.015,
    roughness: 0.76,
    metalness: 0.04,
  });
  const plainVelvetMat = new THREE.MeshStandardMaterial({
    color: 0x9c1820,
    bumpMap: coatTex.bumpMap,
    bumpScale: 0.014,
    roughness: 0.78,
    metalness: 0.03,
  });

  const furTex = createShearlingFurTexture();
  const furMat = new THREE.MeshStandardMaterial({
    map: furTex.map,
    bumpMap: furTex.bumpMap,
    bumpScale: 0.025,
    roughness: 0.94,
    metalness: 0.0,
  });

  const beardMat = new THREE.MeshStandardMaterial({
    color: 0xf6f3ee,
    bumpMap: furTex.bumpMap,
    bumpScale: 0.012,
    roughness: 0.88,
  });

  const leatherTex = createLeatherTexture();
  const leatherMat = new THREE.MeshStandardMaterial({
    map: leatherTex.map,
    bumpMap: leatherTex.bumpMap,
    bumpScale: 0.02,
    roughness: 0.58,
    metalness: 0.08,
  });
  const soleMat = new THREE.MeshStandardMaterial({ color: 0x1c1816, roughness: 0.85 });

  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xd4a952,
    roughness: 0.3,
    metalness: 0.86,
  });

  const mittenTex = createKnitMittenTexture();
  const mittenMat = new THREE.MeshStandardMaterial({
    map: mittenTex.map,
    bumpMap: mittenTex.bumpMap,
    bumpScale: 0.02,
    roughness: 0.9,
  });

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

  const skinMat = new THREE.MeshStandardMaterial({
    map: createSantaSkinTexture(),
    roughness: 0.62,
    metalness: 0.02,
  });
  const noseMat = new THREE.MeshStandardMaterial({
    color: 0xeb9282,
    roughness: 0.56,
  });

  // =========================================================================
  // 1. Sturdy Brown Leather Winter Boots & Velvet Trousers (Grounded at y = 0)
  // =========================================================================
  for (const side of [-1, 1]) {
    const leg = new THREE.Group();
    leg.position.set(side * 0.21, 0, side === 1 ? 0.03 : -0.02);
    leg.rotation.y = side * 0.14;

    // Thick lugged sole + heel
    const soleMain = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.042, 0.32), soleMat);
    soleMain.position.set(0, 0.021, 0.055);
    soleMain.castShadow = true;
    const soleHeel = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.03, 0.12), soleMat);
    soleHeel.position.set(0, 0.035, -0.04);

    // Sculpted leather toe box + vamp
    const toeBox = new THREE.Mesh(new THREE.SphereGeometry(0.105, 16, 14), leatherMat);
    toeBox.scale.set(0.92, 0.72, 1.38);
    toeBox.position.set(0, 0.088, 0.095);
    toeBox.castShadow = true;

    // Boot shaft with slight natural taper
    const bootShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.102, 0.112, 0.31, 18), leatherMat);
    bootShaft.position.set(0, 0.195, 0.0);
    bootShaft.castShadow = true;

    // Leather ankle strap + antique brass buckle
    const ankleStrap = new THREE.Mesh(new THREE.CylinderGeometry(0.114, 0.114, 0.042, 18), leatherMat);
    ankleStrap.position.set(0, 0.145, 0.015);
    const bootBuckle = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.052, 0.022), brassMat);
    bootBuckle.position.set(side * 0.095, 0.145, 0.068);
    bootBuckle.rotation.y = side * 0.9;

    // Shearling fur boot cuff
    const bootCuff = buildFluffyFurRing(0.105, 0.105, 0.345, 14, 0.04, furMat, side * 5);

    // Crimson wool trousers tucked into boot cuff
    const trouser = new THREE.Mesh(new THREE.CylinderGeometry(0.142, 0.118, 0.32, 18), plainVelvetMat);
    trouser.position.set(0, 0.49, 0);
    trouser.castShadow = true;

    leg.add(soleMain, soleHeel, toeBox, bootShaft, ankleStrap, bootBuckle, bootCuff, trouser);
    group.add(leg);
  }

  // =========================================================================
  // 2. Sculpted Gold-Embroidered Coat Torso, Fur Placket & Leather Belt
  // =========================================================================
  const torsoPivot = new THREE.Group();
  torsoPivot.position.set(0, 0.62, 0);
  group.add(torsoPivot);

  // Bell-shaped sculpted coat profile via LatheGeometry (u = 0.5 faces +Z)
  const coatProfile = [
    new THREE.Vector2(0.49, -0.14),
    new THREE.Vector2(0.47, 0.02),
    new THREE.Vector2(0.43, 0.18),
    new THREE.Vector2(0.445, 0.31),
    new THREE.Vector2(0.45, 0.46),
    new THREE.Vector2(0.38, 0.62),
    new THREE.Vector2(0.26, 0.74),
    new THREE.Vector2(0.16, 0.8),
  ];
  const coatGeo = new THREE.LatheGeometry(coatProfile, 36, -Math.PI, Math.PI * 2);
  // Subtle organic cloth-fold undulation along the coat hem
  const coatPos = coatGeo.attributes.position;
  for (let i = 0; i < coatPos.count; i++) {
    const x = coatPos.getX(i);
    const y = coatPos.getY(i);
    const z = coatPos.getZ(i);
    if (y < 0.22) {
      const ang = Math.atan2(x, z);
      const fold = Math.sin(ang * 7) * 0.015 * (0.22 - y) * 3.0;
      const r = Math.hypot(x, z);
      if (r > 0.01) {
        coatPos.setX(i, x * (1 + fold / r));
        coatPos.setZ(i, z * (1 + fold / r));
      }
    }
  }
  coatGeo.computeVertexNormals();
  const coatBody = new THREE.Mesh(coatGeo, coatMat);
  coatBody.castShadow = true;
  coatBody.receiveShadow = true;
  torsoPivot.add(coatBody);

  // Fluffy shearling coat bottom hem trim
  const hemFur = buildFluffyFurRing(0.49, 0.49, -0.14, 34, 0.056, furMat, 12);
  torsoPivot.add(hemFur);

  // Continuous plush vertical shearling placket + textured wool tufts
  const placketPts: THREE.Vector3[] = [];
  for (let i = 0; i <= 10; i++) {
    const t = i / 10;
    const y = -0.13 + t * 0.88;
    let zS = 0.43;
    if (y < 0.02) zS = 0.475;
    else if (y < 0.25) zS = 0.43;
    else if (y < 0.5) zS = 0.445;
    else zS = THREE.MathUtils.lerp(0.445, 0.23, (y - 0.5) / 0.32);
    placketPts.push(new THREE.Vector3(0, y, zS));
  }
  const placketCurve = new THREE.CatmullRomCurve3(placketPts);
  const placketCore = new THREE.Mesh(
    new THREE.TubeGeometry(placketCurve, 22, 0.044, 10, false),
    furMat
  );
  placketCore.scale.set(1.25, 1, 0.72);
  placketCore.castShadow = true;
  torsoPivot.add(placketCore);

  const placketFurGroup = new THREE.Group();
  for (let i = 0; i < 24; i++) {
    const t = i / 23;
    const pt = placketCurve.getPointAt(t);
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), furMat);
    puff.scale.set(1.28, 0.9, 0.75);
    puff.position.set(Math.sin(i * 3.1) * 0.015, pt.y, pt.z + 0.008);
    placketFurGroup.add(puff);
  }
  torsoPivot.add(placketFurGroup);

  // Fluffy shoulder collar trim
  const collarFur = buildFluffyFurRing(0.24, 0.23, 0.77, 20, 0.052, furMat, 33);
  torsoPivot.add(collarFur);

  // Wide Weathered Brown Leather Waist Belt & Chunky Antique Brass Buckle
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.448, 0.442, 0.125, 32), leatherMat);
  belt.position.set(0, 0.26, 0.0);
  belt.castShadow = true;
  torsoPivot.add(belt);

  // Brass buckle frame (4 sculpted bars + center tongue pin + leather belt keeper)
  const buckleGroup = new THREE.Group();
  buckleGroup.position.set(0, 0.26, 0.462);
  const bTop = new THREE.Mesh(new THREE.BoxGeometry(0.185, 0.028, 0.028), brassMat);
  bTop.position.y = 0.062;
  const bBot = new THREE.Mesh(new THREE.BoxGeometry(0.185, 0.028, 0.028), brassMat);
  bBot.position.y = -0.062;
  const bLeft = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.15, 0.028), brassMat);
  bLeft.position.x = -0.078;
  const bRight = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.15, 0.028), brassMat);
  bRight.position.x = 0.078;
  const bPin = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.09, 8), brassMat);
  bPin.rotation.z = Math.PI / 2;
  bPin.position.set(-0.025, 0, 0.006);
  const keeper = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.135, 0.036), leatherMat);
  keeper.position.set(-0.13, 0, -0.012);
  buckleGroup.add(bTop, bBot, bLeft, bRight, bPin, keeper);
  torsoPivot.add(buckleGroup);

  // =========================================================================
  // 3. Expressive Sculpted Face, Real 3D Eyes & Gold Wire-Rim Spectacles
  // =========================================================================
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.85, 0.02);
  torsoPivot.add(headPivot);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.225, 28, 24), skinMat);
  head.scale.set(0.98, 1.04, 1.0);
  head.position.y = 0.15;
  head.rotation.y = -Math.PI / 2; // Align skin texture cheeks to +Z face
  head.castShadow = true;
  headPivot.add(head);

  // Ears
  for (const side of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 12), skinMat);
    ear.scale.set(0.45, 1.05, 0.75);
    ear.position.set(side * 0.215, 0.145, -0.01);
    headPivot.add(ear);
  }

  // Bulbous rosy button nose
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.048, 16, 16), noseMat);
  nose.scale.set(1.12, 0.92, 1.05);
  nose.position.set(0, 0.14, 0.232);
  headPivot.add(nose);

  // Real 3D Eyes + Eyelids (blinks smoothly!)
  const scleraMat = new THREE.MeshStandardMaterial({ color: 0xfbfaf8, roughness: 0.2 });
  const irisMat = new THREE.MeshStandardMaterial({ color: 0x356b96, roughness: 0.22 });
  const pupilMat = new THREE.MeshStandardMaterial({ color: 0x101318, roughness: 0.1 });
  const catchlightMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const upperLids: THREE.Mesh[] = [];

  for (const side of [-1, 1]) {
    const eyeGroup = new THREE.Group();
    eyeGroup.position.set(side * 0.072, 0.195, 0.196);
    eyeGroup.rotation.y = side * 0.16;

    const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.028, 14, 14), scleraMat);
    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.016, 12, 12), irisMat);
    iris.position.set(0, 0, 0.019);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.009, 10, 10), pupilMat);
    pupil.position.set(0, 0, 0.026);
    const catchlight = new THREE.Mesh(new THREE.SphereGeometry(0.0038, 8, 8), catchlightMat);
    catchlight.position.set(0.006, 0.006, 0.032);

    // Upper eyelid cap for natural blinks
    const lid = new THREE.Mesh(
      new THREE.SphereGeometry(0.0305, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.45),
      skinMat
    );
    lid.rotation.x = -0.35;
    upperLids.push(lid);

    // Bushy expressive white eyebrow
    const browCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.032 * side, 0.038, 0.014),
      new THREE.Vector3(0.0, 0.048, 0.02),
      new THREE.Vector3(0.036 * side, 0.036, 0.008),
    ]);
    const brow = new THREE.Mesh(new THREE.TubeGeometry(browCurve, 10, 0.014, 7, false), beardMat);

    eyeGroup.add(sclera, iris, pupil, catchlight, lid, brow);
    headPivot.add(eyeGroup);
  }

  // Delicate Gold Wire-Rim Round Spectacles
  const glassesGroup = new THREE.Group();
  glassesGroup.position.set(0, 0.186, 0.238);
  const lensMat = new THREE.MeshPhysicalMaterial({
    color: 0xeaf4ff,
    transparent: true,
    opacity: 0.24,
    roughness: 0.08,
    metalness: 0.05,
  });
  for (const side of [-1, 1]) {
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.0042, 8, 24), brassMat);
    rim.position.set(side * 0.068, 0, 0);
    rim.rotation.y = side * 0.12;
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.04, 20), lensMat);
    lens.position.copy(rim.position);
    lens.rotation.copy(rim.rotation);
    // Temple wire back toward ear
    const temple = new THREE.Mesh(new THREE.CylinderGeometry(0.0028, 0.0028, 0.22, 6), brassMat);
    temple.rotation.x = Math.PI / 2;
    temple.position.set(side * 0.115, 0.005, -0.105);
    glassesGroup.add(rim, lens, temple);
  }
  // Curved nose bridge wire
  const bridgeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.028, 0.006, 0.004),
    new THREE.Vector3(0, 0.014, 0.01),
    new THREE.Vector3(0.028, 0.006, 0.004),
  ]);
  const bridgeWire = new THREE.Mesh(new THREE.TubeGeometry(bridgeCurve, 8, 0.0036, 6, false), brassMat);
  glassesGroup.add(bridgeWire);
  headPivot.add(glassesGroup);

  // Joyful Open Laughing Mouth (dark cavity, upper teeth, pink tongue)
  const mouthPivot = new THREE.Group();
  mouthPivot.position.set(0, 0.072, 0.205);
  headPivot.add(mouthPivot);

  const mouthInner = new THREE.Mesh(
    new THREE.SphereGeometry(0.045, 14, 12),
    new THREE.MeshStandardMaterial({ color: 0x3a0b10, roughness: 0.9 })
  );
  mouthInner.scale.set(1.22, 0.72, 0.45);
  const upperTeeth = new THREE.Mesh(
    new THREE.BoxGeometry(0.056, 0.014, 0.018),
    new THREE.MeshStandardMaterial({ color: 0xf7f4ec, roughness: 0.35 })
  );
  upperTeeth.position.set(0, 0.017, 0.012);
  const tongue = new THREE.Mesh(
    new THREE.SphereGeometry(0.026, 10, 10),
    new THREE.MeshStandardMaterial({ color: 0xd95663, roughness: 0.6 })
  );
  tongue.scale.set(1.1, 0.45, 0.7);
  tongue.position.set(0, -0.016, 0.012);
  mouthPivot.add(mouthInner, upperTeeth, tongue);

  // =========================================================================
  // 4. Flowing Curly White Beard & Sculpted Handlebar Mustache (34+ Locks)
  // =========================================================================
  // Sculpted handlebar mustache with curled tips
  for (const side of [-1, 1]) {
    const mustCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.105, 0.228),
      new THREE.Vector3(side * 0.055, 0.108, 0.24),
      new THREE.Vector3(side * 0.112, 0.095, 0.215),
      new THREE.Vector3(side * 0.145, 0.118, 0.185),
    ]);
    const mustMesh = new THREE.Mesh(new THREE.TubeGeometry(mustCurve, 14, 0.026, 8, false), beardMat);
    mustMesh.castShadow = true;
    headPivot.add(mustMesh);
  }

  // Flowing multi-layered curly beard cascading over upper chest
  const beardPivot = new THREE.Group();
  beardPivot.position.set(0, 0.048, 0.01);
  headPivot.add(beardPivot);

  // Inner backing core so zero skin peeks through curls
  const beardCore = new THREE.Mesh(new THREE.SphereGeometry(0.165, 16, 16), beardMat);
  beardCore.scale.set(1.02, 1.38, 0.72);
  beardCore.position.set(0, -0.14, 0.115);
  beardPivot.add(beardCore);

  // Front cascading locks (3 layered tiers = 26 locks)
  for (let i = 0; i < 11; i++) {
    const t = i / 10 - 0.5; // -0.5 .. +0.5
    const ang = t * 1.65;
    const start = new THREE.Vector3(Math.sin(ang) * 0.16, 0.02 - Math.abs(t) * 0.03, Math.cos(ang) * 0.195);
    const len = 0.34 - Math.abs(t) * 0.13 + (i % 2) * 0.035;
    const curl = createBeardCurl(start, len, t * 0.06, 0.055, (i % 2 === 0 ? 1 : -1) * 0.022, 0.034, beardMat);
    beardPivot.add(curl);
  }
  for (let i = 0; i < 9; i++) {
    const t = i / 8 - 0.5;
    const ang = t * 1.45;
    const start = new THREE.Vector3(Math.sin(ang) * 0.14, -0.02, Math.cos(ang) * 0.21);
    const len = 0.28 - Math.abs(t) * 0.1;
    const curl = createBeardCurl(start, len, t * 0.04, 0.045, (i % 2 === 0 ? -1 : 1) * 0.02, 0.03, beardMat);
    beardPivot.add(curl);
  }
  for (let i = 0; i < 6; i++) {
    const t = i / 5 - 0.5;
    const ang = t * 1.1;
    const start = new THREE.Vector3(Math.sin(ang) * 0.11, -0.09, Math.cos(ang) * 0.205);
    const len = 0.24 - Math.abs(t) * 0.06;
    const curl = createBeardCurl(start, len, t * 0.03, 0.04, 0.018, 0.026, beardMat);
    beardPivot.add(curl);
  }

  // Sideburns & back-of-head curly locks under hat cuff
  for (let i = 0; i < 10; i++) {
    const a = Math.PI * 0.45 + (i / 9) * Math.PI * 1.1;
    const start = new THREE.Vector3(Math.sin(a) * 0.21, 0.17, Math.cos(a) * 0.2);
    const curl = createBeardCurl(start, 0.17, Math.sin(a) * 0.02, 0.01, 0.012, 0.032, beardMat);
    headPivot.add(curl);
  }

  // =========================================================================
  // 5. Slouchy Red Velvet Hat with Fluffy Shearling Cuff & Springy Pom-Pom
  // =========================================================================
  const hatCuff = buildFluffyFurRing(0.228, 0.228, 0.305, 24, 0.048, furMat, 71);
  hatCuff.rotation.x = -0.14;
  headPivot.add(hatCuff);

  // Curved slouchy velvet hat body (drooping gracefully toward Santa's right side)
  const hatCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.3, -0.01),
    new THREE.Vector3(-0.04, 0.45, -0.04),
    new THREE.Vector3(-0.14, 0.54, -0.09),
    new THREE.Vector3(-0.22, 0.45, -0.12),
  ]);
  const hatGeo = new THREE.TubeGeometry(hatCurve, 20, 0.205, 18, false);
  const hPos = hatGeo.attributes.position;
  const hCenter = new THREE.Vector3();
  const hVert = new THREE.Vector3();
  for (let i = 0; i < hPos.count; i++) {
    const ringIdx = Math.floor(i / 19);
    const t = Math.min(1, ringIdx / 20);
    hatCurve.getPointAt(t, hCenter);
    hVert.fromBufferAttribute(hPos, i);
    const scaleR = Math.max(0.14, 1.0 - Math.pow(t, 0.85) * 0.86);
    hVert.sub(hCenter).multiplyScalar(scaleR).add(hCenter);
    hPos.setXYZ(i, hVert.x, hVert.y, hVert.z);
  }
  hatGeo.computeVertexNormals();
  const hatCrown = new THREE.Mesh(hatGeo, plainVelvetMat);
  hatCrown.castShadow = true;
  headPivot.add(hatCrown);

  const hatPomPivot = new THREE.Group();
  hatPomPivot.position.set(-0.22, 0.44, -0.12);
  headPivot.add(hatPomPivot);
  const hatPom = buildFluffyFurRing(0.028, 0.028, -0.02, 10, 0.042, furMat, 99);
  hatPomPivot.add(hatPom);

  // =========================================================================
  // 6. Right Arm + Nordic Knit Mitten + Over-the-Shoulder Burlap Gift Sack
  // =========================================================================
  // Right arm (local -X) bent upward holding sack rope over right shoulder
  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(-0.34, 0.66, 0.02);
  torsoPivot.add(rightArmPivot);

  const rightSleeveCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.04, 0, 0),
    new THREE.Vector3(-0.16, -0.12, 0.06),
    new THREE.Vector3(-0.18, -0.02, 0.24),
    new THREE.Vector3(-0.07, 0.11, 0.29),
  ]);
  const rightSleeve = new THREE.Mesh(new THREE.TubeGeometry(rightSleeveCurve, 18, 0.098, 14, false), plainVelvetMat);
  rightSleeve.castShadow = true;
  rightArmPivot.add(rightSleeve);

  const rightCuff = buildFluffyFurRing(0.088, 0.088, 0.0, 12, 0.036, furMat, 41);
  rightCuff.position.set(-0.07, 0.11, 0.29);
  rightCuff.rotation.set(0.95, 0, -0.5);
  rightArmPivot.add(rightCuff);

  // Nordic-knit mitten gripping the sack rope
  const rightMitten = new THREE.Group();
  rightMitten.position.set(-0.04, 0.16, 0.31);
  rightMitten.rotation.set(0.4, 0.25, -0.35);
  const rPalm = new THREE.Mesh(new THREE.SphereGeometry(0.072, 14, 14), mittenMat);
  rPalm.scale.set(0.95, 1.28, 0.82);
  rPalm.castShadow = true;
  const rThumb = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 10), mittenMat);
  rThumb.scale.set(0.9, 1.3, 0.9);
  rThumb.position.set(0.055, 0.02, 0.03);
  rightMitten.add(rPalm, rThumb);
  rightArmPivot.add(rightMitten);

  // Burlap Gift Sack slung over Santa's right shoulder & back
  const sackPivot = new THREE.Group();
  sackPivot.position.set(-0.42, 0.62, -0.24);
  sackPivot.rotation.set(-0.14, 0.22, 0.24);
  torsoPivot.add(sackPivot);

  const sackBody = new THREE.Mesh(new THREE.SphereGeometry(0.36, 22, 20), burlapMat);
  sackBody.scale.set(0.92, 1.24, 0.88);
  sackBody.castShadow = true;
  sackBody.receiveShadow = true;
  sackPivot.add(sackBody);

  // Cinched sack neck & flared cloth mouth
  const sackRopeRing = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.022, 10, 22), ropeMat);
  sackRopeRing.rotation.x = Math.PI / 2;
  sackRopeRing.position.y = 0.36;
  sackPivot.add(sackRopeRing);

  const sackCollar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.14, 0.14, 18, 1, true),
    burlapMat
  );
  sackCollar.material = burlapMat.clone();
  sackCollar.material.side = THREE.DoubleSide;
  sackCollar.position.y = 0.43;
  sackPivot.add(sackCollar);

  // Twisted hemp rope loop over shoulder neatly into Santa's right mitten
  const ropeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.08, 0.35, 0.06),
    new THREE.Vector3(0.11, 0.25, 0.28),
    new THREE.Vector3(0.08, 0.16, 0.48),
    new THREE.Vector3(0.04, 0.05, 0.46),
  ]);
  const shoulderRope = new THREE.Mesh(new THREE.TubeGeometry(ropeCurve, 18, 0.018, 8, false), ropeMat);
  shoulderRope.castShadow = true;
  sackPivot.add(shoulderRope);

  // 4 Detailed Mini Wrapped Gifts + Candy Cane peeking out of sack mouth
  const miniGifts = [
    { x: -0.08, y: 0.49, z: -0.02, s: [0.16, 0.16, 0.16], rot: [0.2, 0.4, 0.22], wrap: 1, rib: 0xb91d24 },
    { x: 0.08, y: 0.47, z: 0.04, s: [0.14, 0.13, 0.14], rot: [-0.15, -0.3, -0.22], wrap: 0, rib: 0xe6c166 },
    { x: -0.01, y: 0.54, z: -0.09, s: [0.12, 0.12, 0.12], rot: [0.1, 0.6, -0.15], wrap: 3, rib: 0xe8c468 },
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
    const bow = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.008, 6, 12), gRib);
    bow.position.y = mg.s[1] / 2 + 0.012;
    mgGroup.add(box, rA, rB, bow);
    sackPivot.add(mgGroup);
  }
  const sackCaneCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0, 0.16, 0),
    new THREE.Vector3(0.03, 0.21, 0),
    new THREE.Vector3(0.07, 0.19, 0),
  ]);
  const sackCane = new THREE.Mesh(
    new THREE.TubeGeometry(sackCaneCurve, 14, 0.016, 8, false),
    new THREE.MeshStandardMaterial({ map: createCandyCaneTexture(), roughness: 0.3 })
  );
  sackCane.position.set(0.04, 0.38, -0.06);
  sackCane.rotation.z = -0.3;
  sackPivot.add(sackCane);

  // =========================================================================
  // 7. Left Arm + Nordic Knit Mitten + Glowing Antique Brass Oil Lantern
  // =========================================================================
  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(0.34, 0.65, 0.02);
  torsoPivot.add(leftArmPivot);

  const leftSleeveCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.04, 0, 0),
    new THREE.Vector3(0.14, -0.18, 0.06),
    new THREE.Vector3(0.18, -0.34, 0.16),
  ]);
  const leftSleeve = new THREE.Mesh(new THREE.TubeGeometry(leftSleeveCurve, 16, 0.095, 14, false), plainVelvetMat);
  leftSleeve.castShadow = true;
  leftArmPivot.add(leftSleeve);

  const leftCuff = buildFluffyFurRing(0.088, 0.088, 0.0, 12, 0.036, furMat, 52);
  leftCuff.position.set(0.18, -0.34, 0.16);
  leftCuff.rotation.x = 0.45;
  leftArmPivot.add(leftCuff);

  const leftMitten = new THREE.Group();
  leftMitten.position.set(0.19, -0.42, 0.19);
  leftMitten.rotation.set(0.25, 0, 0.12);
  const lPalm = new THREE.Mesh(new THREE.SphereGeometry(0.07, 14, 14), mittenMat);
  lPalm.scale.set(0.92, 1.25, 0.85);
  lPalm.castShadow = true;
  const lThumb = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 10), mittenMat);
  lThumb.position.set(-0.055, 0.01, 0.03);
  leftMitten.add(lPalm, lThumb);
  leftArmPivot.add(leftMitten);

  // Detailed Antique Brass Oil Lantern hanging from Santa's left mitten
  const lanternPivot = new THREE.Group();
  lanternPivot.position.set(0.2, -0.44, 0.22);
  leftArmPivot.add(lanternPivot);

  // Curved wire bail handle
  const bailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.085, -0.22, 0),
    new THREE.Vector3(-0.08, -0.08, 0),
    new THREE.Vector3(0, 0.02, 0),
    new THREE.Vector3(0.08, -0.08, 0),
    new THREE.Vector3(0.085, -0.22, 0),
  ]);
  const bailHandle = new THREE.Mesh(new THREE.TubeGeometry(bailCurve, 18, 0.005, 6, false), brassMat);
  lanternPivot.add(bailHandle);

  // Stepped brass cap & vented hood
  const lanternCap = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.045, 0.045, 16), brassMat);
  lanternCap.position.y = -0.16;
  const lanternHood = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.082, 0.055, 16), brassMat);
  lanternHood.position.y = -0.205;
  lanternPivot.add(lanternCap, lanternHood);

  // Glass chimney globe
  const glassChimneyMat = new THREE.MeshPhysicalMaterial({
    color: 0xfff3db,
    transparent: true,
    opacity: 0.34,
    roughness: 0.08,
    metalness: 0.05,
  });
  const glassGlobe = new THREE.Mesh(new THREE.SphereGeometry(0.072, 16, 14), glassChimneyMat);
  glassGlobe.scale.set(1, 1.32, 1);
  glassGlobe.position.y = -0.31;
  lanternPivot.add(glassGlobe);

  // Glowing inner lantern flame & warm point light
  const lanternFlameMat = new THREE.MeshStandardMaterial({
    color: 0xffe9a6,
    emissive: 0xffa62b,
    emissiveIntensity: 3.2,
  });
  const lanternFlame = new THREE.Mesh(new THREE.ConeGeometry(0.016, 0.048, 8), lanternFlameMat);
  lanternFlame.position.y = -0.32;
  lanternPivot.add(lanternFlame);

  const lanternLight = new THREE.PointLight(0xffb452, 1.85, 4.6, 1.65);
  lanternLight.position.set(0, -0.31, 0.04);
  lanternPivot.add(lanternLight);

  // 4 protective vertical brass guard bars
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + Math.PI / 4;
    const guard = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.19, 6), brassMat);
    guard.position.set(Math.cos(a) * 0.082, -0.31, Math.sin(a) * 0.082);
    lanternPivot.add(guard);
  }

  // Stepped brass oil reservoir base
  const lanternBaseTop = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.1, 0.045, 18), brassMat);
  lanternBaseTop.position.y = -0.41;
  const lanternBaseFoot = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.105, 0.028, 18), brassMat);
  lanternBaseFoot.position.y = -0.445;
  lanternBaseFoot.castShadow = true;
  lanternPivot.add(lanternBaseTop, lanternBaseFoot);

  // =========================================================================
  // 8. Interactive Laugh Burst & Silky-Smooth Animation Loop
  // =========================================================================
  let laughBoost = 0;
  const hohoTex = createHoHoTexture('Ho! Ho! Ho!');
  const activeHoHos: FloatingHoHo[] = [];

  const triggerHeartyLaugh = () => {
    laughBoost = 2.5;
    for (let i = 0; i < 2; i++) {
      const mat = new THREE.SpriteMaterial({
        map: hohoTex,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
      const sprite = new THREE.Sprite(mat);
      sprite.position.set((Math.random() - 0.5) * 0.45, 1.9 + i * 0.25, 0.16);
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
    if (laughBoost > 0) {
      laughBoost = Math.max(0, laughBoost - dt);
    }
    const amp = 1 + Math.min(1.15, laughBoost * 0.52);

    // Warm breathing + rhythmic belly chuckle
    const chuckle = Math.sin(elapsed * 7.6);
    const chuckleFast = Math.sin(elapsed * 11.4);
    const sway = Math.sin(elapsed * 1.75);

    torsoPivot.position.y = 0.62 + Math.abs(chuckle) * 0.018 * amp;
    torsoPivot.rotation.x = -0.02 - Math.max(0, chuckle) * 0.032 * amp;
    torsoPivot.rotation.z = sway * 0.024;

    // Gentle chest/belly breath expansion
    coatBody.scale.set(
      1 + Math.max(0, chuckleFast) * 0.018 * amp,
      1,
      1 + Math.max(0, chuckleFast) * 0.024 * amp
    );

    // Jovial head tilt, jaw/mouth laugh, beard bob, and natural blinking
    headPivot.rotation.x = -0.04 - (0.5 + 0.5 * chuckle) * 0.065 * amp;
    headPivot.rotation.y = sway * 0.085;
    mouthPivot.scale.y = 0.65 + (0.5 + 0.5 * chuckleFast) * 0.55 * amp;
    beardPivot.position.y = 0.048 - (0.5 + 0.5 * chuckleFast) * 0.016 * amp;

    // Natural eye blink every ~3.8 seconds
    const blinkCycle = elapsed % 3.8;
    const blink = blinkCycle > 3.64 ? Math.sin(((blinkCycle - 3.64) / 0.16) * Math.PI) : 0;
    for (const lid of upperLids) {
      lid.rotation.x = THREE.MathUtils.lerp(-0.42, 0.55, blink);
    }

    // Subtle right shoulder/sack heave & left lantern pendulum swing
    rightArmPivot.rotation.x = Math.sin(elapsed * 3.8) * 0.035 * amp;
    sackPivot.rotation.z = 0.24 + Math.sin(elapsed * 3.8 - 0.5) * 0.025 * amp;
    leftArmPivot.rotation.z = Math.sin(elapsed * 1.75) * 0.03;
    lanternPivot.rotation.z = Math.sin(elapsed * 2.15 - 0.6) * 0.075;
    lanternPivot.rotation.x = Math.cos(elapsed * 1.8) * 0.04;

    // Warm flickering oil lantern flame & light
    const flicker = 0.9 + 0.15 * Math.sin(elapsed * 10.5) + 0.08 * Math.cos(elapsed * 17.3);
    lanternFlame.scale.set(1, flicker, 1);
    lanternLight.intensity = 1.75 * flicker;

    // Delayed spring motion on Santa's hat pom-pom
    hatPomPivot.rotation.z = Math.sin(elapsed * 7.6 - 0.9) * 0.08 * amp;
    hatPomPivot.rotation.x = Math.cos(elapsed * 3.8 - 0.6) * 0.06;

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
