// Web Audio API club sound synthesizer for authentic Madrid underground preview
let audioCtx: AudioContext | null = null;
let isPlaying = false;
let currentStyle = 'deep';
let intervalId: number | null = null;
let onStepCallback: ((step: number) => void) | null = null;

function getAudioContext(): AudioContext {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

export function playClubBeat(style: string, onStep?: (step: number) => void) {
  const ctx = getAudioContext();
  currentStyle = style;
  onStepCallback = onStep || null;
  isPlaying = true;

  if (intervalId) {
    clearInterval(intervalId);
  }

  let step = 0;
  const bpm = style === 'techno' ? 138 : style === 'disco' ? 122 : style === 'indie' ? 126 : 124;
  const stepTimeMs = (60000 / bpm) / 4; // 16th notes

  intervalId = window.setInterval(() => {
    if (!isPlaying) return;
    const now = ctx.currentTime;

    // Trigger step visualizer
    if (onStepCallback) {
      onStepCallback(step % 16);
    }

    // 4-on-the-floor Kick drum (steps 0, 4, 8, 12)
    if (step % 4 === 0) {
      triggerKick(ctx, now, style);
    }

    // Offbeat Open Hi-hat (steps 2, 6, 10, 14)
    if (step % 4 === 2) {
      triggerHiHat(ctx, now, true);
    } else if (step % 2 === 0) {
      // Closed Hi-hat
      triggerHiHat(ctx, now, false);
    }

    // Snare / Clap on 4 and 12
    if (step % 8 === 4) {
      triggerClap(ctx, now);
    }

    // Bass / Synth chords
    if (style === 'deep') {
      if (step % 8 === 0 || step % 8 === 3 || step % 8 === 6) {
        triggerSubBass(ctx, now, 55); // A1 note
      }
    } else if (style === 'techno') {
      if (step % 4 === 1 || step % 4 === 3) {
        triggerSubBass(ctx, now, 48); // Hypnotic techno rumble
      }
    } else if (style === 'disco') {
      if (step % 2 === 1) {
        triggerDiscoSynth(ctx, now, 65);
      }
    }

    step++;
  }, stepTimeMs);
}

export function stopClubBeat() {
  isPlaying = false;
  if (intervalId) {
    clearInterval(intervalId);
    intervalId = null;
  }
}

function triggerKick(ctx: AudioContext, time: number, style: string) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  const startFreq = style === 'techno' ? 160 : 130;
  const endFreq = 42;

  osc.frequency.setValueAtTime(startFreq, time);
  osc.frequency.exponentialRampToValueAtTime(endFreq, time + 0.12);

  gain.gain.setValueAtTime(0.7, time);
  gain.gain.exponentialRampToValueAtTime(0.001, time + 0.35);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(time);
  osc.stop(time + 0.36);
}

function triggerHiHat(ctx: AudioContext, time: number, isOpen: boolean) {
  const bufferSize = ctx.sampleRate * (isOpen ? 0.08 : 0.025);
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = Math.random() * 2 - 1;
  }

  const noise = ctx.createBufferSource();
  noise.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'highpass';
  filter.frequency.setValueAtTime(7500, time);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(isOpen ? 0.25 : 0.15, time);
  gain.gain.exponentialRampToValueAtTime(0.001, time + (isOpen ? 0.08 : 0.025));

  noise.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  noise.start(time);
  noise.stop(time + (isOpen ? 0.09 : 0.03));
}

function triggerClap(ctx: AudioContext, time: number) {
  const bufferSize = ctx.sampleRate * 0.12;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.04));
  }

  const noise = ctx.createBufferSource();
  noise.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(1400, time);
  filter.Q.setValueAtTime(1.5, time);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.3, time);
  gain.gain.exponentialRampToValueAtTime(0.001, time + 0.12);

  noise.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  noise.start(time);
  noise.stop(time + 0.13);
}

function triggerSubBass(ctx: AudioContext, time: number, freq: number) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, time);

  gain.gain.setValueAtTime(0.4, time);
  gain.gain.exponentialRampToValueAtTime(0.001, time + 0.28);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(time);
  osc.stop(time + 0.29);
}

function triggerDiscoSynth(ctx: AudioContext, time: number, freq: number) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const filter = ctx.createBiquadFilter();

  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(freq * 4, time);

  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(2400, time);
  filter.frequency.exponentialRampToValueAtTime(600, time + 0.2);

  gain.gain.setValueAtTime(0.2, time);
  gain.gain.exponentialRampToValueAtTime(0.001, time + 0.22);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  osc.start(time);
  osc.stop(time + 0.23);
}
