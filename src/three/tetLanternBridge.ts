import * as THREE from 'three';
import {
  createAnimeFoliageTexture,
  createDoorCoupletTexture,
  createHouseWallTexture,
  createHouseWindowTexture,
  createRoofTileTexture,
  createShopSignTexture,
  createStreetBoulevardTexture,
  createWoodPlankTexture,
} from './tetTextures';
import { batchStaticGlowSprites, batchStaticMeshes } from './meshBatcher';

export interface LanternBridgeBuildParams {
  celGradientMap: THREE.DataTexture;
  inkMat: THREE.MeshBasicMaterial;
  silkCrimsonTex: THREE.CanvasTexture;
  silkAmberTex: THREE.CanvasTexture;
  warmGlowTex: THREE.CanvasTexture;
  sparkleTex: THREE.CanvasTexture;
  maiClusterTex: THREE.CanvasTexture;
  daoClusterTex: THREE.CanvasTexture;
}

export interface LanternBridgeResult {
  group: THREE.Group;
  waterUniforms: { uTime: { value: number } };
  update: (t: number, dt: number) => void;
  spawnBridgeLantern: (kind: 'sky' | 'river', colorHex: string, label?: string) => void;
  disposeTextures: THREE.Texture[];
}

function addOutline(
  mesh: THREE.Mesh,
  inkMat: THREE.MeshBasicMaterial,
  sx = 1.04,
  sy = 1.04,
  sz = 1.04,
) {
  const outline = new THREE.Mesh(mesh.geometry, inkMat);
  outline.scale.set(sx, sy, sz);
  mesh.add(outline);
}

