import { fftMagnitude } from './fft';
import { SAMPLE_RATE, FREQ_MAX } from './config';

const WIN = 2048;
const HOP = 256;

export function computeSpectrogram(buffer: AudioBuffer): HTMLCanvasElement {
  const data = buffer.getChannelData(0);
  const window = hann(WIN);
  const binHz = SAMPLE_RATE / WIN;
  const bins = Math.min(WIN / 2, Math.floor((FREQ_MAX * 1.15) / binHz));

  const columns: Float32Array[] = [];
  let max = 0;
  for (let start = 0; start + WIN < data.length; start += HOP) {
    const seg = new Float32Array(WIN);
    for (let i = 0; i < WIN; i++) seg[i] = data[start + i] * window[i];
    const mag = fftMagnitude(seg);
    const col = new Float32Array(bins);
    for (let i = 0; i < bins; i++) {
      col[i] = Math.log1p(mag[i] * 50);
      if (col[i] > max) max = col[i];
    }
    columns.push(col);
  }

  const cols = Math.max(1, columns.length);
  const img = document.createElement('canvas');
  img.width = cols;
  img.height = bins;
  const ic = img.getContext('2d')!;
  const id = ic.createImageData(cols, bins);
  for (let x = 0; x < columns.length; x++) {
    const col = columns[x];
    for (let y = 0; y < bins; y++) {
      const v = col[bins - 1 - y] / (max + 1e-9);
      const [r, g, b] = tint(v);
      const p = (y * cols + x) * 4;
      id.data[p] = r;
      id.data[p + 1] = g;
      id.data[p + 2] = b;
      id.data[p + 3] = 255;
    }
  }
  ic.putImageData(id, 0, 0);
  return img;
}

function tint(v: number): [number, number, number] {
  const a = Math.min(1, Math.max(0, v));
  return [Math.round(8 + a * 90), Math.round(16 + a * 185), Math.round(28 + a * 227)];
}

function hann(n: number): Float32Array {
  const w = new Float32Array(n);
  for (let i = 0; i < n; i++) w[i] = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (n - 1));
  return w;
}
