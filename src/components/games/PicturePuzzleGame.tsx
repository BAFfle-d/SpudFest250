import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Lightbulb } from 'lucide-react';
import {
  getPuzzleSceneForLevel,
  pickPuzzlePieces,
  type PuzzlePieceDef,
  type PuzzleSceneDef,
} from '../../data/puzzleScenes';
import { calculateLevelTokenReward, getAvatarGameModifiers, pickRandomizedIds } from '../../game/arcadeLogic';
import type { AvatarId, CustomSpritesMap, MiniGameDef } from '../../types/arcade';
import { soundManager } from '../../utils/sound';
import { speakText } from '../../utils/speech';
import { GameShell } from '../GameShell';
import { AvatarArtwork } from '../artwork/AvatarArtwork';

interface PicturePuzzleGameProps {
  game: MiniGameDef;
  level: number;
  selectedAvatar: AvatarId;
  customSprites: CustomSpritesMap;
  onComplete: (tokensEarned: number) => void;
  onExit: () => void;
  onNextLevel: () => void;
}

/** CSS that shows just one piece's box of the scene picture, at any size. */
function pieceCrop(scene: PuzzleSceneDef, piece: PuzzlePieceDef): React.CSSProperties {
  const posX = scene.width === piece.w ? 0 : (piece.x / (scene.width - piece.w)) * 100;
  const posY = scene.height === piece.h ? 0 : (piece.y / (scene.height - piece.h)) * 100;
  return {
    backgroundImage: `url("${scene.image}")`,
    backgroundSize: `${(scene.width / piece.w) * 100}% ${(scene.height / piece.h) * 100}%`,
    backgroundPosition: `${posX}% ${posY}%`,
    backgroundRepeat: 'no-repeat',
  };
}

function holeBox(scene: PuzzleSceneDef, piece: PuzzlePieceDef): React.CSSProperties {
  return {
    left: `${(piece.x / scene.width) * 100}%`,
    top: `${(piece.y / scene.height) * 100}%`,
    width: `${(piece.w / scene.width) * 100}%`,
    height: `${(piece.h / scene.height) * 100}%`,
  };
}

/** Fit a tray piece inside 9.5rem x 5.5rem without stretching it. */
function traySize(piece: PuzzlePieceDef): React.CSSProperties {
  const maxW = 9.5;
  const maxH = 5.5;
  const ratio = piece.w / piece.h;
  const w = ratio > maxW / maxH ? maxW : maxH * ratio;
  return { width: `${w}rem`, height: `${w / ratio}rem` };
}

type Selection = { kind: 'piece' | 'hole'; id: string } | null;

