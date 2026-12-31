import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { initializeApp, getApps } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const configPath = path.join(__dirname, 'firebase-applet-config.json');
const firebaseConfig = JSON.parse(fs.readFileSync(configPath, 'utf8'));

const BOOTSTRAP_ADMIN_EMAILS = new Set([
  'seltstudycommunity@gmail.com',
  'rainmy2000@gmail.com',
]);

const adminApp = getApps().length
  ? getApps()[0]
  : initializeApp({ projectId: firebaseConfig.projectId });

const adminAuth = getAuth(adminApp);
const adminDb = getFirestore(adminApp, firebaseConfig.firestoreDatabaseId);

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);

// ---------------------------------------------------------------------------
// 1. Free-tier Transport, Browser & Application Security Headers
// ---------------------------------------------------------------------------
const CSP_DIRECTIVES = [
  "default-src 'self'",
  "script-src 'self' https://apis.google.com https://www.gstatic.com https://www.youtube.com https://s.ytimg.com",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com data:",
  "img-src 'self' data: blob: https://lh3.googleusercontent.com https://*.googleusercontent.com https://i.ytimg.com https://i.scdn.co",
  `connect-src 'self' https://${firebaseConfig.authDomain} https://apis.google.com https://*.googleapis.com https://*.firebaseio.com https://firestore.googleapis.com https://identitytoolkit.googleapis.com https://securetoken.googleapis.com wss://*.firebaseio.com`,
  `frame-src 'self' https://${firebaseConfig.authDomain} https://accounts.google.com https://www.youtube.com https://www.youtube-nocookie.com https://open.spotify.com`,
  "media-src 'self' https://*.youtube.com https://*.googlevideo.com https://open.spotify.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join('; ');

app.use((req, res, next) => {
  res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
  res.setHeader('Content-Security-Policy', CSP_DIRECTIVES);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');
  res.setHeader('Cross-Origin-Opener-Policy', 'unsafe-none');
  next();
});

app.use(express.json({ limit: '16kb' }));

// ---------------------------------------------------------------------------
// 2. Application-level Anti-DDoS & Rate Limiter (Free WAF Complement)
// ---------------------------------------------------------------------------
const rateBuckets = new Map();

function createRateLimiter({ windowMs, maxRequests }) {
  return (req, res, next) => {
    const ip = (req.ip || req.socket.remoteAddress || 'unknown').slice(0, 64);
    const key = `${req.baseUrl}:${windowMs}:${ip}`;
    const now = Date.now();
    let entry = rateBuckets.get(key);
    if (!entry || now > entry.resetAt) {
      entry = { count: 0, resetAt: now + windowMs };
      rateBuckets.set(key, entry);
    }
    entry.count += 1;

    if (rateBuckets.size > 5000) {
      for (const [k, v] of rateBuckets.entries()) {
        if (now > v.resetAt) rateBuckets.delete(k);
      }
    }

    if (entry.count > maxRequests) {
      const retrySec = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));
      res.setHeader('Retry-After', String(retrySec));
      return res.status(429).json({
        error: 'Quá nhiều yêu cầu từ địa chỉ của bạn. Vui lòng thử lại sau ít giây.',
      });
    }
    return next();
  };
}

const apiReadLimiter = createRateLimiter({ windowMs: 60_000, maxRequests: 120 });
const apiWriteLimiter = createRateLimiter({ windowMs: 60_000, maxRequests: 35 });

// ---------------------------------------------------------------------------
// 3. Zero-Trust Firebase ID Token & Admin Verification Middleware
// ---------------------------------------------------------------------------
async function verifyBearerToken(req) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return null;
  const idToken = header.slice(7).trim();
  if (!idToken || idToken.length > 4096) return null;
  try {
    return await adminAuth.verifyIdToken(idToken, true);
  } catch {
    return null;
  }
}

async function isAdminDecoded(decoded) {
  if (!decoded) return false;
  if (
    decoded.email &&
    decoded.email_verified === true &&
    BOOTSTRAP_ADMIN_EMAILS.has(decoded.email.toLowerCase())
  ) {
    return true;
  }
  const userSnap = await adminDb.collection('users').doc(decoded.uid).get();
  return userSnap.exists && userSnap.data()?.role === 'admin';
}

async function requireAuth(req, res, next) {
  const decoded = await verifyBearerToken(req);
  if (!decoded) {
    return res.status(401).json({ error: 'Phiên đăng nhập không hợp lệ hoặc đã hết hạn.' });
  }
  req.user = decoded;
  return next();
}

