import React, { useEffect, useRef, useState, useCallback } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Music,
  Play,
  Pause,
  SkipForward,
  SkipBack,
  Volume2,
  VolumeX,
  X,
  Link2,
  Wind,
  ExternalLink,
} from 'lucide-react';

export type MusicSource = 'youtube' | 'spotify';

export interface YouTubeTrack {
  id: string;
  title: string;
  subtitle: string;
}

export interface SpotifyPreset {
  uriType: 'playlist' | 'track' | 'album' | 'episode';
  id: string;
  title: string;
  subtitle: string;
}

export const TET_YOUTUBE_TRACKS: YouTubeTrack[] = [
  {
    id: 'qvDLL4AKg_k',
    title: 'Chợ Hoa Ngày Tết',
    subtitle: 'Đàn tranh, sáo trúc không lời (60 phút)',
  },
  {
    id: 'UIU9AxyS-QI',
    title: 'Xuân Về Quê Ngoại',
    subtitle: 'Sáo trúc, đàn tranh, đàn bầu nhẹ nhàng',
  },
  {
    id: '7iD6th5sQ_A',
    title: 'Tết Quê Sum Vầy',
    subtitle: 'Hòa tấu nhạc xuân không lời',
  },
  {
    id: 'k3-ezQRiYu8',
    title: 'Lofi Lunar New Year',
    subtitle: 'Không bản quyền, không khí đầu năm',
  },
  {
    id: 'w07Mad_hPV8',
    title: 'Nhạc Tết Không Lời',
    subtitle: 'Không bản quyền, rộn ràng đón xuân',
  },
  {
    id: 'EWVk5bLBMYk',
    title: 'Lunar New Year Lofi Mix',
    subtitle: 'Nhạc xuân lofi thư giãn để tự học',
  },
];

export const TET_SPOTIFY_PRESETS: SpotifyPreset[] = [
  {
    uriType: 'playlist',
    id: '2HO3482qFOinFzp4vxsSkO',
    title: 'Oriental Dream Instrumentals',
    subtitle: 'Nhạc cụ Á Đông nhẹ nhàng đón xuân',
  },
  {
    uriType: 'playlist',
    id: '7j4qbhTyJYYAeAfB32zcXq',
    title: 'Hòa tấu cổ phong Á Đông',
    subtitle: 'Âm hưởng truyền thống ấm áp',
  },
  {
    uriType: 'playlist',
    id: '4KdP38ltB9lBkYoSJMEFWU',
    title: 'Nostalgic Lofi',
    subtitle: 'Giai điệu êm dịu, dễ tập trung',
  },
  {
    uriType: 'playlist',
    id: '37i9dQZF1DX8Uebhn9wzrS',
    title: 'Chill Lofi Study Beats',
    subtitle: 'Nhạc nền học cùng SSC',
  },
  {
    uriType: 'playlist',
    id: '37i9dQZF1DX4sWSpwq3LiO',
    title: 'Peaceful Piano',
    subtitle: 'Piano không lời đầu năm',
  },
];

interface YTPlayerInstance {
  playVideo: () => void;
  pauseVideo: () => void;
  loadVideoById: (videoId: string) => void;
  setVolume: (vol: number) => void;
  mute: () => void;
  unMute: () => void;
  getPlayerState: () => number;
  destroy: () => void;
}

declare global {
  interface Window {
    YT?: {
      Player: new (
        element: HTMLElement,
        options: {
          height?: string | number;
          width?: string | number;
          videoId: string;
          playerVars?: Record<string, string | number>;
          events?: {
            onReady?: (e: { target: YTPlayerInstance }) => void;
            onStateChange?: (e: { data: number }) => void;
            onError?: () => void;
          };
        },
      ) => YTPlayerInstance;
      PlayerState?: {
        ENDED: number;
        PLAYING: number;
        PAUSED: number;
      };
    };
    onYouTubeIframeAPIReady?: () => void;
  }
}

