import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { animate } from 'animejs';
import {
  X,
  Dices,
  RefreshCw,
  Download,
  Coins,
  Sparkles,
  ScrollText,
  Lamp,
  Fish,
  Flame,
  Send,
  Gift,
  Drum,
  PartyPopper,
} from 'lucide-react';
import { soundscape } from '../audio';

export type TetActivityModalMode =
  | 'xoc-dia'
  | 'cau-doi'
  | 'lantern'
  | 'koi'
  | 'fireworks'
  | 'bau-cua'
  | 'drum'
  | 'lixi'
  | null;

interface TetActivitiesModalProps {
  mode: TetActivityModalMode;
  locationName?: string;
  onClose: () => void;
  onNotify: (msg: string) => void;
  onRelease3DLantern?: () => void;
  onFeed3DKoi?: () => void;
  onLaunch3DFireworks?: (count: number) => void;
}

type XocDiaBet = 'chan' | 'le' | 'tu-do' | 'tu-trang';

interface CoupletTheme {
  id: string;
  label: string;
  pairs: {
    hoanhPhi: string;
    vePhai: string;
    veTrai: string;
    yNghia: string;
  }[];
}

const COUPLET_THEMES: CoupletTheme[] = [
  {
    id: 'hoc-tap',
    label: 'Học Tập Đỗ Đạt',
    pairs: [
      {
        hoanhPhi: 'Khai Bút Thành Danh',
        vePhai: 'Đèn sách bền gan hoa nở rộ',
        veTrai: 'Xuân sang vững bước bảng vàng tên',
        yNghia: 'Chúc một năm học tập tập trung, thi cử suôn sẻ và đạt đúng mục tiêu bạn đặt ra.',
      },
      {
        hoanhPhi: 'Học Hải Vô Biên',
        vePhai: 'Mỗi ngày góp chữ xây nền vững',
        veTrai: 'Trọn tiết xuân lành mở lối xa',
        yNghia: 'Tích lũy từng chút mỗi ngày sẽ đưa bạn đi rất xa trong năm mới.',
      },
    ],
  },
  {
    id: 'binh-an',
    label: 'Bình An Gia Đạo',
    pairs: [
      {
        hoanhPhi: 'Gia Đạo Bình An',
        vePhai: 'Tân niên nạp phúc nhà êm ấm',
        veTrai: 'Xuân nhật nghênh tường khách ghé vui',
        yNghia: 'Chúc gia đình luôn khỏe mạnh, bữa cơm đủ đầy và lúc nào cũng rộn tiếng cười.',
      },
      {
        hoanhPhi: 'Phúc Mãn Đường',
        vePhai: 'Mai nở trước hiên chào nắng sớm',
        veTrai: 'Bình an ở lại suốt bốn mùa',
        yNghia: 'Mong những điều dịu dàng và bình yên sẽ đồng hành cùng cả nhà suốt năm.',
      },
    ],
  },
  {
    id: 'su-nghiep',
    label: 'Sự Nghiệp Vững Vàng',
    pairs: [
      {
        hoanhPhi: 'Mã Đáo Thành Công',
        vePhai: 'Vững tay chèo lái qua sông rộng',
        veTrai: 'Sáng dạ mở đường đón lộc xuân',
        yNghia: 'Chúc công việc hanh thông, gặp đúng cộng sự và gặt hái thành quả xứng đáng.',
      },
      {
        hoanhPhi: 'Vạn Sự Hanh Thông',
        vePhai: 'Khởi đầu thuận gió buồm căng sóng',
        veTrai: 'Gặt hái cuối năm trái ngọt đầy',
        yNghia: 'Những dự định ấp ủ từ lâu sẽ có cơ hội bứt phá trong năm mới này.',
      },
    ],
  },
  {
    id: 'tinh-duyen',
    label: 'Tình Duyên Rạng Rỡ',
    pairs: [
      {
        hoanhPhi: 'Duyên Lành Gặp Gỡ',
        vePhai: 'Đào thắm khoe hương chờ tri kỷ',
        veTrai: 'Xuân nồng đưa lối gặp người thương',
        yNghia: 'Chúc bạn sớm gặp người hiểu mình, hoặc giữ mãi sự ấm áp bên người đang đi cùng.',
      },
      {
        hoanhPhi: 'Tâm Ý Tương Thông',
        vePhai: 'Một ánh mắt trao hoa chớm nở',
        veTrai: 'Bốn mùa chung bước nắng thêm hiền',
        yNghia: 'Mong chuyện tình cảm luôn chân thành, nhẹ nhàng và bình yên.',
      },
    ],
  },
  {
    id: 'ssc',
    label: 'SSC Đồng Hành',
    pairs: [
      {
        hoanhPhi: 'Đồng Hành Phát Triển',
        vePhai: 'Tự học bền bỉ thêm sắc nắng',
        veTrai: 'Chung sức vươn cao rạng nét xuân',
        yNghia: 'Dành tặng cộng đồng SSC: giữ lửa tự học và cùng nhau tiến bộ mỗi ngày.',
      },
      {
        hoanhPhi: 'Tri Thức Nối Dài',
        vePhai: 'Một lời chúc gửi gieo mầm sáng',
        veTrai: 'Trăm bạn đồng tâm dựng ước mơ',
        yNghia: 'Mỗi lời động viên nhỏ đều có thể tiếp thêm sức mạnh cho cả tập thể.',
      },
    ],
  },
];

const LANTERN_COLORS = [
  { id: 'pink', label: 'Sen Hồng', hex: '#ff8fb8', core: '#ffe8a8' },
  { id: 'gold', label: 'Vàng Kim', hex: '#ffd166', core: '#fff9d6' },
  { id: 'crimson', label: 'Đỏ Son', hex: '#eb4b42', core: '#ffe099' },
  { id: 'jade', label: 'Ngọc Bích', hex: '#5eead4', core: '#e6fffb' },
] as const;

const KOI_BLESSINGS = [
  'Bình An +1',
  'Học Giỏi +1',
  'May Mắn +1',
  'Đỗ Đạt +1',
  'Tài Lộc +1',
  'Vui Vẻ +1',
];

