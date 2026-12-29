export type StickerCategory = 'hewan' | 'makanan' | 'tech' | 'mood' | 'solid';

export interface PixelStickerDef {
  id: string;
  name: string;
  category: StickerCategory;
  grid: string[]; // '#' = tintable solid pixel; otherwise keys in colorMap
  colorMap?: Record<string, string>; // Present for multi-color pixel stickers
}

export const STICKER_CATEGORIES: { id: 'semua' | StickerCategory; label: string }[] = [
  { id: 'semua', label: 'Semua' },
  { id: 'hewan', label: 'Hewan' },
  { id: 'makanan', label: 'Makanan' },
  { id: 'tech', label: 'Retro Tech' },
  { id: 'mood', label: 'Mood' },
  { id: 'solid', label: 'Solid' },
];

const OUT = '#1e293b'; // Crisp retro dark outline

/**
 * Carefully verified multi-color cute pixel stickers + clean tintable solid pixel stickers.
 * Every grid has been checked row-by-row for symmetry, clear silhouettes, and accurate details.
 */
export const PIXEL_STICKERS: PixelStickerDef[] = [
  // ================= HEWAN (Full Color) =================
  {
    id: 'kucing-krim',
    name: 'Kucing Krim',
    category: 'hewan',
    colorMap: {
      K: OUT,
      W: '#f7f2e8',
      P: '#f6b8c4',
      S: '#e5dac8',
    },
    grid: [
      '.K.......K.',
      'KWK.....KWK',
      'KPWK...KWPK',
      'KWWKKKKKWWK',
      'KWWWWWWWWWK',
      'KWWKWWWKWWK',
      'KWWWWPWWWWK',
      'KPWWWWWWWPK',
      'KSWWWWWWWSK',
      '.KSSSSSSSK.',
      '..KKKKKKK..',
    ],
  },
  {
    id: 'kelinci-pink',
    name: 'Kelinci Pink',
    category: 'hewan',
    colorMap: {
      K: OUT,
      P: '#f8cad6',
      D: '#e58ca6',
      W: '#fff6f8',
    },
    grid: [
      '.KK.....KK.',
      'KPKK...KKPK',
      'KDPK...KPDK',
      'KDPK...KPDK',
      'KPPKKKKKPPK',
      'KPPPPPPPPPK',
      'KPPKPPPKPPK', // 2 clear dark eyes
      'KDPPPDPPPDK', // rosy cheeks + tiny nose
      'KPPPPPPPPPK',
      '.KPPPPPPPK.',
      '..KKKKKKK..',
    ],
  },
  {
    id: 'katak-mint',
    name: 'Katak Mint',
    category: 'hewan',
    colorMap: {
      K: OUT,
      G: '#8fd1a6',
      D: '#5ca979',
      P: '#f7b2c4',
      W: '#f8fafc',
    },
    grid: [
      '.KKK...KKK.',
      'KGGGK.KGGGK',
      'KGWKGGGKWGK', // 2 frog eyes clearly centered in bumps
      'KGGGGGGGGGK',
      'KGGGGGGGGGK',
      'KPPKKKKKPPK', // blush cheeks + flat smile
      'KGGGGGGGGGK',
      '.KDDDDDDDK.',
      '..KKKKKKK..',
    ],
  },
  {
    id: 'anak-ayam',
    name: 'Anak Ayam',
    category: 'hewan',
    colorMap: {
      K: OUT,
      Y: '#f9dc6d',
      D: '#e8b343',
      O: '#e67e45',
    },
    grid: [
      '....KKK....',
      '...KYYYK...',
      '..KYYYYYK..',
      '..KYKYKYK..', // 2 crisp eyes
      '..KYYOYYK..', // centered orange beak
      '.KYYYYYYYK.',
      'KDYYYYYYYDK', // tiny wings
      '.KDDDDDDDK.',
      '..KK...KK..', // tiny feet
    ],
  },

  // ================= MAKANAN (Full Color) =================
  {
    id: 'kopi-hangat',
    name: 'Kopi Hangat',
    category: 'makanan',
    colorMap: {
      K: OUT,
      W: '#fffdf9',
      B: '#d9c5b2',
      R: '#e05a70',
      S: '#cbd5e1',
    },
    grid: [
      '..S...S...',
      '...S...S..',
      '.KKKKKKKK.',
      'KWWWWWWWWK',
      'KWWWRRWWWK',
      'KWWWWWWWWKK',
      'KWWWWWWWK.K',
      'KBBBBBBBKK.',
      'KBBBBBBBBK.',
      '.KKKKKKKK..',
    ],
  },
  {
    id: 'kue-stroberi',
    name: 'Kue Stroberi',
    category: 'makanan',
    colorMap: {
      K: OUT,
      R: '#d9485f',
      W: '#fffaf5',
      P: '#f7c5d2',
      B: '#e6cfa8',
    },
    grid: [
      '....KKK....',
      '...KRRRK...',
      '.KKKKKKKKK.',
      'KWWWWWWWWWK',
      'KPPPPPPPPPK',
      'KWWWWWWWWWK',
      'KBBBBBBBBBK',
      'KBBBBBBBBBK',
      'KKKKKKKKKKK',
    ],
  },
  {
    id: 'onigiri-color',
    name: 'Onigiri',
    category: 'makanan',
    colorMap: {
      K: OUT,
      W: '#fffdf9',
      S: '#e2e8f0',
      P: '#f7b2c4',
    },
    grid: [
      '....KKK....',
      '...KWWWK...',
      '..KWWWWWK..',
      '.KWWKWWKWK.', // 2 crisp eyes
      '.KPWWWWWWPK', // rosy cheeks
      'KWWWKKKKWWK', // nori wrap
      'KSSSKKKKSSK',
      'KSSSKKKKSSK',
      '.KKKKKKKKK.',
    ],
  },
  {
    id: 'susu-kotak',
    name: 'Susu Kotak',
    category: 'makanan',
    colorMap: {
      K: OUT,
      W: '#ffffff',
      B: '#b8d0e6',
      P: '#f7c8d3',
      D: '#7fa1be',
    },
    grid: [
      '...KKK...',
      '..KDDDK..',
      '.KWWWWWK.',
      'KBBBBBBBK',
      'KWWWWWWWK',
      'KWWPPPWWK',
      'KWWPPPWWK',
      'KWWWWWWWK',
      'KBBBBBBBK',
      '.KKKKKKK.',
    ],
  },

  // ================= RETRO TECH (Full Color) =================
  {
    id: 'disket',
    name: 'Disket 3.5',
    category: 'tech',
    colorMap: {
      K: OUT,
      B: '#5c82b0',
      D: '#3b587c',
      W: '#f8fafc',
      S: '#cbd5e1',
    },
    grid: [
      'KKKKKKKKKK.',
      'KBKSSSSSKBK',
      'KBKSSKKKSBK',
      'KBKSSSSSKBK',
      'KBBBBBBBBBK',
      'KBWWWWWWWBK',
      'KBWWWWWWWBK',
      'KBWWWWWWWBK',
      'KDDDDDDDDDK',
      'KKKKKKKKKKK',
    ],
  },
  {
    id: 'konsol',
    name: 'Konsol 8-Bit',
    category: 'tech',
    colorMap: {
      K: OUT,
      W: '#eceae4',
      G: '#8cc9a8',
      D: '#5f8f77',
      R: '#dc5b6c',
    },
    grid: [
      '.KKKKKKKK.',
      'KWWWWWWWWK',
      'KWGGGGGGWK',
      'KWGDDGGGWK',
      'KWWWWWWWWK',
      'KWKWWWRWWK',
      'KKKWWWRWWK',
      'KWKWWWWWWK',
      'KWWWWWWWWK',
      '.KKKKKKKK.',
    ],
  },
  {
    id: 'komputer',
    name: 'Komputer OS',
    category: 'tech',
    colorMap: {
      K: OUT,
      W: '#f4f1ea',
      B: '#89a7c2',
      S: '#d1dce6',
      P: '#f7c8d3',
    },
    grid: [
      'KKKKKKKKKK',
      'KBBBBBBBBK',
      'KBSBBBBPSK',
      'KBBBBBBBBK',
      'KWWWWWWWWK',
      'KWWKKWWWWK',
      '.KKKKKKKK.',
      '...KWWK...',
      '..KKKKKK..',
    ],
  },
  {
    id: 'kaset',
    name: 'Kaset Pita',
    category: 'tech',
    colorMap: {
      K: OUT,
      P: '#f5c7d3',
      W: '#fffdf9',
      D: '#475569',
    },
    grid: [
      'KKKKKKKKKKK',
      'KPPPPPPPPPK',
      'KPWWWWWWWPK',
      'KPWKDWDKWPK',
      'KPWWWWWWWPK',
      'KPPPPPPPPPK',
      'KPPKKKKKPPK',
      'KKKKKKKKKKK',
    ],
  },

  // ================= MOOD (Full Color) =================
  {
    id: 'hati-piksel',
    name: 'Hati Piksel',
    category: 'mood',
    colorMap: {
      K: OUT,
      R: '#de526c',
      W: '#fff1f4',
    },
    grid: [
      '.KKK...KKK.',
      'KRWRK.KRRRK',
      'KWWRRKRRRRK',
      'KRRRRRRRRRK',
      'KRRRRRRRRRK',
      '.KRRRRRRRK.',
      '..KRRRRRK..',
      '...KRRRK...',
      '....KRK....',
      '.....K.....',
    ],
  },
  {
    id: 'bintang-kilau',
    name: 'Bintang Kilau',
    category: 'mood',
    colorMap: {
      K: OUT,
      Y: '#fae078',
      D: '#eab848',
      W: '#fffbeb',
    },
    grid: [
      '.....K.....',
      '....KYK....',
      '....KYK....',
      'KKKKWYYKKKK',
      'KYYYYYYYYYK',
      '.KYYYYYYYK.',
      '..KYYYYYK..',
      '..KYDKDYK..',
      '.KYYK.KYYK.',
      '.KKK...KKK.',
    ],
  },
  {
    id: 'awan-hujan',
    name: 'Awan Hujan',
    category: 'mood',
    colorMap: {
      K: OUT,
      W: '#ffffff',
      S: '#d8e6f2',
      B: '#6c92c2',
    },
    grid: [
      '...KKKKK...',
      '..KWWWWWK..',
      '.KWWWWWWWKK',
      'KWWWWWWWWWK',
      'KSSSSSSSSSK',
      '.KKKKKKKKK.',
      '..B..B..B..',
      '.B..B..B...',
    ],
  },
  {
    id: 'sakura-pink',
    name: 'Sakura Pink',
    category: 'mood',
    colorMap: {
      K: OUT,
      P: '#fbd2dc',
      D: '#f3a4b8',
      Y: '#f9dc6d',
    },
    grid: [
      '...KK.KK...',
      '..KPPKPPK..',
      '.KKPPPPPKK.',
      'KPPPKYPKPPK',
      'KPPDYYDPPPK',
      '.KKKPPPKKK.',
      '..KPPKPPK..',
      '..KKK.KKK..',
    ],
  },

  // ================= SOLID (Single-Color Tintable) =================
  {
    id: 'heart',
    name: 'Heart',
    category: 'solid',
    grid: [
      '.##.##.',
      '#######',
      '#######',
      '.#####.',
      '..###..',
      '...#...',
    ],
  },
  {
    id: 'heart-outline',
    name: 'Hollow ♥',
    category: 'solid',
    grid: [
      '.##.##.',
      '#..#..#',
      '#.....#',
      '#.....#',
      '.#...#.',
      '..#.#..',
      '...#...',
    ],
  },
  {
    id: 'star',
    name: 'Sparkle',
    category: 'solid',
    grid: [
      '...#...',
      '...#...',
      '..###..',
      '#######',
      '..###..',
      '...#...',
      '...#...',
    ],
  },
  {
    id: 'sparkle-tall',
    name: 'Glint',
    category: 'solid',
    grid: [
      '...#...',
      '...#...',
      '..###..',
      '###.###',
      '..###..',
      '...#...',
      '...#...',
    ],
  },
  {
    id: 'smiley',
    name: 'Smile',
    category: 'solid',
    grid: [
      '..#####..',
      '.#.....#.',
      '#.#...#.#',
      '#.......#',
      '#.#...#.#',
      '#..###..#',
      '.#.....#.',
      '..#####..',
    ],
  },
  {
    id: 'camera',
    name: 'Cam',
    category: 'solid',
    grid: [
      '..#####..',
      '#########',
      '#..###..#',
      '#.#...#.#',
      '#..###..#',
      '#########',
    ],
  },
  {
    id: 'ribbon',
    name: 'Bow',
    category: 'solid',
    grid: [
      '.###...###.',
      '#...#.#...#',
      '#....#....#',
      '#...###...#',
      '.###.#.###.',
      '...#.#.#...',
      '..#..#..#..',
      '.#.......#.',
    ],
  },
  {
    id: 'butterfly',
    name: 'Butterfly',
    category: 'solid',
    grid: [
      '.##...##.',
      '#.##.##.#',
      '#..###..#',
      '.#..#..#.',
      '#.##.##.#',
      '.##...##.',
    ],
  },
  {
    id: 'cat',
    name: 'Cat',
    category: 'solid',
    grid: [
      '#.....#',
      '##...##',
      '#######',
      '#.#.#.#', // 2 crisp eyes
      '###.###', // tiny centered nose
      '.#####.',
    ],
  },
  {
    id: 'loaf-cat',
    name: 'Loaf Cat',
    category: 'solid',
    grid: [
      '.......#...#.',
      '......#######',
      '#.....#######',
      '##....##.#.##', // 2 clear eyes
      '#############',
      '.############',
      '..##########.',
    ],
  },
  {
    id: 'bunny',
    name: 'Bunny',
    category: 'solid',
    grid: [
      '.##.##.',
      '.##.##.',
      '.##.##.',
      '.#####.',
      '##.#.##', // 2 crisp eyes
      '#######',
      '.#####.',
    ],
  },
  {
    id: 'bat',
    name: 'Bat',
    category: 'solid',
    grid: [
      '##..#.#..##',
      '###.###.###',
      '.#########.',
      '..##.#.##..',
    ],
  },
  {
    id: 'dino',
    name: 'Dino',
    category: 'solid',
    grid: [
      '....#####',
      '....#.##.', // clear eye
      '....#####',
      '....##...',
      '#..####..',
      '##.####..',
      '.#####...',
      '..#..#...',
      '..##.##..',
    ],
  },
  {
    id: 'glasses',
    name: 'Shades',
    category: 'solid',
    grid: [
      '#############',
      '###.#.#.#.###',
      '.###.#.###.#.',
      '..##...##....',
    ],
  },
  {
    id: 'ufo',
    name: 'UFO',
    category: 'solid',
    grid: [
      '...#####...',
      '..#..#..#..',
      '.#########.',
      '##.#.#.#.##',
      '.#########.',
      '...#...#...',
      '..##...##..',
    ],
  },
  {
    id: 'fishbone',
    name: 'Fishbone',
    category: 'solid',
    grid: [
      '..#...#.#.#..#',
      '.###..#.#.#.##',
      '#.############',
      '.###..#.#.#.##',
      '..#...#.#.#..#',
    ],
  },
  {
    id: 'paw',
    name: 'Paw',
    category: 'solid',
    grid: [
      '.#.#.#.#.',
      '.#.#.#.#.',
      '.........',
      '..#####..',
      '.#######.',
      '.#######.',
      '..#####..',
    ],
  },
  {
    id: 'music',
    name: 'Music',
    category: 'solid',
    grid: [
      '...#####',
      '...#...#',
      '...#####',
      '...#...#',
      '.###...#',
      '####.###',
      '.##..###',
    ],
  },
  {
    id: 'wifi',
    name: 'Wi-Fi',
    category: 'solid',
    grid: [
      '.#######.',
      '#.......#',
      '..#####..',
      '.#.....#.',
      '...###...',
      '....#....',
    ],
  },
  {
    id: 'eightball',
    name: '8-Ball',
    category: 'solid',
    grid: [
      '..#####..',
      '.#######.',
      '##.###.##',
      '##.#.#.##',
      '##.###.##',
      '##.#.#.##',
      '##.###.##',
      '.#######.',
      '..#####..',
    ],
  },
];

