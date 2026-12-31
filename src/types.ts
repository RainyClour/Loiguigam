export type SceneMode = 'cay-neu' | 'den-long' | 'trien-lam';

export type WishCategory = 'effort' | 'peace' | 'ssc' | 'memory' | 'dream';

export type CardColor = 'vermilion' | 'gold' | 'jade' | 'blossom' | 'ivory';

export type WishStatus = 'visible' | 'hidden';

export type FireworksIntensity = 'calm' | 'festive' | 'grand';

export interface UserProfile {
  uid: string;
  displayName: string;
  nickname?: string;
  email?: string;
  photoURL?: string;
  role: 'member' | 'admin';
  createdAt?: unknown;
  lastLoginAt?: unknown;
}

export interface Wish {
  id: string;
  ownerId: string;
  authorName: string;
  authorAvatar?: string;
  message: string;
  emoji: string;
  category: WishCategory;
  cardColor: CardColor;
  status: WishStatus;
  pinned: boolean;
  isOfficial: boolean;
  blessingsCount: number;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface StageState {
  mode: 'normal' | 'finale';
  finaleTitle: string;
  finaleSubtitle: string;
  fireworksIntensity: FireworksIntensity;
  finaleStartedAt: number;
  triggeredByName?: string;
}

export interface SecurityStatus {
  transport: string;
  edgeProtection: string;
  browserDefense: string;
  authentication: string;
  dataZeroTrust: string;
}

export const BOOTSTRAP_ADMIN_EMAIL = 'seltstudycommunity@gmail.com';

export const WISH_CATEGORIES: Record<
  WishCategory,
  { label: string; shortLabel: string; emoji: string; accent: string }
> = {
  effort: {
    label: 'Nỗ lực & Học tập',
    shortLabel: 'Nỗ lực',
    emoji: '📚',
    accent: '#56b593',
  },
  peace: {
    label: 'Bình an & Thịnh vượng',
    shortLabel: 'Bình an',
    emoji: '🏮',
    accent: '#e0a94f',
  },
  ssc: {
    label: 'Đồng hành cùng SSC',
    shortLabel: 'Gửi SSC',
    emoji: '🎋',
    accent: '#d9534f',
  },
  memory: {
    label: 'Kí ức & Biết ơn',
    shortLabel: 'Kí ức',
    emoji: '🌸',
    accent: '#e492a6',
  },
  dream: {
    label: 'Ước mơ năm mới',
    shortLabel: 'Ước mơ',
    emoji: '✨',
    accent: '#d9b57e',
  },
};

export const CARD_PALETTES: Record<
  CardColor,
  {
    name: string;
    bg: string;
    bgEnd: string;
    border: string;
    text: string;
    subtext: string;
    glow: string;
  }
> = {
  vermilion: {
    name: 'Son Đỏ',
    bg: '#9e2622',
    bgEnd: '#6e1614',
    border: '#e5b869',
    text: '#fff7e8',
    subtext: '#f2d39c',
    glow: 'rgba(229, 98, 72, 0.55)',
  },
  gold: {
    name: 'Hoàng Kim',
    bg: '#c78c28',
    bgEnd: '#8b5b10',
    border: '#ffe5a3',
    text: '#1f1305',
    subtext: '#4a2e08',
    glow: 'rgba(244, 193, 93, 0.58)',
  },
  jade: {
    name: 'Ngọc Bích',
    bg: '#1f5e4e',
    bgEnd: '#123a30',
    border: '#b8d8be',
    text: '#f2faf5',
    subtext: '#b6dfca',
    glow: 'rgba(84, 184, 148, 0.5)',
  },
  blossom: {
    name: 'Hoa Đào',
    bg: '#a8475c',
    bgEnd: '#73293b',
    border: '#f7cad4',
    text: '#fff5f7',
    subtext: '#f8ced8',
    glow: 'rgba(232, 128, 152, 0.52)',
  },
  ivory: {
    name: 'Giấy Dó',
    bg: '#f2e6cf',
    bgEnd: '#dcc9a6',
    border: '#b2843b',
    text: '#2c1e12',
    subtext: '#6e5134',
    glow: 'rgba(245, 224, 182, 0.48)',
  },
};

export const CEREMONIAL_EMOJIS = [
  '🎋', '🏮', '🌸', '🌼', '🎆', '✨',
  '📚', '🎯', '💪', '🔥', '🌟', '🍀',
  '❤️', '🕊️', '🧧', '🎏', '🌙', '🎓',
];

export const SSC_SPRING_FORTUNES = [
  {
    code: 'QUẺ ĐẠI CÁT · I',
    title: 'Kiên Trì Như Tre Trúc',
    verse: 'Tre bốn năm nuôi rễ âm thầm, một mùa xuân vươn cao chạm mây.',
    meaning:
      'Mọi buổi tự học tưởng chừng nhỏ bé hôm nay đang âm thầm tạo nên bước nhảy vọt lớn nhất của bạn trong năm mới. Đừng bỏ cuộc ngay trước ngày nở hoa!',
  },
  {
    code: 'QUẺ AN KHANG · II',
    title: 'Đèn Sáng Đêm Giao Thừa',
    verse: 'Một ngọn đèn có thể xua tan bóng tối, nhiều ngọn đèn thắp sáng cả mùa xuân.',
    meaning:
      'Khi mệt mỏi, hãy nhớ bạn luôn có cộng đồng SSC đồng hành. Chia sẻ mục tiêu của mình hôm nay, năng lượng tích cực sẽ quay lại gấp đôi.',
  },
  {
    code: 'QUẺ KHAI XUÂN · III',
    title: 'Gió Xuân Đẩy Cánh Diều',
    verse: 'Tâm tĩnh như mặt hồ, chí bền như đá núi, đường xa ắt tới đích.',
    meaning:
      'Đây là thời điểm vàng để bạn bắt đầu một thói quen mới: mỗi ngày chỉ cần tiến bộ hơn 1% so với hôm qua, cuối năm bạn sẽ bất ngờ với chính mình.',
  },
  {
    code: 'QUẺ THỊNH VƯỢNG · IV',
    title: 'Hoa Mai Nở Đúng Hẹn',
    verse: 'Mùa đông lạnh giá nhất là để nhụy hoa ủ hương thơm nồng nàn nhất.',
    meaning:
      'Những áp lực thi cử hay dự án khó khăn hiện tại chính là bàn đạp giúp bạn bản lĩnh hơn. Bình tĩnh bước từng bước chắc chắn nhé!',
  },
  {
    code: 'QUẺ ĐỒNG HÀNH · V',
    title: 'Bình An & Sum Vầy',
    verse: 'Cây nêu đón nắng đầu năm, chữ tâm sáng mãi trăm đường hanh thông.',
    meaning:
      'Ngoài những mục tiêu rực rỡ, hãy nhớ ngủ đủ giấc, chăm sóc sức khỏe và dành những lời ấm áp cho gia đình, bạn bè bên cạnh mình.',
  },
  {
    code: 'QUẺ BỨT PHÁ · VI',
    title: 'Ngôi Sao Dẫn Lối',
    verse: 'Ước nguyện viết xuống giấy là lời hứa, hành động mỗi ngày là phép màu.',
    meaning:
      'Điều ước lớn nhất của bạn năm nay hoàn toàn khả thi nếu bạn chia nhỏ nó thành từng cột mốc tuần. Hãy treo nó lên Cây Nêu SSC ngay bây giờ!',
  },
];

export const DEFAULT_STAGE_STATE: StageState = {
  mode: 'normal',
  finaleTitle: 'Vạn Ước Nguyện Tỏa Sáng — Đồng Hành Cùng SSC',
  finaleSubtitle:
    'Mỗi thẻ ước nguyện là một lời hứa với chính mình. Chúc đại gia đình SSC một năm mới bình an, bền bỉ và bứt phá rực rỡ!',
  fireworksIntensity: 'festive',
  finaleStartedAt: 0,
};
