export type AppTab = 'booth' | 'editor' | 'board';

export type AppTheme = 'paper' | 'mono' | 'pastel' | 'darkroom';

export type UiStyle = 'pixel-retro' | 'minimalist-retro';

export type MemoPattern = 'lined' | 'grid' | 'dots' | 'solid';

export type PhotoFilter =
  | 'normal'
  | 'bw'
  | 'high-contrast'
  | 'soft-fade'
  | 'warm-sepia'
  | 'golden-hour'
  | 'cool-film'
  | 'vintage-matte'
  | 'muted-sage'
  | 'noir'
  | 'old-movie'
  | 'spy-cam'
  | 'comic-book'
  | 'sketch'
  | 'thermal';

export type StripLayout = 'strip-3' | 'strip-4' | 'grid-4' | 'polaroid' | 'frame-1';

export type StripPattern =
  | 'solid'
  | 'grid'
  | 'stripes'
  | 'polkadot'
  | 'pixel-border'
  | 'checker'
  | 'gingham'
  | 'dashed'
  | 'stars';

export type BoardBackground = 'dots' | 'grid' | 'solid' | 'cork';

export interface StripSticker {
  id: string;
  stickerId: string;
  x: number;
  y: number;
  scale: number;
  rotation: number;
  color: string;
}

export interface PhotostripData {
  photos: (string | null)[];
  layout: StripLayout;
  filter: PhotoFilter;
  frameColor: string;
  accentColor: string;
  pattern: StripPattern;
  label: string;
  showDate: boolean;
  dateText: string;
  stickers: StripSticker[];
}

export type BoardItemType = 'strip' | 'memo' | 'sticker' | 'tape';

export interface BaseBoardItem {
  id: string;
  type: BoardItemType;
  x: number;
  y: number;
  rotation: number;
  scaleX: number;
  scaleY: number;
}

export interface StripBoardItem extends BaseBoardItem {
  type: 'strip';
  src: string;
  width: number;
  height: number;
  stripSnapshot?: PhotostripData;
}

export interface MemoBoardItem extends BaseBoardItem {
  type: 'memo';
  text: string;
  bgColor: string;
  textColor: string;
  width: number;
  height: number;
  pattern?: MemoPattern;
}

export interface StickerBoardItem extends BaseBoardItem {
  type: 'sticker';
  stickerId: string;
  color: string;
  size: number;
}

export interface TapeBoardItem extends BaseBoardItem {
  type: 'tape';
  primaryColor: string;
  secondaryColor: string;
  pattern: 'stripes' | 'grid' | 'dots' | 'solid' | 'checker';
  width: number;
  height: number;
}

export type BoardItem =
  | StripBoardItem
  | MemoBoardItem
  | StickerBoardItem
  | TapeBoardItem;

export interface AppSettings {
  theme: AppTheme;
  uiStyle: UiStyle;
  countdownSeconds: 0 | 3 | 5;
  mirrorCamera: boolean;
  soundEnabled: boolean;
  flashEnabled: boolean;
}
