import * as THREE from "three";

export interface PortraitAccentsResult {
  group: THREE.Group;
  textures: THREE.Texture[];
}

/**
 * Creates a warm museum-matted portrait texture from the user's real avatar image
 * designed to drop cleanly onto the painting mesh of a real 3D picture frame GLB.
 */
export function createPortraitAvatarTexture(
  avatarUrl: string,
  onReady?: () => void
): THREE.CanvasTexture {
  const w = 640;
  const h = 866; // matches 17:23 painting opening aspect ratio (~0.739)
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;

  const drawMatBase = () => {
    const matGrad = ctx.createLinearGradient(0, 0, w, h);
    matGrad.addColorStop(0, "#c8bea8");
    matGrad.addColorStop(0.5, "#bbb098");
    matGrad.addColorStop(1, "#a69880");
    ctx.fillStyle = matGrad;
    ctx.fillRect(0, 0, w, h);

    let seed = 9187;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < 2400; i++) {
      const px = rand() * w;
      const py = rand() * h;
      ctx.fillStyle = rand() > 0.5 ? "rgba(255,250,240,0.07)" : "rgba(40,30,18,0.06)";
      ctx.fillRect(px, py, 2, 1);
    }
  };

  drawMatBase();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.flipY = true;

  const img = new Image();
  img.crossOrigin = "anonymous";
  img.onload = () => {
    drawMatBase();

    // Clean gallery museum mat margin inside the sculpted 3D frame opening
    const padX = 54;
    const padTop = 58;
    const padBottom = 66;
    const winW = w - padX * 2;
    const winH = h - padTop - padBottom;

    ctx.save();
    // Subtle beveled mat cut edge around portrait
    ctx.fillStyle = "#8f826c";
    ctx.fillRect(padX - 5, padTop - 5, winW + 10, winH + 10);
    ctx.fillStyle = "#e6dfd0";
    ctx.fillRect(padX - 2, padTop - 2, winW + 4, winH + 4);

    ctx.beginPath();
    ctx.rect(padX, padTop, winW, winH);
    ctx.clip();

    ctx.fillStyle = "#ddd5c5";
    ctx.fillRect(padX, padTop, winW, winH);

    // Cover-fit avatar nicely centered with headroom
    const imgAspect = img.width / Math.max(img.height, 1);
    const winAspect = winW / winH;
    let drawW = winW;
    let drawH = winH;
    let drawX = padX;
    let drawY = padTop;
    if (imgAspect > winAspect) {
      drawW = winH * imgAspect;
      drawX = padX - (drawW - winW) * 0.5;
    } else {
      drawH = winW / imgAspect;
      drawY = padTop - (drawH - winH) * 0.1;
    }
    ctx.drawImage(img, drawX, drawY, drawW, drawH);

    // Warm atelier lighting integration so the studio white photo background feels naturally lit
    ctx.globalCompositeOperation = "multiply";
    const warmWash = ctx.createRadialGradient(
      padX + winW * 0.5,
      padTop + winH * 0.42,
      winW * 0.15,
      padX + winW * 0.5,
      padTop + winH * 0.48,
      winH * 0.72
    );
    warmWash.addColorStop(0, "#ddd3c2");
    warmWash.addColorStop(0.62, "#c3b59e");
    warmWash.addColorStop(1, "#907f66");
    ctx.fillStyle = warmWash;
    ctx.fillRect(padX, padTop, winW, winH);

    ctx.globalCompositeOperation = "source-over";
    const innerTopShadow = ctx.createLinearGradient(0, padTop, 0, padTop + 24);
    innerTopShadow.addColorStop(0, "rgba(18, 11, 5, 0.36)");
    innerTopShadow.addColorStop(1, "rgba(18, 11, 5, 0)");
    ctx.fillStyle = innerTopShadow;
    ctx.fillRect(padX, padTop, winW, 24);

    ctx.restore();

    // Subtle shadow cast by the sculpted 3D frame inner lip onto the mat board
    const outerLipTop = ctx.createLinearGradient(0, 0, 0, 32);
    outerLipTop.addColorStop(0, "rgba(12, 7, 3, 0.48)");
    outerLipTop.addColorStop(1, "rgba(12, 7, 3, 0)");
    ctx.fillStyle = outerLipTop;
    ctx.fillRect(0, 0, w, 32);

    tex.needsUpdate = true;
    onReady?.();
  };
  img.src = avatarUrl;

  return tex;
}

