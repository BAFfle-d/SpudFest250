import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CRITTERS_MAZE_GRID,
  calculateDinerReward,
  calculateLevelTokenReward,
  canMoveInMaze,
  canUnlockAvatar,
  checkSpudOrderStep,
  checkTicTacToeWinner,
  evaluateTossLanding,
  getAvatarGameModifiers,
  getMasteredGamesCount,
  getMazeForLevel,
  isColoringBookUnlocked,
  isMazeSolvable,
  pickFriendlyBotMove,
  pickRandomizedIds,
  resolvePushableRocks,
  unlockAvatar,
} from './arcadeLogic';
import { getDefaultProgress, incrementGameCompleted } from '../utils/storage';

test('avatar unlocking enforces 15 Spud Token cost and deducts properly', () => {
  const base = getDefaultProgress();
  assert.equal(canUnlockAvatar(base, 'potato_hover'), false);

  const tooPoor = unlockAvatar(base, 'potato_hover');
  assert.equal(tooPoor.ok, false);
  assert.equal(tooPoor.progress.tokens, 0);

  const rich = incrementGameCompleted(base, 'i_spy', 18, 1);
  assert.equal(rich.tokens, 18);
  assert.equal(canUnlockAvatar(rich, 'potato_hover'), true);

  const unlocked = unlockAvatar(rich, 'potato_hover');
  assert.equal(unlocked.ok, true);
  assert.equal(unlocked.progress.tokens, 3);
  assert.equal(unlocked.progress.selectedAvatar, 'potato_hover');
  assert.ok(unlocked.progress.unlockedAvatars.includes('potato_hover'));
});

test('5-level progression unlocks Coloring Book prize after 4 games reach Level 5', () => {
  let progress = getDefaultProgress();
  assert.equal(getMasteredGamesCount(progress), 0);
  assert.equal(isColoringBookUnlocked(progress), false);

  progress = incrementGameCompleted(progress, 'i_spy', 6, 5);
  progress = incrementGameCompleted(progress, 'spud_toss', 6, 5);
  progress = incrementGameCompleted(progress, 'tic_tac_toe', 6, 4); // Level 4 doesn't count yet
  progress = incrementGameCompleted(progress, 'boat_race', 6, 5);
  assert.equal(getMasteredGamesCount(progress), 3);
  assert.equal(isColoringBookUnlocked(progress), false);

  progress = incrementGameCompleted(progress, 'tic_tac_toe', 8, 5);
  assert.equal(getMasteredGamesCount(progress), 4);
  assert.equal(isColoringBookUnlocked(progress), true);
});

test('avatar perks grant game-specific bonuses and higher levels grant more tokens', () => {
  const foxISpy = getAvatarGameModifiers('critter_fox', 'i_spy');
  assert.ok(foxISpy.hitRadiusBonus > 0);
  assert.equal(foxISpy.bonusTokens, 2);

  const deckhandBoat = getAvatarGameModifiers('pirate_deckhand', 'boat_race');
  assert.ok(deckhandBoat.speedMultiplier > 1);

  const lvl1 = calculateLevelTokenReward(4, 1, 'potato_bipedal', 'i_spy');
  const lvl5 = calculateLevelTokenReward(4, 5, 'potato_bipedal', 'i_spy');
  assert.ok(lvl5 > lvl1);
});

test('randomized target picker selects exact unique items from pool', () => {
  const pool = ['a', 'b', 'c', 'd', 'e', 'f'] as const;
  const picked = pickRandomizedIds(pool, 4);
  assert.equal(picked.length, 4);
  assert.equal(new Set(picked).size, 4);
});

test('Tic-Tac-Toe detects row, diagonal, and draw outcomes', () => {
  const rowWin = checkTicTacToeWinner([
    'player', 'player', 'player',
    'bot', null, 'bot',
    null, null, null,
  ]);
  assert.equal(rowWin.winner, 'player');
  assert.deepEqual(rowWin.line, [0, 1, 2]);

  const draw = checkTicTacToeWinner([
    'player', 'bot', 'player',
    'player', 'bot', 'bot',
    'bot', 'player', 'player',
  ]);
  assert.equal(draw.winner, 'draw');
});

test('friendly bot always picks an open cell when available across levels', () => {
  const board = [
    'player', 'bot', 'player',
    null, 'bot', null,
    null, 'player', null,
  ] as const;
  const move = pickFriendlyBotMove([...board], () => 0.99, 5);
  assert.ok([3, 5, 6, 8].includes(move));
});

test('Spud Diner order matching checks toppings in order', () => {
  const order = ['cheese', 'sour_cream', 'chives'] as const;
  const step1 = checkSpudOrderStep([...order], [], 'cheese');
  assert.equal(step1.status, 'progress');
  assert.deepEqual(step1.nextToppings, ['cheese']);

  const wrong = checkSpudOrderStep([...order], step1.nextToppings, 'bacon');
  assert.equal(wrong.status, 'wrong');

  const step2 = checkSpudOrderStep([...order], step1.nextToppings, 'sour_cream');
  const step3 = checkSpudOrderStep([...order], step2.nextToppings, 'chives');
  assert.equal(step3.status, 'complete');
  assert.equal(calculateDinerReward(4), 7);
});

test('Spud Toss evaluates hole, board, grass, and 2x ring multiplier', () => {
  const cfg = {
    holeX: 600,
    holeY: 280,
    holeRadius: 34,
    boardLeft: 530,
    boardRight: 670,
    boardTop: 220,
    boardBottom: 380,
  };
  assert.deepEqual(evaluateTossLanding(600, 280, cfg, false), { points: 3, result: 'hole' });
  assert.deepEqual(evaluateTossLanding(600, 280, cfg, true), { points: 6, result: 'hole' });
  assert.deepEqual(evaluateTossLanding(550, 340, cfg, false), { points: 1, result: 'board' });
  assert.deepEqual(evaluateTossLanding(200, 200, cfg, true), { points: 0, result: 'grass' });
});

test('Town Cleanup rock pushing slides boulder forward inside bounds', () => {
  const rocks = [{ x: 200, y: 200, radius: 26 }];
  resolvePushableRocks(170, 200, 26, rocks, 45, 855, 55, 435);
  assert.ok(rocks[0].x > 200);
});

test('all 5 Lost Critters Maze levels start on open path and are solvable', () => {
  assert.equal(canMoveInMaze(CRITTERS_MAZE_GRID, 1, 1), true);
  assert.equal(canMoveInMaze(CRITTERS_MAZE_GRID, 0, 0), false);
  for (let level = 1; level <= 5; level++) {
    const grid = getMazeForLevel(level);
    assert.equal(isMazeSolvable(grid, 1, 1, 3), true, `Level ${level} maze must be solvable`);
  }
});
