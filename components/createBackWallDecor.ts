import * as THREE from "three";

export interface BackWallDecorResult {
  group: THREE.Group;
  textures: THREE.Texture[];
}

/**
 * Generates a dark architectural blueprint / night-atelier wireframe graphic canvas
 * for the horizontal landscape art frame resting on the upper center walnut shelf.
 * Gives an upscale creative developer & 3D studio accent without any portrait/altar vibe.
 */
function createArchitecturalBlueprintTexture(): THREE.CanvasTexture {
  const w = 768;
  const h = 512;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;

  // Deep obsidian-midnight architectural paper background (no flat bright grey box!)
  const bg = ctx.createRadialGradient(w * 0.5, h * 0.45, 40, w * 0.5, h * 0.5, w * 0.65);
  bg.addColorStop(0, "#101520");
  bg.addColorStop(0.6, "#090c14");
  bg.addColorStop(1, "#05070c");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle architectural drafting grid
  ctx.strokeStyle = "rgba(210, 168, 98, 0.06)";
  ctx.lineWidth = 1;
  for (let x = 48; x < w - 48; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 40);
    ctx.lineTo(x, h - 40);
    ctx.stroke();
  }
  for (let y = 40; y < h - 40; y += 32) {
    ctx.beginPath();
    ctx.moveTo(48, y);
    ctx.lineTo(w - 48, y);
    ctx.stroke();
  }

  // Outer fine antique-gold architectural border
  ctx.strokeStyle = "rgba(210, 168, 98, 0.48)";
  ctx.lineWidth = 2;
  ctx.strokeRect(32, 32, w - 64, h - 64);
  ctx.strokeStyle = "rgba(210, 168, 98, 0.18)";
  ctx.lineWidth = 1;
  ctx.strokeRect(42, 42, w - 84, h - 84);

  // Minimalist golden architectural wireframe pavilion & orbital geometry (3D studio motif)
  const cx = w * 0.5;
  const cy = h * 0.51;
  ctx.strokeStyle = "rgba(232, 198, 134, 0.68)";
  ctx.lineWidth = 1.6;

  // Concentric astrolabe / orbital circles
  [126, 94, 58].forEach((r, idx) => {
    ctx.beginPath();
    ctx.setLineDash(idx === 1 ? [6, 6] : []);
    ctx.arc(cx, cy - 10, r, 0, Math.PI * 2);
    ctx.stroke();
  });
  ctx.setLineDash([]);

  // Perspective wireframe grid arcs (latitude/longitude sphere lines)
  ctx.strokeStyle = "rgba(232, 198, 134, 0.42)";
  ctx.lineWidth = 1.2;
  [0.34, 0.66].forEach((rx) => {
    ctx.beginPath();
    ctx.ellipse(cx, cy - 10, 94 * rx, 94, 0, 0, Math.PI * 2);
    ctx.stroke();
  });
  ctx.beginPath();
  ctx.ellipse(cx, cy - 10, 94, 32, -0.22, 0, Math.PI * 2);
  ctx.stroke();

  // Architectural skyline / elevation silhouette lines below orbital motif
  ctx.strokeStyle = "rgba(232, 198, 134, 0.55)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(86, cy + 116);
  ctx.lineTo(w - 86, cy + 116);
  ctx.stroke();

  const towers = [
    [130, 56, 36],
    [176, 92, 42],
    [232, 68, 34],
    [504, 72, 36],
    [552, 98, 42],
    [606, 54, 34],
  ];
  ctx.strokeStyle = "rgba(218, 184, 118, 0.34)";
  ctx.lineWidth = 1.2;
  for (const [tx, th, tw] of towers) {
    ctx.strokeRect(tx, cy + 116 - th, tw, th);
  }

  // Subtle top & bottom blueprint typography
  ctx.fillStyle = "rgba(236, 206, 148, 0.72)";
  ctx.font = "600 13px 'Courier New', monospace";
  ctx.textAlign = "center";
  ctx.fillText("MIDNIGHT ATELIER  ·  ARCHITECTURAL STUDY NO. 04", cx, 68);
  ctx.fillStyle = "rgba(210, 180, 126, 0.55)";
  ctx.font = "500 11px 'Courier New', monospace";
  ctx.fillText("FULL-STACK  ·  INTERACTIVE 3D  ·  SYSTEM DESIGN", cx, h - 54);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Generates a rich dark-walnut wood-grain CanvasTexture so the 3D floating shelves
 * and wooden desk box match the warm handcrafted cabinetry of the left & right bookcases.
 */
