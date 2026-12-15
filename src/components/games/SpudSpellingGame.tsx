import React, { useCallback, useEffect, useState } from 'react';
import { Lightbulb, Sparkles, Volume2 } from 'lucide-react';
import {
  calculateLevelTokenReward,
  getSpellingRoundsForLevel,
  getSpellingSpeech,
  type SpellingRound,
} from '../../game/arcadeLogic';
import type { AvatarId, CustomSpritesMap, MiniGameDef } from '../../types/arcade';
import { soundManager } from '../../utils/sound';
import { speakText } from '../../utils/speech';
import { GameShell } from '../GameShell';
import { AvatarArtwork } from '../artwork/AvatarArtwork';
import { WordPicture } from '../artwork/WordPicture';

interface SpudSpellingGameProps {
  game: MiniGameDef;
  level: number;
  selectedAvatar: AvatarId;
  customSprites: CustomSpritesMap;
  onComplete: (tokensEarned: number) => void;
  onExit: () => void;
  onNextLevel: () => void;
}

const TILE_COLORS = ['#FEF08A', '#BFDBFE', '#BBF7D0', '#FBCFE8', '#DDD6FE', '#FED7AA'];

const LEVEL_TASK: Record<SpellingRound['kind'], string> = {
  missing_letter: 'Which letter is missing?',
  unscramble: 'Tap the letters in order to spell it!',
  sentence: 'Which word finishes the sentence?',
};