const FIREWORK_PRESETS = [
  {
    id: 'cuc-vang',
    label: 'Hoa Cúc Vàng',
    desc: '3 phát pháo hoa vàng kim rực rỡ trên nền trời sao.',
    bursts: 3,
    accent: '#ffd466',
  },
  {
    id: 'dao-hong',
    label: 'Đào Hồng Anime',
    desc: '5 phát pháo hồng phấn & ánh tím lấp lánh trên sông.',
    bursts: 5,
    accent: '#ff8eb8',
  },
  {
    id: 'dai-tiec',
    label: 'Đại Tiệc Liên Hoàn',
    desc: '8 phát pháo liên hoàn thắp sáng trọn cả thung lũng phố cổ!',
    bursts: 8,
    accent: '#ff6b57',
  },
] as const;

const BAU_CUA_FACES = [
  { id: 'bau', label: 'Bầu', emoji: '🍐' },
  { id: 'cua', label: 'Cua', emoji: '🦀' },
  { id: 'tom', label: 'Tôm', emoji: '🦐' },
  { id: 'ca', label: 'Cá', emoji: '🐟' },
  { id: 'ga', label: 'Gà', emoji: '🐓' },
  { id: 'nai', label: 'Nai', emoji: '🦌' },
] as const;

type BauCuaId = (typeof BAU_CUA_FACES)[number]['id'];

const TET_RIDDLES = [
  {
    q: 'Theo truyền thuyết Việt Nam, bánh Chưng hình vuông tượng trưng cho điều gì?',
    options: ['Trời cao', 'Đất đai trù phú', 'Biển cả'],
    answer: 1,
    wish: 'Chúc bạn năm mới vững vàng như đất, mọi nền tảng học tập đều chắc chắn!',
  },
  {
    q: 'Loài hoa nào là biểu tượng đặc trưng của Tết Nguyên Đán ở miền Nam?',
    options: ['Hoa Mai vàng', 'Hoa Hướng Dương', 'Hoa Tuy Lip'],
    answer: 0,
    wish: 'Chúc bạn một năm rực rỡ sắc vàng may mắn và đầy ắp niềm vui!',
  },
  {
    q: 'Theo phong tục xưa, Cây Nêu thường được dựng vào ngày nào trong tháng Chạp?',
    options: ['Ngày 15 tháng Chạp', 'Ngày 23 tháng Chạp (Ông Công Ông Táo)', 'Ngày mùng 3 Tết'],
    answer: 1,
    wish: 'Chúc năm mới bình an, mọi điều tốt lành luôn ghé thăm nhà bạn!',
  },
  {
    q: 'Cụm từ "Mồng 1 Tết cha, mồng 2 Tết mẹ, mồng 3..." tiếp theo là gì?',
    options: ['Tết bạn', 'Tết thầy', 'Tết hàng xóm'],
    answer: 1,
    wish: 'Chúc bạn gặp thật nhiều thầy cô, người dẫn đường và bạn đồng hành tuyệt vời!',
  },
  {
    q: 'Mâm ngũ quả miền Nam thường đọc trại 5 loại trái cây thành câu chúc nào?',
    options: ['Cầu Sung Vừa Đủ Xài', 'An Khang Thịnh Vượng', 'Vạn Sự Như Ý'],
    answer: 0,
    wish: 'Chúc năm mới đủ đầy, khỏe mạnh và lúc nào cũng thấy nhẹ lòng!',
  },
  {
    q: 'Phong tục "Khai bút đầu xuân" thường mang ý nghĩa cầu chúc điều gì?',
    options: ['Chuyến du lịch xa', 'Học hành sáng dạ, thi cử hanh thông', 'Mùa mưa thuận lợi'],
    answer: 1,
    wish: 'Chúc từng trang vở, từng dự án năm nay của bạn đều nở hoa rực rỡ!',
  },
];

const STORAGE_COINS_KEY = 'ssc_tet_lixi_xu_v1';

function loadInitialCoins(): number {
  try {
    const raw = window.localStorage.getItem(STORAGE_COINS_KEY);
    if (raw) {
      const parsed = Number(raw);
      if (Number.isFinite(parsed) && parsed >= 0) return Math.round(parsed);
    }
  } catch {
    // ignore storage errors
  }
  return 1000;
}

/** Synthesize crisp festive Vietnamese Trống Hội drum & cymbal sounds via Web Audio */
function playFestivalPercussion(kind: 'drum' | 'cymbal') {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    if (kind === 'drum') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(165, now);
      osc.frequency.exponentialRampToValueAtTime(52, now + 0.24);
      gain.gain.setValueAtTime(0.45, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.3);
    } else {
      const bufferSize = Math.floor(ctx.sampleRate * 0.22);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i += 1) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.28));
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.value = 3400;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.28, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noise.start(now);
    }

    window.setTimeout(() => {
      ctx.close().catch(() => {});
    }, 450);
  } catch {
    // ignore Web Audio block
  }
}

