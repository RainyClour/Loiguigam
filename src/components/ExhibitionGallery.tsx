import React, { useMemo, useState, useEffect, useRef } from 'react';
import { animate, stagger } from 'animejs';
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

  const galleryRef = useRef<HTMLDivElement | null>(null);
  const gridRef = useRef<HTMLDivElement | null>(null);
  const [displayStats, setDisplayStats] = useState({ wishes: 0, authors: 0, blessings: 0 });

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

  // Anime.js smooth tabular-nums stat count-up
  useEffect(() => {
    const counter = {
      wishes: displayStats.wishes,
      authors: displayStats.authors,
      blessings: displayStats.blessings,
    };
    const anim = animate(counter, {
      wishes: wishes.length,
      authors: uniqueAuthors,
      blessings: totalBlessings,
      duration: 620,
      ease: 'outCubic',
      onUpdate: () => {
        setDisplayStats({
          wishes: Math.round(counter.wishes),
          authors: Math.round(counter.authors),
          blessings: Math.round(counter.blessings),
        });
      },
    });
    return () => {
      anim.pause();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wishes.length, uniqueAuthors, totalBlessings]);

  // Anime.js single restrained entrance for heritage plaques on mount
  useEffect(() => {
    if (!galleryRef.current) return;
    const plaques = galleryRef.current.querySelectorAll('.heritage-plaque');
    if (plaques.length === 0) return;
    const anim = animate(plaques, {
      opacity: [0, 1],
      translateY: [10, 0],
      delay: stagger(45),
      duration: 360,
      ease: 'outCubic',
    });
    return () => {
      anim.pause();
    };
  }, []);

  // Anime.js crisp staggered entrance when filter or sort updates
  useEffect(() => {
    if (!gridRef.current) return;
    const cards = gridRef.current.querySelectorAll('.tanzaku-gallery-card');
    if (cards.length === 0) return;
    const anim = animate(cards, {
      opacity: [0, 1],
      translateY: [10, 0],
      delay: stagger(24, { start: 0 }),
      duration: 300,
      ease: 'outCubic',
    });
    return () => {
      anim.pause();
    };
  }, [selectedCategory, sortBy, filteredWishes.length]);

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
    <div ref={galleryRef} className="exhibition-shell" id="exhibition-gallery">
      {/* Editorial Exhibition Hero */}
      <section className="exhibition-hero">
        <div className="exhibition-hero-inner">
          <p className="exhibition-kicker">Triển lãm Cây Nêu SSC</p>
          <h1 className="exhibition-title">Cây Nêu Ước Nguyện SSC</h1>
          <p className="exhibition-lead">
            Dự án kết hợp truyền thống dựng Cây Nêu ngày Tết của Việt Nam với cách treo thẻ điều
            ước đầu năm của Nhật Bản. Các thành viên SSC treo lời chúc và mục tiêu ở đây để lưu
            lại kỉ niệm và nhắc mình cố gắng trong năm mới.
          </p>

          <div className="exhibition-stats-row">
            <div className="exhibition-stat">
              <span className="exhibition-stat-value">{displayStats.wishes}</span>
              <span className="exhibition-stat-label">Thẻ ước nguyện</span>
            </div>
            <div className="exhibition-stat">
              <span className="exhibition-stat-value">{displayStats.authors}</span>
              <span className="exhibition-stat-label">Thành viên góp lời</span>
            </div>
            <div className="exhibition-stat">
              <span className="exhibition-stat-value">{displayStats.blessings}</span>
              <span className="exhibition-stat-label">Lượt chúc lành</span>
            </div>
          </div>

          <div className="exhibition-hero-actions">
            <button
              type="button"
              className="btn-ceremonial-primary"
              onClick={onOpenComposer}
            >
              <Sparkles size={16} strokeWidth={1.6} />
              Viết lời chúc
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
              {tourActive ? <Pause size={16} strokeWidth={1.6} /> : <Play size={16} strokeWidth={1.6} />}
              {tourActive ? 'Dừng trình chiếu' : 'Xem trình chiếu'}
            </button>
            <button
              type="button"
              className="btn-ceremonial-ghost"
              onClick={onOpenFortune}
            >
              <ScrollText size={16} strokeWidth={1.6} />
              Gieo quẻ đầu năm
            </button>
          </div>
        </div>
      </section>

      {/* Guided Curatorial Slideshow Spotlight */}
      {tourActive && currentTourWish && (
        <section className="exhibition-tour-stage" aria-live="polite">
          <div className="tour-stage-frame">
            <div className="tour-stage-meta">
              <span className="tabular-count">
                Đang trình chiếu · {(tourIndex % filteredWishes.length) + 1} /{' '}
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
                  <ChevronLeft size={16} strokeWidth={1.6} />
                </button>
                <button
                  type="button"
                  className="icon-pill-btn"
                  onClick={() => setTourIndex((prev) => (prev + 1) % filteredWishes.length)}
                  aria-label="Lời chúc tiếp theo"
                >
                  <ChevronRight size={16} strokeWidth={1.6} />
                </button>
              </div>
            </div>
            <div className="tour-stage-body" onClick={() => onSelectWish(currentTourWish)}>
              <div className="tour-emoji">{currentTourWish.emoji}</div>
              <blockquote className="tour-quote">{currentTourWish.message}</blockquote>
              <p className="tour-author">
                {currentTourWish.authorName} ·{' '}
                {WISH_CATEGORIES[currentTourWish.category]?.shortLabel || 'Gửi SSC'}
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Cultural Heritage Alcove */}
      <section className="exhibition-section">
        <div className="section-heading">
          <span className="section-eyebrow">
            <Compass size={15} strokeWidth={1.6} /> Ý nghĩa Cây Nêu
          </span>
          <h2>Vì sao tụi mình chọn Cây Nêu và thẻ điều ước</h2>
        </div>

        <div className="heritage-grid">
          <article className="heritage-plaque">
            <span className="plaque-num">01</span>
            <h3>Bảo vệ bình an</h3>
            <p>
              Theo phong tục dân gian Việt Nam, cây nêu dựng trước nhà dịp Tết để xua đuổi tà ma
              và giữ bình an cho gia đình trong những ngày đầu năm.
            </p>
          </article>
          <article className="heritage-plaque">
            <span className="plaque-num">02</span>
            <h3>Cầu năm mới an lành, thịnh vượng</h3>
            <p>
              Người xưa dựng cây nêu để cầu một năm mới suôn sẻ, may mắn, mùa màng tốt tươi và
              cuộc sống đủ đầy.
            </p>
          </article>
          <article className="heritage-plaque">
            <span className="plaque-num">03</span>
            <h3>Kết nối trời đất và ước nguyện</h3>
            <p>
              Cây nêu được xem như cầu nối giữa trời và đất để đón sinh khí tốt lành. Ghép thêm
              phong tục treo giấy điều ước của Nhật giúp mỗi người viết rõ mong muốn đầu năm.
            </p>
          </article>
          <article className="heritage-plaque">
            <span className="plaque-num">04</span>
            <h3>Lưu giữ kỉ niệm cùng SSC</h3>
            <p>
              Đây là góc chung để thành viên SSC vào trò chuyện, gửi lời chúc và nhớ lại những
              lúc mình đã cố gắng cùng nhau.
            </p>
          </article>
        </div>
      </section>

      {/* Featured Pinned Sanctuary */}
      {featuredWishes.length > 0 && (
        <section className="exhibition-section">
          <div className="section-heading">
            <span className="section-eyebrow">
              <Pin size={15} strokeWidth={1.6} /> Được ghim
            </span>
            <h2>Lời chúc nổi bật</h2>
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
                      {wish.isOfficial ? 'Từ SSC' : 'Đang ghim'}
                    </span>
                  </div>
                  <p className="museum-message">{wish.message}</p>
                  <div className="museum-card-footer" style={{ color: palette.subtext }}>
                    <span>{wish.authorName}</span>
                    <span className="museum-blessings tabular-count">
                      <Heart size={13} strokeWidth={1.6} /> {wish.blessingsCount}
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
            <span className="section-eyebrow">Tất cả lời chúc</span>
            <h2 className="tabular-count">Thông điệp từ mọi người ({filteredWishes.length})</h2>
          </div>

          <div className="exhibition-toolbar">
            <div className="search-input-wrap">
              <Search size={15} strokeWidth={1.6} />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm theo nội dung hoặc tên"
                aria-label="Tìm kiếm lời chúc"
              />
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'newest' | 'blessings' | 'featured')}
              aria-label="Sắp xếp lời chúc"
              className="sort-select"
            >
              <option value="featured">Nổi bật &amp; mới nhất</option>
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
              {WISH_CATEGORIES[cat].shortLabel}
            </button>
          ))}
        </div>

        {filteredWishes.length === 0 ? (
          <div className="exhibition-empty">
            <p>
              {wishes.length === 0
                ? 'Chưa có lời chúc nào được treo lên. Bạn viết tấm thẻ đầu tiên nhé.'
                : 'Không có lời chúc nào khớp với bộ lọc hiện tại.'}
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
          <div ref={gridRef} className="panoramic-wish-grid">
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
                    <span className="tanzaku-hearts tabular-count">
                      <Heart size={12} strokeWidth={1.6} /> {wish.blessingsCount}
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
