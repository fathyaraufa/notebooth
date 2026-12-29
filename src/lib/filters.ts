import { PhotoFilter } from '../types';

export interface FilterOption {
  id: PhotoFilter;
  label: string;
  desc: string;
  css: string;
  group: 'classic' | 'webcamtoy';
  swatch: string;
  /** True when effect requires pixel/canvas manipulation for true live preview */
  needsCanvas?: boolean;
}

export const FILTER_OPTIONS: FilterOption[] = [
  // Classic Non-Pixel Studio Filters
  {
    id: 'normal',
    label: 'Normal',
    desc: 'Asli & jernih',
    css: 'none',
    group: 'classic',
    swatch: 'linear-gradient(135deg, #f2df99, #ce6a43, #6b8ead)',
  },
  {
    id: 'bw',
    label: 'B&W',
    desc: 'Hitam putih klasik',
    css: 'grayscale(100%) contrast(112%)',
    group: 'classic',
    swatch: 'linear-gradient(135deg, #f4f4f5, #71717a, #18181b)',
  },
  {
    id: 'high-contrast',
    label: 'Hi-Contrast',
    desc: 'Monokrom tajam',
    css: 'grayscale(100%) contrast(175%) brightness(103%)',
    group: 'classic',
    swatch: 'linear-gradient(135deg, #ffffff, #27272a, #000000)',
  },
  {
    id: 'soft-fade',
    label: 'Soft Fade',
    desc: 'Redup ala film',
    css: 'contrast(86%) brightness(108%) saturate(82%) sepia(10%)',
    group: 'classic',
    swatch: 'linear-gradient(135deg, #f7ece1, #cbb8a9, #8d7f74)',
  },
  {
    id: 'warm-sepia',
    label: 'Sepia',
    desc: 'Retro cokelat hangat',
    css: 'sepia(90%) contrast(98%) brightness(104%)',
    group: 'classic',
    swatch: 'linear-gradient(135deg, #f3e0c2, #b88a5a, #5c3d22)',
  },
  {
    id: 'golden-hour',
    label: 'Golden',
    desc: 'Cahaya sore keemasan',
    css: 'sepia(35%) saturate(135%) brightness(106%) contrast(106%) hue-rotate(-6deg)',
    group: 'classic',
    swatch: 'linear-gradient(135deg, #fef08a, #f59e0b, #b45309)',
  },
  {
    id: 'cool-film',
    label: 'Cool Film',
    desc: 'Dingin & tenang',
    css: 'saturate(85%) brightness(105%) contrast(96%) hue-rotate(12deg)',
    group: 'classic',
    swatch: 'linear-gradient(135deg, #e0f2fe, #7dd3fc, #334155)',
  },
  {
    id: 'vintage-matte',
    label: 'Vintage',
    desc: 'Matte nostalgia',
    css: 'sepia(32%) contrast(86%) brightness(108%) saturate(75%)',
    group: 'classic',
    swatch: 'linear-gradient(135deg, #f5efe6, #c4b09d, #6b5b4e)',
  },
  {
    id: 'muted-sage',
    label: 'Sage Tint',
    desc: 'Earthy hijau lembut',
    css: 'sepia(24%) saturate(80%) brightness(104%) contrast(92%) hue-rotate(28deg)',
    group: 'classic',
    swatch: 'linear-gradient(135deg, #dce4d7, #8a9d6f, #354226)',
  },
  {
    id: 'noir',
    label: 'Noir',
    desc: 'Gelap dramatis',
    css: 'grayscale(100%) contrast(155%) brightness(88%)',
    group: 'classic',
    swatch: 'linear-gradient(135deg, #a1a1aa, #27272a, #09090b)',
  },

  // WebcamToy Fun FX
  {
    id: 'old-movie',
    label: 'Old Movie',
    desc: 'Film tua & vignette',
    css: 'sepia(85%) contrast(118%) brightness(92%)',
    group: 'webcamtoy',
    swatch: 'linear-gradient(135deg, #d6c3a5, #7d6243, #231910)',
    needsCanvas: true,
  },
  {
    id: 'spy-cam',
    label: 'Spy Cam',
    desc: 'Night vision hijau',
    css: 'grayscale(100%) sepia(100%) hue-rotate(70deg) saturate(280%) contrast(130%)',
    group: 'webcamtoy',
    swatch: 'linear-gradient(135deg, #86efac, #16a34a, #052e16)',
    needsCanvas: true,
  },
  {
    id: 'comic-book',
    label: 'Comic Book',
    desc: 'Poster komik kontras',
    css: 'contrast(185%) saturate(190%) brightness(105%)',
    group: 'webcamtoy',
    swatch: 'linear-gradient(135deg, #facc15, #ef4444, #1d4ed8)',
    needsCanvas: true,
  },
  {
    id: 'sketch',
    label: 'Sketch',
    desc: 'Sketsa pensil',
    css: 'grayscale(100%) contrast(210%) brightness(125%)',
    group: 'webcamtoy',
    swatch: 'linear-gradient(135deg, #ffffff, #d4d4d8, #3f3f46)',
    needsCanvas: true,
  },
  {
    id: 'thermal',
    label: 'Thermal',
    desc: 'Kamera panas neon',
    css: 'hue-rotate(190deg) saturate(260%) contrast(140%)',
    group: 'webcamtoy',
    swatch: 'linear-gradient(135deg, #1d4ed8, #ec4899, #fde047)',
    needsCanvas: true,
  },
];

