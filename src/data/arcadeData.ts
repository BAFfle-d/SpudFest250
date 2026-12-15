import type {
  AvatarDef,
  AvatarId,
  AvatarTrackDef,
  MiniGameDef,
  NpcDef,
  NpcId,
} from '../types/arcade';
import { asset } from '../utils/asset';

export const MAX_GAME_LEVEL = 5;
export const PRIZE_REQUIRED_MASTERED_GAMES = 4;

// Start with exactly ONE character from each of the 4 categories, then build up!
export const STARTER_AVATAR_IDS: AvatarId[] = [
  'potato_chef',
  'critter_chipmunk',
  'classic_bipedal',
  'pirate_crew',
];

export const AVATAR_TRACKS: AvatarTrackDef[] = [
  {
    id: 'potato_bots',
    title: 'Potato Bots',
    subtitle: 'Glowing cyan screen faces!',
    accentColor: '#FACC15',
    badgeColor: '#FEF08A',
  },
  {
    id: 'woodland_critters',
    title: 'Woodland Critters',
    subtitle: 'Friendly Great Tree neighbors!',
    accentColor: '#22C55E',
    badgeColor: '#BBF7D0',
  },
  {
    id: 'classic_robots',
    title: 'Classic Robots',
    subtitle: 'Visitors from nearby Robotown!',
    accentColor: '#3B82F6',
    badgeColor: '#BFDBFE',
  },
  {
    id: 'pirate_crew',
    title: 'Pirate Crew',
    subtitle: 'Jolly sailors of The Bay!',
    accentColor: '#EF4444',
    badgeColor: '#FECACA',
  },
];

/**
 * Pals, in tier order inside each family: the first is the starter, and
 * beating every game with a pal unlocks the next one. Potato Bots have 4.
 */
