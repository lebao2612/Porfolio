import * as THREE from "three";

/**
 * Creates a warm-lit fine-art portrait photograph texture from the user's real avatar.jpg
 * tailored specifically to Poly Haven's standing_picture_frame_01 artwork opening
 * (physical aspect W/H = 0.6982, normalized UV [0..1]x[0..1]).
 * Since the 3D frame already includes a real physical recessed passe-partout mat and glass pane,
 * the portrait fills the opening edge-to-edge with subtle recessed edge shadows and warm
 * directional Edison-lamp studio lighting so it blends seamlessly into Midnight Atelier.
 */
export function createTabletopAvatarTexture(
  avatarUrl: string,
  onReady?: () => void
): THREE.CanvasTexture {
  const w = 700;
  const h = 1000; // matches exact 0.1318 / 0.1888 = 0.6982 artwork opening of standing_picture_frame_01.glb
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;

  const drawPaperBase = () => {
    const base = ctx.createLinearGradient(0, 0, w, h);
    base.addColorStop(0, "#cbc0af");
    base.addColorStop(1, "#a79884");
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, w, h);
  };

  drawPaperBase();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.flipY = true;

  const img = new Image();
  img.crossOrigin = "anonymous";
  img.onload = () => {
    drawPaperBase();

    // Cover-fit avatar full-bleed inside the real 3D physical mat opening
    const imgAspect = img.width / Math.max(img.height, 1);
    const winAspect = w / h;
    let drawW = w;
    let drawH = h;
    let drawX = 0;
    let drawY = 0;
    if (imgAspect > winAspect) {
      drawW = h * imgAspect;
      drawX = -(drawW - w) * 0.5;
    } else {
      drawH = w / imgAspect;
      drawY = -(drawH - h) * 0.16;
    }

    // Tone down stark white studio background so the print feels naturally illuminated in a dark room
    ctx.filter = "brightness(0.80) contrast(1.08) saturate(0.90)";
    ctx.drawImage(img, drawX, drawY, drawW, drawH);
    ctx.filter = "none";

    // Directional Midnight Atelier studio wash: warmer amber on left (toward Edison lamp),
    // gently falling off into deeper cozy shadow toward the right corner of the desk
    ctx.globalCompositeOperation = "multiply";
    const directionalLight = ctx.createLinearGradient(0, h * 0.15, w, h * 0.85);
    directionalLight.addColorStop(0, "#eee0ca");
    directionalLight.addColorStop(0.52, "#d8c6ae");
    directionalLight.addColorStop(1, "#ad967d");
    ctx.fillStyle = directionalLight;
    ctx.fillRect(0, 0, w, h);

    // Subtle photographic vignette matching real matte fine-art print
    const vignette = ctx.createRadialGradient(w * 0.46, h * 0.40, w * 0.24, w * 0.5, h * 0.5, h * 0.72);
    vignette.addColorStop(0, "rgba(255, 252, 245, 1)");
    vignette.addColorStop(0.75, "rgba(232, 222, 208, 1)");
    vignette.addColorStop(1, "rgba(176, 158, 138, 1)");
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, w, h);

    ctx.globalCompositeOperation = "source-over";

    // Real recessed mat bevel shadows cast along all 4 inner edges onto the photograph
    const topShadow = ctx.createLinearGradient(0, 0, 0, 52);
    topShadow.addColorStop(0, "rgba(16, 10, 4, 0.42)");
    topShadow.addColorStop(1, "rgba(16, 10, 4, 0)");
    ctx.fillStyle = topShadow;
    ctx.fillRect(0, 0, w, 52);

    const rightShadow = ctx.createLinearGradient(w, 0, w - 42, 0);
    rightShadow.addColorStop(0, "rgba(16, 10, 4, 0.34)");
    rightShadow.addColorStop(1, "rgba(16, 10, 4, 0)");
    ctx.fillStyle = rightShadow;
    ctx.fillRect(w - 42, 0, 42, h);

    const leftShadow = ctx.createLinearGradient(0, 0, 22, 0);
    leftShadow.addColorStop(0, "rgba(16, 10, 4, 0.22)");
    leftShadow.addColorStop(1, "rgba(16, 10, 4, 0)");
    ctx.fillStyle = leftShadow;
    ctx.fillRect(0, 0, 22, h);

    const bottomShadow = ctx.createLinearGradient(0, h, 0, h - 26);
    bottomShadow.addColorStop(0, "rgba(16, 10, 4, 0.24)");
    bottomShadow.addColorStop(1, "rgba(16, 10, 4, 0)");
    ctx.fillStyle = bottomShadow;
    ctx.fillRect(0, h - 26, w, 26);

    // Delicate editorial signature strip at the bottom of the print
    const captionBand = ctx.createLinearGradient(0, h - 130, 0, h);
    captionBand.addColorStop(0, "rgba(18, 14, 10, 0)");
    captionBand.addColorStop(1, "rgba(18, 14, 10, 0.44)");
    ctx.fillStyle = captionBand;
    ctx.fillRect(0, h - 130, w, 130);

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "rgba(246, 236, 218, 0.92)";
    ctx.font = "700 28px Georgia, serif";
    ctx.fillText("LE BAO", w * 0.5, h - 64);
    ctx.fillStyle = "rgba(226, 206, 174, 0.80)";
    ctx.font = "600 13px 'Courier New', monospace";
    ctx.fillText("SOFTWARE DEVELOPER", w * 0.5, h - 34);

    tex.needsUpdate = true;
    onReady?.();
  };
  img.src = avatarUrl;

  return tex;
}
