import { AVATARS, MAX_GAME_LEVEL, MINI_GAMES, getAvatarById } from '../data/arcadeData';
import type { AvatarDef, AvatarId, MiniGameId, PlayerProgress } from '../types/arcade';
import { getCharacterProgress } from '../utils/storage';

// --- 1. Pals, Spud Tokens & Coloring Pages ---

// Pal tiers: every family (Potato Bots, Critters, Classic Robots, Pirates)
// starts with its first pal unlocked. A pal buys the next pal in its family
// with the Spud Tokens it earned. Families never lock each other.
//
// Spud Tokens come only from 1-player wins, and harder levels pay more, so
// replaying the easiest level is the slowest way to a new pal.
//
// Coloring pages: every 5 different levels beaten (any game, any pal) adds a
// page to the Coloring Book. 10 games x 5 levels = 50 levels = 10 pages.

/** Spud Tokens for a 1-player win at Level 1..5 (before a pal's bonus). */
export const LEVEL_WIN_TOKENS = [2, 4, 6, 8, 10];

/** What the 2nd, 3rd and 4th pal in a family cost, paid by the pal one tier below. */
export const PAL_TIER_PRICES = [60, 120, 180];

export const LEVELS_PER_COLORING_PAGE = 5;

/** Pages the whole arcade can give: one per 5 of its 50 levels. */
export const COLORING_PAGES_PLANNED = Math.floor(
  (MINI_GAMES.length * MAX_GAME_LEVEL) / LEVELS_PER_COLORING_PAGE
);

/** The pal one tier below this one in the same family, or null for a starter. */
export function getPreviousTierAvatar(avatarId: AvatarId): AvatarDef | null {
  const def = getAvatarById(avatarId);
  const family = AVATARS.filter((a) => a.trackId === def.trackId);
  const idx = family.findIndex((a) => a.id === avatarId);
  return idx > 0 ? family[idx - 1] : null;
}

/** The pal one tier above this one in the same family, or null at the top. */
export function getNextTierAvatar(avatarId: AvatarId): AvatarDef | null {
  const def = getAvatarById(avatarId);
  const family = AVATARS.filter((a) => a.trackId === def.trackId);
  const idx = family.findIndex((a) => a.id === avatarId);
  return idx >= 0 && idx < family.length - 1 ? family[idx + 1] : null;
}

/** Spud Token price of a pal (0 for a starter). */
export function getPalPrice(avatarId: AvatarId): number {
  const def = getAvatarById(avatarId);
  const family = AVATARS.filter((a) => a.trackId === def.trackId);
  const idx = family.findIndex((a) => a.id === avatarId);
  if (idx <= 0) return 0;
  return PAL_TIER_PRICES[Math.min(PAL_TIER_PRICES.length - 1, idx - 1)];
}

export interface TierUnlockStatus {
  unlocked: boolean;
  /** The pal who pays, or null for a starter. */
  previous: AvatarDef | null;
  /** Is the paying pal unlocked yet? */
  previousUnlocked: boolean;
  price: number;
  /** Tokens the paying pal has saved. */
  tokens: number;
}

export function getTierUnlockStatus(progress: PlayerProgress, avatarId: AvatarId): TierUnlockStatus {
  const previous = getPreviousTierAvatar(avatarId);
  const unlocked = progress.unlockedAvatars.includes(avatarId);
  if (!previous) {
    return { unlocked: true, previous: null, previousUnlocked: true, price: 0, tokens: 0 };
  }
  const previousUnlocked = progress.unlockedAvatars.includes(previous.id);
  return {
    unlocked,
    previous,
    previousUnlocked,
    price: getPalPrice(avatarId),
    tokens: previousUnlocked ? getCharacterProgress(progress, previous.id).tokens : 0,
  };
}

export function canUnlockAvatar(progress: PlayerProgress, avatarId: AvatarId): boolean {
  const st = getTierUnlockStatus(progress, avatarId);
  return !st.unlocked && st.previous !== null && st.previousUnlocked && st.tokens >= st.price;
}

