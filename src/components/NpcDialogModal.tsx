import React, { useEffect, useState } from 'react';
import { Lock, Play, Star, User, Users, X } from 'lucide-react';
import { LEVEL_NAMES, MAX_GAME_LEVEL, NPCS } from '../data/arcadeData';
import type { CustomSpritesMap, MiniGameDef, PlayMode } from '../types/arcade';
import { soundManager } from '../utils/sound';
import { NpcArtwork } from './artwork/NpcArtwork';
import { SpudTokenIcon } from './artwork/SpudTokenIcon';

interface NpcDialogModalProps {
  game: MiniGameDef | null;
  bestLevelCompleted: number;
  customSprites: CustomSpritesMap;
  onClose: () => void;
  onPlay: (game: MiniGameDef, level: number, playMode: PlayMode) => void;
}

export const NpcDialogModal: React.FC<NpcDialogModalProps> = ({
  game,
  bestLevelCompleted,
  customSprites,
  onClose,
  onPlay,
}) => {
  const maxUnlockedLevel = Math.min(MAX_GAME_LEVEL, Math.max(1, bestLevelCompleted + 1));
  const [selectedLevel, setSelectedLevel] = useState(maxUnlockedLevel);
  const [playMode, setPlayMode] = useState<PlayMode>('1p');

  useEffect(() => {
    setSelectedLevel(Math.min(MAX_GAME_LEVEL, Math.max(1, bestLevelCompleted + 1)));
    setPlayMode('1p');
  }, [game?.id, bestLevelCompleted]);

  if (!game) return null;
  const host = NPCS[game.hostId];

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-black/50"
      role="dialog"
      aria-modal="true"
      aria-label={`${game.title} hosted by ${host.name}`}
    >
      <div className="w-full max-w-lg bg-white ink-border ink-shadow rounded-3xl overflow-hidden animate-[popIn_0.16s_ease-out]">
        {/* Header strip */}
        <div
          className="px-5 py-3.5 border-b-4 border-gray-900 flex items-center justify-between"
          style={{ backgroundColor: host.bgColor }}
        >
          <div>
            <div className="text-xs font-extrabold text-gray-700">
              {game.landmarkName} · Game {game.number} of 8
            </div>
            <h2 className="font-display font-bold text-2xl text-gray-900">
              {game.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              soundManager.playClick();
              onClose();
            }}
            className="ink-btn bg-white rounded-xl p-2 cursor-pointer"
            aria-label="Close game dialog"
          >
            <X className="w-5 h-5 text-gray-900" />
          </button>
        </div>

        {/* Host Dialogue Body */}
        <div className="p-5 space-y-4">
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <div
              className="w-24 h-24 rounded-2xl ink-border-sm p-2 shrink-0 flex items-center justify-center"
              style={{ backgroundColor: host.bgColor }}
            >
              <NpcArtwork npcId={host.id} customSprites={customSprites} className="w-full h-full" />
            </div>

            <div className="flex-1 bg-yellow-50 ink-border-sm rounded-2xl p-3.5 text-left">
              <div className="font-display font-bold text-base text-gray-900">
                {host.name} says:
              </div>
              <p className="text-sm sm:text-base font-bold text-gray-800 mt-1 leading-snug">
                &ldquo;{game.introLine}&rdquo;
              </p>
            </div>
          </div>

          {/* 5-Level Selector */}
          <div className="bg-gray-50 ink-border-sm rounded-2xl p-3 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-display font-bold text-sm text-gray-900">
                Pick Difficulty (5 Levels)
              </span>
              <span className="text-xs font-extrabold text-purple-700">
                {LEVEL_NAMES[selectedLevel - 1]}
              </span>
            </div>
            <div className="grid grid-cols-5 gap-2">
              {[1, 2, 3, 4, 5].map((lvl) => {
                const isUnlocked = lvl <= maxUnlockedLevel;
                const isDone = lvl <= bestLevelCompleted;
                const isActive = selectedLevel === lvl;
                return (
                  <button
                    key={lvl}
                    type="button"
                    disabled={!isUnlocked}
                    onClick={() => {
                      soundManager.playClick();
                      setSelectedLevel(lvl);
                    }}
                    className={`ink-btn rounded-xl py-2 px-1 flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
                      isActive
                        ? 'bg-yellow-300 text-gray-900'
                        : isUnlocked
                        ? 'bg-white hover:bg-yellow-100 text-gray-900'
                        : 'bg-gray-200 text-gray-500 cursor-not-allowed opacity-75'
                    }`}
                    aria-label={`Select Level ${lvl}`}
                  >
                    <span className="font-display font-bold text-sm leading-none">
                      L{lvl}
                    </span>
                    {isDone ? (
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-gray-900" />
                    ) : !isUnlocked ? (
                      <Lock className="w-3 h-3" />
                    ) : (
                      <span className="text-[10px] font-bold">Open</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Optional 1P vs 2P Friend Mode Switch */}
          {game.supportsTwoPlayer && (
            <div className="bg-blue-50 ink-border-sm rounded-2xl p-3 flex items-center justify-between gap-3">
              <span className="font-display font-bold text-sm text-gray-900">
                Players:
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    soundManager.playClick();
                    setPlayMode('1p');
                  }}
                  className={`ink-btn rounded-xl px-3 py-1.5 font-display font-bold text-xs flex items-center gap-1 cursor-pointer ${
                    playMode === '1p' ? 'bg-blue-400 text-white' : 'bg-white text-gray-900'
                  }`}
                >
                  <User className="w-3.5 h-3.5" />
                  1 Player
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundManager.playClick();
                    setPlayMode('2p');
                  }}
                  className={`ink-btn rounded-xl px-3 py-1.5 font-display font-bold text-xs flex items-center gap-1 cursor-pointer ${
                    playMode === '2p' ? 'bg-purple-500 text-white' : 'bg-white text-gray-900'
                  }`}
                >
                  <Users className="w-3.5 h-3.5" />
                  2P Friend Mode
                </button>
              </div>
            </div>
          )}

          <div className="bg-gray-50 ink-border-sm rounded-2xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs sm:text-sm font-bold text-gray-800">
            <div>
              <span className="text-gray-600">Controls: </span>
              <span>{game.controlsHint}</span>
            </div>
            <div className="flex items-center gap-1.5 shrink-0 text-gray-900">
              <SpudTokenIcon className="w-5 h-5" />
              <span>{game.rewardRange}</span>
            </div>
          </div>

          {/* Big Green PLAY Button */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                soundManager.playClick();
                onClose();
              }}
              className="ink-btn bg-white hover:bg-gray-100 rounded-2xl px-5 py-3.5 font-display font-bold text-base text-gray-900 cursor-pointer"
            >
              Back
            </button>
            <button
              type="button"
              data-play-game="true"
              onClick={() => {
                soundManager.playChime();
                onPlay(game, selectedLevel, playMode);
              }}
              className="flex-1 ink-btn bg-emerald-400 hover:bg-emerald-500 rounded-2xl px-6 py-3.5 font-display font-bold text-2xl text-gray-900 cursor-pointer flex items-center justify-center gap-2"
            >
              <Play className="w-6 h-6 fill-gray-900" />
              PLAY LEVEL {selectedLevel}!
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
