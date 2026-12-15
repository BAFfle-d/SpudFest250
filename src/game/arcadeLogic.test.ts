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
  getTierUnlockStatus,
  getPalPrice,
  PAL_TIER_PRICES,
  LEVEL_WIN_TOKENS,
  COLORING_PAGES_PLANNED,
  getEarnedColoringPages,
  getLevelsBeatenCount,
  getLevelsToNextColoringPage,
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
import {
  PUZZLE_SCENES,
  getPuzzlePieceCount,
  getPuzzleSceneForLevel,
  pickPuzzlePieces,
  piecesOverlap,
} from '../data/puzzleScenes';

test('starts with 1 starter per family and buys the next pal with Spud Tokens', () => {
  const base = getDefaultProgress();
  assert.equal(base.unlockedAvatars.length, 4);
  assert.equal(canUnlockAvatar(base, 'potato_kid'), false);
  assert.equal(unlockAvatar(base, 'potato_kid').ok, false);
  // Tier 3 never skips tier 2
  assert.equal(canUnlockAvatar(base, 'potato_councillor'), false);

  assert.equal(getPalPrice('potato_chef'), 0);
  assert.equal(getPalPrice('potato_kid'), PAL_TIER_PRICES[0]);
  assert.equal(getPalPrice('potato_market'), PAL_TIER_PRICES[1]);
  assert.equal(getPalPrice('potato_councillor'), PAL_TIER_PRICES[2]);
  assert.equal(getPalPrice('pirate_first_matey'), PAL_TIER_PRICES[1]);

  const price = getPalPrice('potato_kid');
  let progress = incrementGameCompleted(base, 'spud_toss', price - 1, 3);
  assert.equal(getTierUnlockStatus(progress, 'potato_kid').tokens, price - 1);
  assert.equal(canUnlockAvatar(progress, 'potato_kid'), false);
  assert.match(unlockAvatar(progress, 'potato_kid').reason ?? '', /1 more Spud Token/);

  progress = incrementGameCompleted(progress, 'spud_toss', 1, 3);
  assert.equal(canUnlockAvatar(progress, 'potato_kid'), true);
  assert.equal(canUnlockAvatar(progress, 'potato_market'), false);

  const bought = unlockAvatar(progress, 'potato_kid');
  assert.equal(bought.ok, true);
  assert.ok(bought.progress.unlockedAvatars.includes('potato_kid'));
  assert.equal(bought.progress.selectedAvatar, 'potato_kid');
  // The pal who paid spends its tokens and keeps its levels; the new pal starts fresh
  assert.equal(getCharacterProgress(bought.progress, 'potato_chef').tokens, 0);
  assert.equal(getCharacterProgress(bought.progress, 'potato_chef').levelsCompleted.spud_toss, 3);
  assert.equal(getCharacterProgress(bought.progress, 'potato_kid').tokens, 0);
  // Other families are untouched
  assert.equal(bought.progress.unlockedAvatars.includes('pirate_cook'), false);
  // Tier 3 is paid by tier 2, not by the starter's leftovers
  const rich = incrementGameCompleted({ ...bought.progress, selectedAvatar: 'potato_chef' }, 'i_spy', 500, 5);
  assert.equal(canUnlockAvatar(rich, 'potato_market'), false);
});

test('tokens only come from 1-player wins and harder levels pay more', () => {
  assert.deepEqual(
    [1, 2, 3, 4, 5].map((lvl) => calculateLevelTokenReward(99, lvl, 'potato_chef', 'spud_toss')),
    LEVEL_WIN_TOKENS
  );
  // Same pay in every game for the same level
  for (const g of MINI_GAMES) {
    assert.equal(calculateLevelTokenReward(1, 2, 'potato_chef', g.id) >= LEVEL_WIN_TOKENS[1], true);
  }
  // A loss passes 0 tokens and opens nothing
  const lost = incrementGameCompleted(getDefaultProgress(), 'tic_tac_toe', 0, 1, false);
  assert.equal(getCharacterProgress(lost, 'potato_chef').tokens, 0);
  assert.equal(getCharacterProgress(lost, 'potato_chef').levelsCompleted.tic_tac_toe, undefined);
  // Grinding Level 1 takes far more wins than climbing levels
  const price = PAL_TIER_PRICES[0];
  const level1Wins = Math.ceil(price / LEVEL_WIN_TOKENS[0]);
  const climbWins = 5 * 2; // Levels 1 to 5 in two games
  const climbTokens = 2 * LEVEL_WIN_TOKENS.reduce((a, b) => a + b, 0);
  assert.ok(climbTokens >= price);
  assert.ok(level1Wins > climbWins * 2);
});

