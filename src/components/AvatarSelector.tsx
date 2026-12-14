import React from 'react';
import { Check, Lock, Sparkles } from 'lucide-react';
import { AVATARS, AVATAR_TRACKS, getAvatarById } from '../data/arcadeData';
import type { AvatarId, CustomSpritesMap } from '../types/arcade';
import { soundManager } from '../utils/sound';
import { AvatarArtwork } from './artwork/AvatarArtwork';
import { NpcArtwork } from './artwork/NpcArtwork';
import { SpudTokenIcon } from './artwork/SpudTokenIcon';

interface AvatarSelectorProps {
  tokens: number;
  unlockedAvatars: AvatarId[];
  selectedAvatar: AvatarId;
  customSprites: CustomSpritesMap;
  onSelectAvatar: (avatarId: AvatarId) => void;
  onUnlockAvatar: (avatarId: AvatarId) => void;
  onEnterTown: () => void;
}

export const AvatarSelector: React.FC<AvatarSelectorProps> = ({
  tokens,
  unlockedAvatars,
  selectedAvatar,
  customSprites,
  onSelectAvatar,
  onUnlockAvatar,
  onEnterTown,
}) => {
  const activeDef = getAvatarById(selectedAvatar);

  return (
    <div className="min-h-[calc(100vh-68px)] coloring-paper-bg py-6 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Hero Welcome Banner */}
        <section className="bg-white ink-border ink-shadow rounded-3xl p-5 sm:p-6 flex flex-col md:flex-row items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-yellow-100 ink-border-sm p-1.5 shrink-0">
              <NpcArtwork npcId="tot" customSprites={customSprites} className="w-full h-full" />
            </div>
            <div>
              <h1 className="font-display font-bold text-2xl sm:text-4xl text-gray-900 leading-tight">
                Pick Your Robotater!
              </h1>
              <p className="text-sm sm:text-base font-bold text-gray-700 mt-1 max-w-xl">
                Hi! I&apos;m Tot! Choose a starter pal below, or spend 15 Spud Tokens to unlock an awesome upgrade!
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3 shrink-0 w-full md:w-auto">
            <div className="flex items-center gap-2.5 bg-yellow-50 ink-border-sm rounded-2xl px-3.5 py-2 w-full sm:w-auto justify-center">
              <AvatarArtwork
                avatarId={selectedAvatar}
                customSprites={customSprites}
                className="w-11 h-11 shrink-0"
              />
              <div className="text-left">
                <div className="text-xs font-extrabold text-gray-600">Playing as:</div>
                <div className="font-display font-bold text-base text-gray-900">
                  {activeDef.name}
                </div>
              </div>
            </div>

            <button
              type="button"
              data-start="true"
              onClick={() => {
                soundManager.playChime();
                onEnterTown();
              }}
              className="ink-btn bg-emerald-400 hover:bg-emerald-500 text-gray-900 font-display font-bold text-lg sm:text-xl px-6 py-3.5 rounded-2xl cursor-pointer whitespace-nowrap w-full sm:w-auto"
            >
              Enter Robotater Town!
            </button>
          </div>
        </section>

        {/* 4 Avatar Tracks Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {AVATAR_TRACKS.map((track) => {
            const trackAvatars = AVATARS.filter((a) => a.trackId === track.id);
            return (
              <section
                key={track.id}
                className="bg-white ink-border ink-shadow rounded-3xl p-4 sm:p-5 flex flex-col gap-4"
              >
                <div className="flex items-center justify-between border-b-3 border-gray-900 pb-2.5">
                  <div>
                    <h2 className="font-display font-bold text-xl sm:text-2xl text-gray-900">
                      {track.title}
                    </h2>
                    <p className="text-xs sm:text-sm font-bold text-gray-600">
                      {track.subtitle}
                    </p>
                  </div>
                  <span
                    className="w-7 h-7 rounded-full ink-border-sm shrink-0"
                    style={{ backgroundColor: track.accentColor }}
                    aria-hidden="true"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {trackAvatars.map((av) => {
                    const isUnlocked = unlockedAvatars.includes(av.id);
                    const isSelected = selectedAvatar === av.id;
                    const canAfford = tokens >= av.cost;

                    return (
                      <div
                        key={av.id}
                        className={`rounded-2xl p-3 flex flex-col items-center text-center transition-transform ${
                          isSelected
                            ? 'bg-yellow-200 ink-border scale-[1.02]'
                            : isUnlocked
                            ? 'bg-white ink-border-sm hover:bg-gray-50'
                            : 'bg-gray-50 ink-border-sm'
                        }`}
                      >
                        <div
                          className="w-24 h-24 rounded-2xl ink-border-sm flex items-center justify-center p-2 mb-2 relative"
                          style={{ backgroundColor: isUnlocked ? av.bgColor : '#F1F5F9' }}
                        >
                          <AvatarArtwork
                            avatarId={av.id}
                            customSprites={customSprites}
                            className={`w-full h-full ${!isUnlocked ? 'opacity-65 grayscale-[40%]' : ''}`}
                          />
                          {av.tier === 'upgrade' && (
                            <span className="absolute -top-2 -right-2 bg-purple-500 text-white ink-border-sm rounded-lg px-1.5 py-0.5 text-[10px] font-extrabold flex items-center gap-0.5">
                              <Sparkles className="w-3 h-3" />
                              PRO
                            </span>
                          )}
                        </div>

                        <div className="font-display font-bold text-sm sm:text-base text-gray-900 leading-snug">
                          {av.name}
                        </div>
                        <p className="text-xs font-semibold text-gray-600 mt-1 mb-2 flex-1">
                          {av.description}
                        </p>
                        <div className="w-full bg-yellow-50 ink-border-sm rounded-xl px-2 py-1.5 mb-3 text-left">
                          <div className="font-display font-bold text-[11px] text-purple-800">
                            {av.perk.badge}
                          </div>
                          <div className="text-[11px] font-bold text-gray-700 leading-tight mt-0.5">
                            {av.perk.description}
                          </div>
                        </div>

                        {isUnlocked ? (
                          <button
                            type="button"
                            onClick={() => {
                              soundManager.playPop();
                              onSelectAvatar(av.id);
                            }}
                            className={`w-full ink-btn rounded-xl py-2 px-3 font-display font-bold text-sm cursor-pointer flex items-center justify-center gap-1 ${
                              isSelected
                                ? 'bg-emerald-400 text-gray-900'
                                : 'bg-blue-300 hover:bg-blue-400 text-gray-900'
                            }`}
                          >
                            {isSelected ? (
                              <>
                                <Check className="w-4 h-4 stroke-[3]" />
                                Selected!
                              </>
                            ) : (
                              'Pick Me!'
                            )}
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled={!canAfford}
                            onClick={() => {
                              if (canAfford) {
                                soundManager.playFanfare();
                                onUnlockAvatar(av.id);
                              }
                            }}
                            className={`w-full ink-btn rounded-xl py-2 px-2 font-display font-bold text-xs cursor-pointer flex items-center justify-center gap-1 ${
                              canAfford
                                ? 'bg-yellow-300 hover:bg-yellow-400 text-gray-900'
                                : 'bg-gray-200 text-gray-600 opacity-85 cursor-not-allowed'
                            }`}
                          >
                            {canAfford ? (
                              <>
                                <SpudTokenIcon className="w-4 h-4" />
                                Unlock ({av.cost})
                              </>
                            ) : (
                              <>
                                <Lock className="w-3.5 h-3.5" />
                                {av.cost} Tokens
                              </>
                            )}
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
};
