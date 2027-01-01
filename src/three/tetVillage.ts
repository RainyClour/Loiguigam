import * as THREE from 'three';
import {
  createHouseWallTexture,
  createHouseWindowTexture,
  createRoofTileTexture,
  createShopSignTexture,
  createWoodPlankTexture,
} from './tetTextures';

export interface StreetViewpoint {
  id: string;
  label: string;
  shortLabel: string;
  district: string;
  description: string;
  goatLine: string;
  pos: [number, number, number];
  lookAt: [number, number, number];
  markerPos: [number, number, number];
}

/**
 * 12 Curated Google Street View / Mapillary-inspired street-level viewpoints
 * spanning the expanded anime Vietnamese riverside town around the central Cây Nêu.
 */
export const STREET_VIEWPOINTS: StreetViewpoint[] = [
  {
    id: 'square-front',
    label: 'Quảng trường Cây Nêu',
    shortLabel: 'Quảng trường',
    district: 'Trung tâm',
    description: 'Sân gạch cổ ngay trước Cây Nêu tre cong, hai bên là Hoa Đào và Hoa Mai nở rộ.',
    goatLine:
      'Chào bạn, mình là Bé Dê SSC đây! Ngay trước mặt là Cây Nêu tre cong đung đưa theo gió, hai bên có Hoa Đào và Hoa Mai đón xuân nè.',
    pos: [0, 2.2, 8.6],
    lookAt: [0, 5.2, 0],
    markerPos: [0, 0.05, 8.6],
  },
  {
    id: 'under-tree',
    label: 'Dưới tán Cây Nêu',
    shortLabel: 'Dưới Cây Nêu',
    district: 'Trung tâm',
    description: 'Ngước nhìn cận cảnh các thẻ điều ước, chuông gió đất nung, cờ phướn và đèn đỉnh.',
    goatLine:
      'Đứng sát gốc tre ngước lên nhìn mê lắm! Bạn chạm trực tiếp vào bất kỳ tấm thẻ nào đang đung đưa để đọc lời chúc nha.',
    pos: [2.5, 1.85, 3.3],
    lookAt: [0.2, 6.8, 0],
    markerPos: [2.5, 0.05, 3.3],
  },
  {
    id: 'river-promenade',
    label: 'Bờ sông Hoa Đăng',
    shortLabel: 'Bờ sông',
    district: 'Ven sông',
    description: 'Đường dạo lát đá dọc kè sông Hoài, đèn lồng đổ bóng vàng lấp lánh trên mặt nước.',
    goatLine:
      'Gió ven sông mát rượi luôn! Dưới nước có mấy chục chiếc hoa đăng đang trôi chậm rãi, nhìn về hướng cầu gỗ phía tây cũng chill lắm.',
    pos: [1.6, 2.15, 11.4],
    lookAt: [-3.5, 2.4, 16.5],
    markerPos: [1.6, 0.05, 11.4],
  },
  {
    id: 'boat-dock',
    label: 'Bến thuyền Đêm Xuân',
    shortLabel: 'Bến thuyền',
    district: 'Ven sông',
    description: 'Bậc đá bước sát xuống mép sông nơi thuyền gỗ treo đèn lồng đang neo đậu.',
    goatLine:
      'Ở đây bước sát mép nước được luôn đó. Con thuyền gỗ có treo đèn vàng trước mũi đang bồng bềnh đợi khách du xuân kìa!',
    pos: [7.2, 1.35, 12.6],
    lookAt: [1.2, 1.8, 16.5],
    markerPos: [7.2, -0.25, 12.6],
  },
  {
    id: 'wooden-bridge',
    label: 'Chùa Cầu (Cầu Gỗ Tây)',
    shortLabel: 'Chùa Cầu',
    district: 'Qua sông',
    description: 'Đứng giữa nhịp cầu gỗ mái ngói cong bắc ngang sông Hoài, ngắm toàn cảnh phố cổ.',
    goatLine:
      'Mình thích góc trên Chùa Cầu này nhất! Nhìn sang bên phải là nguyên khu phố cổ rực đèn và ngọn Cây Nêu vươn cao giữa trời sao.',
    pos: [-11.0, 3.7, 21.4],
    lookAt: [1.0, 4.4, 2.0],
    markerPos: [-11.0, 1.82, 21.4],
  },
  {
    id: 'east-bridge',
    label: 'Cầu Đèn Lồng (Đông)',
    shortLabel: 'Cầu Đèn Lồng',
    district: 'Qua sông',
    description: 'Cây cầu gỗ sơn son thứ hai phía Đông treo đầy lồng đèn đỏ vàng soi bóng sông.',
    goatLine:
      'Cầu Đèn Lồng bên phía Đông nối thẳng qua bờ Nam luôn đó. Đứng đây xem thuyền trôi phía dưới và pháo hoa trên bầu trời cực đẹp!',
    pos: [14.5, 3.55, 21.4],
    lookAt: [0.0, 4.2, 3.0],
    markerPos: [14.5, 1.68, 21.4],
  },
  {
    id: 'far-bank-pavilion',
    label: 'Thủy Đình Bờ Nam',
    shortLabel: 'Bờ Nam',
    district: 'Bên kia sông',
    description: 'Vượt sông sang bờ Nam ngắm toàn bộ dãy nhà cổ, hai cây cầu và Cây Nêu soi bóng.',
    goatLine:
      'Tụi mình đã sang tận bên kia sông rồi nè! Từ Thủy Đình Bờ Nam nhìn ngược về quảng trường thấy trọn vẹn cả khu phố đêm xuân luôn.',
    pos: [0.5, 2.45, 33.4],
    lookAt: [0, 4.8, 2.0],
    markerPos: [0.5, 0.35, 33.4],
  },
  {
    id: 'lantern-lane',
    label: 'Phố Đèn Lồng (Đông)',
    shortLabel: 'Phố đèn lồng',
    district: 'Phố cổ',
    description: 'Con phố Tiệm Lồng Đèn và Quán Trà Xuân ấm cúng giăng kín dây đèn rực rỡ.',
    goatLine:
      'Ghé ngang Tiệm Lồng Đèn với Quán Trà Xuân chút ha! Mấy dây đèn lồng đỏ vàng giăng ngang mái ngói lên hình siêu lung linh.',
    pos: [10.4, 2.15, 2.6],
    lookAt: [-0.5, 4.6, -1.2],
    markerPos: [10.4, 0.05, 2.6],
  },
  {
    id: 'tet-market',
    label: 'Chợ Tết & Quán Bánh Chưng',
    shortLabel: 'Chợ Tết',
    district: 'Đông Bắc',
    description: 'Góc chợ xuân nhộn nhịp bày bánh chưng xanh, dưa hấu đỏ và lồng đèn rực rỡ.',
    goatLine:
      'Mùi bánh chưng thơm nức mũi luôn á! Khu Chợ Tết này có gian hàng dưa hấu, bánh chưng xanh với mấy chậu hoa mai vàng ươm.',
    pos: [21.2, 2.15, -10.2],
    lookAt: [12.0, 3.2, -11.5],
    markerPos: [21.2, 0.05, -10.2],
  },
  {
    id: 'west-veranda',
    label: 'Phố Thư Pháp (Tây)',
    shortLabel: 'Phố thư pháp',
    district: 'Phố cổ',
    description: 'Dãy nhà cổ tường vàng mái ngói âm dương phía Tây cùng gian khai bút câu đối.',
    goatLine:
      'Bên này là dãy nhà cổ tường vàng với gian Thư Pháp đầu năm. Bạn thử dùng nút di chuyển đi thẳng xuống phía Nam là ra tới Chùa Cầu đó!',
    pos: [-10.4, 2.15, 2.4],
    lookAt: [0.5, 4.8, -0.5],
    markerPos: [-10.4, 0.05, 2.4],
  },
  {
    id: 'blossom-garden',
    label: 'Vườn Đào Mai & Hồ Sen',
    shortLabel: 'Vườn hoa xuân',
    district: 'Tây Bắc',
    description: 'Góc vườn cổ tự yên bình có hồ nước nhỏ, đình thưởng trà lục giác và hoa xuân.',
    goatLine:
      'Ai thích yên tĩnh thì ra Vườn Đào Mai này ngồi hóng gió nha. Có hồ nước nhỏ, đình thưởng trà với cánh hoa rơi nhẹ nhàng cực thư giãn.',
    pos: [-21.5, 2.15, -10.6],
    lookAt: [-12.0, 3.2, -11.0],
    markerPos: [-21.5, 0.05, -10.6],
  },
  {
    id: 'north-gate',
    label: 'Cổng Tam Quan & Đại Lộ Bắc',
    shortLabel: 'Cổng Tam Quan',
    district: 'Phía Bắc',
    description: 'Cổng làng 2 tầng mái ngói uy nghiêm mở trục đường chính thẳng vào Cây Nêu.',
    goatLine:
      'Đây là Cổng Tam Quan Phố Cổ SSC! Đứng dưới mái ngói hai tầng nhìn xuyên qua Cây Nêu ra tận bờ sông đẹp như phim anime luôn.',
    pos: [0.2, 2.2, -15.4],
    lookAt: [0, 4.6, 2.0],
    markerPos: [0.2, 0.05, -15.4],
  },
];

