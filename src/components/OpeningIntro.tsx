import React, { useEffect, useRef, useState } from 'react';
import { createTimeline, stagger } from 'animejs';
import { soundscape } from '../audio';

interface OpeningIntroProps {
  onComplete: () => void;
}

type IntroPhase = 'loading' | 'explode' | 'exit';

interface SparkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  alpha: number;
  decay: number;
  gravity: number;
  drag: number;
  twinkle?: boolean;
  kind: 'spark' | 'confetti' | 'petal' | 'dust';
  rotation: number;
  vRot: number;
  width?: number;
  height?: number;
}

interface ShockRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  color: string;
  lineWidth: number;
}

interface MiniLantern {
  x: number;
  y: number;
  vy: number;
  vx: number;
  size: number;
  swayOffset: number;
  alpha: number;
}

interface StarDot {
  x: number;
  y: number;
  r: number;
  phase: number;
  speed: number;
}

const FIREWORK_PALETTES = [
  ['#fff4cf', '#f7cf74', '#f29f3d', '#e44b36'],
  ['#fff0f4', '#ff9eb5', '#ff5e7e', '#ffd166'],
  ['#e9fff6', '#6ee7b7', '#f6d379', '#fff7e0'],
  ['#fff5d6', '#ffbe4f', '#e63946', '#ff7b54'],
];

const LOADING_DURATION_MS = 5200;
const EXPLODE_HOLD_MS = 2500;
const EXIT_DURATION_MS = 560;

function getLoadingCaption(pct: number): string {
  if (pct < 32) return 'Bé dê đang dọn sân treo Cây Nêu...';
  if (pct < 68) return 'Đang thắp đèn lồng và gom lời chúc...';
  if (pct < 95) return 'Sắp chạm đích, chuẩn bị nổ pháo hoa...';
  return 'Chạm đích';
}

