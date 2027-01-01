import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Stage,
  Layer,
  Image as KonvaImage,
  Group,
  Text,
  Transformer,
} from 'react-konva';
import type Konva from 'konva';
import {
  Download,
  StickyNote,
  Trash2,
  ArrowUp,
  ArrowDown,
  Copy,
  ChevronsUp,
  ChevronsDown,
  Edit3,
  RotateCcw,
  RotateCw,
  Images,
} from 'lucide-react';
import { useNoteBoothStore } from '../../store/useNoteBoothStore';
import {
  getStickerById,
  renderPixelStickerCanvas,
  STICKER_COLORS,
} from '../../lib/stickers';
import { StickerColorPicker } from '../common/StickerColorPicker';
import { StickerCatalog } from '../common/StickerCatalog';
import { DownloadPhotosModal } from '../common/DownloadPhotosModal';
import { MEMO_PRESETS, TAPE_PRESETS } from '../../lib/patterns';
import { downloadDataUrl } from '../../lib/export';
import {
  drawBoardBackground,
  renderMemoCanvas,
  renderTapeCanvas,
} from './boardRenderers';
import {
  BoardBackground,
  BoardItem,
  MemoBoardItem,
  MemoPattern,
} from '../../types';

const BOARD_W = 1120;
const BOARD_H = 680;

const BG_OPTIONS: { id: BoardBackground; label: string }[] = [
  { id: 'dots', label: 'Dot' },
  { id: 'grid', label: 'Grid' },
  { id: 'solid', label: 'Polos' },
  { id: 'cork', label: 'Cork' },
];

const MEMO_PATTERN_OPTIONS: { id: MemoPattern; label: string }[] = [
  { id: 'lined', label: 'Garis' },
  { id: 'grid', label: 'Grid' },
  { id: 'dots', label: 'Dot' },
  { id: 'solid', label: 'Polos' },
];

const BG_COLORS = ['#f5f1e6', '#ffffff', '#e4e4e7', '#fce7f3', '#dbeafe', '#1e1e22'];

