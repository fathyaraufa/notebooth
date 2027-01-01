import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Stage,
  Layer,
  Image as KonvaImage,
  Rect,
  Text,
  Transformer,
} from 'react-konva';
import type Konva from 'konva';
import { Download, Pin, Trash2, Check, Camera, RotateCcw, RotateCw, Images } from 'lucide-react';
import { useNoteBoothStore } from '../../store/useNoteBoothStore';
import { applyFilterToCanvas, FILTER_OPTIONS } from '../../lib/filters';
import {
  drawFramePattern,
  FRAME_SWATCHES,
  PATTERN_OPTIONS,
} from '../../lib/patterns';
import {
  getStickerById,
  renderPixelStickerCanvas,
  STICKER_COLORS,
} from '../../lib/stickers';
import { StickerColorPicker } from '../common/StickerColorPicker';
import { StickerCatalog } from '../common/StickerCatalog';
import { DownloadPhotosModal } from '../common/DownloadPhotosModal';
import { downloadDataUrl } from '../../lib/export';
import { getStripGeometry } from './stripGeometry';
import { PhotostripData, StripSticker } from '../../types';

function loadHtmlImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function isLightHex(hex: string): boolean {
  const c = hex.replace('#', '');
  if (c.length !== 6) return true;
  const r = parseInt(c.slice(0, 2), 16);
  const g = parseInt(c.slice(2, 4), 16);
  const b = parseInt(c.slice(4, 6), 16);
  return 0.299 * r + 0.587 * g + 0.114 * b > 150;
}

