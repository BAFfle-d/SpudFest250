import React, { useCallback, useEffect, useState } from 'react';
import {
  type TicTacCell,
  calculateLevelTokenReward,
  checkTicTacToeWinner,
  isTicTacToePass,
  pickFriendlyBotMove,
} from '../../game/arcadeLogic';
import { STARTER_AVATAR_IDS, getAvatarById } from '../../data/arcadeData';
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
  onComplete: (tokensEarned: number, passed?: boolean) => void;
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
    passed?: boolean;
  } | null>(null);

  const isTwoPlayer = playMode === '2p';
  // Player 2 picks their own pal from the 4 family starters (not Player 1's family).
  const p1Track = getAvatarById(selectedAvatar).trackId;
  const p2Options = STARTER_AVATAR_IDS.filter((id) => getAvatarById(id).trackId !== p1Track);
  const [friendAvatar, setFriendAvatar] = useState<AvatarId>(p2Options[0]);
  const boardIsEmpty = board.every((c) => c === null);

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
      // Tokens only for a 1-player win or tie; 2-player matches are just for fun.
      const earned =
        !isTwoPlayer && isTicTacToePass(winner)
          ? calculateLevelTokenReward(0, level, selectedAvatar, 'tic_tac_toe')
          : 0;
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
          ? 'A Tie! Great Game!'
          : 'The Badgers Win This Time!',
        subtitle: isTwoPlayer
          ? 'What a great match between two Robotater friends!'
          : winner === 'player'
          ? `Mr. & Mrs. Badger cheer for your Level ${level} win!`
          : winner === 'draw'
          ? 'A tie counts! The next level is open.'
          : 'Tap Replay to try again. You can do it!',
        tokensEarned: earned,
        passed: !isTwoPlayer && isTicTacToePass(winner),
      });
      // 2-player matches and losses don't pay tokens or open new levels.
      onComplete(earned, !isTwoPlayer && isTicTacToePass(winner));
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
        {/* Who is playing: big and obvious so kids know whose turn it is */}
        <div className="flex items-center justify-center gap-3 sm:gap-6">
          <div
            className={`flex flex-col items-center gap-1 ink-border-sm rounded-2xl px-4 py-2 transition-transform ${
              turn === 'player' && !victoryData ? 'bg-yellow-200 scale-110 ink-shadow-sm' : 'bg-yellow-50 opacity-70'
            }`}
          >
            <AvatarArtwork avatarId={selectedAvatar} customSprites={customSprites} className="w-14 h-14" />
            <span className="font-display font-bold text-base text-gray-900">
              {isTwoPlayer ? 'Player 1' : 'You'}
            </span>
          </div>
          <span className="font-display font-bold text-2xl text-gray-900">VS</span>
          <div
            className={`flex flex-col items-center gap-1 ink-border-sm rounded-2xl px-4 py-2 transition-transform ${
              turn === 'bot' && !victoryData ? 'bg-amber-200 scale-110 ink-shadow-sm' : 'bg-amber-50 opacity-70'
            }`}
          >
            {isTwoPlayer ? (
              <AvatarArtwork avatarId={friendAvatar} customSprites={customSprites} className="w-14 h-14" />
            ) : (
              <NpcArtwork npcId="badgers" customSprites={customSprites} className="w-14 h-14" />
            )}
            <span className="font-display font-bold text-base text-gray-900">
              {isTwoPlayer ? 'Player 2' : 'Badgers'}
            </span>
          </div>
        </div>

        {isTwoPlayer && boardIsEmpty && (
          <div className="bg-blue-50 ink-border-sm rounded-2xl p-3 flex flex-col items-center gap-2">
            <span className="font-display font-bold text-base text-gray-900">Player 2, pick your pal!</span>
            <div className="flex items-center gap-2">
              {p2Options.map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    soundManager.playPop();
                    setFriendAvatar(id);
                  }}
                  className={`w-16 h-16 rounded-2xl ink-btn p-1.5 cursor-pointer ${
                    friendAvatar === id ? 'bg-amber-300' : 'bg-white'
                  }`}
                  aria-label={`Player 2 plays as ${getAvatarById(id).name}`}
                  aria-pressed={friendAvatar === id}
                >
                  <AvatarArtwork avatarId={id} customSprites={customSprites} className="w-full h-full" />
                </button>
              ))}
            </div>
          </div>
        )}

        {isTwoPlayer && !victoryData && (
          <div className="font-display font-bold text-xl sm:text-2xl text-gray-900 text-center">
            {turn === 'player' ? 'Player 1, your turn!' : 'Player 2, your turn!'}
          </div>
        )}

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
