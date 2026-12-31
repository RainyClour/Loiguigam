import { useEffect, useImperativeHandle, useRef, forwardRef } from 'react';
import { CARD_PALETTES, type FireworksIntensity, type SceneMode, type Wish } from '../types';
import { soundscape } from '../audio';

export interface CayNeuCanvasHandle {
  zoomIn: () => void;
  zoomOut: () => void;
  resetView: () => void;
  launchFireworkBurst: (count?: number) => void;
  focusWish: (wishId: string) => void;
}

interface CayNeuCanvasProps {
  scene: Extract<SceneMode, 'cay-neu' | 'den-long'>;
  wishes: Wish[];
  fireworksIntensity: FireworksIntensity;
  highlightedWishId: string | null;
  onSelectWish: (wish: Wish) => void;
  onZoomChange?: (zoom: number) => void;
}

interface Star {
  x: number;
  y: number;
  r: number;
  phase: number;
  speed: number;
}

interface Petal {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vrot: number;
  size: number;
  kind: 'mai' | 'dao';
}

interface Firefly {
  x: number;
  y: number;
  phase: number;
  speed: number;
  radius: number;
}

interface FireworkRocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  hue: number;
  trail: { x: number; y: number }[];
}

interface FireworkSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  decay: number;
  color: string;
  size: number;
  gravity: number;
}

interface HitBox {
  wish: Wish;
  x: number;
  y: number;
  w: number;
  h: number;
  angle: number;
  worldX: number;
  worldY: number;
}

function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) / 4294967295;
}

const FIREWORK_PALETTES = [
  ['#ffda79', '#ffb142', '#fff4d2'],
  ['#ff6b6b', '#ff9f43', '#ffeaa7'],
  ['#f8a5c2', '#f78fb3', '#fff0f5'],
  ['#7bed9f', '#2ed573', '#d8ffe4'],
  ['#ffd32a', '#ff5e57', '#fff7e0'],
];

