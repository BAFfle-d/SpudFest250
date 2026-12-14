export type AvatarTrackId = 'potato_bots' | 'woodland_critters' | 'classic_robots' | 'pirate_crew';

export type AvatarId =
  | 'potato_bipedal'
  | 'potato_wheeled'
  | 'potato_hover'
  | 'critter_fox'
  | 'critter_chipmunk'
  | 'critter_rabbit'
  | 'classic_bipedal'
  | 'classic_wheeled'
  | 'classic_drone'
  | 'pirate_deckhand'
  | 'pirate_cook'
  | 'pirate_first_matey';

export type NpcId =
  | 'tot'
  | 'chippy'
  | 'mayor'
  | 'captain'
  | 'badgers'
  | 'owl';

export type MiniGameId =
  | 'i_spy'
  | 'spud_toss'
  | 'tic_tac_toe'
  | 'boat_race'
  | 'spud_diner'
  | 'town_cleanup'
  | 'critters_maze'
  | 'balloon_flap';

export type SpriteSlotId = AvatarId | `npc_${NpcId}` | 'town_map';

export type CustomSpritesMap = Partial<Record<SpriteSlotId, string>>;

export interface AvatarPerk {
  bestGame: MiniGameId | 'all';
  badge: string;
  description: string;
}

export interface AvatarDef {
  id: AvatarId;
  trackId: AvatarTrackId;
  name: string;
  shortName: string;
  tier: 'starter' | 'upgrade';
  cost: number;
  description: string;
  perk: AvatarPerk;
  accentColor: string;
  bgColor: string;
}

export interface AvatarTrackDef {
  id: AvatarTrackId;
  title: string;
  subtitle: string;
  accentColor: string;
  badgeColor: string;
}

export interface NpcDef {
  id: NpcId;
  name: string;
  role: string;
  accentColor: string;
  bgColor: string;
}

export interface MiniGameDef {
  id: MiniGameId;
  number: number;
  title: string;
  landmarkName: string;
  hostId: NpcId;
  introLine: string;
  controlsHint: string;
  usesPlayerAvatar: boolean;
  supportsTwoPlayer?: boolean;
  rewardRange: string;
  color: string;
  mapPosition: { xPercent: number; yPercent: number };
}

export type GuestCritterId = 'bunny' | 'puppy' | 'squirrel';

export type PlayMode = '1p' | '2p';

export interface PlayerProgress {
  tokens: number;
  unlockedAvatars: AvatarId[];
  selectedAvatar: AvatarId;
  gamesCompleted: Partial<Record<MiniGameId, number>>;
  levelsCompleted: Partial<Record<MiniGameId, number>>;
  muted: boolean;
}
