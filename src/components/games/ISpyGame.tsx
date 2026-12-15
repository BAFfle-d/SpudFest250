import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Lightbulb } from 'lucide-react';
import {
  calculateLevelTokenReward,
  getAvatarGameModifiers,
  pickRandomizedIds,
} from '../../game/arcadeLogic';
import type { AvatarId, CustomSpritesMap, MiniGameDef } from '../../types/arcade';
import { soundManager } from '../../utils/sound';
import { GameShell } from '../GameShell';
import { AvatarArtwork } from '../artwork/AvatarArtwork';

interface ISpyGameProps {
  game: MiniGameDef;
  level: number;
  selectedAvatar: AvatarId;
  customSprites: CustomSpritesMap;
  onComplete: (tokensEarned: number) => void;
  onExit: () => void;
  onNextLevel: () => void;
}

interface HiddenItemDef {
  id: string;
  label: string;
  color: string;
  draw: (ctx: CanvasRenderingContext2D, colored: boolean) => void;
}

interface PlacedHiddenItem extends HiddenItemDef {
  x: number;
  y: number;
}

const INK = '#111827';

// 14 charming scenic anchor spots across open areas of Robotater Town so items sit cleanly without clashing!
const SCENIC_SPOTS: Array<{ x: number; y: number }> = [
  { x: 105, y: 150 },
  { x: 325, y: 112 },
  { x: 605, y: 112 },
  { x: 855, y: 122 },
  { x: 92, y: 292 },
  { x: 318, y: 280 },
  { x: 525, y: 295 },
  { x: 738, y: 288 },
  { x: 855, y: 292 },
  { x: 115, y: 465 },
  { x: 320, y: 455 },
  { x: 515, y: 458 },
  { x: 678, y: 394 },
  { x: 848, y: 396 },
];

