import * as THREE from 'three';

const textureCache = new Map<string, THREE.CanvasTexture>();

function makeCanvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not acquire 2D canvas context');
  }
  return [canvas, ctx];
}

function finalizeTexture(
  key: string,
  canvas: HTMLCanvasElement,
  isColor = true,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

/**
 * Generates warm dark walnut wood plank diffuse and bump textures.
 */
export function createWoodPlankTexture(
  repeatX = 3,
  repeatY = 3
): { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } {
  const keyMap = `wood-map-${repeatX}-${repeatY}`;
  const keyBump = `wood-bump-${repeatX}-${repeatY}`;
  const cachedMap = textureCache.get(keyMap);
  const cachedBump = textureCache.get(keyBump);
  if (cachedMap && cachedBump) {
    return { map: cachedMap, bumpMap: cachedBump };
  }

  const size = 512;
  const [canvas, ctx] = makeCanvas(size, size);
  const [bumpCanvas, bCtx] = makeCanvas(size, size);

  ctx.fillStyle = '#3b2316';
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  const plankCount = 8;
  const plankH = size / plankCount;

  // Deterministic pseudo-random helper
  let seed = 42;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  for (let p = 0; p < plankCount; p++) {
    const y0 = p * plankH;
    const toneShift = (rand() - 0.5) * 18;
    const r = Math.min(255, Math.max(0, 62 + toneShift));
    const g = Math.min(255, Math.max(0, 36 + toneShift * 0.6));
    const b = Math.min(255, Math.max(0, 22 + toneShift * 0.4));
    ctx.fillStyle = `rgb(${r | 0}, ${g | 0}, ${b | 0})`;
    ctx.fillRect(0, y0, size, plankH);

    // Wood grain streaks
    for (let i = 0; i < 42; i++) {
      const gy = y0 + rand() * plankH;
      const alpha = 0.06 + rand() * 0.14;
      ctx.strokeStyle = rand() > 0.45 ? `rgba(24, 12, 6, ${alpha})` : `rgba(110, 68, 38, ${alpha * 0.8})`;
      ctx.lineWidth = 0.8 + rand() * 2.0;
      ctx.beginPath();
      ctx.moveTo(0, gy);
      const wave = (rand() - 0.5) * 8;
      ctx.bezierCurveTo(size * 0.33, gy + wave, size * 0.66, gy - wave, size, gy + (rand() - 0.5) * 4);
      ctx.stroke();

      bCtx.strokeStyle = `rgba(50, 50, 50, ${alpha})`;
      bCtx.lineWidth = ctx.lineWidth;
      bCtx.beginPath();
      bCtx.moveTo(0, gy);
      bCtx.lineTo(size, gy);
      bCtx.stroke();
    }

    // Plank seam horizontal
    ctx.fillStyle = '#1b0e08';
    ctx.fillRect(0, y0, size, 2.5);
    bCtx.fillStyle = '#181818';
    bCtx.fillRect(0, y0, size, 3);

    // Staggered vertical seam
    const vx = ((p * 173 + 80) % (size - 40)) + 20;
    ctx.fillRect(vx, y0, 2.5, plankH);
    bCtx.fillRect(vx, y0, 3, plankH);
  }

  return {
    map: finalizeTexture(keyMap, canvas, true, repeatX, repeatY),
    bumpMap: finalizeTexture(keyBump, bumpCanvas, false, repeatX, repeatY),
  };
}

/**
 * Generates warm hearth cobblestone/brick diffuse and bump maps.
 */
export function createStoneTexture(
  repeatX = 2,
  repeatY = 3
): { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } {
  const keyMap = `stone-map-${repeatX}-${repeatY}`;
  const keyBump = `stone-bump-${repeatX}-${repeatY}`;
  const cachedMap = textureCache.get(keyMap);
  const cachedBump = textureCache.get(keyBump);
  if (cachedMap && cachedBump) {
    return { map: cachedMap, bumpMap: cachedBump };
  }

  const size = 512;
  const [canvas, ctx] = makeCanvas(size, size);
  const [bumpCanvas, bCtx] = makeCanvas(size, size);

  // Warm mortar background
  ctx.fillStyle = '#4f463d';
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#262626';
  bCtx.fillRect(0, 0, size, size);

  let seed = 1337;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  const rows = 8;
  const rowH = size / rows;
  const palette = [
    [122, 108, 95],
    [138, 118, 99],
    [106, 97, 89],
    [146, 127, 108],
    [114, 101, 90],
  ];

  for (let r = 0; r < rows; r++) {
    const y = r * rowH;
    const cols = 4 + (r % 2);
    const offset = (r % 2) * (size / cols / 2);
    const colW = size / cols;

    for (let c = -1; c <= cols; c++) {
      const x = c * colW + offset;
      const w = colW - 8;
      const h = rowH - 8;
      const col = palette[(r * 3 + c + 10) % palette.length];
      const delta = (rand() - 0.5) * 18;
      const cr = Math.min(255, Math.max(0, col[0] + delta));
      const cg = Math.min(255, Math.max(0, col[1] + delta));
      const cb = Math.min(255, Math.max(0, col[2] + delta));

      ctx.fillStyle = `rgb(${cr | 0}, ${cg | 0}, ${cb | 0})`;
      ctx.beginPath();
      ctx.roundRect(x + 4, y + 4, w, h, 9);
      ctx.fill();

      // Subtle stone highlight & shadow edge
      ctx.strokeStyle = 'rgba(255, 240, 220, 0.12)';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Speckle texture inside each stone
      for (let s = 0; s < 16; s++) {
        const sx = x + 8 + rand() * Math.max(4, w - 16);
        const sy = y + 8 + rand() * Math.max(4, h - 16);
        ctx.fillStyle = rand() > 0.5 ? 'rgba(30,24,20,0.16)' : 'rgba(220,205,188,0.12)';
        ctx.fillRect(sx, sy, 2 + rand() * 3, 2 + rand() * 3);
      }

      bCtx.fillStyle = `rgb(${165 + ((rand() * 40) | 0)}, ${165 + ((rand() * 40) | 0)}, ${165 + ((rand() * 40) | 0)})`;
      bCtx.beginPath();
      bCtx.roundRect(x + 4, y + 4, w, h, 9);
      bCtx.fill();
    }
  }

  return {
    map: finalizeTexture(keyMap, canvas, true, repeatX, repeatY),
    bumpMap: finalizeTexture(keyBump, bumpCanvas, false, repeatX, repeatY),
  };
}

/**
 * Generates a festive circular Scandinavian holiday rug texture.
 */
export function createRugTexture(): THREE.CanvasTexture {
  const key = 'holiday-rug';
  const cached = textureCache.get(key);
  if (cached) return cached;

  const size = 1024;
  const [canvas, ctx] = makeCanvas(size, size);
  const cx = size / 2;
  const cy = size / 2;

  ctx.fillStyle = '#78181f';
  ctx.fillRect(0, 0, size, size);

  // Subtle woven concentric rings
  for (let r = 490; r > 20; r -= 8) {
    ctx.strokeStyle = r % 16 === 0 ? 'rgba(165, 36, 44, 0.35)' : 'rgba(72, 12, 16, 0.35)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Outer cream & gold decorative borders
  const drawRing = (radius: number, width: number, color: string, dash: number[] = []) => {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.setLineDash(dash);
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  };

  drawRing(475, 22, '#e8dcc6');
  drawRing(452, 8, '#d7ab58');
  drawRing(428, 14, '#f3ead9', [18, 14]);
  drawRing(365, 6, '#d7ab58');
  drawRing(245, 10, '#e8dcc6', [12, 10]);

  // Snowflake star motifs around the border
  const drawSnowflake = (x: number, y: number, r: number, color: string) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = color;
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      ctx.rotate(Math.PI / 3);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -r);
      ctx.moveTo(0, -r * 0.55);
      ctx.lineTo(-r * 0.25, -r * 0.78);
      ctx.moveTo(0, -r * 0.55);
      ctx.lineTo(r * 0.25, -r * 0.78);
      ctx.stroke();
    }
    ctx.restore();
  };

  const motifCount = 12;
  for (let i = 0; i < motifCount; i++) {
    const a = (i / motifCount) * Math.PI * 2;
    drawSnowflake(cx + Math.cos(a) * 310, cy + Math.sin(a) * 310, 28, '#f6efe4');
  }

  // Center medallion
  ctx.fillStyle = '#5c1117';
  ctx.beginPath();
  ctx.arc(cx, cy, 180, 0, Math.PI * 2);
  ctx.fill();
  drawSnowflake(cx, cy, 110, '#e6c27a');

  return finalizeTexture(key, canvas, true, 1, 1);
}

