import * as THREE from "three";

export interface RainFrameTelemetry {
  /** Overall sky/window flash luminance [0..1] for syncing 3D interior window light spill */
  flashIntensity: number;
  /** True on the exact first frame a new lightning strike begins (triggers delayed thunder audio) */
  strikeTriggered: boolean;
  /** Relative intensity [0.55..1.0] of the newly triggered strike */
  strikeStrength: number;
}

export interface RainSystemResult {
  group: THREE.Group;
  update: (
    elapsedSec: number,
    cameraWorldPos: THREE.Vector3,
    roomGroupPos: THREE.Vector3
  ) => RainFrameTelemetry;
  dispose: () => void;
}

/**
 * Builds an inward-facing cylindrical arc strip for the left window angular sector.
 */
function createCylinderArcSector(
  radius: number,
  height: number,
  alphaStart: number,
  alphaEnd: number,
  radialSegments = 36
): THREE.BufferGeometry {
  const geo = new THREE.BufferGeometry();
  const halfH = height * 0.5;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= radialSegments; i++) {
    const u = i / radialSegments;
    const alpha = alphaStart + u * (alphaEnd - alphaStart);
    const x = radius * Math.sin(alpha);
    const z = -radius * Math.cos(alpha);

    positions.push(x, -halfH, z);
    uvs.push(u, 0);

    positions.push(x, halfH, z);
    uvs.push(u, 1);
  }

  for (let i = 0; i < radialSegments; i++) {
    const b0 = i * 2;
    const t0 = b0 + 1;
    const b1 = b0 + 2;
    const t1 = b0 + 3;
    // Inward facing (+Z toward viewer)
    indices.push(b0, b1, t0);
    indices.push(b1, t1, t0);
  }

  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Photorealistic single-pass optical window shader mounted directly behind the cutout
 * black-steel window mullions:
 * - Analytical 3D ray-cylinder intersection onto the distant midnight city skyline (R + 5.2)
 *   for 100% physically accurate 3D parallax as you move/turn your head.
 * - Occasional realistic midnight storm lightning: jagged forked sky bolts (refracted through
 *   every raindrop on the glass!) + electric blue-violet storm-cloud sheet glow + backlit rain glints.
 * - Dual-depth outdoor falling rain streaks (near & far planes in 3D space) with soft tapered
 *   motion-blur tails that naturally catch local city-light luminance & lightning flashes.
 * - Physically-based refractive raindrops on glass (lens refraction of city lights behind each
 *   droplet, gravity stick-slip motion, micro-beads trailing behind, subtle condensation softness
 *   cleared cleanly along each droplet's wet wake, and delicate warm interior lamp reflection).
 */
export function createWindowRainSystem(params: {
  roomRadius: number;
  roomHeight: number;
  windowAlphaStart: number;
  windowAlphaEnd: number;
  cityTexture: THREE.Texture;
}): RainSystemResult {
  const { roomRadius, roomHeight, windowAlphaStart, windowAlphaEnd, cityTexture } = params;
  const group = new THREE.Group();

  cityTexture.wrapS = THREE.MirroredRepeatWrapping;
  cityTexture.wrapT = THREE.ClampToEdgeWrapping;
  cityTexture.needsUpdate = true;

  const glassRadius = roomRadius + 0.06;
  const cityRadius = roomRadius + 5.2;
  const cityHeight = roomHeight * 1.44;
  const alphaPad = 0.22;

  const geo = createCylinderArcSector(
    glassRadius,
    roomHeight,
    windowAlphaStart - 0.03,
    windowAlphaEnd + 0.03,
    36
  );

  const uniforms = {
    uTime: { value: 0 },
    uCityMap: { value: cityTexture },
    uEyeLocal: { value: new THREE.Vector3(0, 1.17, 0) },
    uCityRadius: { value: cityRadius },
    uCityHeight: { value: cityHeight },
    uCityYOffset: { value: 0.45 },
    uAlphaMin: { value: windowAlphaStart - alphaPad },
    uAlphaSpan: { value: windowAlphaEnd - windowAlphaStart + alphaPad * 2 },
    uNearRainRadius: { value: roomRadius + 1.15 },
    uFarRainRadius: { value: roomRadius + 3.05 },
    // Dynamic storm lightning uniforms
    uSkyFlash: { value: 0 },
    uBoltFlash: { value: 0 },
    uLightningX: { value: 0.48 },
    uLightningSeed: { value: 1.37 },
  };

  const mat = new THREE.ShaderMaterial({
    transparent: false,
    depthWrite: true,
    side: THREE.DoubleSide,
    uniforms,
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vLocalPos;
      void main() {
        vUv = uv;
        vLocalPos = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      precision highp float;

      uniform float uTime;
      uniform sampler2D uCityMap;
      uniform vec3 uEyeLocal;
      uniform float uCityRadius;
      uniform float uCityHeight;
      uniform float uCityYOffset;
      uniform float uAlphaMin;
      uniform float uAlphaSpan;
      uniform float uNearRainRadius;
      uniform float uFarRainRadius;
      uniform float uSkyFlash;
      uniform float uBoltFlash;
      uniform float uLightningX;
      uniform float uLightningSeed;

      varying vec2 vUv;
      varying vec3 vLocalPos;

      float hash12(vec2 p) {
        vec3 p3 = fract(vec3(p.xyx) * 0.1031);
        p3 += dot(p3, p3.yzx + 33.33);
        return fract((p3.x + p3.y) * p3.z);
      }

      vec2 hash22(vec2 p) {
        vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
        p3 += dot(p3, p3.yzx + 33.33);
        return fract((p3.xx + p3.yz) * p3.zy);
      }

      // Exact ray intersection from glass point onto an outer concentric cylinder (for true 3D parallax!)
      vec2 intersectCylinderUV(vec3 origin, vec3 dir, float targetR, float cylH, float yOff) {
        float a = dir.x * dir.x + dir.z * dir.z;
        float b = origin.x * dir.x + origin.z * dir.z;
        float c = origin.x * origin.x + origin.z * origin.z - targetR * targetR;
        float disc = max(b * b - a * c, 0.0);
        float s = (-b + sqrt(disc)) / max(a, 1e-5);
        vec3 hit = origin + dir * max(s, 0.0);
        float alpha = atan(hit.x, -hit.z);
        float u = (alpha - uAlphaMin) / uAlphaSpan;
        float v = clamp((hit.y - yOff) / cylH + 0.5, 0.01, 0.99);
        return vec2(u, v);
      }

      // Soft 9-tap circular condensation blur on the distant city texture
      vec3 sampleCitySoft(vec2 uv, float radius) {
        vec3 acc = texture2D(uCityMap, uv).rgb * 0.24;
        float r = radius;
        acc += texture2D(uCityMap, uv + vec2( r,  0.0)).rgb * 0.105;
        acc += texture2D(uCityMap, uv + vec2(-r,  0.0)).rgb * 0.105;
        acc += texture2D(uCityMap, uv + vec2(0.0,  r * 1.45)).rgb * 0.105;
        acc += texture2D(uCityMap, uv + vec2(0.0, -r * 1.45)).rgb * 0.105;
        float d = r * 0.72;
        acc += texture2D(uCityMap, uv + vec2( d,  d * 1.45)).rgb * 0.085;
        acc += texture2D(uCityMap, uv + vec2(-d,  d * 1.45)).rgb * 0.085;
        acc += texture2D(uCityMap, uv + vec2( d, -d * 1.45)).rgb * 0.085;
        acc += texture2D(uCityMap, uv + vec2(-d, -d * 1.45)).rgb * 0.085;
        return acc;
      }

      // Fractal zigzag horizontal displacement for realistic jagged lightning channel
      float boltJitter(float y, float seed) {
        float j = sin(y * 13.0 + seed * 6.1) * 0.042;
        j += sin(y * 29.0 + seed * 14.7) * 0.021;
        j += sin(y * 67.0 + seed * 31.3) * 0.009;
        j += sin(y * 141.0 + seed * 57.9) * 0.0035;
        return j;
      }

      // Photorealistic distant forked lightning bolt + volumetric storm cloud glow in city sky UV space
      vec3 evaluateLightningSky(vec2 uv, float skyMask) {
        if (uSkyFlash <= 0.002 && uBoltFlash <= 0.002) return vec3(0.0);

        // 1. Volumetric storm-cloud sheet glow radiating from upper clouds behind the skyline
        vec2 glowCenter = vec2(uLightningX, 0.84);
        vec2 gd = (uv - glowCenter) * vec2(1.05, 1.55);
        float cloudBloom = exp(-dot(gd, gd) * 3.2);
        // Subtle organic cloud-bank density modulation
        float cloudNoise = 0.72 + 0.28 * sin(uv.x * 16.0 + uLightningSeed * 3.0) * cos(uv.y * 11.0 - uLightningSeed * 2.1);
        float skyGlow = (0.28 + 0.92 * cloudBloom * cloudNoise) * skyMask * uSkyFlash;
        vec3 col = mix(vec3(0.36, 0.54, 0.88), vec3(0.84, 0.91, 1.0), cloudBloom * 0.75) * skyGlow * 0.92;

        // 2. Crisp jagged forked lightning channel descending from clouds toward the skyline
        if (uBoltFlash > 0.004) {
          float yNorm = clamp((0.99 - uv.y) / 0.56, 0.0, 1.0);
          // Slight natural diagonal drift down from cloud base
          float slope = (fract(uLightningSeed * 3.7) - 0.5) * 0.14;
          float mainX = uLightningX + slope * yNorm + boltJitter(uv.y, uLightningSeed);
          float dxMain = abs(uv.x - mainX);

          // Bolt extends from top cloud (0.99) down to behind distant rooftops (~0.45)
          float vRange = smoothstep(0.42, 0.52, uv.y) * smoothstep(1.0, 0.93, uv.y);
          // Razor-bright plasma core + soft atmospheric scatter halo
          float core = exp(-dxMain * 420.0) * vRange;
          float innerHalo = exp(-dxMain * 78.0) * vRange;
          float outerHalo = exp(-dxMain * 18.0) * vRange;

          // Secondary branching fork splitting off mid-channel
          float forkY = 0.74 + (fract(uLightningSeed * 7.3) - 0.5) * 0.12;
          float forkSide = fract(uLightningSeed * 11.1) > 0.5 ? 1.0 : -1.0;
          float forkProgress = clamp((forkY - uv.y) / 0.26, 0.0, 1.0);
          float forkX = mainX + forkSide * (0.012 + forkProgress * 0.115) + boltJitter(uv.y * 1.4, uLightningSeed + 9.4) * 0.65;
          float dxFork = abs(uv.x - forkX);
          float forkRange = smoothstep(forkY + 0.01, forkY - 0.02, uv.y) * smoothstep(forkY - 0.24, forkY - 0.06, uv.y);
          float forkCore = exp(-dxFork * 520.0) * forkRange * 0.62;
          float forkHalo = exp(-dxFork * 95.0) * forkRange * 0.42;

          // Only show bright bolt in open sky & behind rooftop mist (skyMask keeps foreground towers silhouetted!)
          float boltVis = mix(0.22, 1.0, skyMask) * uBoltFlash;
          vec3 boltColor = vec3(0.96, 0.98, 1.0) * (core * 1.55 + forkCore)
                         + vec3(0.64, 0.80, 1.0) * (innerHalo * 0.68 + forkHalo)
                         + vec3(0.38, 0.56, 0.92) * (outerHalo * 0.28);
          col += boltColor * boltVis;
        }

        return col;
      }

      // Realistic soft-tapered outdoor falling rain streaks at a given 3D depth plane
      float outdoorRainPlane(vec2 uv, float t, float cols, float rows, float speed, float slant) {
        vec2 st = uv;
        st.x += st.y * slant;
        st *= vec2(cols, rows);
        float col = floor(st.x);
        float colRand = hash12(vec2(col, cols * 1.37));
        st.y += t * speed * (0.75 + colRand * 0.5) + colRand * 29.0;

        vec2 cell = floor(st);
        vec2 f = fract(st);
        float h = hash12(cell + vec2(col * 7.13, rows));
        // Chill rainfall density (~22% active cells per plane)
        if (h < 0.78) return 0.0;

        float xCenter = 0.2 + fract(h * 19.3) * 0.6;
        // Soft anti-aliased slender streak width
        float xMask = smoothstep(0.09, 0.012, abs(f.x - xCenter));
        // Soft tapered drop head (bottom) and motion-blurred fading tail (top)
        float yHead = smoothstep(0.06, 0.22, f.y);
        float yTail = smoothstep(0.95, 0.24, f.y);
        float brightness = 0.45 + 0.55 * fract(h * 43.1);
        return xMask * yHead * yTail * brightness;
      }

      // Physically-based sliding raindrops on glass (returns vec3(normalX, normalY, trailClear))
      vec3 slidingDropsLayer(vec2 uv, float t, vec2 aspectGrid) {
        vec2 st = uv * aspectGrid;
        float colId = floor(st.x);
        float colShift = hash12(vec2(colId, 13.7));

        // Gentle gravity flow with frequent active columns
        float yScroll = t * (0.22 + colShift * 0.18);
        st.y += yScroll + colShift * 23.0;

        vec2 id = floor(st);
        vec2 gv = fract(st) - 0.5;
        vec2 rnd = hash22(id + vec2(colId * 5.3, 19.1));

        // Higher frequency (~76% active cells) for realistic continuous rainy window
        if (rnd.x < 0.24) return vec3(0.0);

        // Subtle organic meandering path down the glass
        float wiggleFreq = 6.2831;
        float yWorld = uv.y * aspectGrid.y;
        float wobble = sin(yWorld * 1.9 + rnd.y * wiggleFreq) * 0.17
                     + sin(yWorld * 4.5 + rnd.x * wiggleFreq) * 0.06;
        float x = (rnd.x - 0.5) * 0.44 + wobble * (0.45 - abs(gv.x));

        // Natural stick-slip gravity pulse (pauses briefly as water collects, then glides down)
        float cycle = t * (0.15 + rnd.y * 0.13) + rnd.x * 6.2831;
        float ySlide = -sin(cycle + sin(cycle + sin(cycle) * 0.45)) * 0.35;
        vec2 dropPos = vec2(x, ySlide);
        vec2 d = gv - dropPos;
        // Teardrop aspect ratio
        vec2 dScaled = vec2(d.x, d.y * 0.74);
        float dist = length(dScaled);

        // Smaller, finer realistic droplet scale relative to windowpane
        float dropRadius = 0.082 + rnd.y * 0.036;
        float mainDrop = smoothstep(dropRadius, dropRadius * 0.24, dist);

        // Fine micro-beads left behind in the wet wake above the main drop
        vec2 trailUv = vec2(gv.x - x, fract(gv.y * 6.0) - 0.5);
        float trailFade = smoothstep(-0.03, 0.05, gv.y - ySlide) * smoothstep(0.48, 0.03, gv.y - ySlide);
        float beadDist = length(vec2(trailUv.x, trailUv.y * 0.44));
        float microBeads = smoothstep(0.052, 0.012, beadDist) * trailFade * smoothstep(0.45, -0.1, gv.y);

        // Clear wiped moisture track behind the drop
        float wakeWidth = smoothstep(dropRadius * 0.82, dropRadius * 0.1, abs(gv.x - x));
        float trailClear = clamp(wakeWidth * trailFade * 0.82 + mainDrop + microBeads * 0.65, 0.0, 1.0);

        // True spherical droplet surface normal for optical lens refraction
        vec2 nMain = d * mainDrop * 2.5;
        vec2 nBeads = vec2(trailUv.x, trailUv.y * 0.35) * microBeads * 1.45;
        return vec3(nMain + nBeads, trailClear);
      }

      // Fine static condensation micro-droplets clinging across the glass
      vec2 staticMicroDrops(vec2 uv, float t, vec2 grid) {
        vec2 st = uv * grid;
        vec2 id = floor(st);
        vec2 gv = fract(st) - 0.5;
        vec2 rnd = hash22(id + 71.4);
        if (rnd.x < 0.46) return vec2(0.0);

        vec2 pos = (rnd - 0.5) * 0.62;
        vec2 d = gv - pos;
        float life = 0.55 + 0.45 * sin(t * 0.28 + rnd.y * 6.2831);
        float r = (0.075 + rnd.y * 0.065) * life;
        float m = smoothstep(r, r * 0.2, length(d));
        return d * m * 1.45;
      }

      void main() {
        vec3 rayDir = normalize(vLocalPos - uEyeLocal);

        // 1. Exact 3D ray-traced parallax UVs for distant city skyline & two outdoor rain depth planes
        vec2 cityUv = intersectCylinderUV(vLocalPos, rayDir, uCityRadius, uCityHeight, uCityYOffset);
        vec2 nearRainUv = intersectCylinderUV(vLocalPos, rayDir, uNearRainRadius, uCityHeight * 0.9, uCityYOffset);
        vec2 farRainUv = intersectCylinderUV(vLocalPos, rayDir, uFarRainRadius, uCityHeight * 1.15, uCityYOffset);

        // 2. Compute physically-based raindrop refraction normals & cleared moisture wake on glass
        vec2 glassUv = vUv;
        vec3 layerA = slidingDropsLayer(glassUv, uTime, vec2(34.0, 9.6));
        vec3 layerB = slidingDropsLayer(glassUv + vec2(0.41, 0.27), uTime * 0.84 + 3.1, vec2(52.0, 15.0));
        vec3 layerC = slidingDropsLayer(glassUv + vec2(0.73, 0.61), uTime * 1.12 + 7.4, vec2(68.0, 20.5));
        vec2 microN = staticMicroDrops(glassUv, uTime, vec2(115.0, 76.0));

        vec2 totalNormal = layerA.xy + layerB.xy * 0.78 + layerC.xy * 0.58 + microN * 0.48;
        float trailClear = clamp(max(max(layerA.z, layerB.z * 0.85), layerC.z * 0.72), 0.0, 1.0);
        float dropStrength = clamp(length(totalNormal) * 5.2, 0.0, 1.0);

        // 3. Refract distant city lights AND sky lightning through each curved droplet!
        vec2 refractedCityUv = cityUv - totalNormal * 0.042;
        vec3 citySharp = texture2D(uCityMap, refractedCityUv).rgb;
        vec3 cityMisted = sampleCitySoft(cityUv, 0.0032);

        // Sky mask: upper sky & cloud region catches full lightning while lower skyscrapers stay silhouetted
        float skyMaskSharp = smoothstep(0.36, 0.74, refractedCityUv.y);
        float skyMaskMist = smoothstep(0.36, 0.74, cityUv.y);
        if (uSkyFlash > 0.002 || uBoltFlash > 0.002) {
          citySharp += evaluateLightningSky(refractedCityUv, skyMaskSharp);
          cityMisted += evaluateLightningSky(cityUv, skyMaskMist) * 0.82;
          // Subtle cool rim bounce on wet lower city facades during flash
          vec3 facadeRim = vec3(0.24, 0.36, 0.58) * uSkyFlash * (1.0 - skyMaskSharp) * 0.16;
          citySharp += facadeRim;
          cityMisted += facadeRim;
        }

        // Clear sharp city shines through droplets AND freshly wiped wet trails
        float clarity = clamp(trailClear * 0.92 + dropStrength, 0.0, 1.0);
        vec3 color = mix(cityMisted, citySharp, clarity);

        // 4. Add 2 real depth layers of soft-tapered outdoor falling rain streaks (glinting brightly during lightning!)
        float rainNear = outdoorRainPlane(nearRainUv, uTime, 98.0, 6.5, 2.35, 0.085);
        float rainFar  = outdoorRainPlane(farRainUv,  uTime, 152.0, 9.8, 1.55, 0.075);

        float cityLuma = dot(color, vec3(0.299, 0.587, 0.114));
        vec3 rainTint = mix(vec3(0.44, 0.58, 0.78), vec3(0.88, 0.82, 0.72), clamp(cityLuma * 1.4, 0.0, 1.0));
        rainTint = mix(rainTint, vec3(0.82, 0.90, 1.0), clamp(uSkyFlash * 0.85, 0.0, 1.0));
        float lightMod = 0.26 + 0.95 * smoothstep(0.05, 0.55, cityLuma) + uSkyFlash * 0.75;
        color += rainTint * (rainNear * 0.24 + rainFar * 0.13) * lightMod * (1.0 - dropStrength * 0.45);

        // 5. Subtle physical 3D droplet optical shading (crisp specular flares brightly with lightning flash!)
        vec3 n3 = normalize(vec3(totalNormal * 4.2, 1.0));
        vec3 specDir = normalize(vec3(-0.35, 0.65, 0.68));
        float spec = pow(max(dot(n3, specDir), 0.0), 22.0) * dropStrength;
        float meniscusShadow = clamp(-totalNormal.y * 2.4, 0.0, 0.24) * dropStrength;

        vec3 specColor = mix(vec3(0.8, 0.88, 1.0), vec3(0.92, 0.96, 1.0), uSkyFlash);
        color = color * (1.0 - meniscusShadow) + specColor * spec * (0.34 + uSkyFlash * 0.65);

        // 6. Very subtle night glass condensation cool mist + faint warm Edison lamp interior glass sheen
        float warmRefl = smoothstep(0.2, 0.95, glassUv.x) * smoothstep(0.9, 0.15, glassUv.y) * 0.045;
        color += vec3(0.95, 0.68, 0.34) * warmRefl;
        color = mix(color, vec3(0.11, 0.17, 0.27), 0.06 * (1.0 - clarity));

        gl_FragColor = vec4(color, 1.0);
      }
    `,
  });

  const windowMesh = new THREE.Mesh(geo, mat);
  windowMesh.renderOrder = -2;
  group.add(windowMesh);

  const eyeLocalVec = new THREE.Vector3();

  // Natural irregular storm lightning scheduler (occasional dramatic forked bolts + soft cloud sheet flashes)
  let nextStrikeSec = 4.2 + Math.random() * 2.8;
  let strikeStartSec = -99;
  let strikeDurationSec = 0.62;
  let strikeStrength = 0.85;
  let strikeHasBolt = true;
  let strikeHasTriplePulse = false;

  const evaluateStrikeEnvelope = (
    age: number,
    strength: number,
    hasBolt: boolean,
    hasTriple: boolean
  ): { sky: number; bolt: number } => {
    if (age < 0 || age > strikeDurationSec) return { sky: 0, bolt: 0 };

    // Pulse 1: razor-sharp initial discharge (0.00s -> 0.09s)
    const p1 =
      age < 0.018
        ? age / 0.018
        : Math.exp(-(age - 0.018) * 26.0);

    // Pulse 2: classic realistic secondary re-strike flicker (~0.105s)
    const dt2 = age - 0.105;
    const p2 =
      dt2 < 0
        ? 0
        : dt2 < 0.016
          ? (dt2 / 0.016) * 0.92
          : 0.92 * Math.exp(-(dt2 - 0.016) * 18.0);

    // Optional Pulse 3: softer trailing flicker (~0.23s) on dramatic strikes
    const dt3 = age - 0.23;
    const p3 =
      !hasTriple || dt3 < 0
        ? 0
        : dt3 < 0.02
          ? (dt3 / 0.02) * 0.45
          : 0.45 * Math.exp(-(dt3 - 0.02) * 11.0);

    // Atmospheric cloud afterglow decays more slowly than the sharp plasma channel
    const afterglow = Math.exp(-age * 4.4) * 0.34;

    const sky = Math.min(1.0, (Math.max(p1, p2, p3) * 0.88 + afterglow) * strength);
    const bolt = hasBolt ? Math.min(1.0, Math.max(p1, p2 * 0.95, p3 * 0.55) * strength) : 0;
    return { sky, bolt };
  };

  const update = (
    elapsedSec: number,
    cameraWorldPos: THREE.Vector3,
    roomGroupPos: THREE.Vector3
  ): RainFrameTelemetry => {
    uniforms.uTime.value = elapsedSec;
    eyeLocalVec.copy(cameraWorldPos).sub(roomGroupPos);
    uniforms.uEyeLocal.value.copy(eyeLocalVec);

    let strikeTriggered = false;
    if (elapsedSec >= nextStrikeSec) {
      strikeTriggered = true;
      strikeStartSec = elapsedSec;
      strikeStrength = 0.62 + Math.random() * 0.38;
      // ~68% visible forked bolt through windowpanes, ~32% distant cloud-sheet flash
      strikeHasBolt = Math.random() < 0.68;
      strikeHasTriplePulse = Math.random() < 0.45;
      strikeDurationSec = strikeHasTriplePulse ? 0.72 : 0.56;

      // Randomize bolt X across the visible left window sky sector
      uniforms.uLightningX.value = 0.18 + Math.random() * 0.64;
      uniforms.uLightningSeed.value = 1.0 + Math.random() * 97.0;

      // Occasional organic storm rhythm: next strike in 6.5s .. 13.5s
      nextStrikeSec = elapsedSec + 6.5 + Math.random() * 7.0;
    }

    const age = elapsedSec - strikeStartSec;
    const env = evaluateStrikeEnvelope(age, strikeStrength, strikeHasBolt, strikeHasTriplePulse);
    uniforms.uSkyFlash.value = env.sky;
    uniforms.uBoltFlash.value = env.bolt;

    return {
      flashIntensity: env.sky,
      strikeTriggered,
      strikeStrength,
    };
  };

  const dispose = () => {
    geo.dispose();
    mat.dispose();
  };

  return { group, update, dispose };
}
