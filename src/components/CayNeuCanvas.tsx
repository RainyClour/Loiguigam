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

interface TwinkleStar {
  x: number;
  y: number;
  r: number;
  phase: number;
  speed: number;
}

interface BlossomPetal {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vrot: number;
  flipPhase: number;
  flipSpeed: number;
  size: number;
  kind: 'mai' | 'dao';
  alpha: number;
}

interface Firefly {
  x: number;
  y: number;
  phase: number;
  speed: number;
  radius: number;
}

interface AmbientLantern {
  x: number;
  y: number;
  speed: number;
  size: number;
  phase: number;
  alpha: number;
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
  px: number;
  py: number;
  vx: number;
  vy: number;
  alpha: number;
  decay: number;
  color: string;
  size: number;
  gravity: number;
  drag: number;
  strobe: boolean;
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
  ['#fff5d6', '#ffd275', '#f59e3d', '#e44d3a'],
  ['#fff0f4', '#ffb3c6', '#ff6b8b', '#ffd875'],
  ['#ecfff7', '#7ee8b7', '#f7d47c', '#fff7e0'],
  ['#fff6dc', '#ffbe4f', '#e53e3e', '#ff8c5a'],
];

interface CoverRect {
  dx: number;
  dy: number;
  dw: number;
  dh: number;
}