async function requireAdmin(req, res, next) {
  const decoded = await verifyBearerToken(req);
  if (!decoded) {
    return res.status(401).json({ error: 'Vui lòng đăng nhập tài khoản quản trị.' });
  }
  const adminOk = await isAdminDecoded(decoded);
  if (!adminOk) {
    return res.status(403).json({ error: 'Chỉ quản trị viên SSC mới có quyền thực hiện thao tác này.' });
  }
  req.user = decoded;
  return next();
}

// Validation helpers
const VALID_CATEGORIES = new Set(['effort', 'peace', 'ssc', 'memory', 'dream']);
const VALID_COLORS = new Set(['vermilion', 'gold', 'jade', 'blossom', 'ivory']);
const VALID_STATUS = new Set(['visible', 'hidden']);
const VALID_INTENSITY = new Set(['calm', 'festive', 'grand']);

function cleanText(value, maxLen) {
  if (typeof value !== 'string') return '';
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, maxLen);
}

// ---------------------------------------------------------------------------
// 4. Public & Member API Routes
// ---------------------------------------------------------------------------
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, timestamp: Date.now() });
});

app.get('/api/security/status', apiReadLimiter, (_req, res) => {
  res.json({
    transport: 'HTTPS (TLS 1.3) + HSTS (1 năm, preload)',
    edgeProtection: 'Google Front End L3/L4/L7 DDoS Protection + Application Rate Limiter (miễn phí)',
    browserDefense: 'Strict Content-Security-Policy (CSP), X-Frame-Options DENY, X-Content-Type-Options nosniff, XSS-safe DOM',
    authentication: 'OAuth 2.0 Google Sign-In + MFA & Passkey tích hợp sẵn qua tài khoản Google (không lưu mật khẩu thô)',
    dataZeroTrust: 'Firestore Parameterized SDK + Firestore Security Rules Default-Deny + Firebase Admin SDK verifyIdToken()',
  });
});

app.post('/api/wishes/:id/bless', apiWriteLimiter, requireAuth, async (req, res) => {
  const wishId = cleanText(req.params.id, 128);
  if (!wishId || !/^[a-zA-Z0-9_-]+$/.test(wishId)) {
    return res.status(400).json({ error: 'Mã lời chúc không hợp lệ.' });
  }

  const uid = req.user.uid;
  const wishRef = adminDb.collection('wishes').doc(wishId);
  const blessingRef = adminDb.collection('blessings').doc(`${wishId}_${uid}`);

  try {
    const result = await adminDb.runTransaction(async (tx) => {
      const wishSnap = await tx.get(wishRef);
      if (!wishSnap.exists || wishSnap.data()?.status !== 'visible') {
        return { notFound: true };
      }
      const blessingSnap = await tx.get(blessingRef);
      const currentCount = Number(wishSnap.data()?.blessingsCount || 0);

      if (blessingSnap.exists) {
        const nextCount = Math.max(0, currentCount - 1);
        tx.delete(blessingRef);
        tx.update(wishRef, {
          blessingsCount: nextCount,
          updatedAt: FieldValue.serverTimestamp(),
        });
        return { blessed: false, blessingsCount: nextCount };
      }

      const nextCount = currentCount + 1;
      tx.set(blessingRef, {
        wishId,
        ownerId: uid,
        createdAt: FieldValue.serverTimestamp(),
      });
      tx.update(wishRef, {
        blessingsCount: nextCount,
        updatedAt: FieldValue.serverTimestamp(),
      });
      return { blessed: true, blessingsCount: nextCount };
    });

    if (result.notFound) {
      return res.status(404).json({ error: 'Không tìm thấy lời chúc.' });
    }
    return res.json(result);
  } catch (err) {
    console.error('Blessing transaction failed:', err);
    return res.status(500).json({ error: 'Không thể gửi chúc lành lúc này.' });
  }
});

