import React, { useState } from 'react';
import {
  ArrowRight,
  ExternalLink,
  Landmark,
  Lamp,
  Lock,
  ScrollText,
  Sparkles,
  TreePine,
} from 'lucide-react';
import { getStandaloneUrl, isEmbeddedPreview, isInAppWebView } from '../firebase';

interface WelcomeGateProps {
  wishCount: number;
  authBannerMsg: string | null;
  authFallbackUrl: string | null;
  canUseRedirect: boolean;
  onSignIn: () => Promise<void>;
  onSignInRedirect: () => Promise<void>;
}

const UNLOCK_HIGHLIGHTS = [
  {
    icon: TreePine,
    title: 'Cây Nêu & Đèn Lồng',
    detail: 'Treo thẻ lời chúc, phóng to ngắm từng dòng viết tay và bắn pháo hoa đón năm mới.',
  },
  {
    icon: Landmark,
    title: 'Phòng Triển Lãm',
    detail: 'Xem lại toàn bộ lời chúc đã gửi theo từng chủ đề, tìm kiếm nhanh hoặc bật trình chiếu.',
  },
  {
    icon: ScrollText,
    title: '36 Quẻ Đầu Xuân',
    detail: 'Rút ngẫu nhiên một quẻ khích lệ đầu năm, lưu thành ảnh kỉ niệm mang về.',
  },
  {
    icon: Lamp,
    title: 'Gửi Chúc Lành & Nhạc Tết',
    detail: 'Thắp sáng lời chúc của bạn bè và đổi nhạc xuân trực tiếp từ YouTube hoặc Spotify.',
  },
];

