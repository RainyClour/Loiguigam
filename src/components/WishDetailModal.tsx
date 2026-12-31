import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X, Heart, Download, Film, Pencil, Trash2, Pin, Award } from 'lucide-react';
import { CARD_PALETTES, WISH_CATEGORIES, type Wish } from '../types';
import { downloadWishAnimatedGif, downloadWishKeepsake } from '../keepsake';

interface WishDetailModalProps {
  wish: Wish | null;
  currentUid: string | null;
  isBlessed: boolean;
  blessingLoading: boolean;
  onClose: () => void;
  onBless: (wish: Wish) => void;
  onEdit: (wish: Wish) => void;
  onDelete: (wish: Wish) => void;
  onNotify?: (msg: string) => void;
}

const MODAL_EASE = [0.22, 1, 0.36, 1] as const;

export const WishDetailModal: React.FC<WishDetailModalProps> = ({
  wish,
  currentUid,
  isBlessed,
  blessingLoading,
  onClose,
  onBless,
  onEdit,
  onDelete,
  onNotify,
}) => {
  const [exportingGif, setExportingGif] = useState(false);

  const handleDownloadGif = async () => {
    if (!wish || exportingGif) return;
    setExportingGif(true);
    try {
      await downloadWishAnimatedGif(wish);
      onNotify?.('Đã lưu thiệp ước nguyện dạng ảnh động GIF');
    } catch {
      onNotify?.('Không thể tạo ảnh động GIF lúc này, bạn thử lại nhé');
    } finally {
      setExportingGif(false);
    }
  };

  return (
    <AnimatePresence>
      {wish && (() => {
        const palette = CARD_PALETTES[wish.cardColor] || CARD_PALETTES.vermilion;
        const cat = WISH_CATEGORIES[wish.category] || WISH_CATEGORIES.ssc;
        const isOwner = Boolean(currentUid && currentUid === wish.ownerId);

        const formattedDate = new Date(wish.createdAtMs || Date.now()).toLocaleString('vi-VN', {
          hour: '2-digit',
          minute: '2-digit',
          day: '2-digit',
          month: '2-digit',
          year: 'numeric',
        });

        return (
          <motion.div
            key={wish.id}
            className="modal-backdrop"
            role="dialog"
            aria-modal="true"
            aria-label={`Thẻ ước nguyện của ${wish.authorName}`}
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: MODAL_EASE }}
          >
            <motion.div
              className="detail-card-wrapper"
              onClick={(e) => e.stopPropagation()}
              initial={{ opacity: 0, y: 14, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.98 }}
              transition={{ duration: 0.26, ease: MODAL_EASE }}
            >
              <button
                type="button"
                className="detail-close-btn"
                onClick={onClose}
                aria-label="Đóng thẻ ước nguyện"
              >
                <X size={16} strokeWidth={1.6} />
              </button>

              <article
                className="ceremonial-detail-slip"
                style={{
                  background: `linear-gradient(155deg, ${palette.bg}, ${palette.bgEnd})`,
                  color: palette.text,
                  borderColor: palette.border,
                }}
              >
                <div className="detail-slip-inner" style={{ borderColor: `${palette.border}88` }}>
                  <div className="detail-hole" aria-hidden="true" />

                  <div className="detail-badges">
                    <span
                      className="detail-tag"
                      style={{ color: palette.subtext, borderColor: `${palette.border}70` }}
                    >
                      {cat.label}
                    </span>
                    {wish.pinned && (
                      <span
                        className="detail-tag"
                        style={{ color: palette.subtext, borderColor: `${palette.border}70` }}
                      >
                        <Pin size={12} strokeWidth={1.6} /> Ghim nổi bật
                      </span>
                    )}
                    {wish.isOfficial && (
                      <span
                        className="detail-tag"
                        style={{ color: palette.subtext, borderColor: `${palette.border}70` }}
                      >
                        <Award size={12} strokeWidth={1.6} /> SSC
                      </span>
                    )}
                  </div>

                  <div className="detail-emoji">{wish.emoji}</div>

                  <blockquote className="detail-message">{wish.message}</blockquote>

                  <div className="detail-author-block" style={{ color: palette.subtext }}>
                    {wish.authorAvatar && (
                      <img
                        src={wish.authorAvatar}
                        alt={wish.authorName}
                        className="detail-avatar"
                        referrerPolicy="no-referrer"
                      />
                    )}
                    <div>
                      <div className="detail-author-name">{wish.authorName}</div>
                      <div className="detail-timestamp tabular-count">{formattedDate}</div>
                    </div>
                  </div>
                </div>
              </article>

              <div className="detail-actions-bar">
                <button
                  type="button"
                  className={`btn-ceremonial-primary ${isBlessed ? 'is-blessed' : ''}`}
                  onClick={() => onBless(wish)}
                  disabled={blessingLoading}
                >
                  <Heart size={15} strokeWidth={1.6} fill={isBlessed ? 'currentColor' : 'none'} />
                  <span className="tabular-count">
                    {isBlessed ? 'Đã gửi chúc lành' : 'Gửi chúc lành'} ({wish.blessingsCount})
                  </span>
                </button>

                <button
                  type="button"
                  className="btn-ceremonial-ghost"
                  onClick={() => downloadWishKeepsake(wish)}
                >
                  <Download size={15} strokeWidth={1.6} /> Lưu PNG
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

                {isOwner && (
                  <div className="detail-owner-actions">
                    <button
                      type="button"
                      className="icon-pill-btn"
                      onClick={() => onEdit(wish)}
                      title="Chỉnh sửa lời chúc"
                      aria-label="Chỉnh sửa lời chúc"
                    >
                      <Pencil size={15} strokeWidth={1.6} />
                    </button>
                    <button
                      type="button"
                      className="icon-pill-btn danger"
                      onClick={() => onDelete(wish)}
                      title="Xóa lời chúc"
                      aria-label="Xóa lời chúc"
                    >
                      <Trash2 size={15} strokeWidth={1.6} />
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        );
      })()}
    </AnimatePresence>
  );
};