// ---------------------------------------------------------------------------
// 5. Verified Admin API Routes
// ---------------------------------------------------------------------------
app.get('/api/admin/wishes', apiReadLimiter, requireAdmin, async (_req, res) => {
  try {
    const [wishesSnap, usersSnap] = await Promise.all([
      adminDb.collection('wishes').orderBy('createdAt', 'desc').limit(300).get(),
      adminDb.collection('users').limit(500).get(),
    ]);

    const wishes = wishesSnap.docs.map((doc) => {
      const d = doc.data();
      return {
        id: doc.id,
        ...d,
        createdAtMs: d.createdAt?.toMillis ? d.createdAt.toMillis() : Date.now(),
        updatedAtMs: d.updatedAt?.toMillis ? d.updatedAt.toMillis() : Date.now(),
      };
    });

    const users = usersSnap.docs.map((doc) => {
      const d = doc.data();
      return {
        uid: doc.id,
        displayName: d.displayName || 'Thành viên SSC',
        nickname: d.nickname || '',
        email: d.email || '',
        role: d.role || 'member',
        photoURL: d.photoURL || '',
      };
    });

    const stats = {
      totalWishes: wishes.length,
      visibleWishes: wishes.filter((w) => w.status === 'visible').length,
      hiddenWishes: wishes.filter((w) => w.status === 'hidden').length,
      pinnedWishes: wishes.filter((w) => w.pinned).length,
      totalBlessings: wishes.reduce((sum, w) => sum + Number(w.blessingsCount || 0), 0),
      totalUsers: users.length,
    };

    return res.json({ wishes, users, stats });
  } catch (err) {
    console.error('Admin list error:', err);
    return res.status(500).json({ error: 'Không thể tải danh sách quản trị.' });
  }
});

app.post('/api/admin/wishes', apiWriteLimiter, requireAdmin, async (req, res) => {
  const message = cleanText(req.body?.message, 420);
  const authorName = cleanText(req.body?.authorName || 'Ban Quản Trị SSC', 60);
  const emoji = cleanText(req.body?.emoji || '🎋', 16) || '🎋';
  const category = VALID_CATEGORIES.has(req.body?.category) ? req.body.category : 'ssc';
  const cardColor = VALID_COLORS.has(req.body?.cardColor) ? req.body.cardColor : 'gold';
  const pinned = Boolean(req.body?.pinned);

  if (message.length < 2) {
    return res.status(400).json({ error: 'Thông điệp cần ít nhất 2 ký tự.' });
  }

  try {
    const now = FieldValue.serverTimestamp();
    const docRef = await adminDb.collection('wishes').add({
      ownerId: req.user.uid,
      authorName,
      authorAvatar: req.user.picture || '',
      message,
      emoji,
      category,
      cardColor,
      status: 'visible',
      pinned,
      isOfficial: true,
      blessingsCount: 0,
      createdAt: now,
      updatedAt: now,
    });
    return res.status(201).json({ id: docRef.id });
  } catch (err) {
    console.error('Admin publish wish error:', err);
    return res.status(500).json({ error: 'Không thể đăng thông điệp chính thức.' });
  }
});

app.patch('/api/admin/wishes/:id', apiWriteLimiter, requireAdmin, async (req, res) => {
  const wishId = cleanText(req.params.id, 128);
  if (!wishId || !/^[a-zA-Z0-9_-]+$/.test(wishId)) {
    return res.status(400).json({ error: 'Mã lời chúc không hợp lệ.' });
  }

  const updates = { updatedAt: FieldValue.serverTimestamp() };
  if (req.body?.status !== undefined) {
    if (!VALID_STATUS.has(req.body.status)) {
      return res.status(400).json({ error: 'Trạng thái không hợp lệ.' });
    }
    updates.status = req.body.status;
  }
  if (req.body?.pinned !== undefined) {
    updates.pinned = Boolean(req.body.pinned);
  }
  if (req.body?.isOfficial !== undefined) {
    updates.isOfficial = Boolean(req.body.isOfficial);
  }

  try {
    const ref = adminDb.collection('wishes').doc(wishId);
    const snap = await ref.get();
    if (!snap.exists) {
      return res.status(404).json({ error: 'Lời chúc không tồn tại.' });
    }
    await ref.update(updates);
    return res.json({ ok: true });
  } catch (err) {
    console.error('Admin patch wish error:', err);
    return res.status(500).json({ error: 'Không thể cập nhật lời chúc.' });
  }
});

app.delete('/api/admin/wishes/:id', apiWriteLimiter, requireAdmin, async (req, res) => {
  const wishId = cleanText(req.params.id, 128);
  if (!wishId || !/^[a-zA-Z0-9_-]+$/.test(wishId)) {
    return res.status(400).json({ error: 'Mã lời chúc không hợp lệ.' });
  }
  try {
    await adminDb.collection('wishes').doc(wishId).delete();
    return res.json({ ok: true });
  } catch (err) {
    console.error('Admin delete wish error:', err);
    return res.status(500).json({ error: 'Không thể xóa lời chúc.' });
  }
});