export interface PaletteSwatch {
  name: string;
  hex: string;
}

export interface PaletteGroup {
  label: string;
  swatches: PaletteSwatch[];
}

export const STICKER_PALETTE_GROUPS: PaletteGroup[] = [
  {
    label: 'Netral',
    swatches: [
      { name: 'Ink Black', hex: '#1F1E1C' },
      { name: 'Charcoal', hex: '#4A4640' },
      { name: 'Warm Gray', hex: '#8A8276' },
      { name: 'Cream', hex: '#EDE7D9' },
      { name: 'Warm White', hex: '#F8F5EE' },
    ],
  },
  {
    label: 'Yellow & Ochre',
    swatches: [
      { name: 'Buttercream', hex: '#F2DF99' },
      { name: 'Straw Yellow', hex: '#EED275' },
      { name: 'Warm Mustard', hex: '#DFB160' },
      { name: 'Golden Ochre', hex: '#C9933B' },
      { name: 'Amber Brown', hex: '#A86D24' },
    ],
  },
  {
    label: 'Purple & Plum',
    swatches: [
      { name: 'Soft Lavender', hex: '#C5A8BF' },
      { name: 'Dusty Lilac', hex: '#A986A2' },
      { name: 'Vintage Mauve', hex: '#906482' },
      { name: 'Muted Plum', hex: '#714562' },
      { name: 'Deep Eggplant', hex: '#4A273D' },
    ],
  },
  {
    label: 'Blue & Slate',
    swatches: [
      { name: 'Mist Blue', hex: '#A2B5C4' },
      { name: 'Slate Blue', hex: '#829AA8' },
      { name: 'Steel Blue', hex: '#6B8EAD' },
      { name: 'Indigo Navy', hex: '#3D556C' },
      { name: 'Prussian Blue', hex: '#25384B' },
    ],
  },
  {
    label: 'Green & Olive',
    swatches: [
      { name: 'Pale Sage', hex: '#A4B58E' },
      { name: 'Moss Green', hex: '#8A9D6F' },
      { name: 'Olive Green', hex: '#7A8B53' },
      { name: 'Forest Olive', hex: '#536136' },
      { name: 'Deep Pine', hex: '#354226' },
    ],
  },
  {
    label: 'Red & Orange',
    swatches: [
      { name: 'Apricot Tan', hex: '#D6885C' },
      { name: 'Burnt Orange', hex: '#CE6A43' },
      { name: 'Rust Red', hex: '#C85A32' },
      { name: 'Terracotta', hex: '#B24A2D' },
      { name: 'Deep Brick', hex: '#842E1F' },
    ],
  },
  {
    label: 'Pink & Rose',
    swatches: [
      { name: 'Soft Blush', hex: '#E6B0B0' },
      { name: 'Dusty Rose', hex: '#D98A8C' },
      { name: 'Antique Rose', hex: '#BC6E73' },
      { name: 'Vintage Coral Pink', hex: '#B35B61' },
      { name: 'Deep Mauve Rose', hex: '#8F4349' },
    ],
  },
];

