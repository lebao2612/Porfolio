"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import type { Locale } from "@/data/portfolio";
import { getStudioContent, type StudioSectionId } from "@/data/studio";
import LanguageToggle from "./LanguageToggle";
import { attachGoldFoilDecalToBook } from "./createBookDecal";

interface Studio3DSceneProps {
  locale: Locale;
  onChangeLocale: (locale: Locale) => void;
  onSelectSection: (section: StudioSectionId) => void;
}

interface ProjectedAnchor {
  x: number;
  y: number;
  visible: boolean;
}

type AnchorMap = Record<StudioSectionId, ProjectedAnchor>;

const INITIAL_ANCHORS: AnchorMap = {
  achievements: { x: 28, y: 28, visible: true },
  journey: { x: 74, y: 31, visible: true },
  book: { x: 50, y: 66, visible: true },
};

// Real wooden_table_02 top surface is normalized to y = 0 (width ~7.0, depth ~4.4)
const OBJECT_POSITIONS: Record<StudioSectionId, THREE.Vector3> = {
  achievements: new THREE.Vector3(-1.32, 0, -0.72),
  journey: new THREE.Vector3(1.78, 0, -0.66),
  book: new THREE.Vector3(0.08, 0, 0.94),
};

const MODEL_PATHS = {
  table: "/models/wooden_table_02_2k.gltf/wooden_table_02_2k.gltf",
  goblets: "/models/brass_goblets_2k.gltf/brass_goblets_2k.gltf",
  compass: "/models/seadogs_compass_2k.gltf/seadogs_compass_2k.gltf",
  lamp: "/models/industrial_pipe_lamp_2k.gltf/industrial_pipe_lamp_2k.gltf",
  book: "/models/pb153_notebook_low.glb",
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
}: Studio3DSceneProps) {
  const studio = getStudioContent(locale);
  const canvasHostRef = useRef<HTMLDivElement>(null);

  const [hoveredId, setHoveredId] = useState<StudioSectionId | null>(null);
  const [enteringId, setEnteringId] = useState<StudioSectionId | null>(null);
  const [anchors, setAnchors] = useState<AnchorMap>(INITIAL_ANCHORS);
  const [webglFailed, setWebglFailed] = useState(false);
  const [modelsLoadedCount, setModelsLoadedCount] = useState(0);

  const hoveredRef = useRef<StudioSectionId | null>(null);
  const enteringRef = useRef<StudioSectionId | null>(null);
  const onSelectRef = useRef(onSelectSection);
  const enterTimerRef = useRef<number | null>(null);

  useEffect(() => {
    onSelectRef.current = onSelectSection;
  }, [onSelectSection]);

  const triggerSelect = useCallback((id: StudioSectionId) => {
    if (enteringRef.current) return;
    enteringRef.current = id;
    setEnteringId(id);

    if (enterTimerRef.current) {
      window.clearTimeout(enterTimerRef.current);
    }
    enterTimerRef.current = window.setTimeout(() => {
      onSelectRef.current(id);
    }, 480);
  }, []);

  useEffect(() => {
    return () => {
      if (enterTimerRef.current) {
        window.clearTimeout(enterTimerRef.current);
      }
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
    renderer.setPixelRatio(
      isSoftwareWebGL ? 0.75 : Math.min(window.devicePixelRatio || 1, 2)
    );
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    if (isSoftwareWebGL) {
      renderer.shadowMap.autoUpdate = false;
      renderer.shadowMap.needsUpdate = true;
    }
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.98;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x05070e, 0.068);

    // Real PBR Environment Map (IBL) via PMREMGenerator + RoomEnvironment
    // Makes antique brass, weathered iron, glass, and dark walnut shine realistically!
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envRT = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.62;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 80);
    const baseCamPos = new THREE.Vector3(0.05, 3.35, 6.45);
    const baseCamTarget = new THREE.Vector3(0.05, 0.32, -0.1);

    const updateResponsiveCamera = (w: number, h: number) => {
      const aspect = w / Math.max(h, 1);
      camera.aspect = aspect;
      if (aspect < 0.85) {
        baseCamPos.set(0.05, 4.75, 9.2);
        baseCamTarget.set(0.05, 0.15, -0.1);
      } else if (aspect < 1.25) {
        baseCamPos.set(0.05, 3.85, 7.4);
        baseCamTarget.set(0.05, 0.25, -0.1);
      } else {
        baseCamPos.set(0.05, 3.25, 6.25);
        baseCamTarget.set(0.05, 0.34, -0.1);
      }
      camera.updateProjectionMatrix();
    };
    updateResponsiveCamera(width, height);
    camera.position.copy(baseCamPos);
    camera.lookAt(baseCamTarget);

    const texturesToDispose: THREE.Texture[] = [];
    let isDisposed = false;

    // 1. Studio Backdrop Dome + Shadowed Room Floor
    const backdropDome = createStudioBackdropDome();
    scene.add(backdropDome);

    const studioFloor = new THREE.Mesh(
      new THREE.CircleGeometry(28, 48),
      new THREE.MeshStandardMaterial({
        color: 0x04060c,
        roughness: 0.96,
        metalness: 0.02,
      })
    );
    studioFloor.rotation.x = -Math.PI / 2;
    studioFloor.position.y = -4.98;
    studioFloor.receiveShadow = true;
    scene.add(studioFloor);

    // 2. Cinematic Physically-Motivated Lighting Rig
    const hemiLight = new THREE.HemisphereLight(0xaab8f0, 0x160f0a, 0.34);
    scene.add(hemiLight);

    // Primary soft studio key light casting crisp shadows across tabletop (single shadow pass = 60FPS!)
    const keyLight = new THREE.DirectionalLight(0xffe1b5, 1.75);
    keyLight.position.set(-4.2, 7.6, 4.8);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 22;
    keyLight.shadow.camera.left = -5.5;
    keyLight.shadow.camera.right = 5.5;
    keyLight.shadow.camera.top = 5.5;
    keyLight.shadow.camera.bottom = -5.5;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.015;
    scene.add(keyLight);

    // Warm Edison bulb light coming directly from the Industrial Pipe Lamp (back-left)
    const pipeLampLight = new THREE.PointLight(0xffb454, 8.2, 8.8, 1.6);
    pipeLampLight.position.set(-2.55, 1.38, -1.25);
    scene.add(pipeLampLight);

    // Cool slate-indigo studio rim light from back-right to carve crisp specular edges
    const rimIndigo = new THREE.DirectionalLight(0x7c98ff, 0.95);
    rimIndigo.position.set(5.2, 4.8, -5.0);
    scene.add(rimIndigo);

    // Gentle warm front bounce so the book cover & compass dial stay legible
    const frontBounce = new THREE.PointLight(0xf3d7a8, 2.2, 10, 1.65);
    frontBounce.position.set(0.2, 2.0, 4.6);
    scene.add(frontBounce);

    // Smooth dynamic focus light that glides toward whichever object is hovered
    const hoverSpotlight = new THREE.PointLight(0xffe1a8, 0, 5.5, 1.45);
    hoverSpotlight.position.set(0, 1.9, 0);
    scene.add(hoverSpotlight);

    // Subtle tabletop interaction halo textures (barely visible idle, blooms on hover)
    const goldHaloTex = createSoftHaloTexture("rgba(229, 198, 134, 0.65)");
    const indigoHaloTex = createSoftHaloTexture("rgba(129, 140, 248, 0.65)");
    texturesToDispose.push(goldHaloTex, indigoHaloTex);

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

    // --- OBJ 1 (TOP-LEFT): ACHIEVEMENTS (Real 2K Brass Goblets) ---
    const achRoot = new THREE.Group();
    achRoot.position.copy(OBJECT_POSITIONS.achievements);
    scene.add(achRoot);

    const achHalo = createTableHalo(1.05, goldHaloTex);
    achRoot.add(achHalo.mesh);

    const achFloat = new THREE.Group();
    achRoot.add(achFloat);

    const achHitbox = new THREE.Mesh(
      new THREE.CylinderGeometry(0.95, 0.95, 1.65, 16),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    achHitbox.position.y = 0.8;
    achHitbox.userData.sectionId = "achievements";
    achRoot.add(achHitbox);
    hitMeshes.push(achHitbox);

    // --- OBJ 2 (TOP-RIGHT): JOURNEY & NOTES (Real 2K Seadogs Compass) ---
    const journeyRoot = new THREE.Group();
    journeyRoot.position.copy(OBJECT_POSITIONS.journey);
    scene.add(journeyRoot);

    const journeyHalo = createTableHalo(0.92, indigoHaloTex);
    journeyRoot.add(journeyHalo.mesh);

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

    // --- BOOK (BOTTOM-CENTER): Real Photogrammetry 3D Leather Book + Gold-Foil Decal ---
    const bookRoot = new THREE.Group();
    bookRoot.position.copy(OBJECT_POSITIONS.book);
    scene.add(bookRoot);

    const bookHalo = createTableHalo(1.18, goldHaloTex);
    bookRoot.add(bookHalo.mesh);

    const bookFloat = new THREE.Group();
    bookRoot.add(bookFloat);

    const bookAssembly = new THREE.Group();
    // Correct the raw scan's -8.5 deg tilt so the book sits cleanly forward with a subtle natural angle
    bookAssembly.rotation.y = 0.12;
    bookFloat.add(bookAssembly);

    // Grounded soft contact shadow right underneath the book on the tabletop
    const contactCanvas = document.createElement("canvas");
    contactCanvas.width = 256;
    contactCanvas.height = 256;
    const cCtx = contactCanvas.getContext("2d");
    if (cCtx) {
      const grad = cCtx.createRadialGradient(128, 128, 48, 128, 128, 124);
      grad.addColorStop(0, "rgba(0, 0, 0, 0.72)");
      grad.addColorStop(0.68, "rgba(0, 0, 0, 0.36)");
      grad.addColorStop(1, "rgba(0, 0, 0, 0)");
      cCtx.fillStyle = grad;
      cCtx.fillRect(0, 0, 256, 256);
    }
    const contactShadowTex = new THREE.CanvasTexture(contactCanvas);
    texturesToDispose.push(contactShadowTex);
    const bookContactShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(1.76, 2.2),
      new THREE.MeshBasicMaterial({
        map: contactShadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.82,
      })
    );
    bookContactShadow.rotation.x = -Math.PI / 2;
    bookContactShadow.position.set(0.06, 0.0025, 0.02);
    bookRoot.add(bookContactShadow);

    const bookHitbox = new THREE.Mesh(
      new THREE.BoxGeometry(1.8, 1.0, 2.0),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    bookHitbox.position.y = 0.35;
    bookHitbox.userData.sectionId = "book";
    bookRoot.add(bookHitbox);
    hitMeshes.push(bookHitbox);

    // =========================================================================
    // 4. LOAD REAL POLY HAVEN 2K PBR GLTF MODELS
    // =========================================================================
    const loader = new GLTFLoader();
    let loadedCounter = 0;
    const markLoaded = () => {
      loadedCounter += 1;
      if (isSoftwareWebGL) {
        renderer.shadowMap.needsUpdate = true;
      }
      if (!isDisposed) {
        setModelsLoadedCount(loadedCounter);
      }
    };

    // 4a. Real Vintage Wooden Table (top surface aligned exactly to y = 0)
    loader.load(
      MODEL_PATHS.table,
      (gltf) => {
        if (isDisposed) return;
        const tableObj = gltf.scene;
        fitModelToGround(tableObj, 7.2, true);
        // Slightly warm & deepen walnut finish for moody midnight atelier photography
        tableObj.traverse((child) => {
          if (child instanceof THREE.Mesh && child.material instanceof THREE.MeshStandardMaterial) {
            child.material.color.setHex(0xc9b39d);
            child.material.envMapIntensity = 0.78;
          }
        });
        scene.add(tableObj);
        markLoaded();
      },
      undefined,
      () => markLoaded()
    );

    // 4b. Real Antique Brass Goblets (OBJ 1: Achievements)
    loader.load(
      MODEL_PATHS.goblets,
      (gltf) => {
        if (isDisposed) return;
        const gobletsObj = gltf.scene;
        fitModelToGround(gobletsObj, 1.52, false);
        gobletsObj.rotation.y = 0.36;
        achFloat.add(gobletsObj);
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
        fitModelToGround(compassObj, 1.48, false);
        compassObj.rotation.y = -0.26;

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
        fitModelToGround(lampObj, 1.85, false);
        lampObj.position.set(-2.95, 0, -1.38);
        lampObj.rotation.y = 0.68;

        // Boost real filament bulb emissive glow so it shines warmly in ACES Filmic
        const bulbNode = lampObj.getObjectByName("industrial_pipe_lamp_bulb");
        if (bulbNode) {
          bulbNode.traverse((child) => {
            if (child instanceof THREE.Mesh && child.material instanceof THREE.MeshStandardMaterial) {
              child.material.emissive = new THREE.Color(0xffb44c);
              child.material.emissiveIntensity = 3.2;
            }
          });
        }

        scene.add(lampObj);
        markLoaded();
      },
      undefined,
      () => markLoaded()
    );

    // 4e. Real Scanned Leather Book (pb153_notebook_low.glb) + Gold-Foil "BAO LE" Decal
    loader.load(
      MODEL_PATHS.book,
      (gltf) => {
        if (isDisposed) return;
        const bookModel = gltf.scene;
        fitModelToGround(bookModel, 1.98, false);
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
    // 6. Raycasting, Camera Choreography & Smooth Animation Loop
    // =========================================================================
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2(99, 99);
    const parallaxTarget = { x: 0, y: 0 };
    const parallaxCurrent = { x: 0, y: 0 };
    const currentCamTarget = baseCamTarget.clone();

    const onPointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      pointerNdc.set(nx, ny);
      parallaxTarget.x = nx;
      parallaxTarget.y = ny;

      if (enteringRef.current) return;
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(hitMeshes, false);
      const nextHover =
        hits.length > 0
          ? (hits[0].object.userData.sectionId as StudioSectionId)
          : null;

      if (nextHover !== hoveredRef.current) {
        hoveredRef.current = nextHover;
        setHoveredId(nextHover);
        renderer.domElement.style.cursor = nextHover ? "pointer" : "default";
      }
    };

    const onPointerLeave = () => {
      parallaxTarget.x = 0;
      parallaxTarget.y = 0;
      if (hoveredRef.current !== null) {
        hoveredRef.current = null;
        setHoveredId(null);
        renderer.domElement.style.cursor = "default";
      }
    };

    const onClick = (e: MouseEvent) => {
      if (enteringRef.current) return;
      const rect = renderer.domElement.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(new THREE.Vector2(nx, ny), camera);
      const hits = raycaster.intersectObjects(hitMeshes, false);
      if (hits.length > 0) {
        const sectionId = hits[0].object.userData.sectionId as StudioSectionId;
        triggerSelect(sectionId);
      }
    };

    renderer.domElement.addEventListener("pointermove", onPointerMove);
    renderer.domElement.addEventListener("pointerleave", onPointerLeave);
    renderer.domElement.addEventListener("click", onClick);

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(entry.contentRect.width, 1);
        const h = Math.max(entry.contentRect.height, 1);
        renderer.setSize(w, h);
        updateResponsiveCamera(w, h);
      }
    });
    resizeObserver.observe(container);

    const projectAnchorVec = new THREE.Vector3();
    const anchorOffsets: Record<StudioSectionId, THREE.Vector3> = {
      achievements: new THREE.Vector3(-1.12, 1.55, -0.72),
      journey: new THREE.Vector3(1.78, 1.44, -0.66),
      book: new THREE.Vector3(0.08, 0.72, -0.15),
    };
    let lastCommittedAnchors: AnchorMap = INITIAL_ANCHORS;

    let lastAnchorUpdate = 0;
    let lastSoftwareRender = 0;
    let rafId = 0;
    const startTime = performance.now();
    let prevTime = startTime;

    const animate = () => {
      if (isDisposed) return;
      const nowMs = performance.now();
      // Give input/click events clean breathing room on CPU-only software WebGL
      if (isSoftwareWebGL && nowMs - lastSoftwareRender < 90) {
        rafId = window.requestAnimationFrame(animate);
        return;
      }
      lastSoftwareRender = nowMs;

      const dt = Math.min((nowMs - prevTime) / 1000, 0.05);
      prevTime = nowMs;
      const t = (nowMs - startTime) / 1000;
      const activeHover = hoveredRef.current;
      const activeEnter = enteringRef.current;

      // Damped mouse camera orbit
      parallaxCurrent.x += (parallaxTarget.x - parallaxCurrent.x) * 0.055;
      parallaxCurrent.y += (parallaxTarget.y - parallaxCurrent.y) * 0.055;

      if (activeEnter) {
        const focusWorld = OBJECT_POSITIONS[activeEnter];
        const desiredCam = new THREE.Vector3(
          focusWorld.x * 0.8,
          1.45,
          focusWorld.z + 2.25
        );
        const desiredLook = new THREE.Vector3(focusWorld.x, 0.45, focusWorld.z);
        camera.position.lerp(desiredCam, 0.09);
        currentCamTarget.lerp(desiredLook, 0.11);
      } else {
        const desiredCam = new THREE.Vector3(
          baseCamPos.x + parallaxCurrent.x * 0.55,
          baseCamPos.y + parallaxCurrent.y * 0.25,
          baseCamPos.z
        );
        camera.position.lerp(desiredCam, 0.055);
        currentCamTarget.lerp(baseCamTarget, 0.075);
      }
      camera.lookAt(currentCamTarget);

      // Subtle living flicker on the Edison filament bulb
      pipeLampLight.intensity = 9.4 + Math.sin(t * 7.5) * 0.18 + Math.sin(t * 2.1) * 0.22;

      // Dynamic hover spotlight glides smoothly over active artifact
      if (activeHover) {
        const targetPos = OBJECT_POSITIONS[activeHover];
        hoverSpotlight.position.lerp(
          new THREE.Vector3(targetPos.x, 2.05, targetPos.z + 0.35),
          0.12
        );
        hoverSpotlight.intensity += (6.5 - hoverSpotlight.intensity) * 0.12;
        hoverSpotlight.color.setHex(activeHover === "journey" ? 0xb4c2ff : 0xffe0a3);
      } else {
        hoverSpotlight.intensity += (0 - hoverSpotlight.intensity) * 0.08;
      }

      // OBJ 1: Brass Goblets (subtle tactile lift & gleam on hover)
      const achActive = activeHover === "achievements" || activeEnter === "achievements";
      achFloat.position.y += ((achActive ? 0.16 : 0) - achFloat.position.y) * 0.1;
      achFloat.rotation.y += dt * (achActive ? 0.48 : 0.0);
      achHalo.mat.opacity += ((achActive ? 0.65 : 0.14) - achHalo.mat.opacity) * 0.1;

      // OBJ 2: Seadogs Compass (real needle magnetic sway + gentle tilt & lid open on hover)
      const journeyActive = activeHover === "journey" || activeEnter === "journey";
      compassFloat.position.y += ((journeyActive ? 0.18 : 0) - compassFloat.position.y) * 0.1;
      compassFloat.rotation.x += ((journeyActive ? 0.22 : 0) - compassFloat.rotation.x) * 0.1;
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

      // BOOK: Real Leather Notebook (lifts & tilts gracefully toward viewer on hover)
      const bookActive = activeHover === "book" || activeEnter === "book";
      bookFloat.position.y += ((bookActive ? 0.24 : 0) - bookFloat.position.y) * 0.1;
      const targetBookPitch = bookActive ? 0.34 : 0;
      bookAssembly.rotation.x += (targetBookPitch - bookAssembly.rotation.x) * 0.1;
      bookContactShadow.material.opacity += ((bookActive ? 0.35 : 0.82) - bookContactShadow.material.opacity) * 0.1;
      bookHalo.mat.opacity += ((bookActive ? 0.72 : 0.16) - bookHalo.mat.opacity) * 0.1;

      // Gentle dust mote drift
      const posAttr = particleGeo.getAttribute("position") as THREE.BufferAttribute;
      for (let i = 0; i < particleCount; i++) {
        let py = posAttr.getY(i) + speeds[i] * dt * 0.35;
        if (py > 4.0) py = 0.15;
        posAttr.setY(i, py);
      }
      posAttr.needsUpdate = true;

      renderer.render(scene, camera);

      // Update projected 2D HUD anchors only when position actually changes (zero idle React churn)
      if (nowMs - lastAnchorUpdate > 65) {
        lastAnchorUpdate = nowMs;
        let changed = false;
        const nextAnchors: AnchorMap = { ...lastCommittedAnchors };
        (["achievements", "journey", "book"] as StudioSectionId[]).forEach((id) => {
          projectAnchorVec.copy(anchorOffsets[id]).project(camera);
          const xPct = Math.round(Math.min(86, Math.max(14, (projectAnchorVec.x * 0.5 + 0.5) * 100)) * 5) / 5;
          const yPct = Math.round(Math.min(82, Math.max(18, (-projectAnchorVec.y * 0.5 + 0.5) * 100)) * 5) / 5;
          const prev = lastCommittedAnchors[id];
          if (Math.abs(prev.x - xPct) >= 0.2 || Math.abs(prev.y - yPct) >= 0.2) {
            changed = true;
            nextAnchors[id] = { x: xPct, y: yPct, visible: projectAnchorVec.z < 1 };
          }
        });
        if (changed) {
          lastCommittedAnchors = nextAnchors;
          setAnchors(nextAnchors);
        }
      }

      if (!isDisposed) {
        rafId = window.requestAnimationFrame(animate);
      }
    };

    animate();

    return () => {
      isDisposed = true;
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener("pointermove", onPointerMove);
      renderer.domElement.removeEventListener("pointerleave", onPointerLeave);
      renderer.domElement.removeEventListener("click", onClick);

      envRT.dispose();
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
  }, [triggerSelect]);

  const objectOrder: StudioSectionId[] = ["achievements", "journey", "book"];
  const isLoadingModels = !webglFailed && modelsLoadedCount < 5;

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
          className="absolute inset-0 z-0 h-full w-full"
        />
      ) : (
        <div className="desk-grid absolute inset-0 z-0" />
      )}

      {/* Subtle cinematic vignette overlay */}
      <div
        className="pointer-events-none absolute inset-0 z-[1]"
        style={{
          background:
            "radial-gradient(ellipse 84% 80% at 50% 48%, transparent 48%, rgba(4, 6, 13, 0.72) 100%)",
        }}
      />

      {/* Camera-entering transition veil */}
      <div
        className={`pointer-events-none absolute inset-0 z-30 flex items-center justify-center bg-[#060913]/85 backdrop-blur-sm transition-opacity duration-400 ${
          enteringId ? "opacity-100" : "opacity-0"
        }`}
      >
        {enteringId && (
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

      {/* Top Studio HUD Header */}
      <header className="relative z-20 mx-auto flex w-full max-w-[1240px] items-center justify-between gap-3 px-4 pt-4 sm:px-8 sm:pt-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#d4b075]/45 bg-[#101528]/85 font-serif text-base font-bold text-[#e5c994] shadow-[0_0_24px_rgba(212,176,117,0.2)] backdrop-blur-md">
            LB
          </div>
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-[#e5c994]/85">
              {studio.hub.eyebrow}
            </p>
            <h1 className="font-serif text-base font-semibold tracking-tight text-white sm:text-lg">
              {studio.hub.title}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {isLoadingModels ? (
            <span className="hidden items-center gap-2 rounded-full border border-[#d4b075]/35 bg-[#101528]/80 px-3 py-1 font-mono text-[11px] text-[#f2d69d] backdrop-blur-md md:inline-flex">
              <span className="h-1.5 w-1.5 animate-ping rounded-full bg-[#e5c994]" />
              {locale === "vi"
                ? `Đang tải mô hình 3D (${modelsLoadedCount}/5)...`
                : `Loading 3D models (${modelsLoadedCount}/5)...`}
            </span>
          ) : (
            <span className="hidden items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-500/10 px-3 py-1 font-mono text-[11px] text-emerald-300 backdrop-blur-md md:inline-flex">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              PBR · Three.js
            </span>
          )}
          <LanguageToggle
            locale={locale}
            onChange={onChangeLocale}
            variant="studio"
          />
        </div>
      </header>

      {/* Projected Floating Interactive 3D Object Pins */}
      <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
        {objectOrder.map((id) => {
          const meta = studio.hub.objects[id];
          const anchor = anchors[id];
          const isHovered = hoveredId === id;
          const isBook = id === "book";

          return (
            <button
              key={id}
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
                left: `${anchor.x}%`,
                top: `${anchor.y}%`,
              }}
              className={`pointer-events-auto group absolute -translate-x-1/2 -translate-y-full cursor-pointer rounded-2xl border px-3.5 py-2.5 text-left backdrop-blur-md transition-all duration-300 ${
                isHovered
                  ? "scale-105 border-[#e5c994]/80 bg-[#10162c]/92 shadow-[0_14px_40px_rgba(212,176,117,0.28)]"
                  : "border-white/14 bg-[#0b1021]/72 shadow-[0_10px_28px_rgba(0,0,0,0.45)] hover:border-[#d4b075]/60"
              } ${isBook ? "min-w-[205px] sm:min-w-[240px]" : "min-w-[175px] sm:min-w-[225px]"}`}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em]"
                  style={{ color: meta.accent }}
                >
                  {meta.badge}
                </span>
                <span
                  className={`flex h-5 w-5 items-center justify-center rounded-full border text-[11px] transition-transform duration-300 ${
                    isHovered
                      ? "translate-x-0.5 border-[#e5c994]/70 bg-[#e5c994]/20 text-[#f8e7c2]"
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
                className={`inline-flex cursor-pointer items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-medium transition-all duration-200 ${
                  active
                    ? "border-[#e5c994]/70 bg-[#d4b075]/18 text-[#f7e5be] shadow-[0_0_20px_rgba(212,176,117,0.2)]"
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
          {studio.hub.interactionHint}
        </p>
      </footer>
    </section>
  );
}
