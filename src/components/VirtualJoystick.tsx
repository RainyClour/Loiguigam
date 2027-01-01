import React, { useRef, useState } from 'react';
import { Globe, Compass } from 'lucide-react';
import { type CameraViewMode } from './CayNeu3DScene';

interface VirtualJoystickProps {
  viewMode: CameraViewMode;
  hideModeChip?: boolean;
  onMove: (forward: number, strafe: number) => void;
  onToggleViewMode: () => void;
}

const MAX_RADIUS = 32;

export const VirtualJoystick: React.FC<VirtualJoystickProps> = ({
  viewMode,
  hideModeChip = false,
  onMove,
  onToggleViewMode,
}) => {
  const padRef = useRef<HTMLDivElement | null>(null);
  const pointerIdRef = useRef<number | null>(null);
  const [knob, setKnob] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);

  const updateFromClient = (clientX: number, clientY: number) => {
    const el = padRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width * 0.5;
    const cy = rect.top + rect.height * 0.5;
    const rawDx = clientX - cx;
    const rawDy = clientY - cy;
    const rotated = document.documentElement.classList.contains('force-landscape');
    let dx = rotated ? rawDy : rawDx;
    let dy = rotated ? -rawDx : rawDy;
    const dist = Math.hypot(dx, dy);
    if (dist > MAX_RADIUS) {
      dx = (dx / dist) * MAX_RADIUS;
      dy = (dy / dist) * MAX_RADIUS;
    }
    setKnob({ x: dx, y: dy });

    // Up on screen (negative dy) => forward (+1), Right (positive dx) => strafe (+1)
    const normForward = -dy / MAX_RADIUS;
    const normStrafe = dx / MAX_RADIUS;
    const deadzone = 0.08;
    const f = Math.abs(normForward) < deadzone ? 0 : normForward;
    const s = Math.abs(normStrafe) < deadzone ? 0 : normStrafe;
    onMove(f, s);
  };

  const resetStick = () => {
    pointerIdRef.current = null;
    setDragging(false);
    setKnob({ x: 0, y: 0 });
    onMove(0, 0);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    pointerIdRef.current = e.pointerId;
    setDragging(true);
    updateFromClient(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointerIdRef.current !== e.pointerId) return;
    e.stopPropagation();
    updateFromClient(e.clientX, e.clientY);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointerIdRef.current !== e.pointerId) return;
    e.stopPropagation();
    resetStick();
  };

  return (
    <div
      className={`joystick-dock ${hideModeChip ? 'joystick-zen-only' : ''}`}
      aria-label="Cần gạt di chuyển tròn"
    >
      {!hideModeChip && (
        <button
          type="button"
          className={`joystick-mode-chip ${viewMode === 'orbit' ? 'active' : ''}`}
          onClick={onToggleViewMode}
          title={
            viewMode === 'street'
              ? 'Zoom ra góc toàn cảnh 360°'
              : 'Quay xuống góc đi bộ Xem Phố'
          }
        >
          {viewMode === 'street' ? <Globe size={13} /> : <Compass size={13} />}
          <span>{viewMode === 'street' ? 'Toàn cảnh' : 'Xem phố'}</span>
        </button>
      )}

      <div
        ref={padRef}
        className={`virtual-joystick-pad ${dragging ? 'dragging' : ''}`}
        role="slider"
        aria-label={
          viewMode === 'street'
            ? 'Kéo nút tròn để đi bộ lên xuống trái phải trong phố cổ'
            : 'Kéo nút tròn để trượt góc nhìn sang các khu khác trên bản đồ'
        }
        aria-valuemin={-100}
        aria-valuemax={100}
        aria-valuenow={Math.round((-knob.y / MAX_RADIUS) * 100)}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        <span className="vj-tick vj-up" aria-hidden="true" />
        <span className="vj-tick vj-down" aria-hidden="true" />
        <span className="vj-tick vj-left" aria-hidden="true" />
        <span className="vj-tick vj-right" aria-hidden="true" />

        <div
          className="virtual-joystick-knob"
          style={{
            transform: `translate3d(${knob.x}px, ${knob.y}px, 0)`,
          }}
        >
          <span className="vj-knob-core" />
        </div>
      </div>
    </div>
  );
};
