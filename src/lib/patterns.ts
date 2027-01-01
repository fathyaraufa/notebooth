import { StripPattern } from '../types';

/**
 * Draws a two-tone repeating pattern onto a canvas context for photostrip frames.
 */
export function drawFramePattern(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  pattern: StripPattern,
  baseColor: string,
  accentColor: string
): void {
  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, w, h);

  if (pattern === 'solid') return;

  ctx.save();
  if (pattern === 'grid') {
    const step = 16;
    ctx.strokeStyle = accentColor;
    ctx.lineWidth = 1;
    ctx.globalAlpha = 0.28;
    ctx.beginPath();
    for (let x = step; x < w; x += step) {
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, h);
    }
    for (let y = step; y < h; y += step) {
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(w, y + 0.5);
    }
    ctx.stroke();
  } else if (pattern === 'stripes') {
    const step = 14;
    ctx.strokeStyle = accentColor;
    ctx.lineWidth = 5;
    ctx.globalAlpha = 0.16;
    ctx.beginPath();
    for (let x = -h; x < w + h; x += step) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x + h, h);
    }
    ctx.stroke();
  } else if (pattern === 'polkadot') {
    const step = 18;
    ctx.fillStyle = accentColor;
    ctx.globalAlpha = 0.22;
    for (let y = 9; y < h; y += step) {
      for (let x = (Math.floor(y / step) % 2) * 9 + 9; x < w; x += step) {
        ctx.beginPath();
        ctx.arc(x, y, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (pattern === 'pixel-border') {
    const px = 8;
    ctx.fillStyle = accentColor;
    ctx.globalAlpha = 0.9;
    for (let x = 0; x < w; x += px) {
      if ((x / px) % 2 === 0) {
        ctx.fillRect(x, 0, px, px);
        ctx.fillRect(x, h - px, px, px);
      } else {
        ctx.fillRect(x, px, px, px);
        ctx.fillRect(x, h - px * 2, px, px);
      }
    }
    for (let y = px * 2; y < h - px * 2; y += px) {
      if ((y / px) % 2 === 0) {
        ctx.fillRect(0, y, px, px);
        ctx.fillRect(w - px, y, px, px);
      } else {
        ctx.fillRect(px, y, px, px);
        ctx.fillRect(w - px * 2, y, px, px);
      }
    }
  } else if (pattern === 'checker') {
    const size = 16;
    ctx.fillStyle = accentColor;
    ctx.globalAlpha = 0.14;
    for (let y = 0; y < h; y += size) {
      for (let x = 0; x < w; x += size) {
        if ((Math.floor(x / size) + Math.floor(y / size)) % 2 === 0) {
          ctx.fillRect(x, y, size, size);
        }
      }
    }
  } else if (pattern === 'gingham') {
    const size = 18;
    ctx.fillStyle = accentColor;
    ctx.globalAlpha = 0.11;
    for (let x = 0; x < w; x += size * 2) {
      ctx.fillRect(x, 0, size, h);
    }
    for (let y = 0; y < h; y += size * 2) {
      ctx.fillRect(0, y, w, size);
    }
  } else if (pattern === 'dashed') {
    ctx.strokeStyle = accentColor;
    ctx.lineWidth = 2;
    ctx.globalAlpha = 0.55;
    ctx.setLineDash([7, 5]);
    ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.setLineDash([]);
  } else if (pattern === 'stars') {
    ctx.fillStyle = accentColor;
    ctx.globalAlpha = 0.24;
    const stepX = 34;
    const stepY = 32;
    for (let row = 0; row * stepY < h + stepY; row++) {
      for (let col = 0; col * stepX < w + stepX; col++) {
        const cx = col * stepX + (row % 2 === 0 ? 12 : 28);
        const cy = row * stepY + 14;
        // Tiny 4-point pixel sparkle
        ctx.fillRect(cx - 1, cy - 4, 2, 8);
        ctx.fillRect(cx - 4, cy - 1, 8, 2);
      }
    }
  }
  ctx.restore();
}

export const FRAME_SWATCHES: { name: string; color: string; accent: string }[] = [
  { name: 'Putih', color: '#ffffff', accent: '#1f1e1c' },
  { name: 'Hitam', color: '#1a1a1a', accent: '#f5f2eb' },
  { name: 'Krem', color: '#f3ede0', accent: '#3d3428' },
  { name: 'Abu', color: '#e4e4e7', accent: '#27272a' },
  { name: 'Sage', color: '#dce4d7', accent: '#2f3d2b' },
  { name: 'Rose', color: '#f5dfe4', accent: '#4f2431' },
  { name: 'Sky', color: '#dbeafe', accent: '#1e3a5f' },
];

export const PATTERN_OPTIONS: { id: StripPattern; label: string }[] = [
  { id: 'solid', label: 'Polos' },
  { id: 'grid', label: 'Grid' },
  { id: 'stripes', label: 'Garis' },
  { id: 'polkadot', label: 'Polkadot' },
  { id: 'pixel-border', label: 'Pixel' },
  { id: 'checker', label: 'Catur' },
  { id: 'gingham', label: 'Gingham' },
  { id: 'dashed', label: 'Jahit' },
  { id: 'stars', label: 'Bintang' },
];

export const TAPE_PRESETS: {
  id: string;
  label: string;
  primary: string;
  secondary: string;
  pattern: 'stripes' | 'grid' | 'dots' | 'solid' | 'checker';
}[] = [
  {
    id: 'cream-stripe',
    label: 'Krem Garis',
    primary: '#efe6d0',
    secondary: '#1f1e1c',
    pattern: 'stripes',
  },
  {
    id: 'black-grid',
    label: 'Hitam Grid',
    primary: '#232323',
    secondary: '#f5f2eb',
    pattern: 'grid',
  },
  {
    id: 'red-dot',
    label: 'Merah Dot',
    primary: '#c85a32',
    secondary: '#fffdf8',
    pattern: 'dots',
  },
  {
    id: 'blue-stripe',
    label: 'Biru Garis',
    primary: '#a2b5c4',
    secondary: '#25384b',
    pattern: 'stripes',
  },
  {
    id: 'sage-solid',
    label: 'Sage Polos',
    primary: '#a8b58a',
    secondary: '#354226',
    pattern: 'solid',
  },
  {
    id: 'butter-grid',
    label: 'Kuning Grid',
    primary: '#f2df99',
    secondary: '#78350f',
    pattern: 'grid',
  },
  {
    id: 'sage-grid',
    label: 'Sage Grid',
    primary: '#c5d1b8',
    secondary: '#354226',
    pattern: 'grid',
  },
  {
    id: 'rose-stripe',
    label: 'Rose Garis',
    primary: '#e6b0b0',
    secondary: '#8f4349',
    pattern: 'stripes',
  },
  {
    id: 'mauve-dot',
    label: 'Mauve Dot',
    primary: '#c5a8bf',
    secondary: '#4a273d',
    pattern: 'dots',
  },
  {
    id: 'navy-grid',
    label: 'Navy Grid',
    primary: '#3d556c',
    secondary: '#f2df99',
    pattern: 'grid',
  },
  {
    id: 'bata-stripe',
    label: 'Bata Garis',
    primary: '#d6885c',
    secondary: '#fff7e6',
    pattern: 'stripes',
  },
  {
    id: 'bw-checker',
    label: 'Catur BW',
    primary: '#f5f2eb',
    secondary: '#1f1e1c',
    pattern: 'checker',
  },
];

export const MEMO_PRESETS: { label: string; bg: string; text: string }[] = [
  { label: 'Krem', bg: '#fff9e6', text: '#1f1e1c' },
  { label: 'Putih', bg: '#ffffff', text: '#1f1e1c' },
  { label: 'Hitam', bg: '#1e1e1e', text: '#f5f2eb' },
  { label: 'Pink', bg: '#f7c8d3', text: '#4a1d39' },
  { label: 'Sage', bg: '#dde5d5', text: '#354226' },
  { label: 'Biru', bg: '#dbeafe', text: '#1e3a8a' },
];