const WEST_BRIDGE_X = -11.0;
const EAST_BRIDGE_X = 14.5;
const BRIDGE_START_Z = 11.8;
const BRIDGE_LEN = 19.8;

/**
 * Returns the exact walkable ground elevation Y for any (x, z) in the expanded town,
 * or null if that spot is blocked (open deep river, solid house footprint, or inside altar).
 */
export function getWalkableGroundY(x: number, z: number): number | null {
  // World walk bounds
  if (x < -34 || x > 34 || z < -28 || z > 39.5) return null;

  // Keep outside the central Cây Nêu stone altar
  if (Math.hypot(x, z) < 2.45) return null;

  // River zone (z between 12.15 and 31.55): walkable ONLY on the 2 arched bridges or boat dock steps!
  if (z > 12.15 && z < 31.55) {
    // Boat landing staircase (x in [5.4, 9.0], z in [12.15, 14.1])
    if (x >= 5.4 && x <= 9.0 && z <= 14.1) {
      const t = (z - 12.15) / 1.95;
      return -0.1 - t * 0.72;
    }
    // West Arched Covered Bridge (Chùa Cầu)
    if (Math.abs(x - WEST_BRIDGE_X) <= 1.45) {
      const t = Math.max(0, Math.min(1, (z - BRIDGE_START_Z) / BRIDGE_LEN));
      return Math.sin(t * Math.PI) * 1.82;
    }
    // East Arched Lantern Bridge (Cầu Đèn Lồng)
    if (Math.abs(x - EAST_BRIDGE_X) <= 1.45) {
      const t = Math.max(0, Math.min(1, (z - BRIDGE_START_Z) / BRIDGE_LEN));
      return Math.sin(t * Math.PI) * 1.68;
    }
    return null;
  }

  // South Bank Thủy Đình raised platform
  if (z >= 31.55) {
    if (Math.hypot(x - 0.5, z - 35.6) < 4.2) {
      return 0.32;
    }
    return 0;
  }

  // Main North town plaza, side streets, Tet Market, Blossom Garden & North Boulevard
  return 0;
}

