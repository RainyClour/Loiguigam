import React from 'react';
import { X, Heart, Download, Pencil, Trash2, Pin, Award } from 'lucide-react';
import { CARD_PALETTES, WISH_CATEGORIES, type Wish } from '../types';
import { downloadWishKeepsake } from '../keepsake';

interface WishDetailModalProps {
  wish: Wish | null;
  currentUid: string | null;
  isBlessed: boolean;
  blessingLoading: boolean;
  onClose: () => void;
  onBless: (wish: Wish) => void;
  onEdit: (wish: Wish) => void;
  onDelete: (wish: Wish) => void;
}

export const WishDetailModal: React.FC<WishDetailModalProps> = ({
  wish,
  currentUid,
  isBlessed,
  blessingLoading,
  onClose,
  onBless,
  onEdit,
  onDelete,
}) => {
  if (!wish) return null;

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
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={`Thẻ ước nguyện của ${wish.authorName}`}
      onClick={onClose}
    >
      <div className="detail-card-wrapper" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="detail-close-btn"
          onClick={onClose}
          aria-label="Đóng thẻ ước nguyện"
        >
          <X size={18} />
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
                {cat.emoji} {cat.label}
              </span>
              {wish.pinned && (
                <span
                  className="detail-tag"
                  style={{ color: palette.subtext, borderColor: `${palette.border}70` }}
                >
                  <Pin size={12} /> Ghim nổi bật
                </span>
              )}
              {wish.isOfficial && (
                <span
                  className="detail-tag"
                  style={{ color: palette.subtext, borderColor: `${palette.border}70` }}
                >
                  <Award size={12} /> SSC
                </span>
              )}
            </div>

            <div className="detail-emoji">{wish.emoji}</div>

            <blockquote className="detail-message">“{wish.message}”</blockquote>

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
                <div className="detail-author-name">— {wish.authorName} —</div>
                <div className="detail-timestamp">{formattedDate}</div>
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
            <Heart size={16} fill={isBlessed ? 'currentColor' : 'none'} />
            {isBlessed ? 'Đã gửi chúc lành' : 'Gửi chúc lành'} ({wish.blessingsCount})
          </button>

          <button
            type="button"
            className="btn-ceremonial-ghost"
            onClick={() => downloadWishKeepsake(wish)}
          >
            <Download size={15} /> Lưu ảnh kỉ niệm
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
                <Pencil size={15} />
              </button>
              <button
                type="button"
                className="icon-pill-btn danger"
                onClick={() => onDelete(wish)}
                title="Xóa lời chúc"
                aria-label="Xóa lời chúc"
              >
                <Trash2 size={15} />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