/**
 * Generates 6 crisp wrapping paper patterns for gift boxes.
 */
export function createWrappingPaperTexture(variant: number): THREE.CanvasTexture {
  const v = ((variant % 6) + 6) % 6;
  const key = `wrap-${v}`;
  const cached = textureCache.get(key);
  if (cached) return cached;

  const size = 256;
  const [canvas, ctx] = makeCanvas(size, size);

  if (v === 0) {
    // Classic Scottish crimson tartan plaid
    ctx.fillStyle = '#9e1c24';
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = 'rgba(22, 68, 40, 0.55)';
    for (let i = 0; i < size; i += 64) {
      ctx.fillRect(i, 0, 26, size);
      ctx.fillRect(0, i, size, 26);
    }
    ctx.fillStyle = 'rgba(230, 194, 122, 0.75)';
    for (let i = 44; i < size; i += 64) {
      ctx.fillRect(i, 0, 4, size);
      ctx.fillRect(0, i, size, 4);
    }
  } else if (v === 1) {
    // Deep emerald with champagne gold polka dots
    ctx.fillStyle = '#144c33';
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = '#e7c578';
    for (let y = 16; y < size; y += 32) {
      for (let x = 16; x < size; x += 32) {
        const ox = ((y / 32) % 2) * 16;
        ctx.beginPath();
        ctx.arc((x + ox) % size, y, 5.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (v === 2) {
    // Candy-cane red & cream diagonal stripes
    ctx.fillStyle = '#f5ede0';
    ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = '#c4242b';
    ctx.lineWidth = 18;
    for (let i = -size; i < size * 2; i += 44) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + size, size);
      ctx.stroke();
    }
    ctx.strokeStyle = '#d4aa56';
    ctx.lineWidth = 3;
    for (let i = -size + 14; i < size * 2; i += 44) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + size, size);
      ctx.stroke();
    }
  } else if (v === 3) {
    // Midnight navy with gold stars
    ctx.fillStyle = '#14294a';
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = '#f1d082';
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 4; col++) {
        const cx = col * 64 + 32 + (row % 2) * 16;
        const cy = row * 64 + 32;
        ctx.beginPath();
        for (let p = 0; p < 10; p++) {
          const r = p % 2 === 0 ? 10 : 4.2;
          const a = (p * Math.PI) / 5 - Math.PI / 2;
          const px = cx + Math.cos(a) * r;
          const py = cy + Math.sin(a) * r;
          if (p === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
      }
    }
  } else if (v === 4) {
    // Warm cream with winter evergreen sprigs & crimson berries
    ctx.fillStyle = '#efe5d5';
    ctx.fillRect(0, 0, size, size);
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 4; col++) {
        const x = col * 64 + 32;
        const y = row * 64 + 32;
        ctx.fillStyle = '#1f5b3a';
        ctx.beginPath();
        ctx.moveTo(x, y - 16);
        ctx.lineTo(x + 12, y + 10);
        ctx.lineTo(x - 12, y + 10);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#b9262c';
        ctx.beginPath();
        ctx.arc(x + 12, y - 8, 3.5, 0, Math.PI * 2);
        ctx.arc(x - 10, y + 14, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else {
    // Champagne gold brocade stripes
    ctx.fillStyle = '#c89e4e';
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = '#dfc07c';
    for (let x = 0; x < size; x += 32) {
      ctx.fillRect(x, 0, 14, size);
    }
    ctx.fillStyle = 'rgba(130, 28, 32, 0.22)';
    for (let x = 20; x < size; x += 32) {
      ctx.fillRect(x, 0, 4, size);
    }
  }

  return finalizeTexture(key, canvas, true, 1, 1);
}

/**
 * Generates spiral red-and-white candy cane stripes.
 */
export function createCandyCaneTexture(): THREE.CanvasTexture {
  const key = 'candy-cane';
  const cached = textureCache.get(key);
  if (cached) return cached;

  const size = 256;
  const [canvas, ctx] = makeCanvas(size, size);
  ctx.fillStyle = '#faf6ee';
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = '#cc1f26';
  ctx.lineWidth = 28;
  for (let i = -size; i < size * 2; i += 64) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + size, size);
    ctx.stroke();
  }
  ctx.strokeStyle = '#ef7075';
  ctx.lineWidth = 4;
  for (let i = -size + 18; i < size * 2; i += 64) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + size, size);
    ctx.stroke();
  }

  return finalizeTexture(key, canvas, true, 1, 3);
}

