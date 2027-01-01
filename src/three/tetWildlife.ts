import * as THREE from 'three';

export interface WildlifeAnimationHandles {
  update: (t: number, dt: number) => void;
  exciteKoi: () => void;
}

interface BuildWildlifeParams {
  parent: THREE.Group;
  celGradientMap: THREE.DataTexture;
  inkMat: THREE.Material;
  addOutline: (
    mesh: THREE.Mesh,
    inkMat: THREE.Material,
    sx?: number,
    sy?: number,
    sz?: number,
  ) => THREE.Mesh;
}

/**
 * Populates the anime Vietnamese Tet riverside town with lively, GPU-friendly cel-shaded wildlife:
 * - 14 Spring Swallows (Chim Én) soaring & flapping across the sky and river
 * - 3 Cute Anime Cats (Mèo Tam Thể, Mèo Vàng, Mèo Trắng) with swishing tails & ear wiggles
 * - 2 Cheerful Village Dogs (Cún Vàng trotting around the square & Cún Đốm at Chợ Tết)
 * - 4 White River Ducks paddling smoothly along the moonlit river
 * - 10 Luminous Koi Fish swimming in the Blossom Garden lotus pond & boat dock
 * - 12 Spring Butterflies fluttering around the Hoa Mai, Hoa Đào & Garden blossoms
 */
