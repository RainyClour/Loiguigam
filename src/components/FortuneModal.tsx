import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { animate, createTimeline, stagger } from 'animejs';
import { X, Sparkles, RefreshCw, Film } from 'lucide-react';
import { SSC_SPRING_FORTUNES } from '../types';
import { soundscape } from '../audio';
import { downloadFortuneAnimatedGif } from '../keepsake';

interface FortuneModalProps {
  open: boolean;
  onClose: () => void;
  onUseAsInspiration: () => void;
  onNotify?: (msg: string) => void;
}

const MODAL_EASE = [0.22, 1, 0.36, 1] as const;

export const FortuneModal: React.FC<FortuneModalProps> = ({
  open,
  onClose,
  onUseAsInspiration,
  onNotify,
}) => {
  const [shaking, setShaking] = useState(false);
  const [fortuneIdx, setFortuneIdx] = useState<number | null>(null);
  const [exportingGif, setExportingGif] = useState(false);

  const cupRef = useRef<HTMLDivElement | null>(null);
  const slipRef = useRef<HTMLDivElement | null>(null);

  const fortune = fortuneIdx !== null ? SSC_SPRING_FORTUNES[fortuneIdx] : null;

  // Anime.js choreographed fortune slip unfurl whenever a new fortune is drawn
  useEffect(() => {
    if (!open || !fortune || !slipRef.current) return;
    const nodes = slipRef.current.querySelectorAll('.fortune-reveal-item');
    if (nodes.length === 0) return;

    const anim = animate(nodes, {
      opacity: [0, 1],
      translateY: [12, 0],
      duration: 420,
      delay: stagger(55),
      ease: 'outCubic',
    });

    return () => {
      anim.pause();
    };
  }, [open, fortuneIdx, fortune]);

  const drawFortune = () => {
    if (shaking) return;
    setShaking(true);
    soundscape.playChime(0.14, 3);

    // Anime.js tactile bamboo cup shake & rising fortune sticks
    if (cupRef.current) {
      const sticks = cupRef.current.querySelectorAll('.fortune-sticks span');
      const tl = createTimeline({ defaults: { ease: 'inOutQuad' } });
      tl.add(cupRef.current, {
        rotate: [0, -10, 10, -8, 8, -4, 0],
        translateY: [0, -4, 2, -5, 1, 0],
        duration: 620,
      });
      if (sticks.length > 0) {
        tl.add(
          sticks,
          {
            translateY: [0, -16, -4, -12, 0],
            delay: stagger(45),
            duration: 540,
          },
          40,
        );
      }
    }

    window.setTimeout(() => {
      let next = Math.floor(Math.random() * SSC_SPRING_FORTUNES.length);
      if (SSC_SPRING_FORTUNES.length > 1 && next === fortuneIdx) {
        next =
          (next + 1 + Math.floor(Math.random() * (SSC_SPRING_FORTUNES.length - 1))) %
          SSC_SPRING_FORTUNES.length;
      }
      setFortuneIdx(next);
      setShaking(false);
      soundscape.playWishCelebration();
    }, 680);
  };

  const handleDownloadGif = async () => {
    if (!fortune || exportingGif) return;
    setExportingGif(true);
    try {
      await downloadFortuneAnimatedGif(fortune);
      onNotify?.('Đã tải thiệp quẻ đầu xuân dạng ảnh động GIF');
    } catch {
      onNotify?.('Không thể tạo ảnh động GIF lúc này, bạn thử lại nhé');
    } finally {
      setExportingGif(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Gieo Quẻ Đầu Xuân SSC"
          onClick={onClose}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: MODAL_EASE }}
        >
          <motion.div
            className="modal-sheet fortune-sheet"
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, y: 14, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.985 }}
            transition={{ duration: 0.26, ease: MODAL_EASE }}
          >
            <div className="modal-header">
              <div>
                <p className="modal-eyebrow">
                  Gieo quẻ đầu năm · {SSC_SPRING_FORTUNES.length} quẻ
                </p>
                <h2>Rút một lời nhắn đầu năm từ SSC</h2>
              </div>
              <button
                type="button"
                className="icon-pill-btn"
                onClick={onClose}
                aria-label="Đóng gieo quẻ"
              >
                <X size={16} strokeWidth={1.6} />
              </button>
            </div>

            <div className="fortune-body">
              {!fortune ? (
                <div className="fortune-cup-stage">
                  <div
                    ref={cupRef}
                    className={`fortune-bamboo-cup ${shaking ? 'shaking' : ''}`}
                    aria-hidden="true"
                  >
                    <div className="fortune-sticks">
                      <span />
                      <span />
                      <span />
                      <span />
                    </div>
                    <div className="fortune-cylinder">SSC</div>
                  </div>
                  <p className="fortune-intro">
                    Lắc ống xăm gồm {SSC_SPRING_FORTUNES.length} quẻ khác nhau để rút ngẫu nhiên
                    một lời nhắn đầu năm về học tập và giữ sức khỏe.
                  </p>
                  <button
                    type="button"
                    className="btn-ceremonial-primary"
                    onClick={drawFortune}
                    disabled={shaking}
                  >
                    <Sparkles size={16} strokeWidth={1.6} />
                    {shaking ? 'Đang rút quẻ...' : 'Lắc ống xăm'}
                  </button>
                </div>
              ) : (
                <div ref={slipRef} className="fortune-slip-reveal" key={fortune.code}>
                  <span className="fortune-code fortune-reveal-item">
                    {fortune.code} / {SSC_SPRING_FORTUNES.length}
                  </span>
                  <h3 className="fortune-reveal-item">{fortune.title}</h3>
                  <blockquote className="fortune-verse fortune-reveal-item">
                    {fortune.verse}
                  </blockquote>
                  <p className="fortune-meaning fortune-reveal-item">{fortune.meaning}</p>
                  <div className="fortune-actions fortune-reveal-item">
                    <button
                      type="button"
                      className="btn-ceremonial-ghost"
                      onClick={drawFortune}
                      disabled={shaking}
                    >
                      <RefreshCw size={15} strokeWidth={1.6} /> Rút quẻ khác
                    </button>
                    <button
                      type="button"
                      className="btn-ceremonial-ghost"
                      onClick={handleDownloadGif}
                      disabled={exportingGif}
                    >
                      <Film size={15} strokeWidth={1.6} />
                      {exportingGif ? 'Đang tạo GIF...' : 'Lưu GIF động'}
                    </button>
                    <button
                      type="button"
                      className="btn-ceremonial-primary"
                      onClick={() => {
                        onClose();
                        onUseAsInspiration();
                      }}
                    >
                      <Sparkles size={15} strokeWidth={1.6} /> Viết lời chúc
                    </button>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
