import React, { useState } from 'react';
import { X, Sparkles, RefreshCw } from 'lucide-react';
import { SSC_SPRING_FORTUNES } from '../types';
import { soundscape } from '../audio';

interface FortuneModalProps {
  open: boolean;
  onClose: () => void;
  onUseAsInspiration: () => void;
}

export const FortuneModal: React.FC<FortuneModalProps> = ({
  open,
  onClose,
  onUseAsInspiration,
}) => {
  const [shaking, setShaking] = useState(false);
  const [fortuneIdx, setFortuneIdx] = useState<number | null>(null);

  if (!open) return null;

  const drawFortune = () => {
    setShaking(true);
    soundscape.playChime(0.14, 3);
    window.setTimeout(() => {
      const next = Math.floor(Math.random() * SSC_SPRING_FORTUNES.length);
      setFortuneIdx(next);
      setShaking(false);
      soundscape.playWishCelebration();
    }, 680);
  };

  const fortune = fortuneIdx !== null ? SSC_SPRING_FORTUNES[fortuneIdx] : null;

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Gieo Quẻ Đầu Xuân SSC" onClick={onClose}>
      <div className="modal-sheet fortune-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <p className="modal-eyebrow">QUẺ XUÂN KHÍCH LỆ · SSC</p>
            <h2>Gieo Một Lời Nhắn Đầu Năm</h2>
          </div>
          <button type="button" className="icon-pill-btn" onClick={onClose} aria-label="Đóng gieo quẻ">
            <X size={18} />
          </button>
        </div>

        <div className="fortune-body">
          {!fortune ? (
            <div className="fortune-cup-stage">
              <div className={`fortune-bamboo-cup ${shaking ? 'shaking' : ''}`} aria-hidden="true">
                <div className="fortune-sticks">
                  <span />
                  <span />
                  <span />
                  <span />
                </div>
                <div className="fortune-cylinder">SSC</div>
              </div>
              <p className="fortune-intro">
                Lắc ống xăm tre đầu xuân để nhận một thông điệp khích lệ tinh thần tự học và bình
                an từ cộng đồng SSC.
              </p>
              <button
                type="button"
                className="btn-ceremonial-primary"
                onClick={drawFortune}
                disabled={shaking}
              >
                <Sparkles size={16} />
                {shaking ? 'Đang rút quẻ xuân...' : 'Lắc Ống Xăm Nhận Quẻ'}
              </button>
            </div>
          ) : (
            <div className="fortune-slip-reveal">
              <span className="fortune-code">{fortune.code}</span>
              <h3>{fortune.title}</h3>
              <blockquote className="fortune-verse">“{fortune.verse}”</blockquote>
              <p className="fortune-meaning">{fortune.meaning}</p>
              <div className="fortune-actions">
                <button
                  type="button"
                  className="btn-ceremonial-ghost"
                  onClick={drawFortune}
                  disabled={shaking}
                >
                  <RefreshCw size={15} /> Gieo Quẻ Khác
                </button>
                <button
                  type="button"
                  className="btn-ceremonial-primary"
                  onClick={() => {
                    onClose();
                    onUseAsInspiration();
                  }}
                >
                  <Sparkles size={15} /> Viết Điều Ước Ngay
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
