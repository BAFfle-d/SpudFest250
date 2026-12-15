import { useCallback, useEffect, useState } from 'react';
import { AvatarSelector } from './components/AvatarSelector';
import { ColoringPagesModal } from './components/ColoringPagesModal';
import { NpcDialogModal } from './components/NpcDialogModal';
import { SpriteCustomizer } from './components/SpriteCustomizer';
import { TopNavBar } from './components/TopNavBar';
import { TownMapHub } from './components/TownMapHub';
import { BalloonFlapGame } from './components/games/BalloonFlapGame';
import { CountTatersGame } from './components/games/CountTatersGame';
import { ISpyGame } from './components/games/ISpyGame';
import { LoadedSpudDinerGame } from './components/games/LoadedSpudDinerGame';
import { LostCrittersMazeGame } from './components/games/LostCrittersMazeGame';
import { PirateBoatRaceGame } from './components/games/PirateBoatRaceGame';
import { SpudSpellingGame } from './components/games/SpudSpellingGame';
import { SpudTossGame } from './components/games/SpudTossGame';
import { TicTacToeGame } from './components/games/TicTacToeGame';
import { TownCleanupGame } from './components/games/TownCleanupGame';
import { MAX_GAME_LEVEL } from './data/arcadeData';
import {
  getMasteredGamesCount,
  isColoringBookUnlocked,
  unlockAvatar,
} from './game/arcadeLogic';
import type {
  AvatarId,
  CustomSpritesMap,
  MiniGameDef,
  PlayMode,
  PlayerProgress,
  SpriteSlotId,
} from './types/arcade';
import { soundManager } from './utils/sound';
import {
  getCharacterProgress,
  incrementGameCompleted,
  loadCustomSprites,
  loadProgress,
  saveCustomSprites,
  saveProgress,
} from './utils/storage';

type ScreenView = 'avatar' | 'hub' | 'game';

