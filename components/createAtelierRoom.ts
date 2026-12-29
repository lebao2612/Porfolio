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
  /** Populate built-in walnut bookcases, window sill & real lighting fixtures once GLBs finish loading */
  populateEncyclopedias: (sourceModel: THREE.Object3D) => void;
  populateVintageBooks: (sourceModel: THREE.Object3D) => void;
  populateVintageCameras: (sourceModel: THREE.Object3D) => void;
  populatePlants: (sourceModel: THREE.Object3D) => void;
  attachCeilingPendant: (sourceModel: THREE.Object3D) => void;
  attachWallSconce: (sourceModel: THREE.Object3D) => void;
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
  // Restrained pale antique candlelight (champagne-gold, zero bright orange flood!)
  grad.addColorStop(0, "rgba(232, 198, 138, 0.46)");
  grad.addColorStop(0.24, "rgba(182, 138, 82, 0.20)");
  grad.addColorStop(0.62, "rgba(96, 68, 38, 0.05)");
  grad.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  ctx.globalCompositeOperation = "destination-in";
  const hMask = ctx.createLinearGradient(0, 0, 256, 0);
  hMask.addColorStop(0, "rgba(0,0,0,0)");
  hMask.addColorStop(0.14, "rgba(0,0,0,1)");
  hMask.addColorStop(0.86, "rgba(0,0,0,1)");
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
  const g = ctx.createRadialGradient(64, 64, 3, 64, 64, 62);
  g.addColorStop(0, "rgba(246, 224, 178, 0.78)");
  g.addColorStop(0.30, "rgba(214, 168, 98, 0.28)");
  g.addColorStop(0.65, "rgba(148, 104, 52, 0.07)");
  g.addColorStop(1, "rgba(120, 82, 36, 0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Pure smooth radial glow texture for wall sconces (fades cleanly to 0 well inside
 * the quad bounds so there is NEVER a rectangular cut edge on the brick wall).
 */
function createRadialWallGlowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  const g = ctx.createRadialGradient(128, 128, 4, 128, 128, 124);
  g.addColorStop(0, "rgba(235, 198, 134, 0.44)");
  g.addColorStop(0.28, "rgba(186, 138, 76, 0.20)");
  g.addColorStop(0.60, "rgba(108, 72, 34, 0.05)");
  g.addColorStop(0.86, "rgba(62, 40, 18, 0.01)");
  g.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Soft nocturnal silver-slate mist veil texture that lingers delicately inside the deep room
 * recesses, bridging the billowing mist loading curtain into the 3D Midnight Atelier space.
 */
function createIndoorMistTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  const puffs = [
    [128, 128, 112, 0.34],
    [82, 138, 78, 0.24],
    [174, 118, 82, 0.22],
    [118, 92, 68, 0.18],
    [146, 156, 72, 0.18],
  ] as const;
  for (const [cx, cy, rad, alpha] of puffs) {
    const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, rad);
    g.addColorStop(0, `rgba(188, 206, 232, ${alpha})`);
    g.addColorStop(0.45, `rgba(142, 164, 198, ${alpha * 0.42})`);
    g.addColorStop(1, "rgba(110, 132, 168, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
  }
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
      const isWhitePot =
        child.name.toLowerCase().includes("pot") ||
        child.parent?.name.toLowerCase().includes("pot");
      if (slot.tintHex !== undefined || isWhitePot) {
        const targetTint = isWhitePot ? 0x453b34 : slot.tintHex!;
        if (Array.isArray(child.material)) {
          child.material = child.material.map((m) => {
            const c = m.clone();
            if (c instanceof THREE.MeshStandardMaterial) {
              c.color.setHex(targetTint);
              c.roughness = isWhitePot ? 0.86 : c.roughness;
              c.envMapIntensity = 0.25;
            }
            return c;
          });
        } else if (child.material instanceof THREE.MeshStandardMaterial) {
          const c = child.material.clone();
          c.color.setHex(targetTint);
          c.roughness = isWhitePot ? 0.86 : c.roughness;
          c.envMapIntensity = 0.25;
          child.material = c;
        }
      } else {
        const mats = Array.isArray(child.material) ? child.material : [child.material];
        mats.forEach((m) => {
          if (m instanceof THREE.MeshStandardMaterial) {
            m.envMapIntensity = 0.28;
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

/**
 * Scales BoxGeometry UVs proportionally to real-world dimensions AND aligns wood grain
 * accurately along the requested timber axis ("x" horizontal plank, "y" vertical column/beadboard,
 * "z" depth-aligned beam/sill) with deterministic per-piece UV offsets so no two shelves repeat identically.
 * (Assumes source weathered wood plank texture has grain running horizontally along U.)
 */
function makeWoodBoxGeo(
  w: number,
  h: number,
  d: number,
  grainAxis: "x" | "y" | "z" = "x",
  repeatsPerMeter = 0.44,
  offsetU = 0,
  offsetV = 0
): THREE.BoxGeometry {
  const geo = new THREE.BoxGeometry(w, h, d);
  const uv = geo.attributes.uv;
  // BoxGeometry face order: 0:+X (d x h), 1:-X (d x h), 2:+Y (w x d), 3:-Y (w x d), 4:+Z (w x h), 5:-Z (w x h)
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
    // Rotate UVs 90 degrees when timber grain must run along the face's local vertical axis (fh)
    const rotate90 =
      (grainAxis === "y" && (f === 0 || f === 1 || f === 4 || f === 5)) ||
      (grainAxis === "z" && (f === 2 || f === 3));
    for (let v = 0; v < 4; v++) {
      const idx = f * 4 + v;
      const u0 = uv.getX(idx);
      const v0 = uv.getY(idx);
      if (rotate90) {
        uv.setXY(
          idx,
          v0 * fh * repeatsPerMeter + offsetU,
          u0 * fw * repeatsPerMeter + offsetV
        );
      } else {
        uv.setXY(
          idx,
          u0 * fw * repeatsPerMeter + offsetU,
          v0 * fh * repeatsPerMeter + offsetV
        );
      }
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
    normalScale: new THREE.Vector2(2.35, 2.35),
    roughnessMap: brickArm,
    aoMap: brickArm,
    aoMapIntensity: 0.96,
    color: 0x6b5244, // Aged antique umber-terracotta base; modulated by world-space vintage patina shader below
    roughness: 0.92,
    metalness: 0.02,
    envMapIntensity: 0.22,
  });

  // World-space Aged Vintage Brick & Worn Limewash Patina Shader:
  // - Softly tames harsh digital photo crispness on the brick diffuse map ONLY while preserving
  //   razor-sharp 3D normal-map relief so raking warm lights sculpt physical mortar & brick depth.
  // - Breaks 100% of texture tile repetition via lightweight world-space weathering, faded limewash
  //   plaster patches, soot/age gradients near ceiling beams & baseboards, and true 3D architectural AO
  //   along the bookcase recesses, floating walnut shelves, and 90-degree room corners!
  brickMat.customProgramCacheKey = () =>
    lowPolyMode ? "midnight-atelier-vintage-brick-lite-v2" : "midnight-atelier-vintage-brick-v2";
  brickMat.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        `#include <common>
        varying vec3 vAtelierWorldPos;`
      )
      .replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
        vAtelierWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
        varying vec3 vAtelierWorldPos;

        // Ultra-fast trigonometric world-space patina field (zero expensive 3D lattice loops on mobile/CPU!)
        float atelierPatinaWave(vec3 p) {
          float w1 = sin(p.x * 1.15 + p.z * 0.85) * cos(p.y * 0.92 - p.x * 0.48);
          float w2 = sin(p.x * 2.65 - p.y * 1.75 + p.z * 1.95) * cos(p.y * 2.35 + p.z * 1.35);
          float w3 = sin(p.x * 5.40 + p.y * 4.10 - p.z * 4.65);
          return clamp(0.5 + w1 * 0.28 + w2 * 0.16 + w3 * 0.08, 0.0, 1.0);
        }`
      )
      .replace(
        "#include <map_fragment>",
        `float atelierMacroAge = atelierPatinaWave(vAtelierWorldPos * 0.55);
        #ifdef USE_MAP
          // Subtle micro-softening on brick COLOR only (removes flat pasted-JPG pixel harshness
          // while brick normalMap stays crisp for physical 3D lighting & mortar grooves!)
          vec2 bTap = vec2(0.0064, 0.0064);
          vec4 cCenter = texture2D( map, vMapUv );
          vec4 cSoft = ${
            lowPolyMode
              ? `(texture2D( map, vMapUv + bTap ) + texture2D( map, vMapUv - bTap )) * 0.5`
              : `(
                  texture2D( map, vMapUv + vec2( bTap.x,  bTap.y) ) +
                  texture2D( map, vMapUv + vec2(-bTap.x,  bTap.y) ) +
                  texture2D( map, vMapUv + vec2( bTap.x, -bTap.y) ) +
                  texture2D( map, vMapUv + vec2(-bTap.x, -bTap.y) )
                ) * 0.25`
          };
          vec4 sampledDiffuseColor = mix( cCenter, cSoft, 0.68 );
          #ifdef DECODE_VIDEO_TEXTURE
            sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
          #endif

          // World-space antique weathering (eliminates tiled wallpaper look completely)
          float mediumWear = atelierPatinaWave(vAtelierWorldPos * 1.35 + vec3(2.4, 1.1, 3.7));
          float verticalStreak = atelierPatinaWave(vec3(vAtelierWorldPos.x * 2.2, vAtelierWorldPos.y * 0.36, vAtelierWorldPos.z * 2.2));

          // Desaturate raw digital brick red into warm, faded sepia-clay vintage tones
          float brickLum = dot(sampledDiffuseColor.rgb, vec3(0.299, 0.587, 0.114));
          vec3 vintageClay = mix(sampledDiffuseColor.rgb, vec3(brickLum * 1.07, brickLum * 0.91, brickLum * 0.77), 0.58);

          // Course-to-course aged tint variation + vertical rain/smoke age patina
          vec3 patinaTint = mix(vec3(0.72, 0.64, 0.57), vec3(1.14, 0.98, 0.84), atelierMacroAge);
          patinaTint *= mix(0.84, 1.06, verticalStreak);
          vintageClay *= patinaTint;

          // Patchy worn antique limewash / distressed loft plaster clinging across aged masonry & mortar
          float limeField = atelierMacroAge * 0.60 + mediumWear * 0.42 + verticalStreak * 0.16;
          float limePatch = smoothstep(0.54, 0.79, limeField);
          float mortarCatch = smoothstep(0.45, 0.14, brickLum);
          float limeMask = clamp(limePatch * (0.36 + mortarCatch * 0.44) + mortarCatch * 0.22 * mediumWear, 0.0, 0.62);
          vec3 agedLimewash = vec3(0.50, 0.43, 0.35) * (0.86 + 0.22 * mediumWear);
          vintageClay = mix(vintageClay, agedLimewash, limeMask);

          // Subtle time-worn soot & age darkening near ceiling cornice & lower wainscot
          float ceilingSoot = smoothstep(3.15, 5.10, vAtelierWorldPos.y);
          float lowerAge = 1.0 - smoothstep(-0.2, 1.05, vAtelierWorldPos.y);
          vintageClay *= mix(1.0, 0.60, ceilingSoot * 0.80);
          vintageClay *= mix(1.0, 0.74, lowerAge * 0.68);

          // True 3D Architectural Contact Ambient Occlusion (grounds shelves, bookcases & 90-deg corners!)
          float wallAO = 1.0;
          float cornerX = smoothstep(5.25, 6.02, abs(vAtelierWorldPos.x));
          float cornerBack = smoothstep(-3.70, -4.35, vAtelierWorldPos.z);
          wallAO *= mix(1.0, 0.52, cornerX * cornerBack);

          float onBackWall = smoothstep(-3.95, -4.25, vAtelierWorldPos.z);
          if (onBackWall > 0.01) {
            float nearBookcaseEdge = 1.0 - smoothstep(0.0, 0.46, abs(abs(vAtelierWorldPos.x) - 2.29));
            wallAO *= mix(1.0, 0.44, nearBookcaseEdge * onBackWall);
            float inAlcove = 1.0 - smoothstep(1.52, 1.72, abs(vAtelierWorldPos.x));
            float underUpper = exp(-pow(max(0.0, 2.00 - vAtelierWorldPos.y) * 5.2, 2.0)) * step(vAtelierWorldPos.y, 2.04);
            float underLower = exp(-pow(max(0.0, 1.04 - vAtelierWorldPos.y) * 5.2, 2.0)) * step(vAtelierWorldPos.y, 1.08);
            wallAO *= mix(1.0, 0.58, clamp(underUpper + underLower, 0.0, 1.0) * inAlcove * onBackWall);
            float behindFrameX = 1.0 - smoothstep(0.62, 0.80, abs(vAtelierWorldPos.x));
            float behindFrameY = smoothstep(2.00, 2.15, vAtelierWorldPos.y) * (1.0 - smoothstep(2.85, 3.04, vAtelierWorldPos.y));
            wallAO *= mix(1.0, 0.62, behindFrameX * behindFrameY * onBackWall);
          }

          sampledDiffuseColor.rgb = vintageClay * wallAO;
          diffuseColor *= sampledDiffuseColor;
        #endif`
      )
      .replace(
        "#include <roughnessmap_fragment>",
        `float roughnessFactor = roughness;
        #ifdef USE_ROUGHNESSMAP
          vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
          roughnessFactor *= texelRoughness.g;
        #endif
        // Matte worn limewash patches vs subtly burnished aged clay brick edges for tactile 3D sheen
        roughnessFactor = clamp(mix(roughnessFactor * 0.86, 0.98, smoothstep(0.46, 0.78, atelierMacroAge)), 0.72, 0.99);`
      );
  };

  // 2. Real Poly Haven Weathered Brown Planks PBR (aged knots, cracks, nail holes & real normal map!)
  //    Enhanced with a lightweight world-space Vintage Wood Patina & Cabinet Cavity AO shader
  //    so both floor-to-ceiling bookcases & shelves look like authentic 100-year-old distressed timber!
  const woodDiff = loadTiledTex("/assets/weathered_wood_diff.webp", true);
  const woodNor = loadTiledTex("/assets/weathered_wood_nor.webp", false);
  const woodRough = loadTiledTex("/assets/weathered_wood_rough.webp", false);

  const applyVintageWoodPatinaShader = (
    mat: THREE.MeshStandardMaterial,
    cacheKey: string,
    darkenFactor: number
  ) => {
    mat.customProgramCacheKey = () => cacheKey;
    mat.onBeforeCompile = (shader) => {
      shader.vertexShader = shader.vertexShader
        .replace(
          "#include <common>",
          `#include <common>
          varying vec3 vWoodWorldPos;
          varying vec3 vWoodWorldNormal;`
        )
        .replace(
          "#include <begin_vertex>",
          `#include <begin_vertex>
          vWoodWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;
          vWoodWorldNormal = normalize(mat3(modelMatrix) * objectNormal);`
        );

      shader.fragmentShader = shader.fragmentShader
        .replace(
          "#include <common>",
          `#include <common>
          varying vec3 vWoodWorldPos;
          varying vec3 vWoodWorldNormal;

          float woodAgeWave(vec3 p) {
            float w1 = sin(p.x * 1.45 + p.z * 1.15) * cos(p.y * 1.10 - p.x * 0.65);
            float w2 = sin(p.x * 3.80 - p.y * 2.40 + p.z * 2.60) * cos(p.y * 3.10 + p.z * 1.90);
            return clamp(0.5 + w1 * 0.30 + w2 * 0.16, 0.0, 1.0);
          }`
        )
        .replace(
          "#include <map_fragment>",
          `float woodAge = woodAgeWave(vWoodWorldPos * 0.85);
          #ifdef USE_MAP
            vec4 sampledDiffuseColor = texture2D( map, vMapUv );
            #ifdef DECODE_VIDEO_TEXTURE
              sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
            #endif

            // Preserve crisp real wood grain, cracks & knots while adding aged antique patina variation
            vec3 wCol = sampledDiffuseColor.rgb;
            float wLum = dot(wCol, vec3(0.299, 0.587, 0.114));

            // Boost natural wood grain contrast slightly so weathered fibers & plank seams pop under 2400K LEDs
            wCol = clamp(mix(vec3(wLum), wCol, 1.12) * mix(0.84, 1.16, smoothstep(0.14, 0.62, wLum)), 0.0, 1.0);

            // Organic weathered rot/stain darkening & dry silvery-taupe antique dust on aged ridges
            vec3 stainTint = mix(vec3(0.76, 0.66, 0.56), vec3(1.12, 1.01, 0.90), woodAge);
            wCol *= stainTint;
            float drySilverWear = smoothstep(0.62, 0.92, woodAge) * smoothstep(0.32, 0.68, wLum) * 0.20;
            wCol = mix(wCol, vec3(0.46, 0.41, 0.35), drySilverWear);

            // Subtle moisture/age darkening near floor & ceiling
            float dampFloor = 1.0 - smoothstep(-0.3, 0.65, vWoodWorldPos.y);
            float ceilingAge = smoothstep(3.85, 5.15, vWoodWorldPos.y);
            wCol *= mix(1.0, 0.72, dampFloor * 0.65);
            wCol *= mix(1.0, 0.74, ceilingAge * 0.60);

            // True 3D Bookcase Cavity Ambient Occlusion (deepens shadows inside recessed shelf bays & corners!)
            float woodAO = 1.0;
            if (vWoodWorldPos.z < -3.72 && abs(vWoodWorldPos.x) > 2.25 && abs(vWoodWorldPos.x) < 5.20) {
              float localX = abs(vWoodWorldPos.x) - 3.72; // centered inside left (-3.72) or right (+3.72) bookcase
              float nearSideCheek = smoothstep(0.85, 1.32, abs(localX));
              float deepInBack = smoothstep(-3.82, -4.32, vWoodWorldPos.z);
              woodAO *= mix(1.0, 0.56, nearSideCheek * deepInBack);

              // Subtle shadow tuck right underneath each horizontal shelf plank on the vertical back planks
              float shelfDist = min(
                min(abs(vWoodWorldPos.y - 1.02), abs(vWoodWorldPos.y - 1.98)),
                min(abs(vWoodWorldPos.y - 2.94), abs(vWoodWorldPos.y - 3.90))
              );
              float underShelf = (1.0 - smoothstep(0.0, 0.16, shelfDist)) * deepInBack;
              woodAO *= mix(1.0, 0.66, underShelf * 0.75);
            }

            sampledDiffuseColor.rgb = wCol * woodAO * ${darkenFactor.toFixed(2)};
            diffuseColor *= sampledDiffuseColor;
          #endif`
        )
        .replace(
          "#include <roughnessmap_fragment>",
          `float roughnessFactor = roughness;
          #ifdef USE_ROUGHNESSMAP
            vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
            roughnessFactor *= texelRoughness.g;
          #endif
          // Weathered dry wood cracks stay dead-matte while worn timber ridges catch subtle oiled satin sheen
          roughnessFactor = clamp(mix(roughnessFactor * 0.88, 0.98, smoothstep(0.42, 0.82, woodAge)), 0.58, 0.99);`
        );
    };
  };

  const walnutMat = new THREE.MeshStandardMaterial({
    map: woodDiff,
    normalMap: woodNor,
    normalScale: new THREE.Vector2(2.05, 2.05),
    roughnessMap: woodRough,
    color: 0xa8866b, // Warm antique weathered chestnut-walnut (reveals real grain, knots & cracks clearly!)
    roughness: 0.90,
    metalness: 0.02,
    envMapIntensity: 0.28,
  });
  applyVintageWoodPatinaShader(walnutMat, "midnight-atelier-aged-wood-main-v1", 0.96);

  const darkWalnutMat = new THREE.MeshStandardMaterial({
    map: woodDiff,
    normalMap: woodNor,
    normalScale: new THREE.Vector2(2.25, 2.25),
    roughnessMap: woodRough,
    color: 0x7a5c47, // Deep smoked reclaimed timber for recessed beadboard backs, beams & shadowed moldings
    roughness: 0.93,
    metalness: 0.02,
    envMapIntensity: 0.22,
  });
  applyVintageWoodPatinaShader(darkWalnutMat, "midnight-atelier-aged-wood-dark-v1", 0.84);

  const steelMat = new THREE.MeshStandardMaterial({
    color: 0x101318,
    roughness: 0.46,
    metalness: 0.82,
    envMapIntensity: 0.55,
  });

  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xa07e42, // Aged patinated antique brass (no bright plastic yellow glare)
    roughness: 0.36,
    metalness: 0.86,
    envMapIntensity: 0.82,
  });

  const ceilingMat = new THREE.MeshStandardMaterial({
    color: 0x0d0a08,
    roughness: 0.95,
    metalness: 0.02,
    envMapIntensity: 0.12,
  });

  const floorMat = new THREE.MeshStandardMaterial({
    map: woodDiff,
    normalMap: woodNor,
    normalScale: new THREE.Vector2(1.4, 1.4),
    roughnessMap: woodRough,
    color: 0x5c4333,
    roughness: 0.85,
    metalness: 0.03,
    envMapIntensity: 0.20,
  });

  const ledStripMat = new THREE.MeshBasicMaterial({ color: 0xbfa06a });
  const shelfWashTex = createBookcaseWashTexture();
  const pendantHaloTex = createPendantHaloTexture();
  const radialWallGlowTex = createRadialWallGlowTexture();
  const indoorMistTex = createIndoorMistTexture();
  textures.push(shelfWashTex, pendantHaloTex, radialWallGlowTex, indoorMistTex);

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

  const BRICK_DENSITY = 0.48;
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
  addQuad(ROOM_W, ROOM_D, floorMat, [0, FLOOR_Y, BACK_Z + ROOM_D * 0.5], 0, -Math.PI / 2, [
    ROOM_W * 0.42,
    ROOM_D * 0.42,
  ]);
  addQuad(ROOM_W, ROOM_D, ceilingMat, [0, CEIL_Y, BACK_Z + ROOM_D * 0.5], 0, Math.PI / 2);

  // Architectural Exposed Reclaimed-Timber Ceiling Beams & Perimeter Cornice (grain aligned along beam length!)
  [-4.4, 0, 4.4].forEach((bx, idx) => {
    const beam = new THREE.Mesh(
      makeWoodBoxGeo(0.32, 0.34, ROOM_D, "z", 0.42, idx * 0.27, idx * 0.19),
      darkWalnutMat
    );
    beam.position.set(bx, CEIL_Y - 0.17, BACK_Z + ROOM_D * 0.5);
    group.add(beam);
  });
  const backCornice = new THREE.Mesh(
    makeWoodBoxGeo(ROOM_W, 0.24, 0.22, "x", 0.42, 0.1, 0.2),
    darkWalnutMat
  );
  backCornice.position.set(0, CEIL_Y - 0.12, BACK_Z + 0.11);
  group.add(backCornice);

  // Aged timber baseboards along back & right walls
  const backBaseboard = new THREE.Mesh(
    makeWoodBoxGeo(ROOM_W, 0.30, 0.08, "x", 0.44, 0.3, 0.1),
    darkWalnutMat
  );
  backBaseboard.position.set(0, FLOOR_Y + 0.15, BACK_Z + 0.04);
  group.add(backBaseboard);
  const rightBaseboard = new THREE.Mesh(
    makeWoodBoxGeo(0.08, 0.30, ROOM_D, "z", 0.44, 0.2, 0.4),
    darkWalnutMat
  );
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

    // Deep weathered-timber window sill protruding slightly into the room (grain aligned along Z!)
    const sill = new THREE.Mesh(
      makeWoodBoxGeo(WALL_THICK + 0.24, 0.085, winW + 0.16, "z", 0.45, zMin * 0.2, 0.15),
      walnutMat
    );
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

  const buildBuiltInBookcase = (centerX: number, sideSeed: number) => {
    const bc = new THREE.Group();
    bc.position.set(centerX, 0, 0);

    // 1. Recessed Vertical Tongue-and-Groove Weathered Plank Back Panel (vertical wood grain + physical battens!)
    const backPanel = new THREE.Mesh(
      makeWoodBoxGeo(CASE_W - 0.08, ROOM_H - 0.1, 0.04, "y", 0.46, sideSeed * 0.37, sideSeed * 0.21),
      darkWalnutMat
    );
    backPanel.position.set(0, FLOOR_Y + ROOM_H * 0.5, CASE_Z_BACK + 0.02);
    backPanel.receiveShadow = false;
    bc.add(backPanel);

    // Real 3D vertical beadboard plank-joint shadow strips on the recessed back panel
    const plankGrooveMat = new THREE.MeshStandardMaterial({
      color: 0x160f0b,
      roughness: 0.96,
      metalness: 0.02,
    });
    const grooveCount = 7;
    for (let g = 1; g < grooveCount; g++) {
      const gx = -CASE_INNER_W * 0.5 + (CASE_INNER_W * g) / grooveCount;
      const groove = new THREE.Mesh(
        new THREE.BoxGeometry(0.012, ROOM_H - 0.5, 0.014),
        plankGrooveMat
      );
      groove.position.set(gx, FLOOR_Y + ROOM_H * 0.5, CASE_Z_BACK + 0.042);
      bc.add(groove);
    }

    // 2. Full-height solid weathered-timber side cheeks + Fluted Antique Front Pilasters (vertical grain!)
    [-CASE_W * 0.5 + 0.06, CASE_W * 0.5 - 0.06].forEach((sx, colIdx) => {
      const seed = sideSeed * 0.41 + colIdx * 0.29;
      const side = new THREE.Mesh(
        makeWoodBoxGeo(0.12, ROOM_H, CASE_D, "y", 0.44, seed, seed * 0.6),
        walnutMat
      );
      side.position.set(sx, FLOOR_Y + ROOM_H * 0.5, CASE_Z_CENTER);
      side.receiveShadow = false;
      bc.add(side);

      // Front solid antique pilaster face-frame
      const pilasterZ = CASE_Z_BACK + CASE_D + 0.018;
      const pilaster = new THREE.Mesh(
        makeWoodBoxGeo(0.17, ROOM_H, 0.052, "y", 0.44, seed + 0.18, seed + 0.35),
        walnutMat
      );
      pilaster.position.set(sx, FLOOR_Y + ROOM_H * 0.5, pilasterZ);
      bc.add(pilaster);

      // Dual recessed vertical architectural flutes (classical library column trim!)
      [-0.036, 0.036].forEach((fx) => {
        const flute = new THREE.Mesh(
          new THREE.BoxGeometry(0.016, 4.35, 0.010),
          plankGrooveMat
        );
        flute.position.set(sx + fx, 2.38, pilasterZ + 0.025);
        bc.add(flute);
      });

      // Carved capital block under crown & plinth block at desk/credenza transition
      const capital = new THREE.Mesh(
        makeWoodBoxGeo(0.21, 0.14, 0.085, "x", 0.45, seed, 0.1),
        darkWalnutMat
      );
      capital.position.set(sx, 4.56, pilasterZ + 0.012);
      bc.add(capital);

      const plinth = new THREE.Mesh(
        makeWoodBoxGeo(0.20, 0.11, 0.080, "x", 0.45, seed + 0.2, 0.25),
        darkWalnutMat
      );
      plinth.position.set(sx, 0.16, pilasterZ + 0.01);
      bc.add(plinth);
    });

    // 3. Lower Credenza Cabinet Base with Recessed Vintage Doors & Antique Brass Knobs
    const lowerH = SHELF_YS[0] - FLOOR_Y;
    const lowerCabinet = new THREE.Mesh(
      makeWoodBoxGeo(CASE_W - 0.04, lowerH, CASE_D + 0.04, "y", 0.44, sideSeed * 0.3, 0.12),
      darkWalnutMat
    );
    lowerCabinet.position.set(0, FLOOR_Y + lowerH * 0.5, CASE_Z_CENTER + 0.02);
    bc.add(lowerCabinet);

    // Credenza projecting ledge molding at y = 0.12
    const credenzaLedge = new THREE.Mesh(
      makeWoodBoxGeo(CASE_W + 0.08, 0.075, CASE_D + 0.12, "x", 0.44, sideSeed * 0.2, 0.4),
      walnutMat
    );
    credenzaLedge.position.set(0, SHELF_YS[0] - 0.035, CASE_Z_CENTER + 0.05);
    bc.add(credenzaLedge);

    // Twin recessed cabinet door frames & antique brass knobs on lower credenza
    [-0.64, 0.64].forEach((dx, dIdx) => {
      const doorFrame = new THREE.Mesh(
        makeWoodBoxGeo(1.16, 1.4, 0.032, "y", 0.45, dIdx * 0.3, 0.2),
        walnutMat
      );
      doorFrame.position.set(dx, SHELF_YS[0] - 0.82, CASE_Z_BACK + CASE_D + 0.045);
      bc.add(doorFrame);

      const knob = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 10), brassMat);
      knob.position.set(dx + (dx < 0 ? 0.46 : -0.46), SHELF_YS[0] - 0.34, CASE_Z_BACK + CASE_D + 0.075);
      bc.add(knob);
    });

    // 4. Stepped 3-Tier Antique Crown Molding Header meeting the ceiling cornice
    const crownTop = CEIL_Y;
    const crownBot = 4.64;
    const crownH = crownTop - crownBot;
    const crown = new THREE.Mesh(
      makeWoodBoxGeo(CASE_W + 0.14, crownH, CASE_D + 0.10, "x", 0.44, sideSeed * 0.15, 0.08),
      walnutMat
    );
    crown.position.set(0, crownBot + crownH * 0.5, CASE_Z_CENTER + 0.04);
    bc.add(crown);

    const crownStepUpper = new THREE.Mesh(
      makeWoodBoxGeo(CASE_W + 0.26, 0.11, CASE_D + 0.20, "x", 0.44, sideSeed * 0.25, 0.52),
      darkWalnutMat
    );
    crownStepUpper.position.set(0, crownTop - 0.08, CASE_Z_CENTER + 0.08);
    bc.add(crownStepUpper);

    const crownTrim = new THREE.Mesh(
      makeWoodBoxGeo(CASE_W + 0.20, 0.075, CASE_D + 0.15, "x", 0.44, sideSeed * 0.35, 0.78),
      darkWalnutMat
    );
    crownTrim.position.set(0, crownBot + 0.038, CASE_Z_CENTER + 0.06);
    bc.add(crownTrim);

    // 5. Horizontal Weathered Timber Shelf Planks (unique grain per shelf!) + Antique Iron Corner Brackets
    SHELF_YS.forEach((sy, idx) => {
      const plank = new THREE.Mesh(
        makeWoodBoxGeo(
          CASE_INNER_W + 0.04,
          0.082,
          CASE_D - 0.03,
          "x",
          0.46,
          sideSeed * 0.31 + idx * 0.23,
          idx * 0.19
        ),
        walnutMat
      );
      plank.position.set(0, sy - 0.041, CASE_Z_CENTER);
      plank.receiveShadow = false;
      bc.add(plank);

      // Stepped underside shadow bullnose lip
      const lip = new THREE.Mesh(
        makeWoodBoxGeo(CASE_INNER_W + 0.04, 0.026, 0.042, "x", 0.46, idx * 0.37, 0.62),
        darkWalnutMat
      );
      lip.position.set(0, sy - 0.082, CASE_Z_BACK + CASE_D - 0.016);
      bc.add(lip);

      // Warm 2400K LED strip + Antique Cast-Iron Underside Corner Brackets
      if (idx >= 1) {
        const led = new THREE.Mesh(new THREE.BoxGeometry(CASE_INNER_W - 0.22, 0.010, 0.020), ledStripMat);
        led.position.set(0, sy - 0.076, CASE_Z_BACK + CASE_D * 0.45);
        bc.add(led);

        // Authentic vintage iron corner support brackets tucked against the left & right side walls
        [-CASE_INNER_W * 0.5 + 0.025, CASE_INNER_W * 0.5 - 0.025].forEach((bx) => {
          const bVert = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.13, 0.032), steelMat);
          bVert.position.set(bx, sy - 0.14, CASE_Z_BACK + CASE_D * 0.72);
          bc.add(bVert);
          const bDiag = new THREE.Mesh(new THREE.BoxGeometry(0.020, 0.14, 0.018), steelMat);
          bDiag.position.set(bx + (bx < 0 ? 0.038 : -0.038), sy - 0.125, CASE_Z_BACK + CASE_D * 0.72);
          bDiag.rotation.z = bx < 0 ? -0.68 : 0.68;
          bc.add(bDiag);
        });

        const bayH = sy - SHELF_YS[idx - 1] - 0.08;
        const wash = new THREE.Mesh(
          new THREE.PlaneGeometry(CASE_INNER_W - 0.04, bayH),
          new THREE.MeshBasicMaterial({
            map: shelfWashTex,
            transparent: true,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            opacity: 0.16,
          })
        );
        wash.position.set(0, sy - 0.082 - bayH * 0.5, CASE_Z_BACK + 0.055);
        bc.add(wash);
      }
    });

    // Top bay warm under-crown LED wash (for shelf 4 at y = 3.94)
    const topLed = new THREE.Mesh(new THREE.BoxGeometry(CASE_INNER_W - 0.22, 0.010, 0.020), ledStripMat);
    topLed.position.set(0, crownBot - 0.01, CASE_Z_BACK + CASE_D * 0.45);
    bc.add(topLed);

    const topBayH = crownBot - SHELF_YS[SHELF_YS.length - 1];
    const topWash = new THREE.Mesh(
      new THREE.PlaneGeometry(CASE_INNER_W - 0.04, topBayH),
      new THREE.MeshBasicMaterial({
        map: shelfWashTex,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        opacity: 0.13,
      })
    );
    topWash.position.set(0, crownBot - topBayH * 0.5, CASE_Z_BACK + 0.055);
    bc.add(topWash);

    group.add(bc);
  };

  const LEFT_CASE_X = -3.72;
  const RIGHT_CASE_X = 3.72;
  buildBuiltInBookcase(LEFT_CASE_X, 1);
  buildBuiltInBookcase(RIGHT_CASE_X, 2);

  // =========================================================================
  // 4. CENTER BRICK ALCOVE FLOATING WALNUT SHELVES + ARCHITECTURAL BLUEPRINT
  // =========================================================================
  const centerDecor = createCenterWallDecor({
    walnutMat,
    darkWalnutMat,
    brassMat,
    steelMat,
    upperY: 2.02, // Aligns seamlessly with bookcase tier 2!
    lowerY: 1.06, // Aligns seamlessly with bookcase tier 1!
    shelfW: 3.16,
    ceilY: CEIL_Y,
  });
  textures.push(...centerDecor.textures);
  centerDecor.group.position.set(0, 0, BACK_Z + 0.02);
  group.add(centerDecor.group);

  // Intimate antique-candlelight PointLight beneath the center brass picture bar (sculpts blueprint & brick without flooding)
  const centerPictureLight = new THREE.PointLight(0xeac88e, 1.95, 4.2, 1.85);
  centerPictureLight.position.set(0, 2.94, BACK_Z + 0.44);
  group.add(centerPictureLight);

  // =========================================================================
  // 5. REAL 3D POLY HAVEN CEILING PENDANT & RIGHT WALL SCONCE ANCHORS + LIGHTS
  // =========================================================================
  const pendantX = 3.35;
  const pendantZ = -3.22;
  const pendantTargetBottomY = 3.46;

  const pendantAnchor = new THREE.Group();
  pendantAnchor.position.set(pendantX, CEIL_Y, pendantZ);
  group.add(pendantAnchor);

  const pendantHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: pendantHaloTex,
      color: 0xe6c182,
      transparent: true,
      opacity: 0.22,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  pendantHalo.position.set(pendantX, pendantTargetBottomY + 0.05, pendantZ);
  pendantHalo.scale.set(0.56, 0.56, 1);
  group.add(pendantHalo);

  // Restrained warm antique pendant glow (illuminates right bookcase gently without blowing out HUD pill behind it)
  const pendantPointLight = new THREE.PointLight(0xe8c488, 2.25, 5.6, 1.82);
  pendantPointLight.position.set(pendantX, pendantTargetBottomY - 0.14, pendantZ + 0.35);
  group.add(pendantPointLight);

  // Subtle intimate antique pools grazing both weathered-timber bookcases (deep chiaroscuro corners!)
  const leftShelfGlowLight = new THREE.PointLight(0xe6c388, 1.75, 4.8, 1.85);
  leftShelfGlowLight.position.set(LEFT_CASE_X + 0.12, 2.32, -3.08);
  group.add(leftShelfGlowLight);

  const rightShelfLowerLight = new THREE.PointLight(0xe6c388, 1.45, 4.6, 1.88);
  rightShelfLowerLight.position.set(RIGHT_CASE_X - 0.12, 1.88, -3.08);
  group.add(rightShelfLowerLight);

  // Delicate lingering nocturnal indoor mist wisps drifting softly in the deep room air
  const indoorMistSpecs = [
    { x: -3.6, y: 1.55, z: -2.85, w: 4.8, h: 2.8, baseOpacity: 0.075, phase: 0.0 },
    { x: 0.15, y: 1.15, z: -3.15, w: 5.4, h: 2.5, baseOpacity: 0.060, phase: 2.1 },
    { x: 3.4, y: 1.65, z: -2.90, w: 4.6, h: 2.7, baseOpacity: 0.065, phase: 4.3 },
  ];
  const indoorMistPlanes = indoorMistSpecs.map((spec) => {
    const mat = new THREE.MeshBasicMaterial({
      map: indoorMistTex,
      transparent: true,
      opacity: spec.baseOpacity,
      depthWrite: false,
      blending: THREE.NormalBlending,
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(spec.w, spec.h), mat);
    mesh.position.set(spec.x, spec.y, spec.z);
    group.add(mesh);
    return { mesh, mat, spec };
  });

  // Real 3D Industrial Wall Sconce mounted flush on the right brick wall (visible when dragging right)
  const sconceZ = -1.25;
  const sconceY = 2.42;
  const sconceAnchor = new THREE.Group();
  sconceAnchor.position.set(RIGHT_X - 0.01, sconceY, sconceZ);
  // Model backplate sits on local Z = 0 and protrudes along +Z -> rotate -PI/2 to protrude inward (-X)
  sconceAnchor.rotation.y = -Math.PI / 2;
  group.add(sconceAnchor);

  // Real localized antique candlelight beneath the right wall sconce
  const sconcePointLight = new THREE.PointLight(0xe8c286, 2.05, 4.9, 1.88);
  sconcePointLight.position.set(RIGHT_X - 0.50, sconceY - 0.14, sconceZ);
  group.add(sconcePointLight);

  // Pure smooth circular radial wall glow (fades smoothly to 0 well before quad edges — zero square cut!)
  const rSconceRadialGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(2.8, 2.8),
    new THREE.MeshBasicMaterial({
      map: radialWallGlowTex,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      opacity: 0.26,
    })
  );
  rSconceRadialGlow.rotation.y = -Math.PI / 2;
  rSconceRadialGlow.position.set(RIGHT_X - 0.02, sconceY - 0.22, sconceZ);
  group.add(rSconceRadialGlow);

  const sconceHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: pendantHaloTex,
      color: 0xe6c182,
      transparent: true,
      opacity: 0.26,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  sconceHalo.position.set(RIGHT_X - 0.48, sconceY - 0.14, sconceZ);
  sconceHalo.scale.set(0.42, 0.42, 1);
  group.add(sconceHalo);

  // Subtle dark bronze turned vase accent on lower-left shelf (all boxy primitive wood blocks removed!)
  const vaseL = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.105, 0.34, 20), brassMat);
  vaseL.position.set(LEFT_CASE_X + 0.88, SHELF_YS[0] + 0.17, CASE_Z_CENTER + 0.02);
  group.add(vaseL);

  // =========================================================================
  // 6. REAL 3D PROP SLOTS FOR POLY HAVEN / SKETCHFAB GLB MODELS
  // =========================================================================
  const propZ = CASE_Z_CENTER + 0.02;

  // Gold-embossed leather Encyclopedia hero clusters (2 high-detail clusters keep polycount ultra-fast)
  const encyclopediaSlots: PropPlacementSlot[] = [
    { position: new THREE.Vector3(LEFT_CASE_X - 0.85, SHELF_YS[2], propZ), rotationY: 0.0, targetSize: 0.62 },
    { position: new THREE.Vector3(RIGHT_CASE_X - 0.86, SHELF_YS[2], propZ), rotationY: 0.04, targetSize: 0.64 },
  ];

  // Ultra-lean (840-tri) Vintage Book rows facing their spines forward with deep moody dark-academia tones
  const vintageBookSlots: PropPlacementSlot[] = [
    // Left bookcase (now populates upper shelf too instead of boxy CG blocks!)
    { position: new THREE.Vector3(LEFT_CASE_X - 0.86, SHELF_YS[3], propZ), rotationY: 0.02, targetSize: 0.52, tintHex: 0x6f5a49 },
    { position: new THREE.Vector3(LEFT_CASE_X - 0.04, SHELF_YS[3], propZ), rotationY: -0.04, targetSize: 0.56, tintHex: 0x5c4b3e },
    { position: new THREE.Vector3(LEFT_CASE_X - 0.08, SHELF_YS[2], propZ), rotationY: 0.0, targetSize: 0.56, tintHex: 0x7a6452 },
    { position: new THREE.Vector3(LEFT_CASE_X + 0.78, SHELF_YS[2], propZ), rotationY: 0.05, targetSize: 0.52, tintHex: 0x665445 },
    { position: new THREE.Vector3(LEFT_CASE_X - 0.78, SHELF_YS[1], propZ), rotationY: -0.04, targetSize: 0.58, tintHex: 0x705b4a },
    { position: new THREE.Vector3(LEFT_CASE_X + 0.82, SHELF_YS[1], propZ), rotationY: 0.04, targetSize: 0.55, tintHex: 0x5f4e40 },
    { position: new THREE.Vector3(LEFT_CASE_X - 0.78, SHELF_YS[0], propZ), rotationY: -0.02, targetSize: 0.58, tintHex: 0x6d5848 },
    { position: new THREE.Vector3(LEFT_CASE_X + 0.02, SHELF_YS[0], propZ), rotationY: 0.03, targetSize: 0.56, tintHex: 0x766150 },
    // Right bookcase
    { position: new THREE.Vector3(RIGHT_CASE_X - 0.76, SHELF_YS[3], propZ), rotationY: -0.03, targetSize: 0.54, tintHex: 0x665446 },
    { position: new THREE.Vector3(RIGHT_CASE_X - 0.02, SHELF_YS[3], propZ), rotationY: 0.04, targetSize: 0.50, tintHex: 0x59493d },
    { position: new THREE.Vector3(RIGHT_CASE_X + 0.74, SHELF_YS[2], propZ), rotationY: -0.04, targetSize: 0.56, tintHex: 0x735e4d },
    { position: new THREE.Vector3(RIGHT_CASE_X - 0.84, SHELF_YS[1], propZ), rotationY: 0.04, targetSize: 0.58, tintHex: 0x635143 },
    { position: new THREE.Vector3(RIGHT_CASE_X + 0.82, SHELF_YS[1], propZ), rotationY: -0.03, targetSize: 0.54, tintHex: 0x776251 },
    { position: new THREE.Vector3(RIGHT_CASE_X - 0.75, SHELF_YS[0], propZ), rotationY: 0.02, targetSize: 0.56, tintHex: 0x645345 },
    { position: new THREE.Vector3(RIGHT_CASE_X + 0.10, SHELF_YS[0], propZ), rotationY: 0.0, targetSize: 0.56, tintHex: 0x705c4b },
    { position: new THREE.Vector3(RIGHT_CASE_X + 0.82, SHELF_YS[0], propZ), rotationY: 0.05, targetSize: 0.52, tintHex: 0x5d4c3f },
  ];

  // Real Poly Haven Vintage Rangefinder Cameras (signature Midnight Atelier prop on shelves!)
  const cameraSlots: PropPlacementSlot[] = [
    { position: new THREE.Vector3(LEFT_CASE_X + 0.06, SHELF_YS[1], propZ + 0.04), rotationY: -0.35, targetSize: 0.42 },
    { position: new THREE.Vector3(RIGHT_CASE_X + 0.02, SHELF_YS[2], propZ + 0.04), rotationY: 0.42, targetSize: 0.44 },
  ];

  // Real Poly Haven Potted Plants (dark charcoal studio planters on left rainy window sill & upper bookcases!)
  const plantSlots: PropPlacementSlot[] = [
    { position: new THREE.Vector3(LEFT_X - 0.05, WIN_Y_BOT + 0.085, 1.35), rotationY: 0.6, targetSize: 0.56 },
    { position: new THREE.Vector3(LEFT_CASE_X + 0.92, SHELF_YS[3], propZ + 0.02), rotationY: 0.8, targetSize: 0.46 },
    { position: new THREE.Vector3(RIGHT_CASE_X + 0.72, SHELF_YS[3], propZ + 0.02), rotationY: -1.2, targetSize: 0.48 },
  ];

  const baseBrickColor = new THREE.Color(0x5a4c44);
  const stormBrickColor = new THREE.Color(0x88a8d4);

  const updateAtmosphere = (elapsedSec: number, lightningFlash: number) => {
    // Gentle organic antique candlelight breathing on both industrial lamps & center picture light
    const flicker = 0.96 + Math.sin(elapsedSec * 6.4) * 0.02 + Math.sin(elapsedSec * 14.2) * 0.012;
    pendantHalo.material.opacity = 0.22 * flicker;
    pendantPointLight.intensity = 2.25 * flicker;
    sconceHalo.material.opacity = 0.26 * flicker;
    sconcePointLight.intensity = 2.05 * flicker;
    centerPictureLight.intensity = 1.95 * (0.98 + Math.sin(elapsedSec * 3.8) * 0.02);

    // Slow, hypnotic drift of indoor nocturnal mist wisps (brightens subtly during lightning flashes!)
    for (const item of indoorMistPlanes) {
      item.mesh.position.x = item.spec.x + Math.sin(elapsedSec * 0.16 + item.spec.phase) * 0.42;
      item.mesh.position.y = item.spec.y + Math.cos(elapsedSec * 0.11 + item.spec.phase) * 0.12;
      item.mat.opacity = item.spec.baseOpacity * (1.0 + lightningFlash * 1.15);
    }

    // Dramatic cool blue-white storm illumination on the aged brick walls during lightning strikes
    brickMat.color.lerpColors(baseBrickColor, stormBrickColor, lightningFlash * 0.58);
  };

  const attachCeilingPendant = (sourceModel: THREE.Object3D) => {
    const lamp = sourceModel.clone(true);
    lamp.updateMatrixWorld(true);
    const rawBox = new THREE.Box3().setFromObject(lamp);
    const rawSize = rawBox.getSize(new THREE.Vector3());
    const targetDropH = CEIL_Y - pendantTargetBottomY; // ~2.09 units from ceiling down to shade bottom
    const scale = targetDropH / Math.max(rawSize.y, 0.001);
    lamp.scale.setScalar(scale);

    lamp.updateMatrixWorld(true);
    const scaledBox = new THREE.Box3().setFromObject(lamp);
    const center = scaledBox.getCenter(new THREE.Vector3());
    // Align ceiling canopy flush to y = 0 inside pendantAnchor (which sits at y = CEIL_Y)
    lamp.position.set(-center.x, -scaledBox.max.y, -center.z);

    lamp.traverse((child) => {
      if (child instanceof THREE.Mesh && child.material instanceof THREE.MeshStandardMaterial) {
        child.castShadow = false;
        child.receiveShadow = false;
        const mName = child.material.name.toLowerCase();
        if (mName.includes("glass")) {
          child.material.color.setHex(0xf2dcb0);
          child.material.emissive = new THREE.Color(0xdba85c);
          child.material.emissiveIntensity = 1.35;
          child.material.roughness = 0.20;
          child.material.envMapIntensity = 0.6;
          child.material.needsUpdate = true;
        } else {
          // Authentic weathered metal hood with restrained antique interior bounce
          child.material.emissive = new THREE.Color(0xc9964e);
          child.material.emissiveIntensity = 0.34;
          child.material.envMapIntensity = 0.52;
          child.material.needsUpdate = true;
        }
      }
    });

    pendantAnchor.add(lamp);
  };

  const attachWallSconce = (sourceModel: THREE.Object3D) => {
    const sconce = sourceModel.clone(true);
    sconce.updateMatrixWorld(true);
    const rawBox = new THREE.Box3().setFromObject(sconce);
    const rawSize = rawBox.getSize(new THREE.Vector3());
    const scale = 0.76 / Math.max(rawSize.y, 0.001);
    sconce.scale.setScalar(scale);

    sconce.updateMatrixWorld(true);
    const scaledBox = new THREE.Box3().setFromObject(sconce);
    const center = scaledBox.getCenter(new THREE.Vector3());
    // Align mounting backplate flush to local Z = 0 so it sits tightly against the right brick wall
    sconce.position.set(-center.x, -center.y, -scaledBox.min.z);

    sconce.traverse((child) => {
      if (child instanceof THREE.Mesh && child.material instanceof THREE.MeshStandardMaterial) {
        child.castShadow = false;
        child.receiveShadow = false;
        const mName = child.material.name.toLowerCase();
        if (mName.includes("bulb")) {
          child.material.color.setHex(0xffe6b8);
          child.material.emissive = new THREE.Color(0xff9e34);
          child.material.emissiveIntensity = 2.6;
          child.material.roughness = 0.18;
          child.material.envMapIntensity = 0.6;
          child.material.needsUpdate = true;
        } else {
          child.material.envMapIntensity = 0.68;
          child.material.needsUpdate = true;
        }
      }
    });

    sconceAnchor.add(sconce);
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
    attachCeilingPendant,
    attachWallSconce,
  };
}
