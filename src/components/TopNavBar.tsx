import React from 'react';
import { ArrowLeft, Settings, Volume2, VolumeX } from 'lucide-react';
import { getAvatarById } from '../data/arcadeData';
import type { AvatarId, CustomSpritesMap } from '../types/arcade';
import { soundManager } from '../utils/sound';
import { AvatarArtwork } from './artwork/AvatarArtwork';
import { SpudTokenIcon } from './artwork/SpudTokenIcon';

interface TopNavBarProps {
  tokens: number;
  selectedAvatar: AvatarId;
  customSprites: CustomSpritesMap;
  muted: boolean;
  onToggleMute: () => void;
  onOpenAvatarPicker: () => void;
  onOpenTownMap: () => void;
  onOpenSpriteCustomizer: () => void;
  currentView: 'avatar' | 'hub' | 'game';
}

export const TopNavBar: React.FC<TopNavBarProps> = ({
  tokens,
  selectedAvatar,
  customSprites,
  muted,
  onToggleMute,
  onOpenAvatarPicker,
  onOpenTownMap,
  onOpenSpriteCustomizer,
  currentView,
}) => {
  const avatar = getAvatarById(selectedAvatar);
  // Set only when the arcade is built into a bigger site (see scripts/build-for-site.mjs).
  const homeUrl = import.meta.env?.VITE_HOME_URL as string | undefined;

  return (
    <header className="w-full bg-white border-b-4 border-gray-900 px-2.5 sm:px-6 py-2 flex items-center justify-between gap-1.5 sm:gap-4 sticky top-0 z-30">
      {/* Brand Title */}
      <button
        type="button"
        onClick={() => {
          soundManager.playClick();
          onOpenTownMap();
        }}
        className="flex items-center gap-2 text-left group min-w-0 shrink cursor-pointer"
        aria-label="Go to Robotater Town Map"
      >
        <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-yellow-300 ink-border-sm flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
          <SpudTokenIcon className="w-5 h-5 sm:w-7 sm:h-7" />
        </div>
        <div className="leading-tight min-w-0">
          <div className="font-display font-bold text-sm sm:text-xl text-gray-900 truncate">
            <span className="sm:hidden">Robotater Town</span>
            <span className="hidden sm:inline">Robotater Town Arcade</span>
          </div>
          <div className="hidden sm:block text-xs font-bold text-gray-600 tracking-wide">
            Rootus. Potatus. Robotum.
          </div>
        </div>
      </button>

      {/* Center / Right Controls */}
      <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
        {homeUrl && (
          <a
            href={homeUrl}
            className="ink-btn bg-white hover:bg-yellow-100 rounded-xl px-2 sm:px-3 py-1.5 flex items-center gap-1 whitespace-nowrap"
            aria-label="Back to more Friendly Robots games"
            title="More games"
            data-testid="more-games-link"
          >
            <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5 text-gray-900 shrink-0" />
            <span className="hidden md:inline font-display font-bold text-sm text-gray-900">
              More games
            </span>
          </a>
        )}
        {/* Token Counter */}
        <div
          className="flex items-center gap-1 bg-yellow-100 ink-border-sm rounded-xl px-2 sm:px-3 py-1 sm:py-1.5"
          aria-label={`${tokens} Spud Tokens`}
          data-testid="spud-token-count"
        >
          <SpudTokenIcon className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
          <span className="font-display font-bold text-sm sm:text-lg text-gray-900 tabular-nums">
            {tokens}
          </span>
          <span className="hidden md:inline text-xs font-extrabold text-gray-700">
            Tokens
          </span>
        </div>

        {/* Avatar Picker Trigger */}
        <button
          type="button"
          onClick={() => {
            soundManager.playClick();
            onOpenAvatarPicker();
          }}
          className={`ink-btn rounded-xl px-2 sm:px-3.5 py-1 sm:py-1.5 flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
            currentView === 'avatar' ? 'bg-purple-200' : 'bg-blue-100 hover:bg-blue-200'
          }`}
          aria-label="Choose Player Avatar"
        >
          <AvatarArtwork
            avatarId={selectedAvatar}
            customSprites={customSprites}
            className="w-6 h-6 sm:w-7 sm:h-7 shrink-0"
          />
          <span className="hidden sm:inline font-display font-bold text-sm text-gray-900">
            {avatar.shortName}
          </span>
        </button>

        {/* Prominent Mute / Unmute Toggle */}
        <button
          type="button"
          onClick={() => {
            onToggleMute();
          }}
          className={`ink-btn rounded-xl px-2 sm:px-3.5 py-1.5 flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
            muted ? 'bg-rose-200 hover:bg-rose-300' : 'bg-emerald-200 hover:bg-emerald-300'
          }`}
          aria-label={muted ? 'Unmute Sound Effects' : 'Mute Sound Effects'}
          aria-pressed={muted}
          data-testid="mute-toggle-btn"
        >
          {muted ? (
            <VolumeX className="w-4 h-4 sm:w-5 sm:h-5 text-gray-900 shrink-0" />
          ) : (
            <Volume2 className="w-4 h-4 sm:w-5 sm:h-5 text-gray-900 shrink-0" />
          )}
          <span className="hidden md:inline font-display font-bold text-sm text-gray-900">
            {muted ? 'Muted' : 'Sound On'}
          </span>
        </button>

        {/* Gear Icon: Sprite Customizer */}
        <button
          type="button"
          onClick={() => {
            soundManager.playClick();
            onOpenSpriteCustomizer();
          }}
          className="ink-btn bg-white hover:bg-yellow-100 rounded-xl p-1.5 sm:p-2 cursor-pointer"
          aria-label="Open Sprite Customizer"
          title="Sprite Customizer"
          data-testid="sprite-customizer-btn"
        >
          <Settings className="w-4 h-4 sm:w-5 sm:h-5 text-gray-900" />
        </button>
      </div>
    </header>
  );
};
