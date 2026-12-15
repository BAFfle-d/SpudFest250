import {
  MAX_GAME_LEVEL,
  PRIZE_REQUIRED_MASTERED_GAMES,
  getAvatarById,
} from '../data/arcadeData';
import type { AvatarId, MiniGameId, PlayerProgress } from '../types/arcade';
import { getCharacterProgress } from '../utils/storage';

// --- 1. Avatar Unlock, Perks & 5-Level Per-Character Progression Economy ---

export function canUnlockAvatar(progress: PlayerProgress, avatarId: AvatarId): boolean {
  if (progress.unlockedAvatars.includes(avatarId)) return false;
  const avatar = getAvatarById(avatarId);
  const currentChar = getCharacterProgress(progress, progress.selectedAvatar);
  return currentChar.tokens >= avatar.cost;
}

export function unlockAvatar(
  progress: PlayerProgress,
  avatarId: AvatarId
): { ok: boolean; progress: PlayerProgress; reason?: string } {
  if (progress.unlockedAvatars.includes(avatarId)) {
    return {
      ok: true,
      progress: { ...progress, selectedAvatar: avatarId },
    };
  }
  const avatar = getAvatarById(avatarId);
  const currentChar = getCharacterProgress(progress, progress.selectedAvatar);
  if (currentChar.tokens < avatar.cost) {
    return {
      ok: false,
      progress,
      reason: `Need ${avatar.cost - currentChar.tokens} more Spud Tokens!`,
    };
  }
  return {
    ok: true,
    progress: {
      ...progress,
      unlockedAvatars: [...progress.unlockedAvatars, avatarId],
      selectedAvatar: avatarId,
      characterProgress: {
        ...progress.characterProgress,
        [progress.selectedAvatar]: {
          ...currentChar,
          tokens: currentChar.tokens - avatar.cost,
        },
      },
    },
  };
}

export function getMasteredGamesCount(
  progress: PlayerProgress,
  avatarId: AvatarId = progress.selectedAvatar
): number {
  const charProg = getCharacterProgress(progress, avatarId);
  return Object.values(charProg.levelsCompleted).filter(
    (lvl) => typeof lvl === 'number' && lvl >= MAX_GAME_LEVEL
  ).length;
}

export function getPassedGamesCount(
  progress: PlayerProgress,
  avatarId: AvatarId = progress.selectedAvatar
): number {
  const charProg = getCharacterProgress(progress, avatarId);
  return Object.values(charProg.levelsCompleted).filter(
    (lvl) => typeof lvl === 'number' && lvl >= 1
  ).length;
}

export function isColoringBookUnlocked(progress: PlayerProgress): boolean {
  return (
    getMasteredGamesCount(progress, progress.selectedAvatar) >= PRIZE_REQUIRED_MASTERED_GAMES ||
    progress.unlockedAvatars.some(
      (id) => getMasteredGamesCount(progress, id) >= PRIZE_REQUIRED_MASTERED_GAMES
    )
  );
}

export interface AvatarModifiers {
  bonusTokens: number;
  speedMultiplier: number;
  hitRadiusBonus: number;
  meterEase: number;
}

