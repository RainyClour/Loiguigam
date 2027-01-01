import * as THREE from 'three';
import {
  create36PhoPhuongAtlasTexture,
  createAnimeFoliageTexture,
  createDoorCoupletTexture,
  createGreenShutterTexture,
  createHouseWallTexture,
  createHouseWindowTexture,
  createRoofTileTexture,
  createShopAwningTexture,
  createShopSignTexture,
  createStreetBoulevardTexture,
  createTetBannerTexture,
  createVietnamFlagTexture,
  createWoodPlankTexture,
} from './tetTextures';
import { batchStaticGlowSprites, batchStaticMeshes } from './meshBatcher';

export type ZoneActivityType =
  | 'wish'
  | 'lantern'
  | 'fortune'
  | 'xoc-dia'
  | 'cau-doi'
  | 'koi'
  | 'music'
  | 'fireworks'
  | 'bau-cua'
  | 'drum'
  | 'lixi';

export interface StreetViewpoint {
  id: string;
  label: string;
  shortLabel: string;
  district: string;
  description: string;
  goatLine: string;
  activityType: ZoneActivityType;
  activityLabel: string;
  activityPrompt: string;
  enterLabel: string;
  secondaryActivity?: {
    type: ZoneActivityType;
    label: string;
  };
  pos: [number, number, number];
  lookAt: [number, number, number];
  markerPos: [number, number, number];
}

/**
 * 12 Curated Landmarks across the expanded enclosed anime valley town.
 * Every viewpoint position & lookAt angle is audited for 100% unobstructed sightlines!
 */
export const STREET_VIEWPOINTS: StreetViewpoint[] = [
  {
    id: 'square-front',
    label: 'Quảng trường Cây Nêu',
    shortLabel: 'Quảng trường',
    district: 'Trung tâm',
    description: 'Sân gạch cổ trước Cây Nêu tre cong, Hoa Đào và Hoa Mai nở rộ.',
    goatLine:
      'Chào bạn, mình là Bé Dê SSC đây! Trước mặt là Cây Nêu tre cong giữa quảng trường. Bạn có muốn viết một điều ước treo lên cây không?',
    activityType: 'wish',
    activityLabel: 'Treo Điều Ước lên Cây Nêu',
    activityPrompt:
      'Bạn đang đứng trước Cây Nêu Ước Nguyện SSC. Có muốn mở góc viết thẻ để treo điều ước đầu năm lên tán tre không?',
    enterLabel: 'Viết Điều Ước',
    pos: [0, 2.2, 9.2],
    lookAt: [0, 5.2, 0],
    markerPos: [0, 0.05, 9.2],
  },
  {
    id: 'under-tree',
    label: 'Dưới tán Cây Nêu',
    shortLabel: 'Dưới Cây Nêu',
    district: 'Trung tâm',
    description: 'Ngước nhìn thẻ ước nguyện, chuông gió đất nung, cờ phướn và đèn đỉnh.',
    goatLine:
      'Đứng dưới tán tre ngước lên bầu trời sao lung linh quá chừng! Thử vào đài pháo hoa bắn một tràng pháo rực rỡ ngay tại đây nha.',
    activityType: 'fireworks',
    activityLabel: 'Khai Pháo Hoa 3D',
    activityPrompt:
      'Góc ngước nhìn bầu trời đêm dưới Cây Nêu cực đẹp! Bạn có muốn vào đài Khai Pháo Hoa 3D chọn kiểu pháo để bắn ngay không?',
    enterLabel: 'Vào Đài Pháo Hoa',
    pos: [1.8, 1.95, 4.6],
    lookAt: [0.0, 6.8, 0],
    markerPos: [1.8, 0.05, 4.6],
  },
  {
    id: 'river-promenade',
    label: 'Bờ sông Hoa Đăng',
    shortLabel: 'Bờ sông',
    district: 'Ven sông',
    description: 'Đường dạo kè đá ven sông Hoài, nơi thả hoa đăng trôi ánh trăng.',
    goatLine:
      'Tới bờ sông Hoài rồi nè! Mặt nước đang lấp lánh ánh trăng, bạn có muốn vào khu thả hoa đăng viết lời nguyện rồi thả đèn xuống sông không?',
    activityType: 'lantern',
    activityLabel: 'Thả Hoa Đăng xuống Sông',
    activityPrompt:
      'Bạn đang đứng bên bờ Sông Hoài thơ mộng. Có muốn vào không gian Thả Hoa Đăng để chọn màu sen, thắp nến và thả đèn xuống nước không?',
    enterLabel: 'Vào Thả Hoa Đăng',
    pos: [1.6, 2.15, 12.6],
    lookAt: [-2.0, 1.2, 23.0],
    markerPos: [1.6, 0.05, 12.6],
  },
  {
    id: 'boat-dock',
    label: 'Bến thuyền Đêm Xuân',
    shortLabel: 'Bến thuyền',
    district: 'Ven sông',
    description: 'Bậc đá bước sát mặt sông nơi thuyền gỗ đèn lồng neo đậu.',
    goatLine:
      'Ngồi sát bến thuyền thả hoa đăng là chuẩn bài luôn! Có chú mèo vàng đang ngồi ngay đầu kè đá ngắm cá bơi kìa.',
    activityType: 'lantern',
    activityLabel: 'Thả Hoa Đăng từ Bến Thuyền',
    activityPrompt:
      'Bạn vừa bước xuống Bến Thuyền Đêm Xuân. Có muốn thắp một chiếc đèn hoa đăng và thả trôi từ bến thuyền này không?',
    enterLabel: 'Thả Đèn Hoa Đăng',
    pos: [7.6, 1.55, 14.0],
    lookAt: [3.2, 1.1, 21.5],
    markerPos: [7.6, -0.18, 14.0],
  },
  {
    id: 'wooden-bridge',
    label: 'Chùa Cầu (Cầu Gỗ Tây)',
    shortLabel: 'Chùa Cầu',
    district: 'Qua sông',
    description: 'Nhịp cầu gỗ mái ngói cong bắc qua sông Hoài hướng về phố cổ.',
    goatLine:
      'Đứng trên Chùa Cầu nhìn thẳng ra bờ sông và phố cổ không vướng gì luôn! Bạn có muốn thả đèn hoa đăng từ cầu hay bắn pháo hoa không?',
    activityType: 'lantern',
    activityLabel: 'Thả Đèn Lồng trên Cầu',
    activityPrompt:
      'Bạn đang đứng trên nhịp Chùa Cầu soi bóng nước. Có muốn vào không gian Thả Đèn Hoa Đăng hoặc Khai Pháo Hoa từ đây không?',
    enterLabel: 'Vào Thả Hoa Đăng',
    secondaryActivity: {
      type: 'fireworks',
      label: 'Khai Pháo Hoa',
    },
    pos: [-13.5, 3.55, 21.0],
    lookAt: [0.0, 4.2, 5.5],
    markerPos: [-13.5, 1.65, 21.0],
  },
  {
    id: 'east-bridge',
    label: 'Cầu Đèn Lồng (Đông)',
    shortLabel: 'Cầu Đèn Lồng',
    district: 'Qua sông',
    description: 'Cây cầu sơn son phía Đông treo kín lồng đèn đỏ vàng soi bóng nước.',
    goatLine:
      'Từ Cầu Đèn Lồng nhìn trọn mặt sông với mấy chú vịt trắng đang bơi kìa! Thả một chiếc hoa đăng từ cầu rồi ngắm nó trôi xuôi dòng nha.',
    activityType: 'lantern',
    activityLabel: 'Thả Hoa Đăng từ Cầu Đông',
    activityPrompt:
      'Bạn đã bước lên Cầu Đèn Lồng rực rỡ ánh vàng. Có muốn thắp và thả một chiếc hoa đăng xuống mặt sông ngay bây giờ không?',
    enterLabel: 'Vào Thả Hoa Đăng',
    pos: [17.5, 3.65, 22.8],
    lookAt: [0.0, 3.4, 15.0],
    markerPos: [17.5, 1.72, 22.8],
  },
  {
    id: 'far-bank-pavilion',
    label: 'Thủy Đình Bờ Nam',
    shortLabel: 'Bờ Nam',
    district: 'Bên kia sông',
    description: 'Thềm đá trước Thủy Đình bờ Nam ngắm trọn toàn cảnh Phố Cổ & Cây Nêu.',
    goatLine:
      'Sang tận bờ Nam rồi nè! Từ thềm Thủy Đình nhìn sang bên kia sông thấy trọn vẹn phố cổ, cả hai cây cầu và Cây Nêu luôn đó.',
    activityType: 'fireworks',
    activityLabel: 'Khai Pháo Đêm Trăng',
    activityPrompt:
      'Từ Thủy Đình Bờ Nam nhìn trọn cả bầu trời phố cổ! Bạn có muốn vào đài Khai Pháo Hoa để thắp sáng đêm trăng không?',
    enterLabel: 'Vào Khai Pháo Hoa',
    pos: [0.5, 2.4, 36.8],
    lookAt: [0.0, 4.6, 4.0],
    markerPos: [0.5, 0.06, 36.8],
  },
  {
    id: 'fortune-shrine',
    label: 'Miếu Gieo Quẻ · Phố Hàng Lược',
    shortLabel: 'Hàng Lược · Gieo Quẻ',
    district: '36 Phố Phường · Bắc',
    description: 'Dãy phố cổ treo cờ đỏ sao vàng và đèn hoa sen dẫn tới Miếu Gieo 36 Quẻ SSC.',
    goatLine:
      'Tới trước Miếu Gieo Quẻ trên Phố Hàng Lược rồi! Bạn có muốn bước vào lắc ống tre rút một trong 36 quẻ khích lệ đầu xuân SSC không?',
    activityType: 'fortune',
    activityLabel: 'Lắc Ống Tre Gieo Quẻ',
    activityPrompt:
      'Bạn đang đứng trước Miếu Gieo Quẻ Đầu Xuân. Có muốn bước vào lắc ống tre rút quẻ may mắn đầu năm không?',
    enterLabel: 'Vào Gieo Quẻ',
    pos: [0.0, 2.2, -22.5],
    lookAt: [0.0, 3.2, -32.2],
    markerPos: [0.0, 0.05, -22.5],
  },
  {
    id: 'tet-market',
    label: 'Chợ Tết · Phố Hàng Bạc',
    shortLabel: 'Hàng Bạc · Xóc Đĩa',
    district: '36 Phố Phường · Đông Bắc',
    description: 'Sạp hoa cúc, bánh chưng, dưa hấu đỏ và sới Xóc Đĩa vui xuân rộn ràng.',
    goatLine:
      'Chợ Tết Phố Hàng Bạc đông vui quá trời! Có cả sới Xóc Đĩa Xuân chơi bằng xu lì xì ảo miễn phí, bạn có muốn ghé vào thử vận may đầu năm không?',
    activityType: 'xoc-dia',
    activityLabel: 'Vào Sới Xóc Đĩa Xuân',
    activityPrompt:
      'Bạn vừa bước vào khu Chợ Tết Phố Hàng Bạc! Có muốn ghé Sới Xóc Đĩa Xuân thử vận may bằng Xu Lì Xì ảo miễn phí không?',
    enterLabel: 'Vào Chơi Xóc Đĩa',
    pos: [27.5, 2.15, -12.6],
    lookAt: [28.5, 2.2, -21.0],
    markerPos: [27.5, 0.05, -12.6],
  },
  {
    id: 'west-veranda',
    label: 'Phố Ông Đồ · Hàng Khay',
    shortLabel: 'Hàng Khay · Ông Đồ',
    district: '36 Phố Phường · Tây',
    description: 'Bàn ông đồ trải khăn điều đỏ, câu đối thư pháp và sạp hoa đào rực rỡ bên vỉa hè.',
    goatLine:
      'Ghé Phố Ông Đồ Hàng Khay rồi nè! Bạn có muốn vào xin đôi câu đối đỏ thư pháp mang về, hoặc thử vận may gieo quẻ đầu năm không?',
    activityType: 'cau-doi',
    activityLabel: 'Xin Câu Đối Đỏ Ông Đồ',
    activityPrompt:
      'Bạn vừa đi ngang nhà Thư Pháp Phố Ông Đồ. Có muốn ghé vào Xin Câu Đối Đỏ hay thử vận may đầu xuân không?',
    enterLabel: 'Vào Xin Câu Đối',
    secondaryActivity: {
      type: 'fortune',
      label: 'Thử Vận May',
    },
    pos: [-11.4, 2.15, 2.2],
    lookAt: [-17.5, 2.5, -2.5],
    markerPos: [-11.4, 0.05, 2.2],
  },
  {
    id: 'lantern-lane',
    label: 'Phố Hàng Mã · Quán Trà Xuân',
    shortLabel: 'Hàng Mã · Quán Trà',
    district: '36 Phố Phường · Đông',
    description: 'Phố Hàng Mã rực sáng lồng đèn, xe đẩy ẩm thực bốc khói và quán trà nghe nhạc Tết.',
    goatLine:
      'Đi qua Phố Hàng Mã thơm phức mùi đồ ăn nóng và sáng rực lồng đèn nè! Bạn có muốn vào Quán Trà chọn nhạc xuân YouTube hoặc Spotify để vừa thưởng trà vừa dạo phố không?',
    activityType: 'music',
    activityLabel: 'Chọn Nhạc Xuân Quán Trà',
    activityPrompt:
      'Quán Trà Xuân trên Phố Hàng Mã đang ấm đèn bên tiếng chuông gió. Bạn có muốn vào chọn nhạc nền ngày Tết (YouTube & Spotify) không?',
    enterLabel: 'Vào Quán Trà Nhạc',
    pos: [12.0, 2.15, 1.6],
    lookAt: [21.5, 2.6, 3.2],
    markerPos: [12.0, 0.05, 1.6],
  },
  {
    id: 'blossom-garden',
    label: 'Vườn Đào Phố Hàng Đào & Hồ Koi',
    shortLabel: 'Hàng Đào · Hồ Koi',
    district: '36 Phố Phường · Tây Bắc',
    description: 'Khu vườn hoa đào mai, đình thưởng trà và hồ cá koi yên bình cuối phố.',
    goatLine:
      'Hồ sen bên Phố Hàng Đào có đàn cá koi màu cam vàng đang bơi tung tăng kìa! Bạn có muốn vào góc Hồ Cá Koi rải thức ăn cho tụi nhỏ không?',
    activityType: 'koi',
    activityLabel: 'Cho Cá Koi Ăn',
    activityPrompt:
      'Bạn đang đứng bên Hồ Sen Cá Koi giữa rừng Hoa Đào Mai. Có muốn vào góc Cho Cá Koi Ăn để rải thức ăn và đón lộc xuân không?',
    enterLabel: 'Vào Hồ Cá Koi',
    pos: [-23.8, 2.15, -13.2],
    lookAt: [-29.5, 1.1, -16.5],
    markerPos: [-23.8, 0.05, -13.2],
  },
  {
    id: 'south-bau-cua',
    label: 'Phố Hàng Đồng · Sới Bầu Cua',
    shortLabel: 'Hàng Đồng · Bầu Cua',
    district: '36 Phố Phường · Đông Nam',
    description: 'Phố đêm bờ Nam nhộn nhịp xe ẩm thực, sạp hoa cúc và sới Bầu Cua Tôm Cá.',
    goatLine:
      'Sang khu Phố Hàng Đồng bờ Nam đông vui chưa nè! Ngay trước mặt là Sới Bầu Cua Tôm Cá chơi bằng Xu Lì Xì ảo, ghé lắc thử 3 viên xúc xắc đón lộc nha!',
    activityType: 'bau-cua',
    activityLabel: 'Chơi Bầu Cua Tôm Cá',
    activityPrompt:
      'Phố Đêm Hàng Đồng đang mở Sới Bầu Cua Tôm Cá rộn ràng! Bạn có muốn ghé vào chọn linh vật rồi lắc bát thử vận may đầu xuân không?',
    enterLabel: 'Vào Chơi Bầu Cua',
    pos: [16.2, 2.15, 51.0],
    lookAt: [25.5, 2.2, 51.0],
    markerPos: [16.2, 0.05, 51.0],
  },
  {
    id: 'south-lion-stage',
    label: 'Phố Hàng Đậu · Sân Khấu Múa Lân',
    shortLabel: 'Hàng Đậu · Múa Lân',
    district: '36 Phố Phường · Nam',
    description: 'Quảng trường lễ hội giữa 36 phố phường bờ Nam với sân khấu Múa Lân & Trống Hội.',
    goatLine:
      'Tới Sân Khấu Múa Lân Phố Hàng Đậu rồi! Bạn có muốn lên sân khấu tự tay đánh Trống Hội, gõ chũm chọe cho chú Lân nhảy múa đón xuân không?',
    activityType: 'drum',
    activityLabel: 'Đánh Trống Hội & Múa Lân',
    activityPrompt:
      'Sân khấu Múa Lân đang chờ tiếng trống khai hội! Bạn có muốn vào gõ Trống Hội & Chũm Chọe khuấy động 36 phố phường không?',
    enterLabel: 'Vào Đánh Trống Hội',
    pos: [0.0, 2.25, 52.0],
    lookAt: [0.0, 3.1, 63.0],
    markerPos: [0.0, 0.05, 52.0],
  },
  {
    id: 'south-lixi',
    label: 'Phố Hàng Cá · Trạm Hái Lộc Lì Xì',
    shortLabel: 'Hàng Cá · Lì Xì',
    district: '36 Phố Phường · Tây Nam',
    description: 'Góc phố cổ treo kín bao lì xì đỏ, sạp ông đồ và câu đố vui ngày Tết.',
    goatLine:
      'Ôi bao nhiêu bao lì xì đỏ treo lấp lánh trên Phố Hàng Cá kìa! Ghé Trạm Hái Lộc trả lời nhanh câu đố Tết để rinh thêm Xu Lì Xì SSC miễn phí nha!',
    activityType: 'lixi',
    activityLabel: 'Hái Lộc Lì Xì & Đố Vui Tết',
    activityPrompt:
      'Bạn vừa bước tới Trạm Hái Lộc Lì Xì Phố Hàng Cá. Có muốn mở bao lì xì đỏ và giải đố Tết để nhận thưởng Xu Lì Xì SSC không?',
    enterLabel: 'Vào Hái Lộc Lì Xì',
    pos: [-16.2, 2.15, 51.0],
    lookAt: [-25.5, 2.2, 51.0],
    markerPos: [-16.2, 0.05, 51.0],
  },
  {
    id: 'south-lantern-park',
    label: 'Phố Hàng Dầu · Đồi Hoa Đèn Lồng',
    shortLabel: 'Hàng Dầu · Đồi Hoa',
    district: '36 Phố Phường · Tây Nam',
    description: 'Góc vườn hoa đào mai và dãy phố đèn lồng lung linh phía Nam nhìn trọn hai bờ sông.',
    goatLine:
      'Góc Vườn Đèn Lồng Bờ Nam này vừa thơ mộng vừa thoáng tầm nhìn sang bên kia sông luôn! Bạn có muốn khai pháo hoa hay thả đèn từ đây không?',
    activityType: 'fireworks',
    activityLabel: 'Khai Pháo Hoa Bờ Nam',
    activityPrompt:
      'Góc Vườn Đèn Lồng Bờ Nam lung linh quá! Bạn có muốn vào đài Khai Pháo Hoa hay ghé Thả Hoa Đăng xuống sông không?',
    enterLabel: 'Vào Khai Pháo Hoa',
    secondaryActivity: {
      type: 'lantern',
      label: 'Thả Hoa Đăng',
    },
    pos: [-24.5, 2.15, 59.5],
    lookAt: [-4.0, 3.6, 40.0],
    markerPos: [-24.5, 0.05, 59.5],
  },
];

