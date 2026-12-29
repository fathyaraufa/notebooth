import { Camera, Palette, Pin, Settings } from 'lucide-react';
import { AppTab } from '../../types';
import { useNoteBoothStore } from '../../store/useNoteBoothStore';

const TABS: { id: AppTab; label: string; icon: typeof Camera; step: string }[] = [
  { id: 'booth', label: 'Booth', icon: Camera, step: '01' },
  { id: 'editor', label: 'Edit Strip', icon: Palette, step: '02' },
  { id: 'board', label: 'Virtual Board', icon: Pin, step: '03' },
];

export function Navbar() {
  const activeTab = useNoteBoothStore((s) => s.activeTab);
  const setActiveTab = useNoteBoothStore((s) => s.setActiveTab);
  const setSettingsOpen = useNoteBoothStore((s) => s.setSettingsOpen);
  const unreadBoardCount = useNoteBoothStore((s) => s.unreadBoardCount);
  const photoCount = useNoteBoothStore((s) => s.photos.filter(Boolean).length);

  return (
    <header
      className="h-14 sm:h-16 px-3 sm:px-5 flex items-center justify-between gap-2 border-b-2 shrink-0 select-none"
      style={{
        backgroundColor: 'var(--surface)',
        borderColor: 'var(--border)',
      }}
    >
      {/* Brand */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <div
          className="nb-badge w-8 h-8 sm:w-9 sm:h-9 p-1 flex items-center justify-center overflow-hidden"
          style={{
            backgroundColor: '#ffffff',
          }}
        >
          <img
            src="/logo.png"
            alt="NoteBooth logo"
            className="w-full h-full object-contain pixelated"
          />
        </div>
        <div className="leading-tight hidden md:block">
          <h1 className="font-mono-note font-bold text-base tracking-tight">
            NoteBooth
          </h1>
          <p
            className="font-mono-note text-[11px]"
            style={{ color: 'var(--text-muted)' }}
          >
            photostrip &amp; memo board
          </p>
        </div>
      </div>

      {/* 3 Main Tabs */}
      <nav className="flex items-center gap-1.5 sm:gap-2 min-w-0">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className="nb-btn px-2.5 sm:px-4 py-1.5 sm:py-2 flex items-center gap-1.5 sm:gap-2 font-mono-note text-[11px] sm:text-xs font-semibold cursor-pointer whitespace-nowrap"
              style={{
                backgroundColor: isActive ? 'var(--accent)' : 'var(--bg)',
                color: isActive ? 'var(--accent-text)' : 'var(--text)',
              }}
            >
              <span className="opacity-60 hidden sm:inline">{tab.step}</span>
              <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              <span className="hidden xs:inline sm:inline">{tab.label}</span>
              {tab.id === 'booth' && photoCount > 0 && !isActive && (
                <span
                  className="ml-0.5 px-1.5 py-0.5 text-[10px] font-bold leading-none rounded-sm"
                  style={{
                    backgroundColor: 'var(--highlight)',
                    color: '#1f1e1c',
                  }}
                >
                  {photoCount}
                </span>
              )}
              {tab.id === 'board' && unreadBoardCount > 0 && (
                <span
                  className="ml-0.5 px-1.5 py-0.5 text-[10px] font-bold leading-none rounded-sm"
                  style={{
                    backgroundColor: 'var(--danger)',
                    color: '#fff',
                  }}
                >
                  +{unreadBoardCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Right actions */}
      <button
        type="button"
        onClick={() => setSettingsOpen(true)}
        className="nb-btn px-2.5 sm:px-3 py-1.5 sm:py-2 flex items-center gap-2 font-mono-note text-xs font-semibold cursor-pointer shrink-0"
        style={{
          backgroundColor: 'var(--bg)',
          color: 'var(--text)',
        }}
        title="Pengaturan & Tema"
      >
        <Settings className="w-4 h-4" />
        <span className="hidden md:inline">Settings</span>
      </button>
    </header>
  );
}