/**
 * Generates glossy black vinyl LP grooves + crimson & gold center label
 * reading "All I Want for Christmas Is You".
 */
export function createVinylTexture(): THREE.CanvasTexture {
  const key = 'vinyl-lp';
  const cached = textureCache.get(key);
  if (cached) return cached;

  const size = 1024;
  const [canvas, ctx] = makeCanvas(size, size);
  const cx = size / 2;
  const cy = size / 2;

  // Glossy black vinyl base
  ctx.fillStyle = '#0c0c0f';
  ctx.fillRect(0, 0, size, size);

  // Specular radial sheen across grooves
  const sheen = ctx.createConicGradient(0.4, cx, cy);
  sheen.addColorStop(0.0, 'rgba(255,255,255,0.03)');
  sheen.addColorStop(0.14, 'rgba(255,255,255,0.16)');
  sheen.addColorStop(0.28, 'rgba(255,255,255,0.02)');
  sheen.addColorStop(0.5, 'rgba(255,255,255,0.03)');
  sheen.addColorStop(0.64, 'rgba(255,255,255,0.15)');
  sheen.addColorStop(0.78, 'rgba(255,255,255,0.02)');
  sheen.addColorStop(1.0, 'rgba(255,255,255,0.03)');
  ctx.fillStyle = sheen;
  ctx.beginPath();
  ctx.arc(cx, cy, 498, 0, Math.PI * 2);
  ctx.fill();

  // Concentric vinyl micro-grooves
  for (let r = 198; r < 492; r += 3.2) {
    const isTrackGap = r > 280 && r < 285 || r > 372 && r < 377;
    ctx.strokeStyle = isTrackGap ? 'rgba(255, 255, 255, 0.14)' : 'rgba(255, 255, 255, 0.065)';
    ctx.lineWidth = isTrackGap ? 2 : 1;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Crimson center label
  const labelGrad = ctx.createRadialGradient(cx, cy, 20, cx, cy, 184);
  labelGrad.addColorStop(0, '#c72a32');
  labelGrad.addColorStop(1, '#7c141a');
  ctx.fillStyle = labelGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, 184, 0, Math.PI * 2);
  ctx.fill();

  // Gold foil rings on label
  ctx.strokeStyle = '#eac475';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy, 174, 0, Math.PI * 2);
  ctx.stroke();

  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, 152, 0, Math.PI * 2);
  ctx.stroke();

  // Label typography
  ctx.fillStyle = '#fbe9c2';
  ctx.textAlign = 'center';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText('HOLIDAY HI-FI • STEREO', cx, cy - 92);

  ctx.font = 'italic bold 27px Georgia, serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('All I Want For', cx, cy - 42);
  ctx.fillText('Christmas Is You', cx, cy - 10);

  ctx.fillStyle = '#eac475';
  ctx.font = '600 17px sans-serif';
  ctx.fillText('33⅓ RPM • SIDE A', cx, cy + 78);

  // Small snowflake emblem on lower label
  ctx.font = '26px serif';
  ctx.fillText('❄  ★  ❄', cx, cy + 116);

  // Center spindle hole
  ctx.fillStyle = '#181818';
  ctx.beginPath();
  ctx.arc(cx, cy, 18, 0, Math.PI * 2);
  ctx.fill();

  return finalizeTexture(key, canvas, true, 1, 1);
}