export function parseMusicUrl(
  raw: string,
):
  | { source: 'youtube'; id: string }
  | { source: 'spotify'; uriType: SpotifyPreset['uriType']; id: string }
  | null {
  const input = raw.trim();
  if (!input) return null;

  // Match YouTube URLs (watch, youtu.be, shorts, live, embed, music.youtube.com)
  const ytPatterns = [
    /(?:youtube\.com\/watch\?.*v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/|youtube\.com\/live\/)([a-zA-Z0-9_-]{11})/,
  ];
  for (const re of ytPatterns) {
    const m = input.match(re);
    if (m?.[1]) return { source: 'youtube', id: m[1] };
  }

  // Match Spotify URLs (track, playlist, album, episode) or spotify: URI
  const spUrlMatch = input.match(
    /open\.spotify\.com\/(?:intl-[a-z-]+\/)?(track|playlist|album|episode)\/([a-zA-Z0-9]{22})/,
  );
  if (spUrlMatch?.[1] && spUrlMatch?.[2]) {
    return {
      source: 'spotify',
      uriType: spUrlMatch[1] as SpotifyPreset['uriType'],
      id: spUrlMatch[2],
    };
  }
  const spUriMatch = input.match(/spotify:(track|playlist|album|episode):([a-zA-Z0-9]{22})/);
  if (spUriMatch?.[1] && spUriMatch?.[2]) {
    return {
      source: 'spotify',
      uriType: spUriMatch[1] as SpotifyPreset['uriType'],
      id: spUriMatch[2],
    };
  }

  return null;
}

let ytApiPromise: Promise<void> | null = null;

function loadYouTubeIframeAPI(): Promise<void> {
  if (typeof window === 'undefined') return Promise.resolve();
  if (window.YT?.Player) return Promise.resolve();
  if (ytApiPromise) return ytApiPromise;

  ytApiPromise = new Promise((resolve) => {
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      prev?.();
      resolve();
    };
    const script = document.createElement('script');
    script.src = 'https://www.youtube.com/iframe_api';
    script.async = true;
    document.head.appendChild(script);
  });
  return ytApiPromise;
}

interface MusicPlayerProps {
  open: boolean;
  hideHud: boolean;
  chimesOn: boolean;
  onClose: () => void;
  onToggleChimes: () => void;
  onPlaybackChange: (playing: boolean) => void;
  onNotify: (msg: string) => void;
}

