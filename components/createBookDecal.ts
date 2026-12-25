import * as THREE from "three";
import { DecalGeometry } from "three/examples/jsm/geometries/DecalGeometry.js";

/**
 * Generates a crisp high-res transparent gold-foil embossing texture
 * (with subtle debossed dark edge shadow) to project directly onto any real
 * scanned 3D leather book model via Three.js DecalGeometry.
 */
function createGoldFoilDecalTextures(): {
  map: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const width = 1024;
  const height = 1480;

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;

  const roughCanvas = document.createElement("canvas");
  roughCanvas.width = width;
  roughCanvas.height = height;
  const rctx = roughCanvas.getContext("2d")!;

  ctx.clearRect(0, 0, width, height);
  rctx.fillStyle = "#484848"; // metallic brushed gold foil roughness (~0.28)
  rctx.fillRect(0, 0, width, height);

  const drawFoilArtwork = (
    c: CanvasRenderingContext2D,
    color: string,
    offsetX: number,
    offsetY: number
  ) => {
    c.save();
    c.translate(offsetX, offsetY);
    c.strokeStyle = color;
    c.fillStyle = color;
    c.textAlign = "center";
    c.textBaseline = "middle";

    const cx = width / 2;

    // Outer & inner antique gold double border
    c.lineWidth = 7;
    c.strokeRect(72, 74, width - 144, height - 148);
    c.lineWidth = 3;
    c.strokeRect(98, 100, width - 196, height - 200);

    // Subtle corner filigree dots
    [
      [98, 100],
      [width - 98, 100],
      [98, height - 100],
      [width - 98, height - 100],
    ].forEach(([x, y]) => {
      c.beginPath();
      c.arc(x, y, 9, 0, Math.PI * 2);
      c.fill();
    });

    // Top monograph subtitle
    c.font = "600 28px monospace";
    c.fillText("PORTFOLIO MONOGRAPH", cx, 236);

    // Crest medallion + LB monogram
    c.beginPath();
    c.arc(cx, 486, 114, 0, Math.PI * 2);
    c.lineWidth = 6.5;
    c.stroke();

    c.beginPath();
    c.arc(cx, 486, 94, 0, Math.PI * 2);
    c.lineWidth = 2.6;
    c.stroke();

    c.font = "700 94px Georgia, serif";
    c.fillText("LB", cx, 492);

    // Main bold gold-foil name
    c.font = "700 112px Georgia, serif";
    c.fillText("BAO LE", cx, 770);

    // Divider line + center diamond
    c.lineWidth = 3.5;
    c.beginPath();
    c.moveTo(cx - 175, 862);
    c.lineTo(cx + 175, 862);
    c.stroke();
    c.beginPath();
    c.arc(cx, 862, 7.5, 0, Math.PI * 2);
    c.fill();

    // Role & Stack
    c.font = "600 34px sans-serif";
    c.fillText("SOFTWARE DEVELOPER", cx, 954);
    c.font = "600 26px monospace";
    c.fillText("FULL-STACK · MOBILE · 3D", cx, 1020);

    // Bottom edition
    c.font = "600 28px monospace";
    c.fillText("FIRST EDITION · 2026", cx, height - 206);

    c.restore();
  };

  // Pass 1: Subtle dark debossed press-shadow slightly offset so letters look physically stamped into leather
  ctx.save();
  ctx.filter = "blur(2.5px)";
  drawFoilArtwork(ctx, "rgba(18, 10, 4, 0.72)", 3, 4);
  ctx.restore();

  // Pass 2: Rich antique gold leaf foil
  const goldGrad = ctx.createLinearGradient(0, 0, width, height);
  goldGrad.addColorStop(0, "#f3d89b");
  goldGrad.addColorStop(0.45, "#dfba73");
  goldGrad.addColorStop(0.8, "#c99f54");
  goldGrad.addColorStop(1, "#e7c682");

  // Draw gold with subtle natural aging grain so it blends with real worn leather!
  drawFoilArtwork(ctx, "#e5c27b", 0, 0);
  ctx.globalCompositeOperation = "source-atop";
  ctx.fillStyle = goldGrad;
  ctx.fillRect(0, 0, width, height);

  // Subtle weathered leather-pore speckles knocking back tiny flecks of gold foil for realism
  let seed = 7331;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  ctx.globalCompositeOperation = "destination-out";
  for (let i = 0; i < 4200; i++) {
    const x = rand() * width;
    const y = rand() * height;
    const r = 0.8 + rand() * 1.9;
    ctx.fillStyle = `rgba(0,0,0,${0.08 + rand() * 0.22})`;
    ctx.fillRect(x, y, r, r);
  }
  ctx.globalCompositeOperation = "source-over";

  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.colorSpace = THREE.NoColorSpace;

  return { map, roughnessMap };
}

/**
 * Projects our custom metallic gold-foil "LB · BAO LE" embossing directly onto
 * the real scanned top cover surface of a loaded 3D book mesh using DecalGeometry.
 * Automatically detects the top-cover plane, principal orientation, center & size
 * so the lettering sits dead-center and parallel to the real book edges.
 */
