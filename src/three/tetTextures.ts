import * as THREE from 'three';
import { CARD_PALETTES, type Wish } from '../types';

function createCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  return [c, ctx];
}

/** Procedural aged Vietnamese stone courtyard paver diffuse + bump textures */
export function createStoneCourtyardTextures(): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 512;
  const [cDiff, ctxD] = createCanvas(size, size);
  const [cBump, ctxB] = createCanvas(size, size);

  // Dark mortar base
  ctxD.fillStyle = '#181415';
  ctxD.fillRect(0, 0, size, size);
  ctxB.fillStyle = '#181818';
  ctxB.fillRect(0, 0, size, size);

  const rows = 8;
  const cols = 4;
  const tileH = size / rows;
  const tileW = size / cols;
  const gap = 4;

  let seed = 42;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  for (let r = 0; r < rows; r += 1) {
    const offset = r % 2 === 1 ? tileW * 0.5 : 0;
    for (let c = -1; c <= cols; c += 1) {
      const x = c * tileW + offset + gap * 0.5;
      const y = r * tileH + gap * 0.5;
      const w = tileW - gap;
      const h = tileH - gap;

      const shade = 48 + Math.floor(rand() * 26);
      const warm = Math.floor(rand() * 14);
      const g = ctxD.createLinearGradient(x, y, x + w, y + h);
      g.addColorStop(0, `rgb(${shade + warm + 8}, ${shade + warm + 2}, ${shade - 4})`);
      g.addColorStop(1, `rgb(${shade + warm - 6}, ${shade + warm - 10}, ${shade - 12})`);
      ctxD.fillStyle = g;
      ctxD.beginPath();
      ctxD.roundRect(x, y, w, h, 3);
      ctxD.fill();

      // Subtle weathering speckles
      for (let k = 0; k < 22; k += 1) {
        const sx = x + rand() * w;
        const sy = y + rand() * h;
        const sr = 1 + rand() * 3.5;
        ctxD.fillStyle = rand() > 0.5 ? 'rgba(255, 232, 195, 0.05)' : 'rgba(10, 8, 9, 0.14)';
        ctxD.beginPath();
        ctxD.arc(sx, sy, sr, 0, Math.PI * 2);
        ctxD.fill();
      }

      // Bump height for each stone slab
      const bVal = 170 + Math.floor(rand() * 55);
      ctxB.fillStyle = `rgb(${bVal}, ${bVal}, ${bVal})`;
      ctxB.beginPath();
      ctxB.roundRect(x, y, w, h, 3);
      ctxB.fill();
    }
  }

  const map = new THREE.CanvasTexture(cDiff);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(9, 9);
  map.colorSpace = THREE.SRGBColorSpace;

  const bumpMap = new THREE.CanvasTexture(cBump);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(9, 9);

  return { map, bumpMap };
}

/** Procedural vertical-fiber Vietnamese bamboo diffuse + bump textures */
export function createBambooTextures(): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const w = 256;
  const h = 512;
  const [cDiff, ctxD] = createCanvas(w, h);
  const [cBump, ctxB] = createCanvas(w, h);

  const baseGrad = ctxD.createLinearGradient(0, 0, w, 0);
  baseGrad.addColorStop(0, '#2e5d38');
  baseGrad.addColorStop(0.35, '#4c864f');
  baseGrad.addColorStop(0.65, '#6aa260');
  baseGrad.addColorStop(1, '#2e5d38');
  ctxD.fillStyle = baseGrad;
  ctxD.fillRect(0, 0, w, h);

  ctxB.fillStyle = '#808080';
  ctxB.fillRect(0, 0, w, h);

  // Longitudinal organic bamboo fibers
  for (let i = 0; i < 160; i += 1) {
    const x = (i / 160) * w;
    const bright = i % 3 === 0;
    ctxD.fillStyle = bright ? 'rgba(204, 232, 152, 0.12)' : 'rgba(18, 42, 22, 0.16)';
    ctxD.fillRect(x, 0, 1.5, h);

    ctxB.fillStyle = bright ? '#a8a8a8' : '#585858';
    ctxB.fillRect(x, 0, 1.5, h);
  }

  // Subtle horizontal bamboo node band at top & bottom of tile
  const drawNode = (ny: number) => {
    const ng = ctxD.createLinearGradient(0, ny - 10, 0, ny + 10);
    ng.addColorStop(0, 'rgba(30, 56, 28, 0)');
    ng.addColorStop(0.42, 'rgba(24, 42, 20, 0.65)');
    ng.addColorStop(0.55, 'rgba(224, 202, 134, 0.78)');
    ng.addColorStop(1, 'rgba(30, 56, 28, 0)');
    ctxD.fillStyle = ng;
    ctxD.fillRect(0, ny - 10, w, 20);

    ctxB.fillStyle = '#dcdcdc';
    ctxB.fillRect(0, ny - 3, w, 6);
  };
  drawNode(12);
  drawNode(h - 12);

  const map = new THREE.CanvasTexture(cDiff);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;

  const bumpMap = new THREE.CanvasTexture(cBump);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;

  return { map, bumpMap };
}