export const PicturePuzzleGame: React.FC<PicturePuzzleGameProps> = ({
  game,
  level,
  selectedAvatar,
  customSprites,
  onComplete,
  onExit,
  onNextLevel,
}) => {
  const scene = getPuzzleSceneForLevel(level);
  const [pieces, setPieces] = useState<PuzzlePieceDef[]>(() => pickPuzzlePieces(level));
  const [trayOrder, setTrayOrder] = useState<string[]>(() => pickRandomizedIds(pieces.map((p) => p.id), pieces.length));
  const [placed, setPlaced] = useState<string[]>([]);
  const [selection, setSelection] = useState<Selection>(null);
  const [hintId, setHintId] = useState<string | null>(null);
  const [wrongHoleId, setWrongHoleId] = useState<string | null>(null);
  const [justPlacedId, setJustPlacedId] = useState<string | null>(null);
  const [message, setMessage] = useState('Tap a piece, then tap the white spot where it goes!');
  const [victoryData, setVictoryData] = useState<{
    title: string;
    subtitle: string;
    tokensEarned: number;
  } | null>(null);

  const mods = getAvatarGameModifiers(selectedAvatar, 'i_spy');
  const helperEyes = mods.hitRadiusBonus > 0;

  const resetGame = useCallback(() => {
    const next = pickPuzzlePieces(level);
    setPieces(next);
    setTrayOrder(pickRandomizedIds(next.map((p) => p.id), next.length));
    setPlaced([]);
    setSelection(null);
    setHintId(null);
    setWrongHoleId(null);
    setJustPlacedId(null);
    setMessage('Tap a piece, then tap the white spot where it goes!');
    setVictoryData(null);
  }, [level]);

  useEffect(() => {
    resetGame();
  }, [level, resetGame]);

  useEffect(() => {
    if (!wrongHoleId) return;
    const t = window.setTimeout(() => setWrongHoleId(null), 450);
    return () => window.clearTimeout(t);
  }, [wrongHoleId]);

  useEffect(() => {
    if (!justPlacedId) return;
    const t = window.setTimeout(() => setJustPlacedId(null), 900);
    return () => window.clearTimeout(t);
  }, [justPlacedId]);

  const pieceById = useMemo(() => new Map(pieces.map((p) => [p.id, p])), [pieces]);
  const trayPieces = trayOrder
    .filter((id) => !placed.includes(id))
    .map((id) => pieceById.get(id))
    .filter((p): p is PuzzlePieceDef => Boolean(p));

  const placePiece = (piece: PuzzlePieceDef) => {
    const nextPlaced = [...placed, piece.id];
    setPlaced(nextPlaced);
    setSelection(null);
    setHintId(null);
    setJustPlacedId(piece.id);
    soundManager.playChime();
    speakText(piece.label);

    if (nextPlaced.length >= pieces.length) {
      const earned = calculateLevelTokenReward(0, level, selectedAvatar, 'i_spy');
      soundManager.playFanfare();
      setMessage(`You finished ${scene.title}!`);
      setVictoryData({
        title: 'Picture Complete!',
        subtitle: `You put all ${pieces.length} pieces back in ${scene.title}!`,
        tokensEarned: earned,
      });
      onComplete(earned);
    } else {
      setMessage(`Yes! The ${piece.label} goes there. ${pieces.length - nextPlaced.length} more!`);
    }
  };

  const missTry = (holeId: string, pieceId: string) => {
    soundManager.playClick();
    setWrongHoleId(holeId);
    setMessage('Not that spot. Look at the picture around each white space and try again!');
    if (helperEyes) setHintId(pieceId);
  };

  const handlePieceTap = (piece: PuzzlePieceDef) => {
    if (victoryData) return;
    if (selection?.kind === 'hole') {
      if (selection.id === piece.id) {
        placePiece(piece);
      } else {
        missTry(selection.id, piece.id);
        setSelection({ kind: 'piece', id: piece.id });
      }
      return;
    }
    soundManager.playPop();
    speakText(piece.label);
    setSelection({ kind: 'piece', id: piece.id });
    setMessage(`Where does the ${piece.label} go? Tap its white spot!`);
  };

  const handleHoleTap = (holeId: string) => {
    if (victoryData || placed.includes(holeId)) return;
    if (selection?.kind === 'piece') {
      const piece = pieceById.get(selection.id);
      if (!piece) return;
      if (piece.id === holeId) {
        placePiece(piece);
      } else {
        missTry(holeId, piece.id);
      }
      return;
    }
    soundManager.playPop();
    setSelection({ kind: 'hole', id: holeId });
    setMessage('Now tap the piece that fills this spot!');
  };

  const handleHint = () => {
    if (victoryData || trayPieces.length === 0) return;
    soundManager.playPop();
    const targetId =
      selection?.kind === 'piece' && !placed.includes(selection.id) ? selection.id : trayPieces[0].id;
    const piece = pieceById.get(targetId);
    setSelection({ kind: 'piece', id: targetId });
    setHintId(targetId);
    if (piece) {
      setMessage(`Hoo-hoo! The ${piece.label} goes in the glowing spot.`);
      speakText(piece.label);
    }
  };

  const selectedPieceId = selection?.kind === 'piece' ? selection.id : null;
  const selectedHoleId = selection?.kind === 'hole' ? selection.id : null;

  return (
    <GameShell
      game={game}
      level={level}
      selectedAvatar={selectedAvatar}
      customSprites={customSprites}
      scoreLabel={`Pieces: ${placed.length} / ${pieces.length}`}
      victoryData={victoryData}
      onExitToTown={onExit}
      onPlayAgain={resetGame}
      onNextLevel={onNextLevel}
    >
      <div className="p-3 sm:p-4 flex-1 flex flex-col gap-3 bg-white">
        {/* The book picture with white holes, letterboxed to fit the screen */}
        <div className="w-full flex justify-center bg-sky-50 ink-border-sm rounded-2xl p-1.5 sm:p-2">
          <div
            className="relative rounded-xl overflow-hidden"
            style={{
              aspectRatio: `${scene.width} / ${scene.height}`,
              width: `min(100%, calc(58vh * ${scene.width} / ${scene.height}))`,
            }}
            data-testid="puzzle-scene"
          >
            <img
              src={scene.image}
              alt={`${scene.title} picture`}
              className="absolute inset-0 w-full h-full select-none pointer-events-none"
              draggable={false}
            />
            {pieces.map((piece) => {
              const isPlaced = placed.includes(piece.id);
              const isHint = hintId === piece.id && !isPlaced;
              const isWrong = wrongHoleId === piece.id;
              const isPicked = selectedHoleId === piece.id;
              const waiting = selectedPieceId !== null && !isPlaced;
              return (
                <button
                  key={piece.id}
                  type="button"
                  onClick={() => handleHoleTap(piece.id)}
                  disabled={isPlaced}
                  aria-label={isPlaced ? `${piece.label}, done` : 'Empty spot'}
                  data-hole={piece.id}
                  className={`absolute rounded-md transition-transform ${
                    isPlaced
                      ? 'cursor-default'
                      : 'bg-white cursor-pointer border-[3px] border-dashed border-gray-900'
                  } ${isWrong ? 'puzzle-wiggle' : ''} ${isPicked ? 'ring-4 ring-purple-500' : ''} ${
                    waiting && !isHint ? 'hover:bg-yellow-100' : ''
                  } ${isHint ? 'ring-[6px] ring-yellow-400 bg-yellow-100 animate-pulse' : ''} ${
                    justPlacedId === piece.id ? 'puzzle-snap' : ''
                  }`}
                  style={{ ...holeBox(scene, piece), ...(isPlaced ? pieceCrop(scene, piece) : {}) }}
                >
                  {!isPlaced && (
                    <span className="absolute inset-0 flex items-center justify-center font-display font-bold text-gray-300 text-2xl sm:text-4xl pointer-events-none">
                      ?
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Piece tray */}
        <div className="bg-yellow-50 ink-border-sm rounded-2xl p-3 flex flex-col sm:flex-row items-center gap-3">
          <div className="flex items-center gap-2.5 shrink-0 self-start sm:self-center">
            <div className="w-14 h-14 rounded-2xl bg-white ink-border-sm p-1">
              <AvatarArtwork avatarId={selectedAvatar} customSprites={customSprites} className="w-full h-full" />
            </div>
            <p className="text-sm font-bold text-gray-800 max-w-[15rem] leading-snug" aria-live="polite">
              {message}
            </p>
          </div>

          <div className="flex flex-wrap items-end justify-center gap-3 flex-1 min-h-[6rem]">
            {trayPieces.map((piece) => {
              const isPicked = selectedPieceId === piece.id;
              return (
                <button
                  key={piece.id}
                  type="button"
                  onClick={() => handlePieceTap(piece)}
                  data-piece={piece.id}
                  className={`flex flex-col items-center gap-1 cursor-pointer transition-transform ${
                    isPicked ? '-translate-y-2' : 'hover:-translate-y-1'
                  }`}
                  aria-pressed={isPicked}
                  aria-label={piece.label}
                >
                  <span
                    className={`block rounded-lg ink-border-sm bg-white ${
                      isPicked ? 'ring-4 ring-purple-500 ink-shadow-sm' : ''
                    }`}
                    style={{ ...pieceCrop(scene, piece), ...traySize(piece) }}
                  />
                  <span className="font-display font-bold text-xs text-gray-900">{piece.label}</span>
                </button>
              );
            })}
            {trayPieces.length === 0 && (
              <span className="font-display font-bold text-lg text-emerald-700">All pieces placed!</span>
            )}
          </div>

          <button
            type="button"
            onClick={handleHint}
            className="ink-btn bg-blue-300 hover:bg-blue-400 rounded-xl px-4 py-2 font-display font-bold text-sm text-gray-900 cursor-pointer flex items-center gap-1.5 shrink-0"
          >
            <Lightbulb className="w-4 h-4" />
            Owl Hint
          </button>
        </div>
      </div>
    </GameShell>
  );
};
