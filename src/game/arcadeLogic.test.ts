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
  pickPerfectBotMove,
  isTicTacToePass,
  applyEarnedTierUnlocks,
  getTierUnlockStatus,
  SPELLING_THREE_LETTER_WORDS,
  SPELLING_FOUR_LETTER_WORDS,
  SPELLING_SENTENCES,
  type TicTacCell,
  pickRandomizedIds,
  resolvePushableRocks,
  unlockAvatar,
} from './arcadeLogic';
import {
  getCharacterProgress,
  getDefaultProgress,
  incrementGameCompleted,
} from '../utils/storage';
import { MINI_GAMES } from '../data/arcadeData';

test('starts with 1 starter per family and unlocks the next tier by beating every game', () => {
  const base = getDefaultProgress();
  assert.equal(base.unlockedAvatars.length, 4);
  assert.equal(canUnlockAvatar(base, 'potato_wheeled'), false);
  assert.equal(unlockAvatar(base, 'potato_wheeled').ok, false);
  // Tier 3 never skips tier 2
  assert.equal(canUnlockAvatar(base, 'potato_hover'), false);

  let progress = base;
  const ids = MINI_GAMES.map((g) => g.id);
  for (const id of ids.slice(0, ids.length - 1)) {
    progress = incrementGameCompleted(progress, id, 5, 1);
  }
  assert.equal(getTierUnlockStatus(progress, 'potato_wheeled').beaten, ids.length - 1);
  assert.equal(canUnlockAvatar(progress, 'potato_wheeled'), false);

  // A loss or a 2-player match gives tokens but no pass
  const lost = incrementGameCompleted(progress, ids[ids.length - 1], 3, 1, false);
  assert.equal(canUnlockAvatar(lost, 'potato_wheeled'), false);

  progress = incrementGameCompleted(progress, ids[ids.length - 1], 5, 1);
  assert.equal(canUnlockAvatar(progress, 'potato_wheeled'), true);
  assert.equal(canUnlockAvatar(progress, 'potato_hover'), false);

  const earned = applyEarnedTierUnlocks(progress);
  assert.deepEqual(earned.newlyUnlocked, ['potato_wheeled']);
  assert.ok(earned.progress.unlockedAvatars.includes('potato_wheeled'));
  // Unlocking costs no tokens; the new pal starts fresh
  assert.equal(getCharacterProgress(earned.progress, 'potato_bipedal').tokens, 5 * ids.length);
  assert.equal(getCharacterProgress(earned.progress, 'potato_wheeled').tokens, 0);
  // Other families are untouched
  assert.equal(earned.progress.unlockedAvatars.includes('pirate_cook'), false);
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
  const board: TicTacCell[] = ['player', 'bot', 'player', null, 'bot', null, 'player', null, null];
  for (let level = 1; level <= 5; level++) {
    const move = pickFriendlyBotMove([...board], Math.random, level);
    assert.ok(move >= 0 && board[move] === null);
  }
});

function playBadgersVsRandomKid(level: number, games: number, rng: () => number) {
  let kidWins = 0;
  let badgerWins = 0;
  for (let g = 0; g < games; g++) {
    const board: TicTacCell[] = Array(9).fill(null);
    let turn: 'player' | 'bot' = 'player';
    for (;;) {
      const res = checkTicTacToeWinner(board);
      if (res.winner) {
        if (res.winner === 'player') kidWins++;
        if (res.winner === 'bot') badgerWins++;
        break;
      }
      if (turn === 'player') {
        // A sensible kid: takes a win, else blocks, else taps anywhere
        const empty = board.map((v, i) => (v === null ? i : -1)).filter((i) => i >= 0);
        const finish = (who: 'player' | 'bot') =>
          empty.find((i) => {
            const n = [...board];
            n[i] = who;
            return checkTicTacToeWinner(n).winner === who;
          });
        const idx = finish('player') ?? finish('bot') ?? empty[Math.floor(rng() * empty.length)];
        board[idx] = 'player';
        turn = 'bot';
      } else {
        board[pickFriendlyBotMove(board, rng, level)] = 'bot';
        turn = 'player';
      }
    }
  }
  return { kidWins, badgerWins };
}

