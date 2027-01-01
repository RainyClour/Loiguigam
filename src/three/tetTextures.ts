import * as THREE from 'three';
import { CARD_PALETTES, type Wish } from '../types';

function createCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  return [c, ctx];
}

/**
 * Crisp 3-band anime cel-shading gradient map (inspired by blixvip/html-anime cel rules:
 * flat local color + one hard shadow band + clean highlight step, zero muddy airbrush).
 */
export function createCelGradientMap(): THREE.DataTexture {
  const data = new Uint8Array([
    102, 102, 102, 255, // hard anime shadow band
    188, 188, 188, 255, // flat local midtone band
    255, 255, 255, 255, // bright rim / lit band
  ]);
  const tex = new THREE.DataTexture(data, 3, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
}

/** Anime cel-painted twilight Vietnamese stone courtyard paver diffuse + bump textures */
export function createStoneCourtyardTextures(): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 512;
  const [cDiff, ctxD] = createCanvas(size, size);
  const [cBump, ctxB] = createCanvas(size, size);

  // Deep anime indigo-plum ink mortar base
  ctxD.fillStyle = '#181329';
  ctxD.fillRect(0, 0, size, size);
  ctxB.fillStyle = '#161616';
  ctxB.fillRect(0, 0, size, size);

  const rows = 8;
  const cols = 4;
  const tileH = size / rows;
  const tileW = size / cols;
  const gap = 5;

  let seed = 42;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  const animeSlatePalette = [
    ['#484066', '#362f52'],
    ['#52476e', '#3c3459'],
    ['#423b5e', '#302a49'],
    ['#564a70', '#413659'],
  ];

  for (let r = 0; r < rows; r += 1) {
    const offset = r % 2 === 1 ? tileW * 0.5 : 0;
    for (let c = -1; c <= cols; c += 1) {
      const x = c * tileW + offset + gap * 0.5;
      const y = r * tileH + gap * 0.5;
      const w = tileW - gap;
      const h = tileH - gap;

      const pair = animeSlatePalette[Math.floor(rand() * animeSlatePalette.length)];
      ctxD.fillStyle = pair[0];
      ctxD.beginPath();
      ctxD.roundRect(x, y, w, h, 4);
      ctxD.fill();

      // Hard cel shadow lip on bottom-right half of each paver
      ctxD.fillStyle = pair[1];
      ctxD.beginPath();
      ctxD.roundRect(x + 4, y + h * 0.56, w - 6, h * 0.42, 3);
      ctxD.fill();

      // Crisp anime moonlit top-left highlight edge
      ctxD.strokeStyle = 'rgba(205, 196, 255, 0.22)';
      ctxD.lineWidth = 2;
      ctxD.beginPath();
      ctxD.moveTo(x + 4, y + h - 5);
      ctxD.lineTo(x + 4, y + 4);
      ctxD.lineTo(x + w - 5, y + 4);
      ctxD.stroke();

      // Crisp anime ink outline around slab
      ctxD.strokeStyle = '#151024';
      ctxD.lineWidth = 2;
      ctxD.beginPath();
      ctxD.roundRect(x, y, w, h, 4);
      ctxD.stroke();

      // Subtle painted cel stone flecks
      for (let k = 0; k < 6; k += 1) {
        const sx = x + 8 + rand() * (w - 16);
        const sy = y + 8 + rand() * (h - 16);
        ctxD.fillStyle = rand() > 0.5 ? 'rgba(255, 224, 186, 0.09)' : 'rgba(18, 13, 34, 0.18)';
        ctxD.fillRect(sx, sy, 3 + rand() * 5, 2);
      }

      const bVal = 180 + Math.floor(rand() * 45);
      ctxB.fillStyle = `rgb(${bVal}, ${bVal}, ${bVal})`;
      ctxB.beginPath();
      ctxB.roundRect(x, y, w, h, 4);
      ctxB.fill();
    }
  }

  const map = new THREE.CanvasTexture(cDiff);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(8, 8);
  map.colorSpace = THREE.SRGBColorSpace;

  const bumpMap = new THREE.CanvasTexture(cBump);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(8, 8);

  return { map, bumpMap };
}