export function attachGoldFoilDecalToBook(bookRoot: THREE.Object3D): {
  decalMesh: THREE.Mesh | null;
  textures: THREE.Texture[];
} {
  let targetMesh: THREE.Mesh | null = null;
  bookRoot.traverse((child) => {
    if (!targetMesh && child instanceof THREE.Mesh && child.geometry) {
      targetMesh = child;
    }
  });

  if (!targetMesh) {
    return { decalMesh: null, textures: [] };
  }

  const mesh = targetMesh as THREE.Mesh;
  bookRoot.updateMatrixWorld(true);
  mesh.updateMatrixWorld(true);

  const posAttr = mesh.geometry.getAttribute("position");
  if (!posAttr) {
    return { decalMesh: null, textures: [] };
  }

  // Transform all vertices into bookRoot's local frame (where +Y is straight up!)
  const rootInv = new THREE.Matrix4().copy(bookRoot.matrixWorld).invert();
  const toRoot = new THREE.Matrix4().multiplyMatrices(rootInv, mesh.matrixWorld);

  const v = new THREE.Vector3();
  let maxY = -Infinity;
  let minY = Infinity;
  for (let i = 0; i < posAttr.count; i++) {
    v.fromBufferAttribute(posAttr, i).applyMatrix4(toRoot);
    if (v.y > maxY) maxY = v.y;
    if (v.y < minY) minY = v.y;
  }

  const thickness = Math.max(maxY - minY, 0.01);
  // Top-cover vertices (top ~18% of height cleanly excludes ribbon tail & lower pages)
  const topThreshold = maxY - thickness * 0.16;
  const topPts: THREE.Vector3[] = [];
  for (let i = 0; i < posAttr.count; i++) {
    v.fromBufferAttribute(posAttr, i).applyMatrix4(toRoot);
    if (v.y >= topThreshold) {
      topPts.push(v.clone());
    }
  }

  if (topPts.length < 12) {
    return { decalMesh: null, textures: [] };
  }

  // Compute centroid & principal axis of the rectangular top cover in XZ
  let sumX = 0;
  let sumZ = 0;
  for (const p of topPts) {
    sumX += p.x;
    sumZ += p.z;
  }
  const meanX = sumX / topPts.length;
  const meanZ = sumZ / topPts.length;

  let sxx = 0;
  let szz = 0;
  let sxz = 0;
  for (const p of topPts) {
    const dx = p.x - meanX;
    const dz = p.z - meanZ;
    sxx += dx * dx;
    szz += dz * dz;
    sxz += dx * dz;
  }
  // Angle of major axis (book height) relative to +Z
  const majorAngle = 0.5 * Math.atan2(2 * sxz, szz - sxx);
  const cosA = Math.cos(majorAngle);
  const sinA = Math.sin(majorAngle);

  let uMin = Infinity;
  let uMax = -Infinity;
  let vMin = Infinity;
  let vMax = -Infinity;
  for (const p of topPts) {
    const dx = p.x - meanX;
    const dz = p.z - meanZ;
    const u = dx * cosA - dz * sinA;
    const vv = dx * sinA + dz * cosA;
    if (u < uMin) uMin = u;
    if (u > uMax) uMax = u;
    if (vv < vMin) vMin = vv;
    if (vv > vMax) vMax = vv;
  }

  const uMid = (uMin + uMax) / 2;
  const vMid = (vMin + vMax) / 2;
  const coverW = uMax - uMin;
  const coverH = vMax - vMin;

  // Convert exact geometric center of top cover back to bookRoot space
  const centerX = meanX + uMid * cosA + vMid * sinA;
  const centerZ = meanZ - uMid * sinA + vMid * cosA;

  // Decal position & orientation in WORLD space (DecalGeometry expects world coords matching mesh.matrixWorld)
  const localPos = new THREE.Vector3(centerX, maxY, centerZ);
  const worldPos = localPos.clone().applyMatrix4(bookRoot.matrixWorld);

  // Project straight down along -Y in bookRoot space, with texture +X right & +Y up (-Z),
  // aligning around local +Y cleanly parallel to the real spine & fore-edge.
  const alignedAngle = majorAngle + 0.085;
  const localEuler = new THREE.Euler(-Math.PI / 2, alignedAngle, 0, "YXZ");
  const localQuat = new THREE.Quaternion().setFromEuler(localEuler);
  const rootQuat = new THREE.Quaternion();
  bookRoot.getWorldQuaternion(rootQuat);
  const worldQuat = rootQuat.multiply(localQuat);
  const worldEuler = new THREE.Euler().setFromQuaternion(worldQuat);

  const rootScale = new THREE.Vector3();
  bookRoot.getWorldScale(rootScale);
  const avgScale = (rootScale.x + rootScale.y + rootScale.z) / 3;

  // Size decal cleanly inside the flat leather panel so curved spine & worn edges stay untouched
  const decalSize = new THREE.Vector3(
    coverW * 0.72 * avgScale,
    coverH * 0.80 * avgScale,
    thickness * 0.45 * avgScale
  );

  const { map, roughnessMap } = createGoldFoilDecalTextures();
  const decalGeo = new DecalGeometry(mesh, worldPos, worldEuler, decalSize);

  // Convert DecalGeometry vertices from world space into bookRoot's local space so it moves/tilts WITH the book!
  decalGeo.applyMatrix4(rootInv);

  const decalMat = new THREE.MeshStandardMaterial({
    map,
    roughnessMap,
    color: 0xf4d898,
    metalness: 0.9,
    roughness: 0.3,
    transparent: true,
    depthTest: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -4,
    polygonOffsetUnits: -4,
    envMapIntensity: 1.55,
  });

  const decalMesh = new THREE.Mesh(decalGeo, decalMat);
  decalMesh.renderOrder = 2;
  bookRoot.add(decalMesh);

  return { decalMesh, textures: [map, roughnessMap] };
}
