import {
  SAMPLE_RATE,
  DURATION,
  GRID_W,
  GRID_H,
  FREQ_MIN,
  FREQ_MAX,
  ROLLOFF,
  FADE
} from './config';

export async function synthesize(grid: Float32Array): Promise<AudioBuffer> {
  const frames = Math.floor(SAMPLE_RATE * DURATION);
  const ctx = new OfflineAudioContext(1, frames, SAMPLE_RATE);

  for (let row = 0; row < GRID_H; row++) {
    const freq = FREQ_MIN + (FREQ_MAX - FREQ_MIN) * (1 - row / (GRID_H - 1));
    const rolloff = Math.pow(FREQ_MIN / freq, ROLLOFF);
    const curve = new Float32Array(GRID_W);
    let peak = 0;
    for (let x = 0; x < GRID_W; x++) {
      const v = grid[row * GRID_W + x] * rolloff;
      curve[x] = v;
      if (v > peak) peak = v;
    }
    if (peak < 1e-3) continue;

    const osc = ctx.createOscillator();
    osc.frequency.value = freq;
    const gain = ctx.createGain();
    gain.gain.setValueCurveAtTime(curve, 0, DURATION);
    osc.connect(gain).connect(ctx.destination);
    osc.start(0);
    osc.stop(DURATION);
  }

  return finalize(await ctx.startRendering());
}

function finalize(buffer: AudioBuffer): AudioBuffer {
  const d = buffer.getChannelData(0);
  const fade = Math.floor(FADE * SAMPLE_RATE);
  for (let i = 0; i < fade; i++) {
    const r = 0.5 - 0.5 * Math.cos((Math.PI * i) / fade);
    d[i] *= r;
    d[d.length - 1 - i] *= r;
  }
  let peak = 0;
  for (let i = 0; i < d.length; i++) peak = Math.max(peak, Math.abs(d[i]));
  const scale = 0.9 / (peak + 1e-9);
  for (let i = 0; i < d.length; i++) d[i] *= scale;
  return buffer;
}

export function toWav(buffer: AudioBuffer): Blob {
  const d = buffer.getChannelData(0);
  const n = d.length;
  const ab = new ArrayBuffer(44 + n * 2);
  const v = new DataView(ab);
  const str = (o: number, s: string) => {
    for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i));
  };
  str(0, 'RIFF');
  v.setUint32(4, 36 + n * 2, true);
  str(8, 'WAVE');
  str(12, 'fmt ');
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true);
  v.setUint16(22, 1, true);
  v.setUint32(24, SAMPLE_RATE, true);
  v.setUint32(28, SAMPLE_RATE * 2, true);
  v.setUint16(32, 2, true);
  v.setUint16(34, 16, true);
  str(36, 'data');
  v.setUint32(40, n * 2, true);
  let o = 44;
  for (let i = 0; i < n; i++) {
    const x = Math.max(-1, Math.min(1, d[i]));
    v.setInt16(o, x * 32767, true);
    o += 2;
  }
  return new Blob([ab], { type: 'audio/wav' });
}
