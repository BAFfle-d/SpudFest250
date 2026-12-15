import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUp } from 'lucide-react';
import {
  calculateLevelTokenReward,
  getAvatarGameModifiers,
} from '../../game/arcadeLogic';
import type { AvatarId, CustomSpritesMap, MiniGameDef, PlayMode } from '../../types/arcade';
import { getAvatarImageSrc } from '../../data/arcadeData';
import { soundManager } from '../../utils/sound';
import { useCustomImage } from '../../utils/useCustomImage';
import { GameShell } from '../GameShell';
import { drawAvatarOnCanvas } from '../artwork/AvatarArtwork';

interface PirateBoatRaceGameProps {
  game: MiniGameDef;
  level: number;
  playMode: PlayMode;
  selectedAvatar: AvatarId;
  customSprites: CustomSpritesMap;
  onComplete: (tokensEarned: number, passed?: boolean) => void;
  onExit: () => void;
  onNextLevel: () => void;
}

const INK = '#111827';
const LANE_YS = [155, 240, 325, 405];

export const PirateBoatRaceGame: React.FC<PirateBoatRaceGameProps> = ({
  game,
  level,
  playMode,
  selectedAvatar,
  customSprites,
  onComplete,
  onExit,
  onNextLevel,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const avatarImg = useCustomImage(getAvatarImageSrc(selectedAvatar, customSprites));
  const isTwoPlayer = playMode === '2p';
  const p2Avatar: AvatarId =
    selectedAvatar === 'pirate_crew' ? 'pirate_first_matey' : 'pirate_crew';
  const p2Img = useCustomImage(getAvatarImageSrc(p2Avatar, customSprites));
  const mods = getAvatarGameModifiers(selectedAvatar, 'boat_race');

  const [coins, setCoins] = useState(0);
  const [progressPct, setProgressPct] = useState(0);
  const [victoryData, setVictoryData] = useState<{
    title: string;
    subtitle: string;
    tokensEarned: number;
    passed?: boolean;
  } | null>(null);

  const makeInitialState = useCallback(() => {
    const goalDistance = 2000 + level * 420;
    const baseSpeed = 4.2 + level * 0.25;
    return {
      p1: { lane: 1, y: LANE_YS[1], dist: 0, boostTimer: 0, splashTimer: 0, coins: 0 },
      p2: { lane: 2, y: LANE_YS[2], dist: 0, boostTimer: 0, splashTimer: 0, coins: 0 },
      goalDistance,
      baseSpeed,
      finished: false,
      rivals: [
        { dist: 30, lane: 0, speed: 3.6 + level * 0.28, color: '#9333EA' },
        { dist: 15, lane: 3, speed: 3.9 + level * 0.3, color: '#22C55E' },
      ],
      items: [] as Array<{
        x: number;
        lane: number;
        kind: 'barrel' | 'wind' | 'coin';
        hitP1: boolean;
        hitP2: boolean;
      }>,
      spawnTick: 0,
    };
  }, [level]);

  const stateRef = useRef(makeInitialState());

  const resetGame = useCallback(() => {
    stateRef.current = makeInitialState();
    setCoins(0);
    setProgressPct(0);
    setVictoryData(null);
  }, [makeInitialState]);

  useEffect(() => {
    resetGame();
  }, [level, playMode, resetGame]);

  const steerLane = useCallback((player: 'p1' | 'p2', delta: -1 | 1) => {
    const st = stateRef.current;
    if (st.finished) return;
    const target = player === 'p1' ? st.p1 : st.p2;
    const next = Math.max(0, Math.min(LANE_YS.length - 1, target.lane + delta));
    if (next !== target.lane) {
      target.lane = next;
      soundManager.playClick();
    }
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        steerLane('p1', -1);
      } else if (e.key === 's' || e.key === 'S') {
        e.preventDefault();
        steerLane('p1', 1);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        steerLane(isTwoPlayer ? 'p2' : 'p1', -1);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        steerLane(isTwoPlayer ? 'p2' : 'p1', 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isTwoPlayer, steerLane]);

  useEffect(() => {
    let rafId = 0;

    const tick = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const st = stateRef.current;

      if (!st.finished) {
        st.p1.y += (LANE_YS[st.p1.lane] - st.p1.y) * 0.22;
        if (st.p1.boostTimer > 0) st.p1.boostTimer -= 1;
        if (st.p1.splashTimer > 0) st.p1.splashTimer -= 1;

        const p1Speed =
          (st.p1.boostTimer > 0 ? 7.5 : st.p1.splashTimer > 0 ? 2.6 : st.baseSpeed) *
          mods.speedMultiplier;
        st.p1.dist += p1Speed;

        if (isTwoPlayer) {
          st.p2.y += (LANE_YS[st.p2.lane] - st.p2.y) * 0.22;
          if (st.p2.boostTimer > 0) st.p2.boostTimer -= 1;
          if (st.p2.splashTimer > 0) st.p2.splashTimer -= 1;
          const p2Speed =
            st.p2.boostTimer > 0 ? 7.5 : st.p2.splashTimer > 0 ? 2.6 : st.baseSpeed;
          st.p2.dist += p2Speed;
        } else {
          for (const r of st.rivals) {
            r.dist += r.speed;
          }
        }

        const leadDist = isTwoPlayer ? Math.max(st.p1.dist, st.p2.dist) : st.p1.dist;
        setProgressPct(Math.min(100, Math.round((leadDist / st.goalDistance) * 100)));

        // Spawn barrels, wind gusts, and coins (randomized lanes, denser at higher levels)
        st.spawnTick += 1;
        const spawnEvery = Math.max(22, 40 - level * 3);
        if (st.spawnTick % spawnEvery === 0 && leadDist < st.goalDistance - 350) {
          const roll = Math.random();
          const kind = roll < 0.38 ? 'barrel' : roll < 0.65 ? 'wind' : 'coin';
          st.items.push({
            x: 930,
            lane: Math.floor(Math.random() * LANE_YS.length),
            kind,
            hitP1: false,
            hitP2: false,
          });
        }

        const pickupRadiusY = 34 + mods.hitRadiusBonus;
        for (let i = st.items.length - 1; i >= 0; i--) {
          const it = st.items[i];
          it.x -= st.baseSpeed + 1.4;

          const p1ScreenX = 170;
          if (
            !it.hitP1 &&
            Math.abs(it.x - p1ScreenX) < 42 &&
            Math.abs(LANE_YS[it.lane] - st.p1.y) < pickupRadiusY
          ) {
            it.hitP1 = true;
            if (it.kind === 'barrel') {
              st.p1.splashTimer = 32;
              soundManager.playSplash();
            } else if (it.kind === 'wind') {
              st.p1.boostTimer = 55;
              soundManager.playFlap();
            } else {
              st.p1.coins += 1;
              setCoins(st.p1.coins);
              soundManager.playCoin();
            }
          }

          if (isTwoPlayer) {
            const p2ScreenX = 170 + (st.p2.dist - st.p1.dist);
            if (
              !it.hitP2 &&
              Math.abs(it.x - p2ScreenX) < 42 &&
              Math.abs(LANE_YS[it.lane] - st.p2.y) < 34
            ) {
              it.hitP2 = true;
              if (it.kind === 'barrel') {
                st.p2.splashTimer = 32;
                soundManager.playSplash();
              } else if (it.kind === 'wind') {
                st.p2.boostTimer = 55;
                soundManager.playFlap();
              } else {
                st.p2.coins += 1;
                soundManager.playCoin();
              }
            }
          }

          if (it.x < -60) {
            st.items.splice(i, 1);
          }
        }

        if (leadDist >= st.goalDistance) {
          st.finished = true;
          soundManager.playFanfare();
          if (isTwoPlayer) {
            const p1Won = st.p1.dist >= st.p2.dist;
            const earned = calculateLevelTokenReward(6, level, selectedAvatar, 'boat_race');
            setVictoryData({
              title: p1Won ? 'Player 1 Wins the Race!' : 'Player 2 Wins the Race!',
              subtitle: `P1 Coins: ${st.p1.coins} · P2 Coins: ${st.p2.coins}`,
              tokensEarned: earned,
              passed: false,
            });
            // 2-player races give tokens but don't open new levels or pals
            onComplete(earned, false);
          } else {
            const place = 1 + st.rivals.filter((r) => r.dist >= st.goalDistance).length;
            const base = (place === 1 ? 6 : 4) + Math.floor(st.p1.coins / 3);
            const earned = calculateLevelTokenReward(base, level, selectedAvatar, 'boat_race');
            setVictoryData({
              title: place === 1 ? '1st Place Pirate!' : `Finished #${place}!`,
              subtitle: `Ahoy! Collected ${st.p1.coins} gold coins on Level ${level}!`,
              tokensEarned: earned,
            });
            onComplete(earned);
          }
        }
      }

      // Draw B&W Coloring-Book Bay Sky & Horizon
      ctx.clearRect(0, 0, 900, 480);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, 900, 480);

      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, 105);
      ctx.lineTo(900, 105);
      ctx.stroke();

      const lhX = ((900 - ((st.p1.dist * 0.25) % 1050)) + 1050) % 1050 - 75;
      ctx.beginPath();
      ctx.moveTo(lhX - 18, 105);
      ctx.lineTo(lhX - 10, 32);
      ctx.lineTo(lhX + 10, 32);
      ctx.lineTo(lhX + 18, 105);
      ctx.closePath();
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.stroke();

      const waveShift = st.p1.dist % 90;
      for (let ly = 135; ly <= 445; ly += 85) {
        for (let wx = -waveShift; wx < 920; wx += 90) {
          ctx.beginPath();
          ctx.moveTo(wx, ly);
          ctx.quadraticCurveTo(wx + 22, ly - 9, wx + 45, ly);
          ctx.strokeStyle = '#CBD5E1';
          ctx.lineWidth = 2.5;
          ctx.stroke();
        }
      }

      const finishScreenX = 170 + (st.goalDistance - st.p1.dist);
      if (finishScreenX < 940) {
        ctx.fillStyle = '#FACC15';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 3.5;
        ctx.fillRect(finishScreenX, 110, 14, 345);
        ctx.strokeRect(finishScreenX, 110, 14, 345);
      }

      for (const it of st.items) {
        if (it.hitP1 && (!isTwoPlayer || it.hitP2)) continue;
        const iy = LANE_YS[it.lane];
        if (it.kind === 'barrel') {
          ctx.fillStyle = '#B45309';
          ctx.strokeStyle = INK;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.roundRect(it.x - 16, iy - 16, 32, 32, 6);
          ctx.fill();
          ctx.stroke();
        } else if (it.kind === 'wind') {
          ctx.strokeStyle = '#06B6D4';
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.arc(it.x, iy, 18, 0, Math.PI * 1.4);
          ctx.stroke();
        } else {
          ctx.fillStyle = '#FACC15';
          ctx.strokeStyle = INK;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(it.x, iy, 14, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      }

      const drawBoat = (
        bx: number,
        by: number,
        sailColor: string,
        avatar: AvatarId | null,
        splash: number,
        label?: string
      ) => {
        ctx.save();
        ctx.translate(bx, by);
        if (splash > 0) ctx.rotate(Math.sin(splash * 0.6) * 0.14);
        ctx.beginPath();
        ctx.moveTo(-42, 6);
        ctx.lineTo(44, 6);
        ctx.lineTo(30, 26);
        ctx.lineTo(-30, 26);
        ctx.closePath();
        ctx.fillStyle = '#D97706';
        ctx.fill();
        ctx.lineWidth = 3.5;
        ctx.strokeStyle = INK;
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-8, 6);
        ctx.lineTo(-8, -42);
        ctx.lineTo(26, -10);
        ctx.closePath();
        ctx.fillStyle = sailColor;
        ctx.fill();
        ctx.stroke();
        if (avatar) {
          drawAvatarOnCanvas(
            ctx,
            avatar,
            -18,
            -10,
            44,
            avatar === selectedAvatar ? avatarImg : avatar === p2Avatar ? p2Img : null
          );
        }
        if (label) {
          ctx.fillStyle = INK;
          ctx.font = 'bold 12px Fredoka, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(label, 0, 42);
        }
        ctx.restore();
      };

      if (isTwoPlayer) {
        const p2X = Math.max(40, Math.min(820, 170 + (st.p2.dist - st.p1.dist)));
        drawBoat(p2X, st.p2.y, '#3B82F6', p2Avatar, st.p2.splashTimer, 'P2');
      } else {
        for (const r of st.rivals) {
          const rx = 170 + (r.dist - st.p1.dist);
          if (rx > -80 && rx < 960) {
            drawBoat(rx, LANE_YS[r.lane], r.color, null, 0);
          }
        }
      }

      drawBoat(170, st.p1.y, '#EF4444', selectedAvatar, st.p1.splashTimer, isTwoPlayer ? 'P1' : undefined);

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [
    isTwoPlayer,
    level,
    mods.hitRadiusBonus,
    mods.speedMultiplier,
    p2Avatar,
    selectedAvatar,
    avatarImg,
    p2Img,
    onComplete,
  ]);

  return (
    <GameShell
      game={game}
      level={level}
      playMode={playMode}
      selectedAvatar={selectedAvatar}
      customSprites={customSprites}
      scoreLabel={`Coins: ${coins} · Race: ${progressPct}%`}
      victoryData={victoryData}
      onExitToTown={onExit}
      onPlayAgain={resetGame}
      onNextLevel={onNextLevel}
    >
      <div className="p-3 sm:p-4 flex-1 flex flex-col gap-3 bg-white">
        <div className="relative w-full aspect-[15/8] bg-white ink-border-sm rounded-2xl overflow-hidden">
          <canvas
            ref={canvasRef}
            width={900}
            height={480}
            onPointerDown={(e) => {
              const canvas = canvasRef.current;
              if (!canvas) return;
              const rect = canvas.getBoundingClientRect();
              const clickY = ((e.clientY - rect.top) / rect.height) * canvas.height;
              if (clickY < stateRef.current.p1.y - 12) steerLane('p1', -1);
              else if (clickY > stateRef.current.p1.y + 12) steerLane('p1', 1);
            }}
            className="w-full h-full block cursor-pointer"
            data-testid="boat-race-canvas"
          />
        </div>

        <div className="bg-rose-50 ink-border-sm rounded-2xl p-3 flex flex-wrap items-center justify-between gap-2">
          <div className="font-display font-bold text-sm sm:text-base text-gray-900">
            {isTwoPlayer
              ? 'P1: W / S keys · P2: Up / Down arrows!'
              : 'Dodge barrels, ride cyan wind gusts, and grab gold coins!'}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => steerLane('p1', -1)}
              className="ink-btn bg-white hover:bg-yellow-100 rounded-xl px-3 py-2 font-display font-bold text-xs text-gray-900 cursor-pointer flex items-center gap-1"
              aria-label="Player 1 Steer Up"
            >
              <ArrowUp className="w-4 h-4" />
              {isTwoPlayer ? 'P1 Up' : 'Up'}
            </button>
            <button
              type="button"
              onClick={() => steerLane('p1', 1)}
              className="ink-btn bg-white hover:bg-yellow-100 rounded-xl px-3 py-2 font-display font-bold text-xs text-gray-900 cursor-pointer flex items-center gap-1"
              aria-label="Player 1 Steer Down"
            >
              <ArrowDown className="w-4 h-4" />
              {isTwoPlayer ? 'P1 Down' : 'Down'}
            </button>
            {isTwoPlayer && (
              <>
                <button
                  type="button"
                  onClick={() => steerLane('p2', -1)}
                  className="ink-btn bg-blue-200 hover:bg-blue-300 rounded-xl px-3 py-2 font-display font-bold text-xs text-gray-900 cursor-pointer flex items-center gap-1"
                  aria-label="Player 2 Steer Up"
                >
                  <ArrowUp className="w-4 h-4" />
                  P2 Up
                </button>
                <button
                  type="button"
                  onClick={() => steerLane('p2', 1)}
                  className="ink-btn bg-blue-200 hover:bg-blue-300 rounded-xl px-3 py-2 font-display font-bold text-xs text-gray-900 cursor-pointer flex items-center gap-1"
                  aria-label="Player 2 Steer Down"
                >
                  <ArrowDown className="w-4 h-4" />
                  P2 Down
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </GameShell>
  );
};