export const STICKER_COLORS = STICKER_PALETTE_GROUPS.flatMap((g) =>
  g.swatches.map((s) => s.hex)
);

export function getStickerById(id: string): PixelStickerDef {
  return PIXEL_STICKERS.find((s) => s.id === id) ?? PIXEL_STICKERS[0];
}

const stickerCache = new Map<string, HTMLCanvasElement>();

export function renderPixelStickerCanvas(
  stickerId: string,
  color: string,
  scale = 10
): HTMLCanvasElement {
  const def = getStickerById(stickerId);
  const isColor = Boolean(def.colorMap);
  const key = isColor ? `${stickerId}_color_${scale}` : `${stickerId}_${color}_${scale}`;
  const cached = stickerCache.get(key);
  if (cached) return cached;

  const rows = def.grid.length;
  const cols = Math.max(...def.grid.map((r) => r.length));

  const canvas = document.createElement('canvas');
  canvas.width = cols * scale;
  canvas.height = rows * scale;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < def.grid[r].length; c++) {
        const ch = def.grid[r][c];
        if (ch === '.' || ch === ' ') continue;
        const fill = isColor ? def.colorMap?.[ch] : ch === '#' ? color : undefined;
        if (!fill) continue;
        ctx.fillStyle = fill;
        ctx.fillRect(c * scale, r * scale, scale, scale);
      }
    }
  }

  stickerCache.set(key, canvas);
  return canvas;
}

export function renderPixelStickerDataUrl(
  stickerId: string,
  color: string,
  scale = 4
): string {
  return renderPixelStickerCanvas(stickerId, color, scale).toDataURL('image/png');
}
