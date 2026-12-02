import { Paint } from './paint';
import { synthesize, toWav } from './synth';
import { computeSpectrogram } from './spectro';
import { PRESETS } from './presets';
import { GRID_W, GRID_H } from './config';

const drawCanvas = byId<HTMLCanvasElement>('draw');
const playBtn = byId<HTMLButtonElement>('play');
const listenBtn = byId<HTMLButtonElement>('listen');
const saveBtn = byId<HTMLButtonElement>('save');
const clearBtn = byId<HTMLButtonElement>('clear');
const brush = byId<HTMLInputElement>('brush');
const specWrap = byId<HTMLDivElement>('spec-wrap');
const presetRow = byId<HTMLDivElement>('presets');

const paint = new Paint(drawCanvas);
paint.brush = Number(brush.value);

let playback: AudioContext | null = null;
let lastBuffer: AudioBuffer | null = null;
let specImage: HTMLCanvasElement | null = null;
let specCanvas: HTMLCanvasElement | null = null;
let anim = 0;

for (const preset of PRESETS) {
  const chip = document.createElement('button');
  chip.className = 'chip';
  chip.textContent = preset.label;
  chip.addEventListener('click', () => {
    paint.stamp(preset.draw);
    void run();
  });
  presetRow.appendChild(chip);
}

brush.addEventListener('input', () => {
  paint.brush = Number(brush.value);
});

clearBtn.addEventListener('click', () => {
  paint.reset();
});

playBtn.addEventListener('click', () => void run());

listenBtn.addEventListener('click', () => {
  if (lastBuffer) playWithReveal(lastBuffer);
});

saveBtn.addEventListener('click', () => {
  if (!lastBuffer) return;
  const url = URL.createObjectURL(toWav(lastBuffer));
  const a = document.createElement('a');
  a.href = url;
  a.download = 'onyx-sound.wav';
  a.click();
  URL.revokeObjectURL(url);
});

async function run() {
  if (paint.isBlank()) {
    flash('Сначала нарисуй');
    return;
  }
  setBusy(true);
  try {
    const grid = paint.grid(GRID_W, GRID_H);
    lastBuffer = await synthesize(grid);
    specImage = computeSpectrogram(lastBuffer);
    ensureSpecCanvas();
    listenBtn.disabled = false;
    saveBtn.disabled = false;
    playWithReveal(lastBuffer);
  } finally {
    setBusy(false);
  }
}

function ensureSpecCanvas(): HTMLCanvasElement {
  if (!specCanvas) {
    specWrap.innerHTML = '';
    specCanvas = document.createElement('canvas');
    specCanvas.id = 'spectro';
    specCanvas.width = 900;
    specCanvas.height = 450;
    specWrap.appendChild(specCanvas);
  }
  return specCanvas;
}

function renderReveal(progress: number) {
  if (!specImage || !specCanvas) return;
  const cx = specCanvas.getContext('2d')!;
  const w = specCanvas.width;
  const h = specCanvas.height;
  const px = Math.max(0, Math.min(1, progress)) * w;
  cx.clearRect(0, 0, w, h);
  cx.save();
  cx.beginPath();
  cx.rect(0, 0, px, h);
  cx.clip();
  cx.imageSmoothingEnabled = true;
  cx.drawImage(specImage, 0, 0, w, h);
  cx.restore();
  if (progress < 1) {
    cx.save();
    cx.shadowColor = 'rgba(88, 199, 255, 0.9)';
    cx.shadowBlur = 16;
    cx.fillStyle = 'rgba(180, 230, 255, 0.95)';
    cx.fillRect(px - 1.5, 0, 3, h);
    cx.restore();
  }
}

function playWithReveal(buffer: AudioBuffer) {
  playback ??= new AudioContext();
  if (playback.state === 'suspended') void playback.resume();
  const src = playback.createBufferSource();
  src.buffer = buffer;
  src.connect(playback.destination);
  const startedAt = playback.currentTime;
  src.start();
  listenBtn.classList.add('playing');
  cancelAnimationFrame(anim);
  const tick = () => {
    const elapsed = playback!.currentTime - startedAt;
    const progress = elapsed / buffer.duration;
    if (progress >= 1) {
      renderReveal(1);
      listenBtn.classList.remove('playing');
      return;
    }
    renderReveal(progress);
    anim = requestAnimationFrame(tick);
  };
  tick();
}

function setBusy(busy: boolean) {
  playBtn.disabled = busy;
  playBtn.textContent = busy ? 'Считаю…' : 'Превратить в звук';
}

function flash(text: string) {
  const prev = playBtn.textContent;
  playBtn.textContent = text;
  setTimeout(() => {
    playBtn.textContent = prev;
  }, 1200);
}

function byId<T extends HTMLElement>(id: string): T {
  return document.getElementById(id) as T;
}