/** Hand-crafted cute chibi Tet goat with animated trotting legs, scarf & golden bell */
const CuteRunningGoat: React.FC<{ celebrating?: boolean }> = ({ celebrating = false }) => (
  <svg
    className={`cute-goat-svg ${celebrating ? 'celebrating' : 'running'}`}
    viewBox="0 0 96 86"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    {/* Soft ground shadow */}
    <ellipse className="goat-shadow" cx="46" cy="79" rx="22" ry="4.5" fill="rgba(0,0,0,0.42)" />

    <g className="goat-body-bob">
      {/* Back legs (behind body) */}
      <g className="goat-leg leg-back-far">
        <path
          d="M31 57 L26 73"
          stroke="#e8dcc8"
          strokeWidth="6.5"
          strokeLinecap="round"
        />
        <path d="M25.2 71.5 L27.6 74.5" stroke="#5a3c28" strokeWidth="5.5" strokeLinecap="round" />
      </g>
      <g className="goat-leg leg-front-far">
        <path
          d="M54 57 L60 73"
          stroke="#e8dcc8"
          strokeWidth="6.5"
          strokeLinecap="round"
        />
        <path d="M59.2 71.5 L61.8 74.2" stroke="#5a3c28" strokeWidth="5.5" strokeLinecap="round" />
      </g>

      {/* Fluffy wagging tail */}
      <g className="goat-tail">
        <path
          d="M23 47 C15 44, 13 35, 19 35 C23 35, 25 40, 26 44 Z"
          fill="#fff8ec"
          stroke="#f0dec2"
          strokeWidth="1.5"
        />
      </g>

      {/* Chubby fluffy cloud body */}
      <path
        d="M24 46 C23 35, 33 30, 44 31 C55 31, 63 36, 63 47 C63 58, 54 63, 43 63 C31 63, 24 57, 24 46 Z"
        fill="#fffaf0"
        stroke="#ecd7b7"
        strokeWidth="1.8"
      />
      {/* Cute fluffy wool puffs on back */}
      <circle cx="33" cy="36" r="7" fill="#fffaf0" />
      <circle cx="43" cy="34" r="8" fill="#fffaf0" />
      <circle cx="52" cy="36" r="7" fill="#fffaf0" />
      {/* Warm belly shading */}
      <path
        d="M29 55 C35 61, 51 61, 58 55"
        stroke="#f3e2c7"
        strokeWidth="3.5"
        strokeLinecap="round"
        opacity="0.7"
      />

      {/* Front legs (in front of body) */}
      <g className="goat-leg leg-back-near">
        <path
          d="M35 58 L31 74"
          stroke="#fff6e7"
          strokeWidth="6.8"
          strokeLinecap="round"
        />
        <path d="M30.2 72.5 L32.6 75.5" stroke="#4a2f1d" strokeWidth="5.8" strokeLinecap="round" />
      </g>
      <g className="goat-leg leg-front-near">
        <path
          d="M50 58 L56 74"
          stroke="#fff6e7"
          strokeWidth="6.8"
          strokeLinecap="round"
        />
        <path d="M55.2 72.5 L57.8 75.2" stroke="#4a2f1d" strokeWidth="5.8" strokeLinecap="round" />
      </g>

      {/* Festive crimson Tet scarf + fluttering ribbon */}
      <g className="goat-scarf-tail">
        <path
          d="M51 44 C43 44, 37 49, 34 54 C39 55, 45 53, 52 49 Z"
          fill="#c92e25"
        />
        <path
          d="M37 52 L44 50"
          stroke="#f5cb75"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </g>
      <path
        d="M50 40 C56 44, 64 44, 68 41 C69 44, 66 49, 58 49 C52 49, 49 45, 50 40 Z"
        fill="#d6362c"
        stroke="#9b1d17"
        strokeWidth="1"
      />
      {/* Tiny golden bell on collar */}
      <circle cx="64" cy="48.5" r="3.6" fill="#f7cf74" stroke="#b37820" strokeWidth="1" />
      <circle cx="63.3" cy="47.7" r="1" fill="#fff9e6" />

      {/* Head group */}
      <g className="goat-head">
        {/* Back ear */}
        <ellipse
          cx="72"
          cy="25"
          rx="5.5"
          ry="3.2"
          transform="rotate(-24 72 25)"
          fill="#f7e7cf"
          stroke="#e5cca8"
          strokeWidth="1.2"
        />
        {/* Cute tiny curved golden horns */}
        <path
          d="M59 22 C56 14, 51 11, 47 13 C50 15, 52 18, 54 23 Z"
          fill="#e2a84b"
          stroke="#a87020"
          strokeWidth="1.1"
          strokeLinejoin="round"
        />
        <path
          d="M66 20 C65 12, 61 9, 57 11 C60 13, 61 16, 62 21 Z"
          fill="#f1bd63"
          stroke="#b37824"
          strokeWidth="1.1"
          strokeLinejoin="round"
        />

        {/* Chubby head */}
        <path
          d="M52 29 C52 19, 61 16, 70 18 C79 20, 84 26, 83 34 C82 41, 75 45, 66 44 C57 44, 52 38, 52 29 Z"
          fill="#fffaf0"
          stroke="#ecd7b7"
          strokeWidth="1.6"
        />
        {/* Fluffy forelock tuft */}
        <path
          d="M57 20 C61 15, 67 15, 69 20 C66 21, 61 21, 57 20 Z"
          fill="#fffdf8"
        />

        {/* Cute little goatee beard */}
        <path
          d="M72 42 C74 47, 77 48, 79 44 C78 43, 76 42, 74 41 Z"
          fill="#fff5e3"
          stroke="#e7cfa9"
          strokeWidth="1"
        />

        {/* Floppy front ear */}
        <g className="goat-ear">
          <ellipse
            cx="54"
            cy="28"
            rx="7"
            ry="3.6"
            transform="rotate(28 54 28)"
            fill="#fff7e9"
            stroke="#e4caa3"
            strokeWidth="1.3"
          />
          <ellipse
            cx="54.2"
            cy="28.3"
            rx="4.2"
            ry="1.8"
            transform="rotate(28 54.2 28.3)"
            fill="#f9bcc4"
            opacity="0.7"
          />
        </g>

        {/* Big glossy cute eye */}
        <circle cx="71.5" cy="29.5" r="3.4" fill="#231618" />
        <circle cx="72.6" cy="28.3" r="1.25" fill="#ffffff" />
        <circle cx="70.4" cy="30.6" r="0.65" fill="#ffffff" opacity="0.85" />

        {/* Rosy cheek */}
        <ellipse cx="67.5" cy="34.5" rx="3.8" ry="2.2" fill="#ff9ca8" opacity="0.68" />

        {/* Happy tiny nose & smile */}
        <ellipse cx="80.5" cy="32.5" rx="2.1" ry="1.5" fill="#e08989" />
        <path
          d="M75.5 36.2 C77 38, 79.5 38, 80.5 35.8"
          stroke="#5c3930"
          strokeWidth="1.5"
          strokeLinecap="round"
          fill="none"
        />
      </g>
    </g>
  </svg>
);

