import React, { useState } from 'react';
import { BookOpen, Calculator, MessageCircle, Palette, Sparkles, Star } from 'lucide-react';
import {
  MAX_GAME_LEVEL,
  MINI_GAMES,
  NPCS,
  PRIZE_REQUIRED_MASTERED_GAMES,
  TOT_TIPS,
} from '../data/arcadeData';
import type { CustomSpritesMap, MiniGameDef, MiniGameId } from '../types/arcade';
import { soundManager } from '../utils/sound';
import { NpcArtwork } from './artwork/NpcArtwork';

interface TownMapHubProps {
  customSprites: CustomSpritesMap;
  gamesCompleted: Partial<Record<MiniGameId, number>>;
  levelsCompleted: Partial<Record<MiniGameId, number>>;
  masteredGamesCount: number;
  coloringBookUnlocked: boolean;
  onOpenColoringBook: () => void;
  onSelectGame: (game: MiniGameDef) => void;
}

export const TownMapHub: React.FC<TownMapHubProps> = ({
  customSprites,
  levelsCompleted,
  masteredGamesCount,
  coloringBookUnlocked,
  onOpenColoringBook,
  onSelectGame,
}) => {
  const [tipIndex, setTipIndex] = useState(0);
  const [loreNote, setLoreNote] = useState<string | null>(null);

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
              Pick any colorful spot on the map to play Levels 1–5 and unlock the Coloring Book Prize!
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
                soundManager.playChime();
                onOpenColoringBook();
              }}
              data-testid="coloring-book-btn"
              className={`ink-btn rounded-2xl px-4 py-2 font-display font-bold text-sm flex items-center gap-2 cursor-pointer ${
                coloringBookUnlocked
                  ? 'bg-yellow-300 hover:bg-yellow-400 text-gray-900'
                  : 'bg-purple-100 hover:bg-purple-200 text-gray-900'
              }`}
            >
              <Palette className="w-4 h-4 shrink-0" />
              <span>
                {coloringBookUnlocked
                  ? 'Open Coloring Book Prize!'
                  : `Coloring Prize: ${masteredGamesCount}/${PRIZE_REQUIRED_MASTERED_GAMES} Lvl 5`}
              </span>
            </button>
          </div>
        </div>

        {/* Interactive Illustrated Coloring-Book Town Map */}
        <div className="relative bg-white ink-border ink-shadow rounded-3xl overflow-hidden">
          <div className="relative w-full h-44 sm:h-52 md:h-[465px] bg-white">
            {customSprites.town_map ? (
              <img
                src={customSprites.town_map}
                alt="Custom Robotater Town Map"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            ) : (
              <ColoringBookTownMapSvg />
            )}

            {/* Non-Game Lore Landmarks */}
            <button
              type="button"
              onClick={() => {
                soundManager.playPop();
                setLoreNote("Tot's House: Full of propeller hats and spare spud batteries!");
              }}
              style={{ left: '56%', top: '80%' }}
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
              style={{ left: '90%', top: '48%' }}
              className="hidden md:flex -translate-x-1/2 -translate-y-1/2 absolute z-10 ink-btn bg-blue-200 hover:bg-blue-300 rounded-xl px-2.5 py-1.5 items-center gap-1 cursor-pointer"
              aria-label="Road sign To Robotown"
            >
              <span className="font-display font-bold text-xs text-gray-900 whitespace-nowrap">
                To Robotown →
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
                All 8 Arcade Mini-Games
              </h2>
              <span className="text-xs font-extrabold text-gray-600">
                Rootus. Potatus. Robotum.
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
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

        {/* Lowest Priority Framework: Coming Soon K-2 Learning Boxes */}
        <section className="bg-white ink-border ink-shadow-sm rounded-3xl p-4 sm:p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-purple-600" />
              <h2 className="font-display font-bold text-lg sm:text-xl text-gray-900">
                Coming Soon to Robotater Town!
              </h2>
            </div>
            <span className="text-xs font-extrabold text-gray-600">
              Early K–2 Learning Arcade
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="bg-blue-50 ink-border-sm rounded-2xl p-3.5 flex items-center gap-3.5">
              <div className="w-14 h-14 rounded-2xl bg-white ink-border-sm flex items-center justify-center shrink-0">
                <BookOpen className="w-7 h-7 text-blue-600" />
              </div>
              <div className="min-w-0">
                <div className="font-display font-bold text-base text-gray-900">
                  Spud Spelling · Coming Soon
                </div>
                <p className="text-xs font-bold text-gray-700 mt-0.5">
                  Match simple 3-letter words and colorful town pictures with The Owl!
                </p>
              </div>
            </div>

            <div className="bg-emerald-50 ink-border-sm rounded-2xl p-3.5 flex items-center gap-3.5">
              <div className="w-14 h-14 rounded-2xl bg-white ink-border-sm flex items-center justify-center shrink-0">
                <Calculator className="w-7 h-7 text-emerald-600" />
              </div>
              <div className="min-w-0">
                <div className="font-display font-bold text-base text-gray-900">
                  Count the Taters · Coming Soon
                </div>
                <p className="text-xs font-bold text-gray-700 mt-0.5">
                  Count bouncing Potato Bots from 1 to 20 with Tot at The Fields!
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

