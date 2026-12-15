# SpudFest art

The game draws simple stand-in pictures until these arrive. Drop finished files
in `public/assets/book/` with the names below and they can be wired in.

Format for every file: PNG, transparent background (white is fine too),
whole character in frame, coloring-book line style to match the Tot book.

## Game hosts: done

The Mayor, the Badgers, the Owl and Captain P. Au Gratin arrived on Dec 15
and are in the game (`public/assets/book/`, full-size copies in
`public/assets/originals/`). With Tot and Chippy, every game host now has book art.

## Pal sprites: done

All 13 pals arrived on Dec 15 and are in the game (`public/assets/pals/`,
full-size copies in `public/assets/originals/`). Tier order, first pal is the starter:

- Potato Bots: Chef Bot (girl chef), Spud Kid, Market Bot, Potatopops Councillor
- Woodland Critters: Chipmunk, Fox, Kangaroo
- Classic Robots: Classic Bot (walker), Rover Bot (six wheels), Hover Bot
- Pirate Crew: Crew Member, Ship's Cook, First Matey

## Nice to have: scene pages for the game intros

1600 x 900, coloring-page style. The intro already uses Town Hall, the dock
and Chippy's Town Hall scene.

- `fields.png` (Spud Toss), `spud-diner.png`, `great-tree-library.png`
  (Spud Spelling), `sunny-spud-school.png` (Count the Taters),
  `badger-burrow.png` (Tic-Tac-Toe), `great-tree.png` (I Spy, Critters Maze)

## Picture Puzzle scenes: done

Barry's five book scenes arrived on Dec 15 and replaced I Spy. Full-size
originals are in `public/assets/originals/scenes/`, the game loads the webp
copies in `public/assets/scenes/`. Level order: Tot's House, the Farm (the
pulled-back version), the Bay, Town Hall, the Great Tree. The boxes cut out of
each picture are listed in `src/data/puzzleScenes.ts`.

## Coloring pages: 4 more needed

Every 5 different levels beaten adds a page. The arcade has 50 levels
(10 games x 5), so the full book is 10 pages. 6 exist (drawn in code), so
pages 7 to 10 are needed. Until they arrive, a kid who earns page 7 sees
"Coming soon" on that tab.

Format: PNG, black lines on a white background, landscape (about 1520 x 920
fits the page best), thick clean outlines with closed shapes so crayon fills
read well. Put the files in `public/assets/coloring/` as `page-7.png` to
`page-10.png`, then add one `imagePage(...)` line each at the end of the list
in `src/components/ColoringPagesModal.tsx`.
