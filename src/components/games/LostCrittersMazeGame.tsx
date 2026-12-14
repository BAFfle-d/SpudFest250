import React, { useCallback, useEffect, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp } from 'lucide-react';
import {
  calculateLevelTokenReward,
  canMoveInMaze,
  getMazeForLevel,
} from '../../game/arcadeLogic';
import type {
  AvatarId,
  CustomSpritesMap,
  GuestCritterId,
  MiniGameDef,
} from '../../types/arcade';
import { soundManager } from '../../utils/sound';
import { GameShell } from '../GameShell';

interface LostCrittersMazeGameProps {
  game: MiniGameDef;
  level: number;
  selectedAvatar: AvatarId;
  customSprites: CustomSpritesMap;
  onComplete: (tokensEarned: number) => void;
  onExit: () => void;
  onNextLevel: () => void;
}

const CRITTERS: Array<{ id: GuestCritterId; name: string; color: string }> = [
  { id: 'bunny', name: 'Little Bunny', color: '#F9A8D4' },
  { id: 'puppy', name: 'Puppy', color: '#FCD34D' },
  { id: 'squirrel', name: 'Baby Squirrel', color: '#FB923C' },
];

const CritterSvg: React.FC<{ id: GuestCritterId; className?: string }> = ({
  id,
  className = 'w-10 h-10',
}) => {
  const INK = '#111827';
  if (id === 'bunny') {
    return (
      <svg viewBox="0 0 60 60" className={className} aria-label="Little Bunny">
        <ellipse cx="22" cy="14" rx="5" ry="12" fill="#F9A8D4" stroke={INK} strokeWidth="2.8" />
        <ellipse cx="38" cy="14" rx="5" ry="12" fill="#F9A8D4" stroke={INK} strokeWidth="2.8" />
        <circle cx="30" cy="36" r="16" fill="#FBCFE8" stroke={INK} strokeWidth="3" />
        <circle cx="24" cy="34" r="2.5" fill={INK} />
        <circle cx="36" cy="34" r="2.5" fill={INK} />
        <polygon points="27,39 33,39 30,43" fill="#EC4899" />
      </svg>
    );
  }
  if (id === 'puppy') {
    return (
      <svg viewBox="0 0 60 60" className={className} aria-label="Puppy">
        <ellipse cx="14" cy="30" rx="6" ry="12" fill="#B45309" stroke={INK} strokeWidth="2.8" />
        <ellipse cx="46" cy="30" rx="6" ry="12" fill="#B45309" stroke={INK} strokeWidth="2.8" />
        <circle cx="30" cy="33" r="16" fill="#FCD34D" stroke={INK} strokeWidth="3" />
        <circle cx="24" cy="30" r="2.5" fill={INK} />
        <circle cx="36" cy="30" r="2.5" fill={INK} />
        <ellipse cx="30" cy="37" rx="4" ry="3" fill={INK} />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 60 60" className={className} aria-label="Baby Squirrel">
      <path d="M42 46 C55 40 55 15 40 16" fill="#EA580C" stroke={INK} strokeWidth="3" />
      <circle cx="22" cy="20" r="6" fill="#FB923C" stroke={INK} strokeWidth="2.5" />
      <circle cx="36" cy="20" r="6" fill="#FB923C" stroke={INK} strokeWidth="2.5" />
      <circle cx="29" cy="35" r="15" fill="#FB923C" stroke={INK} strokeWidth="3" />
      <circle cx="24" cy="33" r="2.5" fill={INK} />
      <circle cx="34" cy="33" r="2.5" fill={INK} />
      <circle cx="29" cy="38" r="2.5" fill={INK} />
    </svg>
  );
};

export const LostCrittersMazeGame: React.FC<LostCrittersMazeGameProps> = ({
  game,
  level,
  selectedAvatar,
  customSprites,
  onComplete,
  onExit,
  onNextLevel,
}) => {
  const mazeGrid = getMazeForLevel(level);
  const [chosenCritter, setChosenCritter] = useState<GuestCritterId | null>(null);
  const [pos, setPos] = useState<{ r: number; c: number }>({ r: 1, c: 1 });
  const [collectedBerries, setCollectedBerries] = useState<string[]>([]);
  const [victoryData, setVictoryData] = useState<{
    title: string;
    subtitle: string;
    tokensEarned: number;
  } | null>(null);

  const resetGame = useCallback(() => {
    setChosenCritter(null);
    setPos({ r: 1, c: 1 });
    setCollectedBerries([]);
    setVictoryData(null);
  }, []);

  useEffect(() => {
    setPos({ r: 1, c: 1 });
    setCollectedBerries([]);
    setVictoryData(null);
  }, [level]);

  const tryMove = useCallback(
    (dr: number, dc: number) => {
      if (!chosenCritter || victoryData) return;
      const nr = pos.r + dr;
      const nc = pos.c + dc;
      if (!canMoveInMaze(mazeGrid, nr, nc)) {
        soundManager.playBounce();
        return;
      }

      soundManager.playClick();
      setPos({ r: nr, c: nc });

      const key = `${nr},${nc}`;
      let berryBonus = collectedBerries.length;
      if (mazeGrid[nr][nc] === 2 && !collectedBerries.includes(key)) {
        soundManager.playCoin();
        setCollectedBerries((prev) => [...prev, key]);
        berryBonus += 1;
      }

      if (mazeGrid[nr][nc] === 3) {
        const base = 4 + Math.min(3, Math.floor(berryBonus / 2));
        const earned = calculateLevelTokenReward(base, level, selectedAvatar, 'critters_maze');
        soundManager.playFanfare();
        setVictoryData({
          title: 'Critter Family Reunited!',
          subtitle: `Cleared Level ${level} with ${berryBonus} yummy berries!`,
          tokensEarned: earned,
        });
        onComplete(earned);
      }
    },
    [chosenCritter, victoryData, pos, mazeGrid, collectedBerries, level, selectedAvatar, onComplete]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        tryMove(-1, 0);
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        e.preventDefault();
        tryMove(1, 0);
      } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        tryMove(0, -1);
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        tryMove(0, 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [tryMove]);

  return (
    <GameShell
      game={game}
      level={level}
      selectedAvatar={selectedAvatar}
      customSprites={customSprites}
      scoreLabel={`Berries: ${collectedBerries.length}`}
      victoryData={victoryData}
      onExitToTown={onExit}
      onPlayAgain={resetGame}
      onNextLevel={onNextLevel}
    >
      <div className="p-4 sm:p-6 flex-1 flex flex-col items-center justify-center gap-4 bg-white">
        {!chosenCritter ? (
          <div className="max-w-xl w-full text-center space-y-5 py-6">
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-gray-900">
              Pick a Little Critter to Guide Home!
            </h2>
            <p className="text-sm sm:text-base font-bold text-gray-600">
              Level {level} Hedge Maze! Pick a cute woodland critter to reunite with its family.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {CRITTERS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    soundManager.playPop();
                    setChosenCritter(c.id);
                  }}
                  className="ink-btn bg-white hover:bg-emerald-100 rounded-2xl p-4 flex flex-col items-center gap-3 cursor-pointer"
                >
                  <div
                    className="w-20 h-20 rounded-2xl ink-border-sm flex items-center justify-center"
                    style={{ backgroundColor: c.color }}
                  >
                    <CritterSvg id={c.id} className="w-16 h-16" />
                  </div>
                  <span className="font-display font-bold text-lg text-gray-900">
                    {c.name}
                  </span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <>
            <div
              className="grid gap-1 p-3 bg-white ink-border ink-shadow-sm rounded-3xl"
              style={{
                gridTemplateColumns: `repeat(${mazeGrid[0].length}, minmax(26px, 38px))`,
              }}
              data-testid="critters-maze-grid"
            >
              {mazeGrid.map((row, r) =>
                row.map((cell, c) => {
                  const isPlayer = pos.r === r && pos.c === c;
                  const isBerry = cell === 2 && !collectedBerries.includes(`${r},${c}`);
                  const isGoal = cell === 3;
                  const isAdjacent = Math.abs(pos.r - r) + Math.abs(pos.c - c) === 1;

                  return (
                    <button
                      key={`${r}-${c}`}
                      type="button"
                      disabled={!isAdjacent || cell === 1}
                      onClick={() => {
                        if (isAdjacent) tryMove(r - pos.r, c - pos.c);
                      }}
                      aria-label={`Maze tile ${r},${c}`}
                      className={`aspect-square rounded-lg flex items-center justify-center transition-colors ${
                        cell === 1
                          ? 'bg-emerald-500 border-2 border-gray-900'
                          : isGoal
                          ? 'bg-yellow-200 border-2 border-gray-900'
                          : isAdjacent
                          ? 'bg-emerald-50 hover:bg-yellow-100 cursor-pointer'
                          : 'bg-white'
                      }`}
                    >
                      {isPlayer ? (
                        <CritterSvg id={chosenCritter} className="w-full h-full p-0.5" />
                      ) : isGoal ? (
                        <span className="font-display font-bold text-[10px] text-gray-900">
                          HOME
                        </span>
                      ) : isBerry ? (
                        <span className="w-3.5 h-3.5 rounded-full bg-rose-500 border-2 border-gray-900" />
                      ) : null}
                    </button>
                  );
                })
              )}
            </div>

            <div className="flex items-center gap-2">
              <button type="button" onClick={() => tryMove(0, -1)} className="ink-btn bg-yellow-200 rounded-xl p-3 cursor-pointer" aria-label="Maze Left">
                <ArrowLeft className="w-5 h-5" />
              </button>
              <button type="button" onClick={() => tryMove(-1, 0)} className="ink-btn bg-yellow-200 rounded-xl p-3 cursor-pointer" aria-label="Maze Up">
                <ArrowUp className="w-5 h-5" />
              </button>
              <button type="button" onClick={() => tryMove(1, 0)} className="ink-btn bg-yellow-200 rounded-xl p-3 cursor-pointer" aria-label="Maze Down">
                <ArrowDown className="w-5 h-5" />
              </button>
              <button type="button" onClick={() => tryMove(0, 1)} className="ink-btn bg-yellow-200 rounded-xl p-3 cursor-pointer" aria-label="Maze Right">
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </>
        )}
      </div>
    </GameShell>
  );
};