app.post('/api/admin/finale', apiWriteLimiter, requireAdmin, async (req, res) => {
  const mode = req.body?.mode === 'finale' ? 'finale' : 'normal';
  const finaleTitle =
    cleanText(req.body?.finaleTitle, 120) || 'Đêm giao thừa cùng SSC';
  const finaleSubtitle =
    cleanText(req.body?.finaleSubtitle, 280) ||
    'Cảm ơn mọi người đã để lại lời chúc trên Cây Nêu năm nay. Chúc cả nhà SSC một năm mới bình an, khỏe mạnh và làm được những điều mình mong.';
  const fireworksIntensity = VALID_INTENSITY.has(req.body?.fireworksIntensity)
    ? req.body.fireworksIntensity
    : mode === 'finale'
      ? 'grand'
      : 'festive';

  try {
    const payload = {
      mode,
      finaleTitle,
      finaleSubtitle,
      fireworksIntensity,
      finaleStartedAt: mode === 'finale' ? Date.now() : 0,
      triggeredByName: cleanText(req.user.name || req.user.email || 'Admin SSC', 80),
      updatedAt: FieldValue.serverTimestamp(),
    };
    await adminDb.collection('stage').doc('live').set(payload, { merge: true });
    return res.json({ ok: true, mode, finaleStartedAt: payload.finaleStartedAt });
  } catch (err) {
    console.error('Admin finale trigger error:', err);
    return res.status(500).json({ error: 'Không thể cập nhật trạng thái sân khấu cao trào.' });
  }
});

app.post('/api/admin/roles', apiWriteLimiter, requireAdmin, async (req, res) => {
  const targetUid = cleanText(req.body?.uid, 128);
  const role = req.body?.role === 'admin' ? 'admin' : 'member';
  if (!targetUid || !/^[a-zA-Z0-9_-]+$/.test(targetUid)) {
    return res.status(400).json({ error: 'UID thành viên không hợp lệ.' });
  }
  if (targetUid === req.user.uid && role !== 'admin') {
    return res.status(400).json({ error: 'Không thể tự gỡ quyền quản trị của chính mình.' });
  }
  try {
    const ref = adminDb.collection('users').doc(targetUid);
    const snap = await ref.get();
    if (!snap.exists) {
      return res.status(404).json({ error: 'Không tìm thấy tài khoản này.' });
    }
    if (
      snap.data()?.email &&
      BOOTSTRAP_ADMIN_EMAILS.has(String(snap.data().email).toLowerCase()) &&
      role !== 'admin'
    ) {
      return res.status(400).json({ error: 'Không thể gỡ quyền của quản trị viên gốc.' });
    }
    await ref.update({ role });
    return res.json({ ok: true, uid: targetUid, role });
  } catch (err) {
    console.error('Admin role update error:', err);
    return res.status(500).json({ error: 'Không thể cập nhật vai trò.' });
  }
});