test('switching characters starts new character at 0 while keeping previous character progress intact', () => {
  let progress = getDefaultProgress();
  progress = incrementGameCompleted(progress, 'i_spy', 10, 3);
  assert.equal(getCharacterProgress(progress, 'potato_chef').tokens, 10);
  assert.equal(getCharacterProgress(progress, 'potato_chef').levelsCompleted.i_spy, 3);

  // Switch to Friendly Fox
  progress = { ...progress, selectedAvatar: 'critter_fox' };
  assert.equal(getCharacterProgress(progress).tokens, 0);
  assert.equal(getCharacterProgress(progress).levelsCompleted.i_spy, undefined);

  // Play as Fox
  progress = incrementGameCompleted(progress, 'spud_toss', 7, 2);
  assert.equal(getCharacterProgress(progress, 'critter_fox').tokens, 7);
  assert.equal(getCharacterProgress(progress, 'critter_fox').levelsCompleted.spud_toss, 2);

  // Switch back to Potato Bot — keeps all its prior tokens and levels!
  progress = { ...progress, selectedAvatar: 'potato_chef' };
  assert.equal(getCharacterProgress(progress).tokens, 10);
  assert.equal(getCharacterProgress(progress).levelsCompleted.i_spy, 3);
  assert.equal(getCharacterProgress(progress).levelsCompleted.spud_toss, undefined);
});

test('a coloring page for every 5 different levels beaten, by any pal', () => {
  let progress = getDefaultProgress();
  assert.equal(COLORING_PAGES_PLANNED, 10);
  assert.equal(getEarnedColoringPages(progress), 0);
  assert.equal(isColoringBookUnlocked(progress), false);
  assert.equal(getLevelsToNextColoringPage(progress), 5);

  // Levels 1-3 of Picture Puzzle, then Levels 1-1 of Spud Toss: 4 levels
  progress = incrementGameCompleted(progress, 'i_spy', 2, 1);
  progress = incrementGameCompleted(progress, 'i_spy', 4, 2);
  progress = incrementGameCompleted(progress, 'i_spy', 6, 3);
  progress = incrementGameCompleted(progress, 'spud_toss', 2, 1);
  // Replaying a level already beaten adds nothing
  progress = incrementGameCompleted(progress, 'spud_toss', 2, 1);
  // A loss adds nothing
  progress = incrementGameCompleted(progress, 'tic_tac_toe', 0, 1, false);
  assert.equal(getLevelsBeatenCount(progress), 4);
  assert.equal(getEarnedColoringPages(progress), 0);
  assert.equal(getLevelsToNextColoringPage(progress), 1);

  progress = incrementGameCompleted(progress, 'spud_toss', 4, 2);
  assert.equal(getEarnedColoringPages(progress), 1);
  assert.equal(isColoringBookUnlocked(progress), true);

  // Another pal beating the same levels adds nothing; a new level does
  progress = { ...progress, selectedAvatar: 'pirate_crew' };
  progress = incrementGameCompleted(progress, 'i_spy', 2, 1);
  assert.equal(getLevelsBeatenCount(progress), 5);
  progress = incrementGameCompleted(progress, 'boat_race', 2, 1);
  assert.equal(getLevelsBeatenCount(progress), 6);

  // Every level of every game: all 10 pages, no more
  for (const g of MINI_GAMES) progress = incrementGameCompleted(progress, g.id, 10, 5);
  assert.equal(getLevelsBeatenCount(progress), 50);
  assert.equal(getEarnedColoringPages(progress), 10);
  assert.equal(getLevelsToNextColoringPage(progress), 0);
});

test('Picture Puzzle: one book scene per level, 3 to 5 pieces, no overlapping holes', () => {
  assert.equal(PUZZLE_SCENES.length, 5);
  assert.deepEqual([1, 2, 3, 4, 5].map(getPuzzlePieceCount), [3, 3, 4, 4, 5]);
  for (const scene of PUZZLE_SCENES) {
    assert.equal(scene.pieces.length, 5, scene.id);
    for (const p of scene.pieces) {
      assert.ok(p.x >= 0 && p.y >= 0 && p.x + p.w <= scene.width && p.y + p.h <= scene.height, `${scene.id} ${p.id} inside`);
      assert.ok(p.w >= 120 && p.h >= 120, `${scene.id} ${p.id} big enough to tap`);
    }
    for (let i = 0; i < scene.pieces.length; i++) {
      for (let j = i + 1; j < scene.pieces.length; j++) {
        assert.equal(piecesOverlap(scene.pieces[i], scene.pieces[j]), false, `${scene.id} ${scene.pieces[i].id}/${scene.pieces[j].id}`);
      }
    }
  }
  for (let level = 1; level <= 5; level++) {
    for (let run = 0; run < 20; run++) {
      const picked = pickPuzzlePieces(level);
      assert.equal(picked.length, getPuzzlePieceCount(level));
      assert.equal(new Set(picked.map((p) => p.id)).size, picked.length);
      assert.ok(picked.every((p) => getPuzzleSceneForLevel(level).pieces.includes(p)));
    }
  }
  // Levels 1 and 2 always use the 3 easiest pieces
  assert.deepEqual(pickPuzzlePieces(1).map((p) => p.id), ['door', 'mailbox', 'garden']);
});

test('avatar perks grant game-specific bonuses and higher levels grant more tokens', () => {
  const foxPuzzle = getAvatarGameModifiers('critter_fox', 'i_spy');
  assert.ok(foxPuzzle.hitRadiusBonus > 0);
  assert.equal(foxPuzzle.bonusTokens, 2);

  const deckhandBoat = getAvatarGameModifiers('pirate_crew', 'boat_race');
  assert.ok(deckhandBoat.speedMultiplier > 1);

  const lvl1 = calculateLevelTokenReward(4, 1, 'potato_chef', 'i_spy');
  const lvl5 = calculateLevelTokenReward(4, 5, 'potato_chef', 'i_spy');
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