export function getAvatarGameModifiers(
  avatarId: AvatarId,
  gameId: MiniGameId
): AvatarModifiers {
  const mods: AvatarModifiers = {
    bonusTokens: 0,
    speedMultiplier: 1,
    hitRadiusBonus: 0,
    meterEase: 1,
  };

  switch (avatarId) {
    case 'potato_bipedal':
      if (gameId === 'spud_diner') mods.bonusTokens = 2;
      break;
    case 'potato_wheeled':
      if (gameId === 'town_cleanup') mods.speedMultiplier = 1.2;
      break;
    case 'potato_hover':
      mods.bonusTokens = 2;
      if (gameId === 'town_cleanup') mods.speedMultiplier = 1.3;
      break;
    case 'critter_fox':
      if (gameId === 'i_spy') {
        mods.hitRadiusBonus = 12;
        mods.bonusTokens = 2;
      }
      break;
    case 'critter_chipmunk':
      if (gameId === 'town_cleanup') {
        mods.hitRadiusBonus = 16;
        mods.bonusTokens = 1;
      }
      break;
    case 'critter_rabbit':
      mods.bonusTokens = 2;
      if (gameId === 'i_spy') mods.hitRadiusBonus = 10;
      break;
    case 'classic_bipedal':
      if (gameId === 'tic_tac_toe') mods.bonusTokens = 2;
      break;
    case 'classic_wheeled':
      if (gameId === 'spud_toss') {
        mods.meterEase = 0.72;
        mods.hitRadiusBonus = 8;
      }
      break;
    case 'classic_drone':
      mods.bonusTokens = 2;
      if (gameId === 'boat_race' || gameId === 'town_cleanup') {
        mods.hitRadiusBonus = 14;
      }
      break;
    case 'pirate_deckhand':
      if (gameId === 'boat_race') mods.speedMultiplier = 1.15;
      break;
    case 'pirate_cook':
      if (gameId === 'spud_diner' || gameId === 'spud_toss') mods.bonusTokens = 2;
      break;
    case 'pirate_first_matey':
      mods.bonusTokens = 2;
      if (gameId === 'boat_race') mods.speedMultiplier = 1.12;
      break;
  }

  return mods;
}

export function calculateLevelTokenReward(
  baseTokens: number,
  level: number,
  avatarId: AvatarId,
  gameId: MiniGameId
): number {
  const safeLevel = Math.min(MAX_GAME_LEVEL, Math.max(1, Math.round(level)));
  const levelBonus = safeLevel - 1; // Level 1 = +0, Level 5 = +4
  const { bonusTokens } = getAvatarGameModifiers(avatarId, gameId);
  return Math.max(3, Math.min(16, Math.round(baseTokens) + levelBonus + bonusTokens));
}

export function pickRandomizedIds<T>(
  pool: readonly T[],
  count: number,
  rng = Math.random
): T[] {
  const copy = [...pool];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, Math.min(count, copy.length));
}

// --- 2. Robotater Tic-Tac-Toe Logic ---

export type TicTacCell = 'player' | 'bot' | null;

const WIN_LINES: [number, number, number][] = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

export function checkTicTacToeWinner(
  board: TicTacCell[]
): { winner: 'player' | 'bot' | 'draw' | null; line: number[] | null } {
  for (const line of WIN_LINES) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], line };
    }
  }
  if (board.every((cell) => cell !== null)) {
    return { winner: 'draw', line: null };
  }
  return { winner: null, line: null };
}

/**
 * Scales smoothly across Levels 1..5:
 * Level 1 smartness = 0.2, Level 5 smartness = 0.9.
 */
export function pickFriendlyBotMove(
  board: TicTacCell[],
  rng = Math.random,
  level = 1
): number {
  const empty = board
    .map((val, idx) => (val === null ? idx : -1))
    .filter((idx) => idx !== -1);
  if (empty.length === 0) return -1;

  const smartness = Math.min(0.92, 0.2 + (Math.max(1, level) - 1) * 0.18);

  if (rng() < smartness) {
    for (const idx of empty) {
      const next = [...board];
      next[idx] = 'bot';
      if (checkTicTacToeWinner(next).winner === 'bot') return idx;
    }
  }

  if (rng() < smartness * 0.85) {
    for (const idx of empty) {
      const next = [...board];
      next[idx] = 'player';
      if (checkTicTacToeWinner(next).winner === 'player') return idx;
    }
  }

  const pickIndex = Math.floor(rng() * empty.length);
  return empty[Math.min(pickIndex, empty.length - 1)];
}

// --- 3. Loaded Spud Diner Order Logic ---

export type ToppingId = 'cheese' | 'sour_cream' | 'bacon' | 'chives';