export const AVATARS: AvatarDef[] = [
  // Family 1: Potato Bots
  {
    id: 'potato_chef',
    trackId: 'potato_bots',
    name: 'Chef Potato Bot',
    shortName: 'Chef Bot',
    tier: 'starter',
    description: 'Pink polka-dot apron, a big bow and a chef hat. Ready to cook!',
    perk: {
      bestGame: 'spud_diner',
      badge: 'Best at Spud Diner',
      description: 'A real chef: +2 bonus Spud Tokens in Spud Diner!',
    },
    accentColor: '#EC4899',
    bgColor: '#FCE7F3',
  },
  {
    id: 'potato_kid',
    trackId: 'potato_bots',
    name: 'Kid Potato Bot',
    shortName: 'Spud Kid',
    tier: 'upgrade',
    description: 'Blue cap, comfy hoodie and a backpack full of snacks.',
    perk: {
      bestGame: 'town_cleanup',
      badge: 'Best at Cleanup',
      description: 'Scoots 20% faster in Robotater Town Cleanup!',
    },
    accentColor: '#3B82F6',
    bgColor: '#DBEAFE',
  },
  {
    id: 'potato_market',
    trackId: 'potato_bots',
    name: 'Market Potato Bot',
    shortName: 'Market Bot',
    tier: 'upgrade',
    description: 'Brown cap, mustache and an apron with a notepad and pencil.',
    perk: {
      bestGame: 'count_taters',
      badge: 'Best at Counting',
      description: 'Counts the stock all day: +2 bonus Spud Tokens in Count the Taters!',
    },
    accentColor: '#92400E',
    bgColor: '#FEF3C7',
  },
  {
    id: 'potato_councillor',
    trackId: 'potato_bots',
    name: 'Potatopops Councillor',
    shortName: 'Councillor',
    tier: 'upgrade',
    description: 'Purple and gold coat, a fancy hat and a shiny monocle.',
    perk: {
      bestGame: 'all',
      badge: 'Town Leader',
      description: '+2 bonus Spud Tokens in every game, and 30% faster in Cleanup!',
    },
    accentColor: '#9333EA',
    bgColor: '#F3E8FF',
  },

  // Family 2: Woodland Critters
  {
    id: 'critter_chipmunk',
    trackId: 'woodland_critters',
    name: 'Cheerful Chipmunk',
    shortName: 'Chipmunk',
    tier: 'starter',
    description: 'Red cap, blue vest and a big bushy tail.',
    perk: {
      bestGame: 'town_cleanup',
      badge: 'Best at Cleanup',
      description: 'Wide sweep picks up leaves and bolts faster, plus +1 token!',
    },
    accentColor: '#D97706',
    bgColor: '#FEF3C7',
  },
  {
    id: 'critter_fox',
    trackId: 'woodland_critters',
    name: 'Friendly Fox',
    shortName: 'Fox',
    tier: 'upgrade',
    description: 'Green vest, red scarf and a handy satchel.',
    perk: {
      bestGame: 'i_spy',
      badge: 'Best at I Spy',
      description: 'Sharp fox eyes give a bigger tap zone and +2 bonus tokens in I Spy!',
    },
    accentColor: '#F97316',
    bgColor: '#FFEDD5',
  },
  {
    id: 'critter_kangaroo',
    trackId: 'woodland_critters',
    name: 'Adventure Kangaroo',
    shortName: 'Kangaroo',
    tier: 'upgrade',
    description: 'Goggles, a purple scarf and a backpack for big hops.',
    perk: {
      bestGame: 'all',
      badge: 'Pro Big Hops',
      description: 'Spots hidden things in I Spy and earns +2 bonus Spud Tokens anywhere!',
    },
    accentColor: '#7C3AED',
    bgColor: '#EDE9FE',
  },

  // Family 3: Classic Robots (from Robotown)
  {
    id: 'classic_bipedal',
    trackId: 'classic_robots',
    name: 'Classic Robot',
    shortName: 'Classic Bot',
    tier: 'starter',
    description: 'Blue and white walking pal from Robotown, always waving hello.',
    perk: {
      bestGame: 'tic_tac_toe',
      badge: 'Best at Tic-Tac-Toe',
      description: 'Robotown logic awards +2 bonus tokens in Tic-Tac-Toe!',
    },
    accentColor: '#3B82F6',
    bgColor: '#DBEAFE',
  },
  {
    id: 'classic_wheeled',
    trackId: 'classic_robots',
    name: 'Rover Robot',
    shortName: 'Rover Bot',
    tier: 'upgrade',
    description: 'Six sturdy wheels, a satchel and rolled-up maps.',
    perk: {
      bestGame: 'spud_toss',
      badge: 'Best at Spud Toss',
      description: 'Steady aim slows the toss meter and widens the target hole!',
    },
    accentColor: '#EAB308',
    bgColor: '#FEF9C3',
  },
  {
    id: 'classic_hover',
    trackId: 'classic_robots',
    name: 'Hover Robot',
    shortName: 'Hover Bot',
    tier: 'upgrade',
    description: 'Floats just above the ground on glowing rings.',
    perk: {
      bestGame: 'all',
      badge: 'Pro Hover Rings',
      description: 'Wide pickup in Boat Race and Cleanup, plus +2 bonus tokens!',
    },
    accentColor: '#F97316',
    bgColor: '#FFEDD5',
  },

  // Family 4: Pirate Crew
  {
    id: 'pirate_crew',
    trackId: 'pirate_crew',
    name: 'Pirate Crew Member',
    shortName: 'Crew Member',
    tier: 'starter',
    description: 'Striped bandana, brown vest and big bay spirit!',
    perk: {
      bestGame: 'boat_race',
      badge: 'Best at Boat Race',
      description: 'Sailor grit keeps your boat moving faster through barrel splashes!',
    },
    accentColor: '#EF4444',
    bgColor: '#FEE2E2',
  },
  {
    id: 'pirate_cook',
    trackId: 'pirate_crew',
    name: "Pirate Ship's Cook",
    shortName: 'Ship Cook',
    tier: 'upgrade',
    description: 'Chef hat, wooden spoon and a pot of world-famous spud stew.',
    perk: {
      bestGame: 'spud_diner',
      badge: 'Best at Spud Diner',
      description: 'Master galley cook earns +2 bonus tokens in Spud Diner and Spud Toss!',
    },
    accentColor: '#10B981',
    bgColor: '#D1FAE5',
  },
  {
    id: 'pirate_first_matey',
    trackId: 'pirate_crew',
    name: 'First Matey',
    shortName: 'First Matey',
    tier: 'upgrade',
    description: 'Eyepatch, a hook and a purple coat. Second only to the Captain!',
    perk: {
      bestGame: 'all',
      badge: 'Pro First Matey',
      description: 'Double-lucky treasure hunter: +2 bonus Spud Tokens in every game!',
    },
    accentColor: '#9333EA',
    bgColor: '#F3E8FF',
  },
];