/**
 * Generates tree bark texture for trunk and hearth logs.
 */
export function createBarkTexture(): THREE.CanvasTexture {
  const key = 'tree-bark';
  const cached = textureCache.get(key);
  if (cached) return cached;

  const size = 256;
  const [canvas, ctx] = makeCanvas(size, size);
  ctx.fillStyle = '#3c2517';
  ctx.fillRect(0, 0, size, size);

  let seed = 99;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  for (let i = 0; i < 160; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const h = 24 + rand() * 55;
    ctx.fillStyle = rand() > 0.45 ? 'rgba(22, 12, 6, 0.55)' : 'rgba(84, 54, 34, 0.42)';
    ctx.fillRect(x, y, 2 + rand() * 5, h);
  }

  return finalizeTexture(key, canvas, true, 1, 2);
}

/**
 * Generates crisp soft orb or 6-point crystal snowflake sprite textures.
 */
export function createSnowflakeTexture(type: 'soft' | 'crystal'): THREE.CanvasTexture {
  const key = `snow-${type}`;
  const cached = textureCache.get(key);
  if (cached) return cached;

  const size = 128;
  const [canvas, ctx] = makeCanvas(size, size);
  const cx = size / 2;
  const cy = size / 2;

  if (type === 'soft') {
    const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, 60);
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(0.45, 'rgba(235, 246, 255, 0.78)');
    grad.addColorStop(1, 'rgba(220, 238, 255, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  } else {
    const glow = ctx.createRadialGradient(cx, cy, 4, cx, cy, 56);
    glow.addColorStop(0, 'rgba(255, 255, 255, 0.55)');
    glow.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, size, size);

    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = '#ffffff';
    ctx.lineCap = 'round';
    ctx.lineWidth = 4;
    for (let i = 0; i < 6; i++) {
      ctx.rotate(Math.PI / 3);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -48);
      ctx.moveTo(0, -24);
      ctx.lineTo(-12, -36);
      ctx.moveTo(0, -24);
      ctx.lineTo(12, -36);
      ctx.moveTo(0, -37);
      ctx.lineTo(-8, -45);
      ctx.moveTo(0, -37);
      ctx.lineTo(8, -45);
      ctx.stroke();
    }
    ctx.restore();
  }

  return finalizeTexture(key, canvas, true, 1, 1);
}

