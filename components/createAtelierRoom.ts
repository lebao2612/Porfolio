import * as THREE from "three";
import { createCenterWallDecor } from "./createBackWallDecor";

export interface PropPlacementSlot {
  position: THREE.Vector3;
  rotationY: number;
  targetSize: number;
  scaleX?: number;
  scaleY?: number;
  scaleZ?: number;
  tintHex?: number;
}

export interface AtelierRoomResult {
  group: THREE.Group;
  textures: THREE.Texture[];
  windowConfig: {
    windowX: number;
    windowZCenter: number;
    windowYCenter: number;
    windowWidth: number;
    windowHeight: number;
  };
  /** Updates subtle pendant bulb glow & ambient brick flash tint during storm lightning */
  updateAtmosphere: (elapsedSec: number, lightningFlash: number) => void;
  /** Populate built-in walnut bookcases & window sill once real 3D prop GLBs finish loading */
  populateEncyclopedias: (sourceModel: THREE.Object3D) => void;
  populateVintageBooks: (sourceModel: THREE.Object3D) => void;
  populateVintageCameras: (sourceModel: THREE.Object3D) => void;
  populatePlants: (sourceModel: THREE.Object3D) => void;
}

/**
 * Generates a soft warm 2700K amber shelf-cavity glow gradient texture
 * so every built-in walnut bookcase tier radiates authentic warm LED light onto its back panel.
 */
function createBookcaseWashTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;

  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, "rgba(255, 184, 92, 0.72)");
  grad.addColorStop(0.24, "rgba(232, 136, 46, 0.34)");
  grad.addColorStop(0.65, "rgba(150, 74, 20, 0.10)");
  grad.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  ctx.globalCompositeOperation = "destination-in";
  const hMask = ctx.createLinearGradient(0, 0, 256, 0);
  hMask.addColorStop(0, "rgba(0,0,0,0)");
  hMask.addColorStop(0.10, "rgba(0,0,0,1)");
  hMask.addColorStop(0.90, "rgba(0,0,0,1)");
  hMask.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = hMask;
  ctx.fillRect(0, 0, 256, 256);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPendantHaloTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d")!;
  const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
  g.addColorStop(0, "rgba(255, 240, 198, 0.95)");
  g.addColorStop(0.32, "rgba(255, 178, 82, 0.45)");
  g.addColorStop(1, "rgba(255, 130, 30, 0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Clones a loaded 3D GLB prop, normalizes its max dimension to targetSize,
 * grounds its bottom flush to y = 0, and places it cleanly at the requested slot.
 */
function placeClonedProp(
  parent: THREE.Object3D,
  sourceModel: THREE.Object3D,
  slot: PropPlacementSlot
) {
  const clone = sourceModel.clone(true);
  clone.position.set(0, 0, 0);
  clone.rotation.set(0, 0, 0);
  clone.scale.set(1, 1, 1);

  clone.traverse((child) => {
    if (child instanceof THREE.Mesh) {
      child.castShadow = false;
      child.receiveShadow = false;
      if (slot.tintHex !== undefined) {
        if (Array.isArray(child.material)) {
          child.material = child.material.map((m) => {
            const c = m.clone();
            if (c instanceof THREE.MeshStandardMaterial) {
              c.color.setHex(slot.tintHex!);
              c.envMapIntensity = 0.42;
            }
            return c;
          });
        } else if (child.material instanceof THREE.MeshStandardMaterial) {
          const c = child.material.clone();
          c.color.setHex(slot.tintHex);
          c.envMapIntensity = 0.42;
          child.material = c;
        }
      } else {
        const mats = Array.isArray(child.material) ? child.material : [child.material];
        mats.forEach((m) => {
          if (m instanceof THREE.MeshStandardMaterial) {
            m.envMapIntensity = 0.45;
          }
        });
      }
    }
  });

  clone.updateMatrixWorld(true);
  const rawBox = new THREE.Box3().setFromObject(clone);
  const rawSize = rawBox.getSize(new THREE.Vector3());
  const maxDim = Math.max(rawSize.x, rawSize.y, rawSize.z, 0.001);
  const uniformScale = slot.targetSize / maxDim;

  clone.scale.set(
    uniformScale * (slot.scaleX ?? 1),
    uniformScale * (slot.scaleY ?? 1),
    uniformScale * (slot.scaleZ ?? 1)
  );
  clone.updateMatrixWorld(true);
  const scaledBox = new THREE.Box3().setFromObject(clone);
  const center = scaledBox.getCenter(new THREE.Vector3());

  clone.position.set(-center.x, -scaledBox.min.y, -center.z);

  const wrapper = new THREE.Group();
  wrapper.position.copy(slot.position);
  wrapper.rotation.y = slot.rotationY;
  wrapper.add(clone);
  parent.add(wrapper);
}

/**
 * Builds a true 90-degree architectural Midnight Atelier 3D loft room:
 * - Orthogonal red-brick PBR back, left, and right walls (zero cylinder curvature/skew!).
 * - Real 3D matte-black steel industrial loft windows pierced into the left brick wall
 *   with walnut window sills and deep brick reveals opening onto the flat rain/lightning shader.
 * - Twin floor-to-ceiling built-in dark walnut bookcases (left & right of center brick alcove)
 *   with warm 2700K under-shelf LED strips, architectural crown molding, and real 3D props.
 * - Real dark-walnut ceiling beams, baseboards, hanging Edison pendant bulb, and center walnut shelves.
 */
/**
 * Scales a BufferGeometry's UV attribute in-place so a single shared PBR material
 * can tile accurately across walls/boxes of any world dimension without duplicating textures.
 */
function scaleGeometryUVs(geo: THREE.BufferGeometry, repX: number, repY: number) {
  const uv = geo.attributes.uv;
  if (!uv) return;
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(i, uv.getX(i) * repX, uv.getY(i) * repY);
  }
  uv.needsUpdate = true;
  geo.setAttribute("uv2", uv);
}

