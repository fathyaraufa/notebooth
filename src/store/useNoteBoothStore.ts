import { create } from 'zustand';
import {
  AppSettings,
  AppTab,
  BoardBackground,
  BoardItem,
  PhotoFilter,
  PhotostripData,
  StripLayout,
  StripPattern,
  StripSticker,
} from '../types';
import { getTodayFormatted } from '../lib/export';
import { loadBoardFromDB, saveBoardToDB } from '../lib/storage';

const SETTINGS_KEY = 'notebooth_settings_v1';

const defaultSettings: AppSettings = {
  theme: 'paper',
  uiStyle: 'pixel-retro',
  countdownSeconds: 3,
  mirrorCamera: true,
  soundEnabled: true,
  flashEnabled: true,
};

function loadInitialSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return defaultSettings;
    return { ...defaultSettings, ...JSON.parse(raw) };
  } catch {
    return defaultSettings;
  }
}

export function getSlotCount(layout: StripLayout): number {
  if (layout === 'polaroid' || layout === 'frame-1') return 1;
  return layout === 'strip-3' ? 3 : 4;
}

interface NoteBoothState {
  // Navigation
  activeTab: AppTab;
  setActiveTab: (tab: AppTab) => void;
  settingsOpen: boolean;
  setSettingsOpen: (open: boolean) => void;
  unreadBoardCount: number;
  clearUnreadBoard: () => void;

  // Settings
  settings: AppSettings;
  updateSettings: (partial: Partial<AppSettings>) => void;

  // Booth / Strip Data
  layout: StripLayout;
  setLayout: (layout: StripLayout) => void;
  photos: (string | null)[];
  setPhotoAt: (index: number, dataUrl: string | null) => void;
  swapPhotos: (fromIndex: number, toIndex: number) => void;
  clearPhotos: () => void;

  // Editor Data
  filter: PhotoFilter;
  setFilter: (filter: PhotoFilter) => void;
  frameColor: string;
  accentColor: string;
  setFrameColors: (frameColor: string, accentColor: string) => void;
  pattern: StripPattern;
  setPattern: (pattern: StripPattern) => void;
  label: string;
  setLabel: (label: string) => void;
  showDate: boolean;
  setShowDate: (show: boolean) => void;
  dateText: string;
  setDateText: (text: string) => void;
  stripStickers: StripSticker[];
  selectedStripStickerId: string | null;
  setSelectedStripStickerId: (id: string | null) => void;
  addStripSticker: (stickerId: string, color: string) => void;
  updateStripSticker: (id: string, patch: Partial<StripSticker>) => void;
  removeStripSticker: (id: string) => void;
  clearStripStickers: () => void;
  editingBoardStripId: string | null;
  setEditingBoardStripId: (id: string | null) => void;
  loadStripSnapshot: (snapshot: PhotostripData, boardItemId?: string | null) => void;

  // Board Data
  boardItems: BoardItem[];
  boardBackground: BoardBackground;
  boardBgColor: string;
  selectedBoardItemId: string | null;
  boardHydrated: boolean;
  hydrateBoard: () => Promise<void>;
  setBoardBackground: (bg: BoardBackground) => void;
  setBoardBgColor: (color: string) => void;
  setSelectedBoardItemId: (id: string | null) => void;
  addBoardItem: (item: BoardItem, markUnread?: boolean) => void;
  updateBoardItem: (id: string, patch: Partial<BoardItem>) => void;
  removeBoardItem: (id: string) => void;
  duplicateBoardItem: (id: string) => void;
  bringItemForward: (id: string) => void;
  sendItemBackward: (id: string) => void;
  bringItemToFront: (id: string) => void;
  sendItemToBack: (id: string) => void;
  clearBoard: () => void;
}

let saveTimer: number | undefined;

function scheduleBoardSave(
  items: BoardItem[],
  background: BoardBackground,
  bgColor: string
) {
  window.clearTimeout(saveTimer);
  saveTimer = window.setTimeout(() => {
    void saveBoardToDB({ items, background, bgColor });
  }, 300);
}

