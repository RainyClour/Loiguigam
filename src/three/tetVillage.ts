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
  description: string;
  pos: [number, number, number];
  lookAt: [number, number, number];
  markerPos: [number, number, number];
}

/**
 * 8 Curated Google Street View / Mapillary-inspired street-level viewpoints
 * around the central curved bamboo Cây Nêu, ancient town houses, riverfront & arched bridge.
 */
export const STREET_VIEWPOINTS: StreetViewpoint[] = [
  {
    id: 'square-front',
    label: 'Quảng trường Cây Nêu',
    shortLabel: 'Quảng trường',
    description: 'Đứng trước sân gạch cổ nhìn thẳng lên Cây Nêu cong đung đưa cùng hoa đào, hoa mai.',
    pos: [0, 2.2, 8.2],
    lookAt: [0, 5.2, 0],
    markerPos: [0, 0.05, 8.2],
  },
  {
    id: 'river-promenade',
    label: 'Bờ sông Hoa Đăng',
    shortLabel: 'Bờ sông',
    description: 'Dạo bước dọc kè đá ven sông Hoài ngắm mặt nước ánh trăng, hoa đăng và phố cổ.',
    pos: [1.6, 2.15, 11.4],
    lookAt: [-2.2, 2.6, 1.5],
    markerPos: [1.6, 0.05, 11.4],
  },
  {
    id: 'boat-dock',
    label: 'Bến thuyền Đêm Xuân',
    shortLabel: 'Bến thuyền',
    description: 'Xuống bậc đá sát mép sông ngắm thuyền gỗ neo đậu và đèn lồng soi bóng nước.',
    pos: [7.2, 1.35, 12.6],
    lookAt: [-1.5, 2.2, 14.5],
    markerPos: [7.2, -0.25, 12.6],
  },
  {
    id: 'wooden-bridge',
    label: 'Cầu Gỗ Mái Ngói',
    shortLabel: 'Cầu gỗ',
    description: 'Đứng giữa nhịp cầu cong nhìn ngược về quảng trường Cây Nêu rực sáng bên bờ sông.',
    pos: [-10.5, 3.65, 19.6],
    lookAt: [0.5, 4.4, 2.0],
    markerPos: [-10.5, 1.78, 19.6],
  },
  {
    id: 'lantern-lane',
    label: 'Phố Đèn Lồng (Đông)',
    shortLabel: 'Phố đèn lồng',
    description: 'Góc tiệm lồng đèn & quán trà xuân ấm áp nhìn xéo sang tán cây nêu rực rỡ.',
    pos: [9.4, 2.15, 2.4],
    lookAt: [-0.5, 4.8, -0.5],
    markerPos: [9.4, 0.05, 2.4],
  },
  {
    id: 'west-veranda',
    label: 'Hiên Nhà Cổ (Tây)',
    shortLabel: 'Hiên nhà cổ',
    description: 'Dọc dãy nhà cổ tường vàng mái ngói âm dương phía tây nối thẳng ra đầu cầu gỗ.',
    pos: [-9.4, 2.15, 2.2],
    lookAt: [0.5, 4.8, -0.4],
    markerPos: [-9.4, 0.05, 2.2],
  },
  {
    id: 'north-gate',
    label: 'Cổng Phố Cổ (Bắc)',
    shortLabel: 'Cổng phố cổ',
    description: 'Từ dưới cổng tam quan mái ngói nhìn dọc trục phố qua Cây Nêu tới tận bờ sông.',
    pos: [0.2, 2.2, -10.8],
    lookAt: [0, 4.6, 2.5],
    markerPos: [0.2, 0.05, -10.8],
  },
  {
    id: 'under-tree',
    label: 'Dưới tán Cây Nêu',
    shortLabel: 'Dưới Cây Nêu',
    description: 'Ngước nhìn cận cảnh những thẻ ước nguyện, cờ phướn và đèn lồng trên ngọn tre cong.',
    pos: [2.4, 1.85, 3.4],
    lookAt: [0.2, 6.8, 0],
    markerPos: [2.4, 0.05, 3.4],
  },
];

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
 * Builds the detailed anime cel-shaded Vietnamese Ancient Riverside Town (Phố Cổ Ven Sông):
 * - Extended stone town plaza & riverside quay promenade with bollards, lamp posts & stone boat landing
 * - 7 detailed multi-story Vietnamese ancient town houses (Hội An ochre/ivory/terracotta) + Tam Quan archway
 * - Arched red-lacquered wooden bridge with tiled pavilion roof (Chùa Cầu)
 * - Animated GLSL twilight moonlit river with floating wooden sampans & drifting hoa đăng lanterns
 * - Opposite riverbank village silhouettes & overhead festive lantern strings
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
  ];

  // Shared anime cel materials
  const wallMats = {
    ochre: new THREE.MeshToonMaterial({ map: wallOchreTex, gradientMap: celGradientMap }),
    ivory: new THREE.MeshToonMaterial({ map: wallIvoryTex, gradientMap: celGradientMap }),
    terracotta: new THREE.MeshToonMaterial({ map: wallTerraTex, gradientMap: celGradientMap }),
  };
  const roofMat = new THREE.MeshToonMaterial({
    map: roofTileTex,
    gradientMap: celGradientMap,
  });
  const woodDarkMat = new THREE.MeshToonMaterial({
    color: 0x4b2722,
    gradientMap: celGradientMap,
  });
  const woodPlankMat = new THREE.MeshToonMaterial({
    map: woodPlankTex,
    gradientMap: celGradientMap,
  });
  const lacquerRedMat = new THREE.MeshToonMaterial({
    color: 0x9e212b,
    gradientMap: celGradientMap,
  });
  const stoneQuayMat = new THREE.MeshToonMaterial({
    color: 0x6f6587,
    gradientMap: celGradientMap,
  });
  const windowGlowMat = new THREE.MeshBasicMaterial({
    map: windowTex,
  });
  const coupletMat = new THREE.MeshBasicMaterial({ color: 0xdc2e2e });
  const goldAccentMat = new THREE.MeshToonMaterial({
    color: 0xf7cf6d,
    gradientMap: celGradientMap,
  });

  const hangingLanterns: { group: THREE.Group; phase: number }[] = [];
  const walkableMeshes: THREE.Mesh[] = [];

  // =========================================================================
  // 1. EXTENDED STONE TOWN PLAZA & RIVERSIDE EMBANKMENT (z <= 12.2)
  // =========================================================================
  const groundMat = new THREE.MeshToonMaterial({
    map: stoneMap,
    bumpMap: stoneBump,
    bumpScale: 0.05,
    gradientMap: celGradientMap,
  });
  const plazaGround = new THREE.Mesh(new THREE.BoxGeometry(64, 1.5, 42), groundMat);
  plazaGround.position.set(0, -0.75, -8.8);
  plazaGround.receiveShadow = true;
  villageGroup.add(plazaGround);
  walkableMeshes.push(plazaGround);

  // Carved stone riverfront quay coping & embankment wall along z = 12.2
  const quayWall = new THREE.Mesh(new THREE.BoxGeometry(64, 1.7, 0.7), stoneQuayMat);
  quayWall.position.set(0, -0.78, 12.2);
  quayWall.receiveShadow = true;
  addOutline(quayWall, inkMat, 1.002, 1.04, 1.08);
  villageGroup.add(quayWall);

  // Stone riverside bollards & wrought-wood vintage street lamps along the promenade
  const bollardXPositions = [-22, -17, -6.2, -2.8, 0.8, 4.0, 10.6, 14.4, 18.6, 22.8];
  bollardXPositions.forEach((bx, idx) => {
    const bollard = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.68, 0.36), stoneQuayMat);
    bollard.position.set(bx, 0.34, 11.95);
    bollard.castShadow = true;
    addOutline(bollard, inkMat, 1.1, 1.04, 1.1);
    villageGroup.add(bollard);

    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), goldAccentMat);
    cap.position.set(bx, 0.74, 11.95);
    villageGroup.add(cap);

    // Tall riverside wooden lantern lamp post on alternating bollards
    if (idx % 2 === 1 && bx > -18 && bx < 20) {
      const lampGroup = new THREE.Group();
      lampGroup.position.set(bx, 0, 11.85);

      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 3.6, 8), woodDarkMat);
      post.position.y = 1.8;
      post.castShadow = true;
      addOutline(post, inkMat, 1.15, 1.005, 1.15);
      lampGroup.add(post);

      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.85), lacquerRedMat);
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

  // Stone Boat Landing Staircase (Bến thuyền Đêm Xuân) stepping down into the water at x = 5.4..9.0
  for (let s = 0; s < 5; s += 1) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.28, 0.65), stoneQuayMat);
    step.position.set(7.2, -0.14 - s * 0.24, 12.45 + s * 0.56);
    step.receiveShadow = true;
    addOutline(step, inkMat, 1.02, 1.08, 1.06);
    villageGroup.add(step);
    if (s <= 2) walkableMeshes.push(step);
  }
  // Low stone cheek walls flanking the boat landing steps
  [-1.95, 1.95].forEach((dx) => {
    const cheek = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.0, 2.7), stoneQuayMat);
    cheek.position.set(7.2 + dx, -0.45, 13.5);
    addOutline(cheek, inkMat, 1.1, 1.04, 1.02);
    villageGroup.add(cheek);
  });

  // =========================================================================
  // 2. ANIMATED ANIME MOONLIT RIVER (Sông Hoài Đêm Xuân)
  // =========================================================================
  const waterUniforms = {
    uTime: { value: 0 },
  };
  const riverMat = new THREE.ShaderMaterial({
    uniforms: waterUniforms,
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vWorldPos;
      void main() {
        vUv = uv;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      varying vec2 vUv;
      varying vec3 vWorldPos;

      void main() {
        // Deep anime twilight indigo-violet river gradient
        float across = clamp((vWorldPos.z - 12.0) / 22.0, 0.0, 1.0);
        vec3 nearCol = vec3(0.11, 0.14, 0.34);
        vec3 midCol  = vec3(0.17, 0.16, 0.42);
        vec3 farCol  = vec3(0.27, 0.18, 0.43);
        vec3 col = mix(nearCol, midCol, smoothstep(0.0, 0.55, across));
        col = mix(col, farCol, smoothstep(0.55, 1.0, across));

        // Animated anime horizontal shimmer ripples
        float w1 = sin(vWorldPos.z * 2.8 - uTime * 1.9 + sin(vWorldPos.x * 0.45 + uTime * 0.7) * 1.6);
        float w2 = cos(vWorldPos.z * 4.6 + uTime * 1.3 + vWorldPos.x * 0.7);
        float ripple = step(0.68, w1 * 0.6 + w2 * 0.4);

        // Warm golden town & lantern reflections near near-bank (z = 12..21)
        float townReflMask = smoothstep(22.5, 12.2, vWorldPos.z) * smoothstep(26.0, 4.0, abs(vWorldPos.x));
        vec3 goldRefl = vec3(1.0, 0.76, 0.38);
        col = mix(col, goldRefl, ripple * townReflMask * 0.48);

        // Moonlit silvery-cream shimmer band further out
        float moonBand = exp(-pow((vWorldPos.x - 10.0) * 0.075, 2.0)) * smoothstep(13.0, 26.0, vWorldPos.z);
        float moonRipple = step(0.58, sin(vWorldPos.z * 3.8 + uTime * 2.1 + vWorldPos.x * 0.35));
        col = mix(col, vec3(1.0, 0.95, 0.78), moonRipple * moonBand * 0.52);

        // Crisp anime cel water foam ribbon along both riverbanks
        float nearFoam = smoothstep(0.65, 0.0, abs(vWorldPos.z - 12.55) + sin(vWorldPos.x * 1.4 + uTime * 2.0) * 0.12);
        float farFoam  = smoothstep(0.65, 0.0, abs(vWorldPos.z - 31.2) + cos(vWorldPos.x * 1.2 - uTime * 1.6) * 0.12);
        col = mix(col, vec3(0.84, 0.85, 1.0), clamp(nearFoam + farFoam, 0.0, 1.0) * 0.42);

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });

  const riverMesh = new THREE.Mesh(new THREE.PlaneGeometry(130, 42, 1, 1), riverMat);
  riverMesh.rotation.x = -Math.PI / 2;
  riverMesh.position.set(0, -1.12, 32.5);
  villageGroup.add(riverMesh);

  // =========================================================================
  // 3. ARCHED COVERED WOODEN BRIDGE (Cầu Gỗ Mái Ngói / Chùa Cầu at x = -10.5)
  // =========================================================================
  const bridgeGroup = new THREE.Group();
  bridgeGroup.position.set(-10.5, 0, 11.8);
  villageGroup.add(bridgeGroup);

  const bridgeLen = 19.6;
  const bridgeWidth = 3.2;
  const bridgeSegs = 12;
  const bridgePeak = 1.75;

  const getBridgeY = (t: number) => Math.sin(t * Math.PI) * bridgePeak;

  for (let i = 0; i < bridgeSegs; i += 1) {
    const t0 = i / bridgeSegs;
    const t1 = (i + 1) / bridgeSegs;
    const z0 = t0 * bridgeLen;
    const z1 = t1 * bridgeLen;
    const y0 = getBridgeY(t0);
    const y1 = getBridgeY(t1);
    const segLen = Math.hypot(z1 - z0, y1 - y0);
    const pitch = Math.atan2(y1 - y0, z1 - z0);

    const deck = new THREE.Mesh(new THREE.BoxGeometry(bridgeWidth, 0.24, segLen + 0.08), woodPlankMat);
    deck.position.set(0, (y0 + y1) * 0.5 - 0.1, (z0 + z1) * 0.5);
    deck.rotation.x = -pitch;
    deck.castShadow = true;
    deck.receiveShadow = true;
    addOutline(deck, inkMat, 1.02, 1.12, 1.02);
    bridgeGroup.add(deck);
    walkableMeshes.push(deck);

    // Curved crimson bridge side railings + balusters
    [-bridgeWidth * 0.46, bridgeWidth * 0.46].forEach((rx) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, segLen + 0.08), lacquerRedMat);
      rail.position.set(rx, (y0 + y1) * 0.5 + 0.85, (z0 + z1) * 0.5);
      rail.rotation.x = -pitch;
      addOutline(rail, inkMat, 1.2, 1.2, 1.02);
      bridgeGroup.add(rail);

      const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.96, 0.14), lacquerRedMat);
      post.position.set(rx, y0 + 0.44, z0);
      addOutline(post, inkMat, 1.18, 1.04, 1.18);
      bridgeGroup.add(post);
    });
  }

  // Timber support pilings planted into the river
  [0.24, 0.5, 0.76].forEach((t) => {
    const bz = t * bridgeLen;
    const by = getBridgeY(t);
    [-1.2, 1.2].forEach((px) => {
      const piling = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, by + 2.2, 8), woodDarkMat);
      piling.position.set(px, (by - 1.6) * 0.5, bz);
      addOutline(piling, inkMat, 1.14, 1.01, 1.14);
      bridgeGroup.add(piling);
    });
  });

  // Central Tiled Pavilion Roof crowning the arched bridge (Chùa Cầu silhouette!)
  const pavCenterZ = bridgeLen * 0.5;
  const pavBaseY = bridgePeak;
  [-1.42, 1.42].forEach((px) => {
    [-2.2, 2.2].forEach((dz) => {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 2.9, 8), lacquerRedMat);
      col.position.set(px, pavBaseY + 1.45, pavCenterZ + dz);
      addOutline(col, inkMat, 1.14, 1.01, 1.14);
      bridgeGroup.add(col);
    });
  });

  // Pitched terracotta bridge pavilion roof
  const bridgeRoofLeft = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.18, 6.4), roofMat);
  bridgeRoofLeft.position.set(-0.98, pavBaseY + 3.22, pavCenterZ);
  bridgeRoofLeft.rotation.z = 0.46;
  addOutline(bridgeRoofLeft, inkMat, 1.03, 1.18, 1.02);
  bridgeGroup.add(bridgeRoofLeft);

  const bridgeRoofRight = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.18, 6.4), roofMat);
  bridgeRoofRight.position.set(0.98, pavBaseY + 3.22, pavCenterZ);
  bridgeRoofRight.rotation.z = -0.46;
  addOutline(bridgeRoofRight, inkMat, 1.03, 1.18, 1.02);
  bridgeGroup.add(bridgeRoofRight);

  const bridgeRidge = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.22, 6.7), goldAccentMat);
  bridgeRidge.position.set(0, pavBaseY + 3.74, pavCenterZ);
  addOutline(bridgeRidge, inkMat, 1.15, 1.15, 1.01);
  bridgeGroup.add(bridgeRidge);

  // Swaying glowing lanterns under the bridge pavilion eaves
  [-2.4, 0, 2.4].forEach((dz, i) => {
    [-1.65, 1.65].forEach((dx, j) => {
      const lp = new THREE.Group();
      lp.position.set(dx, pavBaseY + 2.75, pavCenterZ + dz);
      const lan = buildLantern(
        (i + j) % 2 === 0 ? silkCrimsonTex : silkAmberTex,
        warmGlowTex,
        celGradientMap,
        inkMat,
        0.52,
      );
      lan.position.y = -0.36;
      lp.add(lan);
      bridgeGroup.add(lp);
      hangingLanterns.push({ group: lp, phase: i * 1.3 + j * 0.9 });
    });
  });

  const bridgeLight = new THREE.PointLight(0xffac4d, 3.8, 16, 1.5);
  bridgeLight.position.set(0, pavBaseY + 2.2, pavCenterZ);
  bridgeGroup.add(bridgeLight);

  // =========================================================================
  // 4. FLOATING WOODEN SAMPAN BOATS & DRIFTING HOA ĐĂNG RIVER LANTERNS
  // =========================================================================
  const buildSampanBoat = (withAwning: boolean): THREE.Group => {
    const boat = new THREE.Group();

    const hull = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.44, 1.18), woodPlankMat);
    hull.position.y = 0.12;
    addOutline(hull, inkMat, 1.04, 1.1, 1.06);
    boat.add(hull);

    // Tapered upturned bow & stern
    [-1.95, 1.95].forEach((bx) => {
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.62, 1.1, 4), woodPlankMat);
      tip.rotation.z = bx < 0 ? Math.PI * 0.42 : -Math.PI * 0.42;
      tip.rotation.y = Math.PI / 4;
      tip.position.set(bx, 0.28, 0);
      addOutline(tip, inkMat, 1.08, 1.06, 1.08);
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

    // Glowing bow silk lantern on wooden pole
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
    { x: -1.8, z: 19.8, rotY: -0.22, awning: true, drift: 0.65, phase: 1.9 },
    { x: 16.5, z: 22.4, rotY: 0.18, awning: false, drift: 0.55, phase: 3.6 },
  ];
  boatConfigs.forEach((cfg) => {
    const b = buildSampanBoat(cfg.awning);
    b.position.set(cfg.x, -1.04, cfg.z);
    b.rotation.y = cfg.rotY;
    villageGroup.add(b);
    boats.push({
      group: b,
      baseY: -1.04,
      baseX: cfg.x,
      driftAmp: cfg.drift,
      phase: cfg.phase,
    });
  });

  // 28 Glowing Floating Lotus River Lanterns (Hoa Đăng)
  const riverLanterns: { group: THREE.Group; speed: number; baseZ: number; phase: number }[] = [];
  const lotusMatPink = new THREE.MeshBasicMaterial({ color: 0xff9ec8 });
  const lotusMatGold = new THREE.MeshBasicMaterial({ color: 0xffe07a });
  const lotusGeo = new THREE.ConeGeometry(0.18, 0.14, 6);

  for (let i = 0; i < 28; i += 1) {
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

    const startX = -24 + (i / 28) * 48;
    const baseZ = 13.6 + ((i * 3.7) % 15.5);
    g.position.set(startX, -1.09, baseZ);
    villageGroup.add(g);
    riverLanterns.push({
      group: g,
      speed: 0.35 + (i % 5) * 0.1,
      baseZ,
      phase: i * 1.2,
    });
  }

  // =========================================================================
  // 5. DETAILED VIETNAMESE ANCIENT TOWN HOUSES (Phố Cổ Đêm Xuân)
  // =========================================================================
  interface HouseOptions {
    width: number;
    depth: number;
    stories: 1 | 2;
    wallVariant: 'ochre' | 'ivory' | 'terracotta';
    signTex?: THREE.Texture;
    lanternCount?: number;
    hasShopBench?: boolean;
    warmPointLight?: boolean;
  }

  const buildAncientHouse = (opts: HouseOptions): THREE.Group => {
    const house = new THREE.Group();
    const { width, depth, stories, wallVariant, signTex, lanternCount = 3 } = opts;
    const floorH = 3.1;
    const totalH = floorH * stories;

    // Main plastered body
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(width, totalH, depth),
      wallMats[wallVariant],
    );
    body.position.y = totalH * 0.5;
    body.castShadow = true;
    body.receiveShadow = true;
    addOutline(body, inkMat, 1.015, 1.012, 1.015);
    house.add(body);

    const frontZ = depth * 0.5;

    // Ground floor wooden veranda pillars + tiled awning eave
    const eaveY = floorH - 0.15;
    const eaveDepth = 1.45;
    const eave = new THREE.Mesh(
      new THREE.BoxGeometry(width + 0.5, 0.16, eaveDepth),
      roofMat,
    );
    eave.position.set(0, eaveY, frontZ + eaveDepth * 0.45);
    eave.rotation.x = 0.28;
    addOutline(eave, inkMat, 1.015, 1.2, 1.04);
    house.add(eave);

    // Front wooden veranda posts
    [-width * 0.44, -width * 0.16, width * 0.16, width * 0.44].forEach((px) => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, floorH - 0.25, 0.16), woodDarkMat);
      post.position.set(px, (floorH - 0.25) * 0.5, frontZ + eaveDepth * 0.78);
      addOutline(post, inkMat, 1.15, 1.01, 1.15);
      house.add(post);
    });

    // Warm glowing wide ground-floor timber storefront / double doors
    const doorW = Math.min(2.6, width * 0.42);
    const door = new THREE.Mesh(new THREE.PlaneGeometry(doorW, 2.25), windowGlowMat);
    door.position.set(0, 1.22, frontZ + 0.04);
    house.add(door);

    // Red Tet Couplets (Câu đối đỏ) flanking the main door
    [-doorW * 0.5 - 0.24, doorW * 0.5 + 0.24].forEach((cx) => {
      const scroll = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 1.85), coupletMat);
      scroll.position.set(cx, 1.38, frontZ + 0.05);
      house.add(scroll);
    });

    // Side glowing ground-floor windows if wide house
    if (width >= 6.2) {
      [-width * 0.34, width * 0.34].forEach((wx) => {
        const win = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 1.35), windowGlowMat);
        win.position.set(wx, 1.55, frontZ + 0.04);
        house.add(win);
      });
    }

    // Optional carved wooden shop signboard under eave
    if (signTex) {
      const sign = new THREE.Mesh(
        new THREE.BoxGeometry(2.55, 0.78, 0.1),
        new THREE.MeshBasicMaterial({ map: signTex }),
      );
      sign.position.set(0, eaveY + 0.18, frontZ + eaveDepth * 0.85);
      addOutline(sign, inkMat, 1.04, 1.08, 1.25);
      house.add(sign);
    }

    // Second story wooden balcony + warm shuttered windows
    if (stories === 2) {
      const balY = floorH + 0.12;
      const balcony = new THREE.Mesh(new THREE.BoxGeometry(width - 0.6, 0.16, 1.05), woodPlankMat);
      balcony.position.set(0, balY, frontZ + 0.5);
      addOutline(balcony, inkMat, 1.02, 1.2, 1.05);
      house.add(balcony);

      const rail = new THREE.Mesh(new THREE.BoxGeometry(width - 0.6, 0.68, 0.1), woodDarkMat);
      rail.position.set(0, balY + 0.42, frontZ + 0.96);
      addOutline(rail, inkMat, 1.02, 1.08, 1.25);
      house.add(rail);

      const winCount = width >= 6.5 ? 3 : 2;
      for (let w = 0; w < winCount; w += 1) {
        const wx = ((w / (winCount - 1)) - 0.5) * (width * 0.56);
        const uWin = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 1.48), windowGlowMat);
        uWin.position.set(wx, floorH + 1.55, frontZ + 0.04);
        house.add(uWin);
      }
    }

    // Pitched Yin-Yang Terracotta Tiled Main Roof with upturned Vietnamese ridge beam
    const roofH = 1.95;
    const slopeLen = Math.hypot(depth * 0.64, roofH);
    const roofAngle = Math.atan2(roofH, depth * 0.58);

    const frontSlope = new THREE.Mesh(new THREE.BoxGeometry(width + 1.05, 0.22, slopeLen), roofMat);
    frontSlope.position.set(0, totalH + roofH * 0.46, depth * 0.29);
    frontSlope.rotation.x = roofAngle;
    frontSlope.castShadow = true;
    addOutline(frontSlope, inkMat, 1.015, 1.15, 1.02);
    house.add(frontSlope);

    const backSlope = new THREE.Mesh(new THREE.BoxGeometry(width + 1.05, 0.22, slopeLen), roofMat);
    backSlope.position.set(0, totalH + roofH * 0.46, -depth * 0.29);
    backSlope.rotation.x = -roofAngle;
    addOutline(backSlope, inkMat, 1.015, 1.15, 1.02);
    house.add(backSlope);

    // Gable triangular fill walls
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

    // Ornate roof ridge beam + upturned dragon-tail finials (đầu đao)
    const ridge = new THREE.Mesh(new THREE.BoxGeometry(width + 1.35, 0.24, 0.26), lacquerRedMat);
    ridge.position.set(0, totalH + roofH + 0.04, 0);
    addOutline(ridge, inkMat, 1.015, 1.15, 1.15);
    house.add(ridge);

    [-width * 0.5 - 0.58, width * 0.5 + 0.58].forEach((fx) => {
      const finial = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.55, 5), goldAccentMat);
      finial.position.set(fx, totalH + roofH + 0.28, 0);
      finial.rotation.z = fx < 0 ? 0.38 : -0.38;
      house.add(finial);
    });

    // Hanging Hội An silk lanterns beneath the veranda eave
    for (let l = 0; l < lanternCount; l += 1) {
      const lx =
        lanternCount === 1
          ? 0
          : ((l / (lanternCount - 1)) - 0.5) * (width * 0.78);
      const lp = new THREE.Group();
      lp.position.set(lx, eaveY - 0.25, frontZ + eaveDepth * 0.84);
      const lan = buildLantern(
        l % 2 === 0 ? silkCrimsonTex : silkAmberTex,
        warmGlowTex,
        celGradientMap,
        inkMat,
        0.52,
      );
      lan.position.y = -0.36;
      lp.add(lan);
      house.add(lp);
      hangingLanterns.push({ group: lp, phase: lx * 0.7 + l * 1.1 });
    }

    // Optional wooden tea table & stools outside the shopfront
    if (opts.hasShopBench) {
      const table = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.65, 0.72), woodPlankMat);
      table.position.set(-width * 0.26, 0.325, frontZ + 1.55);
      addOutline(table, inkMat, 1.04, 1.06, 1.06);
      house.add(table);

      [-0.45, 0.45].forEach((sx) => {
        const stool = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.42, 8), woodDarkMat);
        stool.position.set(-width * 0.26 + sx, 0.21, frontZ + 2.2);
        house.add(stool);
      });
    }

    if (opts.warmPointLight) {
      const pLight = new THREE.PointLight(0xffad52, 3.6, 14, 1.6);
      pLight.position.set(0, 2.5, frontZ + 2.1);
      house.add(pLight);
    }

    return house;
  };

  // --- Place 6 Detailed Ancient Houses Framing North, East & West of the Cây Nêu Square ---
  // North-West Merchant House (facing South toward Cây Nêu)
  const houseNW = buildAncientHouse({
    width: 7.4,
    depth: 5.2,
    stories: 2,
    wallVariant: 'ochre',
    lanternCount: 4,
    warmPointLight: true,
  });
  houseNW.position.set(-8.8, 0, -14.6);
  villageGroup.add(houseNW);

  // North-East Ancestral House (facing South toward Cây Nêu)
  const houseNE = buildAncientHouse({
    width: 7.4,
    depth: 5.2,
    stories: 2,
    wallVariant: 'ivory',
    lanternCount: 4,
    warmPointLight: true,
  });
  houseNE.position.set(8.8, 0, -14.6);
  villageGroup.add(houseNE);

  // East-North: Tiệm Lồng Đèn Xuân (facing West into square)
  const houseEN = buildAncientHouse({
    width: 7.2,
    depth: 5.0,
    stories: 2,
    wallVariant: 'ochre',
    signTex: signLanternTex,
    lanternCount: 6,
    warmPointLight: true,
  });
  houseEN.position.set(15.2, 0, -5.8);
  houseEN.rotation.y = -Math.PI / 2;
  villageGroup.add(houseEN);

  // East-South: Quán Trà Xuân Ven Sông (facing West into square & overlooking river)
  const houseES = buildAncientHouse({
    width: 7.2,
    depth: 5.0,
    stories: 2,
    wallVariant: 'terracotta',
    signTex: signTeaTex,
    lanternCount: 4,
    hasShopBench: true,
    warmPointLight: true,
  });
  houseES.position.set(15.2, 0, 3.6);
  houseES.rotation.y = -Math.PI / 2;
  villageGroup.add(houseES);

  // West-North: Nhà Cổ Thư Pháp (facing East into square)
  const houseWN = buildAncientHouse({
    width: 7.2,
    depth: 5.0,
    stories: 2,
    wallVariant: 'ochre',
    signTex: signCalligraphyTex,
    lanternCount: 4,
    warmPointLight: true,
  });
  houseWN.position.set(-15.2, 0, -5.6);
  houseWN.rotation.y = Math.PI / 2;
  villageGroup.add(houseWN);

  // West-South: Nhà Cổ Ven Cầu (facing East next to wooden bridge)
  const houseWS = buildAncientHouse({
    width: 7.0,
    depth: 5.0,
    stories: 2,
    wallVariant: 'ivory',
    lanternCount: 4,
    hasShopBench: true,
  });
  houseWS.position.set(-15.2, 0, 3.6);
  houseWS.rotation.y = Math.PI / 2;
  villageGroup.add(houseWS);

  // --- Center-North Ceremonial Town Gate (Cổng Tam Quan Phố Cổ SSC at (0, 0, -14.8)) ---
  const gateGroup = new THREE.Group();
  gateGroup.position.set(0, 0, -14.8);
  villageGroup.add(gateGroup);

  [-2.6, 2.6].forEach((gx) => {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.68, 4.6, 0.68), lacquerRedMat);
    pillar.position.set(gx, 2.3, 0);
    pillar.castShadow = true;
    addOutline(pillar, inkMat, 1.07, 1.01, 1.07);
    gateGroup.add(pillar);

    const base = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.65, 0.95), stoneQuayMat);
    base.position.set(gx, 0.325, 0);
    gateGroup.add(base);
  });

  const gateLint = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.62, 0.72), lacquerRedMat);
  gateLint.position.set(0, 4.4, 0);
  addOutline(gateLint, inkMat, 1.02, 1.08, 1.08);
  gateGroup.add(gateLint);

  const gateSign = new THREE.Mesh(
    new THREE.BoxGeometry(3.8, 1.02, 0.14),
    new THREE.MeshBasicMaterial({ map: signGateTex }),
  );
  gateSign.position.set(0, 4.5, 0.42);
  addOutline(gateSign, inkMat, 1.03, 1.06, 1.2);
  gateGroup.add(gateSign);

  // Double-tier curved tiled archway roof
  const gateRoof1 = new THREE.Mesh(new THREE.ConeGeometry(4.8, 1.45, 4), roofMat);
  gateRoof1.rotation.y = Math.PI / 4;
  gateRoof1.scale.set(1.25, 1, 0.62);
  gateRoof1.position.set(0, 5.45, 0);
  addOutline(gateRoof1, inkMat, 1.03, 1.06, 1.03);
  gateGroup.add(gateRoof1);

  const gateRoof2 = new THREE.Mesh(new THREE.ConeGeometry(3.1, 1.25, 4), roofMat);
  gateRoof2.rotation.y = Math.PI / 4;
  gateRoof2.scale.set(1.22, 1, 0.62);
  gateRoof2.position.set(0, 6.45, 0);
  addOutline(gateRoof2, inkMat, 1.04, 1.06, 1.04);
  gateGroup.add(gateRoof2);

  [-2.2, 2.2].forEach((gx, idx) => {
    const lp = new THREE.Group();
    lp.position.set(gx, 4.05, 0.55);
    const lan = buildLantern(silkCrimsonTex, warmGlowTex, celGradientMap, inkMat, 0.62);
    lan.position.y = -0.45;
    lp.add(lan);
    gateGroup.add(lp);
    hangingLanterns.push({ group: lp, phase: idx * 2.1 });
  });

  // --- Overhead Festive Street Lantern Festoons crisscrossing the ancient town ---
  const festoonSpans: [THREE.Vector3, THREE.Vector3][] = [
    [new THREE.Vector3(-12.2, 4.8, -5.4), new THREE.Vector3(-7.6, 5.1, -6.8)],
    [new THREE.Vector3(12.2, 4.8, -5.4), new THREE.Vector3(7.6, 5.1, -6.8)],
    [new THREE.Vector3(-12.2, 4.8, 3.8), new THREE.Vector3(-7.6, 5.1, 6.6)],
    [new THREE.Vector3(12.2, 4.8, 3.8), new THREE.Vector3(7.6, 5.1, 6.6)],
  ];
  const cableMat = new THREE.LineBasicMaterial({ color: 0xffd77d, transparent: true, opacity: 0.62 });
  festoonSpans.forEach(([pA, pB], sIdx) => {
    const mid = pA.clone().lerp(pB, 0.5);
    mid.y -= 0.72;
    const curve = new THREE.QuadraticBezierCurve3(pA, mid, pB);
    const pts = curve.getPoints(12);
    villageGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), cableMat));

    [0.28, 0.52, 0.76].forEach((u, k) => {
      const pt = curve.getPoint(u);
      const lp = new THREE.Group();
      lp.position.copy(pt);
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
  // 6. OPPOSITE RIVERBANK VILLAGE (Bờ Bên Kia Sông at z ≈ 31.5 .. 38)
  // =========================================================================
  const farBank = new THREE.Mesh(new THREE.BoxGeometry(84, 1.8, 16), stoneQuayMat);
  farBank.position.set(0, -0.82, 39.2);
  villageGroup.add(farBank);

  const farHouseXs = [-24, -15, -3.5, 6.5, 16.5, 25.5];
  farHouseXs.forEach((fx, idx) => {
    const fh = buildAncientHouse({
      width: 6.4 + (idx % 2) * 1.2,
      depth: 4.5,
      stories: idx % 2 === 0 ? 2 : 1,
      wallVariant: idx % 3 === 0 ? 'ochre' : idx % 3 === 1 ? 'ivory' : 'terracotta',
      lanternCount: 2,
    });
    fh.position.set(fx, 0, 34.8 + (idx % 2) * 1.1);
    fh.rotation.y = Math.PI; // Face back across the river toward the Cây Nêu square!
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
