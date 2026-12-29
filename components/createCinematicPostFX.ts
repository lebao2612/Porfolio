import * as THREE from "three";

export interface CinematicPostFXController {
  /** Renders scene through linear HDR Depth-of-Field + Separable Gaussian Bloom + Filmic ACES + FXAA + Vignette */
  render: (scene: THREE.Scene, camera: THREE.PerspectiveCamera, elapsedSec: number) => void;
  resize: (width: number, height: number, pixelRatio: number) => void;
  setFocusDistance: (dist: number) => void;
  dispose: () => void;
}

/**
 * Cinema Optical Post-Processing pipeline for Midnight Atelier:
 * 1. Linear HDR Scene RenderTarget + hardware DepthTexture.
 * 2. Smooth 2-Pass Half-Resolution Separable Gaussian Bloom (zero speckled dots — pure silky warm halation
 *    around the Edison desk bulb, hanging pendant bulb, warm lantern & golden specular highlights!).
 * 3. Silky Depth-of-Field Optical Bokeh (Golden-angle disk with Interleaved Gradient Noise + foreground
 *    depth gating so foreground desk, Trophy, Book, Compass, Portrait Frame & POV hands stay razor-sharp
 *    while distant walls, bookcases & rainy windows melt into creamy f/1.8 real-life cinema bokeh).
 * 4. Sub-pixel luma FXAA on sharp foreground silhouettes + ACES Filmic tone mapping + 35mm vignette
 *    + delicate post-gamma film grain (zero dark-shadow noise!).
 */
