import { PALETTE } from './theme';
import { DEV_UNLOCKED_REGIONS } from './dev';

export type EarStyle = 'floppy' | 'pointy';
export type Accessory = 'none' | 'collar' | 'scarf' | 'goggles';

export interface PlayerLook {
  fur: number;
  ear: EarStyle;
  accessory: Accessory;
  accessoryColor: number;
}

export interface PlayerProfile {
  nickname: string;
  look: PlayerLook;
}

export interface SaveData {
  version: 1;
  profile: PlayerProfile | null;
  unlockedRegions: string[];
}

const SAVE_KEY = 'florauna.save.v1';
const DEFAULT_UNLOCKED = ['cidade-tecnologica'];

export function defaultLook(): PlayerLook {
  return {
    fur: 0,
    ear: 'floppy',
    accessory: 'scarf',
    accessoryColor: PALETTE.teal,
  };
}

function freshSave(): SaveData {
  return { version: 1, profile: null, unlockedRegions: [...DEFAULT_UNLOCKED] };
}

function readStorage(): SaveData {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return freshSave();
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    const profile = parsed.profile;
    const validProfile: PlayerProfile | null =
      profile && typeof profile.nickname === 'string' && profile.look
        ? {
            nickname: profile.nickname,
            look: {
              ...defaultLook(),
              ...profile.look,
            },
          }
        : null;

    return {
      version: 1,
      profile: validProfile,
      unlockedRegions:
        Array.isArray(parsed.unlockedRegions) && parsed.unlockedRegions.length > 0
          ? parsed.unlockedRegions.filter((id): id is string => typeof id === 'string')
          : [...DEFAULT_UNLOCKED],
    };
  } catch {
    return freshSave();
  }
}

let cache: SaveData | null = null;

export function getSave(): SaveData {
  if (!cache) cache = readStorage();
  return cache;
}

function persist(): void {
  if (!cache) return;
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(cache));
  } catch {
    /* armazenamento indisponível: o jogo continua apenas em memória */
  }
}

export function saveProfile(profile: PlayerProfile): void {
  const data = getSave();
  data.profile = profile;
  persist();
}

export function isRegionUnlocked(regionId: string): boolean {
  return (
    getSave().unlockedRegions.includes(regionId) || DEV_UNLOCKED_REGIONS.includes(regionId)
  );
}

export function resetProgress(): void {
  cache = freshSave();
  persist();
}
