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
    // Alternating checkerboard pixel border around the entire strip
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
];

export const TAPE_PRESETS: {
  id: string;
  label: string;
  primary: string;
  secondary: string;
  pattern: 'stripes' | 'grid' | 'dots' | 'solid';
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
    primary: '#e05a47',
    secondary: '#fffdf8',
    pattern: 'dots',
  },
  {
    id: 'blue-stripe',
    label: 'Biru Garis',
    primary: '#93c5fd',
    secondary: '#1e3a8a',
    pattern: 'stripes',
  },
  {
    id: 'sage-solid',
    label: 'Sage Polos',
    primary: '#a7c4a0',
    secondary: '#2f3e2e',
    pattern: 'solid',
  },
  {
    id: 'butter-grid',
    label: 'Kuning Grid',
    primary: '#fde68a',
    secondary: '#78350f',
    pattern: 'grid',
  },
];

export const MEMO_PRESETS: { label: string; bg: string; text: string }[] = [
  { label: 'Krem', bg: '#fff9e6', text: '#1f1e1c' },
  { label: 'Putih', bg: '#ffffff', text: '#1f1e1c' },
  { label: 'Hitam', bg: '#1e1e1e', text: '#f5f2eb' },
  { label: 'Pink', bg: '#fce7f3', text: '#4a1d39' },
  { label: 'Mint', bg: '#dcfce7', text: '#14532d' },
  { label: 'Biru', bg: '#dbeafe', text: '#1e3a8a' },
];
