"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import type { Locale } from "@/data/portfolio";
import { getStudioContent, type StudioSectionId } from "@/data/studio";
import LanguageToggle from "./LanguageToggle";
import { attachGoldFoilDecalToBook } from "./createBookDecal";
import { createTabletopAvatarTexture } from "./createPortraitFrame";
import { createAtelierRoom } from "./createAtelierRoom";
import { createWindowRainSystem } from "./createRainEffects";
import { createCinematicPostFX } from "./createCinematicPostFX";
import {
  createHandPickupController,
  type HandPickupController,
} from "./createHandPickupController";
import {
  createChillRainAudio,
  playLampSwitchSound,
  type ChillRainAudioController,
} from "@/lib/rainAudio";
import { createLofiAudio, type LofiAudioController } from "@/lib/lofiAudio";

type InteractivePropAction = "toggle-lamp" | "open-contact";

interface Studio3DSceneProps {
  locale: Locale;
  onChangeLocale: (locale: Locale) => void;
  onSelectSection: (section: StudioSectionId) => void;
  onOpenContact?: () => void;
  onOpenPalette?: () => void;
  isActive?: boolean;
}

const FALLBACK_ANCHORS: Record<StudioSectionId, { x: number; y: number }> = {
  achievements: { x: 26, y: 26 },
  journey: { x: 74, y: 36 },
  book: { x: 50, y: 56 },
};

// Real wooden_table_02 top surface is normalized to y = 0 (width ~8.3, depth ~4.8)
// Balanced 5-object desk composition:
//   Far-Left: Pipe Lamp (-3.16, -0.92) <-> Far-Right: Tabletop Portrait Frame (+2.96, -0.82)
//   Interactive triangle: Trophy (-1.62, -0.34) — Book (-0.08, +0.48) — Compass (+1.58, -0.26)
const OBJECT_POSITIONS: Record<StudioSectionId, THREE.Vector3> = {
  achievements: new THREE.Vector3(-1.62, 0, -0.34),
  journey: new THREE.Vector3(1.58, 0, -0.26),
  book: new THREE.Vector3(-0.08, 0, 0.48),
};

THREE.Cache.enabled = true;

const MODEL_PATHS = {
  table: "/models/wooden_table.glb",
  trophy: "/models/fifa_club_world_cup_award.glb",
  compass: "/models/seadogs_compass.glb",
  lamp: "/models/industrial_pipe_lamp.glb",
  book: "/models/notebook.glb",
  frame: "/models/standing_picture_frame_01.glb",
  hands: "/models/fps_arms.glb?v=2",
  encyclopedias: "/models/book_encyclopedia_set.glb",
  vintageBooks: "/models/book_set_vintage.glb",
  vintageCamera: "/models/vintage_camera.glb",
  pottedPlant: "/models/potted_plant_04.glb",
  ceilingLamp: "/models/hanging_industrial_lamp.glb",
  wallSconce: "/models/industrial_wall_sconce.glb",
} as const;

function createGlowParticleTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, "rgba(255, 244, 214, 0.95)");
    grad.addColorStop(0.35, "rgba(232, 198, 134, 0.45)");
    grad.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSoftHaloTexture(innerHex: string): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 14, 128, 128, 124);
    grad.addColorStop(0, innerHex);
    grad.addColorStop(0.55, "rgba(212, 176, 117, 0.14)");
    grad.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createStudioBackdropDome(): THREE.Mesh {
  const geo = new THREE.SphereGeometry(42, 32, 24);
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uTop: { value: new THREE.Color("#070a14") },
      uMid: { value: new THREE.Color("#0d1221") },
      uBottom: { value: new THREE.Color("#04060b") },
      uWarmPool: { value: new THREE.Color("#3b2511") },
      uCoolRim: { value: new THREE.Color("#1a224a") },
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
      uniform vec3 uTop;
      uniform vec3 uMid;
      uniform vec3 uBottom;
      uniform vec3 uWarmPool;
      uniform vec3 uCoolRim;
      varying vec3 vWorldPos;
      void main() {
        vec3 dir = normalize(vWorldPos);
        float h = clamp(dir.y * 0.5 + 0.5, 0.0, 1.0);
        vec3 col = mix(uBottom, uMid, smoothstep(0.28, 0.54, h));
        col = mix(col, uTop, smoothstep(0.56, 0.9, h));

        // Soft warm tungsten glow behind left lamp side
        float warmGlow = pow(max(0.0, dot(dir, normalize(vec3(-0.55, 0.18, -0.82)))), 4.5);
        col += uWarmPool * warmGlow * 0.85;

        // Subtle cool midnight studio rim light top-right
        float coolGlow = pow(max(0.0, dot(dir, normalize(vec3(0.55, 0.35, -0.75)))), 4.0);
        col += uCoolRim * coolGlow * 0.7;

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  return new THREE.Mesh(geo, mat);
}

/**
 * Helper to prepare a loaded GLTF scene: enable shadows, bump envMap reflections,
 * and scale/ground it cleanly onto y = 0.
 */
function fitModelToGround(
  root: THREE.Object3D,
  targetMaxDimension: number,
  alignTopToZero = false
): { size: THREE.Vector3; center: THREE.Vector3 } {
  root.traverse((child) => {
    if (child instanceof THREE.Mesh) {
      child.castShadow = true;
      child.receiveShadow = true;
      const mats = Array.isArray(child.material) ? child.material : [child.material];
      mats.forEach((m) => {
        if (m instanceof THREE.MeshStandardMaterial) {
          m.envMapIntensity = 1.25;
        }
      });
    }
  });

  const box = new THREE.Box3().setFromObject(root);
  const rawSize = box.getSize(new THREE.Vector3());
  const maxDim = Math.max(rawSize.x, rawSize.y, rawSize.z, 0.001);
  const scale = targetMaxDimension / maxDim;
  root.scale.multiplyScalar(scale);

  // Recompute bounds after scaling
  root.updateMatrixWorld(true);
  const scaledBox = new THREE.Box3().setFromObject(root);
  const center = scaledBox.getCenter(new THREE.Vector3());
  const size = scaledBox.getSize(new THREE.Vector3());

  root.position.x -= center.x;
  root.position.z -= center.z;
  if (alignTopToZero) {
    root.position.y -= scaledBox.max.y;
  } else {
    root.position.y -= scaledBox.min.y;
  }

  return { size, center };
}

export default function Studio3DScene({
  locale,
  onChangeLocale,
  onSelectSection,
  onOpenContact,
  onOpenPalette,
  isActive = true,
}: Studio3DSceneProps) {
  const studio = getStudioContent(locale);
  const canvasHostRef = useRef<HTMLDivElement>(null);

  const [hoveredId, setHoveredId] = useState<StudioSectionId | null>(null);
  const [hoveredProp, setHoveredProp] = useState<InteractivePropAction | null>(null);
  const [lampOn, setLampOn] = useState(true);
  const [enteringId, setEnteringId] = useState<StudioSectionId | null>(null);
  const [showTransitionVeil, setShowTransitionVeil] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);
  const [modelsLoadedCount, setModelsLoadedCount] = useState(0);
  const [rainSoundOn, setRainSoundOn] = useState(false);
  const [lofiSoundOn, setLofiSoundOn] = useState(false);

  const rainAudioRef = useRef<ChillRainAudioController | null>(null);
  const lofiAudioRef = useRef<LofiAudioController | null>(null);
  const anchorElRefs = useRef<Record<StudioSectionId, HTMLDivElement | null>>({
    achievements: null,
    journey: null,
    book: null,
  });
  const hoveredRef = useRef<StudioSectionId | null>(null);
  const hoveredPropRef = useRef<InteractivePropAction | null>(null);
  const lampOnRef = useRef<boolean>(true);
  const enteringRef = useRef<StudioSectionId | null>(null);
  const isActiveRef = useRef<boolean>(isActive);
  const loopControlRef = useRef<{
    pause: () => void;
    resume: () => void;
    startPickup: (id: StudioSectionId) => void;
  } | null>(null);
  const onSelectRef = useRef(onSelectSection);
  const onOpenContactRef = useRef(onOpenContact);
  const enterTimerRef = useRef<number | null>(null);
  const veilTimerRef = useRef<number | null>(null);

  useEffect(() => {
    onSelectRef.current = onSelectSection;
  }, [onSelectSection]);

  useEffect(() => {
    onOpenContactRef.current = onOpenContact;
  }, [onOpenContact]);

  const toggleDeskLamp = useCallback(() => {
    setLampOn((prev) => {
      const next = !prev;
      lampOnRef.current = next;
      playLampSwitchSound(next);
      return next;
    });
  }, []);

  useEffect(() => {
    isActiveRef.current = isActive;
    if (isActive) {
      enteringRef.current = null;
      hoveredRef.current = null;
      if (enterTimerRef.current) {
        window.clearTimeout(enterTimerRef.current);
        enterTimerRef.current = null;
      }
      if (veilTimerRef.current) {
        window.clearTimeout(veilTimerRef.current);
        veilTimerRef.current = null;
      }
      queueMicrotask(() => {
        setEnteringId(null);
        setShowTransitionVeil(false);
        setHoveredId(null);
      });
      loopControlRef.current?.resume();
    } else {
      loopControlRef.current?.pause();
    }
  }, [isActive]);

  const triggerSelect = useCallback((id: StudioSectionId) => {
    if (enteringRef.current) return;
    enteringRef.current = id;
    hoveredRef.current = null;
    setHoveredId(null);
    setEnteringId(id);
    setShowTransitionVeil(false);

    if (enterTimerRef.current) {
      window.clearTimeout(enterTimerRef.current);
    }
    if (veilTimerRef.current) {
      window.clearTimeout(veilTimerRef.current);
    }

    if (loopControlRef.current) {
      loopControlRef.current.startPickup(id);
      veilTimerRef.current = window.setTimeout(() => {
        setShowTransitionVeil(true);
      }, 2020);
      enterTimerRef.current = window.setTimeout(() => {
        onSelectRef.current(id);
      }, 2340);
    } else {
      setShowTransitionVeil(true);
      enterTimerRef.current = window.setTimeout(() => {
        onSelectRef.current(id);
      }, 360);
    }
  }, []);

  const toggleRainSound = useCallback(async () => {
    if (!rainAudioRef.current) {
      rainAudioRef.current = createChillRainAudio();
    }
    const ctrl = rainAudioRef.current;
    if (ctrl.isPlaying()) {
      ctrl.stop();
      setRainSoundOn(false);
    } else {
      const ok = await ctrl.start();
      setRainSoundOn(ok);
    }
  }, []);

  const toggleLofiSound = useCallback(async () => {
    if (!lofiAudioRef.current) {
      lofiAudioRef.current = createLofiAudio();
    }
    const ctrl = lofiAudioRef.current;
    if (ctrl.isPlaying()) {
      ctrl.stop();
      setLofiSoundOn(false);
    } else {
      const ok = await ctrl.start();
      setLofiSoundOn(ok);
    }
  }, []);

  useEffect(() => {
    return () => {
      if (enterTimerRef.current) {
        window.clearTimeout(enterTimerRef.current);
      }
      if (veilTimerRef.current) {
        window.clearTimeout(veilTimerRef.current);
      }
      rainAudioRef.current?.dispose();
      rainAudioRef.current = null;
      lofiAudioRef.current?.dispose();
      lofiAudioRef.current = null;
    };
  }, []);

  // Build & run Three.js Photorealistic Studio Scene with real 2K GLTF models
  useEffect(() => {
    const container = canvasHostRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      queueMicrotask(() => setWebglFailed(true));
      return;
    }

    const gl = renderer.getContext();
    const debugExt = gl.getExtension("WEBGL_debug_renderer_info");
    const glRendererInfo = String(
      (debugExt
        ? gl.getParameter(debugExt.UNMASKED_RENDERER_WEBGL)
        : gl.getParameter(gl.RENDERER)) || ""
    );
    const isSoftwareWebGL = /swiftshader|llvmpipe|software/i.test(glRendererInfo);

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    const activePixelRatio = isSoftwareWebGL ? 0.45 : Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(activePixelRatio);
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    if (isSoftwareWebGL) {
      renderer.shadowMap.autoUpdate = false;
      renderer.shadowMap.needsUpdate = true;
    }
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.96;
    container.appendChild(renderer.domElement);

    const postFX = createCinematicPostFX({
      renderer,
      width,
      height,
      pixelRatio: activePixelRatio,
      isSoftwareWebGL,
    });

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x05070d);
    // Atmospheric midnight depth haze separates the razor-sharp desk foreground from the moody shadowed room
    scene.fog = new THREE.FogExp2(0x06070d, 0.044);

    // Real PBR Environment Map (IBL) via PMREMGenerator + RoomEnvironment
    // Kept moody & low so localized Edison tungsten pools & shadows carve true chiaroscuro contrast
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envRT = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.22;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 80);
    const baseCamPos = new THREE.Vector3(0.0, 2.02, 5.85);
    const baseCamTarget = new THREE.Vector3(0.0, 0.86, -0.45);

    const texturesToDispose: THREE.Texture[] = [];
    let isDisposed = false;

    // 1. True 90-Degree Architectural 3D Midnight Atelier Loft Room
    //    (Orthogonal red-brick PBR walls, twin built-in dark walnut floor-to-ceiling bookcases,
    //     real 3D matte-black steel industrial loft windows on left + flat rain/lightning shader)
    const backdropDome = createStudioBackdropDome();
    scene.add(backdropDome);

    const maxAnisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 16);
    const texLoader = new THREE.TextureLoader();

    const cityTex = texLoader.load("/assets/city-skyline-night.webp", () => {
      if (!isDisposed && isSoftwareWebGL) {
        postFX.render(scene, camera, 0);
      }
    });
    cityTex.colorSpace = THREE.SRGBColorSpace;
    cityTex.anisotropy = maxAnisotropy;
    texturesToDispose.push(cityTex);

    const roomWallGroup = new THREE.Group();
    scene.add(roomWallGroup);

    const atelierRoom = createAtelierRoom({
      texLoader,
      maxAnisotropy,
      lowPolyMode: isSoftwareWebGL,
    });
    texturesToDispose.push(...atelierRoom.textures);
    roomWallGroup.add(atelierRoom.group);

    // Flat 90-degree outdoor rainy night shader mounted directly behind the real 3D left steel mullions
    const windowRainSystem = createWindowRainSystem({
      ...atelierRoom.windowConfig,
      cityTexture: cityTex,
    });
    roomWallGroup.add(windowRainSystem.group);

    const baseWindowLightColor = new THREE.Color(0x6e98f0);
    const stormWindowLightColor = new THREE.Color(0xc2dcff);

    let maxYawRad = THREE.MathUtils.degToRad(44);
    let currentHFovRad = THREE.MathUtils.degToRad(58);
    let basePitchRad = Math.atan2(
      baseCamTarget.y - baseCamPos.y,
      baseCamPos.z - baseCamTarget.z
    );

    const updateResponsiveCamera = (w: number, h: number) => {
      const aspect = w / Math.max(h, 1);
      camera.aspect = aspect;
      if (aspect < 0.85) {
        // Mobile portrait framing: balanced distance keeping all 3 interactive artifacts & desk framed cleanly
        baseCamPos.set(0.0, 2.92, 8.15);
        baseCamTarget.set(0.0, 0.72, -0.32);
      } else if (aspect < 1.25) {
        baseCamPos.set(0.0, 2.55, 7.15);
        baseCamTarget.set(0.0, 0.78, -0.35);
      } else {
        baseCamPos.set(0.0, 2.02, 5.85);
        baseCamTarget.set(0.0, 0.86, -0.45);
      }
      camera.updateProjectionMatrix();

      // Limit total left-to-right viewing sweep cleanly inside the real 90-degree room (~138° total)
      const VIEW_SWEEP_ANGLE = THREE.MathUtils.degToRad(138);
      const vFovRad = THREE.MathUtils.degToRad(camera.fov);
      currentHFovRad = 2 * Math.atan(Math.tan(vFovRad * 0.5) * aspect);
      const roomBoundYaw = THREE.MathUtils.degToRad(52);
      const sweepYaw = Math.max(
        THREE.MathUtils.degToRad(24),
        VIEW_SWEEP_ANGLE * 0.5 - currentHFovRad * 0.5
      );
      maxYawRad = Math.min(roomBoundYaw, sweepYaw);
      basePitchRad = Math.atan2(
        baseCamTarget.y - baseCamPos.y,
        baseCamPos.z - baseCamTarget.z
      );
      postFX.setFocusDistance(baseCamPos.distanceTo(baseCamTarget));
    };
    updateResponsiveCamera(width, height);
    camera.position.copy(baseCamPos);
    camera.lookAt(baseCamTarget);

    const studioFloor = new THREE.Mesh(
      new THREE.CircleGeometry(28, 48),
      new THREE.MeshStandardMaterial({
        color: 0x06070c,
        roughness: 0.96,
        metalness: 0.02,
      })
    );
    studioFloor.rotation.x = -Math.PI / 2;
    studioFloor.position.y = -4.98;
    studioFloor.receiveShadow = true;
    scene.add(studioFloor);

    // 2. Cinema Chiaroscuro Midnight Lighting Rig
    //    Localized pools illuminate the sharp desk foreground while background brick & bookcases fall into velvety shadow.
    const hemiLight = new THREE.HemisphereLight(0x5274b5, 0x0e0805, 0.11);
    scene.add(hemiLight);

    // HERO LIGHT 1: Warm incandescent Edison PointLight seated inside the left pipe lampshade
    const pipeLampLight = new THREE.PointLight(0xffa63d, 12.2, 7.6, 1.8);
    pipeLampLight.position.set(-2.58, 1.48, -0.58);
    scene.add(pipeLampLight);

    // HERO LIGHT 2: Soft directional shadow caster aligned with the desk lamp beam (kept restrained so back walls stay moody!)
    const lampShadowLight = new THREE.DirectionalLight(0xffbd68, 0.88);
    lampShadowLight.position.set(-6.2, 3.3, -1.9);
    lampShadowLight.castShadow = true;
    const shadowRes = isSoftwareWebGL ? 512 : 1024;
    lampShadowLight.shadow.mapSize.set(shadowRes, shadowRes);
    lampShadowLight.shadow.camera.near = 1;
    lampShadowLight.shadow.camera.far = 18;
    lampShadowLight.shadow.camera.left = -4.8;
    lampShadowLight.shadow.camera.right = 4.8;
    lampShadowLight.shadow.camera.top = 4.2;
    lampShadowLight.shadow.camera.bottom = -4.2;
    lampShadowLight.shadow.bias = -0.0005;
    lampShadowLight.shadow.normalBias = 0.018;
    scene.add(lampShadowLight);

    // Cool rainy night window rim light from far-left (subtle idle moonlight, dramatic flash during lightning strikes!)
    const windowCoolLight = new THREE.DirectionalLight(0x5c88e6, 0.24);
    windowCoolLight.position.set(-7.2, 3.6, -1.8);
    scene.add(windowCoolLight);

    // Localized warm right-desk accent illuminating Brass Compass & Tabletop Portrait Frame (dies off before hitting back walls!)
    const deskRightFill = new THREE.PointLight(0xffb566, 4.4, 5.8, 1.75);
    deskRightFill.position.set(2.05, 1.95, 0.95);
    scene.add(deskRightFill);

    // Tight localized front bounce kissing the leather Book gold-foil & POV gloved hands without flattening back brick walls
    const frontBounce = new THREE.PointLight(0xf2d1a0, 1.85, 5.2, 1.8);
    frontBounce.position.set(0.15, 1.55, 2.55);
    scene.add(frontBounce);

    // Smooth dynamic focus light that glides toward whichever object is hovered
    const hoverSpotlight = new THREE.PointLight(0xffe1a8, 0, 5.5, 1.45);
    hoverSpotlight.position.set(0, 1.9, 0);
    scene.add(hoverSpotlight);

    // Subtle tabletop interaction halo textures (barely visible idle, blooms on hover)
    const goldHaloTex = createSoftHaloTexture("rgba(232, 194, 106, 0.68)");
    const indigoHaloTex = createSoftHaloTexture("rgba(129, 140, 248, 0.68)");
    const emeraldHaloTex = createSoftHaloTexture("rgba(52, 211, 153, 0.65)");
    texturesToDispose.push(goldHaloTex, indigoHaloTex, emeraldHaloTex);

    const createTableHalo = (radius: number, tex: THREE.CanvasTexture) => {
      const mat = new THREE.MeshBasicMaterial({
        map: tex,
        transparent: true,
        opacity: 0.16,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(radius * 2, radius * 2), mat);
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.y = 0.006;
      return { mesh, mat };
    };

    const hitMeshes: THREE.Object3D[] = [];

    // =========================================================================
    // 3. INTERACTIVE ARTIFACT ANCHOR GROUPS (Positioned on real wooden_table_02)
    // =========================================================================

    // Shared soft ambient-occlusion contact shadow texture for grounding every 3D object on the walnut desk
    const contactCanvas = document.createElement("canvas");
    contactCanvas.width = 256;
    contactCanvas.height = 256;
    const cCtx = contactCanvas.getContext("2d");
    if (cCtx) {
      const grad = cCtx.createRadialGradient(128, 128, 34, 128, 128, 124);
      grad.addColorStop(0, "rgba(0, 0, 0, 0.78)");
      grad.addColorStop(0.58, "rgba(0, 0, 0, 0.42)");
      grad.addColorStop(1, "rgba(0, 0, 0, 0)");
      cCtx.fillStyle = grad;
      cCtx.fillRect(0, 0, 256, 256);
    }
    const contactShadowTex = new THREE.CanvasTexture(contactCanvas);
    texturesToDispose.push(contactShadowTex);

    const createContactShadow = (w: number, h: number, opacity = 0.76) => {
      const mesh = new THREE.Mesh(
        new THREE.PlaneGeometry(w, h),
        new THREE.MeshBasicMaterial({
          map: contactShadowTex,
          transparent: true,
          depthWrite: false,
          opacity,
        })
      );
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.y = 0.0025;
      return mesh;
    };

    // --- OBJ 1 (TOP-LEFT): ACHIEVEMENTS (Tactical Championship Trophy) ---
    const achRoot = new THREE.Group();
    achRoot.position.copy(OBJECT_POSITIONS.achievements);
    scene.add(achRoot);

    const achHalo = createTableHalo(0.88, goldHaloTex);
    achRoot.add(achHalo.mesh);

    const achContactShadow = createContactShadow(0.92, 0.92, 0.74);
    achContactShadow.position.set(0.08, 0.0025, 0.03);
    achRoot.add(achContactShadow);

    const achFloat = new THREE.Group();
    achRoot.add(achFloat);

    const achHitbox = new THREE.Mesh(
      new THREE.CylinderGeometry(0.68, 0.68, 1.88, 16),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    achHitbox.position.y = 0.92;
    achHitbox.userData.sectionId = "achievements";
    achRoot.add(achHitbox);
    hitMeshes.push(achHitbox);

    // --- OBJ 2 (TOP-RIGHT): JOURNEY & NOTES (Real 2K Seadogs Compass) ---
    const journeyRoot = new THREE.Group();
    journeyRoot.position.copy(OBJECT_POSITIONS.journey);
    scene.add(journeyRoot);

    const journeyHalo = createTableHalo(0.92, indigoHaloTex);
    journeyRoot.add(journeyHalo.mesh);

    const journeyContactShadow = createContactShadow(1.06, 1.06, 0.72);
    journeyContactShadow.position.set(0.06, 0.0025, 0.02);
    journeyRoot.add(journeyContactShadow);

    const compassFloat = new THREE.Group();
    journeyRoot.add(compassFloat);

    const journeyHitbox = new THREE.Mesh(
      new THREE.CylinderGeometry(0.92, 0.92, 1.45, 16),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    journeyHitbox.position.y = 0.72;
    journeyHitbox.userData.sectionId = "journey";
    journeyRoot.add(journeyHitbox);
    hitMeshes.push(journeyHitbox);

    let compassNeedleNode: THREE.Object3D | null = null;
    let compassLidNode: THREE.Object3D | null = null;
    let compassLidBaseRotX = -2.09;
    let lampGlowSprite: THREE.Sprite | null = null;
    let lampBulbMat: THREE.MeshStandardMaterial | null = null;
    let lampHoodMat: THREE.MeshStandardMaterial | null = null;
    let lampFilamentMesh: THREE.Mesh | null = null;
    let frameAnchorGroup: THREE.Group | null = null;
    let lampFactor = 1.0;

    // Interactive raycast hitboxes for the two ambient hero desk props:
    // 1) Left Edison Pipe Lamp -> mechanical click toggle (Midnight Rain Mode!)
    const lampHitbox = new THREE.Mesh(
      new THREE.CylinderGeometry(0.66, 0.52, 2.05, 14),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    lampHitbox.position.set(-3.16, 1.0, -0.92);
    lampHitbox.userData.propAction = "toggle-lamp" satisfies InteractivePropAction;
    scene.add(lampHitbox);
    hitMeshes.push(lampHitbox);

    // 2) Right Tabletop Portrait Frame -> opens Quick Contact & CV Modal
    const frameHitbox = new THREE.Mesh(
      new THREE.BoxGeometry(1.12, 1.32, 0.72),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    frameHitbox.position.set(2.78, 0.64, -0.78);
    frameHitbox.rotation.y = -0.38;
    frameHitbox.userData.propAction = "open-contact" satisfies InteractivePropAction;
    scene.add(frameHitbox);
    hitMeshes.push(frameHitbox);

    // --- BOOK (BOTTOM-CENTER): Real Photogrammetry 3D Leather Book + Gold-Foil Decal ---
    const bookRoot = new THREE.Group();
    bookRoot.position.copy(OBJECT_POSITIONS.book);
    scene.add(bookRoot);

    const bookHalo = createTableHalo(1.18, emeraldHaloTex);
    bookRoot.add(bookHalo.mesh);

    const bookFloat = new THREE.Group();
    bookRoot.add(bookFloat);

    const bookAssembly = new THREE.Group();
    // Correct the raw scan's -8.5 deg tilt so the book sits cleanly forward with a subtle natural angle
    bookAssembly.rotation.y = 0.12;
    bookFloat.add(bookAssembly);

    // Grounded soft contact shadow right underneath the book on the tabletop
    const bookContactShadow = createContactShadow(1.86, 2.28, 0.84);
    bookContactShadow.position.set(0.08, 0.0025, 0.03);
    bookRoot.add(bookContactShadow);

    const bookHitbox = new THREE.Mesh(
      new THREE.BoxGeometry(2.05, 0.9, 2.15),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    bookHitbox.position.y = 0.28;
    bookHitbox.userData.sectionId = "book";
    bookRoot.add(bookHitbox);
    hitMeshes.push(bookHitbox);

    // 1st-Person POV Gloved Hands Pickup Controller (hidden idle, reaches up on click)
    const handPickup: HandPickupController = createHandPickupController(scene, {
      achievements: {
        root: achRoot,
        floatGroup: achFloat,
        contactShadow: achContactShadow,
        baseShadowOpacity: 0.74,
      },
      journey: {
        root: journeyRoot,
        floatGroup: compassFloat,
        contactShadow: journeyContactShadow,
        baseShadowOpacity: 0.72,
      },
      book: {
        root: bookRoot,
        floatGroup: bookFloat,
        assembly: bookAssembly,
        contactShadow: bookContactShadow,
        baseShadowOpacity: 0.84,
      },
    });

    // =========================================================================
    // 4. LOAD REAL POLY HAVEN 2K PBR GLTF MODELS
    // =========================================================================
    const loader = new GLTFLoader();
    let loadedCounter = 0;
    let roomPropsTriggered = false;
    const triggerRoomPropsLoad = () => {
      if (roomPropsTriggered || isDisposed) return;
      roomPropsTriggered = true;
      loader.load(MODEL_PATHS.vintageBooks, (gltf) => {
        if (isDisposed) return;
        atelierRoom.populateVintageBooks(gltf.scene);
      });
      loader.load(MODEL_PATHS.encyclopedias, (gltf) => {
        if (isDisposed) return;
        atelierRoom.populateEncyclopedias(gltf.scene);
      });
      loader.load(MODEL_PATHS.vintageCamera, (gltf) => {
        if (isDisposed) return;
        atelierRoom.populateVintageCameras(gltf.scene);
      });
      loader.load(MODEL_PATHS.pottedPlant, (gltf) => {
        if (isDisposed) return;
        atelierRoom.populatePlants(gltf.scene);
      });
      loader.load(MODEL_PATHS.ceilingLamp, (gltf) => {
        if (isDisposed) return;
        atelierRoom.attachCeilingPendant(gltf.scene);
      });
      loader.load(MODEL_PATHS.wallSconce, (gltf) => {
        if (isDisposed) return;
        atelierRoom.attachWallSconce(gltf.scene);
      });
    };

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    let introStartMs: number | null = null;
    let introDone = Boolean(prefersReducedMotion || isSoftwareWebGL);

    const markLoaded = () => {
      loadedCounter += 1;
      if (isSoftwareWebGL) {
        renderer.shadowMap.needsUpdate = true;
      }
      if (!isDisposed) {
        setModelsLoadedCount(loadedCounter);
      }
      if (loadedCounter >= 6) {
        if (!introDone && introStartMs === null) {
          introStartMs = performance.now();
          // Start camera gently elevated & pulled back for a silky 1.25s establishing glide into the desk
          camera.position.set(baseCamPos.x, baseCamPos.y + 0.54, baseCamPos.z + 0.92);
          currentCamTarget.set(baseCamTarget.x, baseCamTarget.y + 0.14, baseCamTarget.z);
        }
        // Load background bookcase props right after the 6 hero desk models are ready
        triggerRoomPropsLoad();
      }
    };

    // 4a. Real Vintage Wooden Table (top surface aligned exactly to y = 0)
    loader.load(
      MODEL_PATHS.table,
      (gltf) => {
        if (isDisposed) return;
        const tableObj = gltf.scene;
        fitModelToGround(tableObj, 8.3, true);
        // Deepen walnut finish slightly for rich oiled dark-academia midnight desk photography
        tableObj.traverse((child) => {
          if (child instanceof THREE.Mesh && child.material instanceof THREE.MeshStandardMaterial) {
            child.material.color.setHex(0xa88d76);
            child.material.envMapIntensity = 0.65;
          }
        });
        scene.add(tableObj);
        markLoaded();
      },
      undefined,
      () => markLoaded()
    );

    // 4b. FIFA Club World Cup Trophy (OBJ 1: Achievements — optimized 16K-tri golden orbital trophy)
    loader.load(
      MODEL_PATHS.trophy,
      (gltf) => {
        if (isDisposed) return;
        const trophyObj = gltf.scene;
        fitModelToGround(trophyObj, 1.56, false);
        trophyObj.rotation.y = 0.35;
        trophyObj.traverse((child) => {
          if (child instanceof THREE.Mesh && child.material instanceof THREE.MeshStandardMaterial) {
            // Preserve authentic golden finish with crisp specular gleam in the dark moody room
            child.material.envMapIntensity = 2.6;
            child.material.roughness = Math.max(child.material.roughness, 0.16);
          }
        });
        achFloat.add(trophyObj);
        markLoaded();
      },
      undefined,
      () => markLoaded()
    );

    // 4c. Real Seadogs Antique Brass Compass (OBJ 2: Journey & Notes)
    loader.load(
      MODEL_PATHS.compass,
      (gltf) => {
        if (isDisposed) return;
        const compassObj = gltf.scene;
        fitModelToGround(compassObj, 1.42, false);
        compassObj.rotation.y = -0.32;

        compassNeedleNode = compassObj.getObjectByName("seadogs_compass_needle") ?? null;
        compassLidNode = compassObj.getObjectByName("seadogs_compass_lid") ?? null;
        if (compassLidNode) {
          compassLidBaseRotX = compassLidNode.rotation.x;
        }

        compassFloat.add(compassObj);
        markLoaded();
      },
      undefined,
      () => markLoaded()
    );

    // 4d. Real Industrial Pipe Lamp with Glowing Edison Bulb (Back-Left of Desk)
    loader.load(
      MODEL_PATHS.lamp,
      (gltf) => {
        if (isDisposed) return;
        const lampObj = gltf.scene;
        fitModelToGround(lampObj, 1.95, false);
        lampObj.position.set(-3.16, 0, -0.92);
        lampObj.rotation.y = 0.62;

        // Prevent the lampshade mesh from self-occluding its own SpotLight beam,
        // and add a subtle warm tungsten bounce inside the metallic hood (zero extra light cost!)
        lampObj.traverse((child) => {
          if (child instanceof THREE.Mesh) {
            child.castShadow = false;
            if (
              child.material instanceof THREE.MeshStandardMaterial &&
              child.material.name === "industrial_pipe_lamp"
            ) {
              child.material.emissive = new THREE.Color(0x3a220b);
              child.material.emissiveIntensity = 0.55;
              lampHoodMat = child.material;
            }
          }
        });

        // Grounded ambient occlusion shadow underneath the heavy cast-iron lamp base
        const lampContactShadow = createContactShadow(1.15, 1.15, 0.82);
        lampContactShadow.position.set(-3.16, 0.0025, -0.92);
        scene.add(lampContactShadow);

        // Light up the real Edison glass bulb + add glowing tungsten filament core & soft bloom sprite
        const bulbNode = lampObj.getObjectByName("industrial_pipe_lamp_bulb");
        if (bulbNode) {
          bulbNode.traverse((child) => {
            if (child instanceof THREE.Mesh && child.material instanceof THREE.MeshStandardMaterial) {
              child.material.emissiveMap = null;
              child.material.color.setHex(0xffe6b8);
              child.material.emissive = new THREE.Color(0xffaa38);
              child.material.emissiveIntensity = 2.6;
              child.material.opacity = 0.58;
              child.material.transparent = true;
              child.material.needsUpdate = true;
              lampBulbMat = child.material;
            }
          });

          lampObj.updateMatrixWorld(true);
          const bulbBox = new THREE.Box3().setFromObject(bulbNode);
          const bulbWorldCenter = bulbBox.getCenter(new THREE.Vector3());

          // Glowing incandescent tungsten filament core inside the glass bulb
          const filamentCore = new THREE.Mesh(
            new THREE.CapsuleGeometry(0.022, 0.065, 6, 12),
            new THREE.MeshBasicMaterial({ color: 0xfff6dc })
          );
          filamentCore.position.copy(bulbWorldCenter);
          filamentCore.rotation.z = -0.35;
          scene.add(filamentCore);
          lampFilamentMesh = filamentCore;

          // Soft warm amber volumetric halo inside the lampshade
          const glowTex = createGlowParticleTexture();
          texturesToDispose.push(glowTex);
          const glowSprite = new THREE.Sprite(
            new THREE.SpriteMaterial({
              map: glowTex,
              color: 0xffc160,
              transparent: true,
              opacity: 0.78,
              blending: THREE.AdditiveBlending,
              depthWrite: false,
            })
          );
          glowSprite.position.copy(bulbWorldCenter);
          glowSprite.scale.set(0.68, 0.68, 1);
          scene.add(glowSprite);
          lampGlowSprite = glowSprite;

          // Anchor the warm Edison light directly inside the glowing bulb!
          pipeLampLight.position.set(
            bulbWorldCenter.x + 0.14,
            bulbWorldCenter.y - 0.06,
            bulbWorldCenter.z + 0.12
          );
          if (isSoftwareWebGL) {
            renderer.shadowMap.needsUpdate = true;
          }
        }

        scene.add(lampObj);
        markLoaded();
      },
      undefined,
      () => markLoaded()
    );

    // 4e. Real Scanned Leather Book (notebook.glb) + Gold-Foil "BAO LE" Decal
    loader.load(
      MODEL_PATHS.book,
      (gltf) => {
        if (isDisposed) return;
        const bookModel = gltf.scene;
        fitModelToGround(bookModel, 1.92, false);
        // Slightly deepen worn leather tone so antique gold foil pops crisply under warm lamp
        bookModel.traverse((child) => {
          if (child instanceof THREE.Mesh && child.material instanceof THREE.MeshStandardMaterial) {
            child.material.color.setHex(0xb8aea8);
            child.material.envMapIntensity = 0.9;
          }
        });
        bookAssembly.add(bookModel);
        bookAssembly.updateMatrixWorld(true);

        const decalResult = attachGoldFoilDecalToBook(bookAssembly);
        texturesToDispose.push(...decalResult.textures);
        markLoaded();
      },
      undefined,
      () => markLoaded()
    );

    // 4f. Real Poly Haven 3D Tabletop Picture Frame (right desk corner) displaying user's avatar.jpg
    const tabletopAvatarTex = createTabletopAvatarTexture("/assets/avatar.jpg", () => {
      if (!isDisposed && isSoftwareWebGL) {
        postFX.render(scene, camera, 0);
      }
    });
    texturesToDispose.push(tabletopAvatarTex);

    loader.load(
      MODEL_PATHS.frame,
      (gltf) => {
        if (isDisposed) return;
        const frameObj = gltf.scene;

        // Poly Haven standing_picture_frame_01 already sits flush at y=0 (both front wood base & easel foot)
        fitModelToGround(frameObj, 1.24, false);

        const frameAnchor = new THREE.Group();
        // Right desk corner mirroring the far-left pipe lamp, visible cleanly on both 1440x900 and 21:9 ultrawide
        frameAnchor.position.set(2.78, 0, -0.78);
        // Model front faces +X -> -PI/2 faces viewer (+Z), extra -0.38 rad angles it gracefully inward from right corner
        frameAnchor.rotation.y = -Math.PI / 2 - 0.38;
        frameAnchor.add(frameObj);
        frameAnchorGroup = frameAnchor;

        // Configure Poly Haven's 3 authentic PBR sub-materials: dark wood + physical mat, recessed artwork, & clear glass pane
        frameObj.traverse((child) => {
          if (child instanceof THREE.Mesh && child.material instanceof THREE.MeshStandardMaterial) {
            const matName = child.material.name.toLowerCase();
            if (matName.includes("artwork")) {
              child.material.map = tabletopAvatarTex;
              child.material.normalMap = null;
              child.material.color.setHex(0xffffff);
              child.material.metalness = 0.0;
              child.material.roughness = 0.62;
              child.material.envMapIntensity = 0.22;
              child.material.needsUpdate = true;
            } else if (matName.includes("glass")) {
              child.castShadow = false;
              child.receiveShadow = false;
              child.material.map = null;
              child.material.color.setHex(0xfff6e8);
              child.material.transparent = true;
              child.material.opacity = 0.11;
              child.material.roughness = 0.08;
              child.material.metalness = 0.14;
              child.material.envMapIntensity = 0.95;
              child.material.depthWrite = false;
              child.material.needsUpdate = true;
            } else {
              // Dark wood moulding, real 3D physical ivory mat & brass back hinges
              child.material.color.setHex(0xb8aea0);
              child.material.envMapIntensity = 0.45;
              child.material.needsUpdate = true;
            }
          }
        });

        // Grounded two-part contact shadow attached directly inside frameAnchor
        const frontEdgeShadow = createContactShadow(0.30, 1.06, 0.88);
        frontEdgeShadow.position.set(0.18, 0.0028, 0);
        frameAnchor.add(frontEdgeShadow);
        const easelFootprintShadow = createContactShadow(0.86, 1.12, 0.64);
        easelFootprintShadow.position.set(-0.04, 0.002, 0);
        frameAnchor.add(easelFootprintShadow);

        scene.add(frameAnchor);

        markLoaded();
      },
      undefined,
      () => markLoaded()
    );

    // 4g. Rigged 1st-Person POV Gloved Arms (cached silently in background; hidden until click pickup)
    loader.load(MODEL_PATHS.hands, (gltf) => {
      if (isDisposed) return;
      handPickup.attachModel(gltf.scene);
    });

    // =========================================================================
    // 5. Subtle Fine Dust Motes Catching the Lamp Light (Photorealistic scale)
    // =========================================================================
    const particleCount = 75;
    const positions = new Float32Array(particleCount * 3);
    const speeds = new Float32Array(particleCount);
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 8.5;
      positions[i * 3 + 1] = Math.random() * 3.8 + 0.15;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 6.0;
      speeds[i] = 0.08 + Math.random() * 0.16;
    }

    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const particleTex = createGlowParticleTexture();
    texturesToDispose.push(particleTex);

    const particles = new THREE.Points(
      particleGeo,
      new THREE.PointsMaterial({
        size: 0.055,
        map: particleTex,
        color: 0xf7deb0,
        transparent: true,
        opacity: 0.42,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    scene.add(particles);

    // =========================================================================
    // 6. Raycasting, 180-Degree Human-Eye Yaw/Pitch Drag, & Smooth Loop
    // =========================================================================
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2(99, 99);
    const parallaxTarget = { x: 0, y: 0 };
    const parallaxCurrent = { x: 0, y: 0 };
    const dragAngleTarget = { yaw: 0, pitch: 0 };
    const dragAngleCurrent = { yaw: 0, pitch: 0 };
    const currentCamTarget = baseCamTarget.clone();

    let isDragging = false;
    let didDrag = false;
    let dragStartX = 0;
    let dragStartY = 0;
    let dragOriginYaw = 0;
    let dragOriginPitch = 0;

    renderer.domElement.style.cursor = "grab";

    const onPointerDown = (e: PointerEvent) => {
      if (enteringRef.current || e.button !== 0) return;
      isDragging = true;
      didDrag = false;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      dragOriginYaw = dragAngleTarget.yaw;
      dragOriginPitch = dragAngleTarget.pitch;
      try {
        renderer.domElement.setPointerCapture(e.pointerId);
      } catch {
        // Ignore pointer capture restrictions
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      pointerNdc.set(nx, ny);
      parallaxTarget.x = nx;
      parallaxTarget.y = ny;

      if (enteringRef.current) return;

      if (isDragging) {
        const dx = e.clientX - dragStartX;
        const dy = e.clientY - dragStartY;
        if (!didDrag && Math.hypot(dx, dy) > 6) {
          didDrag = true;
          if (hoveredRef.current !== null) {
            hoveredRef.current = null;
            setHoveredId(null);
          }
          renderer.domElement.style.cursor = "grabbing";
        }
        if (didDrag) {
          // True 1:1 spherical head-turn along the 180-degree semicircle (-maxYaw left .. +maxYaw right)
          dragAngleTarget.yaw = THREE.MathUtils.clamp(
            dragOriginYaw - (dx / Math.max(rect.width, 1)) * currentHFovRad * 1.25,
            -maxYawRad,
            maxYawRad
          );
          dragAngleTarget.pitch = THREE.MathUtils.clamp(
            dragOriginPitch + (dy / Math.max(rect.height, 1)) * 0.42,
            -0.14,
            0.22
          );
        }
        return;
      }

      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(hitMeshes, false);
      const hitData = hits.length > 0 ? hits[0].object.userData : null;
      const nextHover = (hitData?.sectionId as StudioSectionId | undefined) ?? null;
      const nextProp = (hitData?.propAction as InteractivePropAction | undefined) ?? null;

      if (nextHover !== hoveredRef.current) {
        hoveredRef.current = nextHover;
        setHoveredId(nextHover);
      }
      if (nextProp !== hoveredPropRef.current) {
        hoveredPropRef.current = nextProp;
        setHoveredProp(nextProp);
      }
      renderer.domElement.style.cursor = nextHover || nextProp ? "pointer" : "grab";
    };

    const finishDrag = (e?: PointerEvent) => {
      if (!isDragging) return;
      isDragging = false;
      if (e) {
        try {
          if (renderer.domElement.hasPointerCapture(e.pointerId)) {
            renderer.domElement.releasePointerCapture(e.pointerId);
          }
        } catch {
          // Ignore pointer capture restrictions
        }
      }
      renderer.domElement.style.cursor =
        hoveredRef.current || hoveredPropRef.current ? "pointer" : "grab";
    };

    const onPointerLeave = () => {
      parallaxTarget.x = 0;
      parallaxTarget.y = 0;
      if (!isDragging) {
        if (hoveredRef.current !== null) {
          hoveredRef.current = null;
          setHoveredId(null);
        }
        if (hoveredPropRef.current !== null) {
          hoveredPropRef.current = null;
          setHoveredProp(null);
        }
        renderer.domElement.style.cursor = "grab";
      }
    };

    const onClick = (e: MouseEvent) => {
      if (enteringRef.current) return;
      if (didDrag) {
        didDrag = false;
        return;
      }
      const rect = renderer.domElement.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(new THREE.Vector2(nx, ny), camera);
      const hits = raycaster.intersectObjects(hitMeshes, false);
      if (hits.length > 0) {
        const data = hits[0].object.userData;
        if (data.sectionId) {
          triggerSelect(data.sectionId as StudioSectionId);
        } else if (data.propAction === "toggle-lamp") {
          toggleDeskLamp();
        } else if (data.propAction === "open-contact") {
          onOpenContactRef.current?.();
        }
      }
    };

    const onDoubleClick = () => {
      if (enteringRef.current || hoveredRef.current || hoveredPropRef.current) return;
      dragAngleTarget.yaw = 0;
      dragAngleTarget.pitch = 0;
    };

    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    renderer.domElement.addEventListener("pointermove", onPointerMove);
    renderer.domElement.addEventListener("pointerup", finishDrag);
    renderer.domElement.addEventListener("pointercancel", finishDrag);
    renderer.domElement.addEventListener("pointerleave", onPointerLeave);
    renderer.domElement.addEventListener("click", onClick);
    renderer.domElement.addEventListener("dblclick", onDoubleClick);

    const viewportSize = { w: width, h: height };
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = entry.contentRect.width;
        const h = entry.contentRect.height;
        if (w < 2 || h < 2) continue;
        viewportSize.w = w;
        viewportSize.h = h;
        renderer.setSize(w, h);
        postFX.resize(w, h, activePixelRatio);
        updateResponsiveCamera(w, h);
        camera.updateMatrixWorld();
        syncAnchorPins();
      }
    });
    resizeObserver.observe(container);

    const projectAnchorVec = new THREE.Vector3();
    const anchorOffsets: Record<StudioSectionId, THREE.Vector3> = {
      achievements: new THREE.Vector3(
        OBJECT_POSITIONS.achievements.x,
        1.72,
        OBJECT_POSITIONS.achievements.z
      ),
      journey: new THREE.Vector3(
        OBJECT_POSITIONS.journey.x,
        1.56,
        OBJECT_POSITIONS.journey.z
      ),
      book: new THREE.Vector3(
        OBJECT_POSITIONS.book.x,
        0.78,
        OBJECT_POSITIONS.book.z
      ),
    };

    // Direct GPU-composited DOM sync (0ms lag, 0 React re-renders, sub-pixel locked to 3D objects)
    const lastPinState: Record<StudioSectionId, string> = {
      achievements: "",
      journey: "",
      book: "",
    };
    const syncAnchorPins = () => {
      const vw = viewportSize.w;
      const vh = viewportSize.h;
      (["achievements", "journey", "book"] as StudioSectionId[]).forEach((id) => {
        const wrapper = anchorElRefs.current[id];
        if (!wrapper) return;
        projectAnchorVec.copy(anchorOffsets[id]).project(camera);
        const px = (projectAnchorVec.x * 0.5 + 0.5) * vw;
        const py = (-projectAnchorVec.y * 0.5 + 0.5) * vh;
        const inView =
          projectAnchorVec.z < 1 &&
          px >= -80 &&
          px <= vw + 80 &&
          py >= 36 &&
          py <= vh + 40;
        const tf = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) translate(-50%, -100%)`;
        const stateKey = `${tf}|${inView ? 1 : 0}`;
        if (lastPinState[id] === stateKey) return;
        lastPinState[id] = stateKey;
        wrapper.style.transform = tf;
        wrapper.style.opacity = inView ? "1" : "0";
        wrapper.style.pointerEvents = inView ? "auto" : "none";
      });
    };

    let rafId = 0;
    let swTimerId: number | null = null;
    let isLoopRunning = false;
    const startTime = performance.now();
    let prevTime = startTime;

    const scheduleNextFrame = () => {
      if (isDisposed || !isActiveRef.current) {
        isLoopRunning = false;
        return;
      }
      if (isSoftwareWebGL) {
        swTimerId = window.setTimeout(() => {
          swTimerId = null;
          if (!isDisposed && isActiveRef.current) {
            rafId = window.requestAnimationFrame(animate);
          } else {
            isLoopRunning = false;
          }
      }, 480);
} else {
  rafId = window.requestAnimationFrame(animate);
}
    };

const animate = () => {
  if (isDisposed || !isActiveRef.current) {
    isLoopRunning = false;
    return;
  }
  isLoopRunning = true;
  const nowMs = performance.now();

  const dt = Math.min((nowMs - prevTime) / 1000, 0.05);
  prevTime = nowMs;
  const t = (nowMs - startTime) / 1000;
  const activeHover = hoveredRef.current;
  const activeEnter = enteringRef.current;

  // Keep target yaw clamped if viewport was resized
  dragAngleTarget.yaw = THREE.MathUtils.clamp(dragAngleTarget.yaw, -maxYawRad, maxYawRad);

  // Damped mouse hover parallax + true human-eye spherical yaw/pitch rotation (180° arc)
  parallaxCurrent.x += (parallaxTarget.x - parallaxCurrent.x) * 0.055;
  parallaxCurrent.y += (parallaxTarget.y - parallaxCurrent.y) * 0.055;
  dragAngleCurrent.yaw += (dragAngleTarget.yaw - dragAngleCurrent.yaw) * 0.1;
  dragAngleCurrent.pitch += (dragAngleTarget.pitch - dragAngleCurrent.pitch) * 0.1;

  const pickupState = handPickup.isActive()
    ? handPickup.update(nowMs, camera, currentCamTarget)
    : { active: false, progress: 0, sectionId: null as StudioSectionId | null };

  if (pickupState.active) {
    introDone = true;
    // Hand pickup choreography drives camera lean-in and held object directly
  } else if (activeEnter) {
    introDone = true;
    const focusWorld = OBJECT_POSITIONS[activeEnter];
    const desiredCam = new THREE.Vector3(
      focusWorld.x * 0.8,
      1.45,
      focusWorld.z + 2.25
    );
    const desiredLook = new THREE.Vector3(focusWorld.x, 0.45, focusWorld.z);
    camera.position.lerp(desiredCam, 0.09);
    currentCamTarget.lerp(desiredLook, 0.11);
  } else if (!introDone && introStartMs !== null) {
    if (isDragging) {
      introDone = true;
    } else {
      const p = Math.min((nowMs - introStartMs) / 1250, 1);
      const ease = 1 - Math.pow(1 - p, 3);
      camera.position.set(
        baseCamPos.x,
        baseCamPos.y + 0.54 * (1 - ease),
        baseCamPos.z + 0.92 * (1 - ease)
      );
      currentCamTarget.set(
        baseCamTarget.x,
        baseCamTarget.y + 0.14 * (1 - ease),
        baseCamTarget.z
      );
      if (p >= 1) {
        introDone = true;
      }
    }
  } else {
    const totalYaw = THREE.MathUtils.clamp(
      dragAngleCurrent.yaw + parallaxCurrent.x * 0.045,
      -maxYawRad,
      maxYawRad
    );
    const totalPitch = basePitchRad + dragAngleCurrent.pitch + parallaxCurrent.y * 0.025;

    // Subtle seated neck-pivot arc + true spherical eye gaze direction
    // (0.46 horizontal head lean makes outdoor city & rain parallax behind window mullions unmistakably 3D!)
    const desiredCam = new THREE.Vector3(
      baseCamPos.x + Math.sin(totalYaw) * 0.46,
      baseCamPos.y,
      baseCamPos.z + (1 - Math.cos(totalYaw)) * 0.22
    );
    const gazeX = Math.sin(totalYaw) * Math.cos(totalPitch);
    const gazeY = Math.sin(totalPitch);
    const gazeZ = -Math.cos(totalYaw) * Math.cos(totalPitch);
    const desiredLook = new THREE.Vector3(
      desiredCam.x + gazeX * 6.5,
      desiredCam.y + gazeY * 6.5,
      desiredCam.z + gazeZ * 6.5
    );

    camera.position.lerp(desiredCam, 0.14);
    currentCamTarget.lerp(desiredLook, 0.16);
  }
  camera.lookAt(currentCamTarget);

  // Smooth Edison lamp ON/OFF switch animation (toggles cozy Midnight Rain Mode!)
  const targetLamp = lampOnRef.current ? 1.0 : 0.0;
  lampFactor += (targetLamp - lampFactor) * 0.16;

  // Subtle living flicker on the Edison filament bulb, warm desk lamp light & shadow key
  const flicker = Math.sin(t * 7.5) * 0.18 + Math.sin(t * 2.1) * 0.22;
  pipeLampLight.intensity = (12.2 + flicker * 0.65) * lampFactor;
  lampShadowLight.intensity = 0.22 + (0.68 + flicker * 0.05) * lampFactor;
  if (lampGlowSprite) {
    const s = 0.68 + flicker * 0.06;
    lampGlowSprite.scale.set(s, s, 1);
    lampGlowSprite.material.opacity = (0.76 + flicker * 0.08) * lampFactor;
    lampGlowSprite.visible = lampFactor > 0.02;
  }
  if (lampBulbMat) {
    lampBulbMat.emissiveIntensity = 2.6 * lampFactor;
    lampBulbMat.opacity = 0.24 + 0.34 * lampFactor;
  }
  if (lampHoodMat) {
    lampHoodMat.emissiveIntensity = 0.55 * lampFactor;
  }
  if (lampFilamentMesh) {
    lampFilamentMesh.visible = lampFactor > 0.05;
  }
  if (frameAnchorGroup) {
    const frameHovered = hoveredPropRef.current === "open-contact";
    const targetFrameY = frameHovered ? 0.055 : 0;
    frameAnchorGroup.position.y += (targetFrameY - frameAnchorGroup.position.y) * 0.14;
  }

  // Dynamic hover spotlight glides smoothly over active artifact
  const spotlightTargetId = pickupState.sectionId ?? activeHover;
  if (spotlightTargetId) {
    const targetPos = OBJECT_POSITIONS[spotlightTargetId];
    hoverSpotlight.position.lerp(
      new THREE.Vector3(targetPos.x, 2.05, targetPos.z + 0.35),
      0.12
    );
    hoverSpotlight.intensity += (6.5 - hoverSpotlight.intensity) * 0.12;
    hoverSpotlight.color.setHex(
      spotlightTargetId === "journey"
        ? 0xb4c2ff
        : spotlightTargetId === "book"
          ? 0x86f0c6
          : 0xffe0a3
    );
  } else {
    hoverSpotlight.intensity += (0 - hoverSpotlight.intensity) * 0.08;
  }

  // OBJ 1: Championship Trophy (subtle tactile lift & gleam on hover; handPickup takes over on click)
  const achActive = activeHover === "achievements" || activeEnter === "achievements";
  if (pickupState.sectionId !== "achievements") {
    achFloat.position.y += ((achActive ? 0.2 : 0) - achFloat.position.y) * 0.1;
    achFloat.rotation.y += dt * (achActive ? 0.48 : 0.0);
    achContactShadow.material.opacity += ((achActive ? 0.3 : 0.74) - achContactShadow.material.opacity) * 0.1;
  }
  achHalo.mat.opacity += ((achActive ? 0.65 : 0.14) - achHalo.mat.opacity) * 0.1;

  // OBJ 2: Seadogs Compass (real needle magnetic sway + gentle tilt & lid open on hover)
  const journeyActive = activeHover === "journey" || activeEnter === "journey";
  if (pickupState.sectionId !== "journey") {
    compassFloat.position.y += ((journeyActive ? 0.24 : 0) - compassFloat.position.y) * 0.1;
    compassFloat.rotation.x += ((journeyActive ? 0.2 : 0) - compassFloat.rotation.x) * 0.1;
    journeyContactShadow.material.opacity += ((journeyActive ? 0.28 : 0.72) - journeyContactShadow.material.opacity) * 0.1;
  }
  if (compassNeedleNode) {
    compassNeedleNode.rotation.y = journeyActive
      ? compassNeedleNode.rotation.y + dt * 3.4
      : Math.sin(t * 1.4) * 0.16 + Math.sin(t * 0.5) * 0.08;
  }
  if (compassLidNode) {
    const targetLid = journeyActive ? compassLidBaseRotX - 0.16 : compassLidBaseRotX;
    compassLidNode.rotation.x += (targetLid - compassLidNode.rotation.x) * 0.1;
  }
  journeyHalo.mat.opacity += ((journeyActive ? 0.68 : 0.14) - journeyHalo.mat.opacity) * 0.1;

  // BOOK: Real Leather Notebook (lifts cleanly above tabletop & tilts gracefully toward viewer on hover)
  const bookActive = activeHover === "book" || activeEnter === "book";
  if (pickupState.sectionId !== "book") {
    bookFloat.position.y += ((bookActive ? 0.44 : 0) - bookFloat.position.y) * 0.1;
    const targetBookPitch = bookActive ? 0.22 : 0;
    bookAssembly.rotation.x += (targetBookPitch - bookAssembly.rotation.x) * 0.1;
    bookContactShadow.material.opacity += ((bookActive ? 0.26 : 0.84) - bookContactShadow.material.opacity) * 0.1;
  }
  bookHalo.mat.opacity += ((bookActive ? 0.72 : 0.16) - bookHalo.mat.opacity) * 0.1;

  // Update refractive rain-on-glass shader + dual-depth outdoor 3D rain + occasional storm lightning
  const rainTelemetry = windowRainSystem.update(t, camera.position, roomWallGroup.position);
  const flash = rainTelemetry.flashIntensity;
  // Realistic 3D cool blue-white lightning light spill through the left window onto the desk, lamp, trophy & brick walls!
  // Slightly amplifies cozy midnight-blue moonlight when the Edison desk lamp is switched OFF!
  const baseMoonlight = 0.24 + (1.0 - lampFactor) * 0.26;
  windowCoolLight.intensity = baseMoonlight + flash * 4.2;
  windowCoolLight.color.lerpColors(baseWindowLightColor, stormWindowLightColor, flash);
  hemiLight.intensity = 0.11 + flash * 0.46;
  atelierRoom.updateAtmosphere(t, flash);
  if (rainTelemetry.strikeTriggered) {
    rainAudioRef.current?.triggerThunder(rainTelemetry.strikeStrength);
  }

  // Gentle dust mote drift
  const posAttr = particleGeo.getAttribute("position") as THREE.BufferAttribute;
  for (let i = 0; i < particleCount; i++) {
    let py = posAttr.getY(i) + speeds[i] * dt * 0.35;
    if (py > 4.0) py = 0.15;
    posAttr.setY(i, py);
  }
  posAttr.needsUpdate = true;

  camera.updateMatrixWorld();
  postFX.render(scene, camera, t);
  syncAnchorPins();

  scheduleNextFrame();
};

loopControlRef.current = {
  startPickup: (id: StudioSectionId) => {
    if (isDisposed) return;
    isDragging = false;
    didDrag = false;
    handPickup.start(id, camera, currentCamTarget);
  },
  pause: () => {
    if (rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    }
    if (swTimerId !== null) {
      window.clearTimeout(swTimerId);
      swTimerId = null;
    }
    isLoopRunning = false;
  },
  resume: () => {
    if (isDisposed) return;
    handPickup.reset();
    parallaxTarget.x = 0;
    parallaxTarget.y = 0;
    parallaxCurrent.x = 0;
    parallaxCurrent.y = 0;
    dragAngleTarget.yaw = 0;
    dragAngleTarget.pitch = 0;
    dragAngleCurrent.yaw = 0;
    dragAngleCurrent.pitch = 0;
    isDragging = false;
    didDrag = false;
    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;
    if (w >= 2 && h >= 2) {
      viewportSize.w = w;
      viewportSize.h = h;
      renderer.setSize(w, h);
      postFX.resize(w, h, activePixelRatio);
      updateResponsiveCamera(w, h);
    }
    camera.position.copy(baseCamPos);
    currentCamTarget.copy(baseCamTarget);
    camera.lookAt(currentCamTarget);
    camera.updateMatrixWorld();
    syncAnchorPins();
    renderer.domElement.style.cursor = "grab";
    prevTime = performance.now();
    if (!isLoopRunning) {
      animate();
    }
  },
};

if (isActiveRef.current) {
  animate();
}

return () => {
  isDisposed = true;
  loopControlRef.current = null;
  window.cancelAnimationFrame(rafId);
  if (swTimerId !== null) {
    window.clearTimeout(swTimerId);
    swTimerId = null;
  }
  resizeObserver.disconnect();
  renderer.domElement.removeEventListener("pointerdown", onPointerDown);
  renderer.domElement.removeEventListener("pointermove", onPointerMove);
  renderer.domElement.removeEventListener("pointerup", finishDrag);
  renderer.domElement.removeEventListener("pointercancel", finishDrag);
  renderer.domElement.removeEventListener("pointerleave", onPointerLeave);
  renderer.domElement.removeEventListener("click", onClick);
  renderer.domElement.removeEventListener("dblclick", onDoubleClick);

  envRT.dispose();
  postFX.dispose();
  windowRainSystem.dispose();
  handPickup.dispose();
  texturesToDispose.forEach((tex) => tex.dispose());
  scene.traverse((obj) => {
    if (obj instanceof THREE.Mesh || obj instanceof THREE.Points) {
      obj.geometry.dispose();
      if (Array.isArray(obj.material)) {
        obj.material.forEach((m) => m.dispose());
      } else {
        obj.material.dispose();
      }
    }
  });
  renderer.dispose();
  if (renderer.domElement.parentNode === container) {
    container.removeChild(renderer.domElement);
  }
};
  }, [triggerSelect, toggleDeskLamp]);

const objectOrder: StudioSectionId[] = ["achievements", "journey", "book"];
const isLoadingModels = !webglFailed && modelsLoadedCount < 6;

return (
  <section
    data-testid="studio-3d-hub"
    className="desk-stage relative flex min-h-dvh w-full flex-col justify-between overflow-hidden select-none"
  >
    {/* Three.js WebGL Canvas Layer */}
    {!webglFailed ? (
      <div
        ref={canvasHostRef}
        aria-label="Interactive 3D Portfolio Studio"
        className="absolute inset-0 z-0 h-full w-full touch-none"
      />
    ) : (
      <div className="desk-grid absolute inset-0 z-0" />
    )}

    {/* Subtle cinematic vignette overlay */}
    <div
      className="pointer-events-none absolute inset-0 z-[1]"
      style={{
        background:
          "radial-gradient(ellipse 88% 84% at 50% 48%, transparent 56%, rgba(4, 6, 13, 0.62) 100%)",
      }}
    />

    {/* Editorial Midnight Atelier Loading Curtain (fades smoothly once the 6 hero desk models are ready) */}
    <div
      data-testid="studio-loading-curtain"
      aria-hidden={!isLoadingModels}
      className={`pointer-events-none absolute inset-0 z-40 flex flex-col items-center justify-center bg-[#05070e]/95 px-6 text-center backdrop-blur-md transition-opacity duration-500 ${isLoadingModels ? "opacity-100" : "opacity-0"
        }`}
    >
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#d4b075]/50 bg-[#101528]/90 font-serif text-xl font-bold text-[#e5c994] shadow-[0_0_36px_rgba(212,176,117,0.22)]">
        LB
      </div>
      <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.32em] text-[#e5c994]/85">
        {studio.hub.eyebrow}
      </p>
      <p className="mt-1.5 font-serif text-xl font-semibold text-white sm:text-2xl">
        {studio.hub.title}
      </p>
      <div className="mt-5 h-1 w-56 overflow-hidden rounded-full bg-white/10">
        <div
          className="h-full rounded-full bg-gradient-to-r from-[#b88f4c] via-[#e5c994] to-[#f7e2b5] transition-[width] duration-300 ease-out"
          style={{ width: `${Math.min(100, Math.round((modelsLoadedCount / 6) * 100))}%` }}
        />
      </div>
      <p className="mt-2.5 font-mono text-[11px] text-slate-400">
        {locale === "vi"
          ? `Đang chuẩn bị bàn làm việc 3D (${Math.min(modelsLoadedCount, 6)}/6)...`
          : `Preparing 3D studio desk (${Math.min(modelsLoadedCount, 6)}/6)...`}
      </p>
    </div>

    {/* Camera-entering transition veil (fades in ONLY at the peak of the POV hand lift) */}
    <div
      className={`pointer-events-none absolute inset-0 z-30 flex items-center justify-center bg-[#060913]/85 backdrop-blur-sm transition-opacity duration-250 ${showTransitionVeil ? "opacity-100" : "opacity-0"
        }`}
    >
      {enteringId && showTransitionVeil && (
        <div className="flex flex-col items-center gap-2 text-center">
          <span className="font-mono text-xs uppercase tracking-[0.28em] text-[#e5c994]">
            {studio.hub.enteringPrefix}
          </span>
          <p className="font-serif text-3xl font-bold text-white sm:text-4xl">
            {studio.hub.objects[enteringId].title}
          </p>
        </div>
      )}
    </div>

    {/* Top Studio HUD Header (full-width, wrap-safe on mobile portrait and expansive on 21:9 ultrawide) */}
    <header className="relative z-20 flex w-full flex-wrap items-center justify-between gap-2 px-3 pt-3 sm:flex-nowrap sm:gap-3 sm:px-8 sm:pt-6">
      <div className="flex items-center gap-2.5 sm:gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#d4b075]/45 bg-[#101528]/85 font-serif text-sm font-bold text-[#e5c994] shadow-[0_0_24px_rgba(212,176,117,0.2)] backdrop-blur-md sm:h-10 sm:w-10 sm:text-base">
          LB
        </div>
        <div>
          <p className="font-mono text-[9px] uppercase tracking-[0.22em] text-[#e5c994]/85 sm:text-[10px] sm:tracking-[0.26em]">
            {studio.hub.eyebrow}
          </p>
          <h1 className="font-serif text-sm font-semibold tracking-tight text-white sm:text-lg">
            {studio.hub.title}
          </h1>
        </div>
      </div>

      <div className="flex items-center gap-1.5 sm:gap-2">
        {onOpenPalette && (
          <button
            type="button"
            data-testid="hub-palette-btn"
            onClick={onOpenPalette}
            title={locale === "vi" ? "Tìm kiếm nhanh (Ctrl+K)" : "Quick search (Ctrl+K)"}
            className="hidden cursor-pointer items-center gap-1.5 rounded-full border border-white/14 bg-[#101528]/80 px-2.5 py-1 font-mono text-[11px] text-slate-300 backdrop-blur-md transition-colors hover:border-[#d4b075]/50 hover:text-white lg:inline-flex"
          >
            <span>⌘K</span>
          </button>
        )}

        <button
          type="button"
          data-testid="desk-lamp-toggle"
          onClick={toggleDeskLamp}
          aria-pressed={lampOn}
          title={
            locale === "vi"
              ? lampOn
                ? "Tắt đèn bàn (Chế độ Đêm Mưa)"
                : "Bật đèn bàn Edison"
              : lampOn
                ? "Switch off desk lamp (Midnight Rain Mode)"
                : "Switch on Edison desk lamp"
          }
          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[11px] backdrop-blur-md transition-all duration-200 ${lampOn
            ? "border-amber-400/45 bg-amber-500/15 text-amber-200 shadow-[0_0_14px_rgba(251,191,36,0.18)]"
            : "border-white/14 bg-[#101528]/80 text-slate-300 hover:border-amber-400/35 hover:text-amber-100"
            }`}
        >
          <span
            aria-hidden="true"
            className={`h-1.5 w-1.5 rounded-full ${lampOn ? "bg-amber-300 shadow-[0_0_8px_#fcd34d]" : "bg-slate-500"}`}
          />
          <span className="hidden sm:inline">
            {locale === "vi"
              ? lampOn
                ? "Đèn: Bật"
                : "Đèn: Tắt"
              : lampOn
                ? "Lamp: On"
                : "Lamp: Off"}
          </span>
        </button>

        <button
          type="button"
          data-testid="rain-sound-toggle"
          onClick={toggleRainSound}
          aria-pressed={rainSoundOn}
          title={
            locale === "vi"
              ? rainSoundOn
                ? "Tắt tiếng mưa rơi"
                : "Bật tiếng mưa rơi thư giãn"
              : rainSoundOn
                ? "Mute ambient rain"
                : "Play chill ambient rain"
          }
          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[11px] backdrop-blur-md transition-all duration-200 ${rainSoundOn
            ? "border-sky-400/50 bg-sky-500/18 text-sky-200 shadow-[0_0_16px_rgba(56,189,248,0.22)]"
            : "border-white/14 bg-[#101528]/80 text-slate-300 hover:border-sky-400/35 hover:text-sky-100"
            }`}
        >
          <svg
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242" />
            <path d="M8 19v1" />
            <path d="M12 17v3" />
            <path d="M16 19v1" />
          </svg>
          <span className="hidden sm:inline">
            {locale === "vi"
              ? rainSoundOn
                ? "Mưa: Bật"
                : "Mưa"
              : rainSoundOn
                ? "Rain: On"
                : "Rain"}
          </span>
        </button>

        <button
          type="button"
          data-testid="lofi-sound-toggle"
          onClick={toggleLofiSound}
          aria-pressed={lofiSoundOn}
          title={
            locale === "vi"
              ? lofiSoundOn
                ? "Tắt nhạc nền Lo-fi Piano"
                : "Bật nhạc nền Lo-fi Piano êm dịu"
              : lofiSoundOn
                ? "Mute ambient Lo-fi piano"
                : "Play warm Midnight Lo-fi piano"
          }
          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[11px] backdrop-blur-md transition-all duration-200 ${lofiSoundOn
            ? "border-violet-400/50 bg-violet-500/18 text-violet-200 shadow-[0_0_16px_rgba(167,139,250,0.22)]"
            : "border-white/14 bg-[#101528]/80 text-slate-300 hover:border-violet-400/35 hover:text-violet-100"
            }`}
        >
          <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M9 18V5l12-2v13" />
            <circle cx="6" cy="18" r="3" />
            <circle cx="18" cy="16" r="3" />
          </svg>
          <span className="hidden sm:inline">
            {lofiSoundOn ? "Lo-fi: On" : "Lo-fi"}
          </span>
        </button>

        {isLoadingModels ? (
          <span className="hidden items-center gap-2 rounded-full border border-[#d4b075]/35 bg-[#101528]/80 px-3 py-1 font-mono text-[11px] text-[#f2d69d] backdrop-blur-md md:inline-flex">
            <span className="h-1.5 w-1.5 animate-ping rounded-full bg-[#e5c994]" />
            {locale === "vi"
              ? `Đang tải mô hình 3D (${modelsLoadedCount}/6)...`
              : `Loading 3D models (${modelsLoadedCount}/6)...`}
          </span>
        ) : (
          <span className="hidden items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-500/10 px-3 py-1 font-mono text-[11px] text-emerald-300 backdrop-blur-md md:inline-flex">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            PBR · Three.js
          </span>
        )}
        {onOpenContact && (
          <button
            type="button"
            data-testid="hub-contact-btn"
            onClick={onOpenContact}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#d4b075]/45 bg-[#d4b075]/15 px-3 py-1 font-mono text-[11px] font-medium text-[#f5dfb3] backdrop-blur-md transition-all duration-200 hover:border-[#e5c994] hover:bg-[#d4b075]/25"
          >
            <span>{locale === "vi" ? "CV & Liên hệ" : "CV & Contact"}</span>
          </button>
        )}

        <LanguageToggle
          locale={locale}
          onChange={onChangeLocale}
          variant="studio"
        />
      </div>
    </header>

    {/* Projected Floating Interactive 3D Object Pins (GPU translate3d locked 1:1 to 3D objects) */}
    <div
      className={`pointer-events-none absolute inset-0 z-10 overflow-hidden transition-opacity duration-200 ${enteringId ? "opacity-0" : "opacity-100"
        }`}
    >
      {objectOrder.map((id) => {
        const meta = studio.hub.objects[id];
        const fallback = FALLBACK_ANCHORS[id];
        const isHovered = hoveredId === id;

        return (
          <div
            key={id}
            ref={(el) => {
              anchorElRefs.current[id] = el;
            }}
            style={
              webglFailed
                ? {
                  left: `${fallback.x}%`,
                  top: `${fallback.y}%`,
                  transform: "translate(-50%, -100%)",
                  pointerEvents: "auto",
                }
                : {
                  left: 0,
                  top: 0,
                  transition: "opacity 150ms ease",
                }
            }
            className="absolute will-change-transform"
          >
            <button
              type="button"
              data-testid={`hub-object-${id}`}
              onClick={() => triggerSelect(id)}
              onMouseEnter={() => {
                hoveredRef.current = id;
                setHoveredId(id);
              }}
              onMouseLeave={() => {
                hoveredRef.current = null;
                setHoveredId(null);
              }}
              style={{
                borderColor: isHovered ? `${meta.accent}cc` : `${meta.accent}4d`,
                boxShadow: isHovered
                  ? `0 14px 40px ${meta.accent}42`
                  : "0 12px 34px rgba(0,0,0,0.62)",
              }}
              className={`group relative block w-[124px] cursor-pointer rounded-xl border px-2.5 py-1.5 text-left backdrop-blur-md transition-[transform,background-color,border-color,box-shadow] duration-200 sm:w-[238px] sm:rounded-2xl sm:px-3.5 sm:py-2.5 ${isHovered ? "scale-105 bg-[#0c1122]/94" : "bg-[#090d19]/84"
                }`}
            >
              <div className="flex items-center justify-between gap-1.5 sm:gap-2">
                <span
                  className="truncate whitespace-nowrap font-mono text-[8.5px] font-semibold uppercase tracking-[0.12em] sm:text-[10px] sm:tracking-[0.16em]"
                  style={{ color: meta.accent }}
                >
                  {meta.badge}
                </span>
                <span
                  style={
                    isHovered
                      ? {
                        borderColor: `${meta.accent}b3`,
                        backgroundColor: `${meta.accent}2e`,
                        color: meta.accent,
                      }
                      : undefined
                  }
                  className={`flex h-5 w-5 items-center justify-center rounded-full border text-[11px] transition-transform duration-200 ${isHovered
                    ? "translate-x-0.5"
                    : "border-white/15 bg-white/5 text-slate-300"
                    }`}
                >
                  →
                </span>
              </div>
              <p className="mt-1 font-serif text-sm font-bold text-white sm:text-base">
                {meta.title}
              </p>
              <p className="mt-0.5 hidden text-[11px] leading-snug text-slate-300/85 sm:block">
                {meta.subtitle}
              </p>

              <span
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-3.5 left-1/2 h-3.5 w-px -translate-x-1/2"
                style={{
                  background: `linear-gradient(180deg, ${meta.accent}, transparent)`,
                }}
              />
            </button>
          </div>
        );
      })}
    </div>

    {/* Bottom Interactive Dock & Hint */}
    <footer className="relative z-20 mx-auto flex w-full max-w-[1100px] flex-col items-center gap-3 px-4 pb-5 sm:pb-7">
      <div className="flex flex-wrap items-center justify-center gap-2 rounded-2xl border border-white/12 bg-[#0b1020]/78 p-1.5 shadow-[0_12px_36px_rgba(0,0,0,0.45)] backdrop-blur-xl">
        {objectOrder.map((id) => {
          const meta = studio.hub.objects[id];
          const active = hoveredId === id;
          return (
            <button
              key={id}
              type="button"
              data-testid={`hub-dock-${id}`}
              onClick={() => triggerSelect(id)}
              onMouseEnter={() => {
                hoveredRef.current = id;
                setHoveredId(id);
              }}
              onMouseLeave={() => {
                hoveredRef.current = null;
                setHoveredId(null);
              }}
              style={
                active
                  ? {
                    borderColor: `${meta.accent}b3`,
                    backgroundColor: `${meta.accent}24`,
                    boxShadow: `0 0 20px ${meta.accent}33`,
                  }
                  : undefined
              }
              className={`inline-flex cursor-pointer items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-medium transition-all duration-200 ${active
                ? "text-white"
                : "border-transparent bg-white/[0.04] text-slate-200 hover:border-white/18 hover:bg-white/[0.08] hover:text-white"
                }`}
            >
              <span
                className="font-mono text-[10px] font-semibold"
                style={{ color: meta.accent }}
              >
                {meta.index}
              </span>
              <span>{meta.title}</span>
            </button>
          );
        })}
      </div>

      <p className="rounded-full border border-white/8 bg-[#070a14]/70 px-3.5 py-1 text-center font-mono text-[11px] tracking-wide text-slate-300 backdrop-blur-md">
        {hoveredProp === "toggle-lamp"
          ? locale === "vi"
            ? lampOn
              ? "💡 Nhấn đèn Edison để tắt đèn bàn (Chế độ Đêm Mưa)"
              : "💡 Nhấn đèn Edison để bật lại đèn bàn"
            : lampOn
              ? "💡 Click Edison lamp to switch off (Midnight Rain Mode)"
              : "💡 Click Edison lamp to switch back on"
          : hoveredProp === "open-contact"
            ? locale === "vi"
              ? "🖼️ Nhấn khung ảnh Lê Bảo để mở thẻ Liên hệ & CV nhanh"
              : "🖼️ Click Le Bao's portrait frame for Quick Contact & CV"
            : studio.hub.interactionHint}
      </p>
    </footer>
  </section>
);
}