/** Book-style art for each pal (Barry's drawings). Custom uploads still win. */
export const OFFICIAL_AVATAR_ART: Record<AvatarId, string> = {
  potato_chef: asset('/assets/pals/potato-chef.webp'),
  potato_kid: asset('/assets/pals/potato-kid.webp'),
  potato_market: asset('/assets/pals/potato-market.webp'),
  potato_councillor: asset('/assets/pals/potato-councillor.webp'),
  critter_chipmunk: asset('/assets/pals/critter-chipmunk.webp'),
  critter_fox: asset('/assets/pals/critter-fox.webp'),
  critter_kangaroo: asset('/assets/pals/critter-kangaroo.webp'),
  classic_bipedal: asset('/assets/pals/robot-walker.webp'),
  classic_wheeled: asset('/assets/pals/robot-rover.webp'),
  classic_hover: asset('/assets/pals/robot-hover.webp'),
  pirate_crew: asset('/assets/pals/pirate-crew.webp'),
  pirate_cook: asset('/assets/pals/pirate-cook.webp'),
  pirate_first_matey: asset('/assets/pals/pirate-first-matey.webp'),
};

export function getAvatarImageSrc(
  avatarId: AvatarId,
  customSprites?: Partial<Record<string, string>>
): string {
  return customSprites?.[avatarId] ?? OFFICIAL_AVATAR_ART[avatarId];
}

export const NPCS: Record<NpcId, NpcDef> = {
  tot: {
    id: 'tot',
    name: 'Tot',
    role: 'Robotater Town Guide',
    accentColor: '#FACC15',
    bgColor: '#FEF9C3',
  },
  chippy: {
    id: 'chippy',
    name: 'Chippy',
    role: 'Dapper Spud Showman',
    accentColor: '#9333EA',
    bgColor: '#F3E8FF',
  },
  mayor: {
    id: 'mayor',
    name: 'The Mayor',
    role: 'Mayor of Robotater Town',
    accentColor: '#22C55E',
    bgColor: '#DCFCE7',
  },
  captain: {
    id: 'captain',
    name: 'Captain P. Au Gratin',
    role: 'Jolly Bay Pirate Captain',
    accentColor: '#EF4444',
    bgColor: '#FEE2E2',
  },
  badgers: {
    id: 'badgers',
    name: 'Mr. & Mrs. Badger',
    role: 'Woodland Town Neighbors',
    accentColor: '#F59E0B',
    bgColor: '#FEF3C7',
  },
  owl: {
    id: 'owl',
    name: 'The Owl',
    role: 'Wise Great Tree Watchman',
    accentColor: '#3B82F6',
    bgColor: '#DBEAFE',
  },
};

export const LEVEL_NAMES = [
  'Level 1: Easy Peasy',
  'Level 2: Warming Up',
  'Level 3: Town Champ',
  'Level 4: Super Spud',
  'Level 5: Robotater Master',
];

