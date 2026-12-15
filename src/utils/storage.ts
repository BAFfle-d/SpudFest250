import { AVATARS, STARTER_AVATAR_IDS } from '../data/arcadeData';
import type {
  AvatarId,
  CharacterProgress,
  CustomSpritesMap,
  MiniGameId,
  PlayerProgress,
} from '../types/arcade';

const PROGRESS_KEY = 'robotater_arcade_progress_v2';
const LEGACY_PROGRESS_KEY = 'robotater_arcade_progress_v1';
const SPRITES_KEY = 'robotater_arcade_custom_sprites_v1';

/** Pal ids renamed in Dec 2026 to match the book art; old saves keep their progress. */
const RENAMED_AVATAR_IDS: Record<string, AvatarId> = {
  potato_bipedal: 'potato_chef',
  potato_wheeled: 'potato_kid',
  potato_hover: 'potato_councillor',
  critter_rabbit: 'critter_kangaroo',
  classic_drone: 'classic_hover',
  pirate_deckhand: 'pirate_crew',
};

function migrateAvatarId(id: string): AvatarId {
  return (RENAMED_AVATAR_IDS[id] ?? id) as AvatarId;
}

export function getEmptyCharacterProgress(): CharacterProgress {
  return {
    tokens: 0,
    gamesCompleted: {},
    levelsCompleted: {},
  };
}

export function getDefaultProgress(): PlayerProgress {
  return {
    unlockedAvatars: [...STARTER_AVATAR_IDS],
    selectedAvatar: 'potato_chef',
    characterProgress: {},
    muted: false,
  };
}

export function getCharacterProgress(
  progress: PlayerProgress,
  avatarId: AvatarId = progress.selectedAvatar
): CharacterProgress {
  const saved = progress.characterProgress?.[avatarId];
  if (!saved) return getEmptyCharacterProgress();
  return {
    tokens: typeof saved.tokens === 'number' && saved.tokens >= 0 ? Math.floor(saved.tokens) : 0,
    gamesCompleted: saved.gamesCompleted ?? {},
    levelsCompleted: saved.levelsCompleted ?? {},
  };
}

export function loadProgress(): PlayerProgress {
  const defaults = getDefaultProgress();
  if (typeof window === 'undefined') return defaults;

  try {
    const raw =
      window.localStorage.getItem(PROGRESS_KEY) ??
      window.localStorage.getItem(LEGACY_PROGRESS_KEY);
    if (!raw) return defaults;

    const parsed = JSON.parse(raw) as Partial<PlayerProgress> & {
      tokens?: number;
      gamesCompleted?: Partial<Record<MiniGameId, number>>;
      levelsCompleted?: Partial<Record<MiniGameId, number>>;
    };

    const knownIds = new Set<string>(AVATARS.map((a) => a.id));
    const unlockedSet = new Set<AvatarId>([
      ...STARTER_AVATAR_IDS,
      ...(Array.isArray(parsed.unlockedAvatars) ? parsed.unlockedAvatars : [])
        .map((id) => migrateAvatarId(id))
        .filter((id) => knownIds.has(id)),
    ]);
    const savedSelected = parsed.selectedAvatar ? migrateAvatarId(parsed.selectedAvatar) : null;
    const selected =
      savedSelected && unlockedSet.has(savedSelected) ? savedSelected : defaults.selectedAvatar;

    const characterProgress: Partial<Record<AvatarId, CharacterProgress>> = {};
    for (const [id, prog] of Object.entries(parsed.characterProgress ?? {})) {
      const newId = migrateAvatarId(id);
      if (knownIds.has(newId) && prog) characterProgress[newId] = prog;
    }

    // Migrate legacy single-save data cleanly if v1 existed
    if (
      !parsed.characterProgress &&
      (typeof parsed.tokens === 'number' ||
        parsed.gamesCompleted ||
        parsed.levelsCompleted)
    ) {
      characterProgress[selected] = {
        tokens:
          typeof parsed.tokens === 'number' && parsed.tokens >= 0
            ? Math.floor(parsed.tokens)
            : 0,
        gamesCompleted: parsed.gamesCompleted ?? {},
        levelsCompleted: parsed.levelsCompleted ?? {},
      };
    }

    return {
      unlockedAvatars: Array.from(unlockedSet),
      selectedAvatar: selected,
      characterProgress,
      muted: Boolean(parsed.muted),
    };
  } catch {
    return defaults;
  }
}

export function saveProgress(progress: PlayerProgress): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota issues
  }
}

export function loadCustomSprites(): CustomSpritesMap {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(SPRITES_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as CustomSpritesMap;
  } catch {
    return {};
  }
}

export function saveCustomSprites(sprites: CustomSpritesMap): boolean {
  if (typeof window === 'undefined') return false;
  try {
    window.localStorage.setItem(SPRITES_KEY, JSON.stringify(sprites));
    return true;
  } catch {
    return false;
  }
}

export function incrementGameCompleted(
  progress: PlayerProgress,
  gameId: MiniGameId,
  earnedTokens: number,
  level = 1,
  /** False for a loss or a 2-player match: tokens still count, but no level or unlock progress. */
  passed = true
): PlayerProgress {
  const safeEarned = Math.max(1, Math.round(earnedTokens));
  const currentChar = getCharacterProgress(progress, progress.selectedAvatar);
  const prevCount = currentChar.gamesCompleted[gameId] ?? 0;
  const prevBestLevel = currentChar.levelsCompleted[gameId] ?? 0;

  return {
    ...progress,
    characterProgress: {
      ...progress.characterProgress,
      [progress.selectedAvatar]: {
        tokens: currentChar.tokens + safeEarned,
        gamesCompleted: {
          ...currentChar.gamesCompleted,
          [gameId]: prevCount + 1,
        },
        levelsCompleted: passed
          ? {
              ...currentChar.levelsCompleted,
              [gameId]: Math.max(prevBestLevel, Math.min(5, Math.max(1, level))),
            }
          : currentChar.levelsCompleted,
      },
    },
  };
}