export function checkSpudOrderStep(
  targetOrder: ToppingId[],
  currentToppings: ToppingId[],
  clickedTopping: ToppingId
): { status: 'progress' | 'complete' | 'wrong'; nextToppings: ToppingId[] } {
  const stepIndex = currentToppings.length;
  if (stepIndex >= targetOrder.length) {
    return { status: 'complete', nextToppings: currentToppings };
  }
  if (targetOrder[stepIndex] === clickedTopping) {
    const nextToppings = [...currentToppings, clickedTopping];
    return {
      status: nextToppings.length === targetOrder.length ? 'complete' : 'progress',
      nextToppings,
    };
  }
  return { status: 'wrong', nextToppings: currentToppings };
}

export function calculateDinerReward(servedCount: number): number {
  return Math.max(4, Math.min(10, 3 + servedCount));
}

// --- 4. Spud Toss Scoring Logic ---

export interface TossTargetConfig {
  holeX: number;
  holeY: number;
  holeRadius: number;
  boardLeft: number;
  boardRight: number;
  boardTop: number;
  boardBottom: number;
}

export function evaluateTossLanding(
  x: number,
  y: number,
  cfg: TossTargetConfig,
  passedBonusRing: boolean
): { points: number; result: 'hole' | 'board' | 'grass' } {
  const dx = x - cfg.holeX;
  const dy = y - cfg.holeY;
  const dist = Math.hypot(dx, dy);
  const multiplier = passedBonusRing ? 2 : 1;

  if (dist <= cfg.holeRadius) {
    return { points: 3 * multiplier, result: 'hole' };
  }
  if (x >= cfg.boardLeft && x <= cfg.boardRight && y >= cfg.boardTop && y <= cfg.boardBottom) {
    return { points: 1 * multiplier, result: 'board' };
  }
  return { points: 0, result: 'grass' };
}

// --- 5. Town Cleanup Rock Pushing Helper ---

export interface ArenaRock {
  x: number;
  y: number;
  radius: number;
}

export function resolvePushableRocks(
  px: number,
  py: number,
  playerRadius: number,
  rocks: ArenaRock[],
  minX: number,
  maxX: number,
  minY: number,
  maxY: number
): { px: number; py: number } {
  let outX = px;
  let outY = py;

  for (const rock of rocks) {
    const dx = rock.x - outX;
    const dy = rock.y - outY;
    const dist = Math.hypot(dx, dy);
    const minDist = playerRadius + rock.radius;
    if (dist > 0.001 && dist < minDist) {
      const push = minDist - dist;
      const nx = dx / dist;
      const ny = dy / dist;
      // Slide rock forward smoothly inside arena bounds
      const nextRx = Math.max(minX + rock.radius, Math.min(maxX - rock.radius, rock.x + nx * push));
      const nextRy = Math.max(minY + rock.radius, Math.min(maxY - rock.radius, rock.y + ny * push));
      rock.x = nextRx;
      rock.y = nextRy;
      // Keep player gently outside rock if rock hit a wall
      const afterDx = rock.x - outX;
      const afterDy = rock.y - outY;
      const afterDist = Math.hypot(afterDx, afterDy);
      if (afterDist > 0.001 && afterDist < minDist) {
        const back = minDist - afterDist;
        outX -= (afterDx / afterDist) * back;
        outY -= (afterDy / afterDist) * back;
      }
    }
  }

  return {
    px: Math.max(minX, Math.min(maxX, outX)),
    py: Math.max(minY, Math.min(maxY, outY)),
  };
}

