import React from 'react';
import { getAvatarImageSrc } from '../../data/arcadeData';
import type { AvatarId, CustomSpritesMap } from '../../types/arcade';

interface AvatarArtworkProps {
  avatarId: AvatarId;
  customSprites?: CustomSpritesMap;
  className?: string;
  holdingMagnifier?: boolean;
}

const INK = '#111827';

export const AvatarArtwork: React.FC<AvatarArtworkProps> = ({
  avatarId,
  customSprites,
  className = 'w-20 h-20',
  holdingMagnifier = false,
}) => {
  // Custom uploads first, then Barry's book-style art, then the drawn fallback below.
  const customSrc = getAvatarImageSrc(avatarId, customSprites);

  if (customSrc) {
    return (
      <div className={`relative inline-flex items-center justify-center ${className}`}>
        <img
          src={customSrc}
          alt={avatarId}
          referrerPolicy="no-referrer"
          className="w-full h-full object-contain rounded-xl"
        />
        {holdingMagnifier && (
          <svg
            viewBox="0 0 36 36"
            className="absolute -right-2 -bottom-1 w-8 h-8 pointer-events-none"
            aria-hidden="true"
          >
            <line x1="22" y1="22" x2="32" y2="32" stroke={INK} strokeWidth="5" strokeLinecap="round" />
            <circle cx="15" cy="15" r="10" fill="#BAE6FD" stroke={INK} strokeWidth="3.5" />
            <path d="M10 11 A5 5 0 0 1 16 9" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
        )}
      </div>
    );
  }

  return (
    <svg
      viewBox="0 0 100 100"
      className={className}
      role="img"
      aria-label={avatarId.replace(/_/g, ' ')}
    >
      {renderAvatarSvgBody(avatarId)}
      {holdingMagnifier && (
        <g transform="translate(56, 54)">
          <line x1="20" y1="20" x2="34" y2="34" stroke={INK} strokeWidth="6" strokeLinecap="round" />
          <circle cx="13" cy="13" r="11" fill="#BAE6FD" stroke={INK} strokeWidth="3.5" />
          <path d="M8 9 A5 5 0 0 1 15 7" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      )}
    </svg>
  );
};

