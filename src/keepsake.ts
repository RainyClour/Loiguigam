import { CARD_PALETTES, WISH_CATEGORIES, type Wish } from './types';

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

export function downloadWishKeepsake(wish: Wish): void {
  const canvas = document.createElement('canvas');
  canvas.width = 960;
  canvas.height = 1280;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const palette = CARD_PALETTES[wish.cardColor] || CARD_PALETTES.vermilion;
  const category = WISH_CATEGORIES[wish.category] || WISH_CATEGORIES.ssc;

  // Outer warm nocturnal frame
  const bgGrad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  bgGrad.addColorStop(0, '#0d111a');
  bgGrad.addColorStop(0.55, '#191219');
  bgGrad.addColorStop(1, '#261414');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle scattered golden dust
  for (let i = 0; i < 65; i += 1) {
    const x = (Math.sin(i * 91.7) * 0.5 + 0.5) * canvas.width;
    const y = (Math.cos(i * 47.3) * 0.5 + 0.5) * canvas.height;
    const r = 1 + (i % 3);
    ctx.fillStyle = `rgba(244, 203, 120, ${0.12 + (i % 5) * 0.06})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Central ceremonial wishing slip
  const cardX = 110;
  const cardY = 120;
  const cardW = canvas.width - 220;
  const cardH = canvas.height - 240;

  const cardGrad = ctx.createLinearGradient(cardX, cardY, cardX + cardW, cardY + cardH);
  cardGrad.addColorStop(0, palette.bg);
  cardGrad.addColorStop(1, palette.bgEnd);

  ctx.save();
  ctx.shadowColor = palette.glow;
  ctx.shadowBlur = 45;
  ctx.fillStyle = cardGrad;
  ctx.beginPath();
  ctx.roundRect(cardX, cardY, cardW, cardH, 28);
  ctx.fill();
  ctx.restore();

  // Double gold leaf border
  ctx.strokeStyle = palette.border;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(cardX + 18, cardY + 18, cardW - 36, cardH - 36, 18);
  ctx.stroke();

  ctx.strokeStyle = `${palette.border}77`;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(cardX + 30, cardY + 30, cardW - 60, cardH - 60, 12);
  ctx.stroke();

  // Hanging hole & silk knot accent
  ctx.fillStyle = '#0d111a';
  ctx.beginPath();
  ctx.arc(canvas.width / 2, cardY + 62, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = palette.border;
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Top label
  ctx.fillStyle = palette.subtext;
  ctx.font = '600 22px "Be Vietnam Pro", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('CÂY NÊU ƯỚC NGUYỆN · SSC', canvas.width / 2, cardY + 132);

  // Category pill text
  ctx.font = '500 20px "Be Vietnam Pro", sans-serif';
  ctx.fillText(category.label.toUpperCase(), canvas.width / 2, cardY + 172);

  // Emoji centerpiece
  ctx.font = '86px sans-serif';
  ctx.fillText(wish.emoji || '🎋', canvas.width / 2, cardY + 295);

  // Decorative divider
  ctx.strokeStyle = palette.border;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(canvas.width / 2 - 120, cardY + 345);
  ctx.lineTo(canvas.width / 2 + 120, cardY + 345);
  ctx.stroke();

  // Wish message
  ctx.fillStyle = palette.text;
  ctx.font = '500 36px "Mali", "Be Vietnam Pro", serif';
  const lines = wrapLines(ctx, `“${wish.message}”`, cardW - 140, 9);
  const lineHeight = 56;
  const startY = cardY + 425;
  lines.forEach((line, idx) => {
    ctx.fillText(line, canvas.width / 2, startY + idx * lineHeight);
  });

  // Author signature & stamp
  ctx.fillStyle = palette.subtext;
  ctx.font = '600 26px "Cormorant Garamond", serif';
  ctx.fillText(`— ${wish.authorName} —`, canvas.width / 2, cardY + cardH - 135);

  const dateText = new Date(wish.createdAtMs || Date.now()).toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
  ctx.font = '400 18px "Be Vietnam Pro", sans-serif';
  ctx.fillText(
    `Lưu trữ kí ức · Gợi nhắc nỗ lực · ${dateText}`,
    canvas.width / 2,
    cardY + cardH - 85,
  );

  // Download PNG
  const link = document.createElement('a');
  link.download = `cay-neu-uoc-nguyen-ssc-${wish.id.slice(0, 8)}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
