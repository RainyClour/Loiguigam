import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { animate } from 'animejs';
import { ChevronRight, Globe, Compass, Play, Pause, X, MessageCircle, ArrowLeft } from 'lucide-react';
import { STREET_VIEWPOINTS } from '../three/tetVillage';
import { type CameraViewMode } from './CayNeu3DScene';

interface GoatGuideProps {
  scene: 'cay-neu' | 'den-long';
  viewMode: CameraViewMode;
  activeViewpointId: string;
  autoTour: boolean;
  onToggleAutoTour: () => void;
  onNextSpot: () => void;
  onToggleViewMode: () => void;
  onExitLanternBridge?: () => void;
}

const GuideGoatSvg: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    className={className}
    viewBox="0 0 96 86"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    {/* Tiny cheerful tour-guide pennant behind back */}
    <line x1="25" y1="42" x2="18" y2="12" stroke="#f2c977" strokeWidth="2.4" strokeLinecap="round" />
    <path d="M18 12 L4 17 L19 23 Z" fill="#e03a34" stroke="#f7cf74" strokeWidth="1.2" strokeLinejoin="round" />

    <ellipse cx="46" cy="79" rx="20" ry="4" fill="rgba(10, 6, 24, 0.45)" />

    <g className="guide-goat-bob">
      {/* Far legs */}
      <path d="M31 57 L27 73" stroke="#e8dcc8" strokeWidth="6.2" strokeLinecap="round" />
      <path d="M26.2 71.5 L28.4 74.5" stroke="#5a3c28" strokeWidth="5.2" strokeLinecap="round" />
      <path d="M54 57 L59 73" stroke="#e8dcc8" strokeWidth="6.2" strokeLinecap="round" />
      <path d="M58.2 71.5 L60.6 74.2" stroke="#5a3c28" strokeWidth="5.2" strokeLinecap="round" />

      {/* Fluffy wagging tail */}
      <path
        d="M23 47 C15 44, 13 35, 19 35 C23 35, 25 40, 26 44 Z"
        fill="#fff8ec"
        stroke="#f0dec2"
        strokeWidth="1.5"
      />

      {/* Fluffy cloud body */}
      <path
        d="M24 46 C23 35, 33 30, 44 31 C55 31, 63 36, 63 47 C63 58, 54 63, 43 63 C31 63, 24 57, 24 46 Z"
        fill="#fffaf0"
        stroke="#ecd7b7"
        strokeWidth="1.8"
      />
      <circle cx="33" cy="36" r="7" fill="#fffaf0" />
      <circle cx="43" cy="34" r="8" fill="#fffaf0" />
      <circle cx="52" cy="36" r="7" fill="#fffaf0" />
      <path
        d="M29 55 C35 61, 51 61, 58 55"
        stroke="#f3e2c7"
        strokeWidth="3.5"
        strokeLinecap="round"
        opacity="0.7"
      />

      {/* Near legs */}
      <path d="M35 58 L32 74" stroke="#fff6e7" strokeWidth="6.5" strokeLinecap="round" />
      <path d="M31.2 72.5 L33.5 75.5" stroke="#4a2f1d" strokeWidth="5.5" strokeLinecap="round" />
      <path d="M50 58 L55 74" stroke="#fff6e7" strokeWidth="6.5" strokeLinecap="round" />
      <path d="M54.2 72.5 L56.8 75.2" stroke="#4a2f1d" strokeWidth="5.5" strokeLinecap="round" />

      {/* Festive crimson scarf + tiny golden bell */}
      <path d="M51 44 C43 44, 37 49, 34 54 C39 55, 45 53, 52 49 Z" fill="#c92e25" />
      <path d="M37 52 L44 50" stroke="#f5cb75" strokeWidth="1.5" strokeLinecap="round" />
      <path
        d="M50 40 C56 44, 64 44, 68 41 C69 44, 66 49, 58 49 C52 49, 49 45, 50 40 Z"
        fill="#d6362c"
        stroke="#9b1d17"
        strokeWidth="1"
      />
      <circle cx="64" cy="48.5" r="3.6" fill="#f7cf74" stroke="#b37820" strokeWidth="1" />
      <circle cx="63.3" cy="47.7" r="1" fill="#fff9e6" />

      {/* Cute head */}
      <g className="guide-goat-head">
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
        <path
          d="M52 29 C52 19, 61 16, 70 18 C79 20, 84 26, 83 34 C82 41, 75 45, 66 44 C57 44, 52 38, 52 29 Z"
          fill="#fffaf0"
          stroke="#ecd7b7"
          strokeWidth="1.6"
        />
        <path d="M57 20 C61 15, 67 15, 69 20 C66 21, 61 21, 57 20 Z" fill="#fffdf8" />
        <path
          d="M72 42 C74 47, 77 48, 79 44 C78 43, 76 42, 74 41 Z"
          fill="#fff5e3"
          stroke="#e7cfa9"
          strokeWidth="1"
        />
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
        <circle cx="71.5" cy="29.5" r="3.4" fill="#231618" />
        <circle cx="72.6" cy="28.3" r="1.25" fill="#ffffff" />
        <circle cx="70.4" cy="30.6" r="0.65" fill="#ffffff" opacity="0.85" />
        <ellipse cx="67.5" cy="34.5" rx="3.8" ry="2.2" fill="#ff9ca8" opacity="0.68" />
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