export const CayNeuCanvas = forwardRef<CayNeuCanvasHandle, CayNeuCanvasProps>(
  ({ scene, wishes, fireworksIntensity, highlightedWishId, onSelectWish, onZoomChange }, ref) => {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const wishesRef = useRef<Wish[]>(wishes);
    const sceneRef = useRef(scene);
    const intensityRef = useRef(fireworksIntensity);
    const highlightedRef = useRef(highlightedWishId);
    const onSelectWishRef = useRef(onSelectWish);
    const onZoomChangeRef = useRef(onZoomChange);

    wishesRef.current = wishes;
    sceneRef.current = scene;
    intensityRef.current = fireworksIntensity;
    highlightedRef.current = highlightedWishId;
    onSelectWishRef.current = onSelectWish;
    onZoomChangeRef.current = onZoomChange;

    const cameraRef = useRef({
      zoom: 1,
      targetZoom: 1,
      x: 0,
      y: 0,
      targetX: 0,
      targetY: 0,
    });

    const hitBoxesRef = useRef<HitBox[]>([]);
    const hoveredIdRef = useRef<string | null>(null);
    const rocketsRef = useRef<FireworkRocket[]>([]);
    const sparksRef = useRef<FireworkSpark[]>([]);

    const spawnFirework = (normX?: number, normY?: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const w = canvas.clientWidth || window.innerWidth;
      const h = canvas.clientHeight || window.innerHeight;
      const x = normX !== undefined ? normX * w : w * (0.14 + Math.random() * 0.72);
      const targetY = normY !== undefined ? normY * h : h * (0.12 + Math.random() * 0.3);
      rocketsRef.current.push({
        x,
        y: h * 0.92,
        vx: (Math.random() - 0.5) * 1.4,
        vy: -(8.5 + Math.random() * 3.8),
        targetY,
        hue: Math.floor(Math.random() * FIREWORK_PALETTES.length),
        trail: [],
      });
    };

    const explodeFirework = (x: number, y: number, paletteIdx: number) => {
      const colors = FIREWORK_PALETTES[paletteIdx % FIREWORK_PALETTES.length];
      const count = 48 + Math.floor(Math.random() * 30);
      const isRing = Math.random() > 0.65;
      for (let i = 0; i < count; i += 1) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.14;
        const speed = isRing ? 3.2 + Math.random() * 0.6 : 1.2 + Math.random() * 4.4;
        sparksRef.current.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          decay: 0.011 + Math.random() * 0.012,
          color: colors[i % colors.length],
          size: 1.6 + Math.random() * 2.1,
          gravity: 0.042,
        });
      }
      soundscape.playFireworkBloom();
    };

    useImperativeHandle(ref, () => ({
      zoomIn: () => {
        const cam = cameraRef.current;
        cam.targetZoom = Math.min(2.6, +(cam.targetZoom * 1.24).toFixed(2));
        onZoomChangeRef.current?.(cam.targetZoom);
      },
      zoomOut: () => {
        const cam = cameraRef.current;
        cam.targetZoom = Math.max(0.68, +(cam.targetZoom / 1.24).toFixed(2));
        if (cam.targetZoom <= 1.02) {
          cam.targetX = 0;
          cam.targetY = 0;
        }
        onZoomChangeRef.current?.(cam.targetZoom);
      },
      resetView: () => {
        const cam = cameraRef.current;
        cam.targetZoom = 1;
        cam.targetX = 0;
        cam.targetY = 0;
        onZoomChangeRef.current?.(1);
      },
      launchFireworkBurst: (count = 3) => {
        for (let i = 0; i < count; i += 1) {
          window.setTimeout(() => {
            spawnFirework(0.18 + Math.random() * 0.64, 0.12 + Math.random() * 0.28);
          }, i * 240);
        }
      },
      focusWish: (wishId: string) => {
        const box = hitBoxesRef.current.find((b) => b.wish.id === wishId);
        if (!box) return;
        const canvas = canvasRef.current;
        if (!canvas) return;
        const w = canvas.clientWidth;
        const h = canvas.clientHeight;
        const cam = cameraRef.current;
        cam.targetZoom = 1.65;
        cam.targetX = (w / 2 - box.worldX) * 0.9;
        cam.targetY = (h / 2 - box.worldY) * 0.9;
        onZoomChangeRef.current?.(cam.targetZoom);
      },
    }));

    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      let width = canvas.clientWidth || window.innerWidth;
      let height = canvas.clientHeight || window.innerHeight;
      let dpr = Math.min(window.devicePixelRatio || 1, 2);

      const resize = () => {
        width = canvas.clientWidth || window.innerWidth;
        height = canvas.clientHeight || window.innerHeight;
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
      };
      resize();
      window.addEventListener('resize', resize);

      // Ambient sky elements
      const stars: Star[] = Array.from({ length: 120 }, () => ({
        x: Math.random(),
        y: Math.random() * 0.68,
        r: 0.7 + Math.random() * 1.6,
        phase: Math.random() * Math.PI * 2,
        speed: 0.6 + Math.random() * 1.6,
      }));

      const petals: Petal[] = Array.from({ length: 34 }, () => ({
        x: Math.random(),
        y: Math.random(),
        vx: 0.00018 + Math.random() * 0.00024,
        vy: 0.00032 + Math.random() * 0.00045,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.03,
        size: 4.5 + Math.random() * 4.5,
        kind: Math.random() > 0.45 ? 'mai' : 'dao',
      }));

      const fireflies: Firefly[] = Array.from({ length: 32 }, () => ({
        x: 0.08 + Math.random() * 0.84,
        y: 0.28 + Math.random() * 0.62,
        phase: Math.random() * Math.PI * 2,
        speed: 0.4 + Math.random() * 0.8,
        radius: 1.8 + Math.random() * 2.4,
      }));

      // Pointer pan & zoom handling
      let isDragging = false;
      let dragMoved = false;
      let lastX = 0;
      let lastY = 0;
      let pointerDownX = 0;
      let pointerDownY = 0;

      const screenToWorld = (sx: number, sy: number) => {
        const cam = cameraRef.current;
        const cx = width / 2;
        const cy = height / 2;
        return {
          x: (sx - cx - cam.x) / cam.zoom + cx,
          y: (sy - cy - cam.y) / cam.zoom + cy,
        };
      };

      const findHitWish = (sx: number, sy: number): HitBox | null => {
        const pt = screenToWorld(sx, sy);
        const boxes = hitBoxesRef.current;
        for (let i = boxes.length - 1; i >= 0; i -= 1) {
          const b = boxes[i];
          const dx = pt.x - b.worldX;
          const dy = pt.y - b.worldY;
          const cos = Math.cos(-b.angle);
          const sin = Math.sin(-b.angle);
          const lx = dx * cos - dy * sin;
          const ly = dx * sin + dy * cos;
          if (Math.abs(lx) <= b.w / 2 + 8 && Math.abs(ly) <= b.h / 2 + 8) {
            return b;
          }
        }
        return null;
      };

      const handlePointerDown = (e: PointerEvent) => {
        isDragging = true;
        dragMoved = false;
        lastX = e.clientX;
        lastY = e.clientY;
        pointerDownX = e.clientX;
        pointerDownY = e.clientY;
        canvas.setPointerCapture(e.pointerId);
      };

      const handlePointerMove = (e: PointerEvent) => {
        const rect = canvas.getBoundingClientRect();
        const sx = e.clientX - rect.left;
        const sy = e.clientY - rect.top;

        if (isDragging) {
          const dx = e.clientX - lastX;
          const dy = e.clientY - lastY;
          if (Math.hypot(e.clientX - pointerDownX, e.clientY - pointerDownY) > 6) {
            dragMoved = true;
          }
          lastX = e.clientX;
          lastY = e.clientY;
          const cam = cameraRef.current;
          const limitX = width * 0.48 * cam.zoom;
          const limitY = height * 0.45 * cam.zoom;
          cam.targetX = Math.max(-limitX, Math.min(limitX, cam.targetX + dx));
          cam.targetY = Math.max(-limitY, Math.min(limitY, cam.targetY + dy));
          canvas.style.cursor = 'grabbing';
          return;
        }

        const hit = findHitWish(sx, sy);
        hoveredIdRef.current = hit ? hit.wish.id : null;
        canvas.style.cursor = hit ? 'pointer' : 'grab';
      };

      const handlePointerUp = (e: PointerEvent) => {
        if (!isDragging) return;
        isDragging = false;
        if (canvas.hasPointerCapture(e.pointerId)) {
          canvas.releasePointerCapture(e.pointerId);
        }

        if (!dragMoved) {
          const rect = canvas.getBoundingClientRect();
          const sx = e.clientX - rect.left;
          const sy = e.clientY - rect.top;
          const hit = findHitWish(sx, sy);
          if (hit) {
            soundscape.playChime(0.14);
            onSelectWishRef.current(hit.wish);
          } else if (sy < height * 0.65) {
            // Clicking empty night sky launches a gentle celebration firework!
            spawnFirework(sx / width, Math.max(0.1, sy / height));
          }
        }
        canvas.style.cursor = hoveredIdRef.current ? 'pointer' : 'grab';
      };

      const handleWheel = (e: WheelEvent) => {
        e.preventDefault();
        const cam = cameraRef.current;
        const factor = e.deltaY < 0 ? 1.1 : 0.91;
        cam.targetZoom = Math.max(0.68, Math.min(2.6, +(cam.targetZoom * factor).toFixed(2)));
        if (cam.targetZoom <= 1.02) {
          cam.targetX *= 0.88;
          cam.targetY *= 0.88;
        }
        onZoomChangeRef.current?.(cam.targetZoom);
      };

      canvas.addEventListener('pointerdown', handlePointerDown);
      canvas.addEventListener('pointermove', handlePointerMove);
      canvas.addEventListener('pointerup', handlePointerUp);
      canvas.addEventListener('pointercancel', handlePointerUp);
      canvas.addEventListener('wheel', handleWheel, { passive: false });

      // Periodic ambient fireworks timer
      let lastAutoFirework = performance.now();
      let animId = 0;

      const drawSkyBackdrop = (t: number, currentScene: 'cay-neu' | 'den-long') => {
        const skyGrad = ctx.createLinearGradient(0, 0, 0, height);
        if (currentScene === 'cay-neu') {
          skyGrad.addColorStop(0, '#080c17');
          skyGrad.addColorStop(0.42, '#13111c');
          skyGrad.addColorStop(0.76, '#231418');
          skyGrad.addColorStop(1, '#120b0d');
        } else {
          skyGrad.addColorStop(0, '#060a14');
          skyGrad.addColorStop(0.46, '#121320');
          skyGrad.addColorStop(0.68, '#23171b');
          skyGrad.addColorStop(1, '#0b101b');
        }
        ctx.fillStyle = skyGrad;
        ctx.fillRect(0, 0, width, height);

        // Twinkling stars
        for (const s of stars) {
          const twinkle = 0.35 + 0.65 * Math.sin(t * 0.0014 * s.speed + s.phase);
          ctx.fillStyle = `rgba(255, 241, 206, ${twinkle * 0.72})`;
          ctx.beginPath();
          ctx.arc(s.x * width, s.y * height, s.r, 0, Math.PI * 2);
          ctx.fill();
        }

        // Warm crescent / harvest moon with layered halo
        const moonX = width * (currentScene === 'cay-neu' ? 0.8 : 0.78);
        const moonY = height * 0.17;
        const halo = ctx.createRadialGradient(moonX, moonY, 12, moonX, moonY, 145);
        halo.addColorStop(0, 'rgba(255, 232, 178, 0.36)');
        halo.addColorStop(0.4, 'rgba(232, 176, 94, 0.11)');
        halo.addColorStop(1, 'rgba(232, 176, 94, 0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(moonX, moonY, 145, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#fff1cc';
        ctx.beginPath();
        ctx.arc(moonX, moonY, 26, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#0d101b';
        ctx.beginPath();
        ctx.arc(moonX + 10, moonY - 5, 22, 0, Math.PI * 2);
        ctx.fill();
      };

      const drawFireworks = () => {
        // Update & draw rockets
        for (let i = rocketsRef.current.length - 1; i >= 0; i -= 1) {
          const r = rocketsRef.current[i];
          r.trail.push({ x: r.x, y: r.y });
          if (r.trail.length > 9) r.trail.shift();
          r.x += r.vx;
          r.y += r.vy;
          r.vy += 0.12;

          ctx.strokeStyle = 'rgba(255, 224, 152, 0.72)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          r.trail.forEach((pt, idx) => {
            if (idx === 0) ctx.moveTo(pt.x, pt.y);
            else ctx.lineTo(pt.x, pt.y);
          });
          ctx.stroke();

          if (r.y <= r.targetY || r.vy >= -0.8) {
            explodeFirework(r.x, r.y, r.hue);
            rocketsRef.current.splice(i, 1);
          }
        }

        // Update & draw sparks
        for (let i = sparksRef.current.length - 1; i >= 0; i -= 1) {
          const s = sparksRef.current[i];
          s.x += s.vx;
          s.y += s.vy;
          s.vx *= 0.985;
          s.vy = s.vy * 0.985 + s.gravity;
          s.alpha -= s.decay;

          if (s.alpha <= 0.02) {
            sparksRef.current.splice(i, 1);
            continue;
          }

          ctx.save();
          ctx.globalAlpha = s.alpha;
          ctx.fillStyle = s.color;
          ctx.shadowColor = s.color;
          ctx.shadowBlur = 10;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      };

      const drawVietnameseHorizon = (t: number) => {
        const baseY = height * 0.88;

        // Soft distant mist glow
        const mistGrad = ctx.createRadialGradient(
          width * 0.5,
          baseY,
          20,
          width * 0.5,
          baseY,
          width * 0.55,
        );
        mistGrad.addColorStop(0, 'rgba(196, 84, 52, 0.22)');
        mistGrad.addColorStop(0.55, 'rgba(140, 54, 42, 0.08)');
        mistGrad.addColorStop(1, 'rgba(18, 11, 13, 0)');
        ctx.fillStyle = mistGrad;
        ctx.fillRect(0, height * 0.55, width, height * 0.45);

        // Distant mountain silhouette
        ctx.fillStyle = '#140f16';
        ctx.beginPath();
        ctx.moveTo(0, height);
        ctx.lineTo(0, baseY - 25);
        ctx.quadraticCurveTo(width * 0.18, baseY - 95, width * 0.36, baseY - 32);
        ctx.quadraticCurveTo(width * 0.55, baseY - 12, width * 0.74, baseY - 82);
        ctx.quadraticCurveTo(width * 0.9, baseY - 110, width, baseY - 38);
        ctx.lineTo(width, height);
        ctx.closePath();
        ctx.fill();

        // Traditional Vietnamese curved pavilion roof silhouettes on left & right
        const drawPavilion = (px: number, py: number, scale: number) => {
          ctx.save();
          ctx.translate(px, py);
          ctx.scale(scale, scale);
          ctx.fillStyle = '#0d090e';
          // Upper curved roof
          ctx.beginPath();
          ctx.moveTo(-66, 0);
          ctx.quadraticCurveTo(-24, -18, 0, -44);
          ctx.quadraticCurveTo(24, -18, 66, 0);
          ctx.quadraticCurveTo(20, -6, 0, -8);
          ctx.quadraticCurveTo(-20, -6, -66, 0);
          ctx.fill();
          // Body & warm window glow
          ctx.fillRect(-38, 0, 76, 42);
          ctx.fillStyle = `rgba(255, 192, 92, ${0.42 + 0.1 * Math.sin(t * 0.002)})`;
          ctx.fillRect(-16, 12, 12, 18);
          ctx.fillRect(4, 12, 12, 18);
          ctx.restore();
        };

        drawPavilion(width * 0.14, baseY - 14, Math.min(1.1, width / 1100));
        drawPavilion(width * 0.86, baseY - 10, Math.min(0.95, width / 1200));

        // Ground mound beneath Cây Nêu
        const moundGrad = ctx.createLinearGradient(0, baseY - 10, 0, height);
        moundGrad.addColorStop(0, '#1e1314');
        moundGrad.addColorStop(1, '#0c080a');
        ctx.fillStyle = moundGrad;
        ctx.beginPath();
        ctx.moveTo(0, height);
        ctx.lineTo(0, baseY + 12);
        ctx.quadraticCurveTo(width * 0.5, baseY - 38, width, baseY + 14);
        ctx.lineTo(width, height);
        ctx.closePath();
        ctx.fill();
      };

      const drawBambooLeaf = (
        x: number,
        y: number,
        angle: number,
        len: number,
        color: string,
      ) => {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(angle);
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(len * 0.45, -len * 0.16, len, 0);
        ctx.quadraticCurveTo(len * 0.45, len * 0.16, 0, 0);
        ctx.fill();
        ctx.restore();
      };

      const drawCayNeuScene = (t: number) => {
        drawVietnameseHorizon(t);

        const cx = width * 0.5;
        const baseY = height * 0.89;
        const topY = height * 0.13;
        const poleHeight = baseY - topY;
        const sway = Math.sin(t * 0.0012) * 7;

        // Warm sanctuary aura behind the Cây Nêu
        const aura = ctx.createRadialGradient(
          cx,
          topY + poleHeight * 0.22,
          10,
          cx,
          topY + poleHeight * 0.22,
          Math.min(width, height) * 0.42,
        );
        aura.addColorStop(0, 'rgba(244, 184, 78, 0.24)');
        aura.addColorStop(0.5, 'rgba(186, 54, 42, 0.1)');
        aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(cx, topY + poleHeight * 0.22, Math.min(width, height) * 0.42, 0, Math.PI * 2);
        ctx.fill();

        // Ceremonial stone & vermilion base altar
        ctx.save();
        ctx.fillStyle = '#2b1817';
        ctx.beginPath();
        ctx.ellipse(cx, baseY + 4, 62, 16, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#c89b52';
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.restore();

        // Segmented bamboo pole curving gently with wind
        const segments = 12;
        const getPolePoint = (ratio: number) => {
          const bend = Math.pow(ratio, 1.8) * sway;
          return {
            x: cx + bend,
            y: baseY - ratio * poleHeight,
          };
        };

        for (let i = 0; i < segments; i += 1) {
          const r0 = i / segments;
          const r1 = (i + 1) / segments;
          const p0 = getPolePoint(r0);
          const p1 = getPolePoint(r1);
          const segWidth = 15 - r0 * 7.5;

          const grad = ctx.createLinearGradient(p0.x - segWidth / 2, 0, p0.x + segWidth / 2, 0);
          grad.addColorStop(0, '#1e422e');
          grad.addColorStop(0.38, '#4e8a5c');
          grad.addColorStop(0.7, '#7cb879');
          grad.addColorStop(1, '#1c3b28');

          ctx.strokeStyle = grad;
          ctx.lineWidth = segWidth;
          ctx.lineCap = 'butt';
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.stroke();

          // Bamboo node ring with warm gold highlight
          ctx.strokeStyle = '#d5b166';
          ctx.lineWidth = 2.1;
          ctx.beginPath();
          ctx.moveTo(p1.x - segWidth * 0.58, p1.y);
          ctx.lineTo(p1.x + segWidth * 0.58, p1.y);
          ctx.stroke();
        }

        // Lush bamboo canopy fronds at the top of the Cây Nêu
        const crown = getPolePoint(0.96);
        const leafClusters = [
          { dx: -12, dy: 14, baseAngle: -2.4, count: 6 },
          { dx: 12, dy: 12, baseAngle: -0.7, count: 6 },
          { dx: -6, dy: -8, baseAngle: -2.0, count: 5 },
          { dx: 8, dy: -6, baseAngle: -1.1, count: 5 },
          { dx: -16, dy: 42, baseAngle: 2.6, count: 5 },
          { dx: 16, dy: 44, baseAngle: 0.45, count: 5 },
        ];
        leafClusters.forEach((cluster, cIdx) => {
          const flutter = Math.sin(t * 0.002 + cIdx) * 0.08;
          for (let j = 0; j < cluster.count; j += 1) {
            const ang = cluster.baseAngle + (j - cluster.count / 2) * 0.22 + flutter;
            const len = 36 + (j % 3) * 14;
            const color = j % 2 === 0 ? '#4f915c' : '#2f653e';
            drawBambooLeaf(crown.x + cluster.dx, crown.y + cluster.dy, ang, len, color);
          }
        });

        // Ceremonial bamboo cross-ring (vòng tròn tre) & terracotta wind chimes (khánh đất)
        const ringPt = getPolePoint(0.84);
        const ringRx = Math.min(115, width * 0.14);
        ctx.save();
        ctx.strokeStyle = '#d4aa5a';
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.ellipse(ringPt.x, ringPt.y, ringRx, 14, 0, 0, Math.PI * 2);
        ctx.stroke();

        // Hanging terracotta khánh chimes & red silk tassels from the ring
        const chimePositions = [-0.85, -0.45, 0.45, 0.85];
        chimePositions.forEach((pos, idx) => {
          const hx = ringPt.x + pos * ringRx;
          const hy = ringPt.y + 8;
          const cSway = Math.sin(t * 0.0025 + idx * 1.3) * 5;
          ctx.strokeStyle = '#e5b869';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(hx, hy);
          ctx.lineTo(hx + cSway, hy + 28);
          ctx.stroke();

          // Khánh đất curved clay bell
          ctx.fillStyle = '#c86a42';
          ctx.beginPath();
          ctx.moveTo(hx + cSway - 9, hy + 28);
          ctx.quadraticCurveTo(hx + cSway, hy + 22, hx + cSway + 9, hy + 28);
          ctx.lineTo(hx + cSway + 6, hy + 38);
          ctx.quadraticCurveTo(hx + cSway, hy + 34, hx + cSway - 6, hy + 38);
          ctx.closePath();
          ctx.fill();

          // Red silk tassel
          ctx.strokeStyle = '#d93829';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(hx + cSway, hy + 37);
          ctx.lineTo(hx + cSway * 1.3, hy + 52);
          ctx.stroke();
        });
        ctx.restore();

        // Vermilion Ceremonial Silk Pennant (Phướn đỏ) fluttering beside the pole
        const pennantTop = getPolePoint(0.82);
        const pennantWave = Math.sin(t * 0.0022) * 8;
        ctx.save();
        ctx.translate(pennantTop.x + 22, pennantTop.y + 12);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(30, 0);
        ctx.quadraticCurveTo(34 + pennantWave, 64, 28 + pennantWave * 1.3, 126);
        ctx.lineTo(15 + pennantWave * 1.3, 114);
        ctx.lineTo(2 + pennantWave * 1.3, 126);
        ctx.quadraticCurveTo(6 + pennantWave, 64, 0, 0);
        ctx.closePath();
        const pGrad = ctx.createLinearGradient(0, 0, 0, 126);
        pGrad.addColorStop(0, '#ba2620');
        pGrad.addColorStop(1, '#781412');
        ctx.fillStyle = pGrad;
        ctx.fill();
        ctx.strokeStyle = '#e8bf6f';
        ctx.lineWidth = 1.6;
        ctx.stroke();

        // Vertical gold characters on pennant: S S C
        ctx.fillStyle = '#fae1a5';
        ctx.font = '700 13px "Cormorant Garamond", serif';
        ctx.textAlign = 'center';
        ['X', 'U', 'Â', 'N', '·', 'S', 'S', 'C'].forEach((ch, idx) => {
          ctx.fillText(ch, 15 + pennantWave * (idx / 8), 22 + idx * 12);
        });
        ctx.restore();

        // Radiant Golden Pinnacle Lantern (Đèn lồng đỉnh cây nêu)
        const peak = getPolePoint(1.0);
        const lanternGlow = ctx.createRadialGradient(peak.x, peak.y - 10, 4, peak.x, peak.y - 10, 75);
        lanternGlow.addColorStop(0, 'rgba(255, 226, 130, 0.85)');
        lanternGlow.addColorStop(0.4, 'rgba(244, 158, 56, 0.28)');
        lanternGlow.addColorStop(1, 'rgba(244, 158, 56, 0)');
        ctx.fillStyle = lanternGlow;
        ctx.beginPath();
        ctx.arc(peak.x, peak.y - 10, 75, 0, Math.PI * 2);
        ctx.fill();

        ctx.save();
        ctx.translate(peak.x, peak.y - 12);
        const lGrad = ctx.createRadialGradient(0, 0, 2, 0, 0, 22);
        lGrad.addColorStop(0, '#fff5cc');
        lGrad.addColorStop(0.55, '#f29f38');
        lGrad.addColorStop(1, '#b53120');
        ctx.fillStyle = lGrad;
        ctx.beginPath();
        ctx.ellipse(0, 0, 17, 21, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffd984';
        ctx.lineWidth = 1.6;
        ctx.stroke();
        // Lantern caps
        ctx.fillStyle = '#3d1c12';
        ctx.fillRect(-9, -23, 18, 5);
        ctx.fillRect(-9, 18, 18, 5);
        ctx.restore();

        // Glowing golden wish-garland cables radiating gracefully from Cây Nêu
        const tierCount = 3;
        const spreadBase = Math.min(width * 0.42, 460);
        const tierAnchors = [
          { poleRatio: 0.77, span: spreadBase * 0.72, dropY: 46 },
          { poleRatio: 0.61, span: spreadBase * 0.96, dropY: 58 },
          { poleRatio: 0.44, span: spreadBase * 0.88, dropY: 48 },
        ];

        tierAnchors.forEach((tier, tIdx) => {
          const anchor = getPolePoint(tier.poleRatio);
          [-1, 1].forEach((dir) => {
            const endX = anchor.x + dir * tier.span;
            const endY = anchor.y + tier.dropY + Math.sin(t * 0.0014 + tIdx) * 4;
            const ctrlX = anchor.x + dir * tier.span * 0.5;
            const ctrlY = anchor.y + tier.dropY * 0.95;

            ctx.strokeStyle = 'rgba(235, 194, 110, 0.32)';
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.moveTo(anchor.x, anchor.y);
            ctx.quadraticCurveTo(ctrlX, ctrlY, endX, endY);
            ctx.stroke();

            // Tiny warm fairy light dots along cable
            for (let k = 1; k <= 5; k += 1) {
              const u = k / 6;
              const lx =
                (1 - u) * (1 - u) * anchor.x + 2 * (1 - u) * u * ctrlX + u * u * endX;
              const ly =
                (1 - u) * (1 - u) * anchor.y + 2 * (1 - u) * u * ctrlY + u * u * endY;
              const pulse = 0.55 + 0.45 * Math.sin(t * 0.004 + k + tIdx);
              ctx.fillStyle = `rgba(255, 224, 140, ${pulse * 0.85})`;
              ctx.beginPath();
              ctx.arc(lx, ly, 2.3, 0, Math.PI * 2);
              ctx.fill();
            }
          });
        });

        // Position & render interactive Tanzaku wish slips hung across the Cây Nêu garlands!
        const list = wishesRef.current.slice(0, 60);
        const boxes: HitBox[] = [];

        list.forEach((wish, idx) => {
          const tierIdx = idx % tierCount;
          const side = idx % 2 === 0 ? -1 : 1;
          const slotInHalf = Math.floor(idx / (tierCount * 2));
          const maxSlotsPerHalf = Math.max(3, Math.ceil(list.length / (tierCount * 2)));
          const u = Math.min(0.94, 0.18 + ((slotInHalf + 0.45) / maxSlotsPerHalf) * 0.76);

          const tier = tierAnchors[tierIdx];
          const anchor = getPolePoint(tier.poleRatio);
          const endX = anchor.x + side * tier.span;
          const endY = anchor.y + tier.dropY + Math.sin(t * 0.0014 + tierIdx) * 4;
          const ctrlX = anchor.x + side * tier.span * 0.5;
          const ctrlY = anchor.y + tier.dropY * 0.95;

          const attachX =
            (1 - u) * (1 - u) * anchor.x + 2 * (1 - u) * u * ctrlX + u * u * endX;
          const attachY =
            (1 - u) * (1 - u) * anchor.y + 2 * (1 - u) * u * ctrlY + u * u * endY;

          const seed = hashString(wish.id);
          const cordLen = 14 + seed * 18;
          const isHovered = hoveredIdRef.current === wish.id;
          const isHighlighted = highlightedRef.current === wish.id;
          const slipW = wish.pinned || isHighlighted ? 70 : 58;
          const slipH = wish.pinned || isHighlighted ? 104 : 88;
          const slipAngle =
            Math.sin(t * 0.0019 + seed * 12) * (isHovered ? 0.03 : 0.075);

          const worldX = attachX + Math.sin(slipAngle) * (cordLen + slipH * 0.45);
          const worldY = attachY + cordLen + slipH * 0.48;

          const palette = CARD_PALETTES[wish.cardColor] || CARD_PALETTES.vermilion;

          // Hanging silk string
          ctx.strokeStyle = 'rgba(244, 206, 128, 0.75)';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(attachX, attachY);
          ctx.lineTo(attachX + Math.sin(slipAngle) * cordLen, attachY + cordLen);
          ctx.stroke();

          ctx.save();
          ctx.translate(attachX + Math.sin(slipAngle) * cordLen, attachY + cordLen);
          ctx.rotate(slipAngle);

          if (isHovered || isHighlighted || wish.pinned) {
            ctx.shadowColor = isHighlighted ? '#ffe082' : palette.glow;
            ctx.shadowBlur = isHovered || isHighlighted ? 26 : 14;
          }

          const slipGrad = ctx.createLinearGradient(0, 0, 0, slipH);
          slipGrad.addColorStop(0, palette.bg);
          slipGrad.addColorStop(1, palette.bgEnd);
          ctx.fillStyle = slipGrad;
          ctx.beginPath();
          ctx.roundRect(-slipW / 2, 0, slipW, slipH, 6);
          ctx.fill();

          // Gold slip trim
          ctx.strokeStyle = isHovered || isHighlighted ? '#fff0bd' : palette.border;
          ctx.lineWidth = isHovered || isHighlighted ? 2.2 : 1.2;
          ctx.beginPath();
          ctx.roundRect(-slipW / 2 + 3, 3, slipW - 6, slipH - 6, 4);
          ctx.stroke();

          // Top punched hole
          ctx.fillStyle = '#0d111a';
          ctx.beginPath();
          ctx.arc(0, 8, 2.5, 0, Math.PI * 2);
          ctx.fill();

          // Emoji emblem
          ctx.shadowBlur = 0;
          ctx.font = `${wish.pinned ? 22 : 19}px sans-serif`;
          ctx.textAlign = 'center';
          ctx.fillText(wish.emoji || '🎋', 0, 32);

          // Snippet text (2 compact lines)
          ctx.fillStyle = palette.text;
          ctx.font = '500 9.5px "Be Vietnam Pro", sans-serif';
          const cleanMsg = wish.message.trim();
          const line1 = cleanMsg.slice(0, 11) + (cleanMsg.length > 11 ? '…' : '');
          ctx.fillText(line1, 0, 52);

          // Author footer
          ctx.fillStyle = palette.subtext;
          ctx.font = '600 8.5px "Be Vietnam Pro", sans-serif';
          const shortAuthor =
            wish.authorName.length > 10
              ? `${wish.authorName.slice(0, 9)}…`
              : wish.authorName;
          ctx.fillText(shortAuthor, 0, slipH - 13);

          // Pin star badge
          if (wish.pinned) {
            ctx.fillStyle = '#ffe599';
            ctx.font = '10px sans-serif';
            ctx.fillText('★', slipW / 2 - 9, 14);
          }

          // Bottom mini red silk tassel
          ctx.strokeStyle = '#d93829';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(0, slipH);
          ctx.lineTo(Math.sin(t * 0.004 + seed * 8) * 3, slipH + 12);
          ctx.stroke();

          ctx.restore();

          boxes.push({
            wish,
            x: attachX,
            y: attachY,
            w: slipW,
            h: slipH,
            angle: slipAngle,
            worldX,
            worldY,
          });
        });

        hitBoxesRef.current = boxes;
      };

      const drawLanternScene = (t: number) => {
        const horizonY = height * 0.68;

        // Calm night water below horizon
        const waterGrad = ctx.createLinearGradient(0, horizonY, 0, height);
        waterGrad.addColorStop(0, '#181421');
        waterGrad.addColorStop(0.5, '#0f1320');
        waterGrad.addColorStop(1, '#070a12');
        ctx.fillStyle = waterGrad;
        ctx.fillRect(0, horizonY, width, height - horizonY);

        // Distant glowing lantern skyline on horizon
        ctx.fillStyle = '#100d15';
        ctx.beginPath();
        ctx.moveTo(0, horizonY + 2);
        ctx.lineTo(0, horizonY - 26);
        ctx.quadraticCurveTo(width * 0.22, horizonY - 62, width * 0.45, horizonY - 24);
        ctx.quadraticCurveTo(width * 0.72, horizonY - 58, width, horizonY - 20);
        ctx.lineTo(width, horizonY + 2);
        ctx.closePath();
        ctx.fill();

        // Subtle animated water ripples
        ctx.strokeStyle = 'rgba(244, 198, 114, 0.12)';
        ctx.lineWidth = 1;
        for (let i = 0; i < 18; i += 1) {
          const ry = horizonY + 12 + i * ((height - horizonY) / 18);
          const waveX = Math.sin(t * 0.001 + i) * 28;
          ctx.beginPath();
          ctx.moveTo(width * 0.12 + waveX, ry);
          ctx.lineTo(width * 0.88 + waveX, ry);
          ctx.stroke();
        }

        // Floating glowing sky lanterns representing every wish!
        const list = wishesRef.current.slice(0, 60);
        const boxes: HitBox[] = [];

        list.forEach((wish, idx) => {
          const seed = hashString(wish.id);
          const seed2 = hashString(`${wish.id}_y`);
          const cols = Math.max(4, Math.ceil(Math.sqrt(Math.max(list.length, 6)) * 1.45));
          const col = idx % cols;
          const row = Math.floor(idx / cols);

          const baseX = width * (0.1 + ((col + 0.5) / cols) * 0.8) + (seed - 0.5) * 48;
          const driftCycle = ((t * 0.000018 * (0.7 + seed * 0.6) + seed2 + row * 0.19) % 1);
          const lanternY = horizonY - 26 - driftCycle * (horizonY - 90);
          const lanternX = baseX + Math.sin(t * 0.0011 + seed * 10) * 18;

          const isHovered = hoveredIdRef.current === wish.id;
          const isHighlighted = highlightedRef.current === wish.id;
          const scale = 0.82 + (1 - driftCycle) * 0.34 + (isHovered || isHighlighted ? 0.14 : 0);
          const lw = 54 * scale;
          const lh = 68 * scale;
          const tilt = Math.sin(t * 0.0018 + seed * 7) * 0.06;

          const palette = CARD_PALETTES[wish.cardColor] || CARD_PALETTES.gold;
          const flicker = 0.86 + 0.14 * Math.sin(t * 0.011 + seed * 20);

          // Water reflection of each lantern
          const reflectY = horizonY + (horizonY - lanternY) * 0.44;
          if (reflectY < height) {
            const refGrad = ctx.createRadialGradient(
              lanternX,
              reflectY,
              2,
              lanternX,
              reflectY,
              lw * 0.9,
            );
            refGrad.addColorStop(0, `rgba(255, 198, 96, ${0.22 * flicker})`);
            refGrad.addColorStop(1, 'rgba(255, 198, 96, 0)');
            ctx.fillStyle = refGrad;
            ctx.beginPath();
            ctx.ellipse(lanternX, reflectY, lw * 0.9, 10, 0, 0, Math.PI * 2);
            ctx.fill();
          }

          // Lantern ambient halo
          const halo = ctx.createRadialGradient(
            lanternX,
            lanternY,
            4,
            lanternX,
            lanternY,
            lw * 1.45,
          );
          halo.addColorStop(0, `rgba(255, 214, 128, ${0.42 * flicker})`);
          halo.addColorStop(0.55, `rgba(229, 122, 56, ${0.14 * flicker})`);
          halo.addColorStop(1, 'rgba(229, 122, 56, 0)');
          ctx.fillStyle = halo;
          ctx.beginPath();
          ctx.arc(lanternX, lanternY, lw * 1.45, 0, Math.PI * 2);
          ctx.fill();

          ctx.save();
          ctx.translate(lanternX, lanternY);
          ctx.rotate(tilt);

          // Lantern body shape (tapered traditional sky lantern)
          const bodyGrad = ctx.createRadialGradient(0, lh * 0.15, 2, 0, 0, lh * 0.72);
          bodyGrad.addColorStop(0, '#fff5cc');
          bodyGrad.addColorStop(0.45, palette.bg);
          bodyGrad.addColorStop(1, palette.bgEnd);

          ctx.fillStyle = bodyGrad;
          ctx.beginPath();
          ctx.moveTo(-lw * 0.34, lh * 0.45);
          ctx.quadraticCurveTo(-lw * 0.56, -lh * 0.1, -lw * 0.36, -lh * 0.48);
          ctx.quadraticCurveTo(0, -lh * 0.58, lw * 0.36, -lh * 0.48);
          ctx.quadraticCurveTo(lw * 0.56, -lh * 0.1, lw * 0.34, lh * 0.45);
          ctx.closePath();
          ctx.fill();

          ctx.strokeStyle = isHovered || isHighlighted ? '#fff3c4' : palette.border;
          ctx.lineWidth = isHovered || isHighlighted ? 2.2 : 1.1;
          ctx.stroke();

          // Warm inner flame glow at bottom rim
          ctx.fillStyle = `rgba(255, 240, 178, ${0.95 * flicker})`;
          ctx.beginPath();
          ctx.ellipse(0, lh * 0.42, lw * 0.22, 4.5, 0, 0, Math.PI * 2);
          ctx.fill();

          // Emoji & author label on lantern
          ctx.font = `${Math.round(18 * scale)}px sans-serif`;
          ctx.textAlign = 'center';
          ctx.fillText(wish.emoji || '🏮', 0, -2);

          ctx.fillStyle = '#fff9eb';
          ctx.font = `600 ${Math.max(8, Math.round(9 * scale))}px "Be Vietnam Pro", sans-serif`;
          const shortName =
            wish.authorName.length > 9 ? `${wish.authorName.slice(0, 8)}…` : wish.authorName;
          ctx.fillText(shortName, 0, lh * 0.26);

          ctx.restore();

          boxes.push({
            wish,
            x: lanternX,
            y: lanternY,
            w: lw,
            h: lh,
            angle: tilt,
            worldX: lanternX,
            worldY: lanternY,
          });
        });

        hitBoxesRef.current = boxes;
      };

      const drawPetalsAndFireflies = (t: number) => {
        // Drifting hoa mai & hoa đào petals
        for (const p of petals) {
          p.x += p.vx + Math.sin(t * 0.001 + p.rot) * 0.00012;
          p.y += p.vy;
          p.rot += p.vrot;
          if (p.y > 1.05) {
            p.y = -0.05;
            p.x = Math.random();
          }
          if (p.x > 1.05) p.x = -0.05;

          ctx.save();
          ctx.translate(p.x * width, p.y * height);
          ctx.rotate(p.rot);
          ctx.fillStyle =
            p.kind === 'mai' ? 'rgba(255, 215, 96, 0.72)' : 'rgba(247, 168, 190, 0.72)';
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size, p.size * 0.52, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // Golden fireflies (đom đóm)
        for (const f of fireflies) {
          const glow = 0.25 + 0.75 * Math.pow(Math.sin(t * 0.002 * f.speed + f.phase), 2);
          const fx = (f.x + Math.sin(t * 0.0005 * f.speed + f.phase) * 0.025) * width;
          const fy = (f.y + Math.cos(t * 0.0006 * f.speed + f.phase) * 0.02) * height;
          ctx.fillStyle = `rgba(255, 224, 130, ${glow * 0.75})`;
          ctx.beginPath();
          ctx.arc(fx, fy, f.radius, 0, Math.PI * 2);
          ctx.fill();
        }
      };

      const render = (t: number) => {
        // Smooth camera interpolation
        const cam = cameraRef.current;
        cam.zoom += (cam.targetZoom - cam.zoom) * 0.12;
        cam.x += (cam.targetX - cam.x) * 0.12;
        cam.y += (cam.targetY - cam.y) * 0.12;

        // Ambient periodic fireworks based on stage intensity
        const interval =
          intensityRef.current === 'grand'
            ? 1400
            : intensityRef.current === 'festive'
              ? 3600
              : 7500;
        if (t - lastAutoFirework > interval) {
          lastAutoFirework = t;
          spawnFirework();
        }

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        drawSkyBackdrop(t, sceneRef.current);
        drawFireworks();

        // Apply pan/zoom transform to the interactive world
        ctx.save();
        ctx.translate(width / 2 + cam.x, height / 2 + cam.y);
        ctx.scale(cam.zoom, cam.zoom);
        ctx.translate(-width / 2, -height / 2);

        if (sceneRef.current === 'cay-neu') {
          drawCayNeuScene(t);
        } else {
          drawLanternScene(t);
        }

        ctx.restore();

        drawPetalsAndFireflies(t);

        animId = window.requestAnimationFrame(render);
      };

      animId = window.requestAnimationFrame(render);

      return () => {
        window.cancelAnimationFrame(animId);
        window.removeEventListener('resize', resize);
        canvas.removeEventListener('pointerdown', handlePointerDown);
        canvas.removeEventListener('pointermove', handlePointerMove);
        canvas.removeEventListener('pointerup', handlePointerUp);
        canvas.removeEventListener('pointercancel', handlePointerUp);
        canvas.removeEventListener('wheel', handleWheel);
      };
    }, []);

    return (
      <canvas
        ref={canvasRef}
        id="cay-neu-stage-canvas"
        className="stage-canvas"
        aria-label={
          scene === 'cay-neu'
            ? 'Không gian Cây Nêu Ước Nguyện tương tác'
            : 'Không gian Đèn Lồng Khát Vọng tương tác'
        }
      />
    );
  },
);

CayNeuCanvas.displayName = 'CayNeuCanvas';
