import React, { useCallback, useEffect, useState } from 'react';
import {
  type ToppingId,
  calculateDinerReward,
  calculateLevelTokenReward,
  checkSpudOrderStep,
  pickRandomizedIds,
} from '../../game/arcadeLogic';
import type { AvatarId, CustomSpritesMap, MiniGameDef } from '../../types/arcade';
import { soundManager } from '../../utils/sound';
import { GameShell } from '../GameShell';
import { AvatarArtwork } from '../artwork/AvatarArtwork';

interface LoadedSpudDinerGameProps {
  game: MiniGameDef;
  level: number;
  selectedAvatar: AvatarId;
  customSprites: CustomSpritesMap;
  onComplete: (tokensEarned: number) => void;
  onExit: () => void;
  onNextLevel: () => void;
}

interface ToppingMeta {
  id: ToppingId;
  label: string;
  badgeColor: string;
}

const TOPPINGS: ToppingMeta[] = [
  { id: 'cheese', label: 'Cheddar Cheese', badgeColor: '#FEF08A' },
  { id: 'sour_cream', label: 'Sour Cream', badgeColor: '#E2E8F0' },
  { id: 'bacon', label: 'Crispy Bacon', badgeColor: '#FECACA' },
  { id: 'chives', label: 'Green Chives', badgeColor: '#BBF7D0' },
];

const ALL_CUSTOMERS: Array<{ name: string; avatarId: AvatarId }> = [
  { name: 'Wheeled Potato Bot', avatarId: 'potato_wheeled' },
  { name: 'Friendly Fox', avatarId: 'critter_fox' },
  { name: 'Robotown Pal', avatarId: 'classic_bipedal' },
  { name: 'Pirate Deckhand', avatarId: 'pirate_deckhand' },
  { name: 'Hover Potato Bot', avatarId: 'potato_hover' },
  { name: 'Cheerful Chipmunk', avatarId: 'critter_chipmunk' },
];

function generateShiftOrders(level: number) {
  const customerCount = Math.min(6, 2 + level); // Level 1: 3 -> Level 4/5: 6
  const customers = pickRandomizedIds(ALL_CUSTOMERS, customerCount);
  const toppingPool: ToppingId[] = ['cheese', 'sour_cream', 'bacon', 'chives'];
  const orders = customers.map((_, idx) => {
    const len = Math.min(4, Math.max(2, Math.floor((level + 1) / 2) + (idx % 2)));
    return pickRandomizedIds(toppingPool, len);
  });
  return { customers, orders };
}

const ToppingIcon: React.FC<{ id: ToppingId; className?: string }> = ({
  id,
  className = 'w-8 h-8',
}) => {
  switch (id) {
    case 'cheese':
      return (
        <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
          <polygon points="4,26 18,8 32,26" fill="#FACC15" stroke="#111827" strokeWidth="2.8" strokeLinejoin="round" />
          <circle cx="16" cy="20" r="2.2" fill="#CA8A04" />
          <circle cx="22" cy="22" r="1.8" fill="#CA8A04" />
        </svg>
      );
    case 'sour_cream':
      return (
        <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
          <path d="M6 27 Q18 6 30 27 Z" fill="#FFFFFF" stroke="#111827" strokeWidth="2.8" strokeLinejoin="round" />
          <circle cx="18" cy="12" r="3.5" fill="#F8FAFC" stroke="#111827" strokeWidth="2.2" />
        </svg>
      );
    case 'bacon':
      return (
        <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
          <path d="M5 14 Q12 8 18 14 T31 14 L31 22 Q24 28 18 22 T5 22 Z" fill="#EF4444" stroke="#111827" strokeWidth="2.8" />
          <path d="M7 18 Q18 15 29 18" fill="none" stroke="#FCA5A5" strokeWidth="2.5" />
        </svg>
      );
    case 'chives':
      return (
        <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
          <line x1="10" y1="28" x2="14" y2="8" stroke="#22C55E" strokeWidth="4.5" strokeLinecap="round" />
          <line x1="18" y1="28" x2="18" y2="6" stroke="#16A34A" strokeWidth="4.5" strokeLinecap="round" />
          <line x1="26" y1="28" x2="22" y2="9" stroke="#22C55E" strokeWidth="4.5" strokeLinecap="round" />
        </svg>
      );
  }
};