function createBrassPlaqueTexture(label: string): THREE.CanvasTexture {
  const w = 768;
  const h = 112;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;

  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#4c3b23");
  bg.addColorStop(0.32, "#7c6138");
  bg.addColorStop(0.62, "#624c2b");
  bg.addColorStop(1, "#3f301b");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  for (let y = 0; y < h; y += 2) {
    ctx.fillStyle = y % 4 === 0 ? "rgba(255, 232, 180, 0.05)" : "rgba(15, 10, 4, 0.08)";
    ctx.fillRect(0, y, w, 1);
  }

  ctx.strokeStyle = "rgba(232, 198, 132, 0.65)";
  ctx.lineWidth = 3;
  ctx.strokeRect(10, 10, w - 20, h - 20);

  [
    [28, h / 2],
    [w - 28, h / 2],
  ].forEach(([rx, ry]) => {
    ctx.beginPath();
    ctx.arc(rx, ry, 6, 0, Math.PI * 2);
    ctx.fillStyle = "#b89352";
    ctx.fill();
    ctx.strokeStyle = "#2b1f0e";
    ctx.lineWidth = 2;
    ctx.stroke();
  });

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "700 32px Georgia, serif";
  ctx.fillStyle = "rgba(20, 12, 4, 0.72)";
  ctx.fillText(label, w / 2 + 1.5, h / 2 + 2);
  ctx.fillStyle = "#f2dca8";
  ctx.fillText(label, w / 2, h / 2);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createWallShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  ctx.clearRect(0, 0, 256, 256);

  ctx.save();
  ctx.filter = "blur(18px)";
  ctx.fillStyle = "rgba(4, 3, 2, 0.85)";
  ctx.fillRect(36, 36, 184, 184);
  ctx.restore();

  return new THREE.CanvasTexture(canvas);
}

/**
 * Builds the soft brick-wall drop shadow behind the real 3D frame and
 * mounts an antique engraved brass nameplate directly underneath it.
 */
export function createPortraitPlaqueAndShadow(
  frameW: number,
  frameH: number,
  plaqueText = "LE BAO · SOFTWARE DEVELOPER"
): PortraitAccentsResult {
  const group = new THREE.Group();
  const plaqueTex = createBrassPlaqueTexture(plaqueText);
  const shadowTex = createWallShadowTexture();

  // Soft cast wall drop shadow behind the 3D frame
  const frameShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(frameW + 0.45, frameH + 0.48),
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    })
  );
  frameShadow.position.set(0.05, -0.06, -0.02);
  group.add(frameShadow);

  // Brass edge trim for nameplate
  const goldTrimMat = new THREE.MeshStandardMaterial({
    color: 0xc9a35a,
    roughness: 0.28,
    metalness: 0.88,
    envMapIntensity: 1.3,
  });

  const plaqueW = Math.min(frameW * 0.88, 1.56);
  const plaqueH = 0.22;
  const plaqueD = 0.036;
  const plaqueY = -frameH / 2 - 0.21;

  const plaqueShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(plaqueW + 0.2, plaqueH + 0.2),
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: 0.62,
      depthWrite: false,
    })
  );
  plaqueShadow.position.set(0.02, plaqueY - 0.025, -0.015);
  group.add(plaqueShadow);

  const plaqueMesh = new THREE.Mesh(
    new THREE.BoxGeometry(plaqueW, plaqueH, plaqueD),
    [
      goldTrimMat,
      goldTrimMat,
      goldTrimMat,
      goldTrimMat,
      new THREE.MeshStandardMaterial({
        map: plaqueTex,
        roughness: 0.34,
        metalness: 0.78,
        envMapIntensity: 1.15,
      }),
      goldTrimMat,
    ]
  );
  plaqueMesh.position.set(0, plaqueY, plaqueD / 2);
  group.add(plaqueMesh);

  return { group, textures: [plaqueTex, shadowTex] };
}
