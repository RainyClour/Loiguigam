import { GIFEncoder, quantize, applyPalette } from 'gifenc';
import {
  CARD_PALETTES,
  SSC_SPRING_FORTUNES,
  WISH_CATEGORIES,
  type Wish,
} from './types';

export type SpringFortune = (typeof SSC_SPRING_FORTUNES)[number];

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length >= maxLines - 1) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines;
}

function drawWishFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  wish: Wish,
  phase: number, // 0..1 seamless loop phase
): void {
  const scale = w / 960;
  const palette = CARD_PALETTES[wish.cardColor] || CARD_PALETTES.vermilion;
  const category = WISH_CATEGORIES[wish.category] || WISH_CATEGORIES.ssc;

  ctx.save();
  ctx.scale(scale, scale);

  const W = 960;
  const H = 1280;

  // Deep nocturnal lacquer surface
  const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
  bgGrad.addColorStop(0, '#0b0e17');
  bgGrad.addColorStop(0.55, '#171117');
  bgGrad.addColorStop(1, '#231314');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  // Twinkling gold dust (seamless phase loop)
  const tau = Math.PI * 2;
  for (let i = 0; i < 48; i += 1) {
    const x = (Math.sin(i * 91.7) * 0.5 + 0.5) * W;
    const y = (Math.cos(i * 47.3) * 0.5 + 0.5) * H;
    const r = 1.2 + (i % 3) * 0.9;
    const twinkle = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(phase * tau + i * 1.3));
    ctx.fillStyle = `rgba(244, 203, 120, ${0.12 + twinkle * 0.34})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, tau);
    ctx.fill();
  }

  // Gently rising background mini lanterns (seamless wrap)
  for (let i = 0; i < 6; i += 1) {
    const laneX = i % 2 === 0 ? 48 + (i * 19) % 46 : W - 48 - ((i * 23) % 46);
    const baseY = ((i / 6 - phase + 1) % 1) * (H + 120) - 60;
    const sway = Math.sin(phase * tau + i * 1.7) * 10;
    const lx = laneX + sway;

    ctx.fillStyle = 'rgba(232, 92, 62, 0.28)';
    ctx.beginPath();
    ctx.arc(lx, baseY, 26, 0, tau);
    ctx.fill();

    ctx.fillStyle = '#cf382b';
    ctx.beginPath();
    ctx.ellipse(lx, baseY, 10, 14, 0, 0, tau);
    ctx.fill();

    ctx.fillStyle = '#ffe599';
    ctx.beginPath();
    ctx.arc(lx, baseY + 1, 4.5, 0, tau);
    ctx.fill();
  }

  // Central ceremonial wishing slip
  const cardX = 110;
  const cardY = 120;
  const cardW = W - 220;
  const cardH = H - 240;

  const cardGrad = ctx.createLinearGradient(cardX, cardY, cardX + cardW, cardY + cardH);
  cardGrad.addColorStop(0, palette.bg);
  cardGrad.addColorStop(1, palette.bgEnd);

  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
  ctx.shadowBlur = 32;
  ctx.fillStyle = cardGrad;
  ctx.beginPath();
  ctx.roundRect(cardX, cardY, cardW, cardH, 24);
  ctx.fill();
  ctx.restore();

  // Subtle gold sheen sweep across card on animated frames
  if (phase > 0) {
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(cardX, cardY, cardW, cardH, 24);
    ctx.clip();
    const sweepX = cardX - 240 + phase * (cardW + 480);
    const sheen = ctx.createLinearGradient(sweepX - 110, cardY, sweepX + 110, cardY + cardH * 0.45);
    sheen.addColorStop(0, 'rgba(255, 242, 206, 0)');
    sheen.addColorStop(0.5, 'rgba(255, 242, 206, 0.09)');
    sheen.addColorStop(1, 'rgba(255, 242, 206, 0)');
    ctx.fillStyle = sheen;
    ctx.fillRect(cardX, cardY, cardW, cardH);
    ctx.restore();
  }

  // Nested double gold border
  ctx.strokeStyle = palette.border;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(cardX + 18, cardY + 18, cardW - 36, cardH - 36, 16);
  ctx.stroke();

  ctx.strokeStyle = `${palette.border}66`;
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.roundRect(cardX + 30, cardY + 30, cardW - 60, cardH - 60, 10);
  ctx.stroke();

  // Hanging hole
  ctx.fillStyle = '#0b0e17';
  ctx.beginPath();
  ctx.arc(W / 2, cardY + 62, 11, 0, tau);
  ctx.fill();
  ctx.strokeStyle = palette.border;
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // Header & category (clean sentence case)
  ctx.fillStyle = palette.subtext;
  ctx.font = '600 22px "Be Vietnam Pro", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Cây Nêu Ước Nguyện SSC', W / 2, cardY + 132);

  ctx.font = '500 19px "Be Vietnam Pro", sans-serif';
  ctx.fillText(category.label, W / 2, cardY + 170);

  // Emoji centerpiece with gentle float
  const emojiBob = Math.sin(phase * tau) * 5;
  ctx.font = '82px sans-serif';
  ctx.fillText(wish.emoji || '🎋', W / 2, cardY + 292 + emojiBob);

  // Hairline divider
  ctx.strokeStyle = palette.border;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 110, cardY + 344);
  ctx.lineTo(W / 2 + 110, cardY + 344);
  ctx.stroke();

  // Wish message
  ctx.fillStyle = palette.text;
  ctx.font = '500 36px "Mali", "Be Vietnam Pro", serif';
  const lines = wrapLines(ctx, wish.message, cardW - 140, 9);
  const lineHeight = 56;
  const startY = cardY + 422;
  lines.forEach((line, idx) => {
    ctx.fillText(line, W / 2, startY + idx * lineHeight);
  });

  // Author signature & date
  ctx.fillStyle = palette.subtext;
  ctx.font = '600 28px "Cormorant Garamond", serif';
  ctx.fillText(wish.authorName, W / 2, cardY + cardH - 134);

  const dateText = new Date(wish.createdAtMs || Date.now()).toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
  ctx.font = '400 18px "Be Vietnam Pro", sans-serif';
  ctx.fillText(`Kỉ niệm đồng hành cùng SSC · ${dateText}`, W / 2, cardY + cardH - 86);

  // Falling apricot & peach blossom petals (foreground accents around edges)
  for (let i = 0; i < 10; i += 1) {
    const px = ((i * 113 + phase * 140) % (W + 40)) - 20;
    const py = ((i * 137 + phase * (H + 80)) % (H + 80)) - 40;
    // Keep center text clean by softly fading petals over card interior
    const insideCard =
      px > cardX + 40 && px < cardX + cardW - 40 && py > cardY + 200 && py < cardY + cardH - 120;
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(phase * tau + i);
    ctx.fillStyle = i % 2 === 0 ? '#ffd86b' : '#ffb3c6';
    ctx.globalAlpha = insideCard ? 0.16 : 0.72;
    ctx.beginPath();
    ctx.ellipse(0, 0, 8, 4.5, 0, 0, tau);
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();
}

function drawFortuneFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  fortune: SpringFortune,
  phase: number,
): void {
  const scale = w / 960;
  const tau = Math.PI * 2;
  ctx.save();
  ctx.scale(scale, scale);

  const W = 960;
  const H = 1280;

  const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
  bgGrad.addColorStop(0, '#0b0e17');
  bgGrad.addColorStop(0.55, '#191116');
  bgGrad.addColorStop(1, '#261414');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  for (let i = 0; i < 42; i += 1) {
    const x = (Math.sin(i * 81.3) * 0.5 + 0.5) * W;
    const y = (Math.cos(i * 53.7) * 0.5 + 0.5) * H;
    const twinkle = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(phase * tau + i * 1.1));
    ctx.fillStyle = `rgba(244, 203, 120, ${0.12 + twinkle * 0.34})`;
    ctx.beginPath();
    ctx.arc(x, y, 1.3 + (i % 3) * 0.8, 0, tau);
    ctx.fill();
  }

  const cardX = 110;
  const cardY = 120;
  const cardW = W - 220;
  const cardH = H - 240;

  const cardGrad = ctx.createLinearGradient(cardX, cardY, cardX + cardW, cardY + cardH);
  cardGrad.addColorStop(0, '#9e211b');
  cardGrad.addColorStop(1, '#661210');

  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
  ctx.shadowBlur = 30;
  ctx.fillStyle = cardGrad;
  ctx.beginPath();
  ctx.roundRect(cardX, cardY, cardW, cardH, 24);
  ctx.fill();
  ctx.restore();

  // Gentle sheen
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(cardX, cardY, cardW, cardH, 24);
  ctx.clip();
  const sweepX = cardX - 220 + phase * (cardW + 440);
  const sheen = ctx.createLinearGradient(sweepX - 100, cardY, sweepX + 100, cardY + cardH * 0.4);
  sheen.addColorStop(0, 'rgba(255, 242, 206, 0)');
  sheen.addColorStop(0.5, 'rgba(255, 242, 206, 0.1)');
  sheen.addColorStop(1, 'rgba(255, 242, 206, 0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(cardX, cardY, cardW, cardH);
  ctx.restore();

  // Nested gold borders
  ctx.strokeStyle = '#e8c170';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(cardX + 18, cardY + 18, cardW - 36, cardH - 36, 16);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(232, 193, 112, 0.45)';
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.roundRect(cardX + 30, cardY + 30, cardW - 60, cardH - 60, 10);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#f3d497';
  ctx.font = '600 22px "Be Vietnam Pro", sans-serif';
  ctx.fillText('Quẻ đầu xuân SSC', W / 2, cardY + 118);

  ctx.font = '600 24px "Be Vietnam Pro", sans-serif';
  ctx.fillText(`${fortune.code} / ${SSC_SPRING_FORTUNES.length}`, W / 2, cardY + 168);

  ctx.fillStyle = '#fff7e8';
  ctx.font = '600 52px "Cormorant Garamond", serif';
  const titleLines = wrapLines(ctx, fortune.title, cardW - 120, 2);
  titleLines.forEach((line, idx) => {
    ctx.fillText(line, W / 2, cardY + 265 + idx * 60);
  });

  // Hairline divider
  ctx.strokeStyle = 'rgba(232, 193, 112, 0.55)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 110, cardY + 365);
  ctx.lineTo(W / 2 + 110, cardY + 365);
  ctx.stroke();

  // Verse
  ctx.fillStyle = '#ffe9be';
  ctx.font = '500 34px "Mali", "Be Vietnam Pro", serif';
  const verseLines = wrapLines(ctx, fortune.verse, cardW - 140, 5);
  verseLines.forEach((line, idx) => {
    ctx.fillText(line, W / 2, cardY + 448 + idx * 54);
  });

  // Meaning
  ctx.fillStyle = '#f7e5c8';
  ctx.font = '400 24px "Be Vietnam Pro", sans-serif';
  const meaningLines = wrapLines(ctx, fortune.meaning, cardW - 150, 6);
  meaningLines.forEach((line, idx) => {
    ctx.fillText(line, W / 2, cardY + 725 + idx * 38);
  });

  ctx.fillStyle = 'rgba(243, 212, 151, 0.85)';
  ctx.font = '500 18px "Be Vietnam Pro", sans-serif';
  ctx.fillText('Cây Nêu Ước Nguyện · Self Study Community', W / 2, cardY + cardH - 76);

  // Petals around frame
  for (let i = 0; i < 8; i += 1) {
    const px = ((i * 129 + phase * 110) % (W + 40)) - 20;
    const py = ((i * 161 + phase * (H + 80)) % (H + 80)) - 40;
    const insideCard =
      px > cardX + 36 && px < cardX + cardW - 36 && py > cardY + 120 && py < cardY + cardH - 100;
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(phase * tau + i);
    ctx.fillStyle = i % 2 === 0 ? '#ffd86b' : '#ffb3c6';
    ctx.globalAlpha = insideCard ? 0.14 : 0.72;
    ctx.beginPath();
    ctx.ellipse(0, 0, 8, 4.5, 0, 0, tau);
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();
}

function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.download = filename;
  link.href = url;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export function downloadWishKeepsake(wish: Wish): void {
  const canvas = document.createElement('canvas');
  canvas.width = 960;
  canvas.height = 1280;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  drawWishFrame(ctx, canvas.width, wish, 0);

  const link = document.createElement('a');
  link.download = `cay-neu-uoc-nguyen-ssc-${wish.id.slice(0, 8)}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

async function encodeLoopingGif(
  width: number,
  height: number,
  frameCount: number,
  delayMs: number,
  renderFrame: (ctx: CanvasRenderingContext2D, phase: number) => void,
  filename: string,
): Promise<void> {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return;

  // Yield one paint so loading states update smoothly before encoding
  await new Promise((resolve) => window.requestAnimationFrame(resolve));

  const gif = GIFEncoder();
  let sharedPalette: number[][] | null = null;

  for (let i = 0; i < frameCount; i += 1) {
    const phase = i / frameCount;
    renderFrame(ctx, phase);
    const { data } = ctx.getImageData(0, 0, width, height);
    if (!sharedPalette) {
      sharedPalette = quantize(data, 128);
    }
    const index = applyPalette(data, sharedPalette);
    gif.writeFrame(index, width, height, {
      palette: i === 0 ? sharedPalette : undefined,
      delay: delayMs,
      repeat: 0,
    });
  }

  gif.finish();
  const bytes = gif.bytes();
  const buffer = new Uint8Array(bytes.byteLength);
  buffer.set(bytes);
  const blob = new Blob([buffer], { type: 'image/gif' });
  triggerBlobDownload(blob, filename);
}

export async function downloadWishAnimatedGif(wish: Wish): Promise<void> {
  await encodeLoopingGif(
    480,
    640,
    22,
    90,
    (ctx, phase) => drawWishFrame(ctx, 480, wish, phase),
    `cay-neu-uoc-nguyen-ssc-${wish.id.slice(0, 8)}.gif`,
  );
}

export async function downloadFortuneAnimatedGif(fortune: SpringFortune): Promise<void> {
  const slug = fortune.code.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  await encodeLoopingGif(
    480,
    640,
    22,
    90,
    (ctx, phase) => drawFortuneFrame(ctx, 480, fortune, phase),
    `que-dau-xuan-ssc-${slug}.gif`,
  );
}
