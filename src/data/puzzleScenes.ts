/**
 * Picture Puzzle scenes: one full book picture per level.
 *
 * Each piece is a box around one thing in the picture, in the picture's own
 * pixels (x, y = top-left corner). The game cuts those boxes out as white
 * holes and puts the pieces in a tray. Boxes never overlap inside a scene.
 *
 * Pictures are Barry's book art (Dec 15 2026). Full-size originals live in
 * public/assets/originals/scenes/, the game loads the webp copies.
 */
import { asset } from '../utils/asset';

export interface PuzzlePieceDef {
  id: string;
  /** Read out loud and shown under the piece. */
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface PuzzleSceneDef {
  id: string;
  title: string;
  image: string;
  width: number;
  height: number;
  /** Listed easiest first: Level 1 and 2 draw from the first 3. */
  pieces: PuzzlePieceDef[];
}

const box = (id: string, label: string, x0: number, y0: number, x1: number, y1: number): PuzzlePieceDef => ({
  id,
  label,
  x: x0,
  y: y0,
  w: x1 - x0,
  h: y1 - y0,
});

/** Level 1 to 5, in order. */
export const PUZZLE_SCENES: PuzzleSceneDef[] = [
  {
    id: 'tot-home',
    title: "Tot's House",
    image: asset('assets/scenes/tot-home.webp'),
    width: 1536,
    height: 1024,
    pieces: [
      box('door', 'Front Door', 665, 345, 1088, 765),
      box('mailbox', 'Mailbox', 1150, 525, 1450, 835),
      box('garden', 'Garden', 0, 590, 335, 925),
      box('chimney', 'Chimney', 375, 90, 580, 290),
      box('great_tree', 'Great Tree', 1095, 30, 1430, 350),
    ],
  },
  {
    id: 'farm',
    title: 'The Farm',
    image: asset('assets/scenes/farm.webp'),
    width: 1536,
    height: 1024,
    pieces: [
      box('tractor', 'Robo Tractor', 568, 290, 1052, 592),
      box('scarecrow', 'Scarecrow', 30, 290, 395, 675),
      box('barn', 'Barn', 450, 38, 748, 282),
      box('gate', 'Gate', 592, 682, 922, 932),
      box('corn', 'Corn', 1162, 348, 1528, 668),
    ],
  },
  {
    id: 'pirate-bay',
    title: 'The Bay',
    image: asset('assets/scenes/pirate-bay.webp'),
    width: 1672,
    height: 941,
    pieces: [
      box('sail', 'Sail and Flag', 375, 8, 805, 575),
      box('whale', 'Whale', 1248, 448, 1602, 682),
      box('rowboat', 'Rowboat', 878, 628, 1182, 802),
      box('house', 'House on the Hill', 1288, 148, 1502, 322),
      box('anchor', 'Anchor', 245, 582, 395, 732),
    ],
  },
  {
    id: 'town-hall',
    title: 'Town Hall',
    image: asset('assets/scenes/town-hall.webp'),
    width: 1536,
    height: 1024,
    pieces: [
      box('atrium', 'Glass Atrium', 578, 392, 962, 792),
      box('golden_potato', 'Golden Potato', 608, 0, 922, 128),
      box('bench', 'Park Bench', 28, 700, 478, 962),
      box('trash_lamp', 'Trash Can and Lamp', 1108, 152, 1408, 958),
      box('booth', 'Festival Booth', 0, 318, 308, 694),
    ],
  },
  {
    id: 'great-tree',
    title: 'The Great Tree',
    image: asset('assets/scenes/great-tree.webp'),
    width: 1536,
    height: 1024,
    pieces: [
      box('door', 'Front Door', 602, 502, 908, 808),
      box('birds', 'Birds and Birdhouse', 992, 8, 1348, 402),
      box('bench', 'Bench', 140, 800, 600, 990),
      box('lantern', 'Lantern', 228, 182, 412, 408),
      box('red_house', 'Red House', 1288, 440, 1536, 722),
    ],
  },
];

/** How many holes each level cuts: 3, 3, 4, 4, 5. */
export const PUZZLE_PIECES_PER_LEVEL = [3, 3, 4, 4, 5];

export function getPuzzleSceneForLevel(level: number): PuzzleSceneDef {
  const idx = Math.min(PUZZLE_SCENES.length - 1, Math.max(0, Math.round(level) - 1));
  return PUZZLE_SCENES[idx];
}

export function getPuzzlePieceCount(level: number): number {
  const idx = Math.min(PUZZLE_PIECES_PER_LEVEL.length - 1, Math.max(0, Math.round(level) - 1));
  return PUZZLE_PIECES_PER_LEVEL[idx];
}

/**
 * The pieces cut out for one play of a level. Levels 1 and 2 always use the
 * 3 easiest pieces (big, different shapes). Levels 3 and 4 pick 4 of the 5
 * at random so a replay feels new. Level 5 cuts all 5.
 */
export function pickPuzzlePieces(level: number, rng = Math.random): PuzzlePieceDef[] {
  const scene = getPuzzleSceneForLevel(level);
  const count = getPuzzlePieceCount(level);
  if (count <= 3) return scene.pieces.slice(0, count);
  const copy = [...scene.pieces];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  const chosen = new Set(copy.slice(0, count).map((p) => p.id));
  // Keep the book order so the tray reads the same way each time.
  return scene.pieces.filter((p) => chosen.has(p.id));
}

/** True when two pieces' boxes share any area. */
export function piecesOverlap(a: PuzzlePieceDef, b: PuzzlePieceDef): boolean {
  return a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
}