export const TetActivitiesModal: React.FC<TetActivitiesModalProps> = ({
  mode,
  locationName,
  onClose,
  onNotify,
  onRelease3DLantern,
  onFeed3DKoi,
  onLaunch3DFireworks,
}) => {
  // ---- Shared Virtual Xu Lì Xì wallet ----
  const [coins, setCoins] = useState<number>(loadInitialCoins);

  // ---- Xóc Đĩa state ----
  const [betAmount, setBetAmount] = useState<number>(100);
  const [betChoice, setBetChoice] = useState<XocDiaBet>('chan');
  const [discs, setDiscs] = useState<boolean[]>([true, false, true, false]);
  const [shaking, setShaking] = useState(false);
  const [bowlOpen, setBowlOpen] = useState(true);
  const [resultText, setResultText] = useState<string>(
    'Chọn Chẵn, Lẻ hoặc Tứ Quý rồi bấm Xóc Bát để thử vận xuân!',
  );
  const [resultStatus, setResultStatus] = useState<'idle' | 'win' | 'lose'>('idle');
  const [streak, setStreak] = useState(0);

  const bowlRef = useRef<HTMLDivElement | null>(null);
  const plateRef = useRef<HTMLDivElement | null>(null);

  // ---- Bầu Cua state ----
  const [bcPick, setBcPick] = useState<BauCuaId>('bau');
  const [bcBet, setBcBet] = useState<number>(100);
  const [bcDice, setBcDice] = useState<BauCuaId[]>(['bau', 'cua', 'tom']);
  const [bcRolling, setBcRolling] = useState(false);
  const [bcStatus, setBcStatus] = useState<'idle' | 'win' | 'lose'>('idle');
  const [bcMsg, setBcMsg] = useState<string>(
    'Chọn 1 linh vật Bầu · Cua · Tôm · Cá · Gà · Nai rồi bấm Lắc Bầu Cua!',
  );
  const bcDiceRowRef = useRef<HTMLDivElement | null>(null);

  // ---- Trống Hội & Múa Lân state ----
  const [drumHits, setDrumHits] = useState(0);
  const [drumCheer, setDrumCheer] = useState('Chạm Trống Hội hoặc Chũm Chọe để chú Lân nhảy múa!');
  const lionDanceRef = useRef<HTMLDivElement | null>(null);

  // ---- Hái Lộc Lì Xì & Đố Vui state ----
  const [riddleIdx, setRiddleIdx] = useState<number>(() => Math.floor(Math.random() * TET_RIDDLES.length));
  const [pickedEnvelope, setPickedEnvelope] = useState<number | null>(null);
  const [riddleOutcome, setRiddleOutcome] = useState<{
    correct: boolean;
    reward: number;
    wish: string;
  } | null>(null);

  // ---- Câu Đối state ----
  const [themeId, setThemeId] = useState<string>(COUPLET_THEMES[0].id);
  const [pairIdx, setPairIdx] = useState<number>(0);
  const scrollsRef = useRef<HTMLDivElement | null>(null);

  // ---- Thả Hoa Đăng state ----
  const [lanternColorId, setLanternColorId] = useState<string>(LANTERN_COLORS[0].id);
  const [lanternWish, setLanternWish] = useState<string>('');
  const [lanternReleasedCount, setLanternReleasedCount] = useState<number>(0);
  const [lanternLaunching, setLanternLaunching] = useState<boolean>(false);
  const lotusHeroRef = useRef<HTMLDivElement | null>(null);

  // ---- Hồ Cá Koi state ----
  const [koiFeedCount, setKoiFeedCount] = useState<number>(0);
  const [koiRipples, setKoiRipples] = useState<{ id: number; x: number; y: number; text: string }[]>(
    [],
  );

  // ---- Đài Pháo Hoa state ----
  const [selectedFwId, setSelectedFwId] = useState<string>(FIREWORK_PRESETS[1].id);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_COINS_KEY, String(coins));
    } catch {
      // ignore storage errors
    }
  }, [coins]);

  useEffect(() => {
    if (mode !== 'cau-doi' || !scrollsRef.current) return;
    const panels = scrollsRef.current.querySelectorAll('.caudoi-scroll');
    animate(panels, {
      scaleY: [0.25, 1],
      opacity: [0, 1],
      duration: 560,
      ease: 'outBack',
    });
  }, [mode, themeId, pairIdx]);

  useEffect(() => {
    if (!mode) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mode, onClose]);

  const activeTheme = COUPLET_THEMES.find((t) => t.id === themeId) || COUPLET_THEMES[0];
  const activeCouplet = activeTheme.pairs[pairIdx % activeTheme.pairs.length];
  const activeLanternColor =
    LANTERN_COLORS.find((c) => c.id === lanternColorId) || LANTERN_COLORS[0];
  const activeFwPreset =
    FIREWORK_PRESETS.find((f) => f.id === selectedFwId) || FIREWORK_PRESETS[1];
  const activeRiddle = TET_RIDDLES[riddleIdx % TET_RIDDLES.length];

  const handleClaimFreeCoins = () => {
    setCoins((prev) => prev + 500);
    soundscape.playChime(0.16, 3);
    onNotify('Bạn vừa nhận thêm 500 Xu Lì Xì SSC miễn phí!');
  };

  const handlePlayXocDia = () => {
    if (shaking) return;
    if (coins < betAmount) {
      onNotify('Bạn hết Xu Lì Xì rồi, bấm "+500 Xu miễn phí" để chơi tiếp nha!');
      return;
    }

    setShaking(true);
    setBowlOpen(false);
    setResultStatus('idle');
    setResultText('Đang xóc đĩa rộn ràng...');
    soundscape.playChime(0.14, 2);

    if (bowlRef.current && plateRef.current) {
      animate(bowlRef.current, {
        translateY: [-64, 0],
        opacity: [0.2, 1],
        duration: 240,
        ease: 'outQuad',
      });
      window.setTimeout(() => {
        if (!plateRef.current) return;
        animate(plateRef.current, {
          translateX: [0, -14, 14, -12, 12, -8, 8, -4, 4, 0],
          rotate: [0, -5, 5, -4, 4, -2, 2, 0],
          duration: 780,
          ease: 'inOutSine',
        });
      }, 240);
    }

    window.setTimeout(() => {
      const nextDiscs = Array.from({ length: 4 }, () => Math.random() < 0.5);
      const redCount = nextDiscs.filter(Boolean).length;
      const isEven = redCount % 2 === 0;
      const isFourRed = redCount === 4;
      const isFourWhite = redCount === 0;

      setDiscs(nextDiscs);
      setBowlOpen(true);

      if (bowlRef.current) {
        animate(bowlRef.current, {
          translateY: [0, -82],
          opacity: [1, 0],
          duration: 420,
          ease: 'outCubic',
        });
      }

      let won = false;
      let multiplier = 0;
      if (betChoice === 'chan' && isEven) {
        won = true;
        multiplier = 1;
      } else if (betChoice === 'le' && !isEven) {
        won = true;
        multiplier = 1;
      } else if (betChoice === 'tu-do' && isFourRed) {
        won = true;
        multiplier = 4;
      } else if (betChoice === 'tu-trang' && isFourWhite) {
        won = true;
        multiplier = 4;
      }

      const outcomeLabel = isFourRed
        ? 'Tứ Đỏ (Chẵn)'
        : isFourWhite
          ? 'Tứ Trắng (Chẵn)'
          : `${redCount} Đỏ · ${4 - redCount} Trắng (${isEven ? 'Chẵn' : 'Lẻ'})`;

      if (won) {
        const gain = betAmount * multiplier;
        setCoins((prev) => prev + gain);
        setStreak((prev) => prev + 1);
        setResultStatus('win');
        setResultText(`Về ${outcomeLabel}! Bạn trúng +${gain} Xu Lì Xì SSC!`);
        soundscape.playWishCelebration();
      } else {
        setCoins((prev) => Math.max(0, prev - betAmount));
        setStreak(0);
        setResultStatus('lose');
        setResultText(`Về ${outcomeLabel}. Mất ${betAmount} Xu, thử lại ván sau nhé!`);
        soundscape.playChime(0.1, 1);
      }

      setShaking(false);
    }, 1080);
  };

  const handlePlayBauCua = () => {
    if (bcRolling) return;
    if (coins < bcBet) {
      onNotify('Bạn hết Xu Lì Xì rồi, bấm "+500 Xu miễn phí" để chơi tiếp nha!');
      return;
    }
    setBcRolling(true);
    setBcStatus('idle');
    setBcMsg('Đang lắc 3 viên xúc xắc Bầu Cua...');
    soundscape.playChime(0.15, 2);

    if (bcDiceRowRef.current) {
      animate(bcDiceRowRef.current, {
        translateX: [0, -12, 12, -10, 10, -5, 5, 0],
        rotate: [0, -4, 4, -3, 3, 0],
        duration: 720,
        ease: 'inOutSine',
      });
    }

    window.setTimeout(() => {
      const next: BauCuaId[] = Array.from({ length: 3 }, () => {
        const f = BAU_CUA_FACES[Math.floor(Math.random() * BAU_CUA_FACES.length)];
        return f.id;
      });
      setBcDice(next);
      const hits = next.filter((id) => id === bcPick).length;
      const pickLabel = BAU_CUA_FACES.find((f) => f.id === bcPick)?.label || bcPick;

      if (hits > 0) {
        const gain = bcBet * hits;
        setCoins((prev) => prev + gain);
        setBcStatus('win');
        setBcMsg(`Ra ${hits} con ${pickLabel}! Bạn trúng +${gain} Xu Lì Xì SSC!`);
        soundscape.playWishCelebration();
      } else {
        setCoins((prev) => Math.max(0, prev - bcBet));
        setBcStatus('lose');
        setBcMsg(`Chưa ra ${pickLabel} lần này (mất ${bcBet} Xu). Lắc tiếp ván nữa nha!`);
        soundscape.playChime(0.1, 1);
      }
      setBcRolling(false);
    }, 760);
  };

  const handleDrumBeat = (kind: 'drum' | 'cymbal') => {
    playFestivalPercussion(kind);
    const nextHits = drumHits + 1;
    setDrumHits(nextHits);
    const cheers = [
      'Tùng! Cắc! Chú Lân đang vẫy râu nhảy theo nhịp kìa!',
      'Xèng! Rộn ràng cả Phố Đêm Bờ Nam luôn!',
      'Đánh cực sung! Lộc xuân đang gõ cửa phố cổ!',
      'Hoan hô! Khai hội Múa Lân tưng bừng đầu năm!',
    ];
    setDrumCheer(cheers[nextHits % cheers.length]);

    if (lionDanceRef.current) {
      animate(lionDanceRef.current, {
        translateY: [0, kind === 'drum' ? -16 : -10, 0],
        rotate: [0, kind === 'drum' ? -8 : 8, 0],
        scale: [1, 1.09, 1],
        duration: 300,
        ease: 'outQuad',
      });
    }

    if (nextHits > 0 && nextHits % 8 === 0) {
      onLaunch3DFireworks?.(3);
      onNotify('Tiếng trống rộn ràng vừa khai hỏa 3 phát pháo hoa trên Sân Khấu Múa Lân!');
    }
  };

  const handleAnswerRiddle = (choiceIdx: number) => {
    if (riddleOutcome) return;
    const isCorrect = choiceIdx === activeRiddle.answer;
    const reward = isCorrect ? 250 : 50;
    setCoins((prev) => prev + reward);
    setRiddleOutcome({
      correct: isCorrect,
      reward,
      wish: activeRiddle.wish,
    });
    if (isCorrect) {
      soundscape.playWishCelebration();
      onNotify(`Trả lời chuẩn! Bạn vừa hái lộc +${reward} Xu Lì Xì SSC!`);
    } else {
      soundscape.playChime(0.14, 2);
      onNotify(`Gần đúng rồi! SSC vẫn lì xì khích lệ +${reward} Xu cho bạn nhé!`);
    }
  };

  const handleNextRiddle = () => {
    setRiddleIdx((prev) => (prev + 1) % TET_RIDDLES.length);
    setPickedEnvelope(null);
    setRiddleOutcome(null);
  };

  const handleReleaseLantern = () => {
    if (lanternLaunching) return;
    setLanternLaunching(true);
    soundscape.playChime(0.18, 3);
    onRelease3DLantern?.();

    if (lotusHeroRef.current) {
      animate(lotusHeroRef.current, {
        translateY: [0, -34, -8],
        scale: [1, 1.12, 0.82],
        opacity: [1, 1, 0.2],
        duration: 920,
        ease: 'inOutCubic',
        onComplete: () => {
          if (lotusHeroRef.current) {
            animate(lotusHeroRef.current, {
              translateY: [18, 0],
              scale: [0.85, 1],
              opacity: [0, 1],
              duration: 420,
              ease: 'outBack',
            });
          }
        },
      });
    }

    window.setTimeout(() => {
      setLanternReleasedCount((prev) => prev + 1);
      const customNote = lanternWish.trim();
      onNotify(
        customNote
          ? `Đã thả Hoa Đăng "${customNote.slice(0, 36)}" trôi theo dòng Sông Hoài!`
          : 'Bạn vừa thả một chiếc Hoa Đăng phát sáng trôi xuống Sông Hoài 3D!',
      );
      setLanternWish('');
      setLanternLaunching(false);
    }, 950);
  };

  const handleTossKoiFood = (xPct = 50, yPct = 52) => {
    const id = Date.now() + Math.random();
    const blessing = KOI_BLESSINGS[koiFeedCount % KOI_BLESSINGS.length];
    setKoiFeedCount((prev) => prev + 1);
    setKoiRipples((prev) => [...prev.slice(-4), { id, x: xPct, y: yPct, text: blessing }]);
    onFeed3DKoi?.();
    soundscape.playChime(0.14, 2);

    window.setTimeout(() => {
      setKoiRipples((prev) => prev.filter((r) => r.id !== id));
    }, 1500);
  };

  const handleLaunchFireworksFromStudio = () => {
    onLaunch3DFireworks?.(activeFwPreset.bursts);
    onNotify(`Đang khai hỏa ${activeFwPreset.label} trên bầu trời phố cổ!`);
    onClose();
  };

  const handleDownloadCouplet = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1350;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const bg = ctx.createLinearGradient(0, 0, 0, 1350);
    bg.addColorStop(0, '#18133d');
    bg.addColorStop(0.55, '#3b1c4e');
    bg.addColorStop(1, '#1c1230');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1080, 1350);

    const halo = ctx.createRadialGradient(540, 420, 40, 540, 420, 580);
    halo.addColorStop(0, 'rgba(255, 210, 118, 0.22)');
    halo.addColorStop(1, 'rgba(255, 210, 118, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, 1080, 1350);

    ctx.strokeStyle = 'rgba(255, 218, 138, 0.55)';
    ctx.lineWidth = 4;
    ctx.strokeRect(44, 44, 992, 1262);

    ctx.fillStyle = '#b92622';
    ctx.fillRect(190, 115, 700, 130);
    ctx.strokeStyle = '#ffd670';
    ctx.lineWidth = 6;
    ctx.strokeRect(190, 115, 700, 130);

    ctx.fillStyle = '#ffe9a6';
    ctx.font = '700 54px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(activeCouplet.hoanhPhi.toUpperCase(), 540, 182);

    const drawScroll = (x: number, text: string) => {
      const w = 220;
      const y = 310;
      const h = 760;

      ctx.fillStyle = '#6c3e24';
      ctx.fillRect(x - 16, y - 18, w + 32, 24);
      ctx.fillRect(x - 16, y + h - 6, w + 32, 24);
      ctx.fillStyle = '#ffd670';
      ctx.fillRect(x - 24, y - 16, 12, 20);
      ctx.fillRect(x + w + 12, y - 16, 12, 20);

      const scGrad = ctx.createLinearGradient(x, y, x + w, y + h);
      scGrad.addColorStop(0, '#c82b24');
      scGrad.addColorStop(1, '#921a18');
      ctx.fillStyle = scGrad;
      ctx.fillRect(x, y, w, h);

      ctx.strokeStyle = '#ffd878';
      ctx.lineWidth = 4;
      ctx.strokeRect(x + 12, y + 12, w - 24, h - 24);

      const words = text.split(' ');
      const step = (h - 110) / Math.max(1, words.length);
      ctx.fillStyle = '#fff0b8';
      ctx.font = '700 40px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      words.forEach((word, i) => {
        ctx.fillText(word, x + w / 2, y + 72 + i * step);
      });
    };

    drawScroll(180, activeCouplet.vePhai);
    drawScroll(680, activeCouplet.veTrai);

    ctx.fillStyle = '#ffe59c';
    ctx.font = '700 32px Georgia, serif';
    ctx.fillText('SSC', 540, 620);
    ctx.fillStyle = 'rgba(255, 242, 212, 0.82)';
    ctx.font = '500 22px sans-serif';
    ctx.fillText('Phố Ông Đồ', 540, 668);
    ctx.fillText('Xuân Bính Ngọ', 540, 700);

    ctx.fillStyle = '#f8ecd4';
    ctx.font = '500 28px sans-serif';
    ctx.fillText(activeCouplet.yNghia.slice(0, 56), 540, 1175);
    if (activeCouplet.yNghia.length > 56) {
      ctx.fillText(activeCouplet.yNghia.slice(56), 540, 1214);
    }

    ctx.fillStyle = 'rgba(255, 216, 128, 0.72)';
    ctx.font = '600 22px sans-serif';
    ctx.fillText('Cây Nêu Ước Nguyện SSC · Đồng hành phát triển', 540, 1272);

    const link = document.createElement('a');
    link.download = `cau-doi-ssc-${themeId}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    soundscape.playChime(0.18, 3);
    onNotify('Đã lưu ảnh Câu Đối Đỏ về máy!');
  };

  const getHeaderMeta = () => {
    switch (mode) {
      case 'xoc-dia':
        return {
          icon: <Dices size={15} />,
          badge: locationName || 'Chợ Tết Xuân',
          title: 'Sới Xóc Đĩa Xuân SSC',
        };
      case 'bau-cua':
        return {
          icon: <PartyPopper size={15} />,
          badge: locationName || 'Phố Đêm Bờ Nam',
          title: 'Sới Bầu Cua Tôm Cá SSC',
        };
      case 'drum':
        return {
          icon: <Drum size={15} />,
          badge: locationName || 'Sân Khấu Bờ Nam',
          title: 'Đánh Trống Hội & Múa Lân',
        };
      case 'lixi':
        return {
          icon: <Gift size={15} />,
          badge: locationName || 'Trạm Lì Xì Bờ Nam',
          title: 'Hái Lộc Lì Xì & Đố Vui Tết',
        };
      case 'cau-doi':
        return {
          icon: <ScrollText size={15} />,
          badge: locationName || 'Phố Ông Đồ',
          title: 'Xin Câu Đối Đỏ Đầu Năm',
        };
      case 'lantern':
        return {
          icon: <Lamp size={15} />,
          badge: locationName || 'Sông Hoài Hoa Đăng',
          title: 'Đài Thả Hoa Đăng Sông Hoài',
        };
      case 'koi':
        return {
          icon: <Fish size={15} />,
          badge: locationName || 'Vườn Đào Mai',
          title: 'Hồ Sen & Cho Cá Koi Ăn',
        };
      case 'fireworks':
        return {
          icon: <Flame size={15} />,
          badge: locationName || 'Đài Ngắm Trăng',
          title: 'Đài Khai Pháo Hoa Đêm Xuân',
        };
      default:
        return { icon: <Sparkles size={15} />, badge: '', title: '' };
    }
  };

  const meta = getHeaderMeta();

  return (
    <AnimatePresence>
      {mode && (
        <motion.div
          className="modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className={`tet-activity-modal mode-${mode}`}
            role="dialog"
            aria-modal="true"
            aria-label={meta.title}
            initial={{ opacity: 0, scale: 0.94, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="tet-act-header">
              <div className="tet-act-title-wrap">
                <span className="tet-act-badge">
                  {meta.icon}
                  <span>{meta.badge}</span>
                </span>
                <h2>{meta.title}</h2>
              </div>
              <button
                type="button"
                className="modal-close-btn"
                onClick={onClose}
                aria-label="Đóng"
              >
                <X size={18} />
              </button>
            </div>

            {mode === 'xoc-dia' && (
              <div className="xocdia-body">
                <div className="xocdia-wallet-bar">
                  <div className="xocdia-balance">
                    <Coins size={16} />
                    <span>Xu Lì Xì SSC:</span>
                    <strong>{coins.toLocaleString('vi-VN')} Xu</strong>
                    {streak >= 2 && <span className="xocdia-streak">🔥 Chuỗi {streak}</span>}
                  </div>
                  <button
                    type="button"
                    className="xocdia-free-btn"
                    onClick={handleClaimFreeCoins}
                  >
                    +500 Xu miễn phí
                  </button>
                </div>

                <div className="xocdia-stage">
                  <div ref={plateRef} className="xocdia-plate">
                    <div className="xocdia-plate-inner">
                      <div className="xocdia-coins-grid">
                        {discs.map((isRed, idx) => (
                          <div
                            key={idx}
                            className={`xocdia-disc ${isRed ? 'red' : 'white'}`}
                            aria-label={isRed ? 'Mặt Đỏ' : 'Mặt Trắng'}
                          >
                            <span>{isRed ? '福' : '安'}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div
                      ref={bowlRef}
                      className={`xocdia-bowl ${bowlOpen ? 'opened' : 'closed'}`}
                      aria-hidden="true"
                    >
                      <div className="xocdia-bowl-rim" />
                      <span className="xocdia-bowl-mark">Xuân SSC</span>
                    </div>
                  </div>
                </div>

                <div className={`xocdia-result-banner ${resultStatus}`}>{resultText}</div>

                <div className="xocdia-choices" role="group" aria-label="Chọn cửa">
                  {(
                    [
                      { id: 'chan', label: 'Chẵn', sub: '0 · 2 · 4 Đỏ (x2)' },
                      { id: 'le', label: 'Lẻ', sub: '1 · 3 Đỏ (x2)' },
                      { id: 'tu-do', label: 'Tứ Đỏ', sub: '4 Mặt Đỏ (x5)' },
                      { id: 'tu-trang', label: 'Tứ Trắng', sub: '4 Mặt Trắng (x5)' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      className={`xocdia-choice-btn ${betChoice === opt.id ? 'active' : ''}`}
                      disabled={shaking}
                      onClick={() => setBetChoice(opt.id)}
                    >
                      <strong>{opt.label}</strong>
                      <span>{opt.sub}</span>
                    </button>
                  ))}
                </div>

                <div className="xocdia-controls-row">
                  <div className="xocdia-chips" role="group" aria-label="Mức Xu Lì Xì">
                    {[50, 100, 200].map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        className={`xocdia-chip ${betAmount === amt ? 'active' : ''}`}
                        disabled={shaking}
                        onClick={() => setBetAmount(amt)}
                      >
                        {amt} Xu
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    className="btn-ceremonial-primary xocdia-shake-btn"
                    disabled={shaking}
                    onClick={handlePlayXocDia}
                  >
                    <Dices size={16} />
                    <span>{shaking ? 'Đang xóc...' : 'Xóc Bát!'}</span>
                  </button>
                </div>

                <p className="xocdia-note">
                  Trò chơi dân gian dùng Xu Lì Xì ảo miễn phí, vui xuân cùng cộng đồng SSC.
                </p>
              </div>
            )}

            {mode === 'bau-cua' && (
              <div className="baucua-body">
                <div className="xocdia-wallet-bar">
                  <div className="xocdia-balance">
                    <Coins size={16} />
                    <span>Xu Lì Xì SSC:</span>
                    <strong>{coins.toLocaleString('vi-VN')} Xu</strong>
                  </div>
                  <button
                    type="button"
                    className="xocdia-free-btn"
                    onClick={handleClaimFreeCoins}
                  >
                    +500 Xu miễn phí
                  </button>
                </div>

                <div ref={bcDiceRowRef} className="baucua-dice-stage">
                  {bcDice.map((dieId, idx) => {
                    const face = BAU_CUA_FACES.find((f) => f.id === dieId) || BAU_CUA_FACES[0];
                    return (
                      <div key={idx} className="baucua-die">
                        <span className="baucua-die-emoji">{face.emoji}</span>
                        <strong>{face.label}</strong>
                      </div>
                    );
                  })}
                </div>

                <div className={`xocdia-result-banner ${bcStatus}`}>{bcMsg}</div>

                <div className="baucua-grid" role="group" aria-label="Chọn linh vật Bầu Cua">
                  {BAU_CUA_FACES.map((face) => (
                    <button
                      key={face.id}
                      type="button"
                      className={`baucua-cell ${bcPick === face.id ? 'active' : ''}`}
                      disabled={bcRolling}
                      onClick={() => setBcPick(face.id)}
                    >
                      <span className="bc-emoji">{face.emoji}</span>
                      <strong>{face.label}</strong>
                    </button>
                  ))}
                </div>

                <div className="xocdia-controls-row">
                  <div className="xocdia-chips" role="group" aria-label="Mức Xu Lì Xì">
                    {[50, 100, 200].map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        className={`xocdia-chip ${bcBet === amt ? 'active' : ''}`}
                        disabled={bcRolling}
                        onClick={() => setBcBet(amt)}
                      >
                        {amt} Xu
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    className="btn-ceremonial-primary"
                    disabled={bcRolling}
                    onClick={handlePlayBauCua}
                  >
                    <PartyPopper size={16} />
                    <span>{bcRolling ? 'Đang lắc...' : 'Lắc Bầu Cua!'}</span>
                  </button>
                </div>
              </div>
            )}

            {mode === 'drum' && (
              <div className="drum-studio-body">
                <div className="drum-lion-stage">
                  <div ref={lionDanceRef} className="drum-lion-emblem" aria-hidden="true">
                    🦁
                  </div>
                  <p className="drum-cheer-text">{drumCheer}</p>
                  <span className="drum-counter-chip">Nhịp trống hội: {drumHits}</span>
                </div>

                <div className="drum-pads-row">
                  <button
                    type="button"
                    className="drum-pad primary"
                    onClick={() => handleDrumBeat('drum')}
                  >
                    <Drum size={24} />
                    <strong>Đánh Trống Hội</strong>
                    <span>Tùng! Cắc!</span>
                  </button>
                  <button
                    type="button"
                    className="drum-pad cymbal"
                    onClick={() => handleDrumBeat('cymbal')}
                  >
                    <Sparkles size={24} />
                    <strong>Gõ Chũm Chọe</strong>
                    <span>Xèng! Xèng!</span>
                  </button>
                </div>

                <p className="xocdia-note">
                  Mỗi 8 nhịp trống hội sẽ tự động bắn 3 phát pháo hoa 3D ngay trên Sân Khấu Múa Lân!
                </p>
              </div>
            )}

            {mode === 'lixi' && (
              <div className="lixi-studio-body">
                <div className="xocdia-wallet-bar">
                  <div className="xocdia-balance">
                    <Coins size={16} />
                    <span>Xu Lì Xì SSC:</span>
                    <strong>{coins.toLocaleString('vi-VN')} Xu</strong>
                  </div>
                  <span className="lixi-reward-tag">Đúng +250 Xu · Thử +50 Xu</span>
                </div>

                {pickedEnvelope === null ? (
                  <>
                    <p className="fw-studio-lead">
                      Chọn 1 bao lì xì đỏ đang treo trên cây lộc Bờ Nam để mở câu đố vui ngày Tết nhé!
                    </p>
                    <div className="lixi-envelopes-grid">
                      {['Phúc', 'Lộc', 'Thọ', 'An', 'Tài', 'Đạt'].map((word, idx) => (
                        <button
                          key={word}
                          type="button"
                          className="lixi-envelope-card"
                          onClick={() => {
                            setPickedEnvelope(idx);
                            soundscape.playChime(0.15, 3);
                          }}
                        >
                          <span className="lixi-env-seal">{word}</span>
                          <small>Bao #{idx + 1}</small>
                        </button>
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="lixi-riddle-box">
                    <p className="lixi-riddle-q">{activeRiddle.q}</p>
                    <div className="lixi-options-col">
                      {activeRiddle.options.map((opt, idx) => {
                        const isPickedCorrect = riddleOutcome && idx === activeRiddle.answer;
                        return (
                          <button
                            key={opt}
                            type="button"
                            className={`lixi-option-btn ${isPickedCorrect ? 'correct' : ''}`}
                            disabled={Boolean(riddleOutcome)}
                            onClick={() => handleAnswerRiddle(idx)}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>

                    {riddleOutcome && (
                      <div
                        className={`xocdia-result-banner ${riddleOutcome.correct ? 'win' : 'idle'}`}
                      >
                        <strong>
                          {riddleOutcome.correct
                            ? `Chính xác! +${riddleOutcome.reward} Xu Lì Xì SSC`
                            : `Lì xì khích lệ +${riddleOutcome.reward} Xu SSC`}
                        </strong>
                        <p className="lixi-wish-line">{riddleOutcome.wish}</p>
                      </div>
                    )}

                    <div className="fw-actions-row">
                      <button type="button" className="caudoi-secondary-btn" onClick={onClose}>
                        Quay lại phố cổ
                      </button>
                      <button
                        type="button"
                        className="btn-ceremonial-primary"
                        onClick={handleNextRiddle}
                      >
                        <Gift size={15} />
                        <span>Hái bao lì xì khác</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {mode === 'cau-doi' && (
              <div className="caudoi-body">
                <div className="caudoi-themes" role="tablist" aria-label="Chọn chủ đề câu đối">
                  {COUPLET_THEMES.map((th) => (
                    <button
                      key={th.id}
                      type="button"
                      role="tab"
                      aria-selected={themeId === th.id}
                      className={`caudoi-theme-pill ${themeId === th.id ? 'active' : ''}`}
                      onClick={() => {
                        setThemeId(th.id);
                        setPairIdx(0);
                        soundscape.playChime(0.12, 2);
                      }}
                    >
                      {th.label}
                    </button>
                  ))}
                </div>

                <div ref={scrollsRef} className="caudoi-showcase">
                  <div className="caudoi-hoanhphi">
                    <span>{activeCouplet.hoanhPhi}</span>
                  </div>

                  <div className="caudoi-scrolls-pair">
                    <div className="caudoi-scroll">
                      <span className="caudoi-roller top" />
                      <div className="caudoi-words">
                        {activeCouplet.vePhai.split(' ').map((w, idx) => (
                          <span key={idx}>{w}</span>
                        ))}
                      </div>
                      <span className="caudoi-roller bottom" />
                    </div>

                    <div className="caudoi-center-seal">
                      <span className="caudoi-seal-box">Xuân</span>
                      <p>{activeCouplet.yNghia}</p>
                    </div>

                    <div className="caudoi-scroll">
                      <span className="caudoi-roller top" />
                      <div className="caudoi-words">
                        {activeCouplet.veTrai.split(' ').map((w, idx) => (
                          <span key={idx}>{w}</span>
                        ))}
                      </div>
                      <span className="caudoi-roller bottom" />
                    </div>
                  </div>
                </div>

                <div className="caudoi-actions">
                  <button
                    type="button"
                    className="caudoi-secondary-btn"
                    onClick={() => {
                      setPairIdx((prev) => (prev + 1) % activeTheme.pairs.length);
                      soundscape.playChime(0.14, 3);
                    }}
                  >
                    <RefreshCw size={15} />
                    <span>Xin đôi câu đối khác</span>
                  </button>
                  <button
                    type="button"
                    className="btn-ceremonial-primary"
                    onClick={handleDownloadCouplet}
                  >
                    <Download size={15} />
                    <span>Lưu ảnh Câu Đối</span>
                  </button>
                </div>

                <p className="caudoi-hint">
                  <Sparkles size={13} /> Ông Đồ viết tặng miễn phí — bạn có thể lưu ảnh về làm hình nền đầu xuân!
                </p>
              </div>
            )}

            {mode === 'lantern' && (
              <div className="lantern-studio-body">
                <div className="lantern-river-preview">
                  <div className="lrp-moon" />
                  <div className="lrp-water-shimmer" />
                  <div ref={lotusHeroRef} className="lrp-lotus-hero">
                    <svg viewBox="0 0 120 96" className="lrp-lotus-svg" aria-hidden="true">
                      <ellipse cx="60" cy="78" rx="46" ry="11" fill="rgba(255, 224, 148, 0.25)" />
                      <path
                        d="M20 68 C26 42, 44 38, 60 56 C76 38, 94 42, 100 68 C82 78, 38 78, 20 68 Z"
                        fill={activeLanternColor.hex}
                        stroke="#1a122e"
                        strokeWidth="2.5"
                      />
                      <path
                        d="M34 66 C40 32, 52 28, 60 48 C68 28, 80 32, 86 66 C74 74, 46 74, 34 66 Z"
                        fill={activeLanternColor.hex}
                        stroke="#fff0c4"
                        strokeWidth="1.6"
                      />
                      <circle cx="60" cy="48" r="10" fill={activeLanternColor.core} opacity="0.95" />
                      <path
                        d="M60 22 C65 30, 66 39, 60 43 C54 39, 55 30, 60 22 Z"
                        fill="#fff8d6"
                      />
                    </svg>
                  </div>
                  <div className="lrp-counter">
                    Đã thả đêm nay: <strong>{lanternReleasedCount} hoa đăng</strong>
                  </div>
                </div>

                <div className="lantern-color-row" role="group" aria-label="Chọn màu cánh sen">
                  {LANTERN_COLORS.map((col) => (
                    <button
                      key={col.id}
                      type="button"
                      className={`lantern-color-pill ${lanternColorId === col.id ? 'active' : ''}`}
                      onClick={() => setLanternColorId(col.id)}
                    >
                      <span className="lc-dot" style={{ background: col.hex }} />
                      <span>{col.label}</span>
                    </button>
                  ))}
                </div>

                <label className="lantern-wish-field">
                  <span>Lời nguyện gửi theo dòng nước (không bắt buộc)</span>
                  <input
                    type="text"
                    maxLength={80}
                    placeholder="Ví dụ: Mong năm mới bình an, học giỏi, gia đình mạnh khỏe..."
                    value={lanternWish}
                    onChange={(e) => setLanternWish(e.target.value)}
                  />
                </label>

                <div className="lantern-actions-row">
                  <button type="button" className="caudoi-secondary-btn" onClick={onClose}>
                    Quay lại ngắm sông
                  </button>
                  <button
                    type="button"
                    className="btn-ceremonial-primary"
                    disabled={lanternLaunching}
                    onClick={handleReleaseLantern}
                  >
                    <Send size={15} />
                    <span>{lanternLaunching ? 'Đang thả xuống sông...' : 'Thắp Nến & Thả Hoa Đăng'}</span>
                  </button>
                </div>
              </div>
            )}

            {mode === 'koi' && (
              <div className="koi-studio-body">
                <div
                  className="koi-pond-stage"
                  role="button"
                  tabIndex={0}
                  aria-label="Chạm vào mặt hồ để rải thức ăn cho đàn cá Koi"
                  onClick={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    const x = ((e.clientX - rect.left) / rect.width) * 100;
                    const y = ((e.clientY - rect.top) / rect.height) * 100;
                    handleTossKoiFood(x, y);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleTossKoiFood(50, 50);
                    }
                  }}
                >
                  <div className="koi-lilypad pad-1" />
                  <div className="koi-lilypad pad-2" />
                  <div className="koi-fish-swim fish-1" />
                  <div className="koi-fish-swim fish-2" />
                  <div className="koi-fish-swim fish-3" />

                  {koiRipples.map((rp) => (
                    <div
                      key={rp.id}
                      className="koi-ripple-burst"
                      style={{ left: `${rp.x}%`, top: `${rp.y}%` }}
                    >
                      <span className="koi-ripple-ring" />
                      <span className="koi-blessing-float">{rp.text}</span>
                    </div>
                  ))}

                  <div className="koi-pond-hint">
                    Chạm bất kỳ chỗ nào trên mặt hồ để rải thức ăn!
                  </div>
                </div>

                <div className="koi-footer-row">
                  <div className="koi-stat-pill">
                    <Fish size={15} />
                    <span>
                      Đã rải thức ăn: <strong>{koiFeedCount} lần</strong>
                    </span>
                  </div>
                  <button
                    type="button"
                    className="btn-ceremonial-primary"
                    onClick={() => handleTossKoiFood(35 + Math.random() * 30, 35 + Math.random() * 30)}
                  >
                    <Sparkles size={15} />
                    <span>Rải Thức Ăn Cho Cá Koi</span>
                  </button>
                </div>
              </div>
            )}

            {mode === 'fireworks' && (
              <div className="fireworks-studio-body">
                <p className="fw-studio-lead">
                  Chọn kiểu pháo hoa 3D bạn thích rồi bấm Khai Hỏa để ngắm màn pháo bừng sáng ngay trên bầu trời phố cổ!
                </p>
                <div className="fw-preset-grid">
                  {FIREWORK_PRESETS.map((fw) => (
                    <button
                      key={fw.id}
                      type="button"
                      className={`fw-preset-card ${selectedFwId === fw.id ? 'active' : ''}`}
                      onClick={() => setSelectedFwId(fw.id)}
                    >
                      <span className="fw-preset-dot" style={{ background: fw.accent }} />
                      <div className="fw-preset-copy">
                        <strong>{fw.label}</strong>
                        <p>{fw.desc}</p>
                      </div>
                    </button>
                  ))}
                </div>
                <div className="fw-actions-row">
                  <button type="button" className="caudoi-secondary-btn" onClick={onClose}>
                    Để sau
                  </button>
                  <button
                    type="button"
                    className="btn-ceremonial-primary"
                    onClick={handleLaunchFireworksFromStudio}
                  >
                    <Flame size={16} />
                    <span>Khai Pháo Lên Trời Ngay!</span>
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
