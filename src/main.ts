import './style.css';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

import { createEnvironment } from './scene/environment';
import { createChristmasTree, type TreeLightMode } from './scene/christmasTree';
import { createSantaClaus } from './scene/santa';
import { createGifts } from './scene/gifts';
import { createFireplace } from './scene/fireplace';
import { createSnowfall, type SnowDensity } from './scene/snow';
import { createRecordPlayer } from './scene/recordPlayer';
import { ChristmasAudioEngine } from './audio/christmasAudio';

interface CameraPreset {
  pos: THREE.Vector3;
  target: THREE.Vector3;
}

const CAMERA_PRESETS: Record<string, CameraPreset> = {
  overview: {
    pos: new THREE.Vector3(5.95, 3.75, 7.15),
    target: new THREE.Vector3(-0.15, 1.6, -0.35),
  },
  tree: {
    pos: new THREE.Vector3(4.15, 2.55, 4.35),
    target: new THREE.Vector3(0.65, 2.32, -1.15),
  },
  santa: {
    pos: new THREE.Vector3(-0.2, 1.48, 3.65),
    target: new THREE.Vector3(-1.35, 0.92, 0.55),
  },
  fireplace: {
    pos: new THREE.Vector3(-1.55, 1.45, -2.35),
    target: new THREE.Vector3(-4.05, 1.05, -0.85),
  },
  turntable: {
    pos: new THREE.Vector3(1.95, 1.85, 2.95),
    target: new THREE.Vector3(3.1, 0.98, 1.35),
  },
};