export const OpeningIntro: React.FC<OpeningIntroProps> = ({ onComplete }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const phaseRef = useRef<IntroPhase>('loading');
  const progressRef = useRef(0);
  const finishedRef = useRef(false);

  const [phase, setPhase] = useState<IntroPhase>('loading');
  const climaxRef = useRef<HTMLDivElement | null>(null);
  const [progress, setProgress] = useState(0);

  // Anime.js choreographed climax entrance when the goat triggers the explosion
  useEffect(() => {
    if (phase !== 'explode' || !climaxRef.current) return;
    const mascot = climaxRef.current.querySelector('.intro-climax-mascot');
    const items = climaxRef.current.querySelectorAll('.climax-stagger');
    const tl = createTimeline({ defaults: { ease: 'outExpo' } });
    if (mascot) {
      tl.add(mascot, {
        opacity: [0, 1],
        scale: [0.6, 1],
        translateY: [22, 0],
        duration: 620,
      });
    }
    if (items.length > 0) {
      tl.add(
        items,
        {
          opacity: [0, 1],
          translateY: [18, 0],
          delay: stagger(90),
          duration: 580,
        },
        140,
      );
    }
    return () => {
      tl.pause();
    };
  }, [phase]);

  const triggerComplete = () => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    onComplete();
  };

  const handleSkip = () => {
    if (phaseRef.current === 'exit') return;
    phaseRef.current = 'exit';
    setPhase('exit');
    window.setTimeout(triggerComplete, 260);
  };

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (canvas) {
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;
      }
    };
    resize();
    window.addEventListener('resize', resize);

    const stars: StarDot[] = Array.from({ length: 75 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 0.7 + Math.random() * 1.7,
      phase: Math.random() * Math.PI * 2,
      speed: 0.8 + Math.random() * 1.8,
    }));

    const particles: SparkParticle[] = [];
    const rings: ShockRing[] = [];
    const lanterns: MiniLantern[] = [];
    let flashAlpha = 0;

    const spawnBurst = (
      cx: number,
      cy: number,
      count: number,
      speedScale = 1,
      paletteIndex?: number,
    ) => {
      const palette =
        FIREWORK_PALETTES[
          paletteIndex !== undefined
            ? paletteIndex % FIREWORK_PALETTES.length
            : Math.floor(Math.random() * FIREWORK_PALETTES.length)
        ];

      rings.push({
        x: cx,
        y: cy,
        radius: 8,
        maxRadius: Math.min(width, height) * (0.34 * speedScale),
        alpha: 0.9,
        color: palette[1],
        lineWidth: 3.5,
      });

      for (let i = 0; i < count; i += 1) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.14;
        const speed = (2.8 + Math.random() * 7.8) * speedScale;
        particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.8,
          radius: 1.8 + Math.random() * 2.8,
          color: palette[i % palette.length],
          alpha: 1,
          decay: 0.01 + Math.random() * 0.011,
          gravity: 0.085,
          drag: 0.972,
          twinkle: Math.random() > 0.45,
          kind: 'spark',
          rotation: 0,
          vRot: 0,
        });
      }
    };

    const spawnConfettiAndPetals = (cx: number, cy: number, count: number) => {
      const confettiColors = ['#f5cb75', '#d94135', '#ff9eb5', '#ffe799', '#6ee7b7'];
      for (let i = 0; i < count; i += 1) {
        const isPetal = i % 3 === 0;
        const angle = -Math.PI * 0.95 + Math.random() * Math.PI * 0.9;
        const speed = 3 + Math.random() * 9.5;
        particles.push({
          x: cx + (Math.random() - 0.5) * 60,
          y: cy + (Math.random() - 0.5) * 30,
          vx: Math.cos(angle) * speed * (Math.random() > 0.5 ? 1 : -1) * 0.85,
          vy: -Math.abs(Math.sin(angle) * speed) - 1.5,
          radius: isPetal ? 5.5 + Math.random() * 3.5 : 4,
          color: isPetal
            ? i % 2 === 0
              ? '#ffd86b'
              : '#ffb3c6'
            : confettiColors[i % confettiColors.length],
          alpha: 1,
          decay: 0.0055 + Math.random() * 0.004,
          gravity: isPetal ? 0.045 : 0.075,
          drag: 0.985,
          kind: isPetal ? 'petal' : 'confetti',
          rotation: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.18,
          width: 7 + Math.random() * 5,
          height: 3.5 + Math.random() * 3,
        });
      }
    };

    const spawnRisingLanterns = () => {
      for (let i = 0; i < 14; i += 1) {
        lanterns.push({
          x: width * (0.08 + Math.random() * 0.84),
          y: height + 20 + Math.random() * 140,
          vy: -(1.4 + Math.random() * 1.8),
          vx: (Math.random() - 0.5) * 0.5,
          size: 10 + Math.random() * 11,
          swayOffset: Math.random() * Math.PI * 2,
          alpha: 0.85 + Math.random() * 0.15,
        });
      }
    };

    const triggerExplosion = () => {
      phaseRef.current = 'explode';
      setPhase('explode');
      flashAlpha = 0.82;

      const cx = width * 0.5;
      const cy = height * 0.46;

      // Wave 1: Grand central golden-crimson supernova + petals & lanterns
      spawnBurst(cx, cy, prefersReduced ? 36 : 95, 1.25, 0);
      spawnConfettiAndPetals(cx, cy, prefersReduced ? 24 : 68);
      spawnRisingLanterns();
      soundscape.playFireworkBloom();
      soundscape.playWishCelebration();

      // Secondary dramatic ring
      rings.push({
        x: cx,
        y: cy,
        radius: 14,
        maxRadius: Math.max(width, height) * 0.65,
        alpha: 0.72,
        color: '#fff1c9',
        lineWidth: 2,
      });

      if (!prefersReduced) {
        // Wave 2: Symmetrical side bursts
        timers.push(
          window.setTimeout(() => {
            if (phaseRef.current === 'exit') return;
            spawnBurst(width * 0.24, height * 0.34, 64, 0.95, 1);
            spawnBurst(width * 0.76, height * 0.32, 64, 0.95, 2);
            soundscape.playFireworkBloom();
          }, 260),
        );

        // Wave 3: Upper festive double bloom
        timers.push(
          window.setTimeout(() => {
            if (phaseRef.current === 'exit') return;
            spawnBurst(width * 0.38, height * 0.22, 58, 0.9, 3);
            spawnBurst(width * 0.64, height * 0.24, 58, 0.9, 0);
            spawnConfettiAndPetals(width * 0.5, height * 0.34, 34);
          }, 580),
        );

        // Wave 4: Late shimmer crown
        timers.push(
          window.setTimeout(() => {
            if (phaseRef.current === 'exit') return;
            spawnBurst(width * 0.5, height * 0.28, 72, 1.05, 0);
          }, 960),
        );
      }

      // Transition gracefully into WelcomeGate
      timers.push(
        window.setTimeout(() => {
          if (phaseRef.current === 'exit') return;
          phaseRef.current = 'exit';
          setPhase('exit');
          timers.push(window.setTimeout(triggerComplete, EXIT_DURATION_MS));
        }, prefersReduced ? 1100 : EXPLODE_HOLD_MS),
      );
    };

    const timers: number[] = [];
    const startTime = performance.now();
    const loadDuration = prefersReduced ? 1100 : LOADING_DURATION_MS;
    let lastDustAt = 0;
    let rafId = 0;

    const frame = (now: number) => {
      rafId = window.requestAnimationFrame(frame);

      // Update loading progress smoothly with lively gallop ease
      if (phaseRef.current === 'loading') {
        const raw = Math.min(1, (now - startTime) / loadDuration);
        // Smooth, unhurried trot with a gentle little sprint at the end
        const eased =
          raw < 0.85
            ? (raw / 0.85) * 0.86
            : 0.86 + Math.pow((raw - 0.85) / 0.15, 0.9) * 0.14;
        const pct = Math.min(100, eased * 100);
        progressRef.current = pct;
        setProgress(pct);

        // Emit cute sparkling hoof dust behind the running goat
        if (now - lastDustAt > 85 && trackRef.current) {
          lastDustAt = now;
          const rect = trackRef.current.getBoundingClientRect();
          const gx = rect.left + (rect.width * pct) / 100 - 10;
          const gy = rect.top + rect.height * 0.5;
          particles.push({
            x: gx + (Math.random() - 0.5) * 8,
            y: gy + (Math.random() - 0.5) * 6,
            vx: -(1.2 + Math.random() * 1.8),
            vy: -(0.6 + Math.random() * 1.5),
            radius: 1.8 + Math.random() * 2.2,
            color: Math.random() > 0.35 ? '#f7cf74' : '#ff9eb5',
            alpha: 0.92,
            decay: 0.028 + Math.random() * 0.02,
            gravity: 0.03,
            drag: 0.96,
            kind: 'dust',
            rotation: 0,
            vRot: 0,
          });
        }

        if (raw >= 1) {
          triggerExplosion();
        }
      }

      if (!ctx) return;
      ctx.save();
      ctx.scale(dpr, dpr);

      // Trail-clear during explosion for silky glowing firework tails
      if (phaseRef.current === 'explode') {
        ctx.fillStyle = 'rgba(10, 11, 20, 0.22)';
        ctx.fillRect(0, 0, width, height);
      } else {
        ctx.clearRect(0, 0, width, height);
      }

      // Draw gentle night stars
      for (const s of stars) {
        const twinkle = 0.35 + 0.65 * Math.sin(now * 0.0018 * s.speed + s.phase);
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 236, 194, ${twinkle * 0.55})`;
        ctx.fill();
      }

      // Draw expanding shockwave rings
      for (let i = rings.length - 1; i >= 0; i -= 1) {
        const r = rings[i];
        r.radius += (r.maxRadius - r.radius) * 0.11 + 3.2;
        r.alpha *= 0.925;
        if (r.alpha < 0.02 || r.radius >= r.maxRadius) {
          rings.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
        ctx.strokeStyle = r.color;
        ctx.globalAlpha = r.alpha;
        ctx.lineWidth = r.lineWidth;
        ctx.stroke();
        ctx.restore();
      }

      // Draw rising miniature glowing lanterns
      for (let i = lanterns.length - 1; i >= 0; i -= 1) {
        const l = lanterns[i];
        l.y += l.vy;
        l.x += l.vx + Math.sin(now * 0.002 + l.swayOffset) * 0.45;
        if (l.y < -40) {
          lanterns.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = l.alpha;
        const grad = ctx.createRadialGradient(l.x, l.y, 1, l.x, l.y, l.size * 1.9);
        grad.addColorStop(0, 'rgba(255, 236, 165, 0.92)');
        grad.addColorStop(0.42, 'rgba(229, 75, 52, 0.62)');
        grad.addColorStop(1, 'rgba(229, 75, 52, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(l.x, l.y, l.size * 1.9, 0, Math.PI * 2);
        ctx.fill();

        // Lantern silhouette
        ctx.fillStyle = '#e04231';
        ctx.beginPath();
        ctx.ellipse(l.x, l.y, l.size * 0.46, l.size * 0.62, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffe599';
        ctx.beginPath();
        ctx.arc(l.x, l.y + l.size * 0.05, l.size * 0.22, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Draw sparks, hoof dust, petals, confetti
      for (let i = particles.length - 1; i >= 0; i -= 1) {
        const p = particles[i];
        p.vx *= p.drag;
        p.vy = p.vy * p.drag + p.gravity;
        p.x += p.vx;
        p.y += p.vy;
        p.rotation += p.vRot;
        p.alpha -= p.decay;

        if (p.alpha <= 0.01) {
          particles.splice(i, 1);
          continue;
        }

        ctx.save();
        const flick = p.twinkle ? 0.6 + 0.4 * Math.sin(now * 0.03 + i) : 1;
        ctx.globalAlpha = Math.max(0, p.alpha * flick);

        if (p.kind === 'spark' || p.kind === 'dust') {
          ctx.fillStyle = p.color;
          ctx.shadowColor = p.color;
          ctx.shadowBlur = p.kind === 'spark' ? 10 : 6;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.kind === 'petal') {
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.ellipse(0, 0, p.radius, p.radius * 0.56, 0, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);
          ctx.fillStyle = p.color;
          ctx.fillRect(
            -(p.width || 6) / 2,
            -(p.height || 3) / 2,
            p.width || 6,
            p.height || 3,
          );
        }
        ctx.restore();
      }

      // Brief warm golden ignition flash on burst
      if (flashAlpha > 0.01) {
        const flashGrad = ctx.createRadialGradient(
          width * 0.5,
          height * 0.46,
          10,
          width * 0.5,
          height * 0.46,
          Math.max(width, height) * 0.72,
        );
        flashGrad.addColorStop(0, `rgba(255, 245, 210, ${flashAlpha})`);
        flashGrad.addColorStop(0.45, `rgba(242, 168, 72, ${flashAlpha * 0.45})`);
        flashGrad.addColorStop(1, 'rgba(184, 44, 36, 0)');
        ctx.fillStyle = flashGrad;
        ctx.fillRect(0, 0, width, height);
        flashAlpha *= 0.87;
      }

      ctx.restore();
    };

    rafId = window.requestAnimationFrame(frame);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  const pctRounded = Math.round(progress);

  return (
    <div
      className={`opening-intro phase-${phase}`}
      role="region"
      aria-label="Màn mở đầu Cây Nêu Ước Nguyện SSC"
    >
      <canvas ref={canvasRef} className="opening-intro-canvas" aria-hidden="true" />

      {/* Subtle Skip Button */}
      <button
        type="button"
        id="btn-skip-intro"
        className="intro-skip-btn"
        onClick={handleSkip}
      >
        Bỏ qua
      </button>

      {/* Phase 1: Cute Running Goat Progress Bar */}
      {phase === 'loading' && (
        <div className="intro-loader-stage">
          <div className="intro-brand-header">
            <span className="brand-seal" aria-hidden="true">
              SSC
            </span>
            <p className="intro-brand-kicker">Cây Nêu Ước Nguyện</p>
          </div>

          <div className="goat-progress-shell">
            {/* Running Goat Lane */}
            <div className="goat-runway">
              <div
                className="goat-runner-anchor"
                style={{ left: `${Math.min(100, Math.max(0, progress))}%` }}
              >
                <CuteRunningGoat />
              </div>

              {/* Finish-line Glowing Tet Firecracker Lantern */}
              <div
                className={`intro-finish-lantern ${progress > 80 ? 'about-to-pop' : ''}`}
                aria-hidden="true"
              >
                <span className="finish-lantern-glow" />
                <svg viewBox="0 0 36 44" width="32" height="38" fill="none">
                  <line x1="18" y1="2" x2="18" y2="8" stroke="#f5cb75" strokeWidth="2" />
                  <rect x="13" y="7" width="10" height="3.5" rx="1.5" fill="#f5cb75" />
                  <ellipse cx="18" cy="20" rx="12" ry="10.5" fill="url(#introLanternGrad)" stroke="#f5cb75" strokeWidth="1.4" />
                  <path d="M12 11 C14 17, 14 23, 12 29" stroke="rgba(255,230,165,0.45)" strokeWidth="1" />
                  <path d="M24 11 C22 17, 22 23, 24 29" stroke="rgba(255,230,165,0.45)" strokeWidth="1" />
                  <rect x="14" y="29.5" width="8" height="3" rx="1" fill="#f5cb75" />
                  <line x1="18" y1="32.5" x2="18" y2="41" stroke="#f5cb75" strokeWidth="1.8" strokeLinecap="round" />
                  <line x1="15.5" y1="33" x2="14.5" y2="39" stroke="#e45742" strokeWidth="1.4" strokeLinecap="round" />
                  <line x1="20.5" y1="33" x2="21.5" y2="39" stroke="#e45742" strokeWidth="1.4" strokeLinecap="round" />
                  <defs>
                    <radialGradient id="introLanternGrad" cx="0.5" cy="0.45" r="0.6">
                      <stop offset="0%" stopColor="#ffdb85" />
                      <stop offset="48%" stopColor="#d93b2e" />
                      <stop offset="100%" stopColor="#8a1714" />
                    </radialGradient>
                  </defs>
                </svg>
              </div>
            </div>

            {/* Progress Track */}
            <div
              ref={trackRef}
              className="goat-progress-track"
              role="progressbar"
              aria-valuenow={pctRounded}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Tiến trình mở không gian Cây Nêu SSC"
            >
              <div
                className="goat-progress-fill"
                style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
              >
                <span className="goat-progress-shimmer" />
              </div>
            </div>

            {/* Caption & Percentage */}
            <div className="goat-progress-meta">
              <span className="goat-progress-caption">{getLoadingCaption(pctRounded)}</span>
              <strong className="goat-progress-pct">{pctRounded}%</strong>
            </div>
          </div>
        </div>
      )}

      {/* Phase 2: Explosive Grand New Year Climax Reveal */}
      {(phase === 'explode' || phase === 'exit') && (
        <div ref={climaxRef} className="intro-climax-stage">
          <div className="intro-climax-aura" aria-hidden="true" />
          <div className="intro-climax-mascot">
            <CuteRunningGoat celebrating />
          </div>
          <p className="intro-climax-kicker climax-stagger">Khai xuân cùng SSC</p>
          <h1 className="intro-climax-title climax-stagger">Chúc Mừng Năm Mới</h1>
          <p className="intro-climax-sub climax-stagger">
            Cây Nêu Ước Nguyện đã sẵn sàng, cùng mở cổng bước vào nhé
          </p>
        </div>
      )}
    </div>
  );
};
