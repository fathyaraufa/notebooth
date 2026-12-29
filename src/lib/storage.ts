import { get, set } from 'idb-keyval';
import { BoardBackground, BoardItem } from '../types';

const BOARD_STORAGE_KEY = 'notebooth_board_v1';

export interface PersistedBoard {
  items: BoardItem[];
  background: BoardBackground;
  bgColor: string;
}

export async function saveBoardToDB(data: PersistedBoard): Promise<void> {
  try {
    await set(BOARD_STORAGE_KEY, data);
  } catch (err) {
    console.warn('Failed to auto-save board:', err);
  }
}

export async function loadBoardFromDB(): Promise<PersistedBoard | null> {
  try {
    const data = await get<PersistedBoard>(BOARD_STORAGE_KEY);
    return data ?? null;
  } catch (err) {
    console.warn('Failed to load board:', err);
    return null;
  }
}
