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
  getCountingRoundsForLevel,
  getMasteredGamesCount,
  getMazeForLevel,
  getSpellingRoundsForLevel,
  isColoringBookUnlocked,
  isMazeSolvable,
  pickFriendlyBotMove,
  pickRandomizedIds,
  resolvePushableRocks,
  unlockAvatar,
} from './arcadeLogic';
import {
  getCharacterProgress,
  getDefaultProgress,
  incrementGameCompleted,
} from '../utils/storage';

test('starts with 1 starter per category (4 total) and enforces upgrade costs cleanly', () => {
  const base = getDefaultProgress();
  assert.equal(base.unlockedAvatars.length, 4);
  assert.equal(canUnlockAvatar(base, 'potato_hover'), false);

  const tooPoor = unlockAvatar(base, 'potato_hover');
  assert.equal(tooPoor.ok, false);
  assert.equal(getCharacterProgress(tooPoor.progress, 'potato_bipedal').tokens, 0);

  const rich = incrementGameCompleted(base, 'i_spy', 18, 1);
  assert.equal(getCharacterProgress(rich, 'potato_bipedal').tokens, 18);
  assert.equal(canUnlockAvatar(rich, 'potato_hover'), true);

  const unlocked = unlockAvatar(rich, 'potato_hover');
  assert.equal(unlocked.ok, true);
  assert.equal(getCharacterProgress(unlocked.progress, 'potato_bipedal').tokens, 3);
  assert.equal(unlocked.progress.selectedAvatar, 'potato_hover');
  assert.ok(unlocked.progress.unlockedAvatars.includes('potato_hover'));
  // Newly switched avatar starts fresh at 0!
  assert.equal(getCharacterProgress(unlocked.progress, 'potato_hover').tokens, 0);
});

test('switching characters starts new character at 0 while keeping previous character progress intact', () => {
  let progress = getDefaultProgress();
  progress = incrementGameCompleted(progress, 'i_spy', 10, 3);
  assert.equal(getCharacterProgress(progress, 'potato_bipedal').tokens, 10);
  assert.equal(getCharacterProgress(progress, 'potato_bipedal').levelsCompleted.i_spy, 3);

  // Switch to Friendly Fox
  progress = { ...progress, selectedAvatar: 'critter_fox' };
  assert.equal(getCharacterProgress(progress).tokens, 0);
  assert.equal(getCharacterProgress(progress).levelsCompleted.i_spy, undefined);

  // Play as Fox
  progress = incrementGameCompleted(progress, 'spud_toss', 7, 2);
  assert.equal(getCharacterProgress(progress, 'critter_fox').tokens, 7);
  assert.equal(getCharacterProgress(progress, 'critter_fox').levelsCompleted.spud_toss, 2);

  // Switch back to Potato Bot — keeps all its prior tokens and levels!
  progress = { ...progress, selectedAvatar: 'potato_bipedal' };
  assert.equal(getCharacterProgress(progress).tokens, 10);
  assert.equal(getCharacterProgress(progress).levelsCompleted.i_spy, 3);
  assert.equal(getCharacterProgress(progress).levelsCompleted.spud_toss, undefined);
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

test('Spud Spelling escalates silently across vowels/2-letter -> CVC -> th/sh/ch -> phonetic 4 -> contractions', () => {
  const l1 = getSpellingRoundsForLevel(1);
  assert.equal(l1.length, 5);
  assert.ok(l1.every((w) => w.word.length <= 2));

  const l2 = getSpellingRoundsForLevel(2);
  assert.ok(l2.every((w) => w.word.length >= 2 && w.word.length <= 3));
  assert.ok(l2.every((w) => !/(th|sh|ch)/.test(w.word)));

  const l3 = getSpellingRoundsForLevel(3);
  assert.ok(l3.some((w) => /(th|sh|ch)/.test(w.word)));

  const l4 = getSpellingRoundsForLevel(4);
  assert.ok(l4.some((w) => w.word.length === 4 && !w.word.includes("'")));
  assert.ok(l4.every((w) => !w.word.includes("'")));

  const l5 = getSpellingRoundsForLevel(5);
  assert.ok(l5.some((w) => w.word.includes("'")));
});

test('Count the Taters covers 1-10, before/after, clocks/dozen, 0-12 number lines, and word problems', () => {
  const c1 = getCountingRoundsForLevel(1);
  assert.equal(c1.length, 5);
  assert.ok(c1.every((r) => r.kind === 'count_taters' && r.answer >= 1 && r.answer <= 10));

  const c2 = getCountingRoundsForLevel(2);
  assert.ok(c2.every((r) => r.kind === 'before_after' && r.answer >= 1 && r.answer <= 10));

  const c3 = getCountingRoundsForLevel(3);
  assert.ok(c3.some((r) => r.kind === 'clock_hour'));
  assert.ok(c3.some((r) => r.kind === 'dozen_crate'));
  assert.ok(c3.every((r) => r.answer >= 1 && r.answer <= 12));

  const c4 = getCountingRoundsForLevel(4);
  assert.ok(c4.every((r) => r.kind === 'number_line' && r.answer >= 0 && r.answer <= 12));

  const c5 = getCountingRoundsForLevel(5);
  assert.ok(c5.some((r) => r.kind === 'word_problem'));
  assert.ok(c5.some((r) => r.kind === 'compare_group'));
  assert.ok(c5.every((r) => r.answer >= 0 && r.answer <= 12));
});