export function buildAnimeTetWildlife({
  parent,
  celGradientMap,
  inkMat,
  addOutline,
}: BuildWildlifeParams): WildlifeAnimationHandles {
  const wildlifeGroup = new THREE.Group();
  parent.add(wildlifeGroup);

  // Shared anime cel materials
  const matSwallowDark = new THREE.MeshToonMaterial({ color: 0x22294d, gradientMap: celGradientMap });
  const matSwallowBelly = new THREE.MeshToonMaterial({ color: 0xfff3de, gradientMap: celGradientMap });
  const matCatGinger = new THREE.MeshToonMaterial({ color: 0xf09b48, gradientMap: celGradientMap });
  const matCatWhite = new THREE.MeshToonMaterial({ color: 0xfff8ec, gradientMap: celGradientMap });
  const matCatDark = new THREE.MeshToonMaterial({ color: 0x3b2c3d, gradientMap: celGradientMap });
  const matDogGold = new THREE.MeshToonMaterial({ color: 0xe6a145, gradientMap: celGradientMap });
  const matDogCream = new THREE.MeshToonMaterial({ color: 0xfff1d6, gradientMap: celGradientMap });
  const matDogBrown = new THREE.MeshToonMaterial({ color: 0x8c5234, gradientMap: celGradientMap });
  const matRedCollar = new THREE.MeshToonMaterial({ color: 0xdc322f, gradientMap: celGradientMap });
  const matPinkNose = new THREE.MeshBasicMaterial({ color: 0xff8da8 });
  const matEye = new THREE.MeshBasicMaterial({ color: 0x181020 });
  const matBeak = new THREE.MeshToonMaterial({ color: 0xff9f2e, gradientMap: celGradientMap });
  const matKoiOrange = new THREE.MeshBasicMaterial({ color: 0xff7034 });
  const matKoiGold = new THREE.MeshBasicMaterial({ color: 0xffd54f });
  const matKoiWhite = new THREE.MeshBasicMaterial({ color: 0xfff7e6 });

  // =========================================================================
  // 1. 14 SPRING SWALLOWS (Chim Én Mùa Xuân) soaring & flapping overhead
  // =========================================================================
  const wingGeo = new THREE.BoxGeometry(0.52, 0.03, 0.18);
  wingGeo.translate(0.26, 0, 0); // Pivot at shoulder!
  const swallowBodyGeo = new THREE.ConeGeometry(0.11, 0.56, 6);
  swallowBodyGeo.rotateX(Math.PI / 2);

  interface SwallowEntry {
    group: THREE.Group;
    leftWing: THREE.Mesh;
    rightWing: THREE.Mesh;
    radiusX: number;
    radiusZ: number;
    centerX: number;
    centerZ: number;
    baseY: number;
    speed: number;
    phase: number;
    flapSpeed: number;
  }
  const swallows: SwallowEntry[] = [];

  for (let i = 0; i < 14; i += 1) {
    const g = new THREE.Group();
    const body = new THREE.Mesh(swallowBodyGeo, matSwallowDark);
    g.add(body);

    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.085, 6, 6), matSwallowBelly);
    belly.position.set(0, -0.04, 0.05);
    g.add(belly);

    // Forked swallow tail
    [-0.06, 0.06].forEach((tx) => {
      const tail = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.28, 4), matSwallowDark);
      tail.rotation.x = -Math.PI / 2;
      tail.rotation.z = tx < 0 ? 0.24 : -0.24;
      tail.position.set(tx, 0, -0.32);
      g.add(tail);
    });

    const rightWing = new THREE.Mesh(wingGeo, matSwallowDark);
    rightWing.position.set(0.06, 0.02, 0.04);
    g.add(rightWing);

    const leftWing = new THREE.Mesh(wingGeo, matSwallowDark);
    leftWing.position.set(-0.06, 0.02, 0.04);
    leftWing.scale.x = -1;
    g.add(leftWing);

    const sc = 0.82 + (i % 3) * 0.16;
    g.scale.setScalar(sc);
    wildlifeGroup.add(g);

    swallows.push({
      group: g,
      leftWing,
      rightWing,
      radiusX: 11 + (i % 5) * 4.2,
      radiusZ: 9 + (i % 4) * 5.0,
      centerX: (i % 3 - 1) * 8,
      centerZ: i % 2 === 0 ? 4 : 18,
      baseY: 7.5 + (i % 5) * 1.9,
      speed: (i % 2 === 0 ? 1 : -1) * (0.28 + (i % 4) * 0.06),
      phase: (i / 14) * Math.PI * 2,
      flapSpeed: 9.5 + (i % 4) * 1.4,
    });
  }

  // =========================================================================
  // 2. 3 CUTE ANIME CATS (Mèo Tam Thể, Mèo Vàng, Mèo Trắng)
  // =========================================================================
  interface CatEntry {
    group: THREE.Group;
    head: THREE.Group;
    tail: THREE.Group;
    phase: number;
  }
  const cats: CatEntry[] = [];

  const buildAnimeCat = (
    variant: 'calico' | 'ginger' | 'white',
    pos: [number, number, number],
    rotY: number,
    phase: number,
  ) => {
    const g = new THREE.Group();
    g.position.set(...pos);
    g.rotation.y = rotY;

    const mainMat =
      variant === 'ginger' ? matCatGinger : variant === 'white' ? matCatWhite : matCatWhite;

    // Sitting plump anime body
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), mainMat);
    body.scale.set(0.92, 1.15, 1.05);
    body.position.y = 0.24;
    addOutline(body, inkMat, 1.08);
    g.add(body);

    if (variant === 'calico') {
      const patch1 = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), matCatGinger);
      patch1.position.set(0.12, 0.28, -0.06);
      g.add(patch1);
      const patch2 = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), matCatDark);
      patch2.position.set(-0.12, 0.22, -0.08);
      g.add(patch2);
    }

    // Little front paws tucked neatly
    [-0.08, 0.08].forEach((px) => {
      const paw = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 6), matCatWhite);
      paw.scale.set(1, 0.65, 1.3);
      paw.position.set(px, 0.05, 0.19);
      g.add(paw);
    });

    // Cute red Tet collar
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.024, 6, 14), matRedCollar);
    collar.rotation.x = Math.PI / 2;
    collar.position.set(0, 0.44, 0.04);
    g.add(collar);

    // Expressive cute anime head group
    const head = new THREE.Group();
    head.position.set(0, 0.56, 0.08);
    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.19, 12, 10), mainMat);
    skull.scale.set(1.08, 0.94, 0.98);
    addOutline(skull, inkMat, 1.09);
    head.add(skull);

    // Pointy cat ears
    [-0.12, 0.12].forEach((ex, idx) => {
      const ear = new THREE.Mesh(
        new THREE.ConeGeometry(0.068, 0.14, 4),
        variant === 'calico' ? (idx === 0 ? matCatGinger : matCatDark) : mainMat,
      );
      ear.position.set(ex, 0.17, 0);
      ear.rotation.z = ex < 0 ? 0.24 : -0.24;
      addOutline(ear, inkMat, 1.12);
      head.add(ear);
    });

    // Glossy eyes & tiny pink nose
    [-0.075, 0.075].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.026, 6, 6), matEye);
      eye.position.set(ex, 0.02, 0.17);
      head.add(eye);
    });
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 6), matPinkNose);
    nose.position.set(0, -0.02, 0.185);
    head.add(nose);
    g.add(head);

    // Swishing curved tail
    const tail = new THREE.Group();
    tail.position.set(0, 0.15, -0.2);
    const tailCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0, 0.16, -0.18),
      new THREE.Vector3(0.04, 0.36, -0.12),
    ]);
    const tailMesh = new THREE.Mesh(
      new THREE.TubeGeometry(tailCurve, 8, 0.036, 6, false),
      variant === 'calico' ? matCatDark : mainMat,
    );
    addOutline(tailMesh, inkMat, 1.15);
    tail.add(tailMesh);
    g.add(tail);

    wildlifeGroup.add(g);
    cats.push({ group: g, head, tail, phase });
  };

  // Mèo Tam Thể sitting on the wooden table outside Quán Trà Xuân (East)
  buildAnimeCat('calico', [14.15, 0.65, 2.98], -Math.PI * 0.65, 0.3);
  // Mèo Vàng watching the river & hoa đăng beside Bến Thuyền
  buildAnimeCat('ginger', [4.8, 0.0, 13.0], 0.25, 1.8);
  // Mèo Trắng resting on the wooden table outside Phố Ông Đồ (West)
  buildAnimeCat('white', [-14.15, 0.65, 6.62], Math.PI * 0.55, 3.2);
  // Mèo Tam Thể Bờ Nam watching Sới Bầu Cua & Sân Khấu Múa Lân
  buildAnimeCat('calico', [19.8, 0.0, 45.2], -Math.PI * 0.45, 4.4);

  // =========================================================================
  // 3. 2 CHEERFUL ANIME DOGS (Cún Vàng trotting around square + Cún Đốm at Chợ Tết)
  // =========================================================================
  interface DogEntry {
    group: THREE.Group;
    tail: THREE.Mesh;
    legs: THREE.Mesh[];
    patrolCenter: THREE.Vector3;
    patrolRadius: number;
    speed: number;
    phase: number;
  }
  const dogs: DogEntry[] = [];

  const buildAnimeDog = (
    coatMat: THREE.Material,
    patrolCenter: [number, number, number],
    patrolRadius: number,
    speed: number,
    phase: number,
  ) => {
    const g = new THREE.Group();
    g.position.set(...patrolCenter);

    // Body
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.32, 0.68), coatMat);
    torso.position.y = 0.42;
    addOutline(torso, inkMat, 1.07);
    g.add(torso);

    // Cream chest fluff
    const chest = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), matDogCream);
    chest.position.set(0, 0.42, 0.28);
    g.add(chest);

    // Red Tet collar
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.028, 6, 14), matRedCollar);
    collar.position.set(0, 0.52, 0.28);
    collar.rotation.x = Math.PI * 0.35;
    g.add(collar);

    // Cute Shiba / Cún Cỏ head + snout + floppy/perky ears
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), coatMat);
    head.position.set(0, 0.68, 0.38);
    addOutline(head, inkMat, 1.08);
    g.add(head);

    const snout = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.12, 0.18), matDogCream);
    snout.position.set(0, 0.63, 0.56);
    g.add(snout);

    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.032, 6, 6), matEye);
    nose.position.set(0, 0.66, 0.66);
    g.add(nose);

    [-0.085, 0.085].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.028, 6, 6), matEye);
      eye.position.set(ex, 0.72, 0.56);
      g.add(eye);

      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.16, 4), coatMat);
      ear.position.set(ex * 1.45, 0.87, 0.35);
      ear.rotation.z = ex < 0 ? 0.28 : -0.28;
      addOutline(ear, inkMat, 1.12);
      g.add(ear);
    });

    // 4 animated trotting legs
    const legGeo = new THREE.CylinderGeometry(0.055, 0.048, 0.32, 6);
    legGeo.translate(0, -0.16, 0);
    const legPositions: [number, number, number][] = [
      [-0.12, 0.32, 0.22],
      [0.12, 0.32, 0.22],
      [-0.12, 0.32, -0.22],
      [0.12, 0.32, -0.22],
    ];
    const legs: THREE.Mesh[] = legPositions.map(([lx, ly, lz]) => {
      const leg = new THREE.Mesh(legGeo, coatMat);
      leg.position.set(lx, ly, lz);
      g.add(leg);
      return leg;
    });

    // Happy curled wagging tail
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.28, 6), matDogCream);
    tail.position.set(0, 0.62, -0.36);
    tail.rotation.x = -0.65;
    addOutline(tail, inkMat, 1.12);
    g.add(tail);

    wildlifeGroup.add(g);
    dogs.push({
      group: g,
      tail,
      legs,
      patrolCenter: new THREE.Vector3(...patrolCenter),
      patrolRadius,
      speed,
      phase,
    });
  };

  // Cún Vàng trotting joyfully around the central Cây Nêu square!
  buildAnimeDog(matDogGold, [0, 0, 0], 5.6, 0.38, 0.6);
  // Cún Nâu patrolling happily around Chợ Tết & Sới Xóc Đĩa!
  buildAnimeDog(matDogBrown, [27.2, 0, -14.2], 2.5, -0.45, 2.2);
  // Cún Vàng Bờ Nam trotting happily in front of Sân Khấu Múa Lân!
  buildAnimeDog(matDogGold, [0, 0, 50.5], 4.2, 0.42, 3.6);

  // =========================================================================
  // 4. 4 WHITE RIVER DUCKS paddling smoothly on Sông Hoài
  // =========================================================================
  interface DuckEntry {
    group: THREE.Group;
    centerX: number;
    centerZ: number;
    rx: number;
    rz: number;
    speed: number;
    phase: number;
  }
  const ducks: DuckEntry[] = [];

  for (let i = 0; i < 4; i += 1) {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), matCatWhite);
    body.scale.set(0.85, 0.68, 1.35);
    body.position.y = 0.08;
    addOutline(body, inkMat, 1.09);
    g.add(body);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 8), matCatWhite);
    head.position.set(0, 0.26, 0.22);
    addOutline(head, inkMat, 1.1);
    g.add(head);

    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.14, 5), matBeak);
    beak.rotation.x = Math.PI / 2;
    beak.position.set(0, 0.24, 0.36);
    g.add(beak);

    wildlifeGroup.add(g);
    ducks.push({
      group: g,
      centerX: i < 2 ? -5.0 : 6.0,
      centerZ: i < 2 ? 27.6 : 29.5,
      rx: 3.8 + (i % 2) * 1.4,
      rz: 1.7 + (i % 2) * 0.8,
      speed: (i % 2 === 0 ? 1 : -1) * (0.28 + i * 0.04),
      phase: i * 1.6,
    });
  }

  // =========================================================================
  // 5. 10 LUMINOUS KOI FISH (6 in Blossom Garden lotus pond + 4 by river boat dock)
  // =========================================================================
  interface KoiEntry {
    group: THREE.Group;
    tail: THREE.Mesh;
    cx: number;
    cy: number;
    cz: number;
    r: number;
    speed: number;
    phase: number;
    inPond: boolean;
  }
  const koiList: KoiEntry[] = [];
  const koiBodyGeo = new THREE.ConeGeometry(0.09, 0.42, 6);
  koiBodyGeo.rotateX(Math.PI / 2);
  const koiTailGeo = new THREE.ConeGeometry(0.08, 0.18, 4);
  koiTailGeo.rotateX(-Math.PI / 2);

  for (let i = 0; i < 10; i += 1) {
    const inPond = i < 6;
    const mat = i % 3 === 0 ? matKoiOrange : i % 3 === 1 ? matKoiGold : matKoiWhite;
    const g = new THREE.Group();
    const body = new THREE.Mesh(koiBodyGeo, mat);
    g.add(body);
    const tail = new THREE.Mesh(koiTailGeo, mat);
    tail.position.z = -0.24;
    g.add(tail);
    wildlifeGroup.add(g);

    koiList.push({
      group: g,
      tail,
      cx: inPond ? -29.5 : 7.2,
      cy: inPond ? 0.19 : -1.06,
      cz: inPond ? -16.5 : 17.0,
      r: inPond ? 1.15 + (i % 3) * 0.62 : 1.6 + (i % 2) * 0.9,
      speed: (i % 2 === 0 ? 1 : -1) * (0.55 + (i % 3) * 0.18),
      phase: i * 1.1,
      inPond,
    });
  }

  let koiExcitedTimer = 0;
  let koiSwimClock = 0;
  const exciteKoi = () => {
    koiExcitedTimer = 4.2;
  };

  // =========================================================================
  // 6. 12 SPRING BUTTERFLIES fluttering around Hoa Mai, Hoa Đào & Garden
  // =========================================================================
  interface ButterflyEntry {
    group: THREE.Group;
    wL: THREE.Mesh;
    wR: THREE.Mesh;
    origin: THREE.Vector3;
    phase: number;
  }
  const butterflies: ButterflyEntry[] = [];
  const bfWingGeo = new THREE.PlaneGeometry(0.18, 0.14);
  bfWingGeo.translate(0.09, 0, 0);
  const bfMats = [
    new THREE.MeshBasicMaterial({ color: 0xffe47a, side: THREE.DoubleSide }),
    new THREE.MeshBasicMaterial({ color: 0xffa8d2, side: THREE.DoubleSide }),
    new THREE.MeshBasicMaterial({ color: 0x99f2ff, side: THREE.DoubleSide }),
  ];
  const bfAnchors: [number, number, number][] = [
    [-3.9, 2.5, 3.1],
    [3.9, 2.5, 3.1],
    [-5.2, 2.4, -3.5],
    [5.2, 2.4, -3.5],
    [-28.5, 2.0, -17.5],
    [-25.0, 2.2, -15.2],
  ];

  for (let i = 0; i < 12; i += 1) {
    const g = new THREE.Group();
    const mat = bfMats[i % bfMats.length];
    const wR = new THREE.Mesh(bfWingGeo, mat);
    const wL = new THREE.Mesh(bfWingGeo, mat);
    wL.scale.x = -1;
    g.add(wR, wL);
    wildlifeGroup.add(g);

    const anchor = bfAnchors[i % bfAnchors.length];
    butterflies.push({
      group: g,
      wL,
      wR,
      origin: new THREE.Vector3(
        anchor[0] + (i % 2 === 0 ? 0.6 : -0.6),
        anchor[1] + (i % 3) * 0.35,
        anchor[2] + (i % 2 === 0 ? -0.4 : 0.4),
      ),
      phase: i * 1.35,
    });
  }

  // Unified 60fps Wildlife Update
  const update = (t: number, dt: number) => {
    if (koiExcitedTimer > 0) {
      koiExcitedTimer = Math.max(0, koiExcitedTimer - dt);
    }
    const koiBoost = koiExcitedTimer > 0 ? 1 + Math.min(1, koiExcitedTimer) * 1.45 : 1;
    koiSwimClock += dt * koiBoost;

    // 1. Soaring Swallows
    for (let i = 0; i < swallows.length; i += 1) {
      const sw = swallows[i];
      const ang = t * sw.speed + sw.phase;
      const nx = sw.centerX + Math.cos(ang) * sw.radiusX;
      const nz = sw.centerZ + Math.sin(ang) * sw.radiusZ;
      const ny = sw.baseY + Math.sin(ang * 2.0 + sw.phase) * 1.25;
      const dx = -Math.sin(ang) * sw.radiusX * sw.speed;
      const dz = Math.cos(ang) * sw.radiusZ * sw.speed;
      sw.group.position.set(nx, ny, nz);
      sw.group.rotation.y = Math.atan2(dx, dz);
      sw.group.rotation.z = -Math.sign(sw.speed) * 0.22;

      const flap = Math.sin(t * sw.flapSpeed + sw.phase) * 0.62;
      sw.rightWing.rotation.z = flap;
      sw.leftWing.rotation.z = -flap;
    }

    // 2. Cute Sitting Cats
    for (let i = 0; i < cats.length; i += 1) {
      const c = cats[i];
      c.tail.rotation.z = Math.sin(t * 2.2 + c.phase) * 0.28;
      c.head.rotation.y = Math.sin(t * 0.9 + c.phase) * 0.35;
      c.head.rotation.z = Math.cos(t * 1.3 + c.phase) * 0.08;
    }

    // 3. Cheerful Trotting Dogs
    for (let i = 0; i < dogs.length; i += 1) {
      const d = dogs[i];
      const ang = t * d.speed + d.phase;
      const nx = d.patrolCenter.x + Math.cos(ang) * d.patrolRadius;
      const nz = d.patrolCenter.z + Math.sin(ang) * d.patrolRadius;
      const dx = -Math.sin(ang) * d.patrolRadius * d.speed;
      const dz = Math.cos(ang) * d.patrolRadius * d.speed;
      d.group.position.set(nx, Math.abs(Math.sin(t * 8.5 + d.phase)) * 0.045, nz);
      d.group.rotation.y = Math.atan2(dx, dz);
      d.tail.rotation.z = Math.sin(t * 11 + d.phase) * 0.42;
      const stride = Math.sin(t * 8.5 + d.phase) * 0.42;
      d.legs[0].rotation.x = stride;
      d.legs[3].rotation.x = stride;
      d.legs[1].rotation.x = -stride;
      d.legs[2].rotation.x = -stride;
    }

    // 4. Paddling River Ducks
    for (let i = 0; i < ducks.length; i += 1) {
      const dk = ducks[i];
      const ang = t * dk.speed + dk.phase;
      const nx = dk.centerX + Math.cos(ang) * dk.rx;
      const nz = dk.centerZ + Math.sin(ang) * dk.rz;
      const dx = -Math.sin(ang) * dk.rx * dk.speed;
      const dz = Math.cos(ang) * dk.rz * dk.speed;
      dk.group.position.set(nx, -1.09 + Math.sin(t * 2.5 + dk.phase) * 0.025, nz);
      dk.group.rotation.y = Math.atan2(dx, dz);
    }

    // 5. Swimming Koi Fish (gather & splash faster when fed!)
    const pondTighten = koiExcitedTimer > 0 ? 0.68 : 1.0;
    for (let i = 0; i < koiList.length; i += 1) {
      const k = koiList[i];
      const clockVal = k.inPond ? koiSwimClock : t;
      const rad = k.inPond ? k.r * pondTighten : k.r;
      const ang = clockVal * k.speed + k.phase;
      const nx = k.cx + Math.cos(ang) * rad;
      const nz = k.cz + Math.sin(ang) * rad * 0.82;
      const dx = -Math.sin(ang) * rad * k.speed;
      const dz = Math.cos(ang) * rad * 0.82 * k.speed;
      const hopY = k.inPond && koiExcitedTimer > 0 ? Math.abs(Math.sin(t * 9 + k.phase)) * 0.06 : 0;
      k.group.position.set(nx, k.cy + hopY, nz);
      k.group.rotation.y = Math.atan2(dx, dz);
      k.tail.rotation.y = Math.sin(clockVal * 9.5 + k.phase) * 0.42;
    }

    // 6. Fluttering Spring Butterflies
    for (let i = 0; i < butterflies.length; i += 1) {
      const bf = butterflies[i];
      const a = t * 1.1 + bf.phase;
      bf.group.position.set(
        bf.origin.x + Math.cos(a) * 1.1,
        bf.origin.y + Math.sin(a * 1.7) * 0.45,
        bf.origin.z + Math.sin(a * 0.85) * 1.1,
      );
      bf.group.rotation.y = a + Math.PI / 2;
      const flap = Math.sin(t * 14 + bf.phase) * 0.78;
      bf.wR.rotation.y = flap;
      bf.wL.rotation.y = -flap;
    }
  };

  return { update, exciteKoi };
}