/** Compute exact CSS object-fit: cover rectangle for a 16:9 artwork in world coordinates */
function getCoverRect(
  img: HTMLImageElement | null,
  viewW: number,
  viewH: number,
  anchorY = 0.85,
): CoverRect {
  const iw = img && img.naturalWidth > 0 ? img.naturalWidth : 1600;
  const ih = img && img.naturalHeight > 0 ? img.naturalHeight : 900;
  const scale = Math.max(viewW / iw, viewH / ih);
  const dw = iw * scale;
  const dh = ih * scale;
  const dx = (viewW - dw) * 0.5;
  const dy = (viewH - dh) * anchorY;
  return { dx, dy, dw, dh };
}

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
      const x = normX !== undefined ? normX * w : w * (0.16 + Math.random() * 0.68);
      const targetY = normY !== undefined ? normY * h : h * (0.13 + Math.random() * 0.25);
      rocketsRef.current.push({
        x,
        y: h * 0.88,
        vx: (Math.random() - 0.5) * 1.1,
        vy: -(9.2 + Math.random() * 3.4),
        targetY,
        hue: Math.floor(Math.random() * FIREWORK_PALETTES.length),
        trail: [],
      });
    };

    const explodeFirework = (x: number, y: number, paletteIdx: number) => {
      const colors = FIREWORK_PALETTES[paletteIdx % FIREWORK_PALETTES.length];
      const isWillow = Math.random() > 0.52;
      const count = isWillow ? 64 : 54;
      for (let i = 0; i < count; i += 1) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.12;
        const speed = isWillow
          ? 1.4 + Math.random() * 3.8
          : 2.2 + Math.random() * 3.4;
        sparksRef.current.push({
          x,
          y,
          px: x,
          py: y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          decay: isWillow ? 0.009 + Math.random() * 0.007 : 0.013 + Math.random() * 0.01,
          color: colors[i % colors.length],
          size: 1.4 + Math.random() * 1.6,
          gravity: isWillow ? 0.056 : 0.036,
          drag: isWillow ? 0.968 : 0.976,
          strobe: Math.random() > 0.62,
        });
      }
      // Subtle bright core flash sparks
      for (let i = 0; i < 14; i += 1) {
        const angle = (Math.PI * 2 * i) / 14;
        const speed = 0.8 + Math.random() * 1.2;
        sparksRef.current.push({
          x,
          y,
          px: x,
          py: y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          decay: 0.025,
          color: '#fff9e6',
          size: 2.1,
          gravity: 0.015,
          drag: 0.95,
          strobe: false,
        });
      }
      soundscape.playFireworkBloom();
    };

    useImperativeHandle(ref, () => ({
      zoomIn: () => {
        const cam = cameraRef.current;
        cam.targetZoom = Math.min(2.4, +(cam.targetZoom * 1.22).toFixed(2));
        onZoomChangeRef.current?.(cam.targetZoom);
      },
      zoomOut: () => {
        const cam = cameraRef.current;
        cam.targetZoom = Math.max(1, +(cam.targetZoom / 1.22).toFixed(2));
        if (cam.targetZoom <= 1.02) {
          cam.targetZoom = 1;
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
            spawnFirework(0.18 + Math.random() * 0.64, 0.12 + Math.random() * 0.24);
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

      // Load high-craft painterly Vietnamese Tet backdrops
      const cayNeuBg = new Image();
      let cayNeuBgReady = false;
      cayNeuBg.onload = () => {
        cayNeuBgReady = true;
      };
      cayNeuBg.src = '/art/cay-neu-backdrop.jpg';

      const denLongBg = new Image();
      let denLongBgReady = false;
      denLongBg.onload = () => {
        denLongBgReady = true;
      };
      denLongBg.src = '/art/den-long-backdrop.jpg';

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

      const stars: TwinkleStar[] = Array.from({ length: 65 }, () => ({
        x: Math.random(),
        y: Math.random() * 0.48,
        r: 0.7 + Math.random() * 1.3,
        phase: Math.random() * Math.PI * 2,
        speed: 0.8 + Math.random() * 1.6,
      }));

      const petals: BlossomPetal[] = Array.from({ length: 24 }, () => ({
        x: Math.random(),
        y: Math.random(),
        vx: 0.00014 + Math.random() * 0.0002,
        vy: 0.00026 + Math.random() * 0.00034,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.025,
        flipPhase: Math.random() * Math.PI * 2,
        flipSpeed: 0.018 + Math.random() * 0.025,
        size: 4.5 + Math.random() * 3.8,
        kind: Math.random() > 0.48 ? 'mai' : 'dao',
        alpha: 0.55 + Math.random() * 0.3,
      }));

      const fireflies: Firefly[] = Array.from({ length: 28 }, () => ({
        x: 0.08 + Math.random() * 0.84,
        y: 0.32 + Math.random() * 0.56,
        phase: Math.random() * Math.PI * 2,
        speed: 0.35 + Math.random() * 0.65,
        radius: 1.5 + Math.random() * 1.9,
      }));

      const distantLanterns: AmbientLantern[] = Array.from({ length: 18 }, () => ({
        x: 0.06 + Math.random() * 0.88,
        y: Math.random() * 0.62,
        speed: 0.000014 + Math.random() * 0.000016,
        size: 5 + Math.random() * 7,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.35 + Math.random() * 0.35,
      }));

      // Multi-touch pan & two-finger pinch-to-zoom handling
      const activePointers = new Map<number, { x: number; y: number }>();
      let isDragging = false;
      let dragMoved = false;
      let pinchUsed = false;
      let lastX = 0;
      let lastY = 0;
      let pointerDownX = 0;
      let pointerDownY = 0;
      let prevPinchDist = 0;
      let prevPinchMidX = 0;
      let prevPinchMidY = 0;
      let lastNotifiedZoom = 1;

      const notifyZoom = (z: number) => {
        const rounded = Math.round(z * 100) / 100;
        if (Math.abs(rounded - lastNotifiedZoom) >= 0.01) {
          lastNotifiedZoom = rounded;
          onZoomChangeRef.current?.(rounded);
        }
      };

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

      const getCurrentBackdropRect = (currentScene: 'cay-neu' | 'den-long'): CoverRect => {
        const img = currentScene === 'cay-neu' ? cayNeuBg : denLongBg;
        return getCoverRect(img, width, height, currentScene === 'cay-neu' ? 0.85 : 0.6);
      };

      const clampCameraTarget = (cam: typeof cameraRef.current) => {
        const bg = getCurrentBackdropRect(sceneRef.current);
        const z = cam.targetZoom;
        const maxX = Math.max(0, (width * 0.5 - bg.dx) * z - width * 0.5);
        const minX = Math.min(0, width * 0.5 - (bg.dx + bg.dw - width * 0.5) * z);
        const maxY = Math.max(0, (height * 0.5 - bg.dy) * z - height * 0.5);
        const minY = Math.min(0, height * 0.5 - (bg.dy + bg.dh - height * 0.5) * z);
        cam.targetX = Math.max(minX, Math.min(maxX, cam.targetX));
        cam.targetY = Math.max(minY, Math.min(maxY, cam.targetY));
      };

      const getPinchMetrics = () => {
        const pts = Array.from(activePointers.values());
        const p1 = pts[0];
        const p2 = pts[1];
        return {
          dist: Math.hypot(p1.x - p2.x, p1.y - p2.y),
          midX: (p1.x + p2.x) * 0.5,
          midY: (p1.y + p2.y) * 0.5,
        };
      };

      const handlePointerDown = (e: PointerEvent) => {
        activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        try {
          canvas.setPointerCapture(e.pointerId);
        } catch {
          // ignore synthetic pointer capture errors
        }

        if (activePointers.size === 1) {
          isDragging = true;
          dragMoved = false;
          pinchUsed = false;
          lastX = e.clientX;
          lastY = e.clientY;
          pointerDownX = e.clientX;
          pointerDownY = e.clientY;
        } else if (activePointers.size === 2) {
          isDragging = true;
          dragMoved = true;
          pinchUsed = true;
          const m = getPinchMetrics();
          prevPinchDist = Math.max(10, m.dist);
          prevPinchMidX = m.midX;
          prevPinchMidY = m.midY;
        }
      };

      const handlePointerMove = (e: PointerEvent) => {
        const rect = canvas.getBoundingClientRect();
        const sx = e.clientX - rect.left;
        const sy = e.clientY - rect.top;

        if (activePointers.has(e.pointerId)) {
          activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        }

        // Two-finger pinch-to-zoom + simultaneous midpoint pan
        if (activePointers.size >= 2) {
          const m = getPinchMetrics();
          const dist = Math.max(10, m.dist);
          if (prevPinchDist > 0) {
            const cam = cameraRef.current;
            const oldZoom = cam.targetZoom;
            const scaleFactor = dist / prevPinchDist;
            const newZoom = Math.max(1, Math.min(2.6, oldZoom * scaleFactor));

            const prevLocalX = prevPinchMidX - rect.left;
            const prevLocalY = prevPinchMidY - rect.top;
            const currLocalX = m.midX - rect.left;
            const currLocalY = m.midY - rect.top;
            const cx = width * 0.5;
            const cy = height * 0.5;

            // Keep the world point between the two fingers locked under the midpoint
            const wx = (prevLocalX - cx - cam.targetX) / oldZoom;
            const wy = (prevLocalY - cy - cam.targetY) / oldZoom;
            cam.targetZoom = newZoom;
            cam.targetX = currLocalX - cx - wx * newZoom;
            cam.targetY = currLocalY - cy - wy * newZoom;
            clampCameraTarget(cam);
            notifyZoom(newZoom);
          }
          prevPinchDist = dist;
          prevPinchMidX = m.midX;
          prevPinchMidY = m.midY;
          return;
        }

        // One-finger or mouse drag pan
        if (isDragging && activePointers.size === 1) {
          const dx = e.clientX - lastX;
          const dy = e.clientY - lastY;
          if (Math.hypot(e.clientX - pointerDownX, e.clientY - pointerDownY) > 6) {
            dragMoved = true;
          }
          lastX = e.clientX;
          lastY = e.clientY;
          const cam = cameraRef.current;
          cam.targetX += dx;
          cam.targetY += dy;
          clampCameraTarget(cam);
          canvas.style.cursor = 'grabbing';
          return;
        }

        const hit = findHitWish(sx, sy);
        hoveredIdRef.current = hit ? hit.wish.id : null;
        canvas.style.cursor = hit ? 'pointer' : 'grab';
      };

      const handlePointerUp = (e: PointerEvent) => {
        activePointers.delete(e.pointerId);
        if (canvas.hasPointerCapture(e.pointerId)) {
          canvas.releasePointerCapture(e.pointerId);
        }

        // Seamless handoff from 2-finger pinch back to 1-finger pan without jump
        if (activePointers.size === 1) {
          const remaining = Array.from(activePointers.values())[0];
          lastX = remaining.x;
          lastY = remaining.y;
          prevPinchDist = 0;
          isDragging = true;
          dragMoved = true;
          return;
        }

        if (activePointers.size >= 2) {
          const m = getPinchMetrics();
          prevPinchDist = Math.max(10, m.dist);
          prevPinchMidX = m.midX;
          prevPinchMidY = m.midY;
          return;
        }

        if (!isDragging) return;
        isDragging = false;
        prevPinchDist = 0;

        if (!dragMoved && !pinchUsed) {
          const rect = canvas.getBoundingClientRect();
          const sx = e.clientX - rect.left;
          const sy = e.clientY - rect.top;
          const hit = findHitWish(sx, sy);
          if (hit) {
            soundscape.playChime(0.14);
            onSelectWishRef.current(hit.wish);
          } else if (sy < height * 0.62) {
            const worldPt = screenToWorld(sx, sy);
            spawnFirework(
              Math.max(0.05, Math.min(0.95, worldPt.x / width)),
              Math.max(0.1, Math.min(0.65, worldPt.y / height)),
            );
          }
        }
        pinchUsed = false;
        canvas.style.cursor = hoveredIdRef.current ? 'pointer' : 'grab';
      };

      const handleWheel = (e: WheelEvent) => {
        e.preventDefault();
        const rect = canvas.getBoundingClientRect();
        const localX = e.clientX - rect.left;
        const localY = e.clientY - rect.top;
        const cx = width * 0.5;
        const cy = height * 0.5;

        const cam = cameraRef.current;
        const oldZoom = cam.targetZoom;
        const factor = e.deltaY < 0 ? 1.1 : 0.91;
        const newZoom = Math.max(1, Math.min(2.6, +(oldZoom * factor).toFixed(2)));

        // Anchor mouse-wheel zoom around cursor position
        const wx = (localX - cx - cam.targetX) / oldZoom;
        const wy = (localY - cy - cam.targetY) / oldZoom;
        cam.targetZoom = newZoom;
        cam.targetX = localX - cx - wx * newZoom;
        cam.targetY = localY - cy - wy * newZoom;
        clampCameraTarget(cam);
        notifyZoom(newZoom);
      };

      canvas.addEventListener('pointerdown', handlePointerDown);
      canvas.addEventListener('pointermove', handlePointerMove);
      canvas.addEventListener('pointerup', handlePointerUp);
      canvas.addEventListener('pointercancel', handlePointerUp);
      canvas.addEventListener('wheel', handleWheel, { passive: false });

      let lastAutoFirework = performance.now();
      let animId = 0;

      const drawWorldBackdrop = (
        t: number,
        currentScene: 'cay-neu' | 'den-long',
        bgRect: CoverRect,
      ) => {
        const bgImg = currentScene === 'cay-neu' ? cayNeuBg : denLongBg;
        const bgReady = currentScene === 'cay-neu' ? cayNeuBgReady : denLongBgReady;

        if (bgReady) {
          ctx.drawImage(bgImg, bgRect.dx, bgRect.dy, bgRect.dw, bgRect.dh);
        } else {
          const fallback = ctx.createLinearGradient(0, bgRect.dy, 0, bgRect.dy + bgRect.dh);
          fallback.addColorStop(0, '#0a1122');
          fallback.addColorStop(0.55, '#161b2e');
          fallback.addColorStop(1, '#140f14');
          ctx.fillStyle = fallback;
          ctx.fillRect(bgRect.dx, bgRect.dy, bgRect.dw, bgRect.dh);
        }

        // Twinkling starlight anchored to upper world sky
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (const s of stars) {
          const twinkle = 0.2 + 0.8 * Math.pow(Math.sin(t * 0.0014 * s.speed + s.phase), 2);
          ctx.fillStyle = `rgba(255, 240, 200, ${twinkle * 0.45})`;
          ctx.beginPath();
          ctx.arc(bgRect.dx + s.x * bgRect.dw, bgRect.dy + s.y * bgRect.dh, s.r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      };

      const drawScreenVignette = () => {
        const topVignette = ctx.createLinearGradient(0, 0, 0, height * 0.22);
        topVignette.addColorStop(0, 'rgba(7, 10, 18, 0.58)');
        topVignette.addColorStop(1, 'rgba(7, 10, 18, 0)');
        ctx.fillStyle = topVignette;
        ctx.fillRect(0, 0, width, height * 0.22);

        const bottomVignette = ctx.createLinearGradient(0, height * 0.82, 0, height);
        bottomVignette.addColorStop(0, 'rgba(8, 9, 14, 0)');
        bottomVignette.addColorStop(1, 'rgba(8, 9, 14, 0.48)');
        ctx.fillStyle = bottomVignette;
        ctx.fillRect(0, height * 0.82, width, height * 0.18);
      };

      const drawFireworks = () => {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';

        // Rockets with tapering luminous trails
        for (let i = rocketsRef.current.length - 1; i >= 0; i -= 1) {
          const r = rocketsRef.current[i];
          r.trail.push({ x: r.x, y: r.y });
          if (r.trail.length > 10) r.trail.shift();
          r.x += r.vx;
          r.y += r.vy;
          r.vy += 0.13;

          if (r.trail.length > 1) {
            for (let j = 1; j < r.trail.length; j += 1) {
              const ratio = j / r.trail.length;
              ctx.strokeStyle = `rgba(255, 224, 154, ${ratio * 0.65})`;
              ctx.lineWidth = ratio * 2.4;
              ctx.beginPath();
              ctx.moveTo(r.trail[j - 1].x, r.trail[j - 1].y);
              ctx.lineTo(r.trail[j].x, r.trail[j].y);
              ctx.stroke();
            }
          }

          if (r.y <= r.targetY || r.vy >= -0.7) {
            explodeFirework(r.x, r.y, r.hue);
            rocketsRef.current.splice(i, 1);
          }
        }

        // Sparks with streaked motion tails
        for (let i = sparksRef.current.length - 1; i >= 0; i -= 1) {
          const s = sparksRef.current[i];
          s.px = s.x;
          s.py = s.y;
          s.x += s.vx;
          s.y += s.vy;
          s.vx *= s.drag;
          s.vy = s.vy * s.drag + s.gravity;
          s.alpha -= s.decay;

          if (s.alpha <= 0.02) {
            sparksRef.current.splice(i, 1);
            continue;
          }

          const flicker = s.strobe && s.alpha < 0.45 ? (Math.sin(i * 19 + s.x) > 0 ? 1 : 0.25) : 1;
          ctx.globalAlpha = Math.max(0, s.alpha * flicker);
          ctx.strokeStyle = s.color;
          ctx.lineWidth = s.size;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(s.px, s.py);
          ctx.lineTo(s.x, s.y);
          ctx.stroke();

          ctx.fillStyle = '#fff9e8';
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.size * 0.55, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      };

      const drawBambooLeafSpray = (
        x: number,
        y: number,
        baseAngle: number,
        count: number,
        baseLen: number,
        swayRad: number,
      ) => {
        for (let j = 0; j < count; j += 1) {
          const spread = (j - (count - 1) / 2) * 0.21;
          const ang = baseAngle + spread + swayRad;
          const len = baseLen * (0.76 + (j % 3) * 0.14);
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(ang);
          const leafGrad = ctx.createLinearGradient(0, 0, len, 0);
          if (j % 2 === 0) {
            leafGrad.addColorStop(0, '#1e422b');
            leafGrad.addColorStop(0.55, '#3b7447');
            leafGrad.addColorStop(1, '#68a666');
          } else {
            leafGrad.addColorStop(0, '#153120');
            leafGrad.addColorStop(0.6, '#2b5836');
            leafGrad.addColorStop(1, '#4f8552');
          }
          ctx.fillStyle = leafGrad;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.bezierCurveTo(len * 0.3, -len * 0.14, len * 0.72, -len * 0.1, len, 0);
          ctx.bezierCurveTo(len * 0.72, len * 0.1, len * 0.3, len * 0.14, 0, 0);
          ctx.fill();
          // Central leaf vein highlight
          ctx.strokeStyle = 'rgba(182, 224, 152, 0.28)';
          ctx.lineWidth = 0.7;
          ctx.beginPath();
          ctx.moveTo(4, 0);
          ctx.lineTo(len * 0.82, 0);
          ctx.stroke();
          ctx.restore();
        }
      };

      const drawCayNeuScene = (t: number, bgRect: CoverRect) => {
        const isNarrow = width < 680;
        const cx = bgRect.dx + bgRect.dw * 0.5;
        // Plant base firmly on the paved courtyard stone tiles (below the stone railings)
        const baseY = bgRect.dy + bgRect.dh * 0.905;
        // Keep glowing silk pinnacle lantern cleanly below the top navigation bar
        const topY = Math.max(bgRect.dy + bgRect.dh * 0.24, isNarrow ? 176 : 128);
        const poleHeight = Math.max(220, baseY - topY);
        const sway = Math.sin(t * 0.0011) * 6.5;

        // Warm grounded contact shadow blending into the stone courtyard tiles
        ctx.save();
        const shadowGrad = ctx.createRadialGradient(cx, baseY + 6, 6, cx, baseY + 6, 78);
        shadowGrad.addColorStop(0, 'rgba(6, 5, 8, 0.72)');
        shadowGrad.addColorStop(0.55, 'rgba(6, 5, 8, 0.34)');
        shadowGrad.addColorStop(1, 'rgba(6, 5, 8, 0)');
        ctx.fillStyle = shadowGrad;
        ctx.beginPath();
        ctx.ellipse(cx, baseY + 6, 78, 18, 0, 0, Math.PI * 2);
        ctx.fill();

        // Carved stone collar anchoring the bamboo pole into the courtyard
        const stoneGrad = ctx.createLinearGradient(cx - 28, baseY - 12, cx + 28, baseY + 10);
        stoneGrad.addColorStop(0, '#504b46');
        stoneGrad.addColorStop(0.45, '#8a7f70');
        stoneGrad.addColorStop(1, '#312c2a');
        ctx.fillStyle = stoneGrad;
        ctx.beginPath();
        ctx.moveTo(cx - 24, baseY + 6);
        ctx.quadraticCurveTo(cx - 20, baseY - 10, cx - 12, baseY - 12);
        ctx.lineTo(cx + 12, baseY - 12);
        ctx.quadraticCurveTo(cx + 20, baseY - 10, cx + 24, baseY + 6);
        ctx.quadraticCurveTo(cx, baseY + 14, cx - 24, baseY + 6);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = 'rgba(232, 198, 134, 0.35)';
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.restore();

        // Subtle warm golden sanctuary rim light behind the upper Cây Nêu
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const aura = ctx.createRadialGradient(
          cx,
          topY + poleHeight * 0.16,
          8,
          cx,
          topY + poleHeight * 0.16,
          Math.min(width, height) * 0.34,
        );
        aura.addColorStop(0, 'rgba(255, 210, 122, 0.24)');
        aura.addColorStop(0.45, 'rgba(214, 96, 54, 0.08)');
        aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(cx, topY + poleHeight * 0.16, Math.min(width, height) * 0.34, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Segmented organic bamboo pole with cylindrical shading & warm rim light
        const segments = 13;
        const getPolePoint = (ratio: number) => {
          const bend = Math.pow(ratio, 1.85) * sway;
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
          const w0 = 15 - r0 * 7.5;
          const w1 = 15 - r1 * 7.5;

          const grad = ctx.createLinearGradient(p0.x - w0 * 0.55, 0, p0.x + w0 * 0.55, 0);
          grad.addColorStop(0, '#142d1d');
          grad.addColorStop(0.28, '#2d5c39');
          grad.addColorStop(0.58, '#5f995f');
          grad.addColorStop(0.8, '#95c481');
          grad.addColorStop(1, '#263f26');

          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.moveTo(p0.x - w0 * 0.5, p0.y);
          ctx.lineTo(p1.x - w1 * 0.5, p1.y);
          ctx.lineTo(p1.x + w1 * 0.5, p1.y);
          ctx.lineTo(p0.x + w0 * 0.5, p0.y);
          ctx.closePath();
          ctx.fill();

          // Authentic double-rimmed bamboo node (đốt tre)
          ctx.strokeStyle = 'rgba(20, 38, 22, 0.72)';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(p1.x - w1 * 0.58, p1.y + 1);
          ctx.lineTo(p1.x + w1 * 0.58, p1.y + 1);
          ctx.stroke();

          ctx.strokeStyle = 'rgba(229, 206, 138, 0.78)';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(p1.x - w1 * 0.55, p1.y - 0.6);
          ctx.lineTo(p1.x + w1 * 0.55, p1.y - 0.6);
          ctx.stroke();
        }

        // Lush layered bamboo crown fronds at top
        const crown = getPolePoint(0.95);
        const frondSpecs = [
          { dx: -10, dy: 12, ang: -2.42, count: 6, len: 52 },
          { dx: 10, dy: 10, ang: -0.72, count: 6, len: 52 },
          { dx: -5, dy: -6, ang: -1.96, count: 5, len: 42 },
          { dx: 6, dy: -5, ang: -1.16, count: 5, len: 42 },
          { dx: -14, dy: 34, ang: 2.55, count: 5, len: 44 },
          { dx: 14, dy: 36, ang: 0.52, count: 5, len: 44 },
        ];
        frondSpecs.forEach((f, idx) => {
          const flutter = Math.sin(t * 0.0018 + idx * 1.1) * 0.07;
          drawBambooLeafSpray(crown.x + f.dx, crown.y + f.dy, f.ang, f.count, f.len, flutter);
        });

        // Woven bamboo cross-ring (vòng tre) & terracotta wind chimes (khánh đất)
        const ringPt = getPolePoint(0.84);
        const ringRx = Math.min(108, width * 0.145);
        ctx.save();
        ctx.strokeStyle = '#c99b4f';
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.ellipse(ringPt.x, ringPt.y, ringRx, 13, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(255, 232, 168, 0.55)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(ringPt.x, ringPt.y - 1, ringRx - 2, 11, 0, Math.PI, Math.PI * 2);
        ctx.stroke();

        [-0.86, -0.46, 0.46, 0.86].forEach((pos, idx) => {
          const hx = ringPt.x + pos * ringRx;
          const hy = ringPt.y + 7;
          const cSway = Math.sin(t * 0.0024 + idx * 1.3) * 4.5;
          ctx.strokeStyle = 'rgba(235, 194, 116, 0.85)';
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.moveTo(hx, hy);
          ctx.lineTo(hx + cSway, hy + 26);
          ctx.stroke();

          // Khánh đất chime with warm terracotta shading
          const clayGrad = ctx.createLinearGradient(hx + cSway - 8, hy + 26, hx + cSway + 8, hy + 38);
          clayGrad.addColorStop(0, '#dc7b4a');
          clayGrad.addColorStop(1, '#8c3d22');
          ctx.fillStyle = clayGrad;
          ctx.beginPath();
          ctx.moveTo(hx + cSway - 8, hy + 26);
          ctx.quadraticCurveTo(hx + cSway, hy + 20, hx + cSway + 8, hy + 26);
          ctx.lineTo(hx + cSway + 5.5, hy + 36);
          ctx.quadraticCurveTo(hx + cSway, hy + 32, hx + cSway - 5.5, hy + 36);
          ctx.closePath();
          ctx.fill();

          // Red silk tassel
          ctx.strokeStyle = '#d4362a';
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(hx + cSway, hy + 35);
          ctx.lineTo(hx + cSway * 1.25, hy + 49);
          ctx.stroke();
        });
        ctx.restore();

        // Flowing Ceremonial Crimson Pennant (Phướn đỏ) with subtle silk fold lighting
        const pennantTop = getPolePoint(0.82);
        const pennantWave = Math.sin(t * 0.002) * 7.5;
        ctx.save();
        ctx.translate(pennantTop.x + 20, pennantTop.y + 10);
        ctx.shadowColor = 'rgba(0, 0, 0, 0.42)';
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(28, 0);
        ctx.quadraticCurveTo(32 + pennantWave, 62, 26 + pennantWave * 1.25, 122);
        ctx.lineTo(14 + pennantWave * 1.25, 111);
        ctx.lineTo(2 + pennantWave * 1.25, 122);
        ctx.quadraticCurveTo(6 + pennantWave, 62, 0, 0);
        ctx.closePath();
        const pGrad = ctx.createLinearGradient(0, 0, 28, 122);
        pGrad.addColorStop(0, '#c82b23');
        pGrad.addColorStop(0.5, '#9d1d18');
        pGrad.addColorStop(1, '#6f1210');
        ctx.fillStyle = pGrad;
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.strokeStyle = '#e8c170';
        ctx.lineWidth = 1.3;
        ctx.stroke();

        ctx.fillStyle = '#fce3a6';
        ctx.font = '600 12px "Cormorant Garamond", serif';
        ctx.textAlign = 'center';
        ['X', 'U', 'Â', 'N', '·', 'S', 'S', 'C'].forEach((ch, idx) => {
          ctx.fillText(ch, 14 + pennantWave * (idx / 8.5), 20 + idx * 12);
        });
        ctx.restore();

        // Pleated Silk Pinnacle Lantern (Đèn lồng lụa Hội An trên đỉnh cây nêu)
        const peak = getPolePoint(1.0);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const lanternGlow = ctx.createRadialGradient(peak.x, peak.y - 12, 4, peak.x, peak.y - 12, 86);
        lanternGlow.addColorStop(0, 'rgba(255, 224, 138, 0.78)');
        lanternGlow.addColorStop(0.38, 'rgba(236, 132, 48, 0.28)');
        lanternGlow.addColorStop(1, 'rgba(236, 132, 48, 0)');
        ctx.fillStyle = lanternGlow;
        ctx.beginPath();
        ctx.arc(peak.x, peak.y - 12, 86, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        ctx.save();
        ctx.translate(peak.x, peak.y - 14);
        const lGrad = ctx.createRadialGradient(0, 0, 2, 0, 0, 24);
        lGrad.addColorStop(0, '#fff7d6');
        lGrad.addColorStop(0.45, '#f29f38');
        lGrad.addColorStop(0.85, '#c93322');
        lGrad.addColorStop(1, '#7e1812');
        ctx.fillStyle = lGrad;
        ctx.beginPath();
        ctx.ellipse(0, 0, 19, 21, 0, 0, Math.PI * 2);
        ctx.fill();

        // Curved pleated silk lantern ribs
        ctx.strokeStyle = 'rgba(255, 220, 142, 0.5)';
        ctx.lineWidth = 1;
        [-10, -4, 4, 10].forEach((rx) => {
          ctx.beginPath();
          ctx.ellipse(0, 0, Math.abs(rx), 20.5, 0, rx < 0 ? Math.PI * 0.5 : -Math.PI * 0.5, rx < 0 ? Math.PI * 1.5 : Math.PI * 0.5);
          ctx.stroke();
        });
        ctx.strokeStyle = '#f5cb75';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.ellipse(0, 0, 19, 21, 0, 0, Math.PI * 2);
        ctx.stroke();

        // Carved lacquer top & bottom caps + golden ring
        ctx.fillStyle = '#2d1510';
        ctx.beginPath();
        ctx.roundRect(-9, -24, 18, 5, 2);
        ctx.roundRect(-9, 19, 18, 5, 2);
        ctx.fill();
        ctx.strokeStyle = '#f2c977';
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.restore();

        // Natural catenary golden silk wishing garlands radiating gently from Cây Nêu
        const tierCount = 3;
        const spreadBase = Math.min(width * 0.43, 470);
        const tierAnchors = [
          { poleRatio: 0.76, span: spreadBase * 0.74, dropY: 44 },
          { poleRatio: 0.6, span: spreadBase * 0.98, dropY: 56 },
          { poleRatio: 0.43, span: spreadBase * 0.88, dropY: 46 },
        ];

        tierAnchors.forEach((tier, tIdx) => {
          const anchor = getPolePoint(tier.poleRatio);
          [-1, 1].forEach((dir) => {
            const endX = anchor.x + dir * tier.span;
            const endY = anchor.y + tier.dropY + Math.sin(t * 0.0014 + tIdx) * 3.5;
            const ctrlX = anchor.x + dir * tier.span * 0.5;
            const ctrlY = anchor.y + tier.dropY * 0.98;

            ctx.strokeStyle = 'rgba(242, 206, 134, 0.42)';
            ctx.lineWidth = 1.3;
            ctx.beginPath();
            ctx.moveTo(anchor.x, anchor.y);
            ctx.quadraticCurveTo(ctrlX, ctrlY, endX, endY);
            ctx.stroke();

            // Warm volumetric fairy light dots along cable
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            for (let k = 1; k <= 5; k += 1) {
              const u = k / 6;
              const lx =
                (1 - u) * (1 - u) * anchor.x + 2 * (1 - u) * u * ctrlX + u * u * endX;
              const ly =
                (1 - u) * (1 - u) * anchor.y + 2 * (1 - u) * u * ctrlY + u * u * endY;
              const pulse = 0.55 + 0.45 * Math.sin(t * 0.0035 + k * 1.4 + tIdx);
              const fGlow = ctx.createRadialGradient(lx, ly, 0.5, lx, ly, 9);
              fGlow.addColorStop(0, `rgba(255, 240, 186, ${pulse * 0.9})`);
              fGlow.addColorStop(1, 'rgba(255, 196, 86, 0)');
              ctx.fillStyle = fGlow;
              ctx.beginPath();
              ctx.arc(lx, ly, 9, 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.restore();
          });
        });

        // Position & render handcrafted Tanzaku wish slips
        const list = wishesRef.current.slice(0, 60);
        const boxes: HitBox[] = [];

        list.forEach((wish, idx) => {
          const tierIdx = idx % tierCount;
          const side = idx % 2 === 0 ? -1 : 1;
          const slotInHalf = Math.floor(idx / (tierCount * 2));
          const maxSlotsPerHalf = Math.max(3, Math.ceil(list.length / (tierCount * 2)));
          const u = Math.min(0.94, 0.17 + ((slotInHalf + 0.45) / maxSlotsPerHalf) * 0.77);

          const tier = tierAnchors[tierIdx];
          const anchor = getPolePoint(tier.poleRatio);
          const endX = anchor.x + side * tier.span;
          const endY = anchor.y + tier.dropY + Math.sin(t * 0.0014 + tierIdx) * 3.5;
          const ctrlX = anchor.x + side * tier.span * 0.5;
          const ctrlY = anchor.y + tier.dropY * 0.98;

          const attachX =
            (1 - u) * (1 - u) * anchor.x + 2 * (1 - u) * u * ctrlX + u * u * endX;
          const attachY =
            (1 - u) * (1 - u) * anchor.y + 2 * (1 - u) * u * ctrlY + u * u * endY;

          const seed = hashString(wish.id);
          const cordLen = 14 + seed * 16;
          const isHovered = hoveredIdRef.current === wish.id;
          const isHighlighted = highlightedRef.current === wish.id;
          const slipW = wish.pinned || isHighlighted ? 70 : 58;
          const slipH = wish.pinned || isHighlighted ? 104 : 88;
          const slipAngle =
            Math.sin(t * 0.0018 + seed * 12) * (isHovered ? 0.025 : 0.068);

          const worldX = attachX + Math.sin(slipAngle) * (cordLen + slipH * 0.45);
          const worldY = attachY + cordLen + slipH * 0.48;
          const palette = CARD_PALETTES[wish.cardColor] || CARD_PALETTES.vermilion;

          // Hanging silk string
          ctx.strokeStyle = 'rgba(244, 206, 128, 0.8)';
          ctx.lineWidth = 1.15;
          ctx.beginPath();
          ctx.moveTo(attachX, attachY);
          ctx.lineTo(attachX + Math.sin(slipAngle) * cordLen, attachY + cordLen);
          ctx.stroke();

          ctx.save();
          ctx.translate(attachX + Math.sin(slipAngle) * cordLen, attachY + cordLen);
          ctx.rotate(slipAngle);

          ctx.shadowColor = isHighlighted
            ? 'rgba(255, 224, 130, 0.85)'
            : isHovered
              ? palette.glow
              : 'rgba(0, 0, 0, 0.48)';
          ctx.shadowBlur = isHovered || isHighlighted ? 22 : 10;
          ctx.shadowOffsetY = 4;

          const slipGrad = ctx.createLinearGradient(0, 0, slipW * 0.3, slipH);
          slipGrad.addColorStop(0, palette.bg);
          slipGrad.addColorStop(1, palette.bgEnd);
          ctx.fillStyle = slipGrad;
          ctx.beginPath();
          ctx.roundRect(-slipW / 2, 0, slipW, slipH, 6);
          ctx.fill();

          ctx.shadowBlur = 0;
          ctx.shadowOffsetY = 0;

          // Fine gold leaf inner trim
          ctx.strokeStyle = isHovered || isHighlighted ? '#fff0bd' : palette.border;
          ctx.lineWidth = isHovered || isHighlighted ? 1.8 : 1.1;
          ctx.beginPath();
          ctx.roundRect(-slipW / 2 + 3.5, 3.5, slipW - 7, slipH - 7, 3.5);
          ctx.stroke();

          // Punched top hole + tiny crimson silk knot
          ctx.fillStyle = '#0d111a';
          ctx.beginPath();
          ctx.arc(0, 8.5, 2.4, 0, Math.PI * 2);
          ctx.fill();

          // Emoji emblem
          ctx.font = `${wish.pinned ? 21 : 18}px sans-serif`;
          ctx.textAlign = 'center';
          ctx.fillText(wish.emoji || '🎋', 0, 32);

          // Crisp snippet line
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
          ctx.fillText(shortAuthor, 0, slipH - 12);

          if (wish.pinned) {
            ctx.fillStyle = '#ffe599';
            ctx.font = '10px sans-serif';
            ctx.fillText('★', slipW / 2 - 9, 14);
          }

          // Swaying crimson silk tassel
          ctx.strokeStyle = '#d4362a';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(0, slipH);
          ctx.lineTo(Math.sin(t * 0.0038 + seed * 8) * 3, slipH + 12);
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

      const drawLanternScene = (t: number, bgRect: CoverRect) => {
        const horizonY = bgRect.dy + bgRect.dh * 0.69;
        const riverBottom = bgRect.dy + bgRect.dh;

        // Animated shimmering golden water glints across the painted river surface
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 24; i += 1) {
          const prog = i / 24;
          const ry = horizonY + 12 + prog * (riverBottom - horizonY - 20);
          const rw = 26 + prog * 95;
          const rx =
            bgRect.dx + bgRect.dw * (0.08 + ((i * 37) % 84) / 100) + Math.sin(t * 0.0012 + i * 1.9) * 22;
          const shimmer = 0.25 + 0.75 * Math.pow(Math.sin(t * 0.0022 + i * 2.1), 2);
          ctx.strokeStyle = `rgba(255, 214, 134, ${shimmer * 0.14})`;
          ctx.lineWidth = 1.2 + prog * 1.1;
          ctx.beginPath();
          ctx.moveTo(rx - rw * 0.5, ry);
          ctx.lineTo(rx + rw * 0.5, ry);
          ctx.stroke();
        }

        // Distant soft hazy lanterns drifting upward for rich atmospheric depth
        for (const dl of distantLanterns) {
          const cycle = (dl.y - t * dl.speed + 10) % 0.64;
          const lx = dl.x * width + Math.sin(t * 0.0009 + dl.phase) * 14;
          const ly = horizonY - 12 - cycle * horizonY;
          const g = ctx.createRadialGradient(lx, ly, 0.5, lx, ly, dl.size * 2.2);
          g.addColorStop(0, `rgba(255, 224, 148, ${dl.alpha})`);
          g.addColorStop(0.5, `rgba(232, 114, 52, ${dl.alpha * 0.45})`);
          g.addColorStop(1, 'rgba(232, 114, 52, 0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(lx, ly, dl.size * 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();

        // Foreground clickable glowing sky lanterns representing every wish
        const list = wishesRef.current.slice(0, 60);
        const boxes: HitBox[] = [];

        list.forEach((wish, idx) => {
          const seed = hashString(wish.id);
          const seed2 = hashString(`${wish.id}_y`);
          const cols = Math.max(4, Math.ceil(Math.sqrt(Math.max(list.length, 6)) * 1.45));
          const col = idx % cols;
          const row = Math.floor(idx / cols);

          const baseX = width * (0.1 + ((col + 0.5) / cols) * 0.8) + (seed - 0.5) * 48;
          const driftCycle = (t * 0.000016 * (0.7 + seed * 0.6) + seed2 + row * 0.19) % 1;
          const lanternY = horizonY - 26 - driftCycle * (horizonY - 96);
          const lanternX = baseX + Math.sin(t * 0.001 + seed * 10) * 16;

          const isHovered = hoveredIdRef.current === wish.id;
          const isHighlighted = highlightedRef.current === wish.id;
          const scale = 0.84 + (1 - driftCycle) * 0.34 + (isHovered || isHighlighted ? 0.14 : 0);
          const lw = 54 * scale;
          const lh = 68 * scale;
          const tilt = Math.sin(t * 0.0016 + seed * 7) * 0.055;

          const palette = CARD_PALETTES[wish.cardColor] || CARD_PALETTES.gold;
          const flicker = 0.88 + 0.12 * Math.sin(t * 0.01 + seed * 20);

          // Shimmering water reflection on the painted river
          const reflectY = horizonY + (horizonY - lanternY) * 0.42;
          if (reflectY < height) {
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            const refGrad = ctx.createRadialGradient(
              lanternX,
              reflectY,
              2,
              lanternX,
              reflectY,
              lw * 0.95,
            );
            refGrad.addColorStop(0, `rgba(255, 206, 112, ${0.26 * flicker})`);
            refGrad.addColorStop(1, 'rgba(255, 198, 96, 0)');
            ctx.fillStyle = refGrad;
            ctx.beginPath();
            ctx.ellipse(lanternX, reflectY, lw * 0.95, 11, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }

          // Additive warm atmospheric lantern halo
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          const halo = ctx.createRadialGradient(
            lanternX,
            lanternY,
            4,
            lanternX,
            lanternY,
            lw * 1.6,
          );
          halo.addColorStop(0, `rgba(255, 222, 142, ${0.46 * flicker})`);
          halo.addColorStop(0.5, `rgba(232, 122, 52, ${0.16 * flicker})`);
          halo.addColorStop(1, 'rgba(232, 122, 52, 0)');
          ctx.fillStyle = halo;
          ctx.beginPath();
          ctx.arc(lanternX, lanternY, lw * 1.6, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();

          ctx.save();
          ctx.translate(lanternX, lanternY);
          ctx.rotate(tilt);

          // Translucent ribbed Kongming sky lantern body
          const bodyGrad = ctx.createRadialGradient(0, lh * 0.18, 2, 0, 0, lh * 0.72);
          bodyGrad.addColorStop(0, '#fff9db');
          bodyGrad.addColorStop(0.38, '#f8be5c');
          bodyGrad.addColorStop(0.75, palette.bg);
          bodyGrad.addColorStop(1, palette.bgEnd);

          ctx.fillStyle = bodyGrad;
          ctx.beginPath();
          ctx.moveTo(-lw * 0.32, lh * 0.44);
          ctx.quadraticCurveTo(-lw * 0.54, -lh * 0.08, -lw * 0.35, -lh * 0.48);
          ctx.quadraticCurveTo(0, -lh * 0.58, lw * 0.35, -lh * 0.48);
          ctx.quadraticCurveTo(lw * 0.54, -lh * 0.08, lw * 0.32, lh * 0.44);
          ctx.closePath();
          ctx.fill();

          // Delicate paper lantern ribs
          ctx.strokeStyle = 'rgba(255, 236, 178, 0.35)';
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(-lw * 0.15, -lh * 0.5);
          ctx.quadraticCurveTo(-lw * 0.24, 0, -lw * 0.14, lh * 0.43);
          ctx.moveTo(lw * 0.15, -lh * 0.5);
          ctx.quadraticCurveTo(lw * 0.24, 0, lw * 0.14, lh * 0.43);
          ctx.stroke();

          ctx.strokeStyle = isHovered || isHighlighted ? '#fff3c4' : palette.border;
          ctx.lineWidth = isHovered || isHighlighted ? 2 : 1.05;
          ctx.beginPath();
          ctx.moveTo(-lw * 0.32, lh * 0.44);
          ctx.quadraticCurveTo(-lw * 0.54, -lh * 0.08, -lw * 0.35, -lh * 0.48);
          ctx.quadraticCurveTo(0, -lh * 0.58, lw * 0.35, -lh * 0.48);
          ctx.quadraticCurveTo(lw * 0.54, -lh * 0.08, lw * 0.32, lh * 0.44);
          ctx.closePath();
          ctx.stroke();

          // Dark bamboo burner wire rim + dancing warm flame
          ctx.strokeStyle = 'rgba(54, 24, 16, 0.72)';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.ellipse(0, lh * 0.44, lw * 0.32, 4.2, 0, 0, Math.PI * 2);
          ctx.stroke();

          ctx.fillStyle = `rgba(255, 246, 198, ${0.95 * flicker})`;
          ctx.beginPath();
          ctx.ellipse(0, lh * 0.41, lw * 0.16, 4.2 * flicker, 0, 0, Math.PI * 2);
          ctx.fill();

          // Emoji & author label
          ctx.font = `${Math.round(17 * scale)}px sans-serif`;
          ctx.textAlign = 'center';
          ctx.fillText(wish.emoji || '🏮', 0, -2);

          ctx.fillStyle = '#fff9eb';
          ctx.font = `600 ${Math.max(8, Math.round(9 * scale))}px "Be Vietnam Pro", sans-serif`;
          const shortName =
            wish.authorName.length > 9 ? `${wish.authorName.slice(0, 8)}…` : wish.authorName;
          ctx.fillText(shortName, 0, lh * 0.25);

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
        // Delicate curved blossom petals (not flat solid ovals)
        for (const p of petals) {
          p.x += p.vx + Math.sin(t * 0.0009 + p.rot) * 0.0001;
          p.y += p.vy;
          p.rot += p.vrot;
          p.flipPhase += p.flipSpeed;
          if (p.y > 1.05) {
            p.y = -0.05;
            p.x = Math.random();
          }
          if (p.x > 1.05) p.x = -0.05;

          const flipScale = 0.35 + 0.65 * Math.abs(Math.cos(p.flipPhase));
          ctx.save();
          ctx.translate(p.x * width, p.y * height);
          ctx.rotate(p.rot);
          ctx.scale(1, flipScale);
          ctx.globalAlpha = p.alpha;

          const pGrad = ctx.createLinearGradient(-p.size, 0, p.size, 0);
          if (p.kind === 'mai') {
            pGrad.addColorStop(0, '#ffe899');
            pGrad.addColorStop(1, '#f2b830');
          } else {
            pGrad.addColorStop(0, '#ffdbe6');
            pGrad.addColorStop(1, '#f28ca8');
          }
          ctx.fillStyle = pGrad;
          ctx.beginPath();
          ctx.moveTo(-p.size * 0.8, 0);
          ctx.bezierCurveTo(
            -p.size * 0.3,
            -p.size * 0.68,
            p.size * 0.55,
            -p.size * 0.55,
            p.size * 0.85,
            -p.size * 0.1,
          );
          ctx.quadraticCurveTo(p.size * 0.55, 0, p.size * 0.85, p.size * 0.1);
          ctx.bezierCurveTo(
            p.size * 0.55,
            p.size * 0.55,
            -p.size * 0.3,
            p.size * 0.68,
            -p.size * 0.8,
            0,
          );
          ctx.fill();
          ctx.restore();
        }

        // Soft luminous golden fireflies (additive volumetric glow)
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (const f of fireflies) {
          const glow = 0.2 + 0.8 * Math.pow(Math.sin(t * 0.0018 * f.speed + f.phase), 2);
          const fx = (f.x + Math.sin(t * 0.00045 * f.speed + f.phase) * 0.025) * width;
          const fy = (f.y + Math.cos(t * 0.00055 * f.speed + f.phase) * 0.02) * height;
          const g = ctx.createRadialGradient(fx, fy, 0.4, fx, fy, f.radius * 4.2);
          g.addColorStop(0, `rgba(255, 240, 178, ${glow * 0.85})`);
          g.addColorStop(0.45, `rgba(245, 190, 82, ${glow * 0.32})`);
          g.addColorStop(1, 'rgba(245, 190, 82, 0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(fx, fy, f.radius * 4.2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      };

      const render = (t: number) => {
        const cam = cameraRef.current;
        clampCameraTarget(cam);
        cam.zoom += (cam.targetZoom - cam.zoom) * 0.14;
        cam.x += (cam.targetX - cam.x) * 0.14;
        cam.y += (cam.targetY - cam.y) * 0.14;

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

        const currentScene = sceneRef.current;
        const bgRect = getCurrentBackdropRect(currentScene);

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.fillStyle = '#090d18';
        ctx.fillRect(0, 0, width, height);

        // Unified 1:1 world camera: painted ground and Cây Nêu move & zoom together seamlessly
        ctx.save();
        ctx.translate(width / 2 + cam.x, height / 2 + cam.y);
        ctx.scale(cam.zoom, cam.zoom);
        ctx.translate(-width / 2, -height / 2);

        drawWorldBackdrop(t, currentScene, bgRect);
        drawFireworks();

        if (currentScene === 'cay-neu') {
          drawCayNeuScene(t, bgRect);
        } else {
          drawLanternScene(t, bgRect);
        }

        ctx.restore();

        drawScreenVignette();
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