export const MINI_GAMES: MiniGameDef[] = [
  {
    id: 'i_spy',
    number: 1,
    title: 'I Spy in Robotater Town',
    landmarkName: 'Great Tree Lookout',
    hostId: 'owl',
    introLine: 'Hoo-hoo, fellow Robotater! Look closely around our storybook town to find hidden treasures and color them in!',
    howToPlaySteps: [
      'Look at the picture cards at the bottom to see what to find.',
      'Tap each matching hidden item in the town drawing to splash it with color!',
      'Tap Owl Hint anytime if you want a glowing circle clue.',
    ],
    victorySpeech: 'Hoo-hoo, what keen owl eyes! You brought bright colors back to Robotater Town!',
    controlsHint: 'Click or tap the hidden items shown at the bottom!',
    usesPlayerAvatar: true,
    rewardRange: '4–14 Spud Tokens',
    color: '#3B82F6',
    mapPosition: { xPercent: 64, yPercent: 74 },
  },
  {
    id: 'spud_toss',
    number: 2,
    title: 'Spud Toss',
    landmarkName: 'The Fields',
    hostId: 'chippy',
    introLine: 'Step right up to The Fields, my dear Robotater! Let me show you how to toss beanbag spuds like a pro!',
    howToPlaySteps: [
      'Level 1: just tap to toss! Later levels: pull back to aim, or tap Quick Toss.',
      'Toss through the floating 2x golden ring to double your points.',
      'Land on the wooden board for 1 pt or right in the hole for 3 pts!',
    ],
    victorySpeech: 'Splendid shot, my dear Robotater! Even my golden monocle is sparkling with pride!',
    controlsHint: 'Drag back to aim & release, or tap Quick Toss!',
    usesPlayerAvatar: true,
    rewardRange: '4–14 Spud Tokens',
    color: '#9333EA',
    mapPosition: { xPercent: 15, yPercent: 17 },
  },
  {
    id: 'tic_tac_toe',
    number: 3,
    title: 'Robotater Tic-Tac-Toe',
    landmarkName: 'Badger Burrow',
    hostId: 'badgers',
    introLine: 'Hello neighbor! Play Tic-Tac-Toe against us Badgers, or pass the screen to a friend!',
    howToPlaySteps: [
      'Pick Play the Badgers, or Play a Friend to take turns on one screen.',
      'Tap an open square to put your pal there.',
      'Get 3 in a row (across, down, or corner to corner) to win!',
    ],
    victorySpeech: 'Hooray, neighbor! Three in a row—that calls for warm acorn tea at our burrow!',
    controlsHint: 'Tap any open square! Play the Badgers or a friend.',
    usesPlayerAvatar: true,
    supportsTwoPlayer: true,
    rewardRange: '4–12 Spud Tokens',
    color: '#F59E0B',
    mapPosition: { xPercent: 13, yPercent: 46 },
  },
  {
    id: 'boat_race',
    number: 4,
    title: 'Bay Pirate Boat Race',
    landmarkName: 'The Bay Harbor',
    hostId: 'captain',
    introLine: 'Ahoy, matey! Grab the tiller! We be racing skiffs across The Bay—watch out for bobbing barrels!',
    howToPlaySteps: [
      'Steer up and down between water lanes with Arrow keys, W/S, or tapping lanes.',
      'Dodge bobbing wooden barrels so your boat keeps full speed!',
      'Sail through sparkly wind gusts to zoom ahead to the finish line!',
    ],
    victorySpeech: 'Shiver me spuds, matey! Finest sailing across all of Robotater Bay!',
    controlsHint: '1P: Up/Down or tap lanes · 2P: W/S vs Up/Down!',
    usesPlayerAvatar: true,
    supportsTwoPlayer: true,
    rewardRange: '5–14 Spud Tokens',
    color: '#EF4444',
    mapPosition: { xPercent: 87, yPercent: 46 },
  },
  {
    id: 'spud_diner',
    number: 5,
    title: 'Loaded Spud Diner',
    landmarkName: 'Spud Diner',
    hostId: 'tot',
    introLine: 'Beep-boop! Welcome to Spud Diner! Hungry Robotaters are ordering—let me teach you the kitchen rules!',
    howToPlaySteps: [
      'Look closely at the guest’s order bubble to see their toppings in order.',
      'Tap the colorful bins (cheese, sour cream, bacon, chives) from first to last!',
      'Serve every Robotater guest before dinner rush ends!',
    ],
    victorySpeech: 'Beep-boop, yummy!! My propeller hat is spinning with joy—five-star spud chef!',
    controlsHint: 'Click the colorful topping bins in order to build each spud!',
    usesPlayerAvatar: true,
    rewardRange: '4–14 Spud Tokens',
    color: '#FACC15',
    mapPosition: { xPercent: 64, yPercent: 18 },
  },
  {
    id: 'town_cleanup',
    number: 6,
    title: 'Robotater Town Cleanup',
    landmarkName: 'Town Hall',
    hostId: 'mayor',
    introLine: 'Good day, citizen! Town Hall needs a tidy sweep before the parade! Here is how we keep our streets clean:',
    howToPlaySteps: [
      'Levels 1 and 2: tap each leaf, bolt and wrapper to clean it up!',
      'From Level 3, roll around with the arrows or by tapping, and push gray rocks aside.',
      'Steer around strolling Robotater families to keep your bonus time!',
    ],
    victorySpeech: 'Bravo, proud Robotater! Town Hall sparkles in full color—I declare today Your Day!',
    controlsHint: 'Arrow keys, WASD, or tap! Push rocks & steer past strolling families!',
    usesPlayerAvatar: true,
    rewardRange: '5–14 Spud Tokens',
    color: '#22C55E',
    mapPosition: { xPercent: 41, yPercent: 17 },
  },
  {
    id: 'critters_maze',
    number: 7,
    title: 'Lost Critters Maze',
    landmarkName: 'The Great Tree',
    hostId: 'badgers',
    introLine: 'Oh dear, a little woodland critter got turned around in the hedge garden! Let us help them home safely!',
    howToPlaySteps: [
      'Pick a bunny, puppy, or squirrel friend to guide through the hedges.',
      'Use Arrow keys, WASD, or the big direction buttons to move step-by-step.',
      'Scoop up yummy berries along the path and reach their cozy family!',
    ],
    victorySpeech: 'Reunited at last! Thank you, kind Robotater, for guiding our little pal home!',
    controlsHint: 'Use Arrow keys, WASD, or tap the big direction buttons!',
    usesPlayerAvatar: false,
    rewardRange: '4–12 Spud Tokens',
    color: '#10B981',
    mapPosition: { xPercent: 14, yPercent: 75 },
  },
  {
    id: 'balloon_flap',
    number: 8,
    title: 'Gentle Balloon Flap',
    landmarkName: 'Bay Sky Pier',
    hostId: 'owl',
    introLine: 'Spread your wings softly over The Bay! No rushing here—just gentle sky gliding and balloon popping!',
    howToPlaySteps: [
      'Press Spacebar or tap anywhere to flap gently upward into the sky.',
      'Pop bright floating balloons to score points and fill the sky with cheer!',
      'Breeze softly past puffy white clouds—bumping one only slows you down gently!',
    ],
    victorySpeech: 'Hoo-hoo, what graceful flying! You floated across the bay breeze like a natural!',
    controlsHint: 'Press Spacebar or tap anywhere to flap gently upward!',
    usesPlayerAvatar: false,
    rewardRange: '4–14 Spud Tokens',
    color: '#06B6D4',
    mapPosition: { xPercent: 86, yPercent: 17 },
  },
  {
    id: 'spud_spelling',
    number: 9,
    title: 'Spud Spelling',
    landmarkName: 'Great Tree Library',
    hostId: 'owl',
    introLine: 'Hoo-hoo! Welcome to Great Tree Library! Look at the picture and help me spell the word.',
    howToPlaySteps: [
      'Look at the picture. Tap Hear It to hear the word.',
      'Tap the letter (or word) that fits.',
      'Stuck? Tap Owl Peek and the right answer will glow.',
    ],
    victorySpeech: 'Hoo-hoo, splendid spelling! You earned a golden bookmark in our library!',
    controlsHint: 'Look at the picture, then tap the letter that fits!',
    usesPlayerAvatar: true,
    rewardRange: '4–14 Spud Tokens',
    color: '#6366F1',
    mapPosition: { xPercent: 39, yPercent: 76 },
  },
  {
    id: 'count_taters',
    number: 10,
    title: 'Count the Taters',
    landmarkName: 'Sunny Spud School',
    hostId: 'tot',
    introLine: 'Beep-boop! Welcome to Sunny Spud School! Let us count Potato Bots together!',
    howToPlaySteps: [
      'Tap each Potato Bot to count it: 1, 2, 3!',
      'Tap the big yellow number that matches.',
      'Later levels add bots and take bots away. Keep counting!',
    ],
    victorySpeech: 'Beep-boop, math whiz!! You counted every single tater!',
    controlsHint: 'Tap to count and pick the matching number!',
    usesPlayerAvatar: true,
    rewardRange: '4–14 Spud Tokens',
    color: '#EC4899',
    mapPosition: { xPercent: 87, yPercent: 75 },
  },
];

export const TOT_TIPS: string[] = [
  'Welcome to Robotater Town! Rootus. Potatus. Robotum!',
  'Beat every game once with a pal to unlock the next pal in their family!',
  'Beat Level 5 in any 4 mini-games to unlock the Coloring Book Prize!',
  'Play a friend on Tic-Tac-Toe or Bay Pirate Boat Race!',
  'Visit Great Tree Library for Spud Spelling and Sunny Spud School for Count the Taters!',
  'Click the little gear icon at the top to upload your own drawings!',
];

export function getAvatarById(id: AvatarId): AvatarDef {
  return AVATARS.find((a) => a.id === id) ?? AVATARS[0];
}