test('Badgers get harder each level but Level 5 can still be beaten', () => {
  let seed = 42;
  const rng = () => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed / 2147483648;
  };
  const results = [1, 2, 3, 4, 5].map((lvl) => playBadgersVsRandomKid(lvl, 400, rng));
  for (let i = 1; i < results.length; i++) {
    assert.ok(
      results[i].kidWins <= results[i - 1].kidWins + 10,
      `level ${i + 1} should not be easier than level ${i}`
    );
  }
  assert.ok(results[0].kidWins > results[4].kidWins * 2, 'Level 1 is much easier than Level 5');
  assert.ok(results[4].kidWins > 0, 'Level 5 is still beatable');
  assert.ok(isTicTacToePass('draw') && isTicTacToePass('player') && !isTicTacToePass('bot'));
});

test('perfect bot takes a win and blocks', () => {
  const winBoard: TicTacCell[] = ['bot', 'bot', null, 'player', 'player', null, null, null, null];
  assert.equal(pickPerfectBotMove(winBoard), 2);
  const blockBoard: TicTacCell[] = ['player', 'player', null, null, 'bot', null, null, null, null];
  assert.equal(pickPerfectBotMove(blockBoard), 2);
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

test('Spud Spelling asks one skill per level and every word has a picture word', () => {
  const kinds = [1, 2, 3, 4, 5].map((lvl) => getSpellingRoundsForLevel(lvl));
  for (const rounds of kinds) assert.equal(rounds.length, 5);

  for (const r of kinds[0]) {
    assert.equal(r.kind, 'missing_letter');
    assert.equal(r.word.length, 3);
    assert.equal(r.missingIndex, 0);
    assert.equal(r.letterChoices?.length, 3);
    assert.ok(r.letterChoices?.includes(r.word[0]));
  }
  for (const r of kinds[1]) {
    assert.equal(r.missingIndex, 1);
    assert.ok(r.letterChoices?.every((c) => 'aeiou'.includes(c)));
    assert.ok(r.letterChoices?.includes(r.word[1]));
  }
  for (const [lvl, len] of [[2, 3], [3, 4]] as const) {
    for (const r of kinds[lvl]) {
      assert.equal(r.kind, 'unscramble');
      assert.equal(r.word.length, len);
      // Only the word's own letters, and never already solved
      assert.deepEqual([...(r.tiles ?? [])].sort(), r.word.split('').sort());
      assert.notEqual(r.tiles?.join(''), r.word);
    }
  }
  for (const r of kinds[4]) {
    assert.equal(r.kind, 'sentence');
    assert.equal(r.wordChoices?.length, 3);
    assert.ok(r.wordChoices?.includes(r.word));
    assert.equal(new Set(r.wordChoices).size, 3);
  }

  const allWords = [...SPELLING_THREE_LETTER_WORDS, ...SPELLING_FOUR_LETTER_WORDS] as string[];
  for (const s of SPELLING_SENTENCES) assert.ok(allWords.includes(s.answer), s.answer);
});

test('Count the Taters: count to 5, count to 10, add to 5, add to 10, take away', () => {
  for (let i = 0; i < 30; i++) {
    const l1 = getCountingRoundsForLevel(1);
    assert.ok(l1.every((r) => r.kind === 'count' && r.answer >= 1 && r.answer <= 5));
    const l2 = getCountingRoundsForLevel(2);
    assert.ok(l2.every((r) => r.kind === 'count' && r.answer <= 10));
    const l3 = getCountingRoundsForLevel(3);
    assert.ok(l3.every((r) => r.kind === 'add' && r.answer === r.groupA + r.groupB && r.answer <= 5));
    const l4 = getCountingRoundsForLevel(4);
    assert.ok(l4.every((r) => r.kind === 'add' && r.answer <= 10 && r.answer >= 5));
    const l5 = getCountingRoundsForLevel(5);
    assert.ok(l5.every((r) => r.kind === 'take_away' && r.answer === r.groupA - r.groupB && r.answer >= 1));
    for (const r of [...l1, ...l2, ...l3, ...l4, ...l5]) {
      assert.equal(r.choices.length, 3);
      assert.ok(r.choices.includes(r.answer));
      assert.equal(new Set(r.choices).size, 3);
    }
  }
});
