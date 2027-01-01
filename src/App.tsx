import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Unsubscribe,
} from 'firebase/firestore';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  Eye,
  EyeOff,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Sparkles,
  Music,
  Flame,
  Plus,
  LogOut,
  Shield,
  Shuffle,
  ScrollText,
  Landmark,
  TreePine,
  Lamp,
  Rotate3d,
  Compass,
  Globe,
  ChevronDown,
  MapPin,
  Dices,
  Fish,
  PenTool,
  Smartphone,
} from 'lucide-react';
import {
  auth,
  clearAuthInProgress,
  completeRedirectSignIn,
  db,
  handleFirestoreError,
  isAuthInProgress,
  OperationType,
  signInWithGoogle,
  signInWithGoogleRedirect,
  signOutUser,
} from './firebase';
import {
  DEFAULT_STAGE_STATE,
  isAdminEmail,
  type CardColor,
  type SceneMode,
  type StageState,
  type UserProfile,
  type Wish,
  type WishCategory,
} from './types';
import { soundscape } from './audio';
import {
  CayNeu3DScene,
  type CameraViewMode,
  type CayNeu3DSceneHandle,
} from './components/CayNeu3DScene';
import {
  STREET_VIEWPOINTS,
  type StreetViewpoint,
  type ZoneActivityType,
} from './three/tetVillage';
import { GoatGuide } from './components/GoatGuide';
import { VirtualJoystick } from './components/VirtualJoystick';
import { ExhibitionGallery } from './components/ExhibitionGallery';
import { GrandFinaleOverlay } from './components/GrandFinaleOverlay';
import { WishComposerModal } from './components/WishComposerModal';
import { WishDetailModal } from './components/WishDetailModal';
import { AdminDrawer } from './components/AdminDrawer';
import { FortuneModal } from './components/FortuneModal';
import { MusicPlayer } from './components/MusicPlayer';
import { WelcomeGate } from './components/WelcomeGate';
import { OpeningIntro } from './components/OpeningIntro';
import {
  TetActivitiesModal,
  type TetActivityModalMode,
} from './components/TetActivitiesModal';

function toMillis(ts: unknown): number {
  if (!ts) return Date.now();
  if (typeof ts === 'number') return ts;
  if (typeof ts === 'object' && ts !== null && 'toMillis' in ts) {
    return (ts as { toMillis: () => number }).toMillis();
  }
  return Date.now();
}