function createItemCatalog(): HiddenItemDef[] {
  return [
    {
      id: 'golden_potato',
      label: 'Golden Potato',
      color: '#FACC15',
      draw: (ctx, colored) => {
        ctx.beginPath();
        ctx.ellipse(0, 0, 21, 15, -0.2, 0, Math.PI * 2);
        ctx.fillStyle = colored ? '#FACC15' : '#FFFFFF';
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = INK;
        ctx.stroke();
        ctx.fillStyle = INK;
        ctx.beginPath();
        ctx.arc(-6, -3, 2.2, 0, Math.PI * 2);
        ctx.arc(7, 4, 2.2, 0, Math.PI * 2);
        ctx.arc(1, -5, 1.8, 0, Math.PI * 2);
        ctx.fill();
      },
    },
    {
      id: 'tiny_gear',
      label: 'Brass Gear',
      color: '#3B82F6',
      draw: (ctx, colored) => {
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI) / 4;
          ctx.lineTo(Math.cos(a) * 17, Math.sin(a) * 17);
          ctx.lineTo(Math.cos(a + 0.22) * 11, Math.sin(a + 0.22) * 11);
        }
        ctx.closePath();
        ctx.fillStyle = colored ? '#3B82F6' : '#FFFFFF';
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = INK;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
        ctx.fillStyle = colored ? '#FEF08A' : '#FFFFFF';
        ctx.fill();
        ctx.stroke();
      },
    },
    {
      id: 'pirate_hat',
      label: 'Pirate Tricorn',
      color: '#EF4444',
      draw: (ctx, colored) => {
        ctx.beginPath();
        ctx.moveTo(-22, 10);
        ctx.quadraticCurveTo(0, -24, 22, 10);
        ctx.closePath();
        ctx.fillStyle = colored ? '#EF4444' : '#FFFFFF';
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = INK;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, -1, 4.5, 0, Math.PI * 2);
        ctx.fillStyle = colored ? '#FACC15' : '#FFFFFF';
        ctx.fill();
        ctx.stroke();
      },
    },
    {
      id: 'acorn',
      label: 'Oak Acorn',
      color: '#D97706',
      draw: (ctx, colored) => {
        ctx.beginPath();
        ctx.ellipse(0, 5, 11, 13, 0, 0, Math.PI * 2);
        ctx.fillStyle = colored ? '#F59E0B' : '#FFFFFF';
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = INK;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, -4, 13, Math.PI, 0);
        ctx.closePath();
        ctx.fillStyle = colored ? '#92400E' : '#FFFFFF';
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, -17);
        ctx.lineTo(2, -23);
        ctx.stroke();
      },
    },
    {
      id: 'rubber_duck',
      label: 'Rubber Duck',
      color: '#FACC15',
      draw: (ctx, colored) => {
        ctx.beginPath();
        ctx.ellipse(0, 5, 15, 11, 0, 0, Math.PI * 2);
        ctx.fillStyle = colored ? '#FACC15' : '#FFFFFF';
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = INK;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(8, -7, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(16, -7);
        ctx.lineTo(25, -4);
        ctx.lineTo(16, -1);
        ctx.closePath();
        ctx.fillStyle = colored ? '#F97316' : '#FFFFFF';
        ctx.fill();
        ctx.stroke();
      },
    },
    {
      id: 'propeller_cap',
      label: 'Propeller Cap',
      color: '#9333EA',
      draw: (ctx, colored) => {
        ctx.beginPath();
        ctx.arc(0, 5, 15, Math.PI, 0);
        ctx.closePath();
        ctx.fillStyle = colored ? '#9333EA' : '#FFFFFF';
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = INK;
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, -10);
        ctx.lineTo(0, -15);
        ctx.moveTo(-14, -15);
        ctx.lineTo(14, -15);
        ctx.lineWidth = 3.5;
        ctx.strokeStyle = colored ? '#EF4444' : INK;
        ctx.stroke();
      },
    },
    {
      id: 'star_badge',
      label: 'Sheriff Star',
      color: '#22C55E',
      draw: (ctx, colored) => {
        ctx.beginPath();
        for (let i = 0; i < 10; i++) {
          const r = i % 2 === 0 ? 17 : 8;
          const a = (i * Math.PI) / 5 - Math.PI / 2;
          if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
          else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        ctx.closePath();
        ctx.fillStyle = colored ? '#22C55E' : '#FFFFFF';
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = INK;
        ctx.stroke();
      },
    },
    {
      id: 'spyglass',
      label: 'Spyglass',
      color: '#06B6D4',
      draw: (ctx, colored) => {
        ctx.save();
        ctx.rotate(-0.35);
        ctx.beginPath();
        ctx.rect(-18, -6, 36, 12);
        ctx.fillStyle = colored ? '#FACC15' : '#FFFFFF';
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = INK;
        ctx.stroke();
        ctx.beginPath();
        ctx.rect(10, -7, 9, 14);
        ctx.fillStyle = colored ? '#22D3EE' : '#FFFFFF';
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      },
    },
    {
      id: 'anchor',
      label: 'Bay Anchor',
      color: '#0EA5E9',
      draw: (ctx, colored) => {
        ctx.strokeStyle = colored ? '#0284C7' : INK;
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(0, -14);
        ctx.lineTo(0, 14);
        ctx.moveTo(-10, -7);
        ctx.lineTo(10, -7);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 4, 13, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, -16, 4, 0, Math.PI * 2);
        ctx.fillStyle = colored ? '#FACC15' : '#FFFFFF';
        ctx.fill();
        ctx.stroke();
      },
    },
    {
      id: 'teacup',
      label: 'Diner Mug',
      color: '#EC4899',
      draw: (ctx, colored) => {
        ctx.beginPath();
        ctx.roundRect(-13, -10, 22, 22, 5);
        ctx.fillStyle = colored ? '#EC4899' : '#FFFFFF';
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = INK;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(11, 1, 6, -Math.PI / 2, Math.PI / 2);
        ctx.stroke();
      },
    },
    {
      id: 'strawberry',
      label: 'Wild Berry',
      color: '#F43F5E',
      draw: (ctx, colored) => {
        ctx.beginPath();
        ctx.moveTo(0, 16);
        ctx.quadraticCurveTo(-15, 4, -10, -8);
        ctx.quadraticCurveTo(0, -13, 10, -8);
        ctx.quadraticCurveTo(15, 4, 0, 16);
        ctx.closePath();
        ctx.fillStyle = colored ? '#F43F5E' : '#FFFFFF';
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = INK;
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-8, -10);
        ctx.lineTo(0, -15);
        ctx.lineTo(8, -10);
        ctx.strokeStyle = colored ? '#22C55E' : INK;
        ctx.stroke();
      },
    },
    {
      id: 'paintbrush',
      label: 'Paintbrush',
      color: '#F97316',
      draw: (ctx, colored) => {
        ctx.save();
        ctx.rotate(-0.5);
        ctx.fillStyle = colored ? '#D97706' : '#FFFFFF';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(-20, -4, 24, 8, 3);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = colored ? '#3B82F6' : '#FFFFFF';
        ctx.beginPath();
        ctx.moveTo(4, -6);
        ctx.lineTo(18, 0);
        ctx.lineTo(4, 6);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      },
    },
  ];
}