export const WelcomeGate: React.FC<WelcomeGateProps> = ({
  wishCount,
  authBannerMsg,
  authFallbackUrl,
  canUseRedirect,
  onSignIn,
  onSignInRedirect,
}) => {
  const [signingIn, setSigningIn] = useState(false);
  const [redirecting, setRedirecting] = useState(false);

  const handleEnter = async () => {
    if (signingIn || redirecting) return;
    setSigningIn(true);
    try {
      await onSignIn();
    } finally {
      setSigningIn(false);
    }
  };

  const handleRedirectEnter = async () => {
    if (signingIn || redirecting) return;
    setRedirecting(true);
    try {
      await onSignInRedirect();
    } catch {
      setRedirecting(false);
    }
  };

  const inAppBrowser = isInAppWebView();
  const showFallbackNotice = Boolean(authBannerMsg) || isEmbeddedPreview() || inAppBrowser;

  return (
    <section
      className="welcome-gate"
      aria-label="Màn hình chào mừng Cây Nêu Ước Nguyện SSC"
    >
      {/* Lightweight CSS starry lacquer backdrop (keeps mobile RAM low during Google OAuth) */}
      <div className="welcome-gate-backdrop" aria-hidden="true">
        <div className="welcome-css-stars" />
        <div className="welcome-lantern-glow left" />
        <div className="welcome-lantern-glow right" />
      </div>

      {/* Minimal Top Strip */}
      <header className="welcome-top-bar">
        <div className="welcome-brand">
          <span className="brand-seal" aria-hidden="true">
            SSC
          </span>
          <div className="welcome-brand-text">
            <strong>Self Study Community</strong>
            <span>Không gian đầu năm</span>
          </div>
        </div>
      </header>

      {/* Center Editorial Sanctuary */}
      <div className="welcome-stage">
        <div className="welcome-panel">
          {/* Fine traditional corner hairlines */}
          <span className="welcome-corner tl" aria-hidden="true" />
          <span className="welcome-corner tr" aria-hidden="true" />
          <span className="welcome-corner bl" aria-hidden="true" />
          <span className="welcome-corner br" aria-hidden="true" />

          {/* Left Column: Ceremonial Invitation & Preview of What Unlocks */}
          <div className="welcome-story">
            <p className="welcome-kicker">Xuân mới cùng SSC</p>
            <h1 className="welcome-headline">Cây Nêu Ước Nguyện</h1>
            <p className="welcome-lead">
              Một góc nhỏ đêm xuân để các bạn trong SSC viết lại vài dòng gửi gắm cho năm
              mới, rút một quẻ đầu xuân và ngắm đèn lồng bay cùng nhau.
            </p>

            <div className="welcome-meta-line" aria-label="Thông tin nhanh">
              <span>
                {wishCount > 0
                  ? `${wishCount} lời chúc đang treo trên cây`
                  : 'Cây Nêu đang chờ những lời chúc đầu tiên'}
              </span>
              <span className="welcome-meta-sep" aria-hidden="true">
                ·
              </span>
              <span>36 quẻ đầu năm</span>
              <span className="welcome-meta-sep" aria-hidden="true">
                ·
              </span>
              <span>3 không gian</span>
            </div>

            <div className="welcome-unlock-section">
              <div className="welcome-unlock-heading">
                <Lock size={13} aria-hidden="true" />
                <span>Đăng nhập để mở toàn bộ không gian</span>
              </div>

              <ul className="welcome-unlock-list">
                {UNLOCK_HIGHLIGHTS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <li key={item.title} className="welcome-unlock-item">
                      <span className="welcome-item-icon" aria-hidden="true">
                        <Icon size={16} />
                      </span>
                      <div className="welcome-item-copy">
                        <strong>{item.title}</strong>
                        <p>{item.detail}</p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          {/* Right Column: Ceremonial Doorway / Google Sign-In */}
          <div className="welcome-doorway">
            <div className="doorway-seal-ring" aria-hidden="true">
              <div className="doorway-seal-core">
                <Sparkles size={22} />
              </div>
            </div>

            <h2 className="doorway-title">Mở cổng bước vào</h2>
            <p className="doorway-desc">
              Dùng tài khoản Google của bạn để vào Cây Nêu, tự tay treo thẻ điều ước và
              giữ lại kỉ niệm đầu năm cùng mọi người.
            </p>

            <button
              type="button"
              id="btn-gate-google-signin"
              className="btn-gate-google"
              onClick={handleEnter}
              disabled={signingIn || redirecting}
            >
              <svg
                className="google-g-mark"
                viewBox="0 0 24 24"
                width="18"
                height="18"
                aria-hidden="true"
              >
                <path
                  fill="#4285F4"
                  d="M23.49 12.27c0-.79-.07-1.55-.2-2.27H12v4.3h6.45a5.52 5.52 0 0 1-2.39 3.62v3h3.87c2.26-2.08 3.56-5.15 3.56-8.65z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.87-3c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.71-4.95H1.29v3.1A12 12 0 0 0 12 24z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.29 14.29A7.2 7.2 0 0 1 4.91 12c0-.79.14-1.56.38-2.29v-3.1H1.29A12 12 0 0 0 0 12c0 1.94.46 3.77 1.29 5.39l4-3.1z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.76c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.29 6.61l4 3.1c.94-2.84 3.59-4.95 6.71-4.95z"
                />
              </svg>
              <span>
                {signingIn
                  ? 'Đang mở cổng...'
                  : redirecting
                    ? 'Đang chuyển sang Google...'
                    : 'Đăng nhập bằng Google'}
              </span>
            </button>

            {!inAppBrowser && (
              <button
                type="button"
                id="btn-gate-google-redirect"
                className={`btn-gate-redirect ${canUseRedirect ? 'emphasized' : ''}`}
                onClick={handleRedirectEnter}
                disabled={signingIn || redirecting}
              >
                <span>
                  {canUseRedirect
                    ? 'Đăng nhập chuyển trang (dùng cho điện thoại)'
                    : 'Gặp lỗi cửa sổ? Đăng nhập chuyển trang'}
                </span>
                <ArrowRight size={13} />
              </button>
            )}

            {showFallbackNotice && (
              <div className="doorway-fallback-box" role="alert">
                <p>
                  {authBannerMsg ||
                    (inAppBrowser
                      ? 'Bạn đang mở link trong trình duyệt tích hợp (như Zalo/Facebook), Google có thể chặn đăng nhập ở đây. Hãy chọn "Mở bằng Chrome / Safari" nhé.'
                      : 'Nếu cửa sổ đăng nhập bị chặn trong khung xem trước, bạn có thể mở trực tiếp bằng trình duyệt.')}
                </p>
                {(isEmbeddedPreview() || inAppBrowser || authFallbackUrl) && (
                  <a
                    href={authFallbackUrl || getStandaloneUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="doorway-fallback-link"
                  >
                    Mở trong trình duyệt ngoài <ExternalLink size={13} />
                  </a>
                )}
              </div>
            )}

            <p className="doorway-footnote">
              Trình duyệt sẽ tự nhớ phiên đăng nhập cho những lần bạn quay lại.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
