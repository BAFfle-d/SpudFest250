import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  calculateLevelTokenReward,
  evaluateTossLanding,
  getAvatarGameModifiers,
} from '../../game/arcadeLogic';
import type { AvatarId, CustomSpritesMap, MiniGameDef } from '../../types/arcade';
import { getAvatarImageSrc } from '../../data/arcadeData';
import { soundManager } from '../../utils/sound';
import { useCustomImage } from '../../utils/useCustomImage';
import { GameShell } from '../GameShell';
import { drawAvatarOnCanvas } from '../artwork/AvatarArtwork';

interface SpudTossGameProps {
  game: MiniGameDef;
  level: number;
  selectedAvatar: AvatarId;
  customSprites: CustomSpritesMap;
  onComplete: (tokensEarned: number) => void;
  onExit: () => void;
  onNextLevel: () => void;
}

const INK = '#111827';
const TARGET_CFG = {
  holeX: 710,
  holeY: 315,
  holeRadius: 34,
  boardLeft: 625,
  boardRight: 795,
  boardTop: 255,
  boardBottom: 405,
};

export const SpudTossGame: React.FC<SpudTossGameProps> = ({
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
  const mods = getAvatarGameModifiers(selectedAvatar, 'spud_toss');

  // Level 1 is one tap: tap anywhere (or the big button) and the spud always
  // lands on the board. Tapping when the meter is near the middle lands it in the hole.
  const oneTapMode = level === 1;
  const startHint = oneTapMode
    ? 'Tap anywhere to toss your spud!'
    : 'Drag back from the spud OR tap Quick Toss!';
  const [score, setScore] = useState(0);
  const [tossesLeft, setTossesLeft] = useState(5);
  const [feedback, setFeedback] = useState(startHint);
  const [victoryData, setVictoryData] = useState<{
    title: string;
    subtitle: string;
    tokensEarned: number;
  } | null>(null);

  const stateRef = useRef({
    score: 0,
    tossesLeft: 5,
    ringY: 200,
    ringDir: 1,
    meterPos: 0.5,
    meterDir: 1,
    dragging: false,
    dragStart: { x: 165, y: 340 },
    dragCurr: { x: 165, y: 340 },
    bag: null as null | {
      x: number;
      y: number;
      vx: number;
      vy: number;
      passedRing: boolean;
      bounced: boolean;
      color: string;
    },
    confetti: [] as Array<{
      x: number;
      y: number;
      vx: number;
      vy: number;
      color: string;
      life: number;
    }>,
  });

  const resetGame = useCallback(() => {
    stateRef.current = {
      score: 0,
      tossesLeft: 5,
      ringY: 200,
      ringDir: 1,
      meterPos: 0.5,
      meterDir: 1,
      dragging: false,
      dragStart: { x: 165, y: 340 },
      dragCurr: { x: 165, y: 340 },
      bag: null,
      confetti: [],
    };
    setScore(0);
    setTossesLeft(5);
    setFeedback(startHint);
    setVictoryData(null);
  }, [startHint]);

  useEffect(() => {
    resetGame();
  }, [level, resetGame]);

  const launchBag = useCallback((vx: number, vy: number) => {
    const st = stateRef.current;
    if (st.bag || st.tossesLeft <= 0) return;
    soundManager.playToss();
    const colors = ['#EF4444', '#3B82F6', '#9333EA', '#22C55E', '#FACC15'];
    st.bag = {
      x: 165,
      y: 335,
      vx,
      vy,
      passedRing: false,
      bounced: false,
      color: colors[(5 - st.tossesLeft) % colors.length],
    };
    st.tossesLeft -= 1;
    setTossesLeft(st.tossesLeft);
  }, []);

  useEffect(() => {
    let rafId = 0;

    const tick = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const st = stateRef.current;
      const ringSpeed = 1.4 + level * 0.55;
      const meterSpeed = (oneTapMode ? 0.009 : 0.014 + level * 0.004) * mods.meterEase;

      st.ringY += st.ringDir * ringSpeed;
      if (st.ringY > 260) st.ringDir = -1;
      if (st.ringY < 110) st.ringDir = 1;

      st.meterPos += st.meterDir * meterSpeed;
      if (st.meterPos >= 1) {
        st.meterPos = 1;
        st.meterDir = -1;
      } else if (st.meterPos <= 0) {
        st.meterPos = 0;
        st.meterDir = 1;
      }

      if (st.bag) {
        const b = st.bag;
        b.x += b.vx;
        b.y += b.vy;
        b.vy += 0.36;

        if (!oneTapMode && !b.passedRing && Math.abs(b.x - 435) < 28 && Math.abs(b.y - st.ringY) < 42) {
          b.passedRing = true;
          soundManager.playCoin();
        }

        if (!b.bounced && b.vy > 0 && b.x > 350 && b.x < 465 && b.y >= 405 && b.y <= 432) {
          b.bounced = true;
          b.vy = -10.5;
          b.vx = Math.max(b.vx, 5.2);
          soundManager.playBounce();
        }

        const landedOnBoard =
          b.vy > 0 &&
          b.x >= TARGET_CFG.boardLeft &&
          b.x <= TARGET_CFG.boardRight &&
          b.y >= TARGET_CFG.holeY - 12;
        const landedOnGround = b.y >= 435 || b.x > 880;

        if (landedOnBoard || landedOnGround) {
          const outcome = evaluateTossLanding(
            b.x,
            landedOnBoard ? TARGET_CFG.holeY : b.y,
            {
              ...TARGET_CFG,
              holeRadius: TARGET_CFG.holeRadius + mods.hitRadiusBonus,
            },
            b.passedRing
          );
          st.score += outcome.points;
          setScore(st.score);

          if (outcome.result === 'hole') {
            soundManager.playChime();
            setFeedback(
              b.passedRing
                ? `RING + HOLE IN ONE! +${outcome.points} pts!`
                : `BULLSEYE SPUD HOLE! +${outcome.points} pts!`
            );
            const colors = ['#FACC15', '#EF4444', '#3B82F6', '#22C55E', '#9333EA'];
            for (let i = 0; i < 24; i++) {
              st.confetti.push({
                x: TARGET_CFG.holeX,
                y: TARGET_CFG.holeY,
                vx: (Math.random() - 0.5) * 8,
                vy: -Math.random() * 7 - 2,
                color: colors[i % colors.length],
                life: 1,
              });
            }
          } else if (outcome.result === 'board') {
            soundManager.playPop();
            setFeedback(`Nice board land! +${outcome.points} pt!`);
          } else {
            soundManager.playBounce();
            setFeedback('Landed in the grass! Aim a little softer or higher!');
          }

          st.bag = null;

          if (st.tossesLeft === 0) {
            const base = 4 + Math.min(4, Math.floor(st.score / 2));
            const earned = calculateLevelTokenReward(base, level, selectedAvatar, 'spud_toss');
            soundManager.playFanfare();
            setVictoryData({
              title: 'Carnival Toss Complete!',
              subtitle: `You scored ${st.score} points on Level ${level}!`,
              tokensEarned: earned,
            });
            onComplete(earned);
          }
        }
      }

      // Draw B&W Coloring-Book Fields Background
      ctx.clearRect(0, 0, 900, 480);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, 900, 480);

      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, 45);
      ctx.quadraticCurveTo(450, 85, 900, 45);
      ctx.stroke();
      for (let bx = 40; bx < 880; bx += 65) {
        ctx.beginPath();
        ctx.moveTo(bx, 58);
        ctx.lineTo(bx + 18, 92);
        ctx.lineTo(bx + 36, 58);
        ctx.closePath();
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.stroke();
      }

      ctx.beginPath();
      ctx.moveTo(0, 430);
      ctx.lineTo(900, 430);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(165, 430, 38, Math.PI, 0);
      ctx.stroke();

      // Bouncing Springboard Pad
      ctx.fillStyle = '#22C55E';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.roundRect(355, 412, 105, 18, 8);
      ctx.fill();
      ctx.stroke();

      // Moving 2x Bonus Ring (from Level 2)
      if (!oneTapMode) {
        ctx.beginPath();
        ctx.ellipse(435, st.ringY, 16, 40, 0, 0, Math.PI * 2);
        ctx.lineWidth = 7;
        ctx.strokeStyle = '#FACC15';
        ctx.stroke();
        ctx.lineWidth = 3;
        ctx.strokeStyle = INK;
        ctx.stroke();
        ctx.fillStyle = INK;
        ctx.font = 'bold 14px Fredoka, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('2X', 435, st.ringY - 46);
      }

      // Angled Cornhole Board
      ctx.beginPath();
      ctx.moveTo(615, 398);
      ctx.lineTo(795, 290);
      ctx.lineTo(820, 325);
      ctx.lineTo(640, 430);
      ctx.closePath();
      ctx.fillStyle = '#9333EA';
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = INK;
      ctx.stroke();

      ctx.beginPath();
      ctx.ellipse(TARGET_CFG.holeX, TARGET_CFG.holeY + 15, 28, 16, -0.45, 0, Math.PI * 2);
      ctx.fillStyle = '#FACC15';
      ctx.fill();
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = INK;
      ctx.stroke();

      // Power meter indicator above Quick Toss area
      ctx.fillStyle = '#F1F5F9';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(32, 145, 24, 150, 10);
      ctx.fill();
      ctx.stroke();
      const fillH = st.meterPos * 140;
      ctx.fillStyle = '#22C55E';
      ctx.beginPath();
      ctx.roundRect(36, 290 - fillH, 16, fillH, 6);
      ctx.fill();

      drawAvatarOnCanvas(ctx, selectedAvatar, 120, 385, 86, avatarImg);

      if (st.dragging && !st.bag) {
        const dx = st.dragStart.x - st.dragCurr.x;
        const dy = st.dragStart.y - st.dragCurr.y;
        const vx = Math.max(4, Math.min(18, dx * 0.14));
        const vy = Math.min(-4, Math.max(-18, dy * 0.14));
        for (let t = 1; t <= 12; t++) {
          const px = 165 + vx * t * 2.2;
          const py = 335 + vy * t * 2.2 + 0.5 * 0.36 * (t * 2.2) ** 2;
          ctx.beginPath();
          ctx.arc(px, py, 5, 0, Math.PI * 2);
          ctx.fillStyle = '#3B82F6';
          ctx.fill();
          ctx.lineWidth = 2;
          ctx.strokeStyle = INK;
          ctx.stroke();
        }
      }

      const bx = st.bag ? st.bag.x : 165;
      const by = st.bag ? st.bag.y : 335;
      ctx.beginPath();
      ctx.ellipse(bx, by, 18, 13, 0.2, 0, Math.PI * 2);
      ctx.fillStyle = st.bag ? st.bag.color : '#EF4444';
      ctx.fill();
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = INK;
      ctx.stroke();

      for (let i = st.confetti.length - 1; i >= 0; i--) {
        const c = st.confetti[i];
        c.x += c.vx;
        c.y += c.vy;
        c.vy += 0.2;
        c.life -= 0.02;
        if (c.life <= 0) {
          st.confetti.splice(i, 1);
          continue;
        }
        ctx.fillStyle = c.color;
        ctx.fillRect(c.x, c.y, 8, 8);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [selectedAvatar, avatarImg, level, oneTapMode, mods.hitRadiusBonus, mods.meterEase, onComplete]);

  /** Level 1 throw: always reaches the board; meter near the middle drops it in the hole. */
  const oneTapToss = () => {
    if (victoryData) return;
    const st = stateRef.current;
    // vx 7.2..8.6 with vy -12.6 lands at board x of about 662..758 (hole is 676..744)
    launchBag(7.2 + st.meterPos * 1.4, -12.6);
  };

  const quickToss = () => {
    if (oneTapMode) {
      oneTapToss();
      return;
    }
    const st = stateRef.current;
    const power = 0.75 + st.meterPos * 0.45;
    launchBag(11.4 * power, -12.6 * power);
  };

  const toCanvasCoords = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * canvas.width,
      y: ((clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  return (
    <GameShell
      game={game}
      level={level}
      selectedAvatar={selectedAvatar}
      customSprites={customSprites}
      scoreLabel={`Score: ${score} · Tosses: ${tossesLeft}`}
      victoryData={victoryData}
      onExitToTown={onExit}
      onPlayAgain={resetGame}
      onNextLevel={onNextLevel}
    >
      <div className="p-3 sm:p-4 flex-1 flex flex-col gap-3 bg-white">
        <div className="relative w-full aspect-[15/8] bg-white ink-border-sm rounded-2xl overflow-hidden touch-none">
          <canvas
            ref={canvasRef}
            width={900}
            height={480}
            onPointerDown={(e) => {
              if (victoryData || stateRef.current.bag || stateRef.current.tossesLeft <= 0) return;
              if (oneTapMode) {
                oneTapToss();
                return;
              }
              const pt = toCanvasCoords(e.clientX, e.clientY);
              stateRef.current.dragging = true;
              stateRef.current.dragStart = pt;
              stateRef.current.dragCurr = pt;
            }}
            onPointerMove={(e) => {
              if (!stateRef.current.dragging) return;
              stateRef.current.dragCurr = toCanvasCoords(e.clientX, e.clientY);
            }}
            onPointerUp={() => {
              const st = stateRef.current;
              if (!st.dragging) return;
              st.dragging = false;
              const dx = st.dragStart.x - st.dragCurr.x;
              const dy = st.dragStart.y - st.dragCurr.y;
              if (Math.hypot(dx, dy) > 15) {
                launchBag(Math.max(5, Math.min(18, dx * 0.14)), Math.min(-5, Math.max(-18, dy * 0.14)));
              }
            }}
            className={`w-full h-full block ${oneTapMode ? 'cursor-pointer' : 'cursor-grab active:cursor-grabbing'}`}
            data-testid="spud-toss-canvas"
          />
        </div>

        <div className="bg-purple-50 ink-border-sm rounded-2xl p-3 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="font-display font-bold text-base text-gray-900 text-center sm:text-left">
            {feedback}
          </div>
          <button
            type="button"
            disabled={tossesLeft <= 0 || Boolean(victoryData)}
            onClick={quickToss}
            className={`ink-btn bg-yellow-300 hover:bg-yellow-400 rounded-2xl font-display font-bold text-gray-900 cursor-pointer shrink-0 ${
              oneTapMode ? 'px-10 py-4 text-2xl' : 'px-6 py-2.5 text-lg'
            }`}
          >
            {oneTapMode ? 'Toss!' : 'Quick Toss!'}
          </button>
        </div>
      </div>
    </GameShell>
  );
};