// --- 6. Lost Critters Maze Logic (5 Levels!) ---
// 1 = wall (hedge), 0 = open garden path, 2 = berry, 3 = family goal
export const CRITTERS_MAZE_GRID: number[][] = [
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  [1, 0, 0, 0, 1, 2, 0, 0, 0, 2, 1],
  [1, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1],
  [1, 0, 1, 2, 0, 0, 0, 2, 1, 0, 1],
  [1, 0, 1, 1, 1, 1, 1, 0, 1, 0, 1],
  [1, 2, 0, 0, 0, 3, 1, 0, 0, 0, 1],
  [1, 1, 1, 0, 1, 0, 1, 1, 1, 0, 1],
  [1, 2, 0, 0, 1, 0, 0, 2, 0, 0, 1],
  [1, 0, 1, 1, 1, 1, 1, 1, 1, 0, 1],
  [1, 0, 0, 0, 2, 0, 0, 0, 0, 2, 1],
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
];

const MAZE_LEVELS: number[][][] = [
  // Level 1: Short, breezy hedge path
  [
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 0, 0, 2, 0, 0, 1, 2, 0, 0, 1],
    [1, 0, 1, 1, 1, 0, 1, 0, 1, 0, 1],
    [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1],
    [1, 1, 1, 0, 1, 0, 1, 1, 1, 0, 1],
    [1, 2, 0, 0, 0, 3, 0, 0, 2, 0, 1],
    [1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1],
    [1, 0, 0, 2, 0, 0, 0, 0, 0, 2, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  ],
  // Level 2: Gentle bends
  [
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 0, 0, 0, 1, 2, 0, 0, 0, 2, 1],
    [1, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1],
    [1, 0, 1, 2, 0, 0, 0, 2, 1, 0, 1],
    [1, 0, 1, 1, 1, 1, 1, 0, 1, 0, 1],
    [1, 2, 0, 0, 0, 3, 0, 0, 0, 0, 1],
    [1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1],
    [1, 2, 0, 0, 0, 2, 0, 0, 0, 2, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  ],
  // Level 3: Classic winding garden
  CRITTERS_MAZE_GRID,
  // Level 4: Longer berry detour
  [
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 0, 1, 2, 0, 0, 1, 2, 0, 0, 1],
    [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1],
    [1, 0, 0, 0, 1, 0, 0, 0, 1, 2, 1],
    [1, 1, 1, 0, 1, 1, 1, 0, 1, 0, 1],
    [1, 2, 0, 0, 0, 3, 1, 0, 0, 0, 1],
    [1, 0, 1, 1, 1, 1, 1, 1, 1, 0, 1],
    [1, 0, 0, 2, 0, 0, 2, 0, 0, 0, 1],
    [1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1],
    [1, 2, 0, 0, 0, 0, 2, 0, 0, 2, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  ],
  // Level 5: Master hedge labyrinth
  [
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 0, 0, 2, 1, 2, 0, 0, 0, 2, 1],
    [1, 1, 1, 0, 1, 0, 1, 1, 1, 0, 1],
    [1, 2, 0, 0, 0, 0, 1, 2, 0, 0, 1],
    [1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1],
    [1, 0, 1, 2, 0, 3, 1, 0, 0, 2, 1],
    [1, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1],
    [1, 0, 0, 0, 1, 0, 0, 2, 0, 0, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1],
    [1, 2, 0, 0, 2, 0, 0, 0, 0, 0, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  ],
];

export function getMazeForLevel(level: number): number[][] {
  const idx = Math.min(MAZE_LEVELS.length - 1, Math.max(0, Math.round(level) - 1));
  return MAZE_LEVELS[idx];
}

export function canMoveInMaze(grid: number[][], row: number, col: number): boolean {
  if (row < 0 || col < 0 || row >= grid.length || col >= grid[0].length) {
    return false;
  }
  return grid[row][col] !== 1;
}