export function createCinematicPostFX(params: {
  renderer: THREE.WebGLRenderer;
  width: number;
  height: number;
  pixelRatio: number;
  isSoftwareWebGL: boolean;
}): CinematicPostFXController {
  const { renderer, width, height, pixelRatio, isSoftwareWebGL } = params;

  const gl = renderer.getContext();
  const isWebGL2 =
    typeof WebGL2RenderingContext !== "undefined" && gl instanceof WebGL2RenderingContext;
  const rtType = isWebGL2 ? THREE.HalfFloatType : THREE.UnsignedByteType;

  const rtWidth = Math.max(2, Math.floor(width * pixelRatio));
  const rtHeight = Math.max(2, Math.floor(height * pixelRatio));
  const bloomW = Math.max(2, Math.floor(rtWidth * 0.5));
  const bloomH = Math.max(2, Math.floor(rtHeight * 0.5));

  const depthTexture = new THREE.DepthTexture(rtWidth, rtHeight);
  depthTexture.type = THREE.UnsignedIntType;
  depthTexture.format = THREE.DepthFormat;
  depthTexture.minFilter = THREE.NearestFilter;
  depthTexture.magFilter = THREE.NearestFilter;

  const sceneTarget = new THREE.WebGLRenderTarget(rtWidth, rtHeight, {
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    format: THREE.RGBAFormat,
    type: rtType,
    depthBuffer: true,
    depthTexture,
    samples: 0,
  });

  // Half-res ping-pong targets for silky noise-free separable Gaussian bloom
  const bloomTargetA = new THREE.WebGLRenderTarget(bloomW, bloomH, {
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    format: THREE.RGBAFormat,
    type: rtType,
    depthBuffer: false,
  });
  const bloomTargetB = new THREE.WebGLRenderTarget(bloomW, bloomH, {
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    format: THREE.RGBAFormat,
    type: rtType,
    depthBuffer: false,
  });

  const postCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const quadGeo = new THREE.PlaneGeometry(2, 2);

  const sharedVert = `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = vec4(position.xy, 0.0, 1.0);
    }
  `;

  // --- PASS A: Soft HDR Bright-Pass Threshold + Horizontal 9-tap Gaussian Blur ---
  const bloomHMat = new THREE.ShaderMaterial({
    depthTest: false,
    depthWrite: false,
    uniforms: {
      tInput: { value: sceneTarget.texture },
      uTexel: { value: new THREE.Vector2(1 / bloomW, 1 / bloomH) },
    },
    vertexShader: sharedVert,
    fragmentShader: `
      precision highp float;
      uniform sampler2D tInput;
      uniform vec2 uTexel;
      varying vec2 vUv;

      vec3 extractBright(vec2 uv) {
        vec3 c = texture2D(tInput, clamp(uv, 0.001, 0.999)).rgb;
        float luma = dot(c, vec3(0.299, 0.587, 0.114));
        // Soft knee threshold extracts only true filament cores & metallic gold glints without glowing orange fog
        float knee = smoothstep(0.78, 1.58, luma);
        return min(c, vec3(2.8)) * knee;
      }

      void main() {
        vec3 acc = extractBright(vUv) * 0.227027;
        acc += (extractBright(vUv + vec2(uTexel.x * 1.4, 0.0)) + extractBright(vUv - vec2(uTexel.x * 1.4, 0.0))) * 0.194595;
        acc += (extractBright(vUv + vec2(uTexel.x * 3.2, 0.0)) + extractBright(vUv - vec2(uTexel.x * 3.2, 0.0))) * 0.121622;
        acc += (extractBright(vUv + vec2(uTexel.x * 5.2, 0.0)) + extractBright(vUv - vec2(uTexel.x * 5.2, 0.0))) * 0.054054;
        acc += (extractBright(vUv + vec2(uTexel.x * 7.4, 0.0)) + extractBright(vUv - vec2(uTexel.x * 7.4, 0.0))) * 0.016216;
        gl_FragColor = vec4(acc, 1.0);
      }
    `,
  });
  const bloomHScene = new THREE.Scene();
  bloomHScene.add(new THREE.Mesh(quadGeo, bloomHMat));

  // --- PASS B: Vertical 9-tap Gaussian Blur ---
  const bloomVMat = new THREE.ShaderMaterial({
    depthTest: false,
    depthWrite: false,
    uniforms: {
      tInput: { value: bloomTargetA.texture },
      uTexel: { value: new THREE.Vector2(1 / bloomW, 1 / bloomH) },
    },
    vertexShader: sharedVert,
    fragmentShader: `
      precision highp float;
      uniform sampler2D tInput;
      uniform vec2 uTexel;
      varying vec2 vUv;

      void main() {
        vec3 acc = texture2D(tInput, vUv).rgb * 0.227027;
        acc += (texture2D(tInput, clamp(vUv + vec2(0.0, uTexel.y * 1.4), 0.001, 0.999)).rgb
              + texture2D(tInput, clamp(vUv - vec2(0.0, uTexel.y * 1.4), 0.001, 0.999)).rgb) * 0.194595;
        acc += (texture2D(tInput, clamp(vUv + vec2(0.0, uTexel.y * 3.2), 0.001, 0.999)).rgb
              + texture2D(tInput, clamp(vUv - vec2(0.0, uTexel.y * 3.2), 0.001, 0.999)).rgb) * 0.121622;
        acc += (texture2D(tInput, clamp(vUv + vec2(0.0, uTexel.y * 5.2), 0.001, 0.999)).rgb
              + texture2D(tInput, clamp(vUv - vec2(0.0, uTexel.y * 5.2), 0.001, 0.999)).rgb) * 0.054054;
        acc += (texture2D(tInput, clamp(vUv + vec2(0.0, uTexel.y * 7.4), 0.001, 0.999)).rgb
              + texture2D(tInput, clamp(vUv - vec2(0.0, uTexel.y * 7.4), 0.001, 0.999)).rgb) * 0.016216;
        gl_FragColor = vec4(acc, 1.0);
      }
    `,
  });
  const bloomVScene = new THREE.Scene();
  bloomVScene.add(new THREE.Mesh(quadGeo, bloomVMat));

  // --- PASS C: Crisp f/5.6 Optical Depth Softness + Full-Frame FXAA + Bloom Composite + ACES Filmic ---
  const tapCount = isSoftwareWebGL ? 8 : 16;

  const finalUniforms = {
    tColor: { value: sceneTarget.texture },
    tDepth: { value: depthTexture },
    tBloom: { value: bloomTargetB.texture },
    uResolution: { value: new THREE.Vector2(rtWidth, rtHeight) },
    uCameraNear: { value: 0.1 },
    uCameraFar: { value: 80.0 },
    uFocusDist: { value: 6.15 },
    uFocusRange: { value: 2.45 },
    uMaxBlurPx: { value: isSoftwareWebGL ? 0.75 : 1.55 },
    uExposure: { value: 0.90 },
    uTime: { value: 0 },
  };

  const finalMat = new THREE.ShaderMaterial({
    uniforms: finalUniforms,
    depthTest: false,
    depthWrite: false,
    vertexShader: sharedVert,
    fragmentShader: `
      precision highp float;

      uniform sampler2D tColor;
      uniform sampler2D tDepth;
      uniform sampler2D tBloom;
      uniform vec2 uResolution;
      uniform float uCameraNear;
      uniform float uCameraFar;
      uniform float uFocusDist;
      uniform float uFocusRange;
      uniform float uMaxBlurPx;
      uniform float uExposure;
      uniform float uTime;

      varying vec2 vUv;

      float linearizeDepth(float depthSample) {
        float zNdc = depthSample * 2.0 - 1.0;
        return (2.0 * uCameraNear * uCameraFar) /
               max(uCameraFar + uCameraNear - zNdc * (uCameraFar - uCameraNear), 0.0001);
      }

      // Natural f/5.6 architectural depth softness (0 = razor-sharp desk/hands, subtle crisp softness on far room)
      float computeCoC(float linearZ) {
        float farStart = uFocusDist + uFocusRange;
        float farFull = farStart + 4.8;
        return smoothstep(farStart, farFull, linearZ);
      }

      // Interleaved Gradient Noise (Jimenez) — spatially smooth blue-noise-like phase dithering, zero salt-and-pepper!
      float interleavedGradientNoise(vec2 p) {
        vec3 magic = vec3(0.06711056, 0.00583715, 52.9829189);
        return fract(magic.z * fract(dot(p, magic.xy)));
      }

      vec3 acesFilmic(vec3 x) {
        const float a = 2.51;
        const float b = 0.03;
        const float c = 2.43;
        const float d = 0.59;
        const float e = 0.14;
        return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
      }

      // Lightweight luma-guided FXAA for razor-clean foreground silhouettes (frame edges, trophy, compass)
      vec3 sampleForegroundFXAA(vec2 uv, vec2 texel) {
        vec3 rgbM  = texture2D(tColor, uv).rgb;
        vec3 rgbNW = texture2D(tColor, uv + vec2(-1.0, -1.0) * texel).rgb;
        vec3 rgbNE = texture2D(tColor, uv + vec2( 1.0, -1.0) * texel).rgb;
        vec3 rgbSW = texture2D(tColor, uv + vec2(-1.0,  1.0) * texel).rgb;
        vec3 rgbSE = texture2D(tColor, uv + vec2( 1.0,  1.0) * texel).rgb;

        vec3 lumaW = vec3(0.299, 0.587, 0.114);
        float lumaM  = dot(rgbM,  lumaW);
        float lumaNW = dot(rgbNW, lumaW);
        float lumaNE = dot(rgbNE, lumaW);
        float lumaSW = dot(rgbSW, lumaW);
        float lumaSE = dot(rgbSE, lumaW);

        float lumaMin = min(lumaM, min(min(lumaNW, lumaNE), min(lumaSW, lumaSE)));
        float lumaMax = max(lumaM, max(max(lumaNW, lumaNE), max(lumaSW, lumaSE)));
        if (lumaMax - lumaMin < max(0.045, lumaMax * 0.12)) {
          return rgbM;
        }

        vec2 dir;
        dir.x = -((lumaNW + lumaNE) - (lumaSW + lumaSE));
        dir.y =  ((lumaNW + lumaSW) - (lumaNE + lumaSE));
        float dirReduce = max((lumaNW + lumaNE + lumaSW + lumaSE) * 0.03125, 0.0078125);
        float rcpDirMin = 1.0 / (min(abs(dir.x), abs(dir.y)) + dirReduce);
        dir = clamp(dir * rcpDirMin, vec2(-4.0), vec2(4.0)) * texel;

        vec3 rgbA = 0.5 * (
          texture2D(tColor, uv + dir * (1.0 / 3.0 - 0.5)).rgb +
          texture2D(tColor, uv + dir * (2.0 / 3.0 - 0.5)).rgb
        );
        vec3 rgbB = rgbA * 0.5 + 0.25 * (
          texture2D(tColor, uv + dir * -0.5).rgb +
          texture2D(tColor, uv + dir *  0.5).rgb
        );
        float lumaB = dot(rgbB, lumaW);
        return (lumaB < lumaMin || lumaB > lumaMax) ? rgbA : rgbB;
      }

      void main() {
        vec2 texel = 1.0 / uResolution;
        float centerZ = linearizeDepth(texture2D(tDepth, vUv).r);
        float centerCoC = computeCoC(centerZ);

        // Full-frame luma FXAA keeps both sharp foreground & crisp architectural background edges alias-free!
        vec3 baseColor = sampleForegroundFXAA(vUv, texel);
        vec3 color = baseColor;
        if (centerCoC >= 0.08 && uMaxBlurPx > 0.2) {
          vec3 bokehAcc = baseColor;
          float weightAcc = 1.0;

          float radiusPx = centerCoC * uMaxBlurPx;
          const float GOLDEN_ANGLE = 2.39996323;
          const int TAPS = ${tapCount};
          float phase = interleavedGradientNoise(gl_FragCoord.xy) * 6.2831853;

          for (int i = 1; i <= TAPS; i++) {
            float rNorm = sqrt(float(i) / float(TAPS));
            float theta = float(i) * GOLDEN_ANGLE + phase;
            vec2 offset = vec2(cos(theta), sin(theta)) * (rNorm * radiusPx) * texel;
            vec2 sampleUv = clamp(vUv + offset, 0.001, 0.999);

            float sZ = linearizeDepth(texture2D(tDepth, sampleUv).r);
            float sCoC = computeCoC(sZ);

            // Strict foreground protection prevents sharp desk items from bleeding into background depth
            float bgGate = smoothstep(0.08, 0.30, sCoC);
            if (bgGate > 0.001) {
              vec3 sCol = texture2D(tColor, sampleUv).rgb;
              float luma = dot(sCol, vec3(0.299, 0.587, 0.114));
              float highlightW = 1.0 + smoothstep(0.75, 2.2, luma) * 0.40;
              float w = bgGate * highlightW;
              bokehAcc += sCol * w;
              weightAcc += w;
            }
          }
          color = bokehAcc / max(weightAcc, 1.0);
        }

        // 2. Composite restrained silky separable Gaussian bloom (clean filaments, zero HUD glare!)
        vec3 bloom = texture2D(tBloom, vUv).rgb;
        color += bloom * 0.28;

        // 3. Cool Moonlit Nocturnal Atmospheric Depth Haze (links the misty intro into the deep study recesses)
        float depthHaze = smoothstep(8.6, 18.5, centerZ) * 0.14;
        color = mix(color, vec3(0.020, 0.027, 0.044), depthHaze);

        // 4. ACES Filmic Tone Mapping + Moonlit Antique Dark-Academia 35mm Film Grading
        color *= uExposure;
        color = acesFilmic(color);

        // Gentle 16% vintage film desaturation removes oversaturated orange/red cast immediately
        float lum = dot(color, vec3(0.299, 0.587, 0.114));
        color = mix(vec3(lum), color, 0.84);

        // Split-tone: cool midnight-slate shadows vs pale antique champagne highlights
        vec3 shadowTint = vec3(0.88, 0.93, 1.06);
        vec3 highlightTint = vec3(1.01, 0.98, 0.92);
        color *= mix(shadowTint, highlightTint, smoothstep(0.12, 0.72, lum));

        // 5. Dramatic Chiaroscuro 35mm Lens Vignette (pulls eyes onto desk artifacts while darkening room edges)
        vec2 centered = (vUv - 0.5) * vec2(1.12, 1.06);
        float vig = 1.0 - smoothstep(0.32, 0.96, dot(centered, centered));
        color *= mix(0.56, 1.0, vig);

        // 6. Linear -> sRGB encoding FIRST, then ultra-fine post-gamma film grain (zero dark-shadow speckling!)
        color = pow(max(color, vec3(0.0)), vec3(1.0 / 2.2));
        float grain = (interleavedGradientNoise(gl_FragCoord.xy + fract(uTime * 11.7) * 64.0) - 0.5) * 0.010;
        color = clamp(color + grain, 0.0, 1.0);

        gl_FragColor = vec4(color, 1.0);
      }
    `,
  });

  const finalScene = new THREE.Scene();
  finalScene.add(new THREE.Mesh(quadGeo, finalMat));

  const render = (scene: THREE.Scene, camera: THREE.PerspectiveCamera, elapsedSec: number) => {
    finalUniforms.uCameraNear.value = camera.near;
    finalUniforms.uCameraFar.value = camera.far;
    finalUniforms.uTime.value = elapsedSec;

    const prevToneMapping = renderer.toneMapping;
    renderer.toneMapping = THREE.NoToneMapping;

    // 1. Render 3D scene in linear HDR + hardware DepthTexture
    renderer.setRenderTarget(sceneTarget);
    renderer.clear();
    renderer.render(scene, camera);

    // 2. Half-res separable Gaussian bloom (H -> V)
    renderer.setRenderTarget(bloomTargetA);
    renderer.render(bloomHScene, postCamera);
    renderer.setRenderTarget(bloomTargetB);
    renderer.render(bloomVScene, postCamera);

    // 3. Final cinema Depth-of-Field + FXAA + Bloom + ACES composite to screen
    renderer.setRenderTarget(null);
    renderer.render(finalScene, postCamera);

    renderer.toneMapping = prevToneMapping;
  };

  const resize = (w: number, h: number, pr: number) => {
    const rw = Math.max(2, Math.floor(w * pr));
    const rh = Math.max(2, Math.floor(h * pr));
    const bw = Math.max(2, Math.floor(rw * 0.5));
    const bh = Math.max(2, Math.floor(rh * 0.5));
    sceneTarget.setSize(rw, rh);
    bloomTargetA.setSize(bw, bh);
    bloomTargetB.setSize(bw, bh);
    finalUniforms.uResolution.value.set(rw, rh);
    bloomHMat.uniforms.uTexel.value.set(1 / bw, 1 / bh);
    bloomVMat.uniforms.uTexel.value.set(1 / bw, 1 / bh);
  };

  const setFocusDistance = (dist: number) => {
    finalUniforms.uFocusDist.value = dist;
  };

  const dispose = () => {
    sceneTarget.dispose();
    bloomTargetA.dispose();
    bloomTargetB.dispose();
    depthTexture.dispose();
    quadGeo.dispose();
    bloomHMat.dispose();
    bloomVMat.dispose();
    finalMat.dispose();
  };

  return { render, resize, setFocusDistance, dispose };
}
