import React, { useCallback, useEffect, useState } from 'react';
import { Delete, Lightbulb, Sparkles, Volume2 } from 'lucide-react';
import {
  calculateLevelTokenReward,
  getSpellingRoundsForLevel,
  type SpellingWordItem,
} from '../../game/arcadeLogic';
import type { AvatarId, CustomSpritesMap, MiniGameDef } from '../../types/arcade';
import { soundManager } from '../../utils/sound';
import { GameShell } from '../GameShell';
import { AvatarArtwork } from '../artwork/AvatarArtwork';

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

export const SpudSpellingGame: React.FC<SpudSpellingGameProps> = ({
  game,
  level,
  selectedAvatar,
  customSprites,
  onComplete,
  onExit,
  onNextLevel,
}) => {
  const [words, setWords] = useState<SpellingWordItem[]>(() => getSpellingRoundsForLevel(level));
  const [roundIdx, setRoundIdx] = useState(0);
  const [pickedIndices, setPickedIndices] = useState<number[]>([]);
  const [feedback, setFeedback] = useState<'idle' | 'good' | 'try_again'>('idle');
  const [hintsUsed, setHintsUsed] = useState(0);
  const [victoryData, setVictoryData] = useState<{
    title: string;
    subtitle: string;
    tokensEarned: number;
  } | null>(null);

  const resetGame = useCallback(() => {
    setWords(getSpellingRoundsForLevel(level));
    setRoundIdx(0);
    setPickedIndices([]);
    setFeedback('idle');
    setHintsUsed(0);
    setVictoryData(null);
  }, [level]);

  useEffect(() => {
    resetGame();
  }, [level, resetGame]);

  const currentItem = words[roundIdx] ?? words[0];
  const currentTyped = pickedIndices.map((idx) => currentItem.tiles[idx]).join('');

  const speakWord = useCallback((word: string) => {
    soundManager.playPop();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(word);
        utter.rate = 0.85;
        utter.pitch = 1.1;
        window.speechSynthesis.speak(utter);
      } catch {
        // Silent fallback if speechSynthesis is unavailable
      }
    }
  }, []);

  const submitTileIndex = useCallback(
    (tileIdx: number) => {
      if (victoryData || feedback === 'good') return;
      if (pickedIndices.includes(tileIdx)) return;

      const nextIndices = [...pickedIndices, tileIdx];
      const nextWord = nextIndices.map((idx) => currentItem.tiles[idx]).join('');

      if (!currentItem.word.startsWith(nextWord)) {
        soundManager.playBounce();
        setFeedback('try_again');
        setTimeout(() => setFeedback('idle'), 550);
        return;
      }

      soundManager.playClick();
      setPickedIndices(nextIndices);
      setFeedback('idle');

      if (nextWord === currentItem.word) {
        soundManager.playChime();
        setFeedback('good');
        setTimeout(() => {
          if (roundIdx + 1 >= words.length) {
            const base = Math.max(4, 6 - Math.min(2, hintsUsed));
            const earned = calculateLevelTokenReward(base, level, selectedAvatar, 'spud_spelling');
            soundManager.playFanfare();
            setVictoryData({
              title: 'Super Speller, Robotater!',
              subtitle: `You spelled all ${words.length} words!`,
              tokensEarned: earned,
            });
            onComplete(earned);
          } else {
            setRoundIdx((r) => r + 1);
            setPickedIndices([]);
            setFeedback('idle');
          }
        }, 700);
      }
    },
    [currentItem, feedback, hintsUsed, level, onComplete, pickedIndices, roundIdx, selectedAvatar, victoryData, words.length]
  );

  // Keyboard support for kids typing letters
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (victoryData || feedback === 'good') return;
      if (e.key === 'Backspace') {
        setPickedIndices((prev) => prev.slice(0, -1));
        return;
      }
      const key = e.key.toLowerCase();
      if (key.length === 1 && ((key >= 'a' && key <= 'z') || key === "'")) {
        const availableIdx = currentItem.tiles.findIndex(
          (ch, idx) => ch === key && !pickedIndices.includes(idx)
        );
        if (availableIdx !== -1) {
          submitTileIndex(availableIdx);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentItem, feedback, pickedIndices, submitTileIndex, victoryData]);

  const handlePeekNextLetter = () => {
    if (victoryData || feedback === 'good') return;
    const neededChar = currentItem.word[pickedIndices.length];
    if (!neededChar) return;
    const matchIdx = currentItem.tiles.findIndex(
      (ch, idx) => ch === neededChar && !pickedIndices.includes(idx)
    );
    if (matchIdx !== -1) {
      setHintsUsed((h) => h + 1);
      submitTileIndex(matchIdx);
    }
  };

  return (
    <GameShell
      game={game}
      level={level}
      selectedAvatar={selectedAvatar}
      customSprites={customSprites}
      scoreLabel={`Word: ${Math.min(roundIdx + 1, words.length)} / ${words.length}`}
      victoryData={victoryData}
      onExitToTown={onExit}
      onPlayAgain={resetGame}
      onNextLevel={onNextLevel}
    >
      {/* B&W Coloring-Book Library Backdrop with Vibrant Interactive Foreground */}
      <div className="p-4 sm:p-6 bg-white flex flex-col gap-5 relative overflow-hidden">
        {/* Subtle B&W Storybook Bookshelf SVG Backdrop */}
        <svg
          viewBox="0 0 900 180"
          className="w-full h-24 sm:h-28 rounded-2xl ink-border-sm bg-white shrink-0"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <rect width="900" height="180" fill="#FFFFFF" />
          {/* Bookshelf & Cozy Windows in crisp B&W line art */}
          <rect x="35" y="20" width="170" height="140" rx="8" fill="#FFFFFF" stroke="#111827" strokeWidth="3.5" />
          <line x1="35" y1="75" x2="205" y2="75" stroke="#111827" strokeWidth="3" />
          <line x1="35" y1="125" x2="205" y2="125" stroke="#111827" strokeWidth="3" />
          {[50, 72, 95, 118, 145, 170].map((bx, i) => (
            <rect key={bx} x={bx} y={32 + (i % 2) * 6} width="16" height={43 - (i % 2) * 6} fill="#FFFFFF" stroke="#111827" strokeWidth="2.5" />
          ))}
          <circle cx="450" cy="88" r="56" fill="#FFFFFF" stroke="#111827" strokeWidth="3.5" />
          <line x1="450" y1="32" x2="450" y2="144" stroke="#111827" strokeWidth="2.5" />
          <line x1="394" y1="88" x2="506" y2="88" stroke="#111827" strokeWidth="2.5" />
          <rect x="695" y="20" width="170" height="140" rx="8" fill="#FFFFFF" stroke="#111827" strokeWidth="3.5" />
          <line x1="695" y1="75" x2="865" y2="75" stroke="#111827" strokeWidth="3" />
          <line x1="695" y1="125" x2="865" y2="125" stroke="#111827" strokeWidth="3" />
          {[712, 735, 760, 788, 815].map((bx, i) => (
            <rect key={bx} x={bx} y={84 + (i % 2) * 5} width="16" height={41 - (i % 2) * 5} fill="#FFFFFF" stroke="#111827" strokeWidth="2.5" />
          ))}
        </svg>

        {/* Clue + Picture Card */}
        <div className="bg-indigo-50 ink-border-sm rounded-3xl p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-24 h-24 rounded-2xl bg-white ink-border-sm p-2 shrink-0 flex items-center justify-center">
              <SpellingPictureSvg kind={currentItem.iconKind} />
            </div>
            <div className="text-left">
              <div className="text-xs font-extrabold text-indigo-700">
                Spell the word!
              </div>
              <h2 className="font-display font-bold text-xl sm:text-2xl text-gray-900 mt-0.5">
                {currentItem.clue}
              </h2>
              <button
                type="button"
                onClick={() => speakWord(currentItem.word)}
                className="mt-2 ink-btn bg-yellow-300 hover:bg-yellow-400 rounded-xl px-3 py-1.5 font-display font-bold text-xs sm:text-sm text-gray-900 cursor-pointer inline-flex items-center gap-1.5"
              >
                <Volume2 className="w-4 h-4" />
                Hear Word
              </button>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-2 bg-white ink-border-sm rounded-2xl p-2">
            <AvatarArtwork
              avatarId={selectedAvatar}
              customSprites={customSprites}
              className="w-12 h-12"
            />
          </div>
        </div>

        {/* Letter Answer Slots */}
        <div className="flex flex-col items-center gap-3 py-2">
          <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
            {currentItem.word.split('').map((targetChar, i) => {
              const filledChar = currentTyped[i] ?? '';
              return (
                <div
                  key={`${roundIdx}-slot-${i}`}
                  className={`w-14 h-16 sm:w-16 sm:h-20 rounded-2xl ink-border flex items-center justify-center font-display font-bold text-3xl sm:text-4xl transition-transform ${
                    feedback === 'good'
                      ? 'bg-emerald-300 text-gray-900 scale-105'
                      : filledChar
                      ? 'bg-yellow-200 text-gray-900'
                      : 'bg-white text-gray-300'
                  }`}
                  aria-label={`Letter slot ${i + 1}: ${filledChar || 'blank'}`}
                >
                  {filledChar || (targetChar === "'" ? "'" : '')}
                </div>
              );
            })}
          </div>

          <div className="h-6 font-display font-bold text-base">
            {feedback === 'good' && (
              <span className="text-emerald-700 inline-flex items-center gap-1">
                <Sparkles className="w-4 h-4" /> Great job! &ldquo;{currentItem.word}&rdquo;!
              </span>
            )}
            {feedback === 'try_again' && (
              <span className="text-amber-700">Almost! Try another letter tile!</span>
            )}
          </div>
        </div>

        {/* Clickable Colorful Letter Tiles */}
        <div className="bg-yellow-50 ink-border-sm rounded-3xl p-4 flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
            {currentItem.tiles.map((ch, idx) => {
              const used = pickedIndices.includes(idx);
              return (
                <button
                  key={`${roundIdx}-tile-${idx}`}
                  type="button"
                  disabled={used || feedback === 'good'}
                  onClick={() => submitTileIndex(idx)}
                  style={{ backgroundColor: used ? '#E5E7EB' : TILE_COLORS[idx % TILE_COLORS.length] }}
                  className={`min-w-14 h-14 sm:min-w-16 sm:h-16 px-3 ink-btn rounded-2xl font-display font-bold text-2xl sm:text-3xl text-gray-900 cursor-pointer flex items-center justify-center ${
                    used ? 'opacity-40 cursor-not-allowed' : 'hover:scale-105'
                  }`}
                  aria-label={`Letter tile ${ch}`}
                >
                  {ch}
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => {
                soundManager.playClick();
                setPickedIndices((prev) => prev.slice(0, -1));
              }}
              disabled={pickedIndices.length === 0 || feedback === 'good'}
              className="ink-btn bg-white hover:bg-gray-100 disabled:opacity-50 rounded-xl px-4 py-2 font-display font-bold text-sm text-gray-900 cursor-pointer inline-flex items-center gap-1.5"
            >
              <Delete className="w-4 h-4" />
              Undo Letter
            </button>
            <button
              type="button"
              onClick={handlePeekNextLetter}
              disabled={feedback === 'good'}
              className="ink-btn bg-blue-300 hover:bg-blue-400 rounded-xl px-4 py-2 font-display font-bold text-sm text-gray-900 cursor-pointer inline-flex items-center gap-1.5"
            >
              <Lightbulb className="w-4 h-4" />
              Owl Peek
            </button>
          </div>
        </div>
      </div>
    </GameShell>
  );
};

const SpellingPictureSvg: React.FC<{ kind: string }> = ({ kind }) => {
  const INK = '#111827';
  switch (kind) {
    case 'apple':
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full">
          <path d="M40 22 C22 22 14 38 18 54 C22 68 34 72 40 68 C46 72 58 68 62 54 C66 38 58 22 40 22 Z" fill="#EF4444" stroke={INK} strokeWidth="3.5" />
          <path d="M40 22 Q43 10 52 10" fill="none" stroke={INK} strokeWidth="3.5" strokeLinecap="round" />
          <ellipse cx="49" cy="14" rx="7" ry="4" fill="#22C55E" stroke={INK} strokeWidth="2.5" />
        </svg>
      );
    case 'cat':
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full">
          <polygon points="18,30 24,10 36,24" fill="#F97316" stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
          <polygon points="62,30 56,10 44,24" fill="#F97316" stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
          <circle cx="40" cy="44" r="22" fill="#FDBA74" stroke={INK} strokeWidth="3.5" />
          <circle cx="32" cy="40" r="3" fill={INK} />
          <circle cx="48" cy="40" r="3" fill={INK} />
          <polygon points="40,46 36,50 44,50" fill="#EC4899" stroke={INK} strokeWidth="2" />
        </svg>
      );
    case 'hat':
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full">
          <rect x="24" y="18" width="32" height="32" rx="6" fill="#9333EA" stroke={INK} strokeWidth="3.5" />
          <rect x="24" y="40" width="32" height="8" fill="#FACC15" stroke={INK} strokeWidth="2.5" />
          <rect x="10" y="48" width="60" height="10" rx="5" fill="#9333EA" stroke={INK} strokeWidth="3.5" />
        </svg>
      );
    case 'sun':
    case 'star':
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full">
          <circle cx="40" cy="40" r="18" fill="#FACC15" stroke={INK} strokeWidth="3.5" />
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
            const a = (i * Math.PI) / 4;
            return (
              <line
                key={i}
                x1={40 + Math.cos(a) * 23}
                y1={40 + Math.sin(a) * 23}
                x2={40 + Math.cos(a) * 32}
                y2={40 + Math.sin(a) * 32}
                stroke={INK}
                strokeWidth="3.5"
                strokeLinecap="round"
              />
            );
          })}
        </svg>
      );
    case 'ship':
    case 'fish':
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full">
          <path d="M12 48 L68 48 L58 64 L22 64 Z" fill="#EF4444" stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
          <line x1="40" y1="48" x2="40" y2="14" stroke={INK} strokeWidth="3.5" />
          <polygon points="40,14 66,42 40,42" fill="#FEF08A" stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
        </svg>
      );
    case 'frog':
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full">
          <circle cx="28" cy="28" r="9" fill="#22C55E" stroke={INK} strokeWidth="3.5" />
          <circle cx="52" cy="28" r="9" fill="#22C55E" stroke={INK} strokeWidth="3.5" />
          <ellipse cx="40" cy="48" rx="24" ry="18" fill="#4ADE80" stroke={INK} strokeWidth="3.5" />
          <circle cx="28" cy="28" r="3" fill={INK} />
          <circle cx="52" cy="28" r="3" fill={INK} />
          <path d="M30 50 Q40 58 50 50" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 'plus':
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full">
          <path d="M34 14 H46 V34 H66 V46 H46 V66 H34 V46 H14 V34 H34 Z" fill="#22D3EE" stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full">
          <rect x="14" y="18" width="52" height="44" rx="12" fill="#FACC15" stroke={INK} strokeWidth="3.5" />
          <rect x="22" y="28" width="36" height="22" rx="6" fill="#22D3EE" stroke={INK} strokeWidth="3" />
          <circle cx="33" cy="38" r="3" fill={INK} />
          <circle cx="47" cy="38" r="3" fill={INK} />
          <path d="M33 44 Q40 49 47 44" fill="none" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
  }
};