export function isMazeSolvable(
  grid: number[][],
  startRow: number,
  startCol: number,
  goalValue = 3
): boolean {
  if (!canMoveInMaze(grid, startRow, startCol)) return false;
  const rows = grid.length;
  const cols = grid[0].length;
  const visited = Array.from({ length: rows }, () => Array<boolean>(cols).fill(false));
  const queue: [number, number][] = [[startRow, startCol]];
  visited[startRow][startCol] = true;

  const dirs: [number, number][] = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ];

  while (queue.length > 0) {
    const [r, c] = queue.shift()!;
    if (grid[r][c] === goalValue) return true;
    for (const [dr, dc] of dirs) {
      const nr = r + dr;
      const nc = c + dc;
      if (canMoveInMaze(grid, nr, nc) && !visited[nr][nc]) {
        visited[nr][nc] = true;
        queue.push([nr, nc]);
      }
    }
  }
  return false;
}

// --- 7. Spud Spelling Curriculum Logic (Levels 1..5, silent escalation) ---

export interface SpellingWordItem {
  word: string;
  clue: string;
  iconKind: string;
  tiles: string[];
}

interface RawSpellingEntry {
  word: string;
  clue: string;
  iconKind: string;
}

const VOWEL_WORDS: RawSpellingEntry[] = [
  { word: 'a', clue: 'Red apple starts with...', iconKind: 'apple' },
  { word: 'e', clue: 'Big elephant starts with...', iconKind: 'elephant' },
  { word: 'i', clue: 'Cozy igloo starts with...', iconKind: 'igloo' },
  { word: 'o', clue: 'Friendly octopus starts with...', iconKind: 'octopus' },
  { word: 'u', clue: 'Rainy umbrella starts with...', iconKind: 'umbrella' },
];

const TWO_LETTER_WORDS: RawSpellingEntry[] = [
  { word: 'as', clue: 'Busy ___ a bee!', iconKind: 'bee' },
  { word: 'an', clue: 'Eat ___ orange!', iconKind: 'orange' },
  { word: 'to', clue: 'Walk ___ the town!', iconKind: 'road' },
  { word: 'me', clue: 'Point at ___!', iconKind: 'smile' },
  { word: 'my', clue: '___ bright red hat!', iconKind: 'hat' },
  { word: 'if', clue: '___ it rains, splash!', iconKind: 'cloud' },
  { word: 'it', clue: 'Look at ___ shine!', iconKind: 'star' },
];

const CVC_THREE_WORDS: RawSpellingEntry[] = [
  { word: 'cat', clue: 'A purring furry friend', iconKind: 'cat' },
  { word: 'hat', clue: 'Wear it on top of your head', iconKind: 'hat' },
  { word: 'hog', clue: 'A cheerful barnyard pig', iconKind: 'hog' },
  { word: 'rug', clue: 'Cozy mat on the floor', iconKind: 'rug' },
  { word: 'sun', clue: 'Shining bright in the sky', iconKind: 'sun' },
  { word: 'bug', clue: 'Tiny spotted garden beetle', iconKind: 'bug' },
  { word: 'cup', clue: 'Holds warm cocoa', iconKind: 'cup' },
  { word: 'map', clue: 'Shows roads around town', iconKind: 'map' },
];

const DIGRAPH_WORDS: RawSpellingEntry[] = [
  { word: 'chat', clue: 'Friendly talk with a pal', iconKind: 'chat' },
  { word: 'ship', clue: 'Sails across The Bay', iconKind: 'ship' },
  { word: 'thin', clue: 'Slender like a twig', iconKind: 'twig' },
  { word: 'shop', clue: 'A cozy little store', iconKind: 'shop' },
  { word: 'fish', clue: 'Swims under the waves', iconKind: 'fish' },
  { word: 'bath', clue: 'Bubbly tub time', iconKind: 'bath' },
  { word: 'chin', clue: 'Right below your smile', iconKind: 'smile' },
  { word: 'shed', clue: 'Little garden barn', iconKind: 'shed' },
];

