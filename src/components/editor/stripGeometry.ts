import { StripLayout } from '../../types';

export interface SlotRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface StripGeometry {
  width: number;
  height: number;
  slots: SlotRect[];
  footerY: number;
  footerHeight: number;
}

export function getStripGeometry(layout: StripLayout): StripGeometry {
  if (layout === 'polaroid') {
    const pad = 22;
    const slotW = 280;
    const slotH = 210;
    const footerHeight = 104;
    const width = pad * 2 + slotW;
    const height = pad + slotH + footerHeight;
    return {
      width,
      height,
      slots: [{ x: pad, y: pad, w: slotW, h: slotH }],
      footerY: pad + slotH,
      footerHeight,
    };
  }

  if (layout === 'frame-1') {
    const pad = 32;
    const slotW = 320;
    const slotH = 240;
    const width = pad * 2 + slotW;
    const height = pad * 2 + slotH;
    return {
      width,
      height,
      slots: [{ x: pad, y: pad, w: slotW, h: slotH }],
      footerY: pad + slotH,
      footerHeight: pad,
    };
  }

  if (layout === 'grid-4') {
    const pad = 22;
    const gap = 14;
    const slotW = 200;
    const slotH = 150;
    const footerHeight = 68;
    const width = pad * 2 + slotW * 2 + gap;
    const height = pad + slotH * 2 + gap + footerHeight;
    return {
      width,
      height,
      slots: [
        { x: pad, y: pad, w: slotW, h: slotH },
        { x: pad + slotW + gap, y: pad, w: slotW, h: slotH },
        { x: pad, y: pad + slotH + gap, w: slotW, h: slotH },
        { x: pad + slotW + gap, y: pad + slotH + gap, w: slotW, h: slotH },
      ],
      footerY: pad + slotH * 2 + gap,
      footerHeight,
    };
  }

  const count = layout === 'strip-3' ? 3 : 4;
  const pad = 22;
  const gap = 14;
  const slotW = 240;
  const slotH = 180;
  const footerHeight = 72;
  const width = pad * 2 + slotW;
  const height = pad + count * slotH + (count - 1) * gap + footerHeight;
  const slots: SlotRect[] = Array.from({ length: count }, (_, i) => ({
    x: pad,
    y: pad + i * (slotH + gap),
    w: slotW,
    h: slotH,
  }));

  return {
    width,
    height,
    slots,
    footerY: pad + count * slotH + (count - 1) * gap,
    footerHeight,
  };
}
