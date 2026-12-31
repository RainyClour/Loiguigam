import { initializeApp } from 'firebase/app';
import {
  getAuth,
  getRedirectResult,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  signOut,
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
  canUseRedirect?: boolean;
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

export function isEmbeddedPreview(): boolean {
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

export function isInAppWebView(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  return /Zalo|FBAN|FBAV|Instagram|Line\/|TikTok|WebView|; wv\)/i.test(ua);
}

function buildGoogleProvider(): GoogleAuthProvider {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  return provider;
}

export async function completeRedirectSignIn(): Promise<SignInOutcome> {
  try {
    const result = await getRedirectResult(auth);
    if (result?.user) {
      clearAuthInProgress();
      return { user: result.user };
    }
    if (auth.currentUser) {
      clearAuthInProgress();
      return { user: auth.currentUser };
    }
    return { user: null };
  } catch (err: unknown) {
    clearAuthInProgress();
    const code =
      typeof err === 'object' && err !== null && 'code' in err
        ? String((err as { code?: unknown }).code)
        : '';
    return {
      user: null,
      errorCode: code || undefined,
      errorMessage:
        code === 'auth/unauthorized-domain'
          ? 'Tên miền đang cập nhật xác thực Google. Bạn thử tải lại trang sau ít giây nhé.'
          : 'Không thể hoàn tất đăng nhập chuyển trang lúc này. Bạn thử lại bằng nút đăng nhập chính nhé.',
    };
  }
}

export async function signInWithGoogleRedirect(): Promise<void> {
  markAuthInProgress();
  const provider = buildGoogleProvider();
  await signInWithRedirect(auth, provider);
}

export async function signInWithGoogle(): Promise<SignInOutcome> {
  if (auth.currentUser) {
    clearAuthInProgress();
    return { user: auth.currentUser };
  }

  const standaloneUrl = new URL(window.location.href);
  if (standaloneUrl.hostname === '127.0.0.1') {
    standaloneUrl.hostname = 'localhost';
    window.location.replace(standaloneUrl.toString());
    return { user: null };
  }

  const provider = buildGoogleProvider();
  markAuthInProgress();

  try {
    const result = await signInWithPopup(auth, provider);
    clearAuthInProgress();
    return { user: result.user };
  } catch (err: unknown) {
    // Some mobile browsers populate currentUser even when reporting popup closure
    if (auth.currentUser) {
      clearAuthInProgress();
      return { user: auth.currentUser };
    }

    clearAuthInProgress();
    const code =
      typeof err === 'object' && err !== null && 'code' in err
        ? String((err as { code?: unknown }).code)
        : '';

    if (code === 'auth/popup-blocked' || code === 'auth/operation-not-supported-in-this-environment') {
      return {
        user: null,
        canUseRedirect: !isInAppWebView(),
        needsExternalBrowser: isInAppWebView() || isEmbeddedPreview(),
        standaloneUrl: standaloneUrl.toString(),
        errorCode: code,
        errorMessage: isInAppWebView()
          ? 'Trình duyệt trong ứng dụng (như Zalo/Facebook) chặn đăng nhập Google. Bạn hãy mở link bằng Chrome hoặc Safari nhé.'
          : 'Trình duyệt đang chặn cửa sổ bật lên. Bạn bấm nút "Đăng nhập chuyển trang" ngay bên dưới để vào trực tiếp nhé.',
      };
    }

    if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
      return {
        user: null,
        canUseRedirect: !isInAppWebView(),
        needsExternalBrowser: isInAppWebView() || isEmbeddedPreview(),
        standaloneUrl: standaloneUrl.toString(),
        errorCode: code,
        errorMessage:
          'Cửa sổ đăng nhập Google vừa đóng trước khi hoàn tất. Nếu điện thoại tự đóng cửa sổ, bạn thử bấm "Đăng nhập chuyển trang" bên dưới nhé.',
      };
    }

    if (code === 'auth/unauthorized-domain') {
      return {
        user: null,
        needsExternalBrowser: true,
        standaloneUrl: standaloneUrl.toString(),
        errorCode: code,
        errorMessage:
          'Tên miền đang cập nhật xác thực Google. Bạn đợi ít giây rồi thử lại nhé.',
      };
    }

    return {
      user: null,
      canUseRedirect: !isInAppWebView(),
      standaloneUrl: standaloneUrl.toString(),
      errorCode: code || undefined,
      errorMessage: 'Không thể đăng nhập Google lúc này. Bạn thử lại hoặc dùng cách đăng nhập chuyển trang bên dưới nhé.',
    };
  }
}

export async function signOutUser(): Promise<void> {
  clearAuthInProgress();
  await signOut(auth);
}