/**
 * Generates golden glowing musical note sprite texture.
 */
export function createMusicNoteTexture(symbol: '♪' | '♫'): THREE.CanvasTexture {
  const key = `note-${symbol}`;
  const cached = textureCache.get(key);
  if (cached) return cached;

  const size = 128;
  const [canvas, ctx] = makeCanvas(size, size);

  const glow = ctx.createRadialGradient(64, 64, 4, 64, 64, 58);
  glow.addColorStop(0, 'rgba(255, 224, 140, 0.55)');
  glow.addColorStop(1, 'rgba(255, 210, 110, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, size, size);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 78px Georgia, serif';
  ctx.shadowColor = '#ffb74d';
  ctx.shadowBlur = 16;
  ctx.fillStyle = '#ffe599';
  ctx.fillText(symbol, 64, 68);

  return finalizeTexture(key, canvas, true, 1, 1);
}

/**
 * Generates festive golden "Ho! Ho! Ho!" sprite texture for Santa's hearty laugh.
 */
export function createHoHoTexture(text = 'Ho! Ho! Ho!'): THREE.CanvasTexture {
  const key = `hoho-${text}`;
  const cached = textureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(320, 128);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'italic bold 48px Georgia, serif';
  ctx.lineWidth = 8;
  ctx.strokeStyle = 'rgba(112, 18, 22, 0.9)';
  ctx.strokeText(text, 160, 64);

  ctx.shadowColor = '#ffd27a';
  ctx.shadowBlur = 14;
  ctx.fillStyle = '#fff0c2';
  ctx.fillText(text, 160, 64);

  return finalizeTexture(key, canvas, true, 1, 1);
}

/**
 * Generates Santa's deep crimson wool-velvet coat texture with ornate
 * gold filigree embroidery along the hem and front opening, plus weave bump.
 */
export function createSantaCoatTexture(): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const keyMap = 'santa-coat-map';
  const keyBump = 'santa-coat-bump';
  const cachedMap = textureCache.get(keyMap);
  const cachedBump = textureCache.get(keyBump);
  if (cachedMap && cachedBump) return { map: cachedMap, bumpMap: cachedBump };

  const size = 512;
  const [canvas, ctx] = makeCanvas(size, size);
  const [bumpCanvas, bCtx] = makeCanvas(size, size);

  // Rich crimson velvet wool gradient
  const bg = ctx.createLinearGradient(0, 0, 0, size);
  bg.addColorStop(0, '#9c171e');
  bg.addColorStop(0.55, '#a81c23');
  bg.addColorStop(1, '#7a1016');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, size, size);

  bCtx.fillStyle = '#7c7c7c';
  bCtx.fillRect(0, 0, size, size);

  let seed = 777;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  // Fine woven wool fiber & subtle snow dust flecks
  for (let i = 0; i < 4200; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const isLight = rand() > 0.5;
    ctx.fillStyle = isLight ? 'rgba(220, 60, 68, 0.14)' : 'rgba(60, 6, 10, 0.16)';
    ctx.fillRect(x, y, 2, 1.5);
    bCtx.fillStyle = isLight ? 'rgba(155, 155, 155, 0.35)' : 'rgba(95, 95, 95, 0.35)';
    bCtx.fillRect(x, y, 2, 2);
  }
  for (let i = 0; i < 95; i++) {
    ctx.fillStyle = `rgba(255, 250, 245, ${0.15 + rand() * 0.28})`;
    ctx.beginPath();
    ctx.arc(rand() * size, rand() * size, 0.7 + rand() * 1.3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Gold filigree scroll helper
  const drawScrollMotif = (
    cx: number,
    cy: number,
    scale: number,
    flipX = 1
  ) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale * flipX, scale);
    ctx.strokeStyle = '#dfba63';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(10, -14, 24, -10, 20, 2);
    ctx.bezierCurveTo(17, 10, 8, 7, 11, 0);
    ctx.moveTo(8, -5);
    ctx.bezierCurveTo(14, -22, 30, -24, 34, -10);
    ctx.stroke();

    ctx.fillStyle = '#f2d68a';
    ctx.beginPath();
    ctx.arc(20, 2, 2.3, 0, Math.PI * 2);
    ctx.arc(34, -10, 2.0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    bCtx.save();
    bCtx.translate(cx, cy);
    bCtx.scale(scale * flipX, scale);
    bCtx.strokeStyle = '#e4e4e4';
    bCtx.lineWidth = 3;
    bCtx.beginPath();
    bCtx.moveTo(0, 0);
    bCtx.bezierCurveTo(10, -14, 24, -10, 20, 2);
    bCtx.stroke();
    bCtx.restore();
  };

  // Bottom hem gold embroidery band (Canvas bottom corresponds to UV v near 0)
  const hemY = size * 0.88;
  ctx.strokeStyle = '#d7af54';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, hemY + 14);
  ctx.lineTo(size, hemY + 14);
  ctx.stroke();

  for (let x = 18; x < size; x += 36) {
    drawScrollMotif(x, hemY, 0.72, 1);
    drawScrollMotif(x + 18, hemY + 4, 0.62, -1);
  }

  // Front opening vertical filigree borders flanking u = 0.5 (x = 256)
  for (let y = size * 0.14; y < size * 0.84; y += 34) {
    drawScrollMotif(size * 0.435, y, 0.65, -1);
    drawScrollMotif(size * 0.565, y, 0.65, 1);
  }

  return {
    map: finalizeTexture(keyMap, canvas, true, 1, 1),
    bumpMap: finalizeTexture(keyBump, bumpCanvas, false, 1, 1),
  };
}