export interface VillageAnimationHandles {
  waterUniforms: { uTime: { value: number } };
  boats: { group: THREE.Group; baseY: number; baseX: number; driftAmp: number; phase: number }[];
  riverLanterns: { group: THREE.Group; speed: number; baseZ: number; phase: number }[];
  hangingLanterns: { group: THREE.Group; phase: number }[];
  walkableMeshes: THREE.Mesh[];
  disposeTextures: THREE.Texture[];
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
 * Builds the expanded, GPU-optimized anime 3D Vietnamese Riverside Ancient Town:
 * - Large stone town square, North Festival Boulevard, East & West ancient house lanes
 * - Northeast Tet Market (Chợ Tết: bánh chưng, dưa hấu, flower stalls)
 * - Northwest Spring Blossom Garden (Vườn Đào Mai: koi lotus pond, tea gazebo, blossom trees)
 * - Two arched bridges across the animated moonlit river (Chùa Cầu West + Cầu Đèn Lồng East)
 * - Walkable South Riverbank with hexagonal Thủy Đình Pavilion & distant village houses
 * - Strictly capped dynamic PointLights (4 lights) for silky 60fps mobile & desktop rendering!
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
  const villageGroup = new THREE.Group();
  parent.add(villageGroup);

  // Procedural village textures
  const wallOchreTex = createHouseWallTexture('ochre');
  const wallIvoryTex = createHouseWallTexture('ivory');
  const wallTerraTex = createHouseWallTexture('terracotta');
  const roofTileTex = createRoofTileTexture();
  const windowTex = createHouseWindowTexture();
  const woodPlankTex = createWoodPlankTexture();
  const signLanternTex = createShopSignTexture('LỒNG ĐÈN', 'PHỐ CỔ XUÂN');
  const signTeaTex = createShopSignTexture('TRÀ XUÂN', 'BÊN SÔNG HOÀI');
  const signGateTex = createShopSignTexture('PHỐ CỔ SSC', 'AN KHANG · THỊNH VƯỢNG');
  const signCalligraphyTex = createShopSignTexture('THƯ PHÁP', 'KHAI BÚT ĐẦU NĂM');
  const signMarketTex = createShopSignTexture('CHỢ TẾT', 'BÁNH CHƯNG · HOA XUÂN');
  const signGardenTex = createShopSignTexture('THƯỞNG TRÀ', 'VƯỜN ĐÀO MAI');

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
    signGardenTex,
  ];

  // Shared anime cel materials (reused across all structures for lean GPU memory)
  const wallMats = {
    ochre: new THREE.MeshToonMaterial({ map: wallOchreTex, gradientMap: celGradientMap }),
    ivory: new THREE.MeshToonMaterial({ map: wallIvoryTex, gradientMap: celGradientMap }),
    terracotta: new THREE.MeshToonMaterial({ map: wallTerraTex, gradientMap: celGradientMap }),
  };
  const roofMat = new THREE.MeshToonMaterial({ map: roofTileTex, gradientMap: celGradientMap });
  const woodDarkMat = new THREE.MeshToonMaterial({ color: 0x4b2722, gradientMap: celGradientMap });
  const woodPlankMat = new THREE.MeshToonMaterial({ map: woodPlankTex, gradientMap: celGradientMap });
  const lacquerRedMat = new THREE.MeshToonMaterial({ color: 0x9e212b, gradientMap: celGradientMap });
  const stoneQuayMat = new THREE.MeshToonMaterial({ color: 0x6f6587, gradientMap: celGradientMap });
  const windowGlowMat = new THREE.MeshBasicMaterial({ map: windowTex });
  const coupletMat = new THREE.MeshBasicMaterial({ color: 0xdc2e2e });
  const goldAccentMat = new THREE.MeshToonMaterial({ color: 0xf7cf6d, gradientMap: celGradientMap });
  const banhChungMat = new THREE.MeshToonMaterial({ color: 0x3b8a4e, gradientMap: celGradientMap });
  const watermelonMat = new THREE.MeshToonMaterial({ color: 0x266b38, gradientMap: celGradientMap });
  const gardenGrassMat = new THREE.MeshToonMaterial({ color: 0x2d694c, gradientMap: celGradientMap });

  const hangingLanterns: { group: THREE.Group; phase: number }[] = [];
  const walkableMeshes: THREE.Mesh[] = [];

  // =========================================================================
  // 1. EXPANDED STONE TOWN PLAZA, SIDE DISTRICTS & RIVERSIDE EMBANKMENT
  // =========================================================================
  stoneMap.repeat.set(14, 12);
  stoneBump.repeat.set(14, 12);

  const groundMat = new THREE.MeshToonMaterial({
    map: stoneMap,
    bumpMap: stoneBump,
    bumpScale: 0.045,
    gradientMap: celGradientMap,
  });
  const plazaGround = new THREE.Mesh(new THREE.BoxGeometry(88, 1.5, 48), groundMat);
  plazaGround.position.set(0, -0.75, -11.8);
  plazaGround.receiveShadow = true;
  villageGroup.add(plazaGround);
  walkableMeshes.push(plazaGround);

  // Carved stone riverfront quay wall along z = 12.2
  const quayWall = new THREE.Mesh(new THREE.BoxGeometry(88, 1.7, 0.7), stoneQuayMat);
  quayWall.position.set(0, -0.78, 12.2);
  quayWall.receiveShadow = true;
  villageGroup.add(quayWall);

  // Stone riverside bollards & vintage wooden lantern posts along the extended promenade
  const bollardXPositions = [-30, -24, -18, -6.5, -2.5, 1.2, 4.2, 10.6, 19.2, 24.5, 30.0];
  const bollardGeo = new THREE.BoxGeometry(0.36, 0.68, 0.36);
  const bollardCapGeo = new THREE.SphereGeometry(0.16, 8, 8);
  const lampPostGeo = new THREE.CylinderGeometry(0.08, 0.11, 3.6, 8);
  const lampArmGeo = new THREE.BoxGeometry(0.1, 0.1, 0.85);

  bollardXPositions.forEach((bx, idx) => {
    const bollard = new THREE.Mesh(bollardGeo, stoneQuayMat);
    bollard.position.set(bx, 0.34, 11.95);
    addOutline(bollard, inkMat, 1.1, 1.04, 1.1);
    villageGroup.add(bollard);

    const cap = new THREE.Mesh(bollardCapGeo, goldAccentMat);
    cap.position.set(bx, 0.74, 11.95);
    villageGroup.add(cap);

    if (idx % 2 === 1) {
      const lampGroup = new THREE.Group();
      lampGroup.position.set(bx, 0, 11.85);

      const post = new THREE.Mesh(lampPostGeo, woodDarkMat);
      post.position.y = 1.8;
      addOutline(post, inkMat, 1.15, 1.005, 1.15);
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

  // Stone Boat Landing Staircase (Bến thuyền Đêm Xuân) at x = 5.4..9.0
  for (let s = 0; s < 5; s += 1) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.28, 0.65), stoneQuayMat);
    step.position.set(7.2, -0.14 - s * 0.24, 12.45 + s * 0.56);
    step.receiveShadow = true;
    addOutline(step, inkMat, 1.02, 1.08, 1.06);
    villageGroup.add(step);
    if (s <= 2) walkableMeshes.push(step);
  }
  [-1.95, 1.95].forEach((dx) => {
    const cheek = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.0, 2.7), stoneQuayMat);
    cheek.position.set(7.2 + dx, -0.45, 13.5);
    addOutline(cheek, inkMat, 1.1, 1.04, 1.02);
    villageGroup.add(cheek);
  });

  // =========================================================================
  // 2. ANIMATED ANIME MOONLIT RIVER (Sông Hoài Đêm Xuân)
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
        float across = clamp((vWorldPos.z - 12.0) / 20.0, 0.0, 1.0);
        vec3 nearCol = vec3(0.11, 0.14, 0.34);
        vec3 midCol  = vec3(0.17, 0.16, 0.42);
        vec3 farCol  = vec3(0.27, 0.18, 0.43);
        vec3 col = mix(nearCol, midCol, smoothstep(0.0, 0.55, across));
        col = mix(col, farCol, smoothstep(0.55, 1.0, across));

        float w1 = sin(vWorldPos.z * 2.8 - uTime * 1.9 + sin(vWorldPos.x * 0.45 + uTime * 0.7) * 1.6);
        float w2 = cos(vWorldPos.z * 4.6 + uTime * 1.3 + vWorldPos.x * 0.7);
        float ripple = step(0.68, w1 * 0.6 + w2 * 0.4);

        // Warm golden town & lantern reflections near both banks
        float nearRefl = smoothstep(21.5, 12.2, vWorldPos.z) * smoothstep(38.0, 6.0, abs(vWorldPos.x));
        float farRefl  = smoothstep(23.5, 31.4, vWorldPos.z) * smoothstep(34.0, 4.0, abs(vWorldPos.x));
        vec3 goldRefl = vec3(1.0, 0.76, 0.38);
        col = mix(col, goldRefl, ripple * clamp(nearRefl + farRefl * 0.7, 0.0, 1.0) * 0.48);

        // Moonlit silvery-cream shimmer band
        float moonBand = exp(-pow((vWorldPos.x - 10.0) * 0.07, 2.0)) * smoothstep(13.0, 26.0, vWorldPos.z);
        float moonRipple = step(0.58, sin(vWorldPos.z * 3.8 + uTime * 2.1 + vWorldPos.x * 0.35));
        col = mix(col, vec3(1.0, 0.95, 0.78), moonRipple * moonBand * 0.52);

        // Crisp anime cel water foam ribbon along both riverbanks
        float nearFoam = smoothstep(0.65, 0.0, abs(vWorldPos.z - 12.55) + sin(vWorldPos.x * 1.4 + uTime * 2.0) * 0.12);
        float farFoam  = smoothstep(0.65, 0.0, abs(vWorldPos.z - 31.35) + cos(vWorldPos.x * 1.2 - uTime * 1.6) * 0.12);
        col = mix(col, vec3(0.84, 0.85, 1.0), clamp(nearFoam + farFoam, 0.0, 1.0) * 0.42);

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });

  const riverMesh = new THREE.Mesh(new THREE.PlaneGeometry(160, 26, 1, 1), riverMat);
  riverMesh.rotation.x = -Math.PI / 2;
  riverMesh.position.set(0, -1.12, 22.0);
  villageGroup.add(riverMesh);

  // =========================================================================
  // 3. TWO ARCHED BRIDGES ACROSS SÔNG HOÀI (West Chùa Cầu + East Cầu Đèn Lồng)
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

    // Timber pilings in the river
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
      // West Chùa Cầu terracotta-tiled pavilion roof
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
      // East Cầu Đèn Lồng: 3 festive red overhead lantern archways along the bridge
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

  buildArchedBridge(WEST_BRIDGE_X, 1.82, true);
  buildArchedBridge(EAST_BRIDGE_X, 1.68, false);

  // Single warm bridge/river PointLight to keep GPU light count lean
  const riverBridgeLight = new THREE.PointLight(0xffb454, 4.2, 24, 1.45);
  riverBridgeLight.position.set(-10.5, 4.2, 21.5);
  villageGroup.add(riverBridgeLight);

  // =========================================================================
  // 4. FLOATING WOODEN SAMPAN BOATS & 34 DRIFTING HOA ĐĂNG LANTERNS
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
    { x: 7.4, z: 15.6, rotY: 0.14, awning: true, drift: 0.15, phase: 0.2 },
    { x: -1.8, z: 20.2, rotY: -0.22, awning: true, drift: 0.7, phase: 1.9 },
    { x: 22.5, z: 22.8, rotY: 0.18, awning: false, drift: 0.6, phase: 3.6 },
    { x: -22.0, z: 24.5, rotY: -0.15, awning: true, drift: 0.55, phase: 4.8 },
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
  const lotusGeo = new THREE.ConeGeometry(0.18, 0.14, 6);

  for (let i = 0; i < 34; i += 1) {
    const g = new THREE.Group();
    const lotus = new THREE.Mesh(lotusGeo, i % 2 === 0 ? lotusMatPink : lotusMatGold);
    lotus.rotation.x = Math.PI;
    lotus.position.y = 0.08;
    g.add(lotus);

    const glow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: warmGlowTex,
        color: i % 2 === 0 ? 0xffb4d2 : 0xffd773,
        transparent: true,
        opacity: 0.78,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    glow.scale.set(0.9, 0.9, 1);
    glow.position.y = 0.14;
    g.add(glow);

    const startX = -32 + (i / 34) * 64;
    const baseZ = 13.5 + ((i * 4.1) % 16.5);
    g.position.set(startX, -1.09, baseZ);
    villageGroup.add(g);
    riverLanterns.push({ group: g, speed: 0.35 + (i % 5) * 0.1, baseZ, phase: i * 1.2 });
  }

  // =========================================================================
  // 5. DETAILED ANCIENT VIETNAMESE TOWN HOUSES (Expanded Streets & Avenue)
  // =========================================================================
  interface HouseOptions {
    width: number;
    depth: number;
    stories: 1 | 2;
    wallVariant: 'ochre' | 'ivory' | 'terracotta';
    signTex?: THREE.Texture;
    lanternCount?: number;
    hasShopBench?: boolean;
  }

  const buildAncientHouse = (opts: HouseOptions): THREE.Group => {
    const house = new THREE.Group();
    const { width, depth, stories, wallVariant, signTex, lanternCount = 3 } = opts;
    const floorH = 3.1;
    const totalH = floorH * stories;

    const body = new THREE.Mesh(new THREE.BoxGeometry(width, totalH, depth), wallMats[wallVariant]);
    body.position.y = totalH * 0.5;
    body.receiveShadow = true;
    addOutline(body, inkMat, 1.015, 1.012, 1.015);
    house.add(body);

    const frontZ = depth * 0.5;
    const eaveY = floorH - 0.15;
    const eaveDepth = 1.45;
    const eave = new THREE.Mesh(new THREE.BoxGeometry(width + 0.5, 0.16, eaveDepth), roofMat);
    eave.position.set(0, eaveY, frontZ + eaveDepth * 0.45);
    eave.rotation.x = 0.28;
    addOutline(eave, inkMat, 1.015, 1.2, 1.04);
    house.add(eave);

    [-width * 0.44, -width * 0.16, width * 0.16, width * 0.44].forEach((px) => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, floorH - 0.25, 0.16), woodDarkMat);
      post.position.set(px, (floorH - 0.25) * 0.5, frontZ + eaveDepth * 0.78);
      house.add(post);
    });

    const doorW = Math.min(2.6, width * 0.42);
    const door = new THREE.Mesh(new THREE.PlaneGeometry(doorW, 2.25), windowGlowMat);
    door.position.set(0, 1.22, frontZ + 0.04);
    house.add(door);

    [-doorW * 0.5 - 0.24, doorW * 0.5 + 0.24].forEach((cx) => {
      const scroll = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 1.85), coupletMat);
      scroll.position.set(cx, 1.38, frontZ + 0.05);
      house.add(scroll);
    });

    if (width >= 6.2) {
      [-width * 0.34, width * 0.34].forEach((wx) => {
        const win = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 1.35), windowGlowMat);
        win.position.set(wx, 1.55, frontZ + 0.04);
        house.add(win);
      });
    }

    if (signTex) {
      const sign = new THREE.Mesh(
        new THREE.BoxGeometry(2.55, 0.78, 0.1),
        new THREE.MeshBasicMaterial({ map: signTex }),
      );
      sign.position.set(0, eaveY + 0.18, frontZ + eaveDepth * 0.85);
      addOutline(sign, inkMat, 1.04, 1.08, 1.25);
      house.add(sign);
    }

    if (stories === 2) {
      const balY = floorH + 0.12;
      const balcony = new THREE.Mesh(new THREE.BoxGeometry(width - 0.6, 0.16, 1.05), woodPlankMat);
      balcony.position.set(0, balY, frontZ + 0.5);
      house.add(balcony);

      const rail = new THREE.Mesh(new THREE.BoxGeometry(width - 0.6, 0.68, 0.1), woodDarkMat);
      rail.position.set(0, balY + 0.42, frontZ + 0.96);
      house.add(rail);

      const winCount = width >= 6.5 ? 3 : 2;
      for (let w = 0; w < winCount; w += 1) {
        const wx = (w / (winCount - 1) - 0.5) * (width * 0.56);
        const uWin = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 1.48), windowGlowMat);
        uWin.position.set(wx, floorH + 1.55, frontZ + 0.04);
        house.add(uWin);
      }
    }

    const roofH = 1.95;
    const slopeLen = Math.hypot(depth * 0.64, roofH);
    const roofAngle = Math.atan2(roofH, depth * 0.58);

    const frontSlope = new THREE.Mesh(new THREE.BoxGeometry(width + 1.05, 0.22, slopeLen), roofMat);
    frontSlope.position.set(0, totalH + roofH * 0.46, depth * 0.29);
    frontSlope.rotation.x = roofAngle;
    addOutline(frontSlope, inkMat, 1.015, 1.15, 1.02);
    house.add(frontSlope);

    const backSlope = new THREE.Mesh(new THREE.BoxGeometry(width + 1.05, 0.22, slopeLen), roofMat);
    backSlope.position.set(0, totalH + roofH * 0.46, -depth * 0.29);
    backSlope.rotation.x = -roofAngle;
    house.add(backSlope);

    const gableShape = new THREE.Shape();
    gableShape.moveTo(-depth * 0.5, 0);
    gableShape.lineTo(depth * 0.5, 0);
    gableShape.lineTo(0, roofH);
    gableShape.closePath();
    const gableGeo = new THREE.ShapeGeometry(gableShape);
    [-width * 0.5, width * 0.5].forEach((gx) => {
      const gable = new THREE.Mesh(gableGeo, wallMats[wallVariant]);
      gable.rotation.y = Math.PI / 2;
      gable.position.set(gx, totalH, 0);
      house.add(gable);
    });

    const ridge = new THREE.Mesh(new THREE.BoxGeometry(width + 1.35, 0.24, 0.26), lacquerRedMat);
    ridge.position.set(0, totalH + roofH + 0.04, 0);
    house.add(ridge);

    [-width * 0.5 - 0.58, width * 0.5 + 0.58].forEach((fx) => {
      const finial = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.55, 5), goldAccentMat);
      finial.position.set(fx, totalH + roofH + 0.28, 0);
      finial.rotation.z = fx < 0 ? 0.38 : -0.38;
      house.add(finial);
    });

    for (let l = 0; l < lanternCount; l += 1) {
      const lx = lanternCount === 1 ? 0 : (l / (lanternCount - 1) - 0.5) * (width * 0.78);
      const lp = new THREE.Group();
      lp.position.set(lx, eaveY - 0.25, frontZ + eaveDepth * 0.84);
      const lan = buildLantern(
        l % 2 === 0 ? silkCrimsonTex : silkAmberTex,
        warmGlowTex,
        celGradientMap,
        inkMat,
        0.5,
      );
      lan.position.y = -0.36;
      lp.add(lan);
      house.add(lp);
      hangingLanterns.push({ group: lp, phase: lx * 0.7 + l * 1.1 });
    }

    if (opts.hasShopBench) {
      const table = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.65, 0.72), woodPlankMat);
      table.position.set(-width * 0.26, 0.325, frontZ + 1.55);
      house.add(table);
      [-0.45, 0.45].forEach((sx) => {
        const stool = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.42, 8), woodDarkMat);
        stool.position.set(-width * 0.26 + sx, 0.21, frontZ + 2.2);
        house.add(stool);
      });
    }

    return house;
  };

  // --- Central Square & Avenue Houses (10 bespoke ancient houses!) ---
  const houseConfigs: (HouseOptions & { x: number; z: number; rotY: number })[] = [
    // Inner North Row flanking Tam Quan Archway
    { x: -9.0, z: -16.8, rotY: 0, width: 7.4, depth: 5.2, stories: 2, wallVariant: 'ochre', lanternCount: 4 },
    { x: 9.0, z: -16.8, rotY: 0, width: 7.4, depth: 5.2, stories: 2, wallVariant: 'ivory', lanternCount: 4 },
    // North Festival Boulevard (beyond Tam Quan Archway)
    { x: -7.8, z: -26.2, rotY: Math.PI / 2, width: 7.2, depth: 5.0, stories: 2, wallVariant: 'terracotta', lanternCount: 3 },
    { x: 7.8, z: -26.2, rotY: -Math.PI / 2, width: 7.2, depth: 5.0, stories: 2, wallVariant: 'ochre', lanternCount: 3 },
    // East Row (Phố Đèn Lồng — open passage north of -1.5 to Tet Market!)
    { x: 16.0, z: -4.2, rotY: -Math.PI / 2, width: 7.0, depth: 5.0, stories: 2, wallVariant: 'ochre', signTex: signLanternTex, lanternCount: 5 },
    { x: 16.0, z: 4.4, rotY: -Math.PI / 2, width: 7.0, depth: 5.0, stories: 2, wallVariant: 'terracotta', signTex: signTeaTex, lanternCount: 4, hasShopBench: true },
    // Far East Riverfront House
    { x: 26.8, z: 4.8, rotY: 0, width: 7.0, depth: 4.8, stories: 2, wallVariant: 'ivory', lanternCount: 3 },
    // West Row (Phố Thư Pháp — open passage north to Blossom Garden!)
    { x: -16.0, z: -4.2, rotY: Math.PI / 2, width: 7.0, depth: 5.0, stories: 2, wallVariant: 'ochre', signTex: signCalligraphyTex, lanternCount: 4 },
    { x: -16.0, z: 4.4, rotY: Math.PI / 2, width: 7.0, depth: 5.0, stories: 2, wallVariant: 'ivory', lanternCount: 4, hasShopBench: true },
    // Far West Riverfront House
    { x: -26.8, z: 4.8, rotY: 0, width: 7.0, depth: 4.8, stories: 2, wallVariant: 'terracotta', lanternCount: 3 },
  ];

  houseConfigs.forEach((cfg) => {
    const h = buildAncientHouse(cfg);
    h.position.set(cfg.x, 0, cfg.z);
    h.rotation.y = cfg.rotY;
    villageGroup.add(h);
  });

  // --- Center-North Ceremonial Town Gate (Cổng Tam Quan Phố Cổ SSC at (0, 0, -17.8)) ---
  const gateGroup = new THREE.Group();
  gateGroup.position.set(0, 0, -17.8);
  villageGroup.add(gateGroup);

  [-2.8, 2.8].forEach((gx) => {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.72, 4.8, 0.72), lacquerRedMat);
    pillar.position.set(gx, 2.4, 0);
    addOutline(pillar, inkMat, 1.07, 1.01, 1.07);
    gateGroup.add(pillar);

    const base = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.65, 1.0), stoneQuayMat);
    base.position.set(gx, 0.325, 0);
    gateGroup.add(base);
  });

  const gateLint = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.64, 0.76), lacquerRedMat);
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

  const gateRoof1 = new THREE.Mesh(new THREE.ConeGeometry(5.1, 1.48, 4), roofMat);
  gateRoof1.rotation.y = Math.PI / 4;
  gateRoof1.scale.set(1.25, 1, 0.62);
  gateRoof1.position.set(0, 5.65, 0);
  addOutline(gateRoof1, inkMat, 1.03, 1.06, 1.03);
  gateGroup.add(gateRoof1);

  const gateRoof2 = new THREE.Mesh(new THREE.ConeGeometry(3.3, 1.25, 4), roofMat);
  gateRoof2.rotation.y = Math.PI / 4;
  gateRoof2.scale.set(1.22, 1, 0.62);
  gateRoof2.position.set(0, 6.68, 0);
  addOutline(gateRoof2, inkMat, 1.04, 1.06, 1.04);
  gateGroup.add(gateRoof2);

  [-2.35, 2.35].forEach((gx, idx) => {
    const lp = new THREE.Group();
    lp.position.set(gx, 4.25, 0.56);
    const lan = buildLantern(silkCrimsonTex, warmGlowTex, celGradientMap, inkMat, 0.62);
    lan.position.y = -0.45;
    lp.add(lan);
    gateGroup.add(lp);
    hangingLanterns.push({ group: lp, phase: idx * 2.1 });
  });

  // =========================================================================
  // 6. NORTHEAST TET MARKET DISTRICT (Chợ Tết & Quán Bánh Chưng around x=24, z=-15)
  // =========================================================================
  const marketGroup = new THREE.Group();
  marketGroup.position.set(24.5, 0, -15.5);
  villageGroup.add(marketGroup);

  const buildMarketStall = (sx: number, sz: number, rotY: number, kind: 'banhchung' | 'melon' | 'lantern') => {
    const stall = new THREE.Group();
    stall.position.set(sx, 0, sz);
    stall.rotation.y = rotY;

    // 4 bamboo/wood corner posts
    [-1.7, 1.7].forEach((px) => {
      [-1.0, 1.0].forEach((pz) => {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 2.8, 7), woodDarkMat);
        post.position.set(px, 1.4, pz);
        stall.add(post);
      });
    });

    // Festive pitched tiled awning
    const awning = new THREE.Mesh(new THREE.BoxGeometry(4.1, 0.16, 2.8), roofMat);
    awning.position.set(0, 2.88, 0);
    awning.rotation.x = 0.18;
    addOutline(awning, inkMat, 1.02, 1.15, 1.03);
    stall.add(awning);

    // Wooden counter table
    const counter = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.92, 1.15), woodPlankMat);
    counter.position.set(0, 0.46, 0.3);
    addOutline(counter, inkMat, 1.02, 1.06, 1.04);
    stall.add(counter);

    if (kind === 'banhchung') {
      // Stacked square green Bánh Chưng tied with bamboo strings!
      for (let i = 0; i < 6; i += 1) {
        const bc = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.16, 0.46), banhChungMat);
        bc.position.set(-1.1 + (i % 3) * 0.65, 1.0 + Math.floor(i / 3) * 0.17, 0.3);
        addOutline(bc, inkMat, 1.06, 1.12, 1.06);
        stall.add(bc);
      }
      const sign = new THREE.Mesh(
        new THREE.BoxGeometry(2.4, 0.72, 0.08),
        new THREE.MeshBasicMaterial({ map: signMarketTex }),
      );
      sign.position.set(0, 2.48, 1.1);
      stall.add(sign);
    } else if (kind === 'melon') {
      // Bright green round Tet watermelons + red blessing paper diamonds
      for (let i = 0; i < 5; i += 1) {
        const wm = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 8), watermelonMat);
        wm.position.set(-1.1 + i * 0.55, 1.12, 0.3 + (i % 2) * 0.18);
        addOutline(wm, inkMat, 1.07);
        stall.add(wm);
      }
    } else {
      // Hanging lantern stall!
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
        hangingLanterns.push({ group: lp, phase: idx * 1.4 + sx });
      });
    }

    // 2 warm stall lanterns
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
      hangingLanterns.push({ group: lp, phase: sx + idx });
    });

    marketGroup.add(stall);
  };

  buildMarketStall(-2.4, -3.5, 0.12, 'banhchung');
  buildMarketStall(3.2, -2.5, -0.22, 'melon');
  buildMarketStall(4.2, 4.2, -Math.PI * 0.55, 'lantern');

  const marketLight = new THREE.PointLight(0xffb452, 4.0, 22, 1.45);
  marketLight.position.set(0, 4.2, 0.5);
  marketGroup.add(marketLight);

  // =========================================================================
  // 7. NORTHWEST SPRING BLOSSOM GARDEN & LOTUS POND (Vườn Đào Mai at x=-24, z=-15)
  // =========================================================================
  const gardenGroup = new THREE.Group();
  gardenGroup.position.set(-24.5, 0, -15.5);
  villageGroup.add(gardenGroup);

  // Lush circular garden grass border
  const gardenLawn = new THREE.Mesh(new THREE.CylinderGeometry(8.6, 8.8, 0.12, 24), gardenGrassMat);
  gardenLawn.position.y = 0.06;
  gardenGroup.add(gardenLawn);

  // Tranquil glowing lotus koi pond
  const pondRing = new THREE.Mesh(new THREE.TorusGeometry(3.4, 0.24, 8, 28), stoneQuayMat);
  pondRing.rotation.x = Math.PI / 2;
  pondRing.position.set(-1.0, 0.18, 1.5);
  gardenGroup.add(pondRing);

  const pondWater = new THREE.Mesh(
    new THREE.CircleGeometry(3.35, 24),
    new THREE.MeshBasicMaterial({ color: 0x25386e }),
  );
  pondWater.rotation.x = -Math.PI / 2;
  pondWater.position.set(-1.0, 0.14, 1.5);
  gardenGroup.add(pondWater);

  // Hexagonal Garden Tea Gazebo (Đình Thưởng Trà)
  const gazebo = new THREE.Group();
  gazebo.position.set(2.8, 0, -2.6);
  const gBase = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.8, 0.36, 6), stoneQuayMat);
  gBase.position.y = 0.18;
  gazebo.add(gBase);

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
    new THREE.BoxGeometry(2.1, 0.65, 0.08),
    new THREE.MeshBasicMaterial({ map: signGardenTex }),
  );
  gSign.position.set(0, 3.15, 2.18);
  gazebo.add(gSign);

  const gLan = buildLantern(silkAmberTex, warmGlowTex, celGradientMap, inkMat, 0.52);
  gLan.position.set(0, 2.65, 0);
  gazebo.add(gLan);
  gardenGroup.add(gazebo);

  // Lightweight anime Hoa Đào & Hoa Mai garden trees framing the pond
  const gardenCardGeo = new THREE.PlaneGeometry(1.5, 1.5);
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
    { x: -5.4, z: -2.4, kind: 'dao' },
    { x: -4.8, z: 5.2, kind: 'mai' },
    { x: 5.4, z: 4.5, kind: 'dao' },
    { x: -0.5, z: -6.2, kind: 'mai' },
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
      card.position.set(Math.cos(a) * 0.75, 2.55 + (c % 2) * 0.55, Math.sin(a) * 0.75);
      card.rotation.y = a + 0.6;
      const sc = 1.0 + (c % 3) * 0.2;
      card.scale.set(sc, sc, 1);
      tg.add(card);
    }
    gardenGroup.add(tg);
  });

  // =========================================================================
  // 8. OVERHEAD FESTIVE LANTERN FESTOONS
  // =========================================================================
  const festoonSpans: [THREE.Vector3, THREE.Vector3][] = [
    [new THREE.Vector3(-12.8, 4.8, -4.2), new THREE.Vector3(-7.6, 5.1, -6.8)],
    [new THREE.Vector3(12.8, 4.8, -4.2), new THREE.Vector3(7.6, 5.1, -6.8)],
    [new THREE.Vector3(-12.8, 4.8, 4.4), new THREE.Vector3(-7.6, 5.1, 6.6)],
    [new THREE.Vector3(12.8, 4.8, 4.4), new THREE.Vector3(7.6, 5.1, 6.6)],
    [new THREE.Vector3(-6.0, 5.0, -22.5), new THREE.Vector3(6.0, 5.0, -22.5)],
  ];
  const cableMat = new THREE.LineBasicMaterial({ color: 0xffd77d, transparent: true, opacity: 0.62 });
  festoonSpans.forEach(([pA, pB], sIdx) => {
    const mid = pA.clone().lerp(pB, 0.5);
    mid.y -= 0.72;
    const curve = new THREE.QuadraticBezierCurve3(pA, mid, pB);
    villageGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve.getPoints(12)), cableMat));

    [0.25, 0.5, 0.75].forEach((u, k) => {
      const lp = new THREE.Group();
      lp.position.copy(curve.getPoint(u));
      const lan = buildLantern(
        (sIdx + k) % 2 === 0 ? silkCrimsonTex : silkAmberTex,
        warmGlowTex,
        celGradientMap,
        inkMat,
        0.42,
      );
      lan.position.y = -0.32;
      lp.add(lan);
      villageGroup.add(lp);
      hangingLanterns.push({ group: lp, phase: sIdx * 1.4 + k * 0.8 });
    });
  });

  // =========================================================================
  // 9. WALKABLE SOUTH RIVERBANK + THỦY ĐÌNH PAVILION (Bờ Nam at z = 31.6 .. 44)
  // =========================================================================
  const southBank = new THREE.Mesh(new THREE.BoxGeometry(92, 1.8, 18), groundMat);
  southBank.position.set(0, -0.9, 40.6);
  southBank.receiveShadow = true;
  villageGroup.add(southBank);
  walkableMeshes.push(southBank);

  const southQuay = new THREE.Mesh(new THREE.BoxGeometry(92, 1.7, 0.7), stoneQuayMat);
  southQuay.position.set(0, -0.78, 31.6);
  villageGroup.add(southQuay);

  // Hexagonal Thủy Đình Water Pavilion on South Bank (facing across river to Cây Nêu!)
  const thuyDinh = new THREE.Group();
  thuyDinh.position.set(0.5, 0, 35.6);
  villageGroup.add(thuyDinh);

  const tdBase = new THREE.Mesh(new THREE.CylinderGeometry(4.1, 4.4, 0.36, 6), stoneQuayMat);
  tdBase.position.y = 0.18;
  tdBase.receiveShadow = true;
  addOutline(tdBase, inkMat, 1.02, 1.08, 1.02);
  thuyDinh.add(tdBase);
  walkableMeshes.push(tdBase);

  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 3.6, 8), lacquerRedMat);
    col.position.set(Math.cos(a) * 3.3, 2.1, Math.sin(a) * 3.3);
    addOutline(col, inkMat, 1.12, 1.01, 1.12);
    thuyDinh.add(col);
  }
  const tdRoof1 = new THREE.Mesh(new THREE.ConeGeometry(5.1, 1.6, 6), roofMat);
  tdRoof1.position.y = 4.6;
  addOutline(tdRoof1, inkMat, 1.03, 1.06, 1.03);
  thuyDinh.add(tdRoof1);

  const tdRoof2 = new THREE.Mesh(new THREE.ConeGeometry(3.1, 1.35, 6), roofMat);
  tdRoof2.position.y = 5.9;
  addOutline(tdRoof2, inkMat, 1.04, 1.06, 1.04);
  thuyDinh.add(tdRoof2);

  const tdLan = buildLantern(silkCrimsonTex, warmGlowTex, celGradientMap, inkMat, 0.68);
  tdLan.position.set(0, 3.25, 0);
  thuyDinh.add(tdLan);

  const southLight = new THREE.PointLight(0xffac52, 4.0, 22, 1.5);
  southLight.position.set(0, 3.1, 0);
  thuyDinh.add(southLight);

  // South Bank Ancient Houses flanking the Thủy Đình
  const farHouseXs = [-28, -19.5, 22.5, 31.0];
  farHouseXs.forEach((fx, idx) => {
    const fh = buildAncientHouse({
      width: 6.8,
      depth: 4.8,
      stories: idx % 2 === 0 ? 2 : 1,
      wallVariant: idx % 3 === 0 ? 'ochre' : idx % 3 === 1 ? 'ivory' : 'terracotta',
      lanternCount: 2,
    });
    fh.position.set(fx, 0, 37.8);
    fh.rotation.y = Math.PI;
    villageGroup.add(fh);
  });

  return {
    waterUniforms,
    boats,
    riverLanterns,
    hangingLanterns,
    walkableMeshes,
    disposeTextures,
  };
}