const makeId = () =>
  typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `id_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

export const useNoteBoothStore = create<NoteBoothState>((set, get) => ({
  activeTab: 'booth',
  setActiveTab: (tab) =>
    set((s) => ({
      activeTab: tab,
      unreadBoardCount: tab === 'board' ? 0 : s.unreadBoardCount,
    })),
  settingsOpen: false,
  setSettingsOpen: (open) => set({ settingsOpen: open }),
  unreadBoardCount: 0,
  clearUnreadBoard: () => set({ unreadBoardCount: 0 }),

  settings: loadInitialSettings(),
  updateSettings: (partial) =>
    set((s) => {
      const next = { ...s.settings, ...partial };
      try {
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
      } catch {
        // ignore storage quota
      }
      if (partial.theme) {
        document.documentElement.setAttribute('data-theme', partial.theme);
      }
      if (partial.uiStyle) {
        document.documentElement.setAttribute('data-style', partial.uiStyle);
      }
      return { settings: next };
    }),

  layout: 'strip-4',
  setLayout: (layout) =>
    set((s) => {
      const count = getSlotCount(layout);
      const nextPhotos = Array.from({ length: count }, (_, i) => s.photos[i] ?? null);
      return { layout, photos: nextPhotos };
    }),
  photos: [null, null, null, null],
  setPhotoAt: (index, dataUrl) =>
    set((s) => {
      const next = [...s.photos];
      next[index] = dataUrl;
      return { photos: next };
    }),
  swapPhotos: (fromIndex, toIndex) =>
    set((s) => {
      if (
        fromIndex === toIndex ||
        fromIndex < 0 ||
        toIndex < 0 ||
        fromIndex >= s.photos.length ||
        toIndex >= s.photos.length
      ) {
        return s;
      }
      const next = [...s.photos];
      [next[fromIndex], next[toIndex]] = [next[toIndex], next[fromIndex]];
      return { photos: next };
    }),
  clearPhotos: () =>
    set((s) => ({
      photos: Array.from({ length: getSlotCount(s.layout) }, () => null),
    })),

  filter: 'normal',
  setFilter: (filter) => set({ filter }),
  frameColor: '#ffffff',
  accentColor: '#1f1e1c',
  setFrameColors: (frameColor, accentColor) => set({ frameColor, accentColor }),
  pattern: 'solid',
  setPattern: (pattern) => set({ pattern }),
  label: 'NOTEBOOTH',
  setLabel: (label) => set({ label }),
  showDate: true,
  setShowDate: (showDate) => set({ showDate }),
  dateText: getTodayFormatted(),
  setDateText: (dateText) => set({ dateText }),
  stripStickers: [],
  selectedStripStickerId: null,
  setSelectedStripStickerId: (id) => set({ selectedStripStickerId: id }),
  addStripSticker: (stickerId, color) =>
    set((s) => {
      const id = makeId();
      const offset = (s.stripStickers.length % 5) * 16;
      const sticker: StripSticker = {
        id,
        stickerId,
        x: 110 + offset,
        y: 120 + offset,
        scale: 1,
        rotation: 0,
        color,
      };
      return {
        stripStickers: [...s.stripStickers, sticker],
        selectedStripStickerId: id,
      };
    }),
  updateStripSticker: (id, patch) =>
    set((s) => ({
      stripStickers: s.stripStickers.map((st) =>
        st.id === id ? { ...st, ...patch } : st
      ),
    })),
  removeStripSticker: (id) =>
    set((s) => ({
      stripStickers: s.stripStickers.filter((st) => st.id !== id),
      selectedStripStickerId:
        s.selectedStripStickerId === id ? null : s.selectedStripStickerId,
    })),
  clearStripStickers: () => set({ stripStickers: [], selectedStripStickerId: null }),
  editingBoardStripId: null,
  setEditingBoardStripId: (id) => set({ editingBoardStripId: id }),
  loadStripSnapshot: (snapshot, boardItemId = null) =>
    set({
      photos: [...snapshot.photos],
      layout: snapshot.layout,
      filter: snapshot.filter,
      frameColor: snapshot.frameColor,
      accentColor: snapshot.accentColor,
      pattern: snapshot.pattern,
      label: snapshot.label,
      showDate: snapshot.showDate,
      dateText: snapshot.dateText,
      stripStickers: snapshot.stickers.map((st) => ({ ...st })),
      selectedStripStickerId: null,
      editingBoardStripId: boardItemId,
      activeTab: 'editor',
    }),

  boardItems: [],
  boardBackground: 'dots',
  boardBgColor: '#f5f1e6',
  selectedBoardItemId: null,
  boardHydrated: false,
  hydrateBoard: async () => {
    const saved = await loadBoardFromDB();
    if (saved) {
      set({
        boardItems: saved.items ?? [],
        boardBackground: saved.background ?? 'dots',
        boardBgColor: saved.bgColor ?? '#f5f1e6',
        boardHydrated: true,
      });
    } else {
      // Seed one welcoming sample memo so the board feels alive immediately
      const welcomeMemo: BoardItem = {
        id: makeId(),
        type: 'memo',
        x: 80,
        y: 70,
        rotation: -2.5,
        scaleX: 1,
        scaleY: 1,
        text: 'Catatan Studio\nTulis kenangan atau catatanmu di sini...\n\nKlik 2x untuk mengedit!',
        bgColor: '#fffdf8',
        textColor: '#2d3a47',
        pattern: 'lined',
        width: 245,
        height: 175,
      };
      set({ boardItems: [welcomeMemo], boardHydrated: true });
    }
  },
  setBoardBackground: (bg) => {
    set({ boardBackground: bg });
    const s = get();
    scheduleBoardSave(s.boardItems, bg, s.boardBgColor);
  },
  setBoardBgColor: (color) => {
    set({ boardBgColor: color });
    const s = get();
    scheduleBoardSave(s.boardItems, s.boardBackground, color);
  },
  setSelectedBoardItemId: (id) => set({ selectedBoardItemId: id }),
  addBoardItem: (item, markUnread = false) => {
    set((s) => {
      const next = [...s.boardItems, item];
      scheduleBoardSave(next, s.boardBackground, s.boardBgColor);
      return {
        boardItems: next,
        selectedBoardItemId: item.id,
        unreadBoardCount:
          markUnread && s.activeTab !== 'board'
            ? s.unreadBoardCount + 1
            : s.unreadBoardCount,
      };
    });
  },
  updateBoardItem: (id, patch) => {
    set((s) => {
      const next = s.boardItems.map((it) =>
        it.id === id ? ({ ...it, ...patch } as BoardItem) : it
      );
      scheduleBoardSave(next, s.boardBackground, s.boardBgColor);
      return { boardItems: next };
    });
  },
  removeBoardItem: (id) => {
    set((s) => {
      const next = s.boardItems.filter((it) => it.id !== id);
      scheduleBoardSave(next, s.boardBackground, s.boardBgColor);
      return {
        boardItems: next,
        selectedBoardItemId:
          s.selectedBoardItemId === id ? null : s.selectedBoardItemId,
      };
    });
  },
  duplicateBoardItem: (id) => {
    set((s) => {
      const target = s.boardItems.find((it) => it.id === id);
      if (!target) return s;
      const copy: BoardItem = {
        ...target,
        id: makeId(),
        x: target.x + 24,
        y: target.y + 24,
      };
      const next = [...s.boardItems, copy];
      scheduleBoardSave(next, s.boardBackground, s.boardBgColor);
      return { boardItems: next, selectedBoardItemId: copy.id };
    });
  },
  bringItemForward: (id) => {
    set((s) => {
      const idx = s.boardItems.findIndex((it) => it.id === id);
      if (idx === -1 || idx === s.boardItems.length - 1) return s;
      const next = [...s.boardItems];
      [next[idx], next[idx + 1]] = [next[idx + 1], next[idx]];
      scheduleBoardSave(next, s.boardBackground, s.boardBgColor);
      return { boardItems: next };
    });
  },
  sendItemBackward: (id) => {
    set((s) => {
      const idx = s.boardItems.findIndex((it) => it.id === id);
      if (idx <= 0) return s;
      const next = [...s.boardItems];
      [next[idx], next[idx - 1]] = [next[idx - 1], next[idx]];
      scheduleBoardSave(next, s.boardBackground, s.boardBgColor);
      return { boardItems: next };
    });
  },
  bringItemToFront: (id) => {
    set((s) => {
      const idx = s.boardItems.findIndex((it) => it.id === id);
      if (idx === -1 || idx === s.boardItems.length - 1) return s;
      const next = [...s.boardItems];
      const [item] = next.splice(idx, 1);
      next.push(item);
      scheduleBoardSave(next, s.boardBackground, s.boardBgColor);
      return { boardItems: next };
    });
  },
  sendItemToBack: (id) => {
    set((s) => {
      const idx = s.boardItems.findIndex((it) => it.id === id);
      if (idx <= 0) return s;
      const next = [...s.boardItems];
      const [item] = next.splice(idx, 1);
      next.unshift(item);
      scheduleBoardSave(next, s.boardBackground, s.boardBgColor);
      return { boardItems: next };
    });
  },
  clearBoard: () => {
    set((s) => {
      scheduleBoardSave([], s.boardBackground, s.boardBgColor);
      return { boardItems: [], selectedBoardItemId: null };
    });
  },
}));
