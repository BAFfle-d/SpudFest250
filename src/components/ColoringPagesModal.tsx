import React, { useEffect, useRef, useState } from 'react';
import { Download, Eraser, Lock, Palette, Printer, X } from 'lucide-react';
import { COLORING_PAGES_PLANNED, LEVELS_PER_COLORING_PAGE } from '../game/arcadeLogic';
import { asset } from '../utils/asset';
import { soundManager } from '../utils/sound';

interface ColoringPagesModalProps {
  isOpen: boolean;
  /** Pages earned so far (one per 5 levels beaten). */
  pagesEarned: number;
  /** Levels still to beat before the next page. */
  levelsToNextPage: number;
  onClose: () => void;
}

interface ColoringPageDef {
  id: string;
  title: string;
  subtitle: string;
  /** Set for pages made from a picture file (see imagePage). */
  image?: HTMLImageElement;
  drawLineArt: (ctx: CanvasRenderingContext2D) => void;
}

const INK = '#111827';

/**
 * A coloring page from a picture file: black lines on white, any size (it is
 * fitted onto the 760 x 460 page). Drawn with "multiply" so the crayon shows
 * through the white and the black lines always stay on top.
 */
function imagePage(id: string, title: string, subtitle: string, file: string): ColoringPageDef {
  const img = typeof Image !== 'undefined' ? new Image() : null;
  if (img) img.src = asset(file);
  return {
    id,
    title,
    subtitle,
    image: img ?? undefined,
    drawLineArt: (ctx) => {
      if (!img || !img.complete || img.naturalWidth === 0) return;
      const scale = Math.min(760 / img.naturalWidth, 460 / img.naturalHeight);
      const w = img.naturalWidth * scale;
      const h = img.naturalHeight * scale;
      ctx.save();
      ctx.globalCompositeOperation = 'multiply';
      ctx.drawImage(img, (760 - w) / 2, (460 - h) / 2, w, h);
      ctx.restore();
    },
  };
}