export const App: React.FC = () => {
  const canvasRef = useRef<CayNeu3DSceneHandle | null>(null);

  // Opening intro state: plays on fresh visit, automatically skipped when returning from OAuth login
  const [introActive, setIntroActive] = useState<boolean>(() => !isAuthInProgress());

  // Scene & consolidated HUD state
  const [scene, setScene] = useState<SceneMode>('cay-neu');
  const [hideHud, setHideHud] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [autoOrbit, setAutoOrbit] = useState(false);
  const [viewMode, setViewMode] = useState<CameraViewMode>('street');
  const [activeViewpointId, setActiveViewpointId] = useState<string>(STREET_VIEWPOINTS[0].id);
  const [nearbyViewpointId, setNearbyViewpointId] = useState<string | null>(
    STREET_VIEWPOINTS[0].id,
  );
  const [navMenuOpen, setNavMenuOpen] = useState(false);
  const [autoTour, setAutoTour] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [musicOpen, setMusicOpen] = useState(false);
  const [musicPlaying, setMusicPlaying] = useState(false);

  // Auth & Profile state
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [authFallbackUrl, setAuthFallbackUrl] = useState<string | null>(null);
  const [authBannerMsg, setAuthBannerMsg] = useState<string | null>(null);
  const [authCanRedirect, setAuthCanRedirect] = useState(false);

  // Realtime Firestore state
  const [wishes, setWishes] = useState<Wish[]>([]);
  const [blessedWishIds, setBlessedWishIds] = useState<Set<string>>(new Set());
  const [stage, setStage] = useState<StageState>(DEFAULT_STAGE_STATE);

  // Modals & Interactive selection
  const [composerOpen, setComposerOpen] = useState(false);
  const [editingWish, setEditingWish] = useState<Wish | null>(null);
  const [composerSubmitting, setComposerSubmitting] = useState(false);
  const [composerError, setComposerError] = useState<string | null>(null);
  const [selectedWishId, setSelectedWishId] = useState<string | null>(null);
  const [highlightedWishId, setHighlightedWishId] = useState<string | null>(null);
  const [blessingLoading, setBlessingLoading] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [fortuneOpen, setFortuneOpen] = useState(false);
  const [activityModal, setActivityModal] = useState<TetActivityModalMode>(null);
  const [activityLocationName, setActivityLocationName] = useState<string>('');
  const [dismissedPromptZoneId, setDismissedPromptZoneId] = useState<string | null>(
    STREET_VIEWPOINTS[0].id,
  );
  const [arrivalBannerVp, setArrivalBannerVp] = useState<StreetViewpoint | null>(null);
  const lastAnnouncedZoneRef = useRef<string | null>(STREET_VIEWPOINTS[0].id);
  const [cssLandscape, setCssLandscape] = useState(false);
  const [isLandscape, setIsLandscape] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth > window.innerHeight : false,
  );
  const [previewFinaleStage, setPreviewFinaleStage] = useState<StageState | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  // Keep orientation state & CSS fallback class synced with hardware rotation / fullscreen exit
  useEffect(() => {
    document.documentElement.classList.toggle('force-landscape', cssLandscape);
    const raf = window.requestAnimationFrame(() => {
      window.dispatchEvent(new Event('resize'));
    });
    return () => window.cancelAnimationFrame(raf);
  }, [cssLandscape]);

  useEffect(() => {
    const syncOrientation = () => {
      const nativeLandscape = window.innerWidth > window.innerHeight;
      if (nativeLandscape && cssLandscape) {
        setCssLandscape(false);
      }
      setIsLandscape(nativeLandscape || cssLandscape);
    };
    window.addEventListener('resize', syncOrientation);
    window.addEventListener('orientationchange', syncOrientation);
    document.addEventListener('fullscreenchange', syncOrientation);
    return () => {
      window.removeEventListener('resize', syncOrientation);
      window.removeEventListener('orientationchange', syncOrientation);
      document.removeEventListener('fullscreenchange', syncOrientation);
      document.documentElement.classList.remove('force-landscape');
    };
  }, [cssLandscape]);

  const handleToggleOrientation = useCallback(async () => {
    const orientationApi = window.screen?.orientation as
      | (ScreenOrientation & { lock?: (orientation: string) => Promise<void> })
      | undefined;

    if (!isLandscape) {
      // Switch to Landscape: try native Fullscreen + Orientation Lock first (works natively on Android Chrome!)
      let lockedNatively = false;
      try {
        if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
          await document.documentElement.requestFullscreen();
        }
        if (orientationApi?.lock) {
          await orientationApi.lock('landscape');
          lockedNatively = true;
        }
      } catch {
        // Fallback below for iOS Safari / in-app browsers
      }

      if (lockedNatively) {
        setCssLandscape(false);
        setIsLandscape(true);
        showToast('Đã xoay sang chế độ màn hình ngang.');
        window.setTimeout(() => window.dispatchEvent(new Event('resize')), 120);
        return;
      }

      // Clean CSS landscape fallback for portrait mobile browsers where native lock is unsupported
      if (window.innerHeight >= window.innerWidth) {
        setCssLandscape(true);
        setIsLandscape(true);
        showToast('Đã xoay sang chế độ màn hình ngang.');
      } else {
        setIsLandscape(true);
        showToast('Màn hình đang ở chế độ ngang rồi bạn nhé.');
      }
    } else {
      // Switch back to Portrait
      setCssLandscape(false);
      try {
        if (orientationApi?.lock) {
          await orientationApi.lock('portrait').catch(() => {});
        }
        orientationApi?.unlock?.();
      } catch {
        // ignore unlock errors
      }
      try {
        if (document.fullscreenElement && document.exitFullscreen) {
          await document.exitFullscreen();
        }
      } catch {
        // ignore fullscreen exit errors
      }
      window.setTimeout(() => {
        setIsLandscape(window.innerWidth > window.innerHeight);
        window.dispatchEvent(new Event('resize'));
      }, 120);
      showToast('Đã chuyển về chế độ màn hình dọc.');
    }
  }, [isLandscape, showToast]);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3800);
    return () => window.clearTimeout(t);
  }, [toast]);

  // Show a compact location arrival banner whenever the user enters a new landmark!
  useEffect(() => {
    if (!user || scene !== 'cay-neu') return;
    const zoneId = nearbyViewpointId || activeViewpointId;
    if (!zoneId || zoneId === lastAnnouncedZoneRef.current) return;
    const vp = STREET_VIEWPOINTS.find((v) => v.id === zoneId);
    if (!vp) return;
    lastAnnouncedZoneRef.current = zoneId;
    setDismissedPromptZoneId(null);
    setArrivalBannerVp(vp);
    const timer = window.setTimeout(() => {
      setArrivalBannerVp((curr) => (curr?.id === vp.id ? null : curr));
    }, 4200);
    return () => window.clearTimeout(timer);
  }, [nearbyViewpointId, activeViewpointId, user, scene]);

  // Bé Dê Auto-Tour timer: smoothly leads visitor across all 12 spots every 7.5s
  useEffect(() => {
    if (!autoTour || scene !== 'cay-neu' || viewMode !== 'street' || !user) return;
    const id = window.setInterval(() => {
      canvasRef.current?.stepViewpoint(1);
    }, 7500);
    return () => window.clearInterval(id);
  }, [autoTour, scene, viewMode, user]);

  // Keyboard shortcuts + continuous WASD / Arrow movement in both Street View & Toàn Cảnh
  useEffect(() => {
    if (introActive || !authReady || !user) return;
    const pressed = new Set<string>();

    const syncMoveFromKeys = () => {
      if (scene !== 'cay-neu') {
        canvasRef.current?.setMoveVector(0, 0);
        return;
      }
      const fwd =
        (pressed.has('w') || pressed.has('arrowup') ? 1 : 0) -
        (pressed.has('s') || pressed.has('arrowdown') ? 1 : 0);
      const str =
        (pressed.has('d') || pressed.has('arrowright') ? 1 : 0) -
        (pressed.has('a') || pressed.has('arrowleft') ? 1 : 0);
      if (fwd !== 0 || str !== 0) setAutoTour(false);
      canvasRef.current?.setMoveVector(fwd, str);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT')
      ) {
        return;
      }
      const k = e.key.toLowerCase();
      if (k === 'h') {
        setHideHud((prev) => !prev);
      } else if (k === 'escape') {
        setNavMenuOpen(false);
      } else if (scene !== 'trien-lam') {
        if (e.key === '+' || e.key === '=') canvasRef.current?.zoomIn();
        if (e.key === '-') canvasRef.current?.zoomOut();
        if (e.key === '0') canvasRef.current?.resetView();
        if (
          k === 'w' ||
          k === 'a' ||
          k === 's' ||
          k === 'd' ||
          k === 'arrowup' ||
          k === 'arrowdown' ||
          k === 'arrowleft' ||
          k === 'arrowright'
        ) {
          pressed.add(k);
          syncMoveFromKeys();
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (pressed.delete(k)) {
        syncMoveFromKeys();
      }
    };

    const onBlur = () => {
      pressed.clear();
      canvasRef.current?.setMoveVector(0, 0);
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      canvasRef.current?.setMoveVector(0, 0);
    };
  }, [scene, viewMode, introActive, authReady, user]);

  // 1. Subscribe to public visible wishes (real-time across all users)
  useEffect(() => {
    const q = query(
      collection(db, 'wishes'),
      where('status', '==', 'visible'),
      limit(150),
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        const items: Wish[] = snap.docs
          .map((docSnap) => {
            const d = docSnap.data();
            return {
              id: docSnap.id,
              ownerId: String(d.ownerId || ''),
              authorName: String(d.authorName || 'Thành viên SSC'),
              authorAvatar: d.authorAvatar ? String(d.authorAvatar) : '',
              message: String(d.message || ''),
              emoji: String(d.emoji || '🎋'),
              category: (d.category as WishCategory) || 'ssc',
              cardColor: (d.cardColor as CardColor) || 'vermilion',
              status: (d.status === 'hidden' ? 'hidden' : 'visible') as 'visible' | 'hidden',
              pinned: Boolean(d.pinned),
              isOfficial: Boolean(d.isOfficial),
              blessingsCount: Number(d.blessingsCount || 0),
              createdAtMs: toMillis(d.createdAt),
              updatedAtMs: toMillis(d.updatedAt),
            };
          })
          .sort((a, b) => {
            if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
            return b.createdAtMs - a.createdAtMs;
          });
        setWishes(items);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'wishes'),
    );
    return () => unsub();
  }, []);

  // 2. Subscribe to synchronized live stage state (Admin Climax Finale)
  useEffect(() => {
    const stageRef = doc(db, 'stage', 'live');
    const unsub = onSnapshot(
      stageRef,
      (snap) => {
        if (!snap.exists()) {
          setStage(DEFAULT_STAGE_STATE);
          return;
        }
        const d = snap.data();
        setStage({
          mode: d.mode === 'finale' ? 'finale' : 'normal',
          finaleTitle: String(d.finaleTitle || DEFAULT_STAGE_STATE.finaleTitle),
          finaleSubtitle: String(d.finaleSubtitle || DEFAULT_STAGE_STATE.finaleSubtitle),
          fireworksIntensity:
            d.fireworksIntensity === 'calm' ||
            d.fireworksIntensity === 'festive' ||
            d.fireworksIntensity === 'grand'
              ? d.fireworksIntensity
              : 'festive',
          finaleStartedAt: Number(d.finaleStartedAt || 0),
          triggeredByName: d.triggeredByName ? String(d.triggeredByName) : undefined,
        });
      },
      (err) => handleFirestoreError(err, OperationType.GET, 'stage/live'),
    );
    return () => unsub();
  }, []);

  // 3. Auth state listener + redirect completion + user profile sync + user's own blessings listener
  useEffect(() => {
    let unsubProfile: Unsubscribe | null = null;
    let unsubBlessings: Unsubscribe | null = null;
    let cancelled = false;

    completeRedirectSignIn().then((outcome) => {
      if (cancelled) return;
      if (outcome.user) {
        setUser(outcome.user);
        setAuthReady(true);
        setIntroActive(false);
        setAuthBannerMsg(null);
        setAuthCanRedirect(false);
        showToast(`Chào ${outcome.user.displayName || 'bạn'}, bạn đã đăng nhập.`);
      } else if (outcome.errorMessage) {
        setAuthBannerMsg(outcome.errorMessage);
        setAuthCanRedirect(true);
      }
    });

    const unsubAuth = onAuthStateChanged(auth, async (currentUser) => {
      unsubProfile?.();
      unsubBlessings?.();
      unsubProfile = null;
      unsubBlessings = null;

      setUser(currentUser);
      setAuthReady(true);

      if (!currentUser) {
        setProfile(null);
        setBlessedWishIds(new Set());
        return;
      }

      clearAuthInProgress();
      setAuthBannerMsg(null);
      setAuthCanRedirect(false);

      // Sync user profile doc for fast returning login & account storage
      const userRef = doc(db, 'users', currentUser.uid);
      try {
        const existing = await getDoc(userRef);
        if (!existing.exists()) {
          await setDoc(userRef, {
            uid: currentUser.uid,
            displayName: (currentUser.displayName || 'Thành viên SSC').slice(0, 80),
            nickname: '',
            email: (currentUser.email || '').slice(0, 160),
            photoURL: (currentUser.photoURL || '').slice(0, 500),
            role: 'member',
            createdAt: serverTimestamp(),
            lastLoginAt: serverTimestamp(),
          });
        } else {
          await updateDoc(userRef, {
            displayName: (currentUser.displayName || existing.data().displayName || 'Thành viên SSC').slice(0, 80),
            photoURL: (currentUser.photoURL || existing.data().photoURL || '').slice(0, 500),
            lastLoginAt: serverTimestamp(),
          });
        }
      } catch (err) {
        console.error('Profile sync warning:', err);
      }

      unsubProfile = onSnapshot(
        userRef,
        (snap) => {
          if (snap.exists()) {
            const d = snap.data();
            setProfile({
              uid: snap.id,
              displayName: String(d.displayName || currentUser.displayName || 'Thành viên SSC'),
              nickname: d.nickname ? String(d.nickname) : '',
              email: d.email ? String(d.email) : currentUser.email || '',
              photoURL: d.photoURL ? String(d.photoURL) : currentUser.photoURL || '',
              role: d.role === 'admin' ? 'admin' : 'member',
            });
          }
        },
        (err) => handleFirestoreError(err, OperationType.GET, `users/${currentUser.uid}`),
      );

      unsubBlessings = onSnapshot(
        query(collection(db, 'blessings'), where('ownerId', '==', currentUser.uid)),
        (snap) => {
          const ids = new Set<string>();
          snap.docs.forEach((docSnap) => {
            const wid = docSnap.data()?.wishId;
            if (wid) ids.add(String(wid));
          });
          setBlessedWishIds(ids);
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'blessings'),
      );
    });

    return () => {
      cancelled = true;
      unsubAuth();
      unsubProfile?.();
      unsubBlessings?.();
    };
  }, [showToast]);

  const isAdmin = useMemo(() => {
    if (!user) return false;
    if (profile?.role === 'admin') return true;
    return Boolean(user.emailVerified) && isAdminEmail(user.email);
  }, [user, profile]);

  const selectedWish = useMemo(
    () => wishes.find((w) => w.id === selectedWishId) || null,
    [wishes, selectedWishId],
  );

  const ensureSignedIn = useCallback(async (): Promise<User | null> => {
    if (auth.currentUser) {
      setUser(auth.currentUser);
      setAuthReady(true);
      setIntroActive(false);
      return auth.currentUser;
    }
    const outcome = await signInWithGoogle();
    if (outcome.user) {
      setUser(outcome.user);
      setAuthReady(true);
      setIntroActive(false);
      setAuthBannerMsg(null);
      setAuthFallbackUrl(null);
      setAuthCanRedirect(false);
      showToast(`Chào ${outcome.user.displayName || 'bạn'}, bạn đã đăng nhập.`);
      return outcome.user;
    }
    if (outcome.needsExternalBrowser && outcome.standaloneUrl) {
      setAuthFallbackUrl(outcome.standaloneUrl);
    }
    setAuthCanRedirect(Boolean(outcome.canUseRedirect));
    if (outcome.errorMessage) {
      setAuthBannerMsg(outcome.errorMessage);
    }
    return null;
  }, [showToast]);

  const handleSignInClick = async () => {
    const signedIn = await ensureSignedIn();
    if (signedIn) {
      soundscape.playChime(0.18, 3);
      window.setTimeout(() => {
        canvasRef.current?.launchFireworkBurst(2);
      }, 360);
    }
  };

  const handleSignInRedirectClick = async () => {
    setAuthBannerMsg(null);
    try {
      await signInWithGoogleRedirect();
    } catch {
      clearAuthInProgress();
      setAuthBannerMsg('Không thể chuyển trang đăng nhập Google lúc này. Bạn thử lại nhé.');
    }
  };

  const handleSignOutClick = async () => {
    await signOutUser();
    setUser(null);
    setAdminOpen(false);
    setComposerOpen(false);
    setEditingWish(null);
    setSelectedWishId(null);
    setFortuneOpen(false);
    setActivityModal(null);
    setPreviewFinaleStage(null);
    setHideHud(false);
    setMusicOpen(false);
    setScene('cay-neu');
    showToast('Đã đăng xuất. Đăng nhập lại để mở khóa không gian nhé.');
  };

  const handleSaveWish = async (payload: {
    authorName: string;
    message: string;
    emoji: string;
    category: WishCategory;
    cardColor: CardColor;
  }) => {
    setComposerError(null);
    setComposerSubmitting(true);
    try {
      const signedInUser = await ensureSignedIn();
      if (!signedInUser) {
        setComposerError(
          'Vui lòng đăng nhập Google trước khi treo lời chúc lên Cây Nêu.',
        );
        return;
      }

      if (editingWish) {
        const ref = doc(db, 'wishes', editingWish.id);
        await updateDoc(ref, {
          authorName: payload.authorName,
          message: payload.message,
          emoji: payload.emoji,
          category: payload.category,
          cardColor: payload.cardColor,
          updatedAt: serverTimestamp(),
        });
        showToast('Đã lưu thay đổi lời chúc.');
      } else {
        const docRef = await addDoc(collection(db, 'wishes'), {
          ownerId: signedInUser.uid,
          authorName: payload.authorName,
          authorAvatar: (signedInUser.photoURL || '').slice(0, 500),
          message: payload.message,
          emoji: payload.emoji,
          category: payload.category,
          cardColor: payload.cardColor,
          status: 'visible',
          pinned: false,
          isOfficial: false,
          blessingsCount: 0,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        setHighlightedWishId(docRef.id);
        window.setTimeout(() => setHighlightedWishId(null), 7000);
        soundscape.playWishCelebration();
        canvasRef.current?.launchFireworkBurst(3);
        showToast('Đã treo lời chúc của bạn lên Cây Nêu.');
      }

      setComposerOpen(false);
      setEditingWish(null);
    } catch (err) {
      console.error('Save wish error:', err);
      setComposerError('Không thể lưu lời chúc lúc này. Vui lòng thử lại.');
    } finally {
      setComposerSubmitting(false);
    }
  };

  const handleBlessWish = async (wish: Wish) => {
    setBlessingLoading(true);
    try {
      const activeUser = await ensureSignedIn();
      if (!activeUser) return;
      const token = await activeUser.getIdToken();
      const res = await fetch(`/api/wishes/${wish.id}/bless`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast(data.error || 'Không thể gửi chúc lành lúc này.');
        return;
      }
      if (data.blessed) {
        soundscape.playChime(0.16, 4);
        canvasRef.current?.launchFireworkBurst(1);
        showToast('Đã gửi một lượt chúc lành.');
      }
    } catch {
      showToast('Kết nối tạm gián đoạn, vui lòng thử lại.');
    } finally {
      setBlessingLoading(false);
    }
  };

  const handleDeleteWish = async (wish: Wish) => {
    if (!window.confirm('Bạn muốn gỡ lời chúc này khỏi Cây Nêu?')) return;
    try {
      await deleteDoc(doc(db, 'wishes', wish.id));
      setSelectedWishId(null);
      showToast('Đã gỡ lời chúc của bạn.');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `wishes/${wish.id}`);
    }
  };

  const handleToggleSound = () => {
    const next = soundscape.toggle();
    setSoundOn(next);
    showToast(next ? 'Đã bật âm thanh chuông gió và pháo hoa.' : 'Đã tắt âm thanh.');
  };

  const handleRandomWish = () => {
    if (wishes.length === 0) {
      showToast('Chưa có lời chúc nào để xem. Bạn viết trước nhé.');
      return;
    }
    const chosen = wishes[Math.floor(Math.random() * wishes.length)];
    setHighlightedWishId(chosen.id);
    if (scene !== 'trien-lam') {
      canvasRef.current?.focusWish(chosen.id);
    }
    soundscape.playChime(0.15, 2);
    window.setTimeout(() => setSelectedWishId(chosen.id), 360);
  };

  const handleAdminEndFinale = async () => {
    if (!user) return;
    try {
      const token = await user.getIdToken();
      await fetch('/api/admin/finale', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          mode: 'normal',
          finaleTitle: stage.finaleTitle,
          finaleSubtitle: stage.finaleSubtitle,
          fireworksIntensity: 'festive',
        }),
      });
      showToast('Đã dừng trình chiếu cao trào.');
    } catch {
      showToast('Không thể cập nhật trạng thái cao trào.');
    }
  };

  const getIdToken = useCallback(async () => {
    if (!auth.currentUser) return null;
    return auth.currentUser.getIdToken();
  }, []);

  const currentZoneVp = useMemo<StreetViewpoint | null>(() => {
    const id = nearbyViewpointId || activeViewpointId;
    return STREET_VIEWPOINTS.find((v) => v.id === id) || null;
  }, [nearbyViewpointId, activeViewpointId]);

  const handleOpenActivityByType = useCallback(
    (type: ZoneActivityType, locationLabel?: string) => {
      setActivityLocationName(locationLabel || '');
      switch (type) {
        case 'wish':
          setEditingWish(null);
          setComposerError(null);
          setComposerOpen(true);
          break;
        case 'lantern':
          setActivityModal('lantern');
          break;
        case 'fortune':
          setFortuneOpen(true);
          break;
        case 'xoc-dia':
          setActivityModal('xoc-dia');
          break;
        case 'cau-doi':
          setActivityModal('cau-doi');
          break;
        case 'koi':
          setActivityModal('koi');
          break;
        case 'music':
          setMusicOpen(true);
          break;
        case 'fireworks':
          setActivityModal('fireworks');
          break;
      }
    },
    [],
  );

  const renderZoneActivityIcon = (type: ZoneActivityType) => {
    switch (type) {
      case 'wish':
        return <Sparkles size={15} />;
      case 'lantern':
        return <Lamp size={15} />;
      case 'fortune':
        return <ScrollText size={15} />;
      case 'xoc-dia':
        return <Dices size={15} />;
      case 'cau-doi':
        return <PenTool size={15} />;
      case 'koi':
        return <Fish size={15} />;
      case 'music':
        return <Music size={15} />;
      case 'fireworks':
        return <Flame size={15} />;
    }
  };

  const isUnlocked = Boolean(authReady && user);
  const showLiveFinale = isUnlocked && stage.mode === 'finale';
  const showPreviewFinale = isUnlocked && !showLiveFinale && Boolean(previewFinaleStage);

  return (
    <MotionConfig reducedMotion="user">
      <div
        className={`app-root scene-${isUnlocked ? scene : 'cay-neu'} ${
          hideHud && isUnlocked ? 'hud-hidden' : ''
        } ${isUnlocked ? 'app-unlocked' : 'app-locked'} ${
          cssLandscape ? 'force-landscape' : ''
        }`}
      >
      {/* Primary Visual Stage: Mounted once unlocked so pre-login stays lightweight on mobile */}
      {isUnlocked &&
        (scene === 'trien-lam' ? (
          <main className="exhibition-viewport">
            <ExhibitionGallery
              wishes={wishes}
              onSelectWish={(w) => setSelectedWishId(w.id)}
              onOpenComposer={() => {
                setEditingWish(null);
                setComposerError(null);
                setComposerOpen(true);
              }}
              onOpenFortune={() => setFortuneOpen(true)}
            />
          </main>
        ) : (
          <main className="canvas-viewport">
            <CayNeu3DScene
              ref={canvasRef}
              scene={scene === 'den-long' ? 'den-long' : 'cay-neu'}
              wishes={wishes}
              fireworksIntensity={stage.fireworksIntensity}
              highlightedWishId={highlightedWishId}
              autoOrbit={autoOrbit}
              viewMode={viewMode}
              activeViewpointId={activeViewpointId}
              onSelectWish={(w) => setSelectedWishId(w.id)}
              onZoomChange={(z) => setZoomLevel(z)}
              onUserOrbitStart={() => {
                setAutoOrbit(false);
                setAutoTour(false);
              }}
              onViewpointChange={(id) => {
                setActiveViewpointId(id);
                setNearbyViewpointId(id);
              }}
              onNearbyViewpointChange={(id) => setNearbyViewpointId(id)}
            />

            {/* Compact Location Arrival Banner whenever you arrive at a new spot */}
            <AnimatePresence>
              {!hideHud && scene === 'cay-neu' && arrivalBannerVp && (
                <motion.div
                  key={`arrival-${arrivalBannerVp.id}`}
                  className="location-arrival-banner"
                  role="status"
                  aria-live="polite"
                  initial={{ opacity: 0, y: -16, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -12, scale: 0.96 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                >
                  <span className="lab-pin" aria-hidden="true">
                    <MapPin size={14} />
                  </span>
                  <div className="lab-copy">
                    <div className="lab-title-row">
                      <strong>{arrivalBannerVp.label}</strong>
                      <span className="lab-district">{arrivalBannerVp.district}</span>
                    </div>
                    <p>{arrivalBannerVp.description}</p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Consolidated Vertical Dropdown Control & 12-Spot Directory (Top-Left) */}
            {!hideHud && (
              <aside className="hud-dropdown-shell" aria-label="Bảng điều hướng phố cổ và góc nhìn">
                <div className="hud-dropdown-trigger-row">
                  <button
                    type="button"
                    id="btn-toggle-nav-dropdown"
                    className={`hud-dropdown-trigger ${navMenuOpen ? 'open' : ''}`}
                    onClick={() => setNavMenuOpen((prev) => !prev)}
                    aria-expanded={navMenuOpen}
                  >
                    <MapPin size={14} className="hud-pin-accent" />
                    <span className="hud-dropdown-label">
                      {scene === 'cay-neu'
                        ? viewMode === 'street'
                          ? currentZoneVp?.shortLabel || 'Đang dạo phố cổ'
                          : 'Toàn Cảnh 360°'
                        : 'Đèn Lồng 3D'}
                    </span>
                    <span className="hud-dropdown-count">{wishes.length} ước</span>
                    <ChevronDown
                      size={14}
                      className={`hud-dropdown-chevron ${navMenuOpen ? 'rotated' : ''}`}
                    />
                  </button>

                  {scene === 'cay-neu' && (
                    <button
                      type="button"
                      id="btn-quick-panorama"
                      className={`hud-panorama-pill ${viewMode === 'orbit' ? 'active' : ''}`}
                      onClick={() => {
                        setAutoTour(false);
                        setViewMode((prev) => (prev === 'street' ? 'orbit' : 'street'));
                      }}
                      title={
                        viewMode === 'street'
                          ? 'Zoom ra góc toàn cảnh 360° ngắm cả khu phố và bờ sông'
                          : 'Quay xuống Chế độ Xem Phố (Street View)'
                      }
                    >
                      {viewMode === 'street' ? <Globe size={14} /> : <Compass size={14} />}
                      <span>{viewMode === 'street' ? 'Toàn cảnh' : 'Xem phố'}</span>
                    </button>
                  )}
                </div>

                <AnimatePresence>
                  {navMenuOpen && (
                    <motion.div
                      key="nav-dropdown-panel"
                      className="hud-dropdown-panel"
                      initial={{ opacity: 0, y: -8, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -6, scale: 0.97 }}
                      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                    >
                      {/* Section 1: View Mode & Camera Tools */}
                      {scene === 'cay-neu' && (
                        <div className="hdd-mode-row" role="group" aria-label="Chế độ góc nhìn">
                          <button
                            type="button"
                            id="btn-mode-street"
                            className={`hdd-mode-btn ${viewMode === 'street' ? 'active' : ''}`}
                            onClick={() => {
                              setViewMode('street');
                            }}
                          >
                            <Compass size={14} />
                            <span>Xem Phố</span>
                          </button>
                          <button
                            type="button"
                            id="btn-mode-orbit"
                            className={`hdd-mode-btn ${viewMode === 'orbit' ? 'active' : ''}`}
                            onClick={() => {
                              setAutoTour(false);
                              setViewMode('orbit');
                            }}
                          >
                            <Globe size={14} />
                            <span>Toàn Cảnh 360°</span>
                          </button>
                        </div>
                      )}

                      <div className="hdd-tools-row">
                        <button
                          type="button"
                          className="hdd-tool-btn"
                          onClick={() => canvasRef.current?.zoomOut()}
                          title="Thu nhỏ (-)"
                          aria-label="Thu nhỏ"
                        >
                          <ZoomOut size={14} />
                        </button>
                        <button
                          type="button"
                          className="hdd-tool-readout"
                          onClick={() => canvasRef.current?.resetView()}
                          title="Đặt lại góc nhìn (0)"
                        >
                          {Math.round(zoomLevel * 100)}%
                        </button>
                        <button
                          type="button"
                          className="hdd-tool-btn"
                          onClick={() => canvasRef.current?.zoomIn()}
                          title="Phóng to (+)"
                          aria-label="Phóng to"
                        >
                          <ZoomIn size={14} />
                        </button>
                        <button
                          type="button"
                          className="hdd-tool-btn"
                          onClick={() => canvasRef.current?.resetView()}
                          title="Đưa về góc nhìn mặc định"
                          aria-label="Đặt lại góc nhìn"
                        >
                          <RotateCcw size={13} />
                        </button>
                        <button
                          type="button"
                          id="btn-toggle-orbit"
                          className={`hdd-tool-btn ${autoOrbit ? 'active' : ''}`}
                          onClick={() => {
                            setAutoOrbit((prev) => {
                              const next = !prev;
                              showToast(
                                next ? 'Đã bật tự động xoay 360°' : 'Đã tắt tự động xoay 360°',
                              );
                              return next;
                            });
                          }}
                          title="Bật/tắt tự động xoay 360°"
                          aria-label="Tự động xoay 360 độ"
                        >
                          <Rotate3d size={14} />
                        </button>
                        <button
                          type="button"
                          className="hdd-tool-btn"
                          onClick={() => {
                            setNavMenuOpen(false);
                            handleRandomWish();
                          }}
                          title="Ngẫu nhiên 1 điều ước"
                          aria-label="Ngẫu nhiên một điều ước"
                        >
                          <Shuffle size={14} />
                        </button>
                      </div>

                      {/* Section 2: Vertical Scrollable List of 12 Village Locations + Activities */}
                      {scene === 'cay-neu' && (
                        <>
                          <div className="hdd-section-title">
                            <span>12 địa điểm &amp; hoạt động</span>
                            <span>Chọn nơi để ghé</span>
                          </div>
                          <ul className="hdd-location-list" role="menu">
                            {STREET_VIEWPOINTS.map((vp) => {
                              const active = vp.id === (nearbyViewpointId || activeViewpointId);
                              return (
                                <li key={vp.id} role="none">
                                  <button
                                    type="button"
                                    role="menuitem"
                                    className={`hdd-location-item ${active ? 'active' : ''}`}
                                    onClick={() => {
                                      setAutoTour(false);
                                      setActiveViewpointId(vp.id);
                                      setNearbyViewpointId(vp.id);
                                      canvasRef.current?.goToViewpoint(vp.id);
                                      setNavMenuOpen(false);
                                    }}
                                  >
                                    <div className="hdd-loc-head">
                                      <strong>{vp.label}</strong>
                                      <span className="hdd-loc-tag">{vp.district}</span>
                                    </div>
                                    <p>{vp.description}</p>
                                    <span className="hdd-loc-activity">
                                      {renderZoneActivityIcon(vp.activityType)}
                                      <span>{vp.activityLabel}</span>
                                    </span>
                                  </button>
                                </li>
                              );
                            })}
                          </ul>
                        </>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </aside>
            )}

            {/* Contextual Per-Zone Entry Prompt Card (asks user if they want to enter the zone's activity!) */}
            {!hideHud && scene === 'cay-neu' && currentZoneVp && (
              <div className="activity-zone-cta-wrap">
                <AnimatePresence mode="wait">
                  {dismissedPromptZoneId !== currentZoneVp.id && viewMode === 'street' ? (
                    <motion.div
                      key={`prompt-${currentZoneVp.id}`}
                      className={`zone-entry-prompt type-${currentZoneVp.activityType}`}
                      role="region"
                      aria-label={`Mời tham gia hoạt động tại ${currentZoneVp.label}`}
                      initial={{ opacity: 0, y: 14, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.95 }}
                      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <div className="zep-head">
                        <span className="az-icon-wrap" aria-hidden="true">
                          {renderZoneActivityIcon(currentZoneVp.activityType)}
                        </span>
                        <div className="zep-head-copy">
                          <strong>{currentZoneVp.label}</strong>
                          <span>{currentZoneVp.district}</span>
                        </div>
                      </div>
                      <p className="zep-question">{currentZoneVp.activityPrompt}</p>
                      <div className="zep-actions">
                        <button
                          type="button"
                          id="btn-zone-activity"
                          className="zep-btn primary"
                          onClick={() => {
                            setDismissedPromptZoneId(currentZoneVp.id);
                            handleOpenActivityByType(
                              currentZoneVp.activityType,
                              currentZoneVp.label,
                            );
                          }}
                        >
                          {renderZoneActivityIcon(currentZoneVp.activityType)}
                          <span>{currentZoneVp.enterLabel}</span>
                        </button>
                        {currentZoneVp.secondaryActivity && (
                          <button
                            type="button"
                            className="zep-btn secondary"
                            onClick={() => {
                              setDismissedPromptZoneId(currentZoneVp.id);
                              handleOpenActivityByType(
                                currentZoneVp.secondaryActivity!.type,
                                currentZoneVp.label,
                              );
                            }}
                          >
                            {renderZoneActivityIcon(currentZoneVp.secondaryActivity.type)}
                            <span>{currentZoneVp.secondaryActivity.label}</span>
                          </button>
                        )}
                        <button
                          type="button"
                          className="zep-btn dismiss"
                          onClick={() => setDismissedPromptZoneId(currentZoneVp.id)}
                        >
                          Để sau
                        </button>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.button
                      key={`pill-${currentZoneVp.id}`}
                      type="button"
                      id="btn-zone-activity"
                      className={`activity-zone-cta type-${currentZoneVp.activityType}`}
                      onClick={() =>
                        handleOpenActivityByType(currentZoneVp.activityType, currentZoneVp.label)
                      }
                      initial={{ opacity: 0, y: 10, scale: 0.94 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.95 }}
                      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                      title={`Hoạt động tại ${currentZoneVp.label}`}
                    >
                      <span className="az-icon-wrap" aria-hidden="true">
                        {renderZoneActivityIcon(currentZoneVp.activityType)}
                      </span>
                      <span className="az-copy">
                        <small>{currentZoneVp.shortLabel}</small>
                        <strong>{currentZoneVp.activityLabel}</strong>
                      </span>
                    </motion.button>
                  )}
                </AnimatePresence>
              </div>
            )}

            {/* Cute Chibi Goat Tour Guide (Bottom-Left) */}
            {!hideHud && (
              <GoatGuide
                scene={scene === 'den-long' ? 'den-long' : 'cay-neu'}
                viewMode={viewMode}
                activeViewpointId={currentZoneVp?.id || activeViewpointId}
                autoTour={autoTour}
                onToggleAutoTour={() => {
                  if (viewMode !== 'street') setViewMode('street');
                  setAutoTour((prev) => {
                    const next = !prev;
                    if (next) {
                      canvasRef.current?.stepViewpoint(1);
                      showToast('Bé Dê đang tự động dẫn bạn dạo quanh 12 góc phố cổ!');
                    }
                    return next;
                  });
                }}
                onNextSpot={() => {
                  setAutoTour(false);
                  canvasRef.current?.stepViewpoint(1);
                }}
                onToggleViewMode={() => {
                  setAutoTour(false);
                  setViewMode((prev) => (prev === 'street' ? 'orbit' : 'street'));
                }}
              />
            )}

            {/* Round Analog Virtual Joystick (Bottom-Right — works in Street View & Toàn Cảnh!) */}
            {!hideHud && scene === 'cay-neu' && (
              <VirtualJoystick
                viewMode={viewMode}
                onMove={(forward, strafe) => {
                  if (forward !== 0 || strafe !== 0) setAutoTour(false);
                  canvasRef.current?.setMoveVector(forward, strafe);
                }}
                onToggleViewMode={() => {
                  setAutoTour(false);
                  setViewMode((prev) => (prev === 'street' ? 'orbit' : 'street'));
                }}
              />
            )}

            {/* Subtle Empty State Prompt when no wishes yet */}
            {!hideHud && wishes.length === 0 && (
              <div className="empty-tree-prompt">
                <p>Chưa có lời chúc nào trên Cây Nêu. Bạn treo tấm thẻ đầu tiên nhé.</p>
                <button
                  type="button"
                  className="btn-ceremonial-primary"
                  onClick={() => {
                    setEditingWish(null);
                    setComposerOpen(true);
                  }}
                >
                  <Plus size={16} /> Viết lời chúc đầu tiên
                </button>
              </div>
            )}
          </main>
        ))}

      {/* Locked State: Quiet session check -> Ceremonial WelcomeGate */}
      {!authReady && (
        <div className="auth-boot-screen" role="status" aria-live="polite">
          <div className="auth-boot-seal">
            <span className="brand-seal" aria-hidden="true">
              SSC
            </span>
            <p>Đang mở không gian xuân...</p>
          </div>
        </div>
      )}

      {authReady && !user && (
        <WelcomeGate
          wishCount={wishes.length}
          authBannerMsg={authBannerMsg}
          authFallbackUrl={authFallbackUrl}
          canUseRedirect={authCanRedirect}
          onSignIn={handleSignInClick}
          onSignInRedirect={handleSignInRedirectClick}
        />
      )}

      {/* Unlocked Main Experience: Top Floating HUD, Bottom Dock & Interactive Modals */}
      {isUnlocked && user && (
        <>
          {!hideHud && (
            <header className="top-floating-hud">
              <div className="brand-mark">
                <span className="brand-seal" aria-hidden="true">
                  SSC
                </span>
                <div className="brand-text">
                  <strong>Cây Nêu Ước Nguyện</strong>
                  <span>Đồng hành phát triển</span>
                </div>
              </div>

              <nav className="scene-switcher" aria-label="Chuyển đổi không gian chiêm ngưỡng">
                {(
                  [
                    { id: 'cay-neu', navId: 'nav-scene-cay-neu', label: 'Cây Nêu', Icon: TreePine },
                    { id: 'den-long', navId: 'nav-scene-den-long', label: 'Đèn Lồng', Icon: Lamp },
                    { id: 'trien-lam', navId: 'nav-scene-trien-lam', label: 'Triển Lãm', Icon: Landmark },
                  ] as const
                ).map(({ id, navId, label, Icon }) => {
                  const active = scene === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      id={navId}
                      className={`scene-pill ${active ? 'active' : ''}`}
                      onClick={() => setScene(id)}
                    >
                      {active && (
                        <motion.span
                          layoutId="scene-active-bg"
                          className="scene-pill-bg"
                          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                          aria-hidden="true"
                        />
                      )}
                      <span className="scene-pill-content">
                        <Icon size={15} strokeWidth={1.6} />
                        <span>{label}</span>
                      </span>
                    </button>
                  );
                })}
              </nav>

              <div className="account-cluster">
                <button
                  type="button"
                  id="btn-toggle-orientation"
                  className={`hud-orient-pill ${isLandscape ? 'landscape' : 'portrait'}`}
                  onClick={handleToggleOrientation}
                  title={
                    isLandscape
                      ? 'Chuyển về màn hình dọc'
                      : 'Xoay sang màn hình ngang toàn cảnh'
                  }
                  aria-label={isLandscape ? 'Chuyển về màn hình dọc' : 'Xoay ngang màn hình'}
                >
                  <Smartphone
                    size={14}
                    className={`orient-icon ${isLandscape ? 'is-portrait-target' : 'is-landscape-target'}`}
                  />
                  <span>{isLandscape ? 'Để dọc' : 'Xoay ngang'}</span>
                </button>

                {isAdmin ? (
                  <button
                    type="button"
                    id="btn-open-admin"
                    className="hud-role-pill hud-admin-pill"
                    onClick={() => setAdminOpen(true)}
                    title="Mở bảng quản trị SSC"
                  >
                    <Shield size={14} className="shield-icon-gold" />
                    <span>Admin</span>
                  </button>
                ) : (
                  <span
                    id="badge-member-role"
                    className="hud-role-pill hud-member-pill"
                    title="Thành viên SSC"
                  >
                    <Shield size={14} className="shield-icon-silver" />
                    <span>Thành viên</span>
                  </span>
                )}

                <div className="user-signed-pill">
                  {user.photoURL ? (
                    <img
                      src={user.photoURL}
                      alt={user.displayName || 'Thành viên'}
                      className="user-mini-avatar"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <span className="user-mini-fallback">
                      {(user.displayName || 'S').slice(0, 1).toUpperCase()}
                    </span>
                  )}
                  <span className="user-mini-name">
                    {profile?.displayName || user.displayName || 'Thành viên'}
                  </span>
                  <button
                    type="button"
                    className="signout-mini-btn"
                    onClick={handleSignOutClick}
                    title="Đăng xuất"
                    aria-label="Đăng xuất"
                  >
                    <LogOut size={14} />
                  </button>
                </div>
              </div>
            </header>
          )}

          {/* Slim Consolidated Bottom Festive Dock */}
          {!hideHud ? (
            <div className="bottom-floating-dock bottom-floating-dock-slim">
              <div className="dock-left-group">
                <button
                  type="button"
                  id="btn-write-wish"
                  className="btn-ceremonial-primary dock-cta"
                  onClick={() => {
                    setEditingWish(null);
                    setComposerError(null);
                    setComposerOpen(true);
                  }}
                >
                  <Sparkles size={16} />
                  <span>Gửi Điều Ước</span>
                </button>

                <button
                  type="button"
                  className="hud-circle-btn"
                  onClick={() => setFortuneOpen(true)}
                  title="Gieo Quẻ Khích Lệ Đầu Xuân SSC"
                  aria-label="Gieo quẻ đầu xuân"
                >
                  <ScrollText size={16} />
                </button>
              </div>

              <div className="dock-right-group">
                {scene !== 'trien-lam' && (
                  <button
                    type="button"
                    id="btn-launch-fireworks"
                    className="hud-circle-btn accent"
                    onClick={() => canvasRef.current?.launchFireworkBurst(4)}
                    title="Bắn pháo hoa 3D đón xuân"
                    aria-label="Bắn pháo hoa 3D"
                  >
                    <Flame size={16} strokeWidth={1.6} />
                  </button>
                )}

                <button
                  type="button"
                  id="btn-music-player"
                  className={`hud-circle-btn hud-music-btn ${musicOpen || musicPlaying ? 'active' : ''}`}
                  onClick={() => setMusicOpen((prev) => !prev)}
                  title="Nhạc nền ngày Tết (YouTube & Spotify)"
                  aria-label="Mở trình phát nhạc YouTube và Spotify"
                >
                  <Music size={16} />
                  {musicPlaying && <span className="music-live-dot" aria-hidden="true" />}
                </button>

                <button
                  type="button"
                  id="btn-hide-hud"
                  className="hud-circle-btn"
                  onClick={() => {
                    setNavMenuOpen(false);
                    setHideHud(true);
                  }}
                  title="Ẩn giao diện để chiêm ngưỡng toàn cảnh (Phím H)"
                  aria-label="Ẩn giao diện"
                >
                  <EyeOff size={16} />
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              id="btn-restore-hud"
              className="zen-restore-pill"
              onClick={() => setHideHud(false)}
              title="Hiện lại giao diện (Phím H)"
            >
              <Eye size={15} />
              <span>Hiện giao diện</span>
            </button>
          )}

          {/* Modals & Drawers */}
          <WishComposerModal
            open={composerOpen}
            editingWish={editingWish}
            defaultAuthorName={profile?.nickname || profile?.displayName || user.displayName || ''}
            isSignedIn={Boolean(user)}
            submitting={composerSubmitting}
            authFallbackUrl={authFallbackUrl}
            errorMessage={composerError}
            onClose={() => {
              setComposerOpen(false);
              setEditingWish(null);
              setComposerError(null);
            }}
            onSubmit={handleSaveWish}
          />

          <WishDetailModal
            wish={selectedWish}
            currentUid={user.uid}
            isBlessed={Boolean(selectedWish && blessedWishIds.has(selectedWish.id))}
            blessingLoading={blessingLoading}
            onClose={() => setSelectedWishId(null)}
            onBless={handleBlessWish}
            onEdit={(w) => {
              setSelectedWishId(null);
              setEditingWish(w);
              setComposerError(null);
              setComposerOpen(true);
            }}
            onDelete={handleDeleteWish}
            onNotify={showToast}
          />

          <AdminDrawer
            open={adminOpen}
            stage={stage}
            getToken={getIdToken}
            onClose={() => setAdminOpen(false)}
            onPreviewFinale={(draft) => {
              setAdminOpen(false);
              setPreviewFinaleStage(draft);
            }}
            onNotify={showToast}
          />

          <FortuneModal
            open={fortuneOpen}
            onClose={() => setFortuneOpen(false)}
            onUseAsInspiration={() => {
              setEditingWish(null);
              setComposerOpen(true);
            }}
            onNotify={showToast}
          />

          <TetActivitiesModal
            mode={activityModal}
            locationName={activityLocationName}
            onClose={() => setActivityModal(null)}
            onNotify={showToast}
            onRelease3DLantern={() => canvasRef.current?.releaseRiverLantern()}
            onFeed3DKoi={() => canvasRef.current?.feedKoi()}
            onLaunch3DFireworks={(count) => canvasRef.current?.launchFireworkBurst(count)}
          />

          {/* Real-time Admin-Triggered Grand Climax Finale (or Local Admin Preview) */}
          {(showLiveFinale || showPreviewFinale) && (
            <GrandFinaleOverlay
              stage={showLiveFinale ? stage : previewFinaleStage!}
              wishes={wishes}
              isPreview={showPreviewFinale}
              isAdmin={isAdmin}
              soundOn={soundOn}
              onToggleSound={handleToggleSound}
              onClosePreview={() => setPreviewFinaleStage(null)}
              onAdminEndFinale={handleAdminEndFinale}
            />
          )}
        </>
      )}

      {/* Persistent YouTube & Spotify Background Music Player (active once unlocked) */}
      {isUnlocked && (
        <MusicPlayer
          open={musicOpen}
          hideHud={introActive ? true : hideHud}
          chimesOn={soundOn}
          onClose={() => setMusicOpen(false)}
          onToggleChimes={handleToggleSound}
          onPlaybackChange={setMusicPlaying}
          onNotify={showToast}
        />
      )}

      {/* Opening Intro: Cute Running Goat Loading Bar -> Explosive Tet Fireworks Reveal */}
      {introActive && <OpeningIntro onComplete={() => setIntroActive(false)} />}

      {/* Ephemeral Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast}
            className="toast-pill"
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
      </div>
    </MotionConfig>
  );
};

export default App;