function init(): void {
  const canvas = document.getElementById('christmas-canvas') as HTMLCanvasElement;
  if (!canvas) return;

  const loadingScreen = document.getElementById('loading-screen');
  const loadingBarFill = document.getElementById('loading-bar-fill');
  const loadingPercent = document.getElementById('loading-percent');
  const loadingStatus = document.getElementById('loading-status');

  let currentProgress = 8;
  const setLoadingProgress = (pct: number, statusText?: string) => {
    currentProgress = Math.max(currentProgress, Math.min(100, Math.round(pct)));
    if (loadingBarFill) loadingBarFill.style.width = `${currentProgress}%`;
    if (loadingPercent) loadingPercent.textContent = `${currentProgress}%`;
    if (statusText && loadingStatus) loadingStatus.textContent = statusText;
  };

  setLoadingProgress(15, 'Đang khởi tạo ánh sáng & tuyết rơi...');

  // 1. Scene, Camera & Renderer
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x09111a);
  scene.fog = new THREE.FogExp2(0x09111a, 0.022);

  const camera = new THREE.PerspectiveCamera(
    45,
    window.innerWidth / window.innerHeight,
    0.1,
    60
  );
  camera.position.copy(CAMERA_PRESETS.overview.pos);

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;

  // 2. Post-Processing (Render -> Warm Selective Bloom -> Output)
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(window.innerWidth, window.innerHeight),
    0.36,
    0.48,
    0.86
  );
  composer.addPass(bloomPass);
  composer.addPass(new OutputPass());

  // 3. OrbitControls
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.minDistance = 2.0;
  controls.maxDistance = 13.5;
  controls.maxPolarAngle = Math.PI * 0.49;
  controls.target.copy(CAMERA_PRESETS.overview.target);
  controls.update();

  // 4. Build 3D Christmas World
  setLoadingProgress(24, 'Đang dựng căn phòng ấm & lò sưởi...');
  const environment = createEnvironment();
  const fireplace = createFireplace();
  const gifts = createGifts();
  const snowfall = createSnowfall();
  const recordPlayer = createRecordPlayer();

  setLoadingProgress(40, 'Đang trang trí cây thông Noel...');
  const christmasTree = createChristmasTree();

  setLoadingProgress(50, 'Đang đón ông già Noel...');
  const santa = createSantaClaus(undefined, (ratio) => {
    setLoadingProgress(50 + ratio * 44, 'Đang đón ông già Noel...');
  });

  scene.add(
    environment.group,
    christmasTree.group,
    santa.group,
    gifts.group,
    fireplace.group,
    snowfall.group,
    recordPlayer.group
  );

  // 5. Audio Engine (preload official vocal YouTube player immediately)
  const audio = new ChristmasAudioEngine();
  audio.preloadVocal('yt-player-frame');

  // 6. Camera Transition State
  let camTransition: { active: boolean; pos: THREE.Vector3; target: THREE.Vector3 } = {
    active: false,
    pos: CAMERA_PRESETS.overview.pos.clone(),
    target: CAMERA_PRESETS.overview.target.clone(),
  };

  controls.addEventListener('start', () => {
    camTransition.active = false;
  });

  // 7. DOM Controls & Sync
  const startCta = document.getElementById('start-music-cta') as HTMLButtonElement;
  const playerCard = document.getElementById('player-card') as HTMLElement;
  const btnHidePlayer = document.getElementById('btn-hide-player') as HTMLButtonElement;
  const btnShowPlayer = document.getElementById('btn-show-player') as HTMLButtonElement;
  const btnPlayPause = document.getElementById('btn-play-pause') as HTMLButtonElement;
  const iconPlay = document.getElementById('icon-play') as unknown as SVGElement;
  const iconPause = document.getElementById('icon-pause') as unknown as SVGElement;
  const uiVinylDisc = document.getElementById('ui-vinyl-disc') as HTMLDivElement;
  const uiTrackTitle = document.getElementById('ui-track-title') as HTMLDivElement;
  const uiLyricLine = document.getElementById('ui-lyric-line') as HTMLDivElement;
  const volumeSlider = document.getElementById('volume-slider') as HTMLInputElement;
  const btnModeVocal = document.getElementById('btn-mode-vocal') as HTMLButtonElement;
  const btnModePiano = document.getElementById('btn-mode-piano') as HTMLButtonElement;
  const btnToggleVideo = document.getElementById('btn-toggle-video') as HTMLButtonElement;
  const ytDrawer = document.getElementById('yt-drawer') as HTMLDivElement;
  const btnCrackle = document.getElementById('btn-crackle') as HTMLButtonElement;
  const inputCustomAudio = document.getElementById('input-custom-audio') as HTMLInputElement;
  const btnResetTrack = document.getElementById('btn-reset-track') as HTMLButtonElement;
  const btnTreeLights = document.getElementById('btn-tree-lights') as HTMLButtonElement;
  const labelTreeLights = document.getElementById('label-tree-lights') as HTMLElement;
  const btnSnowMode = document.getElementById('btn-snow-mode') as HTMLButtonElement;
  const labelSnowMode = document.getElementById('label-snow-mode') as HTMLElement;
  const cameraButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-cam]'));
  const eqSpans = Array.from(document.querySelectorAll<HTMLSpanElement>('#ui-eq-bars span'));
  const tooltipEl = document.getElementById('hover-tooltip') as HTMLDivElement;

  let isPlayerHidden = false;

  const setPlayerHidden = (hidden: boolean) => {
    isPlayerHidden = hidden;
    playerCard.classList.toggle('is-hidden', hidden);
    playerCard.setAttribute('aria-hidden', String(hidden));
    btnShowPlayer.hidden = !hidden;
    if (hidden) {
      startCta.classList.add('hidden');
    } else if (!audio.isPlaying) {
      startCta.classList.remove('hidden');
    }
  };

  btnHidePlayer.addEventListener('click', () => setPlayerHidden(true));
  btnShowPlayer.addEventListener('click', () => setPlayerHidden(false));

  window.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const tag = (e.target as HTMLElement | null)?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    if (e.key === 'm' || e.key === 'M') {
      setPlayerHidden(!isPlayerHidden);
    }
  });

  const syncPlayerUI = () => {
    const playing = audio.isPlaying;
    const mode = audio.musicMode;
    iconPlay.toggleAttribute('hidden', playing);
    iconPause.toggleAttribute('hidden', !playing);
    uiVinylDisc.classList.toggle('spinning', playing);
    btnShowPlayer.classList.toggle('is-playing', playing);
    if (playing) {
      startCta.classList.add('hidden');
    }
    uiTrackTitle.textContent = audio.trackTitle;
    btnModeVocal.classList.toggle('active', mode === 'vocal');
    btnModePiano.classList.toggle('active', mode === 'piano');
    btnToggleVideo.hidden = mode !== 'vocal';
    if (mode !== 'vocal') {
      ytDrawer.classList.remove('open');
      btnToggleVideo.classList.remove('active');
    }
    btnResetTrack.hidden = !audio.hasCustomTrack;
    uiLyricLine.hidden = !playing;
  };

  audio.onStateChange(syncPlayerUI);

  const toggleMusic = () => {
    audio.togglePlay();
    syncPlayerUI();
  };

  startCta.addEventListener('click', () => {
    if (!audio.isPlaying) {
      audio.play();
      syncPlayerUI();
    }
  });

  btnPlayPause.addEventListener('click', toggleMusic);

  btnModeVocal.addEventListener('click', () => {
    audio.setMode('vocal');
    syncPlayerUI();
  });

  btnModePiano.addEventListener('click', () => {
    audio.setMode('piano');
    syncPlayerUI();
  });

  btnToggleVideo.addEventListener('click', () => {
    const isOpen = ytDrawer.classList.toggle('open');
    btnToggleVideo.classList.toggle('active', isOpen);
    ytDrawer.setAttribute('aria-hidden', String(!isOpen));
  });

  volumeSlider.addEventListener('input', () => {
    audio.setVolume(parseFloat(volumeSlider.value));
  });

  btnCrackle.addEventListener('click', () => {
    const next = !audio.isVinylCrackleEnabled();
    audio.setVinylCrackle(next);
    btnCrackle.classList.toggle('active', next);
  });

  inputCustomAudio.addEventListener('change', async () => {
    const file = inputCustomAudio.files?.[0];
    if (!file) return;
    await audio.loadCustomAudioFile(file);
    syncPlayerUI();
  });

  btnResetTrack.addEventListener('click', () => {
    audio.resetToBuiltInTrack();
    inputCustomAudio.value = '';
    syncPlayerUI();
  });

  const lightModeLabels: Record<TreeLightMode, string> = {
    warm: 'Ấm áp',
    festive: 'Lễ hội',
    music: 'Theo nhạc',
  };

  btnTreeLights.addEventListener('click', () => {
    const next = christmasTree.cycleLightMode();
    labelTreeLights.textContent = lightModeLabels[next];
  });

  const snowLabels: Record<SnowDensity, string> = {
    gentle: 'Nhẹ nhàng',
    heavy: 'Tuyết dày',
    off: 'Tắt',
  };

  btnSnowMode.addEventListener('click', () => {
    const next = snowfall.cycleDensity();
    labelSnowMode.textContent = snowLabels[next];
  });

  const selectCameraPreset = (key: string) => {
    const preset = CAMERA_PRESETS[key];
    if (!preset) return;
    camTransition.pos.copy(preset.pos);
    camTransition.target.copy(preset.target);
    camTransition.active = true;
    cameraButtons.forEach((b) => b.classList.toggle('active', b.dataset.cam === key));
  };

  cameraButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.dataset.cam) {
        selectCameraPreset(btn.dataset.cam);
      }
    });
  });

  // 8. Raycasting for 3D Interactive Objects
  const raycaster = new THREE.Raycaster();
  const pointerNdc = new THREE.Vector2();

  interface InteractiveTarget {
    object: THREE.Object3D;
    label: string;
    onClick: (hitObj: THREE.Object3D) => void;
  }

  const interactiveTargets: InteractiveTarget[] = [
    {
      object: santa.group,
      label: 'Ông già Noel — Nhấn để cười "Ho! Ho! Ho!"',
      onClick: () => {
        santa.triggerHeartyLaugh();
        audio.playSleighBellChime();
      },
    },
    {
      object: recordPlayer.group,
      label: 'Máy đĩa nhạc — Nhấn để phát / tạm dừng',
      onClick: () => {
        toggleMusic();
      },
    },
    {
      object: fireplace.group,
      label: 'Lò sưởi — Nhấn để thổi bùng ngọn lửa ấm',
      onClick: () => {
        fireplace.stokeFire();
      },
    },
    {
      object: christmasTree.starHitbox,
      label: 'Ngôi sao đỉnh cây — Nhấn để đổi chế độ đèn',
      onClick: () => {
        const next = christmasTree.cycleLightMode();
        labelTreeLights.textContent = lightModeLabels[next];
      },
    },
    {
      object: gifts.group,
      label: 'Hộp quà Giáng Sinh — Nhấn để mở niềm vui',
      onClick: (hitObj) => {
        gifts.bounceGift(hitObj);
      },
    },
  ];

  const pickInteractive = (
    clientX: number,
    clientY: number
  ): { target: InteractiveTarget; hitObj: THREE.Object3D } | null => {
    pointerNdc.x = (clientX / window.innerWidth) * 2 - 1;
    pointerNdc.y = -(clientY / window.innerHeight) * 2 + 1;
    raycaster.setFromCamera(pointerNdc, camera);

    const roots = interactiveTargets.map((t) => t.object);
    const hits = raycaster.intersectObjects(roots, true);
    if (hits.length === 0) return null;

    const hitObj = hits[0].object;
    for (const target of interactiveTargets) {
      let curr: THREE.Object3D | null = hitObj;
      while (curr) {
        if (curr === target.object) {
          return { target, hitObj };
        }
        curr = curr.parent;
      }
    }
    return null;
  };

  let downX = 0;
  let downY = 0;
  let hoverCheckPending = false;
  let lastMoveX = 0;
  let lastMoveY = 0;

  renderer.domElement.addEventListener('pointerdown', (e) => {
    downX = e.clientX;
    downY = e.clientY;
  });

  renderer.domElement.addEventListener('pointerup', (e) => {
    const dist = Math.hypot(e.clientX - downX, e.clientY - downY);
    if (dist > 5) return; // Ignore orbit drag
    const picked = pickInteractive(e.clientX, e.clientY);
    if (picked) {
      picked.target.onClick(picked.hitObj);
    }
  });

  renderer.domElement.addEventListener('pointermove', (e) => {
    lastMoveX = e.clientX;
    lastMoveY = e.clientY;
    if (!hoverCheckPending) {
      hoverCheckPending = true;
      requestAnimationFrame(() => {
        hoverCheckPending = false;
        const picked = pickInteractive(lastMoveX, lastMoveY);
        if (picked) {
          renderer.domElement.style.cursor = 'pointer';
          tooltipEl.textContent = picked.target.label;
          tooltipEl.style.left = `${Math.min(window.innerWidth - 260, lastMoveX)}px`;
          tooltipEl.style.top = `${Math.max(40, lastMoveY)}px`;
          tooltipEl.hidden = false;
        } else {
          renderer.domElement.style.cursor = 'grab';
          tooltipEl.hidden = true;
        }
      });
    }
  });

  renderer.domElement.addEventListener('pointerleave', () => {
    tooltipEl.hidden = true;
  });

  // 9. Resize Handler
  window.addEventListener('resize', () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    composer.setSize(w, h);
    bloomPass.setSize(w, h);
  });

  // 10. Silky-Smooth 60fps Animation Loop
  const clock = new THREE.Clock();
  let elapsed = 0;

  const animate = () => {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    elapsed += dt;

    // Smooth camera preset interpolation
    if (camTransition.active) {
      const alpha = 1 - Math.exp(-5.5 * dt);
      camera.position.lerp(camTransition.pos, alpha);
      controls.target.lerp(camTransition.target, alpha);
      if (
        camera.position.distanceTo(camTransition.pos) < 0.015 &&
        controls.target.distanceTo(camTransition.target) < 0.015
      ) {
        camTransition.active = false;
      }
    }
    controls.update();

    const metrics = audio.getMetrics();
    for (let i = 0; i < eqSpans.length; i++) {
      const level = audio.isPlaying ? metrics.bars[i] ?? 0.15 : 0.14;
      eqSpans[i].style.height = `${Math.round(level * 100)}%`;
    }
    if (audio.isPlaying) {
      const lyric = audio.getCurrentLyric();
      if (uiLyricLine.textContent !== lyric) {
        uiLyricLine.textContent = lyric;
      }
    }

    environment.update(elapsed);
    christmasTree.update(elapsed, dt, metrics.energy);
    santa.update(elapsed, dt);
    gifts.update(dt);
    fireplace.update(elapsed, dt);
    snowfall.update(elapsed, dt);
    recordPlayer.update(elapsed, dt, audio.isPlaying, metrics.bass);

    composer.render();
  };

  animate();

  // Wait for Santa GLB + first rendered frames, then smoothly reveal the scene
  void (async () => {
    const timeout = new Promise<void>((r) => window.setTimeout(r, 8000));
    await Promise.race([santa.ready, timeout]);
    setLoadingProgress(100, 'Sẵn sàng đón Giáng Sinh!');
    await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));

    document.body.classList.remove('is-loading');
    if (loadingScreen) {
      loadingScreen.classList.add('is-done');
      window.setTimeout(() => loadingScreen.remove(), 750);
    }
  })();
}

init();
