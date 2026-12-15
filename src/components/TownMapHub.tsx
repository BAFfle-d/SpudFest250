import React, { useState } from 'react';
import { BookOpen, Calculator, MessageCircle, Palette, Sparkles, Star } from 'lucide-react';
import {
  MAX_GAME_LEVEL,
  MINI_GAMES,
  NPCS,
  TOT_TIPS,
} from '../data/arcadeData';
import type { CustomSpritesMap, MiniGameDef, MiniGameId } from '../types/arcade';
import { soundManager } from '../utils/sound';
import { NpcArtwork } from './artwork/NpcArtwork';
import { asset } from '../utils/asset';

interface TownMapHubProps {
  customSprites: CustomSpritesMap;
  gamesCompleted: Partial<Record<MiniGameId, number>>;
  levelsCompleted: Partial<Record<MiniGameId, number>>;
  coloringPagesEarned: number;
  levelsToNextPage: number;
  onOpenColoringBook: () => void;
  onSelectGame: (game: MiniGameDef) => void;
}

export const TownMapHub: React.FC<TownMapHubProps> = ({
  customSprites,
  levelsCompleted,
  coloringPagesEarned,
  levelsToNextPage,
  onOpenColoringBook,
  onSelectGame,
}) => {
  const [tipIndex, setTipIndex] = useState(0);
  const [loreNote, setLoreNote] = useState<string | null>(null);
  const [fullColorMap, setFullColorMap] = useState(false);

  const cycleTip = () => {
    soundManager.playPop();
    setTipIndex((prev) => (prev + 1) % TOT_TIPS.length);
  };

  return (
    <div className="min-h-[calc(100vh-68px)] coloring-paper-bg py-5 px-3 sm:px-6">
      <div className="max-w-6xl mx-auto space-y-5">
        {/* Map Header Bar + Coloring Book Prize Progress */}
        <div className="bg-white ink-border ink-shadow-sm rounded-2xl px-4 py-3 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h1 className="font-display font-bold text-2xl sm:text-3xl text-gray-900">
              Welcome to Robotater Town!
            </h1>
            <p className="text-xs sm:text-sm font-bold text-gray-600">
              Pick any colorful spot on the map to play Levels 1 to 5. Every 5 new levels you beat adds a Coloring Book page!
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {loreNote && (
              <div className="bg-yellow-100 ink-border-sm rounded-xl px-3 py-1.5 text-xs font-bold text-gray-900 flex items-center gap-2">
                <span>{loreNote}</span>
                <button
                  type="button"
                  onClick={() => setLoreNote(null)}
                  className="underline font-extrabold cursor-pointer"
                >
                  Hide
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                soundManager.playClick();
                setFullColorMap((v) => !v);
              }}
              className="ink-btn bg-white hover:bg-yellow-100 rounded-2xl px-3.5 py-2 font-display font-bold text-xs sm:text-sm text-gray-900 cursor-pointer"
            >
              {fullColorMap ? 'Coloring Map' : 'Full Color Map'}
            </button>

            <button
              type="button"
              onClick={() => {
                soundManager.playChime();
                onOpenColoringBook();
              }}
              data-testid="coloring-book-btn"
              className={`ink-btn rounded-2xl px-4 py-2 font-display font-bold text-sm flex items-center gap-2 cursor-pointer ${
                coloringPagesEarned > 0
                  ? 'bg-yellow-300 hover:bg-yellow-400 text-gray-900'
                  : 'bg-purple-100 hover:bg-purple-200 text-gray-900'
              }`}
            >
              <Palette className="w-4 h-4 shrink-0" />
              <span>
                {coloringPagesEarned > 0
                  ? `Coloring Book: ${coloringPagesEarned} page${coloringPagesEarned === 1 ? '' : 's'}${
                      levelsToNextPage > 0 ? ` (next in ${levelsToNextPage} level${levelsToNextPage === 1 ? '' : 's'})` : ''
                    }`
                  : `Coloring Book: beat ${levelsToNextPage} level${levelsToNextPage === 1 ? '' : 's'} for page 1`}
              </span>
            </button>
          </div>
        </div>

        {/* Interactive Official Robotater Town Map (Coloring-Book Background + Vibrant Active Pins) */}
        <div className="relative bg-white ink-border ink-shadow rounded-3xl overflow-hidden">
          <div className="relative w-full h-48 sm:h-56 md:h-[520px] bg-white">
            <img
              src={customSprites.town_map ?? asset('/assets/book/town-map.webp')}
              alt="Official Robotater Town Map"
              referrerPolicy="no-referrer"
              className={`w-full h-full object-cover transition-[filter] duration-200 ${
                customSprites.town_map || fullColorMap
                  ? ''
                  : 'grayscale contrast-[1.35] brightness-105 opacity-75'
              }`}
            />

            {/* Non-Game Lore Landmarks aligned to official map */}
            <button
              type="button"
              onClick={() => {
                soundManager.playPop();
                setLoreNote("Tot's House: Full of propeller hats and spare spud batteries!");
              }}
              style={{ left: '21%', top: '31%' }}
              className="hidden md:flex -translate-x-1/2 -translate-y-1/2 absolute z-10 ink-btn bg-yellow-200 hover:bg-yellow-300 rounded-2xl px-3 py-1.5 items-center gap-1.5 cursor-pointer"
              aria-label="Visit Tot's House"
            >
              <span className="font-display font-bold text-xs text-gray-900 whitespace-nowrap">
                Tot&apos;s House
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundManager.playPop();
                setLoreNote('Down this road is Robotown, home of regular non-potato robots!');
              }}
              style={{ left: '50%', top: '91%' }}
              className="hidden md:flex -translate-x-1/2 -translate-y-1/2 absolute z-10 ink-btn bg-blue-200 hover:bg-blue-300 rounded-xl px-2.5 py-1.5 items-center gap-1 cursor-pointer"
              aria-label="Road sign To Robotown"
            >
              <span className="font-display font-bold text-xs text-gray-900 whitespace-nowrap">
                To Robotown ↓
              </span>
            </button>

            {/* 8 Full-Color Mini-Game Pins */}
            <div className="hidden md:block">
              {MINI_GAMES.map((game) => {
                const bestLvl = levelsCompleted[game.id] ?? 0;
                const host = NPCS[game.hostId];
                return (
                  <button
                    key={game.id}
                    type="button"
                    data-game-pin={game.id}
                    onClick={() => {
                      soundManager.playPop();
                      onSelectGame(game);
                    }}
                    style={{
                      left: `${game.mapPosition.xPercent}%`,
                      top: `${game.mapPosition.yPercent}%`,
                    }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 z-20 group cursor-pointer focus:outline-none"
                    aria-label={`Play ${game.title} at ${game.landmarkName}`}
                  >
                    <div className="ink-btn bg-white group-hover:bg-yellow-50 rounded-2xl p-2 flex items-center gap-2 transition-transform group-hover:scale-105">
                      <div
                        className="w-11 h-11 rounded-xl ink-border-sm p-1 flex items-center justify-center shrink-0"
                        style={{ backgroundColor: game.color }}
                      >
                        <NpcArtwork
                          npcId={host.id}
                          customSprites={customSprites}
                          className="w-full h-full"
                        />
                      </div>
                      <div className="text-left pr-1">
                        <div className="text-[11px] font-extrabold text-gray-600 whitespace-nowrap leading-none flex items-center gap-1">
                          <span>{game.landmarkName}</span>
                          {game.supportsTwoPlayer && (
                            <span className="text-purple-700 font-black">· 2P</span>
                          )}
                        </div>
                        <div className="font-display font-bold text-sm text-gray-900 whitespace-nowrap leading-tight mt-0.5">
                          {game.number}. {game.title}
                        </div>
                        <div className="flex items-center gap-0.5 text-[10px] font-extrabold text-amber-700 mt-0.5">
                          <Star
                            className={`w-3 h-3 ${
                              bestLvl >= MAX_GAME_LEVEL
                                ? 'fill-yellow-400 text-gray-900'
                                : 'text-gray-400'
                            }`}
                          />
                          <span>
                            Lvl {bestLvl}/{MAX_GAME_LEVEL}
                          </span>
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Mobile Quick-Pick Grid */}
          <div className="md:hidden p-4 bg-gray-50 border-t-4 border-gray-900 grid grid-cols-1 sm:grid-cols-2 gap-3">
            {MINI_GAMES.map((game) => {
              const bestLvl = levelsCompleted[game.id] ?? 0;
              const host = NPCS[game.hostId];
              return (
                <button
                  key={game.id}
                  type="button"
                  onClick={() => {
                    soundManager.playPop();
                    onSelectGame(game);
                  }}
                  className="ink-btn bg-white rounded-2xl p-3 flex items-center gap-3 text-left cursor-pointer"
                >
                  <div
                    className="w-14 h-14 rounded-xl ink-border-sm p-1 shrink-0"
                    style={{ backgroundColor: game.color }}
                  >
                    <NpcArtwork
                      npcId={host.id}
                      customSprites={customSprites}
                      className="w-full h-full"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-extrabold text-gray-600 truncate">
                      {game.landmarkName} · Lvl {bestLvl}/{MAX_GAME_LEVEL}
                    </div>
                    <div className="font-display font-bold text-base text-gray-900 truncate">
                      {game.number}. {game.title}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Bottom Row: Tot's Tip + Quick Game Bar */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          <div className="lg:col-span-5 bg-yellow-100 ink-border ink-shadow-sm rounded-3xl p-4 flex items-center gap-4">
            <div className="w-20 h-20 rounded-2xl bg-white ink-border-sm p-1.5 shrink-0">
              <NpcArtwork npcId="tot" customSprites={customSprites} className="w-full h-full" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span className="font-display font-bold text-lg text-gray-900">
                  Tot&apos;s Town Tip
                </span>
                <button
                  type="button"
                  onClick={cycleTip}
                  className="ink-btn bg-white hover:bg-yellow-200 rounded-xl px-2.5 py-1 text-xs font-extrabold text-gray-900 cursor-pointer flex items-center gap-1 shrink-0"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  Next Tip
                </button>
              </div>
              <p className="text-sm font-bold text-gray-800 mt-1 leading-snug">
                &ldquo;{TOT_TIPS[tipIndex]}&rdquo;
              </p>
            </div>
          </div>

          <div className="lg:col-span-7 bg-white ink-border ink-shadow-sm rounded-3xl p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-2">
              <h2 className="font-display font-bold text-lg text-gray-900">
                All {MINI_GAMES.length} Arcade Mini-Games
              </h2>
              <span className="text-xs font-extrabold text-gray-600">
                Rootus. Potatus. Robotum.
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {MINI_GAMES.map((game) => (
                <button
                  key={game.id}
                  type="button"
                  onClick={() => {
                    soundManager.playClick();
                    onSelectGame(game);
                  }}
                  className="ink-btn bg-gray-50 hover:bg-yellow-100 rounded-xl px-2.5 py-2 text-left cursor-pointer flex items-center gap-2"
                >
                  <span
                    className="w-6 h-6 rounded-lg ink-border-sm flex items-center justify-center font-display font-bold text-xs text-white shrink-0"
                    style={{ backgroundColor: game.color }}
                  >
                    {game.number}
                  </span>
                  <span className="font-display font-bold text-xs text-gray-900 truncate">
                    {game.title}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Early K-2 Learning Arcade: Spud Spelling & Count the Taters */}
        <section className="bg-white ink-border ink-shadow-sm rounded-3xl p-4 sm:p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-purple-600" />
              <h2 className="font-display font-bold text-lg sm:text-xl text-gray-900">
                Early K–2 Learning Arcade
              </h2>
            </div>
            <span className="text-xs font-extrabold text-gray-600">
              Tap to Play!
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {(['spud_spelling', 'count_taters'] as const).map((learningId) => {
              const learningGame = MINI_GAMES.find((g) => g.id === learningId)!;
              const bestLvl = levelsCompleted[learningId] ?? 0;
              const isSpelling = learningId === 'spud_spelling';
              return (
                <button
                  key={learningId}
                  type="button"
                  onClick={() => {
                    soundManager.playPop();
                    onSelectGame(learningGame);
                  }}
                  className={`ink-btn rounded-2xl p-3.5 flex items-center gap-3.5 text-left cursor-pointer ${
                    isSpelling
                      ? 'bg-indigo-50 hover:bg-indigo-100'
                      : 'bg-pink-50 hover:bg-pink-100'
                  }`}
                >
                  <div className="w-14 h-14 rounded-2xl bg-white ink-border-sm flex items-center justify-center shrink-0">
                    {isSpelling ? (
                      <BookOpen className="w-7 h-7 text-indigo-600" />
                    ) : (
                      <Calculator className="w-7 h-7 text-pink-600" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="font-display font-bold text-base text-gray-900 flex items-center justify-between gap-2">
                      <span>
                        {learningGame.number}. {learningGame.title}
                      </span>
                      <span className="text-xs font-extrabold text-amber-700 shrink-0">
                        Lvl {bestLvl}/{MAX_GAME_LEVEL}
                      </span>
                    </div>
                    <p className="text-xs font-bold text-gray-700 mt-0.5">
                      {isSpelling
                        ? 'Spell 1–5 letter words with colorful tiles & The Owl!'
                        : 'Count 0–12 Potato Bots, clocks, dozen crates & number lines!'}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};

