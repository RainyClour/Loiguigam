import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Check,
  Copy,
  ExternalLink,
  Landmark,
  Lamp,
  Lock,
  ScrollText,
  Smartphone,
  Sparkles,
  TreePine,
  UserRound,
} from 'lucide-react';
import {
  getExternalBrowserUrl,
  getInAppPlatformName,
  getStandaloneUrl,
  isAndroidDevice,
  isEmbeddedPreview,
  isInAppWebView,
  isIOSDevice,
} from '../firebase';

interface WelcomeGateProps {
  wishCount: number;
  authBannerMsg: string | null;
  authFallbackUrl: string | null;
  suggestQuickLogin: boolean;
  onSignIn: () => Promise<void>;
  onQuickSignIn: (displayName: string) => Promise<void>;
}

const UNLOCK_HIGHLIGHTS = [
  {
    icon: TreePine,
    title: 'Cây Nêu & 36 Phố Phường',
    detail: 'Dạo phố cổ 3D, treo thẻ điều ước lên Cây Nêu và bắn pháo hoa đón xuân.',
  },
  {
    icon: Landmark,
    title: 'Phòng Triển Lãm',
    detail: 'Xem lại toàn bộ lời chúc đã gửi theo từng chủ đề, tìm kiếm nhanh hoặc bật trình chiếu.',
  },
  {
    icon: ScrollText,
    title: '36 Quẻ Đầu Xuân & Trò Chơi Tết',
    detail: 'Gieo quẻ khích lệ, thả đèn hoa đăng trên Chùa Cầu, xin câu đối và chơi bầu cua.',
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
  suggestQuickLogin,
  onSignIn,
  onQuickSignIn,
}) => {
  const inAppBrowser = isInAppWebView();
  const platformName = getInAppPlatformName();
  const android = isAndroidDevice();
  const ios = isIOSDevice();
  const embedded = isEmbeddedPreview();

  const [signingIn, setSigningIn] = useState(false);
  const [quickSigningIn, setQuickSigningIn] = useState(false);
  const [quickName, setQuickName] = useState('');
  const [quickLocalError, setQuickLocalError] = useState<string | null>(null);
  const [showQuickForm, setShowQuickForm] = useState<boolean>(
    () => inAppBrowser || suggestQuickLogin,
  );
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    if (suggestQuickLogin) {
      setShowQuickForm(true);
    }
  }, [suggestQuickLogin]);

  const busy = signingIn || quickSigningIn;

  const handleEnterGoogle = async () => {
    if (busy) return;
    setQuickLocalError(null);
    setSigningIn(true);
    try {
      await onSignIn();
    } finally {
      setSigningIn(false);
    }
  };

  const handleQuickSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    const clean = quickName.trim().replace(/\s+/g, ' ');
    if (!clean) {
      setQuickLocalError('Bạn nhập tên hiển thị trước khi bước vào nhé.');
      return;
    }
    setQuickLocalError(null);
    setQuickSigningIn(true);
    try {
      await onQuickSignIn(clean);
    } finally {
      setQuickSigningIn(false);
    }
  };

  const handleCopyLink = async () => {
    const targetUrl = authFallbackUrl || getStandaloneUrl();
    try {
      await navigator.clipboard.writeText(targetUrl);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2600);
    } catch {
      try {
        const input = document.createElement('input');
        input.value = targetUrl;
        document.body.appendChild(input);
        input.select();
        document.execCommand('copy');
        document.body.removeChild(input);
        setCopiedLink(true);
        window.setTimeout(() => setCopiedLink(false), 2600);
      } catch {
        setQuickLocalError(`Bạn hãy chép đường link này mở trên trình duyệt: ${targetUrl}`);
      }
    }
  };

  const externalUrl = inAppBrowser ? getExternalBrowserUrl() : authFallbackUrl || getStandaloneUrl();

  const renderQuickForm = (isPrimary: boolean) => (
    <form
      className={`doorway-quick-form ${isPrimary ? 'primary' : ''}`}
      onSubmit={handleQuickSubmit}
      noValidate
    >
      <label className="doorway-quick-label" htmlFor="input-quick-display-name">
        <UserRound size={13} aria-hidden="true" />
        <span>Tên hiển thị của bạn</span>
      </label>
      <div className="doorway-quick-input-row">
        <input
          id="input-quick-display-name"
          type="text"
          className="doorway-quick-input"
          placeholder="VD: Minh Anh, Hoàng Nam..."
          value={quickName}
          maxLength={60}
          autoComplete="name"
          disabled={busy}
          onChange={(e) => {
            setQuickName(e.target.value);
            if (quickLocalError) setQuickLocalError(null);
          }}
        />
      </div>
      {quickLocalError && (
        <p className="doorway-quick-error" role="alert">
          {quickLocalError}
        </p>
      )}
      <button
        type="submit"
        id="btn-gate-quick-signin"
        className={`btn-gate-quick ${isPrimary ? 'primary' : 'secondary'}`}
        disabled={busy}
      >
        <Sparkles size={16} aria-hidden="true" />
        <span>
          {quickSigningIn
            ? 'Đang mở cổng...'
            : inAppBrowser
              ? `Vào ngay trong ${platformName}`
              : 'Vào nhanh bằng tên'}
        </span>
        <ArrowRight size={15} aria-hidden="true" />
      </button>
    </form>
  );

  return (
    <section
      className="welcome-gate"
      aria-label="Màn hình chào mừng Cây Nêu Ước Nguyện SSC"
    >
      {/* Lightweight CSS starry lacquer backdrop (keeps mobile RAM low during auth) */}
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
              <span>36 phố phường</span>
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

          {/* Right Column: Ceremonial Doorway / Sign-In */}
          <div className="welcome-doorway">
            <div className="doorway-seal-ring" aria-hidden="true">
              <div className="doorway-seal-core">
                <Sparkles size={22} />
              </div>
            </div>

            <h2 className="doorway-title">Mở cổng bước vào</h2>

            {inAppBrowser ? (
              <>
                <div className="doorway-inapp-badge">
                  <Smartphone size={13} aria-hidden="true" />
                  <span>Đang mở bằng {platformName}</span>
                </div>
                <p className="doorway-desc">
                  {platformName} chặn cửa sổ đăng nhập Google. Bạn chỉ cần nhập tên để bước vào
                  ngay tại đây, đầy đủ tính năng dạo phố và treo lời chúc.
                </p>

                {renderQuickForm(true)}

                <div className="doorway-divider" role="separator">
                  <span>Hoặc dùng tài khoản Google / Admin</span>
                </div>

                <div className="doorway-escape-box">
                  <div className="doorway-escape-actions">
                    {android && (
                      <a href={externalUrl} className="doorway-escape-btn primary">
                        <span>Mở bằng Chrome</span>
                        <ExternalLink size={13} aria-hidden="true" />
                      </a>
                    )}
                    <button
                      type="button"
                      className={`doorway-escape-btn ${android ? 'secondary' : 'primary'}`}
                      onClick={handleCopyLink}
                    >
                      {copiedLink ? (
                        <>
                          <Check size={13} aria-hidden="true" />
                          <span>Đã chép link!</span>
                        </>
                      ) : (
                        <>
                          <Copy size={13} aria-hidden="true" />
                          <span>
                            {ios ? 'Sao chép link mở Safari' : 'Sao chép link mở trình duyệt'}
                          </span>
                        </>
                      )}
                    </button>
                  </div>
                  <p className="doorway-escape-hint">
                    {ios
                      ? 'Hoặc bấm biểu tượng ⋯ ở góc trên rồi chọn "Mở bằng Safari" để đăng nhập Google.'
                      : 'Nếu nút mở Chrome không tự chuyển, bạn bấm "Sao chép link" hoặc chọn ⋯ → Mở bằng trình duyệt.'}
                  </p>
                </div>
              </>
            ) : (
              <>
                <p className="doorway-desc">
                  Dùng tài khoản Google để vào Cây Nêu, tự tay treo thẻ điều ước và giữ lại
                  kỉ niệm đầu năm cùng mọi người.
                </p>

                <button
                  type="button"
                  id="btn-gate-google-signin"
                  className="btn-gate-google"
                  onClick={handleEnterGoogle}
                  disabled={busy}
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
                  <span>{signingIn ? 'Đang mở cổng...' : 'Đăng nhập bằng Google'}</span>
                </button>

                <div className="doorway-divider" role="separator">
                  <span>hoặc</span>
                </div>

                {showQuickForm ? (
                  renderQuickForm(false)
                ) : (
                  <button
                    type="button"
                    id="btn-toggle-quick-signin"
                    className="doorway-toggle-quick"
                    onClick={() => setShowQuickForm(true)}
                    disabled={busy}
                  >
                    <UserRound size={14} aria-hidden="true" />
                    <span>Vào nhanh bằng tên hiển thị (không cần Google)</span>
                  </button>
                )}
              </>
            )}

            {(authBannerMsg || embedded) && (
              <div className="doorway-fallback-box" role="alert">
                <p>
                  {authBannerMsg ||
                    'Nếu cửa sổ đăng nhập bị chặn trong khung xem trước, bạn có thể dùng "Vào nhanh bằng tên" hoặc mở bằng trình duyệt ngoài.'}
                </p>
                {(embedded || authFallbackUrl) && !inAppBrowser && (
                  <a
                    href={externalUrl}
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