export const SpudSpellingGame: React.FC<SpudSpellingGameProps> = ({
  game,
  level,
  selectedAvatar,
  customSprites,
  onComplete,
  onExit,
  onNextLevel,
}) => {
  const [rounds, setRounds] = useState<SpellingRound[]>(() => getSpellingRoundsForLevel(level));
  const [roundIdx, setRoundIdx] = useState(0);
  /** unscramble: tile indexes placed so far */
  const [placed, setPlaced] = useState<number[]>([]);
  const [feedback, setFeedback] = useState<'idle' | 'good' | 'try_again'>('idle');
  const [showHint, setShowHint] = useState(false);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [victoryData, setVictoryData] = useState<{
    title: string;
    subtitle: string;
    tokensEarned: number;
  } | null>(null);

  const resetGame = useCallback(() => {
    setRounds(getSpellingRoundsForLevel(level));
    setRoundIdx(0);
    setPlaced([]);
    setFeedback('idle');
    setShowHint(false);
    setHintsUsed(0);
    setVictoryData(null);
  }, [level]);

  useEffect(() => {
    resetGame();
  }, [level, resetGame]);

  const current = rounds[roundIdx] ?? rounds[0];
  const locked = Boolean(victoryData) || feedback === 'good';

  const finishRound = useCallback(() => {
    soundManager.playChime();
    setFeedback('good');
    speakText(current.word);
    window.setTimeout(() => {
      if (roundIdx + 1 >= rounds.length) {
        const base = Math.max(4, 6 - Math.min(2, hintsUsed));
        const earned = calculateLevelTokenReward(base, level, selectedAvatar, 'spud_spelling');
        soundManager.playFanfare();
        setVictoryData({
          title: 'Super Speller!',
          subtitle: `You got all ${rounds.length} words!`,
          tokensEarned: earned,
        });
        onComplete(earned);
      } else {
        setRoundIdx((r) => r + 1);
        setPlaced([]);
        setShowHint(false);
        setFeedback('idle');
      }
    }, 1100);
  }, [current.word, hintsUsed, level, onComplete, roundIdx, rounds.length, selectedAvatar]);

  const wrong = useCallback(() => {
    soundManager.playBounce();
    setFeedback('try_again');
    window.setTimeout(() => setFeedback((f) => (f === 'try_again' ? 'idle' : f)), 650);
  }, []);

  /** missing_letter and sentence: one tap picks the answer */
  const pickChoice = (choice: string) => {
    if (locked) return;
    const right =
      current.kind === 'missing_letter'
        ? choice === current.word[current.missingIndex ?? 0]
        : choice === current.word;
    if (right) finishRound();
    else wrong();
  };

  /** unscramble: tap tiles in order; a wrong tile just bounces */
  const pickTile = useCallback(
    (tileIdx: number) => {
      if (locked || !current.tiles || placed.includes(tileIdx)) return;
      const needed = current.word[placed.length];
      if (current.tiles[tileIdx] !== needed) {
        wrong();
        return;
      }
      soundManager.playClick();
      const next = [...placed, tileIdx];
      setPlaced(next);
      setShowHint(false);
      if (next.length === current.word.length) finishRound();
    },
    [current, finishRound, locked, placed, wrong]
  );

  // Keyboard letters work for unscramble and missing-letter rounds
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (locked) return;
      const key = e.key.toLowerCase();
      if (key.length !== 1 || key < 'a' || key > 'z') return;
      if (current.kind === 'unscramble' && current.tiles) {
        const idx = current.tiles.findIndex((ch, i) => ch === key && !placed.includes(i));
        if (idx !== -1) pickTile(idx);
      } else if (current.kind === 'missing_letter' && current.letterChoices?.includes(key)) {
        pickChoice(key);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const handleOwlPeek = () => {
    if (locked) return;
    soundManager.playPop();
    setHintsUsed((h) => h + 1);
    setShowHint(true);
  };

  const hintTileIdx =
    current.kind === 'unscramble' && current.tiles
      ? current.tiles.findIndex((ch, i) => ch === current.word[placed.length] && !placed.includes(i))
      : -1;

  return (
    <GameShell
      game={game}
      level={level}
      selectedAvatar={selectedAvatar}
      customSprites={customSprites}
      scoreLabel={`Word ${Math.min(roundIdx + 1, rounds.length)} of ${rounds.length}`}
      victoryData={victoryData}
      onExitToTown={onExit}
      onPlayAgain={resetGame}
      onNextLevel={onNextLevel}
    >
      <div className="p-4 sm:p-6 bg-white flex flex-col gap-5">
        {/* What to do this round, in a few words, plus read-aloud */}
        <div className="bg-indigo-50 ink-border-sm rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display font-bold text-xl sm:text-2xl text-gray-900">
            {LEVEL_TASK[current.kind]}
          </h2>
          <button
            type="button"
            onClick={() => {
              soundManager.playPop();
              speakText(getSpellingSpeech(current));
            }}
            className="ink-btn bg-yellow-300 hover:bg-yellow-400 rounded-xl px-4 py-2 font-display font-bold text-base text-gray-900 cursor-pointer inline-flex items-center gap-2"
          >
            <Volume2 className="w-5 h-5" />
            Hear It
          </button>
        </div>

        {/* Big picture clue (sentence rounds show it once answered) */}
        <div className="flex items-center justify-center gap-4">
          <div className="w-36 h-36 sm:w-44 sm:h-44 rounded-3xl bg-white ink-border p-3 flex items-center justify-center">
            {current.kind === 'sentence' && feedback !== 'good' ? (
              <span className="font-display font-bold text-6xl text-gray-300">?</span>
            ) : (
              <WordPicture word={current.picture} />
            )}
          </div>
          <div className="hidden md:block w-20 h-20">
            <AvatarArtwork avatarId={selectedAvatar} customSprites={customSprites} className="w-full h-full" />
          </div>
        </div>

        {/* The word or sentence with its blank */}
        {current.kind === 'sentence' ? (
          <div className="text-center font-display font-bold text-2xl sm:text-4xl text-gray-900 leading-relaxed">
            {current.sentenceBefore}{' '}
            <span
              className={`inline-block min-w-24 px-3 rounded-xl ink-border-sm ${
                feedback === 'good' ? 'bg-emerald-300' : 'bg-yellow-100'
              }`}
            >
              {feedback === 'good' ? current.word : ' '}
            </span>
            {current.sentenceAfter && /^[.!?]$/.test(current.sentenceAfter) ? '' : ' '}
            {current.sentenceAfter}
          </div>
        ) : (
          <div className="flex items-center justify-center gap-2.5 sm:gap-3">
            {current.word.split('').map((ch, i) => {
              let shown = '';
              if (current.kind === 'missing_letter') {
                shown = i === current.missingIndex && feedback !== 'good' ? '' : ch;
              } else {
                shown = i < placed.length || feedback === 'good' ? ch : '';
              }
              const isBlank = shown === '';
              return (
                <div
                  key={`${roundIdx}-slot-${i}`}
                  className={`w-16 h-20 sm:w-20 sm:h-24 rounded-2xl ink-border flex items-center justify-center font-display font-bold text-4xl sm:text-5xl ${
                    feedback === 'good'
                      ? 'bg-emerald-300'
                      : isBlank
                      ? 'bg-yellow-100 border-dashed'
                      : 'bg-white'
                  } text-gray-900`}
                  aria-label={`Letter ${i + 1}: ${shown || 'blank'}`}
                >
                  {shown}
                </div>
              );
            })}
          </div>
        )}

        <div className="h-7 text-center font-display font-bold text-lg">
          {feedback === 'good' && (
            <span className="text-emerald-700 inline-flex items-center gap-1">
              <Sparkles className="w-5 h-5" /> Yes! {current.word}!
            </span>
          )}
          {feedback === 'try_again' && <span className="text-amber-700">Almost! Try another one.</span>}
        </div>

        {/* Answer buttons: always big, always few */}
        <div className="bg-yellow-50 ink-border-sm rounded-3xl p-4 flex flex-col items-center gap-4">
          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
            {current.kind === 'missing_letter' &&
              current.letterChoices?.map((ch, idx) => {
                const isHint = showHint && ch === current.word[current.missingIndex ?? 0];
                return (
                  <button
                    key={`${roundIdx}-l-${ch}`}
                    type="button"
                    disabled={locked}
                    onClick={() => pickChoice(ch)}
                    style={{ backgroundColor: TILE_COLORS[idx % TILE_COLORS.length] }}
                    className={`w-20 h-20 sm:w-24 sm:h-24 ink-btn rounded-2xl font-display font-bold text-4xl sm:text-5xl text-gray-900 cursor-pointer ${
                      isHint ? 'hint-glow' : ''
                    }`}
                    aria-label={`Letter ${ch}`}
                  >
                    {ch}
                  </button>
                );
              })}

            {current.kind === 'unscramble' &&
              current.tiles?.map((ch, idx) => {
                const used = placed.includes(idx);
                return (
                  <button
                    key={`${roundIdx}-t-${idx}`}
                    type="button"
                    disabled={used || locked}
                    onClick={() => pickTile(idx)}
                    style={{ backgroundColor: used ? '#E5E7EB' : TILE_COLORS[idx % TILE_COLORS.length] }}
                    className={`w-20 h-20 sm:w-24 sm:h-24 ink-btn rounded-2xl font-display font-bold text-4xl sm:text-5xl text-gray-900 cursor-pointer ${
                      used ? 'opacity-30 cursor-not-allowed' : ''
                    } ${showHint && idx === hintTileIdx ? 'hint-glow' : ''}`}
                    aria-label={`Letter tile ${ch}`}
                  >
                    {ch}
                  </button>
                );
              })}

            {current.kind === 'sentence' &&
              current.wordChoices?.map((w) => {
                const isHint = showHint && w === current.word;
                return (
                  <button
                    key={`${roundIdx}-w-${w}`}
                    type="button"
                    disabled={locked}
                    onClick={() => pickChoice(w)}
                    className={`w-28 sm:w-32 ink-btn bg-white hover:bg-yellow-100 rounded-2xl p-2 flex flex-col items-center gap-1 cursor-pointer ${
                      isHint ? 'hint-glow' : ''
                    }`}
                    aria-label={`Word ${w}`}
                  >
                    <div className="w-14 h-14">
                      <WordPicture word={w} />
                    </div>
                    <span className="font-display font-bold text-2xl sm:text-3xl text-gray-900">{w}</span>
                  </button>
                );
              })}
          </div>

          <button
            type="button"
            onClick={handleOwlPeek}
            disabled={locked}
            className="ink-btn bg-blue-300 hover:bg-blue-400 disabled:opacity-50 rounded-xl px-4 py-2 font-display font-bold text-base text-gray-900 cursor-pointer inline-flex items-center gap-1.5"
          >
            <Lightbulb className="w-5 h-5" />
            Owl Peek
          </button>
        </div>
      </div>
    </GameShell>
  );
};