const PHONETIC_FOUR_WORDS: RawSpellingEntry[] = [
  { word: 'plus', clue: 'Add more together (+)', iconKind: 'plus' },
  { word: 'wart', clue: 'Bumpy spot on a toad', iconKind: 'frog' },
  { word: 'tool', clue: 'Wrench for fixing bots', iconKind: 'tool' },
  { word: 'frog', clue: 'Green hopper by the pond', iconKind: 'frog' },
  { word: 'lamp', clue: 'Shines warm light at night', iconKind: 'lamp' },
  { word: 'tent', clue: 'Cozy triangle camp', iconKind: 'tent' },
  { word: 'drum', clue: 'Tap to make a beat', iconKind: 'drum' },
  { word: 'crab', clue: 'Snappy red bay friend', iconKind: 'crab' },
];

const CONTRACTION_WORDS: RawSpellingEntry[] = [
  { word: "can't", clue: 'can + not', iconKind: 'puzzle' },
  { word: "don't", clue: 'do + not', iconKind: 'puzzle' },
  { word: "won't", clue: 'will + not', iconKind: 'puzzle' },
  { word: "it's", clue: 'it + is', iconKind: 'star' },
  { word: "isn't", clue: 'is + not', iconKind: 'puzzle' },
];

const EXTRA_LETTERS = ['b', 'd', 'f', 'g', 'k', 'l', 'm', 'n', 'p', 'r', 's', 't'];

function buildTilesForWord(word: string, rng: () => number): string[] {
  const chars = word.split('');
  const extras: string[] = [];
  const candidates = pickRandomizedIds(EXTRA_LETTERS, 6, rng);
  for (const ch of candidates) {
    if (extras.length >= 2) break;
    if (!chars.includes(ch)) extras.push(ch);
  }
  return pickRandomizedIds([...chars, ...extras], chars.length + extras.length, rng);
}

export function getSpellingRoundsForLevel(
  level: number,
  rng = Math.random
): SpellingWordItem[] {
  const safeLevel = Math.min(MAX_GAME_LEVEL, Math.max(1, Math.round(level)));
  let entries: RawSpellingEntry[] = [];

  if (safeLevel === 1) {
    // Level 1: Just vowels and simple 2-letter words
    entries = [
      ...pickRandomizedIds(VOWEL_WORDS, 2, rng),
      ...pickRandomizedIds(TWO_LETTER_WORDS, 3, rng),
    ];
  } else if (safeLevel === 2) {
    // Level 2: 2- and 3-letter words (no th/sh/ch digraphs yet)
    entries = [
      ...pickRandomizedIds(TWO_LETTER_WORDS, 1, rng),
      ...pickRandomizedIds(CVC_THREE_WORDS, 4, rng),
    ];
  } else if (safeLevel === 3) {
    // Level 3: 2/3-letter words + introduces th/sh/ch compound sounds
    entries = [
      ...pickRandomizedIds(DIGRAPH_WORDS, 3, rng),
      ...pickRandomizedIds(CVC_THREE_WORDS, 2, rng),
    ];
  } else if (safeLevel === 4) {
    // Level 4: Digraph/3-letter words + phonetic 4-letter words (no contractions)
    entries = [
      ...pickRandomizedIds(PHONETIC_FOUR_WORDS, 4, rng),
      ...pickRandomizedIds(DIGRAPH_WORDS, 1, rng),
    ];
  } else {
    // Level 5: Phonetic 4-letter words + contractions (can't, don't, won't...)
    entries = [
      ...pickRandomizedIds(CONTRACTION_WORDS, 3, rng),
      ...pickRandomizedIds(PHONETIC_FOUR_WORDS, 2, rng),
    ];
  }

  return pickRandomizedIds(entries, 5, rng).map((entry) => ({
    ...entry,
    tiles: buildTilesForWord(entry.word, rng),
  }));
}

// --- 8. Count the Taters Curriculum Logic (0..12 across Levels 1..5) ---

export type CountingQuestionKind =
  | 'count_taters'
  | 'before_after'
  | 'clock_hour'
  | 'dozen_crate'
  | 'number_line'
  | 'compare_group'
  | 'word_problem';

