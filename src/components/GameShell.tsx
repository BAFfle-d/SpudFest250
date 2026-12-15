import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, HelpCircle, RotateCcw, Sparkles, X } from 'lucide-react';
import { MAX_GAME_LEVEL, NPCS, getAvatarById } from '../data/arcadeData';
import type { AvatarId, CustomSpritesMap, MiniGameDef, PlayMode } from '../types/arcade';
import { soundManager } from '../utils/sound';
import { AvatarArtwork } from './artwork/AvatarArtwork';
import { NpcArtwork } from './artwork/NpcArtwork';
import { SpudTokenIcon } from './artwork/SpudTokenIcon';

interface GameShellProps {
  game: MiniGameDef;
  level: number;
  playMode?: PlayMode;
  selectedAvatar: AvatarId;
  customSprites: CustomSpritesMap;
  scoreLabel: string;
  victoryData: {
    title: string;
    subtitle: string;
    tokensEarned: number;
    /** False for a loss or a 2-player match: no "Level complete", no Next Level. */
    passed?: boolean;
  } | null;
  onExitToTown: () => void;
  onPlayAgain: () => void;
  onNextLevel?: () => void;
  children: React.ReactNode;
}

export const GameShell: React.FC<GameShellProps> = ({
  game,
  level,
  playMode = '1p',
  selectedAvatar,
  customSprites,
  scoreLabel,
  victoryData,
  onExitToTown,
  onPlayAgain,
  onNextLevel,
  children,
}) => {
  const [showRulesCard, setShowRulesCard] = useState(false);
  const host = NPCS[game.hostId];
  const passed = victoryData?.passed !== false;
  const avatarDef = getAvatarById(selectedAvatar);
  const hasPerkHere =
    game.usesPlayerAvatar &&
    (avatarDef.perk.bestGame === game.id || avatarDef.perk.bestGame === 'all');

  return (
    <div className="min-h-[calc(100vh-68px)] coloring-paper-bg py-4 px-3 sm:px-6 flex flex-col">
      <div className="max-w-5xl w-full mx-auto flex-1 flex flex-col gap-3">
        {/* Compact Game HUD Strip with Host Guidepost trigger */}
        <div className="bg-white ink-border ink-shadow-sm rounded-2xl px-3 sm:px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                soundManager.playClick();
                onExitToTown();
              }}
              className="ink-btn bg-gray-100 hover:bg-yellow-100 rounded-xl px-3 py-1.5 font-display font-bold text-sm text-gray-900 cursor-pointer flex items-center gap-1.5"
              aria-label="Back to Robotater Town"
            >
              <ArrowLeft className="w-4 h-4 stroke-[3]" />
              <span>Town Map</span>
            </button>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-display font-bold text-lg sm:text-xl text-gray-900 leading-none">
                  {game.title}
                </h1>
                <span className="bg-purple-100 ink-border-sm rounded-lg px-2 py-0.5 font-display font-bold text-xs text-gray-900">
                  Lvl {level}/{MAX_GAME_LEVEL}
                </span>
                {playMode === '2p' && (
                  <span className="bg-blue-200 ink-border-sm rounded-lg px-2 py-0.5 font-display font-bold text-xs text-gray-900">
                    2P
                  </span>
                )}
              </div>
              <div className="text-xs font-bold text-gray-600">
                Guidepost: {host.name}
                {hasPerkHere && (
                  <span className="ml-2 text-purple-700 font-extrabold">
                    · {avatarDef.perk.badge} Active!
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Quick Host Guidepost Rules Button */}
            <button
              type="button"
              onClick={() => {
                soundManager.playPop();
                setShowRulesCard((v) => !v);
              }}
              className="ink-btn rounded-xl px-2.5 py-1 flex items-center gap-1.5 cursor-pointer"
              style={{ backgroundColor: host.bgColor }}
              aria-label={`Read rules from ${host.name}`}
              title={`Rules from ${host.name}`}
            >
              <NpcArtwork npcId={host.id} customSprites={customSprites} className="w-6 h-6 shrink-0" />
              <HelpCircle className="w-4 h-4 text-gray-900 shrink-0" />
              <span className="hidden md:inline font-display font-bold text-xs text-gray-900">
                Rules
              </span>
            </button>

            {game.usesPlayerAvatar && (
              <div
                className={`hidden sm:flex items-center gap-1.5 ink-border-sm rounded-xl px-2.5 py-1 ${
                  hasPerkHere ? 'bg-purple-100' : 'bg-blue-50'
                }`}
                title={avatarDef.perk.description}
              >
                <AvatarArtwork
                  avatarId={selectedAvatar}
                  customSprites={customSprites}
                  className="w-6 h-6"
                />
                <span className="font-display font-bold text-xs text-gray-900">
                  {avatarDef.shortName}
                </span>
                {hasPerkHere && <Sparkles className="w-3.5 h-3.5 text-purple-700" />}
              </div>
            )}

            <div
              className="bg-yellow-200 ink-border-sm rounded-xl px-3.5 py-1.5 font-display font-bold text-sm sm:text-base text-gray-900 tabular-nums"
              data-testid="game-score-label"
            >
              {scoreLabel}
            </div>
          </div>
        </div>

        {/* Collapsible In-Game Host Guidepost Rules Strip */}
        {showRulesCard && (
          <div
            className="bg-white ink-border ink-shadow-sm rounded-2xl p-3.5 flex flex-col sm:flex-row items-start sm:items-center gap-3 animate-[popIn_0.14s_ease-out]"
            style={{ backgroundColor: host.bgColor }}
          >
            <div className="w-14 h-14 rounded-xl bg-white ink-border-sm p-1 shrink-0">
              <NpcArtwork npcId={host.id} customSprites={customSprites} className="w-full h-full" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-display font-bold text-sm text-gray-900">
                {host.name}&apos;s Guidepost Rules:
              </div>
              <ul className="mt-1 space-y-0.5 text-xs sm:text-sm font-bold text-gray-800">
                {game.howToPlaySteps.map((step, i) => (
                  <li key={i}>
                    {i + 1}. {step}
                  </li>
                ))}
              </ul>
            </div>
            <button
              type="button"
              onClick={() => {
                soundManager.playClick();
                setShowRulesCard(false);
              }}
              className="ink-btn bg-white rounded-xl p-1.5 cursor-pointer self-end sm:self-start"
              aria-label="Hide rules"
            >
              <X className="w-4 h-4 text-gray-900" />
            </button>
          </div>
        )}

        {/* Main Game Stage */}
        <div className="relative bg-white ink-border ink-shadow rounded-3xl overflow-hidden flex flex-col">
          {children}

          {/* Celebration / Victory Overlay with Host Congratulation Speech */}
          {victoryData && (
            <div
              className="absolute inset-0 z-30 flex items-center justify-center p-4 bg-black/45 overflow-y-auto"
              role="dialog"
              aria-modal="true"
              aria-label="Game Complete"
            >
              <div className="w-full max-w-md bg-white ink-border ink-shadow rounded-3xl p-5 sm:p-6 text-center space-y-4">
                <div className="flex items-center justify-center gap-3">
                  <div
                    className="w-28 h-28 sm:w-32 sm:h-32 rounded-2xl ink-border-sm p-1.5 walk-in-left"
                    style={{ backgroundColor: host.bgColor }}
                  >
                    <NpcArtwork
                      npcId={host.id}
                      customSprites={customSprites}
                      className="w-full h-full"
                    />
                  </div>
                  {game.usesPlayerAvatar && (
                    <div className={`w-28 h-28 sm:w-32 sm:h-32 rounded-2xl bg-yellow-100 ink-border-sm p-1.5 walk-in-right ${passed ? '' : 'opacity-90'}`}>
                      <AvatarArtwork
                        avatarId={selectedAvatar}
                        customSprites={customSprites}
                        className={`w-full h-full ${passed ? 'happy-hop' : ''}`}
                      />
                    </div>
                  )}
                </div>

                <div>
                  <div className="text-xs font-extrabold text-purple-700">
                    {passed ? `Level ${level} Complete!` : playMode === '2p' ? 'Good Game!' : 'Good Try!'}
                  </div>
                  <h2 className="font-display font-bold text-3xl text-gray-900">
                    {victoryData.title}
                  </h2>
                  <p className="text-sm font-bold text-gray-700 mt-0.5">
                    {victoryData.subtitle}
                  </p>
                </div>

                {/* Host Character Congratulatory Speech Bubble */}
                <div
                  className="rounded-2xl ink-border-sm p-3 text-left"
                  style={{ backgroundColor: host.bgColor }}
                  data-testid="host-victory-speech"
                >
                  <div className="font-display font-bold text-xs text-gray-900">
                    {host.name} cheers:
                  </div>
                  <p className="text-sm font-bold text-gray-900 leading-snug mt-0.5">
                    &ldquo;{passed ? game.victorySpeech : 'What a game! Play again and you might win next time!'}&rdquo;
                  </p>
                </div>

                {victoryData.tokensEarned > 0 && (
                  <div className="inline-flex items-center gap-2 bg-yellow-200 ink-border-sm rounded-2xl px-5 py-2.5">
                    <SpudTokenIcon className="w-7 h-7" />
                    <span className="font-display font-bold text-2xl text-gray-900 tabular-nums">
                      +{victoryData.tokensEarned} Spud Tokens!
                    </span>
                  </div>
                )}

                <div className="flex flex-col sm:flex-row items-center gap-2.5 pt-1">
                  {passed && level < MAX_GAME_LEVEL && onNextLevel && (
                    <button
                      type="button"
                      onClick={() => {
                        soundManager.playChime();
                        onNextLevel();
                      }}
                      className="w-full sm:flex-1 ink-btn bg-purple-400 hover:bg-purple-500 rounded-2xl py-3 px-4 font-display font-bold text-base text-white cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      <span>Level {level + 1}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      soundManager.playClick();
                      onPlayAgain();
                    }}
                    className="w-full sm:flex-1 ink-btn bg-blue-300 hover:bg-blue-400 rounded-2xl py-3 px-4 font-display font-bold text-base text-gray-900 cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <RotateCcw className="w-4 h-4" />
                    Replay
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundManager.playChime();
                      onExitToTown();
                    }}
                    className="w-full sm:flex-1 ink-btn bg-emerald-400 hover:bg-emerald-500 rounded-2xl py-3 px-4 font-display font-bold text-base text-gray-900 cursor-pointer"
                  >
                    Town
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

