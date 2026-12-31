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
      let next = Math.floor(Math.random() * SSC_SPRING_FORTUNES.length);
      if (SSC_SPRING_FORTUNES.length > 1 && next === fortuneIdx) {
        next = (next + 1 + Math.floor(Math.random() * (SSC_SPRING_FORTUNES.length - 1))) % SSC_SPRING_FORTUNES.length;
      }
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
            <p className="modal-eyebrow">GIEO QUẺ ĐẦU NĂM ({SSC_SPRING_FORTUNES.length} QUẺ)</p>
            <h2>Rút một lời nhắn đầu năm từ SSC</h2>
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
                Lắc ống xăm gồm {SSC_SPRING_FORTUNES.length} quẻ khác nhau để rút ngẫu nhiên một
                lời nhắn đầu năm về chuyện học hành và giữ sức khỏe.
              </p>
              <button
                type="button"
                className="btn-ceremonial-primary"
                onClick={drawFortune}
                disabled={shaking}
              >
                <Sparkles size={16} />
                {shaking ? 'Đang rút quẻ...' : 'Lắc ống xăm'}
              </button>
            </div>
          ) : (
            <div className="fortune-slip-reveal">
              <span className="fortune-code">
                {fortune.code} / {SSC_SPRING_FORTUNES.length}
              </span>
              <h3>{fortune.title}</h3>
              <blockquote className="fortune-verse">{fortune.verse}</blockquote>
              <p className="fortune-meaning">{fortune.meaning}</p>
              <div className="fortune-actions">
                <button
                  type="button"
                  className="btn-ceremonial-ghost"
                  onClick={drawFortune}
                  disabled={shaking}
                >
                  <RefreshCw size={15} /> Rút quẻ khác
                </button>
                <button
                  type="button"
                  className="btn-ceremonial-primary"
                  onClick={() => {
                    onClose();
                    onUseAsInspiration();
                  }}
                >
                  <Sparkles size={15} /> Viết lời chúc
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
