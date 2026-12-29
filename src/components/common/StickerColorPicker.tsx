import { STICKER_PALETTE_GROUPS } from '../../lib/stickers';

interface StickerColorPickerProps {
  value: string;
  onChange: (hex: string) => void;
  compact?: boolean;
}

export function StickerColorPicker({
  value,
  onChange,
  compact = false,
}: StickerColorPickerProps) {
  const normalized = value.toLowerCase();

  return (
    <div className="space-y-1.5">
      {STICKER_PALETTE_GROUPS.map((group) => (
        <div key={group.label} className="space-y-0.5">
          {!compact && (
            <div
              className="font-mono-note text-[9px] uppercase tracking-wider"
              style={{ color: 'var(--text-muted)' }}
            >
              {group.label}
            </div>
          )}
          <div className="grid grid-cols-5 gap-1">
            {group.swatches.map((sw) => {
              const active = normalized === sw.hex.toLowerCase();
              return (
                <button
                  key={sw.hex}
                  type="button"
                  title={`${sw.name} (${sw.hex})`}
                  onClick={() => onChange(sw.hex)}
                  className={`${compact ? 'h-5' : 'h-6'} w-full border cursor-pointer transition-transform hover:scale-105`}
                  style={{
                    backgroundColor: sw.hex,
                    borderColor: active ? 'var(--accent)' : 'var(--border)',
                    borderWidth: active ? '2px' : '1px',
                    outline: active ? '2px solid var(--highlight)' : 'none',
                    outlineOffset: '0px',
                  }}
                />
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
