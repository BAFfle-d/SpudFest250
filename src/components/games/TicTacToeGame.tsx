import React, { useCallback, useEffect, useState } from 'react';
import {
  type TicTacCell,
  calculateLevelTokenReward,
  checkTicTacToeWinner,
  pickFriendlyBotMove,
} from '../../game/arcadeLogic';
import type { AvatarId, CustomSpritesMap, MiniGameDef, PlayMode } from '../../types/arcade';
import { soundManager } from '../../utils/sound';
import { GameShell } from '../GameShell';
import { AvatarArtwork } from '../artwork/AvatarArtwork';
import { NpcArtwork } from '../artwork/NpcArtwork';

interface TicTacToeGameProps {
  game: MiniGameDef;
  level: number;
  playMode: PlayMode;
  selectedAvatar: AvatarId;
  customSprites: CustomSpritesMap;
  onComplete: (tokensEarned: number) => void;
  onExit: () => void;
  onNextLevel: () => void;
}

export const TicTacToeGame: React.FC<TicTacToeGameProps> = ({
  game,
  level,
  playMode,
  selectedAvatar,
  customSprites,
  onComplete,
  onExit,
  onNextLevel,
}) => {
  const [board, setBoard] = useState<TicTacCell[]>(Array(9).fill(null));
  const [turn, setTurn] = useState<'player' | 'bot'>('player');
  const [winLine, setWinLine] = useState<number[] | null>(null);
  const [victoryData, setVictoryData] = useState<{
    title: string;
    subtitle: string;
    tokensEarned: number;
  } | null>(null);

  const isTwoPlayer = playMode === '2p';
  const friendAvatar: AvatarId =
    selectedAvatar === 'critter_fox' ? 'potato_wheeled' : 'critter_fox';

  const resetGame = useCallback(() => {
    setBoard(Array(9).fill(null));
    setTurn('player');
    setWinLine(null);
    setVictoryData(null);
  }, []);

  useEffect(() => {
    resetGame();
  }, [level, playMode, resetGame]);

  const finishRound = useCallback(
    (winner: 'player' | 'bot' | 'draw', line: number[] | null) => {
      setWinLine(line);
      const base = winner === 'player' ? 5 : winner === 'draw' ? 4 : 3;
      const earned = calculateLevelTokenReward(base, level, selectedAvatar, 'tic_tac_toe');
      if (winner === 'player' || (isTwoPlayer && winner === 'bot')) {
        soundManager.playFanfare();
      } else {
        soundManager.playChime();
      }

      setVictoryData({
        title: isTwoPlayer
          ? winner === 'player'
            ? 'Player 1 Wins!'
            : winner === 'bot'
            ? 'Player 2 Wins!'
            : 'Friendly Tie!'
          : winner === 'player'
          ? '3 in a Row! You Win!'
          : winner === 'draw'
          ? 'Friendly Tie Game!'
          : 'Nice Try, Robotater!',
        subtitle: isTwoPlayer
          ? 'What a great match between two Robotater friends!'
          : winner === 'player'
          ? `Mr. & Mrs. Badger cheer for your Level ${level} victory!`
          : 'Everyone had fun at Badger Burrow!',
        tokensEarned: earned,
      });
      onComplete(earned);
    },
    [isTwoPlayer, level, selectedAvatar, onComplete]
  );

  useEffect(() => {
    if (isTwoPlayer || turn !== 'bot' || victoryData) return;
    const timer = window.setTimeout(() => {
      const idx = pickFriendlyBotMove(board, Math.random, level);
      if (idx === -1) return;
      const next = [...board];
      next[idx] = 'bot';
      soundManager.playClick();
      setBoard(next);

      const res = checkTicTacToeWinner(next);
      if (res.winner) {
        finishRound(res.winner, res.line);
      } else {
        setTurn('player');
      }
    }, 460);

    return () => window.clearTimeout(timer);
  }, [isTwoPlayer, turn, board, level, victoryData, finishRound]);

  const handleCellClick = (idx: number) => {
    if (board[idx] !== null || victoryData) return;
    if (!isTwoPlayer && turn !== 'player') return;

    soundManager.playPop();
    const next = [...board];
    next[idx] = turn;
    setBoard(next);

    const res = checkTicTacToeWinner(next);
    if (res.winner) {
      finishRound(res.winner, res.line);
    } else {
      setTurn(turn === 'player' ? 'bot' : 'player');
    }
  };

  return (
    <GameShell
      game={game}
      level={level}
      playMode={playMode}
      selectedAvatar={selectedAvatar}
      customSprites={customSprites}
      scoreLabel={
        isTwoPlayer
          ? turn === 'player'
            ? 'Player 1 Turn!'
            : 'Player 2 Turn!'
          : turn === 'player'
          ? 'Your Turn!'
          : "Badgers' Turn..."
      }
      victoryData={victoryData}
      onExitToTown={onExit}
      onPlayAgain={resetGame}
      onNextLevel={onNextLevel}
    >
      <div className="p-4 sm:p-8 flex-1 flex flex-col items-center justify-center gap-6 bg-white">
        {/* Matchup Header */}
        <div className="flex items-center justify-center gap-4 sm:gap-8">
          <div
            className={`flex items-center gap-2 ink-border-sm rounded-2xl px-4 py-2 ${
              turn === 'player' ? 'bg-yellow-200 scale-105' : 'bg-yellow-50'
            }`}
          >
            <AvatarArtwork
              avatarId={selectedAvatar}
              customSprites={customSprites}
              className="w-10 h-10"
            />
            <span className="font-display font-bold text-base text-gray-900">
              {isTwoPlayer ? 'Player 1' : 'You'}
            </span>
          </div>
          <span className="font-display font-bold text-2xl text-gray-900">VS</span>
          <div
            className={`flex items-center gap-2 ink-border-sm rounded-2xl px-4 py-2 ${
              turn === 'bot' ? 'bg-amber-200 scale-105' : 'bg-amber-50'
            }`}
          >
            {isTwoPlayer ? (
              <AvatarArtwork
                avatarId={friendAvatar}
                customSprites={customSprites}
                className="w-10 h-10"
              />
            ) : (
              <NpcArtwork
                npcId="badgers"
                customSprites={customSprites}
                className="w-10 h-10"
              />
            )}
            <span className="font-display font-bold text-base text-gray-900">
              {isTwoPlayer ? 'Player 2' : 'Badgers'}
            </span>
          </div>
        </div>

        {/* 3x3 Coloring-Book Ink Grid */}
        <div
          className="grid grid-cols-3 gap-3 sm:gap-4 p-4 sm:p-5 bg-gray-900 rounded-3xl ink-shadow max-w-sm w-full aspect-square"
          data-testid="tictactoe-grid"
        >
          {board.map((cell, idx) => {
            const isWinCell = winLine?.includes(idx);
            const canTap = cell === null && (isTwoPlayer || turn === 'player');
            return (
              <button
                key={idx}
                type="button"
                onClick={() => handleCellClick(idx)}
                disabled={!canTap}
                aria-label={`Square ${idx + 1}${cell ? `: ${cell}` : ': empty'}`}
                className={`rounded-2xl flex items-center justify-center p-2 transition-transform cursor-pointer ${
                  isWinCell
                    ? 'bg-emerald-300 scale-105'
                    : cell
                    ? 'bg-white'
                    : 'bg-white hover:bg-yellow-100'
                }`}
              >
                {cell === 'player' && (
                  <AvatarArtwork
                    avatarId={selectedAvatar}
                    customSprites={customSprites}
                    className="w-full h-full animate-bounce"
                  />
                )}
                {cell === 'bot' &&
                  (isTwoPlayer ? (
                    <AvatarArtwork
                      avatarId={friendAvatar}
                      customSprites={customSprites}
                      className="w-full h-full animate-bounce"
                    />
                  ) : (
                    <NpcArtwork
                      npcId="badgers"
                      customSprites={customSprites}
                      className="w-full h-full"
                    />
                  ))}
              </button>
            );
          })}
        </div>
      </div>
    </GameShell>
  );
};
