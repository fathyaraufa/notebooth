import { useMemo, useState } from 'react';
import { Check, Download, X } from 'lucide-react';
import { PhotoFilter } from '../../types';
import { applyFilterToCanvas, getFilterCss, getFilterOption } from '../../lib/filters';
import { downloadDataUrl } from '../../lib/export';

interface DownloadPhotosModalProps {
  photos: (string | null)[];
  filter: PhotoFilter;
  onClose: () => void;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

export function DownloadPhotosModal({
  photos,
  filter,
  onClose,
}: DownloadPhotosModalProps) {
  const filledEntries = useMemo(
    () =>
      photos
        .map((src, idx) => ({ idx, src }))
        .filter((item): item is { idx: number; src: string } => Boolean(item.src)),
    [photos]
  );

  const [selected, setSelected] = useState<number[]>(() =>
    filledEntries.map((item) => item.idx)
  );
  const [applyFilter, setApplyFilter] = useState(filter !== 'normal');
  const [downloading, setDownloading] = useState(false);

  const filterCss = applyFilter ? getFilterCss(filter) : 'none';
  const filterLabel = getFilterOption(filter).label;
  const allSelected =
    filledEntries.length > 0 && selected.length === filledEntries.length;

  const toggleOne = (idx: number) => {
    setSelected((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  };

  const toggleAll = () => {
    if (allSelected) {
      setSelected([]);
    } else {
      setSelected(filledEntries.map((e) => e.idx));
    }
  };

  const handleDownloadSelected = async () => {
    if (selected.length === 0 || downloading) return;
    setDownloading(true);
    try {
      const toDownload = filledEntries.filter((e) => selected.includes(e.idx));
      for (let i = 0; i < toDownload.length; i++) {
        const entry = toDownload[i];
        let outUrl = entry.src;

        if (applyFilter && filter !== 'normal') {
          const img = await loadImage(entry.src);
          const canvas = applyFilterToCanvas(img, filter, 960, 720, false);
          outUrl = canvas.toDataURL('image/png');
        } else {
          // Ensure clean high-res 4:3 PNG even if source is JPEG data URL
          const img = await loadImage(entry.src);
          const canvas = applyFilterToCanvas(img, 'normal', 960, 720, false);
          outUrl = canvas.toDataURL('image/png');
        }

        const num = String(entry.idx + 1).padStart(2, '0');
        downloadDataUrl(outUrl, `notebooth-foto-${num}.png`);

        // Tiny gap so browsers don't suppress consecutive downloads
        if (i < toDownload.length - 1) {
          await new Promise((r) => window.setTimeout(r, 220));
        }
      }
      onClose();
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}
      onClick={onClose}
    >
      <div
        className="nb-card w-full max-w-lg p-5 space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="font-mono-note font-bold text-base">
              Download Foto Satuan
            </h2>
            <p
              className="font-mono-note text-[11px]"
              style={{ color: 'var(--text-muted)' }}
            >
              Unduh foto tanpa bingkai strip — pilih satu atau semua
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="nb-btn p-1.5 cursor-pointer"
            style={{ backgroundColor: 'var(--bg)' }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Select all & filter toggle */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={toggleAll}
            className="nb-btn px-3 py-1.5 font-mono-note text-[11px] font-semibold cursor-pointer"
            style={{ backgroundColor: 'var(--bg)' }}
          >
            {allSelected ? 'Batal Pilih Semua' : 'Pilih Semua'} ({selected.length}/{filledEntries.length})
          </button>

          {filter !== 'normal' && (
            <button
              type="button"
              onClick={() => setApplyFilter(!applyFilter)}
              className="nb-btn px-3 py-1.5 font-mono-note text-[11px] font-semibold cursor-pointer"
              style={{
                backgroundColor: applyFilter ? 'var(--highlight)' : 'var(--bg)',
                color: applyFilter ? '#1f1e1c' : 'var(--text)',
              }}
            >
              Filter ({filterLabel}): {applyFilter ? 'ON' : 'OFF'}
            </button>
          )}
        </div>

        {/* Photo selection grid */}
        {filledEntries.length === 0 ? (
          <div
            className="p-8 text-center font-mono-note text-xs border-2 border-dashed"
            style={{
              borderColor: 'var(--border-muted)',
              color: 'var(--text-muted)',
            }}
          >
            Belum ada foto untuk diunduh.
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 max-h-[340px] overflow-y-auto p-0.5">
            {filledEntries.map(({ idx, src }) => {
              const isSelected = selected.includes(idx);
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => toggleOne(idx)}
                  className="relative aspect-[4/3] overflow-hidden border-2 cursor-pointer group text-left"
                  style={{
                    borderColor: isSelected ? 'var(--accent)' : 'var(--border-muted)',
                    outline: isSelected ? '2px solid var(--highlight)' : 'none',
                    outlineOffset: '1px',
                  }}
                >
                  <img
                    src={src}
                    alt={`Foto ${idx + 1}`}
                    className="w-full h-full object-cover transition-opacity"
                    style={{
                      filter: filterCss,
                      opacity: isSelected ? 1 : 0.45,
                    }}
                  />
                  <span
                    className="absolute top-2 left-2 px-1.5 py-0.5 font-mono-note text-[10px] font-bold"
                    style={{
                      backgroundColor: 'var(--surface)',
                      color: 'var(--text)',
                      border: '1px solid var(--border)',
                    }}
                  >
                    0{idx + 1}
                  </span>
                  <span
                    className="absolute top-2 right-2 w-5 h-5 flex items-center justify-center border-2"
                    style={{
                      backgroundColor: isSelected ? 'var(--accent)' : 'var(--surface)',
                      borderColor: isSelected ? 'var(--accent)' : 'var(--border)',
                      color: 'var(--accent-text)',
                    }}
                  >
                    {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* Footer actions */}
        <div className="flex items-center justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="nb-btn px-4 py-2 font-mono-note text-xs font-semibold cursor-pointer"
            style={{ backgroundColor: 'var(--bg)' }}
          >
            Tutup
          </button>
          <button
            type="button"
            disabled={selected.length === 0 || downloading}
            onClick={() => void handleDownloadSelected()}
            className="nb-btn px-5 py-2 flex items-center gap-2 font-mono-note text-xs font-bold cursor-pointer"
            style={{
              backgroundColor: 'var(--accent)',
              color: 'var(--accent-text)',
            }}
          >
            <Download className="w-4 h-4" />
            {downloading
              ? 'Mengunduh...'
              : allSelected && filledEntries.length > 1
              ? `Download Semua (${selected.length})`
              : `Download Foto (${selected.length})`}
          </button>
        </div>
      </div>
    </div>
  );
}