export const LoadedSpudDinerGame: React.FC<LoadedSpudDinerGameProps> = ({
  game,
  level,
  selectedAvatar,
  customSprites,
  onComplete,
  onExit,
  onNextLevel,
}) => {
  const [shift, setShift] = useState(() => generateShiftOrders(level));
  const [customerIdx, setCustomerIdx] = useState(0);
  const [builtToppings, setBuiltToppings] = useState<ToppingId[]>([]);
  const [message, setMessage] = useState('Click the toppings in order from left to right!');
  const [victoryData, setVictoryData] = useState<{
    title: string;
    subtitle: string;
    tokensEarned: number;
  } | null>(null);

  const currentCustomer = shift.customers[customerIdx] ?? shift.customers[0];
  const currentOrder = shift.orders[customerIdx] ?? shift.orders[0];

  const resetGame = useCallback(() => {
    setShift(generateShiftOrders(level));
    setCustomerIdx(0);
    setBuiltToppings([]);
    setMessage('Click the toppings in order from left to right!');
    setVictoryData(null);
  }, [level]);

  useEffect(() => {
    resetGame();
  }, [level, resetGame]);

  const handlePickTopping = (toppingId: ToppingId) => {
    if (victoryData) return;
    const step = checkSpudOrderStep(currentOrder, builtToppings, toppingId);

    if (step.status === 'wrong') {
      soundManager.playBounce();
      const needed = TOPPINGS.find((t) => t.id === currentOrder[builtToppings.length]);
      setMessage(`Oops! Next topping is ${needed?.label ?? ''}!`);
      return;
    }

    soundManager.playPop();
    setBuiltToppings(step.nextToppings);

    if (step.status === 'complete') {
      soundManager.playChime();
      const servedTotal = customerIdx + 1;
      if (servedTotal >= shift.orders.length) {
        const base = calculateDinerReward(servedTotal);
        const earned = calculateLevelTokenReward(base, level, selectedAvatar, 'spud_diner');
        soundManager.playFanfare();
        setVictoryData({
          title: 'Five-Star Spud Chef!',
          subtitle: `Served all ${shift.orders.length} Robotaters on Level ${level}!`,
          tokensEarned: earned,
        });
        onComplete(earned);
      } else {
        setMessage(`Yum! ${currentCustomer.name} loved that loaded baked potato!`);
        window.setTimeout(() => {
          setCustomerIdx((c) => c + 1);
          setBuiltToppings([]);
          setMessage('Here comes the next hungry Robotater!');
        }, 550);
      }
    } else {
      setMessage('Great! Keep stacking!');
    }
  };

  return (
    <GameShell
      game={game}
      level={level}
      selectedAvatar={selectedAvatar}
      customSprites={customSprites}
      scoreLabel={`Served: ${customerIdx} / ${shift.orders.length}`}
      victoryData={victoryData}
      onExitToTown={onExit}
      onPlayAgain={resetGame}
      onNextLevel={onNextLevel}
    >
      <div className="flex-1 flex flex-col justify-between p-4 sm:p-6 bg-white gap-4">
        <div className="relative rounded-3xl ink-border-sm p-4 sm:p-5 bg-white flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-24 h-24 rounded-2xl bg-yellow-100 ink-border-sm p-2 shrink-0">
              <AvatarArtwork
                avatarId={currentCustomer.avatarId}
                customSprites={customSprites}
                className="w-full h-full"
              />
            </div>

            <div className="bg-blue-50 ink-border-sm rounded-2xl p-3.5 space-y-2">
              <div className="font-display font-bold text-sm text-gray-900">
                {currentCustomer.name} wants:
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {currentOrder.map((topId, idx) => {
                  const meta = TOPPINGS.find((t) => t.id === topId)!;
                  const done = idx < builtToppings.length;
                  const isNext = idx === builtToppings.length;
                  return (
                    <div
                      key={`${topId}-${idx}`}
                      className={`rounded-xl px-2.5 py-1.5 ink-border-sm flex items-center gap-1.5 transition-transform ${
                        done
                          ? 'bg-emerald-300 opacity-75'
                          : isNext
                          ? 'bg-yellow-200 scale-105'
                          : 'bg-white'
                      }`}
                    >
                      <ToppingIcon id={topId} className="w-6 h-6" />
                      <span className="font-display font-bold text-xs text-gray-900">
                        {meta.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 bg-yellow-50 ink-border-sm rounded-2xl px-4 py-2.5 shrink-0">
            <AvatarArtwork
              avatarId={selectedAvatar}
              customSprites={customSprites}
              className="w-16 h-16"
            />
            <div>
              <div className="font-display font-bold text-base text-gray-900">
                Chef on Duty
              </div>
              <div className="text-xs font-bold text-gray-600">{message}</div>
            </div>
          </div>
        </div>

        <div className="relative flex flex-col items-center justify-center py-5 rounded-3xl ink-border-sm overflow-hidden bg-white">
          <svg
            viewBox="0 0 800 180"
            className="absolute inset-0 w-full h-full pointer-events-none opacity-80"
            preserveAspectRatio="xMidYMid slice"
            aria-hidden="true"
          >
            <rect x="0" y="115" width="800" height="65" fill="#F8FAFC" stroke="#111827" strokeWidth="3" />
            <rect x="45" y="20" width="130" height="72" rx="10" fill="#FFFFFF" stroke="#111827" strokeWidth="3" />
            <line x1="65" y1="45" x2="155" y2="45" stroke="#111827" strokeWidth="2.5" />
            <line x1="65" y1="65" x2="135" y2="65" stroke="#111827" strokeWidth="2.5" />
            <rect x="625" y="20" width="130" height="72" rx="10" fill="#FFFFFF" stroke="#111827" strokeWidth="3" />
            <circle cx="660" cy="56" r="14" fill="#FFFFFF" stroke="#111827" strokeWidth="2.5" />
            <circle cx="715" cy="56" r="14" fill="#FFFFFF" stroke="#111827" strokeWidth="2.5" />
          </svg>

          <div className="relative z-10 w-72 h-40 rounded-full bg-white ink-border ink-shadow-sm flex items-center justify-center">
            <svg viewBox="0 0 200 110" className="w-52 h-32" aria-label="Loaded Baked Potato">
              <ellipse cx="100" cy="60" rx="74" ry="38" fill="#D97706" stroke="#111827" strokeWidth="4" />
              <ellipse cx="100" cy="48" rx="56" ry="20" fill="#FEF08A" stroke="#111827" strokeWidth="3" />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center gap-1.5 pointer-events-none">
              {builtToppings.map((t, i) => (
                <div
                  key={`${t}-${i}`}
                  className="bg-white/95 rounded-full p-1 ink-border-sm animate-bounce"
                >
                  <ToppingIcon id={t} className="w-7 h-7" />
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {TOPPINGS.map((bin) => (
            <button
              key={bin.id}
              type="button"
              onClick={() => handlePickTopping(bin.id)}
              className="ink-btn rounded-2xl p-3.5 flex flex-col items-center gap-2 cursor-pointer"
              style={{ backgroundColor: bin.badgeColor }}
            >
              <div className="w-14 h-14 rounded-2xl bg-white ink-border-sm flex items-center justify-center">
                <ToppingIcon id={bin.id} className="w-10 h-10" />
              </div>
              <span className="font-display font-bold text-base text-gray-900">
                {bin.label}
              </span>
            </button>
          ))}
        </div>
      </div>
    </GameShell>
  );
};
