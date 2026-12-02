type Point = { x: number; y: number };

export class Paint {
  private ctx: CanvasRenderingContext2D;
  private drawing = false;
  private last: Point | null = null;
  brush = 16;

  constructor(private canvas: HTMLCanvasElement) {
    this.ctx = canvas.getContext('2d', { willReadFrequently: true })!;
    this.reset();

    canvas.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      this.drawing = true;
      this.last = this.locate(e);
      this.dot(this.last);
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!this.drawing) return;
      e.preventDefault();
      const p = this.locate(e);
      this.line(this.last!, p);
      this.last = p;
    });
    const stop = () => {
      this.drawing = false;
      this.last = null;
    };
    canvas.addEventListener('pointerup', stop);
    canvas.addEventListener('pointercancel', stop);
  }

  private locate(e: PointerEvent): Point {
    const r = this.canvas.getBoundingClientRect();
    return {
      x: (e.clientX - r.left) * (this.canvas.width / r.width),
      y: (e.clientY - r.top) * (this.canvas.height / r.height)
    };
  }

  private prepare() {
    this.ctx.strokeStyle = '#ffffff';
    this.ctx.fillStyle = '#ffffff';
    this.ctx.lineWidth = this.brush;
    this.ctx.lineCap = 'round';
    this.ctx.lineJoin = 'round';
  }

  private dot(p: Point) {
    this.prepare();
    this.ctx.beginPath();
    this.ctx.arc(p.x, p.y, this.brush / 2, 0, Math.PI * 2);
    this.ctx.fill();
  }

  private line(a: Point, b: Point) {
    this.prepare();
    this.ctx.beginPath();
    this.ctx.moveTo(a.x, a.y);
    this.ctx.lineTo(b.x, b.y);
    this.ctx.stroke();
  }

  reset() {
    this.ctx.fillStyle = '#000000';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
  }

  stamp(draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void) {
    this.reset();
    this.ctx.save();
    this.ctx.strokeStyle = '#ffffff';
    this.ctx.fillStyle = '#ffffff';
    this.ctx.lineCap = 'round';
    this.ctx.lineJoin = 'round';
    draw(this.ctx, this.canvas.width, this.canvas.height);
    this.ctx.restore();
  }

  isBlank(): boolean {
    const d = this.ctx.getImageData(0, 0, this.canvas.width, this.canvas.height).data;
    for (let i = 0; i < d.length; i += 4) {
      if (d[i] > 10) return false;
    }
    return true;
  }

  grid(w: number, h: number): Float32Array {
    const off = document.createElement('canvas');
    off.width = w;
    off.height = h;
    const o = off.getContext('2d', { willReadFrequently: true })!;
    o.drawImage(this.canvas, 0, 0, w, h);
    const d = o.getImageData(0, 0, w, h).data;
    const out = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) out[i] = d[i * 4] / 255;
    return out;
  }
}
