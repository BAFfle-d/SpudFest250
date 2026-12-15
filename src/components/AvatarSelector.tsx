import React, { useState } from 'react';
import { Check, Lock, Play, Sparkles, Star, Trophy, X } from 'lucide-react';
import { AVATARS, AVATAR_TRACKS, getAvatarById } from '../data/arcadeData';
import {
  canUnlockAvatar,
  getMasteredGamesCount,
  getNextTierAvatar,
  getPassedGamesCount,
  getTierUnlockStatus,
} from '../game/arcadeLogic';
import type { AvatarId, CustomSpritesMap, PlayerProgress } from '../types/arcade';
import { soundManager } from '../utils/sound';
import { getCharacterProgress } from '../utils/storage';
import { AvatarArtwork } from './artwork/AvatarArtwork';
import { NpcArtwork } from './artwork/NpcArtwork';
import { SpudTokenIcon } from './artwork/SpudTokenIcon';

interface AvatarSelectorProps {
  progress: PlayerProgress;
  customSprites: CustomSpritesMap;
  onSelectAvatar: (avatarId: AvatarId) => void;
  onUnlockAvatar: (avatarId: AvatarId) => void;
  onEnterTown: () => void;
}

export const AvatarSelector: React.FC<AvatarSelectorProps> = ({
  progress,
  customSprites,
  onSelectAvatar,
  onUnlockAvatar,
  onEnterTown,
}) => {
  const [isUpgradeModalOpen, setIsUpgradeModalOpen] = useState(false);

  const activeDef = getAvatarById(progress.selectedAvatar);
  const activeCharProgress = getCharacterProgress(progress, progress.selectedAvatar);

  // Remember which unlocked form inside each of the 4 tracks is displayed
  const [trackPreview, setTrackPreview] = useState<Partial<Record<string, AvatarId>>>(() => ({
    [activeDef.trackId]: activeDef.id,
  }));

  return (
    <div className="min-h-[calc(100vh-68px)] coloring-paper-bg py-6 px-4 sm:px-6 flex flex-col justify-center">
      <div className="max-w-5xl w-full mx-auto space-y-5">
        {/* Tot Welcome Header */}
        <section className="bg-white ink-border ink-shadow rounded-3xl p-4 sm:p-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-yellow-100 ink-border-sm p-1.5 shrink-0">
              <NpcArtwork npcId="tot" customSprites={customSprites} className="w-full h-full" />
            </div>
            <div>
              <h1 className="font-display font-bold text-2xl sm:text-4xl text-gray-900 leading-tight">
                Pick Your Robotater!
              </h1>
              <p className="text-sm sm:text-base font-bold text-gray-700 mt-1 max-w-xl">
                Pick a family to play! Win games to save Spud Tokens, then spend them to get the next pal in that family. Harder levels pay more.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              soundManager.playClick();
              setIsUpgradeModalOpen(true);
            }}
            className="ink-btn bg-purple-100 hover:bg-purple-200 rounded-2xl px-4 py-2.5 font-display font-bold text-sm text-gray-900 cursor-pointer flex items-center gap-2 shrink-0"
          >
            <Sparkles className="w-4 h-4 text-purple-700" />
            <span>Unlock More Pals</span>
          </button>
        </section>

        {/* Simplified 2x2 Grid of the 4 Starter Categories */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
          {AVATAR_TRACKS.map((track) => {
            const trackAvatars = AVATARS.filter((a) => a.trackId === track.id);
            const unlockedInTrack = trackAvatars.filter((a) =>
              progress.unlockedAvatars.includes(a.id)
            );
            const defaultInTrack =
              activeDef.trackId === track.id
                ? activeDef
                : unlockedInTrack.find((a) => a.id === trackPreview[track.id]) ??
                  unlockedInTrack[0] ??
                  trackAvatars[0];

            const isTrackSelected = activeDef.trackId === track.id;
            const charStats = getCharacterProgress(progress, defaultInTrack.id);
            const passedGames = getPassedGamesCount(progress, defaultInTrack.id);
            const masteredGames = getMasteredGamesCount(progress, defaultInTrack.id);

            return (
              <div
                key={track.id}
                className={`rounded-3xl p-4 sm:p-5 transition-all flex flex-col justify-between gap-3 ${
                  isTrackSelected
                    ? 'bg-yellow-200 ink-border ink-shadow scale-[1.01]'
                    : 'bg-white ink-border ink-shadow-sm hover:bg-yellow-50'
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    soundManager.playPop();
                    setTrackPreview((prev) => ({ ...prev, [track.id]: defaultInTrack.id }));
                    onSelectAvatar(defaultInTrack.id);
                  }}
                  data-avatar-card={track.id}
                  aria-pressed={isTrackSelected}
                  className="w-full text-left flex items-center gap-4 cursor-pointer focus:outline-none"
                >
                  <div
                    className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl ink-border-sm p-2 shrink-0 flex items-center justify-center relative"
                    style={{ backgroundColor: defaultInTrack.bgColor }}
                  >
                    <AvatarArtwork
                      avatarId={defaultInTrack.id}
                      customSprites={customSprites}
                      className="w-full h-full"
                    />
                    {isTrackSelected && (
                      <span className="absolute -top-2.5 -right-2.5 bg-emerald-400 text-gray-900 ink-border-sm rounded-full w-8 h-8 flex items-center justify-center">
                        <Check className="w-5 h-5 stroke-[3]" />
                      </span>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-extrabold text-gray-600 uppercase tracking-wide">
                        {track.title}
                      </span>
                      {isTrackSelected && (
                        <span className="text-xs font-extrabold text-emerald-900 bg-emerald-300 ink-border-sm rounded-lg px-2 py-0.5">
                          Ready!
                        </span>
                      )}
                    </div>

                    <h2 className="font-display font-bold text-xl sm:text-2xl text-gray-900 leading-tight mt-0.5">
                      {defaultInTrack.name}
                    </h2>

                    <p className="text-xs sm:text-sm font-bold text-purple-800 mt-1">
                      {defaultInTrack.perk.badge} ·{' '}
                      <span className="font-semibold text-gray-700">
                        {defaultInTrack.perk.description}
                      </span>
                    </p>
                  </div>
                </button>

                {/* Bottom row: Per-character saved progress + optional incarnation switcher if upgrades unlocked */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t-2 border-gray-900/15">
                  <div className="flex items-center gap-3 text-xs font-extrabold text-gray-800 tabular-nums">
                    <span className="inline-flex items-center gap-1">
                      <SpudTokenIcon className="w-4 h-4" />
                      {charStats.tokens} Tokens
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Trophy className="w-3.5 h-3.5 text-amber-600" />
                      {passedGames}/10 Passed
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Star className="w-3.5 h-3.5 text-purple-600 fill-purple-300" />
                      {masteredGames} Lvl 5
                    </span>
                  </div>

                  {(() => {
                    const nextPal = getNextTierAvatar(defaultInTrack.id);
                    if (!nextPal || progress.unlockedAvatars.includes(nextPal.id)) return null;
                    const st = getTierUnlockStatus(progress, nextPal.id);
                    if (canUnlockAvatar(progress, nextPal.id)) {
                      return (
                        <button
                          type="button"
                          onClick={() => onUnlockAvatar(nextPal.id)}
                          className="w-full ink-btn bg-yellow-300 hover:bg-yellow-400 rounded-xl px-3 py-1.5 font-display font-bold text-sm text-gray-900 cursor-pointer inline-flex items-center justify-center gap-1.5"
                        >
                          <SpudTokenIcon className="w-4 h-4" />
                          Get {nextPal.shortName} for {st.price} Tokens!
                        </button>
                      );
                    }
                    return (
                      <span className="w-full text-xs font-extrabold text-gray-700 inline-flex items-center gap-1">
                        <Lock className="w-3.5 h-3.5" />
                        {nextPal.shortName} costs {st.price} Tokens. Save {st.price - st.tokens} more!
                      </span>
                    );
                  })()}

                  {unlockedInTrack.length > 1 && (
                    <div className="flex items-center gap-1">
                      {unlockedInTrack.map((incarnation) => {
                        const isPicked = defaultInTrack.id === incarnation.id;
                        return (
                          <button
                            key={incarnation.id}
                            type="button"
                            onClick={() => {
                              soundManager.playClick();
                              setTrackPreview((prev) => ({
                                ...prev,
                                [track.id]: incarnation.id,
                              }));
                              onSelectAvatar(incarnation.id);
                            }}
                            className={`rounded-lg px-2 py-1 text-[11px] font-display font-bold border-2 border-gray-900 cursor-pointer ${
                              isPicked
                                ? 'bg-gray-900 text-white'
                                : 'bg-white hover:bg-gray-100 text-gray-900'
                            }`}
                          >
                            {incarnation.shortName}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Single Big Primary Action Button */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white ink-border ink-shadow rounded-3xl p-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div
              className="w-14 h-14 rounded-2xl ink-border-sm p-1.5 shrink-0"
              style={{ backgroundColor: activeDef.bgColor }}
            >
              <AvatarArtwork
                avatarId={activeDef.id}
                customSprites={customSprites}
                className="w-full h-full"
              />
            </div>
            <div>
              <div className="text-xs font-extrabold text-gray-600">Chosen Robotater:</div>
              <div className="font-display font-bold text-xl text-gray-900">
                {activeDef.name}{' '}
                <span className="text-sm font-bold text-gray-600">
                  ({activeCharProgress.tokens} Tokens)
                </span>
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
            className="w-full sm:w-auto ink-btn bg-emerald-400 hover:bg-emerald-500 text-gray-900 font-display font-bold text-xl sm:text-2xl px-8 py-4 rounded-2xl cursor-pointer whitespace-nowrap flex items-center justify-center gap-2.5"
          >
            <Play className="w-6 h-6 fill-gray-900" />
            Play! Go to Robotater Town!
          </button>
        </div>
      </div>

      {/* Build Up Your Roster Modal (Tier 2 & Tier 3 Unlockables) */}
      {isUpgradeModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55"
          role="dialog"
          aria-modal="true"
          aria-label="Build Up Your Robotaters"
        >
          <div className="w-full max-w-4xl max-h-[88vh] bg-white ink-border ink-shadow rounded-3xl flex flex-col overflow-hidden">
            <div className="px-5 py-4 bg-purple-100 border-b-4 border-gray-900 flex items-center justify-between gap-3">
              <div>
                <h2 className="font-display font-bold text-2xl text-gray-900">
                  Build Up Your Robotaters!
                </h2>
                <p className="text-xs sm:text-sm font-bold text-gray-700">
                  Each pal saves its own Spud Tokens. Spend them to get the next pal in its family. Harder levels pay more tokens. New pals start their own fresh adventure!
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  soundManager.playClick();
                  setIsUpgradeModalOpen(false);
                }}
                className="ink-btn bg-white rounded-xl p-2 cursor-pointer"
                aria-label="Close Build Up Roster"
              >
                <X className="w-5 h-5 text-gray-900" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
              {AVATAR_TRACKS.map((track) => {
                const upgrades = AVATARS.filter(
                  (a) => a.trackId === track.id && a.tier === 'upgrade'
                );
                return (
                  <div
                    key={track.id}
                    className="bg-gray-50 ink-border-sm rounded-2xl p-4 space-y-3"
                  >
                    <div className="font-display font-bold text-lg text-gray-900 border-b-2 border-gray-900/20 pb-1.5">
                      {track.title} Upgrades
                    </div>
                    <div className="space-y-2.5">
                      {upgrades.map((av) => {
                        const unlocked = progress.unlockedAvatars.includes(av.id);
                        const tierStatus = getTierUnlockStatus(progress, av.id);
                        const avStats = getCharacterProgress(progress, av.id);
                        return (
                          <div
                            key={av.id}
                            className="bg-white ink-border-sm rounded-2xl p-3 flex items-center gap-3"
                          >
                            <div
                              className="w-16 h-16 rounded-xl ink-border-sm p-1.5 shrink-0"
                              style={{ backgroundColor: unlocked ? av.bgColor : '#F1F5F9' }}
                            >
                              <AvatarArtwork
                                avatarId={av.id}
                                customSprites={customSprites}
                                className={`w-full h-full ${!unlocked ? 'opacity-65 grayscale-[40%]' : ''}`}
                              />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="font-display font-bold text-base text-gray-900">
                                {av.name}
                              </div>
                              <div className="text-xs font-bold text-purple-800">
                                {av.perk.badge}
                              </div>
                              <div className="text-[11px] font-semibold text-gray-600 leading-tight mt-0.5">
                                {av.perk.description}
                              </div>
                              {unlocked && (
                                <div className="text-[11px] font-extrabold text-gray-700 mt-1">
                                  Saved: {avStats.tokens} Tokens ·{' '}
                                  {getPassedGamesCount(progress, av.id)}/10 Passed
                                </div>
                              )}
                            </div>

                            {unlocked ? (
                              <button
                                type="button"
                                onClick={() => {
                                  soundManager.playPop();
                                  setTrackPreview((prev) => ({ ...prev, [track.id]: av.id }));
                                  onSelectAvatar(av.id);
                                  setIsUpgradeModalOpen(false);
                                }}
                                className="ink-btn bg-blue-200 hover:bg-blue-300 rounded-xl px-3 py-2 font-display font-bold text-xs text-gray-900 cursor-pointer shrink-0"
                              >
                                Play As
                              </button>
                            ) : (
                              canUnlockAvatar(progress, av.id) ? (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setTrackPreview((prev) => ({ ...prev, [track.id]: av.id }));
                                    onUnlockAvatar(av.id);
                                    setIsUpgradeModalOpen(false);
                                  }}
                                  className="ink-btn bg-yellow-300 hover:bg-yellow-400 rounded-xl px-3 py-2 font-display font-bold text-xs text-gray-900 cursor-pointer shrink-0 flex flex-col items-center gap-0.5"
                                >
                                  <SpudTokenIcon className="w-5 h-5" />
                                  <span>Get for {tierStatus.price}</span>
                                </button>
                              ) : (
                                <div
                                  className="rounded-xl px-3 py-2 bg-gray-100 ink-border-sm font-display font-bold text-xs text-gray-700 flex flex-col items-center gap-0.5 shrink-0 text-center"
                                  aria-label={
                                    tierStatus.previousUnlocked
                                      ? `Locked: costs ${tierStatus.price} tokens from ${tierStatus.previous?.shortName}`
                                      : `Locked: get ${tierStatus.previous?.shortName} first`
                                  }
                                >
                                  <Lock className="w-4 h-4" />
                                  <span className="tabular-nums inline-flex items-center gap-1">
                                    <SpudTokenIcon className="w-3.5 h-3.5" />
                                    {tierStatus.tokens}/{tierStatus.price}
                                  </span>
                                  <span className="text-[10px] leading-tight">
                                    {tierStatus.previousUnlocked
                                      ? `saved by ${tierStatus.previous?.shortName}`
                                      : `get ${tierStatus.previous?.shortName} first`}
                                  </span>
                                </div>
                              )
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