export function EditorTab() {
  const layout = useNoteBoothStore((s) => s.layout);
  const photos = useNoteBoothStore((s) => s.photos);
  const filter = useNoteBoothStore((s) => s.filter);
  const setFilter = useNoteBoothStore((s) => s.setFilter);
  const frameColor = useNoteBoothStore((s) => s.frameColor);
  const accentColor = useNoteBoothStore((s) => s.accentColor);
  const setFrameColors = useNoteBoothStore((s) => s.setFrameColors);
  const pattern = useNoteBoothStore((s) => s.pattern);
  const setPattern = useNoteBoothStore((s) => s.setPattern);
  const label = useNoteBoothStore((s) => s.label);
  const setLabel = useNoteBoothStore((s) => s.setLabel);
  const showDate = useNoteBoothStore((s) => s.showDate);
  const setShowDate = useNoteBoothStore((s) => s.setShowDate);
  const dateText = useNoteBoothStore((s) => s.dateText);
  const setDateText = useNoteBoothStore((s) => s.setDateText);
  const stripStickers = useNoteBoothStore((s) => s.stripStickers);
  const selectedId = useNoteBoothStore((s) => s.selectedStripStickerId);
  const setSelectedId = useNoteBoothStore((s) => s.setSelectedStripStickerId);
  const addStripSticker = useNoteBoothStore((s) => s.addStripSticker);
  const updateStripSticker = useNoteBoothStore((s) => s.updateStripSticker);
  const removeStripSticker = useNoteBoothStore((s) => s.removeStripSticker);
  const clearStripStickers = useNoteBoothStore((s) => s.clearStripStickers);
  const addBoardItem = useNoteBoothStore((s) => s.addBoardItem);
  const updateBoardItem = useNoteBoothStore((s) => s.updateBoardItem);
  const editingBoardStripId = useNoteBoothStore((s) => s.editingBoardStripId);
  const setEditingBoardStripId = useNoteBoothStore((s) => s.setEditingBoardStripId);
  const setActiveTab = useNoteBoothStore((s) => s.setActiveTab);

  const [stickerColor, setStickerColor] = useState(STICKER_COLORS[0]);
  const [loadedImages, setLoadedImages] = useState<(HTMLImageElement | null)[]>(
    []
  );
  const [pinnedFeedback, setPinnedFeedback] = useState<'pinned' | 'updated' | null>(null);
  const [showDownloadPhotos, setShowDownloadPhotos] = useState(false);

  const stageRef = useRef<Konva.Stage | null>(null);
  const trRef = useRef<Konva.Transformer | null>(null);
  const stickerRefs = useRef<Record<string, Konva.Image | null>>({});
  const canvasAreaRef = useRef<HTMLElement | null>(null);
  const [displayScale, setDisplayScale] = useState(0.75);

  const geom = useMemo(() => getStripGeometry(layout), [layout]);

  // Smoothly auto-fit photostrip inside center canvas area on any window resize
  useEffect(() => {
    const el = canvasAreaRef.current;
    if (!el) return;

    const recalc = () => {
      const padX = 48;
      const padY = 96;
      const availW = Math.max(180, el.clientWidth - padX);
      const availH = Math.max(240, el.clientHeight - padY);
      const sx = availW / geom.width;
      const sy = availH / geom.height;
      setDisplayScale(Math.max(0.32, Math.min(1.05, Math.min(sx, sy))));
    };

    recalc();
    const ro = new ResizeObserver(recalc);
    ro.observe(el);
    return () => ro.disconnect();
  }, [geom.width, geom.height]);

  // Load raw HTMLImageElements for current photos
  useEffect(() => {
    let cancelled = false;
    Promise.all(
      photos.map((src) => (src ? loadHtmlImage(src).catch(() => null) : Promise.resolve(null)))
    ).then((imgs) => {
      if (!cancelled) setLoadedImages(imgs);
    });
    return () => {
      cancelled = true;
    };
  }, [photos]);

  // Render filtered slot canvases (2x resolution for crisp exports)
  const filteredCanvases = useMemo(() => {
    return geom.slots.map((slot, i) => {
      const img = loadedImages[i];
      if (!img) return null;
      return applyFilterToCanvas(img, filter, slot.w * 2, slot.h * 2);
    });
  }, [geom.slots, loadedImages, filter]);

  // Background frame canvas with two-tone pattern
  const bgCanvas = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = geom.width * 2;
    c.height = geom.height * 2;
    const ctx = c.getContext('2d');
    if (ctx) {
      ctx.scale(2, 2);
      drawFramePattern(ctx, geom.width, geom.height, pattern, frameColor, accentColor);
    }
    return c;
  }, [geom.width, geom.height, pattern, frameColor, accentColor]);

  // Sync Konva Transformer with selected sticker
  useEffect(() => {
    const tr = trRef.current;
    if (!tr) return;
    if (selectedId && stickerRefs.current[selectedId]) {
      tr.nodes([stickerRefs.current[selectedId]!]);
    } else {
      tr.nodes([]);
    }
    tr.getLayer()?.batchDraw();
  }, [selectedId, stripStickers]);

  // Delete key shortcut for selected sticker
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        (e.key === 'Delete' || e.key === 'Backspace') &&
        selectedId &&
        !(e.target instanceof HTMLInputElement) &&
        !(e.target instanceof HTMLTextAreaElement)
      ) {
        e.preventDefault();
        removeStripSticker(selectedId);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedId, removeStripSticker]);

  const exportStripDataUrl = async (): Promise<string | null> => {
    const stage = stageRef.current;
    if (!stage) return null;
    // Temporarily hide transformer handles for clean PNG
    const prevSelected = selectedId;
    setSelectedId(null);
    await new Promise((r) => window.requestAnimationFrame(() => window.requestAnimationFrame(r)));
    const dataUrl = stage.toDataURL({ pixelRatio: 2.5 });
    setSelectedId(prevSelected);
    return dataUrl;
  };

  const handleDownload = async () => {
    const url = await exportStripDataUrl();
    if (!url) return;
    downloadDataUrl(url, `notebooth-strip-${Date.now()}.png`);
  };

  const buildSnapshot = (): PhotostripData => ({
    photos: [...photos],
    layout,
    filter,
    frameColor,
    accentColor,
    pattern,
    label,
    showDate,
    dateText,
    stickers: stripStickers.map((st) => ({ ...st })),
  });

  const handlePinToBoard = async (updateExisting = false) => {
    const url = await exportStripDataUrl();
    if (!url) return;

    const boardScale = layout === 'grid-4' ? 0.72 : 0.78;
    const width = Math.round(geom.width * boardScale);
    const height = Math.round(geom.height * boardScale);
    const snapshot = buildSnapshot();

    if (updateExisting && editingBoardStripId) {
      updateBoardItem(editingBoardStripId, {
        src: url,
        width,
        height,
        stripSnapshot: snapshot,
      });
      setPinnedFeedback('updated');
      window.setTimeout(() => setPinnedFeedback(null), 1800);
      return;
    }

    const itemId =
      typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `strip_${Date.now()}`;

    addBoardItem(
      {
        id: itemId,
        type: 'strip',
        x: 160 + Math.random() * 140,
        y: 60 + Math.random() * 60,
        rotation: (Math.random() - 0.5) * 6,
        scaleX: 1,
        scaleY: 1,
        src: url,
        width,
        height,
        stripSnapshot: snapshot,
      },
      true
    );

    setPinnedFeedback('pinned');
    window.setTimeout(() => setPinnedFeedback(null), 1800);
  };

  const footerTextColor = isLightHex(frameColor) ? '#1f1e1c' : '#f5f2eb';
  const hasAnyPhoto = photos.some(Boolean);
  const selectedSticker =
    stripStickers.find((st) => st.id === selectedId) ?? null;

  return (
    <div className="h-full overflow-y-auto lg:overflow-hidden flex flex-col lg:grid lg:grid-cols-[250px_1fr_260px] xl:grid-cols-[280px_1fr_285px]">
      {/* Left Panel: Filters, Frame, Pattern, Label */}
      <aside
        className="order-2 lg:order-1 shrink-0 lg:h-full lg:overflow-y-auto p-4 space-y-4 border-t-2 lg:border-t-0 lg:border-r-2 min-w-0"
        style={{
          backgroundColor: 'var(--surface)',
          borderColor: 'var(--border)',
        }}
      >
        {/* Filter */}
        <section className="space-y-2">
          <h3 className="font-mono-note text-xs font-bold uppercase tracking-wider">
            Efek Foto (Non-Pixel)
          </h3>
          <div className="grid grid-cols-2 gap-2">
            {FILTER_OPTIONS.map((opt) => {
              const active = filter === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setFilter(opt.id)}
                  className="nb-btn p-2 text-left cursor-pointer"
                  style={{
                    backgroundColor: active ? 'var(--accent)' : 'var(--bg)',
                    color: active ? 'var(--accent-text)' : 'var(--text)',
                  }}
                >
                  <div className="font-mono-note text-[11px] font-bold">
                    {opt.label}
                  </div>
                  <div className="text-[10px] opacity-75">{opt.desc}</div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Frame Color */}
        <section className="space-y-2">
          <h3 className="font-mono-note text-xs font-bold uppercase tracking-wider">
            Warna Bingkai
          </h3>
          <div className="flex flex-wrap gap-2">
            {FRAME_SWATCHES.map((sw) => {
              const active = frameColor === sw.color;
              return (
                <button
                  key={sw.name}
                  type="button"
                  onClick={() => setFrameColors(sw.color, sw.accent)}
                  title={sw.name}
                  className={`nb-swatch ${active ? 'nb-swatch-active' : ''} w-8 h-8 border-2 cursor-pointer hover:scale-105`}
                  style={{
                    backgroundColor: sw.color,
                    borderColor: 'var(--border)',
                  }}
                />
              );
            })}
          </div>
        </section>

        {/* Pattern */}
        <section className="space-y-2">
          <h3 className="font-mono-note text-xs font-bold uppercase tracking-wider">
            Motif Two-Tone
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {PATTERN_OPTIONS.map((p) => {
              const active = pattern === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPattern(p.id)}
                  className="nb-btn px-2.5 py-1.5 font-mono-note text-[11px] font-semibold cursor-pointer"
                  style={{
                    backgroundColor: active ? 'var(--highlight)' : 'var(--bg)',
                    color: active ? '#1f1e1c' : 'var(--text)',
                  }}
                >
                  {p.label}
                </button>
              );
            })}
          </div>
        </section>

        {/* Label & Date */}
        <section className="space-y-2.5">
          <h3 className="font-mono-note text-xs font-bold uppercase tracking-wider">
            Label &amp; Tanggal
          </h3>
          <div>
            <label
              className="block font-mono-note text-[10px] mb-1"
              style={{ color: 'var(--text-muted)' }}
            >
              Teks bawah strip
            </label>
            <input
              type="text"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              maxLength={28}
              placeholder="NOTEBOOTH"
              className="w-full px-2.5 py-1.5 font-mono-note text-xs border-2 outline-none"
              style={{
                backgroundColor: 'var(--bg)',
                color: 'var(--text)',
                borderColor: 'var(--border)',
              }}
            />
          </div>

          <div className="flex items-center justify-between">
            <span className="font-mono-note text-xs">Tampilkan Tanggal</span>
            <button
              type="button"
              onClick={() => setShowDate(!showDate)}
              className="nb-btn px-2.5 py-1 font-mono-note text-[10px] font-bold cursor-pointer"
              style={{
                backgroundColor: showDate ? 'var(--accent)' : 'var(--bg)',
                color: showDate ? 'var(--accent-text)' : 'var(--text)',
              }}
            >
              {showDate ? 'ON' : 'OFF'}
            </button>
          </div>

          {showDate && (
            <input
              type="text"
              value={dateText}
              onChange={(e) => setDateText(e.target.value)}
              maxLength={20}
              className="w-full px-2.5 py-1.5 font-mono-note text-xs border-2 outline-none"
              style={{
                backgroundColor: 'var(--bg)',
                color: 'var(--text)',
                borderColor: 'var(--border)',
              }}
            />
          )}
        </section>
      </aside>

      {/* Center: Live Photostrip Canvas */}
      <main
        ref={canvasAreaRef}
        className="order-1 lg:order-2 shrink-0 h-[420px] sm:h-[480px] lg:h-full lg:min-h-0 overflow-hidden flex flex-col items-center justify-center p-4 relative min-w-0"
        style={{ backgroundColor: 'var(--bg)' }}
        onClick={(e) => {
          if (e.target === e.currentTarget) setSelectedId(null);
        }}
      >
        {editingBoardStripId && (
          <div
            className="nb-card-sm px-3 py-1.5 mb-2 flex items-center gap-2 font-mono-note text-[11px] shrink-0"
            style={{ backgroundColor: 'var(--bg-subtle)' }}
          >
            <span>Sedang mengedit strip dari Virtual Board</span>
            <button
              type="button"
              onClick={() => setEditingBoardStripId(null)}
              className="underline font-bold cursor-pointer"
            >
              Selesai
            </button>
          </div>
        )}

        {!hasAnyPhoto && (
          <div className="nb-card-sm px-3 py-1.5 mb-2 flex items-center gap-2 font-mono-note text-[11px] shrink-0">
            <span>Belum ada foto.</span>
            <button
              type="button"
              onClick={() => setActiveTab('booth')}
              className="underline font-bold cursor-pointer flex items-center gap-1"
            >
              <Camera className="w-3.5 h-3.5" />
              Ambil foto di Tab Booth
            </button>
          </div>
        )}

        <div
          className="nb-strip-frame"
          style={{
            width: geom.width * displayScale,
            height: geom.height * displayScale,
            boxShadow: '0 14px 32px rgba(0,0,0,0.16)',
            border: '2px solid var(--border)',
            flexShrink: 0,
          }}
        >
          <div
            style={{
              width: geom.width,
              height: geom.height,
              transform: `scale(${displayScale})`,
              transformOrigin: 'top left',
            }}
          >
          <Stage
            ref={stageRef}
            width={geom.width}
            height={geom.height}
            onMouseDown={(e) => {
              const clickedEmpty =
                e.target === e.target.getStage() ||
                e.target.name() === 'strip-bg' ||
                e.target.name() === 'strip-photo';
              if (clickedEmpty) setSelectedId(null);
            }}
          >
            <Layer>
              {/* Frame Background + Two-Tone Pattern */}
              <KonvaImage
                name="strip-bg"
                image={bgCanvas}
                x={0}
                y={0}
                width={geom.width}
                height={geom.height}
              />

              {/* Photo Slots */}
              {geom.slots.map((slot, i) => {
                const canvas = filteredCanvases[i];
                if (canvas) {
                  return (
                    <KonvaImage
                      key={i}
                      name="strip-photo"
                      image={canvas}
                      x={slot.x}
                      y={slot.y}
                      width={slot.w}
                      height={slot.h}
                    />
                  );
                }
                return (
                  <Rect
                    key={i}
                    name="strip-bg"
                    x={slot.x}
                    y={slot.y}
                    width={slot.w}
                    height={slot.h}
                    fill={isLightHex(frameColor) ? '#e8e4da' : '#2b2b2b'}
                  />
                );
              })}

              {/* Footer Monospace Label & Date */}
              {layout === 'frame-1' ? (
                <Text
                  name="strip-bg"
                  x={0}
                  y={geom.footerY + 10}
                  width={geom.width}
                  text={
                    label
                      ? showDate && dateText
                        ? `${label} · ${dateText}`
                        : label
                      : showDate
                      ? dateText
                      : ' '
                  }
                  fontFamily="IBM Plex Mono, monospace"
                  fontSize={10}
                  letterSpacing={2}
                  align="center"
                  opacity={0.78}
                  fill={footerTextColor}
                />
              ) : (
                <>
                  <Text
                    name="strip-bg"
                    x={0}
                    y={
                      geom.footerY +
                      (layout === 'polaroid'
                        ? showDate
                          ? 30
                          : 42
                        : showDate
                        ? 16
                        : 26)
                    }
                    width={geom.width}
                    text={label || ' '}
                    fontFamily="IBM Plex Mono, monospace"
                    fontSize={layout === 'polaroid' ? 18 : 16}
                    fontStyle="bold"
                    letterSpacing={3}
                    align="center"
                    fill={footerTextColor}
                  />
                  {showDate && (
                    <Text
                      name="strip-bg"
                      x={0}
                      y={geom.footerY + (layout === 'polaroid' ? 58 : 40)}
                      width={geom.width}
                      text={dateText}
                      fontFamily="IBM Plex Mono, monospace"
                      fontSize={layout === 'polaroid' ? 11 : 10}
                      letterSpacing={2}
                      align="center"
                      opacity={0.68}
                      fill={footerTextColor}
                    />
                  )}
                </>
              )}

              {/* Pixel Stickers */}
              {stripStickers.map((st: StripSticker) => {
                const stickerCanvas = renderPixelStickerCanvas(
                  st.stickerId,
                  st.color,
                  10
                );
                const w = stickerCanvas.width * 0.65;
                const h = stickerCanvas.height * 0.65;
                return (
                  <KonvaImage
                    key={st.id}
                    ref={(node) => {
                      stickerRefs.current[st.id] = node;
                    }}
                    image={stickerCanvas}
                    imageSmoothingEnabled={false}
                    x={st.x}
                    y={st.y}
                    width={w}
                    height={h}
                    offsetX={w / 2}
                    offsetY={h / 2}
                    scaleX={st.scale}
                    scaleY={st.scale}
                    rotation={st.rotation}
                    draggable
                    onClick={() => setSelectedId(st.id)}
                    onTap={() => setSelectedId(st.id)}
                    onDragEnd={(e) => {
                      updateStripSticker(st.id, {
                        x: e.target.x(),
                        y: e.target.y(),
                      });
                    }}
                    onTransformEnd={(e) => {
                      const node = e.target;
                      updateStripSticker(st.id, {
                        x: node.x(),
                        y: node.y(),
                        scale: Math.max(0.3, node.scaleX()),
                        rotation: node.rotation(),
                      });
                    }}
                  />
                );
              })}

              {/* Selection Transformer */}
              <Transformer
                ref={trRef}
                keepRatio
                rotateEnabled
                rotationSnaps={[0, 45, 90, 135, 180, -45, -90, -135]}
                enabledAnchors={[
                  'top-left',
                  'top-right',
                  'bottom-left',
                  'bottom-right',
                ]}
                borderStroke="#2563eb"
                borderStrokeWidth={2}
                anchorStroke="#2563eb"
                anchorFill="#ffffff"
                anchorSize={11}
                anchorCornerRadius={2}
                rotateAnchorOffset={26}
              />
            </Layer>
          </Stage>
          </div>
        </div>

        <p
          className="font-mono-note text-[10px] sm:text-[11px] mt-2 text-center shrink-0"
          style={{ color: 'var(--text-muted)' }}
        >
          Klik stiker untuk geser, ubah ukuran, putar, atau tekan Delete untuk hapus.
        </p>
      </main>

      {/* Right Panel: Pixel Stickers + Export / Pin */}
      <aside
        className="order-3 shrink-0 lg:h-full lg:overflow-y-auto p-4 flex flex-col justify-between gap-4 border-t-2 lg:border-t-0 lg:border-l-2 min-w-0"
        style={{
          backgroundColor: 'var(--surface)',
          borderColor: 'var(--border)',
        }}
      >
        <div className="space-y-4">
          <section className="space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="font-mono-note text-xs font-bold uppercase tracking-wider">
                Katalog Stiker
              </h3>
              {stripStickers.length > 0 && (
                <button
                  type="button"
                  onClick={clearStripStickers}
                  className="font-mono-note text-[10px] underline cursor-pointer"
                  style={{ color: 'var(--danger)' }}
                >
                  Hapus semua
                </button>
              )}
            </div>
            <StickerCatalog
              solidColor={stickerColor}
              columns={3}
              onSelect={(id) => addStripSticker(id, stickerColor)}
            />
          </section>

          {(!selectedSticker || !getStickerById(selectedSticker.stickerId).colorMap) && (
            <section className="space-y-2 pt-2 border-t" style={{ borderColor: 'var(--border-muted)' }}>
              <div className="flex items-center justify-between">
                <h3 className="font-mono-note text-[11px] font-bold uppercase tracking-wider">
                  Warna Stiker Solid
                </h3>
                <span
                  className="font-mono-note text-[10px]"
                  style={{ color: 'var(--text-muted)' }}
                >
                  {stickerColor.toUpperCase()}
                </span>
              </div>
              <StickerColorPicker
                compact
                value={stickerColor}
                onChange={(hex) => {
                  setStickerColor(hex);
                  if (selectedId) {
                    updateStripSticker(selectedId, { color: hex });
                  }
                }}
              />
            </section>
          )}

          {selectedSticker && (
            <section
              className="p-2.5 border-2 space-y-2.5"
              style={{
                backgroundColor: 'var(--bg)',
                borderColor: 'var(--border)',
              }}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono-note text-[11px] font-bold uppercase">
                  Rotasi Stiker
                </span>
                <span className="font-mono-note text-[11px] font-semibold">
                  {Math.round(selectedSticker.rotation)}°
                </span>
              </div>

              <input
                type="range"
                min={-180}
                max={180}
                step={1}
                value={Math.round(selectedSticker.rotation)}
                onChange={(e) =>
                  updateStripSticker(selectedSticker.id, {
                    rotation: Number(e.target.value),
                  })
                }
                className="w-full accent-current cursor-pointer"
              />

              <div className="grid grid-cols-3 gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    updateStripSticker(selectedSticker.id, {
                      rotation: selectedSticker.rotation - 15,
                    })
                  }
                  className="nb-btn py-1 flex items-center justify-center gap-1 font-mono-note text-[10px] font-bold cursor-pointer"
                  style={{ backgroundColor: 'var(--surface)' }}
                  title="Putar kiri 15°"
                >
                  <RotateCcw className="w-3 h-3" />
                  -15°
                </button>
                <button
                  type="button"
                  onClick={() =>
                    updateStripSticker(selectedSticker.id, { rotation: 0 })
                  }
                  className="nb-btn py-1 font-mono-note text-[10px] font-bold cursor-pointer"
                  style={{ backgroundColor: 'var(--surface)' }}
                  title="Reset sudut"
                >
                  0°
                </button>
                <button
                  type="button"
                  onClick={() =>
                    updateStripSticker(selectedSticker.id, {
                      rotation: selectedSticker.rotation + 15,
                    })
                  }
                  className="nb-btn py-1 flex items-center justify-center gap-1 font-mono-note text-[10px] font-bold cursor-pointer"
                  style={{ backgroundColor: 'var(--surface)' }}
                  title="Putar kanan 15°"
                >
                  +15°
                  <RotateCw className="w-3 h-3" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => removeStripSticker(selectedSticker.id)}
                className="nb-btn w-full py-2 flex items-center justify-center gap-2 font-mono-note text-xs font-bold cursor-pointer"
                style={{
                  backgroundColor: 'var(--danger)',
                  color: '#ffffff',
                }}
              >
                <Trash2 className="w-3.5 h-3.5" />
                Hapus Stiker Terpilih
              </button>
            </section>
          )}
        </div>

        {/* Finalize Actions */}
        <div
          className="space-y-2 pt-4 border-t-2"
          style={{ borderColor: 'var(--border-muted)' }}
        >
          {editingBoardStripId ? (
            <div className="space-y-1.5">
              <button
                type="button"
                onClick={() => void handlePinToBoard(true)}
                className="nb-btn w-full py-2.5 flex items-center justify-center gap-2 font-mono-note text-xs font-bold cursor-pointer"
                style={{
                  backgroundColor:
                    pinnedFeedback === 'updated'
                      ? 'var(--accent)'
                      : 'var(--highlight)',
                  color:
                    pinnedFeedback === 'updated'
                      ? 'var(--accent-text)'
                      : '#1f1e1c',
                }}
              >
                {pinnedFeedback === 'updated' ? (
                  <>
                    <Check className="w-4 h-4" />
                    Diperbarui di Board!
                  </>
                ) : (
                  <>
                    <Check className="w-4 h-4" />
                    Simpan Perubahan di Board
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => void handlePinToBoard(false)}
                className="nb-btn w-full py-1.5 flex items-center justify-center gap-1.5 font-mono-note text-[11px] font-semibold cursor-pointer"
                style={{ backgroundColor: 'var(--bg)' }}
              >
                <Pin className="w-3.5 h-3.5" />
                Pin sebagai Copy Baru
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => void handlePinToBoard(false)}
              className="nb-btn w-full py-2.5 flex items-center justify-center gap-2 font-mono-note text-xs font-bold cursor-pointer"
              style={{
                backgroundColor:
                  pinnedFeedback === 'pinned'
                    ? 'var(--accent)'
                    : 'var(--highlight)',
                color:
                  pinnedFeedback === 'pinned'
                    ? 'var(--accent-text)'
                    : '#1f1e1c',
              }}
            >
              {pinnedFeedback === 'pinned' ? (
                <>
                  <Check className="w-4 h-4" />
                  Tertempel di Board!
                </>
              ) : (
                <>
                  <Pin className="w-4 h-4" />
                  Pin to Board
                </>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={() => void handleDownload()}
            className="nb-btn w-full py-2.5 flex items-center justify-center gap-2 font-mono-note text-xs font-bold cursor-pointer"
            style={{
              backgroundColor: 'var(--accent)',
              color: 'var(--accent-text)',
            }}
          >
            <Download className="w-4 h-4" />
            Download Strip PNG
          </button>

          <button
            type="button"
            disabled={!hasAnyPhoto}
            onClick={() => setShowDownloadPhotos(true)}
            className="nb-btn w-full py-2 flex items-center justify-center gap-2 font-mono-note text-[11px] font-semibold cursor-pointer"
            style={{ backgroundColor: 'var(--bg)' }}
          >
            <Images className="w-3.5 h-3.5" />
            Download Foto Satuan
          </button>

          {(pinnedFeedback || editingBoardStripId) && (
            <button
              type="button"
              onClick={() => setActiveTab('board')}
              className="w-full py-1 font-mono-note text-[11px] underline font-semibold cursor-pointer text-center"
            >
              Buka Virtual Board →
            </button>
          )}
        </div>
      </aside>

      {showDownloadPhotos && (
        <DownloadPhotosModal
          photos={photos}
          filter={filter}
          onClose={() => setShowDownloadPhotos(false)}
        />
      )}
    </div>
  );
}
