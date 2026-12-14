import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Feather } from 'lucide-react';
import { calculateLevelTokenReward } from '../../game/arcadeLogic';
import type { AvatarId, CustomSpritesMap, MiniGameDef } from '../../types/arcade';
import { soundManager } from '../../utils/sound';
import { GameShell } from '../GameShell';

interface BalloonFlapGameProps {
  game: MiniGameDef;
  level: number;
  selectedAvatar: AvatarId;
  customSprites: CustomSpritesMap;
  onComplete: (tokensEarned: number) => void;
  onExit: () => void;
  onNextLevel: () => void;
}

const INK = '#111827';

export const BalloonFlapGame: React.FC<BalloonFlapGameProps> = ({
  game,
  level,
  selectedAvatar,
  customSprites,
  onComplete,
  onExit,
  onNextLevel,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const goalBalloons = 6 + level * 2; // Level 1: 8 -> Level 5: 16
  const [balloons, setBalloons] = useState(0);
  const [victoryData, setVictoryData] = useState<{
    title: string;
    subtitle: string;
    tokensEarned: number;
  } | null>(null);

  const stateRef = useRef({
    birdY: 220,
    birdVy: 0,
    flapAnim: 0,
    bounceTimer: 0,
    balloons: 0,
    scroll: 0,
    tick: 0,
    finished: false,
    items: [] as Array<{
      x: number;
      y: number;
      kind: 'balloon' | 'cloud' | 'ring';
      color: string;
      collected: boolean;
    }>,
  });

  const resetGame = useCallback(() => {
    stateRef.current = {
      birdY: 220,
      birdVy: 0,
      flapAnim: 0,
      bounceTimer: 0,
      balloons: 0,
      scroll: 0,
      tick: 0,
      finished: false,
      items: [],
    };
    setBalloons(0);
    setVictoryData(null);
  }, []);

  useEffect(() => {
    resetGame();
  }, [level, resetGame]);

  const doFlap = useCallback(() => {
    const st = stateRef.current;
    if (st.finished) return;
    st.birdVy = -5.6;
    st.flapAnim = 12;
    soundManager.playFlap();
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.key === 'ArrowUp') {
        e.preventDefault();
        doFlap();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [doFlap]);

  useEffect(() => {
    let rafId = 0;

    const tick = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const st = stateRef.current;
      const scrollSpeed = 2.9 + level * 0.35;

      if (!st.finished) {
        st.tick += 1;
        st.scroll += scrollSpeed;
        st.birdVy += 0.22;
        st.birdVy = Math.max(-7, Math.min(5.5, st.birdVy));
        st.birdY += st.birdVy;

        if (st.flapAnim > 0) st.flapAnim -= 1;
        if (st.bounceTimer > 0) st.bounceTimer -= 1;

        if (st.birdY < 48) {
          st.birdY = 48;
          st.birdVy = 1;
        }
        if (st.birdY > 415) {
          st.birdY = 415;
          st.birdVy = -4.2;
          soundManager.playBounce();
        }

        const spawnEvery = Math.max(30, 52 - level * 4);
        if (st.tick % spawnEvery === 0) {
          const colors = ['#EF4444', '#FACC15', '#3B82F6', '#9333EA', '#22C55E'];
          const cloudChance = Math.min(0.32, 0.08 + level * 0.05);
          const roll = Math.random();
          if (roll < cloudChance) {
            st.items.push({
              x: 940,
              y: 110 + Math.random() * 250,
              kind: 'cloud',
              color: '#E2E8F0',
              collected: false,
            });
          } else if (roll < cloudChance + 0.2) {
            st.items.push({
              x: 940,
              y: 120 + Math.random() * 220,
              kind: 'ring',
              color: '#FACC15',
              collected: false,
            });
          } else {
            st.items.push({
              x: 940,
              y: 90 + Math.random() * 270,
              kind: 'balloon',
              color: colors[Math.floor(Math.random() * colors.length)],
              collected: false,
            });
          }
        }

        for (let i = st.items.length - 1; i >= 0; i--) {
          const it = st.items[i];
          it.x -= scrollSpeed + 0.4;

          if (!it.collected && Math.hypot(it.x - 190, it.y - st.birdY) < 46) {
            if (it.kind === 'balloon' || it.kind === 'ring') {
              it.collected = true;
              const add = it.kind === 'ring' ? 2 : 1;
              st.balloons += add;
              setBalloons(st.balloons);
              soundManager.playPop();
              if (st.balloons >= goalBalloons) {
                st.finished = true;
                const earned = calculateLevelTokenReward(6, level, selectedAvatar, 'balloon_flap');
                soundManager.playFanfare();
                setVictoryData({
                  title: 'Breezy Sky Champion!',
                  subtitle: `Popped ${goalBalloons} balloons over The Bay on Level ${level}!`,
                  tokensEarned: earned,
                });
                onComplete(earned);
              }
            } else if (st.bounceTimer === 0) {
              st.bounceTimer = 25;
              st.birdVy = st.birdY > it.y ? 3.5 : -4.5;
              soundManager.playBounce();
            }
          }

          if (it.x < -70 || it.collected) {
            st.items.splice(i, 1);
          }
        }
      }

      ctx.clearRect(0, 0, 900, 480);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, 900, 480);

      ctx.strokeStyle = '#94A3B8';
      ctx.lineWidth = 2.5;
      const shift = st.scroll % 160;
      for (let wx = -shift; wx < 950; wx += 160) {
        ctx.beginPath();
        ctx.moveTo(wx, 455);
        ctx.quadraticCurveTo(wx + 40, 438, wx + 80, 455);
        ctx.quadraticCurveTo(wx + 120, 470, wx + 160, 455);
        ctx.stroke();
      }

      for (const it of st.items) {
        if (it.kind === 'balloon') {
          ctx.beginPath();
          ctx.moveTo(it.x, it.y + 18);
          ctx.lineTo(it.x, it.y + 42);
          ctx.strokeStyle = INK;
          ctx.lineWidth = 2.5;
          ctx.stroke();

          ctx.beginPath();
          ctx.ellipse(it.x, it.y, 18, 22, 0, 0, Math.PI * 2);
          ctx.fillStyle = it.color;
          ctx.fill();
          ctx.lineWidth = 3.5;
          ctx.strokeStyle = INK;
          ctx.stroke();
        } else if (it.kind === 'ring') {
          ctx.beginPath();
          ctx.ellipse(it.x, it.y, 18, 44, 0, 0, Math.PI * 2);
          ctx.lineWidth = 8;
          ctx.strokeStyle = '#FACC15';
          ctx.stroke();
          ctx.lineWidth = 3;
          ctx.strokeStyle = INK;
          ctx.stroke();
        } else {
          ctx.fillStyle = '#E2E8F0';
          ctx.strokeStyle = INK;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(it.x - 16, it.y, 18, 0, Math.PI * 2);
          ctx.arc(it.x + 16, it.y, 18, 0, Math.PI * 2);
          ctx.arc(it.x, it.y - 12, 22, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      }

      ctx.save();
      ctx.translate(190, st.birdY);
      if (st.bounceTimer > 0) ctx.rotate(Math.sin(st.bounceTimer * 0.5) * 0.15);
      ctx.fillStyle = '#D97706';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(-24, 18, 46, 24, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#F9A8D4';
      ctx.beginPath();
      ctx.arc(-6, 14, 9, Math.PI, 0);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FCD34D';
      ctx.beginPath();
      ctx.arc(10, 14, 9, Math.PI, 0);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.ellipse(0, -6, 30, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      const wingY = st.flapAnim > 0 ? -18 : -4;
      ctx.fillStyle = '#BAE6FD';
      ctx.beginPath();
      ctx.ellipse(-6, wingY, 18, 10, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.moveTo(24, -12);
      ctx.lineTo(50, -4);
      ctx.quadraticCurveTo(36, 8, 22, 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.arc(18, -11, 3, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [goalBalloons, level, selectedAvatar, onComplete]);

  return (
    <GameShell
      game={game}
      level={level}
      selectedAvatar={selectedAvatar}
      customSprites={customSprites}
      scoreLabel={`Balloons: ${balloons} / ${goalBalloons}`}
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
            onPointerDown={doFlap}
            className="w-full h-full block cursor-pointer"
            data-testid="balloon-flap-canvas"
          />
        </div>

        <div className="bg-cyan-50 ink-border-sm rounded-2xl p-3 flex items-center justify-between gap-3">
          <div className="font-display font-bold text-sm sm:text-base text-gray-900">
            Tap anywhere or press Spacebar to flap gently and pop {goalBalloons} balloons!
          </div>
          <button
            type="button"
            onClick={doFlap}
            className="ink-btn bg-yellow-300 hover:bg-yellow-400 rounded-2xl px-5 py-2.5 font-display font-bold text-base text-gray-900 cursor-pointer flex items-center gap-1.5 shrink-0"
          >
            <Feather className="w-5 h-5" />
            Flap!
          </button>
        </div>
      </div>
    </GameShell>
  );
};