/** Pleated Hội An glowing silk lantern texture */
export function createSilkLanternTexture(variant: 'crimson' | 'amber' = 'crimson'): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(256, 256);

  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  if (variant === 'crimson') {
    grad.addColorStop(0, '#781412');
    grad.addColorStop(0.22, '#c82d22');
    grad.addColorStop(0.5, '#f49c3a');
    grad.addColorStop(0.78, '#c82d22');
    grad.addColorStop(1, '#781412');
  } else {
    grad.addColorStop(0, '#a64d14');
    grad.addColorStop(0.25, '#e89530');
    grad.addColorStop(0.5, '#fff0b8');
    grad.addColorStop(0.75, '#e89530');
    grad.addColorStop(1, '#a64d14');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  // Fine vertical silk pleats
  for (let x = 0; x < 256; x += 16) {
    ctx.fillStyle = 'rgba(72, 16, 12, 0.28)';
    ctx.fillRect(x, 0, 2, 256);
    ctx.fillStyle = 'rgba(255, 236, 178, 0.22)';
    ctx.fillRect(x + 2, 0, 2, 256);
  }

  // Subtle horizontal woven thread
  for (let y = 0; y < 256; y += 8) {
    ctx.fillStyle = 'rgba(255, 232, 180, 0.06)';
    ctx.fillRect(0, y, 256, 1);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Ceremonial crimson pennant (Cờ phướn) with gold foil calligraphy */
export function createPennantTexture(): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(160, 512);

  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, '#c62820');
  grad.addColorStop(0.55, '#9d1c17');
  grad.addColorStop(1, '#681110');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 160, 512);

  // Subtle gold brocade pattern
  ctx.strokeStyle = 'rgba(242, 201, 119, 0.14)';
  ctx.lineWidth = 1;
  for (let y = 24; y < 488; y += 36) {
    ctx.beginPath();
    ctx.arc(80, y, 26, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Double gold foil border
  ctx.strokeStyle = '#f2c977';
  ctx.lineWidth = 5;
  ctx.strokeRect(10, 10, 140, 492);
  ctx.strokeStyle = 'rgba(242, 201, 119, 0.55)';
  ctx.lineWidth = 2;
  ctx.strokeRect(19, 19, 122, 474);

  // Vertical gold calligraphy
  ctx.fillStyle = '#fde6ad';
  ctx.font = '600 44px "Cormorant Garamond", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const chars = ['X', 'U', 'Â', 'N', '·', 'S', 'S', 'C'];
  chars.forEach((ch, idx) => {
    ctx.fillText(ch, 80, 64 + idx * 54);
  });

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Realistic luminous full moon texture */
export function createMoonTexture(): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(256, 256);
  const grad = ctx.createRadialGradient(112, 108, 12, 128, 128, 128);
  grad.addColorStop(0, '#fffdf2');
  grad.addColorStop(0.6, '#fce9bd');
  grad.addColorStop(0.88, '#e8c98a');
  grad.addColorStop(1, '#c9a66b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  // Soft lunar maria patches
  const craters = [
    [95, 92, 34, 0.12],
    [152, 118, 42, 0.14],
    [118, 162, 30, 0.1],
    [168, 76, 22, 0.09],
    [76, 148, 24, 0.08],
  ];
  craters.forEach(([x, y, r, a]) => {
    const cg = ctx.createRadialGradient(x, y, 2, x, y, r);
    cg.addColorStop(0, `rgba(116, 95, 68, ${a})`);
    cg.addColorStop(1, 'rgba(116, 95, 68, 0)');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  });

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Soft radial glow sprite texture (additive particles, fireflies, lantern halos, smoke) */
export function createSoftGlowTexture(
  coreColor = 'rgba(255, 244, 210, 1)',
  midColor = 'rgba(244, 180, 82, 0.45)',
  edgeColor = 'rgba(244, 180, 82, 0)',
): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(128, 128);
  const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
  g.addColorStop(0, coreColor);
  g.addColorStop(0.4, midColor);
  g.addColorStop(1, edgeColor);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Delicate curved hoa mai / hoa đào petal texture */
export function createPetalTexture(kind: 'mai' | 'dao'): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(64, 64);
  ctx.translate(32, 32);
  const g = ctx.createLinearGradient(-22, 0, 22, 0);
  if (kind === 'mai') {
    g.addColorStop(0, '#fff0b3');
    g.addColorStop(1, '#f2b830');
  } else {
    g.addColorStop(0, '#ffe3ec');
    g.addColorStop(1, '#f082a4');
  }
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-22, 0);
  ctx.bezierCurveTo(-10, -18, 14, -16, 22, -3);
  ctx.quadraticCurveTo(14, 0, 22, 3);
  ctx.bezierCurveTo(14, 16, -10, 18, -22, 0);
  ctx.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width <= maxWidth) {
      line = test;
    } else {
      if (line) lines.push(line);
      line = w;
      if (lines.length >= maxLines - 1) break;
    }
  }
  if (line && lines.length < maxLines) {
    lines.push(line);
  }
  if (lines.length === maxLines && words.join(' ').length > lines.join(' ').length) {
    lines[maxLines - 1] = `${lines[maxLines - 1].slice(0, -1)}…`;
  }
  return lines;
}

