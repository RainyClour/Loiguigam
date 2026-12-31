import React, { useEffect, useRef, useState } from 'react';
import { Eye, EyeOff, Volume2, VolumeX, X, Sparkles, RotateCcw } from 'lucide-react';
import { CARD_PALETTES, type StageState, type Wish } from '../types';
import { soundscape } from '../audio';

interface GrandFinaleOverlayProps {
  stage: StageState;
  wishes: Wish[];
  isPreview?: boolean;
  isAdmin?: boolean;
  soundOn: boolean;
  onToggleSound: () => void;
  onClosePreview?: () => void;
  onAdminEndFinale?: () => void;
}

interface FinaleSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  decay: number;
  color: string;
  size: number;
}

interface RisingOrb {
  x: number;
  y: number;
  vy: number;
  vx: number;
  size: number;
  phase: number;
  color: string;
  emoji: string;
}

const GRAND_COLORS = ['#ffe599', '#ff9f43', '#ff6b6b', '#f8a5c2', '#7bed9f', '#fff6dc'];

export const GrandFinaleOverlay: React.FC<GrandFinaleOverlayProps> = ({
  stage,
  wishes,
  isPreview = false,
  isAdmin = false,
  soundOn,
  onToggleSound,
  onClosePreview,
  onAdminEndFinale,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [countdown, setCountdown] = useState<number>(3);
  const [activeWishIdx, setActiveWishIdx] = useState<number>(0);
  const [zenHud, setZenHud] = useState(false);
  const [cycleEpoch, setCycleEpoch] = useState(0);

  // Ceremonial 3-2-1 countdown on start/replay
  useEffect(() => {
    setCountdown(3);
    setActiveWishIdx(0);
    soundscape.playFinaleFanfare();

    const t1 = window.setTimeout(() => setCountdown(2), 950);
    const t2 = window.setTimeout(() => setCountdown(1), 1900);
    const t3 = window.setTimeout(() => setCountdown(0), 2850);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [stage.finaleStartedAt, cycleEpoch]);

  // Cycle spotlight through every single member's wish
  useEffect(() => {
    if (countdown > 0 || wishes.length === 0) return;
    const interval = window.setInterval(() => {
      setActiveWishIdx((prev) => (prev + 1) % wishes.length);
    }, 3600);
    return () => window.clearInterval(interval);
  }, [countdown, wishes.length]);

  // Full-screen Grand Fireworks & Golden Vortex Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
    };
    resize();
    window.addEventListener('resize', resize);

    const sparks: FinaleSpark[] = [];
    const orbs: RisingOrb[] = Array.from({ length: Math.max(26, Math.min(72, wishes.length * 2)) }, (_, idx) => {
      const w = wishes[idx % Math.max(1, wishes.length)];
      const pal = w ? CARD_PALETTES[w.cardColor] || CARD_PALETTES.gold : CARD_PALETTES.gold;
      return {
        x: Math.random() * width,
        y: height + Math.random() * height * 0.9,
        vy: -(0.75 + Math.random() * 1.45),
        vx: (Math.random() - 0.5) * 0.45,
        size: 10 + Math.random() * 14,
        phase: Math.random() * Math.PI * 2,
        color: pal.bg,
        emoji: w?.emoji || '🏮',
      };
    });

    const burst = (bx: number, by: number, count = 74) => {
      const baseColor = GRAND_COLORS[Math.floor(Math.random() * GRAND_COLORS.length)];
      const accentColor = GRAND_COLORS[Math.floor(Math.random() * GRAND_COLORS.length)];
      for (let i = 0; i < count; i += 1) {
        const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.12;
        const speed = 1.8 + Math.random() * 5.8;
        sparks.push({
          x: bx,
          y: by,
          vx: Math.cos(ang) * speed,
          vy: Math.sin(ang) * speed,
          alpha: 1,
          decay: 0.0085 + Math.random() * 0.011,
          color: i % 3 === 0 ? '#fff9e6' : i % 2 === 0 ? baseColor : accentColor,
          size: 1.8 + Math.random() * 2.5,
        });
      }
      soundscape.playFireworkBloom();
    };

    let lastBurst = 0;
    let animId = 0;

    const frame = (t: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Trail fade for lush fireworks
      ctx.fillStyle = 'rgba(8, 10, 18, 0.22)';
      ctx.fillRect(0, 0, width, height);

      // Rising golden vortex light beam from center bottom
      const beam = ctx.createRadialGradient(
        width * 0.5,
        height * 0.96,
        10,
        width * 0.5,
        height * 0.48,
        Math.max(width, height) * 0.62,
      );
      beam.addColorStop(0, 'rgba(255, 210, 112, 0.22)');
      beam.addColorStop(0.45, 'rgba(198, 62, 42, 0.09)');
      beam.addColorStop(1, 'rgba(8, 10, 18, 0)');
      ctx.fillStyle = beam;
      ctx.fillRect(0, 0, width, height);

      // Choreographed multi-wave bursts
      if (t - lastBurst > 780) {
        lastBurst = t;
        burst(width * (0.14 + Math.random() * 0.72), height * (0.12 + Math.random() * 0.38));
        if (Math.random() > 0.52) {
          burst(width * (0.18 + Math.random() * 0.64), height * (0.14 + Math.random() * 0.34), 52);
        }
      }

      // Rising wishing lantern orbs carrying community wishes upward
      for (const o of orbs) {
        o.y += o.vy;
        o.x += o.vx + Math.sin(t * 0.0018 + o.phase) * 0.55;
        if (o.y < -40) {
          o.y = height + 40;
          o.x = Math.random() * width;
        }

        const glow = ctx.createRadialGradient(o.x, o.y, 1, o.x, o.y, o.size * 2.1);
        glow.addColorStop(0, 'rgba(255, 232, 162, 0.85)');
        glow.addColorStop(0.45, 'rgba(244, 154, 62, 0.28)');
        glow.addColorStop(1, 'rgba(244, 154, 62, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(o.x, o.y, o.size * 2.1, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = o.color;
        ctx.beginPath();
        ctx.ellipse(o.x, o.y, o.size * 0.52, o.size * 0.68, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Fireworks sparks
      for (let i = sparks.length - 1; i >= 0; i -= 1) {
        const s = sparks[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vx *= 0.982;
        s.vy = s.vy * 0.982 + 0.045;
        s.alpha -= s.decay;

        if (s.alpha <= 0.02) {
          sparks.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = s.alpha;
        ctx.fillStyle = s.color;
        ctx.shadowColor = s.color;
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      animId = window.requestAnimationFrame(frame);
    };

    animId = window.requestAnimationFrame(frame);

    return () => {
      window.cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, [wishes]);

  const spotlightWish = wishes.length > 0 ? wishes[activeWishIdx % wishes.length] : null;
  const spotlightPalette = spotlightWish
    ? CARD_PALETTES[spotlightWish.cardColor] || CARD_PALETTES.gold
    : CARD_PALETTES.gold;

  return (
    <div className="finale-overlay" role="dialog" aria-modal="true" aria-label="Khoảnh khắc cao trào SSC">
      <canvas ref={canvasRef} className="finale-canvas" />

      {/* Minimalist floating corner controls */}
      <div className="finale-top-controls">
        {!zenHud && (
          <span className="finale-live-tag">
            <Sparkles size={14} />
            {isPreview ? 'XEM THỬ CAO TRÀO' : 'KHOẢNH KHẮC CAO TRÀO · SSC'}
          </span>
        )}
        <div className="finale-control-group">
          <button
            type="button"
            className="hud-circle-btn"
            onClick={() => setCycleEpoch((n) => n + 1)}
            title="Phát lại từ đầu"
            aria-label="Phát lại cao trào"
          >
            <RotateCcw size={16} />
          </button>
          <button
            type="button"
            className="hud-circle-btn"
            onClick={onToggleSound}
            title={soundOn ? 'Tắt âm thanh' : 'Bật âm thanh'}
            aria-label="Bật tắt âm thanh"
          >
            {soundOn ? <Volume2 size={16} /> : <VolumeX size={16} />}
          </button>
          <button
            type="button"
            className="hud-circle-btn"
            onClick={() => setZenHud((prev) => !prev)}
            title={zenHud ? 'Hiện chữ & điều khiển' : 'Ẩn điều khiển để chiêm ngưỡng'}
            aria-label="Ẩn hiện điều khiển"
          >
            {zenHud ? <Eye size={16} /> : <EyeOff size={16} />}
          </button>
          {isPreview && onClosePreview && (
            <button
              type="button"
              className="btn-ceremonial-ghost btn-compact"
              onClick={onClosePreview}
            >
              <X size={15} /> Đóng xem thử
            </button>
          )}
          {!isPreview && isAdmin && onAdminEndFinale && (
            <button
              type="button"
              className="btn-ceremonial-danger btn-compact"
              onClick={onAdminEndFinale}
            >
              <X size={15} /> Kết thúc Cao trào
            </button>
          )}
        </div>
      </div>

      {/* Center Choreographed Stage */}
      <div className="finale-stage-center">
        {countdown > 0 ? (
          <div className="finale-countdown" key={countdown}>
            <span className="finale-countdown-label">CÙNG SSC THẮP SÁNG CÂY NÊU</span>
            <span className="finale-countdown-num">{countdown}</span>
          </div>
        ) : (
          <>
            {!zenHud && (
              <header className="finale-banner">
                <h1>{stage.finaleTitle}</h1>
                <p>{stage.finaleSubtitle}</p>
              </header>
            )}

            {spotlightWish && (
              <article
                key={spotlightWish.id}
                className="finale-spotlight-card"
                style={{
                  background: `linear-gradient(155deg, ${spotlightPalette.bg}ee, ${spotlightPalette.bgEnd}f5)`,
                  color: spotlightPalette.text,
                  borderColor: spotlightPalette.border,
                }}
              >
                <div className="finale-card-emoji">{spotlightWish.emoji}</div>
                <blockquote className="finale-card-message">
                  “{spotlightWish.message}”
                </blockquote>
                <div className="finale-card-footer" style={{ color: spotlightPalette.subtext }}>
                  <span>— {spotlightWish.authorName} —</span>
                  <span className="finale-card-counter">
                    {(activeWishIdx % wishes.length) + 1} / {wishes.length}
                  </span>
                </div>
              </article>
            )}

            {/* Flowing Wish Ribbon showing everyone's messages in continuous celebration */}
            {wishes.length > 1 && (
              <div className="finale-marquee" aria-hidden="true">
                <div className="finale-marquee-track">
                  {[...wishes, ...wishes].map((w, idx) => (
                    <span key={`${w.id}-${idx}`} className="finale-ribbon-item">
                      <span>{w.emoji}</span>
                      <strong>{w.authorName}:</strong> {w.message.slice(0, 72)}
                      {w.message.length > 72 ? '…' : ''}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