export interface CountingRound {
  kind: CountingQuestionKind;
  prompt: string;
  answer: number;
  choices: number[];
  // Visual context payloads
  countTotal?: number;
  sequence?: Array<number | null>;
  clockHour?: number;
  crateCount?: number;
  lineStart?: number;
  lineHop?: number;
  lineTarget?: number;
  compareLeft?: number;
  compareRight?: number;
  compareMode?: 'greater' | 'less';
  storyStart?: number;
  storyDelta?: number;
  storySubject?: 'nanobots' | 'potato_bots';
}

function makeNumericChoices(
  answer: number,
  minVal: number,
  maxVal: number,
  rng: () => number
): number[] {
  const pool: number[] = [];
  for (let n = minVal; n <= maxVal; n++) {
    if (n !== answer) pool.push(n);
  }
  const distractors = pickRandomizedIds(pool, 3, rng);
  return [answer, ...distractors].sort((a, b) => a - b);
}

export function getCountingRoundsForLevel(
  level: number,
  rng = Math.random
): CountingRound[] {
  const safeLevel = Math.min(MAX_GAME_LEVEL, Math.max(1, Math.round(level)));
  const rounds: CountingRound[] = [];

  if (safeLevel === 1) {
    // Level 1 (1-10): Count Potato Bots & copy the number shape
    const targets = pickRandomizedIds([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 5, rng);
    for (const total of targets) {
      rounds.push({
        kind: 'count_taters',
        prompt: 'Tap to count the Potato Bots, trace the number, and pick the match!',
        answer: total,
        countTotal: total,
        choices: makeNumericChoices(total, 1, 10, rng),
      });
    }
    return rounds;
  }

  if (safeLevel === 2) {
    // Level 2 (1-10): What number comes next, what number came before
    const anchors = pickRandomizedIds([2, 3, 4, 5, 6, 7, 8], 5, rng);
    anchors.forEach((mid, idx) => {
      const askNext = idx % 2 === 0;
      if (askNext) {
        const ans = mid + 1;
        rounds.push({
          kind: 'before_after',
          prompt: `What number comes next after ${mid}?`,
          answer: ans,
          sequence: [mid - 1, mid, null],
          choices: makeNumericChoices(ans, 1, 10, rng),
        });
      } else {
        const ans = mid - 1;
        rounds.push({
          kind: 'before_after',
          prompt: `What number came right before ${mid}?`,
          answer: ans,
          sequence: [null, mid, mid + 1],
          choices: makeNumericChoices(ans, 1, 10, rng),
        });
      }
    });
    return rounds;
  }

  if (safeLevel === 3) {
    // Level 3 (1-12): Clocks & Dozen crates
    const hours = pickRandomizedIds([2, 3, 5, 6, 8, 9, 11, 12], 3, rng);
    const crates = pickRandomizedIds([6, 9, 10, 12], 2, rng);

    rounds.push({
      kind: 'clock_hour',
      prompt: `What o'clock does the Town Hall clock show?`,
      answer: hours[0],
      clockHour: hours[0],
      choices: makeNumericChoices(hours[0], 1, 12, rng),
    });
    rounds.push({
      kind: 'dozen_crate',
      prompt:
        crates[0] === 12
          ? 'A full dozen carton! How many spuds are in 1 dozen?'
          : crates[0] === 6
          ? 'Half a dozen spuds! How many spuds are in the crate?'
          : 'Count how many spuds are packed in the 12-slot crate!',
      answer: crates[0],
      crateCount: crates[0],
      choices: makeNumericChoices(crates[0], 1, 12, rng),
    });
    rounds.push({
      kind: 'clock_hour',
      prompt: `Look at the short hour hand. What o'clock is it?`,
      answer: hours[1],
      clockHour: hours[1],
      choices: makeNumericChoices(hours[1], 1, 12, rng),
    });
    rounds.push({
      kind: 'dozen_crate',
      prompt:
        crates[1] === 12
          ? 'Count the full dozen tray! How many spuds fill a dozen?'
          : crates[1] === 6
          ? 'Count half a dozen spuds in the crate!'
          : 'Count the spuds sitting in the dozen crate!',
      answer: crates[1],
      crateCount: crates[1],
      choices: makeNumericChoices(crates[1], 1, 12, rng),
    });
    rounds.push({
      kind: 'clock_hour',
      prompt: `Time for the Town Parade! What o'clock is on the clock?`,
      answer: hours[2],
      clockHour: hours[2],
      choices: makeNumericChoices(hours[2], 1, 12, rng),
    });
    return rounds;
  }

  if (safeLevel === 4) {
    // Level 4 (0-12): Number lines
    const specs: Array<{ start: number; hop: number }> = pickRandomizedIds(
      [
        { start: 0, hop: 0 },
        { start: 0, hop: 4 },
        { start: 2, hop: 5 },
        { start: 6, hop: -6 },
        { start: 9, hop: -4 },
        { start: 7, hop: 5 },
        { start: 4, hop: 6 },
      ],
      5,
      rng
    );

    for (const s of specs) {
      const target = Math.max(0, Math.min(12, s.start + s.hop));
      const prompt =
        s.hop === 0
          ? 'Tot is resting at the very start of the number line! Where is Tot?'
          : s.hop > 0
          ? `Tot starts at ${s.start} and hops +${s.hop} forward. Which number does Tot land on?`
          : `Tot starts at ${s.start} and hops ${Math.abs(s.hop)} steps back. Which number is Tot on?`;

      rounds.push({
        kind: 'number_line',
        prompt,
        answer: target,
        lineStart: s.start,
        lineHop: s.hop,
        lineTarget: target,
        choices: makeNumericChoices(target, 0, 12, rng),
      });
    }
    return rounds;
  }

  // Level 5 (0-12): Greater/less than, count how many, and basic word problems with number lines & graphics
  const wordProblems: CountingRound[] = [
    {
      kind: 'word_problem',
      prompt:
        '3 nanobots are buzzing by The Great Tree. 1 nanobot flies away. How many nanobots are left?',
      answer: 2,
      storyStart: 3,
      storyDelta: -1,
      storySubject: 'nanobots',
      lineStart: 3,
      lineHop: -1,
      lineTarget: 2,
      choices: makeNumericChoices(2, 0, 12, rng),
    },
    {
      kind: 'word_problem',
      prompt:
        '4 Potato Bots are rolling to Spud Diner. 3 more join them. How many Potato Bots altogether?',
      answer: 7,
      storyStart: 4,
      storyDelta: 3,
      storySubject: 'potato_bots',
      lineStart: 4,
      lineHop: 3,
      lineTarget: 7,
      choices: makeNumericChoices(7, 0, 12, rng),
    },
    {
      kind: 'word_problem',
      prompt:
        '5 nanobots hover over Town Hall. All 5 nanobots zoom home! How many nanobots are left?',
      answer: 0,
      storyStart: 5,
      storyDelta: -5,
      storySubject: 'nanobots',
      lineStart: 5,
      lineHop: -5,
      lineTarget: 0,
      choices: makeNumericChoices(0, 0, 12, rng),
    },
  ];

  const comparisons: CountingRound[] = [
    {
      kind: 'compare_group',
      prompt: 'Which group has GREATER (more) Potato Bots?',
      answer: 9,
      compareLeft: 9,
      compareRight: 4,
      compareMode: 'greater',
      choices: [9, 4],
    },
    {
      kind: 'compare_group',
      prompt: 'Which group has LESS (fewer) Potato Bots?',
      answer: 3,
      compareLeft: 8,
      compareRight: 3,
      compareMode: 'less',
      choices: [8, 3],
    },
  ];

  return [...wordProblems, ...comparisons];
}

