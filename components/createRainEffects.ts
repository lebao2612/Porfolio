import * as THREE from "three";

export interface RainSystemResult {
  group: THREE.Group;
  update: (elapsedSec: number, cameraWorldPos: THREE.Vector3, roomGroupPos: THREE.Vector3) => void;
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
 * - Dual-depth outdoor falling rain streaks (near & far planes in 3D space) with soft tapered
 *   motion-blur tails that naturally catch local city-light luminance.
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
        // Finer 3-layer grid = smaller, more frequent realistic droplets gliding down every pane
        vec2 glassUv = vUv;
        vec3 layerA = slidingDropsLayer(glassUv, uTime, vec2(34.0, 9.6));
        vec3 layerB = slidingDropsLayer(glassUv + vec2(0.41, 0.27), uTime * 0.84 + 3.1, vec2(52.0, 15.0));
        vec3 layerC = slidingDropsLayer(glassUv + vec2(0.73, 0.61), uTime * 1.12 + 7.4, vec2(68.0, 20.5));
        vec2 microN = staticMicroDrops(glassUv, uTime, vec2(115.0, 76.0));

        vec2 totalNormal = layerA.xy + layerB.xy * 0.78 + layerC.xy * 0.58 + microN * 0.48;
        float trailClear = clamp(max(max(layerA.z, layerB.z * 0.85), layerC.z * 0.72), 0.0, 1.0);
        float dropStrength = clamp(length(totalNormal) * 5.2, 0.0, 1.0);

        // 3. Refract distant city lights through each curved droplet (real convex lens distortion!)
        vec2 refractedCityUv = cityUv - totalNormal * 0.042;
        vec3 citySharp = texture2D(uCityMap, refractedCityUv).rgb;
        // Subtle humid-glass condensation softness on unwiped glass (keeps city buildings readable & real)
        vec3 cityMisted = sampleCitySoft(cityUv, 0.0032);

        // Clear sharp city shines through droplets AND freshly wiped wet trails
        float clarity = clamp(trailClear * 0.92 + dropStrength, 0.0, 1.0);
        vec3 color = mix(cityMisted, citySharp, clarity);

        // 4. Add 2 real depth layers of soft-tapered outdoor falling rain streaks (glinting subtly off city lights!)
        float rainNear = outdoorRainPlane(nearRainUv, uTime, 98.0, 6.5, 2.35, 0.085);
        float rainFar  = outdoorRainPlane(farRainUv,  uTime, 152.0, 9.8, 1.55, 0.075);

        float cityLuma = dot(color, vec3(0.299, 0.587, 0.114));
        // Real night rain catches ambient city glow & bright windows instead of glowing uniformly white
        vec3 rainTint = mix(vec3(0.44, 0.58, 0.78), vec3(0.88, 0.82, 0.72), clamp(cityLuma * 1.4, 0.0, 1.0));
        float lightMod = 0.26 + 0.95 * smoothstep(0.05, 0.55, cityLuma);
        color += rainTint * (rainNear * 0.24 + rainFar * 0.13) * lightMod * (1.0 - dropStrength * 0.45);

        // 5. Subtle physical 3D droplet optical shading (crisp pinpoint specular + bottom meniscus shadow)
        vec3 n3 = normalize(vec3(totalNormal * 4.2, 1.0));
        vec3 specDir = normalize(vec3(-0.35, 0.65, 0.68));
        float spec = pow(max(dot(n3, specDir), 0.0), 22.0) * dropStrength;
        float meniscusShadow = clamp(-totalNormal.y * 2.4, 0.0, 0.24) * dropStrength;

        color = color * (1.0 - meniscusShadow) + vec3(0.8, 0.88, 1.0) * spec * 0.34;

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

  const update = (
    elapsedSec: number,
    cameraWorldPos: THREE.Vector3,
    roomGroupPos: THREE.Vector3
  ) => {
    uniforms.uTime.value = elapsedSec;
    eyeLocalVec.copy(cameraWorldPos).sub(roomGroupPos);
    uniforms.uEyeLocal.value.copy(eyeLocalVec);
  };

  const dispose = () => {
    geo.dispose();
    mat.dispose();
  };

  return { group, update, dispose };
}