/**
 * Scales BoxGeometry UVs proportionally to each face's real world dimensions (w, h, d)
 * so bricks never stretch on side reveals, piers, or header bands while sharing ONE brick material.
 */
function makeBrickBoxGeo(w: number, h: number, d: number, repeatsPerMeter = 0.58): THREE.BoxGeometry {
  const geo = new THREE.BoxGeometry(w, h, d);
  const uv = geo.attributes.uv;
  // BoxGeometry face order: +X (d x h), -X (d x h), +Y (w x d), -Y (w x d), +Z (w x h), -Z (w x h)
  const faceScales: Array<[number, number]> = [
    [d * repeatsPerMeter, h * repeatsPerMeter],
    [d * repeatsPerMeter, h * repeatsPerMeter],
    [w * repeatsPerMeter, d * repeatsPerMeter],
    [w * repeatsPerMeter, d * repeatsPerMeter],
    [w * repeatsPerMeter, h * repeatsPerMeter],
    [w * repeatsPerMeter, h * repeatsPerMeter],
  ];
  for (let f = 0; f < 6; f++) {
    const [sx, sy] = faceScales[f];
    for (let v = 0; v < 4; v++) {
      const idx = f * 4 + v;
      uv.setXY(idx, uv.getX(idx) * sx, uv.getY(idx) * sy);
    }
  }
  uv.needsUpdate = true;
  geo.setAttribute("uv2", uv);
  return geo;
}

