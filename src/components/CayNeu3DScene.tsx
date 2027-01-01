import { useEffect, useImperativeHandle, useRef, forwardRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { animate } from 'animejs';
import { type FireworksIntensity, type SceneMode, type Wish } from '../types';
import { soundscape } from '../audio';
import {
  createAnimeBlossomClusterTexture,
  createAnimeCloudTexture,
  createAnimeSparkleTexture,
  createBambooTextures,
  createCelGradientMap,
  createCeramicPotTexture,
  createMoonTexture,
  createPennantTexture,
  createPetalTexture,
  createSilkLanternTexture,
  createSkyLanternTexture,
  createSoftGlowTexture,
  createStoneCourtyardTextures,
  createWishCardTexture,
} from '../three/tetTextures';
import {
  buildAnimeTetVillage,
  findNearestViewpoint,
  getWalkableGroundY,
  STREET_VIEWPOINTS,
} from '../three/tetVillage';
import { buildAnimeTetWildlife } from '../three/tetWildlife';
import { buildAnimeLanternBridgeScene } from '../three/tetLanternBridge';

export type CameraViewMode = 'street' | 'orbit';

export interface CayNeu3DSceneHandle {
  zoomIn: () => void;
  zoomOut: () => void;
  resetView: () => void;
  launchFireworkBurst: (count?: number) => void;
  focusWish: (wishId: string) => void;
  goToViewpoint: (viewpointId: string) => void;
  stepViewpoint: (delta: number) => void;
  setMoveVector: (forward: number, strafe: number) => void;
  releaseRiverLantern: () => void;
  releaseBridgeLantern: (kind: 'sky' | 'river', colorHex: string, label?: string) => void;
  feedKoi: () => void;
}

interface CayNeu3DSceneProps {
  scene: Extract<SceneMode, 'cay-neu' | 'den-long'>;
  wishes: Wish[];
  fireworksIntensity: FireworksIntensity;
  highlightedWishId: string | null;
  autoOrbit: boolean;
  viewMode: CameraViewMode;
  activeViewpointId: string;
  onSelectWish: (wish: Wish) => void;
  onZoomChange?: (zoom: number) => void;
  onUserOrbitStart?: () => void;
  onViewpointChange?: (viewpointId: string) => void;
  onNearbyViewpointChange?: (viewpointId: string | null) => void;
}

interface WishNodeEntry {
  wish: Wish;
  pivot: THREE.Group;
  hitMesh: THREE.Mesh;
  basePos: THREE.Vector3;
  seed: number;
  baseRotY: number;
  isLantern: boolean;
  garlandIdx?: number;
  garlandU?: number;
  driftSpeed: number;
  driftOffset: number;
  baseScale: number;
  disposeList: (THREE.BufferGeometry | THREE.Material | THREE.Texture)[];
}

interface FireworkRocket3D {
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  targetY: number;
  color: THREE.Color;
  mesh: THREE.Sprite;
}

interface FireworkBurst3D {
  points: THREE.Points;
  velocities: Float32Array;
  age: number;
  maxAge: number;
  gravity: number;
  drag: number;
}

interface ShootingStar3D {
  line: THREE.Line;
  head: THREE.Sprite;
  origin: THREE.Vector3;
  dir: THREE.Vector3;
  speed: number;
  length: number;
  age: number;
  maxAge: number;
}

function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) / 4294967295;
}

const DEFAULT_CAM_DISTANCE = 31.0;
const MIN_CAM_DISTANCE = 4.6;
const MAX_CAM_DISTANCE = 86;
const ORBIT_FOV = 48;
const STREET_FOV = 58;

// Anime closed color script firework highlights (cel-bright festive hues)
const FIREWORK_COLORS = [
  0xffe27a,
  0xff758f,
  0xffa3c8,
  0x7ef2c2,
  0xffb84d,
  0xfff2b8,
];

/** Attach a crisp anime inverted-hull ink outline to any mesh ("flat paint plus a line") */
function addInkOutline(
  mesh: THREE.Mesh,
  inkMat: THREE.Material,
  scaleX = 1.045,
  scaleY = scaleX,
  scaleZ = scaleX,
): THREE.Mesh {
  const outline = new THREE.Mesh(mesh.geometry, inkMat);
  outline.scale.set(scaleX, scaleY, scaleZ);
  outline.renderOrder = -1;
  mesh.add(outline);
  return outline;
}

/** Build an organically tapering curved 3D branch/trunk geometry for sculptural anime trees */
function createTaperedBranchGeometry(
  curve: THREE.CatmullRomCurve3,
  rStart: number,
  rEnd: number,
  tubularSegs = 14,
  radialSegs = 8,
): THREE.BufferGeometry {
  const frames = curve.computeFrenetFrames(tubularSegs, false);
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const pt = new THREE.Vector3();

  for (let i = 0; i <= tubularSegs; i += 1) {
    const t = i / tubularSegs;
    // Slight organic root flare near the base
    const flare = i === 0 ? 1.18 : 1.0;
    const radius = (rStart + (rEnd - rStart) * Math.pow(t, 0.85)) * flare;
    curve.getPointAt(t, pt);
    const N = frames.normals[i];
    const B = frames.binormals[i];

    for (let j = 0; j <= radialSegs; j += 1) {
      const v = (j / radialSegs) * Math.PI * 2;
      const cosV = -Math.cos(v);
      const sinV = Math.sin(v);
      const nx = cosV * N.x + sinV * B.x;
      const ny = cosV * N.y + sinV * B.y;
      const nz = cosV * N.z + sinV * B.z;

      positions.push(pt.x + radius * nx, pt.y + radius * ny, pt.z + radius * nz);
      uvs.push(t, j / radialSegs);
    }
  }

  const ringStride = radialSegs + 1;
  for (let i = 0; i < tubularSegs; i += 1) {
    for (let j = 0; j < radialSegs; j += 1) {
      const a = i * ringStride + j;
      const b = (i + 1) * ringStride + j;
      const c = (i + 1) * ringStride + (j + 1);
      const d = i * ringStride + (j + 1);
      indices.push(a, b, d);
      indices.push(b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Sculptural Makoto Shinkai / Studio Ghibli anime-style Hoa Mai & Hoa Đào tree:
 * - Sculpted LatheGeometry Vietnamese ceramic planter (men lam / sơn mài) + ink outline
 * - Tapered gnarled S-curved trunk + sweeping primary boughs + fine curved twigs
 * - Lush layered hand-painted 5-petal anime blossom cluster cards in 3 cel-lit depth tones
 */
function buildAnimeBlossomTree(
  kind: 'mai' | 'dao',
  celGradientMap: THREE.DataTexture,
  inkMat: THREE.Material,
  potTex: THREE.Texture,
  blossomTex: THREE.Texture,
  glowTex: THREE.Texture,
  variantSeed = 1,
): { group: THREE.Group; canopyGroup: THREE.Group } {
  const group = new THREE.Group();
  const canopyGroup = new THREE.Group();
  group.add(canopyGroup);

  let seed = (kind === 'mai' ? 733 : 919) * variantSeed;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  // 1. Sculpted Classical Vietnamese Ceramic Planter (LatheGeometry)
  const potProfile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.46, 0.0),
    new THREE.Vector2(0.5, 0.1),
    new THREE.Vector2(0.68, 0.42),
    new THREE.Vector2(0.72, 0.66),
    new THREE.Vector2(0.64, 0.78),
    new THREE.Vector2(0.74, 0.86),
    new THREE.Vector2(0.67, 0.89),
    new THREE.Vector2(0.58, 0.82),
  ];
  const potGeo = new THREE.LatheGeometry(potProfile, 22);
  const potMat = new THREE.MeshToonMaterial({
    map: potTex,
    gradientMap: celGradientMap,
  });
  const pot = new THREE.Mesh(potGeo, potMat);
  pot.castShadow = true;
  pot.receiveShadow = true;
  addInkOutline(pot, inkMat, 1.04, 1.02, 1.04);
  group.add(pot);

  // Decorative gold lip ring
  const goldTrimMat = new THREE.MeshToonMaterial({
    color: 0xf7cf6d,
    gradientMap: celGradientMap,
  });
  const potLip = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.032, 8, 24), goldTrimMat);
  potLip.rotation.x = Math.PI / 2;
  potLip.position.y = 0.86;
  addInkOutline(potLip, inkMat, 1.05);
  group.add(potLip);

  // Mossy dark soil mound
  const soil = new THREE.Mesh(
    new THREE.CylinderGeometry(0.6, 0.62, 0.1, 18),
    new THREE.MeshToonMaterial({ color: 0x2d2433, gradientMap: celGradientMap }),
  );
  soil.position.y = 0.79;
  group.add(soil);

  // Small cel-shaded moss cushions at base of trunk
  const mossMat = new THREE.MeshToonMaterial({
    color: 0x458f57,
    gradientMap: celGradientMap,
  });
  for (let m = 0; m < 4; m += 1) {
    const a = (m / 4) * Math.PI * 2 + 0.5;
    const moss = new THREE.Mesh(new THREE.SphereGeometry(0.18 + (m % 2) * 0.05, 8, 6), mossMat);
    moss.scale.set(1.25, 0.42, 1.15);
    moss.position.set(Math.cos(a) * 0.3, 0.83, Math.sin(a) * 0.3);
    group.add(moss);
  }

  // 2. Sculpted Tapered Gnarled Bark Trunk + Primary & Secondary Branches
  const barkMat = new THREE.MeshToonMaterial({
    color: kind === 'dao' ? 0x4c2d3b : 0x52342c,
    gradientMap: celGradientMap,
  });

  const leanSign = kind === 'dao' ? 1 : -1;
  const trunkCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.8, 0),
    new THREE.Vector3(leanSign * 0.24, 1.48, 0.1),
    new THREE.Vector3(-leanSign * 0.08, 2.22, -0.06),
    new THREE.Vector3(leanSign * 0.18, 2.95, 0.08),
    new THREE.Vector3(leanSign * 0.06, 3.55, -0.02),
  ]);
  const trunkMesh = new THREE.Mesh(createTaperedBranchGeometry(trunkCurve, 0.17, 0.062, 18, 9), barkMat);
  trunkMesh.castShadow = true;
  addInkOutline(trunkMesh, inkMat, 1.07, 1.01, 1.07);
  group.add(trunkMesh);

  // 3 cel-lit anime depth tones for overlapping blossom cluster cards
  const blossomShadowMat = new THREE.MeshBasicMaterial({
    map: blossomTex,
    color: kind === 'mai' ? 0xe0aa4c : 0xd18ec2,
    alphaTest: 0.32,
    side: THREE.DoubleSide,
  });
  const blossomMidMat = new THREE.MeshBasicMaterial({
    map: blossomTex,
    color: kind === 'mai' ? 0xffeb9c : 0xffd9ea,
    alphaTest: 0.32,
    side: THREE.DoubleSide,
  });
  const blossomBrightMat = new THREE.MeshBasicMaterial({
    map: blossomTex,
    color: 0xffffff,
    alphaTest: 0.32,
    side: THREE.DoubleSide,
  });

  const cardGeo = new THREE.PlaneGeometry(1, 1);

  /** Places a crossed 2-plane 3D bouquet of painted 5-petal anime blossoms */
  const addBlossomBouquet = (
    pos: THREE.Vector3,
    size: number,
    tier: 'shadow' | 'mid' | 'bright',
  ) => {
    const mat =
      tier === 'shadow' ? blossomShadowMat : tier === 'mid' ? blossomMidMat : blossomBrightMat;
    const holder = new THREE.Group();
    holder.position.copy(pos);
    holder.rotation.set(
      (rand() - 0.5) * 0.55,
      rand() * Math.PI * 2,
      (rand() - 0.5) * 0.45,
    );

    const p1 = new THREE.Mesh(cardGeo, mat);
    p1.scale.set(size, size, 1);
    holder.add(p1);

    const p2 = new THREE.Mesh(cardGeo, mat);
    p2.scale.set(size * 0.94, size * 0.94, 1);
    p2.rotation.y = Math.PI * 0.52;
    p2.rotation.x = (rand() - 0.5) * 0.35;
    holder.add(p2);

    canopyGroup.add(holder);
  };

  // 6 sweeping artistic primary boughs radiating gracefully in 360°
  const boughSpecs = [
    { u: 0.34, dir: new THREE.Vector3(leanSign * 1.35, 0.72, 0.55), r0: 0.09, r1: 0.025 },
    { u: 0.46, dir: new THREE.Vector3(-leanSign * 1.25, 0.78, 0.65), r0: 0.085, r1: 0.024 },
    { u: 0.56, dir: new THREE.Vector3(leanSign * 0.55, 0.85, -1.25), r0: 0.08, r1: 0.024 },
    { u: 0.68, dir: new THREE.Vector3(-leanSign * 1.05, 0.88, -0.82), r0: 0.075, r1: 0.022 },
    { u: 0.78, dir: new THREE.Vector3(leanSign * 1.08, 0.76, -0.25), r0: 0.068, r1: 0.02 },
    { u: 0.92, dir: new THREE.Vector3(-leanSign * 0.35, 0.78, 0.75), r0: 0.055, r1: 0.018 },
  ];

  boughSpecs.forEach((spec, bIdx) => {
    const p0 = trunkCurve.getPointAt(spec.u);
    const pMid = p0
      .clone()
      .addScaledVector(spec.dir, 0.54)
      .add(new THREE.Vector3(0, 0.22, 0));
    const pEnd = p0.clone().add(spec.dir);
    const bCurve = new THREE.CatmullRomCurve3([p0, pMid, pEnd]);

    const bMesh = new THREE.Mesh(
      createTaperedBranchGeometry(bCurve, spec.r0, spec.r1, 10, 7),
      barkMat,
    );
    bMesh.castShadow = true;
    addInkOutline(bMesh, inkMat, 1.09, 1.01, 1.09);
    group.add(bMesh);

    // Fork 2 graceful secondary twigs per bough
    for (let tw = 0; tw < 2; tw += 1) {
      const startPt = bCurve.getPointAt(0.48 + tw * 0.26);
      const sideAngle = (tw === 0 ? 1 : -1) * (0.75 + rand() * 0.35);
      const twigVec = spec.dir
        .clone()
        .multiplyScalar(0.5)
        .applyAxisAngle(new THREE.Vector3(0, 1, 0), sideAngle);
      twigVec.y += 0.26;
      const twigEnd = startPt.clone().add(twigVec);
      const twigCurve = new THREE.CatmullRomCurve3([
        startPt,
        startPt.clone().lerp(twigEnd, 0.5).add(new THREE.Vector3(0, 0.14, 0)),
        twigEnd,
      ]);
      const twigMesh = new THREE.Mesh(
        createTaperedBranchGeometry(twigCurve, spec.r1 * 1.15, 0.012, 6, 5),
        barkMat,
      );
      group.add(twigMesh);

      // Blossom bouquets crowning each secondary twig
      addBlossomBouquet(
        twigCurve.getPointAt(0.65).add(new THREE.Vector3(0, -0.05, 0)),
        0.72 + rand() * 0.2,
        'shadow',
      );
      addBlossomBouquet(
        twigEnd.clone().add(new THREE.Vector3(0, 0.08, 0)),
        0.86 + rand() * 0.22,
        tw === 0 ? 'mid' : 'bright',
      );
    }

    // Lush 3-tier blossom bouquets along outer half of each main bough
    const pts = [0.46, 0.72, 0.96];
    pts.forEach((bu, pIdx) => {
      const bp = bCurve.getPointAt(bu);
      // Shadow underside cluster
      addBlossomBouquet(
        bp.clone().add(new THREE.Vector3((rand() - 0.5) * 0.18, -0.1, (rand() - 0.5) * 0.18)),
        0.76 + rand() * 0.22,
        'shadow',
      );
      // Mid vibrant cluster
      addBlossomBouquet(
        bp.clone().add(new THREE.Vector3((rand() - 0.5) * 0.24, 0.08, (rand() - 0.5) * 0.24)),
        0.92 + rand() * 0.24,
        'mid',
      );
      // Top moonlit/rim-lit anime highlight cluster
      if (pIdx >= 1 || bIdx >= 3) {
        addBlossomBouquet(
          bp.clone().add(new THREE.Vector3((rand() - 0.5) * 0.18, 0.24, (rand() - 0.5) * 0.18)),
          0.84 + rand() * 0.22,
          'bright',
        );
      }
    });
  });

  // Crowning apex blossom cloud on top of the main trunk
  const crownTop = trunkCurve.getPointAt(1.0);
  addBlossomBouquet(crownTop.clone().add(new THREE.Vector3(0, -0.04, 0)), 1.05, 'mid');
  addBlossomBouquet(crownTop.clone().add(new THREE.Vector3(0.24, 0.18, 0.16)), 0.96, 'bright');
  addBlossomBouquet(crownTop.clone().add(new THREE.Vector3(-0.24, 0.22, -0.12)), 0.92, 'bright');

  // Soft anime twilight backlight aura glowing gently through the blossom crown
  const glowColor = kind === 'mai' ? 0xffd566 : 0xff94c2;
  const canopyGlowPositions = [
    new THREE.Vector3(0, 2.85, 0),
    new THREE.Vector3(0.65, 2.55, 0.35),
    new THREE.Vector3(-0.65, 2.65, -0.25),
  ];
  canopyGlowPositions.forEach((gp, idx) => {
    const sp = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTex,
        color: glowColor,
        transparent: true,
        opacity: idx === 0 ? 0.38 : 0.24,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    sp.position.copy(gp);
    const sc = idx === 0 ? 3.4 : 2.3;
    sp.scale.set(sc, sc, 1);
    canopyGroup.add(sp);
  });

  return { group, canopyGroup };
}