export default function App() {
  const [progress, setProgress] = useState<PlayerProgress>(() => loadProgress());
  const [customSprites, setCustomSprites] = useState<CustomSpritesMap>(() => loadCustomSprites());
  const [view, setView] = useState<ScreenView>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('autostart') === '1') return 'hub';
    }
    return 'avatar';
  });
  const [pendingGame, setPendingGame] = useState<MiniGameDef | null>(null);
  const [activeGame, setActiveGame] = useState<{
    game: MiniGameDef;
    level: number;
    playMode: PlayMode;
  } | null>(null);
  const [isCustomizerOpen, setIsCustomizerOpen] = useState(false);
  const [isColoringBookOpen, setIsColoringBookOpen] = useState(false);

  const activeChar = getCharacterProgress(progress, progress.selectedAvatar);
  const masteredCount = getMasteredGamesCount(progress);
  const coloringUnlocked = isColoringBookUnlocked(progress);

  useEffect(() => {
    soundManager.setMuted(progress.muted);
  }, [progress.muted]);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  useEffect(() => {
    document.body.dataset.state = view === 'game' ? 'playing' : view;
  }, [view]);

  const handleToggleMute = useCallback(() => {
    const nextMuted = soundManager.toggleMute();
    if (!nextMuted) {
      soundManager.playClick();
    }
    setProgress((prev) => ({ ...prev, muted: nextMuted }));
  }, []);

  const handleSelectAvatar = useCallback((avatarId: AvatarId) => {
    setProgress((prev) => ({ ...prev, selectedAvatar: avatarId }));
  }, []);

  const handleUnlockAvatar = useCallback((avatarId: AvatarId) => {
    setProgress((prev) => {
      const res = unlockAvatar(prev, avatarId);
      return res.ok ? res.progress : prev;
    });
  }, []);

  const handleUpdateSprite = useCallback((slot: SpriteSlotId, dataUrl: string | null) => {
    setCustomSprites((prev) => {
      const next = { ...prev };
      if (dataUrl === null) {
        delete next[slot];
      } else {
        next[slot] = dataUrl;
      }
      saveCustomSprites(next);
      return next;
    });
  }, []);

  const handleResetAllSprites = useCallback(() => {
    setCustomSprites({});
    saveCustomSprites({});
  }, []);

  const handleGameComplete = useCallback(
    (tokensEarned: number) => {
      if (!activeGame) return;
      setProgress((prev) =>
        incrementGameCompleted(prev, activeGame.game.id, tokensEarned, activeGame.level)
      );
    },
    [activeGame]
  );

  const handleNextLevel = useCallback(() => {
    setActiveGame((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        level: Math.min(MAX_GAME_LEVEL, prev.level + 1),
      };
    });
  }, []);

  const renderActiveGame = () => {
    if (!activeGame) return null;
    const commonProps = {
      game: activeGame.game,
      level: activeGame.level,
      selectedAvatar: progress.selectedAvatar,
      customSprites,
      onComplete: handleGameComplete,
      onNextLevel: handleNextLevel,
      onExit: () => {
        setActiveGame(null);
        setView('hub');
      },
    };

    switch (activeGame.game.id) {
      case 'i_spy':
        return <ISpyGame {...commonProps} />;
      case 'spud_toss':
        return <SpudTossGame {...commonProps} />;
      case 'tic_tac_toe':
        return <TicTacToeGame {...commonProps} playMode={activeGame.playMode} />;
      case 'boat_race':
        return <PirateBoatRaceGame {...commonProps} playMode={activeGame.playMode} />;
      case 'spud_diner':
        return <LoadedSpudDinerGame {...commonProps} />;
      case 'town_cleanup':
        return <TownCleanupGame {...commonProps} />;
      case 'critters_maze':
        return <LostCrittersMazeGame {...commonProps} />;
      case 'balloon_flap':
        return <BalloonFlapGame {...commonProps} />;
      case 'spud_spelling':
        return <SpudSpellingGame {...commonProps} />;
      case 'count_taters':
        return <CountTatersGame {...commonProps} />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-gray-900">
      <TopNavBar
        tokens={activeChar.tokens}
        selectedAvatar={progress.selectedAvatar}
        customSprites={customSprites}
        muted={progress.muted}
        onToggleMute={handleToggleMute}
        onOpenAvatarPicker={() => {
          setActiveGame(null);
          setPendingGame(null);
          setView('avatar');
        }}
        onOpenTownMap={() => {
          setActiveGame(null);
          setPendingGame(null);
          setView('hub');
        }}
        onOpenSpriteCustomizer={() => setIsCustomizerOpen(true)}
        currentView={view}
      />

      <main className="flex-1 flex flex-col">
        {view === 'avatar' && (
          <AvatarSelector
            progress={progress}
            customSprites={customSprites}
            onSelectAvatar={handleSelectAvatar}
            onUnlockAvatar={handleUnlockAvatar}
            onEnterTown={() => setView('hub')}
          />
        )}

        {view === 'hub' && (
          <TownMapHub
            customSprites={customSprites}
            gamesCompleted={activeChar.gamesCompleted}
            levelsCompleted={activeChar.levelsCompleted}
            masteredGamesCount={masteredCount}
            coloringBookUnlocked={coloringUnlocked}
            onOpenColoringBook={() => setIsColoringBookOpen(true)}
            onSelectGame={(game) => setPendingGame(game)}
          />
        )}

        {view === 'game' && renderActiveGame()}
      </main>

      <NpcDialogModal
        game={pendingGame}
        bestLevelCompleted={pendingGame ? activeChar.levelsCompleted[pendingGame.id] ?? 0 : 0}
        customSprites={customSprites}
        onClose={() => setPendingGame(null)}
        onPlay={(game, level, playMode) => {
          setPendingGame(null);
          setActiveGame({ game, level, playMode });
          setView('game');
        }}
      />

      <SpriteCustomizer
        isOpen={isCustomizerOpen}
        onClose={() => setIsCustomizerOpen(false)}
        customSprites={customSprites}
        onUpdateSprite={handleUpdateSprite}
        onResetAll={handleResetAllSprites}
      />

      <ColoringPagesModal
        isOpen={isColoringBookOpen}
        unlocked={coloringUnlocked}
        masteredCount={masteredCount}
        onClose={() => setIsColoringBookOpen(false)}
      />
    </div>
  );
}