function createWalnutWoodTexture(): THREE.CanvasTexture {
  const w = 512;
  const h = 128;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;

  const base = ctx.createLinearGradient(0, 0, w, 0);
  base.addColorStop(0, "#382114");
  base.addColorStop(0.35, "#462918");
  base.addColorStop(0.7, "#361f13");
  base.addColorStop(1, "#412516");
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, w, h);

  // Fine organic wood-grain fibers
  for (let i = 0; i < 64; i++) {
    const y = (i / 64) * h;
    ctx.strokeStyle = i % 3 === 0 ? "rgba(22, 10, 4, 0.34)" : "rgba(110, 68, 38, 0.16)";
    ctx.lineWidth = 1 + (i % 2);
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(
      w * 0.33,
      y + Math.sin(i * 0.7) * 5,
      w * 0.66,
      y - Math.cos(i * 0.5) * 4,
      w,
      y + Math.sin(i * 0.4) * 2
    );
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

/**
 * Generates a soft warm amber downward wall-wash texture emitted beneath each walnut shelf,
 * matching the exact warm under-shelf LED glow of the left & right built-in bookcases.
 */
function createWarmShelfWashTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, "rgba(255, 162, 66, 0.70)");
  grad.addColorStop(0.24, "rgba(218, 114, 30, 0.32)");
  grad.addColorStop(0.62, "rgba(130, 58, 14, 0.09)");
  grad.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  // Soft horizontal edge feathering so the warm light fades smoothly at left & right shelf tips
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

/**
 * Builds balanced, real 3D Midnight Atelier floating walnut shelving + warm under-shelf LED glow +
 * minimalist architectural study decor to mount cleanly on the flat 90-degree center brick alcove
 * between the two built-in floor-to-ceiling walnut bookcases.
 */