export const GoatGuide: React.FC<GoatGuideProps> = ({
  scene,
  viewMode,
  activeViewpointId,
  autoTour,
  onToggleAutoTour,
  onNextSpot,
  onToggleViewMode,
  onExitLanternBridge,
}) => {
  const [expanded, setExpanded] = useState(true);
  const avatarRef = useRef<HTMLButtonElement | null>(null);

  const currentVp = STREET_VIEWPOINTS.find((v) => v.id === activeViewpointId);

  // Cute Anime.js joyful hop whenever Bé Dê arrives at a new spot or view mode
  useEffect(() => {
    if (!avatarRef.current) return;
    animate(avatarRef.current, {
      translateY: [0, -8, 0],
      rotate: [0, -4, 3, 0],
      duration: 520,
      ease: 'outQuad',
    });
  }, [activeViewpointId, viewMode, scene]);

  let title = 'Bé Dê hướng dẫn viên';
  let line =
    'Chào bạn! Bạn dùng cụm nút di chuyển bên phải để đi dạo tự do, hoặc bấm "Đi tiếp" để mình dẫn thăm cả 16 góc phố nhé.';

  if (scene === 'den-long') {
    title = 'Bé Dê · Chùa Cầu Hoa Đăng';
    line =
      'Tụi mình đang đứng trên Chùa Cầu giữa sông Hoài dưới trăng! Bạn chọn thả Đèn Trời hoặc Hoa Đăng ở góc phải, hoặc chạm vào đèn đang bay để đọc lời chúc nha.';
  } else if (viewMode === 'orbit') {
    title = 'Bé Dê · Góc Toàn Cảnh';
    line =
      'Kéo nút tròn bên phải để bay tự do sang Chợ Tết, Vườn Đào Mai, Chùa Cầu hay Bờ Nam! Ở dưới có cả đàn chim én, vịt bơi và cún chạy nữa đó.';
  } else if (currentVp) {
    title = `Bé Dê · ${currentVp.shortLabel}`;
    line = currentVp.goatLine;
  } else {
    title = 'Bé Dê · Đang dạo phố';
    line =
      'Bạn kéo nút tròn lên xuống để đi dạo tự do, kéo màn hình để ngoái nhìn 360° nha! Thử ghé Quán Trà Xuân tìm mèo tam thể hay ra hồ sen xem cá koi nè.';
  }

  return (
    <div className={`goat-guide-widget ${expanded ? 'expanded' : 'collapsed'}`}>
      <AnimatePresence>
        {expanded && (
          <motion.div
            key="goat-bubble"
            className="goat-guide-bubble"
            initial={{ opacity: 0, y: 10, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.94 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            role="region"
            aria-label="Lời dẫn của Bé Dê hướng dẫn viên"
          >
            <div className="goat-bubble-header">
              <strong>{title}</strong>
              <button
                type="button"
                className="goat-bubble-close"
                onClick={() => setExpanded(false)}
                title="Thu gọn Bé Dê"
                aria-label="Thu gọn lời thoại Bé Dê"
              >
                <X size={13} />
              </button>
            </div>
            <p className="goat-bubble-text">{line}</p>

            {scene === 'den-long' && onExitLanternBridge && (
              <div className="goat-bubble-actions">
                <button
                  type="button"
                  className="goat-action-btn primary"
                  onClick={onExitLanternBridge}
                  title="Rời Chùa Cầu quay lại dạo phố cổ"
                >
                  <ArrowLeft size={13} />
                  <span>Quay lại Phố Cổ</span>
                </button>
              </div>
            )}

            {scene === 'cay-neu' && (
              <div className="goat-bubble-actions">
                <button
                  type="button"
                  className="goat-action-btn primary"
                  onClick={onNextSpot}
                  title="Bé Dê dẫn đến địa điểm kế tiếp"
                >
                  <span>Đi tiếp</span>
                  <ChevronRight size={13} />
                </button>
                <button
                  type="button"
                  className={`goat-action-btn ${autoTour ? 'active' : ''}`}
                  onClick={onToggleAutoTour}
                  title={autoTour ? 'Dừng tour tự động' : 'Để Bé Dê tự động dẫn đi dạo cả khu phố'}
                >
                  {autoTour ? <Pause size={12} /> : <Play size={12} />}
                  <span>{autoTour ? 'Dừng tour' : 'Tự động dẫn'}</span>
                </button>
                <button
                  type="button"
                  className="goat-action-btn"
                  onClick={onToggleViewMode}
                  title={viewMode === 'street' ? 'Zoom ra góc toàn cảnh 360°' : 'Quay lại góc xem phố'}
                >
                  {viewMode === 'street' ? <Globe size={12} /> : <Compass size={12} />}
                  <span>{viewMode === 'street' ? 'Toàn cảnh' : 'Xem phố'}</span>
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <button
        ref={avatarRef}
        type="button"
        id="btn-goat-guide"
        className="goat-guide-avatar-btn"
        onClick={() => setExpanded((prev) => !prev)}
        title={expanded ? 'Thu gọn Bé Dê hướng dẫn viên' : 'Hỏi Bé Dê hướng dẫn viên'}
        aria-label="Bé Dê hướng dẫn viên"
      >
        <GuideGoatSvg className="goat-guide-svg" />
        {!expanded && (
          <span className="goat-unread-chip" aria-hidden="true">
            <MessageCircle size={11} />
          </span>
        )}
      </button>
    </div>
  );
};
