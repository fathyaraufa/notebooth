import { X, Volume2, Zap, FlipHorizontal2, Timer } from 'lucide-react';
import { AppTheme, UiStyle } from '../../types';
import { useNoteBoothStore } from '../../store/useNoteBoothStore';

const THEME_OPTIONS: {
  id: AppTheme;
  name: string;
  desc: string;
  swatches: [string, string, string];
}[] = [
  {
    id: 'paper',
    name: 'Paper Warm',
    desc: 'Kertas krem hangat & tinta analog',
    swatches: ['#f6f2e9', '#fffdf8', '#1f1e1c'],
  },
  {
    id: 'mono',
    name: 'Mono Clean',
    desc: 'Minimalis hitam putih modern',
    swatches: ['#f4f4f5', '#ffffff', '#18181b'],
  },
  {
    id: 'pastel',
    name: 'Soft Pastel',
    desc: 'Vanilla, blush, rosewood & sage lembut',
    swatches: ['#f7c8d3', '#b46a72', '#a8b58a'],
  },
  {
    id: 'darkroom',
    name: 'Darkroom',
    desc: 'Mode gelap kontras nyaman di mata',
    swatches: ['#141416', '#1f1f24', '#f59e0b'],
  },
];

const STYLE_OPTIONS: {
  id: UiStyle;
  name: string;
  desc: string;
}[] = [
  {
    id: 'pixel-retro',
    name: 'Pixel Retro',
    desc: 'Border tegas, sudut tajam, bayangan blok & monospace',
  },
  {
    id: 'minimalist-retro',
    name: 'Minimalist Retro',
    desc: 'Garis halus tipis, sudut membulat, clean tanpa bayangan',
  },
];

export function SettingsModal() {
  const open = useNoteBoothStore((s) => s.settingsOpen);
  const setOpen = useNoteBoothStore((s) => s.setSettingsOpen);
  const settings = useNoteBoothStore((s) => s.settings);
  const updateSettings = useNoteBoothStore((s) => s.updateSettings);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(0, 0, 0, 0.45)' }}
      onClick={() => setOpen(false)}
    >
      <div
        className="nb-card w-full max-w-lg p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="font-mono-note font-bold text-lg">Settings</h2>
            <p
              className="text-xs font-mono-note"
              style={{ color: 'var(--text-muted)' }}
            >
              Atur mood tema &amp; preferensi kamera
            </p>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="nb-btn p-1.5 cursor-pointer"
            style={{ backgroundColor: 'var(--bg)' }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* UI Style Mode Picker */}
        <div className="mb-5">
          <p className="font-mono-note text-xs font-semibold uppercase tracking-wider mb-2">
            Mode Tampilan UI
          </p>
          <div className="grid grid-cols-2 gap-3">
            {STYLE_OPTIONS.map((st) => {
              const active = settings.uiStyle === st.id;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => updateSettings({ uiStyle: st.id })}
                  className="nb-btn p-3 text-left cursor-pointer"
                  style={{
                    backgroundColor: active ? 'var(--bg-subtle)' : 'var(--bg)',
                    outline: active ? '2px solid var(--accent)' : 'none',
                    outlineOffset: '1px',
                  }}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-mono-note text-xs font-bold">
                      {st.name}
                    </span>
                    <span
                      className="w-4 h-4 border inline-block"
                      style={{
                        borderColor: 'var(--border)',
                        borderRadius: st.id === 'minimalist-retro' ? '4px' : '0px',
                        boxShadow:
                          st.id === 'pixel-retro' ? '2px 2px 0 var(--border)' : 'none',
                        backgroundColor: 'var(--surface)',
                      }}
                    />
                  </div>
                  <p
                    className="text-[11px] leading-snug"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    {st.desc}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Theme Picker */}
        <div className="mb-6">
          <p className="font-mono-note text-xs font-semibold uppercase tracking-wider mb-2.5">
            Mood Tema UI
          </p>
          <div className="grid grid-cols-2 gap-3">
            {THEME_OPTIONS.map((t) => {
              const active = settings.theme === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => updateSettings({ theme: t.id })}
                  className="nb-btn p-3 text-left cursor-pointer"
                  style={{
                    backgroundColor: active ? 'var(--bg-subtle)' : 'var(--bg)',
                    outline: active ? '2px solid var(--accent)' : 'none',
                    outlineOffset: '1px',
                  }}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-mono-note text-xs font-bold">
                      {t.name}
                    </span>
                    <div className="flex -space-x-1">
                      {t.swatches.map((hex, i) => (
                        <span
                          key={i}
                          className="w-4 h-4 rounded-full border"
                          style={{
                            backgroundColor: hex,
                            borderColor: 'var(--border)',
                          }}
                        />
                      ))}
                    </div>
                  </div>
                  <p
                    className="text-[11px] leading-snug"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    {t.desc}
                  </p>
                </button>
              );
            })}
          </div>
          <p
            className="text-[11px] font-mono-note mt-2"
            style={{ color: 'var(--text-muted)' }}
          >
            *Mengganti tema tidak mengubah bingkai strip atau papan yang sedang kamu buat.
          </p>
        </div>

        {/* Camera Preferences */}
        <div className="space-y-3 border-t-2 pt-4" style={{ borderColor: 'var(--border-muted)' }}>
          <p className="font-mono-note text-xs font-semibold uppercase tracking-wider">
            Preferensi Booth
          </p>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm">
              <Timer className="w-4 h-4" />
              <span>Countdown</span>
            </div>
            <div className="flex gap-1.5">
              {([0, 3, 5] as const).map((sec) => (
                <button
                  key={sec}
                  type="button"
                  onClick={() => updateSettings({ countdownSeconds: sec })}
                  className="nb-btn px-2.5 py-1 font-mono-note text-xs font-semibold cursor-pointer"
                  style={{
                    backgroundColor:
                      settings.countdownSeconds === sec
                        ? 'var(--accent)'
                        : 'var(--bg)',
                    color:
                      settings.countdownSeconds === sec
                        ? 'var(--accent-text)'
                        : 'var(--text)',
                  }}
                >
                  {sec === 0 ? 'Tanpa' : `${sec} detik`}
                </button>
              ))}
            </div>
          </div>

          <ToggleRow
            icon={<FlipHorizontal2 className="w-4 h-4" />}
            label="Mirror kamera secara default"
            checked={settings.mirrorCamera}
            onChange={(v) => updateSettings({ mirrorCamera: v })}
          />
          <ToggleRow
            icon={<Zap className="w-4 h-4" />}
            label="Efek flash layar saat jepret"
            checked={settings.flashEnabled}
            onChange={(v) => updateSettings({ flashEnabled: v })}
          />
          <ToggleRow
            icon={<Volume2 className="w-4 h-4" />}
            label="Suara shutter saat jepret"
            checked={settings.soundEnabled}
            onChange={(v) => updateSettings({ soundEnabled: v })}
          />
        </div>
      </div>
    </div>
  );
}

function ToggleRow({
  icon,
  label,
  checked,
  onChange,
}: {
  icon: React.ReactNode;
  label: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2 text-sm">
        {icon}
        <span>{label}</span>
      </div>
      <button
        type="button"
        onClick={() => onChange(!checked)}
        className="nb-btn px-3 py-1 font-mono-note text-xs font-semibold cursor-pointer"
        style={{
          backgroundColor: checked ? 'var(--accent)' : 'var(--bg)',
          color: checked ? 'var(--accent-text)' : 'var(--text)',
        }}
      >
        {checked ? 'ON' : 'OFF'}
      </button>
    </div>
  );
}