export function getFilterOption(filter: PhotoFilter): FilterOption {
  return FILTER_OPTIONS.find((f) => f.id === filter) ?? FILTER_OPTIONS[0];
}

export function getFilterCss(filter: PhotoFilter): string {
  return getFilterOption(filter).css;
}

/**
 * Applies any classic or WebcamToy effect directly onto a source image/video/canvas
 * and outputs a filtered HTMLCanvasElement.
 */
export function applyFilterToCanvas(
  source: HTMLImageElement | HTMLVideoElement | HTMLCanvasElement,
  filter: PhotoFilter,
  targetW: number,
  targetH: number,
  mirrorSource = false
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  drawSourceToCtx(ctx, source, targetW, targetH, mirrorSource);

  if (filter === 'normal') return canvas;

  // Pixel-level effects
  const imageData = ctx.getImageData(0, 0, targetW, targetH);
  const d = imageData.data;

  if (filter === 'sketch') {
    // Simple fast edge-enhanced pencil sketch
    const srcCopy = new Uint8ClampedArray(d);
    const w = targetW;
    const h = targetH;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4;
        const r = srcCopy[i];
        const g = srcCopy[i + 1];
        const b = srcCopy[i + 2];
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;

        const rx = Math.min(w - 1, x + 1);
        const dy = Math.min(h - 1, y + 1);
        const ir = (y * w + rx) * 4;
        const id2 = (dy * w + x) * 4;
        const lumR = 0.299 * srcCopy[ir] + 0.587 * srcCopy[ir + 1] + 0.114 * srcCopy[ir + 2];
        const lumD = 0.299 * srcCopy[id2] + 0.587 * srcCopy[id2 + 1] + 0.114 * srcCopy[id2 + 2];
        const edge = Math.abs(lum - lumR) + Math.abs(lum - lumD);

        const pencil = clamp(248 - edge * 3.8 - (255 - lum) * 0.28);
        d[i] = d[i + 1] = d[i + 2] = pencil;
      }
    }
    ctx.putImageData(imageData, 0, 0);
    return canvas;
  }

  for (let i = 0; i < d.length; i += 4) {
    let r = d[i];
    let g = d[i + 1];
    let b = d[i + 2];

    if (filter === 'bw') {
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      const c = (lum - 128) * 1.12 + 128;
      r = g = b = clamp(c);
    } else if (filter === 'high-contrast') {
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      const c = (lum - 128) * 1.85 + 132;
      r = g = b = clamp(c);
    } else if (filter === 'soft-fade') {
      const avg = (r + g + b) / 3;
      r = r * 0.82 + avg * 0.18;
      g = g * 0.82 + avg * 0.18;
      b = b * 0.82 + avg * 0.18;
      r = clamp(r * 0.85 + 28);
      g = clamp(g * 0.85 + 26);
      b = clamp(b * 0.83 + 22);
    } else if (filter === 'warm-sepia') {
      const nr = r * 0.393 + g * 0.769 + b * 0.189;
      const ng = r * 0.349 + g * 0.686 + b * 0.168;
      const nb = r * 0.272 + g * 0.534 + b * 0.131;
      r = clamp(nr * 0.94 + 14);
      g = clamp(ng * 0.92 + 10);
      b = clamp(nb * 0.88 + 6);
    } else if (filter === 'golden-hour') {
      r = clamp((r * 1.12 + 14 - 128) * 1.08 + 128);
      g = clamp((g * 1.03 + 6 - 128) * 1.06 + 128);
      b = clamp((b * 0.82 - 4 - 128) * 1.04 + 128);
    } else if (filter === 'cool-film') {
      const avg = (r + g + b) / 3;
      r = clamp((r * 0.86 + avg * 0.14) * 0.9 + 8);
      g = clamp((g * 0.9 + avg * 0.1) * 0.95 + 14);
      b = clamp((b * 0.92 + avg * 0.08) * 1.05 + 20);
    } else if (filter === 'vintage-matte') {
      const avg = (r + g + b) / 3;
      r = clamp((r * 0.72 + avg * 0.28) * 0.86 + 34);
      g = clamp((g * 0.72 + avg * 0.28) * 0.82 + 28);
      b = clamp((b * 0.72 + avg * 0.28) * 0.74 + 22);
    } else if (filter === 'muted-sage') {
      const avg = (r + g + b) / 3;
      r = clamp((r * 0.78 + avg * 0.22) * 0.88 + 18);
      g = clamp((g * 0.85 + avg * 0.15) * 0.94 + 22);
      b = clamp((b * 0.76 + avg * 0.24) * 0.82 + 16);
    } else if (filter === 'noir') {
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      const v = clamp((lum - 128) * 1.55 + 104);
      r = clamp(v * 0.98);
      g = clamp(v * 0.99);
      b = clamp(v * 1.02 + 4);
    } else if (filter === 'old-movie') {
      // Warm dusty film sepia + subtle grain
      const grain = (Math.random() - 0.5) * 26;
      const nr = r * 0.393 + g * 0.769 + b * 0.189;
      const ng = r * 0.349 + g * 0.686 + b * 0.168;
      const nb = r * 0.272 + g * 0.534 + b * 0.131;
      r = clamp((nr - 128) * 1.18 + 124 + grain);
      g = clamp((ng - 128) * 1.15 + 114 + grain);
      b = clamp((nb - 128) * 1.12 + 96 + grain);
    } else if (filter === 'spy-cam') {
      // Green night-vision camera
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      const grain = (Math.random() - 0.5) * 18;
      const v = clamp((lum - 115) * 1.32 + 128 + grain);
      r = clamp(v * 0.18);
      g = clamp(v * 1.08 + 12);
      b = clamp(v * 0.24);
    } else if (filter === 'comic-book') {
      // Bold posterized comic palette
      const q = (val: number) => Math.round(val / 56) * 56;
      r = clamp(q((r - 128) * 1.35 + 132));
      g = clamp(q((g - 128) * 1.35 + 132));
      b = clamp(q((b - 128) * 1.35 + 132));
    } else if (filter === 'thermal') {
      // False-color heat map gradient
      const t = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
      if (t < 0.25) {
        const k = t / 0.25;
        r = clamp(k * 90);
        g = clamp(k * 20);
        b = clamp(80 + k * 140);
      } else if (t < 0.5) {
        const k = (t - 0.25) / 0.25;
        r = clamp(90 + k * 140);
        g = clamp(20 + k * 10);
        b = clamp(220 - k * 100);
      } else if (t < 0.78) {
        const k = (t - 0.5) / 0.28;
        r = clamp(230 + k * 25);
        g = clamp(30 + k * 195);
        b = clamp(120 - k * 105);
      } else {
        const k = (t - 0.78) / 0.22;
        r = 255;
        g = clamp(225 + k * 30);
        b = clamp(15 + k * 210);
      }
    }

    d[i] = r;
    d[i + 1] = g;
    d[i + 2] = b;
  }

  ctx.putImageData(imageData, 0, 0);

  // Overlays for Old Movie & Spy Cam
  if (filter === 'old-movie') {
    const grad = ctx.createRadialGradient(
      targetW / 2,
      targetH / 2,
      Math.min(targetW, targetH) * 0.25,
      targetW / 2,
      targetH / 2,
      Math.max(targetW, targetH) * 0.65
    );
    grad.addColorStop(0, 'rgba(0,0,0,0)');
    grad.addColorStop(1, 'rgba(28,18,8,0.58)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, targetW, targetH);

    // Subtle film scratch
    ctx.strokeStyle = 'rgba(255,245,220,0.22)';
    ctx.lineWidth = 1;
    const sx = targetW * 0.24;
    ctx.beginPath();
    ctx.moveTo(sx, 0);
    ctx.lineTo(sx + 2, targetH);
    ctx.stroke();
  } else if (filter === 'spy-cam') {
    // Scanlines
    ctx.fillStyle = 'rgba(0, 20, 0, 0.22)';
    for (let y = 0; y < targetH; y += 4) {
      ctx.fillRect(0, y, targetW, 2);
    }
    // Vignette
    const grad = ctx.createRadialGradient(
      targetW / 2,
      targetH / 2,
      Math.min(targetW, targetH) * 0.22,
      targetW / 2,
      targetH / 2,
      Math.max(targetW, targetH) * 0.62
    );
    grad.addColorStop(0, 'rgba(0,0,0,0)');
    grad.addColorStop(1, 'rgba(0,18,4,0.62)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, targetW, targetH);
  }

  return canvas;
}

function drawSourceToCtx(
  ctx: CanvasRenderingContext2D,
  source: HTMLImageElement | HTMLVideoElement | HTMLCanvasElement,
  targetW: number,
  targetH: number,
  mirror: boolean
) {
  const swOrig =
    source instanceof HTMLVideoElement
      ? source.videoWidth
      : source instanceof HTMLImageElement
      ? source.naturalWidth
      : source.width;
  const shOrig =
    source instanceof HTMLVideoElement
      ? source.videoHeight
      : source instanceof HTMLImageElement
      ? source.naturalHeight
      : source.height;

  if (!swOrig || !shOrig) return;

  const imgRatio = swOrig / shOrig;
  const targetRatio = targetW / targetH;
  let sx = 0;
  let sy = 0;
  let sw = swOrig;
  let sh = shOrig;

  if (imgRatio > targetRatio) {
    sw = shOrig * targetRatio;
    sx = (swOrig - sw) / 2;
  } else {
    sh = swOrig / targetRatio;
    sy = (shOrig - sh) / 2;
  }

  ctx.save();
  if (mirror) {
    ctx.translate(targetW, 0);
    ctx.scale(-1, 1);
  }
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(source, sx, sy, sw, sh, 0, 0, targetW, targetH);
  ctx.restore();
}

function clamp(v: number): number {
  return Math.max(0, Math.min(255, v));
}