/** Buy a pal with the Spud Tokens of the pal one tier below it. */
export function unlockAvatar(
  progress: PlayerProgress,
  avatarId: AvatarId
): { ok: boolean; progress: PlayerProgress; reason?: string } {
  if (progress.unlockedAvatars.includes(avatarId)) {
    return { ok: true, progress: { ...progress, selectedAvatar: avatarId } };
  }
  const st = getTierUnlockStatus(progress, avatarId);
  if (!canUnlockAvatar(progress, avatarId) || !st.previous) {
    let reason = 'Not ready yet!';
    if (st.previous && !st.previousUnlocked) reason = `Get ${st.previous.shortName} first!`;
    else if (st.previous) reason = `${st.previous.shortName} needs ${st.price - st.tokens} more Spud Tokens!`;
    return { ok: false, progress, reason };
  }
  const payer = getCharacterProgress(progress, st.previous.id);
  return {
    ok: true,
    progress: {
      ...progress,
      unlockedAvatars: [...progress.unlockedAvatars, avatarId],
      selectedAvatar: avatarId,
      characterProgress: {
        ...progress.characterProgress,
        [st.previous.id]: { ...payer, tokens: payer.tokens - st.price },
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

/**
 * Different levels beaten across the whole arcade, by any pal (0..50).
 * Levels open one at a time, so a best of Level 3 means Levels 1-3 are beaten.
 */
export function getLevelsBeatenCount(progress: PlayerProgress): number {
  let total = 0;
  for (const game of MINI_GAMES) {
    let best = 0;
    for (const av of AVATARS) {
      const lvl = getCharacterProgress(progress, av.id).levelsCompleted[game.id];
      if (typeof lvl === 'number') best = Math.max(best, Math.min(MAX_GAME_LEVEL, lvl));
    }
    total += best;
  }
  return total;
}

/** Coloring pages earned so far (one per 5 levels beaten). */
export function getEarnedColoringPages(progress: PlayerProgress): number {
  return Math.min(
    COLORING_PAGES_PLANNED,
    Math.floor(getLevelsBeatenCount(progress) / LEVELS_PER_COLORING_PAGE)
  );
}

/** Levels still to beat before the next coloring page (0 when every page is earned). */
export function getLevelsToNextColoringPage(progress: PlayerProgress): number {
  if (getEarnedColoringPages(progress) >= COLORING_PAGES_PLANNED) return 0;
  const beaten = getLevelsBeatenCount(progress);
  return LEVELS_PER_COLORING_PAGE - (beaten % LEVELS_PER_COLORING_PAGE);
}

export function isColoringBookUnlocked(progress: PlayerProgress): boolean {
  return getEarnedColoringPages(progress) > 0;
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
    case 'potato_chef':
      if (gameId === 'spud_diner') mods.bonusTokens = 2;
      break;
    case 'potato_kid':
      if (gameId === 'town_cleanup') mods.speedMultiplier = 1.2;
      break;
    case 'potato_market':
      if (gameId === 'count_taters') mods.bonusTokens = 2;
      break;
    case 'potato_councillor':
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
    case 'critter_kangaroo':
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
    case 'classic_hover':
      mods.bonusTokens = 2;
      if (gameId === 'boat_race' || gameId === 'town_cleanup') {
        mods.hitRadiusBonus = 14;
      }
      break;
    case 'pirate_crew':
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

/**
 * Spud Tokens for a 1-player win: set by the level (2, 4, 6, 8, 10) plus the
 * pal's bonus. The first argument is ignored; it is kept so every game can
 * still call this the same way. Every game pays the same for the same level,
 * so no single game is the quick way to a new pal.
 */
export function calculateLevelTokenReward(
  _baseTokens: number,
  level: number,
  avatarId: AvatarId,
  gameId: MiniGameId
): number {
  const safeLevel = Math.min(MAX_GAME_LEVEL, Math.max(1, Math.round(level)));
  const { bonusTokens } = getAvatarGameModifiers(avatarId, gameId);
  return LEVEL_WIN_TOKENS[safeLevel - 1] + bonusTokens;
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

function emptyCells(board: TicTacCell[]): number[] {
  return board.map((val, idx) => (val === null ? idx : -1)).filter((idx) => idx !== -1);
}

function findLineFinisher(board: TicTacCell[], who: 'player' | 'bot'): number {
  for (const idx of emptyCells(board)) {
    const next = [...board];
    next[idx] = who;
    if (checkTicTacToeWinner(next).winner === who) return idx;
  }
  return -1;
}

function minimaxScore(board: TicTacCell[], botTurn: boolean, depth: number): number {
  const res = checkTicTacToeWinner(board);
  if (res.winner === 'bot') return 10 - depth;
  if (res.winner === 'player') return depth - 10;
  if (res.winner === 'draw') return 0;
  let best = botTurn ? -Infinity : Infinity;
  for (const idx of emptyCells(board)) {
    const next = [...board];
    next[idx] = botTurn ? 'bot' : 'player';
    const score = minimaxScore(next, !botTurn, depth + 1);
    best = botTurn ? Math.max(best, score) : Math.min(best, score);
  }
  return best;
}

/** The move a perfect player would make (ties broken by rng). */
export function pickPerfectBotMove(board: TicTacCell[], rng = Math.random): number {
  const empty = emptyCells(board);
  if (empty.length === 0) return -1;
  let bestScore = -Infinity;
  let bestMoves: number[] = [];
  for (const idx of empty) {
    const next = [...board];
    next[idx] = 'bot';
    const score = minimaxScore(next, false, 0);
    if (score > bestScore) {
      bestScore = score;
      bestMoves = [idx];
    } else if (score === bestScore) {
      bestMoves.push(idx);
    }
  }
  return bestMoves[Math.floor(rng() * bestMoves.length) % bestMoves.length];
}

/**
 * How the Badgers play at each level. A perfect tic-tac-toe player can never
 * lose, so even Level 5 slips now and then to stay beatable for a kid.
 */
export const BADGER_SKILL: Record<number, { takeWin: number; block: number; perfect: number }> = {
  1: { takeWin: 0.25, block: 0, perfect: 0 }, // mostly random taps
  2: { takeWin: 0.75, block: 0.3, perfect: 0 }, // finishes its own lines, rarely blocks
  3: { takeWin: 1, block: 0.65, perfect: 0 }, // wins when it can, often blocks
  4: { takeWin: 1, block: 0.85, perfect: 0.35 }, // smart now and then
  5: { takeWin: 1, block: 0.95, perfect: 0.6 }, // strong, but slips often enough to beat
};

export function pickFriendlyBotMove(
  board: TicTacCell[],
  rng = Math.random,
  level = 1
): number {
  const empty = emptyCells(board);
  if (empty.length === 0) return -1;
  const safeLevel = Math.min(MAX_GAME_LEVEL, Math.max(1, Math.round(level)));
  const skill = BADGER_SKILL[safeLevel];

  const winIdx = findLineFinisher(board, 'bot');
  if (winIdx !== -1 && rng() < skill.takeWin) return winIdx;

  const blockIdx = findLineFinisher(board, 'player');
  if (blockIdx !== -1 && rng() < skill.block) return blockIdx;

  if (skill.perfect > 0 && rng() < skill.perfect) return pickPerfectBotMove(board, rng);

  return empty[Math.floor(rng() * empty.length) % empty.length];
}

/** Tic-tac-toe counts as a pass on a win or a tie (a tie is a good result against Level 5). */
export function isTicTacToePass(winner: 'player' | 'bot' | 'draw'): boolean {
  return winner !== 'bot';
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


// --- 7. Spud Spelling (Levels 1..5, one skill per level) ---
// Level 1: picture + 3-letter word, first letter missing, pick from 3 letters.
// Level 2: picture + 3-letter word, middle letter missing, pick from 3 letters.
// Level 3: picture + unscramble a 3-letter word (only its own letters).
// Level 4: picture + unscramble a 4-letter word (only its own letters).
// Level 5: finish a short sentence by picking 1 of 3 picture words.
// No crossword clues anywhere: the picture and the Hear It button are the clue.

export type SpellingRoundKind = 'missing_letter' | 'unscramble' | 'sentence';

export interface SpellingRound {
  kind: SpellingRoundKind;
  word: string;
  /** Key into SpellingPicture artwork. Every word in the bank has its own picture. */
  picture: string;
  /** missing_letter: which letter is blank. */
  missingIndex?: number;
  /** missing_letter: 3 letter buttons (one is right). */
  letterChoices?: string[];
  /** unscramble: the word's own letters, shuffled (never already in order). */
  tiles?: string[];
  /** sentence: words before and after the blank. */
  sentenceBefore?: string;
  sentenceAfter?: string;
  /** sentence: 3 word buttons (one is right). */
  wordChoices?: string[];
}

/** Simple picture words a 5 to 7 year old can sound out. Every one has artwork. */
export const SPELLING_THREE_LETTER_WORDS = [
  'cat', 'dog', 'pig', 'hen', 'fox', 'bug',
  'sun', 'hat', 'cup', 'bus', 'bed', 'box',
] as const;

export const SPELLING_FOUR_LETTER_WORDS = [
  'fish', 'frog', 'ship', 'duck', 'drum', 'star', 'nest', 'tent',
] as const;

export interface SpellingSentence {
  before: string;
  answer: string;
  after: string;
}

export const SPELLING_SENTENCES: SpellingSentence[] = [
  { before: 'The', answer: 'cat', after: 'says meow.' },
  { before: 'The', answer: 'pig', after: 'says oink.' },
  { before: 'The', answer: 'duck', after: 'says quack.' },
  { before: 'I drink from a', answer: 'cup', after: '.' },
  { before: 'I sleep in my', answer: 'bed', after: '.' },
  { before: 'A', answer: 'fish', after: 'can swim.' },
  { before: 'A', answer: 'frog', after: 'can hop.' },
  { before: 'Put the', answer: 'hat', after: 'on your head.' },
  { before: 'We ride the', answer: 'bus', after: 'to school.' },
  { before: 'The', answer: 'sun', after: 'is hot.' },
  { before: 'The bird sits in its', answer: 'nest', after: '.' },
  { before: 'Bang the', answer: 'drum', after: '!' },
];

/** Words that never fit a given sentence, so a wrong choice is clearly wrong. */
const SENTENCE_DISTRACTORS = ['box', 'star', 'tent', 'bug', 'hen', 'ship', 'sun', 'cup', 'bed', 'hat'];

const VOWELS = ['a', 'e', 'i', 'o', 'u'];
// Consonants that look different from each other (no b/d/p/q mix-ups on one screen).
const EASY_CONSONANTS = ['c', 'd', 'f', 'g', 'h', 'm', 'n', 'p', 'r', 's', 't', 'w'];

function shuffleNotInOrder(letters: string[], rng: () => number): string[] {
  const original = letters.join('');
  const allSame = letters.every((l) => l === letters[0]);
  for (let tries = 0; tries < 12; tries++) {
    const mixed = pickRandomizedIds(letters, letters.length, rng);
    if (allSame || mixed.join('') !== original) return mixed;
  }
  // Fallback: rotate by one so it is never already solved
  return [...letters.slice(1), letters[0]];
}

function threeLetterChoices(
  answer: string,
  pool: readonly string[],
  rng: () => number
): string[] {
  const others = pickRandomizedIds(
    pool.filter((l) => l !== answer),
    2,
    rng
  );
  return pickRandomizedIds([answer, ...others], 3, rng);
}

export function getSpellingRoundsForLevel(level: number, rng = Math.random): SpellingRound[] {
  const safeLevel = Math.min(MAX_GAME_LEVEL, Math.max(1, Math.round(level)));
  const ROUNDS = 5;

  if (safeLevel === 1 || safeLevel === 2) {
    const words = pickRandomizedIds(SPELLING_THREE_LETTER_WORDS, ROUNDS, rng);
    return words.map((word) => {
      const missingIndex = safeLevel === 1 ? 0 : 1;
      const answer = word[missingIndex];
      const pool = safeLevel === 1 ? EASY_CONSONANTS : VOWELS;
      return {
        kind: 'missing_letter' as const,
        word,
        picture: word,
        missingIndex,
        letterChoices: threeLetterChoices(answer, pool, rng),
      };
    });
  }

  if (safeLevel === 3 || safeLevel === 4) {
    const bank = safeLevel === 3 ? SPELLING_THREE_LETTER_WORDS : SPELLING_FOUR_LETTER_WORDS;
    return pickRandomizedIds(bank, ROUNDS, rng).map((word) => ({
      kind: 'unscramble' as const,
      word,
      picture: word,
      tiles: shuffleNotInOrder(word.split(''), rng),
    }));
  }

  return pickRandomizedIds(SPELLING_SENTENCES, ROUNDS, rng).map((s) => {
    const others = pickRandomizedIds(
      SENTENCE_DISTRACTORS.filter((w) => w !== s.answer),
      2,
      rng
    );
    return {
      kind: 'sentence' as const,
      word: s.answer,
      picture: s.answer,
      sentenceBefore: s.before,
      sentenceAfter: s.after,
      wordChoices: pickRandomizedIds([s.answer, ...others], 3, rng),
    };
  });
}

/** Plain-language read-aloud text for the Hear It button. */
export function getSpellingSpeech(round: SpellingRound): string {
  if (round.kind === 'sentence') {
    const after = round.sentenceAfter && /^[.!?]$/.test(round.sentenceAfter) ? '' : ` ${round.sentenceAfter ?? ''}`;
    return `${round.sentenceBefore} blank${after}. Which word fits?`;
  }
  return round.word;
}

// --- 8. Count the Taters (Levels 1..5, one skill per level) ---
// Level 1: count 1 to 5 Potato Bots.
// Level 2: count 1 to 10 Potato Bots.
// Level 3: add two small groups (total 5 or less), with pictures.
// Level 4: add two groups (total 10 or less), with pictures.
// Level 5: take away (start 10 or less), with pictures.
// Always 3 big number buttons. No clocks, crates, number lines or word problems.

export type CountingQuestionKind = 'count' | 'add' | 'take_away';

export interface CountingRound {
  kind: CountingQuestionKind;
  prompt: string;
  answer: number;
  choices: number[];
  /** count: how many bots are shown. add/take_away: the first group. */
  groupA: number;
  /** add: bots joining. take_away: bots rolling away. */
  groupB: number;
}

/** 3 choices close to the answer (answer, plus two neighbors), inside [minVal, maxVal]. */
export function makeCountingChoices(
  answer: number,
  minVal: number,
  maxVal: number,
  rng: () => number
): number[] {
  const near = [answer - 2, answer - 1, answer + 1, answer + 2].filter(
    (n) => n >= minVal && n <= maxVal && n !== answer
  );
  const picked = pickRandomizedIds(near, 2, rng);
  return [answer, ...picked].sort((a, b) => a - b);
}

function botWord(n: number): string {
  return n === 1 ? 'Potato Bot' : 'Potato Bots';
}

export function getCountingRoundsForLevel(level: number, rng = Math.random): CountingRound[] {
  const safeLevel = Math.min(MAX_GAME_LEVEL, Math.max(1, Math.round(level)));
  const ROUNDS = 5;
  const rounds: CountingRound[] = [];

  if (safeLevel === 1 || safeLevel === 2) {
    const pool = safeLevel === 1 ? [1, 2, 3, 4, 5] : [4, 5, 6, 7, 8, 9, 10];
    const totals = pickRandomizedIds(pool, ROUNDS, rng);
    for (const total of totals) {
      rounds.push({
        kind: 'count',
        prompt: 'How many Potato Bots?',
        answer: total,
        choices: makeCountingChoices(total, 1, safeLevel === 1 ? 5 : 10, rng),
        groupA: total,
        groupB: 0,
      });
    }
    return rounds;
  }

  if (safeLevel === 3 || safeLevel === 4) {
    const maxTotal = safeLevel === 3 ? 5 : 10;
    const pairs: Array<[number, number]> = [];
    for (let a = 1; a < maxTotal; a++) {
      for (let b = 1; a + b <= maxTotal; b++) {
        if (safeLevel === 4 && a + b < 5) continue; // keep Level 4 a step up
        pairs.push([a, b]);
      }
    }
    for (const [a, b] of pickRandomizedIds(pairs, ROUNDS, rng)) {
      rounds.push({
        kind: 'add',
        prompt: `${a} ${botWord(a)} and ${b} more. How many in all?`,
        answer: a + b,
        choices: makeCountingChoices(a + b, 1, maxTotal, rng),
        groupA: a,
        groupB: b,
      });
    }
    return rounds;
  }

  const pairs: Array<[number, number]> = [];
  for (let start = 3; start <= 10; start++) {
    for (let away = 1; away < start && away <= 5; away++) pairs.push([start, away]);
  }
  for (const [start, away] of pickRandomizedIds(pairs, ROUNDS, rng)) {
    rounds.push({
      kind: 'take_away',
      prompt: `${start} ${botWord(start)}. ${away} roll${away === 1 ? 's' : ''} away. How many are left?`,
      answer: start - away,
      choices: makeCountingChoices(start - away, 0, 10, rng),
      groupA: start,
      groupB: away,
    });
  }
  return rounds;
}
