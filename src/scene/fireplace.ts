import * as THREE from 'three';
import { createBarkTexture, createSnowflakeTexture, createStoneTexture } from '../utils/textures';

export interface FireplaceRig {
  group: THREE.Group;
  stokeFire: () => void;
  update: (elapsed: number, dt: number) => void;
}

const FIRE_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  uniform float uTime;
  uniform float uIntensity;
  void main() {
    vUv = uv;
    vec3 pos = position;
    float sway = sin(uTime * 5.2 + pos.y * 4.0) * 0.045 * vUv.y * uIntensity;
    float sway2 = cos(uTime * 8.1 + pos.x * 6.0) * 0.02 * vUv.y;
    pos.x += sway + sway2;
    pos.z += cos(uTime * 4.5 + pos.y * 5.0) * 0.025 * vUv.y;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const FIRE_FRAGMENT_SHADER = /* glsl */ `
  varying vec2 vUv;
  uniform float uTime;
  uniform float uIntensity;
  uniform float uSeed;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p *= 2.04;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uv = vUv;
    float xDist = abs(uv.x - 0.5) * 2.0;
    float taper = mix(0.92, 0.15, pow(uv.y, 0.85));

    vec2 nUv = vec2(uv.x * 3.6 + uSeed, uv.y * 3.2 - uTime * 2.35);
    float n = fbm(nUv);

    float flameShape = (1.0 - smoothstep(taper * 0.35, taper, xDist + (n - 0.5) * 0.42));
    float verticalFade = smoothstep(0.0, 0.14, uv.y) * (1.0 - smoothstep(0.55, 1.0, uv.y + (n - 0.5) * 0.25));
    float alpha = clamp(flameShape * verticalFade * (1.15 + uIntensity * 0.35), 0.0, 1.0);

    vec3 deepRed = vec3(0.95, 0.22, 0.03);
    vec3 warmAmber = vec3(1.0, 0.58, 0.1);
    vec3 hotCore = vec3(1.0, 0.94, 0.65);

    float heat = clamp(alpha * (1.0 - uv.y * 0.55) + (1.0 - xDist) * 0.25, 0.0, 1.0);
    vec3 color = mix(deepRed, warmAmber, smoothstep(0.18, 0.58, heat));
    color = mix(color, hotCore, smoothstep(0.62, 0.95, heat));
    color *= (1.3 + uIntensity * 0.55);

    if (alpha < 0.02) discard;
    gl_FragColor = vec4(color, alpha * 0.92);
  }
`;

export function createFireplace(position = new THREE.Vector3(-4.08, 0, -0.85)): FireplaceRig {
  const group = new THREE.Group();
  group.name = 'Fireplace';
  group.position.copy(position);
  // Rotate so local +Z faces +X (into the room)
  group.rotation.y = Math.PI / 2;

  const { map: stoneMap, bumpMap: stoneBump } = createStoneTexture(2, 2.5);
  const stoneMat = new THREE.MeshStandardMaterial({
    map: stoneMap,
    bumpMap: stoneBump,
    bumpScale: 0.035,
    roughness: 0.88,
  });

  const darkBrickMat = new THREE.MeshStandardMaterial({
    color: 0x1b1412,
    roughness: 0.94,
  });

  const walnutMat = new THREE.MeshStandardMaterial({
    color: 0x361d11,
    roughness: 0.45,
    metalness: 0.06,
  });

  const ironMat = new THREE.MeshStandardMaterial({
    color: 0x1d1e22,
    roughness: 0.55,
    metalness: 0.72,
  });

  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xdfb861,
    roughness: 0.28,
    metalness: 0.85,
  });

  // 1. Raised Stone Hearth Slab
  const hearth = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.16, 1.28), stoneMat);
  hearth.position.set(0, 0.08, 0.18);
  hearth.receiveShadow = true;
  hearth.castShadow = true;
  group.add(hearth);

  // 2. Stone Surround Pillars, Header & Chimney Breast (back flush to left wall)
  const surroundSideW = 0.46;
  const fireboxW = 1.24;
  const fireboxH = 1.18;

  // Left & right stone piers
  for (const side of [-1, 1]) {
    const pier = new THREE.Mesh(new THREE.BoxGeometry(surroundSideW, 1.48, 0.86), stoneMat);
    pier.position.set(side * (fireboxW / 2 + surroundSideW / 2), 0.16 + 0.74, -0.04);
    pier.castShadow = true;
    pier.receiveShadow = true;
    group.add(pier);
  }

  // Firebox back wall & floor
  const fireboxBack = new THREE.Mesh(new THREE.BoxGeometry(fireboxW + 0.1, fireboxH + 0.15, 0.18), darkBrickMat);
  fireboxBack.position.set(0, 0.16 + fireboxH / 2, -0.36);
  group.add(fireboxBack);

  const fireboxFloor = new THREE.Mesh(new THREE.BoxGeometry(fireboxW, 0.05, 0.7), darkBrickMat);
  fireboxFloor.position.set(0, 0.185, -0.02);
  group.add(fireboxFloor);

  // Stone lintel & upper chimney breast up to 5.4m
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(2.16, 0.36, 0.86), stoneMat);
  lintel.position.set(0, 1.48 + 0.04, -0.04);
  lintel.castShadow = true;
  group.add(lintel);

  const chimney = new THREE.Mesh(new THREE.BoxGeometry(1.62, 3.65, 0.74), stoneMat);
  chimney.position.set(0, 1.78 + 3.65 / 2, -0.1);
  chimney.castShadow = true;
  chimney.receiveShadow = true;
  group.add(chimney);

  // Carved Dark Walnut Mantel Shelf
  const mantel = new THREE.Mesh(new THREE.BoxGeometry(2.44, 0.13, 0.98), walnutMat);
  mantel.position.set(0, 1.72, 0.02);
  mantel.castShadow = true;
  mantel.receiveShadow = true;
  group.add(mantel);

  const mantelTrim = new THREE.Mesh(new THREE.BoxGeometry(2.32, 0.07, 0.9), walnutMat);
  mantelTrim.position.set(0, 1.63, 0.0);
  group.add(mantelTrim);

  // Brass Fender Rail on hearth front
  const fenderBar = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 2.1, 12), brassMat);
  fenderBar.rotation.z = Math.PI / 2;
  fenderBar.position.set(0, 0.27, 0.7);
  group.add(fenderBar);
  for (const px of [-1.02, 0, 1.02]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 0.13, 10), brassMat);
    post.position.set(px, 0.22, 0.7);
    group.add(post);
  }

  // Wrought-iron Grate & Charred Firewood Logs
  const grateBase = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.04, 0.42), ironMat);
  grateBase.position.set(0, 0.28, -0.06);
  group.add(grateBase);

  const barkMat = new THREE.MeshStandardMaterial({
    map: createBarkTexture(),
    color: 0x3b2419,
    roughness: 0.92,
  });
  const emberMat = new THREE.MeshStandardMaterial({
    color: 0x2b1208,
    emissive: 0xff5511,
    emissiveIntensity: 1.5,
    roughness: 0.7,
  });

  const logSpecs = [
    { x: 0, y: 0.36, z: -0.06, ry: 0.15, rz: Math.PI / 2 - 0.06, len: 0.76, r: 0.085 },
    { x: -0.06, y: 0.37, z: 0.05, ry: -0.28, rz: Math.PI / 2 + 0.05, len: 0.72, r: 0.075 },
    { x: 0.05, y: 0.47, z: -0.02, ry: 0.48, rz: Math.PI / 2 - 0.18, len: 0.64, r: 0.072 },
  ];
  for (const ls of logSpecs) {
    const log = new THREE.Mesh(new THREE.CylinderGeometry(ls.r * 0.9, ls.r, ls.len, 12), barkMat);
    log.position.set(ls.x, ls.y, ls.z);
    log.rotation.set(0, ls.ry, ls.rz);
    log.castShadow = true;
    group.add(log);
  }

  // Glowing ember bed beneath logs
  const emberBed = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.06, 0.32), emberMat);
  emberBed.position.set(0, 0.29, -0.05);
  group.add(emberBed);

  // 3. Custom GLSL Animated Flames (3 crossed layers for rich 3D volume)
  const flameUniformsList: { uTime: { value: number }; uIntensity: { value: number }; uSeed: { value: number } }[] = [];
  const flameAngles = [0, 0.42, -0.42];
  for (let i = 0; i < flameAngles.length; i++) {
    const uniforms = {
      uTime: { value: 0 },
      uIntensity: { value: 1.0 },
      uSeed: { value: i * 11.7 },
    };
    flameUniformsList.push(uniforms);

    const flameMat = new THREE.ShaderMaterial({
      uniforms,
      vertexShader: FIRE_VERTEX_SHADER,
      fragmentShader: FIRE_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });
    const flamePlane = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.72, 12, 16), flameMat);
    flamePlane.position.set((i - 1) * 0.06, 0.66, -0.04 + i * 0.015);
    flamePlane.rotation.y = flameAngles[i];
    group.add(flamePlane);
  }

  // 4. Rising Glowing Sparks / Embers
  const sparkCount = 42;
  const sparkPositions = new Float32Array(sparkCount * 3);
  const sparkSeeds = new Float32Array(sparkCount * 3); // [phase, speed, radius]
  for (let i = 0; i < sparkCount; i++) {
    sparkPositions[i * 3] = (Math.random() - 0.5) * 0.55;
    sparkPositions[i * 3 + 1] = 0.35 + Math.random() * 0.75;
    sparkPositions[i * 3 + 2] = -0.05 + (Math.random() - 0.5) * 0.2;
    sparkSeeds[i * 3] = Math.random();
    sparkSeeds[i * 3 + 1] = 0.45 + Math.random() * 0.65;
    sparkSeeds[i * 3 + 2] = 0.06 + Math.random() * 0.14;
  }
  const sparkGeo = new THREE.BufferGeometry();
  sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPositions, 3));
  const sparkMat = new THREE.PointsMaterial({
    map: createSnowflakeTexture('soft'),
    color: 0xffb347,
    size: 0.05,
    transparent: true,
    opacity: 0.88,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const sparks = new THREE.Points(sparkGeo, sparkMat);
  group.add(sparks);

  // 5. Warm Flickering Firelight (casts soft dynamic shadows on Santa & rug)
  const fireLight = new THREE.PointLight(0xff7b2c, 4.4, 9.2, 1.5);
  fireLight.position.set(0, 0.78, 0.52);
  fireLight.castShadow = true;
  fireLight.shadow.bias = -0.001;
  group.add(fireLight);

  // 6. Mantel Garland, 3 Swaying Stockings & 3 Flickering Ivory Candles
  const pineMat = new THREE.MeshStandardMaterial({ color: 0x15472b, roughness: 0.85 });
  const berryMat = new THREE.MeshStandardMaterial({ color: 0xb91d24, roughness: 0.35 });
  const garlandPts: THREE.Vector3[] = [];
  for (let i = 0; i <= 20; i++) {
    const t = i / 20;
    const gx = -1.08 + t * 2.16;
    const sag = Math.sin(t * Math.PI * 3) * 0.08;
    garlandPts.push(new THREE.Vector3(gx, 1.77 - Math.abs(sag) * 0.4, 0.49));
  }
  const garlandCurve = new THREE.CatmullRomCurve3(garlandPts);
  const garland = new THREE.Mesh(new THREE.TubeGeometry(garlandCurve, 44, 0.068, 8, false), pineMat);
  group.add(garland);

  for (let i = 0; i < 12; i++) {
    const pt = garlandCurve.getPoint(i / 11);
    const berry = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 8), berryMat);
    berry.position.copy(pt).add(new THREE.Vector3(0, 0.04, 0.05));
    group.add(berry);
  }

  // 3 Knit Christmas Stockings
  const stockingColors = [0xa81c24, 0x1a5634, 0xd4a448];
  const whiteCuffMat = new THREE.MeshStandardMaterial({ color: 0xf4eee4, roughness: 0.92 });
  const stockingPivots: THREE.Group[] = [];

  stockingColors.forEach((col, idx) => {
    const pivot = new THREE.Group();
    pivot.position.set(-0.62 + idx * 0.62, 1.66, 0.47);
    const sockMat = new THREE.MeshStandardMaterial({ color: col, roughness: 0.88 });

    const cuff = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.09, 0.09), whiteCuffMat);
    cuff.position.y = -0.05;
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.28, 0.075), sockMat);
    leg.position.y = -0.22;
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.12, 0.08), sockMat);
    foot.position.set(0.05, -0.34, 0);
    const toe = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 10), whiteCuffMat);
    toe.position.set(0.15, -0.34, 0);

    pivot.add(cuff, leg, foot, toe);
    group.add(pivot);
    stockingPivots.push(pivot);
  });

  // 3 Flickering Ivory Pillar Candles on brass holders
  const candleWaxMat = new THREE.MeshStandardMaterial({ color: 0xf6eedf, roughness: 0.55 });
  const candleFlameMat = new THREE.MeshStandardMaterial({
    color: 0xffe49e,
    emissive: 0xffa733,
    emissiveIntensity: 2.8,
  });
  const candleFlames: THREE.Mesh[] = [];
  const candleSpecs = [
    { x: -0.78, h: 0.24 },
    { x: -0.58, h: 0.17 },
    { x: 0.72, h: 0.21 },
  ];
  for (const cs of candleSpecs) {
    const holder = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.03, 14), brassMat);
    holder.position.set(cs.x, 1.8, 0.18);
    const wax = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.044, cs.h, 14), candleWaxMat);
    wax.position.set(cs.x, 1.815 + cs.h / 2, 0.18);
    const cFlame = new THREE.Mesh(new THREE.ConeGeometry(0.016, 0.055, 8), candleFlameMat);
    cFlame.position.set(cs.x, 1.83 + cs.h + 0.03, 0.18);
    group.add(holder, wax, cFlame);
    candleFlames.push(cFlame);
  }

  let stokeBoost = 0;

  const stokeFire = () => {
    stokeBoost = 3.2;
  };

  const update = (elapsed: number, dt: number) => {
    if (stokeBoost > 0) {
      stokeBoost = Math.max(0, stokeBoost - dt);
    }
    const boostFactor = 1 + Math.min(0.65, stokeBoost * 0.24);

    for (const u of flameUniformsList) {
      u.uTime.value = elapsed;
      u.uIntensity.value = boostFactor;
    }

    // Smooth multi-sine firelight flicker
    const flicker =
      Math.sin(elapsed * 7.3) * 0.35 +
      Math.sin(elapsed * 13.7 + 1.1) * 0.22 +
      Math.sin(elapsed * 21.5 + 2.4) * 0.12;

    fireLight.intensity = (4.2 + flicker) * boostFactor;
    emberMat.emissiveIntensity = 1.45 + flicker * 0.45 + (boostFactor - 1) * 1.2;

    // Rising sparks inside firebox
    const posAttr = sparkGeo.getAttribute('position') as THREE.BufferAttribute;
    for (let i = 0; i < sparkCount; i++) {
      const phase = sparkSeeds[i * 3];
      const speed = sparkSeeds[i * 3 + 1] * boostFactor;
      const rad = sparkSeeds[i * 3 + 2];
      const life = (elapsed * speed + phase) % 1;
      const y = 0.32 + life * 0.95;
      const x = Math.sin(elapsed * 3.2 + phase * 18) * rad;
      const z = -0.05 + Math.cos(elapsed * 2.7 + phase * 14) * rad * 0.5;
      posAttr.setXYZ(i, x, y, z);
    }
    posAttr.needsUpdate = true;

    // Gentle draft sway on mantel stockings
    for (let i = 0; i < stockingPivots.length; i++) {
      stockingPivots[i].rotation.z = Math.sin(elapsed * 1.4 + i * 1.3) * 0.035;
      stockingPivots[i].rotation.x = Math.cos(elapsed * 1.1 + i * 0.9) * 0.02;
    }

    // Candle flame shimmer
    for (let i = 0; i < candleFlames.length; i++) {
      const f = candleFlames[i];
      const s = 0.92 + 0.16 * Math.sin(elapsed * 9.5 + i * 2.1);
      f.scale.set(1, s, 1);
      f.rotation.z = Math.sin(elapsed * 7.2 + i) * 0.08;
    }
  };

  return { group, stokeFire, update };
}
