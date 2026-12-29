import { useState } from 'react';
import {
  PIXEL_STICKERS,
  renderPixelStickerDataUrl,
  STICKER_CATEGORIES,
  StickerCategory,
} from '../../lib/stickers';
import { useNoteBoothStore } from '../../store/useNoteBoothStore';

interface StickerCatalogProps {
  solidColor?: string;
  onSelect: (stickerId: string) => void;
  columns?: 3 | 4;
}

export function StickerCatalog({
  onSelect,
  columns = 3,
}: StickerCatalogProps) {
  const [category, setCategory] = useState<'semua' | StickerCategory>('semua');
  const theme = useNoteBoothStore((s) => s.settings.theme);
  const previewInk = theme === 'darkroom' ? '#f4f4f5' : '#1f1e1c';

  const filtered =
    category === 'semua'
      ? PIXEL_STICKERS
      : PIXEL_STICKERS.filter((s) => s.category === category);

  return (
    <div className="space-y-2.5">
      {/* Category Pills */}
      <div className="flex flex-wrap gap-1">
        {STICKER_CATEGORIES.map((cat) => {
          const active = category === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(cat.id)}
              className="nb-btn px-2 py-1 font-mono-note text-[9.5px] font-bold cursor-pointer"
              style={{
                backgroundColor: active ? 'var(--bg-subtle)' : 'var(--bg)',
                color: 'var(--text)',
                outline: active ? '1.5px solid var(--accent)' : 'none',
                outlineOffset: '0px',
              }}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* Sticker Grid */}
      <div
        className={`grid ${
          columns === 4 ? 'grid-cols-4' : 'grid-cols-3'
        } gap-1.5 max-h-[280px] overflow-y-auto pr-0.5`}
      >
        {filtered.map((st) => {
          const thumb = renderPixelStickerDataUrl(st.id, previewInk, 5);
          return (
            <button
              key={st.id}
              type="button"
              onClick={() => onSelect(st.id)}
              className="nb-btn p-1.5 flex flex-col items-center gap-1 cursor-pointer"
              style={{ backgroundColor: 'var(--surface)' }}
              title={`Tambah ${st.name}`}
            >
              <img
                src={thumb}
                alt={st.name}
                className={`${
                  columns === 4 ? 'w-7 h-7' : 'w-8 h-8'
                } object-contain pixelated`}
              />
              {columns === 3 && (
                <span className="font-mono-note text-[8.5px] font-semibold leading-tight text-center truncate w-full">
                  {st.name}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
