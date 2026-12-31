import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X, Send, Sparkles, ExternalLink } from 'lucide-react';
import {
  CARD_PALETTES,
  CEREMONIAL_EMOJIS,
  WISH_CATEGORIES,
  type CardColor,
  type Wish,
  type WishCategory,
} from '../types';

interface WishComposerModalProps {
  open: boolean;
  editingWish?: Wish | null;
  defaultAuthorName: string;
  isSignedIn: boolean;
  submitting: boolean;
  authFallbackUrl?: string | null;
  errorMessage?: string | null;
  onClose: () => void;
  onSubmit: (payload: {
    authorName: string;
    message: string;
    emoji: string;
    category: WishCategory;
    cardColor: CardColor;
  }) => Promise<void>;
}

const MODAL_EASE = [0.22, 1, 0.36, 1] as const;

export const WishComposerModal: React.FC<WishComposerModalProps> = ({
  open,
  editingWish,
  defaultAuthorName,
  isSignedIn,
  submitting,
  authFallbackUrl,
  errorMessage,
  onClose,
  onSubmit,
}) => {
  const [authorName, setAuthorName] = useState(defaultAuthorName);
  const [message, setMessage] = useState('');
  const [emoji, setEmoji] = useState('🎋');
  const [category, setCategory] = useState<WishCategory>('effort');
  const [cardColor, setCardColor] = useState<CardColor>('vermilion');

  useEffect(() => {
    if (!open) return;
    if (editingWish) {
      setAuthorName(editingWish.authorName);
      setMessage(editingWish.message);
      setEmoji(editingWish.emoji);
      setCategory(editingWish.category);
      setCardColor(editingWish.cardColor);
    } else {
      setAuthorName(defaultAuthorName || '');
      setMessage('');
      setEmoji('🎋');
      setCategory('effort');
      setCardColor('vermilion');
    }
  }, [open, editingWish, defaultAuthorName]);

  const palette = CARD_PALETTES[cardColor];
  const remaining = 420 - message.length;

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() || submitting) return;
    await onSubmit({
      authorName: authorName.trim() || defaultAuthorName || 'Thành viên SSC',
      message: message.trim(),
      emoji,
      category,
      cardColor,
    });
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="composer-title"
          onClick={onClose}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: MODAL_EASE }}
        >
          <motion.div
            className="modal-sheet composer-sheet"
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, y: 14, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.985 }}
            transition={{ duration: 0.26, ease: MODAL_EASE }}
          >
            <div className="modal-header">
              <div>
                <p className="modal-eyebrow">Gửi lời chúc SSC</p>
                <h2 id="composer-title">
                  {editingWish ? 'Sửa thẻ ước nguyện' : 'Viết lời chúc treo lên Cây Nêu'}
                </h2>
              </div>
              <button
                type="button"
                className="icon-pill-btn"
                onClick={onClose}
                aria-label="Đóng khung viết lời chúc"
              >
                <X size={16} strokeWidth={1.6} />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="composer-layout">
              <div className="composer-fields">
                <div className="field-group">
                  <label htmlFor="wish-author">Tên hiển thị trên thẻ (hoặc biệt danh SSC)</label>
                  <input
                    id="wish-author"
                    type="text"
                    maxLength={60}
                    value={authorName}
                    onChange={(e) => setAuthorName(e.target.value)}
                    placeholder="VD: Minh Anh (K26 SSC)"
                    required
                  />
                </div>

                <div className="field-group">
                  <div className="field-label-row">
                    <label htmlFor="wish-message">Lời chúc, mục tiêu hoặc kỉ niệm muốn gửi</label>
                    <span className={`char-counter tabular-count ${remaining < 40 ? 'warn' : ''}`}>
                      {message.length}/420
                    </span>
                  </div>
                  <textarea
                    id="wish-message"
                    rows={4}
                    maxLength={420}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Viết điều ước năm mới, mục tiêu học tập hoặc lời nhắn gửi mọi người ở SSC"
                    required
                  />
                </div>

                <div className="field-group">
                  <label>Biểu tượng đính kèm</label>
                  <div className="emoji-picker-grid">
                    {CEREMONIAL_EMOJIS.map((item) => (
                      <button
                        key={item}
                        type="button"
                        className={`emoji-choice-btn ${emoji === item ? 'selected' : ''}`}
                        onClick={() => setEmoji(item)}
                        aria-label={`Chọn biểu tượng ${item}`}
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="field-row-two">
                  <div className="field-group">
                    <label htmlFor="wish-category">Chủ đề</label>
                    <select
                      id="wish-category"
                      value={category}
                      onChange={(e) => setCategory(e.target.value as WishCategory)}
                    >
                      {(Object.keys(WISH_CATEGORIES) as WishCategory[]).map((key) => (
                        <option key={key} value={key}>
                          {WISH_CATEGORIES[key].label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="field-group">
                    <label>Màu giấy thẻ</label>
                    <div className="color-swatches">
                      {(Object.keys(CARD_PALETTES) as CardColor[]).map((colorKey) => (
                        <button
                          key={colorKey}
                          type="button"
                          className={`color-swatch ${cardColor === colorKey ? 'selected' : ''}`}
                          style={{
                            background: `linear-gradient(145deg, ${CARD_PALETTES[colorKey].bg}, ${CARD_PALETTES[colorKey].bgEnd})`,
                            borderColor: CARD_PALETTES[colorKey].border,
                          }}
                          title={CARD_PALETTES[colorKey].name}
                          aria-label={`Màu thẻ ${CARD_PALETTES[colorKey].name}`}
                          onClick={() => setCardColor(colorKey)}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                {errorMessage && (
                  <div className="inline-alert" role="alert">
                    <span>{errorMessage}</span>
                    {authFallbackUrl && (
                      <a
                        href={authFallbackUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-alert-link"
                      >
                        Mở trình duyệt để đăng nhập <ExternalLink size={13} strokeWidth={1.6} />
                      </a>
                    )}
                  </div>
                )}

                <div className="composer-actions">
                  <button type="button" className="btn-ceremonial-ghost" onClick={onClose}>
                    Hủy
                  </button>
                  <button
                    type="submit"
                    className="btn-ceremonial-primary"
                    disabled={submitting || !message.trim()}
                  >
                    {submitting ? (
                      <>Đang treo thẻ...</>
                    ) : (
                      <>
                        <Send size={15} strokeWidth={1.6} />
                        {editingWish
                          ? 'Lưu thay đổi'
                          : isSignedIn
                            ? 'Treo lên Cây Nêu'
                            : 'Đăng nhập Google để treo'}
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Live Tanzaku Slip Preview */}
              <aside className="composer-preview-col" aria-label="Xem trước thẻ ước nguyện">
                <span className="preview-caption">
                  <Sparkles size={13} strokeWidth={1.6} /> Xem trước thẻ
                </span>
                <div
                  className="preview-tanzaku"
                  style={{
                    background: `linear-gradient(160deg, ${palette.bg}, ${palette.bgEnd})`,
                    color: palette.text,
                    borderColor: palette.border,
                  }}
                >
                  <div className="preview-cord" aria-hidden="true" />
                  <div className="preview-hole" aria-hidden="true" />
                  <span className="preview-emoji">{emoji}</span>
                  <span className="preview-cat" style={{ color: palette.subtext }}>
                    {WISH_CATEGORIES[category].shortLabel}
                  </span>
                  <p className="preview-text">
                    {message.trim()
                      ? message.trim()
                      : 'Lời chúc của bạn sẽ hiện trên Cây Nêu ngay sau khi gửi.'}
                  </p>
                  <span className="preview-author" style={{ color: palette.subtext }}>
                    {authorName.trim() || defaultAuthorName || 'Thành viên SSC'}
                  </span>
                  <div className="preview-tassel" aria-hidden="true" />
                </div>
              </aside>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