export const MusicPlayer: React.FC<MusicPlayerProps> = ({
  open,
  hideHud,
  chimesOn,
  onClose,
  onToggleChimes,
  onPlaybackChange,
  onNotify,
}) => {
  const [source, setSource] = useState<MusicSource>('youtube');
  const [ytTracks, setYtTracks] = useState<YouTubeTrack[]>(TET_YOUTUBE_TRACKS);
  const [ytIdx, setYtIdx] = useState(0);
  const [spotifyPresets, setSpotifyPresets] = useState<SpotifyPreset[]>(TET_SPOTIFY_PRESETS);
  const [spIdx, setSpIdx] = useState(0);

  const [ytReady, setYtReady] = useState(false);
  const [ytPlaying, setYtPlaying] = useState(false);
  const [volume, setVolume] = useState(48);
  const [muted, setMuted] = useState(false);
  const [userPausedExplicitly, setUserPausedExplicitly] = useState(false);
  const [showAutoplayPrompt, setShowAutoplayPrompt] = useState(true);
  const [customLink, setCustomLink] = useState('');

  const ytMountRef = useRef<HTMLDivElement | null>(null);
  const ytPlayerRef = useRef<YTPlayerInstance | null>(null);
  const sourceRef = useRef<MusicSource>(source);
  const ytPlayingRef = useRef(ytPlaying);
  const userPausedRef = useRef(userPausedExplicitly);
  const ytTracksRef = useRef(ytTracks);
  const ytIdxRef = useRef(ytIdx);

  sourceRef.current = source;
  ytPlayingRef.current = ytPlaying;
  userPausedRef.current = userPausedExplicitly;
  ytTracksRef.current = ytTracks;
  ytIdxRef.current = ytIdx;

  const currentYtTrack = ytTracks[ytIdx] || ytTracks[0];
  const currentSpotify = spotifyPresets[spIdx] || spotifyPresets[0];

  useEffect(() => {
    onPlaybackChange(source === 'youtube' ? ytPlaying : true);
  }, [source, ytPlaying, onPlaybackChange]);

  // Initialize YouTube IFrame API background player once (stays mounted even in Hide-HUD mode)
  useEffect(() => {
    let cancelled = false;

    loadYouTubeIframeAPI().then(() => {
      if (cancelled || !ytMountRef.current || !window.YT?.Player) return;

      const player = new window.YT.Player(ytMountRef.current, {
        width: 240,
        height: 135,
        videoId: TET_YOUTUBE_TRACKS[0].id,
        playerVars: {
          autoplay: 1,
          controls: 0,
          disablekb: 1,
          fs: 0,
          iv_load_policy: 3,
          modestbranding: 1,
          playsinline: 1,
          rel: 0,
          origin: window.location.origin,
        },
        events: {
          onReady: (event) => {
            if (cancelled) return;
            ytPlayerRef.current = event.target;
            event.target.setVolume(48);
            setYtReady(true);
            // Attempt automatic playback right on entry
            try {
              event.target.playVideo();
            } catch {
              // Browser autoplay policy may wait for first user gesture
            }
          },
          onStateChange: (event) => {
            if (cancelled) return;
            if (event.data === 1) {
              setYtPlaying(true);
              setShowAutoplayPrompt(false);
            } else if (event.data === 2) {
              setYtPlaying(false);
            } else if (event.data === 0) {
              // Auto-advance to next Tet track smoothly
              const nextIdx = (ytIdxRef.current + 1) % ytTracksRef.current.length;
              setYtIdx(nextIdx);
              ytPlayerRef.current?.loadVideoById(ytTracksRef.current[nextIdx].id);
            }
          },
          onError: () => {
            if (cancelled) return;
            // Skip gracefully to next verified track if a track fails to embed
            const nextIdx = (ytIdxRef.current + 1) % ytTracksRef.current.length;
            setYtIdx(nextIdx);
            ytPlayerRef.current?.loadVideoById(ytTracksRef.current[nextIdx].id);
          },
        },
      });

      ytPlayerRef.current = player;
    });

    return () => {
      cancelled = true;
      try {
        ytPlayerRef.current?.destroy();
      } catch {
        // Ignore cleanup errors
      }
      ytPlayerRef.current = null;
    };
  }, []);

  // Auto-start Tet background music on the very first user gesture if browser blocked autoplay on load
  useEffect(() => {
    const startOnFirstGesture = () => {
      if (sourceRef.current !== 'youtube') return;
      if (userPausedRef.current || ytPlayingRef.current) return;
      if (!ytPlayerRef.current) return;
      try {
        ytPlayerRef.current.unMute();
        ytPlayerRef.current.setVolume(volume);
        ytPlayerRef.current.playVideo();
        setShowAutoplayPrompt(false);
      } catch {
        // Ignore if not yet ready
      }
    };

    window.addEventListener('pointerdown', startOnFirstGesture, { passive: true });
    window.addEventListener('keydown', startOnFirstGesture, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', startOnFirstGesture);
      window.removeEventListener('keydown', startOnFirstGesture);
    };
  }, [volume]);

  const selectYouTubeTrack = useCallback(
    (index: number) => {
      const target = ytTracks[index];
      if (!target) return;
      setSource('youtube');
      setYtIdx(index);
      setUserPausedExplicitly(false);
      setShowAutoplayPrompt(false);
      if (ytPlayerRef.current) {
        ytPlayerRef.current.loadVideoById(target.id);
        ytPlayerRef.current.setVolume(muted ? 0 : volume);
        ytPlayerRef.current.playVideo();
      }
    },
    [ytTracks, muted, volume],
  );

  const togglePlayPause = () => {
    if (source !== 'youtube' || !ytPlayerRef.current) return;
    if (ytPlaying) {
      setUserPausedExplicitly(true);
      ytPlayerRef.current.pauseVideo();
    } else {
      setUserPausedExplicitly(false);
      setShowAutoplayPrompt(false);
      ytPlayerRef.current.unMute();
      ytPlayerRef.current.setVolume(muted ? 0 : volume);
      ytPlayerRef.current.playVideo();
    }
  };

  const handleVolumeChange = (nextVol: number) => {
    setVolume(nextVol);
    setMuted(nextVol === 0);
    if (ytPlayerRef.current) {
      if (nextVol === 0) ytPlayerRef.current.mute();
      else {
        ytPlayerRef.current.unMute();
        ytPlayerRef.current.setVolume(nextVol);
      }
    }
  };

  const toggleMute = () => {
    const nextMuted = !muted;
    setMuted(nextMuted);
    if (ytPlayerRef.current) {
      if (nextMuted) ytPlayerRef.current.mute();
      else {
        ytPlayerRef.current.unMute();
        ytPlayerRef.current.setVolume(volume || 45);
      }
    }
  };

  const handleSwitchSource = (nextSource: MusicSource) => {
    setSource(nextSource);
    setShowAutoplayPrompt(false);
    if (nextSource === 'spotify') {
      // Pause YouTube so two music sources never overlap
      setUserPausedExplicitly(true);
      ytPlayerRef.current?.pauseVideo();
    } else {
      setUserPausedExplicitly(false);
      ytPlayerRef.current?.playVideo();
    }
  };

  const handleConnectCustomLink = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseMusicUrl(customLink);
    if (!parsed) {
      onNotify('Link chưa hợp lệ. Hãy dán link bài hát hoặc playlist từ YouTube hay Spotify.');
      return;
    }

    if (parsed.source === 'youtube') {
      const existingIdx = ytTracks.findIndex((t) => t.id === parsed.id);
      if (existingIdx >= 0) {
        selectYouTubeTrack(existingIdx);
      } else {
        const added: YouTubeTrack = {
          id: parsed.id,
          title: 'Nhạc YouTube bạn vừa thêm',
          subtitle: `ID: ${parsed.id}`,
        };
        const nextList = [added, ...ytTracks];
        setYtTracks(nextList);
        setSource('youtube');
        setYtIdx(0);
        setUserPausedExplicitly(false);
        setShowAutoplayPrompt(false);
        ytPlayerRef.current?.loadVideoById(parsed.id);
        ytPlayerRef.current?.playVideo();
      }
      setCustomLink('');
      onNotify('Đã kết nối và phát link YouTube của bạn.');
      return;
    }

    // Spotify link
    const existingSpIdx = spotifyPresets.findIndex(
      (p) => p.id === parsed.id && p.uriType === parsed.uriType,
    );
    if (existingSpIdx >= 0) {
      setSpIdx(existingSpIdx);
    } else {
      const added: SpotifyPreset = {
        uriType: parsed.uriType,
        id: parsed.id,
        title: 'Nhạc Spotify bạn vừa thêm',
        subtitle: `Spotify ${parsed.uriType}`,
      };
      setSpotifyPresets([added, ...spotifyPresets]);
      setSpIdx(0);
    }
    handleSwitchSource('spotify');
    setCustomLink('');
    onNotify('Đã kết nối link Spotify. Bấm nút phát trên trình nghe Spotify để thưởng thức.');
  };

  return (
    <>
      {/* Persistent off-screen YouTube audio host so playback continues smoothly across scenes & Zen mode */}
      <div className="yt-audio-host" aria-hidden="true">
        <div ref={ytMountRef} />
      </div>

      {/* Subtle one-tap prompt when browser blocks autoplay on first load */}
      {!hideHud && !open && source === 'youtube' && !ytPlaying && !userPausedExplicitly && showAutoplayPrompt && (
        <button
          type="button"
          className="music-autoplay-chip"
          onClick={() => {
            setUserPausedExplicitly(false);
            setShowAutoplayPrompt(false);
            ytPlayerRef.current?.unMute();
            ytPlayerRef.current?.setVolume(volume);
            ytPlayerRef.current?.playVideo();
          }}
        >
          <Music size={14} />
          <span>Chạm để bật nhạc Tết</span>
        </button>
      )}

      {/* Compact Music Popover Drawer */}
      <AnimatePresence>
        {!hideHud && open && (
          <motion.aside
            className="music-drawer"
            role="dialog"
            aria-label="Trình phát nhạc nền YouTube và Spotify"
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="music-drawer-head">
              <div className="music-drawer-title">
                <Music size={16} strokeWidth={1.6} />
                <div>
                  <strong>Nhạc nền ngày Tết</strong>
                  <span>Kết nối YouTube &amp; Spotify</span>
                </div>
              </div>
              <button
                type="button"
                className="icon-pill-btn"
                onClick={onClose}
                aria-label="Thu gọn trình phát nhạc"
              >
                <X size={15} strokeWidth={1.6} />
              </button>
            </div>

            {/* Source switcher: YouTube <-> Spotify */}
            <div className="music-source-tabs" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={source === 'youtube'}
                className={`music-source-tab ${source === 'youtube' ? 'active' : ''}`}
                onClick={() => handleSwitchSource('youtube')}
              >
                YouTube
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={source === 'spotify'}
                className={`music-source-tab ${source === 'spotify' ? 'active' : ''}`}
                onClick={() => handleSwitchSource('spotify')}
              >
                Spotify
              </button>
            </div>

            {/* YouTube View */}
            {source === 'youtube' ? (
              <div className="music-panel-body">
                <div className="now-playing-card">
                  <div className="now-playing-info">
                    <div className="now-playing-label">
                      {ytPlaying
                        ? 'Đang phát nhạc nền'
                        : ytReady
                          ? 'Đang tạm dừng'
                          : 'Đang tải nhạc...'}
                    </div>
                    <div className="now-playing-title">{currentYtTrack.title}</div>
                    <div className="now-playing-sub">{currentYtTrack.subtitle}</div>
                  </div>

                  <div className="music-transport-row">
                    <button
                      type="button"
                      className="icon-pill-btn"
                      onClick={() =>
                        selectYouTubeTrack((ytIdx - 1 + ytTracks.length) % ytTracks.length)
                      }
                      aria-label="Bài trước"
                    >
                      <SkipBack size={14} strokeWidth={1.6} />
                    </button>
                    <button
                      type="button"
                      className="music-play-main-btn"
                      onClick={togglePlayPause}
                      aria-label={ytPlaying ? 'Tạm dừng nhạc' : 'Phát nhạc'}
                    >
                      {ytPlaying ? <Pause size={16} strokeWidth={1.6} /> : <Play size={16} strokeWidth={1.6} />}
                    </button>
                    <button
                      type="button"
                      className="icon-pill-btn"
                      onClick={() => selectYouTubeTrack((ytIdx + 1) % ytTracks.length)}
                      aria-label="Bài tiếp theo"
                    >
                      <SkipForward size={14} strokeWidth={1.6} />
                    </button>

                    <div className="music-volume-wrap">
                      <button
                        type="button"
                        className="music-mute-btn"
                        onClick={toggleMute}
                        aria-label={muted ? 'Bỏ tắt tiếng' : 'Tắt tiếng'}
                      >
                        {muted || volume === 0 ? <VolumeX size={15} strokeWidth={1.6} /> : <Volume2 size={15} strokeWidth={1.6} />}
                      </button>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={muted ? 0 : volume}
                        onChange={(e) => handleVolumeChange(Number(e.target.value))}
                        aria-label="Âm lượng nhạc nền"
                        className="music-volume-slider"
                      />
                    </div>
                  </div>
                </div>

                <div className="music-track-list" role="list">
                  {ytTracks.map((track, idx) => (
                    <button
                      key={track.id}
                      type="button"
                      className={`music-track-item ${idx === ytIdx ? 'active' : ''}`}
                      onClick={() => selectYouTubeTrack(idx)}
                    >
                      <span className="track-idx tabular-count">{idx + 1}</span>
                      <span className="track-meta">
                        <strong>{track.title}</strong>
                        <small>{track.subtitle}</small>
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              /* Spotify View */
              <div className="music-panel-body">
                <div className="spotify-embed-box">
                  <iframe
                    key={`${currentSpotify.uriType}-${currentSpotify.id}`}
                    title={currentSpotify.title}
                    src={`https://open.spotify.com/embed/${currentSpotify.uriType}/${currentSpotify.id}?utm_source=generator&theme=0`}
                    width="100%"
                    height="152"
                    frameBorder="0"
                    allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                    loading="lazy"
                  />
                </div>

                <div className="music-track-list" role="list">
                  {spotifyPresets.map((preset, idx) => (
                    <button
                      key={`${preset.uriType}-${preset.id}`}
                      type="button"
                      className={`music-track-item ${idx === spIdx ? 'active' : ''}`}
                      onClick={() => setSpIdx(idx)}
                    >
                      <span className="track-idx tabular-count">{idx + 1}</span>
                      <span className="track-meta">
                        <strong>{preset.title}</strong>
                        <small>{preset.subtitle}</small>
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Custom YouTube / Spotify URL Connector */}
            <form onSubmit={handleConnectCustomLink} className="music-custom-form">
              <div className="music-link-input">
                <Link2 size={14} strokeWidth={1.6} />
                <input
                  type="url"
                  value={customLink}
                  onChange={(e) => setCustomLink(e.target.value)}
                  placeholder="Dán link YouTube hoặc Spotify"
                  aria-label="Dán link nhạc YouTube hoặc Spotify"
                />
              </div>
              <button type="submit" className="btn-ceremonial-ghost btn-compact">
                Phát
              </button>
            </form>

            {/* Footer: Bamboo Chime SFX Toggle & Open Source Link */}
            <div className="music-drawer-footer">
              <button
                type="button"
                className={`sfx-toggle-chip ${chimesOn ? 'active' : ''}`}
                onClick={onToggleChimes}
              >
                <Wind size={13} strokeWidth={1.6} />
                <span>Chuông gió &amp; pháo hoa: {chimesOn ? 'Bật' : 'Tắt'}</span>
              </button>

              <a
                href={
                  source === 'youtube'
                    ? `https://www.youtube.com/watch?v=${currentYtTrack.id}`
                    : `https://open.spotify.com/${currentSpotify.uriType}/${currentSpotify.id}`
                }
                target="_blank"
                rel="noopener noreferrer"
                className="music-ext-link"
                title="Mở trên ứng dụng gốc"
              >
                Mở gốc <ExternalLink size={12} strokeWidth={1.6} />
              </a>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
};
