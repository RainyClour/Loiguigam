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

export const ADMIN_EMAILS = [
  'seltstudycommunity@gmail.com',
  'rainmy2000@gmail.com',
] as const;

export function isAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  return (ADMIN_EMAILS as readonly string[]).includes(email.trim().toLowerCase());
}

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
  {
    code: 'Quẻ số 7',
    title: 'Cất điện thoại sang bên',
    verse: 'Bớt một tiếng lướt mạng, thêm một buổi tối xong sớm đi ngủ.',
    meaning:
      'Thử để điện thoại ở góc phòng trong 45 phút học đầu tiên. Làm xong việc rồi cầm lại sẽ thấy thoải mái hơn nhiều.',
  },
  {
    code: 'Quẻ số 8',
    title: 'Chưa hiểu thì cứ hỏi',
    verse: 'Hỏi một câu mất vài phút, giữ thắc mắc trong đầu có khi mất cả tuần.',
    meaning:
      'Gặp bài khó hay chỗ nào mơ hồ cứ nhắn lên nhóm hỏi mọi người. Ai cũng từng có lúc vướng ngay mấy câu tưởng đơn giản.',
  },
  {
    code: 'Quẻ số 9',
    title: 'Xem lại vở cũ',
    verse: 'Ôn lại chuyện cũ mới thấy mình đã hiểu hơn hồi mới học.',
    meaning:
      'Trước khi mở chương mới, dành 10 phút lật lại ghi chú tuần trước. Nhớ chắc phần cũ giúp học phần sau nhẹ đi hẳn.',
  },
  {
    code: 'Quẻ số 10',
    title: 'Hôm nay mệt thì nghỉ',
    verse: 'Dây đàn căng quá dễ đứt, chùng xuống một nhịp rồi đánh tiếp.',
    meaning:
      'Nếu tối nay đầu óc không vào chữ nào nữa thì cứ gấp sách đi ngủ sớm. Nghỉ tử tế một hôm còn hơn ngồi nhìn vở tới khuya.',
  },
  {
    code: 'Quẻ số 11',
    title: 'Đi theo nhịp của mình',
    verse: 'Đường ai nấy bước, chạy nhanh hơn người khác chưa chắc đã tới sớm.',
    meaning:
      'Thấy bạn bè khoe thành tích thì mừng cho họ, nhưng đừng tự làm mình rối lên. So mình hôm nay với tuần trước là đủ rồi.',
  },
  {
    code: 'Quẻ số 12',
    title: 'Dọn gọn bàn học',
    verse: 'Mặt bàn thoáng thì ngồi vào học cũng đỡ ngại hơn.',
    meaning:
      'Bỏ mấy tờ giấy nháp cũ, xếp lại sách vở và đặt một ly nước bên cạnh. Chỉ mất năm phút nhưng tâm trạng khác hẳn.',
  },
  {
    code: 'Quẻ số 13',
    title: 'Nhớ uống đủ nước',
    verse: 'Chăm chuyện lớn nhớ để ý cả chuyện nhỏ sát bên.',
    meaning:
      'Ngồi học tập trung rất hay quên uống nước rồi tới tối bị đau đầu. Để sẵn bình nước trên bàn cho tiện với tay nhé.',
  },
  {
    code: 'Quẻ số 14',
    title: 'Thử điều từng ngại',
    verse: 'Chuyện chưa thử bao giờ thường nhìn khó hơn lúc bắt tay vào làm.',
    meaning:
      'Năm nay chọn một môn hoặc kỹ năng bạn từng chần chừ rồi thử học trong hai tuần xem sao. Biết đâu lại hợp bất ngờ.',
  },
  {
    code: 'Quẻ số 15',
    title: 'Ăn cơm cùng gia đình',
    verse: 'Đi xa hay bận mấy, về nhà có bữa cơm nóng vẫn là nhất.',
    meaning:
      'Dịp đầu năm dành thêm chút thời gian ngồi nói chuyện với ba mẹ hoặc người thân. Mấy câu chuyện vụn vặt đó sau này nhớ lắm.',
  },
  {
    code: 'Quẻ số 16',
    title: 'Sai lúc luyện là may',
    verse: 'Vấp ở nhà sửa được ngay, ra ngoài đỡ bỡ ngỡ.',
    meaning:
      'Làm đề sai nhiều câu đừng vội buồn. Phát hiện ra lỗ hổng ngay bây giờ nghĩa là vào phòng thi bạn tránh được mấy lỗi đó rồi.',
  },
  {
    code: 'Quẻ số 17',
    title: 'Giữ lời hứa nhỏ',
    verse: 'Hứa hai trang đọc đúng hai trang, lâu dần thành thói quen tốt.',
    meaning:
      'Đặt mục tiêu vừa sức để tối nào cũng hoàn thành được. Cảm giác gạch xong việc mình ghi ra giúp bạn tự tin hơn hẳn.',
  },
  {
    code: 'Quẻ số 18',
    title: 'Sớm hơn mười lăm phút',
    verse: 'Sáng đỡ vội một chút, cả ngày chạy việc cũng êm hơn.',
    meaning:
      'Thử đặt báo thức sớm hơn 15 phút để ăn sáng đàng hoàng thay vì vơ vội đồ chạy ra cửa. Khởi đầu bình tĩnh giúp bạn đỡ mệt.',
  },
  {
    code: 'Quẻ số 19',
    title: 'Ghi lại chuyện vui',
    verse: 'Chuyện buồn dễ nhớ, chuyện vui không ghi lại hay bị quên mất.',
    meaning:
      'Cuối mỗi tuần thử note lại một điều làm bạn thấy ổn, dù chỉ là giải xong bài toán khó hay uống được ly trà sữa ngon.',
  },
  {
    code: 'Quẻ số 20',
    title: 'Hỏi thăm bạn cũ',
    verse: 'Đầu năm nhắn vài câu chúc Tết, chuyện cũ tự nhiên nối lại.',
    meaning:
      'Nếu đang nhớ tới một người bạn lâu rồi chưa nói chuyện, cứ chủ động gửi một tin nhắn chúc năm mới. Có khi họ cũng đang chờ.',
  },
  {
    code: 'Quẻ số 21',
    title: 'Biết từ chối bớt',
    verse: 'Một ngày chỉ có hai mươi bốn tiếng, ôm hết dễ hụt hơi.',
    meaning:
      'Không cần nhận lời mọi cuộc hẹn hay mọi việc lặt vặt. Giữ lại thời gian cho những việc thật sự cần thiết với bạn năm nay.',
  },
  {
    code: 'Quẻ số 22',
    title: 'Đứng dậy đi một vòng',
    verse: 'Bí quá cứ rời bàn mười phút, quay lại có khi thấy cách giải.',
    meaning:
      'Càng nhìn chằm chằm vào một câu khó càng dễ rối. Đi bộ quanh phòng, hít thở sâu hoặc rửa mặt rồi quay lại làm tiếp nhé.',
  },
  {
    code: 'Quẻ số 23',
    title: 'Học đều đỡ chạy đêm',
    verse: 'Gom củi từ sớm thì tới mùa lạnh khỏi vội đi tìm.',
    meaning:
      'Mỗi ngày làm trước một phần bài tập giúp bạn tránh cảnh thức trắng đêm sát hạn nộp. Ngủ đủ giấc hôm sau làm bài cũng sáng suốt hơn.',
  },
  {
    code: 'Quẻ số 24',
    title: 'Tự thưởng sau khi xong',
    verse: 'Làm xong việc khó thì nhớ cho mình một niềm vui nhỏ.',
    meaning:
      'Hoàn thành xong đợt thi hay dự án lớn, cứ đi ăn món mình thích hoặc xem trọn bộ phim đã để dành từ lâu nhé.',
  },
  {
    code: 'Quẻ số 25',
    title: 'Xong từng việc một',
    verse: 'Mở năm tab cùng lúc chỉ làm máy chậm và đầu mình cũng chậm theo.',
    meaning:
      'Chọn đúng một đầu việc quan trọng nhất tối nay, đóng bớt các cửa sổ không liên quan rồi làm gọn nó trước khi chuyển sang việc khác.',
  },
  {
    code: 'Quẻ số 26',
    title: 'Mưa dầm thấm lâu',
    verse: 'Ngoại ngữ không giỏi sau một đêm, nhưng nghe đọc mỗi ngày sẽ tự quen tai.',
    meaning:
      'Nếu năm nay bạn học thêm tiếng Anh, tiếng Nhật hay ngôn ngữ nào khác, chỉ cần 15 phút nghe và đọc mỗi ngày là cuối năm khác hẳn.',
  },
  {
    code: 'Quẻ số 27',
    title: 'Nhớ vươn vai giãn cổ',
    verse: 'Ngồi lâu mỏi lưng, cứ một tiếng nhớ đứng dậy cử động vài phút.',
    meaning:
      'Học hăng say là tốt nhưng đừng ngồi cong lưng suốt ba tiếng liền. Giãn vai, nhìn ra xa cho mắt nghỉ rồi quay lại học tiếp.',
  },
  {
    code: 'Quẻ số 28',
    title: 'Nộp bài trước một ngày',
    verse: 'Xong trước hạn một hôm, tối đó ngủ ngon không lo mạng lag.',
    meaning:
      'Thử đặt hạn chót của riêng bạn sớm hơn hạn thật một ngày. Bạn sẽ có đủ thời gian đọc lại lỗi chính tả và sửa mấy chỗ thiếu sót.',
  },
  {
    code: 'Quẻ số 29',
    title: 'Chia sẻ điều mình biết',
    verse: 'Giải thích lại cho bạn khác là cách kiểm tra xem mình đã hiểu thật chưa.',
    meaning:
      'Có bộ tài liệu gọn hay mẹo làm bài hay thì cứ chia sẻ lên SSC. Khi chỉ lại cho người khác, kiến thức đó nằm gọn trong đầu bạn luôn.',
  },
  {
    code: 'Quẻ số 30',
    title: 'Làm xong trước, sửa sau',
    verse: 'Bản nháp xấu vẫn hơn trang giấy trắng tinh.',
    meaning:
      'Đừng đợi nghĩ ra câu mở đầu thật hay mới bắt đầu viết bài hay làm slide. Cứ viết đại ý ra hết trước rồi chỉnh sửa dần sau.',
  },
  {
    code: 'Quẻ số 31',
    title: 'Năm trang trước khi ngủ',
    verse: 'Đọc vài trang sách giấy giúp mắt dịu lại và dễ ngủ hơn màn hình sáng.',
    meaning:
      'Thử đặt cuốn sách bạn mua lâu rồi ngay đầu giường. Mỗi tối đọc 5 trang thôi, hết năm cũng xong được mấy cuốn sách hay.',
  },
  {
    code: 'Quẻ số 32',
    title: 'Để chuyện cũ ở lại',
    verse: 'Năm mới sang rồi, mấy lần tiếc nuối năm ngoái cứ cất gọn lại.',
    meaning:
      'Điều gì lỡ rồi không sửa lại được thì rút kinh nghiệm xong là thôi. Dành chỗ trong đầu cho mấy dự định sắp tới của bạn.',
  },
  {
    code: 'Quẻ số 33',
    title: 'Công sức không đi đâu mất',
    verse: 'Giờ học nghiêm túc nào cũng để lại dấu vết, chỉ là chưa lộ ra ngay.',
    meaning:
      'Đôi lúc điểm số một bài kiểm tra chưa phản ánh hết công bạn bỏ ra, nhưng nền tảng bạn tích lũy sẽ giúp bạn rất nhiều ở chặng sau.',
  },
  {
    code: 'Quẻ số 34',
    title: 'Giữ tâm lý vững vàng',
    verse: 'Vào phòng thi bình tĩnh đọc kỹ đề là đã chắc thêm mấy phần điểm.',
    meaning:
      'Trước ngày thi đừng nhồi nhét thêm kiến thức mới vào phút chót. Ngủ đủ, kiểm tra bút thước và tin vào phần mình đã ôn.',
  },
  {
    code: 'Quẻ số 35',
    title: 'Chủ động kết thêm bạn',
    verse: 'Thêm một người bạn hợp cạ là thêm động lực mở phòng học mỗi tối.',
    meaning:
      'Ở SSC có rất nhiều bạn đang ôn chung mục tiêu với bạn. Thử mở lời bắt chuyện hoặc rủ nhau đặt lịch học chung tuần này xem sao.',
  },
  {
    code: 'Quẻ số 36',
    title: 'Hẹn cuối năm nhìn lại',
    verse: 'Hôm nay treo một tấm thẻ lên cây, cuối năm mở ra mỉm cười đọc lại.',
    meaning:
      'Đừng ngại viết xuống mong muốn thật lòng nhất của bạn lúc này. Dù cuối năm đạt được bao nhiêu phần, bạn vẫn sẽ quý công sức mình đã bỏ ra.',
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
