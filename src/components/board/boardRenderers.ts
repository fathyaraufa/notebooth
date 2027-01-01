import { BoardBackground, MemoPattern } from '../../types';

export function drawBoardBackground(
  w: number,
  h: number,
  bg: BoardBackground,
  bgColor: string
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  ctx.fillStyle = bg === 'cork' ? '#d4b483' : bgColor;
  ctx.fillRect(0, 0, w, h);

  if (bg === 'dots') {
    ctx.fillStyle = isDark(bgColor) ? 'rgba(255,255,255,0.16)' : 'rgba(31,30,28,0.14)';
    const step = 28;
    for (let y = step; y < h; y += step) {
      for (let x = step; x < w; x += step) {
        ctx.beginPath();
        ctx.arc(x, y, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (bg === 'grid') {
    ctx.strokeStyle = isDark(bgColor) ? 'rgba(255,255,255,0.08)' : 'rgba(31,30,28,0.08)';
    ctx.lineWidth = 1;
    const step = 32;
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
  } else if (bg === 'cork') {
    // Subtle deterministic cork speckle texture
    let seed = 1337;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < 1800; i++) {
      const x = rand() * w;
      const y = rand() * h;
      const size = 1 + rand() * 2.5;
      ctx.fillStyle =
        rand() > 0.5 ? 'rgba(120,82,42,0.16)' : 'rgba(255,244,219,0.18)';
      ctx.fillRect(x, y, size, size);
    }
  }

  return canvas;
}

const tapeCache = new Map<string, HTMLCanvasElement>();

export function renderTapeCanvas(
  w: number,
  h: number,
  primary: string,
  secondary: string,
  pattern: 'stripes' | 'grid' | 'dots' | 'solid' | 'checker'
): HTMLCanvasElement {
  const key = `${w}_${h}_${primary}_${secondary}_${pattern}`;
  const cached = tapeCache.get(key);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  ctx.globalAlpha = 0.88;
  ctx.fillStyle = primary;
  ctx.fillRect(0, 0, w, h);

  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, w, h);
  ctx.clip();

  if (pattern === 'stripes') {
    ctx.strokeStyle = secondary;
    ctx.lineWidth = 4;
    ctx.globalAlpha = 0.35;
    for (let x = -h; x < w + h; x += 12) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + h, h);
      ctx.stroke();
    }
  } else if (pattern === 'grid') {
    ctx.strokeStyle = secondary;
    ctx.lineWidth = 1;
    ctx.globalAlpha = 0.32;
    for (let x = 0; x < w; x += 10) {
      ctx.beginPath();
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, h);
      ctx.stroke();
    }
    for (let y = 0; y < h; y += 10) {
      ctx.beginPath();
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(w, y + 0.5);
      ctx.stroke();
    }
  } else if (pattern === 'dots') {
    ctx.fillStyle = secondary;
    ctx.globalAlpha = 0.45;
    for (let y = 6; y < h; y += 10) {
      for (let x = (Math.floor(y / 10) % 2) * 5 + 6; x < w; x += 10) {
        ctx.beginPath();
        ctx.arc(x, y, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (pattern === 'checker') {
    const size = 8;
    ctx.fillStyle = secondary;
    ctx.globalAlpha = 0.42;
    for (let y = 0; y < h; y += size) {
      for (let x = 0; x < w; x += size) {
        if ((Math.floor(x / size) + Math.floor(y / size)) % 2 === 0) {
          ctx.fillRect(x, y, size, size);
        }
      }
    }
  }
  ctx.restore();

  // Slightly notched left/right tape edges feel
  ctx.globalCompositeOperation = 'destination-out';
  ctx.fillStyle = '#000';
  const teeth = 5;
  const toothH = h / teeth;
  for (let i = 0; i < teeth; i++) {
    ctx.beginPath();
    ctx.moveTo(0, i * toothH);
    ctx.lineTo(4, i * toothH + toothH / 2);
    ctx.lineTo(0, (i + 1) * toothH);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(w, i * toothH);
    ctx.lineTo(w - 4, i * toothH + toothH / 2);
    ctx.lineTo(w, (i + 1) * toothH);
    ctx.closePath();
    ctx.fill();
  }

  tapeCache.set(key, canvas);
  return canvas;
}

const memoCache = new Map<string, HTMLCanvasElement>();

/**
 * Draws a minimalist patterned memo card (header bar + ruled lines / grid / dots / solid).
 */
export function renderMemoCanvas(
  w: number,
  h: number,
  bgColor: string,
  textColor: string,
  pattern: MemoPattern = 'lined'
): HTMLCanvasElement {
  const key = `${w}_${h}_${bgColor}_${textColor}_${pattern}`;
  const cached = memoCache.get(key);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  const headerH = 26;

  // Base paper
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, w, h);

  // Paper pattern below header
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, headerH, w, h - headerH);
  ctx.clip();

  if (pattern === 'lined') {
    ctx.strokeStyle = isDark(bgColor)
      ? 'rgba(255,255,255,0.14)'
      : 'rgba(31,30,28,0.11)';
    ctx.lineWidth = 1;
    const lineStep = 22;
    for (let y = headerH + lineStep; y < h; y += lineStep) {
      ctx.beginPath();
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(w, y + 0.5);
      ctx.stroke();
    }
  } else if (pattern === 'grid') {
    ctx.strokeStyle = isDark(bgColor)
      ? 'rgba(255,255,255,0.12)'
      : 'rgba(31,30,28,0.09)';
    ctx.lineWidth = 1;
    const step = 18;
    for (let x = step; x < w; x += step) {
      ctx.beginPath();
      ctx.moveTo(x + 0.5, headerH);
      ctx.lineTo(x + 0.5, h);
      ctx.stroke();
    }
    for (let y = headerH + step; y < h; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(w, y + 0.5);
      ctx.stroke();
    }
  } else if (pattern === 'dots') {
    ctx.fillStyle = isDark(bgColor)
      ? 'rgba(255,255,255,0.22)'
      : 'rgba(31,30,28,0.18)';
    const step = 18;
    for (let y = headerH + 12; y < h - 4; y += step) {
      for (let x = 14; x < w - 4; x += step) {
        ctx.beginPath();
        ctx.arc(x, y, 1.3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  ctx.restore();

  // Top minimalist header bar
  ctx.fillStyle = isDark(bgColor)
    ? 'rgba(255,255,255,0.08)'
    : 'rgba(31,30,28,0.05)';
  ctx.fillRect(0, 0, w, headerH);

  // Header bottom divider
  ctx.strokeStyle = isDark(bgColor)
    ? 'rgba(255,255,255,0.16)'
    : 'rgba(31,30,28,0.14)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, headerH + 0.5);
  ctx.lineTo(w, headerH + 0.5);
  ctx.stroke();

  // Subtle grip dots + "Memo" label
  ctx.fillStyle = textColor;
  ctx.globalAlpha = 0.45;
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < 3; c++) {
      ctx.beginPath();
      ctx.arc(12 + c * 4, 11 + r * 5, 1.1, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 0.6;
  ctx.font = '600 9px "IBM Plex Mono", monospace';
  ctx.fillText('NoteBooth', 26, 16);
  ctx.textAlign = 'right';
  ctx.fillText('Memo', w - 10, 16);
  ctx.textAlign = 'left';
  ctx.globalAlpha = 1;

  // Crisp subtle paper border
  ctx.strokeStyle = isDark(bgColor)
    ? 'rgba(255,255,255,0.22)'
    : 'rgba(31,30,28,0.18)';
  ctx.lineWidth = 1;
  ctx.strokeRect(0.5, 0.5, w - 1, h - 1);

  memoCache.set(key, canvas);
  return canvas;
}

function isDark(hex: string): boolean {
  const c = hex.replace('#', '');
  if (c.length !== 6) return false;
  const r = parseInt(c.slice(0, 2), 16);
  const g = parseInt(c.slice(2, 4), 16);
  const b = parseInt(c.slice(4, 6), 16);
  return 0.299 * r + 0.587 * g + 0.114 * b < 110;
}