app.post('/api/admin/seed', apiWriteLimiter, requireAdmin, async (req, res) => {
  const starterWishes = [
    {
      authorName: 'Admin SSC',
      message:
        'Chào mọi người đã ghé Cây Nêu của SSC. Ai có điều ước năm mới hay kỉ niệm muốn giữ lại thì cứ viết rồi treo lên đây, sang năm quay lại đọc xem mình đã đi tới đâu nhé.',
      emoji: '🎋',
      category: 'ssc',
      cardColor: 'vermilion',
      pinned: true,
      isOfficial: true,
    },
    {
      authorName: 'Góc truyền thống',
      message:
        'Ngày Tết người Việt dựng cây nêu trước nhà để cầu bình an và năm mới thuận lợi. Ở đây tụi mình ghép thêm cách treo thẻ điều ước của Nhật để ai cũng có chỗ gửi lời nhắn đầu năm.',
      emoji: '🏮',
      category: 'peace',
      cardColor: 'gold',
      pinned: true,
      isOfficial: true,
    },
    {
      authorName: 'Hội tự học tối',
      message:
        'Năm mới chỉ mong giữ được thói quen ngồi vào bàn học mỗi tối, thi đạt mục tiêu ngoại ngữ và vẫn học chung với mấy bạn quen ở SSC.',
      emoji: '📚',
      category: 'effort',
      cardColor: 'jade',
      pinned: false,
      isOfficial: true,
    },
    {
      authorName: 'Một thành viên SSC',
      message:
        'Cảm ơn SSC vì năm qua có chỗ để tụi mình vào học chung cho đỡ buồn ngủ. Chúc mọi người năm mới vui vẻ, sum vầy bên gia đình.',
      emoji: '🎆',
      category: 'memory',
      cardColor: 'blossom',
      pinned: false,
      isOfficial: true,
    },
    {
      authorName: 'Bạn cùng bàn',
      message:
        'Chúc gia đình luôn khỏe mạnh, bình an. Còn bản thân mình thì mong mấy hôm lười vẫn chịu mở sách ra làm bài.',
      emoji: '🌸',
      category: 'dream',
      cardColor: 'ivory',
      pinned: false,
      isOfficial: true,
    },
    {
      authorName: 'Minh Khôi',
      message:
        'Chúc mọi người năm mới thi đâu đậu đó, không bị lệch tủ phút chót và lúc nhận điểm đều thấy vui.',
      emoji: '🎓',
      category: 'effort',
      cardColor: 'vermilion',
      pinned: false,
      isOfficial: true,
    },
    {
      authorName: 'Thảo Vy',
      message:
        'Mong năm nay bớt thức khuya chạy deadline, ngủ trước 12 giờ nhiều hơn và vẫn hoàn thành xong mục tiêu học bổng.',
      emoji: '🌙',
      category: 'dream',
      cardColor: 'gold',
      pinned: false,
      isOfficial: true,
    },
    {
      authorName: 'Nhóm ôn IELTS',
      message:
        'Đầu năm treo lời hứa mỗi ngày nghe một bài, học 15 từ mới và giữ chuỗi tới giữa năm đi thi cho gọn.',
      emoji: '🎯',
      category: 'effort',
      cardColor: 'jade',
      pinned: false,
      isOfficial: true,
    },
    {
      authorName: 'Hoàng Nam',
      message:
        'Chúc ba mẹ năm mới mạnh khỏe, đỡ lo nghĩ nhiều. Mình sẽ cố gắng tự lập hơn để gia đình yên tâm.',
      emoji: '❤️',
      category: 'peace',
      cardColor: 'blossom',
      pinned: false,
      isOfficial: true,
    },
    {
      authorName: 'Lan Anh',
      message:
        'Nhớ mấy tối mưa cả đám ngồi phòng học SSC vừa gõ bài vừa kể chuyện phiếm lúc nghỉ giải lao. Mong năm nay vẫn đông vui như vậy.',
      emoji: '✨',
      category: 'memory',
      cardColor: 'ivory',
      pinned: false,
      isOfficial: true,
    },
    {
      authorName: 'Đức Thịnh',
      message:
        'Chúc cộng đồng SSC ngày càng có thêm nhiều thành viên chăm chỉ, giúp nhau học tiến bộ mà vẫn giữ được không khí thân thiện.',
      emoji: '🍀',
      category: 'ssc',
      cardColor: 'vermilion',
      pinned: false,
      isOfficial: true,
    },
    {
      authorName: 'Quỳnh Như',
      message:
        'Năm nay mong mình bớt tự tạo áp lực quá mức, biết nghỉ đúng lúc và không bỏ dở mấy kế hoạch đã ghi ra đầu năm.',
      emoji: '🕊️',
      category: 'peace',
      cardColor: 'ivory',
      pinned: false,
      isOfficial: true,
    },
    {
      authorName: 'Gia Huy',
      message:
        'Ước năm mới đọc xong ít nhất 10 cuốn sách, tập thể dục đều ba buổi mỗi tuần và bớt cầm điện thoại trước khi ngủ.',
      emoji: '💪',
      category: 'dream',
      cardColor: 'jade',
      pinned: false,
      isOfficial: true,
    },
    {
      authorName: 'Phương Linh',
      message:
        'Chúc các bạn lớp 12 và các anh chị sắp tốt nghiệp năm nay vượt qua kỳ thi lớn nhẹ nhàng, chọn được hướng đi mình thích.',
      emoji: '🌟',
      category: 'effort',
      cardColor: 'gold',
      pinned: false,
      isOfficial: true,
    },
    {
      authorName: 'Trung Kiên',
      message:
        'Cảm ơn mấy bạn trong nhóm đã chỉ bài cho mình suốt học kỳ vừa rồi. Năm mới chúc mọi người gặp nhiều chuyện may mắn.',
      emoji: '🧧',
      category: 'memory',
      cardColor: 'vermilion',
      pinned: false,
      isOfficial: true,
    },
    {
      authorName: 'Ngọc Hân',
      message:
        'Đầu xuân chúc cả nhà SSC ăn Tết vui, nhận nhiều lì xì rồi ra giêng quay lại bàn học đầy năng lượng nhé.',
      emoji: '🌼',
      category: 'ssc',
      cardColor: 'blossom',
      pinned: false,
      isOfficial: true,
    },
    {
      authorName: 'Tuấn Anh',
      message:
        'Năm nay mình đặt mục tiêu học chắc lập trình và làm xong một dự án nhỏ cho riêng mình trước tháng 9.',
      emoji: '🔥',
      category: 'effort',
      cardColor: 'jade',
      pinned: false,
      isOfficial: true,
    },
    {
      authorName: 'Bảo Trân',
      message:
        'Mong năm mới mọi chuyện trong nhà đều êm ấm, đi học đi làm suôn sẻ và gặp được những người bạn tốt bụng.',
      emoji: '🎏',
      category: 'peace',
      cardColor: 'gold',
      pinned: false,
      isOfficial: true,
    },
    {
      authorName: 'Nhật Minh',
      message:
        'Hẹn cuối năm quay lại đọc tấm thẻ này xem mình đã sửa được tính hay trì hoãn chưa. Cố lên tôi ơi.',
      emoji: '🎋',
      category: 'dream',
      cardColor: 'ivory',
      pinned: false,
      isOfficial: true,
    },
    {
      authorName: 'Góc SSC giao thừa',
      message:
        'Chúc mừng năm mới toàn thể SSC. Dù mục tiêu của bạn năm nay lớn hay nhỏ, chỉ cần mỗi ngày làm một chút thì cuối năm nhìn lại cũng sẽ thấy đáng.',
      emoji: '🎆',
      category: 'ssc',
      cardColor: 'vermilion',
      pinned: false,
      isOfficial: true,
    },
  ];

  try {
    const existingSnap = await adminDb.collection('wishes').limit(300).get();
    const existingMessages = new Set(
      existingSnap.docs.map((d) => String(d.data()?.message || '').trim()),
    );
    const toInsert = starterWishes.filter((item) => !existingMessages.has(item.message.trim()));

    if (toInsert.length === 0) {
      return res.status(200).json({ ok: true, count: 0, message: 'Cả 20 lời chúc mở màn đã có sẵn trên Cây Nêu.' });
    }

    const batch = adminDb.batch();
    const now = FieldValue.serverTimestamp();
    for (const item of toInsert) {
      const ref = adminDb.collection('wishes').doc();
      batch.set(ref, {
        ownerId: req.user.uid,
        authorName: item.authorName,
        authorAvatar: '',
        message: item.message,
        emoji: item.emoji,
        category: item.category,
        cardColor: item.cardColor,
        status: 'visible',
        pinned: item.pinned,
        isOfficial: item.isOfficial,
        blessingsCount: 0,
        createdAt: now,
        updatedAt: now,
      });
    }
    await batch.commit();
    return res.status(201).json({ ok: true, count: toInsert.length });
  } catch (err) {
    console.error('Seed wishes error:', err);
    return res.status(500).json({ error: 'Không thể khởi tạo lời chúc mở màn.' });
  }
});

// ---------------------------------------------------------------------------
// 6. Serve Static Vite Bundle & SPA Fallback
// ---------------------------------------------------------------------------
const distDir = path.join(__dirname, 'dist');
app.use(
  '/assets',
  express.static(path.join(distDir, 'assets'), {
    maxAge: '1y',
    immutable: true,
  }),
);
app.use(
  express.static(distDir, {
    maxAge: '5m',
    setHeaders(res, filePath) {
      if (filePath.endsWith('index.html')) {
        res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
      }
    },
  }),
);

app.get('/{*splat}', (_req, res) => {
  const indexFile = path.join(distDir, 'index.html');
  if (fs.existsSync(indexFile)) {
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    return res.sendFile(indexFile);
  }
  return res.status(503).send('Ứng dụng đang được khởi tạo...');
});

const port = Number(process.env.PORT || 8080);
const host = process.env.K_SERVICE ? '0.0.0.0' : '127.0.0.1';

app.listen(port, host, () => {
  console.log(`Cây Nêu Ước Nguyện SSC listening at http://localhost:${port}`);
});
