import { useCallback, useEffect, useRef, useState } from 'react';
import { Check, Minus, Plus, RotateCcw, X, Move } from 'lucide-react';

interface PhotoCropModalProps {
  src: string;
  slotNumber: number;
  onCancel: () => void;
  onConfirm: (croppedDataUrl: string) => void;
}

const FRAME_RATIO = 4 / 3;
const OUT_W = 960;
const OUT_H = 720;

export function PhotoCropModal({
  src,
  slotNumber,
  onCancel,
  onConfirm,
}: PhotoCropModalProps) {
  const [imgSize, setImgSize] = useState<{ w: number; h: number } | null>(null);
  const [frameSize, setFrameSize] = useState<{ w: number; h: number }>({
    w: 440,
    h: 330,
  });
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);

  const frameRef = useRef<HTMLDivElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const dragStartRef = useRef<{
    px: number;
    py: number;
    ox: number;
    oy: number;
  } | null>(null);

  // Measure responsive 4:3 frame
  useEffect(() => {
    const el = frameRef.current;
    if (!el) return;
    const measure = () => {
      const w = el.clientWidth;
      if (w > 0) setFrameSize({ w, h: w / FRAME_RATIO });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Load natural dimensions
  useEffect(() => {
    const img = new window.Image();
    img.onload = () => {
      imgRef.current = img;
      setImgSize({ w: img.naturalWidth, h: img.naturalHeight });
      setZoom(1);
      setOffset({ x: 0, y: 0 });
    };
    img.src = src;
  }, [src]);

  // Compute rendered cover size at zoom=1 and current zoom
  const getScaledDims = useCallback(
    (z: number) => {
      if (!imgSize) return { rw: frameSize.w, rh: frameSize.h };
      const imgRatio = imgSize.w / imgSize.h;
      let baseW = frameSize.w;
      let baseH = frameSize.h;
      if (imgRatio > FRAME_RATIO) {
        baseH = frameSize.h;
        baseW = baseH * imgRatio;
      } else {
        baseW = frameSize.w;
        baseH = baseW / imgRatio;
      }
      return { rw: baseW * z, rh: baseH * z };
    },
    [imgSize, frameSize]
  );

  // Clamp pan offset so no empty edge ever shows inside the 4:3 box
  const clampOffset = useCallback(
    (ox: number, oy: number, z: number) => {
      const { rw, rh } = getScaledDims(z);
      const maxX = Math.max(0, (rw - frameSize.w) / 2);
      const maxY = Math.max(0, (rh - frameSize.h) / 2);
      return {
        x: Math.max(-maxX, Math.min(maxX, ox)),
        y: Math.max(-maxY, Math.min(maxY, oy)),
      };
    },
    [getScaledDims, frameSize]
  );

  const applyZoom = (nextZoomRaw: number) => {
    const nextZoom = Math.max(1, Math.min(3, nextZoomRaw));
    const ratio = nextZoom / zoom;
    setZoom(nextZoom);
    setOffset((prev) => clampOffset(prev.x * ratio, prev.y * ratio, nextZoom));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    dragStartRef.current = {
      px: e.clientX,
      py: e.clientY,
      ox: offset.x,
      oy: offset.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.px;
    const dy = e.clientY - dragStartRef.current.py;
    setOffset(
      clampOffset(
        dragStartRef.current.ox + dx,
        dragStartRef.current.oy + dy,
        zoom
      )
    );
  };

  const handlePointerUp = () => {
    setDragging(false);
    dragStartRef.current = null;
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.1 : -0.1;
    applyZoom(zoom + delta);
  };

  const handleConfirm = () => {
    const img = imgRef.current;
    if (!img || !imgSize) return;

    const { rw, rh } = getScaledDims(zoom);
    // Top-left of drawn image in frame coordinates
    const imgLeft = frameSize.w / 2 - rw / 2 + offset.x;
    const imgTop = frameSize.h / 2 - rh / 2 + offset.y;

    // Convert visible frame (0,0)-(frameW,frameH) back to source image coordinates
    const sx = (-imgLeft / rw) * imgSize.w;
    const sy = (-imgTop / rh) * imgSize.h;
    const sw = (frameSize.w / rw) * imgSize.w;
    const sh = (frameSize.h / rh) * imgSize.h;

    const canvas = document.createElement('canvas');
    canvas.width = OUT_W;
    canvas.height = OUT_H;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, OUT_W, OUT_H);
    onConfirm(canvas.toDataURL('image/jpeg', 0.92));
  };

  const { rw, rh } = getScaledDims(zoom);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(0, 0, 0, 0.55)' }}
      onClick={onCancel}
    >
      <div
        className="nb-card w-full max-w-lg p-4 sm:p-5 space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="font-mono-note font-bold text-base">
              Sesuaikan Foto · Slot 0{slotNumber}
            </h2>
            <p
              className="font-mono-note text-[11px] flex items-center gap-1"
              style={{ color: 'var(--text-muted)' }}
            >
              <Move className="w-3 h-3" />
              Geser untuk mengatur posisi, scroll/slider untuk zoom
            </p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="nb-btn p-1.5 cursor-pointer"
            style={{ backgroundColor: 'var(--bg)' }}
            title="Batal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Exact 4:3 Interactive Crop Viewport */}
        <div
          ref={frameRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onWheel={handleWheel}
          className="relative w-full aspect-[4/3] overflow-hidden border-2 select-none touch-none"
          style={{
            borderColor: 'var(--border)',
            backgroundColor: '#141416',
            cursor: dragging ? 'grabbing' : 'grab',
            borderRadius: 'var(--btn-radius)',
          }}
        >
          {imgSize && (
            <img
              src={src}
              alt="Crop preview"
              draggable={false}
              className="absolute pointer-events-none max-w-none"
              style={{
                width: rw,
                height: rh,
                left: frameSize.w / 2 - rw / 2 + offset.x,
                top: frameSize.h / 2 - rh / 2 + offset.y,
              }}
            />
          )}

          {/* Subtle Rule-of-Thirds Grid */}
          <div className="pointer-events-none absolute inset-0">
            <div className="absolute left-1/3 top-0 bottom-0 border-l border-white/25" />
            <div className="absolute left-2/3 top-0 bottom-0 border-l border-white/25" />
            <div className="absolute top-1/3 left-0 right-0 border-t border-white/25" />
            <div className="absolute top-2/3 left-0 right-0 border-t border-white/25" />
          </div>
        </div>

        {/* Zoom Controls */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => applyZoom(zoom - 0.15)}
            className="nb-btn p-1.5 cursor-pointer"
            style={{ backgroundColor: 'var(--bg)' }}
            title="Perkecil"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
          <input
            type="range"
            min={1}
            max={3}
            step={0.02}
            value={zoom}
            onChange={(e) => applyZoom(Number(e.target.value))}
            className="flex-1 accent-current cursor-pointer"
          />
          <button
            type="button"
            onClick={() => applyZoom(zoom + 0.15)}
            className="nb-btn p-1.5 cursor-pointer"
            style={{ backgroundColor: 'var(--bg)' }}
            title="Perbesar"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
          <span className="font-mono-note text-xs font-bold w-11 text-right tabular-nums">
            {zoom.toFixed(1)}×
          </span>
          <button
            type="button"
            onClick={() => {
              setZoom(1);
              setOffset({ x: 0, y: 0 });
            }}
            className="nb-btn p-1.5 cursor-pointer"
            style={{ backgroundColor: 'var(--bg)' }}
            title="Reset posisi & zoom"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={onCancel}
            className="nb-btn px-4 py-2 font-mono-note text-xs font-semibold cursor-pointer"
            style={{ backgroundColor: 'var(--bg)' }}
          >
            Batal
          </button>
          <button
            type="button"
            disabled={!imgSize}
            onClick={handleConfirm}
            className="nb-btn px-5 py-2 flex items-center gap-1.5 font-mono-note text-xs font-bold cursor-pointer"
            style={{
              backgroundColor: 'var(--accent)',
              color: 'var(--accent-text)',
            }}
          >
            <Check className="w-4 h-4" />
            Simpan Foto
          </button>
        </div>
      </div>
    </div>
  );
}
