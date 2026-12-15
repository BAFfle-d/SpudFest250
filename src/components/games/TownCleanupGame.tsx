import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp } from 'lucide-react';
import {
  type ArenaRock,
  calculateLevelTokenReward,
  getAvatarGameModifiers,
  resolvePushableRocks,
} from '../../game/arcadeLogic';
import type { AvatarId, CustomSpritesMap, MiniGameDef } from '../../types/arcade';
import { getAvatarImageSrc } from '../../data/arcadeData';
import { soundManager } from '../../utils/sound';
import { useCustomImage } from '../../utils/useCustomImage';
import { GameShell } from '../GameShell';
import { drawAvatarOnCanvas } from '../artwork/AvatarArtwork';

interface TownCleanupGameProps {
  game: MiniGameDef;
  level: number;
  selectedAvatar: AvatarId;
  customSprites: CustomSpritesMap;
  onComplete: (tokensEarned: number) => void;
  onExit: () => void;
  onNextLevel: () => void;
}

const INK = '#111827';
const COLS = 9;
const ROWS = 5;
const TILE_W = 100;
const TILE_H = 96;

interface MessItem {
  id: number;
  x: number;
  y: number;
  kind: 'leaf' | 'bolt' | 'wrapper';
  cleaned: boolean;
}

interface StrollingFamily {
  x: number;
  y: number;
  vx: number;
  vy: number;
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  color: string;
  label: string;
}

function createLevelSetup(level: number) {
  const kinds: MessItem['kind'][] = ['leaf', 'bolt', 'wrapper'];
  const count = Math.min(16, 7 + level * 2); // Level 1: 9 items -> Level 5: 16 items
  const allSpots: [number, number][] = [
    [135, 130], [270, 145], [585, 145], [760, 135],
    [145, 240], [345, 240], [555, 240], [765, 240],
    [140, 345], [280, 355], [645, 345], [775, 350],
    [350, 420], [550, 420], [220, 420], [690, 420],
  ];
  const mess: MessItem[] = allSpots.slice(0, count).map(([x, y], idx) => ({
    id: idx,
    x,
    y,
    kind: kinds[idx % kinds.length],
    cleaned: false,
  }));

  // Levels 1-2 are tap-the-mess only: no rocks, no families, no clock.
  // Rocks and strolling families start at Level 3.
  const tapMode = level <= 2;
  const rockCount = tapMode ? 0 : Math.min(4, level - 1);
  const rockSpots: ArenaRock[] = [
    { x: 215, y: 140, radius: 24 },
    { x: 690, y: 140, radius: 24 },
    { x: 225, y: 345, radius: 24 },
    { x: 695, y: 345, radius: 24 },
  ].slice(0, rockCount);

  // Strolling Robotater families (never kill—just politely pause/nudge if bumped!)
  const families: StrollingFamily[] = tapMode ? [] : [
    {
      x: 240,
      y: 235,
      vx: 1.5 + level * 0.25,
      vy: 0,
      minX: 110,
      maxX: 790,
      minY: 235,
      maxY: 235,
      color: '#F59E0B',
      label: 'Badger Family',
    },
  ];
  if (level >= 4) {
    families.push({
      x: 450,
      y: 340,
      vx: 0,
      vy: 1.3 + level * 0.2,
      minX: 450,
      maxX: 450,
      minY: 130,
      maxY: 415,
      color: '#3B82F6',
      label: 'Bot Family',
    });
  }
  if (level >= 5) {
    families.push({
      x: 680,
      y: 380,
      vx: -(1.6 + level * 0.2),
      vy: 0,
      minX: 130,
      maxX: 780,
      minY: 380,
      maxY: 380,
      color: '#9333EA',
      label: 'Spud Family',
    });
  }

  return { mess, rocks: rockSpots, families };
}

