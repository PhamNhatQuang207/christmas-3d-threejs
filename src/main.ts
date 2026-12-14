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
import { createGifts, type OpenedGiftResult } from './scene/gifts';
import { createFireplace } from './scene/fireplace';
import { createSnowfall, type SnowDensity } from './scene/snow';
import { createRecordPlayer } from './scene/recordPlayer';
import { ChristmasAudioEngine } from './audio/christmasAudio';
import { renderCosmeticSvg } from './data/giftRewards';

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

  // 3. OrbitControls & Responsive Portrait Camera
  const isCompactMobile = () => window.innerWidth <= 680;

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.minDistance = 2.0;
  controls.maxDistance = 13.5;
  controls.maxPolarAngle = Math.PI * 0.49;

  const getAdjustedPreset = (key: string): CameraPreset => {
    const preset = CAMERA_PRESETS[key] ?? CAMERA_PRESETS.overview;
    if (camera.aspect >= 0.85) {
      return { pos: preset.pos.clone(), target: preset.target.clone() };
    }
    const pullFactor = key === 'overview' ? 1.28 : 1.16;
    const offset = preset.pos.clone().sub(preset.target).multiplyScalar(pullFactor);
    return {
      pos: preset.target.clone().add(offset),
      target: preset.target.clone(),
    };
  };

  const applyResponsiveCamera = () => {
    const aspect = window.innerWidth / Math.max(window.innerHeight, 1);
    camera.aspect = aspect;
    camera.fov =
      aspect >= 1.15
        ? 45
        : Math.min(
            66,
            THREE.MathUtils.radToDeg(
              2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(22.5)) * Math.pow(1.15 / Math.max(aspect, 0.42), 0.56))
            )
          );
    camera.updateProjectionMatrix();

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, isCompactMobile() ? 1.5 : 2));
    controls.maxDistance = aspect < 0.85 ? 18 : 13.5;
    controls.rotateSpeed = isCompactMobile() ? 0.78 : 1.0;
  };

  applyResponsiveCamera();
  const initialOverview = getAdjustedPreset('overview');
  camera.position.copy(initialOverview.pos);
  controls.target.copy(initialOverview.target);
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
  const btnOpenRandomGift = document.getElementById('btn-open-random-gift') as HTMLButtonElement;
  const labelGiftCount = document.getElementById('label-gift-count') as HTMLElement;
  const giftModal = document.getElementById('gift-modal') as HTMLDivElement;
  const giftModalCard = document.getElementById('gift-modal-card') as HTMLDivElement;
  const btnCloseGiftModal = document.getElementById('btn-close-gift-modal') as HTMLButtonElement;
  const giftModalCategory = document.getElementById('gift-modal-category') as HTMLSpanElement;
  const giftModalArtwork = document.getElementById('gift-modal-artwork') as HTMLDivElement;
  const giftModalTitle = document.getElementById('gift-modal-title') as HTMLHeadingElement;
  const giftModalSubtitle = document.getElementById('gift-modal-subtitle') as HTMLParagraphElement;
  const giftModalNote = document.getElementById('gift-modal-note') as HTMLParagraphElement;
  const giftVoucherBadge = document.getElementById('gift-voucher-badge') as HTMLDivElement;
  const giftVoucherCode = document.getElementById('gift-voucher-code') as HTMLElement;
  const giftWishEn = document.getElementById('gift-wish-en') as HTMLQuoteElement;
  const giftWishVi = document.getElementById('gift-wish-vi') as HTMLSpanElement;
  const btnGiftContinue = document.getElementById('btn-gift-continue') as HTMLButtonElement;
  const btnGiftNext = document.getElementById('btn-gift-next') as HTMLButtonElement;
  const cameraButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-cam]'));
  const eqSpans = Array.from(document.querySelectorAll<HTMLSpanElement>('#ui-eq-bars span'));
  const tooltipEl = document.getElementById('hover-tooltip') as HTMLDivElement;

  let isPlayerHidden = false;

  const setPlayerHidden = (hidden: boolean) => {
    isPlayerHidden = hidden;
    playerCard.classList.toggle('is-hidden', hidden);
    playerCard.setAttribute('aria-hidden', String(hidden));
    btnShowPlayer.hidden = !hidden;
    if (isCompactMobile()) {
      if (hidden && !audio.isPlaying) {
        startCta.classList.remove('hidden');
      } else {
        startCta.classList.add('hidden');
      }
    } else if (hidden) {
      startCta.classList.add('hidden');
    } else if (!audio.isPlaying) {
      startCta.classList.remove('hidden');
    }
  };

  if (isCompactMobile()) {
    setPlayerHidden(true);
  }

  btnHidePlayer.addEventListener('click', () => setPlayerHidden(true));
  btnShowPlayer.addEventListener('click', () => setPlayerHidden(false));

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !giftModal.hidden) {
      closeGiftModal();
      return;
    }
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

  const updateGiftCounter = () => {
    const opened = gifts.getOpenedCount();
    const total = gifts.totalCount;
    labelGiftCount.textContent = `${opened}/${total}`;
    const hasRemaining = opened < total;
    btnGiftNext.textContent = hasRemaining ? 'Mở ngẫu nhiên hộp khác' : 'Bọc lại tất cả quà';
  };

  const closeGiftModal = () => {
    giftModal.hidden = true;
  };

  const showGiftModal = (result: OpenedGiftResult) => {
    const { cosmetic, wish } = result.reward;
    giftModalCategory.textContent = cosmetic.category;
    giftModalArtwork.innerHTML = renderCosmeticSvg(cosmetic.iconType, cosmetic.accentColor);
    giftModalTitle.textContent = cosmetic.name;
    giftModalSubtitle.textContent = cosmetic.englishName;
    giftModalNote.textContent = cosmetic.note;
    giftVoucherBadge.hidden = !cosmetic.voucherCode;
    giftVoucherCode.textContent = cosmetic.voucherCode ?? '';
    giftWishEn.textContent = `“${wish.en}”`;
    giftWishVi.textContent = wish.vi;
    giftModalCard.style.setProperty('--gift-accent', cosmetic.accentColor);

    updateGiftCounter();
    giftModal.hidden = false;
    giftModalCard.style.animation = 'none';
    void giftModalCard.offsetWidth;
    giftModalCard.style.animation = '';
  };

  updateGiftCounter();

  btnCloseGiftModal.addEventListener('click', closeGiftModal);
  btnGiftContinue.addEventListener('click', closeGiftModal);
  giftModal.addEventListener('click', (e) => {
    if (e.target === giftModal) {
      closeGiftModal();
    }
  });

  btnGiftNext.addEventListener('click', () => {
    const next = gifts.openRandomUnopenedGift();
    if (next) {
      audio.playGiftOpenChime();
      showGiftModal(next);
    } else {
      gifts.rewrapAllGifts();
      updateGiftCounter();
      closeGiftModal();
    }
  });

  btnOpenRandomGift.addEventListener('click', () => {
    const next = gifts.openRandomUnopenedGift();
    if (next) {
      audio.playGiftOpenChime();
      showGiftModal(next);
    } else {
      gifts.rewrapAllGifts();
      updateGiftCounter();
    }
  });

  const selectCameraPreset = (key: string) => {
    if (!CAMERA_PRESETS[key]) return;
    const adjusted = getAdjustedPreset(key);
    camTransition.pos.copy(adjusted.pos);
    camTransition.target.copy(adjusted.target);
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
    getLabel?: (hitObj: THREE.Object3D) => string;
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
      label: 'Hộp quà Giáng Sinh — Nhấn để mở quà & lời chúc',
      getLabel: (hitObj) =>
        gifts.isGiftOpened(hitObj)
          ? 'Hộp quà đã mở — Nhấn để xem lại món quà'
          : 'Hộp quà Giáng Sinh — Nhấn để mở quà & lời chúc',
      onClick: (hitObj) => {
        const result = gifts.openGift(hitObj);
        if (result) {
          audio.playGiftOpenChime();
          showGiftModal(result);
        }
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
  const activePointers = new Set<number>();
  let hadMultiTouch = false;

  renderer.domElement.addEventListener('pointerdown', (e) => {
    activePointers.add(e.pointerId);
    if (activePointers.size > 1) {
      hadMultiTouch = true;
    } else {
      downX = e.clientX;
      downY = e.clientY;
    }
  });

  renderer.domElement.addEventListener('pointercancel', (e) => {
    activePointers.delete(e.pointerId);
    if (activePointers.size === 0) {
      hadMultiTouch = false;
    }
  });

  renderer.domElement.addEventListener('pointerup', (e) => {
    activePointers.delete(e.pointerId);
    const wasMulti = hadMultiTouch;
    if (activePointers.size === 0) {
      hadMultiTouch = false;
    }
    if (wasMulti || activePointers.size > 0) return;

    const maxMove = e.pointerType === 'touch' ? 14 : 6;
    const dist = Math.hypot(e.clientX - downX, e.clientY - downY);
    if (dist > maxMove) return; // Ignore orbit drag
    const picked = pickInteractive(e.clientX, e.clientY);
    if (picked) {
      picked.target.onClick(picked.hitObj);
    }
  });

  renderer.domElement.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') {
      tooltipEl.hidden = true;
      return;
    }
    lastMoveX = e.clientX;
    lastMoveY = e.clientY;
    if (!hoverCheckPending) {
      hoverCheckPending = true;
      requestAnimationFrame(() => {
        hoverCheckPending = false;
        const picked = pickInteractive(lastMoveX, lastMoveY);
        if (picked) {
          renderer.domElement.style.cursor = 'pointer';
          tooltipEl.textContent = picked.target.getLabel
            ? picked.target.getLabel(picked.hitObj)
            : picked.target.label;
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

  // 9. Resize & Orientation Handler
  const handleViewportResize = () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    applyResponsiveCamera();
    renderer.setSize(w, h);
    composer.setSize(w, h);
    bloomPass.setSize(w, h);
  };

  window.addEventListener('resize', handleViewportResize);
  window.addEventListener('orientationchange', () => {
    window.setTimeout(handleViewportResize, 120);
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