/** High-DPI texture for an interactive 3D Tanzaku wish slip */
export function createWishCardTexture(wish: Wish): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(256, 384);
  const palette = CARD_PALETTES[wish.cardColor] || CARD_PALETTES.vermilion;

  const grad = ctx.createLinearGradient(0, 0, 80, 384);
  grad.addColorStop(0, palette.bg);
  grad.addColorStop(1, palette.bgEnd);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 384);

  // Subtle handmade giấy dó paper grain
  for (let i = 0; i < 120; i += 1) {
    const x = (Math.sin(i * 71.3) * 0.5 + 0.5) * 256;
    const y = (Math.cos(i * 43.1) * 0.5 + 0.5) * 384;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 245, 224, 0.04)' : 'rgba(0, 0, 0, 0.04)';
    ctx.fillRect(x, y, 12, 1.5);
  }

  // Gold foil inner frame
  ctx.strokeStyle = palette.border;
  ctx.lineWidth = 4;
  ctx.strokeRect(12, 12, 232, 360);
  ctx.strokeStyle = `${palette.border}66`;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(20, 20, 216, 344);

  // Top hanging hole
  ctx.fillStyle = '#0c0e16';
  ctx.beginPath();
  ctx.arc(128, 36, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = palette.border;
  ctx.lineWidth = 2;
  ctx.stroke();

  if (wish.pinned) {
    ctx.fillStyle = '#ffe599';
    ctx.font = '600 24px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('★', 228, 46);
  }

  // Emoji centerpiece
  ctx.textAlign = 'center';
  ctx.font = '66px sans-serif';
  ctx.fillText(wish.emoji || '🎋', 128, 122);

  // Hairline divider
  ctx.strokeStyle = `${palette.border}88`;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(64, 148);
  ctx.lineTo(192, 148);
  ctx.stroke();

  // Message snippet (3 clean readable lines)
  ctx.fillStyle = palette.text;
  ctx.font = '500 22px "Be Vietnam Pro", sans-serif';
  const lines = wrapText(ctx, wish.message, 192, 4);
  lines.forEach((ln, idx) => {
    ctx.fillText(ln, 128, 188 + idx * 32);
  });

  // Author signature
  ctx.fillStyle = palette.subtext;
  ctx.font = '600 20px "Be Vietnam Pro", sans-serif';
  const author =
    wish.authorName.length > 16 ? `${wish.authorName.slice(0, 15)}…` : wish.authorName;
  ctx.fillText(author, 128, 336);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/** High-DPI texture for an interactive 3D Kongming sky lantern */
export function createSkyLanternTexture(wish: Wish): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(512, 256);
  const palette = CARD_PALETTES[wish.cardColor] || CARD_PALETTES.gold;

  // Warm glowing translucent gradient (brightest near candle at bottom)
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, palette.bgEnd);
  g.addColorStop(0.45, palette.bg);
  g.addColorStop(0.82, '#f7b955');
  g.addColorStop(1, '#fff5cc');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 256);

  // Repeat wish emblem & author on 2 opposite faces around the cylinder
  [128, 384].forEach((cx) => {
    ctx.strokeStyle = 'rgba(255, 232, 174, 0.35)';
    ctx.lineWidth = 2;
    ctx.strokeRect(cx - 98, 22, 196, 206);

    ctx.textAlign = 'center';
    ctx.font = '56px sans-serif';
    ctx.fillText(wish.emoji || '🏮', cx, 108);

    ctx.fillStyle = '#fff9eb';
    ctx.font = '600 22px "Be Vietnam Pro", sans-serif';
    const shortAuthor =
      wish.authorName.length > 14 ? `${wish.authorName.slice(0, 13)}…` : wish.authorName;
    ctx.fillText(shortAuthor, cx, 168);
  });

  // Vertical bamboo frame ribs
  ctx.fillStyle = 'rgba(84, 34, 18, 0.35)';
  [0, 128, 256, 384].forEach((x) => {
    ctx.fillRect(x, 0, 3, 256);
  });

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}