// =========================================================================
// PHYSICAL COLLISION SYSTEM (Stops walking through ANY wall, house, stall, pillar, or pond!)
// =========================================================================
interface BoxCollider {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}
interface CircleCollider {
  cx: number;
  cz: number;
  r: number;
}

const activeBoxColliders: BoxCollider[] = [];
const activeCircleColliders: CircleCollider[] = [];

function resetColliders() {
  activeBoxColliders.length = 0;
  activeCircleColliders.length = 0;
}

function addBoxCollider(cx: number, cz: number, width: number, depth: number, rotY = 0) {
  const isRotated90 = Math.abs(Math.sin(rotY)) > 0.7;
  const halfX = (isRotated90 ? depth : width) * 0.5;
  const halfZ = (isRotated90 ? width : depth) * 0.5;
  activeBoxColliders.push({
    minX: cx - halfX,
    maxX: cx + halfX,
    minZ: cz - halfZ,
    maxZ: cz + halfZ,
  });
}

function addCircleCollider(cx: number, cz: number, r: number) {
  activeCircleColliders.push({ cx, cz, r });
}

const RIVER_NORTH_Z = 14.2;
const RIVER_SOUTH_Z = 35.4;
const WEST_BRIDGE_X = -13.5;
const EAST_BRIDGE_X = 17.5;
const BRIDGE_START_Z = 13.8;
const BRIDGE_LEN = 22.0;

/**
 * Returns exact walkable ground elevation Y for (x, z), or null if blocked by ANY wall,
 * house, market stall, pillar, lotus pond, deep river, or valley perimeter boundary!
 */
export function getWalkableGroundY(x: number, z: number, playerRadius = 0.65): number | null {
  // 1. Enclosed walkable town perimeter (expanded both North & South inside outer walls!)
  if (x < -44.5 || x > 44.5 || z < -36.5 || z > 67.5) return null;

  // 2. River zone (z between 14.2 and 35.4): ONLY walkable on the 2 arched bridges or boat dock steps
  if (z > RIVER_NORTH_Z && z < RIVER_SOUTH_Z) {
    // Boat landing staircase (x in [5.8, 9.4], z in [14.2, 16.0])
    if (x >= 5.8 && x <= 9.4 && z <= 16.0) {
      const t = (z - RIVER_NORTH_Z) / 1.8;
      return -0.08 - t * 0.68;
    }
    // West Covered Bridge (Chùa Cầu)
    if (Math.abs(x - WEST_BRIDGE_X) <= 1.38) {
      const t = Math.max(0, Math.min(1, (z - BRIDGE_START_Z) / BRIDGE_LEN));
      return Math.sin(t * Math.PI) * 1.92;
    }
    // East Lantern Bridge (Cầu Đèn Lồng)
    if (Math.abs(x - EAST_BRIDGE_X) <= 1.38) {
      const t = Math.max(0, Math.min(1, (z - BRIDGE_START_Z) / BRIDGE_LEN));
      return Math.sin(t * Math.PI) * 1.78;
    }
    return null;
  }

  // 3. Check ALL solid circle colliders (Cây Nêu altar, tree pots, lotus pond, pillars)
  for (let i = 0; i < activeCircleColliders.length; i += 1) {
    const c = activeCircleColliders[i];
    const minDist = c.r + playerRadius;
    const dx = x - c.cx;
    const dz = z - c.cz;
    if (dx * dx + dz * dz < minDist * minDist) return null;
  }

  // 4. Check ALL solid box colliders (every single house, market stall, fortune shrine, gate pillar!)
  for (let i = 0; i < activeBoxColliders.length; i += 1) {
    const b = activeBoxColliders[i];
    if (
      x > b.minX - playerRadius &&
      x < b.maxX + playerRadius &&
      z > b.minZ - playerRadius &&
      z < b.maxZ + playerRadius
    ) {
      return null;
    }
  }

  // 5. Raised South Bank Thủy Đình pavilion deck
  if (z >= RIVER_SOUTH_Z && Math.hypot(x - 0.5, z - 40.4) < 4.2) {
    return 0.34;
  }

  return 0;
}

/** Find the closest landmark viewpoint to the player's current (x, z) within maxDist */
export function findNearestViewpoint(x: number, z: number, maxDist = 9.5): StreetViewpoint | null {
  let best: StreetViewpoint | null = null;
  let bestSq = maxDist * maxDist;
  for (let i = 0; i < STREET_VIEWPOINTS.length; i += 1) {
    const vp = STREET_VIEWPOINTS[i];
    const dx = x - vp.markerPos[0];
    const dz = z - vp.markerPos[2];
    const dSq = dx * dx + dz * dz;
    if (dSq < bestSq) {
      bestSq = dSq;
      best = vp;
    }
  }
  return best;
}

export interface VillageAnimationHandles {
  waterUniforms: { uTime: { value: number } };
  boats: { group: THREE.Group; baseY: number; baseX: number; driftAmp: number; phase: number }[];
  riverLanterns: { group: THREE.Group; speed: number; baseZ: number; phase: number }[];
  hangingLanterns: { group: THREE.Group; phase: number }[];
  walkableMeshes: THREE.Mesh[];
  disposeTextures: THREE.Texture[];
  spawnUserRiverLantern: (originX?: number) => void;
  triggerKoiFeeding: () => void;
  updateEffects: (dt: number) => void;
}

interface BuildVillageParams {
  parent: THREE.Group;
  celGradientMap: THREE.DataTexture;
  inkMat: THREE.Material;
  stoneMap: THREE.Texture;
  stoneBump: THREE.Texture;
  silkCrimsonTex: THREE.Texture;
  silkAmberTex: THREE.Texture;
  warmGlowTex: THREE.Texture;
  maiClusterTex: THREE.Texture;
  daoClusterTex: THREE.Texture;
  addOutline: (
    mesh: THREE.Mesh,
    inkMat: THREE.Material,
    sx?: number,
    sy?: number,
    sz?: number,
  ) => THREE.Mesh;
  buildLantern: (
    silkTex: THREE.Texture,
    glowTex: THREE.Texture,
    celMap: THREE.DataTexture,
    inkMat: THREE.Material,
    scale?: number,
  ) => THREE.Group;
}

/**
 * Builds the large enclosed anime valley Vietnamese Tet Riverside Town:
 * - Zero exposed map boundaries: surrounded 360° by ancient walls, outer houses, bamboo groves & layered mountains!
 * - Real solid AABB + circle collision for every house, stall, pillar, altar, tree pot & pond!
 * - Dedicated themed districts for each interactive Tet activity (Thả Hoa Đăng, Gieo Quẻ, Xóc Đĩa, Câu Đối, Hồ Cá Koi, Quán Trà)!
 */
