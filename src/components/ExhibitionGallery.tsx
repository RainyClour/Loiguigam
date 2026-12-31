import React, { useMemo, useState, useEffect } from 'react';
import {
  Sparkles,
  Search,
  Heart,
  Pin,
  Play,
  Pause,
  ChevronLeft,
  ChevronRight,
  Compass,
  ScrollText,
} from 'lucide-react';
import {
  CARD_PALETTES,
  WISH_CATEGORIES,
  type Wish,
  type WishCategory,
} from '../types';

interface ExhibitionGalleryProps {
  wishes: Wish[];
  onSelectWish: (wish: Wish) => void;
  onOpenComposer: () => void;
  onOpenFortune: () => void;
}

export const ExhibitionGallery: React.FC<ExhibitionGalleryProps> = ({
  wishes,
  onSelectWish,
  onOpenComposer,
  onOpenFortune,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<'all' | WishCategory>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'blessings' | 'featured'>('featured');
  const [searchQuery, setSearchQuery] = useState('');
  const [tourActive, setTourActive] = useState(false);
  const [tourIndex, setTourIndex] = useState(0);

  const featuredWishes = useMemo(
    () => wishes.filter((w) => w.pinned || w.isOfficial).slice(0, 6),
    [wishes],
  );

  const filteredWishes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = wishes.filter((w) => {
      if (selectedCategory !== 'all' && w.category !== selectedCategory) return false;
      if (q) {
        return (
          w.message.toLowerCase().includes(q) ||
          w.authorName.toLowerCase().includes(q) ||
          w.emoji.includes(q)
        );
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'featured') {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
        return b.createdAtMs - a.createdAtMs;
      }
      if (sortBy === 'blessings') {
        return b.blessingsCount - a.blessingsCount || b.createdAtMs - a.createdAtMs;
      }
      return b.createdAtMs - a.createdAtMs;
    });
  }, [wishes, selectedCategory, searchQuery, sortBy]);

  const totalBlessings = useMemo(
    () => wishes.reduce((acc, w) => acc + (w.blessingsCount || 0), 0),
    [wishes],
  );

  const uniqueAuthors = useMemo(
    () => new Set(wishes.map((w) => w.ownerId || w.authorName)).size,
    [wishes],
  );

  useEffect(() => {
    if (!tourActive || filteredWishes.length === 0) return;
    const timer = window.setInterval(() => {
      setTourIndex((prev) => (prev + 1) % filteredWishes.length);
    }, 4800);
    return () => window.clearInterval(timer);
  }, [tourActive, filteredWishes.length]);

  const currentTourWish =
    filteredWishes.length > 0 ? filteredWishes[tourIndex % filteredWishes.length] : null;

  return (
    <div className="exhibition-shell" id="exhibition-gallery">
      {/* Architectural Spotlight Hero */}
      <section className="exhibition-hero">
        <div className="exhibition-hero-inner">
          <p className="exhibition-kicker">TRIỂN LÃM KÍ ỨC &amp; ƯỚC NGUYỆN · SSC</p>
          <h1 className="exhibition-title">
            Cây Nêu Ước Nguyện — Lưu Trữ Kí Ức &amp; Nỗ Lực Đồng Hành
          </h1>
          <p className="exhibition-lead">
            Nơi giao thoa giữa truyền thống dựng Cây Nêu đón bình an ngày Tết Việt Nam và phong
            tục treo thẻ ước nguyện đầu năm Nhật Bản. Mỗi tấm thẻ là một dấu mốc nhắc nhở ta đã
            từng cố gắng thế nào cùng cộng đồng SSC.
          </p>

          <div className="exhibition-stats-row">
            <div className="exhibition-stat">
              <span className="exhibition-stat-value">{wishes.length}</span>
              <span className="exhibition-stat-label">Thẻ ước nguyện</span>
            </div>
            <div className="exhibition-stat">
              <span className="exhibition-stat-value">{uniqueAuthors}</span>
              <span className="exhibition-stat-label">Thành viên góp lời</span>
            </div>
            <div className="exhibition-stat">
              <span className="exhibition-stat-value">{totalBlessings}</span>
              <span className="exhibition-stat-label">Lượt chúc lành</span>
            </div>
          </div>

          <div className="exhibition-hero-actions">
            <button
              type="button"
              className="btn-ceremonial-primary"
              onClick={onOpenComposer}
            >
              <Sparkles size={17} />
              Gửi Thẻ Ước Nguyện
            </button>
            <button
              type="button"
              className="btn-ceremonial-ghost"
              onClick={() => {
                setTourIndex(0);
                setTourActive((prev) => !prev);
              }}
              disabled={filteredWishes.length === 0}
            >
              {tourActive ? <Pause size={16} /> : <Play size={16} />}
              {tourActive ? 'Tạm dừng Trình chiếu' : 'Tham quan Trình chiếu'}
            </button>
            <button
              type="button"
              className="btn-ceremonial-ghost"
              onClick={onOpenFortune}
            >
              <ScrollText size={16} />
              Gieo Quẻ Đầu Xuân
            </button>
          </div>
        </div>
      </section>

      {/* Guided Curatorial Slideshow Spotlight */}
      {tourActive && currentTourWish && (
        <section className="exhibition-tour-stage" aria-live="polite">
          <div className="tour-stage-frame">
            <div className="tour-stage-meta">
              <span>
                CHẾ ĐỘ THAM QUAN · {(tourIndex % filteredWishes.length) + 1} /{' '}
                {filteredWishes.length}
              </span>
              <div className="tour-controls">
                <button
                  type="button"
                  className="icon-pill-btn"
                  onClick={() =>
                    setTourIndex(
                      (prev) => (prev - 1 + filteredWishes.length) % filteredWishes.length,
                    )
                  }
                  aria-label="Lời chúc trước"
                >
                  <ChevronLeft size={16} />
                </button>
                <button
                  type="button"
                  className="icon-pill-btn"
                  onClick={() => setTourIndex((prev) => (prev + 1) % filteredWishes.length)}
                  aria-label="Lời chúc tiếp theo"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
            <div className="tour-stage-body" onClick={() => onSelectWish(currentTourWish)}>
              <div className="tour-emoji">{currentTourWish.emoji}</div>
              <blockquote className="tour-quote">“{currentTourWish.message}”</blockquote>
              <p className="tour-author">
                — {currentTourWish.authorName} ·{' '}
                {WISH_CATEGORIES[currentTourWish.category]?.label || 'Gửi SSC'}
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Cultural Heritage Alcove (Authentic meaning from user's screenshots) */}
      <section className="exhibition-section">
        <div className="section-heading">
          <span className="section-eyebrow">
            <Compass size={14} /> CỘI NGUỒN Ý NGHĨA
          </span>
          <h2>Bốn Giá Trị Cốt Lõi Của Cây Nêu Ước Nguyện</h2>
        </div>

        <div className="heritage-grid">
          <article className="heritage-plaque">
            <span className="plaque-num">01</span>
            <h3>Bảo Vệ Bình An</h3>
            <p>
              Theo truyền thống dân gian Việt Nam, thân tre xanh dựng cao trước hiên nhà dịp Tết
              để giữ gìn sự bình an, xua đi muộn phiền cũ kỹ và chở che cho mọi người.
            </p>
          </article>
          <article className="heritage-plaque">
            <span className="plaque-num">02</span>
            <h3>An Lành &amp; Thịnh Vượng</h3>
            <p>
              Cây nêu là nơi gửi gắm ước vọng về một năm mới suôn sẻ, mùa màng tri thức tươi tốt,
              mọi nỗ lực học tập và phát triển đều đơm hoa kết trái.
            </p>
          </article>
          <article className="heritage-plaque">
            <span className="plaque-num">03</span>
            <h3>Cầu Nối Trời Đất</h3>
            <p>
              Như trục giao hòa đón sinh khí đất trời, kết hợp cùng những tấm thẻ ước nguyện
              Tanabata Nhật Bản rung rinh trong gió xuân đêm pháo hoa.
            </p>
          </article>
          <article className="heritage-plaque">
            <span className="plaque-num">04</span>
            <h3>Kí Ức Đồng Hành SSC</h3>
            <p>
              Lưu giữ trọn vẹn tâm tư, mục tiêu và sự sum vầy của cộng đồng SSC — để bất cứ lúc
              nào quay lại, ta vẫn thấy ngọn lửa cố gắng của chính mình.
            </p>
          </article>
        </div>
      </section>

      {/* Featured Pinned Sanctuary */}
      {featuredWishes.length > 0 && (
        <section className="exhibition-section">
          <div className="section-heading">
            <span className="section-eyebrow">
              <Pin size={14} /> SẢNH VINH DANH
            </span>
            <h2>Những Dấu Ấn Nổi Bật</h2>
          </div>

          <div className="featured-gallery-grid">
            {featuredWishes.map((wish) => {
              const palette = CARD_PALETTES[wish.cardColor] || CARD_PALETTES.gold;
              return (
                <button
                  key={wish.id}
                  type="button"
                  className="museum-featured-card"
                  style={{
                    background: `linear-gradient(155deg, ${palette.bg}, ${palette.bgEnd})`,
                    color: palette.text,
                    borderColor: palette.border,
                  }}
                  onClick={() => onSelectWish(wish)}
                >
                  <div className="museum-card-top">
                    <span className="museum-emoji">{wish.emoji}</span>
                    <span
                      className="museum-badge"
                      style={{ color: palette.subtext, borderColor: `${palette.border}80` }}
                    >
                      {wish.isOfficial ? 'Chính thức SSC' : 'Ghim nổi bật'}
                    </span>
                  </div>
                  <p className="museum-message">“{wish.message}”</p>
                  <div className="museum-card-footer" style={{ color: palette.subtext }}>
                    <span>— {wish.authorName}</span>
                    <span className="museum-blessings">
                      <Heart size={13} /> {wish.blessingsCount}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Panoramic Wish Wall */}
      <section className="exhibition-section">
        <div className="section-heading-row">
          <div className="section-heading">
            <span className="section-eyebrow">BỨC TƯỜNG ƯỚC NGUYỆN</span>
            <h2>Tất Cả Thông Điệp Từ Cộng Đồng ({filteredWishes.length})</h2>
          </div>

          <div className="exhibition-toolbar">
            <div className="search-input-wrap">
              <Search size={15} />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm theo nội dung hoặc tên..."
                aria-label="Tìm kiếm lời chúc"
              />
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'newest' | 'blessings' | 'featured')}
              aria-label="Sắp xếp lời chúc"
              className="sort-select"
            >
              <option value="featured">Nổi bật &amp; Mới nhất</option>
              <option value="newest">Mới nhất</option>
              <option value="blessings">Nhiều chúc lành nhất</option>
            </select>
          </div>
        </div>

        <div className="category-filter-row" role="tablist" aria-label="Lọc theo chủ đề">
          <button
            type="button"
            className={`filter-chip ${selectedCategory === 'all' ? 'active' : ''}`}
            onClick={() => setSelectedCategory('all')}
          >
            Tất cả ({wishes.length})
          </button>
          {(Object.keys(WISH_CATEGORIES) as WishCategory[]).map((cat) => (
            <button
              key={cat}
              type="button"
              className={`filter-chip ${selectedCategory === cat ? 'active' : ''}`}
              onClick={() => setSelectedCategory(cat)}
            >
              <span>{WISH_CATEGORIES[cat].emoji}</span>
              {WISH_CATEGORIES[cat].shortLabel}
            </button>
          ))}
        </div>

        {filteredWishes.length === 0 ? (
          <div className="exhibition-empty">
            <p>
              {wishes.length === 0
                ? 'Cây Nêu đang chờ những tấm thẻ ước nguyện đầu tiên của đại gia đình SSC.'
                : 'Không tìm thấy thẻ ước nguyện phù hợp với bộ lọc hiện tại.'}
            </p>
            <button
              type="button"
              className="btn-ceremonial-primary"
              onClick={onOpenComposer}
            >
              Viết lời chúc đầu tiên
            </button>
          </div>
        ) : (
          <div className="panoramic-wish-grid">
            {filteredWishes.map((wish) => {
              const palette = CARD_PALETTES[wish.cardColor] || CARD_PALETTES.vermilion;
              const cat = WISH_CATEGORIES[wish.category] || WISH_CATEGORIES.ssc;
              return (
                <button
                  key={wish.id}
                  type="button"
                  className="tanzaku-gallery-card"
                  style={{
                    background: `linear-gradient(165deg, ${palette.bg}, ${palette.bgEnd})`,
                    color: palette.text,
                    borderColor: `${palette.border}cc`,
                  }}
                  onClick={() => onSelectWish(wish)}
                >
                  <div className="tanzaku-hole" aria-hidden="true" />
                  <div className="tanzaku-card-head">
                    <span className="tanzaku-emoji">{wish.emoji}</span>
                    <span className="tanzaku-cat" style={{ color: palette.subtext }}>
                      {cat.shortLabel}
                    </span>
                  </div>
                  <p className="tanzaku-msg">{wish.message}</p>
                  <div className="tanzaku-foot" style={{ color: palette.subtext }}>
                    <span className="tanzaku-author">{wish.authorName}</span>
                    <span className="tanzaku-hearts">
                      <Heart size={12} /> {wish.blessingsCount}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
