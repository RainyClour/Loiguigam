import { initializeApp } from 'firebase/app';
import {
  getAuth,
  getRedirectResult,
  GoogleAuthProvider,
  signInAnonymously,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
// getAuth() uses indexedDBLocalPersistence with browserLocalPersistence fallback automatically
export const auth = getAuth(app);

const AUTH_PENDING_KEY = 'ssc_auth_in_progress_v1';

export function markAuthInProgress(): void {
  try {
    window.sessionStorage.setItem(AUTH_PENDING_KEY, String(Date.now()));
  } catch {
    // ignore storage restrictions
  }
}

export function clearAuthInProgress(): void {
  try {
    window.sessionStorage.removeItem(AUTH_PENDING_KEY);
  } catch {
    // ignore
  }
}

export function isAuthInProgress(): boolean {
  try {
    const raw = window.sessionStorage.getItem(AUTH_PENDING_KEY);
    if (!raw) return false;
    const ts = Number(raw);
    if (!Number.isFinite(ts) || Date.now() - ts > 5 * 60 * 1000) {
      window.sessionStorage.removeItem(AUTH_PENDING_KEY);
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: { providerId?: string | null; email?: string | null }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null,
): never {
  const u = auth.currentUser;
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    operationType,
    path,
    authInfo: {
      userId: u?.uid,
      email: u?.email,
      emailVerified: u?.emailVerified,
      isAnonymous: u?.isAnonymous,
      tenantId: u?.tenantId,
      providerInfo:
        u?.providerData?.map((p) => ({
          providerId: p.providerId,
          email: p.email,
        })) || [],
    },
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export interface SignInOutcome {
  user: User | null;
  needsExternalBrowser?: boolean;
  suggestQuickLogin?: boolean;
  standaloneUrl?: string;
  errorCode?: string;
  errorMessage?: string;
}

export function getStandaloneUrl(): string {
  const url = new URL(window.location.href);
  if (url.hostname === '127.0.0.1') {
    url.hostname = 'localhost';
  }
  return url.toString();
}

export function isAndroidDevice(): boolean {
  if (typeof navigator === 'undefined') return false;
  return /Android/i.test(navigator.userAgent || '');
}

export function isIOSDevice(): boolean {
  if (typeof navigator === 'undefined') return false;
  return /iPhone|iPad|iPod/i.test(navigator.userAgent || '');
}

/**
 * Builds a real external-browser escape URL.
 * On Android (inside Zalo/FB/Messenger), uses an `intent://` deep link targeting Chrome
 * so tapping it actually breaks OUT of the in-app WebView instead of staying trapped!
 */
export function getExternalBrowserUrl(): string {
  const standalone = getStandaloneUrl();
  if (isAndroidDevice()) {
    try {
      const parsed = new URL(standalone);
      const scheme = parsed.protocol.replace(':', '') || 'https';
      const hostAndPath = `${parsed.host}${parsed.pathname}${parsed.search}${parsed.hash}`;
      const fallback = encodeURIComponent(standalone);
      return `intent://${hostAndPath}#Intent;scheme=${scheme};package=com.android.chrome;S.browser_fallback_url=${fallback};end`;
    } catch {
      return standalone;
    }
  }
  return standalone;
}

export function isEmbeddedPreview(): boolean {
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

/** Detect Zalo, Facebook, Messenger, TikTok, Instagram, Line, Telegram, WeChat & generic WebViews */
export function isInAppWebView(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  return /Zalo|ZaloApp|ZaloTheme|FBAN|FBAV|FB_IAB|Messenger|Instagram|Line\/|TikTok|BytedanceWebview|musical_ly|Threads|Telegram|MicroMessenger|WeChat|KAKAOTALK|Snapchat|WebView|; wv\)|\bwv\)/i.test(
    ua,
  );
}

/** Friendly Vietnamese name of the detected in-app platform for helpful UX */
export function getInAppPlatformName(): string {
  if (typeof navigator === 'undefined') return 'ứng dụng';
  const ua = navigator.userAgent || '';
  if (/Zalo/i.test(ua)) return 'Zalo';
  if (/Messenger/i.test(ua)) return 'Messenger';
  if (/FBAN|FBAV|FB_IAB/i.test(ua)) return 'Facebook';
  if (/TikTok|BytedanceWebview|musical_ly/i.test(ua)) return 'TikTok';
  if (/Instagram/i.test(ua)) return 'Instagram';
  if (/Telegram/i.test(ua)) return 'Telegram';
  if (/Line\//i.test(ua)) return 'LINE';
  return 'ứng dụng tích hợp';
}

function buildGoogleProvider(): GoogleAuthProvider {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  return provider;
}

export async function completeRedirectSignIn(): Promise<SignInOutcome> {
  try {
    // Only check redirect result if a previous redirect flow was marked pending
    if (!isAuthInProgress()) {
      return { user: auth.currentUser || null };
    }
    const result = await getRedirectResult(auth);
    if (result?.user) {
      clearAuthInProgress();
      return { user: result.user };
    }
    if (auth.currentUser) {
      clearAuthInProgress();
      return { user: auth.currentUser };
    }
    clearAuthInProgress();
    return { user: null };
  } catch {
    clearAuthInProgress();
    return { user: auth.currentUser || null };
  }
}

/**
 * Instant Display-Name Member Sign-In via Firebase Anonymous Auth.
 * Works 100% natively inside Zalo, Facebook, Messenger, TikTok, Instagram, and ALL mobile
 * browsers without third-party storage partitioning or Google WebView blocks!
 */
export async function signInWithQuickName(rawName: string): Promise<SignInOutcome> {
  const cleanName = rawName.trim().replace(/\s+/g, ' ').slice(0, 60);
  if (!cleanName) {
    return {
      user: null,
      errorMessage: 'Bạn hãy nhập tên hiển thị trước khi bước vào nhé.',
    };
  }

  try {
    const cred = await signInAnonymously(auth);
    await updateProfile(cred.user, { displayName: cleanName });
    clearAuthInProgress();
    return { user: cred.user };
  } catch (err: unknown) {
    const code =
      typeof err === 'object' && err !== null && 'code' in err
        ? String((err as { code?: unknown }).code)
        : '';
    return {
      user: null,
      errorCode: code || undefined,
      errorMessage: 'Không thể tạo phiên vào nhanh lúc này. Bạn thử lại sau vài giây nhé.',
    };
  }
}

/**
 * Standard Google OAuth Popup Sign-In.
 * Intentionally avoids cross-origin signInWithRedirect which fails with
 * "missing initial state" on modern Chrome 115+, Safari ITP, and Zalo/FB WebViews.
 */
export async function signInWithGoogle(): Promise<SignInOutcome> {
  if (auth.currentUser && !auth.currentUser.isAnonymous) {
    clearAuthInProgress();
    return { user: auth.currentUser };
  }

  const standaloneUrl = new URL(window.location.href);
  if (standaloneUrl.hostname === '127.0.0.1') {
    standaloneUrl.hostname = 'localhost';
    window.location.replace(standaloneUrl.toString());
    return { user: null };
  }

  if (isInAppWebView()) {
    const platform = getInAppPlatformName();
    return {
      user: null,
      needsExternalBrowser: true,
      suggestQuickLogin: true,
      standaloneUrl: standaloneUrl.toString(),
      errorMessage: `${platform} chặn cửa sổ đăng nhập Google. Bạn có thể "Vào nhanh bằng tên" ngay tại đây hoặc bấm "Mở bằng Chrome / trình duyệt ngoài" nhé.`,
    };
  }

  const provider = buildGoogleProvider();

  try {
    const result = await signInWithPopup(auth, provider);
    clearAuthInProgress();
    return { user: result.user };
  } catch (err: unknown) {
    if (auth.currentUser) {
      clearAuthInProgress();
      return { user: auth.currentUser };
    }

    clearAuthInProgress();
    const code =
      typeof err === 'object' && err !== null && 'code' in err
        ? String((err as { code?: unknown }).code)
        : '';

    if (
      code === 'auth/popup-blocked' ||
      code === 'auth/operation-not-supported-in-this-environment' ||
      code === 'auth/web-storage-unsupported'
    ) {
      return {
        user: null,
        needsExternalBrowser: isEmbeddedPreview(),
        suggestQuickLogin: true,
        standaloneUrl: standaloneUrl.toString(),
        errorCode: code,
        errorMessage:
          'Trình duyệt đang chặn cửa sổ đăng nhập Google. Bạn bấm "Vào nhanh bằng tên" ngay bên dưới để vào luôn nhé!',
      };
    }

    if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
      return {
        user: null,
        suggestQuickLogin: true,
        standaloneUrl: standaloneUrl.toString(),
        errorCode: code,
        errorMessage:
          'Cửa sổ đăng nhập Google vừa đóng trước khi hoàn tất. Bạn có thể thử bấm lại hoặc dùng "Vào nhanh bằng tên" bên dưới nhé.',
      };
    }

    if (code === 'auth/unauthorized-domain') {
      return {
        user: null,
        needsExternalBrowser: true,
        suggestQuickLogin: true,
        standaloneUrl: standaloneUrl.toString(),
        errorCode: code,
        errorMessage:
          'Tên miền đang cập nhật xác thực Google. Bạn có thể dùng "Vào nhanh bằng tên" để trải nghiệm ngay nhé.',
      };
    }

    return {
      user: null,
      suggestQuickLogin: true,
      standaloneUrl: standaloneUrl.toString(),
      errorCode: code || undefined,
      errorMessage:
        'Không thể mở đăng nhập Google trên trình duyệt này. Bạn hãy dùng "Vào nhanh bằng tên" ngay bên dưới nhé!',
    };
  }
}

export async function signOutUser(): Promise<void> {
  clearAuthInProgress();
  await signOut(auth);
}
