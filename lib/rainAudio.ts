/**
 * Zero-asset Web Audio API synthesizer for chill rain on a studio windowpane.
 * Produces warm muffled outdoor rain, subtle indoor low-frequency hush, and
 * gentle stochastic droplet taps panned softly toward the left window.
 */
export interface ChillRainAudioController {
  start: () => Promise<boolean>;
  stop: () => void;
  isPlaying: () => boolean;
  triggerThunder: (strength?: number) => void;
  dispose: () => void;
}

export function createChillRainAudio(): ChillRainAudioController {
  let ctx: AudioContext | null = null;
  let masterGain: GainNode | null = null;
  let rainSource: AudioBufferSourceNode | null = null;
  let hushSource: AudioBufferSourceNode | null = null;
  let dropTimer: number | null = null;
  let thunderBuffer: AudioBuffer | null = null;
  const thunderTimers = new Set<number>();
  let playing = false;
  let disposed = false;

  const createNoiseBuffer = (
    audioCtx: AudioContext,
    seconds: number,
    mode: "pink" | "brown"
  ): AudioBuffer => {
    const length = Math.floor(audioCtx.sampleRate * seconds);
    const buffer = audioCtx.createBuffer(2, length, audioCtx.sampleRate);

    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);
      if (mode === "pink") {
        // Paul Kellet's refined pink noise approximation
        let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
        for (let i = 0; i < length; i++) {
          const white = Math.random() * 2 - 1;
          b0 = 0.99886 * b0 + white * 0.0555179;
          b1 = 0.99332 * b1 + white * 0.0750759;
          b2 = 0.96900 * b2 + white * 0.1538520;
          b3 = 0.86650 * b3 + white * 0.3104856;
          b4 = 0.55000 * b4 + white * 0.5329522;
          b5 = -0.7616 * b5 - white * 0.0168980;
          data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.045;
          b6 = white * 0.115926;
        }
      } else {
        // Soft warm brown noise for cozy window-muffled room hush
        let last = 0;
        for (let i = 0; i < length; i++) {
          const white = Math.random() * 2 - 1;
          last = (last + 0.02 * white) / 1.02;
          data[i] = last * 1.45;
        }
      }

      // Smooth 200ms crossfade at loop boundaries so looping is 100% seamless
      const fadeSamples = Math.min(Math.floor(audioCtx.sampleRate * 0.2), length >> 2);
      for (let i = 0; i < fadeSamples; i++) {
        const t = i / fadeSamples;
        const tailIdx = length - fadeSamples + i;
        data[i] = data[i] * t + data[tailIdx] * (1 - t);
      }
    }

    return buffer;
  };

  const scheduleSoftWindowDrop = () => {
    if (!playing || disposed || !ctx || !masterGain) return;
    const delayMs = 220 + Math.random() * 680;
    dropTimer = window.setTimeout(() => {
      if (!playing || disposed || !ctx || !masterGain) return;

      const now = ctx.currentTime;
      // Soft watery droplet tap on glass pane (very delicate, non-fatiguing)
      const osc = ctx.createOscillator();
      const dropGain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      const baseFreq = 720 + Math.random() * 1150;
      osc.type = "sine";
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.42, now + 0.028);

      filter.type = "bandpass";
      filter.frequency.value = 1400 + Math.random() * 900;
      filter.Q.value = 1.6;

      const peak = 0.012 + Math.random() * 0.018;
      dropGain.gain.setValueAtTime(0.0001, now);
      dropGain.gain.linearRampToValueAtTime(peak, now + 0.004);
      dropGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.032);

      osc.connect(filter);
      filter.connect(dropGain);

      if (typeof ctx.createStereoPanner === "function") {
        const panner = ctx.createStereoPanner();
        panner.pan.value = -0.58 + Math.random() * 0.35; // gently panned left toward the window
        dropGain.connect(panner);
        panner.connect(masterGain);
      } else {
        dropGain.connect(masterGain);
      }

      osc.start(now);
      osc.stop(now + 0.036);

      scheduleSoftWindowDrop();
    }, delayMs);
  };

  const start = async (): Promise<boolean> => {
    if (disposed) return false;
    if (playing) return true;

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return false;

    if (!ctx) {
      ctx = new AudioCtx();
      masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);
      masterGain.connect(ctx.destination);

      // Layer 1: Gentle muffled steady rainfall
      const rainBuf = createNoiseBuffer(ctx, 6, "pink");
      rainSource = ctx.createBufferSource();
      rainSource.buffer = rainBuf;
      rainSource.loop = true;

      const rainBand = ctx.createBiquadFilter();
      rainBand.type = "bandpass";
      rainBand.frequency.value = 1050;
      rainBand.Q.value = 0.42;

      const rainLowpass = ctx.createBiquadFilter();
      rainLowpass.type = "lowpass";
      rainLowpass.frequency.value = 2500;

      const rainGain = ctx.createGain();
      rainGain.gain.value = 0.55;

      rainSource.connect(rainBand);
      rainBand.connect(rainLowpass);
      rainLowpass.connect(rainGain);
      rainGain.connect(masterGain);
      rainSource.start();

      // Layer 2: Warm low-frequency indoor rain hush
      const hushBuf = createNoiseBuffer(ctx, 6, "brown");
      hushSource = ctx.createBufferSource();
      hushSource.buffer = hushBuf;
      hushSource.loop = true;

      const hushLowpass = ctx.createBiquadFilter();
      hushLowpass.type = "lowpass";
      hushLowpass.frequency.value = 240;

      const hushGain = ctx.createGain();
      hushGain.gain.value = 0.22;

      hushSource.connect(hushLowpass);
      hushLowpass.connect(hushGain);
      hushGain.connect(masterGain);
      hushSource.start();

      // Pre-build a 5s stereo brown-noise buffer reused for deep rolling thunder claps
      thunderBuffer = createNoiseBuffer(ctx, 5, "brown");
    }

    if (ctx.state === "suspended") {
      await ctx.resume();
    }

    playing = true;
    if (masterGain) {
      const now = ctx.currentTime;
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setValueAtTime(Math.max(masterGain.gain.value, 0.0001), now);
      masterGain.gain.linearRampToValueAtTime(0.28, now + 0.65);
    }
    scheduleSoftWindowDrop();
    return true;
  };

  const triggerThunder = (strength = 0.8) => {
    if (!playing || disposed || !ctx || !masterGain || !thunderBuffer) return;
    const clamped = Math.min(Math.max(strength, 0.45), 1.0);

    // Real speed-of-sound delay (~0.35s for strong nearby bolts, ~0.85s for distant sheet flashes)
    const delayMs = Math.round((1.05 - clamped * 0.65) * 850 + Math.random() * 240);
    const tid = window.setTimeout(() => {
      thunderTimers.delete(tid);
      if (!playing || disposed || !ctx || !masterGain || !thunderBuffer) return;

      const now = ctx.currentTime;
      const duration = 3.2 + clamped * 1.4;

      // Layer 1: Deep rolling low-frequency thunder rumble with 2 organic distance echo swells
      const rumbleSrc = ctx.createBufferSource();
      rumbleSrc.buffer = thunderBuffer;
      rumbleSrc.playbackRate.value = 0.62 + Math.random() * 0.22;

      const lowpass = ctx.createBiquadFilter();
      lowpass.type = "lowpass";
      lowpass.frequency.setValueAtTime(165 + clamped * 95, now);
      lowpass.frequency.exponentialRampToValueAtTime(52, now + duration);
      lowpass.Q.value = 1.2;

      const rumbleGain = ctx.createGain();
      const peak = 0.58 * clamped;
      rumbleGain.gain.setValueAtTime(0.0001, now);
      rumbleGain.gain.linearRampToValueAtTime(peak, now + 0.14);
      rumbleGain.gain.exponentialRampToValueAtTime(peak * 0.42, now + 0.72);
      // Secondary distant mountain/skyline echo swell
      rumbleGain.gain.linearRampToValueAtTime(peak * 0.62, now + 1.18);
      rumbleGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      rumbleSrc.connect(lowpass);
      lowpass.connect(rumbleGain);

      if (typeof ctx.createStereoPanner === "function") {
        const panner = ctx.createStereoPanner();
        panner.pan.value = -0.48 + Math.random() * 0.24; // panned left toward the rainy window
        rumbleGain.connect(panner);
        panner.connect(masterGain);
      } else {
        rumbleGain.connect(masterGain);
      }

      rumbleSrc.start(now);
      rumbleSrc.stop(now + duration + 0.08);

      // Layer 2: Crisp muffled mid-bass crack on stronger lightning strikes
      if (clamped > 0.72) {
        const crackSrc = ctx.createBufferSource();
        crackSrc.buffer = thunderBuffer;
        crackSrc.playbackRate.value = 1.35 + Math.random() * 0.35;

        const crackBand = ctx.createBiquadFilter();
        crackBand.type = "bandpass";
        crackBand.frequency.setValueAtTime(340, now);
        crackBand.frequency.exponentialRampToValueAtTime(110, now + 0.45);
        crackBand.Q.value = 0.85;

        const crackGain = ctx.createGain();
        crackGain.gain.setValueAtTime(0.0001, now);
        crackGain.gain.linearRampToValueAtTime(0.42 * clamped, now + 0.035);
        crackGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);

        crackSrc.connect(crackBand);
        crackBand.connect(crackGain);
        crackGain.connect(masterGain);
        crackSrc.start(now);
        crackSrc.stop(now + 0.6);
      }
    }, delayMs);

    thunderTimers.add(tid);
  };

  const stop = () => {
    playing = false;
    if (dropTimer !== null) {
      window.clearTimeout(dropTimer);
      dropTimer = null;
    }
    thunderTimers.forEach((tid) => window.clearTimeout(tid));
    thunderTimers.clear();
    if (ctx && masterGain) {
      const now = ctx.currentTime;
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setValueAtTime(masterGain.gain.value, now);
      masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.45);
    }
  };

  const dispose = () => {
    disposed = true;
    stop();
    try {
      rainSource?.stop();
      hushSource?.stop();
    } catch {
      // Already stopped
    }
    if (ctx) {
      ctx.close().catch(() => {});
      ctx = null;
    }
    masterGain = null;
    rainSource = null;
    hushSource = null;
  };

  return {
    start,
    stop,
    isPlaying: () => playing,
    triggerThunder,
    dispose,
  };
}

let sharedSwitchCtx: AudioContext | null = null;

/**
 * Zero-asset Web Audio API mechanical brass lamp switch click sound.
 * Plays two crisp metallic transients ~20ms apart simulating a real pull-chain / toggle click.
 */
export function playLampSwitchSound(turningOn: boolean): void {
  if (typeof window === "undefined") return;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return;

  try {
    if (!sharedSwitchCtx || sharedSwitchCtx.state === "closed") {
      sharedSwitchCtx = new AudioCtx();
    }
    const ctx = sharedSwitchCtx;
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }

    const triggerClick = (offsetSec: number, freq: number, gainPeak: number) => {
      const now = ctx.currentTime + offsetSec;
      const len = Math.floor(ctx.sampleRate * 0.018);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.24));
      }

      const src = ctx.createBufferSource();
      src.buffer = buf;

      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = freq;
      filter.Q.value = 3.2;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(gainPeak, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.02);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start(now);
    };

    if (turningOn) {
      triggerClick(0, 1950, 0.22);
      triggerClick(0.022, 3100, 0.28);
    } else {
      triggerClick(0, 2600, 0.20);
      triggerClick(0.02, 1550, 0.24);
    }
  } catch {
    // Ignore restricted autoplay contexts
  }
}