function renderAvatarSvgBody(avatarId: AvatarId): React.ReactNode {
  switch (avatarId) {
    case 'potato_chef':
    case 'potato_market':
      return (
        <g>
          {/* Antenna */}
          <line x1="50" y1="16" x2="50" y2="7" stroke={INK} strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="50" cy="6" r="4" fill="#EF4444" stroke={INK} strokeWidth="3" />
          {/* Mechanical legs */}
          <line x1="39" y1="74" x2="39" y2="88" stroke={INK} strokeWidth="5" strokeLinecap="round" />
          <line x1="61" y1="74" x2="61" y2="88" stroke={INK} strokeWidth="5" strokeLinecap="round" />
          <rect x="30" y="85" width="16" height="8" rx="4" fill="#3B82F6" stroke={INK} strokeWidth="3" />
          <rect x="54" y="85" width="16" height="8" rx="4" fill="#3B82F6" stroke={INK} strokeWidth="3" />
          {/* Arms */}
          <path d="M23 50 L11 58" stroke={INK} strokeWidth="4.5" strokeLinecap="round" />
          <path d="M77 50 L89 44" stroke={INK} strokeWidth="4.5" strokeLinecap="round" />
          <circle cx="10" cy="59" r="4.5" fill="#FACC15" stroke={INK} strokeWidth="3" />
          <circle cx="90" cy="43" r="4.5" fill="#FACC15" stroke={INK} strokeWidth="3" />
          {/* Potato body */}
          <path
            d="M50 15 C71 15 80 33 78 55 C76 74 65 78 50 78 C35 78 24 74 22 55 C20 33 29 15 50 15 Z"
            fill="#FACC15"
            stroke={INK}
            strokeWidth="3.8"
          />
          {/* Glowing dark-bezel cyan screen face matching book style */}
          <rect x="30" y="28" width="40" height="26" rx="7" fill="#0F172A" stroke={INK} strokeWidth="3.2" />
          <path d="M38 40 Q42 35 46 40" fill="none" stroke="#22D3EE" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M54 40 Q58 35 62 40" fill="none" stroke="#22D3EE" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M43 47 Q50 53 57 47" fill="none" stroke="#22D3EE" strokeWidth="3.2" strokeLinecap="round" />
          {/* Chest control dial */}
          <rect x="37" y="57" width="26" height="14" rx="4" fill="#E2E8F0" stroke={INK} strokeWidth="2.5" />
          <circle cx="44" cy="64" r="3.5" fill="#EF4444" stroke={INK} strokeWidth="1.8" />
          <circle cx="54" cy="61" r="2" fill="#FACC15" />
          <circle cx="54" cy="67" r="2" fill="#22C55E" />
        </g>
      );

    case 'potato_kid':
      return (
        <g>
          {/* Red/Yellow/Blue Propeller Beanie matching book style */}
          <line x1="50" y1="16" x2="50" y2="7" stroke={INK} strokeWidth="3.5" strokeLinecap="round" />
          <ellipse cx="38" cy="7" rx="12" ry="3.5" fill="#CBD5E1" stroke={INK} strokeWidth="2.5" />
          <ellipse cx="62" cy="7" rx="12" ry="3.5" fill="#CBD5E1" stroke={INK} strokeWidth="2.5" />
          <circle cx="50" cy="7" r="4" fill="#FACC15" stroke={INK} strokeWidth="2.5" />
          {/* Potato body */}
          <path
            d="M50 15 C72 15 79 34 77 54 C75 68 65 72 50 72 C35 72 25 68 23 54 C21 34 28 15 50 15 Z"
            fill="#F59E0B"
            stroke={INK}
            strokeWidth="3.8"
          />
          <path d="M31 24 Q50 10 69 24 Z" fill="#EF4444" stroke={INK} strokeWidth="3" />
          <path d="M43 24 Q50 13 57 24 Z" fill="#3B82F6" stroke={INK} strokeWidth="2.2" />
          {/* Axle & colorful wheels */}
          <rect x="24" y="70" width="52" height="9" rx="4" fill="#94A3B8" stroke={INK} strokeWidth="3" />
          <circle cx="31" cy="83" r="10" fill="#EF4444" stroke={INK} strokeWidth="3.5" />
          <circle cx="31" cy="83" r="3.5" fill="#FEF08A" stroke={INK} strokeWidth="2.5" />
          <circle cx="69" cy="83" r="10" fill="#3B82F6" stroke={INK} strokeWidth="3.5" />
          <circle cx="69" cy="83" r="3.5" fill="#FEF08A" stroke={INK} strokeWidth="2.5" />
          {/* Dark screen with glowing cyan face */}
          <rect x="30" y="28" width="40" height="25" rx="7" fill="#0F172A" stroke={INK} strokeWidth="3.2" />
          <path d="M38 39 Q42 34 46 39" fill="none" stroke="#22D3EE" strokeWidth="3" strokeLinecap="round" />
          <path d="M54 39 Q58 34 62 39" fill="none" stroke="#22D3EE" strokeWidth="3" strokeLinecap="round" />
          <path d="M42 46 Q50 51 58 46" fill="none" stroke="#22D3EE" strokeWidth="3" strokeLinecap="round" />
          {/* Chest control panel */}
          <rect x="37" y="56" width="26" height="12" rx="3" fill="#E2E8F0" stroke={INK} strokeWidth="2.4" />
          <circle cx="44" cy="62" r="3" fill="#EF4444" stroke={INK} strokeWidth="1.5" />
          <circle cx="55" cy="62" r="2.5" fill="#22C55E" />
        </g>
      );

    case 'potato_councillor':
      return (
        <g>
          {/* Propeller on top */}
          <line x1="50" y1="20" x2="50" y2="10" stroke={INK} strokeWidth="4" />
          <ellipse cx="36" cy="10" rx="15" ry="4" fill="#22D3EE" stroke={INK} strokeWidth="3" />
          <ellipse cx="64" cy="10" rx="15" ry="4" fill="#22D3EE" stroke={INK} strokeWidth="3" />
          <circle cx="50" cy="10" r="4.5" fill="#FACC15" stroke={INK} strokeWidth="3" />
          {/* Side jet boosters */}
          <path d="M16 48 L25 48 L25 65 L14 65 Z" fill="#9333EA" stroke={INK} strokeWidth="3" />
          <path d="M84 48 L75 48 L75 65 L86 65 Z" fill="#9333EA" stroke={INK} strokeWidth="3" />
          <path d="M16 66 L20 79 L24 66 Z" fill="#FACC15" stroke={INK} strokeWidth="2.5" />
          <path d="M76 66 L80 79 L84 66 Z" fill="#FACC15" stroke={INK} strokeWidth="2.5" />
          {/* Potato body */}
          <path
            d="M50 20 C70 20 78 36 76 56 C74 73 64 78 50 78 C36 78 26 73 24 56 C22 36 30 20 50 20 Z"
            fill="#FACC15"
            stroke={INK}
            strokeWidth="3.8"
          />
          {/* Hover flame bottom */}
          <path d="M40 78 L50 93 L60 78 Z" fill="#EF4444" stroke={INK} strokeWidth="3" />
          {/* Cyan screen */}
          <rect x="31" y="33" width="38" height="25" rx="7" fill="#22D3EE" stroke={INK} strokeWidth="3.2" />
          <path d="M39 43 L44 41 L39 46" fill="none" stroke={INK} strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="58" cy="43" r="3.2" fill={INK} />
          <path d="M43 50 Q50 56 57 50" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />
        </g>
      );

    case 'critter_fox':
      return (
        <g>
          {/* Tail */}
          <path
            d="M72 68 C89 65 95 45 84 37 C76 42 74 52 68 62 Z"
            fill="#F97316"
            stroke={INK}
            strokeWidth="3.5"
          />
          <circle cx="85" cy="41" r="6" fill="#FFFFFF" stroke={INK} strokeWidth="2.5" />
          {/* Body */}
          <ellipse cx="50" cy="69" rx="22" ry="18" fill="#F97316" stroke={INK} strokeWidth="3.5" />
          <ellipse cx="50" cy="72" rx="12" ry="12" fill="#FFFBEB" stroke={INK} strokeWidth="2.5" />
          {/* Ears */}
          <polygon points="26,34 22,11 42,24" fill="#F97316" stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
          <polygon points="74,34 78,11 58,24" fill="#F97316" stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
          <polygon points="28,29 26,17 37,24" fill="#FDE68A" />
          <polygon points="72,29 74,17 63,24" fill="#FDE68A" />
          {/* Head */}
          <ellipse cx="50" cy="40" rx="26" ry="20" fill="#F97316" stroke={INK} strokeWidth="3.5" />
          <path d="M27 42 Q50 57 73 42 Q63 59 50 59 Q37 59 27 42 Z" fill="#FFFFFF" stroke={INK} strokeWidth="2.8" />
          {/* Face */}
          <circle cx="40" cy="36" r="3.4" fill={INK} />
          <circle cx="60" cy="36" r="3.4" fill={INK} />
          <circle cx="50" cy="46" r="4" fill={INK} />
          <path d="M45 51 Q50 55 55 51" fill="none" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
        </g>
      );

    case 'critter_chipmunk':
      return (
        <g>
          {/* Tail */}
          <path
            d="M70 72 C88 70 92 40 78 30 C70 36 72 55 66 66 Z"
            fill="#B45309"
            stroke={INK}
            strokeWidth="3.5"
          />
          {/* Body */}
          <ellipse cx="50" cy="68" rx="22" ry="19" fill="#D97706" stroke={INK} strokeWidth="3.5" />
          <ellipse cx="50" cy="70" rx="13" ry="13" fill="#FEF3C7" stroke={INK} strokeWidth="2.5" />
          {/* Ears */}
          <circle cx="31" cy="22" r="9" fill="#D97706" stroke={INK} strokeWidth="3.5" />
          <circle cx="69" cy="22" r="9" fill="#D97706" stroke={INK} strokeWidth="3.5" />
          {/* Head */}
          <circle cx="50" cy="40" r="23" fill="#D97706" stroke={INK} strokeWidth="3.5" />
          {/* Cheeks */}
          <circle cx="33" cy="45" r="8" fill="#FDE68A" stroke={INK} strokeWidth="2.5" />
          <circle cx="67" cy="45" r="8" fill="#FDE68A" stroke={INK} strokeWidth="2.5" />
          <circle cx="31" cy="46" r="4" fill="#FCA5A5" />
          <circle cx="69" cy="46" r="4" fill="#FCA5A5" />
          {/* Stripes on forehead */}
          <path d="M44 19 L46 28 M50 17 L50 28 M56 19 L54 28" stroke={INK} strokeWidth="3" strokeLinecap="round" />
          {/* Face */}
          <circle cx="41" cy="37" r="3.4" fill={INK} />
          <circle cx="59" cy="37" r="3.4" fill={INK} />
          <ellipse cx="50" cy="44" rx="4" ry="3" fill={INK} />
          <path d="M44 50 Q50 55 56 50" fill="none" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
        </g>
      );

    case 'critter_kangaroo':
      return (
        <g>
          {/* Tall Bunny Ears */}
          <ellipse cx="38" cy="20" rx="7" ry="18" transform="rotate(-10 38 20)" fill="#F9A8D4" stroke={INK} strokeWidth="3.5" />
          <ellipse cx="62" cy="20" rx="7" ry="18" transform="rotate(10 62 20)" fill="#F9A8D4" stroke={INK} strokeWidth="3.5" />
          <ellipse cx="38" cy="21" rx="3.2" ry="11" transform="rotate(-10 38 21)" fill="#EC4899" />
          <ellipse cx="62" cy="21" rx="3.2" ry="11" transform="rotate(10 62 21)" fill="#EC4899" />
          {/* Body */}
          <ellipse cx="50" cy="71" rx="21" ry="17" fill="#FBCFE8" stroke={INK} strokeWidth="3.5" />
          <ellipse cx="50" cy="73" rx="12" ry="11" fill="#FFFFFF" stroke={INK} strokeWidth="2.5" />
          {/* Feet */}
          <ellipse cx="36" cy="87" rx="10" ry="6" fill="#EC4899" stroke={INK} strokeWidth="3" />
          <ellipse cx="64" cy="87" rx="10" ry="6" fill="#EC4899" stroke={INK} strokeWidth="3" />
          {/* Head */}
          <ellipse cx="50" cy="47" rx="23" ry="19" fill="#FBCFE8" stroke={INK} strokeWidth="3.5" />
          <circle cx="41" cy="44" r="3.4" fill={INK} />
          <circle cx="59" cy="44" r="3.4" fill={INK} />
          <polygon points="46,49 54,49 50,53" fill="#EC4899" stroke={INK} strokeWidth="2" />
          <path d="M44 55 Q50 59 56 55" fill="none" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
        </g>
      );

    case 'classic_bipedal':
      return (
        <g>
          {/* Antenna */}
          <line x1="50" y1="20" x2="50" y2="8" stroke={INK} strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="50" cy="7" r="4.5" fill="#FACC15" stroke={INK} strokeWidth="3" />
          {/* Legs */}
          <rect x="35" y="72" width="10" height="16" rx="3" fill="#60A5FA" stroke={INK} strokeWidth="3" />
          <rect x="55" y="72" width="10" height="16" rx="3" fill="#60A5FA" stroke={INK} strokeWidth="3" />
          {/* Arms */}
          <path d="M26 54 L14 54" stroke={INK} strokeWidth="4.5" strokeLinecap="round" />
          <path d="M74 54 L86 54" stroke={INK} strokeWidth="4.5" strokeLinecap="round" />
          {/* Classic square torso */}
          <rect x="27" y="45" width="46" height="30" rx="6" fill="#3B82F6" stroke={INK} strokeWidth="3.8" />
          <rect x="37" y="53" width="26" height="14" rx="3" fill="#DBEAFE" stroke={INK} strokeWidth="2.5" />
          <circle cx="44" cy="60" r="2.5" fill="#EF4444" />
          <circle cx="50" cy="60" r="2.5" fill="#FACC15" />
          <circle cx="56" cy="60" r="2.5" fill="#22C55E" />
          {/* Classic box head */}
          <rect x="30" y="18" width="40" height="27" rx="6" fill="#93C5FD" stroke={INK} strokeWidth="3.8" />
          <circle cx="41" cy="30" r="4" fill="#FFFFFF" stroke={INK} strokeWidth="2.5" />
          <circle cx="59" cy="30" r="4" fill="#FFFFFF" stroke={INK} strokeWidth="2.5" />
          <rect x="41" y="37" width="18" height="4" rx="2" fill={INK} />
        </g>
      );

    case 'classic_wheeled':
      return (
        <g>
          {/* Antenna */}
          <line x1="50" y1="18" x2="50" y2="7" stroke={INK} strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="50" cy="6" r="4" fill="#06B6D4" stroke={INK} strokeWidth="3" />
          {/* Head */}
          <rect x="32" y="16" width="36" height="25" rx="6" fill="#67E8F9" stroke={INK} strokeWidth="3.8" />
          <circle cx="42" cy="27" r="3.5" fill={INK} />
          <circle cx="58" cy="27" r="3.5" fill={INK} />
          <path d="M42 34 L58 34" stroke={INK} strokeWidth="3" strokeLinecap="round" />
          {/* Body */}
          <rect x="26" y="41" width="48" height="30" rx="6" fill="#06B6D4" stroke={INK} strokeWidth="3.8" />
          <circle cx="50" cy="56" r="8" fill="#FACC15" stroke={INK} strokeWidth="3" />
          {/* Tread base */}
          <rect x="20" y="71" width="60" height="16" rx="8" fill="#334155" stroke={INK} strokeWidth="3.5" />
          <circle cx="32" cy="79" r="4.5" fill="#E2E8F0" stroke={INK} strokeWidth="2" />
          <circle cx="50" cy="79" r="4.5" fill="#E2E8F0" stroke={INK} strokeWidth="2" />
          <circle cx="68" cy="79" r="4.5" fill="#E2E8F0" stroke={INK} strokeWidth="2" />
        </g>
      );

    case 'classic_hover':
      return (
        <g>
          {/* Twin rotors */}
          <line x1="25" y1="26" x2="25" y2="16" stroke={INK} strokeWidth="3.5" />
          <line x1="75" y1="26" x2="75" y2="16" stroke={INK} strokeWidth="3.5" />
          <ellipse cx="25" cy="15" rx="16" ry="4" fill="#FACC15" stroke={INK} strokeWidth="3" />
          <ellipse cx="75" cy="15" rx="16" ry="4" fill="#FACC15" stroke={INK} strokeWidth="3" />
          {/* Crossbar */}
          <rect x="20" y="25" width="60" height="8" rx="4" fill="#818CF8" stroke={INK} strokeWidth="3" />
          {/* Drone sphere/pod */}
          <rect x="26" y="32" width="48" height="40" rx="16" fill="#6366F1" stroke={INK} strokeWidth="3.8" />
          <rect x="34" y="40" width="32" height="19" rx="8" fill="#22D3EE" stroke={INK} strokeWidth="3" />
          <circle cx="43" cy="49" r="3" fill={INK} />
          <circle cx="57" cy="49" r="3" fill={INK} />
          {/* Thruster */}
          <path d="M40 73 L50 88 L60 73 Z" fill="#FACC15" stroke={INK} strokeWidth="3" />
        </g>
      );

    case 'pirate_crew':
      return (
        <g>
          {/* Pirate potato/critter sailor body (no humans!) - cute robot sailor */}
          <rect x="36" y="75" width="10" height="14" rx="3" fill="#1E293B" stroke={INK} strokeWidth="3" />
          <rect x="54" y="75" width="10" height="14" rx="3" fill="#1E293B" stroke={INK} strokeWidth="3" />
          {/* Striped vest body */}
          <rect x="28" y="50" width="44" height="27" rx="8" fill="#FFFFFF" stroke={INK} strokeWidth="3.8" />
          <rect x="30" y="56" width="40" height="5" fill="#EF4444" />
          <rect x="30" y="66" width="40" height="5" fill="#EF4444" />
          {/* Head (cute potato-shaped sailor bot) */}
          <ellipse cx="50" cy="34" rx="22" ry="19" fill="#FDE047" stroke={INK} strokeWidth="3.8" />
          {/* Red bandana */}
          <path d="M28 28 Q50 12 72 28 Z" fill="#EF4444" stroke={INK} strokeWidth="3.2" />
          <circle cx="75" cy="27" r="4" fill="#EF4444" stroke={INK} strokeWidth="2.5" />
          {/* Cyan eye screen */}
          <rect x="35" y="29" width="30" height="16" rx="5" fill="#22D3EE" stroke={INK} strokeWidth="2.8" />
          <circle cx="43" cy="36" r="2.8" fill={INK} />
          <circle cx="57" cy="36" r="2.8" fill={INK} />
          <path d="M45 41 Q50 44 55 41" fill="none" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
        </g>
      );

    case 'pirate_cook':
      return (
        <g>
          {/* Puffy Chef Hat */}
          <path
            d="M32 24 C24 14 36 4 50 8 C64 4 76 14 68 24 Z"
            fill="#FFFFFF"
            stroke={INK}
            strokeWidth="3.5"
          />
          <rect x="34" y="22" width="32" height="8" fill="#FFFFFF" stroke={INK} strokeWidth="3" />
          {/* Wooden spoon */}
          <line x1="82" y1="36" x2="72" y2="66" stroke="#B45309" strokeWidth="5" strokeLinecap="round" />
          <ellipse cx="83" cy="34" rx="6" ry="8" fill="#D97706" stroke={INK} strokeWidth="3" />
          {/* Body + Apron */}
          <rect x="28" y="52" width="44" height="30" rx="8" fill="#10B981" stroke={INK} strokeWidth="3.8" />
          <rect x="36" y="55" width="28" height="25" rx="4" fill="#FFFFFF" stroke={INK} strokeWidth="2.8" />
          {/* Head (round robot cook) */}
          <ellipse cx="50" cy="40" rx="20" ry="16" fill="#FACC15" stroke={INK} strokeWidth="3.8" />
          <rect x="36" y="33" width="28" height="14" rx="5" fill="#22D3EE" stroke={INK} strokeWidth="2.8" />
          <circle cx="43" cy="39" r="2.6" fill={INK} />
          <circle cx="57" cy="39" r="2.6" fill={INK} />
          <path d="M45 43 Q50 46 55 43" fill="none" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
        </g>
      );

    case 'pirate_first_matey':
      return (
        <g>
          {/* Fancy Pirate Hat */}
          <path d="M22 28 Q50 6 78 28 L72 34 L28 34 Z" fill="#9333EA" stroke={INK} strokeWidth="3.5" />
          <circle cx="50" cy="22" r="5" fill="#FACC15" stroke={INK} strokeWidth="2.5" />
          {/* Fancy Captain Coat */}
          <rect x="26" y="52" width="48" height="32" rx="8" fill="#9333EA" stroke={INK} strokeWidth="3.8" />
          <rect x="44" y="52" width="12" height="32" fill="#FACC15" stroke={INK} strokeWidth="2.5" />
          {/* Golden Telescope */}
          <polygon points="70,56 92,46 94,54 72,62" fill="#FACC15" stroke={INK} strokeWidth="3" />
          {/* Head */}
          <ellipse cx="50" cy="41" rx="21" ry="17" fill="#FACC15" stroke={INK} strokeWidth="3.8" />
          <rect x="35" y="34" width="30" height="15" rx="5" fill="#22D3EE" stroke={INK} strokeWidth="2.8" />
          {/* Eye patch */}
          <circle cx="43" cy="41" r="4" fill={INK} />
          <circle cx="58" cy="41" r="2.8" fill={INK} />
          <path d="M46 46 Q51 49 56 46" fill="none" stroke={INK} strokeWidth="2.3" strokeLinecap="round" />
        </g>
      );
  }
}

