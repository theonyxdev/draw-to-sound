type Draw = (ctx: CanvasRenderingContext2D, w: number, h: number) => void;

export const PRESETS: { label: string; draw: Draw }[] = [
  {
    label: '♥ Сердце',
    draw: (ctx, w, h) => {
      const cx = w / 2;
      const cy = h / 2 + 6;
      const s = h * 0.32;
      ctx.lineWidth = 9;
      ctx.beginPath();
      for (let a = 0; a <= Math.PI * 2 + 0.05; a += 0.04) {
        const px = 16 * Math.pow(Math.sin(a), 3);
        const py = 13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a);
        const x = cx + (px / 16) * s;
        const y = cy - (py / 16) * s;
        if (a === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  },
  {
    label: '〜 Волна',
    draw: (ctx, w, h) => {
      ctx.lineWidth = 10;
      ctx.beginPath();
      for (let x = 20; x <= w - 20; x += 3) {
        const y = h / 2 - Math.sin((x / w) * Math.PI * 4) * (h * 0.3);
        if (x === 20) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  },
  {
    label: 'ONYX',
    draw: (ctx, w, h) => {
      ctx.font = `bold ${Math.round(h * 0.6)}px 'Segoe UI', sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('ONYX', w / 2, h / 2);
    }
  },
  {
    label: '△ Гора',
    draw: (ctx, w, h) => {
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(w * 0.12, h * 0.82);
      ctx.lineTo(w * 0.34, h * 0.28);
      ctx.lineTo(w * 0.5, h * 0.55);
      ctx.lineTo(w * 0.68, h * 0.18);
      ctx.lineTo(w * 0.88, h * 0.82);
      ctx.stroke();
    }
  }
];