export function createCenterWallDecor(options?: {
  walnutMat?: THREE.MeshStandardMaterial;
  darkWalnutMat?: THREE.MeshStandardMaterial;
  brassMat?: THREE.MeshStandardMaterial;
  steelMat?: THREE.MeshStandardMaterial;
  upperY?: number;
  lowerY?: number;
  shelfW?: number;
  ceilY?: number;
}): BackWallDecorResult {
  const group = new THREE.Group();
  const textures: THREE.Texture[] = [];

  const washTex = createWarmShelfWashTexture();
  const blueprintTex = createArchitecturalBlueprintTexture();
  textures.push(washTex, blueprintTex);

  let walnutMat = options?.walnutMat;
  let darkWalnutMat = options?.darkWalnutMat;
  if (!walnutMat || !darkWalnutMat) {
    const walnutTex = createWalnutWoodTexture();
    textures.push(walnutTex);
    walnutMat =
      walnutMat ??
      new THREE.MeshStandardMaterial({
        map: walnutTex,
        color: 0xd6bfa8,
        roughness: 0.62,
        metalness: 0.05,
      });
    darkWalnutMat =
      darkWalnutMat ??
      new THREE.MeshStandardMaterial({
        map: walnutTex,
        color: 0x8a705a,
        roughness: 0.72,
        metalness: 0.05,
      });
  }
  const brassMat =
    options?.brassMat ??
    new THREE.MeshStandardMaterial({
      color: 0xa07e42,
      roughness: 0.36,
      metalness: 0.86,
      envMapIntensity: 0.72,
    });
  const darkBronzeMat = new THREE.MeshStandardMaterial({
    color: 0x5c4628,
    roughness: 0.46,
    metalness: 0.76,
    envMapIntensity: 0.55,
  });
  const ledStripMat = new THREE.MeshBasicMaterial({
    color: 0xd88836,
  });

  const scaleHorizontalWoodBox = (
    w: number,
    h: number,
    d: number,
    offsetU = 0,
    offsetV = 0
  ) => {
    const geo = new THREE.BoxGeometry(w, h, d);
    const uv = geo.attributes.uv;
    const rep = 0.45;
    const dims: Array<[number, number]> = [
      [d, h],
      [d, h],
      [w, d],
      [w, d],
      [w, h],
      [w, h],
    ];
    for (let f = 0; f < 6; f++) {
      const [fw, fh] = dims[f];
      for (let v = 0; v < 4; v++) {
        const idx = f * 4 + v;
        uv.setXY(
          idx,
          uv.getX(idx) * fw * rep + offsetU,
          uv.getY(idx) * fh * rep + offsetV
        );
      }
    }
    uv.needsUpdate = true;
    geo.setAttribute("uv2", uv);
    return geo;
  };

  const buildFloatingShelf = (yPos: number, width: number, depth = 0.38, seed = 0) => {
    const shelfGroup = new THREE.Group();
    shelfGroup.position.set(0, yPos, depth * 0.5);

    // Solid weathered-timber plank with true horizontal grain scale
    const plank = new THREE.Mesh(
      scaleHorizontalWoodBox(width, 0.094, depth, seed * 0.27, seed * 0.33),
      walnutMat
    );
    shelfGroup.add(plank);

    // Subtle dark recessed trim bevel
    const lip = new THREE.Mesh(
      scaleHorizontalWoodBox(width + 0.02, 0.022, depth + 0.015, seed * 0.19, 0.5),
      darkWalnutMat
    );
    lip.position.y = -0.045;
    shelfGroup.add(lip);

    // Subtle aged-bronze brackets supporting the shelf flush against the brick wall (low glare)
    [-width * 0.36, width * 0.36].forEach((bx) => {
      const vert = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.20, 0.022), darkBronzeMat);
      vert.position.set(bx, -0.135, -depth * 0.5 + 0.018);
      shelfGroup.add(vert);

      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.022, depth * 0.74), darkBronzeMat);
      arm.position.set(bx, -0.054, -depth * 0.08);
      shelfGroup.add(arm);
    });

    // Warm recessed under-shelf amber LED diffuser strip
    const led = new THREE.Mesh(new THREE.BoxGeometry(width - 0.24, 0.010, 0.022), ledStripMat);
    led.position.set(0, -0.05, -depth * 0.30);
    shelfGroup.add(led);

    // Soft moody amber downward brick-wall light wash (restrained so real 3D raking lights sculpt the masonry)
    const wash = new THREE.Mesh(
      new THREE.PlaneGeometry(width + 0.42, 0.95),
      new THREE.MeshBasicMaterial({
        map: washTex,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        opacity: 0.19,
      })
    );
    wash.position.set(0, -0.54, -depth * 0.5 + 0.015);
    shelfGroup.add(wash);

    return shelfGroup;
  };

  // Two clean horizontal walnut shelves positioned harmoniously inside the 1440x900 & 21:9 view frame
  const upperY = options?.upperY ?? 1.92;
  const lowerY = options?.lowerY ?? 0.88;
  const shelfW = options?.shelfW ?? 3.1;
  group.add(buildFloatingShelf(upperY, shelfW, 0.38, 1));
  group.add(buildFloatingShelf(lowerY, shelfW, 0.38, 2));

  // --- UPPER SHELF DECOR (Warm handcrafted walnut, leather & brass matching flanking bookcases) ---
  // 1. Center horizontal moody dark-framed architectural wireframe study leaning gently on upper shelf
  const artGroup = new THREE.Group();
  artGroup.position.set(0.0, upperY + 0.45, 0.14);
  artGroup.rotation.x = -0.07;

  const frameOuter = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.86, 0.055), darkWalnutMat);
  artGroup.add(frameOuter);

  // Thin recessed antique-bronze inner fillet (replaces bright white-looking outline!)
  const brassTrim = new THREE.Mesh(new THREE.BoxGeometry(1.20, 0.74, 0.058), darkBronzeMat);
  artGroup.add(brassTrim);

  const blueprintPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(1.16, 0.70),
    new THREE.MeshStandardMaterial({
      map: blueprintTex,
      roughness: 0.62,
      metalness: 0.04,
      envMapIntensity: 0.20,
    })
  );
  blueprintPlane.position.z = 0.032;
  artGroup.add(blueprintPlane);
  group.add(artGroup);

  // 2. Left of upper shelf: classic leather-bound monographs with embossed gold spine bands
  const bookColors = [0x4c1d1a, 0x2b1d15, 0x1b3326, 0x1d273b];
  const bookSpecs = [
    { x: -1.24, h: 0.41, w: 0.076, tilt: 0 },
    { x: -1.15, h: 0.37, w: 0.070, tilt: 0 },
    { x: -1.07, h: 0.43, w: 0.074, tilt: 0 },
    { x: -0.95, h: 0.35, w: 0.064, tilt: -0.17 },
  ];
  bookSpecs.forEach((b, i) => {
    const bookGroup = new THREE.Group();
    bookGroup.position.set(b.x, upperY + 0.044 + b.h * 0.5, 0.18);
    bookGroup.rotation.z = b.tilt;

    const mat = new THREE.MeshStandardMaterial({
      color: bookColors[i % bookColors.length],
      roughness: 0.72,
      metalness: 0.06,
    });
    const book = new THREE.Mesh(new THREE.BoxGeometry(b.w, b.h, 0.24), mat);
    bookGroup.add(book);

    // Delicate gold-foil spine bands facing the viewer (+Z)
    [-b.h * 0.28, b.h * 0.24].forEach((bandY) => {
      const band = new THREE.Mesh(new THREE.BoxGeometry(b.w * 0.86, 0.014, 0.008), brassMat);
      band.position.set(0, bandY, 0.122);
      bookGroup.add(band);
    });
    group.add(bookGroup);
  });

  // 3. Right of upper shelf: warm smoked-glass Edison table lantern (HDR filament blooms softly in bokeh!)
  const lanternBase = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.125, 0.055, 20), darkBronzeMat);
  lanternBase.position.set(1.04, upperY + 0.072, 0.20);
  group.add(lanternBase);

  const lanternCap = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.105, 0.036, 20), darkBronzeMat);
  lanternCap.position.set(1.04, upperY + 0.38, 0.20);
  group.add(lanternCap);

  const lanternGlass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.088, 0.092, 0.27, 20),
    new THREE.MeshStandardMaterial({
      color: 0xffba66,
      emissive: new THREE.Color(0xff841c),
      emissiveIntensity: 1.85,
      roughness: 0.22,
      metalness: 0.1,
      transparent: true,
      opacity: 0.56,
    })
  );
  lanternGlass.position.set(1.04, upperY + 0.23, 0.20);
  group.add(lanternGlass);

  const lanternCore = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.018, 0.075, 6, 10),
    new THREE.MeshBasicMaterial({ color: 0xffecc2 })
  );
  lanternCore.position.set(1.04, upperY + 0.21, 0.20);
  group.add(lanternCore);

  const vesselMat = new THREE.MeshStandardMaterial({
    color: 0x241913,
    roughness: 0.48,
    metalness: 0.55,
    envMapIntensity: 0.35,
  });
  const vesselBody = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.088, 0.22, 20), vesselMat);
  vesselBody.position.set(1.30, upperY + 0.155, 0.18);
  group.add(vesselBody);
  const vesselRim = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.008, 8, 20), darkBronzeMat);
  vesselRim.rotation.x = Math.PI / 2;
  vesselRim.position.set(1.30, upperY + 0.265, 0.18);
  group.add(vesselRim);

  // --- LOWER SHELF DECOR (Warm leather folios, brass instruments & walnut keepsake box) ---
  // Left horizontal stack of 2 large leather design monographs
  const flatBook1 = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.068, 0.32),
    new THREE.MeshStandardMaterial({ color: 0x3f2217, roughness: 0.72 })
  );
  flatBook1.position.set(-0.98, lowerY + 0.078, 0.20);
  flatBook1.rotation.y = 0.06;
  group.add(flatBook1);

  const flatBook2 = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.056, 0.28),
    new THREE.MeshStandardMaterial({ color: 0x1e2c3f, roughness: 0.70 })
  );
  flatBook2.position.set(-0.96, lowerY + 0.14, 0.20);
  flatBook2.rotation.y = -0.05;
  group.add(flatBook2);

  // Subtle brass geometric polyhedron accent resting atop the monograph stack
  const poly = new THREE.Mesh(new THREE.IcosahedronGeometry(0.095, 0), brassMat);
  poly.position.set(-0.94, lowerY + 0.248, 0.20);
  poly.rotation.set(0.4, 0.7, 0.2);
  group.add(poly);

  // Right side of lower shelf: walnut keepsake box with brass lid seam & clasp + brass astrolabe ring
  const keepsakeBox = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.17, 0.28), walnutMat);
  keepsakeBox.position.set(1.04, lowerY + 0.13, 0.20);
  group.add(keepsakeBox);

  const boxLidTrim = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.012, 0.29), brassMat);
  boxLidTrim.position.set(1.04, lowerY + 0.175, 0.20);
  group.add(boxLidTrim);

  const boxClasp = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.042, 0.018), brassMat);
  boxClasp.position.set(1.04, lowerY + 0.165, 0.345);
  group.add(boxClasp);

  const ringBase = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.04, 16), brassMat);
  ringBase.position.set(0.50, lowerY + 0.064, 0.22);
  group.add(ringBase);

  const astroRing = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.014, 10, 28), brassMat);
  astroRing.position.set(0.50, lowerY + 0.234, 0.22);
  astroRing.rotation.y = -0.3;
  group.add(astroRing);

  // Subtle warm brass wall sconce bar centered above the upper shelf for balanced ceiling-to-shelf glow
  const sconceBar = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.84, 12), brassMat);
  sconceBar.rotation.z = Math.PI / 2;
  sconceBar.position.set(0, upperY + 1.06, 0.24);
  group.add(sconceBar);

  const sconceMount = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.04, 14), brassMat);
  sconceMount.rotation.x = Math.PI / 2;
  sconceMount.position.set(0, upperY + 1.06, 0.02);
  group.add(sconceMount);

  const sconceArm = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.028, 0.24), brassMat);
  sconceArm.position.set(0, upperY + 1.06, 0.12);
  group.add(sconceArm);

  // Authentic vintage industrial loft 3D hardware: dark-iron electrical conduit pipe & clamp straps
  // running vertically from the brass picture-light rosette up into the ceiling cornice + lower dado rail
  const ironMat =
    options?.steelMat ??
    new THREE.MeshStandardMaterial({
      color: 0x16181c,
      roughness: 0.52,
      metalness: 0.78,
    });
  const conduitTopY = (options?.ceilY ?? 5.15) - 0.14;
  const conduitBotY = upperY + 1.06;
  const conduitH = Math.max(0.4, conduitTopY - conduitBotY);
  const conduitPipe = new THREE.Mesh(
    new THREE.CylinderGeometry(0.016, 0.016, conduitH, 10),
    ironMat
  );
  conduitPipe.position.set(0, conduitBotY + conduitH * 0.5, 0.022);
  group.add(conduitPipe);

  // Cast-iron wall mounting clamps along the vertical conduit
  [0.35, 0.72].forEach((frac) => {
    const clamp = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.028, 0.036), ironMat);
    clamp.position.set(0, conduitBotY + conduitH * frac, 0.02);
    group.add(clamp);
  });

  // Architectural weathered-timber horizontal wainscot dado rail spanning the lower center alcove
  const dadoRail = new THREE.Mesh(scaleHorizontalWoodBox(4.42, 0.09, 0.065, 0.12, 0.22), darkWalnutMat);
  dadoRail.position.set(0, 0.44, 0.032);
  group.add(dadoRail);

  const dadoCap = new THREE.Mesh(scaleHorizontalWoodBox(4.42, 0.032, 0.088, 0.38, 0.64), walnutMat);
  dadoCap.position.set(0, 0.495, 0.042);
  group.add(dadoCap);

  const sconceWash = new THREE.Mesh(
    new THREE.PlaneGeometry(2.7, 1.25),
    new THREE.MeshBasicMaterial({
      map: washTex,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      opacity: 0.18,
    })
  );
  sconceWash.position.set(0, upperY + 0.38, 0.015);
  group.add(sconceWash);

  return { group, textures };
}
