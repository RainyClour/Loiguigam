import { useEffect, useImperativeHandle, useRef, forwardRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { animate } from 'animejs';
import { type FireworksIntensity, type SceneMode, type Wish } from '../types';
import { soundscape } from '../audio';
import {
  createBambooTextures,
  createMoonTexture,
  createPennantTexture,
  createPetalTexture,
  createSilkLanternTexture,
  createSkyLanternTexture,
  createSoftGlowTexture,
  createStoneCourtyardTextures,
  createWishCardTexture,
} from '../three/tetTextures';

export interface CayNeu3DSceneHandle {
  zoomIn: () => void;
  zoomOut: () => void;
  resetView: () => void;
  launchFireworkBurst: (count?: number) => void;
  focusWish: (wishId: string) => void;
  lightIncense: () => void;
}

interface CayNeu3DSceneProps {
  scene: Extract<SceneMode, 'cay-neu' | 'den-long'>;
  wishes: Wish[];
  fireworksIntensity: FireworksIntensity;
  highlightedWishId: string | null;
  autoOrbit: boolean;
  onSelectWish: (wish: Wish) => void;
  onIncenseLit?: () => void;
  onZoomChange?: (zoom: number) => void;
  onUserOrbitStart?: () => void;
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

interface SmokePuff {
  sprite: THREE.Sprite;
  age: number;
  maxAge: number;
  vx: number;
  vy: number;
  vz: number;
}

function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) / 4294967295;
}

const DEFAULT_CAM_DISTANCE = 15.2;
const MIN_CAM_DISTANCE = 4.6;
const MAX_CAM_DISTANCE = 25;

const FIREWORK_COLORS = [
  0xffd678,
  0xff7b66,
  0xffa3be,
  0x7ee8b7,
  0xffc14d,
  0xffe9a8,
];

/** Create a stylized 3D potted Vietnamese Tet blossom tree (Hoa Mai, Hoa Đào, or Quất) */
function buildTetPottedTree(
  kind: 'mai' | 'dao' | 'quat',
  blossomColor: number,
  potColor: number,
): THREE.Group {
  const group = new THREE.Group();

  // Ceramic/terracotta pot
  const potGeo = new THREE.CylinderGeometry(0.62, 0.42, 0.72, 16);
  const potMat = new THREE.MeshStandardMaterial({
    color: potColor,
    roughness: 0.65,
    metalness: 0.08,
  });
  const pot = new THREE.Mesh(potGeo, potMat);
  pot.position.y = 0.36;
  pot.castShadow = true;
  pot.receiveShadow = true;
  group.add(pot);

  // Decorative gold rim on pot
  const rimGeo = new THREE.TorusGeometry(0.62, 0.045, 8, 20);
  const rimMat = new THREE.MeshStandardMaterial({
    color: 0xd4a54f,
    roughness: 0.4,
    metalness: 0.45,
  });
  const rim = new THREE.Mesh(rimGeo, rimMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.72;
  group.add(rim);

  // Soil mound
  const soil = new THREE.Mesh(
    new THREE.CylinderGeometry(0.56, 0.56, 0.06, 14),
    new THREE.MeshStandardMaterial({ color: 0x261a14, roughness: 0.95 }),
  );
  soil.position.y = 0.7;
  group.add(soil);

  // Wood material
  const woodMat = new THREE.MeshStandardMaterial({
    color: 0x3b261b,
    roughness: 0.88,
  });

  if (kind === 'quat') {
    // Lush kumquat canopy + bright tangerine fruits
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 0.7, 8), woodMat);
    trunk.position.y = 1.0;
    group.add(trunk);

    const leafMat = new THREE.MeshStandardMaterial({
      color: 0x24592c,
      roughness: 0.72,
    });
    const fruitMat = new THREE.MeshStandardMaterial({
      color: 0xff8c1a,
      emissive: 0x5c2200,
      emissiveIntensity: 0.45,
      roughness: 0.35,
    });

    const tiers = [
      { y: 1.35, r: 0.68 },
      { y: 1.85, r: 0.52 },
      { y: 2.28, r: 0.32 },
    ];
    tiers.forEach((tier, tIdx) => {
      const cone = new THREE.Mesh(new THREE.DodecahedronGeometry(tier.r, 1), leafMat);
      cone.position.y = tier.y;
      cone.scale.y = 0.86;
      cone.castShadow = true;
      group.add(cone);

      const fruitCount = 10 - tIdx * 2;
      for (let i = 0; i < fruitCount; i += 1) {
        const a = (i / fruitCount) * Math.PI * 2 + tIdx * 0.6;
        const fruit = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 8), fruitMat);
        fruit.position.set(
          Math.cos(a) * tier.r * 0.92,
          tier.y + (Math.sin(i * 2.1) * 0.18),
          Math.sin(a) * tier.r * 0.92,
        );
        group.add(fruit);
      }
    });
  } else {
    // Gnarled artistic Mai / Đào branches + luminous blossom clusters
    const curveMain = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.7, 0),
      new THREE.Vector3(0.18, 1.35, 0.1),
      new THREE.Vector3(-0.1, 2.05, -0.08),
      new THREE.Vector3(0.14, 2.7, 0.12),
    ]);
    const mainTrunk = new THREE.Mesh(new THREE.TubeGeometry(curveMain, 14, 0.085, 7, false), woodMat);
    mainTrunk.castShadow = true;
    group.add(mainTrunk);

    const blossomMat = new THREE.MeshStandardMaterial({
      color: blossomColor,
      emissive: blossomColor,
      emissiveIntensity: 0.42,
      roughness: 0.5,
    });

    const branchOffsets = [
      [0.12, 1.55, 0.08, 0.85, 2.0, 0.45],
      [-0.04, 1.85, -0.05, -0.9, 2.35, 0.3],
      [0.05, 2.1, 0.02, 0.35, 2.7, -0.78],
      [-0.06, 2.35, 0.06, -0.45, 2.95, -0.52],
      [0.1, 2.55, 0.1, 0.65, 3.05, 0.18],
    ];

    branchOffsets.forEach(([x0, y0, z0, x1, y1, z1], idx) => {
      const bCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(x0, y0, z0),
        new THREE.Vector3((x0 + x1) * 0.5, (y0 + y1) * 0.5 + 0.18, (z0 + z1) * 0.5),
        new THREE.Vector3(x1, y1, z1),
      ]);
      const branch = new THREE.Mesh(new THREE.TubeGeometry(bCurve, 8, 0.04, 6, false), woodMat);
      group.add(branch);

      // Clusters of blossoms along each branch
      for (let k = 0; k < 7; k += 1) {
        const u = 0.38 + (k / 6) * 0.62;
        const pt = bCurve.getPoint(u);
        const cluster = new THREE.Mesh(
          new THREE.DodecahedronGeometry(0.14 + (k % 3) * 0.035, 0),
          blossomMat,
        );
        cluster.position.set(
          pt.x + Math.sin(k * 2.4 + idx) * 0.16,
          pt.y + Math.cos(k * 1.7 + idx) * 0.12,
          pt.z + Math.cos(k * 2.9 + idx) * 0.16,
        );
        group.add(cluster);
      }
    });
  }

  return group;
}

