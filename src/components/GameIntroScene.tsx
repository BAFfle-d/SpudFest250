import React, { useEffect } from 'react';
import { ArrowLeft, Play, Volume2 } from 'lucide-react';
import { NPCS, getAvatarById } from '../data/arcadeData';
import type { AvatarId, CustomSpritesMap, MiniGameDef, MiniGameId, PlayMode } from '../types/arcade';
import { soundManager } from '../utils/sound';
import { speakText, stopSpeaking } from '../utils/speech';
import { AvatarArtwork } from './artwork/AvatarArtwork';
import { NpcArtwork } from './artwork/NpcArtwork';
import { asset } from '../utils/asset';

/** Book pages that set the scene for games played in the same place as the book. */
const GAME_SCENE_ART: Partial<Record<MiniGameId, { src: string; alt: string }>> = {
  town_cleanup: { src: asset('/assets/book/town-hall.webp'), alt: 'Town Hall in Robotater Town' },
  spud_toss: { src: asset('/assets/book/scene-chippy-town-hall.webp'), alt: 'Chippy outside Town Hall' },
  boat_race: { src: asset('/assets/book/scene-tot-dock.webp'), alt: 'Tot by the dock on The Bay' },
  balloon_flap: { src: asset('/assets/book/scene-tot-dock.webp'), alt: 'Tot by the dock on The Bay' },
};

interface GameIntroSceneProps {
  game: MiniGameDef;
  level: number;
  playMode: PlayMode;
  selectedAvatar: AvatarId;
  customSprites: CustomSpritesMap;
  onStart: () => void;
  onBack: () => void;
}

/**
 * The storybook "page" before every game: the book character who hosts the
 * game walks on, the kid's pal walks on, and the host says hello. The
 * victory screen in GameShell is the matching exit page.
 */
export const GameIntroScene: React.FC<GameIntroSceneProps> = ({
  game,
  level,
  playMode,
  selectedAvatar,
  customSprites,
  onStart,
  onBack,
}) => {
  const host = NPCS[game.hostId];
  const pal = getAvatarById(selectedAvatar);
  const scene = GAME_SCENE_ART[game.id];

  useEffect(() => () => stopSpeaking(), []);

  return (
    <div className="min-h-[calc(100vh-68px)] coloring-paper-bg py-6 px-3 sm:px-6 flex items-center justify-center">
      <div className="w-full max-w-3xl bg-white ink-border ink-shadow rounded-3xl overflow-hidden">
        {scene && (
          <img
            src={scene.src}
            alt={scene.alt}
            className="w-full h-40 sm:h-56 object-cover border-b-4 border-gray-900"
          />
        )}

        <div className="p-4 sm:p-6 flex flex-col gap-5" style={{ backgroundColor: scene ? undefined : host.bgColor }}>
          <div className="text-center">
            <div className="text-xs font-extrabold text-gray-700">
              {game.landmarkName} · Level {level}
              {playMode === '2p' ? ' · 2 Players' : ''}
            </div>
            <h1 className="font-display font-bold text-2xl sm:text-4xl text-gray-900">{game.title}</h1>
          </div>

          <div className="flex items-end justify-between gap-3">
            <div className="flex flex-col items-center walk-in-left shrink-0">
              <div
                className="w-28 h-28 sm:w-40 sm:h-40 rounded-2xl ink-border-sm p-2 bg-white"
                style={{ backgroundColor: host.bgColor }}
              >
                <NpcArtwork npcId={host.id} customSprites={customSprites} className="w-full h-full" />
              </div>
              <span className="font-display font-bold text-sm sm:text-base text-gray-900 mt-1">{host.name}</span>
            </div>

            {/* Speech bubble */}
            <div className="relative flex-1 bg-white ink-border-sm rounded-3xl p-3 sm:p-4 mb-8 animate-[popIn_0.3s_0.5s_ease-out_both]">
              <p className="font-display font-bold text-base sm:text-xl text-gray-900 leading-snug">
                {game.introLine}
              </p>
              <button
                type="button"
                onClick={() => {
                  soundManager.playPop();
                  speakText(game.introLine);
                }}
                className="mt-2 ink-btn bg-yellow-300 hover:bg-yellow-400 rounded-xl px-3 py-1.5 font-display font-bold text-sm text-gray-900 cursor-pointer inline-flex items-center gap-1.5"
              >
                <Volume2 className="w-4 h-4" />
                Hear It
              </button>
            </div>

            <div className="flex flex-col items-center walk-in-right shrink-0">
              <div
                className="w-24 h-24 sm:w-32 sm:h-32 rounded-2xl ink-border-sm p-2"
                style={{ backgroundColor: pal.bgColor }}
              >
                <AvatarArtwork avatarId={selectedAvatar} customSprites={customSprites} className="w-full h-full" />
              </div>
              <span className="font-display font-bold text-sm sm:text-base text-gray-900 mt-1">{pal.shortName}</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                soundManager.playClick();
                onBack();
              }}
              className="ink-btn bg-white hover:bg-gray-100 rounded-2xl px-4 py-3.5 font-display font-bold text-base text-gray-900 cursor-pointer inline-flex items-center gap-1.5"
            >
              <ArrowLeft className="w-5 h-5" />
              Back
            </button>
            <button
              type="button"
              data-start-game="true"
              autoFocus
              onClick={() => {
                soundManager.playChime();
                stopSpeaking();
                onStart();
              }}
              className="flex-1 ink-btn bg-emerald-400 hover:bg-emerald-500 rounded-2xl px-6 py-3.5 font-display font-bold text-xl sm:text-2xl text-gray-900 cursor-pointer flex items-center justify-center gap-2"
            >
              <Play className="w-6 h-6 fill-gray-900" />
              Let&apos;s Play!
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