const ColoringBookTownMapSvg: React.FC = () => {
  const INK = '#111827';
  return (
    <svg
      viewBox="0 0 1200 675"
      className="w-full h-full block bg-white"
      preserveAspectRatio="xMidYMid slice"
      aria-label="Coloring book illustration of Robotater Town"
    >
      <rect width="1200" height="675" fill="#FFFFFF" />
      <path d="M0 160 Q180 95 360 145 T760 125 T1200 165" fill="none" stroke={INK} strokeWidth="3.5" />
      <path d="M60 75 Q85 45 120 65 Q150 40 185 65 Q215 60 220 85 Q220 105 190 105 L80 105 Q55 100 60 75 Z" fill="#FFFFFF" stroke={INK} strokeWidth="3.5" />
      <path d="M510 55 Q540 25 575 45 Q610 25 635 55 Q665 55 665 80 Q665 98 635 98 L525 98 Q495 95 510 55 Z" fill="#FFFFFF" stroke={INK} strokeWidth="3.5" />
      <path d="M930 70 Q960 40 995 60 Q1030 40 1060 70 Q1085 70 1085 95 Q1085 110 1055 110 L945 110 Q915 105 930 70 Z" fill="#FFFFFF" stroke={INK} strokeWidth="3.5" />

      <path
        d="M860 140 C820 220 885 310 835 410 C790 500 845 590 820 675 L1200 675 L1200 140 Z"
        fill="#F8FAFC"
        stroke={INK}
        strokeWidth="4"
      />
      <path d="M905 240 Q935 225 965 240 T1025 240 T1085 240" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />
      <path d="M880 350 Q915 335 950 350 T1020 350 T1090 350" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />
      <path d="M910 520 Q945 505 980 520 T1050 520 T1120 520" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />

      <path d="M160 470 Q330 400 480 360 T760 320 L1180 320" fill="none" stroke={INK} strokeWidth="42" strokeLinecap="round" />
      <path d="M160 470 Q330 400 480 360 T760 320 L1180 320" fill="none" stroke="#FFFFFF" strokeWidth="34" strokeLinecap="round" />
      <path d="M160 470 Q330 400 480 360 T760 320 L1180 320" fill="none" stroke={INK} strokeWidth="2.5" strokeDasharray="16 14" strokeLinecap="round" />

      <path d="M470 140 Q480 350 410 560" fill="none" stroke={INK} strokeWidth="32" strokeLinecap="round" />
      <path d="M470 140 Q480 350 410 560" fill="none" stroke="#FFFFFF" strokeWidth="25" strokeLinecap="round" />

      <g transform="translate(150, 130)">
        <path d="M75 130 L75 215 M105 130 L105 215" stroke={INK} strokeWidth="4" />
        <path d="M60 215 L120 215" stroke={INK} strokeWidth="4" strokeLinecap="round" />
        <circle cx="90" cy="80" r="55" fill="#FFFFFF" stroke={INK} strokeWidth="4" />
        <circle cx="48" cy="95" r="38" fill="#FFFFFF" stroke={INK} strokeWidth="4" />
        <circle cx="132" cy="95" r="38" fill="#FFFFFF" stroke={INK} strokeWidth="4" />
        <circle cx="90" cy="48" r="40" fill="#FFFFFF" stroke={INK} strokeWidth="4" />
      </g>

      <g transform="translate(80, 460)">
        <rect x="0" y="25" width="210" height="125" rx="16" fill="#FFFFFF" stroke={INK} strokeWidth="3.5" />
        <path d="M20 55 Q65 45 110 55 T190 55" fill="none" stroke={INK} strokeWidth="3" />
        <path d="M20 85 Q65 75 110 85 T190 85" fill="none" stroke={INK} strokeWidth="3" />
        <path d="M20 115 Q65 105 110 115 T190 115" fill="none" stroke={INK} strokeWidth="3" />
        <text x="105" y="170" textAnchor="middle" fontFamily="Fredoka, sans-serif" fontWeight="700" fontSize="18" fill={INK}>
          THE FIELDS
        </text>
      </g>

      <g transform="translate(450, 120)">
        <polygon points="0,45 65,5 130,45" fill="#FFFFFF" stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
        <rect x="10" y="45" width="110" height="70" fill="#FFFFFF" stroke={INK} strokeWidth="3.5" />
        <circle cx="65" cy="30" r="10" fill="#FFFFFF" stroke={INK} strokeWidth="3" />
        <rect x="48" y="78" width="34" height="37" rx="15" fill="#FFFFFF" stroke={INK} strokeWidth="3" />
      </g>

      <g transform="translate(670, 175)">
        <rect x="0" y="30" width="130" height="75" rx="10" fill="#FFFFFF" stroke={INK} strokeWidth="3.5" />
        <path d="M-8 30 L138 30 L125 8 L5 8 Z" fill="#FFFFFF" stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
        <rect x="18" y="48" width="46" height="30" rx="5" fill="#FFFFFF" stroke={INK} strokeWidth="3" />
        <rect x="78" y="48" width="34" height="57" rx="5" fill="#FFFFFF" stroke={INK} strokeWidth="3" />
      </g>

      <g transform="translate(620, 470)">
        <polygon points="0,40 50,2 100,40" fill="#FFFFFF" stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
        <rect x="12" y="40" width="76" height="60" fill="#FFFFFF" stroke={INK} strokeWidth="3.5" />
        <rect x="38" y="65" width="24" height="35" rx="10" fill="#FFFFFF" stroke={INK} strokeWidth="3" />
        <circle cx="50" cy="24" r="7" fill="#FFFFFF" stroke={INK} strokeWidth="2.5" />
      </g>

      <g transform="translate(1030, 295)">
        <line x1="28" y1="15" x2="28" y2="75" stroke={INK} strokeWidth="4.5" strokeLinecap="round" />
        <polygon points="0,0 56,0 70,13 56,26 0,26" fill="#FFFFFF" stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
      </g>

      <g transform="translate(960, 420)">
        <path d="M0 30 L56 30 L46 46 L10 46 Z" fill="#FFFFFF" stroke={INK} strokeWidth="3" />
        <polygon points="28,2 28,28 50,28" fill="#FFFFFF" stroke={INK} strokeWidth="3" />
      </g>
      <g transform="translate(340, 520)">
        <polygon points="20,0 40,35 0,35" fill="#FFFFFF" stroke={INK} strokeWidth="3" />
        <line x1="20" y1="35" x2="20" y2="50" stroke={INK} strokeWidth="4" />
      </g>
    </svg>
  );
};