export function createAtelierRoom(params: {
  texLoader: THREE.TextureLoader;
  maxAnisotropy: number;
  lowPolyMode?: boolean;
}): AtelierRoomResult {
  const { texLoader, maxAnisotropy, lowPolyMode = false } = params;
  const group = new THREE.Group();
  const textures: THREE.Texture[] = [];

  // Exact 90-degree architectural room bounds (world coordinates; desk top is at y = 0)
  const BACK_Z = -4.35;
  const FRONT_Z = 7.4;
  const LEFT_X = -6.0;
  const RIGHT_X = 6.0;
  const FLOOR_Y = -2.85;
  const CEIL_Y = 5.15;
  const ROOM_W = RIGHT_X - LEFT_X; // 12.0
  const ROOM_D = FRONT_Z - BACK_Z; // 11.75
  const ROOM_H = CEIL_Y - FLOOR_Y; // 8.0

  // Load each Poly Haven PBR texture ONCE (zero duplicate texture uploads / shader recompiles)
  const loadTiledTex = (url: string, isSRGB: boolean) => {
    const t = texLoader.load(url);
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = maxAnisotropy;
    if (isSRGB) {
      t.colorSpace = THREE.SRGBColorSpace;
    }
    textures.push(t);
    return t;
  };

  // --- SINGLE SHARED POLY HAVEN PBR MATERIALS ---
  const brickDiff = loadTiledTex("/assets/red_brick_diff.webp", true);
  const brickNor = loadTiledTex("/assets/red_brick_nor.webp", false);
  const brickArm = loadTiledTex("/assets/red_brick_arm.webp", false);

  const brickMat = new THREE.MeshStandardMaterial({
    map: brickDiff,
    normalMap: brickNor,
    normalScale: new THREE.Vector2(1.42, 1.42),
    roughnessMap: brickArm,
    aoMap: brickArm,
    aoMapIntensity: 0.82,
    color: 0x5c463a, // Rich moody midnight-atelier weathered dark red-brown brick
    roughness: 0.93,
    metalness: 0.02,
    envMapIntensity: 0.32,
  });

  // 2. Dark Walnut Veneer PBR (built-in bookcases, center floating shelves, window sills, beams)
  const walnutDiff = loadTiledTex("/assets/walnut_veneer_diff.webp", true);
  const walnutArm = loadTiledTex("/assets/walnut_veneer_arm.webp", false);
  walnutDiff.repeat.set(1.4, 1.4);
  walnutArm.repeat.set(1.4, 1.4);

  const walnutMat = new THREE.MeshStandardMaterial({
    map: walnutDiff,
    roughnessMap: walnutArm,
    aoMap: walnutArm,
    aoMapIntensity: 0.72,
    color: 0x543a29, // Deep luxury dark-roast walnut cabinetry
    roughness: 0.68,
    metalness: 0.04,
    envMapIntensity: 0.40,
  });

  const darkWalnutMat = new THREE.MeshStandardMaterial({
    map: walnutDiff,
    roughnessMap: walnutArm,
    color: 0x2f1e15, // Recessed walnut back panels & shadow moldings
    roughness: 0.80,
    metalness: 0.04,
    envMapIntensity: 0.30,
  });

  const steelMat = new THREE.MeshStandardMaterial({
    color: 0x161920,
    roughness: 0.44,
    metalness: 0.80,
    envMapIntensity: 0.75,
  });

  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xd4ad62,
    roughness: 0.30,
    metalness: 0.86,
    envMapIntensity: 1.0,
  });

  const ceilingMat = new THREE.MeshStandardMaterial({
    color: 0x181310,
    roughness: 0.92,
    metalness: 0.02,
    envMapIntensity: 0.25,
  });

  const floorMat = new THREE.MeshStandardMaterial({
    map: walnutDiff,
    color: 0x453224,
    roughness: 0.75,
    metalness: 0.05,
    envMapIntensity: 0.35,
  });

  const ledStripMat = new THREE.MeshBasicMaterial({ color: 0xffd796 });
  const shelfWashTex = createBookcaseWashTexture();
  const pendantHaloTex = createPendantHaloTexture();
  textures.push(shelfWashTex, pendantHaloTex);

  // =========================================================================
  // 1. ORTHOGONAL 90-DEGREE ROOM SHELL (Back Wall, Right Wall, Floor, Ceiling)
  // =========================================================================
  const addQuad = (
    w: number,
    h: number,
    mat: THREE.Material,
    pos: [number, number, number],
    rotY = 0,
    rotX = 0,
    uvScale?: [number, number]
  ) => {
    const geo = new THREE.PlaneGeometry(w, h);
    if (uvScale) {
      scaleGeometryUVs(geo, uvScale[0], uvScale[1]);
    } else {
      geo.setAttribute("uv2", geo.attributes.uv);
    }
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(pos[0], pos[1], pos[2]);
    mesh.rotation.y = rotY;
    mesh.rotation.x = rotX;
    mesh.receiveShadow = false;
    group.add(mesh);
    return mesh;
  };

  const BRICK_DENSITY = 0.58;
  // Back brick wall (exact Z = BACK_Z, facing +Z)
  addQuad(ROOM_W, ROOM_H, brickMat, [0, FLOOR_Y + ROOM_H * 0.5, BACK_Z], 0, 0, [
    ROOM_W * BRICK_DENSITY,
    ROOM_H * BRICK_DENSITY,
  ]);

  // Right brick wall (exact X = RIGHT_X, facing -X)
  addQuad(
    ROOM_D,
    ROOM_H,
    brickMat,
    [RIGHT_X, FLOOR_Y + ROOM_H * 0.5, BACK_Z + ROOM_D * 0.5],
    -Math.PI / 2,
    0,
    [ROOM_D * BRICK_DENSITY, ROOM_H * BRICK_DENSITY]
  );

  // Floor & Ceiling
  addQuad(ROOM_W, ROOM_D, floorMat, [0, FLOOR_Y, BACK_Z + ROOM_D * 0.5], 0, -Math.PI / 2);
  addQuad(ROOM_W, ROOM_D, ceilingMat, [0, CEIL_Y, BACK_Z + ROOM_D * 0.5], 0, Math.PI / 2);

  // Architectural Exposed Dark-Walnut Ceiling Beams & Perimeter Cornice
  [-4.4, 0, 4.4].forEach((bx) => {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.34, ROOM_D), darkWalnutMat);
    beam.position.set(bx, CEIL_Y - 0.17, BACK_Z + ROOM_D * 0.5);
    group.add(beam);
  });
  const backCornice = new THREE.Mesh(new THREE.BoxGeometry(ROOM_W, 0.24, 0.22), darkWalnutMat);
  backCornice.position.set(0, CEIL_Y - 0.12, BACK_Z + 0.11);
  group.add(backCornice);

  // Dark walnut baseboards along back & right walls
  const backBaseboard = new THREE.Mesh(new THREE.BoxGeometry(ROOM_W, 0.30, 0.08), darkWalnutMat);
  backBaseboard.position.set(0, FLOOR_Y + 0.15, BACK_Z + 0.04);
  group.add(backBaseboard);
  const rightBaseboard = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.30, ROOM_D), darkWalnutMat);
  rightBaseboard.position.set(RIGHT_X - 0.04, FLOOR_Y + 0.15, BACK_Z + ROOM_D * 0.5);
  group.add(rightBaseboard);

  // =========================================================================
  // 2. LEFT INDUSTRIAL LOFT BRICK WALL WITH 2 REAL 3D CUTOUT WINDOWS (X = LEFT_X)
  // =========================================================================
  // Two tall industrial windows:
  //   Window A (back-left):  z in [-3.15, -0.35], y in [0.08, 4.42]
  //   Window B (front-left): z in [+0.25, +3.05], y in [0.08, 4.42]
  const WIN_Y_BOT = 0.08;
  const WIN_Y_TOP = 4.42;
  const WIN_H = WIN_Y_TOP - WIN_Y_BOT; // 4.34
  const WIN_Y_MID = (WIN_Y_BOT + WIN_Y_TOP) * 0.5;
  const WALL_THICK = 0.34;
  const winWindows = [
    { zMin: -3.15, zMax: -0.35 },
    { zMin: 0.25, zMax: 3.05 },
  ];

  // Solid brick dado below windows (y: FLOOR_Y -> WIN_Y_BOT)
  const dadoH = WIN_Y_BOT - FLOOR_Y;
  const dadoBox = new THREE.Mesh(makeBrickBoxGeo(WALL_THICK, dadoH, ROOM_D, BRICK_DENSITY), brickMat);
  dadoBox.position.set(LEFT_X - WALL_THICK * 0.5, FLOOR_Y + dadoH * 0.5, BACK_Z + ROOM_D * 0.5);
  dadoBox.receiveShadow = false;
  group.add(dadoBox);

  // Solid brick header above windows (y: WIN_Y_TOP -> CEIL_Y)
  const headerH = CEIL_Y - WIN_Y_TOP;
  const headerBox = new THREE.Mesh(makeBrickBoxGeo(WALL_THICK, headerH, ROOM_D, BRICK_DENSITY), brickMat);
  headerBox.position.set(LEFT_X - WALL_THICK * 0.5, WIN_Y_TOP + headerH * 0.5, BACK_Z + ROOM_D * 0.5);
  headerBox.receiveShadow = false;
  group.add(headerBox);

  // Solid vertical brick piers flanking and separating the 2 windows
  const pierSpans: Array<[number, number]> = [
    [BACK_Z, winWindows[0].zMin],          // Back-left corner pier
    [winWindows[0].zMax, winWindows[1].zMin], // Center brick column between windows
    [winWindows[1].zMax, FRONT_Z],         // Front-left brick wall extending past camera
  ];
  pierSpans.forEach(([z0, z1]) => {
    const dz = z1 - z0;
    const pier = new THREE.Mesh(makeBrickBoxGeo(WALL_THICK, WIN_H, dz, BRICK_DENSITY), brickMat);
    pier.position.set(LEFT_X - WALL_THICK * 0.5, WIN_Y_MID, (z0 + z1) * 0.5);
    pier.receiveShadow = false;
    group.add(pier);
  });

  // Real 3D matte-black steel industrial window frames, mullions & deep walnut sills
  winWindows.forEach(({ zMin, zMax }) => {
    const winW = zMax - zMin;
    const zMid = (zMin + zMax) * 0.5;
    const frameX = LEFT_X - WALL_THICK * 0.55;

    // Deep dark-walnut window sill protruding slightly into the room for potted plant & books
    const sill = new THREE.Mesh(new THREE.BoxGeometry(WALL_THICK + 0.24, 0.085, winW + 0.16), walnutMat);
    sill.position.set(LEFT_X - WALL_THICK * 0.5 + 0.10, WIN_Y_BOT + 0.04, zMid);
    sill.receiveShadow = false;
    group.add(sill);

    // Outer steel window casing (top, bottom, left, right)
    const casingD = 0.08;
    const casingT = 0.075;
    const topBar = new THREE.Mesh(new THREE.BoxGeometry(casingD, casingT, winW), steelMat);
    topBar.position.set(frameX, WIN_Y_TOP - casingT * 0.5, zMid);
    group.add(topBar);

    const botBar = new THREE.Mesh(new THREE.BoxGeometry(casingD, casingT, winW), steelMat);
    botBar.position.set(frameX, WIN_Y_BOT + 0.09, zMid);
    group.add(botBar);

    [zMin + casingT * 0.5, zMax - casingT * 0.5].forEach((sideZ) => {
      const sideBar = new THREE.Mesh(new THREE.BoxGeometry(casingD, WIN_H, casingT), steelMat);
      sideBar.position.set(frameX, WIN_Y_MID, sideZ);
      group.add(sideBar);
    });

    // Vertical steel mullions (dividing each window into 3 classic industrial panes wide)
    [1 / 3, 2 / 3].forEach((frac) => {
      const mz = zMin + winW * frac;
      const vMullion = new THREE.Mesh(new THREE.BoxGeometry(0.055, WIN_H, 0.042), steelMat);
      vMullion.position.set(frameX, WIN_Y_MID, mz);
      group.add(vMullion);
    });

    // Horizontal steel transoms (dividing each window into 4 crisp tall panes)
    [0.24, 0.50, 0.76].forEach((frac) => {
      const my = WIN_Y_BOT + 0.08 + (WIN_H - 0.08) * frac;
      const hMullion = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.042, winW), steelMat);
      hMullion.position.set(frameX, my, zMid);
      group.add(hMullion);
    });
  });

  // =========================================================================
  // 3. TWIN FLOOR-TO-CEILING BUILT-IN DARK WALNUT BOOKCASES (LEFT & RIGHT)
  // =========================================================================
  const CASE_W = 2.86;
  const CASE_D = 0.56;
  const CASE_INNER_W = CASE_W - 0.24;
  const CASE_Z_BACK = BACK_Z + 0.02;
  const CASE_Z_CENTER = CASE_Z_BACK + CASE_D * 0.5;
  const SHELF_YS = [0.12, 1.06, 2.02, 2.98, 3.94]; // 5 crisp horizontal shelf tiers

  const buildBuiltInBookcase = (centerX: number) => {
    const bc = new THREE.Group();
    bc.position.set(centerX, 0, 0);

    // Solid recessed dark walnut back panel
    const backPanel = new THREE.Mesh(
      new THREE.BoxGeometry(CASE_W - 0.08, ROOM_H - 0.1, 0.04),
      darkWalnutMat
    );
    backPanel.position.set(0, FLOOR_Y + ROOM_H * 0.5, CASE_Z_BACK + 0.02);
    backPanel.receiveShadow = false;
    bc.add(backPanel);

    // Left & right full-height solid walnut side walls + front architectural pilasters
    [-CASE_W * 0.5 + 0.06, CASE_W * 0.5 - 0.06].forEach((sx) => {
      const side = new THREE.Mesh(new THREE.BoxGeometry(0.12, ROOM_H, CASE_D), walnutMat);
      side.position.set(sx, FLOOR_Y + ROOM_H * 0.5, CASE_Z_CENTER);
      side.receiveShadow = false;
      bc.add(side);

      // Front chamfered pilaster face-frame
      const pilaster = new THREE.Mesh(new THREE.BoxGeometry(0.15, ROOM_H, 0.045), walnutMat);
      pilaster.position.set(sx, FLOOR_Y + ROOM_H * 0.5, CASE_Z_BACK + CASE_D + 0.015);
      bc.add(pilaster);
    });

    // Lower cabinet credenza base below desk level (y: FLOOR_Y -> 0.12)
    const lowerH = SHELF_YS[0] - FLOOR_Y;
    const lowerCabinet = new THREE.Mesh(
      new THREE.BoxGeometry(CASE_W - 0.04, lowerH, CASE_D + 0.04),
      darkWalnutMat
    );
    lowerCabinet.position.set(0, FLOOR_Y + lowerH * 0.5, CASE_Z_CENTER + 0.02);
    bc.add(lowerCabinet);

    // Top crown header fascia meeting the ceiling cornice
    const crownTop = CEIL_Y;
    const crownBot = 4.64;
    const crownH = crownTop - crownBot;
    const crown = new THREE.Mesh(new THREE.BoxGeometry(CASE_W + 0.14, crownH, CASE_D + 0.10), walnutMat);
    crown.position.set(0, crownBot + crownH * 0.5, CASE_Z_CENTER + 0.04);
    bc.add(crown);

    const crownTrim = new THREE.Mesh(new THREE.BoxGeometry(CASE_W + 0.22, 0.09, CASE_D + 0.16), darkWalnutMat);
    crownTrim.position.set(0, crownBot + 0.045, CASE_Z_CENTER + 0.06);
    bc.add(crownTrim);

    // Horizontal walnut shelves + recessed 2700K under-shelf LED strip + warm golden back-panel wash
    SHELF_YS.forEach((sy, idx) => {
      const plank = new THREE.Mesh(new THREE.BoxGeometry(CASE_INNER_W + 0.04, 0.072, CASE_D - 0.04), walnutMat);
      plank.position.set(0, sy - 0.036, CASE_Z_CENTER);
      plank.receiveShadow = false;
      bc.add(plank);

      // Front shadow lip
      const lip = new THREE.Mesh(new THREE.BoxGeometry(CASE_INNER_W + 0.04, 0.024, 0.035), darkWalnutMat);
      lip.position.set(0, sy - 0.072, CASE_Z_BACK + CASE_D - 0.02);
      bc.add(lip);

      // Warm 2700K LED strip tucked under shelves 1..4 (illuminating shelves 0..3 below!)
      if (idx >= 1) {
        const led = new THREE.Mesh(new THREE.BoxGeometry(CASE_INNER_W - 0.12, 0.014, 0.026), ledStripMat);
        led.position.set(0, sy - 0.078, CASE_Z_BACK + CASE_D * 0.62);
        bc.add(led);

        const bayH = sy - SHELF_YS[idx - 1] - 0.07;
        const wash = new THREE.Mesh(
          new THREE.PlaneGeometry(CASE_INNER_W - 0.04, bayH),
          new THREE.MeshBasicMaterial({
            map: shelfWashTex,
            transparent: true,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            opacity: 0.42,
          })
        );
        wash.position.set(0, sy - 0.072 - bayH * 0.5, CASE_Z_BACK + 0.055);
        bc.add(wash);
      }
    });

    // Top bay warm under-crown LED wash (for shelf 4 at y = 3.94)
    const topLed = new THREE.Mesh(new THREE.BoxGeometry(CASE_INNER_W - 0.12, 0.014, 0.026), ledStripMat);
    topLed.position.set(0, crownBot - 0.01, CASE_Z_BACK + CASE_D * 0.62);
    bc.add(topLed);

    const topBayH = crownBot - SHELF_YS[SHELF_YS.length - 1];
    const topWash = new THREE.Mesh(
      new THREE.PlaneGeometry(CASE_INNER_W - 0.04, topBayH),
      new THREE.MeshBasicMaterial({
        map: shelfWashTex,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        opacity: 0.36,
      })
    );
    topWash.position.set(0, crownBot - topBayH * 0.5, CASE_Z_BACK + 0.055);
    bc.add(topWash);

    group.add(bc);
  };

  const LEFT_CASE_X = -3.72;
  const RIGHT_CASE_X = 3.72;
  buildBuiltInBookcase(LEFT_CASE_X);
  buildBuiltInBookcase(RIGHT_CASE_X);

  // =========================================================================
  // 4. CENTER BRICK ALCOVE FLOATING WALNUT SHELVES + ARCHITECTURAL BLUEPRINT
  // =========================================================================
  const centerDecor = createCenterWallDecor({
    walnutMat,
    darkWalnutMat,
    brassMat,
    upperY: 2.02, // Aligns seamlessly with bookcase tier 2!
    lowerY: 1.06, // Aligns seamlessly with bookcase tier 1!
    shelfW: 3.16,
  });
  textures.push(...centerDecor.textures);
  centerDecor.group.position.set(0, 0, BACK_Z + 0.02);
  group.add(centerDecor.group);

  // =========================================================================
  // 5. COZY HANGING EDISON PENDANT LAMP (UPPER-RIGHT) + RIGHT WALL SCONCE
  // =========================================================================
  const pendantX = 3.12;
  const pendantY = 3.42;
  const pendantZ = -3.25;

  const cordLen = CEIL_Y - pendantY;
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, cordLen, 8), steelMat);
  cord.position.set(pendantX, pendantY + cordLen * 0.5, pendantZ);
  group.add(cord);

  const socket = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.044, 0.14, 14), brassMat);
  socket.position.set(pendantX, pendantY + 0.06, pendantZ);
  group.add(socket);

  const bulbGlass = new THREE.Mesh(
    new THREE.SphereGeometry(0.095, 16, 14),
    new THREE.MeshStandardMaterial({
      color: 0xffe4b2,
      emissive: new THREE.Color(0xffa73b),
      emissiveIntensity: 1.65,
      transparent: true,
      opacity: 0.62,
      roughness: 0.15,
    })
  );
  bulbGlass.scale.set(0.86, 1.25, 0.86);
  bulbGlass.position.set(pendantX, pendantY - 0.10, pendantZ);
  group.add(bulbGlass);

  const bulbCore = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.014, 0.055, 6, 10),
    new THREE.MeshBasicMaterial({ color: 0xfff8e2 })
  );
  bulbCore.position.set(pendantX, pendantY - 0.10, pendantZ);
  group.add(bulbCore);

  const pendantHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: pendantHaloTex,
      color: 0xffc66e,
      transparent: true,
      opacity: 0.68,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  pendantHalo.position.set(pendantX, pendantY - 0.10, pendantZ);
  pendantHalo.scale.set(0.95, 0.95, 1);
  group.add(pendantHalo);

  // Architectural Brass Sconce on Right Brick Wall (visible when dragging right)
  const sconceZ = -1.2;
  const sconceY = 2.45;
  const rSconcePlate = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.10, 0.035, 16), brassMat);
  rSconcePlate.rotation.z = Math.PI / 2;
  rSconcePlate.position.set(RIGHT_X - 0.02, sconceY, sconceZ);
  group.add(rSconcePlate);

  const rSconceArm = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.03, 0.03), brassMat);
  rSconceArm.position.set(RIGHT_X - 0.14, sconceY, sconceZ);
  group.add(rSconceArm);

  const rSconceShade = new THREE.Mesh(
    new THREE.CylinderGeometry(0.075, 0.075, 0.28, 16),
    new THREE.MeshStandardMaterial({
      color: 0xffdfaa,
      emissive: new THREE.Color(0xff9d3a),
      emissiveIntensity: 1.15,
      transparent: true,
      opacity: 0.72,
      roughness: 0.25,
    })
  );
  rSconceShade.position.set(RIGHT_X - 0.24, sconceY + 0.08, sconceZ);
  group.add(rSconceShade);

  const rSconceWash = new THREE.Mesh(
    new THREE.PlaneGeometry(2.6, 2.8),
    new THREE.MeshBasicMaterial({
      map: shelfWashTex,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      opacity: 0.45,
    })
  );
  rSconceWash.rotation.y = -Math.PI / 2;
  rSconceWash.position.set(RIGHT_X - 0.025, sconceY - 0.55, sconceZ);
  group.add(rSconceWash);

  // Single lean warm architectural fill light illuminating the back brick wall & twin walnut bookcases
  // (keeps total active lights minimal for 60 FPS GPU & fast Software WebGL shader compilation)
  const roomWarmLight = new THREE.PointLight(0xffb45c, 2.35, 13.5, 1.45);
  roomWarmLight.position.set(0.4, 2.75, -1.95);
  group.add(roomWarmLight);

  // Subtle architectural miniature brass/walnut bookshelf accents so shelves look curated even before GLBs arrive
  const addCuratedShelfAccents = () => {
    // Mini architectural wood scale model on upper-left shelf (y = 2.98) — classic architect loft touch!
    const modelGroup = new THREE.Group();
    modelGroup.position.set(LEFT_CASE_X + 0.15, SHELF_YS[3], CASE_Z_CENTER);
    const basePlinth = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.035, 0.34), darkWalnutMat);
    basePlinth.position.y = 0.018;
    modelGroup.add(basePlinth);
    const balsaMat = new THREE.MeshStandardMaterial({ color: 0x8a6d4f, roughness: 0.84 });
    [
      [-0.18, 0.16, 0.02, 0.18, 0.28, 0.18],
      [0.02, 0.22, -0.02, 0.16, 0.40, 0.20],
      [0.19, 0.12, 0.04, 0.16, 0.20, 0.16],
    ].forEach(([x, y, z, w, h, d]) => {
      const blk = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), balsaMat);
      blk.position.set(x, y, z);
      modelGroup.add(blk);
    });
    group.add(modelGroup);

    // Matching modern wood architectural pavilion model on upper-right shelf (y = 2.98)
    const modelR = new THREE.Group();
    modelR.position.set(RIGHT_CASE_X - 0.42, SHELF_YS[3], CASE_Z_CENTER);
    const plinthR = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.035, 0.34), darkWalnutMat);
    plinthR.position.y = 0.018;
    modelR.add(plinthR);
    [
      [-0.18, 0.18, 0.0, 0.22, 0.32, 0.18],
      [0.08, 0.13, 0.02, 0.26, 0.22, 0.20],
      [0.14, 0.27, -0.02, 0.14, 0.14, 0.16],
    ].forEach(([x, y, z, w, h, d]) => {
      const blk = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), balsaMat);
      blk.position.set(x, y, z);
      modelR.add(blk);
    });
    group.add(modelR);

    // Subtle brass bookends & turned bronze vase on lower shelves
    const vaseL = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.11, 0.34, 18), brassMat);
    vaseL.position.set(LEFT_CASE_X + 0.88, SHELF_YS[0] + 0.17, CASE_Z_CENTER + 0.02);
    group.add(vaseL);
  };
  addCuratedShelfAccents();

  // =========================================================================
  // 6. REAL 3D PROP SLOTS FOR POLY HAVEN / SKETCHFAB GLB MODELS
  // =========================================================================
  const propZ = CASE_Z_CENTER + 0.02;

  // Gold-embossed leather Encyclopedia hero clusters (2 high-detail clusters keep polycount ultra-fast)
  const encyclopediaSlots: PropPlacementSlot[] = [
    { position: new THREE.Vector3(LEFT_CASE_X - 0.85, SHELF_YS[2], propZ), rotationY: 0.0, targetSize: 0.62 },
    { position: new THREE.Vector3(RIGHT_CASE_X - 0.86, SHELF_YS[2], propZ), rotationY: 0.04, targetSize: 0.64 },
  ];

  // Ultra-lean (840-tri) Multi-color Vintage Book rows facing their spines forward with warm dark-academia tones
  const vintageBookSlots: PropPlacementSlot[] = [
    // Left bookcase
    { position: new THREE.Vector3(LEFT_CASE_X - 0.08, SHELF_YS[2], propZ), rotationY: 0.0, targetSize: 0.56, tintHex: 0xa8927b },
    { position: new THREE.Vector3(LEFT_CASE_X + 0.78, SHELF_YS[2], propZ), rotationY: 0.05, targetSize: 0.52, tintHex: 0x8f7b68 },
    { position: new THREE.Vector3(LEFT_CASE_X - 0.78, SHELF_YS[1], propZ), rotationY: -0.04, targetSize: 0.58, tintHex: 0x9b846e },
    { position: new THREE.Vector3(LEFT_CASE_X + 0.82, SHELF_YS[1], propZ), rotationY: 0.04, targetSize: 0.55, tintHex: 0x867462 },
    { position: new THREE.Vector3(LEFT_CASE_X - 0.78, SHELF_YS[0], propZ), rotationY: -0.02, targetSize: 0.58, tintHex: 0x96806a },
    { position: new THREE.Vector3(LEFT_CASE_X + 0.02, SHELF_YS[0], propZ), rotationY: 0.03, targetSize: 0.56, tintHex: 0xa58f79 },
    { position: new THREE.Vector3(LEFT_CASE_X - 0.86, SHELF_YS[3], propZ), rotationY: 0.02, targetSize: 0.50, tintHex: 0x8f7a67 },
    // Right bookcase
    { position: new THREE.Vector3(RIGHT_CASE_X + 0.74, SHELF_YS[2], propZ), rotationY: -0.04, targetSize: 0.56, tintHex: 0x9c8671 },
    { position: new THREE.Vector3(RIGHT_CASE_X - 0.84, SHELF_YS[1], propZ), rotationY: 0.04, targetSize: 0.58, tintHex: 0x8a7664 },
    { position: new THREE.Vector3(RIGHT_CASE_X + 0.82, SHELF_YS[1], propZ), rotationY: -0.03, targetSize: 0.54, tintHex: 0xa38d77 },
    { position: new THREE.Vector3(RIGHT_CASE_X - 0.75, SHELF_YS[0], propZ), rotationY: 0.02, targetSize: 0.56, tintHex: 0x8c7866 },
    { position: new THREE.Vector3(RIGHT_CASE_X + 0.10, SHELF_YS[0], propZ), rotationY: 0.0, targetSize: 0.56, tintHex: 0x9a846f },
    { position: new THREE.Vector3(RIGHT_CASE_X + 0.82, SHELF_YS[0], propZ), rotationY: 0.05, targetSize: 0.52, tintHex: 0x857362 },
  ];

  // Real Poly Haven Vintage Rangefinder Cameras (signature Midnight Atelier prop on shelves!)
  const cameraSlots: PropPlacementSlot[] = [
    { position: new THREE.Vector3(LEFT_CASE_X + 0.06, SHELF_YS[1], propZ + 0.04), rotationY: -0.35, targetSize: 0.42 },
    { position: new THREE.Vector3(RIGHT_CASE_X + 0.02, SHELF_YS[2], propZ + 0.04), rotationY: 0.42, targetSize: 0.44 },
  ];

  // Real Poly Haven Potted Plants (on left rainy window sill + upper bookcases!)
  const plantSlots: PropPlacementSlot[] = [
    { position: new THREE.Vector3(LEFT_X - 0.05, WIN_Y_BOT + 0.085, 1.35), rotationY: 0.6, targetSize: 0.56 },
    { position: new THREE.Vector3(LEFT_CASE_X + 0.92, SHELF_YS[3], propZ + 0.02), rotationY: 0.8, targetSize: 0.46 },
    { position: new THREE.Vector3(RIGHT_CASE_X + 0.56, SHELF_YS[3], propZ + 0.02), rotationY: -1.2, targetSize: 0.48 },
  ];

  const baseBrickColor = new THREE.Color(0x5c463a);
  const stormBrickColor = new THREE.Color(0x88a4cc);

  const updateAtmosphere = (elapsedSec: number, lightningFlash: number) => {
    // Gentle organic incandescent breathing on the hanging right Edison pendant
    const flicker = 0.95 + Math.sin(elapsedSec * 7.2) * 0.025 + Math.sin(elapsedSec * 15.8) * 0.015;
    pendantHalo.material.opacity = 0.72 * flicker;
    roomWarmLight.intensity = 2.35 * flicker;

    // Subtle cool blue-white storm tint on the real 3D brick walls during lightning strikes
    brickMat.color.lerpColors(baseBrickColor, stormBrickColor, lightningFlash * 0.46);
  };

  return {
    group,
    textures,
    windowConfig: {
      windowX: LEFT_X - WALL_THICK - 0.04,
      windowZCenter: (winWindows[0].zMin + winWindows[1].zMax) * 0.5,
      windowYCenter: WIN_Y_MID,
      windowWidth: winWindows[1].zMax - winWindows[0].zMin + 0.8,
      windowHeight: WIN_H + 0.6,
    },
    updateAtmosphere,
    populateEncyclopedias: (src) => {
      const slots = lowPolyMode ? encyclopediaSlots.slice(0, 1) : encyclopediaSlots;
      slots.forEach((slot) => placeClonedProp(group, src, slot));
    },
    populateVintageBooks: (src) => {
      const slots = lowPolyMode ? vintageBookSlots.slice(0, 4) : vintageBookSlots;
      slots.forEach((slot) => placeClonedProp(group, src, slot));
    },
    populateVintageCameras: (src) => {
      const slots = lowPolyMode ? cameraSlots.slice(0, 1) : cameraSlots;
      slots.forEach((slot) => placeClonedProp(group, src, slot));
    },
    populatePlants: (src) => {
      const slots = lowPolyMode ? plantSlots.slice(0, 1) : plantSlots;
      slots.forEach((slot) => placeClonedProp(group, src, slot));
    },
  };
}
