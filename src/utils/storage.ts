import { STARTER_AVATAR_IDS } from '../data/arcadeData';
import type { AvatarId, CustomSpritesMap, MiniGameId, PlayerProgress } from '../types/arcade';

const PROGRESS_KEY = 'robotater_arcade_progress_v1';
const SPRITES_KEY = 'robotater_arcade_custom_sprites_v1';

export function getDefaultProgress(): PlayerProgress {
  return {
    tokens: 0,
    unlockedAvatars: [...STARTER_AVATAR_IDS],
    selectedAvatar: 'potato_bipedal',
    gamesCompleted: {},
    levelsCompleted: {},
    muted: false,
  };
}

export function loadProgress(): PlayerProgress {
  const defaults = getDefaultProgress();
  if (typeof window === 'undefined') return defaults;

  try {
    const raw = window.localStorage.getItem(PROGRESS_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<PlayerProgress>;
    const unlockedSet = new Set<AvatarId>([
      ...STARTER_AVATAR_IDS,
      ...(Array.isArray(parsed.unlockedAvatars) ? parsed.unlockedAvatars : []),
    ]);
    const selected =
      parsed.selectedAvatar && unlockedSet.has(parsed.selectedAvatar)
        ? parsed.selectedAvatar
        : defaults.selectedAvatar;

    return {
      tokens: typeof parsed.tokens === 'number' && parsed.tokens >= 0 ? Math.floor(parsed.tokens) : 0,
      unlockedAvatars: Array.from(unlockedSet),
      selectedAvatar: selected,
      gamesCompleted: parsed.gamesCompleted ?? {},
      levelsCompleted: parsed.levelsCompleted ?? {},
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
  level = 1
): PlayerProgress {
  const safeEarned = Math.max(1, Math.round(earnedTokens));
  const prevCount = progress.gamesCompleted[gameId] ?? 0;
  const prevBestLevel = progress.levelsCompleted[gameId] ?? 0;
  return {
    ...progress,
    tokens: progress.tokens + safeEarned,
    gamesCompleted: {
      ...progress.gamesCompleted,
      [gameId]: prevCount + 1,
    },
    levelsCompleted: {
      ...progress.levelsCompleted,
      [gameId]: Math.max(prevBestLevel, Math.min(5, Math.max(1, level))),
    },
  };
}