/**
 * Helper to draw any avatar crisply onto an HTML5 Canvas with thick black ink outlines!
 * If a custom uploaded PNG image is provided and loaded, renders that instead.
 */
export function drawAvatarOnCanvas(
  ctx: CanvasRenderingContext2D,
  avatarId: AvatarId,
  cx: number,
  cy: number,
  size: number,
  customImage?: HTMLImageElement | null
): void {
  ctx.save();
  ctx.translate(cx, cy);

  if (customImage && customImage.complete && customImage.naturalWidth > 0) {
    ctx.drawImage(customImage, -size / 2, -size / 2, size, size);
    ctx.restore();
    return;
  }

  const s = size / 100;
  ctx.scale(s, s);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const drawCircle = (x: number, y: number, r: number, fill: string, strokeWidth = 4) => {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.lineWidth = strokeWidth;
    ctx.strokeStyle = INK;
    ctx.stroke();
  };

  const drawRoundRect = (
    x: number,
    y: number,
    w: number,
    h: number,
    r: number,
    fill: string,
    strokeWidth = 4
  ) => {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.lineWidth = strokeWidth;
    ctx.strokeStyle = INK;
    ctx.stroke();
  };

  if (avatarId.startsWith('potato_')) {
    const bodyFill = avatarId === 'potato_kid' ? '#F59E0B' : '#FACC15';
    // Antenna or propeller
    if (avatarId === 'potato_councillor') {
      drawRoundRect(-22, -45, 44, 7, 4, '#22D3EE', 3.5);
    } else {
      ctx.beginPath();
      ctx.moveTo(0, -32);
      ctx.lineTo(0, -44);
      ctx.lineWidth = 4;
      ctx.strokeStyle = INK;
      ctx.stroke();
      drawCircle(0, -45, 5, avatarId === 'potato_kid' ? '#22C55E' : '#EF4444', 3);
    }
    // Potato body
    ctx.beginPath();
    ctx.ellipse(0, 0, 30, 34, 0, 0, Math.PI * 2);
    ctx.fillStyle = bodyFill;
    ctx.fill();
    ctx.lineWidth = 4.5;
    ctx.strokeStyle = INK;
    ctx.stroke();
    // Dark monitor screen with glowing cyan face matching book style
    drawRoundRect(-20, -18, 40, 24, 7, '#0F172A', 3.5);
    ctx.fillStyle = '#22D3EE';
    ctx.beginPath();
    ctx.arc(-9, -7, 3.4, 0, Math.PI * 2);
    ctx.arc(9, -7, 3.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, -2, 7, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#22D3EE';
    ctx.stroke();
    // Wheels or feet
    if (avatarId === 'potato_kid') {
      drawCircle(-17, 36, 9, '#EF4444', 3.5);
      drawCircle(17, 36, 9, '#3B82F6', 3.5);
    } else if (avatarId === 'potato_councillor') {
      ctx.beginPath();
      ctx.moveTo(-10, 34);
      ctx.lineTo(0, 48);
      ctx.lineTo(10, 34);
      ctx.closePath();
      ctx.fillStyle = '#EF4444';
      ctx.fill();
      ctx.stroke();
    } else {
      drawRoundRect(-18, 33, 14, 9, 4, '#3B82F6', 3.5);
      drawRoundRect(4, 33, 14, 9, 4, '#3B82F6', 3.5);
    }
  } else if (avatarId.startsWith('critter_')) {
    const fur =
      avatarId === 'critter_fox'
        ? '#F97316'
        : avatarId === 'critter_chipmunk'
        ? '#D97706'
        : '#FBCFE8';
    // Ears
    if (avatarId === 'critter_kangaroo') {
      drawRoundRect(-18, -48, 12, 28, 6, '#F9A8D4', 3.5);
      drawRoundRect(6, -48, 12, 28, 6, '#F9A8D4', 3.5);
    } else {
      drawCircle(-20, -24, 10, fur, 3.5);
      drawCircle(20, -24, 10, fur, 3.5);
    }
    // Head + body
    drawCircle(0, 8, 28, fur, 4.5);
    drawCircle(0, 14, 15, '#FFFFFF', 3);
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(-9, -2, 3.5, 0, Math.PI * 2);
    ctx.arc(9, -2, 3.5, 0, Math.PI * 2);
    ctx.arc(0, 6, 4, 0, Math.PI * 2);
    ctx.fill();
  } else if (avatarId.startsWith('classic_')) {
    const metal =
      avatarId === 'classic_hover'
        ? '#6366F1'
        : avatarId === 'classic_wheeled'
        ? '#06B6D4'
        : '#3B82F6';
    if (avatarId === 'classic_hover') {
      drawRoundRect(-36, -34, 24, 7, 4, '#FACC15', 3);
      drawRoundRect(12, -34, 24, 7, 4, '#FACC15', 3);
    }
    drawRoundRect(-25, -24, 50, 48, 10, metal, 4.5);
    drawRoundRect(-17, -14, 34, 18, 5, '#E0F2FE', 3);
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(-8, -5, 3, 0, Math.PI * 2);
    ctx.arc(8, -5, 3, 0, Math.PI * 2);
    ctx.fill();
    drawRoundRect(-14, 10, 28, 8, 4, '#FACC15', 2.5);
  } else {
    // Pirate Crew
    const coat =
      avatarId === 'pirate_first_matey'
        ? '#9333EA'
        : avatarId === 'pirate_cook'
        ? '#10B981'
        : '#EF4444';
    drawRoundRect(-26, -12, 52, 42, 10, coat, 4.5);
    drawCircle(0, -14, 24, '#FACC15', 4.5);
    if (avatarId === 'pirate_cook') {
      drawRoundRect(-20, -44, 40, 20, 8, '#FFFFFF', 3.5);
    } else {
      drawRoundRect(-24, -40, 48, 16, 6, coat, 3.5);
    }
    drawRoundRect(-17, -20, 34, 15, 5, '#22D3EE', 3);
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(-7, -13, 3, 0, Math.PI * 2);
    ctx.arc(7, -13, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}