/**
 * Generates warm cream-ivory fluffy shearling wool texture + high-relief bump.
 */
export function createShearlingFurTexture(): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const keyMap = 'shearling-map';
  const keyBump = 'shearling-bump';
  const cachedMap = textureCache.get(keyMap);
  const cachedBump = textureCache.get(keyBump);
  if (cachedMap && cachedBump) return { map: cachedMap, bumpMap: cachedBump };

  const size = 256;
  const [canvas, ctx] = makeCanvas(size, size);
  const [bumpCanvas, bCtx] = makeCanvas(size, size);

  ctx.fillStyle = '#efe7d8';
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#707070';
  bCtx.fillRect(0, 0, size, size);

  let seed = 321;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  for (let i = 0; i < 650; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 3 + rand() * 8;
    const shade = 225 + ((rand() * 30) | 0);
    ctx.fillStyle = `rgba(${shade}, ${shade - 8}, ${shade - 22}, 0.55)`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();

    const bVal = 110 + ((rand() * 135) | 0);
    bCtx.fillStyle = `rgba(${bVal}, ${bVal}, ${bVal}, 0.65)`;
    bCtx.beginPath();
    bCtx.arc(x, y, r * 0.9, 0, Math.PI * 2);
    bCtx.fill();
  }

  return {
    map: finalizeTexture(keyMap, canvas, true, 2, 2),
    bumpMap: finalizeTexture(keyBump, bumpCanvas, false, 2, 2),
  };
}

/**
 * Generates weathered espresso-brown leather grain + saddle stitching.
 */
export function createLeatherTexture(): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const keyMap = 'leather-map';
  const keyBump = 'leather-bump';
  const cachedMap = textureCache.get(keyMap);
  const cachedBump = textureCache.get(keyBump);
  if (cachedMap && cachedBump) return { map: cachedMap, bumpMap: cachedBump };

  const size = 256;
  const [canvas, ctx] = makeCanvas(size, size);
  const [bumpCanvas, bCtx] = makeCanvas(size, size);

  ctx.fillStyle = '#3d2416';
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  let seed = 888;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  for (let i = 0; i < 1600; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 1 + rand() * 3.5;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(86, 52, 32, 0.25)' : 'rgba(26, 14, 8, 0.28)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();

    bCtx.fillStyle = rand() > 0.5 ? 'rgba(165, 165, 165, 0.35)' : 'rgba(95, 95, 95, 0.35)';
    bCtx.beginPath();
    bCtx.arc(x, y, r, 0, Math.PI * 2);
    bCtx.fill();
  }

  // Subtle top & bottom saddle stitching
  ctx.strokeStyle = '#8a6244';
  ctx.lineWidth = 2;
  ctx.setLineDash([7, 5]);
  for (const sy of [16, size - 16]) {
    ctx.beginPath();
    ctx.moveTo(0, sy);
    ctx.lineTo(size, sy);
    ctx.stroke();
  }

  return {
    map: finalizeTexture(keyMap, canvas, true, 2, 1),
    bumpMap: finalizeTexture(keyBump, bumpCanvas, false, 2, 1),
  };
}

/**
 * Generates Nordic Fair-Isle knitted wool pattern for Santa's mittens.
 */