const makeId = () =>
  typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `item_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

function StripImageNode({
  item,
  onSelect,
  onDblClick,
  onUpdate,
  registerRef,
}: {
  item: Extract<BoardItem, { type: 'strip' }>;
  onSelect: () => void;
  onDblClick?: () => void;
  onUpdate: (patch: Partial<BoardItem>) => void;
  registerRef: (node: Konva.Node | null) => void;
}) {
  const [img, setImg] = useState<HTMLImageElement | null>(null);

  useEffect(() => {
    const el = new window.Image();
    el.onload = () => setImg(el);
    el.src = item.src;
  }, [item.src]);

  if (!img) return null;

  return (
    <KonvaImage
      ref={registerRef}
      image={img}
      x={item.x}
      y={item.y}
      width={item.width}
      height={item.height}
      scaleX={item.scaleX}
      scaleY={item.scaleY}
      rotation={item.rotation}
      shadowColor="rgba(0,0,0,0.22)"
      shadowBlur={14}
      shadowOffset={{ x: 4, y: 6 }}
      draggable
      onClick={onSelect}
      onTap={onSelect}
      onDblClick={onDblClick}
      onDragEnd={(e) => onUpdate({ x: e.target.x(), y: e.target.y() })}
      onTransformEnd={(e) => {
        const node = e.target;
        onUpdate({
          x: node.x(),
          y: node.y(),
          scaleX: node.scaleX(),
          scaleY: node.scaleY(),
          rotation: node.rotation(),
        });
      }}
    />
  );
}

export function BoardTab() {
  const items = useNoteBoothStore((s) => s.boardItems);
  const background = useNoteBoothStore((s) => s.boardBackground);
  const bgColor = useNoteBoothStore((s) => s.boardBgColor);
  const selectedId = useNoteBoothStore((s) => s.selectedBoardItemId);
  const setBoardBackground = useNoteBoothStore((s) => s.setBoardBackground);
  const setBoardBgColor = useNoteBoothStore((s) => s.setBoardBgColor);
  const setSelectedId = useNoteBoothStore((s) => s.setSelectedBoardItemId);
  const addItem = useNoteBoothStore((s) => s.addBoardItem);
  const updateItem = useNoteBoothStore((s) => s.updateBoardItem);
  const removeItem = useNoteBoothStore((s) => s.removeBoardItem);
  const duplicateItem = useNoteBoothStore((s) => s.duplicateBoardItem);
  const bringForward = useNoteBoothStore((s) => s.bringItemForward);
  const sendBackward = useNoteBoothStore((s) => s.sendItemBackward);
  const bringToFront = useNoteBoothStore((s) => s.bringItemToFront);
  const sendToBack = useNoteBoothStore((s) => s.sendItemToBack);
  const clearBoard = useNoteBoothStore((s) => s.clearBoard);
  const loadStripSnapshot = useNoteBoothStore((s) => s.loadStripSnapshot);

  const [stickerColor, setStickerColor] = useState(STICKER_COLORS[0]);
  const [memoPattern, setMemoPattern] = useState<MemoPattern>('lined');
  const [editingMemoId, setEditingMemoId] = useState<string | null>(null);
  const [stageScale, setStageScale] = useState(0.85);
  const [downloadPhotosItem, setDownloadPhotosItem] = useState<
    Extract<BoardItem, { type: 'strip' }> | null
  >(null);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<Konva.Stage | null>(null);
  const trRef = useRef<Konva.Transformer | null>(null);
  const nodeRefs = useRef<Record<string, Konva.Node | null>>({});

  // Fit board smoothly inside available desktop area on every resize
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const updateScale = () => {
      const padX = 32;
      const padY = 84;
      const availW = Math.max(200, el.clientWidth - padX);
      const availH = Math.max(180, el.clientHeight - padY);
      const sx = availW / BOARD_W;
      const sy = availH / BOARD_H;
      setStageScale(Math.max(0.28, Math.min(1.05, Math.min(sx, sy))));
    };
    updateScale();
    const ro = new ResizeObserver(updateScale);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const bgCanvas = useMemo(
    () => drawBoardBackground(BOARD_W, BOARD_H, background, bgColor),
    [background, bgColor]
  );

  // Sync Transformer
  useEffect(() => {
    const tr = trRef.current;
    if (!tr) return;
    if (selectedId && !editingMemoId && nodeRefs.current[selectedId]) {
      tr.nodes([nodeRefs.current[selectedId]!]);
    } else {
      tr.nodes([]);
    }
    tr.getLayer()?.batchDraw();
  }, [selectedId, editingMemoId, items]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (editingMemoId) return;
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (!selectedId) return;

      if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        removeItem(selectedId);
      } else if (e.key === ']') {
        e.preventDefault();
        bringForward(selectedId);
      } else if (e.key === '[') {
        e.preventDefault();
        sendBackward(selectedId);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedId, editingMemoId, removeItem, bringForward, sendBackward]);

  const selectedItem = items.find((i) => i.id === selectedId) ?? null;
  const editingMemo = items.find(
    (i): i is MemoBoardItem => i.id === editingMemoId && i.type === 'memo'
  );

  const handleAddMemo = (bg: string, textColor: string) => {
    addItem({
      id: makeId(),
      type: 'memo',
      x: 180 + Math.random() * 260,
      y: 120 + Math.random() * 180,
      rotation: (Math.random() - 0.5) * 6,
      scaleX: 1,
      scaleY: 1,
      text: 'Catatan Studio\nTulis kenangan atau catatanmu di sini...',
      bgColor: bg,
      textColor,
      pattern: memoPattern,
      width: 235,
      height: 165,
    });
  };

  const handleAddSticker = (stickerId: string) => {
    addItem({
      id: makeId(),
      type: 'sticker',
      x: 320 + Math.random() * 320,
      y: 160 + Math.random() * 240,
      rotation: (Math.random() - 0.5) * 14,
      scaleX: 1,
      scaleY: 1,
      stickerId,
      color: stickerColor,
      size: 64,
    });
  };

  const handleAddTape = (preset: (typeof TAPE_PRESETS)[number]) => {
    addItem({
      id: makeId(),
      type: 'tape',
      x: 240 + Math.random() * 380,
      y: 80 + Math.random() * 200,
      rotation: (Math.random() - 0.5) * 30,
      scaleX: 1,
      scaleY: 1,
      primaryColor: preset.primary,
      secondaryColor: preset.secondary,
      pattern: preset.pattern,
      width: 112,
      height: 30,
    });
  };

  const handleSaveBoard = async () => {
    const stage = stageRef.current;
    if (!stage) return;
    setEditingMemoId(null);
    const prev = selectedId;
    setSelectedId(null);
    await new Promise((r) => window.requestAnimationFrame(() => window.requestAnimationFrame(r)));
    const url = stage.toDataURL({ pixelRatio: 2 });
    setSelectedId(prev);
    downloadDataUrl(url, `notebooth-board-${Date.now()}.png`);
  };

  return (
    <div className="h-full overflow-y-auto lg:overflow-hidden flex flex-col lg:grid lg:grid-cols-[245px_1fr] xl:grid-cols-[270px_1fr]">
      {/* Left Sidebar: Add Elements & Board Style */}
      <aside
        className="order-2 lg:order-1 shrink-0 lg:h-full lg:overflow-y-auto p-4 space-y-4 border-t-2 lg:border-t-0 lg:border-r-2 min-w-0"
        style={{
          backgroundColor: 'var(--surface)',
          borderColor: 'var(--border)',
        }}
      >
        {/* Memo */}
        <section className="space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <StickyNote className="w-3.5 h-3.5" />
              <h3 className="font-mono-note text-xs font-bold uppercase tracking-wider">
                Kertas Catatan
              </h3>
            </div>
            {selectedItem?.type === 'memo' && (
              <span
                className="font-mono-note text-[9px] font-bold uppercase"
                style={{ color: 'var(--text-muted)' }}
              >
                Edit Aktif
              </span>
            )}
          </div>
          <div className="grid grid-cols-4 gap-1">
            {MEMO_PATTERN_OPTIONS.map((mp) => {
              const active =
                (selectedItem?.type === 'memo'
                  ? selectedItem.pattern ?? 'lined'
                  : memoPattern) === mp.id;
              return (
                <button
                  key={mp.id}
                  type="button"
                  onClick={() => {
                    setMemoPattern(mp.id);
                    if (selectedItem?.type === 'memo') {
                      updateItem(selectedItem.id, { pattern: mp.id });
                    }
                  }}
                  className="nb-btn py-1 font-mono-note text-[10px] font-bold cursor-pointer"
                  style={{
                    backgroundColor: active ? 'var(--highlight)' : 'var(--bg)',
                    color: active ? '#1f1e1c' : 'var(--text)',
                  }}
                >
                  {mp.label}
                </button>
              );
            })}
          </div>
          {selectedItem?.type === 'memo' && (
            <p
              className="font-mono-note text-[9.5px]"
              style={{ color: 'var(--text-muted)' }}
            >
              Klik warna di bawah untuk mengubah warna memo terpilih:
            </p>
          )}
          <div className="grid grid-cols-3 gap-1.5">
            {MEMO_PRESETS.map((m) => {
              const isSelectedColor =
                selectedItem?.type === 'memo' &&
                selectedItem.bgColor.toLowerCase() === m.bg.toLowerCase();
              return (
                <button
                  key={m.label}
                  type="button"
                  onClick={() => {
                    if (selectedItem?.type === 'memo') {
                      updateItem(selectedItem.id, {
                        bgColor: m.bg,
                        textColor: m.text,
                      });
                    } else {
                      handleAddMemo(m.bg, m.text);
                    }
                  }}
                  className="nb-btn py-2 px-1 text-center font-mono-note text-[10px] font-bold cursor-pointer"
                  style={{
                    backgroundColor: m.bg,
                    color: m.text,
                    boxShadow: isSelectedColor
                      ? '0 0 0 2px var(--surface), 0 0 0 4px var(--accent)'
                      : undefined,
                  }}
                >
                  {selectedItem?.type === 'memo' ? m.label : `+ ${m.label}`}
                </button>
              );
            })}
          </div>
          {selectedItem?.type === 'memo' && (
            <button
              type="button"
              onClick={() => handleAddMemo(MEMO_PRESETS[0].bg, MEMO_PRESETS[0].text)}
              className="nb-btn w-full py-1.5 font-mono-note text-[10px] font-bold cursor-pointer"
              style={{ backgroundColor: 'var(--bg)' }}
            >
              + Tambah Memo Baru
            </button>
          )}
        </section>

        {/* Washi Tape Two-Tone */}
        <section className="space-y-2">
          <h3 className="font-mono-note text-xs font-bold uppercase tracking-wider">
            Selotip Two-Tone
          </h3>
          <div className="grid grid-cols-2 gap-1.5 max-h-[210px] overflow-y-auto pr-0.5">
            {TAPE_PRESETS.map((t) => {
              const previewUrl = renderTapeCanvas(
                96,
                26,
                t.primary,
                t.secondary,
                t.pattern
              ).toDataURL();
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => handleAddTape(t)}
                  className="nb-btn p-1.5 flex flex-col items-center gap-1 cursor-pointer"
                  style={{ backgroundColor: 'var(--bg)' }}
                >
                  <img
                    src={previewUrl}
                    alt={t.label}
                    className="w-full h-5 object-cover"
                  />
                  <span className="font-mono-note text-[9px] font-semibold">
                    {t.label}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Pixel Stickers */}
        <section className="space-y-2">
          <h3 className="font-mono-note text-xs font-bold uppercase tracking-wider">
            Katalog Stiker
          </h3>
          <StickerCatalog
            solidColor={stickerColor}
            columns={4}
            onSelect={handleAddSticker}
          />
          {(!selectedItem ||
            (selectedItem.type === 'sticker' &&
              !getStickerById(selectedItem.stickerId).colorMap)) && (
            <div className="space-y-1 pt-2 border-t" style={{ borderColor: 'var(--border-muted)' }}>
              <div className="flex items-center justify-between">
                <span
                  className="font-mono-note text-[9.5px] font-bold uppercase"
                  style={{ color: 'var(--text-muted)' }}
                >
                  Warna Solid
                </span>
                <span
                  className="font-mono-note text-[9px]"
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
                  if (selectedItem?.type === 'sticker') {
                    updateItem(selectedItem.id, { color: hex });
                  }
                }}
              />
            </div>
          )}
        </section>

        {/* Board Background */}
        <section className="space-y-2 border-t-2 pt-4" style={{ borderColor: 'var(--border-muted)' }}>
          <h3 className="font-mono-note text-xs font-bold uppercase tracking-wider">
            Tekstur Papan
          </h3>
          <div className="grid grid-cols-4 gap-1.5">
            {BG_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setBoardBackground(opt.id)}
                className="nb-btn py-1.5 font-mono-note text-[10px] font-bold cursor-pointer"
                style={{
                  backgroundColor:
                    background === opt.id ? 'var(--accent)' : 'var(--bg)',
                  color:
                    background === opt.id ? 'var(--accent-text)' : 'var(--text)',
                }}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {background !== 'cork' && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {BG_COLORS.map((hex) => {
                const active = bgColor === hex;
                return (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => setBoardBgColor(hex)}
                    className={`nb-swatch ${active ? 'nb-swatch-active' : ''} w-6 h-6 border-2 cursor-pointer`}
                    style={{
                      backgroundColor: hex,
                      borderColor: 'var(--border)',
                    }}
                  />
                );
              })}
            </div>
          )}
        </section>

        {/* Board Actions */}
        <section className="space-y-2 border-t-2 pt-4" style={{ borderColor: 'var(--border-muted)' }}>
          <button
            type="button"
            onClick={() => void handleSaveBoard()}
            className="nb-btn w-full py-2.5 flex items-center justify-center gap-2 font-mono-note text-xs font-bold cursor-pointer"
            style={{
              backgroundColor: 'var(--accent)',
              color: 'var(--accent-text)',
            }}
          >
            <Download className="w-4 h-4" />
            Save Board (PNG)
          </button>

          {items.length > 0 && (
            <button
              type="button"
              onClick={() => {
                if (window.confirm('Bersihkan semua elemen di papan?')) {
                  clearBoard();
                }
              }}
              className="w-full py-1.5 font-mono-note text-[11px] underline cursor-pointer"
              style={{ color: 'var(--danger)' }}
            >
              Bersihkan Papan
            </button>
          )}
        </section>
      </aside>

      {/* Main Canvas Area */}
      <main
        ref={containerRef}
        className="order-1 lg:order-2 shrink-0 h-[360px] sm:h-[440px] lg:h-full lg:min-h-0 overflow-hidden flex flex-col items-center justify-center relative p-3 min-w-0"
        style={{ backgroundColor: 'var(--bg)' }}
        onMouseDown={(e) => {
          if (e.target === e.currentTarget) {
            setSelectedId(null);
            setEditingMemoId(null);
          }
        }}
      >
        {/* Floating toolbar when an item is selected */}
        {selectedItem && !editingMemoId && (
          <div className="nb-card-sm mb-2 z-20 px-2.5 py-1.5 flex flex-wrap items-center justify-center gap-1.5 max-w-full shrink-0">
            {selectedItem.type === 'strip' && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    downloadDataUrl(
                      selectedItem.src,
                      `notebooth-strip-${Date.now()}.png`
                    )
                  }
                  className="nb-btn px-2 py-1 flex items-center gap-1 font-mono-note text-[10px] font-bold cursor-pointer"
                  style={{
                    backgroundColor: 'var(--accent)',
                    color: 'var(--accent-text)',
                  }}
                  title="Download photostrip PNG ini"
                >
                  <Download className="w-3 h-3" />
                  Download
                </button>
                <button
                  type="button"
                  disabled={!selectedItem.stripSnapshot}
                  onClick={() => {
                    if (selectedItem.stripSnapshot) {
                      loadStripSnapshot(
                        selectedItem.stripSnapshot,
                        selectedItem.id
                      );
                    }
                  }}
                  className="nb-btn px-2 py-1 flex items-center gap-1 font-mono-note text-[10px] font-bold cursor-pointer"
                  style={{
                    backgroundColor: 'var(--highlight)',
                    color: '#1f1e1c',
                  }}
                  title={
                    selectedItem.stripSnapshot
                      ? 'Edit ulang photostrip ini di Tab 2 (atau klik 2× strip)'
                      : 'Strip lama belum menyimpan data edit — pin ulang dari Tab 2'
                  }
                >
                  <Edit3 className="w-3 h-3" />
                  Edit Strip
                </button>
                <button
                  type="button"
                  disabled={!selectedItem.stripSnapshot}
                  onClick={() => {
                    if (selectedItem.stripSnapshot) {
                      setDownloadPhotosItem(selectedItem);
                    }
                  }}
                  className="nb-btn px-2 py-1 flex items-center gap-1 font-mono-note text-[10px] font-bold cursor-pointer"
                  style={{ backgroundColor: 'var(--bg)' }}
                  title={
                    selectedItem.stripSnapshot
                      ? 'Download foto satuan tanpa strip'
                      : 'Strip lama belum menyimpan foto terpisah — pin ulang dari Tab 2'
                  }
                >
                  <Images className="w-3 h-3" />
                  Foto
                </button>
              </>
            )}
            {selectedItem.type === 'memo' && (
              <button
                type="button"
                onClick={() => setEditingMemoId(selectedItem.id)}
                className="nb-btn px-2 py-1 flex items-center gap-1 font-mono-note text-[10px] font-bold cursor-pointer"
                style={{ backgroundColor: 'var(--highlight)', color: '#1f1e1c' }}
                title="Edit isi memo"
              >
                <Edit3 className="w-3 h-3" />
                Edit Teks
              </button>
            )}
            <ToolbarBtn
              title="Putar kiri 15°"
              onClick={() =>
                updateItem(selectedItem.id, {
                  rotation: selectedItem.rotation - 15,
                })
              }
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </ToolbarBtn>
            <input
              type="range"
              min={-180}
              max={180}
              step={1}
              value={Math.round(((selectedItem.rotation + 180) % 360 + 360) % 360 - 180)}
              onChange={(e) =>
                updateItem(selectedItem.id, { rotation: Number(e.target.value) })
              }
              className="w-20 accent-current cursor-pointer"
              title="Atur sudut rotasi"
            />
            <span className="font-mono-note text-[10px] font-bold w-8 text-center">
              {Math.round(selectedItem.rotation)}°
            </span>
            <ToolbarBtn
              title="Putar kanan 15°"
              onClick={() =>
                updateItem(selectedItem.id, {
                  rotation: selectedItem.rotation + 15,
                })
              }
            >
              <RotateCw className="w-3.5 h-3.5" />
            </ToolbarBtn>
            <div
              className="w-px h-5 mx-0.5"
              style={{ backgroundColor: 'var(--border-muted)' }}
            />
            <ToolbarBtn
              title="Bawa paling depan"
              onClick={() => bringToFront(selectedItem.id)}
            >
              <ChevronsUp className="w-3.5 h-3.5" />
            </ToolbarBtn>
            <ToolbarBtn
              title="Naikkan layer (])"
              onClick={() => bringForward(selectedItem.id)}
            >
              <ArrowUp className="w-3.5 h-3.5" />
            </ToolbarBtn>
            <ToolbarBtn
              title="Turunkan layer ([)"
              onClick={() => sendBackward(selectedItem.id)}
            >
              <ArrowDown className="w-3.5 h-3.5" />
            </ToolbarBtn>
            <ToolbarBtn
              title="Kirim paling belakang"
              onClick={() => sendToBack(selectedItem.id)}
            >
              <ChevronsDown className="w-3.5 h-3.5" />
            </ToolbarBtn>
            <ToolbarBtn
              title="Duplikat"
              onClick={() => duplicateItem(selectedItem.id)}
            >
              <Copy className="w-3.5 h-3.5" />
            </ToolbarBtn>
            <ToolbarBtn
              title="Hapus (Delete)"
              danger
              onClick={() => removeItem(selectedItem.id)}
            >
              <Trash2 className="w-3.5 h-3.5" />
            </ToolbarBtn>
          </div>
        )}

        {/* Scaled Konva Board */}
        <div
          className="relative nb-board-frame"
          style={{
            width: BOARD_W * stageScale,
            height: BOARD_H * stageScale,
            border: '2px solid var(--border)',
            boxShadow: 'var(--shadow)',
          }}
        >
          <div
            style={{
              width: BOARD_W,
              height: BOARD_H,
              transform: `scale(${stageScale})`,
              transformOrigin: 'top left',
            }}
          >
            <Stage
              ref={stageRef}
              width={BOARD_W}
              height={BOARD_H}
              onMouseDown={(e) => {
                if (
                  e.target === e.target.getStage() ||
                  e.target.name() === 'board-bg'
                ) {
                  setSelectedId(null);
                  setEditingMemoId(null);
                }
              }}
            >
              <Layer>
                <KonvaImage
                  name="board-bg"
                  image={bgCanvas}
                  x={0}
                  y={0}
                  width={BOARD_W}
                  height={BOARD_H}
                />

                {items.map((item) => {
                  if (item.type === 'strip') {
                    return (
                      <StripImageNode
                        key={item.id}
                        item={item}
                        onSelect={() => {
                          setEditingMemoId(null);
                          setSelectedId(item.id);
                        }}
                        onDblClick={() => {
                          if (item.stripSnapshot) {
                            loadStripSnapshot(item.stripSnapshot, item.id);
                          }
                        }}
                        onUpdate={(patch) => updateItem(item.id, patch)}
                        registerRef={(node) => {
                          nodeRefs.current[item.id] = node;
                        }}
                      />
                    );
                  }

                  if (item.type === 'memo') {
                    const memoCanvas = renderMemoCanvas(
                      item.width,
                      item.height,
                      item.bgColor,
                      item.textColor,
                      item.pattern ?? 'lined'
                    );
                    return (
                      <Group
                        key={item.id}
                        ref={(node) => {
                          nodeRefs.current[item.id] = node;
                        }}
                        x={item.x}
                        y={item.y}
                        scaleX={item.scaleX}
                        scaleY={item.scaleY}
                        rotation={item.rotation}
                        draggable
                        onClick={() => setSelectedId(item.id)}
                        onTap={() => setSelectedId(item.id)}
                        onDblClick={() => {
                          setSelectedId(item.id);
                          setEditingMemoId(item.id);
                        }}
                        onDragEnd={(e) =>
                          updateItem(item.id, {
                            x: e.target.x(),
                            y: e.target.y(),
                          })
                        }
                        onTransformEnd={(e) => {
                          const node = e.target;
                          updateItem(item.id, {
                            x: node.x(),
                            y: node.y(),
                            scaleX: node.scaleX(),
                            scaleY: node.scaleY(),
                            rotation: node.rotation(),
                          });
                        }}
                      >
                        <KonvaImage
                          image={memoCanvas}
                          x={0}
                          y={0}
                          width={item.width}
                          height={item.height}
                          shadowColor="rgba(0,0,0,0.16)"
                          shadowBlur={10}
                          shadowOffset={{ x: 2, y: 4 }}
                        />
                        {editingMemoId !== item.id && (
                          <Text
                            x={14}
                            y={36}
                            width={item.width - 28}
                            height={item.height - 44}
                            text={item.text}
                            fontFamily="IBM Plex Mono, monospace"
                            fontSize={12.5}
                            lineHeight={1.55}
                            fill={item.textColor}
                            wrap="word"
                          />
                        )}
                      </Group>
                    );
                  }

                  if (item.type === 'sticker') {
                    const canvas = renderPixelStickerCanvas(
                      item.stickerId,
                      item.color,
                      10
                    );
                    const aspect = canvas.width / canvas.height;
                    const w = aspect >= 1 ? item.size : item.size * aspect;
                    const h = aspect >= 1 ? item.size / aspect : item.size;
                    return (
                      <KonvaImage
                        key={item.id}
                        ref={(node) => {
                          nodeRefs.current[item.id] = node;
                        }}
                        image={canvas}
                        imageSmoothingEnabled={false}
                        x={item.x}
                        y={item.y}
                        width={w}
                        height={h}
                        scaleX={item.scaleX}
                        scaleY={item.scaleY}
                        rotation={item.rotation}
                        draggable
                        onClick={() => {
                          setEditingMemoId(null);
                          setSelectedId(item.id);
                        }}
                        onTap={() => setSelectedId(item.id)}
                        onDragEnd={(e) =>
                          updateItem(item.id, {
                            x: e.target.x(),
                            y: e.target.y(),
                          })
                        }
                        onTransformEnd={(e) => {
                          const node = e.target;
                          updateItem(item.id, {
                            x: node.x(),
                            y: node.y(),
                            scaleX: node.scaleX(),
                            scaleY: node.scaleY(),
                            rotation: node.rotation(),
                          });
                        }}
                      />
                    );
                  }

                  // Tape
                  const tapeCanvas = renderTapeCanvas(
                    item.width,
                    item.height,
                    item.primaryColor,
                    item.secondaryColor,
                    item.pattern
                  );
                  return (
                    <KonvaImage
                      key={item.id}
                      ref={(node) => {
                        nodeRefs.current[item.id] = node;
                      }}
                      image={tapeCanvas}
                      x={item.x}
                      y={item.y}
                      width={item.width}
                      height={item.height}
                      scaleX={item.scaleX}
                      scaleY={item.scaleY}
                      rotation={item.rotation}
                      draggable
                      onClick={() => {
                        setEditingMemoId(null);
                        setSelectedId(item.id);
                      }}
                      onTap={() => setSelectedId(item.id)}
                      onDragEnd={(e) =>
                        updateItem(item.id, {
                          x: e.target.x(),
                          y: e.target.y(),
                        })
                      }
                      onTransformEnd={(e) => {
                        const node = e.target;
                        updateItem(item.id, {
                          x: node.x(),
                          y: node.y(),
                          scaleX: node.scaleX(),
                          scaleY: node.scaleY(),
                          rotation: node.rotation(),
                        });
                      }}
                    />
                  );
                })}

                <Transformer
                  ref={trRef}
                  rotateEnabled
                  rotationSnaps={[0, 45, 90, 135, 180, -45, -90, -135]}
                  borderStroke="#2563eb"
                  borderStrokeWidth={2}
                  anchorStroke="#2563eb"
                  anchorFill="#ffffff"
                  anchorSize={11}
                  anchorCornerRadius={2}
                  rotateAnchorOffset={28}
                />
              </Layer>
            </Stage>

            {/* Inline Memo Textarea Overlay */}
            {editingMemo && (
              <textarea
                autoFocus
                value={editingMemo.text}
                onChange={(e) =>
                  updateItem(editingMemo.id, { text: e.target.value })
                }
                onBlur={() => setEditingMemoId(null)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') setEditingMemoId(null);
                }}
                className="font-mono-note outline-none resize-none"
                style={{
                  position: 'absolute',
                  left: editingMemo.x,
                  top: editingMemo.y,
                  width: editingMemo.width * editingMemo.scaleX,
                  height: editingMemo.height * editingMemo.scaleY,
                  transform: `rotate(${editingMemo.rotation}deg)`,
                  transformOrigin: 'top left',
                  backgroundColor: editingMemo.bgColor,
                  color: editingMemo.textColor,
                  padding: '36px 14px 10px 14px',
                  fontSize: '12.5px',
                  lineHeight: 1.55,
                  border: '2px solid #2563eb',
                  boxShadow: '0 6px 20px rgba(0,0,0,0.2)',
                }}
              />
            )}
          </div>
        </div>

        <p
          className="font-mono-note text-[11px] mt-2"
          style={{ color: 'var(--text-muted)' }}
        >
          Auto-save aktif di browser · Klik 2× memo/strip untuk edit · Shortcut: [ ] layer, Delete hapus
        </p>
      </main>

      {downloadPhotosItem?.stripSnapshot && (
        <DownloadPhotosModal
          photos={downloadPhotosItem.stripSnapshot.photos}
          filter={downloadPhotosItem.stripSnapshot.filter}
          onClose={() => setDownloadPhotosItem(null)}
        />
      )}
    </div>
  );
}

function ToolbarBtn({
  title,
  onClick,
  danger,
  children,
}: {
  title: string;
  onClick: () => void;
  danger?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      title={title}
      onClick={onClick}
      className="nb-btn p-1.5 cursor-pointer"
      style={{
        backgroundColor: danger ? 'var(--danger)' : 'var(--bg)',
        color: danger ? '#ffffff' : 'var(--text)',
      }}
    >
      {children}
    </button>
  );
}
