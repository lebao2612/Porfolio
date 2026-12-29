/**
 * Zero-asset Web Audio API Midnight Lo-fi Rhodes/Piano Ambient Synthesizer.
 * Generates warm, mellow late-night jazz7th/9th chord progressions through a gentle
 * low-pass tape filter with soft chorus detuning and delicate vinyl warmth — 0 KB audio assets.
 */
export interface LofiAudioController {
  start: () => Promise<boolean>;
  stop: () => void;
  isPlaying: () => boolean;
  dispose: () => void;
}

// Cozy Midnight Atelier lo-fi progression (Hz): Dm9 -> G13 -> Cmaj9 -> A7b13
const CHORD_PROGRESSION: number[][] = [
  [146.83, 220.0, 261.63, 329.63, 349.23], // Dm9
  [196.0, 246.94, 329.63, 349.23, 440.0],  // G13
  [130.81, 196.0, 246.94, 293.66, 329.63], // Cmaj9
  [110.0, 196.0, 277.18, 311.13, 392.0],   // A7alt
];

const MELODY_NOTES = [523.25, 587.33, 659.25, 783.99, 880.0, 440.0];

export function createLofiAudio(): LofiAudioController {
  let ctx: AudioContext | null = null;
  let masterGain: GainNode | null = null;
  let tapeFilter: BiquadFilterNode | null = null;
  let chordTimer: number | null = null;
  let chordStep = 0;
  let playing = false;
  let disposed = false;

  const playWarmTone = (
    audioCtx: AudioContext,
    dest: AudioNode,
    freq: number,
    startTime: number,
    duration: number,
    velocity: number
  ) => {
    // Rhodes-style warm body (sine + subtle detuned triangle harmonic)
    const osc1 = audioCtx.createOscillator();
    const osc2 = audioCtx.createOscillator();
    const noteGain = audioCtx.createGain();

    osc1.type = "sine";
    osc1.frequency.setValueAtTime(freq, startTime);

    osc2.type = "triangle";
    osc2.frequency.setValueAtTime(freq * 2.0, startTime);
    osc2.detune.setValueAtTime((Math.random() - 0.5) * 9, startTime);

    const harmGain = audioCtx.createGain();
    harmGain.gain.setValueAtTime(0.16, startTime);
    harmGain.gain.exponentialRampToValueAtTime(0.015, startTime + duration * 0.45);

    // Soft electric-piano attack & mellow sustain decay
    noteGain.gain.setValueAtTime(0.0001, startTime);
    noteGain.gain.linearRampToValueAtTime(velocity, startTime + 0.045);
    noteGain.gain.exponentialRampToValueAtTime(velocity * 0.38, startTime + duration * 0.45);
    noteGain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc1.connect(noteGain);
    osc2.connect(harmGain);
    harmGain.connect(noteGain);
    noteGain.connect(dest);

    osc1.start(startTime);
    osc2.start(startTime);
    osc1.stop(startTime + duration + 0.05);
    osc2.stop(startTime + duration + 0.05);
  };

  const scheduleNextBar = () => {
    if (!playing || disposed || !ctx || !tapeFilter) return;

    const now = ctx.currentTime + 0.04;
    const chord = CHORD_PROGRESSION[chordStep % CHORD_PROGRESSION.length];
    chordStep += 1;

    // Gentle arpeggiated human strum (~45ms between fingers)
    chord.forEach((freq, idx) => {
      const onset = now + idx * 0.048 + Math.random() * 0.015;
      playWarmTone(ctx!, tapeFilter!, freq, onset, 3.3, idx === 0 ? 0.095 : 0.055);
    });

    // Occasional sparse dreamy upper bell note on off-beat
    if (Math.random() < 0.72) {
      const melodyFreq = MELODY_NOTES[Math.floor(Math.random() * MELODY_NOTES.length)];
      playWarmTone(ctx, tapeFilter, melodyFreq, now + 1.45 + Math.random() * 0.35, 1.9, 0.036);
    }

    // Slow relaxed ~68 BPM bar (~3.5s per chord)
    chordTimer = window.setTimeout(scheduleNextBar, 3450);
  };

  const start = async (): Promise<boolean> => {
    if (disposed) return false;
    if (playing) return true;

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return false;

    try {
      if (!ctx) {
        ctx = new AudioCtx();
        masterGain = ctx.createGain();
        masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);

        tapeFilter = ctx.createBiquadFilter();
        tapeFilter.type = "lowpass";
        tapeFilter.frequency.value = 1480; // warm cozy lo-fi tape rolloff
        tapeFilter.Q.value = 0.7;

        tapeFilter.connect(masterGain);
        masterGain.connect(ctx.destination);
      }

      if (ctx.state === "suspended") {
        await ctx.resume();
      }

      playing = true;
      const now = ctx.currentTime;
      masterGain!.gain.cancelScheduledValues(now);
      masterGain!.gain.setValueAtTime(Math.max(masterGain!.gain.value, 0.0001), now);
      masterGain!.gain.linearRampToValueAtTime(0.42, now + 0.65);

      scheduleNextBar();
      return true;
    } catch {
      return false;
    }
  };

  const stop = () => {
    playing = false;
    if (chordTimer !== null) {
      window.clearTimeout(chordTimer);
      chordTimer = null;
    }
    if (ctx && masterGain) {
      const now = ctx.currentTime;
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setValueAtTime(masterGain.gain.value, now);
      masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.5);
    }
  };

  const dispose = () => {
    disposed = true;
    stop();
    if (ctx) {
      ctx.close().catch(() => {});
      ctx = null;
    }
    masterGain = null;
    tapeFilter = null;
  };

  return {
    start,
    stop,
    isPlaying: () => playing,
    dispose,
  };
}
