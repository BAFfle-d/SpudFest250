import {
  MAX_GAME_LEVEL,
  PRIZE_REQUIRED_MASTERED_GAMES,
  getAvatarById,
} from '../data/arcadeData';
import type { AvatarId, MiniGameId, PlayerProgress } from '../types/arcade';

// --- 1. Avatar Unlock, Perks & 5-Level Progression Economy ---

export function canUnlockAvatar(progress: PlayerProgress, avatarId: AvatarId): boolean {
  if (progress.unlockedAvatars.includes(avatarId)) return false;
  const avatar = getAvatarById(avatarId);
  return progress.tokens >= avatar.cost;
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
  if (progress.tokens < avatar.cost) {
    return {
      ok: false,
      progress,
      reason: `Need ${avatar.cost - progress.tokens} more Spud Tokens!`,
    };
  }
  return {
    ok: true,
    progress: {
      ...progress,
      tokens: progress.tokens - avatar.cost,
      unlockedAvatars: [...progress.unlockedAvatars, avatarId],
      selectedAvatar: avatarId,
    },
  };
}

export function getMasteredGamesCount(progress: PlayerProgress): number {
  return Object.values(progress.levelsCompleted).filter(
    (lvl) => typeof lvl === 'number' && lvl >= MAX_GAME_LEVEL
  ).length;
}

export function isColoringBookUnlocked(progress: PlayerProgress): boolean {
  return getMasteredGamesCount(progress) >= PRIZE_REQUIRED_MASTERED_GAMES;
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