interface CachedLanternKit {
  bodyGeo: THREE.SphereGeometry;
  topCapGeo: THREE.CylinderGeometry;
  botCapGeo: THREE.CylinderGeometry;
  ringGeo: THREE.TorusGeometry;
  tasselGeo: THREE.ConeGeometry;
  capMat: THREE.MeshToonMaterial;
  goldMat: THREE.MeshToonMaterial;
  tasselMat: THREE.MeshToonMaterial;
  haloMat: THREE.SpriteMaterial;
  silkMats: WeakMap<THREE.Texture, THREE.MeshToonMaterial>;
}

const lanternKitCache = new WeakMap<THREE.DataTexture, CachedLanternKit>();

function getLanternKit(
  celGradientMap: THREE.DataTexture,
  glowTex: THREE.Texture,
): CachedLanternKit {
  let kit = lanternKitCache.get(celGradientMap);
  if (!kit) {
    kit = {
      bodyGeo: new THREE.SphereGeometry(0.48, 10, 8),
      topCapGeo: new THREE.CylinderGeometry(0.2, 0.24, 0.12, 8),
      botCapGeo: new THREE.CylinderGeometry(0.24, 0.18, 0.12, 8),
      ringGeo: new THREE.TorusGeometry(0.22, 0.025, 5, 10),
      tasselGeo: new THREE.ConeGeometry(0.08, 0.52, 6),
      capMat: new THREE.MeshToonMaterial({ color: 0x241224, gradientMap: celGradientMap }),
      goldMat: new THREE.MeshToonMaterial({ color: 0xf7cf6d, gradientMap: celGradientMap }),
      tasselMat: new THREE.MeshToonMaterial({ color: 0xe03235, gradientMap: celGradientMap }),
      haloMat: new THREE.SpriteMaterial({
        map: glowTex,
        color: 0xffc66b,
        transparent: true,
        opacity: 0.72,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
      silkMats: new WeakMap(),
    };
    lanternKitCache.set(celGradientMap, kit);
  }
  return kit;
}

/** Build an anime cel-shaded Hội An silk lantern reusing shared geometries & materials for ultra-fast GPU batching */
function buildHoiAnLantern(
  silkTex: THREE.Texture,
  glowTex: THREE.Texture,
  celGradientMap: THREE.DataTexture,
  inkMat: THREE.Material,
  scale = 1,
): THREE.Group {
  const g = new THREE.Group();
  const kit = getLanternKit(celGradientMap, glowTex);

  let silkMat = kit.silkMats.get(silkTex);
  if (!silkMat) {
    silkMat = new THREE.MeshToonMaterial({
      map: silkTex,
      emissiveMap: silkTex,
      emissive: new THREE.Color(0xffa042),
      emissiveIntensity: 0.95,
      gradientMap: celGradientMap,
    });
    kit.silkMats.set(silkTex, silkMat);
  }

  const body = new THREE.Mesh(kit.bodyGeo, silkMat);
  body.scale.set(1, 1.15, 1);
  if (scale >= 0.55) addInkOutline(body, inkMat, 1.055, 1.045, 1.055);
  g.add(body);

  const topCap = new THREE.Mesh(kit.topCapGeo, kit.capMat);
  topCap.position.y = 0.54;
  g.add(topCap);

  const botCap = new THREE.Mesh(kit.botCapGeo, kit.capMat);
  botCap.position.y = -0.54;
  g.add(botCap);

  const ring = new THREE.Mesh(kit.ringGeo, kit.goldMat);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = -0.6;
  g.add(ring);

  // Flowing crimson silk tassel
  const tassel = new THREE.Mesh(kit.tasselGeo, kit.tasselMat);
  tassel.position.y = -0.88;
  if (scale >= 0.72) addInkOutline(tassel, inkMat, 1.12, 1.03, 1.12);
  g.add(tassel);

  // Luminous anime practical light halo sprite (static lanterns merge into 1 Points draw call!)
  const halo = new THREE.Sprite(kit.haloMat);
  halo.scale.set(3.0, 3.0, 1);
  g.add(halo);

  if (scale !== 1) g.scale.setScalar(scale);
  return g;
}

export const CayNeu3DScene = forwardRef<CayNeu3DSceneHandle, CayNeu3DSceneProps>(
  (
    {
      scene,
      wishes,
      fireworksIntensity,
      highlightedWishId,
      autoOrbit,
      viewMode,
      activeViewpointId,
      onSelectWish,
      onZoomChange,
      onUserOrbitStart,
      onViewpointChange,
      onNearbyViewpointChange,
    },
    ref,
  ) => {
    const mountRef = useRef<HTMLDivElement | null>(null);

    const sceneModeRef = useRef(scene);
    const wishesRef = useRef(wishes);
    const intensityRef = useRef(fireworksIntensity);
    const highlightedRef = useRef(highlightedWishId);
    const autoOrbitRef = useRef(autoOrbit);
    const viewModeRef = useRef<CameraViewMode>(viewMode);
    const activeViewpointRef = useRef(activeViewpointId);
    const onSelectWishRef = useRef(onSelectWish);
    const onZoomChangeRef = useRef(onZoomChange);
    const onUserOrbitStartRef = useRef(onUserOrbitStart);
    const onViewpointChangeRef = useRef(onViewpointChange);
    const onNearbyViewpointChangeRef = useRef(onNearbyViewpointChange);
    const moveInputRef = useRef<{ forward: number; strafe: number }>({ forward: 0, strafe: 0 });

    sceneModeRef.current = scene;
    wishesRef.current = wishes;
    intensityRef.current = fireworksIntensity;
    highlightedRef.current = highlightedWishId;
    autoOrbitRef.current = autoOrbit;
    viewModeRef.current = viewMode;
    activeViewpointRef.current = activeViewpointId;
    onSelectWishRef.current = onSelectWish;
    onZoomChangeRef.current = onZoomChange;
    onUserOrbitStartRef.current = onUserOrbitStart;
    onViewpointChangeRef.current = onViewpointChange;
    onNearbyViewpointChangeRef.current = onNearbyViewpointChange;

    // Refs to imperative Three.js callbacks wired once mounted
    const actionsRef = useRef<{
      zoomBy: (factor: number) => void;
      resetCamera: () => void;
      launchBurst: (count: number) => void;
      focusWish: (wishId: string) => void;
      goToViewpoint: (viewpointId: string) => void;
      stepViewpoint: (delta: number) => void;
      syncViewMode: () => void;
      rebuildWishes: () => void;
      syncSceneVisibility: () => void;
      syncAutoOrbit: () => void;
      releaseRiverLantern: () => void;
      releaseBridgeLantern: (kind: 'sky' | 'river', colorHex: string, label?: string) => void;
      feedKoi: () => void;
    } | null>(null);

    useImperativeHandle(ref, () => ({
      zoomIn: () => actionsRef.current?.zoomBy(0.82),
      zoomOut: () => actionsRef.current?.zoomBy(1.22),
      resetView: () => actionsRef.current?.resetCamera(),
      launchFireworkBurst: (count = 3) => actionsRef.current?.launchBurst(count),
      focusWish: (wishId: string) => actionsRef.current?.focusWish(wishId),
      goToViewpoint: (viewpointId: string) => actionsRef.current?.goToViewpoint(viewpointId),
      stepViewpoint: (delta: number) => actionsRef.current?.stepViewpoint(delta),
      setMoveVector: (forward: number, strafe: number) => {
        moveInputRef.current.forward = forward;
        moveInputRef.current.strafe = strafe;
      },
      releaseRiverLantern: () => actionsRef.current?.releaseRiverLantern(),
      releaseBridgeLantern: (kind, colorHex, label) =>
        actionsRef.current?.releaseBridgeLantern(kind, colorHex, label),
      feedKoi: () => actionsRef.current?.feedKoi(),
    }));

    // Rebuild 3D wish slips / sky lanterns cleanly whenever wishes or scene change
    useEffect(() => {
      actionsRef.current?.syncSceneVisibility();
      actionsRef.current?.rebuildWishes();
    }, [wishes, scene]);

    useEffect(() => {
      actionsRef.current?.syncAutoOrbit();
    }, [autoOrbit]);

    useEffect(() => {
      actionsRef.current?.syncViewMode();
    }, [viewMode, scene]);

    useEffect(() => {
      const container = mountRef.current;
      if (!container) return;

      let width = container.clientWidth || window.innerWidth;
      let height = container.clientHeight || window.innerHeight;

      // 1. Renderer setup (adaptive DPR + static baked shadows for buttery-smooth 60fps on mobile & PC!)
      const isMobileViewport = width < 768;
      const renderer = new THREE.WebGLRenderer({
        antialias: !isMobileViewport,
        powerPreference: 'high-performance',
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobileViewport ? 1.15 : 1.5));
      renderer.setSize(width, height);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.16;
      renderer.shadowMap.enabled = !isMobileViewport;
      renderer.shadowMap.autoUpdate = false;
      renderer.shadowMap.needsUpdate = true;
      renderer.shadowMap.type = THREE.PCFShadowMap;
      renderer.domElement.className = 'stage-canvas stage-canvas-3d';
      renderer.domElement.id = 'cay-neu-stage-canvas';
      container.innerHTML = '';
      container.appendChild(renderer.domElement);

      // 2. Scene, Twilight Anime Fog & Camera (wide far plane for expanded North & South valley)
      const threeScene = new THREE.Scene();
      threeScene.background = new THREE.Color(0x141336);
      threeScene.fog = new THREE.FogExp2(0x231a44, 0.0042);

      const isStreetActive = () =>
        sceneModeRef.current === 'cay-neu' && viewModeRef.current === 'street';

      const initialVp =
        STREET_VIEWPOINTS.find((v) => v.id === activeViewpointRef.current) || STREET_VIEWPOINTS[0];

      const camera = new THREE.PerspectiveCamera(
        isStreetActive() ? STREET_FOV : ORBIT_FOV,
        width / height,
        0.1,
        420,
      );
      camera.rotation.order = 'YXZ';

      // Native Euler YXZ Street View spherical look state (100% bug-free 360° hand-drag!)
      let streetYaw = 0;
      let streetPitch = 0;
      let targetYaw = 0;
      let targetPitch = 0;

      const shortestAngleDelta = (from: number, to: number): number => {
        let diff = (to - from + Math.PI) % (Math.PI * 2);
        if (diff < 0) diff += Math.PI * 2;
        return diff - Math.PI;
      };

      const computeYawPitch = (from: THREE.Vector3, lookAt: THREE.Vector3) => {
        const dx = lookAt.x - from.x;
        const dy = lookAt.y - from.y;
        const dz = lookAt.z - from.z;
        const horiz = Math.max(1e-5, Math.hypot(dx, dz));
        const yaw = Math.atan2(-dx, -dz);
        const pitch = Math.max(-Math.PI * 0.43, Math.min(Math.PI * 0.45, Math.atan2(dy, horiz)));
        return { yaw, pitch };
      };

      const applyStreetLook = () => {
        camera.rotation.set(streetPitch, streetYaw, 0, 'YXZ');
      };

      // 3. OrbitControls (active ONLY in Aerial Orbit / Đèn Lồng mode; disabled in Street View!)
      const controls = new OrbitControls(camera, renderer.domElement);
      controls.enableDamping = true;
      controls.dampingFactor = 0.075;
      controls.screenSpacePanning = false;
      controls.panSpeed = 1.45;
      controls.zoomSpeed = 1.05;
      controls.minDistance = MIN_CAM_DISTANCE;
      controls.maxDistance = MAX_CAM_DISTANCE;
      controls.minPolarAngle = 0.14;
      controls.maxPolarAngle = Math.PI * 0.482;
      controls.rotateSpeed = 0.78;
      controls.autoRotate = autoOrbitRef.current;
      controls.autoRotateSpeed = 0.58;

      const applyControlProfile = (street: boolean) => {
        if (street) {
          controls.enabled = false; // Native Euler YXZ handles 360° look + pinch zoom cleanly!
          applyStreetLook();
        } else {
          controls.enabled = true;
          controls.enablePan = true;
          controls.enableZoom = true;
          controls.autoRotate = autoOrbitRef.current;
          controls.autoRotateSpeed = 0.58;
        }
      };

      if (isStreetActive()) {
        const p = new THREE.Vector3(...initialVp.pos);
        const l = new THREE.Vector3(...initialVp.lookAt);
        camera.position.copy(p);
        const yp = computeYawPitch(p, l);
        streetYaw = yp.yaw;
        streetPitch = yp.pitch;
        targetYaw = yp.yaw;
        targetPitch = yp.pitch;
        applyControlProfile(true);
      } else {
        const isNarrowInit = width < 700;
        camera.position.set(
          0,
          isNarrowInit ? 18.0 : 17.0,
          isNarrowInit ? 39.0 : 35.5,
        );
        controls.target.set(0, 3.6, 8.5);
        applyControlProfile(false);
        controls.update();
      }

      let activeCameraAnim: ReturnType<typeof animate> | null = null;
      const stopCameraFlight = () => {
        if (activeCameraAnim) {
          activeCameraAnim.pause();
          activeCameraAnim = null;
        }
      };

      controls.addEventListener('start', () => {
        stopCameraFlight();
        if (autoOrbitRef.current) {
          onUserOrbitStartRef.current?.();
        }
      });

      let lastReportedZoom = 1;
      const emitZoomLevel = () => {
        let normZoom: number;
        if (isStreetActive()) {
          normZoom = Math.max(0.75, Math.min(2.2, STREET_FOV / Math.max(24, camera.fov)));
        } else {
          const dist = camera.position.distanceTo(controls.target);
          normZoom = Math.max(0.55, Math.min(3.2, DEFAULT_CAM_DISTANCE / Math.max(1, dist)));
        }
        const rounded = Math.round(normZoom * 100) / 100;
        if (Math.abs(rounded - lastReportedZoom) >= 0.02) {
          lastReportedZoom = rounded;
          onZoomChangeRef.current?.(rounded);
        }
      };

      // 4. Shared Anime Cel Textures & Ink Outline Material
      const celGradientMap = createCelGradientMap();
      const animeInkMat = new THREE.MeshBasicMaterial({
        color: 0x150e26,
        side: THREE.BackSide,
      });
      const stoneTex = createStoneCourtyardTextures();
      const bambooTex = createBambooTextures();
      const silkCrimsonTex = createSilkLanternTexture('crimson');
      const silkAmberTex = createSilkLanternTexture('amber');
      const pennantTex = createPennantTexture();
      const moonTex = createMoonTexture();
      const warmGlowTex = createSoftGlowTexture();
      const sparkleTex = createAnimeSparkleTexture();
      const animeCloudTex = createAnimeCloudTexture();
      const maiPotTex = createCeramicPotTexture('mai');
      const daoPotTex = createCeramicPotTexture('dao');
      const maiClusterTex = createAnimeBlossomClusterTexture('mai');
      const daoClusterTex = createAnimeBlossomClusterTexture('dao');
      const maiPetalTex = createPetalTexture('mai');
      const daoPetalTex = createPetalTexture('dao');

      // 5. Makoto Shinkai Twilight Anime Lighting (cool starlight sky + warm golden practical bounce)
      const hemiLight = new THREE.HemisphereLight(0x9fb8ff, 0x6b3a54, 1.15);
      threeScene.add(hemiLight);

      const moonLight = new THREE.DirectionalLight(0xfff1d6, 1.25);
      moonLight.position.set(18, 28, -16);
      moonLight.castShadow = true;
      moonLight.shadow.mapSize.set(1024, 1024);
      moonLight.shadow.camera.near = 4;
      moonLight.shadow.camera.far = 64;
      const dShadow = 16;
      moonLight.shadow.camera.left = -dShadow;
      moonLight.shadow.camera.right = dShadow;
      moonLight.shadow.camera.top = dShadow;
      moonLight.shadow.camera.bottom = -dShadow;
      moonLight.shadow.bias = -0.0008;
      threeScene.add(moonLight);

      // Soft pink-violet anime rim light from the opposite horizon
      const twilightRimLight = new THREE.DirectionalLight(0xff8ec4, 0.55);
      twilightRimLight.position.set(-16, 10, 18);
      threeScene.add(twilightRimLight);

      // Warm ambient bounce from courtyard lanterns
      const courtyardWarmLight = new THREE.PointLight(0xffab4c, 4.8, 26, 1.45);
      courtyardWarmLight.position.set(0, 3.6, 0);
      threeScene.add(courtyardWarmLight);

      // Dynamic firework flash light
      const fireworkFlashLight = new THREE.PointLight(0xffe07a, 0, 52, 1.2);
      fireworkFlashLight.position.set(0, 16, 0);
      threeScene.add(fireworkFlashLight);

      // 6. 360° Makoto Shinkai Anime Twilight Sky Dome + Painted Clouds + 4-Point Stars + Giant Moon
      const skyMat = new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: {
          zenithColor: { value: new THREE.Color(0x0c143c) },
          midUpperColor: { value: new THREE.Color(0x2a2361) },
          midLowerColor: { value: new THREE.Color(0x73376e) },
          horizonColor: { value: new THREE.Color(0xf09370) },
        },
        vertexShader: `
          varying vec3 vWorldPos;
          void main() {
            vec4 wp = modelMatrix * vec4(position, 1.0);
            vWorldPos = wp.xyz;
            gl_Position = projectionMatrix * viewMatrix * wp;
          }
        `,
        fragmentShader: `
          uniform vec3 zenithColor;
          uniform vec3 midUpperColor;
          uniform vec3 midLowerColor;
          uniform vec3 horizonColor;
          varying vec3 vWorldPos;
          void main() {
            float h = normalize(vWorldPos).y;
            vec3 col = mix(horizonColor, midLowerColor, smoothstep(-0.02, 0.16, h));
            col = mix(col, midUpperColor, smoothstep(0.14, 0.42, h));
            col = mix(col, zenithColor, smoothstep(0.40, 0.88, h));
            gl_FragColor = vec4(col, 1.0);
          }
        `,
      });
      const skyDome = new THREE.Mesh(new THREE.SphereGeometry(225, 32, 24), skyMat);
      threeScene.add(skyDome);

      // 360° Ring of Luminous Painted Anime Cumulus Clouds (drifting slowly along twilight horizon)
      const cloudGroup = new THREE.Group();
      const cloudSprites: { sprite: THREE.Sprite; angle: number; dist: number; y: number; speed: number }[] = [];
      for (let i = 0; i < 18; i += 1) {
        const angle = (i / 18) * Math.PI * 2 + (i % 2) * 0.12;
        const dist = 135 + (i % 3) * 14;
        const y = 16 + (i % 4) * 5.6;
        const sp = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: animeCloudTex,
            color: i % 2 === 0 ? 0xffffff : 0xffe4f0,
            transparent: true,
            opacity: 0.86,
            depthWrite: false,
            fog: false,
          }),
        );
        const w = 52 + (i % 3) * 12;
        sp.scale.set(w, w * 0.5, 1);
        sp.position.set(Math.cos(angle) * dist, y, Math.sin(angle) * dist + 14);
        cloudGroup.add(sp);
        cloudSprites.push({ sprite: sp, angle, dist, y, speed: 0.004 + (i % 3) * 0.0015 });
      }
      threeScene.add(cloudGroup);

      // 520 3D twinkling 4-point anime stars distributed over upper hemisphere
      const starCount = 520;
      const starPos = new Float32Array(starCount * 3);
      for (let i = 0; i < starCount; i += 1) {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(0.16 + Math.random() * 0.84);
        const r = 168 + Math.random() * 20;
        starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
        starPos[i * 3 + 1] = r * Math.cos(phi);
        starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta) + 14;
      }
      const starGeo = new THREE.BufferGeometry();
      starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
      const starMat = new THREE.PointsMaterial({
        map: sparkleTex,
        color: 0xfff6d6,
        size: 2.5,
        transparent: true,
        opacity: 0.94,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        fog: false,
      });
      const starField = new THREE.Points(starGeo, starMat);
      threeScene.add(starField);

      // Giant Luminous Anime Full Moon positioned prominently in frame for both portrait & landscape views
      const moonGroup = new THREE.Group();
      moonGroup.position.set(12.5, 29.5, -82);
      const moonMesh = new THREE.Mesh(
        new THREE.SphereGeometry(6.2, 28, 28),
        new THREE.MeshBasicMaterial({ map: moonTex, fog: false }),
      );
      moonGroup.add(moonMesh);

      const moonHalo = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: warmGlowTex,
          color: 0xffe8b0,
          transparent: true,
          opacity: 0.68,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          fog: false,
        }),
      );
      moonHalo.scale.set(46, 46, 1);
      moonGroup.add(moonHalo);
      threeScene.add(moonGroup);

      // 360° Far Anime Silhouette Mountain Ridges (smooth sculpted multi-lobe Ghibli horizons!)
      const mountainGroup = new THREE.Group();
      const farMountainMat = new THREE.MeshBasicMaterial({
        color: 0x261f4d,
        fog: true,
      });
      const nearRidgeMat = new THREE.MeshBasicMaterial({
        color: 0x1b163b,
        fog: true,
      });
      const farDomeGeo = new THREE.SphereGeometry(1, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55);
      for (let i = 0; i < 32; i += 1) {
        const angle = (i / 32) * Math.PI * 2;
        const rx = 138 + (i % 3) * 14;
        const rz = 148 + ((i + 1) % 3) * 14;
        const mHeight = 24 + ((i * 7) % 20);
        const mRad = 28 + (i % 4) * 5;
        const ridge = new THREE.Mesh(
          farDomeGeo,
          i % 2 === 0 ? farMountainMat : nearRidgeMat,
        );
        ridge.scale.set(mRad * 1.2, mHeight, mRad * 0.88);
        ridge.position.set(Math.cos(angle) * rx, -2.5, Math.sin(angle) * rz + 16);
        ridge.rotation.y = angle;
        mountainGroup.add(ridge);
      }

      // Few tiny warm practical lights along the distant silhouette (html-anime-cel detail)
      const distantWinCount = 56;
      const distantWinPos = new Float32Array(distantWinCount * 3);
      for (let i = 0; i < distantWinCount; i += 1) {
        const a = (i / distantWinCount) * Math.PI * 2 + (i % 3) * 0.04;
        const rx = 74 + (i % 4) * 4;
        const rz = 84 + (i % 4) * 4;
        distantWinPos[i * 3] = Math.cos(a) * rx;
        distantWinPos[i * 3 + 1] = 0.8 + (i % 3) * 0.65;
        distantWinPos[i * 3 + 2] = Math.sin(a) * rz + 16;
      }
      const distantWinGeo = new THREE.BufferGeometry();
      distantWinGeo.setAttribute('position', new THREE.BufferAttribute(distantWinPos, 3));
      mountainGroup.add(
        new THREE.Points(
          distantWinGeo,
          new THREE.PointsMaterial({
            map: warmGlowTex,
            color: 0xffc466,
            size: 1.05,
            transparent: true,
            opacity: 0.72,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          }),
        ),
      );
      threeScene.add(mountainGroup);

      // Anime Shooting Stars Pool (Makoto Shinkai twilight meteor streaks)
      const shootingStars: ShootingStar3D[] = [];
      let nextShootingStarAt = performance.now() + 2600;
      const spawnShootingStar = () => {
        const a = Math.random() * Math.PI * 2;
        const r = 56;
        const startY = 24 + Math.random() * 18;
        const origin = new THREE.Vector3(Math.cos(a) * r, startY, Math.sin(a) * r);
        const tangent = new THREE.Vector3(-Math.sin(a), -0.35 - Math.random() * 0.25, Math.cos(a)).normalize();

        const posArr = new Float32Array(6);
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.BufferAttribute(posArr, 3));
        const line = new THREE.Line(
          geo,
          new THREE.LineBasicMaterial({
            color: 0xfff5d6,
            transparent: true,
            opacity: 0.95,
            fog: false,
          }),
        );
        threeScene.add(line);

        const head = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: sparkleTex,
            color: 0xffffff,
            transparent: true,
            opacity: 1,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            fog: false,
          }),
        );
        head.scale.set(2.2, 2.2, 1);
        head.position.copy(origin);
        threeScene.add(head);

        shootingStars.push({
          line,
          head,
          origin,
          dir: tangent,
          speed: 32 + Math.random() * 16,
          length: 7.5 + Math.random() * 4.5,
          age: 0,
          maxAge: 1.05 + Math.random() * 0.45,
        });
      };

      // =========================================================================
      // SCENE 1 GROUP: ANIME 360° RIVERSIDE ANCIENT TOWN + STREET VIEW + CÂY NÊU
      // =========================================================================
      const cayNeuWorld = new THREE.Group();
      threeScene.add(cayNeuWorld);

      // Build the expanded anime riverside village (12 locations, 2 bridges, market, garden, south bank)
      const village = buildAnimeTetVillage({
        parent: cayNeuWorld,
        celGradientMap,
        inkMat: animeInkMat,
        stoneMap: stoneTex.map,
        stoneBump: stoneTex.bumpMap,
        silkCrimsonTex,
        silkAmberTex,
        warmGlowTex,
        maiClusterTex,
        daoClusterTex,
        addOutline: addInkOutline,
        buildLantern: buildHoiAnLantern,
      });

      // Populate lively anime wildlife (swallows, cats, dogs, river ducks, koi fish & butterflies!)
      const wildlife = buildAnimeTetWildlife({
        parent: cayNeuWorld,
        celGradientMap,
        inkMat: animeInkMat,
        addOutline: addInkOutline,
      });

      // Ceremonial glowing anime gold compass rings inlaid around Cây Nêu at square center
      const inlayRingOuter = new THREE.Mesh(
        new THREE.RingGeometry(4.25, 4.4, 56),
        new THREE.MeshBasicMaterial({
          color: 0xffd778,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.48,
        }),
      );
      inlayRingOuter.rotation.x = -Math.PI / 2;
      inlayRingOuter.position.y = 0.016;
      cayNeuWorld.add(inlayRingOuter);

      const inlayRingInner = new THREE.Mesh(
        new THREE.RingGeometry(2.55, 2.63, 48),
        new THREE.MeshBasicMaterial({
          color: 0xffb86b,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.34,
        }),
      );
      inlayRingInner.rotation.x = -Math.PI / 2;
      inlayRingInner.position.y = 0.016;
      cayNeuWorld.add(inlayRingInner);

      const stoneTrimMat = new THREE.MeshToonMaterial({
        color: 0x776d8f,
        gradientMap: celGradientMap,
      });
      const lacquerWoodMat = new THREE.MeshToonMaterial({
        color: 0x8f222a,
        gradientMap: celGradientMap,
      });
      const darkRoofMat = new THREE.MeshToonMaterial({
        color: 0x332645,
        gradientMap: celGradientMap,
      });

      // 4 Open Corner Pagoda Lantern Columns framing the central Cây Nêu square cleanly
      const perimeterLanterns: { group: THREE.Group; phase: number }[] = [];
      const cornerCoords: [number, number][] = [
        [-7.6, -6.8],
        [7.6, -6.8],
        [-7.6, 6.6],
        [7.6, 6.6],
      ];
      cornerCoords.forEach(([cx, cz], i) => {
        const colGroup = new THREE.Group();
        colGroup.position.set(cx, 0, cz);
        colGroup.lookAt(0, 0, 0);

        const colBase = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.44, 0.62), stoneTrimMat);
        colBase.position.y = 0.22;
        addInkOutline(colBase, animeInkMat, 1.07, 1.07, 1.07);
        colGroup.add(colBase);

        const pillar = new THREE.Mesh(
          new THREE.CylinderGeometry(0.18, 0.22, 4.9, 12),
          lacquerWoodMat,
        );
        pillar.position.y = 2.55;
        pillar.castShadow = true;
        addInkOutline(pillar, animeInkMat, 1.12, 1.005, 1.12);
        colGroup.add(pillar);

        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 1.25), lacquerWoodMat);
        arm.position.set(0, 4.75, 0.55);
        addInkOutline(arm, animeInkMat, 1.16, 1.16, 1.03);
        colGroup.add(arm);

        const miniRoof = new THREE.Mesh(new THREE.ConeGeometry(0.84, 0.5, 4), darkRoofMat);
        miniRoof.position.set(0, 5.22, 0);
        miniRoof.rotation.y = Math.PI / 4;
        addInkOutline(miniRoof, animeInkMat, 1.06, 1.06, 1.06);
        colGroup.add(miniRoof);

        const lanternPivot = new THREE.Group();
        lanternPivot.position.set(0, 4.65, 1.05);
        const lanternObj = buildHoiAnLantern(
          i % 2 === 0 ? silkCrimsonTex : silkAmberTex,
          warmGlowTex,
          celGradientMap,
          animeInkMat,
          0.82,
        );
        lanternObj.position.y = -0.58;
        lanternPivot.add(lanternObj);
        colGroup.add(lanternPivot);
        perimeterLanterns.push({ group: lanternPivot, phase: i * 1.4 });

        cayNeuWorld.add(colGroup);
      });

      // MapillaryJS / Google Street View-Style 3D Ground Stepping Markers + Hover Disc
      const streetMarkersGroup = new THREE.Group();
      cayNeuWorld.add(streetMarkersGroup);

      interface StreetMarkerEntry {
        id: string;
        group: THREE.Group;
        ring: THREE.Mesh;
        pin: THREE.Mesh;
        hitMesh: THREE.Mesh;
        phase: number;
      }
      const streetMarkers: StreetMarkerEntry[] = [];
      let hoveredWaypointId: string | null = null;

      STREET_VIEWPOINTS.forEach((vp, idx) => {
        const g = new THREE.Group();
        g.position.set(...vp.markerPos);

        const outerRing = new THREE.Mesh(
          new THREE.RingGeometry(0.56, 0.72, 28),
          new THREE.MeshBasicMaterial({
            color: 0xffe082,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.85,
          }),
        );
        outerRing.rotation.x = -Math.PI / 2;
        g.add(outerRing);

        const innerDisc = new THREE.Mesh(
          new THREE.CircleGeometry(0.46, 24),
          new THREE.MeshBasicMaterial({
            color: 0x7ef2d4,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.28,
          }),
        );
        innerDisc.rotation.x = -Math.PI / 2;
        innerDisc.position.y = 0.01;
        g.add(innerDisc);

        const pin = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.18, 0),
          new THREE.MeshBasicMaterial({
            color: 0xfff0b3,
            transparent: true,
            opacity: 0.92,
          }),
        );
        pin.position.y = 0.65;
        addInkOutline(pin, animeInkMat, 1.18);
        g.add(pin);

        const hitMesh = new THREE.Mesh(
          new THREE.CylinderGeometry(0.95, 0.95, 1.35, 12),
          new THREE.MeshBasicMaterial({ visible: false }),
        );
        hitMesh.position.y = 0.55;
        hitMesh.userData = { waypointId: vp.id };
        g.add(hitMesh);

        streetMarkersGroup.add(g);
        streetMarkers.push({
          id: vp.id,
          group: g,
          ring: outerRing,
          pin,
          hitMesh,
          phase: idx * 0.95,
        });
      });

      const groundHoverRing = new THREE.Mesh(
        new THREE.RingGeometry(0.38, 0.54, 28),
        new THREE.MeshBasicMaterial({
          color: 0xffffff,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.68,
        }),
      );
      groundHoverRing.rotation.x = -Math.PI / 2;
      groundHoverRing.visible = false;
      cayNeuWorld.add(groundHoverRing);

      const syncStreetMarkersVisibility = () => {
        const inTown = sceneModeRef.current === 'cay-neu';
        const showStreet = isStreetActive();
        streetMarkersGroup.visible = inTown;
        if (!showStreet) {
          groundHoverRing.visible = false;
        }
        streetMarkers.forEach((m) => {
          m.group.visible = inTown && (!showStreet || m.id !== activeViewpointRef.current);
        });
      };
      syncStreetMarkersVisibility();

      // Stepped Octagonal Carved Stone Altar Base for Cây Nêu (no incense burner!)
      const baseStep1 = new THREE.Mesh(new THREE.CylinderGeometry(2.05, 2.3, 0.34, 8), stoneTrimMat);
      baseStep1.position.y = 0.17;
      baseStep1.receiveShadow = true;
      baseStep1.castShadow = true;
      addInkOutline(baseStep1, animeInkMat, 1.025, 1.05, 1.025);
      cayNeuWorld.add(baseStep1);

      const baseStep2 = new THREE.Mesh(new THREE.CylinderGeometry(1.32, 1.55, 0.34, 8), stoneTrimMat);
      baseStep2.position.y = 0.51;
      baseStep2.receiveShadow = true;
      baseStep2.castShadow = true;
      addInkOutline(baseStep2, animeInkMat, 1.03, 1.05, 1.03);
      cayNeuWorld.add(baseStep2);

      const bronzeCollar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.42, 0.58, 0.42, 16),
        new THREE.MeshToonMaterial({ color: 0xdba54b, gradientMap: celGradientMap }),
      );
      bronzeCollar.position.y = 0.84;
      addInkOutline(bronzeCollar, animeInkMat, 1.06, 1.04, 1.06);
      cayNeuWorld.add(bronzeCollar);

      // =========================================================================
      // SCULPTURAL ANIME HOA ĐÀO & HOA MAI TREES (Front Showcase + Rear Frame)
      // =========================================================================
      const animatedCanopies: { group: THREE.Group; phase: number }[] = [];

      // Front-Left: Grand Anime Hoa Đào (Pink Peach Blossom in Men Lam Blue-White Porcelain Pot)
      const frontDao = buildAnimeBlossomTree(
        'dao',
        celGradientMap,
        animeInkMat,
        daoPotTex,
        daoClusterTex,
        warmGlowTex,
        1,
      );
      frontDao.group.position.set(-3.95, 0, 3.15);
      frontDao.group.rotation.y = 0.45;
      frontDao.group.scale.setScalar(1.08);
      cayNeuWorld.add(frontDao.group);
      animatedCanopies.push({ group: frontDao.canopyGroup, phase: 0.2 });

      // Front-Right: Grand Anime Hoa Mai (Golden Apricot Blossom in Crimson-Gold Sơn Mài Pot)
      const frontMai = buildAnimeBlossomTree(
        'mai',
        celGradientMap,
        animeInkMat,
        maiPotTex,
        maiClusterTex,
        warmGlowTex,
        2,
      );
      frontMai.group.position.set(3.95, 0, 3.15);
      frontMai.group.rotation.y = -0.45;
      frontMai.group.scale.setScalar(1.08);
      cayNeuWorld.add(frontMai.group);
      animatedCanopies.push({ group: frontMai.canopyGroup, phase: 1.7 });

      // Rear-Left: Complementary Anime Hoa Mai framing 360° back view
      const rearMai = buildAnimeBlossomTree(
        'mai',
        celGradientMap,
        animeInkMat,
        maiPotTex,
        maiClusterTex,
        warmGlowTex,
        3,
      );
      rearMai.group.position.set(-5.25, 0, -3.5);
      rearMai.group.rotation.y = 2.35;
      rearMai.group.scale.setScalar(0.95);
      cayNeuWorld.add(rearMai.group);
      animatedCanopies.push({ group: rearMai.canopyGroup, phase: 3.1 });

      // Rear-Right: Complementary Anime Hoa Đào framing 360° back view
      const rearDao = buildAnimeBlossomTree(
        'dao',
        celGradientMap,
        animeInkMat,
        daoPotTex,
        daoClusterTex,
        warmGlowTex,
        4,
      );
      rearDao.group.position.set(5.25, 0, -3.5);
      rearDao.group.rotation.y = -2.35;
      rearDao.group.scale.setScalar(0.95);
      cayNeuWorld.add(rearDao.group);
      animatedCanopies.push({ group: rearDao.canopyGroup, phase: 4.4 });

      // =========================================================================
      // HERO 3D CÂY NÊU (Anime Cel-Shaded Curved Supple Bamboo + Wind Flex + Crown + Lantern)
      // =========================================================================
      const cayNeuPivot = new THREE.Group();
      cayNeuPivot.position.set(0, 0.65, 0);
      cayNeuWorld.add(cayNeuPivot);

      const POLE_HEIGHT = 10.7;
      const bambooMat = new THREE.MeshToonMaterial({
        map: bambooTex.map,
        bumpMap: bambooTex.bumpMap,
        bumpScale: 0.03,
        gradientMap: celGradientMap,
      });
      const nodeRingMat = new THREE.MeshToonMaterial({
        color: 0xf6db86,
        gradientMap: celGradientMap,
      });

      // Natural botanical bamboo curve + lively multi-harmonic spring wind gusts
      const getPolePoint = (u: number, t: number, out: THREE.Vector3): THREE.Vector3 => {
        const clamped = Math.max(0, Math.min(1, u));
        // Graceful permanent natural bamboo arch (stronger toward the slender top)
        const restArch = Math.pow(clamped, 2.05);
        // Supple cantilever beam flex in the spring breeze (base stays 100% locked at 0)
        const flex = Math.pow(clamped, 1.85);
        const windX = Math.sin(t * 1.15) * 0.56 + Math.sin(t * 2.3 + 0.7) * 0.17;
        const windZ = Math.cos(t * 0.86 + 0.4) * 0.36 + Math.sin(t * 1.85 + 1.3) * 0.11;
        const dx = restArch * 1.28 + flex * windX;
        const dz = restArch * 0.42 + flex * windZ;
        // Subtle arc-length vertical dip so the bamboo curves realistically
        const dy = clamped * POLE_HEIGHT - 0.04 * (dx * dx + dz * dz);
        return out.set(dx, dy, dz);
      };

      const poleSegs = 14;
      const segH = POLE_HEIGHT / poleSegs;
      const poleSegmentMeshes: THREE.Mesh[] = [];
      const poleNodeMeshes: THREE.Mesh[] = [];

      for (let i = 0; i < poleSegs; i += 1) {
        const rBot = 0.22 - (i / poleSegs) * 0.125;
        const rTop = 0.22 - ((i + 1) / poleSegs) * 0.125;
        const seg = new THREE.Mesh(
          new THREE.CylinderGeometry(rTop, rBot, segH * 1.03, 14),
          bambooMat,
        );
        seg.castShadow = true;
        seg.receiveShadow = true;
        addInkOutline(seg, animeInkMat, 1.12, 1.005, 1.12);
        cayNeuPivot.add(seg);
        poleSegmentMeshes.push(seg);

        // Bamboo node torus (đốt tre)
        const node = new THREE.Mesh(
          new THREE.TorusGeometry(rTop * 1.06, 0.024, 6, 14),
          nodeRingMat,
        );
        addInkOutline(node, animeInkMat, 1.08);
        cayNeuPivot.add(node);
        poleNodeMeshes.push(node);
      }

      // Golden anime aura wave ring (sweeps smoothly up the curved trunk on celebrations!)
      const blessingWaveRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.65, 0.055, 8, 28),
        new THREE.MeshBasicMaterial({
          color: 0xffe48a,
          transparent: true,
          opacity: 0,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }),
      );
      blessingWaveRing.rotation.x = Math.PI / 2;
      blessingWaveRing.position.y = 0.4;
      cayNeuPivot.add(blessingWaveRing);

      // 360° Lush 3D Anime Bamboo Crown Fronds (follows curved swaying bamboo top)
      const crownGroup = new THREE.Group();
      cayNeuPivot.add(crownGroup);

      const leafBladeMat = new THREE.MeshToonMaterial({
        color: 0x4bbf6d,
        emissive: 0x164226,
        emissiveIntensity: 0.32,
        gradientMap: celGradientMap,
        side: THREE.DoubleSide,
      });

      const bladeShape = new THREE.Shape();
      bladeShape.moveTo(0, 0);
      bladeShape.quadraticCurveTo(0.24, 0.56, 0, 1.44);
      bladeShape.quadraticCurveTo(-0.24, 0.56, 0, 0);
      const bladeGeo = new THREE.ShapeGeometry(bladeShape, 6);

      const crownLeaves: { mesh: THREE.Mesh; baseRotX: number; phase: number }[] = [];
      for (let i = 0; i < 26; i += 1) {
        const a = (i / 26) * Math.PI * 2;
        const tier = i % 3;
        const leaf = new THREE.Mesh(bladeGeo, leafBladeMat);
        leaf.position.set(Math.cos(a) * 0.14, -tier * 0.42, Math.sin(a) * 0.14);
        leaf.rotation.y = -a + Math.PI / 2;
        const baseRotX = 0.65 + tier * 0.28 + (i % 2) * 0.14;
        leaf.rotation.x = baseRotX;
        const sc = 0.85 + (i % 4) * 0.18;
        leaf.scale.set(sc * 0.85, sc, sc);
        crownGroup.add(leaf);
        crownLeaves.push({ mesh: leaf, baseRotX, phase: i * 0.85 });
      }

      // 3D Woven Bamboo Cross-Ring (Vòng Tre) + 6 Terracotta Khánh Wind Chimes + Pennant
      const ringRatio = 0.84;
      const ringRadius = 1.65;
      const ringGroup = new THREE.Group();
      cayNeuPivot.add(ringGroup);

      const bambooRing = new THREE.Mesh(
        new THREE.TorusGeometry(ringRadius, 0.048, 8, 36),
        nodeRingMat,
      );
      bambooRing.rotation.x = Math.PI / 2;
      addInkOutline(bambooRing, animeInkMat, 1.035, 1.035, 1.18);
      ringGroup.add(bambooRing);

      // 4 cross spokes supporting the bamboo ring
      for (let i = 0; i < 4; i += 1) {
        const spoke = new THREE.Mesh(
          new THREE.CylinderGeometry(0.02, 0.02, ringRadius * 2, 6),
          nodeRingMat,
        );
        spoke.rotation.z = Math.PI / 2;
        spoke.rotation.y = (i / 4) * Math.PI;
        ringGroup.add(spoke);
      }

      // 6 Hanging Terracotta Khánh Wind Chimes around the bamboo ring
      const clayMat = new THREE.MeshToonMaterial({
        color: 0xe0744a,
        gradientMap: celGradientMap,
      });
      const cordMat = new THREE.MeshBasicMaterial({ color: 0xf6cf78 });
      const chimesList: { pivot: THREE.Group; phase: number }[] = [];

      for (let i = 0; i < 6; i += 1) {
        const a = (i / 6) * Math.PI * 2;
        const chimePivot = new THREE.Group();
        chimePivot.position.set(Math.cos(a) * ringRadius, 0, Math.sin(a) * ringRadius);

        const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.52, 4), cordMat);
        cord.position.y = -0.26;
        chimePivot.add(cord);

        const bell = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 0.24, 6), clayMat);
        bell.position.y = -0.6;
        addInkOutline(bell, animeInkMat, 1.12, 1.06, 1.12);
        chimePivot.add(bell);

        const tassel = new THREE.Mesh(
          new THREE.ConeGeometry(0.036, 0.34, 6),
          new THREE.MeshToonMaterial({ color: 0xe33b32, gradientMap: celGradientMap }),
        );
        tassel.position.y = -0.88;
        chimePivot.add(tassel);

        ringGroup.add(chimePivot);
        chimesList.push({ pivot: chimePivot, phase: i * 1.1 });
      }

      // 3D Fluttering Ceremonial Crimson Silk Pennant attached beneath the curved bamboo ring
      const pennantGeo = new THREE.PlaneGeometry(0.74, 2.38, 4, 16);
      const pennantMat = new THREE.MeshToonMaterial({
        map: pennantTex,
        emissive: 0x450d12,
        emissiveIntensity: 0.38,
        gradientMap: celGradientMap,
        side: THREE.DoubleSide,
      });
      const pennantMesh = new THREE.Mesh(pennantGeo, pennantMat);
      pennantMesh.position.set(0.72, -1.22, 0.12);
      ringGroup.add(pennantMesh);
      const pennantBaseZ = new Float32Array(pennantGeo.attributes.position.count);
      for (let i = 0; i < pennantBaseZ.length; i += 1) {
        pennantBaseZ[i] = pennantGeo.attributes.position.getZ(i);
      }

      // 3D Pleated Hội An Silk Pinnacle Lantern hanging like a pendulum from the arched bamboo tip
      const pinnaclePivot = new THREE.Group();
      cayNeuPivot.add(pinnaclePivot);

      const pinnacleCord = new THREE.Mesh(
        new THREE.CylinderGeometry(0.014, 0.014, 0.42, 6),
        cordMat,
      );
      pinnacleCord.position.y = -0.21;
      pinnaclePivot.add(pinnacleCord);

      const pinnacleLantern = buildHoiAnLantern(
        silkCrimsonTex,
        warmGlowTex,
        celGradientMap,
        animeInkMat,
        1.14,
      );
      pinnacleLantern.position.y = -0.92;
      pinnaclePivot.add(pinnacleLantern);

      // 360° Dynamic Radiating Golden Silk Wishing Garlands (3 tiers × 6 radial arms)
      const GARLAND_TIERS = [
        { poleRatio: 0.76, radius: 3.7, dropY: 1.15 },
        { poleRatio: 0.58, radius: 4.85, dropY: 1.45 },
        { poleRatio: 0.4, radius: 4.2, dropY: 1.15 },
      ];
      const RADIAL_ARMS = 6;
      const GARLAND_SAMPLES = 14;

      interface GarlandEntry {
        poleRatio: number;
        angle: number;
        radius: number;
        dropY: number;
        phase: number;
        curve: THREE.QuadraticBezierCurve3;
        lineGeo: THREE.BufferGeometry;
        bulbs: THREE.Sprite[];
      }

      const garlandEntries: GarlandEntry[] = [];
      const garlandLineMat = new THREE.LineBasicMaterial({
        color: 0xffd77d,
        transparent: true,
        opacity: 0.62,
      });

      GARLAND_TIERS.forEach((tier, tIdx) => {
        for (let arm = 0; arm < RADIAL_ARMS; arm += 1) {
          const angle = (arm / RADIAL_ARMS) * Math.PI * 2 + tIdx * 0.32;
          const curve = new THREE.QuadraticBezierCurve3(
            new THREE.Vector3(),
            new THREE.Vector3(),
            new THREE.Vector3(),
          );
          const positions = new Float32Array((GARLAND_SAMPLES + 1) * 3);
          const lineGeo = new THREE.BufferGeometry();
          lineGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
          cayNeuPivot.add(new THREE.Line(lineGeo, garlandLineMat));

          const bulbs: THREE.Sprite[] = [];
          for (let k = 1; k <= 4; k += 1) {
            const bulb = new THREE.Sprite(
              new THREE.SpriteMaterial({
                map: sparkleTex,
                color: 0xffeb9e,
                transparent: true,
                opacity: 0.88,
                blending: THREE.AdditiveBlending,
                depthWrite: false,
              }),
            );
            bulb.scale.set(0.48, 0.48, 1);
            cayNeuPivot.add(bulb);
            bulbs.push(bulb);
          }

          garlandEntries.push({
            poleRatio: tier.poleRatio,
            angle,
            radius: tier.radius,
            dropY: tier.dropY,
            phase: arm * 1.15 + tIdx * 0.8,
            curve,
            lineGeo,
            bulbs,
          });
        }
      });

      // Reusable scratch vectors for zero-GC 60fps bamboo bending kinematics
      const UP_AXIS = new THREE.Vector3(0, 1, 0);
      const tmpP0 = new THREE.Vector3();
      const tmpP1 = new THREE.Vector3();
      const tmpDir = new THREE.Vector3();
      const tmpQuat = new THREE.Quaternion();
      const tmpMid = new THREE.Vector3();
      const tmpCurvePt = new THREE.Vector3();
      const tmpScaleVec = new THREE.Vector3();
      const torusFlatQuat = new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0));

      const updateBambooFlex = (t: number) => {
        // 1. Update every bamboo segment & node along the curved flexible culm
        for (let i = 0; i < poleSegs; i += 1) {
          const u0 = i / poleSegs;
          const u1 = (i + 1) / poleSegs;
          getPolePoint(u0, t, tmpP0);
          getPolePoint(u1, t, tmpP1);

          tmpMid.addVectors(tmpP0, tmpP1).multiplyScalar(0.5);
          tmpDir.subVectors(tmpP1, tmpP0).normalize();
          tmpQuat.setFromUnitVectors(UP_AXIS, tmpDir);

          const seg = poleSegmentMeshes[i];
          seg.position.copy(tmpMid);
          seg.quaternion.copy(tmpQuat);

          const node = poleNodeMeshes[i];
          node.position.copy(tmpP1);
          node.quaternion.copy(tmpQuat).multiply(torusFlatQuat);
        }

        // 2. Crown fronds follow curved upper tangent + breeze leaf rustling
        getPolePoint(0.93, t, tmpP0);
        getPolePoint(0.99, t, tmpP1);
        tmpDir.subVectors(tmpP1, tmpP0).normalize();
        crownGroup.position.copy(tmpP0);
        crownGroup.quaternion.setFromUnitVectors(UP_AXIS, tmpDir);
        crownLeaves.forEach((cl) => {
          cl.mesh.rotation.x = cl.baseRotX + Math.sin(t * 2.6 + cl.phase) * 0.095;
        });

        // 3. Woven bamboo ring + chimes + crimson pennant ride the arched pole smoothly
        getPolePoint(ringRatio, t, tmpP0);
        ringGroup.position.copy(tmpP0);
        ringGroup.rotation.z = Math.sin(t * 1.15 - 0.15) * 0.06;
        ringGroup.rotation.x = Math.cos(t * 0.86 + 0.25) * 0.04;

        // 4. Pleated silk pinnacle lantern hangs like a pendulum from the arched tip
        getPolePoint(1.0, t, tmpP1);
        pinnaclePivot.position.copy(tmpP1);
        pinnaclePivot.rotation.z = -Math.sin(t * 1.15 - 0.35) * 0.14;
        pinnaclePivot.rotation.x = Math.cos(t * 0.86 + 0.1) * 0.09;

        // 5. Update 360° golden silk garland cables & anime star bulbs dynamically
        const gustLift = Math.sin(t * 1.15) * 0.24;
        const gustSide = Math.cos(t * 0.86) * 0.18;

        for (let gIdx = 0; gIdx < garlandEntries.length; gIdx += 1) {
          const ge = garlandEntries[gIdx];
          getPolePoint(ge.poleRatio, t, ge.curve.v0);

          const localSway = Math.sin(t * 1.45 + ge.phase) * 0.16;
          ge.curve.v2.set(
            ge.curve.v0.x + Math.cos(ge.angle) * ge.radius + gustLift * 0.85,
            ge.curve.v0.y - ge.dropY + localSway,
            ge.curve.v0.z + Math.sin(ge.angle) * ge.radius + gustSide * 0.85,
          );
          ge.curve.v1.set(
            (ge.curve.v0.x + ge.curve.v2.x) * 0.5 + gustLift * 0.35,
            ge.curve.v0.y - ge.dropY * 0.94 + localSway * 0.7,
            (ge.curve.v0.z + ge.curve.v2.z) * 0.5 + gustSide * 0.35,
          );

          const attr = ge.lineGeo.attributes.position as THREE.BufferAttribute;
          for (let s = 0; s <= GARLAND_SAMPLES; s += 1) {
            ge.curve.getPoint(s / GARLAND_SAMPLES, tmpCurvePt);
            attr.setXYZ(s, tmpCurvePt.x, tmpCurvePt.y, tmpCurvePt.z);
          }
          attr.needsUpdate = true;

          for (let k = 0; k < ge.bulbs.length; k += 1) {
            ge.curve.getPoint((k + 1) / 5, tmpCurvePt);
            ge.bulbs[k].position.copy(tmpCurvePt);
          }
        }
      };

      // Initialize curved pole & garlands at t = 0 before building wish slips
      updateBambooFlex(0);

      // Dynamic Container for 3D Clickable Wish Slips
      const wishSlipsGroup = new THREE.Group();
      cayNeuPivot.add(wishSlipsGroup);

      // =========================================================================
      // SCENE 2 GROUP: LAZY-BUILT CHÙA CẦU & SÔNG HOÀI BRIDGE LANTERN SANCTUARY
      // (Only allocates textures & geometry on first visit to "Thả Đèn Trên Cầu"!)
      // =========================================================================
      const lanternWorld = new THREE.Group();
      lanternWorld.visible = false;
      threeScene.add(lanternWorld);

      let lanternBridge: ReturnType<typeof buildAnimeLanternBridgeScene> | null = null;
      const ensureLanternBridge = () => {
        if (!lanternBridge) {
          lanternBridge = buildAnimeLanternBridgeScene({
            celGradientMap,
            inkMat: animeInkMat,
            silkCrimsonTex,
            silkAmberTex,
            warmGlowTex,
            sparkleTex,
            maiClusterTex,
            daoClusterTex,
          });
          lanternWorld.add(lanternBridge.group);
        }
        return lanternBridge;
      };

      // Dynamic Container for Interactive 3D Clickable Sky Lanterns over the Bridge & River
      const wishLanternsGroup = new THREE.Group();
      lanternWorld.add(wishLanternsGroup);

      // =========================================================================
      // SHARED ANIME 3D ATMOSPHERE: PETALS, STAR FIREFLIES & ANIME 3D FIREWORKS
      // =========================================================================
      const buildPetalSwarm = (tex: THREE.Texture, count: number) => {
        const positions = new Float32Array(count * 3);
        const speeds = new Float32Array(count);
        for (let i = 0; i < count; i += 1) {
          positions[i * 3] = (Math.random() - 0.5) * 28;
          positions[i * 3 + 1] = Math.random() * 16;
          positions[i * 3 + 2] = (Math.random() - 0.5) * 28;
          speeds[i] = 0.38 + Math.random() * 0.52;
        }
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        const mat = new THREE.PointsMaterial({
          map: tex,
          size: 0.4,
          transparent: true,
          opacity: 0.9,
          depthWrite: false,
        });
        const pts = new THREE.Points(geo, mat);
        threeScene.add(pts);
        return { pts, speeds };
      };

      const maiSwarm = buildPetalSwarm(maiPetalTex, 68);
      const daoSwarm = buildPetalSwarm(daoPetalTex, 68);

      // 3D Anime Golden Sparkle Fireflies (đom đóm lấp lánh)
      const ffCount = 54;
      const ffPos = new Float32Array(ffCount * 3);
      const ffSeeds = new Float32Array(ffCount);
      for (let i = 0; i < ffCount; i += 1) {
        const a = Math.random() * Math.PI * 2;
        const r = 2 + Math.random() * 11;
        ffPos[i * 3] = Math.cos(a) * r;
        ffPos[i * 3 + 1] = 0.6 + Math.random() * 9.5;
        ffPos[i * 3 + 2] = Math.sin(a) * r;
        ffSeeds[i] = Math.random() * Math.PI * 2;
      }
      const ffGeo = new THREE.BufferGeometry();
      ffGeo.setAttribute('position', new THREE.BufferAttribute(ffPos, 3));
      const ffPoints = new THREE.Points(
        ffGeo,
        new THREE.PointsMaterial({
          map: sparkleTex,
          color: 0xffeb9c,
          size: 0.58,
          transparent: true,
          opacity: 0.92,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }),
      );
      threeScene.add(ffPoints);

      // Anime 3D Fireworks System (4-point star sparkles + expanding flat cel shockwave ring)
      const rockets: FireworkRocket3D[] = [];
      const bursts: FireworkBurst3D[] = [];

      const spawn3DFirework = (targetPos?: THREE.Vector3) => {
        const angle = Math.random() * Math.PI * 2;
        const dist = 8 + Math.random() * 12;
        const tx = targetPos ? targetPos.x : Math.cos(angle) * dist;
        const tz = targetPos ? targetPos.z : Math.sin(angle) * dist;
        const ty = targetPos ? Math.max(9, Math.min(20, targetPos.y)) : 12 + Math.random() * 7;

        const colorHex = FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)];
        const color = new THREE.Color(colorHex);
        const sprite = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: sparkleTex,
            color,
            transparent: true,
            opacity: 0.98,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          }),
        );
        sprite.position.set(tx, 1.5, tz);
        sprite.scale.set(0.85, 0.85, 1);
        threeScene.add(sprite);

        rockets.push({
          pos: sprite.position,
          vel: new THREE.Vector3(
            (Math.random() - 0.5) * 0.8,
            12.5 + Math.random() * 4.5,
            (Math.random() - 0.5) * 0.8,
          ),
          targetY: ty,
          color,
          mesh: sprite,
        });
      };

      const explode3DFirework = (origin: THREE.Vector3, color: THREE.Color) => {
        const isWillow = Math.random() > 0.5;
        const count = isWillow ? 96 : 84;
        const positions = new Float32Array(count * 3);
        const velocities = new Float32Array(count * 3);

        for (let i = 0; i < count; i += 1) {
          positions[i * 3] = origin.x;
          positions[i * 3 + 1] = origin.y;
          positions[i * 3 + 2] = origin.z;

          const u = Math.random();
          const v = Math.random();
          const theta = u * 2 * Math.PI;
          const phi = Math.acos(2 * v - 1);
          const speed = (isWillow ? 3.4 : 4.6) + Math.random() * 3.8;
          velocities[i * 3] = Math.sin(phi) * Math.cos(theta) * speed;
          velocities[i * 3 + 1] = Math.cos(phi) * speed;
          velocities[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * speed;
        }

        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        const mat = new THREE.PointsMaterial({
          map: sparkleTex,
          color,
          size: isWillow ? 0.82 : 0.96,
          transparent: true,
          opacity: 1,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });
        const points = new THREE.Points(geo, mat);
        threeScene.add(points);

        bursts.push({
          points,
          velocities,
          age: 0,
          maxAge: isWillow ? 2.1 : 1.65,
          gravity: isWillow ? 2.8 : 1.8,
          drag: isWillow ? 0.965 : 0.972,
        });

        // Crisp anime flat cel-ring shockwave flash animated via Anime.js!
        const ringGeo = new THREE.RingGeometry(0.42, 0.56, 32);
        const ringMat = new THREE.MeshBasicMaterial({
          color,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.92,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });
        const shockRing = new THREE.Mesh(ringGeo, ringMat);
        shockRing.position.copy(origin);
        shockRing.lookAt(camera.position);
        threeScene.add(shockRing);

        const shockState = { scale: 0.5, opacity: 0.92 };
        animate(shockState, {
          scale: 7.5,
          opacity: 0,
          duration: 540,
          ease: 'outQuart',
          onUpdate: () => {
            shockRing.scale.setScalar(shockState.scale);
            ringMat.opacity = shockState.opacity;
          },
          onComplete: () => {
            threeScene.remove(shockRing);
            ringGeo.dispose();
            ringMat.dispose();
          },
        });

        // Dynamic sky flash illuminating the anime 3D courtyard & trees
        fireworkFlashLight.color.copy(color);
        fireworkFlashLight.position.copy(origin);
        fireworkFlashLight.intensity = 18;
        soundscape.playFireworkBloom();
      };

      // Golden anime aura pulse sweeping up the curved Cây Nêu trunk on celebratory bursts
      const triggerTreeAuraWave = () => {
        if (!cayNeuWorld.visible) return;
        const waveMat = blessingWaveRing.material as THREE.MeshBasicMaterial;
        const wavePt = new THREE.Vector3();
        const waveNext = new THREE.Vector3();
        const waveDir = new THREE.Vector3();
        const waveQuat = new THREE.Quaternion();
        const waveObj = { u: 0.03, scale: 0.85, opacity: 0.92 };
        animate(waveObj, {
          u: 1.0,
          scale: 2.35,
          opacity: 0,
          duration: 1380,
          ease: 'outCubic',
          onUpdate: () => {
            const nowT = clock.elapsedTime;
            getPolePoint(waveObj.u, nowT, wavePt);
            getPolePoint(Math.min(1, waveObj.u + 0.03), nowT, waveNext);
            waveDir.subVectors(waveNext, wavePt);
            if (waveDir.lengthSq() > 1e-6) {
              waveDir.normalize();
              waveQuat.setFromUnitVectors(UP_AXIS, waveDir).multiply(torusFlatQuat);
              blessingWaveRing.quaternion.copy(waveQuat);
            }
            blessingWaveRing.position.copy(wavePt);
            blessingWaveRing.scale.setScalar(waveObj.scale);
            waveMat.opacity = waveObj.opacity;
          },
        });
      };

      // =========================================================================
      // DYNAMIC 3D WISH NODES (360° Slips on Cây Nêu OR 360° Sky Lanterns)
      // =========================================================================
      let wishNodes: WishNodeEntry[] = [];
      let hoveredWishId: string | null = null;

      const clearWishNodes = () => {
        wishNodes.forEach((entry) => {
          entry.pivot.parent?.remove(entry.pivot);
          entry.disposeList.forEach((item) => item.dispose());
        });
        wishNodes = [];
      };

      const rebuildWishes = () => {
        clearWishNodes();
        const list = wishesRef.current.slice(0, 60);
        const currentMode = sceneModeRef.current;

        if (currentMode === 'cay-neu') {
          list.forEach((wish, idx) => {
            const garlandIdx = idx % garlandEntries.length;
            const curve = garlandEntries[garlandIdx].curve;
            const slotOnCurve = Math.floor(idx / garlandEntries.length);
            const maxSlots = Math.max(2, Math.ceil(list.length / garlandEntries.length));
            const u = Math.min(0.92, 0.24 + ((slotOnCurve + 0.45) / maxSlots) * 0.68);
            const attachPt = curve.getPoint(u);
            const seed = hashString(wish.id);

            const pivot = new THREE.Group();
            pivot.position.copy(attachPt);

            const cordLen = 0.28 + seed * 0.26;
            const cardW = wish.pinned ? 0.78 : 0.66;
            const cardH = wish.pinned ? 1.16 : 0.98;

            const cordGeo = new THREE.CylinderGeometry(0.008, 0.008, cordLen, 4);
            const cord = new THREE.Mesh(cordGeo, cordMat);
            cord.position.y = -cordLen * 0.5;
            pivot.add(cord);

            const cardTex = createWishCardTexture(wish);
            const cardGeo = new THREE.BoxGeometry(cardW, cardH, 0.022);
            const edgeMat = new THREE.MeshToonMaterial({
              color: 0xf4c869,
              gradientMap: celGradientMap,
            });
            const faceMat = new THREE.MeshToonMaterial({
              map: cardTex,
              gradientMap: celGradientMap,
              emissive: new THREE.Color(0x3a1e24),
              emissiveIntensity: wish.pinned ? 0.46 : 0.24,
            });
            const cardMesh = new THREE.Mesh(cardGeo, [
              edgeMat,
              edgeMat,
              edgeMat,
              edgeMat,
              faceMat,
              faceMat,
            ]);
            cardMesh.position.y = -cordLen - cardH * 0.5;
            cardMesh.castShadow = true;
            cardMesh.userData = { wishId: wish.id };
            pivot.add(cardMesh);

            // Mini crimson tassel at bottom of wish card
            const tasselGeo = new THREE.ConeGeometry(0.034, 0.26, 6);
            const tasselMat = new THREE.MeshToonMaterial({
              color: 0xe33b32,
              gradientMap: celGradientMap,
            });
            const tassel = new THREE.Mesh(tasselGeo, tasselMat);
            tassel.position.y = -cordLen - cardH - 0.13;
            pivot.add(tassel);

            const radialYaw = Math.atan2(attachPt.x, attachPt.z);
            pivot.rotation.y = radialYaw;

            wishSlipsGroup.add(pivot);
            wishNodes.push({
              wish,
              pivot,
              hitMesh: cardMesh,
              basePos: attachPt.clone(),
              seed,
              baseRotY: radialYaw,
              isLantern: false,
              driftSpeed: 0,
              driftOffset: 0,
              baseScale: 1,
              garlandIdx,
              garlandU: u,
              disposeList: [cordGeo, cardGeo, cardTex, edgeMat, faceMat, tasselGeo, tasselMat],
            });
          });
        } else {
          // Scene 2: Interactive 3D Anime Sky Lanterns rising over Sông Hoài in front of Chùa Cầu
          list.forEach((wish, idx) => {
            const seed = hashString(wish.id);
            const seed2 = hashString(`${wish.id}_r`);
            // Distribute lanterns across the moonlit river channel (x ∈ [-15, 15], z ∈ [-12, 4.5])
            const spread = list.length > 1 ? idx / (list.length - 1) - 0.5 : 0;
            const bx = spread * 27 + (seed - 0.5) * 3.6;
            const bz = -11.5 + ((idx % 4) / 3) * 14.5 + (seed2 - 0.5) * 2.4;
            const startY = 2.4 + ((idx * 2.1 + seed * 12) % 15.0);

            const pivot = new THREE.Group();
            const basePos = new THREE.Vector3(bx, startY, bz);
            pivot.position.copy(basePos);

            const scale = wish.pinned ? 1.24 : 0.94 + seed * 0.24;
            const lTex = createSkyLanternTexture(wish);
            const bodyGeo = new THREE.CylinderGeometry(0.64, 0.4, 1.28, 16, 1, false);
            const bodyMat = new THREE.MeshToonMaterial({
              map: lTex,
              emissiveMap: lTex,
              emissive: new THREE.Color(0xffb44d),
              emissiveIntensity: 0.94,
              gradientMap: celGradientMap,
            });
            const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
            bodyMesh.userData = { wishId: wish.id };
            addInkOutline(bodyMesh, animeInkMat, 1.05, 1.03, 1.05);
            pivot.add(bodyMesh);

            const rimGeo = new THREE.TorusGeometry(0.4, 0.026, 6, 16);
            const rimMat = new THREE.MeshBasicMaterial({ color: 0xffe49e });
            const rimMesh = new THREE.Mesh(rimGeo, rimMat);
            rimMesh.rotation.x = Math.PI / 2;
            rimMesh.position.y = -0.62;
            pivot.add(rimMesh);

            const flameMat = new THREE.SpriteMaterial({
              map: sparkleTex,
              color: 0xfff5c4,
              transparent: true,
              opacity: 0.94,
              blending: THREE.AdditiveBlending,
              depthWrite: false,
            });
            const flame = new THREE.Sprite(flameMat);
            flame.scale.set(0.88, 0.88, 1);
            flame.position.y = -0.5;
            pivot.add(flame);

            const haloMat = new THREE.SpriteMaterial({
              map: warmGlowTex,
              color: 0xffc86b,
              transparent: true,
              opacity: 0.72,
              blending: THREE.AdditiveBlending,
              depthWrite: false,
            });
            const halo = new THREE.Sprite(haloMat);
            halo.scale.set(3.2, 3.2, 1);
            pivot.add(halo);

            pivot.scale.setScalar(scale);
            const rotY = (seed - 0.5) * 0.6;
            pivot.rotation.y = rotY;
            wishLanternsGroup.add(pivot);

            wishNodes.push({
              wish,
              pivot,
              hitMesh: bodyMesh,
              basePos,
              seed,
              baseRotY: rotY,
              isLantern: true,
              driftSpeed: 0.42 + seed * 0.35,
              driftOffset: seed2 * 16,
              baseScale: scale,
              disposeList: [bodyGeo, bodyMat, lTex, rimGeo, rimMat, flameMat, haloMat],
            });
          });
        }
        if (renderer.shadowMap.enabled) {
          renderer.shadowMap.needsUpdate = true;
        }
      };

      const syncSceneVisibility = () => {
        const isCayNeu = sceneModeRef.current === 'cay-neu';
        if (!isCayNeu) ensureLanternBridge();
        cayNeuWorld.visible = isCayNeu;
        lanternWorld.visible = !isCayNeu;
        syncStreetMarkersVisibility();
      };

      // =========================================================================
      // IMPERATIVE ACTIONS (Anime.js Street View Glides + Orbit Flights + Fireworks)
      // =========================================================================
      const flyCameraTo = (
        destPos: THREE.Vector3,
        destTarget: THREE.Vector3,
        duration = 780,
        destFov?: number,
        onDone?: () => void,
      ) => {
        stopCameraFlight();
        const state = {
          px: camera.position.x,
          py: camera.position.y,
          pz: camera.position.z,
          tx: controls.target.x,
          ty: controls.target.y,
          tz: controls.target.z,
          fov: camera.fov,
        };
        const targetFov = destFov ?? camera.fov;
        activeCameraAnim = animate(state, {
          px: destPos.x,
          py: destPos.y,
          pz: destPos.z,
          tx: destTarget.x,
          ty: destTarget.y,
          tz: destTarget.z,
          fov: targetFov,
          duration,
          ease: 'inOutCubic',
          onUpdate: () => {
            camera.position.set(state.px, state.py, state.pz);
            controls.target.set(state.tx, state.ty, state.tz);
            if (Math.abs(camera.fov - state.fov) > 0.05) {
              camera.fov = state.fov;
              camera.updateProjectionMatrix();
            }
            controls.update();
            emitZoomLevel();
          },
          onComplete: () => {
            activeCameraAnim = null;
            if (Math.abs(camera.fov - targetFov) > 0.01) {
              camera.fov = targetFov;
              camera.updateProjectionMatrix();
            }
            onDone?.();
          },
        });
      };

      const glideToStreetPoint = (
        destPos: THREE.Vector3,
        lookAtTarget?: THREE.Vector3,
        duration = 880,
      ) => {
        stopCameraFlight();
        applyControlProfile(true);
        const startYaw = streetYaw;
        const startPitch = streetPitch;
        let destYaw = startYaw;
        let destPitch = startPitch;
        if (lookAtTarget) {
          const yp = computeYawPitch(destPos, lookAtTarget);
          destYaw = startYaw + shortestAngleDelta(startYaw, yp.yaw);
          destPitch = yp.pitch;
        }
        const state = {
          px: camera.position.x,
          py: camera.position.y,
          pz: camera.position.z,
          yaw: startYaw,
          pitch: startPitch,
          fov: camera.fov,
        };
        activeCameraAnim = animate(state, {
          px: destPos.x,
          py: destPos.y,
          pz: destPos.z,
          yaw: destYaw,
          pitch: destPitch,
          fov: STREET_FOV,
          duration,
          ease: 'inOutCubic',
          onUpdate: () => {
            camera.position.set(state.px, state.py, state.pz);
            streetYaw = state.yaw;
            streetPitch = state.pitch;
            targetYaw = state.yaw;
            targetPitch = state.pitch;
            applyStreetLook();
            if (Math.abs(camera.fov - state.fov) > 0.05) {
              camera.fov = state.fov;
              camera.updateProjectionMatrix();
            }
            emitZoomLevel();
          },
          onComplete: () => {
            activeCameraAnim = null;
            camera.fov = STREET_FOV;
            camera.updateProjectionMatrix();
            applyStreetLook();
          },
        });
      };

      const goToViewpoint = (viewpointId: string, duration = 900) => {
        const vp = STREET_VIEWPOINTS.find((v) => v.id === viewpointId) || STREET_VIEWPOINTS[0];
        activeViewpointRef.current = vp.id;
        onViewpointChangeRef.current?.(vp.id);
        syncStreetMarkersVisibility();
        if (isStreetActive()) {
          glideToStreetPoint(new THREE.Vector3(...vp.pos), new THREE.Vector3(...vp.lookAt), duration);
        } else {
          // In Toàn Cảnh (Orbit) mode: freely fly the aerial camera to inspect that exact district!
          applyControlProfile(false);
          const target = new THREE.Vector3(vp.markerPos[0], 2.8, vp.markerPos[2]);
          const pos = new THREE.Vector3(vp.markerPos[0] + 6.5, 11.2, vp.markerPos[2] + 15.5);
          flyCameraTo(pos, target, duration, ORBIT_FOV);
        }
      };

      const getBridgeLanternCameraPose = () => {
        const narrow = width < 700;
        return {
          pos: new THREE.Vector3(0.4, narrow ? 5.8 : 5.1, narrow ? 18.8 : 16.6),
          target: new THREE.Vector3(0, 4.6, -4.8),
        };
      };

      const syncViewMode = () => {
        if (sceneModeRef.current === 'den-long') {
          syncStreetMarkersVisibility();
          applyControlProfile(false);
          controls.minDistance = 8;
          controls.maxDistance = 38;
          controls.maxPolarAngle = Math.PI * 0.49;
          const { pos, target } = getBridgeLanternCameraPose();
          flyCameraTo(pos, target, 760, ORBIT_FOV);
          return;
        }
        const street = isStreetActive();
        syncStreetMarkersVisibility();
        if (street) {
          const vp =
            STREET_VIEWPOINTS.find((v) => v.id === activeViewpointRef.current) ||
            STREET_VIEWPOINTS[0];
          // Sync starting Euler look smoothly from current camera orientation
          const fwd = new THREE.Vector3();
          camera.getWorldDirection(fwd);
          const curYp = computeYawPitch(camera.position, camera.position.clone().add(fwd));
          streetYaw = curYp.yaw;
          streetPitch = curYp.pitch;
          targetYaw = curYp.yaw;
          targetPitch = curYp.pitch;
          glideToStreetPoint(new THREE.Vector3(...vp.pos), new THREE.Vector3(...vp.lookAt), 860);
        } else {
          // Smoothly transition out to aerial panorama centered near where you currently stand
          const anchorX = Math.max(-24, Math.min(24, camera.position.x * 0.45));
          const anchorZ = Math.max(-18, Math.min(28, camera.position.z * 0.45));
          applyControlProfile(false);
          const narrow = width < 700;
          const target = new THREE.Vector3(anchorX, 3.8, anchorZ);
          const pos = new THREE.Vector3(
            anchorX,
            narrow ? 13.5 : 13.0,
            anchorZ + (narrow ? 28.0 : DEFAULT_CAM_DISTANCE),
          );
          flyCameraTo(pos, target, 820, ORBIT_FOV);
        }
      };

      actionsRef.current = {
        zoomBy: (factor: number) => {
          if (isStreetActive()) {
            stopCameraFlight();
            const nextFov = Math.max(28, Math.min(72, camera.fov * factor));
            const s = { fov: camera.fov };
            activeCameraAnim = animate(s, {
              fov: nextFov,
              duration: 240,
              ease: 'outCubic',
              onUpdate: () => {
                camera.fov = s.fov;
                camera.updateProjectionMatrix();
                emitZoomLevel();
              },
              onComplete: () => {
                activeCameraAnim = null;
              },
            });
            return;
          }
          const offset = camera.position.clone().sub(controls.target);
          const curDist = offset.length();
          const nextDist = Math.max(MIN_CAM_DISTANCE, Math.min(MAX_CAM_DISTANCE, curDist * factor));
          offset.setLength(nextDist);
          flyCameraTo(controls.target.clone().add(offset), controls.target.clone(), 340);
        },
        resetCamera: () => {
          if (sceneModeRef.current === 'den-long') {
            const { pos, target } = getBridgeLanternCameraPose();
            flyCameraTo(pos, target, 680, ORBIT_FOV);
            return;
          }
          if (isStreetActive()) {
            goToViewpoint(activeViewpointRef.current || STREET_VIEWPOINTS[0].id, 680);
            return;
          }
          const narrow = width < 700;
          const pos = new THREE.Vector3(
            0,
            narrow ? 13.0 : 12.6,
            narrow ? 29.0 : DEFAULT_CAM_DISTANCE,
          );
          const target = new THREE.Vector3(0, 4.2, 2.0);
          flyCameraTo(pos, target, 680, ORBIT_FOV);
        },
        launchBurst: (count = 3) => {
          triggerTreeAuraWave();
          for (let i = 0; i < count; i += 1) {
            window.setTimeout(() => spawn3DFirework(), i * 220);
          }
        },
        focusWish: (wishId: string) => {
          const entry = wishNodes.find((n) => n.wish.id === wishId);
          if (!entry) return;
          const worldCenter = new THREE.Vector3();
          entry.hitMesh.getWorldPosition(worldCenter);
          if (isStreetActive()) {
            const outward = new THREE.Vector3(worldCenter.x, 0, worldCenter.z);
            if (outward.lengthSq() < 0.01) outward.set(0, 0, 1);
            outward.normalize();
            const standPos = new THREE.Vector3(
              worldCenter.x + outward.x * 3.8,
              2.05,
              worldCenter.z + outward.z * 3.8,
            );
            glideToStreetPoint(standPos, worldCenter, 820);
            return;
          }
          const outward = new THREE.Vector3(worldCenter.x, 0, worldCenter.z);
          if (outward.lengthSq() < 0.01) outward.set(0, 0, 1);
          outward.normalize();
          const destPos = worldCenter
            .clone()
            .add(outward.multiplyScalar(5.0))
            .add(new THREE.Vector3(0, 0.35, 0));
          destPos.y = Math.max(2.0, destPos.y);
          flyCameraTo(destPos, worldCenter, 820);
        },
        goToViewpoint: (viewpointId: string) => goToViewpoint(viewpointId, 900),
        stepViewpoint: (delta: number) => {
          const curIdx = STREET_VIEWPOINTS.findIndex((v) => v.id === activeViewpointRef.current);
          const safeIdx = curIdx >= 0 ? curIdx : 0;
          const nextIdx = (safeIdx + delta + STREET_VIEWPOINTS.length) % STREET_VIEWPOINTS.length;
          goToViewpoint(STREET_VIEWPOINTS[nextIdx].id, 900);
        },
        syncViewMode,
        rebuildWishes,
        syncSceneVisibility,
        syncAutoOrbit: () => {
          controls.autoRotate = autoOrbitRef.current;
          controls.autoRotateSpeed = 0.58;
        },
        releaseRiverLantern: () => {
          village.spawnUserRiverLantern(isStreetActive() ? camera.position.x : controls.target.x);
          soundscape.playChime(0.18, 3);
        },
        releaseBridgeLantern: (kind, colorHex, label) => {
          ensureLanternBridge().spawnBridgeLantern(kind, colorHex, label);
          village.spawnUserRiverLantern(0);
          soundscape.playChime(0.2, kind === 'sky' ? 4 : 3);
        },
        feedKoi: () => {
          village.triggerKoiFeeding();
          wildlife.exciteKoi();
          soundscape.playChime(0.15, 2);
        },
      };

      syncSceneVisibility();
      rebuildWishes();

      // =========================================================================
      // RAYCASTING + BUG-FREE NATIVE STREET VIEW 360° HAND-DRAG + PINCH ZOOM
      // =========================================================================
      const raycaster = new THREE.Raycaster();
      const pointerNDC = new THREE.Vector2();
      let downX = 0;
      let downY = 0;
      let downTime = 0;
      let lastDragX = 0;
      let lastDragY = 0;
      let dragPointerId: number | null = null;
      const activePointers = new Map<number, { x: number; y: number }>();
      let lastPinchDist = 0;
      let lastHoverRaycastAt = 0;

      const updateNDC = (clientX: number, clientY: number) => {
        const rect = renderer.domElement.getBoundingClientRect();
        if (document.documentElement.classList.contains('force-landscape')) {
          pointerNDC.x = ((clientY - rect.top) / rect.height) * 2 - 1;
          pointerNDC.y = ((clientX - rect.left) / rect.width) * 2 - 1;
        } else {
          pointerNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
          pointerNDC.y = -((clientY - rect.top) / rect.height) * 2 + 1;
        }
      };

      const getWishTargets = (): THREE.Object3D[] => wishNodes.map((n) => n.hitMesh);
      const getVisibleMarkerTargets = (): THREE.Object3D[] =>
        sceneModeRef.current === 'cay-neu'
          ? streetMarkers.filter((m) => m.group.visible).map((m) => m.hitMesh)
          : [];

      const onWheel = (e: WheelEvent) => {
        if (!isStreetActive()) return;
        e.preventDefault();
        stopCameraFlight();
        camera.fov = Math.max(28, Math.min(72, camera.fov + e.deltaY * 0.032));
        camera.updateProjectionMatrix();
        emitZoomLevel();
      };

      const onPointerDown = (e: PointerEvent) => {
        activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (activePointers.size === 1) {
          downX = e.clientX;
          downY = e.clientY;
          lastDragX = e.clientX;
          lastDragY = e.clientY;
          dragPointerId = e.pointerId;
          downTime = performance.now();
          if (isStreetActive()) {
            renderer.domElement.style.cursor = 'grabbing';
          }
        } else if (activePointers.size === 2) {
          dragPointerId = null;
          const pts = Array.from(activePointers.values());
          lastPinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        }
      };

      const onPointerMove = (e: PointerEvent) => {
        if (activePointers.has(e.pointerId)) {
          activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

          // 1-finger / mouse native Euler YXZ 360° look-around in Street View (silky smooth!)
          if (activePointers.size === 1 && dragPointerId === e.pointerId && isStreetActive()) {
            const rawDx = e.clientX - lastDragX;
            const rawDy = e.clientY - lastDragY;
            const rotated = document.documentElement.classList.contains('force-landscape');
            const dx = rotated ? rawDy : rawDx;
            const dy = rotated ? -rawDx : rawDy;
            lastDragX = e.clientX;
            lastDragY = e.clientY;
            if (Math.abs(dx) > 0.2 || Math.abs(dy) > 0.2) {
              stopCameraFlight();
              if (autoOrbitRef.current) onUserOrbitStartRef.current?.();
              targetYaw += dx * 0.0052;
              targetPitch = Math.max(
                -Math.PI * 0.43,
                Math.min(Math.PI * 0.45, targetPitch + dy * 0.0046),
              );
            }
          }

          // 2-finger optical pinch-to-zoom in Street View mode!
          if (activePointers.size === 2 && isStreetActive()) {
            const pts = Array.from(activePointers.values());
            const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
            if (lastPinchDist > 10 && dist > 10) {
              const delta = lastPinchDist - dist;
              camera.fov = Math.max(28, Math.min(72, camera.fov + delta * 0.085));
              camera.updateProjectionMatrix();
              emitZoomLevel();
            }
            lastPinchDist = dist;
          }
          groundHoverRing.visible = false;
          return;
        }

        // Skip hover raycasting completely on touch pointers and throttle mouse hover to ~20Hz
        if (e.pointerType === 'touch') return;
        const nowHover = performance.now();
        if (nowHover - lastHoverRaycastAt < 48) return;
        lastHoverRaycastAt = nowHover;

        updateNDC(e.clientX, e.clientY);
        raycaster.setFromCamera(pointerNDC, camera);

        const wishHits = raycaster.intersectObjects(getWishTargets(), false);
        if (wishHits.length > 0) {
          const ud = wishHits[0].object.userData;
          hoveredWishId = ud.wishId ? String(ud.wishId) : null;
          hoveredWaypointId = null;
          groundHoverRing.visible = false;
          renderer.domElement.style.cursor = 'pointer';
          return;
        }
        hoveredWishId = null;

        if (sceneModeRef.current === 'cay-neu') {
          const markerHits = raycaster.intersectObjects(getVisibleMarkerTargets(), false);
          if (markerHits.length > 0) {
            hoveredWaypointId = String(markerHits[0].object.userData.waypointId || '');
            groundHoverRing.visible = false;
            renderer.domElement.style.cursor = 'pointer';
            return;
          }
          hoveredWaypointId = null;

          if (isStreetActive()) {
            const groundHits = raycaster.intersectObjects(village.walkableMeshes, false);
            if (groundHits.length > 0) {
              const pt = groundHits[0].point;
              const groundY = getWalkableGroundY(pt.x, pt.z);
              if (groundY !== null) {
                groundHoverRing.position.set(pt.x, Math.max(pt.y, groundY) + 0.04, pt.z);
                groundHoverRing.visible = true;
                renderer.domElement.style.cursor = 'pointer';
                return;
              }
            }
          }
        }

        hoveredWaypointId = null;
        groundHoverRing.visible = false;
        renderer.domElement.style.cursor = 'grab';
      };

      const onPointerUp = (e: PointerEvent) => {
        const wasSinglePointer = activePointers.size === 1;
        activePointers.delete(e.pointerId);
        if (dragPointerId === e.pointerId) dragPointerId = null;
        if (activePointers.size < 2) lastPinchDist = 0;
        if (isStreetActive()) renderer.domElement.style.cursor = 'grab';
        if (!wasSinglePointer) return;

        const distMoved = Math.hypot(e.clientX - downX, e.clientY - downY);
        const elapsed = performance.now() - downTime;
        if (distMoved > 7 || elapsed > 360) return;

        updateNDC(e.clientX, e.clientY);
        raycaster.setFromCamera(pointerNDC, camera);

        const wishHits = raycaster.intersectObjects(getWishTargets(), false);
        if (wishHits.length > 0) {
          const ud = wishHits[0].object.userData;
          if (ud.wishId) {
            const match = wishNodes.find((n) => n.wish.id === ud.wishId);
            if (match) {
              soundscape.playChime(0.14);
              onSelectWishRef.current(match.wish);
              return;
            }
          }
        }

        if (sceneModeRef.current === 'cay-neu') {
          const markerHits = raycaster.intersectObjects(getVisibleMarkerTargets(), false);
          if (markerHits.length > 0) {
            const wpId = String(markerHits[0].object.userData.waypointId || '');
            if (wpId) {
              soundscape.playChime(0.09);
              goToViewpoint(wpId, 900);
              return;
            }
          }

          if (isStreetActive()) {
            const groundHits = raycaster.intersectObjects(village.walkableMeshes, false);
            if (groundHits.length > 0) {
              const pt = groundHits[0].point;
              const groundY = getWalkableGroundY(pt.x, pt.z);
              if (groundY !== null) {
                const destPos = new THREE.Vector3(pt.x, Math.max(pt.y, groundY) + 2.15, pt.z);
                // Keep the player's current look angle so you can freely explore anywhere without snapping back to center!
                activeViewpointRef.current = '';
                syncStreetMarkersVisibility();
                glideToStreetPoint(destPos, undefined, 720);
                return;
              }
            }
          }
        }

        if (pointerNDC.y > -0.05) {
          const skyPoint = new THREE.Vector3();
          raycaster.ray.at(24, skyPoint);
          spawn3DFirework(skyPoint);
        }
      };

      const onPointerCancel = (e: PointerEvent) => {
        activePointers.delete(e.pointerId);
        if (dragPointerId === e.pointerId) dragPointerId = null;
        if (activePointers.size < 2) lastPinchDist = 0;
      };

      renderer.domElement.addEventListener('wheel', onWheel, { passive: false });
      renderer.domElement.addEventListener('pointerdown', onPointerDown);
      renderer.domElement.addEventListener('pointermove', onPointerMove);
      renderer.domElement.addEventListener('pointerup', onPointerUp);
      renderer.domElement.addEventListener('pointercancel', onPointerCancel);

      const handleResize = () => {
        width = container.clientWidth || window.innerWidth;
        height = container.clientHeight || window.innerHeight;
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, width < 768 ? 1.15 : 1.5));
        renderer.setSize(width, height);
      };
      window.addEventListener('resize', handleResize);

      // =========================================================================
      // 60FPS ANIMATION LOOP
      // =========================================================================
      const clock = new THREE.Clock();
      let lastAutoFirework = performance.now();
      let animId = 0;
      const walkFwd = new THREE.Vector3();
      const walkRight = new THREE.Vector3();
      const walkDelta = new THREE.Vector3();
      let lastNearbyVpId: string | null = activeViewpointRef.current || STREET_VIEWPOINTS[0].id;

      const animateLoop = () => {
        animId = window.requestAnimationFrame(animateLoop);
        if (document.hidden) {
          clock.getDelta();
          return;
        }
        const dt = Math.min(clock.getDelta(), 0.05);
        const t = clock.elapsedTime;

        const { forward, strafe } = moveInputRef.current;

        if (isStreetActive()) {
          // 1. Native smooth damped 360° Street View look-around (zero OrbitControls glitches!)
          if (autoOrbitRef.current && !activeCameraAnim) {
            targetYaw += 0.14 * dt;
          }
          if (!activeCameraAnim) {
            const lookLerp = Math.min(1, dt * 13);
            streetYaw += (targetYaw - streetYaw) * lookLerp;
            streetPitch += (targetPitch - streetPitch) * lookLerp;
            applyStreetLook();
          }

          // 2. Smooth analog joystick / WASD walking along exact camera yaw
          if (Math.abs(forward) > 0.01 || Math.abs(strafe) > 0.01) {
            stopCameraFlight();
            const fwdX = -Math.sin(streetYaw);
            const fwdZ = -Math.cos(streetYaw);
            const rightX = Math.cos(streetYaw);
            const rightZ = -Math.sin(streetYaw);

            const walkSpeed = 7.4 * dt;
            const moveX = (fwdX * forward + rightX * strafe) * walkSpeed;
            const moveZ = (fwdZ * forward + rightZ * strafe) * walkSpeed;

            const curX = camera.position.x;
            const curZ = camera.position.z;
            let nextX = curX + moveX;
            let nextZ = curZ + moveZ;
            let nextGroundY = getWalkableGroundY(nextX, nextZ);

            // Smooth wall/river edge sliding
            if (nextGroundY === null) {
              const tryX = getWalkableGroundY(nextX, curZ);
              const tryZ = getWalkableGroundY(curX, nextZ);
              if (tryX !== null) {
                nextZ = curZ;
                nextGroundY = tryX;
              } else if (tryZ !== null) {
                nextX = curX;
                nextGroundY = tryZ;
              }
            }

            if (nextGroundY !== null) {
              const targetEyeY = nextGroundY + 2.15;
              const nextY = THREE.MathUtils.lerp(camera.position.y, targetEyeY, Math.min(1, dt * 10));
              camera.position.set(nextX, nextY, nextZ);
              if (activeViewpointRef.current) {
                activeViewpointRef.current = '';
                syncStreetMarkersVisibility();
              }
            }
          }
        } else {
          // Aerial Orbit (Toàn Cảnh): analog joystick pans/flies freely across ANY village district!
          if (Math.abs(forward) > 0.01 || Math.abs(strafe) > 0.01) {
            stopCameraFlight();
            camera.getWorldDirection(walkFwd);
            walkFwd.y = 0;
            if (walkFwd.lengthSq() > 1e-5) walkFwd.normalize();
            else walkFwd.set(0, 0, -1);
            walkRight.crossVectors(walkFwd, UP_AXIS).normalize();

            const flySpeed = 19.0 * dt;
            walkDelta
              .set(0, 0, 0)
              .addScaledVector(walkFwd, forward * flySpeed)
              .addScaledVector(walkRight, strafe * flySpeed);

            const nextTx = Math.max(-46, Math.min(46, controls.target.x + walkDelta.x));
            const nextTz = Math.max(-38, Math.min(68, controls.target.z + walkDelta.z));
            const dx = nextTx - controls.target.x;
            const dz = nextTz - controls.target.z;
            controls.target.x = nextTx;
            controls.target.z = nextTz;
            camera.position.x += dx;
            camera.position.z += dz;
          }
          controls.update();
        }

        emitZoomLevel();

        // Strict yellow-circle zone trigger: ONLY activates when stepping onto a glowing yellow ground circle (<= 2.25m)!
        if (cayNeuWorld.visible) {
          let nextNearbyId: string | null = null;
          if (isStreetActive()) {
            if (activeViewpointRef.current) {
              nextNearbyId = activeViewpointRef.current;
            } else {
              const nearest = findNearestViewpoint(camera.position.x, camera.position.z, 2.25);
              nextNearbyId = nearest ? nearest.id : null;
            }
          }
          if (nextNearbyId !== lastNearbyVpId) {
            lastNearbyVpId = nextNearbyId;
            onNearbyViewpointChangeRef.current?.(nextNearbyId);
          }
        }

        // Drift backlit anime cumulus clouds gently around the twilight sky
        cloudSprites.forEach((c) => {
          c.angle += c.speed * dt;
          c.sprite.position.set(Math.cos(c.angle) * c.dist, c.y, Math.sin(c.angle) * c.dist);
        });

        // Subtle anime star twinkle
        starMat.opacity = 0.84 + Math.sin(t * 2.2) * 0.12;

        // Occasional Makoto Shinkai shooting star streaks
        const nowMs = performance.now();
        if (nowMs >= nextShootingStarAt) {
          nextShootingStarAt = nowMs + 4200 + Math.random() * 4800;
          spawnShootingStar();
        }
        for (let i = shootingStars.length - 1; i >= 0; i -= 1) {
          const st = shootingStars[i];
          st.age += dt;
          if (st.age >= st.maxAge) {
            threeScene.remove(st.line);
            threeScene.remove(st.head);
            st.line.geometry.dispose();
            (st.line.material as THREE.Material).dispose();
            st.head.material.dispose();
            shootingStars.splice(i, 1);
            continue;
          }
          const prog = st.age / st.maxAge;
          const headPos = st.origin.clone().addScaledVector(st.dir, st.speed * st.age);
          const tailLen = st.length * Math.sin(prog * Math.PI);
          const tailPos = headPos.clone().addScaledVector(st.dir, -tailLen);
          const attr = st.line.geometry.attributes.position as THREE.BufferAttribute;
          attr.setXYZ(0, tailPos.x, tailPos.y, tailPos.z);
          attr.setXYZ(1, headPos.x, headPos.y, headPos.z);
          attr.needsUpdate = true;
          st.head.position.copy(headPos);
          const alpha = Math.sin(prog * Math.PI);
          (st.line.material as THREE.LineBasicMaterial).opacity = alpha * 0.92;
          st.head.material.opacity = alpha;
        }

        // Supple curved bamboo wind flex + anime village river, boats, wildlife & beacons
        if (cayNeuWorld.visible) {
          updateBambooFlex(t);
          wildlife.update(t, dt);
          village.updateEffects(dt);

          // Animate moonlit river shimmer shader
          village.waterUniforms.uTime.value = t;

          // Gently bob wooden sampan boats on the river waves
          village.boats.forEach((b) => {
            b.group.position.y = b.baseY + Math.sin(t * 1.45 + b.phase) * 0.055;
            b.group.position.x = b.baseX + Math.sin(t * 0.32 + b.phase) * b.driftAmp;
            b.group.rotation.z = Math.sin(t * 1.2 + b.phase) * 0.032;
            b.group.rotation.x = Math.cos(t * 0.95 + b.phase) * 0.02;
          });

          // Drift glowing lotus flower lanterns (hoa đăng) peacefully downstream across the expanded valley
          village.riverLanterns.forEach((rl) => {
            rl.group.position.x += rl.speed * dt;
            if (rl.group.position.x > 56) rl.group.position.x = -56;
            rl.group.position.z = rl.baseZ + Math.sin(t * 0.8 + rl.phase) * 0.25;
            rl.group.position.y = -1.09 + Math.sin(t * 2.1 + rl.phase) * 0.025;
          });

          // Sway all house veranda, bridge & street festoon lanterns in the night breeze
          village.hangingLanterns.forEach((hl) => {
            hl.group.rotation.z = Math.sin(t * 1.4 + hl.phase) * 0.07;
            hl.group.rotation.x = Math.cos(t * 1.1 + hl.phase) * 0.045;
          });

          // Pulse & hover-highlight Mapillary / Street View ground stepping markers
          if (streetMarkersGroup.visible) {
            streetMarkers.forEach((m) => {
              if (!m.group.visible) return;
              const isHov = hoveredWaypointId === m.id;
              const pulse = (isHov ? 1.22 : 1.0) + Math.sin(t * 2.6 + m.phase) * 0.08;
              m.ring.scale.set(pulse, pulse, 1);
              m.pin.position.y = 0.65 + Math.sin(t * 2.8 + m.phase) * 0.14;
              m.pin.rotation.y = t * 1.5 + m.phase;
            });
          }

          courtyardWarmLight.intensity = 5.4 + Math.sin(t * 4.0 + 1) * 0.35;

          perimeterLanterns.forEach((pl) => {
            pl.group.rotation.z = Math.sin(t * 1.35 + pl.phase) * 0.075;
            pl.group.rotation.x = Math.cos(t * 1.1 + pl.phase) * 0.048;
          });

          // Gentle anime wind breath on Hoa Mai & Hoa Đào blossom canopies
          animatedCanopies.forEach((ac) => {
            ac.group.rotation.z = Math.sin(t * 1.25 + ac.phase) * 0.028;
            ac.group.rotation.x = Math.cos(t * 0.95 + ac.phase) * 0.018;
          });

          chimesList.forEach((ch) => {
            ch.pivot.rotation.z = Math.sin(t * 2.25 + ch.phase) * 0.13 + Math.sin(t * 1.15) * 0.04;
            ch.pivot.rotation.x = Math.cos(t * 1.7 + ch.phase) * 0.065;
          });

          // Live vertex-wave cloth flutter on Crimson Pennant
          const posAttr = pennantGeo.attributes.position;
          for (let i = 0; i < posAttr.count; i += 1) {
            const py = posAttr.getY(i);
            const distFromTop = Math.max(0, 1.19 - py);
            const wave =
              (Math.sin(t * 3.1 - distFromTop * 2.7) * 0.095 + Math.sin(t * 1.15) * 0.03) *
              distFromTop;
            posAttr.setZ(i, pennantBaseZ[i] + wave);
          }
          posAttr.needsUpdate = true;
        }

        // Animate Scene 2 Chùa Cầu Bridge, Shimmering Moonlit River, Boats, Hoa Đăng & Launched Lanterns
        if (lanternWorld.visible && lanternBridge) {
          lanternBridge.update(t, dt);
        }

        // Animate interactive 3D wish slips or 3D sky lanterns
        const breezeGust = Math.sin(t * 1.15) * 0.07 + Math.sin(t * 2.3 + 0.6) * 0.025;
        wishNodes.forEach((entry) => {
          const isHovered = hoveredWishId === entry.wish.id;
          const isHighlighted = highlightedRef.current === entry.wish.id;
          const targetScale = entry.baseScale * (isHovered || isHighlighted ? 1.16 : 1.0);
          tmpScaleVec.set(targetScale, targetScale, targetScale);
          entry.pivot.scale.lerp(tmpScaleVec, 0.14);

          if (!entry.isLantern) {
            if (entry.garlandIdx !== undefined && entry.garlandU !== undefined) {
              garlandEntries[entry.garlandIdx].curve.getPoint(entry.garlandU, entry.pivot.position);
            }
            const swayAmp = isHovered ? 0.025 : 0.105;
            entry.pivot.rotation.z =
              Math.sin(t * 1.75 + entry.seed * 12) * swayAmp + (isHovered ? 0 : breezeGust);
            entry.pivot.rotation.x =
              Math.cos(t * 1.3 + entry.seed * 9) * (isHovered ? 0.015 : 0.06);
          } else {
            const cycle = (t * entry.driftSpeed + entry.driftOffset) % 16.5;
            entry.pivot.position.y = 2.4 + cycle;
            entry.pivot.position.x = entry.basePos.x + Math.sin(t * 0.65 + entry.seed * 10) * 0.55;
            entry.pivot.position.z = entry.basePos.z + Math.cos(t * 0.55 + entry.seed * 8) * 0.45;
            entry.pivot.rotation.y = entry.baseRotY + t * 0.14;
            entry.pivot.rotation.z = Math.sin(t * 1.1 + entry.seed * 6) * 0.05;
          }
        });

        // Animate 3D drifting anime Hoa Mai & Hoa Đào petals
        const updatePetalSwarm = (
          swarm: { pts: THREE.Points; speeds: Float32Array },
          driftX: number,
        ) => {
          const attr = swarm.pts.geometry.attributes.position as THREE.BufferAttribute;
          for (let i = 0; i < swarm.speeds.length; i += 1) {
            let y = attr.getY(i) - swarm.speeds[i] * dt;
            let x = attr.getX(i) + (driftX + Math.sin(t * 0.9 + i) * 0.28) * dt;
            let z = attr.getZ(i) + Math.cos(t * 0.7 + i) * 0.2 * dt;
            if (y < 0.15) {
              y = 14 + Math.random() * 4;
              x = (Math.random() - 0.5) * 26;
              z = (Math.random() - 0.5) * 26;
            }
            attr.setXYZ(i, x, y, z);
          }
          attr.needsUpdate = true;
        };
        updatePetalSwarm(maiSwarm, 0.26);
        updatePetalSwarm(daoSwarm, -0.22);

        // Animate 3D anime fireflies
        const ffAttr = ffPoints.geometry.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < ffCount; i += 1) {
          const y = ffAttr.getY(i) + Math.sin(t * 1.3 + ffSeeds[i]) * 0.01;
          ffAttr.setY(i, Math.max(0.5, y));
        }
        ffAttr.needsUpdate = true;

        // Periodic ambient 3D fireworks
        const fwInterval =
          intensityRef.current === 'grand'
            ? 1450
            : intensityRef.current === 'festive'
              ? 3600
              : 7500;
        if (nowMs - lastAutoFirework > fwInterval) {
          lastAutoFirework = nowMs;
          spawn3DFirework();
        }

        // Update 3D firework rockets
        for (let i = rockets.length - 1; i >= 0; i -= 1) {
          const r = rockets[i];
          r.pos.addScaledVector(r.vel, dt);
          r.vel.y -= 5.2 * dt;
          if (r.pos.y >= r.targetY || r.vel.y <= 0.4) {
            explode3DFirework(r.pos.clone(), r.color);
            threeScene.remove(r.mesh);
            r.mesh.material.dispose();
            rockets.splice(i, 1);
          }
        }

        // Update 3D firework particle bursts
        for (let i = bursts.length - 1; i >= 0; i -= 1) {
          const b = bursts[i];
          b.age += dt;
          if (b.age >= b.maxAge) {
            threeScene.remove(b.points);
            b.points.geometry.dispose();
            (b.points.material as THREE.Material).dispose();
            bursts.splice(i, 1);
            continue;
          }
          const attr = b.points.geometry.attributes.position as THREE.BufferAttribute;
          const v = b.velocities;
          for (let j = 0; j < attr.count; j += 1) {
            const idx3 = j * 3;
            v[idx3] *= b.drag;
            v[idx3 + 1] = v[idx3 + 1] * b.drag - b.gravity * dt;
            v[idx3 + 2] *= b.drag;
            attr.setXYZ(
              j,
              attr.getX(j) + v[idx3] * dt,
              attr.getY(j) + v[idx3 + 1] * dt,
              attr.getZ(j) + v[idx3 + 2] * dt,
            );
          }
          attr.needsUpdate = true;
          (b.points.material as THREE.PointsMaterial).opacity = Math.max(
            0,
            1 - Math.pow(b.age / b.maxAge, 1.4),
          );
        }

        // Decay dynamic firework flash light
        if (fireworkFlashLight.intensity > 0.05) {
          fireworkFlashLight.intensity *= Math.pow(0.06, dt);
        } else {
          fireworkFlashLight.intensity = 0;
        }

        renderer.render(threeScene, camera);
      };

      animateLoop();

      return () => {
        window.cancelAnimationFrame(animId);
        stopCameraFlight();
        window.removeEventListener('resize', handleResize);
        renderer.domElement.removeEventListener('wheel', onWheel);
        renderer.domElement.removeEventListener('pointerdown', onPointerDown);
        renderer.domElement.removeEventListener('pointermove', onPointerMove);
        renderer.domElement.removeEventListener('pointerup', onPointerUp);
        renderer.domElement.removeEventListener('pointercancel', onPointerCancel);
        controls.dispose();
        clearWishNodes();
        actionsRef.current = null;

        // Clean GPU disposal so switching scenes or logging out frees mobile RAM cleanly
        threeScene.traverse((obj) => {
          if (obj instanceof THREE.Mesh || obj instanceof THREE.Points || obj instanceof THREE.Line) {
            obj.geometry?.dispose();
            const mat = obj.material;
            if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
            else mat?.dispose();
          } else if (obj instanceof THREE.Sprite) {
            obj.material?.dispose();
          }
        });
        [
          celGradientMap,
          stoneTex.map,
          stoneTex.bumpMap,
          bambooTex.map,
          bambooTex.bumpMap,
          silkCrimsonTex,
          silkAmberTex,
          pennantTex,
          moonTex,
          warmGlowTex,
          sparkleTex,
          animeCloudTex,
          maiPotTex,
          daoPotTex,
          maiClusterTex,
          daoClusterTex,
          maiPetalTex,
          daoPetalTex,
          ...village.disposeTextures,
          ...(lanternBridge ? lanternBridge.disposeTextures : []),
        ].forEach((tex) => tex.dispose());
        renderer.dispose();
        container.innerHTML = '';
      };
    }, []);

    return (
      <div
        ref={mountRef}
        className="stage-3d-container"
        aria-label={
          scene === 'cay-neu'
            ? 'Không gian 3D Anime Cây Nêu Ước Nguyện xoay 360 độ'
            : 'Không gian 3D Anime Đèn Lồng Khát Vọng xoay 360 độ'
        }
      />
    );
  },
);

CayNeu3DScene.displayName = 'CayNeu3DScene';
