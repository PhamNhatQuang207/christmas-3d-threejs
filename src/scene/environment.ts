import * as THREE from 'three';
import { createRugTexture, createWoodPlankTexture } from '../utils/textures';

export interface EnvironmentRig {
  group: THREE.Group;
  update: (elapsed: number) => void;
}

export function createEnvironment(): EnvironmentRig {
  const group = new THREE.Group();
  group.name = 'Environment';

  const { map: woodMap, bumpMap: woodBump } = createWoodPlankTexture(4, 3.5);
  const floorMat = new THREE.MeshStandardMaterial({
    map: woodMap,
    bumpMap: woodBump,
    bumpScale: 0.015,
    roughness: 0.55,
    metalness: 0.05,
  });

  const trimWoodMat = new THREE.MeshStandardMaterial({
    color: 0x2d180e,
    roughness: 0.48,
    metalness: 0.06,
  });

  const plasterMat = new THREE.MeshStandardMaterial({
    color: 0x3b2c25,
    roughness: 0.88,
    metalness: 0.02,
  });

  const exteriorLogMat = new THREE.MeshStandardMaterial({
    color: 0x21150f,
    roughness: 0.85,
  });

  // 1. Diorama Stage Floor (top surface at y = 0)
  const stageW = 9.6;
  const stageD = 8.0;
  const stageH = 0.36;
  const stageCenterZ = 0.2; // spans z = -3.8 to +4.2

  const floorGeo = new THREE.BoxGeometry(stageW, stageH, stageD);
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.position.set(0, -stageH / 2, stageCenterZ);
  floor.receiveShadow = true;
  group.add(floor);

  // Outer beveled mahogany plinth skirt
  const plinthGeo = new THREE.BoxGeometry(stageW + 0.16, 0.14, stageD + 0.16);
  const plinth = new THREE.Mesh(plinthGeo, trimWoodMat);
  plinth.position.set(0, -stageH + 0.04, stageCenterZ);
  plinth.receiveShadow = true;
  group.add(plinth);

  // Circular holiday rug
  const rugTex = createRugTexture();
  const rugGeo = new THREE.CylinderGeometry(2.95, 2.98, 0.022, 64);
  const rugMat = new THREE.MeshStandardMaterial({
    map: rugTex,
    roughness: 0.92,
    metalness: 0.0,
  });
  const rug = new THREE.Mesh(rugGeo, rugMat);
  rug.position.set(0.45, 0.011, 0.25);
  rug.receiveShadow = true;
  group.add(rug);

  // 2. L-Corner Cabin Walls
  const wallH = 5.4;
  const wallThick = 0.24;
  const backZ = -3.8;
  const leftX = -4.68;

  // Back wall has a panoramic window cutout:
  // Window opening: x in [-0.05, 3.35] (width 3.4), y in [1.25, 4.05] (height 2.8)
  const winCenterX = 1.65;
  const winCenterY = 2.65;
  const winW = 3.4;
  const winH = 2.8;
  const winLeft = winCenterX - winW / 2; // -0.05
  const winRight = winCenterX + winW / 2; // 3.35
  const winBottom = winCenterY - winH / 2; // 1.25
  const winTop = winCenterY + winH / 2; // 4.05

  const addWallSegment = (
    w: number,
    h: number,
    d: number,
    x: number,
    y: number,
    z: number,
    hasWainscot = false
  ) => {
    const seg = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), plasterMat);
    seg.position.set(x, y, z);
    seg.receiveShadow = true;
    seg.castShadow = true;
    group.add(seg);

    // Exterior backing plate so 360° orbit always sees finished wood
    const ext = new THREE.Mesh(
      new THREE.BoxGeometry(w + 0.01, h, 0.04),
      exteriorLogMat
    );
    ext.position.set(x, y, z - d / 2 - 0.015);
    group.add(ext);

    if (hasWainscot) {
      const wainH = Math.min(1.18, h);
      const wain = new THREE.Mesh(
        new THREE.BoxGeometry(w, wainH, 0.045),
        trimWoodMat
      );
      wain.position.set(x, wainH / 2, z + d / 2 + 0.02);
      wain.receiveShadow = true;
      group.add(wain);
    }
  };

  // Back wall left section: x from -4.8 to -0.05 (w = 4.75)
  const leftSecW = winLeft - -4.8;
  addWallSegment(leftSecW, wallH, wallThick, -4.8 + leftSecW / 2, wallH / 2, backZ, true);

  // Back wall right section: x from 3.35 to 4.8 (w = 1.45)
  const rightSecW = 4.8 - winRight;
  addWallSegment(rightSecW, wallH, wallThick, winRight + rightSecW / 2, wallH / 2, backZ, true);

  // Back wall below window: x from -0.05 to 3.35, y from 0 to 1.25
  addWallSegment(winW, winBottom, wallThick, winCenterX, winBottom / 2, backZ, true);

  // Back wall above window: x from -0.05 to 3.35, y from 4.05 to 5.4
  const topSecH = wallH - winTop;
  addWallSegment(winW, topSecH, wallThick, winCenterX, winTop + topSecH / 2, backZ, false);

  // Back wall top crown beam
  const backCrown = new THREE.Mesh(new THREE.BoxGeometry(stageW + 0.12, 0.22, 0.34), trimWoodMat);
  backCrown.position.set(0, wallH + 0.04, backZ + 0.02);
  group.add(backCrown);

  // Left wall (solid): x = -4.68, z from -3.8 to 4.2 (len = 8.0)
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(wallThick, wallH, stageD), plasterMat);
  leftWall.position.set(leftX, wallH / 2, stageCenterZ);
  leftWall.receiveShadow = true;
  leftWall.castShadow = true;
  group.add(leftWall);

  const leftExt = new THREE.Mesh(new THREE.BoxGeometry(0.05, wallH, stageD), exteriorLogMat);
  leftExt.position.set(leftX - wallThick / 2 - 0.02, wallH / 2, stageCenterZ);
  group.add(leftExt);

  const leftWain = new THREE.Mesh(new THREE.BoxGeometry(0.045, 1.18, stageD), trimWoodMat);
  leftWain.position.set(leftX + wallThick / 2 + 0.02, 0.59, stageCenterZ);
  leftWain.receiveShadow = true;
  group.add(leftWain);

  const leftCrown = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.22, stageD + 0.12), trimWoodMat);
  leftCrown.position.set(leftX + 0.02, wallH + 0.04, stageCenterZ);
  group.add(leftCrown);

  // 3. Panoramic Frosted Winter Window + Sill + Fairy Lights
  const winGroup = new THREE.Group();
  winGroup.position.set(winCenterX, winCenterY, backZ + 0.02);
  group.add(winGroup);

  const frameT = 0.11;
  // Outer window casing
  const topFrame = new THREE.Mesh(new THREE.BoxGeometry(winW + 0.2, frameT, 0.3), trimWoodMat);
  topFrame.position.y = winH / 2 + frameT / 2 - 0.03;
  const botSill = new THREE.Mesh(new THREE.BoxGeometry(winW + 0.32, 0.12, 0.42), trimWoodMat);
  botSill.position.set(0, -winH / 2 - 0.02, 0.05);
  const leftFrame = new THREE.Mesh(new THREE.BoxGeometry(frameT, winH, 0.3), trimWoodMat);
  leftFrame.position.x = -winW / 2;
  const rightFrame = new THREE.Mesh(new THREE.BoxGeometry(frameT, winH, 0.3), trimWoodMat);
  rightFrame.position.x = winW / 2;
  winGroup.add(topFrame, botSill, leftFrame, rightFrame);

  // 2x3 Mullion grid
  for (const mx of [-winW / 6, winW / 6]) {
    const mullionV = new THREE.Mesh(new THREE.BoxGeometry(0.055, winH, 0.14), trimWoodMat);
    mullionV.position.x = mx;
    winGroup.add(mullionV);
  }
  const mullionH = new THREE.Mesh(new THREE.BoxGeometry(winW, 0.055, 0.14), trimWoodMat);
  mullionH.position.y = 0.15;
  winGroup.add(mullionH);

  // Subtle translucent glass pane
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xcce4ff,
    transparent: true,
    opacity: 0.11,
    roughness: 0.15,
    metalness: 0.05,
    reflectivity: 0.8,
  });
  const glassPane = new THREE.Mesh(new THREE.PlaneGeometry(winW - 0.1, winH - 0.1), glassMat);
  winGroup.add(glassPane);

  // Snow pile along exterior sill
  const snowMat = new THREE.MeshStandardMaterial({
    color: 0xeef5ff,
    roughness: 0.85,
    metalness: 0.02,
  });
  const sillSnow = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, winW - 0.1, 12), snowMat);
  sillSnow.rotation.z = Math.PI / 2;
  sillSnow.scale.set(0.65, 1, 1);
  sillSnow.position.set(0, -winH / 2 + 0.06, -0.14);
  winGroup.add(sillSnow);

  // Draping warm fairy lights along window top
  const winBulbMat = new THREE.MeshStandardMaterial({
    color: 0xffe4a8,
    emissive: 0xffb84d,
    emissiveIntensity: 2.1,
    roughness: 0.2,
  });
  const winBulbs: THREE.Mesh[] = [];
  const bulbGeo = new THREE.SphereGeometry(0.032, 10, 10);
  for (let i = 0; i < 15; i++) {
    const t = i / 14;
    const bx = -winW / 2 + 0.18 + t * (winW - 0.36);
    const sag = Math.sin(t * Math.PI * 3) * 0.11;
    const by = winH / 2 - 0.12 - Math.abs(sag);
    const bulb = new THREE.Mesh(bulbGeo, winBulbMat.clone());
    bulb.position.set(bx, by, 0.16);
    winGroup.add(bulb);
    winBulbs.push(bulb);
  }

  // Framed holiday portrait on left wall (behind/above sofa area, north of fireplace)
  const frameGroup = new THREE.Group();
  frameGroup.position.set(leftX + wallThick / 2 + 0.02, 2.7, 1.9);
  frameGroup.rotation.y = Math.PI / 2;
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xd8ac56,
    roughness: 0.32,
    metalness: 0.82,
  });
  const picOuter = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.88, 0.05), goldMat);
  const picInner = new THREE.Mesh(
    new THREE.PlaneGeometry(0.96, 0.7),
    new THREE.MeshStandardMaterial({ color: 0x162d47, roughness: 0.6 })
  );
  picInner.position.z = 0.028;
  const picMoon = new THREE.Mesh(
    new THREE.CircleGeometry(0.11, 20),
    new THREE.MeshStandardMaterial({ color: 0xfff0c4, emissive: 0xffd780, emissiveIntensity: 0.7 })
  );
  picMoon.position.set(0.22, 0.14, 0.031);
  frameGroup.add(picOuter, picInner, picMoon);
  group.add(frameGroup);

  // 4. Outdoor Moonlit Winter Landscape (strictly behind panoramic window & back wall)
  const outdoor = new THREE.Group();
  outdoor.name = 'WinterBackdrop';
  group.add(outdoor);

  // Deep midnight backdrop sky behind the window
  const skyGeo = new THREE.PlaneGeometry(6.2, 5.2);
  const skyMat = new THREE.MeshBasicMaterial({ color: 0x091426 });
  const sky = new THREE.Mesh(skyGeo, skyMat);
  sky.position.set(1.65, 2.75, -10.8);
  outdoor.add(sky);

  // Twinkling stars in outdoor night sky
  const starCount = 120;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    starPos[i * 3] = -1.2 + Math.random() * 5.6;
    starPos[i * 3 + 1] = 1.4 + Math.random() * 3.6;
    starPos[i * 3 + 2] = -10.5 + Math.random() * 0.4;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const starMat = new THREE.PointsMaterial({
    color: 0xe6f0ff,
    size: 0.065,
    transparent: true,
    opacity: 0.88,
  });
  const stars = new THREE.Points(starGeo, starMat);
  outdoor.add(stars);

  // Glowing winter moon visible through window
  const moonMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.38, 24, 24),
    new THREE.MeshBasicMaterial({ color: 0xfff6dd })
  );
  moonMesh.position.set(2.65, 3.65, -9.8);
  outdoor.add(moonMesh);

  // Rolling snow hills constrained strictly behind panoramic window (x in [-0.45, 3.75], z < -5.5)
  const hill1 = new THREE.Mesh(new THREE.SphereGeometry(2.8, 28, 16), snowMat);
  hill1.scale.set(0.74, 0.36, 0.55);
  hill1.position.set(1.65, 0.35, -7.2);
  hill1.receiveShadow = true;
  outdoor.add(hill1);

  const hill2 = new THREE.Mesh(new THREE.SphereGeometry(3.0, 28, 16), snowMat);
  hill2.scale.set(0.72, 0.42, 0.55);
  hill2.position.set(1.65, 0.45, -9.2);
  outdoor.add(hill2);

  // Snow-dusted pine silhouettes outside window
  const pineGreenMat = new THREE.MeshStandardMaterial({ color: 0x133329, roughness: 0.9 });
  const outerPines = [
    { x: 0.15, z: -6.1, s: 0.92 },
    { x: 0.85, z: -7.4, s: 1.08 },
    { x: 1.65, z: -8.3, s: 1.18 },
    { x: 2.55, z: -7.1, s: 1.0 },
    { x: 3.15, z: -8.2, s: 1.1 },
    { x: 2.15, z: -5.8, s: 0.82 },
  ];
  for (const p of outerPines) {
    const pine = new THREE.Group();
    pine.position.set(p.x, 0.72, p.z);
    pine.scale.setScalar(p.s);
    for (let layer = 0; layer < 3; layer++) {
      const r = 0.65 - layer * 0.16;
      const h = 1.1 - layer * 0.14;
      const cone = new THREE.Mesh(new THREE.ConeGeometry(r, h, 10), pineGreenMat);
      cone.position.y = layer * 0.68 + 0.55;
      const cap = new THREE.Mesh(new THREE.ConeGeometry(r * 0.72, h * 0.42, 10), snowMat);
      cap.position.y = layer * 0.68 + 0.88;
      pine.add(cone, cap);
    }
    outdoor.add(pine);
  }

  // 5. Room & Moonlight Lighting Rig
  const hemi = new THREE.HemisphereLight(0x8bb6ea, 0x3b2416, 0.58);
  group.add(hemi);

  // Warm main key light casting clean soft shadows across the diorama
  const keyLight = new THREE.DirectionalLight(0xffe1b8, 1.55);
  keyLight.position.set(4.8, 7.8, 6.2);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(2048, 2048);
  keyLight.shadow.camera.near = 1.0;
  keyLight.shadow.camera.far = 22.0;
  keyLight.shadow.camera.left = -6.2;
  keyLight.shadow.camera.right = 6.2;
  keyLight.shadow.camera.top = 6.2;
  keyLight.shadow.camera.bottom = -5.5;
  keyLight.shadow.bias = -0.0004;
  keyLight.shadow.normalBias = 0.03;
  group.add(keyLight);

  // Cool winter moonlight entering through window & lighting outdoor snow
  const moonLight = new THREE.DirectionalLight(0x7fb4ff, 0.55);
  moonLight.position.set(3.2, 5.5, -10.5);
  group.add(moonLight);

  // Warm fill near record player & front right
  const tableFill = new THREE.PointLight(0xffcb82, 2.0, 6.0, 1.5);
  tableFill.position.set(3.1, 2.25, 1.75);
  group.add(tableFill);

  const update = (elapsed: number) => {
    for (let i = 0; i < winBulbs.length; i++) {
      const mat = winBulbs[i].material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = 1.65 + 0.65 * Math.sin(elapsed * 2.4 + i * 0.85);
    }
    starMat.opacity = 0.75 + 0.18 * Math.sin(elapsed * 1.4);
  };

  return { group, update };
}