/** Build a traditional hanging Hội An silk lantern with golden caps & tassel */
function buildHoiAnLantern(
  silkTex: THREE.Texture,
  glowTex: THREE.Texture,
  scale = 1,
): THREE.Group {
  const g = new THREE.Group();

  const body = new THREE.Mesh(
    new THREE.SphereGeometry(0.48 * scale, 18, 14),
    new THREE.MeshStandardMaterial({
      map: silkTex,
      emissiveMap: silkTex,
      emissive: new THREE.Color(0xff9b38),
      emissiveIntensity: 0.92,
      roughness: 0.45,
    }),
  );
  body.scale.set(1, 1.15, 1);
  g.add(body);

  const capMat = new THREE.MeshStandardMaterial({
    color: 0x2a140f,
    roughness: 0.5,
    metalness: 0.25,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xeec169,
    roughness: 0.35,
    metalness: 0.65,
  });

  const topCap = new THREE.Mesh(new THREE.CylinderGeometry(0.2 * scale, 0.24 * scale, 0.12 * scale, 12), capMat);
  topCap.position.y = 0.54 * scale;
  g.add(topCap);

  const botCap = new THREE.Mesh(new THREE.CylinderGeometry(0.24 * scale, 0.18 * scale, 0.12 * scale, 12), capMat);
  botCap.position.y = -0.54 * scale;
  g.add(botCap);

  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.22 * scale, 0.025 * scale, 6, 16), goldMat);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = -0.6 * scale;
  g.add(ring);

  // Flowing crimson silk tassel
  const tassel = new THREE.Mesh(
    new THREE.ConeGeometry(0.08 * scale, 0.52 * scale, 8),
    new THREE.MeshStandardMaterial({ color: 0xc92a22, roughness: 0.7 }),
  );
  tassel.position.y = -0.88 * scale;
  g.add(tassel);

  // Soft additive warm halo sprite
  const halo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTex,
      color: 0xffba5c,
      transparent: true,
      opacity: 0.68,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  halo.scale.set(2.8 * scale, 2.8 * scale, 1);
  g.add(halo);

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
      onSelectWish,
      onIncenseLit,
      onZoomChange,
      onUserOrbitStart,
    },
    ref,
  ) => {
    const mountRef = useRef<HTMLDivElement | null>(null);

    const sceneModeRef = useRef(scene);
    const wishesRef = useRef(wishes);
    const intensityRef = useRef(fireworksIntensity);
    const highlightedRef = useRef(highlightedWishId);
    const autoOrbitRef = useRef(autoOrbit);
    const onSelectWishRef = useRef(onSelectWish);
    const onIncenseLitRef = useRef(onIncenseLit);
    const onZoomChangeRef = useRef(onZoomChange);
    const onUserOrbitStartRef = useRef(onUserOrbitStart);

    sceneModeRef.current = scene;
    wishesRef.current = wishes;
    intensityRef.current = fireworksIntensity;
    highlightedRef.current = highlightedWishId;
    autoOrbitRef.current = autoOrbit;
    onSelectWishRef.current = onSelectWish;
    onIncenseLitRef.current = onIncenseLit;
    onZoomChangeRef.current = onZoomChange;
    onUserOrbitStartRef.current = onUserOrbitStart;

    // Refs to imperative Three.js callbacks wired once mounted
    const actionsRef = useRef<{
      zoomBy: (factor: number) => void;
      resetCamera: () => void;
      launchBurst: (count: number) => void;
      focusWish: (wishId: string) => void;
      lightIncense: () => void;
      rebuildWishes: () => void;
      syncSceneVisibility: () => void;
      syncAutoOrbit: () => void;
    } | null>(null);

    useImperativeHandle(ref, () => ({
      zoomIn: () => actionsRef.current?.zoomBy(0.8),
      zoomOut: () => actionsRef.current?.zoomBy(1.24),
      resetView: () => actionsRef.current?.resetCamera(),
      launchFireworkBurst: (count = 3) => actionsRef.current?.launchBurst(count),
      focusWish: (wishId: string) => actionsRef.current?.focusWish(wishId),
      lightIncense: () => actionsRef.current?.lightIncense(),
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
      const container = mountRef.current;
      if (!container) return;

      let width = container.clientWidth || window.innerWidth;
      let height = container.clientHeight || window.innerHeight;

      // 1. Renderer setup (ACES Filmic cinematic lighting, crisp DPR cap for 60fps mobile)
      const renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: 'high-performance',
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, width < 768 ? 1.65 : 2));
      renderer.setSize(width, height);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.18;
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.domElement.className = 'stage-canvas stage-canvas-3d';
      renderer.domElement.id = 'cay-neu-stage-canvas';
      container.innerHTML = '';
      container.appendChild(renderer.domElement);

      // 2. Scene, Fog & Camera
      const threeScene = new THREE.Scene();
      threeScene.background = new THREE.Color(0x080d1a);
      threeScene.fog = new THREE.FogExp2(0x0a0f1f, 0.0155);

      const camera = new THREE.PerspectiveCamera(46, width / height, 0.1, 180);
      const isNarrowInit = width < 700;
      const defaultPos = new THREE.Vector3(0, isNarrowInit ? 6.4 : 6.0, isNarrowInit ? 17.6 : DEFAULT_CAM_DISTANCE);
      const defaultTarget = new THREE.Vector3(0, 5.2, 0);
      camera.position.copy(defaultPos);

      // 3. OrbitControls: Full 360° orbit + 2-finger pinch-to-zoom + smooth damping
      const controls = new OrbitControls(camera, renderer.domElement);
      controls.target.copy(defaultTarget);
      controls.enableDamping = true;
      controls.dampingFactor = 0.065;
      controls.enablePan = true;
      controls.screenSpacePanning = false;
      controls.minDistance = MIN_CAM_DISTANCE;
      controls.maxDistance = MAX_CAM_DISTANCE;
      controls.minPolarAngle = 0.2;
      controls.maxPolarAngle = Math.PI * 0.485; // Never clip underground
      controls.rotateSpeed = 0.72;
      controls.zoomSpeed = 0.95;
      controls.autoRotate = autoOrbitRef.current;
      controls.autoRotateSpeed = 0.65;
      controls.update();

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
        const dist = camera.position.distanceTo(controls.target);
        const normZoom = Math.max(0.6, Math.min(3.2, DEFAULT_CAM_DISTANCE / Math.max(1, dist)));
        const rounded = Math.round(normZoom * 100) / 100;
        if (Math.abs(rounded - lastReportedZoom) >= 0.02) {
          lastReportedZoom = rounded;
          onZoomChangeRef.current?.(rounded);
        }
      };

      // 4. Shared Procedural PBR Textures
      const stoneTex = createStoneCourtyardTextures();
      const bambooTex = createBambooTextures();
      const silkCrimsonTex = createSilkLanternTexture('crimson');
      const silkAmberTex = createSilkLanternTexture('amber');
      const pennantTex = createPennantTexture();
      const moonTex = createMoonTexture();
      const warmGlowTex = createSoftGlowTexture();
      const smokeTex = createSoftGlowTexture(
        'rgba(235, 224, 212, 0.42)',
        'rgba(210, 198, 190, 0.16)',
        'rgba(210, 198, 190, 0)',
      );
      const maiPetalTex = createPetalTexture('mai');
      const daoPetalTex = createPetalTexture('dao');

      // 5. Cinematic Night Lighting
      const hemiLight = new THREE.HemisphereLight(0x5272ab, 0x3b2319, 0.92);
      threeScene.add(hemiLight);

      const moonLight = new THREE.DirectionalLight(0xd9e4ff, 1.05);
      moonLight.position.set(16, 26, -18);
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

      // Warm ambient bounce from courtyard center
      const courtyardWarmLight = new THREE.PointLight(0xff9c42, 4.2, 24, 1.5);
      courtyardWarmLight.position.set(0, 3.2, 0);
      threeScene.add(courtyardWarmLight);

      // Dynamic firework flash light
      const fireworkFlashLight = new THREE.PointLight(0xffd275, 0, 48, 1.2);
      fireworkFlashLight.position.set(0, 16, 0);
      threeScene.add(fireworkFlashLight);

      // 6. 360° Nocturnal Sky Dome + Stars + Full Moon + Misty Mountain Ring
      const skyMat = new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: {
          topColor: { value: new THREE.Color(0x060b18) },
          midColor: { value: new THREE.Color(0x111d38) },
          horizonColor: { value: new THREE.Color(0x281721) },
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
          uniform vec3 topColor;
          uniform vec3 midColor;
          uniform vec3 horizonColor;
          varying vec3 vWorldPos;
          void main() {
            float h = normalize(vWorldPos).y;
            vec3 col = mix(horizonColor, midColor, smoothstep(-0.04, 0.28, h));
            col = mix(col, topColor, smoothstep(0.26, 0.85, h));
            gl_FragColor = vec4(col, 1.0);
          }
        `,
      });
      const skyDome = new THREE.Mesh(new THREE.SphereGeometry(85, 32, 24), skyMat);
      threeScene.add(skyDome);

      // 520 3D twinkling night stars distributed over upper hemisphere
      const starCount = 520;
      const starPos = new Float32Array(starCount * 3);
      for (let i = 0; i < starCount; i += 1) {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(0.12 + Math.random() * 0.88);
        const r = 68 + Math.random() * 8;
        starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
        starPos[i * 3 + 1] = r * Math.cos(phi);
        starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
      }
      const starGeo = new THREE.BufferGeometry();
      starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
      const starMat = new THREE.PointsMaterial({
        map: warmGlowTex,
        color: 0xfff0cc,
        size: 1.05,
        transparent: true,
        opacity: 0.88,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const starField = new THREE.Points(starGeo, starMat);
      threeScene.add(starField);

      // Luminous Full Moon with soft volumetric halo
      const moonGroup = new THREE.Group();
      moonGroup.position.set(24, 30, -34);
      const moonMesh = new THREE.Mesh(
        new THREE.SphereGeometry(3.4, 24, 24),
        new THREE.MeshBasicMaterial({ map: moonTex }),
      );
      moonGroup.add(moonMesh);
      const moonHalo = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: warmGlowTex,
          color: 0xffe4aa,
          transparent: true,
          opacity: 0.48,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }),
      );
      moonHalo.scale.set(22, 22, 1);
      moonGroup.add(moonHalo);
      threeScene.add(moonGroup);

      // 360° Distant Misty Mountain Ridge Ring
      const mountainGroup = new THREE.Group();
      const mountainMat = new THREE.MeshBasicMaterial({
        color: 0x111726,
        fog: true,
      });
      for (let i = 0; i < 24; i += 1) {
        const angle = (i / 24) * Math.PI * 2;
        const dist = 46 + (i % 3) * 5;
        const mHeight = 7 + ((i * 7) % 10);
        const mRad = 9 + (i % 4) * 2.5;
        const cone = new THREE.Mesh(new THREE.ConeGeometry(mRad, mHeight, 7), mountainMat);
        cone.position.set(Math.cos(angle) * dist, mHeight * 0.42 - 1.2, Math.sin(angle) * dist);
        cone.rotation.y = angle;
        mountainGroup.add(cone);
      }
      threeScene.add(mountainGroup);

      // =========================================================================
      // SCENE 1 GROUP: 360° VIETNAMESE TET COURTYARD + CÂY NÊU
      // =========================================================================
      const cayNeuWorld = new THREE.Group();
      threeScene.add(cayNeuWorld);

      // Stone-paved circular Vietnamese courtyard
      const groundMat = new THREE.MeshStandardMaterial({
        map: stoneTex.map,
        bumpMap: stoneTex.bumpMap,
        bumpScale: 0.08,
        roughness: 0.82,
        metalness: 0.05,
      });
      const ground = new THREE.Mesh(new THREE.CylinderGeometry(28, 28, 0.4, 48), groundMat);
      ground.position.y = -0.2;
      ground.receiveShadow = true;
      cayNeuWorld.add(ground);

      // Ceremonial gold-inlaid courtyard compass circle around Cây Nêu
      const inlayRing = new THREE.Mesh(
        new THREE.RingGeometry(4.2, 4.34, 48),
        new THREE.MeshBasicMaterial({
          color: 0xd9ae5f,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.35,
        }),
      );
      inlayRing.rotation.x = -Math.PI / 2;
      inlayRing.position.y = 0.015;
      cayNeuWorld.add(inlayRing);

      // Surrounding Octagonal Carved Stone Balustrade + 4 Pagoda Corner Lantern Pillars
      const stoneTrimMat = new THREE.MeshStandardMaterial({
        color: 0x625a52,
        roughness: 0.85,
        metalness: 0.05,
      });
      const lacquerWoodMat = new THREE.MeshStandardMaterial({
        color: 0x5c1814,
        roughness: 0.48,
        metalness: 0.14,
      });
      const darkRoofMat = new THREE.MeshStandardMaterial({
        color: 0x261a19,
        roughness: 0.72,
      });

      const courtyardRadius = 11.2;
      const sideCount = 8;
      const perimeterLanterns: { group: THREE.Group; phase: number }[] = [];

      for (let i = 0; i < sideCount; i += 1) {
        const a0 = (i / sideCount) * Math.PI * 2 + Math.PI / 8;
        const a1 = ((i + 1) / sideCount) * Math.PI * 2 + Math.PI / 8;
        const x0 = Math.cos(a0) * courtyardRadius;
        const z0 = Math.sin(a0) * courtyardRadius;
        const x1 = Math.cos(a1) * courtyardRadius;
        const z1 = Math.sin(a1) * courtyardRadius;

        // Carved stone pillar at each vertex
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.35, 0.55), stoneTrimMat);
        post.position.set(x0, 0.675, z0);
        post.castShadow = true;
        post.receiveShadow = true;
        cayNeuWorld.add(post);

        const cap = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), stoneTrimMat);
        cap.position.set(x0, 1.48, z0);
        cayNeuWorld.add(cap);

        // Leave front & back entrance steps open (sides 1 and 5); build stone balustrade on others
        if (i !== 1 && i !== 5) {
          const midX = (x0 + x1) * 0.5;
          const midZ = (z0 + z1) * 0.5;
          const segLen = Math.hypot(x1 - x0, z1 - z0);
          const segAngle = Math.atan2(x1 - x0, z1 - z0);

          const wall = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.92, segLen - 0.5), stoneTrimMat);
          wall.position.set(midX, 0.46, midZ);
          wall.rotation.y = segAngle;
          wall.receiveShadow = true;
          cayNeuWorld.add(wall);

          const rail = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.14, segLen - 0.4), stoneTrimMat);
          rail.position.set(midX, 0.98, midZ);
          rail.rotation.y = segAngle;
          cayNeuWorld.add(rail);
        }

        // 4 Tall Lacquered Wooden Courtyard Lantern Columns at alternating corners
        if (i % 2 === 0) {
          const colGroup = new THREE.Group();
          colGroup.position.set(x0 * 0.94, 0, z0 * 0.94);
          colGroup.lookAt(0, 0, 0);

          const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 4.9, 12), lacquerWoodMat);
          pillar.position.y = 2.45;
          pillar.castShadow = true;
          colGroup.add(pillar);

          // Small curved roof eave bracket projecting inward
          const arm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 1.25), lacquerWoodMat);
          arm.position.set(0, 4.65, 0.55);
          colGroup.add(arm);

          const miniRoof = new THREE.Mesh(new THREE.ConeGeometry(0.75, 0.45, 4), darkRoofMat);
          miniRoof.position.set(0, 5.1, 0);
          miniRoof.rotation.y = Math.PI / 4;
          colGroup.add(miniRoof);

          const lanternPivot = new THREE.Group();
          lanternPivot.position.set(0, 4.55, 1.05);
          const lanternObj = buildHoiAnLantern(
            i % 4 === 0 ? silkCrimsonTex : silkAmberTex,
            warmGlowTex,
            0.78,
          );
          lanternObj.position.y = -0.58;
          lanternPivot.add(lanternObj);
          colGroup.add(lanternPivot);
          perimeterLanterns.push({ group: lanternPivot, phase: i * 1.4 });

          const cornerLight = new THREE.PointLight(0xff9b42, 3.2, 13, 1.6);
          cornerLight.position.set(0, 4.0, 1.05);
          colGroup.add(cornerLight);

          cayNeuWorld.add(colGroup);
        }
      }

      // Stepped Octagonal Carved Stone Altar Base for Cây Nêu (planted solidly at y = 0)
      const baseStep1 = new THREE.Mesh(new THREE.CylinderGeometry(2.05, 2.3, 0.34, 8), stoneTrimMat);
      baseStep1.position.y = 0.17;
      baseStep1.receiveShadow = true;
      baseStep1.castShadow = true;
      cayNeuWorld.add(baseStep1);

      const baseStep2 = new THREE.Mesh(new THREE.CylinderGeometry(1.32, 1.55, 0.34, 8), stoneTrimMat);
      baseStep2.position.y = 0.51;
      baseStep2.receiveShadow = true;
      baseStep2.castShadow = true;
      cayNeuWorld.add(baseStep2);

      const bronzeCollar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.42, 0.58, 0.42, 16),
        new THREE.MeshStandardMaterial({ color: 0x8f6930, roughness: 0.38, metalness: 0.62 }),
      );
      bronzeCollar.position.y = 0.84;
      cayNeuWorld.add(bronzeCollar);

      // 4 Traditional Potted Tet Trees flanking the Cây Nêu courtyard
      const maiTree = buildTetPottedTree('mai', 0xffd23f, 0x8c3f26);
      maiTree.position.set(3.8, 0, -2.4);
      cayNeuWorld.add(maiTree);

      const daoTree = buildTetPottedTree('dao', 0xff94b4, 0x2f5e56);
      daoTree.position.set(-3.8, 0, -2.4);
      cayNeuWorld.add(daoTree);

      const quatLeft = buildTetPottedTree('quat', 0xff8c1a, 0x7c341f);
      quatLeft.position.set(-3.5, 0, 3.1);
      quatLeft.scale.setScalar(0.86);
      cayNeuWorld.add(quatLeft);

      const quatRight = buildTetPottedTree('quat', 0xff8c1a, 0x7c341f);
      quatRight.position.set(3.5, 0, 3.1);
      quatRight.scale.setScalar(0.86);
      cayNeuWorld.add(quatRight);

      // Interactive 3D Bronze Incense Burner (Lư Hương Đồng Cầu An) at front of pedestal
      const incenseGroup = new THREE.Group();
      incenseGroup.position.set(0, 0, 2.85);
      cayNeuWorld.add(incenseGroup);

      const bronzeMat = new THREE.MeshStandardMaterial({
        color: 0x7a572a,
        roughness: 0.38,
        metalness: 0.72,
      });
      const burnerPedestal = new THREE.Mesh(
        new THREE.CylinderGeometry(0.55, 0.66, 0.42, 8),
        stoneTrimMat,
      );
      burnerPedestal.position.y = 0.21;
      burnerPedestal.receiveShadow = true;
      incenseGroup.add(burnerPedestal);

      const burnerBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.32, 0.5, 16), bronzeMat);
      burnerBowl.position.y = 0.72;
      burnerBowl.castShadow = true;
      incenseGroup.add(burnerBowl);

      const burnerRim = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.045, 8, 20), bronzeMat);
      burnerRim.rotation.x = Math.PI / 2;
      burnerRim.position.y = 0.96;
      incenseGroup.add(burnerRim);

      // Ash bed
      const ashBed = new THREE.Mesh(
        new THREE.CircleGeometry(0.42, 16),
        new THREE.MeshStandardMaterial({ color: 0x423a34, roughness: 0.95 }),
      );
      ashBed.rotation.x = -Math.PI / 2;
      ashBed.position.y = 0.94;
      incenseGroup.add(ashBed);

      // Clickable invisible hitbox for lighting incense by tapping the burner
      const incenseHitMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.75, 0.75, 1.4, 10),
        new THREE.MeshBasicMaterial({ visible: false }),
      );
      incenseHitMesh.position.y = 0.85;
      incenseHitMesh.userData = { isIncenseBurner: true };
      incenseGroup.add(incenseHitMesh);

      const incenseSticksGroup = new THREE.Group();
      incenseSticksGroup.position.y = 0.94;
      incenseGroup.add(incenseSticksGroup);

      const incenseEmbers: THREE.Mesh[] = [];
      const addIncenseStick = (angleOffset = 0, radialOffset = 0.08) => {
        if (incenseEmbers.length >= 15) return;
        const stickGroup = new THREE.Group();
        const stick = new THREE.Mesh(
          new THREE.CylinderGeometry(0.011, 0.013, 0.62, 6),
          new THREE.MeshStandardMaterial({ color: 0x8f4328, roughness: 0.85 }),
        );
        stick.position.y = 0.31;
        stickGroup.add(stick);

        const ember = new THREE.Mesh(
          new THREE.SphereGeometry(0.022, 6, 6),
          new THREE.MeshBasicMaterial({ color: 0xff6b2b }),
        );
        ember.position.y = 0.62;
        stickGroup.add(ember);
        incenseEmbers.push(ember);

        stickGroup.position.set(
          Math.cos(angleOffset) * radialOffset,
          0,
          Math.sin(angleOffset) * radialOffset,
        );
        stickGroup.rotation.z = (Math.random() - 0.5) * 0.14;
        stickGroup.rotation.x = (Math.random() - 0.5) * 0.14;
        incenseSticksGroup.add(stickGroup);
      };

      // Pre-place 3 serene starter incense sticks
      addIncenseStick(0, 0.03);
      addIncenseStick(2.1, 0.09);
      addIncenseStick(4.2, 0.09);

      // Gentle incense smoke puff pool
      const smokePuffs: SmokePuff[] = [];
      const spawnSmokePuff = (intense = false) => {
        const mat = new THREE.SpriteMaterial({
          map: smokeTex,
          transparent: true,
          opacity: intense ? 0.52 : 0.28,
          depthWrite: false,
        });
        const sp = new THREE.Sprite(mat);
        sp.position.set(
          (Math.random() - 0.5) * 0.16,
          1.56,
          2.85 + (Math.random() - 0.5) * 0.16,
        );
        const s = intense ? 0.38 : 0.26;
        sp.scale.set(s, s, 1);
        cayNeuWorld.add(sp);
        smokePuffs.push({
          sprite: sp,
          age: 0,
          maxAge: 2.6 + Math.random() * 1.4,
          vx: (Math.random() - 0.5) * 0.14,
          vy: 0.55 + Math.random() * 0.32,
          vz: (Math.random() - 0.5) * 0.14,
        });
      };

      // =========================================================================
      // HERO 3D CÂY NÊU (Curved Supple Bamboo Culm + Wind Flex + Crown + Ring + Lantern)
      // =========================================================================
      const cayNeuPivot = new THREE.Group();
      cayNeuPivot.position.set(0, 0.65, 0);
      cayNeuWorld.add(cayNeuPivot);

      const POLE_HEIGHT = 10.7;
      const bambooMat = new THREE.MeshStandardMaterial({
        map: bambooTex.map,
        bumpMap: bambooTex.bumpMap,
        bumpScale: 0.04,
        roughness: 0.42,
        metalness: 0.06,
      });
      const nodeRingMat = new THREE.MeshStandardMaterial({
        color: 0xd9ba72,
        roughness: 0.5,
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
        cayNeuPivot.add(seg);
        poleSegmentMeshes.push(seg);

        // Bamboo node torus (đốt tre)
        const node = new THREE.Mesh(
          new THREE.TorusGeometry(rTop * 1.05, 0.022, 6, 14),
          nodeRingMat,
        );
        cayNeuPivot.add(node);
        poleNodeMeshes.push(node);
      }

      // Blessing golden aura wave ring (glides smoothly up the curved trunk on incense ritual)
      const blessingWaveRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.65, 0.055, 8, 28),
        new THREE.MeshBasicMaterial({
          color: 0xffe08a,
          transparent: true,
          opacity: 0,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }),
      );
      blessingWaveRing.rotation.x = Math.PI / 2;
      blessingWaveRing.position.y = 0.4;
      cayNeuPivot.add(blessingWaveRing);

      // 360° Lush 3D Bamboo Crown Fronds (follows curved swaying bamboo top)
      const crownGroup = new THREE.Group();
      cayNeuPivot.add(crownGroup);

      const leafBladeMat = new THREE.MeshStandardMaterial({
        color: 0x3b7a45,
        emissive: 0x102814,
        emissiveIntensity: 0.35,
        roughness: 0.55,
        side: THREE.DoubleSide,
      });

      const bladeShape = new THREE.Shape();
      bladeShape.moveTo(0, 0);
      bladeShape.quadraticCurveTo(0.22, 0.55, 0, 1.38);
      bladeShape.quadraticCurveTo(-0.22, 0.55, 0, 0);
      const bladeGeo = new THREE.ShapeGeometry(bladeShape, 6);

      const crownLeaves: { mesh: THREE.Mesh; baseRotX: number; phase: number }[] = [];
      for (let i = 0; i < 24; i += 1) {
        const a = (i / 24) * Math.PI * 2;
        const tier = i % 3;
        const leaf = new THREE.Mesh(bladeGeo, leafBladeMat);
        leaf.position.set(Math.cos(a) * 0.14, -tier * 0.42, Math.sin(a) * 0.14);
        leaf.rotation.y = -a + Math.PI / 2;
        const baseRotX = 0.65 + tier * 0.28 + (i % 2) * 0.14;
        leaf.rotation.x = baseRotX;
        const sc = 0.8 + (i % 4) * 0.18;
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
        new THREE.TorusGeometry(ringRadius, 0.045, 8, 36),
        nodeRingMat,
      );
      bambooRing.rotation.x = Math.PI / 2;
      ringGroup.add(bambooRing);

      // 4 cross spokes supporting the bamboo ring
      for (let i = 0; i < 4; i += 1) {
        const spoke = new THREE.Mesh(
          new THREE.CylinderGeometry(0.018, 0.018, ringRadius * 2, 6),
          nodeRingMat,
        );
        spoke.rotation.z = Math.PI / 2;
        spoke.rotation.y = (i / 4) * Math.PI;
        ringGroup.add(spoke);
      }

      // 6 Hanging Terracotta Khánh Wind Chimes around the bamboo ring
      const clayMat = new THREE.MeshStandardMaterial({
        color: 0xc9653c,
        roughness: 0.72,
      });
      const cordMat = new THREE.MeshBasicMaterial({ color: 0xe8be6e });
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
        chimePivot.add(bell);

        const tassel = new THREE.Mesh(
          new THREE.ConeGeometry(0.035, 0.34, 6),
          new THREE.MeshStandardMaterial({ color: 0xd4362a, roughness: 0.7 }),
        );
        tassel.position.y = -0.88;
        chimePivot.add(tassel);

        ringGroup.add(chimePivot);
        chimesList.push({ pivot: chimePivot, phase: i * 1.1 });
      }

      // 3D Fluttering Ceremonial Crimson Silk Pennant attached beneath the curved bamboo ring
      const pennantGeo = new THREE.PlaneGeometry(0.72, 2.35, 4, 16);
      const pennantMat = new THREE.MeshStandardMaterial({
        map: pennantTex,
        emissive: 0x3b0b08,
        emissiveIntensity: 0.35,
        roughness: 0.6,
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
        new THREE.CylinderGeometry(0.012, 0.012, 0.42, 6),
        cordMat,
      );
      pinnacleCord.position.y = -0.21;
      pinnaclePivot.add(pinnacleCord);

      const pinnacleLantern = buildHoiAnLantern(silkCrimsonTex, warmGlowTex, 1.12);
      pinnacleLantern.position.y = -0.92;
      pinnaclePivot.add(pinnacleLantern);

      const pinnacleLight = new THREE.PointLight(0xffaa44, 7.5, 22, 1.35);
      pinnacleLight.position.set(0, -0.92, 0);
      pinnaclePivot.add(pinnacleLight);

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
        color: 0xeec474,
        transparent: true,
        opacity: 0.52,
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
                map: warmGlowTex,
                color: 0xffe49e,
                transparent: true,
                opacity: 0.78,
                blending: THREE.AdditiveBlending,
                depthWrite: false,
              }),
            );
            bulb.scale.set(0.42, 0.42, 1);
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
          cl.mesh.rotation.x = cl.baseRotX + Math.sin(t * 2.6 + cl.phase) * 0.09;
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

        // 5. Update 360° golden silk garland cables & fairy light bulbs dynamically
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
      // SCENE 2 GROUP: 360° MOONLIT HỘI AN RIVER + FLOATING 3D SKY LANTERNS
      // =========================================================================
      const lanternWorld = new THREE.Group();
      lanternWorld.visible = false;
      threeScene.add(lanternWorld);

      // Shimmering dark reflective river water
      const waterMat = new THREE.MeshStandardMaterial({
        color: 0x0b1224,
        roughness: 0.22,
        metalness: 0.72,
      });
      const waterPlane = new THREE.Mesh(new THREE.CircleGeometry(58, 48), waterMat);
      waterPlane.rotation.x = -Math.PI / 2;
      waterPlane.position.y = 0;
      lanternWorld.add(waterPlane);

      // Warm riverside village horizon lantern glow dots in 360°
      const townLightCount = 90;
      const townPositions = new Float32Array(townLightCount * 3);
      for (let i = 0; i < townLightCount; i += 1) {
        const a = (i / townLightCount) * Math.PI * 2 + Math.random() * 0.05;
        const r = 34 + Math.random() * 6;
        townPositions[i * 3] = Math.cos(a) * r;
        townPositions[i * 3 + 1] = 0.6 + Math.random() * 1.6;
        townPositions[i * 3 + 2] = Math.sin(a) * r;
      }
      const townGeo = new THREE.BufferGeometry();
      townGeo.setAttribute('position', new THREE.BufferAttribute(townPositions, 3));
      const townLights = new THREE.Points(
        townGeo,
        new THREE.PointsMaterial({
          map: warmGlowTex,
          color: 0xffb854,
          size: 1.5,
          transparent: true,
          opacity: 0.75,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }),
      );
      lanternWorld.add(townLights);

      // Distant ambient background sky lanterns ascending in 360°
      const ambientSkyLanterns: { sprite: THREE.Sprite; speed: number; phase: number; radius: number; angle: number }[] = [];
      for (let i = 0; i < 42; i += 1) {
        const sp = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: warmGlowTex,
            color: i % 2 === 0 ? 0xffc66b : 0xff8d4f,
            transparent: true,
            opacity: 0.62,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          }),
        );
        const angle = Math.random() * Math.PI * 2;
        const radius = 14 + Math.random() * 20;
        sp.position.set(Math.cos(angle) * radius, 1 + Math.random() * 20, Math.sin(angle) * radius);
        const sc = 0.8 + Math.random() * 1.0;
        sp.scale.set(sc, sc * 1.25, 1);
        lanternWorld.add(sp);
        ambientSkyLanterns.push({
          sprite: sp,
          speed: 0.35 + Math.random() * 0.45,
          phase: Math.random() * Math.PI * 2,
          radius,
          angle,
        });
      }

      // Dynamic Container for Interactive 3D Clickable Sky Lanterns
      const wishLanternsGroup = new THREE.Group();
      lanternWorld.add(wishLanternsGroup);

      // =========================================================================
      // SHARED 3D ATMOSPHERE: PETALS, FIREFLIES & 3D FIREWORKS
      // =========================================================================
      const buildPetalSwarm = (tex: THREE.Texture, count: number) => {
        const positions = new Float32Array(count * 3);
        const speeds = new Float32Array(count);
        for (let i = 0; i < count; i += 1) {
          positions[i * 3] = (Math.random() - 0.5) * 28;
          positions[i * 3 + 1] = Math.random() * 16;
          positions[i * 3 + 2] = (Math.random() - 0.5) * 28;
          speeds[i] = 0.4 + Math.random() * 0.55;
        }
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        const mat = new THREE.PointsMaterial({
          map: tex,
          size: 0.34,
          transparent: true,
          opacity: 0.82,
          depthWrite: false,
        });
        const pts = new THREE.Points(geo, mat);
        threeScene.add(pts);
        return { pts, speeds };
      };

      const maiSwarm = buildPetalSwarm(maiPetalTex, 55);
      const daoSwarm = buildPetalSwarm(daoPetalTex, 55);

      // 3D Golden Fireflies (đom đóm)
      const ffCount = 48;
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
          map: warmGlowTex,
          color: 0xffe494,
          size: 0.48,
          transparent: true,
          opacity: 0.85,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }),
      );
      threeScene.add(ffPoints);

      // 3D Fireworks System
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
            map: warmGlowTex,
            color,
            transparent: true,
            opacity: 0.95,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          }),
        );
        sprite.position.set(tx, 1.5, tz);
        sprite.scale.set(0.65, 0.65, 1);
        threeScene.add(sprite);

        rockets.push({
          pos: sprite.position,
          vel: new THREE.Vector3((Math.random() - 0.5) * 0.8, 12.5 + Math.random() * 4.5, (Math.random() - 0.5) * 0.8),
          targetY: ty,
          color,
          mesh: sprite,
        });
      };

      const explode3DFirework = (origin: THREE.Vector3, color: THREE.Color) => {
        const isWillow = Math.random() > 0.5;
        const count = isWillow ? 95 : 80;
        const positions = new Float32Array(count * 3);
        const velocities = new Float32Array(count * 3);

        for (let i = 0; i < count; i += 1) {
          positions[i * 3] = origin.x;
          positions[i * 3 + 1] = origin.y;
          positions[i * 3 + 2] = origin.z;

          // Uniform 3D spherical distribution
          const u = Math.random();
          const v = Math.random();
          const theta = u * 2 * Math.PI;
          const phi = Math.acos(2 * v - 1);
          const speed = (isWillow ? 3.2 : 4.4) + Math.random() * 3.8;
          velocities[i * 3] = Math.sin(phi) * Math.cos(theta) * speed;
          velocities[i * 3 + 1] = Math.cos(phi) * speed;
          velocities[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * speed;
        }

        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        const mat = new THREE.PointsMaterial({
          map: warmGlowTex,
          color,
          size: isWillow ? 0.68 : 0.78,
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

        // Dynamic sky flash illuminating the 3D courtyard & Cây Nêu!
        fireworkFlashLight.color.copy(color);
        fireworkFlashLight.position.copy(origin);
        fireworkFlashLight.intensity = 18;
        soundscape.playFireworkBloom();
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
            const edgeMat = new THREE.MeshStandardMaterial({
              color: 0xd9ad5c,
              roughness: 0.4,
              metalness: 0.35,
            });
            const faceMat = new THREE.MeshStandardMaterial({
              map: cardTex,
              roughness: 0.58,
              metalness: 0.05,
              emissive: new THREE.Color(0x2e1810),
              emissiveIntensity: wish.pinned ? 0.42 : 0.2,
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
            const tasselGeo = new THREE.ConeGeometry(0.032, 0.26, 6);
            const tasselMat = new THREE.MeshStandardMaterial({ color: 0xd13328, roughness: 0.7 });
            const tassel = new THREE.Mesh(tasselGeo, tasselMat);
            tassel.position.y = -cordLen - cardH - 0.13;
            pivot.add(tassel);

            // Face radially outward from the Cây Nêu so walking 360° shows every card cleanly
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
          // Scene 2: 360° Interactive Floating 3D Sky Lanterns
          list.forEach((wish, idx) => {
            const seed = hashString(wish.id);
            const seed2 = hashString(`${wish.id}_r`);
            const angle = (idx / Math.max(list.length, 1)) * Math.PI * 2 + (seed - 0.5) * 0.35;
            const radius = 4.2 + (idx % 3) * 3.1 + seed2 * 2.2;
            const startY = 1.8 + ((idx * 1.9 + seed * 10) % 12.5);

            const pivot = new THREE.Group();
            const basePos = new THREE.Vector3(Math.cos(angle) * radius, startY, Math.sin(angle) * radius);
            pivot.position.copy(basePos);

            const lanternTex = createSkyLanternTexture(wish);
            const bodyGeo = new THREE.CylinderGeometry(0.56, 0.38, 1.18, 16, 1, true);
            const bodyMat = new THREE.MeshStandardMaterial({
              map: lanternTex,
              emissiveMap: lanternTex,
              emissive: new THREE.Color(0xffb44d),
              emissiveIntensity: 0.85,
              roughness: 0.5,
              side: THREE.DoubleSide,
            });
            const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
            bodyMesh.userData = { wishId: wish.id };
            pivot.add(bodyMesh);

            // Top closed cap
            const topGeo = new THREE.CircleGeometry(0.56, 16);
            const topMat = new THREE.MeshStandardMaterial({
              color: 0xc23526,
              emissive: 0x6b180e,
              emissiveIntensity: 0.6,
              side: THREE.DoubleSide,
            });
            const topMesh = new THREE.Mesh(topGeo, topMat);
            topMesh.rotation.x = -Math.PI / 2;
            topMesh.position.y = 0.59;
            pivot.add(topMesh);

            // Warm glowing flame core inside bottom opening
            const flameSprite = new THREE.Sprite(
              new THREE.SpriteMaterial({
                map: warmGlowTex,
                color: 0xffe49e,
                transparent: true,
                opacity: 0.92,
                blending: THREE.AdditiveBlending,
                depthWrite: false,
              }),
            );
            flameSprite.position.y = -0.45;
            flameSprite.scale.set(1.9, 1.9, 1);
            pivot.add(flameSprite);

            const baseScale = 0.92 + seed * 0.28;
            pivot.scale.setScalar(baseScale);
            wishLanternsGroup.add(pivot);

            wishNodes.push({
              wish,
              pivot,
              hitMesh: bodyMesh,
              basePos,
              seed,
              baseRotY: angle,
              isLantern: true,
              driftSpeed: 0.32 + seed * 0.34,
              driftOffset: seed2 * 14,
              baseScale,
              disposeList: [bodyGeo, bodyMat, lanternTex, topGeo, topMat, flameSprite.material],
            });
          });
        }
      };

      const syncSceneVisibility = () => {
        const isCayNeu = sceneModeRef.current === 'cay-neu';
        cayNeuWorld.visible = isCayNeu;
        lanternWorld.visible = !isCayNeu;
      };

      // =========================================================================
      // IMPERATIVE ACTIONS (Anime.js 3D Camera Flights + Incense Ritual)
      // =========================================================================
      const flyCameraTo = (destPos: THREE.Vector3, destTarget: THREE.Vector3, duration = 760) => {
        stopCameraFlight();
        const state = {
          px: camera.position.x,
          py: camera.position.y,
          pz: camera.position.z,
          tx: controls.target.x,
          ty: controls.target.y,
          tz: controls.target.z,
        };
        activeCameraAnim = animate(state, {
          px: destPos.x,
          py: destPos.y,
          pz: destPos.z,
          tx: destTarget.x,
          ty: destTarget.y,
          tz: destTarget.z,
          duration,
          ease: 'outCubic',
          onUpdate: () => {
            camera.position.set(state.px, state.py, state.pz);
            controls.target.set(state.tx, state.ty, state.tz);
            controls.update();
            emitZoomLevel();
          },
          onComplete: () => {
            activeCameraAnim = null;
          },
        });
      };

      actionsRef.current = {
        zoomBy: (factor: number) => {
          const offset = camera.position.clone().sub(controls.target);
          const curDist = offset.length();
          const nextDist = Math.max(MIN_CAM_DISTANCE, Math.min(MAX_CAM_DISTANCE, curDist * factor));
          offset.setLength(nextDist);
          flyCameraTo(controls.target.clone().add(offset), controls.target.clone(), 340);
        },
        resetCamera: () => {
          const narrow = width < 700;
          const pos = new THREE.Vector3(0, narrow ? 6.4 : 6.0, narrow ? 17.6 : DEFAULT_CAM_DISTANCE);
          const target = new THREE.Vector3(0, 5.2, 0);
          flyCameraTo(pos, target, 680);
        },
        launchBurst: (count = 3) => {
          for (let i = 0; i < count; i += 1) {
            window.setTimeout(() => spawn3DFirework(), i * 240);
          }
        },
        focusWish: (wishId: string) => {
          const entry = wishNodes.find((n) => n.wish.id === wishId);
          if (!entry) return;
          const worldCenter = new THREE.Vector3();
          entry.hitMesh.getWorldPosition(worldCenter);
          // Position camera gracefully 4.8 units outside the wish card facing inward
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
        lightIncense: () => {
          const count = incenseEmbers.length;
          addIncenseStick(count * 1.15, 0.05 + (count % 3) * 0.07);
          for (let i = 0; i < 6; i += 1) {
            window.setTimeout(() => spawnSmokePuff(true), i * 110);
          }
          soundscape.playWishCelebration();
          // Golden blessing wave sweeping smoothly up the curved Cây Nêu trunk via Anime.js!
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
            duration: 1450,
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
          onIncenseLitRef.current?.();
        },
        rebuildWishes,
        syncSceneVisibility,
        syncAutoOrbit: () => {
          controls.autoRotate = autoOrbitRef.current;
        },
      };

      syncSceneVisibility();
      rebuildWishes();

      // =========================================================================
      // RAYCASTING: Hover Highlight + Tap to Read Wish / Light Incense / Firework
      // =========================================================================
      const raycaster = new THREE.Raycaster();
      const pointerNDC = new THREE.Vector2();
      let downX = 0;
      let downY = 0;
      let downTime = 0;
      const activePointerIds = new Set<number>();

      const updateNDC = (clientX: number, clientY: number) => {
        const rect = renderer.domElement.getBoundingClientRect();
        pointerNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
        pointerNDC.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      };

      const getInteractiveTargets = (): THREE.Object3D[] => {
        const targets: THREE.Object3D[] = wishNodes.map((n) => n.hitMesh);
        if (sceneModeRef.current === 'cay-neu') {
          targets.push(incenseHitMesh);
        }
        return targets;
      };

      const onPointerDown = (e: PointerEvent) => {
        activePointerIds.add(e.pointerId);
        if (activePointerIds.size === 1) {
          downX = e.clientX;
          downY = e.clientY;
          downTime = performance.now();
        }
      };

      const onPointerMove = (e: PointerEvent) => {
        if (activePointerIds.size > 0) return;
        updateNDC(e.clientX, e.clientY);
        raycaster.setFromCamera(pointerNDC, camera);
        const hits = raycaster.intersectObjects(getInteractiveTargets(), false);
        if (hits.length > 0) {
          const ud = hits[0].object.userData;
          hoveredWishId = ud.wishId ? String(ud.wishId) : null;
          renderer.domElement.style.cursor = 'pointer';
        } else {
          hoveredWishId = null;
          renderer.domElement.style.cursor = 'grab';
        }
      };

      const onPointerUp = (e: PointerEvent) => {
        const wasSinglePointer = activePointerIds.size === 1;
        activePointerIds.delete(e.pointerId);
        if (!wasSinglePointer) return;

        const distMoved = Math.hypot(e.clientX - downX, e.clientY - downY);
        const elapsed = performance.now() - downTime;
        if (distMoved > 7 || elapsed > 360) return;

        updateNDC(e.clientX, e.clientY);
        raycaster.setFromCamera(pointerNDC, camera);
        const hits = raycaster.intersectObjects(getInteractiveTargets(), false);
        if (hits.length > 0) {
          const ud = hits[0].object.userData;
          if (ud.isIncenseBurner) {
            actionsRef.current?.lightIncense();
            return;
          }
          if (ud.wishId) {
            const match = wishNodes.find((n) => n.wish.id === ud.wishId);
            if (match) {
              soundscape.playChime(0.14);
              onSelectWishRef.current(match.wish);
              return;
            }
          }
        }

        // Tapping upper night sky launches a 3D firework in that exact 3D direction!
        if (pointerNDC.y > -0.1) {
          const skyPoint = new THREE.Vector3();
          raycaster.ray.at(20, skyPoint);
          spawn3DFirework(skyPoint);
        }
      };

      renderer.domElement.addEventListener('pointerdown', onPointerDown);
      renderer.domElement.addEventListener('pointermove', onPointerMove);
      renderer.domElement.addEventListener('pointerup', onPointerUp);
      renderer.domElement.addEventListener('pointercancel', (e) => activePointerIds.delete(e.pointerId));

      const handleResize = () => {
        width = container.clientWidth || window.innerWidth;
        height = container.clientHeight || window.innerHeight;
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, width < 768 ? 1.65 : 2));
        renderer.setSize(width, height);
      };
      window.addEventListener('resize', handleResize);

      // =========================================================================
      // 60FPS ANIMATION LOOP
      // =========================================================================
      const clock = new THREE.Clock();
      let lastAutoFirework = performance.now();
      let lastSmokeAt = 0;
      let animId = 0;

      const animateLoop = () => {
        animId = window.requestAnimationFrame(animateLoop);
        const dt = Math.min(clock.getDelta(), 0.05);
        const t = clock.elapsedTime;

        controls.update();
        emitZoomLevel();

        // Supple curved bamboo wind flex on Cây Nêu, perimeter lanterns, wind chimes & fluttering pennant
        if (cayNeuWorld.visible) {
          updateBambooFlex(t);

          pinnacleLight.intensity = 7.2 + Math.sin(t * 6.5) * 0.45;
          courtyardWarmLight.intensity = 4.0 + Math.sin(t * 4.2 + 1) * 0.25;

          perimeterLanterns.forEach((pl) => {
            pl.group.rotation.z = Math.sin(t * 1.35 + pl.phase) * 0.075;
            pl.group.rotation.x = Math.cos(t * 1.1 + pl.phase) * 0.048;
          });

          chimesList.forEach((ch) => {
            ch.pivot.rotation.z = Math.sin(t * 2.25 + ch.phase) * 0.13 + Math.sin(t * 1.15) * 0.04;
            ch.pivot.rotation.x = Math.cos(t * 1.7 + ch.phase) * 0.065;
          });

          // Live vertex-wave cloth flutter on Crimson Pennant
          const posAttr = pennantGeo.attributes.position;
          for (let i = 0; i < posAttr.count; i += 1) {
            const py = posAttr.getY(i);
            const distFromTop = Math.max(0, 1.175 - py);
            const wave =
              (Math.sin(t * 3.1 - distFromTop * 2.7) * 0.095 + Math.sin(t * 1.15) * 0.03) *
              distFromTop;
            posAttr.setZ(i, pennantBaseZ[i] + wave);
          }
          posAttr.needsUpdate = true;

          // Continuous serene incense smoke wisps rising from bronze burner
          if (t - lastSmokeAt > 0.36) {
            lastSmokeAt = t;
            spawnSmokePuff(false);
          }
          for (let i = smokePuffs.length - 1; i >= 0; i -= 1) {
            const puff = smokePuffs[i];
            puff.age += dt;
            if (puff.age >= puff.maxAge) {
              cayNeuWorld.remove(puff.sprite);
              puff.sprite.material.dispose();
              smokePuffs.splice(i, 1);
              continue;
            }
            const prog = puff.age / puff.maxAge;
            puff.sprite.position.x += (puff.vx + Math.sin(t * 1.4 + i) * 0.08) * dt;
            puff.sprite.position.y += puff.vy * dt;
            puff.sprite.position.z += puff.vz * dt;
            const sc = 0.25 + prog * 1.15;
            puff.sprite.scale.set(sc, sc, 1);
            puff.sprite.material.opacity = (1 - prog) * 0.34;
          }
        }

        // Animate Scene 2 Ambient Sky Lanterns
        if (lanternWorld.visible) {
          ambientSkyLanterns.forEach((al) => {
            al.sprite.position.y += al.speed * dt;
            if (al.sprite.position.y > 22) al.sprite.position.y = 0.8;
            al.sprite.position.x = Math.cos(al.angle) * al.radius + Math.sin(t * 0.5 + al.phase) * 0.6;
          });
        }

        // Animate interactive 3D wish slips or 3D sky lanterns
        const breezeGust = Math.sin(t * 1.15) * 0.07 + Math.sin(t * 2.3 + 0.6) * 0.025;
        wishNodes.forEach((entry) => {
          const isHovered = hoveredWishId === entry.wish.id;
          const isHighlighted = highlightedRef.current === entry.wish.id;
          const targetScale = entry.baseScale * (isHovered || isHighlighted ? 1.16 : 1.0);
          entry.pivot.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.14);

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
            const cycle = ((t * entry.driftSpeed + entry.driftOffset) % 13.5);
            entry.pivot.position.y = 1.4 + cycle;
            entry.pivot.position.x = entry.basePos.x + Math.sin(t * 0.7 + entry.seed * 10) * 0.45;
            entry.pivot.position.z = entry.basePos.z + Math.cos(t * 0.6 + entry.seed * 8) * 0.45;
            entry.pivot.rotation.y = entry.baseRotY + t * 0.14;
            entry.pivot.rotation.z = Math.sin(t * 1.1 + entry.seed * 6) * 0.05;
          }
        });

        // Animate 3D drifting Hoa Mai & Hoa Đào petals
        const updatePetalSwarm = (swarm: { pts: THREE.Points; speeds: Float32Array }, driftX: number) => {
          const attr = swarm.pts.geometry.attributes.position as THREE.BufferAttribute;
          for (let i = 0; i < swarm.speeds.length; i += 1) {
            let y = attr.getY(i) - swarm.speeds[i] * dt;
            let x = attr.getX(i) + (driftX + Math.sin(t * 0.9 + i) * 0.25) * dt;
            let z = attr.getZ(i) + Math.cos(t * 0.7 + i) * 0.18 * dt;
            if (y < 0.15) {
              y = 14 + Math.random() * 4;
              x = (Math.random() - 0.5) * 26;
              z = (Math.random() - 0.5) * 26;
            }
            attr.setXYZ(i, x, y, z);
          }
          attr.needsUpdate = true;
        };
        updatePetalSwarm(maiSwarm, 0.22);
        updatePetalSwarm(daoSwarm, -0.18);

        // Animate 3D fireflies
        const ffAttr = ffPoints.geometry.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < ffCount; i += 1) {
          const y = ffAttr.getY(i) + Math.sin(t * 1.2 + ffSeeds[i]) * 0.008;
          ffAttr.setY(i, Math.max(0.5, y));
        }
        ffAttr.needsUpdate = true;

        // Periodic ambient 3D fireworks
        const nowMs = performance.now();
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
        renderer.domElement.removeEventListener('pointerdown', onPointerDown);
        renderer.domElement.removeEventListener('pointermove', onPointerMove);
        renderer.domElement.removeEventListener('pointerup', onPointerUp);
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
          stoneTex.map,
          stoneTex.bumpMap,
          bambooTex.map,
          bambooTex.bumpMap,
          silkCrimsonTex,
          silkAmberTex,
          pennantTex,
          moonTex,
          warmGlowTex,
          smokeTex,
          maiPetalTex,
          daoPetalTex,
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
            ? 'Không gian 3D WebGL Cây Nêu Ước Nguyện xoay 360 độ'
            : 'Không gian 3D WebGL Đèn Lồng Khát Vọng xoay 360 độ'
        }
      />
    );
  },
);

CayNeu3DScene.displayName = 'CayNeu3DScene';