export const TownCleanupGame: React.FC<TownCleanupGameProps> = ({
  game,
  level,
  selectedAvatar,
  customSprites,
  onComplete,
  onExit,
  onNextLevel,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const avatarImg = useCustomImage(getAvatarImageSrc(selectedAvatar, customSprites));
  const mods = getAvatarGameModifiers(selectedAvatar, 'town_cleanup');
  const tapMode = level <= 2;

  const [cleanedCount, setCleanedCount] = useState(0);
  const [totalMess, setTotalMess] = useState(() => createLevelSetup(level).mess.length);
  const [bonusSeconds, setBonusSeconds] = useState(45);
  const [excuseMessage, setExcuseMessage] = useState<string | null>(null);
  const [victoryData, setVictoryData] = useState<{
    title: string;
    subtitle: string;
    tokensEarned: number;
  } | null>(null);

  const makeInitialState = useCallback(() => {
    const setup = createLevelSetup(level);
    return {
      px: 450,
      py: 260,
      targetPt: null as null | { x: number; y: number },
      keys: new Set<string>(),
      mess: setup.mess,
      rocks: setup.rocks,
      families: setup.families,
      coloredTiles: new Set<string>(['4,2']),
      popups: [] as Array<{ x: number; y: number; life: number }>,
      bumpCooldown: 0,
      bonusTimer: 45,
      frameTick: 0,
      finished: false,
      /** Level 1-2: mess the kid tapped, cleaned on the next frame */
      pendingTaps: [] as number[],
    };
  }, [level]);

  const stateRef = useRef(makeInitialState());

  const resetGame = useCallback(() => {
    const next = makeInitialState();
    stateRef.current = next;
    setCleanedCount(0);
    setTotalMess(next.mess.length);
    setBonusSeconds(45);
    setExcuseMessage(null);
    setVictoryData(null);
  }, [makeInitialState]);

  useEffect(() => {
    resetGame();
  }, [level, resetGame]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'a', 's', 'd', 'W', 'A', 'S', 'D'].includes(
          e.key
        )
      ) {
        e.preventDefault();
        stateRef.current.targetPt = null;
        stateRef.current.keys.add(e.key.toLowerCase());
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      stateRef.current.keys.delete(e.key.toLowerCase());
    };
    const clearKeys = () => stateRef.current.keys.clear();

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', clearKeys);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', clearKeys);
    };
  }, []);

  useEffect(() => {
    let rafId = 0;

    const tick = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const st = stateRef.current;

      if (!st.finished) {
        st.frameTick += 1;
        if (!tapMode && st.frameTick % 60 === 0 && st.bonusTimer > 0) {
          st.bonusTimer = Math.max(0, st.bonusTimer - 1);
          setBonusSeconds(st.bonusTimer);
        }

        if (st.bumpCooldown > 0) {
          st.bumpCooldown -= 1;
          if (st.bumpCooldown === 0) setExcuseMessage(null);
        }

        const speed = 4.6 * mods.speedMultiplier * (st.bumpCooldown > 0 ? 0.55 : 1);
        let vx = 0;
        let vy = 0;
        if (st.keys.has('arrowleft') || st.keys.has('a')) vx -= speed;
        if (st.keys.has('arrowright') || st.keys.has('d')) vx += speed;
        if (st.keys.has('arrowup') || st.keys.has('w')) vy -= speed;
        if (st.keys.has('arrowdown') || st.keys.has('s')) vy += speed;

        if (vx === 0 && vy === 0 && st.targetPt) {
          const dx = st.targetPt.x - st.px;
          const dy = st.targetPt.y - st.py;
          const dist = Math.hypot(dx, dy);
          if (dist < 6) {
            st.targetPt = null;
          } else {
            vx = (dx / dist) * speed;
            vy = (dy / dist) * speed;
          }
        }

        const pushed = resolvePushableRocks(
          st.px + vx,
          st.py + vy,
          26,
          st.rocks,
          45,
          855,
          55,
          435
        );
        st.px = pushed.px;
        st.py = pushed.py;

        // Move strolling Robotater families gently
        for (const fam of st.families) {
          fam.x += fam.vx;
          fam.y += fam.vy;
          if (fam.x < fam.minX || fam.x > fam.maxX) fam.vx *= -1;
          if (fam.y < fam.minY || fam.y > fam.maxY) fam.vy *= -1;

          // Non-lethal polite family bump: withholds 3s from bonus clock!
          if (st.bumpCooldown === 0 && Math.hypot(fam.x - st.px, fam.y - st.py) < 42) {
            st.bumpCooldown = 45;
            st.bonusTimer = Math.max(0, st.bonusTimer - 3);
            setBonusSeconds(st.bonusTimer);
            setExcuseMessage(`"Excuse us, neighbor!" (-3s Bonus Clock)`);
            soundManager.playBounce();
          }
        }

        const col = Math.min(COLS - 1, Math.max(0, Math.floor(st.px / TILE_W)));
        const row = Math.min(ROWS - 1, Math.max(0, Math.floor(st.py / TILE_H)));
        st.coloredTiles.add(`${col},${row}`);

        const sweepRadius = 42 + mods.hitRadiusBonus;
        let newlyCleaned = 0;
        for (const id of st.pendingTaps) {
          const m = st.mess.find((item) => item.id === id);
          if (m && !m.cleaned) {
            m.cleaned = true;
            newlyCleaned += 1;
            soundManager.playSweep();
            st.popups.push({ x: m.x, y: m.y - 10, life: 1 });
          }
        }
        st.pendingTaps = [];
        for (const m of st.mess) {
          if (!m.cleaned && Math.hypot(m.x - st.px, m.y - st.py) < sweepRadius) {
            m.cleaned = true;
            newlyCleaned += 1;
            soundManager.playSweep();
            st.popups.push({ x: m.x, y: m.y - 10, life: 1 });
          }
        }

        if (newlyCleaned > 0) {
          const count = st.mess.filter((m) => m.cleaned).length;
          setCleanedCount(count);
          if (count >= st.mess.length) {
            st.finished = true;
            soundManager.playFanfare();
            const base = tapMode || st.bonusTimer >= 15 ? 7 : 5;
            const earned = calculateLevelTokenReward(base, level, selectedAvatar, 'town_cleanup');
            setVictoryData({
              title: 'Sparkling Clean Town!',
              subtitle: tapMode
                ? `You cleaned up all ${st.mess.length}!`
                : `Cleaned all ${st.mess.length} items with ${st.bonusTimer}s on the bonus clock!`,
              tokensEarned: earned,
            });
            onComplete(earned);
          }
        }
      }

      // Draw Tiles (B&W -> Full Color)
      ctx.clearRect(0, 0, 900, 480);
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          const isColored = st.coloredTiles.has(`${c},${r}`);
          const x = c * TILE_W;
          const y = r * TILE_H;
          if (isColored) {
            const isRoad = r === 2 || c === 4;
            ctx.fillStyle = isRoad ? '#FDE68A' : '#BBF7D0';
          } else {
            ctx.fillStyle = '#FFFFFF';
          }
          ctx.fillRect(x, y, TILE_W, TILE_H);
          ctx.strokeStyle = isColored ? '#86EFAC' : '#E2E8F0';
          ctx.lineWidth = 2;
          ctx.strokeRect(x, y, TILE_W, TILE_H);
        }
      }

      // Town Hall (matching book potato-glass atrium silhouette)
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.5;
      ctx.fillStyle = st.coloredTiles.has('4,0') ? '#FEF3C7' : '#FFFFFF';
      ctx.fillRect(388, 24, 124, 54);
      ctx.strokeRect(388, 24, 124, 54);
      ctx.beginPath();
      ctx.moveTo(382, 24);
      ctx.lineTo(450, 4);
      ctx.lineTo(518, 24);
      ctx.closePath();
      ctx.fillStyle = st.coloredTiles.has('4,0') ? '#EF4444' : '#FFFFFF';
      ctx.fill();
      ctx.stroke();
      // Potato-shaped glass atrium
      ctx.beginPath();
      ctx.ellipse(450, 56, 20, 21, 0, 0, Math.PI * 2);
      ctx.fillStyle = st.coloredTiles.has('4,0') ? '#38BDF8' : '#FFFFFF';
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = INK;
      ctx.font = 'bold 11px Fredoka, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('TOWN HALL', 450, 21);

      // Pushable Coloring-Book Boulders / Rocks
      for (const rk of st.rocks) {
        ctx.save();
        ctx.translate(rk.x, rk.y);
        ctx.fillStyle = '#CBD5E1';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(0, 0, rk.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-8, -6);
        ctx.lineTo(6, -10);
        ctx.lineTo(10, 4);
        ctx.stroke();
        ctx.restore();
      }

      // Mess items
      for (const m of st.mess) {
        if (m.cleaned) continue;
        ctx.save();
        ctx.translate(m.x, m.y);
        ctx.strokeStyle = INK;
        ctx.lineWidth = 3;
        if (m.kind === 'leaf') {
          ctx.beginPath();
          ctx.ellipse(0, 0, 14, 9, 0.4, 0, Math.PI * 2);
          ctx.fillStyle = '#F97316';
          ctx.fill();
          ctx.stroke();
        } else if (m.kind === 'bolt') {
          ctx.fillStyle = '#94A3B8';
          ctx.fillRect(-10, -7, 20, 14);
          ctx.strokeRect(-10, -7, 20, 14);
        } else {
          ctx.fillStyle = '#EF4444';
          ctx.beginPath();
          ctx.arc(0, 0, 11, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();
      }

      // Strolling Robotater Families (Parent + Little Kid walking together!)
      for (const fam of st.families) {
        ctx.save();
        ctx.translate(fam.x, fam.y);
        ctx.strokeStyle = INK;
        ctx.lineWidth = 3;
        // Parent
        ctx.fillStyle = fam.color;
        ctx.beginPath();
        ctx.arc(-10, 0, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Child walking beside parent
        ctx.fillStyle = '#FDE047';
        ctx.beginPath();
        ctx.arc(14, 4, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Eyes
        ctx.fillStyle = INK;
        ctx.beginPath();
        ctx.arc(-14, -3, 2.5, 0, Math.PI * 2);
        ctx.arc(-6, -3, 2.5, 0, Math.PI * 2);
        ctx.arc(11, 2, 2, 0, Math.PI * 2);
        ctx.arc(17, 2, 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      drawAvatarOnCanvas(ctx, selectedAvatar, st.px, st.py, 72, avatarImg);

      for (let i = st.popups.length - 1; i >= 0; i--) {
        const p = st.popups[i];
        p.y -= 1.2;
        p.life -= 0.03;
        if (p.life <= 0) {
          st.popups.splice(i, 1);
          continue;
        }
        ctx.fillStyle = '#FACC15';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [level, tapMode, mods.hitRadiusBonus, mods.speedMultiplier, selectedAvatar, avatarImg, onComplete]);

  const nudge = (dx: number, dy: number) => {
    stateRef.current.targetPt = {
      x: Math.max(45, Math.min(855, stateRef.current.px + dx)),
      y: Math.max(55, Math.min(435, stateRef.current.py + dy)),
    };
  };

  return (
    <GameShell
      game={game}
      level={level}
      selectedAvatar={selectedAvatar}
      customSprites={customSprites}
      scoreLabel={
        tapMode
          ? `Cleaned: ${cleanedCount}/${totalMess}`
          : `Cleaned: ${cleanedCount}/${totalMess} · Clock: ${bonusSeconds}s`
      }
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
              const pt = {
                x: ((e.clientX - rect.left) / rect.width) * canvas.width,
                y: ((e.clientY - rect.top) / rect.height) * canvas.height,
              };
              if (tapMode) {
                // Tap a leaf, bolt or wrapper to clean it. Generous tap zone for small fingers.
                const st = stateRef.current;
                let nearest: { id: number; d: number } | null = null;
                for (const m of st.mess) {
                  if (m.cleaned) continue;
                  const d = Math.hypot(m.x - pt.x, m.y - pt.y);
                  if (d < 60 && (!nearest || d < nearest.d)) nearest = { id: m.id, d };
                }
                if (nearest) st.pendingTaps.push(nearest.id);
                // Your pal rolls over to help, just for fun
                st.targetPt = pt;
                return;
              }
              stateRef.current.targetPt = pt;
            }}
            className="w-full h-full block cursor-pointer"
            data-testid="town-cleanup-canvas"
          />
          {excuseMessage && (
            <div className="absolute top-3 left-1/2 -translate-x-1/2 bg-yellow-200 ink-border-sm rounded-xl px-4 py-1.5 font-display font-bold text-sm text-gray-900 shadow-md">
              {excuseMessage}
            </div>
          )}
        </div>

        <div className="bg-emerald-50 ink-border-sm rounded-2xl p-3 flex flex-wrap items-center justify-between gap-2">
          <div className="font-display font-bold text-sm sm:text-base text-gray-900">
            {tapMode
              ? 'Tap every leaf, bolt and wrapper to clean it up!'
              : 'Push gray rocks aside and steer around strolling families!'}
          </div>
          <div className={`flex items-center gap-1.5 ${tapMode ? 'hidden' : ''}`}>
            <button type="button" onClick={() => nudge(-70, 0)} className="ink-btn bg-white rounded-xl p-2 cursor-pointer" aria-label="Move Left">
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button type="button" onClick={() => nudge(0, -70)} className="ink-btn bg-white rounded-xl p-2 cursor-pointer" aria-label="Move Up">
              <ArrowUp className="w-4 h-4" />
            </button>
            <button type="button" onClick={() => nudge(0, 70)} className="ink-btn bg-white rounded-xl p-2 cursor-pointer" aria-label="Move Down">
              <ArrowDown className="w-4 h-4" />
            </button>
            <button type="button" onClick={() => nudge(70, 0)} className="ink-btn bg-white rounded-xl p-2 cursor-pointer" aria-label="Move Right">
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </GameShell>
  );
};