export function createKnitMittenTexture(): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const keyMap = 'knit-mitten-map';
  const keyBump = 'knit-mitten-bump';
  const cachedMap = textureCache.get(keyMap);
  const cachedBump = textureCache.get(keyBump);
  if (cachedMap && cachedBump) return { map: cachedMap, bumpMap: cachedBump };

  const size = 256;
  const [canvas, ctx] = makeCanvas(size, size);
  const [bumpCanvas, bCtx] = makeCanvas(size, size);

  ctx.fillStyle = '#927966';
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#757575';
  bCtx.fillRect(0, 0, size, size);

  // Horizontal Nordic bands (cranberry, cream, taupe diamonds)
  const bands = [
    { y: 24, h: 36, color: '#8f252a' },
    { y: 80, h: 46, color: '#dcd2c2' },
    { y: 146, h: 38, color: '#8f252a' },
    { y: 204, h: 32, color: '#6e5849' },
  ];
  for (const b of bands) {
    ctx.fillStyle = b.color;
    ctx.fillRect(0, b.y, size, b.h);
  }

  // Snowflake diamond motifs along cream band
  ctx.fillStyle = '#8f252a';
  for (let x = 16; x < size; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 88);
    ctx.lineTo(x + 10, 103);
    ctx.lineTo(x, 118);
    ctx.lineTo(x - 10, 103);
    ctx.closePath();
    ctx.fill();
  }

  // Knit V-stitch overlay across entire canvas
  for (let y = 0; y < size; y += 8) {
    for (let x = 0; x < size; x += 8) {
      ctx.strokeStyle = 'rgba(20, 12, 8, 0.18)';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(x + 1, y + 1);
      ctx.lineTo(x + 4, y + 6);
      ctx.lineTo(x + 7, y + 1);
      ctx.stroke();

      bCtx.strokeStyle = '#c8c8c8';
      bCtx.lineWidth = 2;
      bCtx.beginPath();
      bCtx.moveTo(x + 1, y + 1);
      bCtx.lineTo(x + 4, y + 6);
      bCtx.lineTo(x + 7, y + 1);
      bCtx.stroke();
    }
  }

  return {
    map: finalizeTexture(keyMap, canvas, true, 2, 2),
    bumpMap: finalizeTexture(keyBump, bumpCanvas, false, 2, 2),
  };
}

/**
 * Generates coarse woven hessian burlap sack texture with stitched patch.
 */
export function createBurlapTexture(): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const keyMap = 'burlap-map';
  const keyBump = 'burlap-bump';
  const cachedMap = textureCache.get(keyMap);
  const cachedBump = textureCache.get(keyBump);
  if (cachedMap && cachedBump) return { map: cachedMap, bumpMap: cachedBump };

  const size = 256;
  const [canvas, ctx] = makeCanvas(size, size);
  const [bumpCanvas, bCtx] = makeCanvas(size, size);

  ctx.fillStyle = '#9e815b';
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#707070';
  bCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < size; i += 4) {
    ctx.fillStyle = i % 8 === 0 ? 'rgba(65, 48, 28, 0.24)' : 'rgba(220, 198, 160, 0.16)';
    ctx.fillRect(i, 0, 2, size);
    ctx.fillRect(0, i, size, 2);

    bCtx.fillStyle = i % 8 === 0 ? '#505050' : '#b8b8b8';
    bCtx.fillRect(i, 0, 2, size);
    bCtx.fillRect(0, i, size, 2);
  }

  // Subtle stitched fabric patch near lower corner
  ctx.fillStyle = 'rgba(136, 108, 72, 0.85)';
  ctx.fillRect(156, 148, 66, 62);
  ctx.strokeStyle = '#9d2b2b';
  ctx.lineWidth = 2.5;
  ctx.setLineDash([6, 5]);
  ctx.strokeRect(156, 148, 66, 62);

  return {
    map: finalizeTexture(keyMap, canvas, true, 2, 2),
    bumpMap: finalizeTexture(keyBump, bumpCanvas, false, 2, 2),
  };
}

/**
 * Generates warm Santa skin texture with airbrushed rosy cheeks & gentle forehead warmth.
 */
