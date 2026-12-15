import React, { useCallback, useEffect, useState } from 'react';
import { Lightbulb, Plus, Sparkles, Volume2 } from 'lucide-react';
import {
  calculateLevelTokenReward,
  getCountingRoundsForLevel,
  type CountingRound,
} from '../../game/arcadeLogic';
import type { AvatarId, CustomSpritesMap, MiniGameDef } from '../../types/arcade';
import { soundManager } from '../../utils/sound';
import { speakText } from '../../utils/speech';
import { GameShell } from '../GameShell';

interface CountTatersGameProps {
  game: MiniGameDef;
  level: number;
  selectedAvatar: AvatarId;
  customSprites: CustomSpritesMap;
  onComplete: (tokensEarned: number) => void;
  onExit: () => void;
  onNextLevel: () => void;
}

const INK = '#111827';
const NUMBER_WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];

/**
 * Count the Taters: one skill per level.
 * L1 count to 5, L2 count to 10, L3 add (5 or less), L4 add (10 or less), L5 take away.
 * Kids can tap each bot to count it out loud, then tap one of 3 big numbers.
 */
export const CountTatersGame: React.FC<CountTatersGameProps> = ({
  game,
  level,
  selectedAvatar,
  customSprites,
  onComplete,
  onExit,
  onNextLevel,
}) => {
  const [rounds, setRounds] = useState<CountingRound[]>(() => getCountingRoundsForLevel(level));
  const [roundIdx, setRoundIdx] = useState(0);
  const [tapped, setTapped] = useState<number[]>([]);
  const [feedback, setFeedback] = useState<'idle' | 'good' | 'try_again'>('idle');
  const [showHint, setShowHint] = useState(false);
  const [victoryData, setVictoryData] = useState<{
    title: string;
    subtitle: string;
    tokensEarned: number;
  } | null>(null);

  const resetGame = useCallback(() => {
    setRounds(getCountingRoundsForLevel(level));
    setRoundIdx(0);
    setTapped([]);
    setFeedback('idle');
    setShowHint(false);
    setVictoryData(null);
  }, [level]);

  useEffect(() => {
    resetGame();
  }, [level, resetGame]);

  const current = rounds[roundIdx] ?? rounds[0];
  const locked = Boolean(victoryData) || feedback === 'good';

  // Which bots are "in play" (the ones you count). In take-away rounds the
  // bots rolling away are shown faded and are not counted.
  const totalShown = current.kind === 'add' ? current.groupA + current.groupB : current.groupA;
  const isRollingAway = (idx: number) =>
    current.kind === 'take_away' && idx >= current.groupA - current.groupB;
  const countable = Array.from({ length: totalShown }, (_, i) => i).filter((i) => !isRollingAway(i));

  const handleTapBot = (idx: number) => {
    if (locked || isRollingAway(idx) || tapped.includes(idx)) return;
    soundManager.playPop();
    const next = [...tapped, idx];
    setTapped(next);
    speakText(String(next.length), 1);
  };

  const handlePickAnswer = (choice: number) => {
    if (locked) return;
    if (choice === current.answer) {
      soundManager.playChime();
      setFeedback('good');
      speakText(`${NUMBER_WORDS[current.answer] ?? current.answer}!`);
      window.setTimeout(() => {
        if (roundIdx + 1 >= rounds.length) {
          const earned = calculateLevelTokenReward(4, level, selectedAvatar, 'count_taters');
          soundManager.playFanfare();
          setVictoryData({
            title: 'Counting Champ!',
            subtitle: `You got all ${rounds.length} on Level ${level}!`,
            tokensEarned: earned,
          });
          onComplete(earned);
        } else {
          setRoundIdx((r) => r + 1);
          setTapped([]);
          setShowHint(false);
          setFeedback('idle');
        }
      }, 1000);
    } else {
      soundManager.playBounce();
      setFeedback('try_again');
      window.setTimeout(() => setFeedback((f) => (f === 'try_again' ? 'idle' : f)), 650);
    }
  };

  const renderBot = (idx: number, color: string) => {
    const away = isRollingAway(idx);
    const order = tapped.indexOf(idx);
    return (
      <button
        key={idx}
        type="button"
        onClick={() => handleTapBot(idx)}
        disabled={away || locked}
        className={`relative w-16 h-16 sm:w-20 sm:h-20 rounded-2xl p-1.5 transition-all ${
          away
            ? 'opacity-30 translate-x-3 grayscale border-[3px] border-dashed border-gray-400'
            : order !== -1
            ? 'ink-btn bg-yellow-200 scale-105 cursor-pointer'
            : 'ink-btn bg-gray-50 hover:bg-yellow-50 cursor-pointer'
        }`}
        aria-label={away ? 'Potato Bot rolling away' : `Count Potato Bot`}
      >
        <MiniPotatoBotSvg color={color} />
        {order !== -1 && (
          <span className="absolute -top-2.5 -right-2.5 w-8 h-8 rounded-full bg-emerald-400 ink-border-sm font-display font-bold text-base text-gray-900 flex items-center justify-center">
            {order + 1}
          </span>
        )}
      </button>
    );
  };

  return (
    <GameShell
      game={game}
      level={level}
      selectedAvatar={selectedAvatar}
      customSprites={customSprites}
      scoreLabel={`Puzzle ${Math.min(roundIdx + 1, rounds.length)} of ${rounds.length}`}
      victoryData={victoryData}
      onExitToTown={onExit}
      onPlayAgain={resetGame}
      onNextLevel={onNextLevel}
    >
      <div className="p-4 sm:p-6 bg-white flex flex-col gap-4">
        <div className="bg-emerald-50 ink-border-sm rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display font-bold text-xl sm:text-2xl text-gray-900">{current.prompt}</h2>
          <button
            type="button"
            onClick={() => {
              soundManager.playPop();
              speakText(current.prompt);
            }}
            className="ink-btn bg-yellow-300 hover:bg-yellow-400 rounded-xl px-4 py-2 font-display font-bold text-base text-gray-900 cursor-pointer inline-flex items-center gap-2"
          >
            <Volume2 className="w-5 h-5" />
            Hear It
          </button>
        </div>

        <div className="bg-white ink-border-sm rounded-3xl p-4 sm:p-6 flex flex-wrap items-center justify-center gap-4 min-h-[200px]">
          {current.kind === 'add' ? (
            <>
              <div className="flex flex-wrap items-center justify-center gap-3 max-w-xs">
                {Array.from({ length: current.groupA }, (_, i) => renderBot(i, '#FACC15'))}
              </div>
              <span className="w-12 h-12 rounded-full bg-emerald-300 ink-border-sm flex items-center justify-center">
                <Plus className="w-7 h-7 stroke-[3] text-gray-900" />
              </span>
              <div className="flex flex-wrap items-center justify-center gap-3 max-w-xs">
                {Array.from({ length: current.groupB }, (_, i) => renderBot(current.groupA + i, '#22C55E'))}
              </div>
            </>
          ) : (
            <div className="flex flex-wrap items-center justify-center gap-3 max-w-2xl">
              {Array.from({ length: totalShown }, (_, i) =>
                renderBot(i, ['#FACC15', '#3B82F6', '#EF4444', '#22C55E', '#9333EA'][i % 5])
              )}
            </div>
          )}
        </div>

        <div className="h-7 text-center font-display font-bold text-lg">
          {feedback === 'good' && (
            <span className="text-emerald-700 inline-flex items-center gap-1">
              <Sparkles className="w-5 h-5" /> Yes! {current.answer}!
            </span>
          )}
          {feedback === 'try_again' && (
            <span className="text-amber-700">Good try! Tap each bot to count, then pick again.</span>
          )}
          {feedback === 'idle' && tapped.length > 0 && tapped.length < countable.length && (
            <span className="text-gray-600">Counted {tapped.length}... keep going!</span>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-4">
          {current.choices.map((choice) => (
            <button
              key={`${roundIdx}-${choice}`}
              type="button"
              disabled={locked}
              onClick={() => handlePickAnswer(choice)}
              className={`w-24 h-24 sm:w-28 sm:h-28 ink-btn bg-yellow-300 hover:bg-yellow-400 rounded-3xl font-display font-bold text-5xl sm:text-6xl text-gray-900 cursor-pointer tabular-nums ${
                showHint && choice === current.answer ? 'hint-glow' : ''
              }`}
              aria-label={`Choose number ${choice}`}
            >
              {choice}
            </button>
          ))}
        </div>

        <div className="flex justify-center">
          <button
            type="button"
            disabled={locked}
            onClick={() => {
              soundManager.playPop();
              setShowHint(true);
            }}
            className="ink-btn bg-blue-300 hover:bg-blue-400 disabled:opacity-50 rounded-xl px-4 py-2 font-display font-bold text-base text-gray-900 cursor-pointer inline-flex items-center gap-1.5"
          >
            <Lightbulb className="w-5 h-5" />
            Tot&apos;s Tip
          </button>
        </div>
      </div>
    </GameShell>
  );
};

const MiniPotatoBotSvg: React.FC<{ color: string }> = ({ color }) => (
  <svg viewBox="0 0 64 64" className="w-full h-full">
    <ellipse cx="32" cy="34" rx="22" ry="20" fill={color} stroke={INK} strokeWidth="3.5" />
    <rect x="18" y="24" width="28" height="16" rx="5" fill="#22D3EE" stroke={INK} strokeWidth="2.5" />
    <circle cx="26" cy="31" r="2.2" fill={INK} />
    <circle cx="38" cy="31" r="2.2" fill={INK} />
    <path d="M27 36 Q32 40 37 36" fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" />
  </svg>
);