function generateRandomizedBoard(level: number) {
  const catalog = createItemCatalog();
  const shuffledSpots = pickRandomizedIds(SCENIC_SPOTS, catalog.length);
  const placed: PlacedHiddenItem[] = catalog.map((item, idx) => ({
    ...item,
    x: shuffledSpots[idx].x,
    y: shuffledSpots[idx].y,
  }));
  const targetCount = Math.min(10, 3 + level); // Level 1: 4 items -> Level 5: 8 items
  const targets = pickRandomizedIds(
    placed.map((p) => p.id),
    targetCount
  );
  return { placed, targets };
}

export const ISpyGame: React.FC<ISpyGameProps> = ({
  game,
  level,
  selectedAvatar,
  customSprites,
  onComplete,
  onExit,
  onNextLevel,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [board, setBoard] = useState(() => generateRandomizedBoard(level));
  const [foundIds, setFoundIds] = useState<string[]>([]);
  const [hintId, setHintId] = useState<string | null>(null);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [victoryData, setVictoryData] = useState<{
    title: string;
    subtitle: string;
    tokensEarned: number;
  } | null>(null);
  const particlesRef = useRef<
    Array<{ x: number; y: number; vx: number; vy: number; color: string; life: number }>
  >([]);
  const pulseRef = useRef(0);

  const mods = getAvatarGameModifiers(selectedAvatar, 'i_spy');

  const resetGame = useCallback(() => {
    setBoard(generateRandomizedBoard(level));
    setFoundIds([]);
    setHintId(null);
    setHintsUsed(0);
    setVictoryData(null);
    particlesRef.current = [];
  }, [level]);

  useEffect(() => {
    resetGame();
  }, [level, resetGame]);

  const activeTargets = board.targets
    .filter((id) => !foundIds.includes(id))
    .slice(0, 3)
    .map((id) => board.placed.find((it) => it.id === id)!)
    .filter(Boolean);

  useEffect(() => {
    let rafId = 0;
    const render = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      pulseRef.current += 0.08;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Crisp storybook paper
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, 900, 500);

      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';

      // Distant hills & sun
      ctx.beginPath();
      ctx.arc(82, 70, 28, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        ctx.beginPath();
        ctx.moveTo(82 + Math.cos(a) * 34, 70 + Math.sin(a) * 34);
        ctx.lineTo(82 + Math.cos(a) * 44, 70 + Math.sin(a) * 44);
        ctx.stroke();
      }

      ctx.beginPath();
      ctx.moveTo(0, 255);
      ctx.quadraticCurveTo(210, 185, 440, 245);
      ctx.quadraticCurveTo(680, 305, 900, 225);
      ctx.stroke();

      // Detailed Storybook Clouds
      const drawCloud = (cx: number, cy: number) => {
        ctx.beginPath();
        ctx.arc(cx - 26, cy, 18, Math.PI * 0.5, Math.PI * 1.5);
        ctx.arc(cx, cy - 13, 24, Math.PI, 0);
        ctx.arc(cx + 26, cy, 18, Math.PI * 1.5, Math.PI * 0.5);
        ctx.closePath();
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.stroke();
      };
      drawCloud(220, 68);
      drawCloud(505, 55);
      drawCloud(765, 76);

      // The Great Tree with bark lines, hollow, and hanging lantern
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.rect(185, 195, 42, 130);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(198, 220);
      ctx.lineTo(198, 290);
      ctx.moveTo(214, 240);
      ctx.lineTo(214, 305);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(206, 270, 9, 13, 0, 0, Math.PI * 2);
      ctx.stroke();
      // Canopy clusters
      for (const [cx, cy, r] of [
        [206, 152, 68],
        [156, 175, 44],
        [256, 175, 44],
        [206, 112, 42],
      ]) {
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // Official Book Town Hall: Columns, Clock Pediment, Rooster Weathervane & Potato-Shaped Glass Atrium
      ctx.fillStyle = '#FFFFFF';
      // Main wings
      ctx.beginPath();
      ctx.rect(352, 186, 174, 114);
      ctx.fill();
      ctx.stroke();
      // Left & right wing windows
      ctx.strokeRect(364, 212, 18, 28);
      ctx.strokeRect(496, 212, 18, 28);
      // Cupola & Rooster Weathervane
      ctx.beginPath();
      ctx.rect(421, 94, 36, 26);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(439, 94, 18, Math.PI, 0);
      ctx.fill();
      ctx.stroke();
      // Rooster silhouette on cupola
      ctx.beginPath();
      ctx.moveTo(439, 76);
      ctx.lineTo(439, 64);
      ctx.arc(439, 60, 7, 0, Math.PI * 2);
      ctx.stroke();
      // Triangular Roof Pediment
      ctx.beginPath();
      ctx.moveTo(358, 176);
      ctx.lineTo(439, 116);
      ctx.lineTo(520, 176);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Clockface in pediment
      ctx.beginPath();
      ctx.arc(439, 142, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(439, 142);
      ctx.lineTo(439, 132);
      ctx.moveTo(439, 142);
      ctx.lineTo(447, 142);
      ctx.stroke();
      // TOWN HALL Sign
      ctx.fillStyle = INK;
      ctx.font = 'bold 11px Fredoka, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('TOWN HALL', 439, 170);
      // Tall flanking columns
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(386, 176, 14, 124);
      ctx.strokeRect(386, 176, 14, 124);
      ctx.fillRect(478, 176, 14, 124);
      ctx.strokeRect(478, 176, 14, 124);
      // Potato-shaped Glass Atrium & Double Doors
      ctx.beginPath();
      ctx.moveTo(439, 182);
      ctx.bezierCurveTo(466, 182, 474, 212, 475, 240);
      ctx.bezierCurveTo(476, 276, 464, 300, 439, 300);
      ctx.bezierCurveTo(414, 300, 402, 276, 403, 240);
      ctx.bezierCurveTo(404, 212, 412, 182, 439, 182);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Glass grid ribs inside potato atrium
      ctx.beginPath();
      ctx.moveTo(439, 182);
      ctx.lineTo(439, 260);
      ctx.moveTo(408, 222);
      ctx.quadraticCurveTo(439, 216, 470, 222);
      ctx.moveTo(404, 246);
      ctx.quadraticCurveTo(439, 240, 474, 246);
      ctx.stroke();
      // Double doors
      ctx.beginPath();
      ctx.roundRect(421, 260, 36, 40, [14, 14, 0, 0]);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(439, 260);
      ctx.lineTo(439, 300);
      ctx.stroke();


      // Spud Diner with Striped Awning & Roof Potato Sign
      ctx.beginPath();
      ctx.rect(552, 205, 144, 98);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(540, 205);
      ctx.lineTo(708, 205);
      ctx.lineTo(695, 174);
      ctx.lineTo(553, 174);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      for (let sx = 568; sx < 692; sx += 24) {
        ctx.beginPath();
        ctx.moveTo(sx, 174);
        ctx.lineTo(sx - 6, 205);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.ellipse(624, 154, 24, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeRect(570, 224, 52, 34);
      ctx.strokeRect(640, 224, 36, 79);

      // Bay Lighthouse & Sailboat
      ctx.beginPath();
      ctx.moveTo(775, 250);
      ctx.lineTo(784, 155);
      ctx.lineTo(806, 155);
      ctx.lineTo(815, 250);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeRect(782, 138, 26, 17);
      // Sailboat on Bay
      ctx.beginPath();
      ctx.moveTo(735, 395);
      ctx.lineTo(795, 395);
      ctx.lineTo(782, 412);
      ctx.lineTo(748, 412);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(765, 395);
      ctx.lineTo(765, 355);
      ctx.lineTo(792, 388);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Winding Cobblestone Road & Picket Fence
      ctx.beginPath();
      ctx.moveTo(0, 385);
      ctx.quadraticCurveTo(320, 318, 605, 380);
      ctx.lineTo(605, 500);
      ctx.lineTo(0, 500);
      ctx.stroke();

      // Dashed road centerline
      ctx.save();
      ctx.setLineDash([14, 12]);
      ctx.beginPath();
      ctx.moveTo(20, 440);
      ctx.quadraticCurveTo(310, 378, 565, 440);
      ctx.stroke();
      ctx.restore();

      for (let fx = 36; fx <= 256; fx += 36) {
        ctx.beginPath();
        ctx.moveTo(fx, 384);
        ctx.lineTo(fx, 344);
        ctx.lineTo(fx + 8, 334);
        ctx.lineTo(fx + 16, 344);
        ctx.lineTo(fx + 16, 384);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }

      // Bay shoreline & waves
      ctx.beginPath();
      ctx.moveTo(635, 350);
      ctx.quadraticCurveTo(730, 326, 900, 345);
      ctx.stroke();
      for (let wx = 660; wx < 870; wx += 62) {
        ctx.beginPath();
        ctx.moveTo(wx, 448);
        ctx.quadraticCurveTo(wx + 16, 434, wx + 32, 448);
        ctx.stroke();
      }

      // Hidden Items (B&W until found, vibrant burst when found!)
      for (const item of board.placed) {
        const isFound = foundIds.includes(item.id);
        ctx.save();
        ctx.translate(item.x, item.y);
        if (isFound) {
          ctx.beginPath();
          ctx.arc(0, 0, 29, 0, Math.PI * 2);
          ctx.fillStyle = '#FEF08A';
          ctx.fill();
        }
        item.draw(ctx, isFound);
        ctx.restore();

        if (hintId === item.id && !isFound) {
          const r = 30 + Math.sin(pulseRef.current * 2) * 5;
          ctx.beginPath();
          ctx.arc(item.x, item.y, r, 0, Math.PI * 2);
          ctx.strokeStyle = '#EF4444';
          ctx.lineWidth = 4;
          ctx.stroke();
        }
      }

      // Particles
      for (let i = particlesRef.current.length - 1; i >= 0; i--) {
        const p = particlesRef.current[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.15;
        p.life -= 0.025;
        if (p.life <= 0) {
          particlesRef.current.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, 5 * p.life, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [board, foundIds, hintId]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (victoryData) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const cx = ((e.clientX - rect.left) / rect.width) * canvas.width;
    const cy = ((e.clientY - rect.top) / rect.height) * canvas.height;

    const tapRadius = 42 + mods.hitRadiusBonus;
    for (const target of activeTargets) {
      if (Math.hypot(cx - target.x, cy - target.y) <= tapRadius) {
        soundManager.playChime();
        const nextFound = [...foundIds, target.id];
        setFoundIds(nextFound);
        if (hintId === target.id) setHintId(null);

        const colors = ['#FACC15', '#EF4444', '#3B82F6', '#22C55E', '#9333EA'];
        for (let i = 0; i < 16; i++) {
          const angle = (Math.PI * 2 * i) / 16;
          particlesRef.current.push({
            x: target.x,
            y: target.y,
            vx: Math.cos(angle) * (2.5 + Math.random() * 2.5),
            vy: Math.sin(angle) * (2.5 + Math.random() * 2.5) - 1.5,
            color: colors[i % colors.length],
            life: 1,
          });
        }

        if (nextFound.length >= board.targets.length) {
          const base = Math.max(4, 6 - Math.min(2, hintsUsed));
          const earned = calculateLevelTokenReward(base, level, selectedAvatar, 'i_spy');
          soundManager.playFanfare();
          setVictoryData({
            title: 'Sharp Eyes, Robotater!',
            subtitle: `You found all ${board.targets.length} hidden treasures on Level ${level}!`,
            tokensEarned: earned,
          });
          onComplete(earned);
        }
        return;
      }
    }
    soundManager.playClick();
  };

  return (
    <GameShell
      game={game}
      level={level}
      selectedAvatar={selectedAvatar}
      customSprites={customSprites}
      scoreLabel={`Found: ${foundIds.length} / ${board.targets.length}`}
      victoryData={victoryData}
      onExitToTown={onExit}
      onPlayAgain={resetGame}
      onNextLevel={onNextLevel}
    >
      <div className="p-3 sm:p-4 flex-1 flex flex-col gap-3 bg-white">
        <div className="relative w-full aspect-[9/5] bg-white ink-border-sm rounded-2xl overflow-hidden">
          <canvas
            ref={canvasRef}
            width={900}
            height={500}
            onClick={handleCanvasClick}
            className="w-full h-full block cursor-crosshair"
            data-testid="ispy-canvas"
          />
        </div>

        <div className="bg-yellow-50 ink-border-sm rounded-2xl p-3 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="w-16 h-16 rounded-2xl bg-white ink-border-sm p-1">
              <AvatarArtwork
                avatarId={selectedAvatar}
                customSprites={customSprites}
                className="w-full h-full"
                holdingMagnifier
              />
            </div>
            <div className="text-left">
              <div className="font-display font-bold text-base text-gray-900">
                {activeTargets.length < board.targets.length - foundIds.length
                  ? `Next ${activeTargets.length} Clues:`
                  : `Find These ${activeTargets.length}!`}
              </div>
              <div className="text-xs font-bold text-gray-600">
                {board.targets.length - foundIds.length} left · Randomized board!
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2.5 flex-1">
            {activeTargets.map((item) => (
              <div
                key={item.id}
                className="bg-white ink-border-sm rounded-xl px-3.5 py-2 flex items-center gap-2"
              >
                <span
                  className="w-5 h-5 rounded-full ink-border-sm shrink-0"
                  style={{ backgroundColor: item.color }}
                  aria-hidden="true"
                />
                <span className="font-display font-bold text-sm sm:text-base text-gray-900">
                  {item.label}
                </span>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              if (activeTargets.length > 0) {
                soundManager.playPop();
                setHintId(activeTargets[0].id);
                setHintsUsed((h) => h + 1);
              }
            }}
            className="ink-btn bg-blue-300 hover:bg-blue-400 rounded-xl px-4 py-2 font-display font-bold text-sm text-gray-900 cursor-pointer flex items-center gap-1.5 shrink-0"
          >
            <Lightbulb className="w-4 h-4" />
            Owl Hint
          </button>
        </div>
      </div>
    </GameShell>
  );
};