const COLORING_PAGES: ColoringPageDef[] = [
  {
    id: 'tot_adventure',
    title: "1. Tot's Propeller Parade",
    subtitle: 'Color Tot, his propeller hat, and Robotater Town!',
    drawLineArt: (ctx) => {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      // Clouds & Sun
      ctx.beginPath();
      ctx.arc(110, 95, 42, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        ctx.beginPath();
        ctx.moveTo(110 + Math.cos(a) * 52, 95 + Math.sin(a) * 52);
        ctx.lineTo(110 + Math.cos(a) * 68, 95 + Math.sin(a) * 68);
        ctx.stroke();
      }
      // Road
      ctx.beginPath();
      ctx.moveTo(0, 410);
      ctx.lineTo(760, 410);
      ctx.stroke();
      // Tot in center
      ctx.beginPath();
      ctx.roundRect(275, 165, 210, 205, 42);
      ctx.stroke();
      // Monitor Screen
      ctx.beginPath();
      ctx.roundRect(305, 192, 150, 88, 18);
      ctx.stroke();
      // Tot happy ^ ^ eyes & smile
      ctx.beginPath();
      ctx.arc(348, 232, 12, Math.PI, 0);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(412, 232, 12, Math.PI, 0);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(380, 244, 24, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
      // Chest control panel (power button, dial gauge, 3 lights matching book!)
      ctx.beginPath();
      ctx.roundRect(322, 292, 116, 62, 10);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(352, 312, 12, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(352, 338, 10, 0, Math.PI * 2);
      ctx.stroke();
      for (const ly of [304, 323, 342]) {
        ctx.beginPath();
        ctx.arc(412, ly, 7, 0, Math.PI * 2);
        ctx.stroke();
      }
      // Propeller beanie
      ctx.beginPath();
      ctx.arc(380, 165, 62, Math.PI, 0);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(380, 103);
      ctx.lineTo(380, 74);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(335, 74, 44, 12, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(425, 74, 44, 12, 0, 0, Math.PI * 2);
      ctx.stroke();
      // Wheels & bumper rim
      ctx.beginPath();
      ctx.roundRect(262, 366, 236, 16, 8);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(325, 396, 28, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(435, 396, 28, 0, Math.PI * 2);
      ctx.stroke();
      // Distant Town Hall Potato-Glass Atrium on Right
      ctx.beginPath();
      ctx.rect(560, 310, 145, 100);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(550, 310);
      ctx.lineTo(632, 255);
      ctx.lineTo(715, 310);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(632, 366, 28, 36, 0, 0, Math.PI * 2);
      ctx.stroke();
      // Flowers on Left
      for (const fx of [110, 185]) {
        ctx.beginPath();
        ctx.moveTo(fx, 410);
        ctx.lineTo(fx, 330);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(fx, 315, 22, 0, Math.PI * 2);
        ctx.stroke();
      }
    },
  },
  {
    id: 'chippy_fields',
    title: '2. Chippy at The Fields',
    subtitle: 'Color dapper Chippy with his top hat and cornhole board!',
    drawLineArt: (ctx) => {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4;
      ctx.lineJoin = 'round';
      // Potato body
      ctx.beginPath();
      ctx.ellipse(250, 265, 92, 108, 0, 0, Math.PI * 2);
      ctx.stroke();
      // Top hat
      ctx.beginPath();
      ctx.rect(160, 145, 180, 22);
      ctx.rect(190, 65, 120, 80);
      ctx.stroke();
      // Screen & monocle
      ctx.beginPath();
      ctx.roundRect(185, 200, 130, 72, 16);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(280, 234, 22, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(220, 234, 8, 0, Math.PI * 2);
      ctx.stroke();
      // Mustache
      ctx.beginPath();
      ctx.moveTo(190, 295);
      ctx.quadraticCurveTo(250, 275, 310, 295);
      ctx.quadraticCurveTo(250, 335, 190, 295);
      ctx.stroke();
      // Cornhole board on right
      ctx.beginPath();
      ctx.moveTo(470, 395);
      ctx.lineTo(660, 255);
      ctx.lineTo(710, 300);
      ctx.lineTo(520, 435);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(605, 335, 34, 20, -0.5, 0, Math.PI * 2);
      ctx.stroke();
    },
  },
  {
    id: 'captain_ship',
    title: "3. Captain P. Au Gratin's Ship",
    subtitle: 'Color the jolly pirate Potato Bot sailing across The Bay!',
    drawLineArt: (ctx) => {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4;
      ctx.lineJoin = 'round';
      // Ocean waves
      for (let x = 20; x < 740; x += 90) {
        ctx.beginPath();
        ctx.moveTo(x, 405);
        ctx.quadraticCurveTo(x + 45, 375, x + 90, 405);
        ctx.stroke();
      }
      // Ship hull
      ctx.beginPath();
      ctx.moveTo(140, 310);
      ctx.lineTo(620, 310);
      ctx.lineTo(550, 395);
      ctx.lineTo(200, 395);
      ctx.closePath();
      ctx.stroke();
      // Mast & Sail
      ctx.beginPath();
      ctx.moveTo(380, 310);
      ctx.lineTo(380, 80);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(380, 95);
      ctx.quadraticCurveTo(540, 165, 380, 275);
      ctx.closePath();
      ctx.stroke();
      // Captain Potato Bot
      ctx.beginPath();
      ctx.ellipse(275, 250, 48, 56, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(215, 205);
      ctx.quadraticCurveTo(275, 145, 335, 205);
      ctx.closePath();
      ctx.stroke();
    },
  },
  {
    id: 'great_tree_critters',
    title: '4. Great Tree Woodland Critters',
    subtitle: 'Color the Owl, Fox, Chipmunk, and Bunny by The Great Tree!',
    drawLineArt: (ctx) => {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4;
      // Great Tree trunk & canopy
      ctx.beginPath();
      ctx.rect(320, 220, 120, 230);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(380, 150, 115, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(265, 180, 75, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(495, 180, 75, 0, Math.PI * 2);
      ctx.stroke();
      // Owl on branch
      ctx.beginPath();
      ctx.ellipse(380, 145, 40, 48, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(364, 130, 14, 0, Math.PI * 2);
      ctx.arc(396, 130, 14, 0, Math.PI * 2);
      ctx.stroke();
      // Bunny bottom left
      ctx.beginPath();
      ctx.ellipse(145, 380, 45, 52, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(125, 295, 14, 42, -0.15, 0, Math.PI * 2);
      ctx.ellipse(165, 295, 14, 42, 0.15, 0, Math.PI * 2);
      ctx.stroke();
      // Fox bottom right
      ctx.beginPath();
      ctx.ellipse(610, 385, 52, 46, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(570, 355);
      ctx.lineTo(560, 305);
      ctx.lineTo(598, 340);
      ctx.moveTo(650, 355);
      ctx.lineTo(660, 305);
      ctx.lineTo(622, 340);
      ctx.stroke();
    },
  },
  {
    id: 'spud_diner_feast',
    title: '5. Loaded Spud Diner Feast',
    subtitle: 'Color the giant baked potato with cheese, bacon & chives!',
    drawLineArt: (ctx) => {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4;
      // Giant Plate
      ctx.beginPath();
      ctx.ellipse(380, 295, 240, 125, 0, 0, Math.PI * 2);
      ctx.stroke();
      // Baked Potato
      ctx.beginPath();
      ctx.ellipse(380, 285, 165, 90, 0, 0, Math.PI * 2);
      ctx.stroke();
      // Sour cream scoop
      ctx.beginPath();
      ctx.arc(380, 215, 42, Math.PI, 0);
      ctx.closePath();
      ctx.stroke();
      // Cheese slices
      ctx.beginPath();
      ctx.moveTo(260, 260);
      ctx.lineTo(310, 200);
      ctx.lineTo(340, 265);
      ctx.closePath();
      ctx.stroke();
      // Title banner
      ctx.beginPath();
      ctx.roundRect(190, 45, 380, 70, 18);
      ctx.stroke();
      ctx.font = 'bold 34px Fredoka, sans-serif';
      ctx.textAlign = 'center';
      ctx.strokeText('SPUD DINER', 380, 92);
    },
  },
  {
    id: 'robotown_neighbors',
    title: '6. Visitors from Robotown',
    subtitle: 'Color the Classic Bots marching down the road to Robotater Town!',
    drawLineArt: (ctx) => {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4;
      // Road
      ctx.beginPath();
      ctx.moveTo(0, 395);
      ctx.lineTo(760, 395);
      ctx.stroke();
      // Bipedal Classic Bot
      ctx.beginPath();
      ctx.roundRect(145, 145, 120, 88, 16);
      ctx.roundRect(130, 235, 150, 105, 18);
      ctx.rect(155, 340, 34, 55);
      ctx.rect(221, 340, 34, 55);
      ctx.stroke();
      // Flying Drone Bot
      ctx.beginPath();
      ctx.roundRect(450, 160, 145, 110, 34);
      ctx.roundRect(478, 190, 88, 46, 12);
      ctx.ellipse(460, 130, 48, 12, 0, 0, Math.PI * 2);
      ctx.ellipse(585, 130, 48, 12, 0, 0, Math.PI * 2);
      ctx.stroke();
      // Road sign
      ctx.beginPath();
      ctx.moveTo(675, 250);
      ctx.lineTo(675, 395);
      ctx.rect(595, 210, 140, 45);
      ctx.stroke();
    },
  },
  // Barry's new pages go here, one line each, files in public/assets/coloring/:
  // imagePage('page_7', '7. Title', 'One line for kids.', 'assets/coloring/page-7.png'),
];

const CRAYON_COLORS = [
  '#FACC15',
  '#EF4444',
  '#3B82F6',
  '#22C55E',
  '#9333EA',
  '#F97316',
  '#EC4899',
  '#22D3EE',
  '#FFFFFF',
];

export const ColoringPagesModal: React.FC<ColoringPagesModalProps> = ({
  isOpen,
  pagesEarned,
  levelsToNextPage,
  onClose,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [pageIdx, setPageIdx] = useState(0);
  const [crayonColor, setCrayonColor] = useState(CRAYON_COLORS[0]);
  const [brushSize, setBrushSize] = useState(16);
  const drawingRef = useRef(false);
  const lastPtRef = useRef<{ x: number; y: number } | null>(null);

  const activePage = COLORING_PAGES[pageIdx] ?? COLORING_PAGES[0];

  const renderBlankPage = (idx: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    COLORING_PAGES[idx].drawLineArt(ctx);
  };

  /** Pages the kid can open: earned, and drawn already. */
  const openablePages = Math.min(pagesEarned, COLORING_PAGES.length);

  // Open on the newest page earned
  useEffect(() => {
    if (!isOpen) return;
    setPageIdx(Math.max(0, openablePages - 1));
  }, [isOpen, openablePages]);

  useEffect(() => {
    if (!isOpen || openablePages === 0) return;
    renderBlankPage(pageIdx);
    // A picture page may still be loading: draw it again once it arrives.
    const img = COLORING_PAGES[pageIdx]?.image;
    if (img && !img.complete) {
      const redraw = () => renderBlankPage(pageIdx);
      img.addEventListener('load', redraw, { once: true });
      return () => img.removeEventListener('load', redraw);
    }
  }, [isOpen, pageIdx, openablePages]);

  if (!isOpen) return null;

  const toCoords = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * canvas.width,
      y: ((clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const paintDot = (from: { x: number; y: number }, to: { x: number; y: number }) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.save();
    ctx.strokeStyle = crayonColor;
    ctx.lineWidth = brushSize;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x, to.y);
    ctx.stroke();
    // Re-ink crisp outlines on top so kids stay inside the coloring lines effortlessly!
    activePage.drawLineArt(ctx);
    ctx.restore();
  };

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    soundManager.playChime();
    const link = document.createElement('a');
    link.download = `robotater-${activePage.id}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  const handlePrint = () => {
    soundManager.playClick();
    window.print();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/55"
      role="dialog"
      aria-modal="true"
      aria-label="Robotater Town Coloring Book Prize"
    >
      <div className="w-full max-w-4xl max-h-[92vh] bg-white ink-border ink-shadow rounded-3xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 py-3.5 bg-yellow-200 border-b-4 border-gray-900 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Palette className="w-7 h-7 text-gray-900 shrink-0" />
            <div>
              <h2 className="font-display font-bold text-xl sm:text-2xl text-gray-900">
                Robotater Town Coloring Book Prize
              </h2>
              <p className="text-xs font-bold text-gray-700">
                {pagesEarned === 0
                  ? `Beat ${levelsToNextPage} more level${levelsToNextPage === 1 ? '' : 's'} to get your first page!`
                  : levelsToNextPage > 0
                  ? `${pagesEarned} of ${COLORING_PAGES_PLANNED} pages earned! Beat ${levelsToNextPage} more level${
                      levelsToNextPage === 1 ? '' : 's'
                    } for the next one.`
                  : `All ${COLORING_PAGES_PLANNED} pages earned! Color online or save and print.`}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              soundManager.playClick();
              onClose();
            }}
            className="ink-btn bg-white rounded-xl p-2 cursor-pointer"
            aria-label="Close Coloring Book"
          >
            <X className="w-5 h-5 text-gray-900" />
          </button>
        </div>

        {/* Page Selector Strip */}
        <div className="px-4 py-2.5 bg-gray-50 border-b-3 border-gray-900 flex items-center gap-2 overflow-x-auto">
          {Array.from({ length: COLORING_PAGES_PLANNED }, (_, idx) => {
            const pg = COLORING_PAGES[idx];
            const earned = idx < pagesEarned;
            const pageLocked = !earned || !pg;
            const label = pg ? pg.title : `${idx + 1}. ${earned ? 'Coming soon' : 'Mystery page'}`;
            return (
              <button
                key={pg?.id ?? `slot-${idx}`}
                type="button"
                disabled={pageLocked}
                onClick={() => {
                  soundManager.playClick();
                  setPageIdx(idx);
                }}
                className={`ink-btn rounded-xl px-3 py-1.5 font-display font-bold text-xs whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                  pageIdx === idx
                    ? 'bg-purple-500 text-white'
                    : pageLocked
                    ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                    : 'bg-white text-gray-900 hover:bg-yellow-100'
                }`}
              >
                {pageLocked && <Lock className="w-3.5 h-3.5" />}
                <span>{label}</span>
              </button>
            );
          })}
        </div>

        {/* Coloring Canvas Area */}
        <div className="flex-1 overflow-y-auto p-4 flex flex-col items-center gap-3 bg-white">
          {openablePages === 0 ? (
            <div className="w-full max-w-[760px] aspect-[760/460] bg-gray-50 ink-border-sm rounded-2xl flex flex-col items-center justify-center gap-3 p-6 text-center">
              <Lock className="w-10 h-10 text-gray-700" />
              <p className="font-display font-bold text-2xl text-gray-900">Your first page is waiting!</p>
              <p className="text-sm font-bold text-gray-700 max-w-sm">
                Every {LEVELS_PER_COLORING_PAGE} new levels you beat, in any game, adds a page to your Coloring Book.
              </p>
            </div>
          ) : (
          <>
          <div className="w-full max-w-[760px] aspect-[760/460] bg-white ink-border-sm rounded-2xl overflow-hidden touch-none">
            <canvas
              ref={canvasRef}
              width={760}
              height={460}
              onPointerDown={(e) => {
                drawingRef.current = true;
                const pt = toCoords(e.clientX, e.clientY);
                lastPtRef.current = pt;
                paintDot(pt, pt);
              }}
              onPointerMove={(e) => {
                if (!drawingRef.current || !lastPtRef.current) return;
                const pt = toCoords(e.clientX, e.clientY);
                paintDot(lastPtRef.current, pt);
                lastPtRef.current = pt;
              }}
              onPointerUp={() => {
                drawingRef.current = false;
                lastPtRef.current = null;
              }}
              onPointerLeave={() => {
                drawingRef.current = false;
                lastPtRef.current = null;
              }}
              className="w-full h-full block cursor-crosshair"
              data-testid="coloring-book-canvas"
            />
          </div>

          {/* Crayon Palette & Print/Save Actions */}
          <div className="w-full max-w-[760px] flex flex-wrap items-center justify-between gap-3 bg-yellow-50 ink-border-sm rounded-2xl p-3">
            <div className="flex items-center gap-2 flex-wrap">
              {CRAYON_COLORS.map((col) => (
                <button
                  key={col}
                  type="button"
                  onClick={() => {
                    soundManager.playPop();
                    setCrayonColor(col);
                  }}
                  aria-label={`Select crayon color ${col}`}
                  className={`w-8 h-8 rounded-full ink-border-sm cursor-pointer transition-transform ${
                    crayonColor === col ? 'scale-125 ring-2 ring-gray-900' : ''
                  }`}
                  style={{ backgroundColor: col }}
                />
              ))}
              <button
                type="button"
                onClick={() => {
                  soundManager.playClick();
                  setBrushSize((s) => (s === 16 ? 28 : 16));
                }}
                className="ink-btn bg-white rounded-xl px-2.5 py-1 text-xs font-bold cursor-pointer"
              >
                {brushSize === 16 ? 'Medium Crayon' : 'Jumbo Crayon'}
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  soundManager.playClick();
                  renderBlankPage(pageIdx);
                }}
                className="ink-btn bg-white hover:bg-gray-100 rounded-xl px-3 py-1.5 font-display font-bold text-xs text-gray-900 cursor-pointer flex items-center gap-1"
              >
                <Eraser className="w-4 h-4" />
                Clear
              </button>
              <button
                type="button"
                onClick={handleDownload}
                className="ink-btn bg-blue-300 hover:bg-blue-400 rounded-xl px-3 py-1.5 font-display font-bold text-xs text-gray-900 cursor-pointer flex items-center gap-1"
              >
                <Download className="w-4 h-4" />
                Save PNG
              </button>
              <button
                type="button"
                onClick={handlePrint}
                className="ink-btn bg-emerald-400 hover:bg-emerald-500 rounded-xl px-3 py-1.5 font-display font-bold text-xs text-gray-900 cursor-pointer flex items-center gap-1"
              >
                <Printer className="w-4 h-4" />
                Print
              </button>
            </div>
          </div>
          </>
          )}
        </div>
      </div>
    </div>
  );
};