/** Vibrant anime emerald-jade Vietnamese bamboo culm texture */
export function createBambooTextures(): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const w = 256;
  const h = 512;
  const [cDiff, ctxD] = createCanvas(w, h);
  const [cBump, ctxB] = createCanvas(w, h);

  // Crisp cel-banded anime bamboo greens
  ctxD.fillStyle = '#2d7d52';
  ctxD.fillRect(0, 0, w, h);
  ctxD.fillStyle = '#48a869';
  ctxD.fillRect(w * 0.18, 0, w * 0.58, h);
  ctxD.fillStyle = '#87df8c';
  ctxD.fillRect(w * 0.42, 0, w * 0.18, h);
  ctxD.fillStyle = '#c8f7a6';
  ctxD.fillRect(w * 0.47, 0, w * 0.05, h);

  ctxB.fillStyle = '#808080';
  ctxB.fillRect(0, 0, w, h);

  // Clean anime vertical ink & highlight fiber lines
  for (let i = 0; i < 42; i += 1) {
    const x = (i / 42) * w;
    ctxD.fillStyle = i % 3 === 0 ? 'rgba(220, 255, 190, 0.18)' : 'rgba(18, 38, 30, 0.2)';
    ctxD.fillRect(x, 0, 2, h);
    ctxB.fillStyle = i % 3 === 0 ? '#a4a4a4' : '#606060';
    ctxB.fillRect(x, 0, 2, h);
  }

  // Crisp anime bamboo node bands with dark ink groove + bright gold-ivory ridge
  const drawNode = (ny: number) => {
    ctxD.fillStyle = '#142922';
    ctxD.fillRect(0, ny - 7, w, 6);
    ctxD.fillStyle = '#f8e196';
    ctxD.fillRect(0, ny - 1, w, 6);
    ctxD.fillStyle = '#22593b';
    ctxD.fillRect(0, ny + 5, w, 4);

    ctxB.fillStyle = '#e4e4e4';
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

/** Vivid anime cel-painted Hội An glowing silk lantern texture */
export function createSilkLanternTexture(variant: 'crimson' | 'amber' = 'crimson'): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(256, 256);

  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  if (variant === 'crimson') {
    grad.addColorStop(0, '#781420');
    grad.addColorStop(0.22, '#df3230');
    grad.addColorStop(0.5, '#ffba52');
    grad.addColorStop(0.78, '#df3230');
    grad.addColorStop(1, '#781420');
  } else {
    grad.addColorStop(0, '#b34b18');
    grad.addColorStop(0.22, '#f59c32');
    grad.addColorStop(0.5, '#fff6c7');
    grad.addColorStop(0.78, '#f59c32');
    grad.addColorStop(1, '#b34b18');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  // Crisp anime cel highlight strip down middle
  ctx.fillStyle = 'rgba(255, 250, 224, 0.25)';
  ctx.fillRect(0, 96, 256, 64);

  // Bold anime ink vertical silk ribs
  for (let x = 0; x < 256; x += 24) {
    ctx.fillStyle = 'rgba(34, 10, 22, 0.55)';
    ctx.fillRect(x, 0, 3, 256);
    ctx.fillStyle = 'rgba(255, 245, 200, 0.32)';
    ctx.fillRect(x + 3, 0, 2, 256);
  }

  // Stylized gold decorative band near top & bottom
  ctx.fillStyle = 'rgba(255, 220, 128, 0.65)';
  ctx.fillRect(0, 22, 256, 5);
  ctx.fillRect(0, 229, 256, 5);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Anime-styled ceremonial crimson pennant (Cờ phướn) with bold ink + gold foil */
export function createPennantTexture(): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(160, 512);

  ctx.fillStyle = '#cc262c';
  ctx.fillRect(0, 0, 160, 512);

  // Crisp cel vertical shadow band on right edge
  ctx.fillStyle = '#991824';
  ctx.fillRect(114, 0, 46, 512);

  // Decorative anime cloud-scroll medallions
  ctx.strokeStyle = 'rgba(255, 224, 134, 0.26)';
  ctx.lineWidth = 2;
  for (let y = 36; y < 484; y += 52) {
    ctx.beginPath();
    ctx.arc(80, y, 24, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Ink outer frame + bright anime gold border
  ctx.strokeStyle = '#1a0c18';
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, 152, 504);

  ctx.strokeStyle = '#ffe082';
  ctx.lineWidth = 5;
  ctx.strokeRect(12, 12, 136, 488);

  // Vertical calligraphy with crisp ink drop-shadow
  ctx.font = '700 44px "Cormorant Garamond", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const chars = ['X', 'U', 'Â', 'N', '✦', 'S', 'S', 'C'];
  chars.forEach((ch, idx) => {
    const cy = 64 + idx * 54;
    ctx.fillStyle = '#290c18';
    ctx.fillText(ch, 83, cy + 3);
    ctx.fillStyle = '#fff3c4';
    ctx.fillText(ch, 80, cy);
  });

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Iconic anime luminous full moon texture (flat cel craters + bright cream face) */
export function createMoonTexture(): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(256, 256);
  const grad = ctx.createRadialGradient(118, 114, 16, 128, 128, 128);
  grad.addColorStop(0, '#fffef5');
  grad.addColorStop(0.68, '#fff2c7');
  grad.addColorStop(0.92, '#fad798');
  grad.addColorStop(1, '#f0be7a');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  // Stylized soft cel-shaded anime moon maria shapes
  const shapes: [number, number, number, number, number][] = [
    [92, 96, 36, 26, 0.14],
    [154, 120, 44, 32, 0.16],
    [118, 166, 34, 22, 0.12],
    [164, 78, 22, 16, 0.11],
  ];
  shapes.forEach(([x, y, rx, ry, a]) => {
    ctx.fillStyle = `rgba(176, 138, 108, ${a})`;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0.4, 0, Math.PI * 2);
    ctx.fill();
  });

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Soft radial glow sprite texture (additive lantern halos & warm canopy backlight) */
export function createSoftGlowTexture(
  coreColor = 'rgba(255, 248, 222, 1)',
  midColor = 'rgba(255, 184, 88, 0.48)',
  edgeColor = 'rgba(255, 184, 88, 0)',
): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(128, 128);
  const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
  g.addColorStop(0, coreColor);
  g.addColorStop(0.42, midColor);
  g.addColorStop(1, edgeColor);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Sharp 4-point anime star sparkle texture (✦) for twinkling stars & firework cores */
export function createAnimeSparkleTexture(): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(128, 128);
  const cx = 64;
  const cy = 64;

  // Soft core halo
  const halo = ctx.createRadialGradient(cx, cy, 2, cx, cy, 38);
  halo.addColorStop(0, 'rgba(255, 255, 245, 0.95)');
  halo.addColorStop(0.4, 'rgba(255, 232, 178, 0.35)');
  halo.addColorStop(1, 'rgba(255, 220, 160, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, 128, 128);

  // Crisp 4-point anime diamond star
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(cx, 6);
  ctx.quadraticCurveTo(cx + 5, cy - 5, 122, cy);
  ctx.quadraticCurveTo(cx + 5, cy + 5, cx, 122);
  ctx.quadraticCurveTo(cx - 5, cy + 5, 6, cy);
  ctx.quadraticCurveTo(cx - 5, cy - 5, cx, 6);
  ctx.closePath();
  ctx.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Makoto Shinkai-style backlit anime twilight cumulus cloud texture */
export function createAnimeCloudTexture(): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(512, 256);

  const puffs: [number, number, number][] = [
    [108, 170, 58],
    [164, 146, 74],
    [238, 128, 86],
    [318, 138, 76],
    [388, 164, 62],
    [432, 184, 42],
    [76, 188, 42],
  ];

  // 1. Luminous apricot-gold moonlit rim ridge along top edge
  ctx.fillStyle = 'rgba(255, 214, 168, 0.88)';
  puffs.forEach(([x, y, r]) => {
    ctx.beginPath();
    ctx.arc(x, y - 8, r * 1.03, 0, Math.PI * 2);
    ctx.fill();
  });

  // 2. Rose-lavender twilight midtone body
  ctx.fillStyle = 'rgba(136, 78, 132, 0.92)';
  puffs.forEach(([x, y, r]) => {
    ctx.beginPath();
    ctx.arc(x, y + 2, r * 0.98, 0, Math.PI * 2);
    ctx.fill();
  });

  // 3. Deep anime twilight indigo underside shadow
  ctx.fillStyle = 'rgba(46, 36, 86, 0.94)';
  puffs.forEach(([x, y, r]) => {
    ctx.beginPath();
    ctx.arc(x, y + 18, r * 0.88, 0, Math.PI * 2);
    ctx.fill();
  });

  // Flatten bottom cloud deck smoothly
  ctx.globalCompositeOperation = 'destination-in';
  const mask = ctx.createLinearGradient(0, 32, 0, 224);
  mask.addColorStop(0, 'rgba(255,255,255,1)');
  mask.addColorStop(0.76, 'rgba(255,255,255,0.95)');
  mask.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = mask;
  ctx.fillRect(0, 0, 512, 256);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Ornate Vietnamese cel-shaded ceramic planter texture:
 * - 'dao': Men lam Bát Tràng (ivory porcelain + cobalt indigo lotus & cloud scroll)
 * - 'mai': Sơn mài hoàng kim (crimson lacquer + imperial gold medallions & ink borders)
 */
export function createCeramicPotTexture(kind: 'mai' | 'dao'): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(512, 256);

  if (kind === 'dao') {
    // Blue-and-white porcelain (Men lam)
    ctx.fillStyle = '#e7f0fa';
    ctx.fillRect(0, 0, 512, 256);
    ctx.fillStyle = '#c9d9f0';
    ctx.fillRect(0, 178, 512, 78);

    // Cobalt rim & foot bands
    ctx.fillStyle = '#254a8d';
    ctx.fillRect(0, 0, 512, 22);
    ctx.fillRect(0, 226, 512, 30);
    ctx.fillStyle = '#181430';
    ctx.fillRect(0, 22, 512, 4);
    ctx.fillRect(0, 222, 512, 4);

    // Gold accent line
    ctx.fillStyle = '#f2c86b';
    ctx.fillRect(0, 28, 512, 5);

    // Stylized anime cobalt lotus & cloud motifs around belly
    for (let i = 0; i < 6; i += 1) {
      const cx = (i + 0.5) * (512 / 6);
      const cy = 126;
      ctx.strokeStyle = '#224585';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(cx, cy, 32, 0, Math.PI * 2);
      ctx.stroke();

      // 5 stylized petals inside medallion
      ctx.fillStyle = '#3362b0';
      for (let p = 0; p < 5; p += 1) {
        const a = (p / 5) * Math.PI * 2 - Math.PI / 2;
        ctx.beginPath();
        ctx.ellipse(cx + Math.cos(a) * 14, cy + Math.sin(a) * 14, 9, 5, a, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#f5d27a';
      ctx.beginPath();
      ctx.arc(cx, cy, 6, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Imperial crimson & gold lacquer ceramic (Sơn mài đỏ vàng)
    ctx.fillStyle = '#a8222a';
    ctx.fillRect(0, 0, 512, 256);
    ctx.fillStyle = '#751521';
    ctx.fillRect(0, 180, 512, 76);

    // Gold & ink bands
    ctx.fillStyle = '#f4c762';
    ctx.fillRect(0, 0, 512, 22);
    ctx.fillRect(0, 226, 512, 30);
    ctx.fillStyle = '#1c0f1d';
    ctx.fillRect(0, 22, 512, 5);
    ctx.fillRect(0, 221, 512, 5);

    // Gold cel-painted Tet cloud & apricot medallions
    for (let i = 0; i < 6; i += 1) {
      const cx = (i + 0.5) * (512 / 6);
      const cy = 126;
      ctx.strokeStyle = '#ffd670';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(cx, cy, 31, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#ffe594';
      for (let p = 0; p < 5; p += 1) {
        const a = (p / 5) * Math.PI * 2 - Math.PI / 2;
        ctx.beginPath();
        ctx.ellipse(cx + Math.cos(a) * 14, cy + Math.sin(a) * 14, 9, 5, a, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#cc2a28';
      ctx.beginPath();
      ctx.arc(cx, cy, 5.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Lush hand-painted anime 5-petal blossom cluster texture for sculptural Hoa Mai & Hoa Đào trees.
 * Features crisp cel shading, ink contours, stamens, spring buds & tender leaves — zero blocky polygons.
 */
export function createAnimeBlossomClusterTexture(kind: 'mai' | 'dao'): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(512, 512);

  let seed = kind === 'mai' ? 109 : 227;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  const palette =
    kind === 'mai'
      ? {
          ink: '#422014',
          shadowPetal: '#e08b14',
          midPetal: '#ffcb2e',
          brightPetal: '#fff394',
          center: '#d94814',
          stamen: '#fff6cc',
          bud: '#7bc44c',
          leaf: '#3e8c49',
          leafBright: '#78cc66',
        }
      : {
          ink: '#421730',
          shadowPetal: '#de6293',
          midPetal: '#ff9ec2',
          brightPetal: '#ffe3ef',
          center: '#c72665',
          stamen: '#ffe79e',
          bud: '#ff6699',
          leaf: '#3d8258',
          leafBright: '#75c486',
        };

  // Subtle painted anime twigs connecting the bouquet
  ctx.strokeStyle = palette.ink;
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  for (let t = 0; t < 4; t += 1) {
    const a = (t / 4) * Math.PI * 2 + 0.4;
    ctx.beginPath();
    ctx.moveTo(256, 256);
    ctx.quadraticCurveTo(
      256 + Math.cos(a + 0.3) * 85,
      256 + Math.sin(a + 0.3) * 85,
      256 + Math.cos(a) * 155,
      256 + Math.sin(a) * 155,
    );
    ctx.stroke();
  }

  // Tender anime spring leaves peeking around the outer cluster
  for (let i = 0; i < 11; i += 1) {
    const a = (i / 11) * Math.PI * 2 + rand() * 0.4;
    const dist = 126 + rand() * 68;
    const lx = 256 + Math.cos(a) * dist;
    const ly = 256 + Math.sin(a) * dist;
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(a);
    ctx.fillStyle = i % 2 === 0 ? palette.leaf : palette.leafBright;
    ctx.strokeStyle = palette.ink;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(-24, 0);
    ctx.quadraticCurveTo(0, -14, 28, 0);
    ctx.quadraticCurveTo(0, 14, -24, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  const drawFlower = (fx: number, fy: number, radius: number, rot: number, tier: 0 | 1 | 2) => {
    ctx.save();
    ctx.translate(fx, fy);
    ctx.rotate(rot);

    const fillCol =
      tier === 0 ? palette.shadowPetal : tier === 1 ? palette.midPetal : palette.brightPetal;
    const innerShade = tier === 2 ? palette.midPetal : palette.shadowPetal;

    // 5 crisp anime petals with subtle top notch (especially classic on sakura/dao & mai)
    for (let p = 0; p < 5; p += 1) {
      const pa = (p / 5) * Math.PI * 2;
      ctx.save();
      ctx.rotate(pa);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(
        radius * 0.42,
        -radius * 0.54,
        radius * 1.06,
        -radius * 0.44,
        radius * 1.02,
        -radius * 0.06,
      );
      if (kind === 'dao') {
        // Signature gentle sakura/dao petal cleft
        ctx.lineTo(radius * 0.86, 0);
        ctx.lineTo(radius * 1.02, radius * 0.06);
      } else {
        // Signature rounded lush Vietnamese hoa mai petal
        ctx.quadraticCurveTo(radius * 1.12, 0, radius * 1.02, radius * 0.06);
      }
      ctx.bezierCurveTo(
        radius * 1.06,
        radius * 0.44,
        radius * 0.42,
        radius * 0.54,
        0,
        0,
      );
      ctx.closePath();

      ctx.fillStyle = fillCol;
      ctx.fill();

      // Cel inner shadow wedge near flower heart
      ctx.fillStyle = innerShade;
      ctx.beginPath();
      ctx.ellipse(radius * 0.34, 0, radius * 0.28, radius * 0.16, 0, 0, Math.PI * 2);
      ctx.fill();

      // Crisp anime highlight crescent on top-lit petal rim
      if (tier >= 1) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.34)';
        ctx.beginPath();
        ctx.ellipse(radius * 0.72, -radius * 0.12, radius * 0.18, radius * 0.08, 0.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Crisp anime ink outline
      ctx.strokeStyle = palette.ink;
      ctx.lineWidth = Math.max(2.6, radius * 0.075);
      ctx.stroke();
      ctx.restore();
    }

    // Vivid flower heart + delicate stamens
    ctx.fillStyle = palette.center;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.21, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = palette.center;
    ctx.lineWidth = 2;
    for (let s = 0; s < 7; s += 1) {
      const sa = (s / 7) * Math.PI * 2 + 0.2;
      const sx = Math.cos(sa) * radius * 0.34;
      const sy = Math.sin(sa) * radius * 0.34;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(sx, sy);
      ctx.stroke();

      ctx.fillStyle = palette.stamen;
      ctx.beginPath();
      ctx.arc(sx, sy, Math.max(2.4, radius * 0.065), 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  };

  // Layer 1: Deeper shadow blossoms at back/rim of cluster
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2 + rand() * 0.35;
    const dist = 104 + rand() * 64;
    drawFlower(
      256 + Math.cos(a) * dist,
      256 + Math.sin(a) * dist,
      40 + rand() * 14,
      rand() * Math.PI * 2,
      0,
    );
  }

  // Layer 2: Mid-tone main blossoms filling out the silhouette
  for (let i = 0; i < 9; i += 1) {
    const a = (i / 9) * Math.PI * 2 + 0.2 + rand() * 0.3;
    const dist = 54 + rand() * 78;
    drawFlower(
      256 + Math.cos(a) * dist,
      256 + Math.sin(a) * dist,
      44 + rand() * 16,
      rand() * Math.PI * 2,
      1,
    );
  }

  // Layer 3: Bright cel-lit hero blossoms crowning the center/top
  const heroPts: [number, number, number][] = [
    [256, 246, 56],
    [206, 212, 46],
    [308, 222, 48],
    [248, 304, 45],
    [282, 174, 42],
  ];
  heroPts.forEach(([x, y, r]) => {
    drawFlower(x + (rand() - 0.5) * 14, y + (rand() - 0.5) * 14, r, rand() * Math.PI * 2, 2);
  });

  // Tiny plump flower buds for extra botanical anime charm
  for (let b = 0; b < 7; b += 1) {
    const a = (b / 7) * Math.PI * 2 + 0.5;
    const dist = 152 + rand() * 44;
    const bx = 256 + Math.cos(a) * dist;
    const by = 256 + Math.sin(a) * dist;
    ctx.fillStyle = palette.bud;
    ctx.strokeStyle = palette.ink;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(bx, by, 10 + rand() * 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/** Crisp anime-inked floating hoa mai / hoa đào petal texture */
export function createPetalTexture(kind: 'mai' | 'dao'): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(64, 64);
  ctx.translate(32, 32);
  const g = ctx.createLinearGradient(-22, 0, 22, 0);
  if (kind === 'mai') {
    g.addColorStop(0, '#fff7b8');
    g.addColorStop(1, '#ffbe26');
  } else {
    g.addColorStop(0, '#ffe8f2');
    g.addColorStop(1, '#ff7ca8');
  }
  ctx.fillStyle = g;
  ctx.strokeStyle = kind === 'mai' ? '#5c2c16' : '#571e3a';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-22, 0);
  ctx.bezierCurveTo(-10, -18, 14, -16, 22, -3);
  ctx.quadraticCurveTo(14, 0, 22, 3);
  ctx.bezierCurveTo(14, 16, -10, 18, -22, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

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

/** High-DPI anime cel-styled texture for an interactive 3D Tanzaku wish slip */
export function createWishCardTexture(wish: Wish): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(256, 384);
  const palette = CARD_PALETTES[wish.cardColor] || CARD_PALETTES.vermilion;

  const grad = ctx.createLinearGradient(0, 0, 40, 384);
  grad.addColorStop(0, palette.bg);
  grad.addColorStop(1, palette.bgEnd);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 384);

  // Subtle diagonal anime cel sheen band
  ctx.fillStyle = 'rgba(255, 248, 226, 0.09)';
  ctx.beginPath();
  ctx.moveTo(0, 68);
  ctx.lineTo(256, 18);
  ctx.lineTo(256, 74);
  ctx.lineTo(0, 124);
  ctx.closePath();
  ctx.fill();

  // Crisp anime ink outer contour
  ctx.strokeStyle = '#180f24';
  ctx.lineWidth = 7;
  ctx.strokeRect(4, 4, 248, 376);

  // Bright gold foil inner frame
  ctx.strokeStyle = palette.border;
  ctx.lineWidth = 4;
  ctx.strokeRect(13, 13, 230, 358);
  ctx.strokeStyle = `${palette.border}77`;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(21, 21, 214, 342);

  // Top hanging hole
  ctx.fillStyle = '#140f24';
  ctx.beginPath();
  ctx.arc(128, 36, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = palette.border;
  ctx.lineWidth = 2.5;
  ctx.stroke();

  if (wish.pinned) {
    ctx.fillStyle = '#ffe599';
    ctx.font = '700 24px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('✦', 228, 46);
  }

  // Emoji centerpiece
  ctx.textAlign = 'center';
  ctx.font = '66px sans-serif';
  ctx.fillText(wish.emoji || '🎋', 128, 122);

  // Hairline divider
  ctx.strokeStyle = `${palette.border}99`;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(64, 148);
  ctx.lineTo(192, 148);
  ctx.stroke();

  // Message snippet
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

/** High-DPI anime cel-styled texture for an interactive 3D Kongming sky lantern */
export function createSkyLanternTexture(wish: Wish): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(512, 256);
  const palette = CARD_PALETTES[wish.cardColor] || CARD_PALETTES.gold;

  // Warm anime lantern gradient (brightest near candle at bottom)
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, palette.bgEnd);
  g.addColorStop(0.42, palette.bg);
  g.addColorStop(0.8, '#ffc359');
  g.addColorStop(1, '#fff8d4');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 256);

  // Repeat wish emblem & author on 2 opposite faces around the cylinder
  [128, 384].forEach((cx) => {
    ctx.strokeStyle = 'rgba(255, 240, 190, 0.55)';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(cx - 98, 22, 196, 206);

    ctx.textAlign = 'center';
    ctx.font = '56px sans-serif';
    ctx.fillText(wish.emoji || '🏮', cx, 108);

    ctx.fillStyle = '#fffdf2';
    ctx.font = '600 22px "Be Vietnam Pro", sans-serif';
    const shortAuthor =
      wish.authorName.length > 14 ? `${wish.authorName.slice(0, 13)}…` : wish.authorName;
    ctx.fillText(shortAuthor, cx, 168);
  });

  // Crisp anime ink bamboo frame ribs
  ctx.fillStyle = 'rgba(32, 14, 24, 0.55)';
  [0, 128, 256, 384].forEach((x) => {
    ctx.fillRect(x, 0, 4, 256);
  });

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/** Anime cel-painted Hội An plastered house wall texture with timber wainscoting & patina */
export function createHouseWallTexture(variant: 'ochre' | 'ivory' | 'terracotta' = 'ochre'): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(256, 256);

  const palettes = {
    ochre: { top: '#f0c46c', mid: '#d89f44', base: '#5f463d', trim: '#592e24', frieze: '#b8382c' },
    ivory: { top: '#f4ead2', mid: '#ded1b4', base: '#59515d', trim: '#4b2f2d', frieze: '#a8332b' },
    terracotta: { top: '#de8e67', mid: '#be6c4a', base: '#513438', trim: '#3f2024', frieze: '#c98e32' },
  };
  const p = palettes[variant];

  ctx.fillStyle = p.top;
  ctx.fillRect(0, 0, 256, 256);

  // Decorative carved Hội An frieze band beneath eaves
  ctx.fillStyle = p.frieze;
  ctx.fillRect(14, 6, 228, 12);
  ctx.fillStyle = '#ffe08a';
  for (let fx = 22; fx < 236; fx += 18) {
    ctx.fillRect(fx, 10, 8, 4);
  }
  ctx.fillStyle = '#1a1126';
  ctx.fillRect(14, 18, 228, 3);

  // Hard cel horizontal weather band on lower wall
  ctx.fillStyle = p.mid;
  ctx.fillRect(0, 152, 256, 66);

  // Carved stone plinth with block mortar joints
  ctx.fillStyle = p.base;
  ctx.fillRect(0, 218, 256, 38);
  ctx.fillStyle = '#1b142c';
  ctx.fillRect(0, 216, 256, 4);
  for (let bx = 32; bx < 256; bx += 44) {
    ctx.fillRect(bx, 220, 3, 36);
  }
  ctx.fillStyle = 'rgba(255, 240, 210, 0.14)';
  ctx.fillRect(0, 221, 256, 3);

  // Hand-painted anime plaster warmth & soft aged moss flecks near eaves
  for (let i = 0; i < 22; i += 1) {
    const x = (i * 53) % 236 + 10;
    const y = 24 + ((i * 37) % 184);
    ctx.fillStyle = i % 3 === 0 ? 'rgba(255, 248, 224, 0.16)' : i % 3 === 1 ? 'rgba(42, 24, 34, 0.11)' : 'rgba(62, 108, 76, 0.12)';
    ctx.fillRect(x, y, 20 + (i % 4) * 8, 4);
  }

  // Vertical wooden corner pilaster trim with cel highlight
  ctx.fillStyle = p.trim;
  ctx.fillRect(0, 0, 13, 256);
  ctx.fillRect(243, 0, 13, 256);
  ctx.fillStyle = 'rgba(255, 214, 156, 0.18)';
  ctx.fillRect(3, 0, 3, 256);
  ctx.fillRect(246, 0, 3, 256);
  ctx.fillStyle = '#1a1126';
  ctx.fillRect(13, 0, 3, 256);
  ctx.fillRect(240, 0, 3, 256);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Anime cel-painted Vietnamese ngói âm dương (terracotta curved roof tiles) */
export function createRoofTileTexture(): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(256, 256);

  ctx.fillStyle = '#6e2c33';
  ctx.fillRect(0, 0, 256, 256);

  const rows = 8;
  const cols = 8;
  const rowH = 256 / rows;
  const colW = 256 / cols;

  for (let r = 0; r < rows; r += 1) {
    const y = r * rowH;
    for (let col = 0; col < cols; col += 1) {
      const x = col * colW;
      ctx.fillStyle = (r + col) % 2 === 0 ? '#a13f3d' : '#853236';
      ctx.beginPath();
      ctx.roundRect(x + 2, y + 2, colW - 4, rowH - 3, [0, 0, 10, 10]);
      ctx.fill();

      // Moonlit rim highlight along left edge of each curved tile
      ctx.fillStyle = 'rgba(255, 224, 192, 0.28)';
      ctx.fillRect(x + 4, y + 3, 4, rowH - 10);

      // Deep anime ink ridge shadow
      ctx.strokeStyle = '#241124';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(x + 2, y + 2, colW - 4, rowH - 3, [0, 0, 10, 10]);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Cozy warm-lit wooden Vietnamese lattice window texture (practical anime light) */
export function createHouseWindowTexture(): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(128, 160);

  const g = ctx.createLinearGradient(0, 0, 0, 160);
  g.addColorStop(0, '#ffe08a');
  g.addColorStop(0.55, '#ffad44');
  g.addColorStop(1, '#e6782e');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 160);

  ctx.fillStyle = 'rgba(255, 250, 220, 0.48)';
  ctx.fillRect(16, 16, 40, 56);

  ctx.fillStyle = '#3b1e1f';
  ctx.fillRect(0, 0, 128, 12);
  ctx.fillRect(0, 148, 128, 12);
  ctx.fillRect(0, 0, 12, 160);
  ctx.fillRect(116, 0, 12, 160);
  ctx.fillRect(60, 0, 8, 160);
  ctx.fillRect(0, 74, 128, 8);

  ctx.fillStyle = '#4f2828';
  [34, 90].forEach((vx) => ctx.fillRect(vx, 12, 4, 136));
  [42, 112].forEach((hy) => ctx.fillRect(12, hy, 104, 4));

  ctx.strokeStyle = '#180d1e';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, 124, 156);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Traditional Vietnamese carved lacquer signboard texture */
export function createShopSignTexture(title: string, subtitle = 'XUÂN SSC'): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(384, 128);

  ctx.fillStyle = '#42161d';
  ctx.fillRect(0, 0, 384, 128);

  ctx.strokeStyle = '#180b1c';
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, 376, 120);

  ctx.strokeStyle = '#ffd573';
  ctx.lineWidth = 4;
  ctx.strokeRect(12, 12, 360, 104);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fff2c2';
  ctx.font = '700 40px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(title, 192, 54);

  ctx.fillStyle = '#f5bd5c';
  ctx.font = '600 18px "Be Vietnam Pro", sans-serif';
  ctx.fillText(subtitle, 192, 92);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Warm anime aged timber plank texture (wooden bridge deck, verandas, boats) */
export function createWoodPlankTexture(): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(256, 256);

  ctx.fillStyle = '#5e3528';
  ctx.fillRect(0, 0, 256, 256);

  const planks = 6;
  const ph = 256 / planks;
  for (let i = 0; i < planks; i += 1) {
    const y = i * ph;
    ctx.fillStyle = i % 2 === 0 ? '#6e3f2f' : '#593125';
    ctx.fillRect(0, y + 2, 256, ph - 4);
    ctx.fillStyle = 'rgba(255, 214, 168, 0.12)';
    ctx.fillRect(0, y + 4, 256, 4);
    ctx.fillStyle = '#21111d';
    ctx.fillRect(0, y, 256, 3);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 4);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Hand-painted Studio Ghibli / Makoto Shinkai anime cel foliage cluster textures
 * (Replaces primitive low-poly cones with lush layered botanical ink-outlined cards!).
 */
export function createAnimeFoliageTexture(kind: 'banyan' | 'bamboo' | 'willow'): THREE.CanvasTexture {
  const size = 512;
  const [c, ctx] = createCanvas(size, size);
  let seed = kind === 'banyan' ? 131 : kind === 'bamboo' ? 277 : 419;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  if (kind === 'banyan') {
    // 3 cel-shaded depth layers of billowing ancient tree leaf clouds
    const layers: { color: string; stroke: string; count: number; yOff: number; rBase: number }[] = [
      { color: '#163544', stroke: '#0e192b', count: 18, yOff: 34, rBase: 54 },
      { color: '#215c58', stroke: '#122732', count: 20, yOff: 4, rBase: 48 },
      { color: '#3b8c6e', stroke: '#17383a', count: 14, yOff: -32, rBase: 40 },
      { color: '#78cf95', stroke: 'rgba(20, 48, 46, 0.7)', count: 9, yOff: -60, rBase: 28 },
    ];
    layers.forEach((layer) => {
      for (let i = 0; i < layer.count; i += 1) {
        const a = (i / layer.count) * Math.PI * 2 + rand() * 0.45;
        const dist = 28 + rand() * 128;
        const x = 256 + Math.cos(a) * dist;
        const y = 256 + Math.sin(a) * dist * 0.8 + layer.yOff;
        const r = layer.rBase * (0.72 + rand() * 0.55);
        ctx.fillStyle = layer.color;
        ctx.strokeStyle = layer.stroke;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    });
  } else if (kind === 'bamboo') {
    // Sweeping botanical Vietnamese bamboo leaf sprays in 3 cel greens
    const tones = ['#1a4a3f', '#2d7d57', '#58b874', '#9be894'];
    for (let i = 0; i < 42; i += 1) {
      const tier = Math.min(3, Math.floor((i / 42) * 4));
      const cx = 110 + rand() * 292;
      const cy = 110 + rand() * 292;
      const ang = (rand() - 0.5) * 2.2 + Math.PI * 0.15;
      const len = 72 + rand() * 76;
      const wid = 14 + rand() * 10;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(ang);
      ctx.fillStyle = tones[tier];
      ctx.strokeStyle = '#112622';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-len * 0.45, 0);
      ctx.quadraticCurveTo(0, -wid, len * 0.55, 0);
      ctx.quadraticCurveTo(0, wid, -len * 0.45, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  } else {
    // Cascading weeping willow curtains trailing vertically with moonlit jade leaves
    const strands = 9;
    for (let s = 0; s < strands; s += 1) {
      const sx = 64 + (s / (strands - 1)) * 384 + (rand() - 0.5) * 18;
      const topY = 18 + rand() * 34;
      const botY = 390 + rand() * 104;
      ctx.strokeStyle = '#1d4d42';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(sx, topY);
      ctx.quadraticCurveTo(sx + (rand() - 0.5) * 26, (topY + botY) * 0.5, sx + (rand() - 0.5) * 16, botY);
      ctx.stroke();

      for (let y = topY + 18; y < botY - 12; y += 26) {
        const side = Math.floor(y / 26) % 2 === 0 ? 1 : -1;
        ctx.save();
        ctx.translate(sx, y);
        ctx.rotate(side * 0.48);
        ctx.fillStyle = y < 180 ? '#5ec288' : y < 320 ? '#378f67' : '#20594c';
        ctx.strokeStyle = '#112824';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(side * 12, 16, 0, 38);
        ctx.quadraticCurveTo(-side * 8, 16, 0, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/** Crisp crimson & gold vertical Tet couplet scrolls flanking Hội An house doorways */
export function createDoorCoupletTexture(side: 'left' | 'right'): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(64, 256);
  ctx.fillStyle = '#bd2622';
  ctx.fillRect(0, 0, 64, 256);
  ctx.strokeStyle = '#ffd573';
  ctx.lineWidth = 4;
  ctx.strokeRect(5, 5, 54, 246);

  const words = side === 'left' ? ['TÂN', 'NIÊN', 'VẠN', 'PHÚC'] : ['XUÂN', 'NHẬT', 'BÌNH', 'AN'];
  ctx.fillStyle = '#fff0b0';
  ctx.font = '700 20px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  words.forEach((w, idx) => {
    ctx.fillText(w, 32, 46 + idx * 54);
  });

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Warm Hanoi Old Quarter street texture with block-tiled sidewalks, lantern sheen & scattered Tet confetti/petals */
export function createStreetBoulevardTexture(): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(256, 256);
  // Warm twilight-taupe lantern-lit Hanoi asphalt/stone carriageway
  const roadGrad = ctx.createLinearGradient(0, 0, 256, 0);
  roadGrad.addColorStop(0, '#6a5b70');
  roadGrad.addColorStop(0.22, '#7d6874');
  roadGrad.addColorStop(0.5, '#92797e');
  roadGrad.addColorStop(0.78, '#7d6874');
  roadGrad.addColorStop(1, '#6a5b70');
  ctx.fillStyle = roadGrad;
  ctx.fillRect(0, 0, 256, 256);

  // Subtle weathered stone pavement texture across road center
  for (let i = 0; i < 65; i += 1) {
    const px = 34 + ((i * 53) % 188);
    const py = (i * 41) % 256;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 224, 174, 0.08)' : 'rgba(32, 22, 48, 0.1)';
    ctx.fillRect(px, py, 14 + (i % 12), 4 + (i % 5));
  }

  // Crisp light-sandstone tiled sidewalks (vỉa hè lát gạch block) along both street edges
  ctx.fillStyle = '#c4b4c6';
  ctx.fillRect(0, 0, 30, 256);
  ctx.fillRect(226, 0, 30, 256);
  ctx.fillStyle = '#e4d6e0';
  ctx.fillRect(22, 0, 7, 256);
  ctx.fillRect(227, 0, 7, 256);
  ctx.fillStyle = '#241a38';
  ctx.fillRect(29, 0, 3, 256);
  ctx.fillRect(224, 0, 3, 256);
  for (let y = 0; y < 256; y += 32) {
    ctx.fillRect(0, y, 30, 2);
    ctx.fillRect(226, y, 30, 2);
    ctx.fillStyle = 'rgba(255, 236, 198, 0.22)';
    ctx.fillRect(4, y + 4, 16, 10);
    ctx.fillRect(236, y + 4, 16, 10);
    ctx.fillStyle = '#241a38';
  }

  // Scattered festive Tet red/gold/pink flower petals & firecracker confetti along the street!
  const confettiColors = ['#ffd95c', '#f24b42', '#ff8fb8', '#ffe89e', '#6cd8b4'];
  for (let i = 0; i < 42; i += 1) {
    const cx = 36 + ((i * 37 + 19) % 184);
    const cy = (i * 29 + 11) % 256;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((i * 0.7) % Math.PI);
    ctx.fillStyle = confettiColors[i % confettiColors.length];
    ctx.globalAlpha = 0.75;
    ctx.fillRect(-3.5, -1.8, 7, 3.6);
    ctx.restore();
  }
  ctx.globalAlpha = 1;

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** All 36 classic Hanoi Old Quarter Guild Streets (36 Phố Phường Hà Nội) */
export const THIRTY_SIX_STREETS: readonly string[] = [
  'HÀNG MÃ',
  'HÀNG ĐÀO',
  'HÀNG BẠC',
  'HÀNG NGANG',
  'HÀNG LƯỢC',
  'HÀNG BUỒM',
  'HÀNG TRỐNG',
  'HÀNG GAI',
  'HÀNG BÔNG',
  'HÀNG ĐƯỜNG',
  'HÀNG TRE',
  'HÀNG QUẠT',
  'HÀNG CHIẾU',
  'HÀNG KHAY',
  'HÀNG ĐIẾU',
  'HÀNG VẢI',
  'HÀNG CÂN',
  'HÀNG GIẦY',
  'HÀNG MẮM',
  'HÀNG MUỐI',
  'HÀNG NÓN',
  'HÀNG THIẾC',
  'HÀNG BỒ',
  'HÀNG ĐỒNG',
  'HÀNG HÒM',
  'HÀNG LỌNG',
  'HÀNG PHÈN',
  'HÀNG BÈ',
  'HÀNG GÀ',
  'HÀNG CÁ',
  'HÀNG DẦU',
  'HÀNG CHAI',
  'HÀNG ĐẬU',
  'HÀNG THAN',
  'HÀNG MÀNH',
  'THUỐC BẮC',
] as const;

/**
 * Single 6×6 Texture Atlas holding ALL 36 iconic Hanoi cobalt-blue enamel street plaques
 * so all 36 street signs share 1 texture & merge into 1 single WebGL draw call!
 */
export function create36PhoPhuongAtlasTexture(): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(1024, 1024);
  const cellW = 1024 / 6;
  const cellH = 1024 / 6;

  for (let i = 0; i < 36; i += 1) {
    const col = i % 6;
    const row = Math.floor(i / 6);
    const x = col * cellW;
    const y = row * cellH;
    const name = THIRTY_SIX_STREETS[i];

    // Iconic Hanoi Old Quarter cobalt-blue enamel sign plate
    ctx.fillStyle = '#18428c';
    ctx.fillRect(x, y, cellW, cellH);

    // Crisp white enamel outer border + inner trim
    ctx.strokeStyle = '#f8f5ec';
    ctx.lineWidth = 6;
    ctx.strokeRect(x + 8, y + 18, cellW - 16, cellH - 36);

    ctx.strokeStyle = 'rgba(255, 224, 148, 0.55)';
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 14, y + 24, cellW - 28, cellH - 48);

    // Header "PHỐ" + bold street guild name
    ctx.fillStyle = '#ffe59c';
    ctx.font = 'bold 18px "Be Vietnam Pro", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('PHỐ CỔ HÀ NỘI', x + cellW * 0.5, y + cellH * 0.34);

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 26px "Be Vietnam Pro", sans-serif';
    ctx.fillText(name, x + cellW * 0.5, y + cellH * 0.62, cellW - 34);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/** Crisp Vietnamese Red Flag with 5-point Golden Star (Cờ Đỏ Sao Vàng) for 2nd-floor balconies */
export function createVietnamFlagTexture(): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(256, 176);
  // Rich crimson flag cloth with subtle silk wave shading
  const grad = ctx.createLinearGradient(0, 0, 256, 176);
  grad.addColorStop(0, '#e32620');
  grad.addColorStop(0.45, '#c91c18');
  grad.addColorStop(0.72, '#e62d26');
  grad.addColorStop(1, '#b51814');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 176);

  // Subtle fabric fold shadows
  ctx.fillStyle = 'rgba(28, 8, 12, 0.16)';
  ctx.fillRect(62, 0, 22, 176);
  ctx.fillRect(166, 0, 20, 176);

  // Centered 5-pointed golden star
  const cx = 128;
  const cy = 88;
  const outerR = 46;
  const innerR = 18.5;
  ctx.beginPath();
  for (let i = 0; i < 10; i += 1) {
    const r = i % 2 === 0 ? outerR : innerR;
    const ang = -Math.PI / 2 + (i * Math.PI) / 5;
    const px = cx + Math.cos(ang) * r;
    const py = cy + Math.sin(ang) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = '#ffe033';
  ctx.fill();
  ctx.strokeStyle = '#c48a10';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Crisp anime edge outline
  ctx.strokeStyle = '#241218';
  ctx.lineWidth = 5;
  ctx.strokeRect(2.5, 2.5, 251, 171);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Colorful Hanoi Old Quarter cloth shopfront awning with subtle stripes & scalloped valance */
export function createShopAwningTexture(
  variant: 'crimson' | 'teal' | 'ochre' = 'crimson',
): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(256, 128);
  const palettes = {
    crimson: { a: '#b83c2e', b: '#942b21', trim: '#ffd67a' },
    teal: { a: '#2b6e68', b: '#1e524e', trim: '#e6d8b5' },
    ochre: { a: '#c4832c', b: '#9c631c', trim: '#fff0c4' },
  };
  const pal = palettes[variant];

  const stripes = 8;
  const sw = 256 / stripes;
  for (let i = 0; i < stripes; i += 1) {
    ctx.fillStyle = i % 2 === 0 ? pal.a : pal.b;
    ctx.fillRect(i * sw, 0, sw, 114);
  }

  // Warm lantern under-glow gradient near lower awning lip
  const glow = ctx.createLinearGradient(0, 56, 0, 114);
  glow.addColorStop(0, 'rgba(255, 214, 130, 0)');
  glow.addColorStop(1, 'rgba(255, 214, 130, 0.28)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 56, 256, 58);

  // Scalloped lower trim band
  ctx.fillStyle = pal.trim;
  ctx.fillRect(0, 112, 256, 16);
  ctx.strokeStyle = '#1b1428';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 112);
  ctx.lineTo(256, 112);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Festive red horizontal doorway banner ("CHÚC MỪNG NĂM MỚI") straight from reference streetscape */
export function createTetBannerTexture(): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(512, 112);
  const grad = ctx.createLinearGradient(0, 0, 512, 0);
  grad.addColorStop(0, '#9e1919');
  grad.addColorStop(0.5, '#d92b24');
  grad.addColorStop(1, '#9e1919');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 112);

  // Double gold ceremonial border
  ctx.strokeStyle = '#ffd970';
  ctx.lineWidth = 5;
  ctx.strokeRect(8, 8, 496, 96);
  ctx.lineWidth = 2;
  ctx.strokeRect(16, 16, 480, 80);

  ctx.fillStyle = '#fff1b8';
  ctx.font = '900 38px "Be Vietnam Pro", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('CHÚC MỪNG NĂM MỚI', 256, 58);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Iconic Hanoi Old Quarter forest-green wooden louvered shutters (cửa chớp xanh lá) */
export function createGreenShutterTexture(): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(128, 256);
  ctx.fillStyle = '#2d5c46';
  ctx.fillRect(0, 0, 128, 256);

  // Outer wooden frame
  ctx.strokeStyle = '#183328';
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, 118, 246);

  // Horizontal louvered slats
  for (let y = 18; y < 238; y += 14) {
    ctx.fillStyle = '#3f7a5d';
    ctx.fillRect(14, y, 100, 7);
    ctx.fillStyle = '#1a382b';
    ctx.fillRect(14, y + 7, 100, 3);
  }

  // Center horizontal rail
  ctx.fillStyle = '#244d3a';
  ctx.fillRect(10, 120, 108, 16);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}