/** Paint a tiny warm parchment label for a user-launched bridge sky lantern */
function createCustomSkyLanternTexture(colorHex: string, label?: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, colorHex);
  grad.addColorStop(0.58, '#ffcf72');
  grad.addColorStop(1, '#fff6d6');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  // Subtle vertical bamboo paper ribs
  ctx.strokeStyle = 'rgba(92, 32, 16, 0.24)';
  ctx.lineWidth = 2;
  for (let x = 32; x < 256; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 256);
    ctx.stroke();
  }

  // Ornamental gold border bands
  ctx.strokeStyle = 'rgba(255, 240, 190, 0.72)';
  ctx.lineWidth = 4;
  ctx.strokeRect(8, 18, 240, 220);

  // Short wish calligraphy or spring emblem
  const clean = (label || 'Bình An · Xuân SSC').trim().slice(0, 28);
  ctx.fillStyle = '#4a1410';
  ctx.font = 'bold 22px "Be Vietnam Pro", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const words = clean.split(/\s+/);
  const lines: string[] = [];
  let current = '';
  for (const w of words) {
    const test = current ? `${current} ${w}` : w;
    if (test.length > 14 && current) {
      lines.push(current);
      current = w;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);

  const visibleLines = lines.slice(0, 3);
  const startY = 128 - ((visibleLines.length - 1) * 28) / 2;
  visibleLines.forEach((line, idx) => {
    ctx.fillText(line, 128, startY + idx * 28, 210);
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Builds the atmospheric Anime 3D Bridge Lantern Sanctuary (Chùa Cầu & Sông Hoài Đêm Hoa Đăng)
 * displayed when the visitor enters "Thả Đèn Lồng Trên Cầu".
 */
export function buildAnimeLanternBridgeScene({
  celGradientMap,
  inkMat,
  silkCrimsonTex,
  silkAmberTex,
  warmGlowTex,
  sparkleTex,
  maiClusterTex,
  daoClusterTex,
}: LanternBridgeBuildParams): LanternBridgeResult {
  const group = new THREE.Group();

  // Shared anime textures (disposed cleanly on unmount)
  const wallOchreTex = createHouseWallTexture('ochre');
  const wallIvoryTex = createHouseWallTexture('ivory');
  const wallTerraTex = createHouseWallTexture('terracotta');
  const roofTileTex = createRoofTileTexture();
  const windowTex = createHouseWindowTexture();
  const woodPlankTex = createWoodPlankTexture();
  const willowTex = createAnimeFoliageTexture('willow');
  const banyanTex = createAnimeFoliageTexture('banyan');
  const bambooTex = createAnimeFoliageTexture('bamboo');
  const coupletLeftTex = createDoorCoupletTexture('left');
  const coupletRightTex = createDoorCoupletTexture('right');
  const signChuaCauTex = createShopSignTexture('CHÙA CẦU', 'ĐÊM HOA ĐĂNG SSC');
  const signHoiAnTex = createShopSignTexture('PHỐ HỘI', 'THẢ ĐÈN ƯỚC NGUYỆN');
  const signTraTex = createShopSignTexture('TRÀ HOA', 'NGẮM TRĂNG SÔNG HOÀI');
  const boulevardTex = createStreetBoulevardTexture();

  const disposeTextures: THREE.Texture[] = [
    wallOchreTex,
    wallIvoryTex,
    wallTerraTex,
    roofTileTex,
    windowTex,
    woodPlankTex,
    willowTex,
    banyanTex,
    bambooTex,
    coupletLeftTex,
    coupletRightTex,
    signChuaCauTex,
    signHoiAnTex,
    signTraTex,
    boulevardTex,
  ];

  // Shared cel materials
  const wallMats = {
    ochre: new THREE.MeshToonMaterial({ map: wallOchreTex, gradientMap: celGradientMap }),
    ivory: new THREE.MeshToonMaterial({ map: wallIvoryTex, gradientMap: celGradientMap }),
    terracotta: new THREE.MeshToonMaterial({ map: wallTerraTex, gradientMap: celGradientMap }),
  };
  const roofMat = new THREE.MeshToonMaterial({ map: roofTileTex, gradientMap: celGradientMap });
  const woodDarkMat = new THREE.MeshToonMaterial({ color: 0x4b2622, gradientMap: celGradientMap });
  const woodPlankMat = new THREE.MeshToonMaterial({ map: woodPlankTex, gradientMap: celGradientMap });
  const lacquerRedMat = new THREE.MeshToonMaterial({ color: 0xa6202a, gradientMap: celGradientMap });
  const stoneQuayMat = new THREE.MeshToonMaterial({ color: 0x675e82, gradientMap: celGradientMap });
  const curbMat = new THREE.MeshToonMaterial({ color: 0xa395bd, gradientMap: celGradientMap });
  const boulevardMat = new THREE.MeshToonMaterial({ map: boulevardTex, gradientMap: celGradientMap });
  const goldAccentMat = new THREE.MeshToonMaterial({ color: 0xf8d270, gradientMap: celGradientMap });
  const windowGlowMat = new THREE.MeshBasicMaterial({ map: windowTex });
  const coupletLeftMat = new THREE.MeshBasicMaterial({ map: coupletLeftTex });
  const coupletRightMat = new THREE.MeshBasicMaterial({ map: coupletRightTex });
  const willowMat = new THREE.MeshBasicMaterial({
    map: willowTex,
    alphaTest: 0.22,
    side: THREE.DoubleSide,
  });
  const banyanMat = new THREE.MeshBasicMaterial({
    map: banyanTex,
    alphaTest: 0.28,
    side: THREE.DoubleSide,
  });
  const bambooMat = new THREE.MeshBasicMaterial({
    map: bambooTex,
    alphaTest: 0.28,
    side: THREE.DoubleSide,
  });
  const bambooCulmMat = new THREE.MeshToonMaterial({ color: 0x3b965d, gradientMap: celGradientMap });
  const hillNearMat = new THREE.MeshToonMaterial({ color: 0x1c1f48, gradientMap: celGradientMap });
  const hillFarMat = new THREE.MeshToonMaterial({ color: 0x262356, gradientMap: celGradientMap });
  const crimsonLanternMat = new THREE.MeshToonMaterial({
    map: silkCrimsonTex,
    emissiveMap: silkCrimsonTex,
    emissive: new THREE.Color(0xff5e36),
    emissiveIntensity: 0.78,
    gradientMap: celGradientMap,
  });
  const amberLanternMat = new THREE.MeshToonMaterial({
    map: silkAmberTex,
    emissiveMap: silkAmberTex,
    emissive: new THREE.Color(0xffb545),
    emissiveIntensity: 0.85,
    gradientMap: celGradientMap,
  });
  const kumquatOrangeMat = new THREE.MeshBasicMaterial({ color: 0xffa030 });

  const hangingLanterns: { group: THREE.Group; phase: number }[] = [];
  const swayFoliage: { obj: THREE.Object3D; phase: number; amp: number }[] = [];

  const sharedMiniBodyGeo = new THREE.SphereGeometry(0.24, 10, 8);
  const sharedMiniCapGeo = new THREE.CylinderGeometry(0.11, 0.14, 0.08, 7);
  const sharedMiniTasselGeo = new THREE.ConeGeometry(0.055, 0.28, 6);
  const crimsonGlowSpriteMat = new THREE.SpriteMaterial({
    map: warmGlowTex,
    color: 0xff9259,
    transparent: true,
    opacity: 0.65,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const amberGlowSpriteMat = new THREE.SpriteMaterial({
    map: warmGlowTex,
    color: 0xffd275,
    transparent: true,
    opacity: 0.65,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const createMiniLantern = (variant: 'crimson' | 'amber', scale = 1) => {
    const g = new THREE.Group();
    const body = new THREE.Mesh(
      sharedMiniBodyGeo,
      variant === 'crimson' ? crimsonLanternMat : amberLanternMat,
    );
    body.scale.set(1, 1.24, 1);
    if (scale >= 0.85) addOutline(body, inkMat, 1.07, 1.06, 1.07);
    g.add(body);

    const cap = new THREE.Mesh(sharedMiniCapGeo, goldAccentMat);
    cap.position.y = 0.28;
    g.add(cap);

    const tassel = new THREE.Mesh(sharedMiniTasselGeo, lacquerRedMat);
    tassel.position.y = -0.38;
    g.add(tassel);

    const glow = new THREE.Sprite(
      variant === 'crimson' ? crimsonGlowSpriteMat : amberGlowSpriteMat,
    );
    glow.scale.set(1.55, 1.55, 1);
    g.add(glow);
    if (scale !== 1) g.scale.setScalar(scale);
    return g;
  };

  // =========================================================================
  // 1. ANIMATED SHIMMERING MOONLIT SÔNG HOÀI RIVER WATER (Custom GLSL Shader)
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
        float northFactor = clamp((16.0 - vWorldPos.z) / 36.0, 0.0, 1.0);
        vec3 nearCol = vec3(0.10, 0.13, 0.32);
        vec3 midCol  = vec3(0.16, 0.15, 0.40);
        vec3 farCol  = vec3(0.26, 0.17, 0.44);
        vec3 col = mix(nearCol, midCol, smoothstep(0.0, 0.52, northFactor));
        col = mix(col, farCol, smoothstep(0.52, 1.0, northFactor));

        float w1 = sin(vWorldPos.z * 2.5 - uTime * 1.85 + sin(vWorldPos.x * 0.42 + uTime * 0.65) * 1.7);
        float w2 = cos(vWorldPos.z * 4.3 + uTime * 1.25 + vWorldPos.x * 0.62);
        float ripple = step(0.64, w1 * 0.58 + w2 * 0.42);

        // Warm golden town lantern reflection bands along North & South riverbanks + under Chùa Cầu
        float northBankRefl = smoothstep(-5.0, -17.0, vWorldPos.z) * smoothstep(42.0, 6.0, abs(vWorldPos.x));
        float southBankRefl = smoothstep(8.0, 19.0, vWorldPos.z) * smoothstep(38.0, 5.0, abs(vWorldPos.x));
        float bridgeRefl = exp(-pow((vWorldPos.z - 8.5) * 0.32, 2.0)) * smoothstep(22.0, 2.0, abs(vWorldPos.x));
        vec3 goldRefl = vec3(1.0, 0.77, 0.38);
        float totalWarm = clamp(northBankRefl * 0.85 + southBankRefl * 0.65 + bridgeRefl * 0.75, 0.0, 1.0);
        col = mix(col, goldRefl, ripple * totalWarm * 0.52);

        // Luminous Silver-Gold Full Moon Reflection Pillar aligned with Full Moon at x ≈ 9..13, z < 6
        float moonBand = exp(-pow((vWorldPos.x - 8.5) * 0.095, 2.0)) * smoothstep(10.0, -16.0, vWorldPos.z);
        float moonRipple = step(0.50, sin(vWorldPos.z * 3.6 + uTime * 2.2 + vWorldPos.x * 0.35));
        col = mix(col, vec3(1.0, 0.96, 0.80), moonRipple * moonBand * 0.68);
        col += vec3(0.24, 0.20, 0.14) * moonBand * 0.35;

        // Soft foam shimmer hugging both stone riverbanks
        float nFoam = smoothstep(0.7, 0.0, abs(vWorldPos.z + 16.5) + sin(vWorldPos.x * 1.3 + uTime * 1.9) * 0.12);
        float sFoam = smoothstep(0.7, 0.0, abs(vWorldPos.z - 19.5) + cos(vWorldPos.x * 1.2 - uTime * 1.6) * 0.12);
        col = mix(col, vec3(0.86, 0.88, 1.0), clamp(nFoam + sFoam, 0.0, 1.0) * 0.42);

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });

  const waterPlane = new THREE.Mesh(new THREE.PlaneGeometry(180, 76, 1, 1), riverMat);
  waterPlane.rotation.x = -Math.PI / 2;
  waterPlane.position.set(0, 0, 1.5);
  group.add(waterPlane);

  // =========================================================================
  // 2. FOREGROUND CENTERPIECE: ICONIC ARCHED CHÙA CẦU WOODEN LANTERN BRIDGE
  //    Spans gracefully across the foreground (x ∈ [-24, 24], z = 8.8)
  // =========================================================================
  const bridgeGroup = new THREE.Group();
  bridgeGroup.position.set(0, 0, 8.8);
  group.add(bridgeGroup);

  const BRIDGE_SPAN = 40;
  const BRIDGE_SEGS = 20;
  const BRIDGE_DEPTH = 3.5;
  const BRIDGE_PEAK = 2.65;

  const bridgeArchY = (u: number) => 0.85 + Math.sin(u * Math.PI) * (BRIDGE_PEAK - 0.85);

  for (let i = 0; i < BRIDGE_SEGS; i += 1) {
    const u0 = i / BRIDGE_SEGS;
    const u1 = (i + 1) / BRIDGE_SEGS;
    const x0 = (u0 - 0.5) * BRIDGE_SPAN;
    const x1 = (u1 - 0.5) * BRIDGE_SPAN;
    const xm = (x0 + x1) * 0.5;
    const y0 = bridgeArchY(u0);
    const y1 = bridgeArchY(u1);
    const ym = (y0 + y1) * 0.5;
    const segLen = Math.hypot(x1 - x0, y1 - y0);
    const slope = Math.atan2(y1 - y0, x1 - x0);

    // Timber plank deck
    const deck = new THREE.Mesh(
      new THREE.BoxGeometry(segLen + 0.08, 0.24, BRIDGE_DEPTH),
      woodPlankMat,
    );
    deck.position.set(xm, ym, 0);
    deck.rotation.z = slope;
    addOutline(deck, inkMat, 1.01, 1.12, 1.02);
    bridgeGroup.add(deck);

    // Crimson curved side fascia beams
    [-BRIDGE_DEPTH * 0.5, BRIDGE_DEPTH * 0.5].forEach((rz) => {
      const fascia = new THREE.Mesh(
        new THREE.BoxGeometry(segLen + 0.08, 0.34, 0.14),
        lacquerRedMat,
      );
      fascia.position.set(xm, ym - 0.1, rz);
      fascia.rotation.z = slope;
      bridgeGroup.add(fascia);

      // Upper handrail + mid rail
      const topRail = new THREE.Mesh(
        new THREE.BoxGeometry(segLen + 0.06, 0.12, 0.13),
        lacquerRedMat,
      );
      topRail.position.set(xm, ym + 0.96, rz * 0.92);
      topRail.rotation.z = slope;
      addOutline(topRail, inkMat, 1.02, 1.14, 1.14);
      bridgeGroup.add(topRail);

      const midRail = new THREE.Mesh(
        new THREE.BoxGeometry(segLen + 0.04, 0.07, 0.08),
        goldAccentMat,
      );
      midRail.position.set(xm, ym + 0.52, rz * 0.92);
      midRail.rotation.z = slope;
      bridgeGroup.add(midRail);

      // Turned wooden balusters (3 per segment)
      for (let b = 0; b < 2; b += 1) {
        const bx = xm + (b === 0 ? -segLen * 0.25 : segLen * 0.25);
        const bal = new THREE.Mesh(
          new THREE.CylinderGeometry(0.032, 0.042, 0.84, 6),
          woodDarkMat,
        );
        bal.position.set(bx, ym + 0.52, rz * 0.92);
        bridgeGroup.add(bal);
      }

      // Main corner posts with golden lotus finials every 2 segments
      if (i % 2 === 0) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.14, 0.18), lacquerRedMat);
        post.position.set(x0, y0 + 0.56, rz * 0.92);
        addOutline(post, inkMat, 1.08, 1.04, 1.08);
        bridgeGroup.add(post);

        const finial = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), goldAccentMat);
        finial.position.set(x0, y0 + 1.2, rz * 0.92);
        bridgeGroup.add(finial);
      }
    });

    // Timber pilings anchoring into river below
    if (i % 3 === 1) {
      [-BRIDGE_DEPTH * 0.42, BRIDGE_DEPTH * 0.42].forEach((rz) => {
        const piling = new THREE.Mesh(
          new THREE.CylinderGeometry(0.16, 0.2, ym + 0.6, 8),
          woodDarkMat,
        );
        piling.position.set(xm, (ym - 0.6) * 0.5, rz);
        bridgeGroup.add(piling);
      });
    }
  }

  // Twin Ornate Curved Roof Pavilions flanking the left & right wings of Chùa Cầu
  // (Center of bridge stays open to the sky so floating wish lanterns & Full Moon shine cleanly!)
  [-11.5, 11.5].forEach((wingX, wIdx) => {
    const u = (wingX / BRIDGE_SPAN) + 0.5;
    const baseY = bridgeArchY(u);
    const pav = new THREE.Group();
    pav.position.set(wingX, baseY, 0);
    bridgeGroup.add(pav);

    // 4 Red lacquer columns
    [-3.1, 3.1].forEach((cx) => {
      [-BRIDGE_DEPTH * 0.44, BRIDGE_DEPTH * 0.44].forEach((cz) => {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 2.75, 8), lacquerRedMat);
        col.position.set(cx, 1.38, cz);
        addOutline(col, inkMat, 1.1, 1.02, 1.1);
        pav.add(col);
      });
    });

    // Curved pitched terracotta tile roofs
    const roofN = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.2, 2.45), roofMat);
    roofN.position.set(0, 3.05, -1.0);
    roofN.rotation.x = -0.34;
    addOutline(roofN, inkMat, 1.02, 1.14, 1.03);
    pav.add(roofN);

    const roofS = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.2, 2.45), roofMat);
    roofS.position.set(0, 3.05, 1.0);
    roofS.rotation.x = 0.34;
    addOutline(roofS, inkMat, 1.02, 1.14, 1.03);
    pav.add(roofS);

    const ridge = new THREE.Mesh(new THREE.BoxGeometry(7.9, 0.24, 0.3), goldAccentMat);
    ridge.position.set(0, 3.48, 0);
    pav.add(ridge);

    // Upturned dragon-horn corner finials
    [-3.85, 3.85].forEach((fx) => {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.65, 6), goldAccentMat);
      horn.position.set(fx, 3.68, 0);
      horn.rotation.z = fx < 0 ? 0.5 : -0.5;
      pav.add(horn);
    });

    // Hanging swaying silk lanterns along the pavilion eaves
    [-2.8, -0.95, 0.95, 2.8].forEach((lx, lIdx) => {
      [-1.75, 1.75].forEach((lz, zIdx) => {
        const pivot = new THREE.Group();
        pivot.position.set(lx, 2.55, lz);
        const lan = createMiniLantern((lIdx + wIdx + zIdx) % 2 === 0 ? 'crimson' : 'amber', 0.85);
        lan.position.y = -0.45;
        pivot.add(lan);
        pav.add(pivot);
        hangingLanterns.push({ group: pivot, phase: lIdx * 0.9 + wIdx * 1.4 + zIdx });
      });
    });

    // Carved gold plaque on pavilion facing the viewer
    if (wIdx === 0) {
      const plaque = new THREE.Mesh(
        new THREE.PlaneGeometry(2.8, 0.92),
        new THREE.MeshBasicMaterial({ map: signChuaCauTex }),
      );
      plaque.position.set(0, 2.38, BRIDGE_DEPTH * 0.48);
      pav.add(plaque);
    }
  });

  // Glowing hanging lantern arch framing the center railing of Chùa Cầu (high above so center stays open)
  [-4.6, 4.6].forEach((px, pIdx) => {
    const u = (px / BRIDGE_SPAN) + 0.5;
    const py = bridgeArchY(u);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 3.2, 8), lacquerRedMat);
    pole.position.set(px, py + 1.6, -BRIDGE_DEPTH * 0.46);
    bridgeGroup.add(pole);

    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.09, 0.09), goldAccentMat);
    arm.position.set(px + (px < 0 ? 0.35 : -0.35), py + 3.05, -BRIDGE_DEPTH * 0.46);
    bridgeGroup.add(arm);

    const pivot = new THREE.Group();
    pivot.position.set(px + (px < 0 ? 0.72 : -0.72), py + 2.98, -BRIDGE_DEPTH * 0.46);
    const lan = createMiniLantern(pIdx === 0 ? 'crimson' : 'amber', 1.05);
    lan.position.y = -0.5;
    pivot.add(lan);
    bridgeGroup.add(pivot);
    hangingLanterns.push({ group: pivot, phase: pIdx * 1.9 });
  });

  // Overhead festive silk lantern garland looping gently across the center bridge span
  const archSpanCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-4.6, bridgeArchY((-4.6 / BRIDGE_SPAN) + 0.5) + 3.05, -BRIDGE_DEPTH * 0.46),
    new THREE.Vector3(-2.1, BRIDGE_PEAK + 2.75, -BRIDGE_DEPTH * 0.46),
    new THREE.Vector3(0, BRIDGE_PEAK + 2.55, -BRIDGE_DEPTH * 0.46),
    new THREE.Vector3(2.1, BRIDGE_PEAK + 2.75, -BRIDGE_DEPTH * 0.46),
    new THREE.Vector3(4.6, bridgeArchY((4.6 / BRIDGE_SPAN) + 0.5) + 3.05, -BRIDGE_DEPTH * 0.46),
  ]);
  const spanCord = new THREE.Mesh(
    new THREE.TubeGeometry(archSpanCurve, 24, 0.03, 5, false),
    goldAccentMat,
  );
  bridgeGroup.add(spanCord);

  for (let i = 1; i <= 5; i += 1) {
    const pt = archSpanCurve.getPoint(i / 6);
    const pivot = new THREE.Group();
    pivot.position.copy(pt);
    const lan = createMiniLantern(i % 2 === 0 ? 'amber' : 'crimson', 0.65);
    lan.position.y = -0.35;
    pivot.add(lan);
    bridgeGroup.add(pivot);
    hangingLanterns.push({ group: pivot, phase: i * 0.85 });
  }

  // Warm golden bridge pool light so railings and wooden planks catch rich anime sheen
  const bridgeWarmLight = new THREE.PointLight(0xffb452, 4.2, 22, 1.4);
  bridgeWarmLight.position.set(0, 5.2, 9.2);
  group.add(bridgeWarmLight);

  // =========================================================================
  // 3. NORTH & SOUTH STONE RIVERBANK EMBANKMENTS + DETAILED HỘI AN TOWN SKYLINE
  // =========================================================================
  const buildStoneBank = (zCenter: number, depth: number, quayEdgeZ: number) => {
    const bank = new THREE.Mesh(
      new THREE.BoxGeometry(150, 2.2, depth),
      stoneQuayMat,
    );
    bank.position.set(0, -0.05, zCenter);
    group.add(bank);

    const coping = new THREE.Mesh(
      new THREE.BoxGeometry(150, 0.34, 0.72),
      new THREE.MeshToonMaterial({ color: 0x8a7fa6, gradientMap: celGradientMap }),
    );
    coping.position.set(0, 1.12, quayEdgeZ);
    addOutline(coping, inkMat, 1.002, 1.08, 1.08);
    group.add(coping);

    // Stone bollards & waterfront lantern posts along the quay edge
    for (let x = -38; x <= 38; x += 6.5) {
      if (Math.abs(x) < 3.5 && quayEdgeZ > 0) continue; // keep view clear behind bridge entry
      const bollard = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.7, 7), stoneQuayMat);
      bollard.position.set(x, 1.45, quayEdgeZ);
      group.add(bollard);

      if (Math.abs(Math.round(x / 6.5)) % 2 === 1) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 3.6, 8), woodDarkMat);
        post.position.set(x + 1.4, 2.8, quayEdgeZ + (quayEdgeZ < 0 ? -0.55 : 0.55));
        group.add(post);

        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.85), goldAccentMat);
        arm.position.set(x + 1.4, 4.45, quayEdgeZ + (quayEdgeZ < 0 ? -0.15 : 0.15));
        group.add(arm);

        const pivot = new THREE.Group();
        pivot.position.set(x + 1.4, 4.38, quayEdgeZ + (quayEdgeZ < 0 ? 0.24 : -0.24));
        const lan = createMiniLantern(x > 0 ? 'amber' : 'crimson', 0.82);
        lan.position.y = -0.4;
        pivot.add(lan);
        group.add(pivot);
      }
    }
  };

  // North Bank (facing viewer across the river, z <= -16.5)
  buildStoneBank(-36, 39, -16.5);
  // South Bank (behind the camera for full 360° orbit immersion, z >= 19.5)
  buildStoneBank(38, 37, 19.5);

  // Helper to lay crisp UV-scaled Hội An flagstone streets with raised sandstone curbs
  const addBridgeSceneRoad = (
    x: number,
    y: number,
    z: number,
    w: number,
    len: number,
    rotY = 0,
  ) => {
    const geo = new THREE.PlaneGeometry(w, len);
    const uv = geo.attributes.uv as THREE.BufferAttribute;
    const vScale = Math.max(1, len / 4.0);
    for (let i = 0; i < uv.count; i += 1) {
      uv.setY(i, uv.getY(i) * vScale);
    }
    uv.needsUpdate = true;

    const rGroup = new THREE.Group();
    rGroup.position.set(x, y, z);
    rGroup.rotation.y = rotY;

    const m = new THREE.Mesh(geo, boulevardMat);
    m.rotation.x = -Math.PI / 2;
    rGroup.add(m);

    [-w * 0.49, w * 0.49].forEach((cx) => {
      const curb = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.09, len), curbMat);
      curb.position.set(cx, 0.025, 0);
      rGroup.add(curb);
    });
    group.add(rGroup);
  };

  // Stone Bridge Abutment Piers anchoring BOTH ends of Chùa Cầu (x = ±20) seamlessly to South Bank
  [-1, 1].forEach((side) => {
    const pier = new THREE.Mesh(new THREE.BoxGeometry(28, 2.05, 14.5), stoneQuayMat);
    pier.position.set(side * 33.8, -0.05, 13.4);
    group.add(pier);

    const pierCoping = new THREE.Mesh(new THREE.BoxGeometry(28.2, 0.28, 0.65), curbMat);
    pierCoping.position.set(side * 33.8, 1.0, 6.25);
    addOutline(pierCoping, inkMat, 1.005, 1.08, 1.1);
    group.add(pierCoping);

    const innerCoping = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.28, 14.5), curbMat);
    innerCoping.position.set(side * 19.95, 1.0, 13.4);
    group.add(innerCoping);

    // Cobblestone road leading directly off both ends of Chùa Cầu (x = ±20..±36)
    addBridgeSceneRoad(side * 28.0, 1.04, 8.8, 3.8, 16.5, Math.PI / 2);
    // Cobblestone connecting street turning from bridge landing straight into South Bank Promenade!
    addBridgeSceneRoad(side * 23.2, 1.06, 15.0, 3.8, 13.4, 0);
  });

  // Full Flagstone Waterfront Promenade Streets running along BOTH Hội An riverbanks
  addBridgeSceneRoad(0, 1.08, -17.9, 3.6, 88, Math.PI / 2); // North Bank Street in front of all 10 houses
  addBridgeSceneRoad(0, 1.09, 21.0, 3.8, 88, Math.PI / 2); // South Bank Street connecting both bridge approaches

  // Reusable Detailed 2-Story Hội An Ancient Waterfront House
  const buildRiversideHouse = (opts: {
    x: number;
    z: number;
    rotY: number;
    width: number;
    depth: number;
    stories: 1 | 2;
    wallVariant: 'ochre' | 'ivory' | 'terracotta';
    signTex?: THREE.CanvasTexture;
    lanternCount?: number;
  }) => {
    const { x, z, rotY, width, depth, stories, wallVariant, signTex, lanternCount = 3 } = opts;
    const hGroup = new THREE.Group();
    hGroup.position.set(x, 1.05, z);
    hGroup.rotation.y = rotY;
    group.add(hGroup);

    const floorH = stories === 2 ? 6.1 : 3.5;

    // Carved stone foundation plinth
    const plinth = new THREE.Mesh(
      new THREE.BoxGeometry(width + 0.34, 0.42, depth + 0.34),
      stoneQuayMat,
    );
    plinth.position.y = 0.21;
    hGroup.add(plinth);

    // Main plastered Hội An walls
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(width, floorH, depth),
      wallMats[wallVariant],
    );
    body.position.y = floorH * 0.5 + 0.36;
    addOutline(body, inkMat, 1.015, 1.015, 1.02);
    hGroup.add(body);

    // Warm recessed doorway + Tet red couplet scrolls + flanked potted Kumquat trees
    const doorW = Math.min(2.2, width * 0.34);
    const doorGlow = new THREE.Mesh(new THREE.PlaneGeometry(doorW, 2.35), windowGlowMat);
    doorGlow.position.set(0, 1.56, depth * 0.5 + 0.03);
    hGroup.add(doorGlow);

    const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(doorW + 0.24, 0.2, 0.22), woodDarkMat);
    doorFrame.position.set(0, 2.82, depth * 0.5 + 0.08);
    hGroup.add(doorFrame);

    const coupletL = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 1.85), coupletLeftMat);
    coupletL.position.set(-doorW * 0.5 - 0.3, 1.65, depth * 0.5 + 0.05);
    hGroup.add(coupletL);

    const coupletR = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 1.85), coupletRightMat);
    coupletR.position.set(doorW * 0.5 + 0.3, 1.65, depth * 0.5 + 0.05);
    hGroup.add(coupletR);

    // Tiny golden kumquat trees in terracotta pots flanking doorway
    [-doorW * 0.5 - 0.78, doorW * 0.5 + 0.78].forEach((kx) => {
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.16, 0.32, 8), lacquerRedMat);
      pot.position.set(kx, 0.52, depth * 0.5 + 0.45);
      hGroup.add(pot);
      const bush = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 8), bambooCulmMat);
      bush.position.set(kx, 0.9, depth * 0.5 + 0.45);
      hGroup.add(bush);
      const fruit = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 6), kumquatOrangeMat);
      fruit.position.set(kx + 0.14, 0.96, depth * 0.5 + 0.7);
      hGroup.add(fruit);
    });

    // Overhanging 1st-floor tiled veranda eave + crimson fascia
    const eave = new THREE.Mesh(new THREE.BoxGeometry(width + 0.7, 0.2, 1.55), roofMat);
    eave.position.set(0, 3.32, depth * 0.5 + 0.62);
    eave.rotation.x = 0.26;
    addOutline(eave, inkMat, 1.02, 1.15, 1.05);
    hGroup.add(eave);

    if (stories === 2) {
      // 2nd-floor wooden shuttered glowing windows + balcony railing
      [-width * 0.26, width * 0.26].forEach((wx) => {
        const win = new THREE.Mesh(new THREE.PlaneGeometry(1.35, 1.48), windowGlowMat);
        win.position.set(wx, 4.9, depth * 0.5 + 0.03);
        hGroup.add(win);

        [-0.78, 0.78].forEach((sx) => {
          const shutter = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.52, 0.08), woodDarkMat);
          shutter.position.set(wx + sx, 4.9, depth * 0.5 + 0.06);
          hGroup.add(shutter);
        });
      });

      const rail = new THREE.Mesh(new THREE.BoxGeometry(width * 0.86, 0.1, 0.1), lacquerRedMat);
      rail.position.set(0, 4.25, depth * 0.5 + 0.56);
      hGroup.add(rail);
    }

    // Dual-slope curved terracotta tiled main roof + golden ridge + upturned corner finials
    const roofY = floorH + 0.5;
    const slopeFront = new THREE.Mesh(
      new THREE.BoxGeometry(width + 1.0, 0.24, depth * 0.64),
      roofMat,
    );
    slopeFront.position.set(0, roofY + 0.58, depth * 0.26);
    slopeFront.rotation.x = 0.42;
    addOutline(slopeFront, inkMat, 1.02, 1.12, 1.03);
    hGroup.add(slopeFront);

    const slopeBack = new THREE.Mesh(
      new THREE.BoxGeometry(width + 1.0, 0.24, depth * 0.64),
      roofMat,
    );
    slopeBack.position.set(0, roofY + 0.58, -depth * 0.26);
    slopeBack.rotation.x = -0.42;
    hGroup.add(slopeBack);

    const ridge = new THREE.Mesh(new THREE.BoxGeometry(width + 1.25, 0.26, 0.3), goldAccentMat);
    ridge.position.set(0, roofY + 1.24, 0);
    hGroup.add(ridge);

    [-width * 0.5 - 0.55, width * 0.5 + 0.55].forEach((fx) => {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.58, 6), goldAccentMat);
      horn.position.set(fx, roofY + 1.46, 0);
      horn.rotation.z = fx < 0 ? 0.5 : -0.5;
      hGroup.add(horn);
    });

    if (signTex) {
      const sign = new THREE.Mesh(
        new THREE.PlaneGeometry(2.6, 0.85),
        new THREE.MeshBasicMaterial({ map: signTex }),
      );
      sign.position.set(0, 3.42, depth * 0.5 + 1.15);
      hGroup.add(sign);
    }

    // Swaying crimson & amber lanterns under the veranda
    for (let l = 0; l < lanternCount; l += 1) {
      const lx = lanternCount === 1 ? 0 : (l / (lanternCount - 1) - 0.5) * (width * 0.78);
      const pivot = new THREE.Group();
      pivot.position.set(lx, 3.0, depth * 0.5 + 1.12);
      const lan = createMiniLantern(l % 2 === 0 ? 'crimson' : 'amber', 0.72);
      lan.position.y = -0.36;
      pivot.add(lan);
      hGroup.add(pivot);
    }
  };

  // North Bank Waterfront Hội An Skyline (10 lush ancient houses framing the river & Full Moon!)
  const northHouses: Parameters<typeof buildRiversideHouse>[0][] = [
    { x: -34.5, z: -21.5, rotY: 0.14, width: 7.4, depth: 5.2, stories: 2, wallVariant: 'terracotta', lanternCount: 3 },
    { x: -26.2, z: -20.6, rotY: 0.08, width: 7.6, depth: 5.2, stories: 2, wallVariant: 'ochre', lanternCount: 4 },
    { x: -17.8, z: -20.2, rotY: 0.04, width: 7.4, depth: 5.0, stories: 2, wallVariant: 'ivory', signTex: signTraTex, lanternCount: 4 },
    { x: -9.5, z: -20.5, rotY: 0.02, width: 7.6, depth: 5.2, stories: 2, wallVariant: 'ochre', signTex: signHoiAnTex, lanternCount: 5 },
    { x: -0.8, z: -20.8, rotY: 0.0, width: 8.2, depth: 5.4, stories: 2, wallVariant: 'terracotta', lanternCount: 5 },
    { x: 8.2, z: -20.5, rotY: -0.02, width: 7.4, depth: 5.0, stories: 1, wallVariant: 'ivory', lanternCount: 4 },
    { x: 16.4, z: -20.2, rotY: -0.05, width: 7.6, depth: 5.2, stories: 2, wallVariant: 'ochre', lanternCount: 4 },
    { x: 24.8, z: -20.8, rotY: -0.08, width: 7.4, depth: 5.0, stories: 2, wallVariant: 'terracotta', lanternCount: 4 },
    { x: 33.2, z: -21.8, rotY: -0.14, width: 7.6, depth: 5.2, stories: 2, wallVariant: 'ivory', lanternCount: 3 },
    // Back-row layered rooftops for rich Hội An town depth
    { x: -14.0, z: -29.2, rotY: 0.0, width: 9.0, depth: 5.4, stories: 2, wallVariant: 'ochre', lanternCount: 2 },
    { x: 13.5, z: -29.5, rotY: 0.0, width: 8.8, depth: 5.4, stories: 2, wallVariant: 'terracotta', lanternCount: 2 },
  ];
  northHouses.forEach(buildRiversideHouse);

  // South Bank Waterfront Houses (behind camera for full 360° scenic wrap)
  const southHouses: Parameters<typeof buildRiversideHouse>[0][] = [
    { x: -24.0, z: 24.2, rotY: Math.PI, width: 7.6, depth: 5.2, stories: 2, wallVariant: 'ochre', lanternCount: 3 },
    { x: -15.2, z: 24.0, rotY: Math.PI, width: 7.4, depth: 5.0, stories: 2, wallVariant: 'ivory', lanternCount: 4 },
    { x: -6.4, z: 24.4, rotY: Math.PI, width: 7.4, depth: 5.0, stories: 2, wallVariant: 'terracotta', lanternCount: 4 },
    { x: 6.4, z: 24.4, rotY: Math.PI, width: 7.4, depth: 5.0, stories: 2, wallVariant: 'ochre', lanternCount: 4 },
    { x: 15.2, z: 24.0, rotY: Math.PI, width: 7.4, depth: 5.0, stories: 2, wallVariant: 'ivory', lanternCount: 4 },
    { x: 24.0, z: 24.2, rotY: Math.PI, width: 7.6, depth: 5.2, stories: 2, wallVariant: 'terracotta', lanternCount: 3 },
  ];
  southHouses.forEach(buildRiversideHouse);

  // =========================================================================
  // 4. ANIME WEEPING WILLOWS, BLOOMING ĐÀO/MAI TREES, BAMBOO GROVES & BANYANS
  // =========================================================================
  const buildWeepingWillow = (x: number, z: number, leanDirZ: number, scale = 1) => {
    const wGroup = new THREE.Group();
    wGroup.position.set(x, 1.05, z);
    group.add(wGroup);

    const trunkCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0.35 * scale, 1.9 * scale, leanDirZ * 0.65 * scale),
      new THREE.Vector3(0.15 * scale, 3.6 * scale, leanDirZ * 1.45 * scale),
      new THREE.Vector3(-0.1 * scale, 4.6 * scale, leanDirZ * 2.1 * scale),
    ]);
    const trunk = new THREE.Mesh(
      new THREE.TubeGeometry(trunkCurve, 12, 0.24 * scale, 7, false),
      woodDarkMat,
    );
    wGroup.add(trunk);

    const crownOrigin = new THREE.Vector3(0, 4.4 * scale, leanDirZ * 1.9 * scale);
    const curtainCount = 6;
    for (let i = 0; i < curtainCount; i += 1) {
      const a = (i / curtainCount) * Math.PI * 2;
      const r = 1.05 * scale;
      const curtain = new THREE.Mesh(
        new THREE.PlaneGeometry(2.1 * scale, 3.9 * scale),
        willowMat,
      );
      curtain.position.set(
        crownOrigin.x + Math.cos(a) * r,
        crownOrigin.y - 1.55 * scale,
        crownOrigin.z + Math.sin(a) * r,
      );
      curtain.rotation.y = a + Math.PI * 0.5;
      wGroup.add(curtain);
      swayFoliage.push({ obj: curtain, phase: x * 0.4 + i * 0.9, amp: 0.08 });
    }

    const crownCap = new THREE.Mesh(
      new THREE.PlaneGeometry(3.4 * scale, 2.2 * scale),
      banyanMat,
    );
    crownCap.position.set(crownOrigin.x, crownOrigin.y + 0.35 * scale, crownOrigin.z);
    wGroup.add(crownCap);
    swayFoliage.push({ obj: crownCap, phase: x * 0.2, amp: 0.04 });
  };

  // Graceful weeping willows draping over the North & South riverbanks
  buildWeepingWillow(-22.0, -16.8, 1, 1.05);
  buildWeepingWillow(-5.2, -16.9, 1, 0.95);
  buildWeepingWillow(12.2, -16.8, 1, 1.0);
  buildWeepingWillow(29.0, -17.0, 1, 1.1);
  buildWeepingWillow(-19.5, 19.6, -1, 1.0);
  buildWeepingWillow(19.5, 19.6, -1, 1.0);

  // Blooming Hoa Đào & Hoa Mai riverside accent trees
  const buildBlossomAccentTree = (x: number, z: number, kind: 'mai' | 'dao', scale = 1) => {
    const tGroup = new THREE.Group();
    tGroup.position.set(x, 1.05, z);
    group.add(tGroup);

    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12 * scale, 0.22 * scale, 2.3 * scale, 7),
      woodDarkMat,
    );
    trunk.position.y = 1.15 * scale;
    tGroup.add(trunk);

    const mat = new THREE.SpriteMaterial({
      map: kind === 'mai' ? maiClusterTex : daoClusterTex,
      transparent: true,
      depthWrite: false,
    });
    const puffs: [number, number, number, number][] = [
      [0, 2.75, 0, 2.6],
      [-0.85, 2.35, 0.4, 2.1],
      [0.85, 2.45, -0.35, 2.2],
      [0.15, 3.25, 0.25, 2.0],
    ];
    puffs.forEach(([px, py, pz, s]) => {
      const sp = new THREE.Sprite(mat);
      sp.position.set(px * scale, py * scale, pz * scale);
      sp.scale.set(s * scale, s * scale, 1);
      tGroup.add(sp);
    });
  };

  buildBlossomAccentTree(-13.4, -17.4, 'dao', 1.05);
  buildBlossomAccentTree(3.8, -17.3, 'mai', 1.0);
  buildBlossomAccentTree(20.6, -17.4, 'dao', 1.05);
  buildBlossomAccentTree(-11.0, 20.5, 'mai', 0.95);
  buildBlossomAccentTree(11.0, 20.5, 'dao', 0.95);

  // Outer Bamboo Groves & Sculpted Banyan Trees closing the East/West horizon banks
  const bambooSpots: [number, number][] = [
    [-41, -18],
    [-38, -26],
    [40, -18],
    [38, -26],
    [-36, 22],
    [36, 22],
  ];
  bambooSpots.forEach(([bx, bz], idx) => {
    const g = new THREE.Group();
    g.position.set(bx, 1.0, bz);
    group.add(g);
    for (let s = 0; s < 5; s += 1) {
      const ang = (s / 5) * Math.PI * 2 + idx;
      const h = 6.2 + (s % 3) * 1.4;
      const stalk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.12, h, 6),
        bambooCulmMat,
      );
      stalk.position.set(Math.cos(ang) * 0.7, h * 0.5, Math.sin(ang) * 0.7);
      stalk.rotation.z = Math.cos(ang) * 0.08;
      g.add(stalk);
    }
    const canopy = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 3.6), bambooMat);
    canopy.position.set(0, 6.2, 0);
    g.add(canopy);
    swayFoliage.push({ obj: canopy, phase: idx * 1.2, amp: 0.05 });
  });

  // =========================================================================
  // 5. SMOOTH STUDIO GHIBLI TWILIGHT MOUNTAIN RIDGES + HILLTOP PAGODA
  // =========================================================================
  const mountainRidges: [number, number, number, number, number, boolean][] = [
    [-56, -54, 24, 15, 16, false],
    [-28, -58, 28, 18, 18, true],
    [-4, -64, 24, 14, 16, false],
    [24, -60, 26, 17, 17, true],
    [54, -52, 24, 15, 16, false],
    [-64, 2, 22, 13, 24, false],
    [64, 2, 22, 13, 24, false],
    [-42, 54, 26, 15, 18, true],
    [0, 58, 28, 16, 18, false],
    [42, 54, 26, 15, 18, true],
  ];
  const domeGeo = new THREE.SphereGeometry(1, 20, 14);
  mountainRidges.forEach(([mx, mz, rx, ry, rz, isFar]) => {
    const hill = new THREE.Mesh(domeGeo, isFar ? hillFarMat : hillNearMat);
    hill.scale.set(rx, ry, rz);
    hill.position.set(mx, -2.5, mz);
    group.add(hill);
  });

  // Distant 3-Tier Glowing Hilltop Pagoda on North-West Ridge (-28, -56)
  const pagoda = new THREE.Group();
  pagoda.position.set(-28, 14.5, -55);
  group.add(pagoda);
  for (let tier = 0; tier < 3; tier += 1) {
    const tw = 2.6 - tier * 0.58;
    const ty = tier * 1.45;
    const core = new THREE.Mesh(new THREE.BoxGeometry(tw * 0.72, 1.1, tw * 0.72), hillNearMat);
    core.position.y = ty + 0.55;
    pagoda.add(core);
    const eave = new THREE.Mesh(new THREE.ConeGeometry(tw, 0.75, 4), hillFarMat);
    eave.rotation.y = Math.PI * 0.25;
    eave.position.y = ty + 1.25;
    pagoda.add(eave);
    const winGlow = new THREE.Mesh(
      new THREE.PlaneGeometry(tw * 0.36, 0.42),
      new THREE.MeshBasicMaterial({ color: 0xffd57a }),
    );
    winGlow.position.set(0, ty + 0.55, tw * 0.38);
    pagoda.add(winGlow);
  }
  const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.14, 1.4, 6), goldAccentMat);
  spire.position.y = 4.9;
  pagoda.add(spire);

  // =========================================================================
  // 6. WOODEN SAMPAN LANTERN BOATS + DRIFTING RIVER HOA ĐĂNG LOTUS LANTERNS
  // =========================================================================
  const boats: { group: THREE.Group; baseX: number; baseY: number; phase: number; driftAmp: number }[] = [];
  const boatConfigs = [
    { x: -13.5, z: -4.5, rotY: 0.22, driftAmp: 1.4 },
    { x: 14.2, z: -6.8, rotY: -0.35, driftAmp: 1.2 },
    { x: -6.8, z: -11.5, rotY: 0.08, driftAmp: 1.6 },
  ];
  boatConfigs.forEach((cfg, idx) => {
    const bGroup = new THREE.Group();
    bGroup.position.set(cfg.x, 0.08, cfg.z);
    bGroup.rotation.y = cfg.rotY;
    group.add(bGroup);

    const hull = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.46, 1.25), woodDarkMat);
    hull.position.y = 0.16;
    addOutline(hull, inkMat, 1.03, 1.1, 1.05);
    bGroup.add(hull);

    // Tapered bow & stern prows
    [-2.05, 2.05].forEach((px) => {
      const prow = new THREE.Mesh(new THREE.ConeGeometry(0.62, 1.05, 4), woodDarkMat);
      prow.rotation.z = px < 0 ? Math.PI * 0.46 : -Math.PI * 0.46;
      prow.rotation.x = Math.PI * 0.25;
      prow.position.set(px, 0.34, 0);
      bGroup.add(prow);
    });

    // Bamboo curved canopy
    const canopy = new THREE.Mesh(
      new THREE.CylinderGeometry(0.76, 0.76, 1.65, 10, 1, true, 0, Math.PI),
      wallMats.ochre,
    );
    canopy.rotation.z = Math.PI * 0.5;
    canopy.position.set(0, 0.48, 0);
    bGroup.add(canopy);

    // Hanging glowing lantern at boat bow
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 1.35, 6), woodDarkMat);
    pole.position.set(1.75, 0.9, 0);
    bGroup.add(pole);

    const lan = createMiniLantern(idx % 2 === 0 ? 'amber' : 'crimson', 0.62);
    lan.position.set(1.92, 1.12, 0);
    bGroup.add(lan);

    boats.push({ group: bGroup, baseX: cfg.x, baseY: 0.08, phase: idx * 2.1, driftAmp: cfg.driftAmp });
  });

  // Drifting glowing Lotus Flower Lanterns (Hoa Đăng) on Sông Hoài
  const riverLanterns: { group: THREE.Group; baseZ: number; speed: number; phase: number }[] = [];
  const createLotusLanternMesh = (petalColorHex: number, scale = 1) => {
    const lGroup = new THREE.Group();
    const petalMat = new THREE.MeshBasicMaterial({ color: petalColorHex });
    const basePad = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32 * scale, 0.26 * scale, 0.06 * scale, 8),
      bambooCulmMat,
    );
    lGroup.add(basePad);

    for (let p = 0; p < 6; p += 1) {
      const ang = (p / 6) * Math.PI * 2;
      const petal = new THREE.Mesh(
        new THREE.ConeGeometry(0.11 * scale, 0.26 * scale, 4),
        petalMat,
      );
      petal.position.set(Math.cos(ang) * 0.16 * scale, 0.12 * scale, Math.sin(ang) * 0.16 * scale);
      petal.rotation.z = -Math.cos(ang) * 0.55;
      petal.rotation.x = Math.sin(ang) * 0.55;
      lGroup.add(petal);
    }

    const core = new THREE.Mesh(
      new THREE.SphereGeometry(0.08 * scale, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xfff8cf }),
    );
    core.position.y = 0.13 * scale;
    lGroup.add(core);

    const glow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: warmGlowTex,
        color: petalColorHex,
        transparent: true,
        opacity: 0.72,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    glow.scale.set(1.45 * scale, 1.45 * scale, 1);
    glow.position.y = 0.18 * scale;
    lGroup.add(glow);
    return lGroup;
  };

  const lotusColors = [0xff8fb8, 0xffd166, 0xff6e61, 0x76ead7];
  for (let i = 0; i < 36; i += 1) {
    const col = lotusColors[i % lotusColors.length];
    const lotus = createLotusLanternMesh(col, 0.85 + (i % 3) * 0.16);
    const lx = (Math.random() - 0.5) * 64;
    const lz = -14.2 + Math.random() * 20.5;
    lotus.position.set(lx, 0.05, lz);
    group.add(lotus);
    riverLanterns.push({
      group: lotus,
      baseZ: lz,
      speed: 0.32 + Math.random() * 0.42,
      phase: Math.random() * Math.PI * 2,
    });
  }

  // =========================================================================
  // 7. DISTANT AMBIENT SKY LANTERNS RISING OVER THE ANCIENT TOWN
  // =========================================================================
  const ambientSkyLanterns: {
    sprite: THREE.Sprite;
    speed: number;
    phase: number;
    baseX: number;
    baseZ: number;
  }[] = [];
  for (let i = 0; i < 52; i += 1) {
    const sp = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: warmGlowTex,
        color: i % 3 === 0 ? 0xffd678 : i % 3 === 1 ? 0xff9b62 : 0xffa6c4,
        transparent: true,
        opacity: 0.72,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    const bx = (Math.random() - 0.5) * 58;
    const bz = -34 + Math.random() * 44;
    sp.position.set(bx, 3.5 + Math.random() * 22, bz);
    const sc = 0.75 + Math.random() * 1.1;
    sp.scale.set(sc, sc * 1.25, 1);
    group.add(sp);
    ambientSkyLanterns.push({
      sprite: sp,
      speed: 0.38 + Math.random() * 0.46,
      phase: Math.random() * Math.PI * 2,
      baseX: bx,
      baseZ: bz,
    });
  }

  // =========================================================================
  // 8. LIVE USER-RELEASED BRIDGE LANTERNS (Sky Lanterns & River Lotus + Ripples)
  // =========================================================================
  const launchedSkyLanterns: {
    group: THREE.Group;
    age: number;
    driftX: number;
    driftZ: number;
    riseSpeed: number;
    phase: number;
  }[] = [];

  const waterPulseRings: {
    mesh: THREE.Mesh;
    age: number;
    maxAge: number;
  }[] = [];

  const spawnBridgeLantern = (kind: 'sky' | 'river', colorHex: string, label?: string) => {
    const colorNum = new THREE.Color(colorHex).getHex();

    if (kind === 'sky') {
      const lGroup = new THREE.Group();
      const startX = (Math.random() - 0.5) * 3.4;
      const startZ = 6.2 + (Math.random() - 0.5) * 1.2;
      lGroup.position.set(startX, 3.3, startZ);

      const tex = createCustomSkyLanternTexture(colorHex, label);
      disposeTextures.push(tex);

      const bodyGeo = new THREE.CylinderGeometry(0.68, 0.42, 1.32, 16, 1, false);
      const bodyMat = new THREE.MeshToonMaterial({
        map: tex,
        emissiveMap: tex,
        emissive: new THREE.Color(colorHex),
        emissiveIntensity: 0.85,
        gradientMap: celGradientMap,
      });
      const body = new THREE.Mesh(bodyGeo, bodyMat);
      addOutline(body, inkMat, 1.05, 1.03, 1.05);
      lGroup.add(body);

      const rim = new THREE.Mesh(
        new THREE.TorusGeometry(0.42, 0.028, 6, 16),
        new THREE.MeshBasicMaterial({ color: 0xffe9a8 }),
      );
      rim.rotation.x = Math.PI / 2;
      rim.position.y = -0.64;
      lGroup.add(rim);

      const flame = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: sparkleTex,
          color: 0xfff4bd,
          transparent: true,
          opacity: 0.96,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }),
      );
      flame.scale.set(0.95, 0.95, 1);
      flame.position.y = -0.52;
      lGroup.add(flame);

      const halo = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: warmGlowTex,
          color: colorNum,
          transparent: true,
          opacity: 0.78,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }),
      );
      halo.scale.set(3.6, 3.6, 1);
      lGroup.add(halo);

      lGroup.scale.setScalar(0.18);
      group.add(lGroup);
      launchedSkyLanterns.push({
        group: lGroup,
        age: 0,
        driftX: (Math.random() - 0.5) * 0.45,
        driftZ: -0.52 - Math.random() * 0.25,
        riseSpeed: 1.05 + Math.random() * 0.35,
        phase: Math.random() * Math.PI * 2,
      });

      // Cap total live user sky lanterns to keep 60fps silky on mobile
      if (launchedSkyLanterns.length > 24) {
        const oldest = launchedSkyLanterns.shift();
        if (oldest) group.remove(oldest.group);
      }
    } else {
      // Spawn a vibrant glowing Lotus Flower Lantern right off the bridge into Sông Hoài
      const lotus = createLotusLanternMesh(colorNum, 1.32);
      const startX = (Math.random() - 0.5) * 4.2;
      const startZ = 4.6 + (Math.random() - 0.5) * 1.4;
      lotus.position.set(startX, 0.06, startZ);
      group.add(lotus);
      riverLanterns.push({
        group: lotus,
        baseZ: startZ,
        speed: 0.48 + Math.random() * 0.24,
        phase: Math.random() * Math.PI * 2,
      });

      // Expanding golden ripple ring on water surface
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.28, 0.42, 32),
        new THREE.MeshBasicMaterial({
          color: colorNum,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.85,
        }),
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(startX, 0.04, startZ);
      group.add(ring);
      waterPulseRings.push({ mesh: ring, age: 0, maxAge: 1.8 });

      if (riverLanterns.length > 64) {
        const oldest = riverLanterns.shift();
        if (oldest) group.remove(oldest.group);
      }
    }
  };

  // =========================================================================
  // 9. PER-FRAME ANIMATION LOOP
  // =========================================================================
  const update = (t: number, dt: number) => {
    waterUniforms.uTime.value = t;

    hangingLanterns.forEach((hl) => {
      hl.group.rotation.z = Math.sin(t * 1.45 + hl.phase) * 0.075;
      hl.group.rotation.x = Math.cos(t * 1.12 + hl.phase) * 0.045;
    });

    swayFoliage.forEach((sf) => {
      sf.obj.rotation.z = Math.sin(t * 1.25 + sf.phase) * sf.amp;
    });

    boats.forEach((b) => {
      b.group.position.y = b.baseY + Math.sin(t * 1.45 + b.phase) * 0.055;
      b.group.position.x = b.baseX + Math.sin(t * 0.28 + b.phase) * b.driftAmp;
      b.group.rotation.z = Math.sin(t * 1.2 + b.phase) * 0.032;
      b.group.rotation.x = Math.cos(t * 0.92 + b.phase) * 0.02;
    });

    riverLanterns.forEach((rl) => {
      rl.group.position.x += rl.speed * dt;
      if (rl.group.position.x > 34) rl.group.position.x = -34;
      rl.group.position.z = rl.baseZ + Math.sin(t * 0.75 + rl.phase) * 0.28;
      rl.group.position.y = 0.05 + Math.sin(t * 2.1 + rl.phase) * 0.025;
      rl.group.rotation.y += 0.22 * dt;
    });

    ambientSkyLanterns.forEach((al) => {
      al.sprite.position.y += al.speed * dt;
      if (al.sprite.position.y > 26) al.sprite.position.y = 2.6;
      al.sprite.position.x = al.baseX + Math.sin(t * 0.45 + al.phase) * 0.7;
    });

    for (let i = launchedSkyLanterns.length - 1; i >= 0; i -= 1) {
      const sl = launchedSkyLanterns[i];
      sl.age += dt;
      const scaleProg = Math.min(1, sl.age / 0.55);
      const easedScale = 0.18 + (1.08 - 0.18) * (1 - Math.pow(1 - scaleProg, 3));
      sl.group.scale.setScalar(easedScale);
      sl.group.position.y += sl.riseSpeed * dt;
      sl.group.position.x += (sl.driftX + Math.sin(t * 0.8 + sl.phase) * 0.22) * dt;
      sl.group.position.z += sl.driftZ * dt;
      sl.group.rotation.y += 0.18 * dt;
      sl.group.rotation.z = Math.sin(t * 1.3 + sl.phase) * 0.055;
      if (sl.group.position.y > 28) {
        sl.group.position.y = 3.2;
        sl.group.position.z = 5.5;
      }
    }

    for (let i = waterPulseRings.length - 1; i >= 0; i -= 1) {
      const rp = waterPulseRings[i];
      rp.age += dt;
      const p = rp.age / rp.maxAge;
      if (p >= 1) {
        group.remove(rp.mesh);
        rp.mesh.geometry.dispose();
        (rp.mesh.material as THREE.Material).dispose();
        waterPulseRings.splice(i, 1);
      } else {
        const sc = 1 + p * 6.5;
        rp.mesh.scale.set(sc, sc, 1);
        (rp.mesh.material as THREE.MeshBasicMaterial).opacity = (1 - p) * 0.85;
      }
    }
  };

  // Performance batching: collapse ~1,000+ static bridge, house, street, mountain & lantern meshes into ~20 draw calls
  const excludedBridgeObjs: THREE.Object3D[] = [
    ...hangingLanterns.map((h) => h.group),
    ...swayFoliage.map((s) => s.obj),
    ...boats.map((b) => b.group),
    ...riverLanterns.map((r) => r.group),
    ...ambientSkyLanterns.map((a) => a.sprite),
  ];
  batchStaticGlowSprites(group, warmGlowTex, excludedBridgeObjs);
  batchStaticMeshes(group, excludedBridgeObjs);

  return {
    group,
    waterUniforms,
    update,
    spawnBridgeLantern,
    disposeTextures,
  };
}
