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
    code: 'Quẻ số 1',
    title: 'Chậm mà chắc',
    verse: 'Tre mấy năm đầu nuôi rễ dưới đất, tới mùa mới vươn đốt lên cao.',
    meaning:
      'Những tối ngồi bàn học thấy chẳng nhích thêm bao nhiêu lại là lúc bạn quen dần với nhịp tự học. Cứ giữ đều mỗi ngày một ít là đủ.',
  },
  {
    code: 'Quẻ số 2',
    title: 'Có người học cùng',
    verse: 'Học một mình dễ nản, có thêm vài người bạn ngồi chung là đỡ chán hẳn.',
    meaning:
      'Hôm nào đuối quá thì cứ vào SSC trò chuyện với mọi người một lát. Nghe người khác kể chuyện bài vở cũng thấy nhẹ đầu hơn.',
  },
  {
    code: 'Quẻ số 3',
    title: 'Bắt đầu từ việc nhỏ',
    verse: 'Gió lên từ từ diều mới bay cao, kéo vội quá dễ đứt dây.',
    meaning:
      'Đừng ôm quá nhiều mục tiêu ngay đầu năm. Chọn một việc dễ làm nhất, ví dụ ngồi học 30 phút mỗi tối, rồi duy trì đều đặn.',
  },
  {
    code: 'Quẻ số 4',
    title: 'Đi qua mùa thi',
    verse: 'Trời có lạnh mấy rồi cũng tới ngày hoa mai nở.',
    meaning:
      'Mấy bài kiểm tra hay đồ án khó lúc này làm bạn căng thẳng, nhưng chia ra làm xong từng phần một sẽ thấy mọi thứ dễ thở hơn nhiều.',
  },
  {
    code: 'Quẻ số 5',
    title: 'Nhớ giữ sức khỏe',
    verse: 'Đầu năm chúc nhà bình an, thân mình khỏe thì học mới vào.',
    meaning:
      'Mục tiêu điểm số quan trọng thật, nhưng nhớ ngủ sớm hơn một chút, ăn uống tử tế và dành thời gian cho gia đình nữa nhé.',
  },
  {
    code: 'Quẻ số 6',
    title: 'Viết ra để nhớ',
    verse: 'Điều gì ghi rõ xuống giấy thì dễ giữ lời với bản thân hơn.',
    meaning:
      'Thử chia điều ước lớn của năm nay thành vài việc làm được ngay tuần tới, rồi treo lên Cây Nêu SSC để cuối năm quay lại xem.',
  },
];

export const DEFAULT_STAGE_STATE: StageState = {
  mode: 'normal',
  finaleTitle: 'Đêm giao thừa cùng SSC',
  finaleSubtitle:
    'Cảm ơn mọi người đã để lại lời chúc trên Cây Nêu năm nay. Chúc cả nhà SSC một năm mới bình an, khỏe mạnh và làm được những điều mình mong.',
  fireworksIntensity: 'festive',
  finaleStartedAt: 0,
};