export function createSantaSkinTexture(): THREE.CanvasTexture {
  const key = 'santa-skin';
  const cached = textureCache.get(key);
  if (cached) return cached;

  const size = 512;
  const [canvas, ctx] = makeCanvas(size, size);
  ctx.fillStyle = '#f4bfa0';
  ctx.fillRect(0, 0, size, size);

  // Subtle rosy warmth at cheek positions (u ≈ 0.41 and 0.59, v ≈ 0.45)
  for (const cx of [size * 0.4, size * 0.6]) {
    const grad = ctx.createRadialGradient(cx, size * 0.54, 4, cx, size * 0.54, 48);
    grad.addColorStop(0, 'rgba(226, 98, 98, 0.65)');
    grad.addColorStop(1, 'rgba(226, 98, 98, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }

  return finalizeTexture(key, canvas, true, 1, 1);
}

/**
 * Generates botanical spruce/fir pine branch spray with alpha-tested fine needles.
 */
export function createPineBoughTexture(frosted = false): THREE.CanvasTexture {
  const key = `pine-bough-${frosted ? 'frost' : 'green'}`;
  const cached = textureCache.get(key);
  if (cached) return cached;

  const size = 512;
  const [canvas, ctx] = makeCanvas(size, size);
  ctx.clearRect(0, 0, size, size);

  let seed = frosted ? 902 : 404;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  // Helper to draw dense needles along a branch segment
  const drawSprigNeedles = (
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    needleCount: number,
    maxLen: number
  ) => {
    const dx = x1 - x0;
    const dy = y1 - y0;
    const baseAngle = Math.atan2(dy, dx);

    // Woody twig stem
    ctx.strokeStyle = '#3b2617';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();

    const greens = ['#0b2d1a', '#134427', '#1a5833', '#236b3f'];
    for (let i = 0; i < needleCount; i++) {
      const t = i / needleCount;
      const px = x0 + dx * t;
      const py = y0 + dy * t;
      const side = i % 2 === 0 ? 1 : -1;
      const taper = 1 - t * 0.45;
      const len = maxLen * taper * (0.65 + rand() * 0.45);
      const spread = (0.38 + rand() * 0.45) * side;
      const ang = baseAngle + spread;
      const nx = px + Math.cos(ang) * len;
      const ny = py + Math.sin(ang) * len;

      ctx.strokeStyle = greens[(rand() * greens.length) | 0];
      ctx.lineWidth = 2.6 + rand() * 1.8;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(nx, ny);
      ctx.stroke();

      // Subtle lighter tip or frost dusting on tips
      if (frosted && (t > 0.55 || rand() > 0.65)) {
        ctx.strokeStyle = 'rgba(228, 240, 248, 0.85)';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(px + Math.cos(ang) * len * 0.68, py + Math.sin(ang) * len * 0.68);
        ctx.lineTo(nx, ny);
        ctx.stroke();
      }
    }
  };

  // Main central stem (bottom center y=496 up to tip y=34)
  drawSprigNeedles(256, 496, 256, 36, 130, 86);
  // 4 lateral sub-twigs creating a feathery natural bough fan
  drawSprigNeedles(256, 405, 118, 230, 75, 68);
  drawSprigNeedles(256, 405, 394, 230, 75, 68);
  drawSprigNeedles(256, 270, 140, 118, 65, 58);
  drawSprigNeedles(256, 270, 372, 118, 65, 58);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

/**
 * Generates artisanal painted glass bauble textures (swirled gold, ribbed pearl, snowflake).
 */
export function createOrnamentTexture(variant: number): THREE.CanvasTexture {
  const v = ((variant % 3) + 3) % 3;
  const key = `ornament-${v}`;
  const cached = textureCache.get(key);
  if (cached) return cached;

  const size = 256;
  const [canvas, ctx] = makeCanvas(size, size);

  if (v === 0) {
    // Ruby red with swirled champagne-gold filigree band
    ctx.fillStyle = '#b41923';
    ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = '#eed082';
    ctx.lineWidth = 5;
    for (let x = 0; x < size; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.bezierCurveTo(x + 24, size * 0.35, x - 24, size * 0.65, x, size);
      ctx.stroke();
    }
  } else if (v === 1) {
    // Champagne gold with subtle vertical flutes & glitter dots
    ctx.fillStyle = '#dcb55a';
    ctx.fillRect(0, 0, size, size);
    for (let x = 0; x < size; x += 16) {
      ctx.fillStyle = x % 32 === 0 ? 'rgba(255, 245, 210, 0.32)' : 'rgba(120, 82, 20, 0.22)';
      ctx.fillRect(x, 0, 8, size);
    }
  } else {
    // Midnight sapphire with crisp painted white & gold snowflakes
    ctx.fillStyle = '#18447e';
    ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = '#f5ebd6';
    ctx.lineWidth = 2.5;
    for (let col = 0; col < 4; col++) {
      const cx = col * 64 + 32;
      const cy = size / 2;
      ctx.save();
      ctx.translate(cx, cy);
      for (let i = 0; i < 6; i++) {
        ctx.rotate(Math.PI / 3);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -18);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  return finalizeTexture(key, canvas, true, 1, 1);
}