export function buildAnimeTetVillage({
  parent,
  celGradientMap,
  inkMat,
  stoneMap,
  stoneBump,
  silkCrimsonTex,
  silkAmberTex,
  warmGlowTex,
  maiClusterTex,
  daoClusterTex,
  addOutline,
  buildLantern,
}: BuildVillageParams): VillageAnimationHandles {
  resetColliders();

  const villageGroup = new THREE.Group();
  parent.add(villageGroup);

  // Core immovable center colliders: Cây Nêu stone plinth + 4 front/rear ceramic blossom pots
  addCircleCollider(0, 0, 2.35);
  addCircleCollider(-3.95, 3.15, 0.95);
  addCircleCollider(3.95, 3.15, 0.95);
  addCircleCollider(-5.25, -3.5, 0.9);
  addCircleCollider(5.25, -3.5, 0.9);

  // Procedural village textures
  const wallOchreTex = createHouseWallTexture('ochre');
  const wallIvoryTex = createHouseWallTexture('ivory');
  const wallTerraTex = createHouseWallTexture('terracotta');
  const roofTileTex = createRoofTileTexture();
  const windowTex = createHouseWindowTexture();
  const woodPlankTex = createWoodPlankTexture();
  const signLanternTex = createShopSignTexture('LỒNG ĐÈN', 'PHỐ CỔ XUÂN');
  const signTeaTex = createShopSignTexture('TRÀ XUÂN', 'THƯỞNG TRÀ · NHẠC TẾT');
  const signGateTex = createShopSignTexture('36 PHỐ PHƯỜNG', 'XUÂN SSC · AN KHANG');
  const signCalligraphyTex = createShopSignTexture('ÔNG ĐỒ', 'XIN CÂU ĐỐI ĐỎ');
  const signMarketTex = createShopSignTexture('CHỢ TẾT', 'XÓC ĐĨA · BÁNH CHƯNG');
  const signShrineTex = createShopSignTexture('GIEO QUẺ', '36 QUẺ ĐẦU XUÂN SSC');
  const signGardenTex = createShopSignTexture('HỒ CÁ KOI', 'VƯỜN ĐÀO MAI');
  const banyanFoliageTex = createAnimeFoliageTexture('banyan');
  const bambooFoliageTex = createAnimeFoliageTexture('bamboo');
  const willowCurtainTex = createAnimeFoliageTexture('willow');
  const coupletLeftTex = createDoorCoupletTexture('left');
  const coupletRightTex = createDoorCoupletTexture('right');
  const boulevardTex = createStreetBoulevardTexture();
  const streetAtlasTex = create36PhoPhuongAtlasTexture();
  const vietnamFlagTex = createVietnamFlagTexture();
  const awningCrimsonTex = createShopAwningTexture('crimson');
  const awningTealTex = createShopAwningTexture('teal');
  const awningOchreTex = createShopAwningTexture('ochre');
  const tetBannerTex = createTetBannerTexture();
  const greenShutterTex = createGreenShutterTexture();

  const disposeTextures: THREE.Texture[] = [
    wallOchreTex,
    wallIvoryTex,
    wallTerraTex,
    roofTileTex,
    windowTex,
    woodPlankTex,
    signLanternTex,
    signTeaTex,
    signGateTex,
    signCalligraphyTex,
    signMarketTex,
    signShrineTex,
    signGardenTex,
    banyanFoliageTex,
    bambooFoliageTex,
    willowCurtainTex,
    coupletLeftTex,
    coupletRightTex,
    boulevardTex,
    streetAtlasTex,
    vietnamFlagTex,
    awningCrimsonTex,
    awningTealTex,
    awningOchreTex,
    tetBannerTex,
    greenShutterTex,
  ];

  // Shared anime cel materials (all reused across 36 townhouses so static batching collapses them cleanly!)
  const wallMats = {
    ochre: new THREE.MeshToonMaterial({ map: wallOchreTex, gradientMap: celGradientMap }),
    ivory: new THREE.MeshToonMaterial({ map: wallIvoryTex, gradientMap: celGradientMap }),
    terracotta: new THREE.MeshToonMaterial({ map: wallTerraTex, gradientMap: celGradientMap }),
  };
  const roofMat = new THREE.MeshToonMaterial({ map: roofTileTex, gradientMap: celGradientMap });
  const woodDarkMat = new THREE.MeshToonMaterial({ color: 0x4b2722, gradientMap: celGradientMap });
  const woodShutterMat = new THREE.MeshToonMaterial({ color: 0x69342a, gradientMap: celGradientMap });
  const greenShutterMat = new THREE.MeshToonMaterial({
    map: greenShutterTex,
    gradientMap: celGradientMap,
  });
  const awningMats = {
    crimson: new THREE.MeshToonMaterial({
      map: awningCrimsonTex,
      side: THREE.DoubleSide,
      gradientMap: celGradientMap,
    }),
    teal: new THREE.MeshToonMaterial({
      map: awningTealTex,
      side: THREE.DoubleSide,
      gradientMap: celGradientMap,
    }),
    ochre: new THREE.MeshToonMaterial({
      map: awningOchreTex,
      side: THREE.DoubleSide,
      gradientMap: celGradientMap,
    }),
  };
  const plaqueAtlasMat = new THREE.MeshBasicMaterial({ map: streetAtlasTex });
  const vietnamFlagMat = new THREE.MeshBasicMaterial({
    map: vietnamFlagTex,
    side: THREE.DoubleSide,
  });
  const tetBannerMat = new THREE.MeshBasicMaterial({ map: tetBannerTex });
  const woodPlankMat = new THREE.MeshToonMaterial({ map: woodPlankTex, gradientMap: celGradientMap });
  const lacquerRedMat = new THREE.MeshToonMaterial({ color: 0x9e212b, gradientMap: celGradientMap });
  const stoneQuayMat = new THREE.MeshToonMaterial({ color: 0x6f6587, gradientMap: celGradientMap });
  const outerWallMat = new THREE.MeshToonMaterial({ color: 0x5c5373, gradientMap: celGradientMap });
  const windowGlowMat = new THREE.MeshBasicMaterial({ map: windowTex });
  const coupletLeftMat = new THREE.MeshBasicMaterial({ map: coupletLeftTex });
  const coupletRightMat = new THREE.MeshBasicMaterial({ map: coupletRightTex });
  const goldAccentMat = new THREE.MeshToonMaterial({ color: 0xf7cf6d, gradientMap: celGradientMap });
  const banhChungMat = new THREE.MeshToonMaterial({ color: 0x3b8a4e, gradientMap: celGradientMap });
  const watermelonMat = new THREE.MeshToonMaterial({ color: 0x266b38, gradientMap: celGradientMap });
  const gardenGrassMat = new THREE.MeshToonMaterial({ color: 0x2a664a, gradientMap: celGradientMap });
  const valleyHillMat = new THREE.MeshToonMaterial({ color: 0x1e214a, gradientMap: celGradientMap });
  const valleyHillFarMat = new THREE.MeshToonMaterial({ color: 0x282658, gradientMap: celGradientMap });
  const bambooCulmMat = new THREE.MeshToonMaterial({ color: 0x3d9960, gradientMap: celGradientMap });
  const kumquatOrangeMat = new THREE.MeshBasicMaterial({ color: 0xff9f2e });
  const flowerYellowMat = new THREE.MeshBasicMaterial({ color: 0xffd747 });
  const flowerPinkMat = new THREE.MeshBasicMaterial({ color: 0xff8fba });
  const flowerWhiteMat = new THREE.MeshBasicMaterial({ color: 0xfff3e0 });
  const flowerRedMat = new THREE.MeshBasicMaterial({ color: 0xe63939 });
  const lotusLanternMat = new THREE.MeshBasicMaterial({ color: 0xff6b94 });
  const plasticRedStoolMat = new THREE.MeshToonMaterial({ color: 0xd93028, gradientMap: celGradientMap });
  const steelCartMat = new THREE.MeshToonMaterial({ color: 0x9aa4b8, gradientMap: celGradientMap });
  const cartWarmGlassMat = new THREE.MeshBasicMaterial({ color: 0xffdfa0 });
  const banyanFoliageMat = new THREE.MeshBasicMaterial({
    map: banyanFoliageTex,
    alphaTest: 0.28,
    side: THREE.DoubleSide,
  });
  const bambooFoliageMat = new THREE.MeshBasicMaterial({
    map: bambooFoliageTex,
    alphaTest: 0.28,
    side: THREE.DoubleSide,
  });
  const willowCurtainMat = new THREE.MeshBasicMaterial({
    map: willowCurtainTex,
    alphaTest: 0.22,
    side: THREE.DoubleSide,
  });
  const boulevardMat = new THREE.MeshToonMaterial({
    map: boulevardTex,
    gradientMap: celGradientMap,
  });

  const hangingLanterns: { group: THREE.Group; phase: number }[] = [];
  const swayFoliage: { obj: THREE.Object3D; phase: number; amp: number }[] = [];
  const steamPuffs: { sprite: THREE.Sprite; baseY: number; phase: number; speed: number }[] = [];
  const fairyLightPositions: number[] = [];
  let animatedLionHead: THREE.Group | null = null;
  const walkableMeshes: THREE.Mesh[] = [];

  // =========================================================================
  // 1. EXPANDED CONTINUOUS GROUND + ENCLOSED VALLEY LANDSCAPE (Zero exposed edge!)
  // =========================================================================
  stoneMap.repeat.set(22, 16);
  stoneBump.repeat.set(22, 16);

  const groundMat = new THREE.MeshToonMaterial({
    map: stoneMap,
    bumpMap: stoneBump,
    bumpScale: 0.045,
    gradientMap: celGradientMap,
  });

  // Huge seamless North Town stone ground (extends deep under surrounding hills so edge is NEVER seen)
  const plazaGround = new THREE.Mesh(new THREE.BoxGeometry(250, 1.5, 124), groundMat);
  plazaGround.position.set(0, -0.75, -47.8);
  plazaGround.receiveShadow = true;
  villageGroup.add(plazaGround);
  walkableMeshes.push(plazaGround);

  // Carved stone riverfront quay wall along z = 14.2
  const quayWall = new THREE.Mesh(new THREE.BoxGeometry(190, 1.7, 0.7), stoneQuayMat);
  quayWall.position.set(0, -0.78, RIVER_NORTH_Z);
  quayWall.receiveShadow = true;
  villageGroup.add(quayWall);

  // Stone riverside bollards & vintage lantern posts along the extended promenade
  const bollardXPositions = [-36, -30, -24, -19, -7.5, -3.2, 1.2, 4.6, 11.4, 22.8, 28.5, 34.5];
  const bollardGeo = new THREE.BoxGeometry(0.36, 0.68, 0.36);
  const bollardCapGeo = new THREE.SphereGeometry(0.16, 8, 8);
  const lampPostGeo = new THREE.CylinderGeometry(0.08, 0.11, 3.6, 8);
  const lampArmGeo = new THREE.BoxGeometry(0.1, 0.1, 0.85);

  bollardXPositions.forEach((bx, idx) => {
    const bollard = new THREE.Mesh(bollardGeo, stoneQuayMat);
    bollard.position.set(bx, 0.34, RIVER_NORTH_Z - 0.25);
    addOutline(bollard, inkMat, 1.1, 1.04, 1.1);
    villageGroup.add(bollard);

    const cap = new THREE.Mesh(bollardCapGeo, goldAccentMat);
    cap.position.set(bx, 0.74, RIVER_NORTH_Z - 0.25);
    villageGroup.add(cap);

    if (idx % 2 === 1) {
      const lampGroup = new THREE.Group();
      lampGroup.position.set(bx, 0, RIVER_NORTH_Z - 0.35);
      const post = new THREE.Mesh(lampPostGeo, woodDarkMat);
      post.position.y = 1.8;
      lampGroup.add(post);
      const arm = new THREE.Mesh(lampArmGeo, lacquerRedMat);
      arm.position.set(0, 3.45, 0.35);
      lampGroup.add(arm);

      const pivot = new THREE.Group();
      pivot.position.set(0, 3.4, 0.68);
      const lan = buildLantern(
        idx % 4 === 1 ? silkAmberTex : silkCrimsonTex,
        warmGlowTex,
        celGradientMap,
        inkMat,
        0.54,
      );
      lan.position.y = -0.38;
      pivot.add(lan);
      lampGroup.add(pivot);
      hangingLanterns.push({ group: pivot, phase: idx * 1.1 });
      villageGroup.add(lampGroup);
    }
  });

  // Stone Boat Landing Staircase (Bến thuyền Đêm Xuân) at x = 5.8..9.4
  for (let s = 0; s < 5; s += 1) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.28, 0.65), stoneQuayMat);
    step.position.set(7.6, -0.14 - s * 0.24, RIVER_NORTH_Z + 0.25 + s * 0.54);
    step.receiveShadow = true;
    addOutline(step, inkMat, 1.02, 1.08, 1.06);
    villageGroup.add(step);
    if (s <= 2) walkableMeshes.push(step);
  }
  [-1.95, 1.95].forEach((dx) => {
    const cheek = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.0, 2.7), stoneQuayMat);
    cheek.position.set(7.6 + dx, -0.45, RIVER_NORTH_Z + 1.3);
    villageGroup.add(cheek);
  });

  // =========================================================================
  // 2. CONTINUOUS ANIMATED MOONLIT RIVER (Sông Hoài disappearing into mist E & W)
  // =========================================================================
  const waterUniforms = { uTime: { value: 0 } };
  const riverMat = new THREE.ShaderMaterial({
    uniforms: waterUniforms,
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      varying vec3 vWorldPos;

      void main() {
        float across = clamp((vWorldPos.z - 14.0) / 22.0, 0.0, 1.0);
        vec3 nearCol = vec3(0.11, 0.14, 0.34);
        vec3 midCol  = vec3(0.17, 0.16, 0.42);
        vec3 farCol  = vec3(0.27, 0.18, 0.43);
        vec3 col = mix(nearCol, midCol, smoothstep(0.0, 0.55, across));
        col = mix(col, farCol, smoothstep(0.55, 1.0, across));

        float w1 = sin(vWorldPos.z * 2.8 - uTime * 1.9 + sin(vWorldPos.x * 0.45 + uTime * 0.7) * 1.6);
        float w2 = cos(vWorldPos.z * 4.6 + uTime * 1.3 + vWorldPos.x * 0.7);
        float ripple = step(0.68, w1 * 0.6 + w2 * 0.4);

        float nearRefl = smoothstep(24.0, 14.2, vWorldPos.z) * smoothstep(46.0, 6.0, abs(vWorldPos.x));
        float farRefl  = smoothstep(26.0, 35.4, vWorldPos.z) * smoothstep(42.0, 4.0, abs(vWorldPos.x));
        vec3 goldRefl = vec3(1.0, 0.76, 0.38);
        col = mix(col, goldRefl, ripple * clamp(nearRefl + farRefl * 0.7, 0.0, 1.0) * 0.48);

        float moonBand = exp(-pow((vWorldPos.x - 10.0) * 0.065, 2.0)) * smoothstep(15.0, 30.0, vWorldPos.z);
        float moonRipple = step(0.58, sin(vWorldPos.z * 3.8 + uTime * 2.1 + vWorldPos.x * 0.35));
        col = mix(col, vec3(1.0, 0.95, 0.78), moonRipple * moonBand * 0.52);

        float nearFoam = smoothstep(0.65, 0.0, abs(vWorldPos.z - 14.55) + sin(vWorldPos.x * 1.4 + uTime * 2.0) * 0.12);
        float farFoam  = smoothstep(0.65, 0.0, abs(vWorldPos.z - 35.1) + cos(vWorldPos.x * 1.2 - uTime * 1.6) * 0.12);
        col = mix(col, vec3(0.84, 0.85, 1.0), clamp(nearFoam + farFoam, 0.0, 1.0) * 0.42);

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });

  const riverMesh = new THREE.Mesh(new THREE.PlaneGeometry(240, 26, 1, 1), riverMat);
  riverMesh.rotation.x = -Math.PI / 2;
  riverMesh.position.set(0, -1.12, 24.8);
  villageGroup.add(riverMesh);

  // =========================================================================
  // 3. TWO ARCHED BRIDGES (West Chùa Cầu + East Cầu Đèn Lồng)
  // =========================================================================
  const buildArchedBridge = (bridgeX: number, peakH: number, withRoofPavilion: boolean) => {
    const bridgeGroup = new THREE.Group();
    bridgeGroup.position.set(bridgeX, 0, BRIDGE_START_Z);
    villageGroup.add(bridgeGroup);

    const bridgeWidth = 3.2;
    const bridgeSegs = 12;
    const getY = (t: number) => Math.sin(t * Math.PI) * peakH;

    for (let i = 0; i < bridgeSegs; i += 1) {
      const t0 = i / bridgeSegs;
      const t1 = (i + 1) / bridgeSegs;
      const z0 = t0 * BRIDGE_LEN;
      const z1 = t1 * BRIDGE_LEN;
      const y0 = getY(t0);
      const y1 = getY(t1);
      const segLen = Math.hypot(z1 - z0, y1 - y0);
      const pitch = Math.atan2(y1 - y0, z1 - z0);

      const deck = new THREE.Mesh(new THREE.BoxGeometry(bridgeWidth, 0.24, segLen + 0.08), woodPlankMat);
      deck.position.set(0, (y0 + y1) * 0.5 - 0.1, (z0 + z1) * 0.5);
      deck.rotation.x = -pitch;
      deck.receiveShadow = true;
      addOutline(deck, inkMat, 1.02, 1.12, 1.02);
      bridgeGroup.add(deck);
      walkableMeshes.push(deck);

      [-bridgeWidth * 0.46, bridgeWidth * 0.46].forEach((rx) => {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, segLen + 0.08), lacquerRedMat);
        rail.position.set(rx, (y0 + y1) * 0.5 + 0.85, (z0 + z1) * 0.5);
        rail.rotation.x = -pitch;
        bridgeGroup.add(rail);

        const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.96, 0.14), lacquerRedMat);
        post.position.set(rx, y0 + 0.44, z0);
        bridgeGroup.add(post);
      });
    }

    [0.25, 0.5, 0.75].forEach((t) => {
      const bz = t * BRIDGE_LEN;
      const by = getY(t);
      [-1.2, 1.2].forEach((px) => {
        const piling = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, by + 2.2, 8), woodDarkMat);
        piling.position.set(px, (by - 1.6) * 0.5, bz);
        bridgeGroup.add(piling);
      });
    });

    const midZ = BRIDGE_LEN * 0.5;
    if (withRoofPavilion) {
      [-1.42, 1.42].forEach((px) => {
        [-2.2, 2.2].forEach((dz) => {
          const col = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 2.9, 8), lacquerRedMat);
          col.position.set(px, peakH + 1.45, midZ + dz);
          addOutline(col, inkMat, 1.14, 1.01, 1.14);
          bridgeGroup.add(col);
        });
      });

      const roofL = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.18, 6.4), roofMat);
      roofL.position.set(-0.98, peakH + 3.22, midZ);
      roofL.rotation.z = 0.46;
      addOutline(roofL, inkMat, 1.03, 1.18, 1.02);
      bridgeGroup.add(roofL);

      const roofR = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.18, 6.4), roofMat);
      roofR.position.set(0.98, peakH + 3.22, midZ);
      roofR.rotation.z = -0.46;
      addOutline(roofR, inkMat, 1.03, 1.18, 1.02);
      bridgeGroup.add(roofR);

      const ridge = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.22, 6.7), goldAccentMat);
      ridge.position.set(0, peakH + 3.74, midZ);
      bridgeGroup.add(ridge);

      [-2.4, 0, 2.4].forEach((dz, i) => {
        [-1.65, 1.65].forEach((dx, j) => {
          const lp = new THREE.Group();
          lp.position.set(dx, peakH + 2.75, midZ + dz);
          const lan = buildLantern(
            (i + j) % 2 === 0 ? silkCrimsonTex : silkAmberTex,
            warmGlowTex,
            celGradientMap,
            inkMat,
            0.5,
          );
          lan.position.y = -0.36;
          lp.add(lan);
          bridgeGroup.add(lp);
          hangingLanterns.push({ group: lp, phase: i * 1.3 + j * 0.9 });
        });
      });
    } else {
      [0.26, 0.5, 0.74].forEach((t, idx) => {
        const az = t * BRIDGE_LEN;
        const ay = getY(t);
        [-1.46, 1.46].forEach((px) => {
          const p = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 3.1, 8), lacquerRedMat);
          p.position.set(px, ay + 1.55, az);
          bridgeGroup.add(p);
        });
        const beam = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.18, 0.18), lacquerRedMat);
        beam.position.set(0, ay + 3.05, az);
        bridgeGroup.add(beam);

        [-0.85, 0, 0.85].forEach((lx, k) => {
          const lp = new THREE.Group();
          lp.position.set(lx, ay + 2.95, az);
          const lan = buildLantern(
            (idx + k) % 2 === 0 ? silkAmberTex : silkCrimsonTex,
            warmGlowTex,
            celGradientMap,
            inkMat,
            0.46,
          );
          lan.position.y = -0.34;
          lp.add(lan);
          bridgeGroup.add(lp);
          hangingLanterns.push({ group: lp, phase: idx * 1.5 + k * 0.7 });
        });
      });
    }
  };

  buildArchedBridge(WEST_BRIDGE_X, 1.92, true);
  buildArchedBridge(EAST_BRIDGE_X, 1.78, false);

  // =========================================================================
  // 4. FLOATING WOODEN SAMPANS, DRIFTING HOA ĐĂNG + LIVE WATER RIPPLE EFFECTS
  // =========================================================================
  const buildSampanBoat = (withAwning: boolean): THREE.Group => {
    const boat = new THREE.Group();
    const hull = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.44, 1.18), woodPlankMat);
    hull.position.y = 0.12;
    addOutline(hull, inkMat, 1.04, 1.1, 1.06);
    boat.add(hull);

    [-1.95, 1.95].forEach((bx) => {
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.62, 1.1, 4), woodPlankMat);
      tip.rotation.z = bx < 0 ? Math.PI * 0.42 : -Math.PI * 0.42;
      tip.rotation.y = Math.PI / 4;
      tip.position.set(bx, 0.28, 0);
      boat.add(tip);
    });

    if (withAwning) {
      const awning = new THREE.Mesh(
        new THREE.CylinderGeometry(0.68, 0.68, 1.65, 10, 1, true, 0, Math.PI),
        new THREE.MeshToonMaterial({
          color: 0x9c6e44,
          gradientMap: celGradientMap,
          side: THREE.DoubleSide,
        }),
      );
      awning.rotation.z = Math.PI / 2;
      awning.position.set(-0.15, 0.34, 0);
      boat.add(awning);
    }

    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.25, 6), woodDarkMat);
    pole.position.set(1.55, 0.85, 0);
    boat.add(pole);

    const bowLantern = buildLantern(silkAmberTex, warmGlowTex, celGradientMap, inkMat, 0.42);
    bowLantern.position.set(1.55, 1.15, 0);
    boat.add(bowLantern);
    return boat;
  };

  const boats: { group: THREE.Group; baseY: number; baseX: number; driftAmp: number; phase: number }[] = [];
  const boatConfigs = [
    { x: 7.8, z: 17.6, rotY: 0.14, awning: true, drift: 0.16, phase: 0.2 },
    { x: -1.8, z: 22.8, rotY: -0.22, awning: true, drift: 0.75, phase: 1.9 },
    { x: 24.5, z: 25.4, rotY: 0.18, awning: false, drift: 0.65, phase: 3.6 },
    { x: -24.0, z: 27.5, rotY: -0.15, awning: true, drift: 0.6, phase: 4.8 },
  ];
  boatConfigs.forEach((cfg) => {
    const b = buildSampanBoat(cfg.awning);
    b.position.set(cfg.x, -1.04, cfg.z);
    b.rotation.y = cfg.rotY;
    villageGroup.add(b);
    boats.push({ group: b, baseY: -1.04, baseX: cfg.x, driftAmp: cfg.drift, phase: cfg.phase });
  });

  const riverLanterns: { group: THREE.Group; speed: number; baseZ: number; phase: number }[] = [];
  const lotusMatPink = new THREE.MeshBasicMaterial({ color: 0xff9ec8 });
  const lotusMatGold = new THREE.MeshBasicMaterial({ color: 0xffe07a });
  const lotusGeo = new THREE.ConeGeometry(0.2, 0.15, 6);

  const addLotusLantern = (startX: number, baseZ: number, idx: number, hero = false) => {
    const g = new THREE.Group();
    const lotus = new THREE.Mesh(lotusGeo, idx % 2 === 0 ? lotusMatPink : lotusMatGold);
    lotus.rotation.x = Math.PI;
    lotus.position.y = 0.08;
    if (hero) lotus.scale.setScalar(1.35);
    g.add(lotus);

    const glow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: warmGlowTex,
        color: idx % 2 === 0 ? 0xffb4d2 : 0xffdf80,
        transparent: true,
        opacity: hero ? 0.95 : 0.78,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    const gs = hero ? 1.55 : 0.92;
    glow.scale.set(gs, gs, 1);
    glow.position.y = 0.16;
    g.add(glow);

    g.position.set(startX, -1.09, baseZ);
    villageGroup.add(g);
    riverLanterns.push({
      group: g,
      speed: hero ? 0.55 : 0.35 + (idx % 5) * 0.1,
      baseZ,
      phase: idx * 1.2,
    });
  };

  for (let i = 0; i < 38; i += 1) {
    addLotusLantern(-38 + (i / 38) * 76, 15.6 + ((i * 4.3) % 18.0), i, false);
  }

  // Animated expanding water ripples (for Thả Hoa Đăng & Cho Cá Koi Ăn activities!)
  interface WaterRippleFx {
    mesh: THREE.Mesh;
    age: number;
    maxAge: number;
    maxScale: number;
  }
  const rippleFxs: WaterRippleFx[] = [];
  const spawnRippleRing = (x: number, y: number, z: number, colorHex: number, maxScale = 4.2) => {
    const geo = new THREE.RingGeometry(0.28, 0.38, 28);
    const mat = new THREE.MeshBasicMaterial({
      color: colorHex,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const m = new THREE.Mesh(geo, mat);
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, y, z);
    villageGroup.add(m);
    rippleFxs.push({ mesh: m, age: 0, maxAge: 1.55, maxScale });
  };

  const spawnUserRiverLantern = (originX = 2.0) => {
    const clampedX = Math.max(-24, Math.min(24, originX));
    const z = 16.2 + Math.random() * 2.6;
    if (riverLanterns.length > 68) {
      const oldest = riverLanterns.shift();
      if (oldest) villageGroup.remove(oldest.group);
    }
    addLotusLantern(clampedX, z, Math.floor(Math.random() * 10), true);
    spawnRippleRing(clampedX, -1.06, z, 0xffe28a, 4.8);
  };

  const triggerKoiFeeding = () => {
    // 3 joyful concentric golden ripples right on the Blossom Garden lotus pond (-29.5, 0.16, -16.5)
    for (let i = 0; i < 3; i += 1) {
      const ox = -29.5 + (Math.random() - 0.5) * 2.4;
      const oz = -16.5 + (Math.random() - 0.5) * 2.4;
      spawnRippleRing(ox, 0.17, oz, i % 2 === 0 ? 0xffd76e : 0xffb3d4, 2.8);
    }
  };

  let villageClock = 0;
  const updateEffects = (dt: number) => {
    villageClock += dt;
    for (let i = rippleFxs.length - 1; i >= 0; i -= 1) {
      const fx = rippleFxs[i];
      fx.age += dt;
      if (fx.age >= fx.maxAge) {
        villageGroup.remove(fx.mesh);
        fx.mesh.geometry.dispose();
        (fx.mesh.material as THREE.Material).dispose();
        rippleFxs.splice(i, 1);
        continue;
      }
      const p = fx.age / fx.maxAge;
      const sc = 0.6 + p * fx.maxScale;
      fx.mesh.scale.set(sc, sc, 1);
      (fx.mesh.material as THREE.MeshBasicMaterial).opacity = (1 - p) * 0.88;
    }

    // Gentle anime breeze swaying willow curtains & bamboo sprays
    for (let i = 0; i < swayFoliage.length; i += 1) {
      const sf = swayFoliage[i];
      sf.obj.rotation.z = Math.sin(villageClock * 1.45 + sf.phase) * sf.amp;
      sf.obj.rotation.x = Math.cos(villageClock * 1.05 + sf.phase) * (sf.amp * 0.55);
    }

    // Joyful Lion Dance head bobbing & nodding on the South Bank stage
    if (animatedLionHead) {
      animatedLionHead.position.y = 1.88 + Math.abs(Math.sin(villageClock * 3.1)) * 0.14;
      animatedLionHead.rotation.y = Math.sin(villageClock * 1.7) * 0.24;
      animatedLionHead.rotation.z = Math.cos(villageClock * 3.1) * 0.08;
    }

    // Gentle rising warm steam wisps above Hanoi sidewalk food carts (xe đẩy ẩm thực đêm)
    for (let i = 0; i < steamPuffs.length; i += 1) {
      const sp = steamPuffs[i];
      const cycle = (villageClock * sp.speed + sp.phase) % 1;
      sp.sprite.position.y = sp.baseY + cycle * 1.35;
      const sc = 0.42 + cycle * 0.78;
      sp.sprite.scale.set(sc, sc, 1);
      (sp.sprite.material as THREE.SpriteMaterial).opacity = Math.sin(cycle * Math.PI) * 0.34;
    }
  };

  // =========================================================================
  // 5. AUTHENTIC HANOI "36 PHỐ PHƯỜNG" TOWNHOUSES & LIVING SIDEWALK VIGNETTES
  //    (Green louvered shutters, colorful cloth awnings, Vietnamese flags, balcony
  //     flower boxes, CHÚC MỪNG NĂM MỚI banners, 36 guild street plaques, fairy lights,
  //     sidewalk flower/kumquat stalls, steaming food carts with red plastic stools,
  //     and sidewalk Ông Đồ calligraphy tables!)
  // =========================================================================
  type SidewalkPropKind = 'flower-stall' | 'food-cart' | 'calligraphy' | 'tea-bench';
  interface HouseOptions {
    width: number;
    depth: number;
    stories: 1 | 2;
    wallVariant: 'ochre' | 'ivory' | 'terracotta';
    streetIdx: number; // 0..35 -> maps to exact guild name in THIRTY_SIX_STREETS atlas!
    awningVariant?: 'crimson' | 'teal' | 'ochre' | 'tile';
    hasFlag?: boolean;
    hasTetBanner?: boolean;
    signTex?: THREE.Texture;
    lanternCount?: number;
    hasShopBench?: boolean;
    sidewalkProp?: SidewalkPropKind;
  }

  const sharedKumquatPotGeo = new THREE.CylinderGeometry(0.24, 0.18, 0.34, 8);
  const sharedKumquatBushGeo = new THREE.SphereGeometry(0.32, 8, 7);
  const sharedKumquatFruitGeo = new THREE.SphereGeometry(0.055, 5, 5);
  const sharedBalusterGeo = new THREE.CylinderGeometry(0.032, 0.038, 0.62, 6);
  const sharedFlowerDomeGeo = new THREE.SphereGeometry(0.24, 7, 6);
  const sharedFlowerPotGeo = new THREE.CylinderGeometry(0.18, 0.13, 0.24, 7);
  const sharedStoolTopGeo = new THREE.BoxGeometry(0.32, 0.06, 0.32);
  const sharedStoolLegGeo = new THREE.BoxGeometry(0.28, 0.34, 0.28);
  const sharedWheelGeo = new THREE.TorusGeometry(0.2, 0.04, 6, 10);

  /** Create a plane geometry whose UVs cleanly slice cell `streetIdx` (0..35) from the 6×6 street plaque atlas */
  const createStreetPlaqueGeometry = (streetIdx: number): THREE.PlaneGeometry => {
    const geo = new THREE.PlaneGeometry(1.42, 0.56);
    const idx = ((streetIdx % 36) + 36) % 36;
    const col = idx % 6;
    const row = Math.floor(idx / 6);
    const u0 = col / 6;
    const u1 = (col + 1) / 6;
    // Canvas row 0 is at top (V = 1.0), row 5 is at bottom (V = 0.0)
    const v1 = 1 - row / 6 - 0.015;
    const v0 = 1 - (row + 1) / 6 + 0.015;
    const uv = geo.attributes.uv as THREE.BufferAttribute;
    uv.setXY(0, u0 + 0.008, v1);
    uv.setXY(1, u1 - 0.008, v1);
    uv.setXY(2, u0 + 0.008, v0);
    uv.setXY(3, u1 - 0.008, v0);
    uv.needsUpdate = true;
    return geo;
  };

  /** Reusable glowing pink-red 3D Lotus Lantern (Đèn Lồng Hoa Sen) straight from the reference streetscape */
  const buildOverheadLotusLantern = (scale = 0.58): THREE.Group => {
    const lg = new THREE.Group();
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 7), flowerYellowMat);
    lg.add(core);
    for (let p = 0; p < 6; p += 1) {
      const a = (p / 6) * Math.PI * 2;
      const petal = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.44, 4), lotusLanternMat);
      petal.position.set(Math.cos(a) * 0.2, 0.08, Math.sin(a) * 0.2);
      petal.rotation.z = -Math.cos(a) * 0.52;
      petal.rotation.x = Math.sin(a) * 0.52;
      lg.add(petal);
    }
    const tassel = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.36, 5), goldAccentMat);
    tassel.position.y = -0.36;
    lg.add(tassel);
    const halo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: warmGlowTex,
        color: 0xff85a8,
        transparent: true,
        opacity: 0.72,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    halo.scale.set(2.4, 2.4, 1);
    lg.add(halo);
    lg.scale.setScalar(scale);
    return lg;
  };

  const buildMiniKumquatPlanter = (): THREE.Group => {
    const g = new THREE.Group();
    const pot = new THREE.Mesh(sharedKumquatPotGeo, lacquerRedMat);
    pot.position.y = 0.17;
    g.add(pot);
    const bush = new THREE.Mesh(sharedKumquatBushGeo, gardenGrassMat);
    bush.position.y = 0.54;
    bush.scale.set(1, 1.15, 1);
    g.add(bush);
    for (let k = 0; k < 5; k += 1) {
      const a = (k / 5) * Math.PI * 2;
      const fruit = new THREE.Mesh(sharedKumquatFruitGeo, kumquatOrangeMat);
      fruit.position.set(Math.cos(a) * 0.26, 0.48 + (k % 2) * 0.14, Math.sin(a) * 0.26);
      g.add(fruit);
    }
    return g;
  };

  /** Sidewalk Tet Flower & Kumquat Display Stall (Sạp Hoa Cúc Vàng, Đào Phai & Quất Cảnh) */
  const buildSidewalkFlowerStall = (): THREE.Group => {
    const g = new THREE.Group();
    // 2-tier wooden display steps
    const stepLow = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.32, 0.75), woodPlankMat);
    stepLow.position.set(0, 0.16, 0.22);
    g.add(stepLow);
    const stepHigh = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.62, 0.46), woodPlankMat);
    stepHigh.position.set(0, 0.31, -0.25);
    g.add(stepHigh);

    const flowerMats = [flowerYellowMat, flowerPinkMat, flowerWhiteMat, flowerRedMat, flowerYellowMat];
    // Upper tier bright chrysanthemum & peach blossom pots
    for (let i = 0; i < 4; i += 1) {
      const fx = -0.78 + i * 0.52;
      const pot = new THREE.Mesh(sharedFlowerPotGeo, lacquerRedMat);
      pot.position.set(fx, 0.74, -0.24);
      g.add(pot);
      const bloom = new THREE.Mesh(sharedFlowerDomeGeo, flowerMats[i]);
      bloom.position.set(fx, 0.96, -0.24);
      bloom.scale.set(1.1, 0.85, 1.1);
      g.add(bloom);
    }
    // Lower tier golden marigolds & daisies
    for (let i = 0; i < 4; i += 1) {
      const fx = -0.78 + i * 0.52;
      const pot = new THREE.Mesh(sharedFlowerPotGeo, stoneQuayMat);
      pot.position.set(fx, 0.44, 0.28);
      g.add(pot);
      const bloom = new THREE.Mesh(sharedFlowerDomeGeo, flowerMats[(i + 2) % flowerMats.length]);
      bloom.position.set(fx, 0.64, 0.28);
      g.add(bloom);
    }
    // Tall pink Hoa Đào vase on one side
    const vase = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.52, 7), lacquerRedMat);
    vase.position.set(-1.26, 0.26, 0);
    g.add(vase);
    const sprig = new THREE.Mesh(new THREE.SphereGeometry(0.42, 7, 6), flowerPinkMat);
    sprig.position.set(-1.26, 0.88, 0);
    sprig.scale.set(0.95, 1.25, 0.95);
    g.add(sprig);
    return g;
  };

  /** Steaming Hanoi Night Street Food Cart (Xe Đẩy Ẩm Thực + Ghế Nhựa Đỏ + Khói Nóng) */
  const buildSidewalkFoodCart = (): THREE.Group => {
    const g = new THREE.Group();
    // Metal pushcart lower body
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.72, 0.78), steelCartMat);
    base.position.set(0, 0.56, 0);
    g.add(base);
    // Warm backlit glass showcase filled with golden Tet snacks
    const showcase = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.58, 0.66), cartWarmGlassMat);
    showcase.position.set(0, 1.2, 0);
    g.add(showcase);
    // 4 thin corner roof posts + pitched corrugated mini-roof
    [[-0.62, -0.34], [0.62, -0.34], [-0.62, 0.34], [0.62, 0.34]].forEach(([px, pz]) => {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.95, 5), woodDarkMat);
      pole.position.set(px, 1.38, pz);
      g.add(pole);
    });
    const miniRoof = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.1, 1.02), roofMat);
    miniRoof.position.set(0, 1.92, 0);
    miniRoof.rotation.x = 0.16;
    g.add(miniRoof);
    // Two side wheels
    [-0.44, 0.44].forEach((wx) => {
      const wh = new THREE.Mesh(sharedWheelGeo, woodDarkMat);
      wh.position.set(wx, 0.22, 0.42);
      g.add(wh);
    });
    // Iconic Hanoi red plastic sidewalk stools (ghế nhựa đỏ vỉa hè!)
    [0.98, 1.44].forEach((sx, sIdx) => {
      const leg = new THREE.Mesh(sharedStoolLegGeo, plasticRedStoolMat);
      leg.position.set(sx, 0.17, sIdx === 0 ? 0.18 : -0.14);
      g.add(leg);
      const top = new THREE.Mesh(sharedStoolTopGeo, plasticRedStoolMat);
      top.position.set(sx, 0.36, sIdx === 0 ? 0.18 : -0.14);
      g.add(top);
    });
    // 2 gentle rising translucent steam puffs above the hot cart
    for (let s = 0; s < 2; s += 1) {
      const puffMat = new THREE.SpriteMaterial({
        map: warmGlowTex,
        color: 0xfff5e4,
        transparent: true,
        opacity: 0.28,
        depthWrite: false,
      });
      const puff = new THREE.Sprite(puffMat);
      puff.position.set(-0.18 + s * 0.36, 1.62, 0);
      puff.scale.set(0.55, 0.55, 1);
      g.add(puff);
      steamPuffs.push({
        sprite: puff,
        baseY: 1.56,
        phase: s * 0.5 + Math.random() * 0.5,
        speed: 0.42 + s * 0.1,
      });
    }
    return g;
  };

  /** Sidewalk Ông Đồ Calligraphy Table (Bàn Ông Đồ Trải Khăn Đỏ + Liễn Chữ) */
  const buildSidewalkCalligraphyTable = (): THREE.Group => {
    const g = new THREE.Group();
    const desk = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.72, 0.78), woodPlankMat);
    desk.position.set(0, 0.36, 0);
    g.add(desk);
    const redCloth = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.04, 0.86), lacquerRedMat);
    redCloth.position.set(0, 0.74, 0);
    g.add(redCloth);
    const paper = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 0.44), flowerWhiteMat);
    paper.rotation.x = -Math.PI / 2;
    paper.position.set(0, 0.77, 0);
    g.add(paper);
    const brushJar = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.22, 6), woodDarkMat);
    brushJar.position.set(-0.56, 0.83, -0.18);
    g.add(brushJar);
    const chair = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.46, 0.44), woodDarkMat);
    chair.position.set(0, 0.23, -0.66);
    g.add(chair);
    return g;
  };

  const buildAncientHouse = (opts: HouseOptions): THREE.Group => {
    const house = new THREE.Group();
    const {
      width,
      depth,
      stories,
      wallVariant,
      streetIdx,
      awningVariant = 'tile',
      hasFlag = true,
      hasTetBanner = false,
      signTex,
      lanternCount = 3,
      sidewalkProp,
    } = opts;
    const floorH = 3.2;
    const totalH = floorH * stories;

    // Carved stone foundation plinth protruding cleanly beneath walls
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(width + 0.34, 0.32, depth + 0.34), stoneQuayMat);
    plinth.position.y = 0.16;
    plinth.receiveShadow = true;
    addOutline(plinth, inkMat, 1.012, 1.08, 1.015);
    house.add(plinth);

    const body = new THREE.Mesh(new THREE.BoxGeometry(width, totalH, depth), wallMats[wallVariant]);
    body.position.y = totalH * 0.5 + 0.12;
    body.receiveShadow = true;
    addOutline(body, inkMat, 1.014, 1.01, 1.014);
    house.add(body);

    const frontZ = depth * 0.5;
    const eaveY = floorH + 0.05;
    const eaveDepth = 1.68;

    // Decorative Hanoi colonial horizontal floor cornice molding between 1st & 2nd floor
    const cornice = new THREE.Mesh(new THREE.BoxGeometry(width + 0.24, 0.14, depth + 0.16), stoneQuayMat);
    cornice.position.y = floorH + 0.16;
    house.add(cornice);

    // Carved stone entrance threshold step in front of doorway
    const step = new THREE.Mesh(new THREE.BoxGeometry(Math.min(3.2, width * 0.52), 0.18, 0.72), stoneQuayMat);
    step.position.set(0, 0.09, frontZ + 0.36);
    house.add(step);

    // Overhanging Shopfront Canopy: either Colorful Cloth Awning (red/teal/ochre) OR Classic Yin-Yang Tiled Veranda!
    const canopyMat = awningVariant === 'tile' ? roofMat : awningMats[awningVariant];
    const eave = new THREE.Mesh(new THREE.BoxGeometry(width + 0.56, 0.14, eaveDepth), canopyMat);
    eave.position.set(0, eaveY, frontZ + eaveDepth * 0.44);
    eave.rotation.x = 0.3;
    addOutline(eave, inkMat, 1.015, 1.2, 1.04);
    house.add(eave);

    const eaveBeam = new THREE.Mesh(new THREE.BoxGeometry(width + 0.36, 0.13, 0.15), lacquerRedMat);
    eaveBeam.position.set(0, eaveY - 0.24, frontZ + eaveDepth * 0.78);
    house.add(eaveBeam);

    // Exposed dark timber veranda pillars + carved lacquer knee braces (kèo gỗ)
    [-width * 0.45, width * 0.45].forEach((px) => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.17, floorH - 0.2, 0.17), woodDarkMat);
      post.position.set(px, (floorH - 0.2) * 0.5, frontZ + eaveDepth * 0.78);
      addOutline(post, inkMat, 1.12, 1.01, 1.12);
      house.add(post);

      const brace = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.48, 0.1), lacquerRedMat);
      brace.position.set(px, eaveY - 0.44, frontZ + eaveDepth * 0.64);
      brace.rotation.x = 0.68;
      house.add(brace);
    });

    // Warm lantern-lit recessed shop doorway + carved timber lintel + painted red Tet couplets
    const doorW = Math.min(2.75, width * 0.44);
    const door = new THREE.Mesh(new THREE.PlaneGeometry(doorW, 2.38), windowGlowMat);
    door.position.set(0, 1.36, frontZ + 0.04);
    house.add(door);

    const doorLintel = new THREE.Mesh(new THREE.BoxGeometry(doorW + 0.42, 0.16, 0.16), woodDarkMat);
    doorLintel.position.set(0, 2.58, frontZ + 0.08);
    house.add(doorLintel);

    const leftCouplet = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 1.98), coupletLeftMat);
    leftCouplet.position.set(-doorW * 0.5 - 0.26, 1.48, frontZ + 0.05);
    house.add(leftCouplet);

    const rightCouplet = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 1.98), coupletRightMat);
    rightCouplet.position.set(doorW * 0.5 + 0.26, 1.48, frontZ + 0.05);
    house.add(rightCouplet);

    // Festive red diamond "Phúc" hanging charms flanking the awning (straight from reference photo!)
    [-doorW * 0.5 - 0.45, doorW * 0.5 + 0.45].forEach((dx) => {
      const charm = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.26, 0.03), lacquerRedMat);
      charm.position.set(dx, 2.36, frontZ + 0.92);
      charm.rotation.z = Math.PI / 4;
      house.add(charm);
    });

    // Iconic Blue-and-White Enamel Hanoi Street Name Plaque ("PHỐ HÀNG ...") mounted cleanly on the facade corner!
    const plaqueGeo = createStreetPlaqueGeometry(streetIdx);
    const plaque = new THREE.Mesh(plaqueGeo, plaqueAtlasMat);
    plaque.position.set(-width * 0.34, 2.74, frontZ + 0.08);
    house.add(plaque);

    // Festive Red "CHÚC MỪNG NĂM MỚI" Horizontal Doorway Banner (alternating with custom shop signs)
    if (signTex) {
      const sign = new THREE.Mesh(
        new THREE.BoxGeometry(2.85, 0.86, 0.12),
        new THREE.MeshBasicMaterial({ map: signTex }),
      );
      sign.position.set(0, eaveY + 0.22, frontZ + eaveDepth * 0.86);
      addOutline(sign, inkMat, 1.04, 1.08, 1.22);
      house.add(sign);
    } else if (hasTetBanner) {
      const banner = new THREE.Mesh(new THREE.PlaneGeometry(2.85, 0.62), tetBannerMat);
      banner.position.set(0, eaveY - 0.14, frontZ + eaveDepth * 0.88);
      house.add(banner);
    }

    // Pair of potted golden Kumquat trees (Quất Tết) flanking the doorway when no big sidewalk stall replaces them
    if (!sidewalkProp || sidewalkProp === 'tea-bench') {
      [-width * 0.35, width * 0.35].forEach((kx) => {
        const kPot = buildMiniKumquatPlanter();
        kPot.position.set(kx, 0, frontZ + 1.02);
        house.add(kPot);
      });
    } else {
      const kPot = buildMiniKumquatPlanter();
      kPot.position.set(width * 0.38, 0, frontZ + 0.98);
      house.add(kPot);
    }

    // Ground-floor shuttered windows with iconic Hanoi forest-green louvered shutters
    if (width >= 6.2) {
      [-width * 0.36, width * 0.36].forEach((wx) => {
        const win = new THREE.Mesh(new THREE.PlaneGeometry(1.12, 1.32), windowGlowMat);
        win.position.set(wx, 1.62, frontZ + 0.04);
        house.add(win);

        const sill = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.1, 0.2), woodDarkMat);
        sill.position.set(wx, 0.94, frontZ + 0.09);
        house.add(sill);

        [-0.64, 0.64].forEach((sx) => {
          const shutter = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.32, 0.07), greenShutterMat);
          shutter.position.set(wx + sx, 1.62, frontZ + 0.06);
          house.add(shutter);
        });
      });
    }

    if (stories === 2) {
      const balY = floorH + 0.24;
      const balW = width - 0.45;
      const balcony = new THREE.Mesh(new THREE.BoxGeometry(balW, 0.16, 1.18), woodPlankMat);
      balcony.position.set(0, balY, frontZ + 0.56);
      addOutline(balcony, inkMat, 1.015, 1.15, 1.03);
      house.add(balcony);

      // Ornate turned wooden balcony balustrade (lan can con tiện)
      const topRail = new THREE.Mesh(new THREE.BoxGeometry(balW, 0.1, 0.12), woodDarkMat);
      topRail.position.set(0, balY + 0.72, frontZ + 1.06);
      house.add(topRail);

      const botRail = new THREE.Mesh(new THREE.BoxGeometry(balW, 0.08, 0.1), woodDarkMat);
      botRail.position.set(0, balY + 0.12, frontZ + 1.06);
      house.add(botRail);

      const balCount = Math.max(6, Math.floor(balW * 1.4));
      for (let b = 0; b <= balCount; b += 1) {
        const bx = (b / balCount - 0.5) * (balW - 0.2);
        const spindle = new THREE.Mesh(sharedBalusterGeo, woodShutterMat);
        spindle.position.set(bx, balY + 0.42, frontZ + 1.06);
        house.add(spindle);
      }

      // Lush 2nd-floor Balcony Flower Boxes overflowing with greenery & bright Tet blooms (straight from reference!)
      [-balW * 0.28, balW * 0.28].forEach((fbx, fbIdx) => {
        const box = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.24, 0.26), woodDarkMat);
        box.position.set(fbx, balY + 0.74, frontZ + 1.12);
        house.add(box);
        const foliage = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.24, 0.34), gardenGrassMat);
        foliage.position.set(fbx, balY + 0.9, frontZ + 1.14);
        house.add(foliage);
        for (let bl = 0; bl < 3; bl += 1) {
          const dot = new THREE.Mesh(
            sharedKumquatFruitGeo,
            (bl + fbIdx) % 2 === 0 ? flowerYellowMat : flowerPinkMat,
          );
          dot.scale.setScalar(1.7);
          dot.position.set(fbx - 0.45 + bl * 0.45, balY + 1.04, frontZ + 1.18);
          house.add(dot);
        }
      });

      // Diagonal Vietnamese National Flag (Cờ Đỏ Sao Vàng) proudly flying from the 2nd-floor balcony!
      if (hasFlag) {
        const flagSide = streetIdx % 2 === 0 ? 1 : -1;
        const flagGroup = new THREE.Group();
        flagGroup.position.set(flagSide * (balW * 0.32), balY + 0.78, frontZ + 1.08);
        flagGroup.rotation.x = 0.52;
        flagGroup.rotation.z = -flagSide * 0.28;

        const flagPole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.032, 1.85, 6), goldAccentMat);
        flagPole.position.y = 0.92;
        flagGroup.add(flagPole);

        const flagCloth = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 0.8), vietnamFlagMat);
        flagCloth.position.set(flagSide * 0.58, 1.42, 0);
        flagGroup.add(flagCloth);
        house.add(flagGroup);
      }

      // 2nd-floor windows flanked by ICONIC Hanoi forest-green wooden louvered shutters (cửa chớp xanh lá!)
      const winCount = width >= 6.5 ? 3 : 2;
      for (let w = 0; w < winCount; w += 1) {
        const wx = (w / (winCount - 1) - 0.5) * (width * 0.58);
        const uWin = new THREE.Mesh(new THREE.PlaneGeometry(1.16, 1.52), windowGlowMat);
        uWin.position.set(wx, floorH + 1.68, frontZ + 0.04);
        house.add(uWin);

        const uSill = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.1, 0.18), woodDarkMat);
        uSill.position.set(wx, floorH + 0.9, frontZ + 0.08);
        house.add(uSill);

        [-0.68, 0.68].forEach((sx) => {
          const shutter = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.52, 0.07), greenShutterMat);
          shutter.position.set(wx + sx, floorH + 1.68, frontZ + 0.07);
          house.add(shutter);
        });
      }
    }

    // Classic Hanoi Old Quarter Stepped Gable / Colonial Cornice + Yin-Yang Tiled Roof
    const roofH = 2.08;
    const slopeLen = Math.hypot(depth * 0.68, roofH);
    const roofAngle = Math.atan2(roofH, depth * 0.6);

    const frontSlope = new THREE.Mesh(new THREE.BoxGeometry(width + 1.05, 0.22, slopeLen), roofMat);
    frontSlope.position.set(0, totalH + roofH * 0.48 + 0.1, depth * 0.3);
    frontSlope.rotation.x = roofAngle;
    addOutline(frontSlope, inkMat, 1.015, 1.15, 1.02);
    house.add(frontSlope);

    const backSlope = new THREE.Mesh(new THREE.BoxGeometry(width + 1.05, 0.22, slopeLen), roofMat);
    backSlope.position.set(0, totalH + roofH * 0.48 + 0.1, -depth * 0.3);
    backSlope.rotation.x = -roofAngle;
    house.add(backSlope);

    // Classic Hanoi stepped plaster end-gables (tường thu hồi bậc thang đặc trưng nhà ống phố cổ!)
    const gableShape = new THREE.Shape();
    gableShape.moveTo(-depth * 0.52, 0);
    gableShape.lineTo(depth * 0.52, 0);
    gableShape.lineTo(0, roofH + 0.24);
    gableShape.closePath();
    const gableGeo = new THREE.ShapeGeometry(gableShape);
    [-width * 0.5, width * 0.5].forEach((gx) => {
      const gable = new THREE.Mesh(gableGeo, wallMats[wallVariant]);
      gable.rotation.y = Math.PI / 2;
      gable.position.set(gx, totalH + 0.12, 0);
      house.add(gable);
    });

    const ridge = new THREE.Mesh(new THREE.BoxGeometry(width + 1.25, 0.26, 0.28), lacquerRedMat);
    ridge.position.set(0, totalH + roofH + 0.16, 0);
    addOutline(ridge, inkMat, 1.02, 1.15, 1.15);
    house.add(ridge);

    const peakJewel = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), goldAccentMat);
    peakJewel.position.set(0, totalH + roofH + 0.42, 0);
    house.add(peakJewel);

    [-width * 0.5 - 0.55, width * 0.5 + 0.55].forEach((fx) => {
      const finial = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.56, 5), goldAccentMat);
      finial.position.set(fx, totalH + roofH + 0.38, 0);
      finial.rotation.z = fx < 0 ? 0.42 : -0.42;
      house.add(finial);
    });

    // Hanging glowing crimson & gold silk lanterns under shopfront awning
    for (let l = 0; l < lanternCount; l += 1) {
      const lx = lanternCount === 1 ? 0 : (l / (lanternCount - 1) - 0.5) * (width * 0.78);
      const lp = new THREE.Group();
      lp.position.set(lx, eaveY - 0.25, frontZ + eaveDepth * 0.86);
      const lan = buildLantern(
        l % 2 === 0 ? silkCrimsonTex : silkAmberTex,
        warmGlowTex,
        celGradientMap,
        inkMat,
        0.48,
      );
      lan.position.y = -0.34;
      lp.add(lan);
      house.add(lp);
    }

    // Living Sidewalk Vignette (Flower Stall / Steaming Food Cart / Ông Đồ Desk / Tea Bench)
    const propKind: SidewalkPropKind | undefined =
      sidewalkProp || (opts.hasShopBench ? 'tea-bench' : undefined);
    if (propKind === 'flower-stall') {
      const stall = buildSidewalkFlowerStall();
      stall.position.set(-width * 0.22, 0, frontZ + 1.52);
      house.add(stall);
    } else if (propKind === 'food-cart') {
      const cart = buildSidewalkFoodCart();
      cart.position.set(-width * 0.16, 0, frontZ + 1.62);
      house.add(cart);
    } else if (propKind === 'calligraphy') {
      const desk = buildSidewalkCalligraphyTable();
      desk.position.set(-width * 0.18, 0, frontZ + 1.55);
      house.add(desk);
    } else if (propKind === 'tea-bench') {
      const table = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.62, 0.7), woodPlankMat);
      table.position.set(-width * 0.24, 0.31, frontZ + 1.5);
      house.add(table);
      [-0.45, 0.45].forEach((sx) => {
        const stool = new THREE.Mesh(sharedStoolLegGeo, plasticRedStoolMat);
        stool.position.set(-width * 0.24 + sx, 0.17, frontZ + 2.08);
        house.add(stool);
      });
    }

    return house;
  };

  /** Helper to place a townhouse, register solid collider, and populate warm fairy-light bulbs along its eaves! */
  const placeGuildHouse = (cfg: HouseOptions & { x: number; z: number; rotY: number }) => {
    const h = buildAncientHouse(cfg);
    h.position.set(cfg.x, 0, cfg.z);
    h.rotation.y = cfg.rotY;
    villageGroup.add(h);
    addBoxCollider(cfg.x, cfg.z, cfg.width + 0.3, cfg.depth + 0.9, cfg.rotY);

    // Record golden warm fairy-light bulb coordinates along 1st-floor awning lip & 2nd-floor roof eave
    const cosR = Math.cos(cfg.rotY);
    const sinR = Math.sin(cfg.rotY);
    const frontLocalZ = cfg.depth * 0.5 + 1.46;
    const bulbCols = 7;
    for (let b = 0; b < bulbCols; b += 1) {
      const lx = (b / (bulbCols - 1) - 0.5) * (cfg.width * 0.92);
      const wx = cfg.x + lx * cosR + frontLocalZ * sinR;
      const wz = cfg.z - lx * sinR + frontLocalZ * cosR;
      const sag = Math.sin((b / (bulbCols - 1)) * Math.PI) * 0.16;
      fairyLightPositions.push(wx, 3.0 - sag, wz);
      if (cfg.stories === 2 && b % 2 === 0) {
        const upperZ = cfg.depth * 0.5 + 0.95;
        fairyLightPositions.push(
          cfg.x + lx * cosR + upperZ * sinR,
          6.22 - sag * 0.6,
          cfg.z - lx * sinR + upperZ * cosR,
        );
      }
    }
  };

  // Place 20 authentic Hanoi Old Quarter Guild Townhouses on NORTH BANK (streetIdx 0..19)
  const houseConfigs: (HouseOptions & { x: number; z: number; rotY: number })[] = [
    // Inner North Row flanking Cổng Tam Quan (Phố Hàng Mã · Hàng Đào · Hàng Bạc · Hàng Ngang)
    { x: -17.4, z: -17.4, rotY: 0, width: 7.0, depth: 5.0, stories: 2, wallVariant: 'terracotta', streetIdx: 0, awningVariant: 'crimson', hasFlag: true, hasTetBanner: true, lanternCount: 4, sidewalkProp: 'flower-stall' },
    { x: -9.8, z: -17.4, rotY: 0, width: 7.4, depth: 5.0, stories: 2, wallVariant: 'ochre', streetIdx: 1, awningVariant: 'teal', hasFlag: true, hasTetBanner: true, lanternCount: 4, sidewalkProp: 'food-cart' },
    { x: 9.8, z: -17.4, rotY: 0, width: 7.4, depth: 5.0, stories: 2, wallVariant: 'ivory', streetIdx: 2, awningVariant: 'crimson', hasFlag: true, hasTetBanner: true, lanternCount: 4, sidewalkProp: 'flower-stall' },
    { x: 17.4, z: -17.4, rotY: 0, width: 7.0, depth: 5.0, stories: 2, wallVariant: 'ochre', streetIdx: 3, awningVariant: 'ochre', hasFlag: true, lanternCount: 4, sidewalkProp: 'tea-bench' },
    // North Avenue flanking Miếu Gieo Quẻ (Phố Hàng Lược · Hàng Buồm · Hàng Trống · Hàng Gai)
    { x: -9.6, z: -24.2, rotY: Math.PI / 2, width: 6.6, depth: 4.8, stories: 2, wallVariant: 'ochre', streetIdx: 4, awningVariant: 'crimson', hasFlag: true, lanternCount: 3, sidewalkProp: 'flower-stall' },
    { x: -9.6, z: -31.2, rotY: Math.PI / 2, width: 6.6, depth: 4.8, stories: 2, wallVariant: 'terracotta', streetIdx: 5, awningVariant: 'teal', hasFlag: true, lanternCount: 3 },
    { x: 9.6, z: -24.2, rotY: -Math.PI / 2, width: 6.6, depth: 4.8, stories: 2, wallVariant: 'ivory', streetIdx: 6, awningVariant: 'ochre', hasFlag: true, lanternCount: 3, sidewalkProp: 'calligraphy' },
    { x: 9.6, z: -31.2, rotY: -Math.PI / 2, width: 6.6, depth: 4.8, stories: 2, wallVariant: 'ochre', streetIdx: 7, awningVariant: 'crimson', hasFlag: true, lanternCount: 3 },
    // East Row bordering East Bridge Street (Phố Hàng Bông · Hàng Đường) — clear of x = 17.5 street!
    { x: 22.8, z: -7.2, rotY: -Math.PI / 2, width: 6.8, depth: 4.8, stories: 2, wallVariant: 'ochre', streetIdx: 8, awningVariant: 'crimson', hasFlag: true, signTex: signLanternTex, lanternCount: 4, sidewalkProp: 'flower-stall' },
    { x: 22.8, z: 6.0, rotY: -Math.PI / 2, width: 6.8, depth: 4.8, stories: 2, wallVariant: 'terracotta', streetIdx: 9, awningVariant: 'teal', hasFlag: true, signTex: signTeaTex, lanternCount: 4, sidewalkProp: 'food-cart' },
    // Outer East Guild Street Row (Phố Hàng Tre · Hàng Quạt · Hàng Chiếu)
    { x: 31.8, z: 6.4, rotY: 0, width: 7.2, depth: 4.8, stories: 2, wallVariant: 'ivory', streetIdx: 10, awningVariant: 'ochre', hasFlag: true, hasTetBanner: true, lanternCount: 3, sidewalkProp: 'flower-stall' },
    { x: 39.2, z: 6.4, rotY: 0, width: 7.0, depth: 4.8, stories: 2, wallVariant: 'ochre', streetIdx: 11, awningVariant: 'crimson', hasFlag: true, lanternCount: 3 },
    { x: 38.8, z: -4.6, rotY: -Math.PI / 2, width: 7.2, depth: 4.8, stories: 2, wallVariant: 'terracotta', streetIdx: 12, awningVariant: 'teal', hasFlag: true, lanternCount: 3, sidewalkProp: 'food-cart' },
    // West Row bordering West Bridge Street (Phố Hàng Khay · Hàng Điếu / Phố Ông Đồ)
    { x: -18.8, z: -7.2, rotY: Math.PI / 2, width: 6.8, depth: 4.8, stories: 2, wallVariant: 'ochre', streetIdx: 13, awningVariant: 'tile', hasFlag: true, signTex: signCalligraphyTex, lanternCount: 4, sidewalkProp: 'calligraphy' },
    { x: -18.8, z: 6.0, rotY: Math.PI / 2, width: 6.8, depth: 4.8, stories: 2, wallVariant: 'ivory', streetIdx: 14, awningVariant: 'crimson', hasFlag: true, hasTetBanner: true, lanternCount: 4, sidewalkProp: 'flower-stall' },
    // Outer West Guild Street Row (Phố Hàng Vải · Hàng Cân · Hàng Giầy)
    { x: -31.8, z: 6.4, rotY: 0, width: 7.2, depth: 4.8, stories: 2, wallVariant: 'terracotta', streetIdx: 15, awningVariant: 'teal', hasFlag: true, hasTetBanner: true, lanternCount: 3, sidewalkProp: 'food-cart' },
    { x: -39.2, z: 6.4, rotY: 0, width: 7.0, depth: 4.8, stories: 2, wallVariant: 'ochre', streetIdx: 16, awningVariant: 'ochre', hasFlag: true, lanternCount: 3 },
    { x: -38.8, z: -4.6, rotY: Math.PI / 2, width: 7.2, depth: 4.8, stories: 2, wallVariant: 'ivory', streetIdx: 17, awningVariant: 'crimson', hasFlag: true, lanternCount: 3, sidewalkProp: 'flower-stall' },
    // Far North Framing Row (Phố Hàng Mắm · Hàng Muối)
    { x: -24.5, z: -36.6, rotY: 0, width: 8.0, depth: 5.0, stories: 2, wallVariant: 'ochre', streetIdx: 18, awningVariant: 'crimson', hasFlag: true, lanternCount: 3 },
    { x: 24.5, z: -36.6, rotY: 0, width: 8.0, depth: 5.0, stories: 2, wallVariant: 'terracotta', streetIdx: 19, awningVariant: 'teal', hasFlag: true, lanternCount: 3 },
  ];

  houseConfigs.forEach(placeGuildHouse);

  // --- Center-North Ceremonial Town Gate (Cổng Tam Quan Phố Cổ SSC at (0, 0, -17.6)) ---
  const gateGroup = new THREE.Group();
  gateGroup.position.set(0, 0, -17.6);
  villageGroup.add(gateGroup);

  [-3.1, 3.1].forEach((gx) => {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.76, 4.8, 0.76), lacquerRedMat);
    pillar.position.set(gx, 2.4, 0);
    addOutline(pillar, inkMat, 1.07, 1.01, 1.07);
    gateGroup.add(pillar);
    addBoxCollider(gx, -17.6, 1.0, 1.0);

    const base = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.65, 1.04), stoneQuayMat);
    base.position.set(gx, 0.325, 0);
    gateGroup.add(base);
  });

  const gateLint = new THREE.Mesh(new THREE.BoxGeometry(7.4, 0.64, 0.76), lacquerRedMat);
  gateLint.position.set(0, 4.6, 0);
  addOutline(gateLint, inkMat, 1.02, 1.08, 1.08);
  gateGroup.add(gateLint);

  const gateSign = new THREE.Mesh(
    new THREE.BoxGeometry(4.0, 1.04, 0.14),
    new THREE.MeshBasicMaterial({ map: signGateTex }),
  );
  gateSign.position.set(0, 4.7, 0.44);
  addOutline(gateSign, inkMat, 1.03, 1.06, 1.2);
  gateGroup.add(gateSign);

  const gateRoof1 = new THREE.Mesh(new THREE.ConeGeometry(5.4, 1.48, 4), roofMat);
  gateRoof1.rotation.y = Math.PI / 4;
  gateRoof1.scale.set(1.25, 1, 0.62);
  gateRoof1.position.set(0, 5.65, 0);
  addOutline(gateRoof1, inkMat, 1.03, 1.06, 1.03);
  gateGroup.add(gateRoof1);

  const gateRoof2 = new THREE.Mesh(new THREE.ConeGeometry(3.4, 1.25, 4), roofMat);
  gateRoof2.rotation.y = Math.PI / 4;
  gateRoof2.scale.set(1.22, 1, 0.62);
  gateRoof2.position.set(0, 6.68, 0);
  addOutline(gateRoof2, inkMat, 1.04, 1.06, 1.04);
  gateGroup.add(gateRoof2);

  [-2.5, 2.5].forEach((gx, idx) => {
    const lp = new THREE.Group();
    lp.position.set(gx, 4.25, 0.56);
    const lan = buildLantern(silkCrimsonTex, warmGlowTex, celGradientMap, inkMat, 0.62);
    lan.position.y = -0.45;
    lp.add(lan);
    gateGroup.add(lp);
    hangingLanterns.push({ group: lp, phase: idx * 2.1 });
  });

  // --- Dedicated Miếu Gieo Quẻ Đầu Xuân (North End at (0, 0, -32.2)) ---
  const fortuneShrine = buildAncientHouse({
    width: 8.4,
    depth: 5.4,
    stories: 2,
    wallVariant: 'terracotta',
    streetIdx: 4,
    awningVariant: 'tile',
    hasFlag: true,
    signTex: signShrineTex,
    lanternCount: 5,
  });
  fortuneShrine.position.set(0, 0, -32.8);
  villageGroup.add(fortuneShrine);
  addBoxCollider(0, -32.8, 8.8, 6.2);

  // =========================================================================
  // 6. NORTHEAST TET MARKET & XÓC ĐĨA DISTRICT (around x=28, z=-18)
  // =========================================================================
  const marketGroup = new THREE.Group();
  marketGroup.position.set(28.5, 0, -18.5);
  villageGroup.add(marketGroup);

  const buildMarketStall = (
    sx: number,
    sz: number,
    rotY: number,
    kind: 'banhchung' | 'melon' | 'lantern',
  ) => {
    const stall = new THREE.Group();
    stall.position.set(sx, 0, sz);
    stall.rotation.y = rotY;

    [-1.7, 1.7].forEach((px) => {
      [-1.0, 1.0].forEach((pz) => {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 2.8, 7), woodDarkMat);
        post.position.set(px, 1.4, pz);
        stall.add(post);
      });
    });

    const awning = new THREE.Mesh(new THREE.BoxGeometry(4.1, 0.16, 2.8), roofMat);
    awning.position.set(0, 2.88, 0);
    awning.rotation.x = 0.18;
    addOutline(awning, inkMat, 1.02, 1.15, 1.03);
    stall.add(awning);

    const counter = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.92, 1.15), woodPlankMat);
    counter.position.set(0, 0.46, 0.3);
    addOutline(counter, inkMat, 1.02, 1.06, 1.04);
    stall.add(counter);

    if (kind === 'banhchung') {
      for (let i = 0; i < 6; i += 1) {
        const bc = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.16, 0.46), banhChungMat);
        bc.position.set(-1.1 + (i % 3) * 0.65, 1.0 + Math.floor(i / 3) * 0.17, 0.3);
        addOutline(bc, inkMat, 1.06, 1.12, 1.06);
        stall.add(bc);
      }
      const sign = new THREE.Mesh(
        new THREE.BoxGeometry(2.6, 0.76, 0.08),
        new THREE.MeshBasicMaterial({ map: signMarketTex }),
      );
      sign.position.set(0, 2.48, 1.1);
      stall.add(sign);
    } else if (kind === 'melon') {
      for (let i = 0; i < 5; i += 1) {
        const wm = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 8), watermelonMat);
        wm.position.set(-1.1 + i * 0.55, 1.12, 0.3 + (i % 2) * 0.18);
        addOutline(wm, inkMat, 1.07);
        stall.add(wm);
      }
    } else {
      [-1.2, -0.4, 0.4, 1.2].forEach((lx, idx) => {
        const lp = new THREE.Group();
        lp.position.set(lx, 2.55, 0.95);
        const lan = buildLantern(
          idx % 2 === 0 ? silkCrimsonTex : silkAmberTex,
          warmGlowTex,
          celGradientMap,
          inkMat,
          0.42,
        );
        lan.position.y = -0.34;
        lp.add(lan);
        stall.add(lp);
      });
    }

    [-1.4, 1.4].forEach((lx, idx) => {
      const lp = new THREE.Group();
      lp.position.set(lx, 2.68, 1.15);
      const lan = buildLantern(
        idx === 0 ? silkAmberTex : silkCrimsonTex,
        warmGlowTex,
        celGradientMap,
        inkMat,
        0.38,
      );
      lan.position.y = -0.3;
      lp.add(lan);
      stall.add(lp);
    });

    marketGroup.add(stall);
    // Register solid stall collider!
    addBoxCollider(28.5 + sx, -18.5 + sz, 3.8, 2.2, rotY);
  };

  buildMarketStall(-2.6, -4.2, 0.08, 'banhchung');
  buildMarketStall(3.4, -3.2, -0.18, 'melon');
  buildMarketStall(4.5, 4.0, -Math.PI * 0.5, 'lantern');

  // =========================================================================
  // 7. NORTHWEST SPRING BLOSSOM GARDEN & KOI LOTUS POND (around x=-28.5, z=-18.5)
  // =========================================================================
  const gardenGroup = new THREE.Group();
  gardenGroup.position.set(-28.5, 0, -18.5);
  villageGroup.add(gardenGroup);

  const gardenLawn = new THREE.Mesh(new THREE.CylinderGeometry(9.6, 9.8, 0.12, 24), gardenGrassMat);
  gardenLawn.position.y = 0.06;
  gardenGroup.add(gardenLawn);

  // Tranquil Koi Lotus Pond (world center: -29.5, -16.5) + solid pond collider so you walk around it!
  const pondRing = new THREE.Mesh(new THREE.TorusGeometry(3.6, 0.26, 8, 28), stoneQuayMat);
  pondRing.rotation.x = Math.PI / 2;
  pondRing.position.set(-1.0, 0.18, 2.0);
  gardenGroup.add(pondRing);
  addCircleCollider(-29.5, -16.5, 3.7);

  const pondWater = new THREE.Mesh(
    new THREE.CircleGeometry(3.55, 24),
    new THREE.MeshBasicMaterial({ color: 0x25386e }),
  );
  pondWater.rotation.x = -Math.PI / 2;
  pondWater.position.set(-1.0, 0.14, 2.0);
  gardenGroup.add(pondWater);

  // Hexagonal Garden Tea Gazebo (Đình Thưởng Trà)
  const gazebo = new THREE.Group();
  gazebo.position.set(3.0, 0, -3.4);
  const gBase = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.8, 0.36, 6), stoneQuayMat);
  gBase.position.y = 0.18;
  gazebo.add(gBase);
  addCircleCollider(-25.5, -21.9, 2.75);

  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2;
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 3.1, 8), lacquerRedMat);
    col.position.set(Math.cos(a) * 2.15, 1.85, Math.sin(a) * 2.15);
    gazebo.add(col);
  }
  const gRoof = new THREE.Mesh(new THREE.ConeGeometry(3.55, 1.65, 6), roofMat);
  gRoof.position.y = 4.15;
  addOutline(gRoof, inkMat, 1.03, 1.06, 1.03);
  gazebo.add(gRoof);

  const gSign = new THREE.Mesh(
    new THREE.BoxGeometry(2.2, 0.68, 0.08),
    new THREE.MeshBasicMaterial({ map: signGardenTex }),
  );
  gSign.position.set(0, 3.15, 2.18);
  gazebo.add(gSign);

  const gLan = buildLantern(silkAmberTex, warmGlowTex, celGradientMap, inkMat, 0.52);
  gLan.position.set(0, 2.65, 0);
  gazebo.add(gLan);
  gardenGroup.add(gazebo);

  const gardenCardGeo = new THREE.PlaneGeometry(1.6, 1.6);
  const gardenMaiMat = new THREE.MeshBasicMaterial({
    map: maiClusterTex,
    alphaTest: 0.32,
    side: THREE.DoubleSide,
  });
  const gardenDaoMat = new THREE.MeshBasicMaterial({
    map: daoClusterTex,
    alphaTest: 0.32,
    side: THREE.DoubleSide,
  });

  const gardenTrees: { x: number; z: number; kind: 'mai' | 'dao' }[] = [
    { x: -6.2, z: -2.6, kind: 'dao' },
    { x: -5.5, z: 5.8, kind: 'mai' },
    { x: 5.8, z: 5.2, kind: 'dao' },
    { x: -0.6, z: -7.0, kind: 'mai' },
  ];
  gardenTrees.forEach((gt, idx) => {
    const tg = new THREE.Group();
    tg.position.set(gt.x, 0, gt.z);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.22, 2.5, 7), woodDarkMat);
    trunk.position.y = 1.25;
    trunk.rotation.z = idx % 2 === 0 ? 0.14 : -0.14;
    addOutline(trunk, inkMat, 1.1, 1.01, 1.1);
    tg.add(trunk);

    const mat = gt.kind === 'mai' ? gardenMaiMat : gardenDaoMat;
    for (let c = 0; c < 6; c += 1) {
      const a = (c / 6) * Math.PI * 2;
      const card = new THREE.Mesh(gardenCardGeo, mat);
      card.position.set(Math.cos(a) * 0.78, 2.55 + (c % 2) * 0.55, Math.sin(a) * 0.78);
      card.rotation.y = a + 0.6;
      const sc = 1.05 + (c % 3) * 0.2;
      card.scale.set(sc, sc, 1);
      tg.add(card);
    }
    gardenGroup.add(tg);
    addCircleCollider(-28.5 + gt.x, -18.5 + gt.z, 0.6);
  });

  // =========================================================================
  // 8. OVERHEAD 36 PHỐ PHƯỜNG LANTERN & LOTUS CANOPY FESTOONS
  // =========================================================================
  const festoonSpans: [THREE.Vector3, THREE.Vector3][] = [
    [new THREE.Vector3(-15.8, 5.2, -5.8), new THREE.Vector3(-7.6, 5.3, -6.8)],
    [new THREE.Vector3(19.6, 5.2, -5.8), new THREE.Vector3(7.6, 5.3, -6.8)],
    [new THREE.Vector3(-15.8, 5.2, 5.8), new THREE.Vector3(-7.6, 5.3, 6.6)],
    [new THREE.Vector3(19.6, 5.2, 5.8), new THREE.Vector3(7.6, 5.3, 6.6)],
    // Crisscrossing overhead lanterns along Phố Cổ North Avenue (straight from reference streetscape!)
    [new THREE.Vector3(-6.8, 5.4, -21.5), new THREE.Vector3(6.8, 5.4, -21.5)],
    [new THREE.Vector3(-6.8, 5.4, -25.8), new THREE.Vector3(6.8, 5.4, -25.8)],
    [new THREE.Vector3(-6.8, 5.4, -30.2), new THREE.Vector3(6.8, 5.4, -30.2)],
    // Overhead lanterns across West & East Guild Streets
    [new THREE.Vector3(-16.2, 5.2, 0.2), new THREE.Vector3(-10.5, 5.2, 3.2)],
    [new THREE.Vector3(19.8, 5.2, 0.2), new THREE.Vector3(12.2, 5.2, 3.2)],
  ];
  const cableMat = new THREE.LineBasicMaterial({ color: 0xffd77d, transparent: true, opacity: 0.62 });
  festoonSpans.forEach(([pA, pB], sIdx) => {
    const mid = pA.clone().lerp(pB, 0.5);
    mid.y -= 0.78;
    const curve = new THREE.QuadraticBezierCurve3(pA, mid, pB);
    villageGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve.getPoints(12)), cableMat));

    [0.2, 0.5, 0.8].forEach((u, k) => {
      const lp = new THREE.Group();
      lp.position.copy(curve.getPoint(u));
      if (k === 1) {
        // Center glowing pink-red 3D Lotus Lantern just like the reference painting!
        const lotus = buildOverheadLotusLantern(0.62);
        lotus.position.y = -0.28;
        lp.add(lotus);
      } else {
        const lan = buildLantern(
          (sIdx + k) % 2 === 0 ? silkCrimsonTex : silkAmberTex,
          warmGlowTex,
          celGradientMap,
          inkMat,
          0.44,
        );
        lan.position.y = -0.32;
        lp.add(lan);
      }
      villageGroup.add(lp);
    });
  });

  // =========================================================================
  // 9. EXPANDED BUSTLING SOUTH BANK ("PHỐ ĐÊM BỜ NAM" z = 35.4 .. 72.5)
  //    Full riverside ancient quarter with 12 houses, Sới Bầu Cua, Sân Khấu Múa Lân,
  //    Trạm Hái Lộc Lì Xì, Vườn Đèn Lồng, overhead lantern strings & solid colliders!
  // =========================================================================
  const southBank = new THREE.Mesh(new THREE.BoxGeometry(260, 1.8, 124), groundMat);
  southBank.position.set(0, -0.9, 97.4);
  southBank.receiveShadow = true;
  villageGroup.add(southBank);
  walkableMeshes.push(southBank);

  const southQuay = new THREE.Mesh(new THREE.BoxGeometry(260, 1.7, 0.7), stoneQuayMat);
  southQuay.position.set(0, -0.78, RIVER_SOUTH_Z);
  villageGroup.add(southQuay);

  // Hexagonal Thủy Đình Water Pavilion on South Bank (center: 0.5, 40.4)
  const thuyDinh = new THREE.Group();
  thuyDinh.position.set(0.5, 0, 40.4);
  villageGroup.add(thuyDinh);

  const tdBase = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.5, 0.36, 6), stoneQuayMat);
  tdBase.position.y = 0.18;
  tdBase.receiveShadow = true;
  addOutline(tdBase, inkMat, 1.02, 1.08, 1.02);
  thuyDinh.add(tdBase);
  walkableMeshes.push(tdBase);

  for (let i = 0; i < 6; i += 1) {
    // Angle starts at 0° (0, 60°, 120°, 180°, 240°, 300°) so North (270°) & South (90°) sightlines stay 100% open!
    const a = (i / 6) * Math.PI * 2;
    const cx = Math.cos(a) * 3.35;
    const cz = Math.sin(a) * 3.35;
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 3.6, 8), lacquerRedMat);
    col.position.set(cx, 2.1, cz);
    addOutline(col, inkMat, 1.12, 1.01, 1.12);
    thuyDinh.add(col);
    addCircleCollider(0.5 + cx, 40.4 + cz, 0.28);
  }
  const tdRoof1 = new THREE.Mesh(new THREE.ConeGeometry(5.2, 1.6, 6), roofMat);
  tdRoof1.position.y = 4.6;
  addOutline(tdRoof1, inkMat, 1.03, 1.06, 1.03);
  thuyDinh.add(tdRoof1);

  const tdRoof2 = new THREE.Mesh(new THREE.ConeGeometry(3.2, 1.35, 6), roofMat);
  tdRoof2.position.y = 5.9;
  addOutline(tdRoof2, inkMat, 1.04, 1.06, 1.04);
  thuyDinh.add(tdRoof2);

  const tdLan = buildLantern(silkCrimsonTex, warmGlowTex, celGradientMap, inkMat, 0.68);
  tdLan.position.set(0, 3.25, 0);
  thuyDinh.add(tdLan);

  // Single wide warm PointLight covering South Bank & riverfront (replaces 4 heavy PointLights)
  const southLight = new THREE.PointLight(0xffb454, 4.8, 68, 1.25);
  southLight.position.set(0, 9.5, 48.0);
  villageGroup.add(southLight);

  // Waterfront South Bank Lantern Posts flanking Thủy Đình & both bridges
  [-36, -24, -6.5, 8.2, 26.5, 37.5].forEach((lx, idx) => {
    const post = new THREE.Group();
    post.position.set(lx, 0, 36.4);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 3.3, 7), lacquerRedMat);
    pole.position.y = 1.65;
    addOutline(pole, inkMat, 1.14, 1.01, 1.14);
    post.add(pole);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.08, 0.08), lacquerRedMat);
    arm.position.set(0, 3.25, -0.22);
    post.add(arm);
    const lan = buildLantern(
      idx % 2 === 0 ? silkCrimsonTex : silkAmberTex,
      warmGlowTex,
      celGradientMap,
      inkMat,
      0.46,
    );
    lan.position.set(0, 2.86, -0.45);
    post.add(lan);
    villageGroup.add(post);
    hangingLanterns.push({ group: lan, phase: idx * 1.1 });
    addCircleCollider(lx, 36.4, 0.35);
  });

  // 12 Rich Ancient Houses framing Phố Đêm Bờ Nam (Waterfront + East/West Boulevards + South Row)
  const signBauCuaTex = createShopSignTexture('BẦU CUA XUÂN', 'SỚI HỘI BỜ NAM');
  const signLixiTex = createShopSignTexture('TRẠM LÌ XÌ', 'HÁI LỘC ĐẦU NĂM');
  const signAmThucTex = createShopSignTexture('CHÈ PHỐ CỔ', 'ẨM THỰC ĐÊM XUÂN');
  disposeTextures.push(signBauCuaTex, signLixiTex, signAmThucTex);

  // 16 Authentic Hanoi Guild Townhouses framing Phố Đêm Bờ Nam (streetIdx 20..35 -> completing all 36 Phố Phường!)
  const southHouseSpecs: (HouseOptions & { x: number; z: number; rotY: number })[] = [
    // Waterfront Row facing the moonlit river (Hàng Nón · Hàng Thiếc · Hàng Bồ · Hàng Đồng · Hàng Hòm · Hàng Lọng)
    { x: -36.5, z: 42.4, rotY: Math.PI, width: 7.0, depth: 4.8, stories: 2, wallVariant: 'ochre', streetIdx: 20, awningVariant: 'crimson', hasFlag: true, hasTetBanner: true, lanternCount: 3, sidewalkProp: 'flower-stall' },
    { x: -29.2, z: 42.4, rotY: Math.PI, width: 6.8, depth: 4.8, stories: 2, wallVariant: 'terracotta', streetIdx: 21, awningVariant: 'teal', hasFlag: true, lanternCount: 3 },
    { x: -21.8, z: 42.4, rotY: Math.PI, width: 7.0, depth: 4.8, stories: 2, wallVariant: 'ivory', streetIdx: 22, awningVariant: 'ochre', hasFlag: true, signTex: signAmThucTex, lanternCount: 3, sidewalkProp: 'food-cart' },
    { x: 23.4, z: 42.4, rotY: Math.PI, width: 7.0, depth: 4.8, stories: 2, wallVariant: 'terracotta', streetIdx: 23, awningVariant: 'crimson', hasFlag: true, signTex: signBauCuaTex, lanternCount: 3, sidewalkProp: 'food-cart' },
    { x: 30.8, z: 42.4, rotY: Math.PI, width: 6.8, depth: 4.8, stories: 2, wallVariant: 'ivory', streetIdx: 24, awningVariant: 'teal', hasFlag: true, lanternCount: 3 },
    { x: 38.0, z: 42.4, rotY: Math.PI, width: 7.0, depth: 4.8, stories: 2, wallVariant: 'ochre', streetIdx: 25, awningVariant: 'crimson', hasFlag: true, hasTetBanner: true, lanternCount: 3, sidewalkProp: 'flower-stall' },
    // East Boulevard Row (Hàng Phèn · Hàng Bè · Hàng Gà)
    { x: 40.0, z: 48.2, rotY: -Math.PI / 2, width: 6.8, depth: 4.8, stories: 2, wallVariant: 'ivory', streetIdx: 26, awningVariant: 'ochre', hasFlag: true, lanternCount: 3, sidewalkProp: 'tea-bench' },
    { x: 40.0, z: 55.6, rotY: -Math.PI / 2, width: 7.0, depth: 4.8, stories: 2, wallVariant: 'ochre', streetIdx: 27, awningVariant: 'crimson', hasFlag: true, hasTetBanner: true, lanternCount: 3, sidewalkProp: 'flower-stall' },
    { x: 40.0, z: 63.0, rotY: -Math.PI / 2, width: 6.8, depth: 4.8, stories: 2, wallVariant: 'terracotta', streetIdx: 28, awningVariant: 'teal', hasFlag: true, lanternCount: 3 },
    // West Boulevard Row (Hàng Cá · Hàng Dầu · Hàng Chai)
    { x: -40.0, z: 48.2, rotY: Math.PI / 2, width: 6.8, depth: 4.8, stories: 2, wallVariant: 'terracotta', streetIdx: 29, awningVariant: 'crimson', hasFlag: true, signTex: signLixiTex, lanternCount: 3, sidewalkProp: 'calligraphy' },
    { x: -40.0, z: 55.6, rotY: Math.PI / 2, width: 7.0, depth: 4.8, stories: 2, wallVariant: 'ochre', streetIdx: 30, awningVariant: 'teal', hasFlag: true, hasTetBanner: true, lanternCount: 3, sidewalkProp: 'food-cart' },
    { x: -40.0, z: 63.0, rotY: Math.PI / 2, width: 6.8, depth: 4.8, stories: 2, wallVariant: 'ivory', streetIdx: 31, awningVariant: 'ochre', hasFlag: true, lanternCount: 3 },
    // Deep South Row flanking Sân Khấu Múa Lân (Hàng Đậu · Hàng Than · Hàng Mành · Thuốc Bắc)
    { x: -27.6, z: 67.8, rotY: Math.PI, width: 7.2, depth: 4.8, stories: 2, wallVariant: 'ivory', streetIdx: 32, awningVariant: 'crimson', hasFlag: true, hasTetBanner: true, lanternCount: 3, sidewalkProp: 'flower-stall' },
    { x: -19.8, z: 67.8, rotY: Math.PI, width: 7.0, depth: 4.8, stories: 2, wallVariant: 'ochre', streetIdx: 33, awningVariant: 'teal', hasFlag: true, lanternCount: 3, sidewalkProp: 'calligraphy' },
    { x: 19.8, z: 67.8, rotY: Math.PI, width: 7.0, depth: 4.8, stories: 2, wallVariant: 'terracotta', streetIdx: 34, awningVariant: 'ochre', hasFlag: true, lanternCount: 3, sidewalkProp: 'tea-bench' },
    { x: 27.6, z: 67.8, rotY: Math.PI, width: 7.2, depth: 4.8, stories: 2, wallVariant: 'ivory', streetIdx: 35, awningVariant: 'crimson', hasFlag: true, hasTetBanner: true, lanternCount: 3, sidewalkProp: 'flower-stall' },
  ];

  southHouseSpecs.forEach(placeGuildHouse);

  // --- A. Sới Bầu Cua Tôm Cá Pavilion (Southeast x = 25.5, z = 51.0) ---
  const bauCuaGroup = new THREE.Group();
  bauCuaGroup.position.set(25.5, 0, 51.0);
  villageGroup.add(bauCuaGroup);

  const bcFloor = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.22, 6.0), stoneQuayMat);
  bcFloor.position.y = 0.11;
  bcFloor.receiveShadow = true;
  bauCuaGroup.add(bcFloor);

  [[-2.7, -2.5], [2.7, -2.5], [-2.7, 2.5], [2.7, 2.5]].forEach(([px, pz]) => {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 3.2, 8), lacquerRedMat);
    p.position.set(px, 1.65, pz);
    addOutline(p, inkMat, 1.12, 1.01, 1.12);
    bauCuaGroup.add(p);
  });
  const bcRoof = new THREE.Mesh(new THREE.ConeGeometry(4.9, 1.55, 4), roofMat);
  bcRoof.rotation.y = Math.PI / 4;
  bcRoof.position.y = 3.9;
  addOutline(bcRoof, inkMat, 1.03, 1.06, 1.03);
  bauCuaGroup.add(bcRoof);

  // Festive red Bầu Cua table + white dice bowl at center
  const bcTable = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.82, 2.0), lacquerRedMat);
  bcTable.position.set(0, 0.52, 0);
  addOutline(bcTable, inkMat, 1.04, 1.05, 1.04);
  bauCuaGroup.add(bcTable);
  const bcBoard = new THREE.Mesh(
    new THREE.BoxGeometry(2.2, 0.06, 1.6),
    new THREE.MeshToonMaterial({ color: 0xfff0c8, gradientMap: celGradientMap }),
  );
  bcBoard.position.set(0, 0.95, 0);
  bauCuaGroup.add(bcBoard);
  const bcBowl = new THREE.Mesh(
    new THREE.SphereGeometry(0.32, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.55),
    new THREE.MeshToonMaterial({ color: 0xf7f2e8, gradientMap: celGradientMap }),
  );
  bcBowl.position.set(0, 0.98, 0);
  bauCuaGroup.add(bcBowl);
  const bcLan = buildLantern(silkAmberTex, warmGlowTex, celGradientMap, inkMat, 0.58);
  bcLan.position.set(0, 2.8, 0);
  bauCuaGroup.add(bcLan);
  addBoxCollider(25.5, 51.0, 6.2, 5.8);

  // --- B. Grand Sân Khấu Múa Lân & Trống Hội Xuân (South Center x = 0, z = 63.0) ---
  const stageGroup = new THREE.Group();
  stageGroup.position.set(0, 0, 63.0);
  villageGroup.add(stageGroup);

  const stageDeck = new THREE.Mesh(new THREE.BoxGeometry(13.2, 0.68, 6.4), lacquerRedMat);
  stageDeck.position.y = 0.34;
  stageDeck.receiveShadow = true;
  addOutline(stageDeck, inkMat, 1.015, 1.06, 1.02);
  stageGroup.add(stageDeck);

  const stageCarpet = new THREE.Mesh(
    new THREE.BoxGeometry(12.2, 0.08, 5.4),
    new THREE.MeshToonMaterial({ color: 0xd9362e, gradientMap: celGradientMap }),
  );
  stageCarpet.position.y = 0.7;
  stageGroup.add(stageCarpet);

  // Stage crimson backdrop + golden sun crest + curved tiled roof canopy
  const backdrop = new THREE.Mesh(new THREE.BoxGeometry(11.6, 4.6, 0.38), lacquerRedMat);
  backdrop.position.set(0, 2.95, 2.7);
  addOutline(backdrop, inkMat, 1.02, 1.02, 1.15);
  stageGroup.add(backdrop);

  const goldCrest = new THREE.Mesh(new THREE.CircleGeometry(1.45, 24), goldAccentMat);
  goldCrest.rotation.y = Math.PI;
  goldCrest.position.set(0, 3.25, 2.48);
  stageGroup.add(goldCrest);

  [-5.6, 5.6].forEach((sx) => {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 5.0, 8), lacquerRedMat);
    col.position.set(sx, 3.1, -2.5);
    addOutline(col, inkMat, 1.12, 1.01, 1.12);
    stageGroup.add(col);
  });

  const stageRoof = new THREE.Mesh(new THREE.BoxGeometry(14.4, 0.36, 7.4), roofMat);
  stageRoof.position.set(0, 5.65, 0.1);
  addOutline(stageRoof, inkMat, 1.02, 1.15, 1.02);
  stageGroup.add(stageRoof);

  const stageRidge = new THREE.Mesh(new THREE.BoxGeometry(14.8, 0.24, 0.38), goldAccentMat);
  stageRidge.position.set(0, 5.95, 0.1);
  stageGroup.add(stageRidge);

  // Twin Giant Ceremonial Red Festival Drums (Trống Hội) flanking the Lion Stage
  [-3.9, 3.9].forEach((dx) => {
    const drumStand = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.9, 0.9), woodDarkMat);
    drumStand.position.set(dx, 1.15, -0.6);
    stageGroup.add(drumStand);

    const drumBody = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.76, 1.18, 14), lacquerRedMat);
    drumBody.rotation.x = Math.PI / 2;
    drumBody.position.set(dx, 1.9, -0.6);
    addOutline(drumBody, inkMat, 1.06, 1.04, 1.06);
    stageGroup.add(drumBody);

    const drumHead = new THREE.Mesh(
      new THREE.CircleGeometry(0.7, 14),
      new THREE.MeshToonMaterial({ color: 0xf7e3b2, gradientMap: celGradientMap }),
    );
    drumHead.rotation.y = Math.PI;
    drumHead.position.set(dx, 1.9, -1.21);
    stageGroup.add(drumHead);
  });

  // Stylized Cel-Shaded Golden-Crimson Đầu Lân (Lion Dance Head) on central pedestal
  const lionHead = new THREE.Group();
  lionHead.position.set(0, 1.85, -0.2);
  const lionSkull = new THREE.Mesh(new THREE.SphereGeometry(0.88, 14, 12), lacquerRedMat);
  lionSkull.scale.set(1.12, 0.96, 1.05);
  addOutline(lionSkull, inkMat, 1.06);
  lionHead.add(lionSkull);
  const lionMane = new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.2, 8, 18), goldAccentMat);
  lionMane.position.z = 0.24;
  lionHead.add(lionMane);
  const lionHorn = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.56, 6), goldAccentMat);
  lionHorn.position.set(0, 0.95, -0.1);
  lionHead.add(lionHorn);
  [-0.36, 0.36].forEach((ex) => {
    const eye = new THREE.Mesh(
      new THREE.SphereGeometry(0.19, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xfff8de }),
    );
    eye.position.set(ex, 0.16, -0.78);
    lionHead.add(eye);
    const pupil = new THREE.Mesh(
      new THREE.SphereGeometry(0.09, 6, 6),
      new THREE.MeshBasicMaterial({ color: 0x160e20 }),
    );
    pupil.position.set(ex, 0.16, -0.92);
    lionHead.add(pupil);
  });
  stageGroup.add(lionHead);
  animatedLionHead = lionHead;

  // Stage Hanging Lanterns & Warm Spotlight
  [-4.2, -1.4, 1.4, 4.2].forEach((lx, i) => {
    const lp = new THREE.Group();
    lp.position.set(lx, 5.2, -2.5);
    const lan = buildLantern(
      i % 2 === 0 ? silkCrimsonTex : silkAmberTex,
      warmGlowTex,
      celGradientMap,
      inkMat,
      0.56,
    );
    lan.position.y = -0.38;
    lp.add(lan);
    stageGroup.add(lp);
  });
  addBoxCollider(0, 63.0, 13.6, 7.0);

  // --- C. Trạm Hái Lộc Lì Xì & Đố Vui Tết Pavilion (Southwest x = -25.5, z = 51.0) ---
  const lixiGroup = new THREE.Group();
  lixiGroup.position.set(-25.5, 0, 51.0);
  villageGroup.add(lixiGroup);

  const lxBase = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.7, 0.24, 8), stoneQuayMat);
  lxBase.position.y = 0.12;
  lxBase.receiveShadow = true;
  lixiGroup.add(lxBase);

  for (let i = 0; i < 4; i += 1) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 3.3, 8), lacquerRedMat);
    p.position.set(Math.cos(a) * 2.55, 1.72, Math.sin(a) * 2.55);
    addOutline(p, inkMat, 1.12, 1.01, 1.12);
    lixiGroup.add(p);
  }
  const lxRoof = new THREE.Mesh(new THREE.ConeGeometry(4.2, 1.5, 8), roofMat);
  lxRoof.position.y = 4.0;
  addOutline(lxRoof, inkMat, 1.03, 1.06, 1.03);
  lixiGroup.add(lxRoof);

  // Lucky Tree with Hanging Red Envelopes (Cây Lì Xì) inside the pavilion!
  const lxTrunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 2.3, 7), woodDarkMat);
  lxTrunk.position.y = 1.25;
  lixiGroup.add(lxTrunk);
  const lxCrown = new THREE.Mesh(
    new THREE.PlaneGeometry(2.6, 2.4),
    new THREE.MeshBasicMaterial({ map: maiClusterTex, alphaTest: 0.3, side: THREE.DoubleSide }),
  );
  lxCrown.position.y = 2.45;
  lixiGroup.add(lxCrown);
  const lxCrown2 = lxCrown.clone();
  lxCrown2.rotation.y = Math.PI / 2;
  lixiGroup.add(lxCrown2);

  // 8 Bright Red Bao Lì Xì hanging around the pavilion eaves
  for (let e = 0; e < 8; e += 1) {
    const a = (e / 8) * Math.PI * 2;
    const env = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.36, 0.04), lacquerRedMat);
    env.position.set(Math.cos(a) * 2.2, 2.65 + (e % 2) * 0.2, Math.sin(a) * 2.2);
    env.rotation.y = -a;
    lixiGroup.add(env);
  }
  addCircleCollider(-25.5, 51.0, 3.45);

  // --- D. Vườn Hoa & Cổng Đèn Lồng Bờ Nam (Southwest Garden x = -30.5, z = 60.5) ---
  const southGardenTrees: { x: number; z: number; kind: 'mai' | 'dao' }[] = [
    { x: -31.5, z: 59.5, kind: 'dao' },
    { x: -29.0, z: 62.5, kind: 'mai' },
    { x: 30.5, z: 60.0, kind: 'mai' },
    { x: 28.0, z: 58.2, kind: 'dao' },
    { x: -10.5, z: 56.0, kind: 'dao' },
    { x: 10.5, z: 56.0, kind: 'mai' },
  ];
  const sharedMaiCardMat = new THREE.MeshBasicMaterial({
    map: maiClusterTex,
    alphaTest: 0.3,
    side: THREE.DoubleSide,
  });
  const sharedDaoCardMat = new THREE.MeshBasicMaterial({
    map: daoClusterTex,
    alphaTest: 0.3,
    side: THREE.DoubleSide,
  });
  southGardenTrees.forEach((st, idx) => {
    const tg = new THREE.Group();
    tg.position.set(st.x, 0, st.z);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 2.5, 7), woodDarkMat);
    trunk.position.y = 1.25;
    addOutline(trunk, inkMat, 1.12, 1.01, 1.12);
    tg.add(trunk);
    const cMat = st.kind === 'mai' ? sharedMaiCardMat : sharedDaoCardMat;
    for (let k = 0; k < 3; k += 1) {
      const card = new THREE.Mesh(new THREE.PlaneGeometry(2.35, 2.2), cMat);
      card.position.set(
        Math.cos((k / 3) * Math.PI * 2) * 0.52,
        2.55 + (k % 2) * 0.42,
        Math.sin((k / 3) * Math.PI * 2) * 0.52,
      );
      card.rotation.y = (k / 3) * Math.PI + idx * 0.4;
      tg.add(card);
    }
    villageGroup.add(tg);
    addCircleCollider(st.x, st.z, 0.72);
  });

  // Overhead Glowing Lantern Festoon Strings crisscrossing Phố Đêm Bờ Nam!
  const southFestoonSpans: [THREE.Vector3, THREE.Vector3][] = [
    [new THREE.Vector3(-34, 5.2, 46), new THREE.Vector3(-12, 5.2, 46)],
    [new THREE.Vector3(12, 5.2, 46), new THREE.Vector3(34, 5.2, 46)],
    [new THREE.Vector3(-12, 5.3, 48), new THREE.Vector3(12, 5.3, 48)],
    [new THREE.Vector3(-35, 5.2, 56), new THREE.Vector3(-12, 5.2, 56)],
    [new THREE.Vector3(12, 5.2, 56), new THREE.Vector3(35, 5.2, 56)],
    [new THREE.Vector3(-12, 5.3, 55), new THREE.Vector3(12, 5.3, 55)],
  ];
  const sharedFestoonCordMat = new THREE.MeshBasicMaterial({ color: 0x261a36 });

  southFestoonSpans.forEach(([a, b], sIdx) => {
    const mid = a.clone().lerp(b, 0.5);
    mid.y -= 1.05;
    const curve = new THREE.CatmullRomCurve3([a, mid, b]);
    const cord = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 14, 0.024, 5, false),
      sharedFestoonCordMat,
    );
    villageGroup.add(cord);

    [0.2, 0.4, 0.6, 0.8].forEach((u, k) => {
      const pt = curve.getPoint(u);
      const lp = new THREE.Group();
      lp.position.copy(pt);
      if ((sIdx + k) % 3 === 1) {
        const lotus = buildOverheadLotusLantern(0.6);
        lotus.position.y = -0.28;
        lp.add(lotus);
      } else {
        const lan = buildLantern(
          (sIdx + k) % 2 === 0 ? silkCrimsonTex : silkAmberTex,
          warmGlowTex,
          celGradientMap,
          inkMat,
          0.44,
        );
        lan.position.y = -0.34;
        lp.add(lan);
      }
      villageGroup.add(lp);
    });
  });

  // =========================================================================
  // 10. COMPLETE HỘI AN STREET & WALKWAY NETWORK (Crisp UV-scaled Flagstone Roads + Raised Curbs)
  // =========================================================================
  const curbMat = new THREE.MeshToonMaterial({ color: 0x9b8db5, gradientMap: celGradientMap });
  const addBoulevardStrip = (
    x: number,
    z: number,
    w: number,
    len: number,
    rotY = 0,
    elevationY = 0.032,
  ) => {
    const geo = new THREE.PlaneGeometry(w, len);
    // Scale V coordinates proportionally to road length so flagstones stay crisp & square on EVERY road!
    const uv = geo.attributes.uv as THREE.BufferAttribute;
    const vScale = Math.max(1, len / 4.2);
    for (let i = 0; i < uv.count; i += 1) {
      uv.setY(i, uv.getY(i) * vScale);
    }
    uv.needsUpdate = true;

    const roadGroup = new THREE.Group();
    roadGroup.position.set(x, elevationY, z);
    roadGroup.rotation.y = rotY;

    const m = new THREE.Mesh(geo, boulevardMat);
    m.rotation.x = -Math.PI / 2;
    m.receiveShadow = true;
    roadGroup.add(m);

    // Subtle 3D raised sandstone curb strips framing both sides of the street
    [-w * 0.49, w * 0.49].forEach((cx) => {
      const curb = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.08, len), curbMat);
      curb.position.set(cx, 0.02, 0);
      roadGroup.add(curb);
    });

    villageGroup.add(roadGroup);
  };

  // Central Cây Nêu Courtyard Circular Flagstone Ring Road (r = 5.8 .. 9.0)
  const ringRoad = new THREE.Mesh(
    new THREE.RingGeometry(5.6, 8.8, 36),
    new THREE.MeshToonMaterial({ color: 0x86708c, gradientMap: celGradientMap }),
  );
  ringRoad.rotation.x = -Math.PI / 2;
  ringRoad.position.set(0, 0.024, 0);
  ringRoad.receiveShadow = true;
  villageGroup.add(ringRoad);

  // Inner & outer crisp sandstone trim rings around the Cây Nêu plaza
  [5.65, 8.82].forEach((r) => {
    const trim = new THREE.Mesh(new THREE.TorusGeometry(r, 0.09, 6, 48), curbMat);
    trim.rotation.x = Math.PI / 2;
    trim.position.set(0, 0.045, 0);
    villageGroup.add(trim);
  });

  // ---- NORTH BANK COMPLETE STREET GRID ----
  // 1. Central North-South Spine: Miếu Gieo Quẻ -> Cổng Tam Quan -> Cây Nêu -> Bờ Sông Hoa Đăng
  addBoulevardStrip(0, -21.0, 4.4, 27.5, 0, 0.032); // North Avenue (z = -34.75 .. -7.25)
  addBoulevardStrip(0, 9.8, 4.2, 8.4, 0, 0.032); // Central Square -> North Quay (z = 5.6 .. 14.0)
  // 2. Main West-East Festival Avenue through Phố Ông Đồ <-> Cây Nêu <-> Quán Trà Xuân
  addBoulevardStrip(-23.2, 1.6, 3.8, 31.0, Math.PI / 2, 0.034); // West Avenue (x = -38.7 .. -7.7)
  addBoulevardStrip(23.2, 1.6, 3.8, 31.0, Math.PI / 2, 0.034); // East Avenue (x = 7.7 .. 38.7)
  // 3. North River Quay Promenade linking Chùa Cầu, Bến Thuyền & Cầu Đèn Lồng
  addBoulevardStrip(0, 11.8, 3.8, 84.0, Math.PI / 2, 0.036); // Full North Riverfront Walk (x = -42 .. +42)
  // 4. North Cross Alley behind the square (connecting North houses & Cổng Tam Quan)
  addBoulevardStrip(0, -12.6, 3.4, 68.0, Math.PI / 2, 0.030);
  // 5. Direct North-South Bridge Streets connecting Main Avenue straight onto Chùa Cầu & Cầu Đèn Lồng!
  addBoulevardStrip(-13.5, 0.5, 3.6, 27.2, 0, 0.038); // West Chùa Cầu Street (z = -13.1 .. 14.1)
  addBoulevardStrip(17.5, 0.5, 3.6, 27.2, 0, 0.038); // East Cầu Đèn Lồng Street (z = -13.1 .. 14.1)
  // 6. Boat Dock Approach Spur (Bến Thuyền Đêm Xuân at x = 7.6)
  addBoulevardStrip(7.6, 12.9, 3.4, 3.0, 0, 0.040);

  // ---- SOUTH BANK ("PHỐ ĐÊM BỜ NAM") COMPLETE STREET GRID ----
  // 7. South River Quay Promenade linking Chùa Cầu landing <-> Thủy Đình <-> Cầu Đèn Lồng landing
  addBoulevardStrip(0, 37.4, 3.8, 84.0, Math.PI / 2, 0.036);
  // 8. South Central Avenue: Thủy Đình -> Quảng Trường Múa Lân -> Southern House Row
  addBoulevardStrip(0, 54.0, 4.4, 21.5, 0, 0.034);
  // 9. South Cross Festival Avenue: Trạm Hái Lộc Lì Xì (Tây) <-> Múa Lân <-> Sới Bầu Cua (Đông)
  addBoulevardStrip(0, 51.0, 4.0, 72.0, Math.PI / 2, 0.038);
  // 10. Direct South Bridge Extensions continuing straight off Chùa Cầu & Cầu Đèn Lồng!
  addBoulevardStrip(-13.5, 49.4, 3.6, 28.0, 0, 0.040); // South Chùa Cầu Street (z = 35.4 .. 63.4)
  addBoulevardStrip(17.5, 49.4, 3.6, 28.0, 0, 0.040); // South Cầu Đèn Lồng Street (z = 35.4 .. 63.4)
  // 11. Southern House Row Frontage Street
  addBoulevardStrip(0, 62.6, 3.4, 68.0, Math.PI / 2, 0.032);

  // Ornate Red-and-Gold Wooden Lantern Archways (Cổng Chào Phố Cổ) spanning district approaches
  const buildStreetArchway = (x: number, z: number, rotY = 0) => {
    const arch = new THREE.Group();
    arch.position.set(x, 0, z);
    arch.rotation.y = rotY;

    [-2.75, 2.75].forEach((px) => {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.17, 4.4, 8), lacquerRedMat);
      col.position.set(px, 2.2, 0);
      addOutline(col, inkMat, 1.12, 1.01, 1.12);
      arch.add(col);
      const base = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.36, 0.54), stoneQuayMat);
      base.position.set(px, 0.18, 0);
      arch.add(base);
    });

    const beam1 = new THREE.Mesh(new THREE.BoxGeometry(6.3, 0.24, 0.28), lacquerRedMat);
    beam1.position.y = 4.2;
    addOutline(beam1, inkMat, 1.02, 1.14, 1.14);
    arch.add(beam1);

    const beam2 = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.16, 0.22), goldAccentMat);
    beam2.position.y = 3.72;
    arch.add(beam2);

    const cap = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.26, 0.9), roofMat);
    cap.position.y = 4.55;
    addOutline(cap, inkMat, 1.02, 1.18, 1.08);
    arch.add(cap);

    [-1.6, 0, 1.6].forEach((lx, i) => {
      const lp = new THREE.Group();
      lp.position.set(lx, 3.65, 0);
      const lan = buildLantern(
        i === 1 ? silkCrimsonTex : silkAmberTex,
        warmGlowTex,
        celGradientMap,
        inkMat,
        0.5,
      );
      lan.position.y = -0.36;
      lp.add(lan);
      arch.add(lp);
      hangingLanterns.push({ group: lp, phase: x * 0.2 + i * 1.1 });
    });

    villageGroup.add(arch);
    // Register the two archway pillar colliders cleanly (wide 5.5m center remains 100% walkable!)
    const cosR = Math.cos(rotY);
    const sinR = Math.sin(rotY);
    [-2.75, 2.75].forEach((px) => {
      addCircleCollider(x + px * cosR, z - px * sinR, 0.34);
    });
  };

  buildStreetArchway(-10.2, 1.6, Math.PI / 2); // Entrance to Phố Ông Đồ (West)
  buildStreetArchway(10.2, 1.6, Math.PI / 2); // Entrance to Quán Trà Xuân (East)
  buildStreetArchway(-10.6, 51.0, Math.PI / 2); // Entrance to Trạm Lì Xì (Southwest)
  buildStreetArchway(10.6, 51.0, Math.PI / 2); // Entrance to Sới Bầu Cua (Southeast)

  // Traditional Wooden Tet Flower Carts (Xe Hoa Đào Mai) parked along bustling streets
  const buildFlowerCart = (x: number, z: number, rotY: number, kind: 'mai' | 'dao') => {
    const cart = new THREE.Group();
    cart.position.set(x, 0, z);
    cart.rotation.y = rotY;

    const bed = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.36, 1.05), woodPlankMat);
    bed.position.y = 0.62;
    addOutline(bed, inkMat, 1.04, 1.08, 1.05);
    cart.add(bed);

    // 2 wooden cart wheels
    [-0.56, 0.56].forEach((wz) => {
      const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.05, 6, 14), woodDarkMat);
      wheel.position.set(0, 0.34, wz);
      cart.add(wheel);
    });

    // Handles
    [-0.36, 0.36].forEach((hz) => {
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.9, 6), woodDarkMat);
      handle.rotation.z = Math.PI / 2;
      handle.position.set(1.22, 0.62, hz);
      cart.add(handle);
    });

    // Lush blooming Tet flower bunches piled on cart
    const flowerMat = new THREE.MeshBasicMaterial({
      map: kind === 'mai' ? maiClusterTex : daoClusterTex,
      alphaTest: 0.3,
      side: THREE.DoubleSide,
    });
    [-0.4, 0, 0.4].forEach((fx, i) => {
      const c1 = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 1.1), flowerMat);
      c1.position.set(fx, 1.12 + (i === 1 ? 0.14 : 0), 0);
      c1.rotation.y = i * 0.7;
      cart.add(c1);
      const c2 = c1.clone();
      c2.rotation.y += Math.PI / 2;
      cart.add(c2);
    });

    // Tiny cart canopy pole + glowing lantern
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.65, 6), lacquerRedMat);
    pole.position.set(-0.75, 1.4, 0);
    cart.add(pole);
    const lan = buildLantern(silkAmberTex, warmGlowTex, celGradientMap, inkMat, 0.34);
    lan.position.set(-0.75, 2.02, 0);
    cart.add(lan);

    villageGroup.add(cart);
    addCircleCollider(x, z, 1.05);
  };

  buildFlowerCart(-8.8, 9.2, 0.35, 'dao');
  buildFlowerCart(9.4, -9.2, -0.4, 'mai');
  buildFlowerCart(-9.5, 44.5, 0.28, 'mai');
  buildFlowerCart(9.8, 44.8, -0.32, 'dao');

  // Carved Stone River Quay Bollards along North & South river edges
  const quayBollardGeo = new THREE.CylinderGeometry(0.14, 0.18, 0.66, 8);
  const quayBollardCapGeo = new THREE.SphereGeometry(0.15, 8, 6);
  [-38, -30, -21, -5, 11.5, 24.5, 34].forEach((bx) => {
    [13.85, 35.8].forEach((bz) => {
      const b = new THREE.Mesh(quayBollardGeo, stoneQuayMat);
      b.position.set(bx, 0.33, bz);
      addOutline(b, inkMat, 1.12, 1.04, 1.12);
      villageGroup.add(b);
      const cap = new THREE.Mesh(quayBollardCapGeo, goldAccentMat);
      cap.position.set(bx, 0.7, bz);
      villageGroup.add(cap);
    });
  });

  // =========================================================================
  // 11. BOTANICAL ANIME TREES (ZERO PRIMITIVE CONES!)
  //     Riverside Weeping Willows, Gnarled Ancient Banyans & Multi-Stalk Bamboo Groves!
  // =========================================================================
  // A. 8 Sculpted Arched Riverside Weeping Willows leaning over Sông Hoài (North & South banks)
  const buildWeepingWillow = (x: number, z: number, leanToWaterZ: number, phase: number) => {
    const wg = new THREE.Group();
    wg.position.set(x, 0, z);

    const trunkCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0, 1.7, leanToWaterZ * 0.45),
      new THREE.Vector3(0, 3.3, leanToWaterZ * 1.25),
      new THREE.Vector3(0, 4.3, leanToWaterZ * 2.1),
    ]);
    const trunk = new THREE.Mesh(new THREE.TubeGeometry(trunkCurve, 10, 0.22, 7, false), woodDarkMat);
    addOutline(trunk, inkMat, 1.08, 1.01, 1.08);
    wg.add(trunk);

    // Crown foliage cloud + swaying cascading willow leaf curtains dipping over water
    const crownPivot = new THREE.Group();
    crownPivot.position.set(0, 4.2, leanToWaterZ * 2.05);

    const crownC1 = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 3.4), banyanFoliageMat);
    crownC1.position.y = 0.55;
    crownPivot.add(crownC1);
    const crownC2 = crownC1.clone();
    crownC2.rotation.y = Math.PI / 2;
    crownPivot.add(crownC2);

    // 4 Trailing Willow Curtains swaying softly in the river breeze!
    for (let k = 0; k < 4; k += 1) {
      const a = (k / 4) * Math.PI * 2 + 0.4;
      const curtain = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 3.8), willowCurtainMat);
      curtain.position.set(Math.cos(a) * 1.1, -1.5, Math.sin(a) * 1.1);
      curtain.rotation.y = a;
      crownPivot.add(curtain);
    }

    wg.add(crownPivot);
    swayFoliage.push({ obj: crownPivot, phase, amp: 0.055 });
    villageGroup.add(wg);
    addCircleCollider(x, z, 0.65);
  };

  // Place 8 romantic weeping willows along both banks (clear of bridges & boat dock!)
  buildWeepingWillow(-26.5, 13.4, 1, 0.4);
  buildWeepingWillow(-3.6, 13.4, 1, 1.6);
  buildWeepingWillow(26.5, 13.4, 1, 2.8);
  buildWeepingWillow(36.0, 13.4, 1, 4.1);
  buildWeepingWillow(-29.5, 36.2, -1, 0.9);
  buildWeepingWillow(-7.8, 36.2, -1, 2.1);
  buildWeepingWillow(9.6, 36.2, -1, 3.4);
  buildWeepingWillow(31.5, 36.2, -1, 4.8);

  // B. 360° Ancient Perimeter Walls enclosing North & South village edges
  const buildPerimeterWall = (x: number, z: number, len: number, rotY = 0) => {
    const wg = new THREE.Group();
    wg.position.set(x, 0, z);
    wg.rotation.y = rotY;
    const w = new THREE.Mesh(new THREE.BoxGeometry(len, 2.6, 0.72), outerWallMat);
    w.position.y = 1.3;
    addOutline(w, inkMat, 1.005, 1.04, 1.12);
    wg.add(w);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(len + 0.35, 0.42, 1.2), roofMat);
    cap.position.y = 2.72;
    wg.add(cap);
    villageGroup.add(wg);
  };

  buildPerimeterWall(-48.5, -14.0, 56, Math.PI / 2);
  buildPerimeterWall(48.5, -14.0, 56, Math.PI / 2);
  buildPerimeterWall(-48.5, 54.5, 38, Math.PI / 2);
  buildPerimeterWall(48.5, 54.5, 38, Math.PI / 2);
  buildPerimeterWall(0, -41.5, 98, 0);
  buildPerimeterWall(0, 72.5, 98, 0);

  // C. 54 Hand-Painted Sculptural Outer Banyan Trees & Multi-Stalk Curved Bamboo Groves (ZERO CONES!)
  const sharedBanyanCardGeo = new THREE.PlaneGeometry(1, 1);
  const sharedBambooCulmGeo = new THREE.CylinderGeometry(0.08, 0.13, 6.2, 6);
  const sharedBanyanTrunkGeo = new THREE.CylinderGeometry(0.28, 0.46, 3.8, 7);
  const sharedBanyanLimbGeo = new THREE.CylinderGeometry(0.14, 0.24, 2.4, 6);

  for (let i = 0; i < 54; i += 1) {
    const a = (i / 54) * Math.PI * 2;
    const rx = 62 + (i % 3) * 6;
    const rz = 72 + ((i + 1) % 3) * 6;
    const gx = Math.cos(a) * rx;
    const gz = Math.sin(a) * rz + 16;
    if (gz > 12.8 && gz < 37.2) continue;
    // Keep outer trees strictly outside the ancient perimeter walls so no tree ever clips a corner house!
    if (Math.abs(gx) < 52.5 && gz > -45.5 && gz < 76.5) continue;

    const tg = new THREE.Group();
    tg.position.set(gx, 0, gz);
    const sc = 0.88 + (i % 4) * 0.22;

    if (i % 2 === 0) {
      // Sculpted Ancient Banyan Tree (Gnarled Forked Trunk + Multi-Layer Billowing Studio Ghibli Cloud Foliage)
      const trunk = new THREE.Mesh(sharedBanyanTrunkGeo, woodDarkMat);
      trunk.position.y = 1.9;
      trunk.rotation.z = ((i % 3) - 1) * 0.08;
      tg.add(trunk);

      [-0.55, 0.55].forEach((side, lIdx) => {
        const limb = new THREE.Mesh(sharedBanyanLimbGeo, woodDarkMat);
        limb.position.set(side * 0.9, 3.6 + lIdx * 0.2, (lIdx - 0.5) * 0.5);
        limb.rotation.z = -side * 0.62;
        tg.add(limb);
      });

      // 3 layered crossed anime leaf-cloud bouquets!
      const canopy = new THREE.Group();
      canopy.position.y = 5.4;
      const tiers: [number, number, number, number][] = [
        [0, 0.4, 0, 7.6],
        [-2.0, -0.5, 0.8, 5.4],
        [2.0, -0.4, -0.8, 5.6],
      ];
      tiers.forEach(([ox, oy, oz, sz], tIdx) => {
        const p1 = new THREE.Mesh(sharedBanyanCardGeo, banyanFoliageMat);
        p1.scale.set(sz, sz * 0.78, 1);
        p1.position.set(ox, oy, oz);
        p1.rotation.y = a + tIdx * 0.9;
        canopy.add(p1);
        const p2 = p1.clone();
        p2.rotation.y += Math.PI * 0.52;
        canopy.add(p2);
      });
      tg.add(canopy);
    } else {
      // Multi-Stalk Arched Vietnamese Bamboo Clump (Lũy Tre Làng)
      const clump = new THREE.Group();
      for (let s = 0; s < 4; s += 1) {
        const sa = (s / 4) * Math.PI * 2 + i * 0.5;
        const culm = new THREE.Mesh(sharedBambooCulmGeo, bambooCulmMat);
        culm.position.set(Math.cos(sa) * 0.55, 3.0 + (s % 2) * 0.6, Math.sin(sa) * 0.55);
        culm.rotation.z = Math.cos(sa) * 0.14;
        culm.rotation.x = Math.sin(sa) * 0.14;
        clump.add(culm);
      }
      const leafCrown = new THREE.Group();
      leafCrown.position.y = 5.8;
      for (let k = 0; k < 2; k += 1) {
        const sp1 = new THREE.Mesh(sharedBanyanCardGeo, bambooFoliageMat);
        sp1.scale.set(6.2, 5.2, 1);
        sp1.position.y = k * 1.1;
        sp1.rotation.y = k * 0.8 + i;
        leafCrown.add(sp1);
        const sp2 = sp1.clone();
        sp2.rotation.y += Math.PI / 2;
        leafCrown.add(sp2);
      }
      clump.add(leafCrown);
      tg.add(clump);
    }

    tg.scale.setScalar(sc);
    villageGroup.add(tg);
  }

  // =========================================================================
  // 12. SMOOTH ROLLING ANIME VALLEY MOUNTAINS + HILLTOP PAGODA SILHOUETTE
  //     (Positioned cleanly beyond the perimeter walls so ZERO houses are clipped!)
  // =========================================================================
  const sharedHillDomeGeo = new THREE.SphereGeometry(1, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55);
  for (let i = 0; i < 32; i += 1) {
    const a = (i / 32) * Math.PI * 2;
    const rx = 100 + (i % 3) * 10;
    const rz = 108 + ((i + 1) % 3) * 10;
    const hx = Math.cos(a) * rx;
    const hz = Math.sin(a) * rz + 16;
    const isRiverExit = hz > 11 && hz < 39;
    const hillH = isRiverExit ? 9 + (i % 3) * 3 : 16 + ((i * 5) % 14);
    const hillR = 18 + (i % 4) * 3.5;
    const hill = new THREE.Mesh(
      sharedHillDomeGeo,
      i % 2 === 0 ? valleyHillMat : valleyHillFarMat,
    );
    hill.scale.set(hillR * 1.15, hillH, hillR * 0.92);
    hill.position.set(hx, -1.5, hz);
    hill.rotation.y = a;
    villageGroup.add(hill);
  }

  // Scenic Distant Hilltop 3-Tier Pagoda Silhouette (Chùa Trên Đồi) on North-West Ridge!
  const pagodaGroup = new THREE.Group();
  pagodaGroup.position.set(-56, 13.5, -88);
  [
    { y: 0, r: 4.2, h: 2.2 },
    { y: 2.6, r: 3.3, h: 2.0 },
    { y: 5.0, r: 2.4, h: 1.8 },
  ].forEach((tier) => {
    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(tier.r * 0.55, tier.r * 0.62, tier.h, 6),
      valleyHillMat,
    );
    body.position.y = tier.y + tier.h * 0.5;
    pagodaGroup.add(body);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(tier.r, 1.35, 6), roofMat);
    roof.position.y = tier.y + tier.h + 0.55;
    pagodaGroup.add(roof);
  });
  const pagodaSpire = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.22, 2.2, 6), goldAccentMat);
  pagodaSpire.position.y = 8.4;
  pagodaGroup.add(pagodaSpire);
  const pagodaGlow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: warmGlowTex,
      color: 0xffd078,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  pagodaGlow.scale.set(9, 9, 1);
  pagodaGlow.position.y = 4.2;
  pagodaGroup.add(pagodaGlow);
  villageGroup.add(pagodaGroup);

  // Register 4 inner square lantern column colliders (placed by CayNeu3DScene at (±7.6, ±6.8))
  addCircleCollider(-7.6, -6.8, 0.55);
  addCircleCollider(7.6, -6.8, 0.55);
  addCircleCollider(-7.6, 6.6, 0.55);
  addCircleCollider(7.6, 6.6, 0.55);

  // Single-draw-call warm golden fairy-light bulb cloud lining all 36 Phố Phường eaves & awnings!
  if (fairyLightPositions.length >= 3) {
    const fairyGeo = new THREE.BufferGeometry();
    fairyGeo.setAttribute(
      'position',
      new THREE.BufferAttribute(new Float32Array(fairyLightPositions), 3),
    );
    const fairyMat = new THREE.PointsMaterial({
      map: warmGlowTex,
      color: 0xffe296,
      size: 0.72,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
    });
    const fairyPts = new THREE.Points(fairyGeo, fairyMat);
    fairyPts.frustumCulled = false;
    villageGroup.add(fairyPts);
  }

  // =========================================================================
  // 13. PERFORMANCE BATCHING PASS: Collapse ~5,000 static meshes & 220+ lantern
  //     glow sprites across all 36 Phố Phường into ~32 merged WebGL draw calls!
  // =========================================================================
  const excludedFromBatch: THREE.Object3D[] = [
    ...walkableMeshes,
    ...hangingLanterns.map((h) => h.group),
    ...swayFoliage.map((s) => s.obj),
    ...boats.map((b) => b.group),
    ...riverLanterns.map((r) => r.group),
    ...steamPuffs.map((s) => s.sprite),
    pagodaGlow,
    ...(animatedLionHead ? [animatedLionHead] : []),
  ];
  batchStaticGlowSprites(villageGroup, warmGlowTex, excludedFromBatch);
  batchStaticMeshes(villageGroup, excludedFromBatch);

  return {
    waterUniforms,
    boats,
    riverLanterns,
    hangingLanterns,
    walkableMeshes,
    disposeTextures,
    spawnUserRiverLantern,
    triggerKoiFeeding,
    updateEffects,
  };
}
