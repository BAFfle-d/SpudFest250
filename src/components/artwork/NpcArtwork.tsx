import React from 'react';
import type { CustomSpritesMap, NpcId } from '../../types/arcade';
import { asset } from '../../utils/asset';

interface NpcArtworkProps {
  npcId: NpcId;
  customSprites?: CustomSpritesMap;
  className?: string;
}

const INK = '#111827';

const OFFICIAL_NPC_ART: Partial<Record<NpcId, { src: string; alt: string }>> = {
  tot: {
    src: asset('/assets/book/tot.webp'),
    alt: 'Tot the Potato Bot',
  },
  chippy: {
    src: asset('/assets/book/chippy.webp'),
    alt: 'Chippy the Third',
  },
  captain: {
    src: asset('/assets/book/captain.webp'),
    alt: 'Captain P. Au Gratin',
  },
  mayor: {
    src: asset('/assets/book/mayor.webp'),
    alt: 'The Mayor of Robotater Town',
  },
  badgers: {
    src: asset('/assets/book/badgers.webp'),
    alt: 'Mr. and Mrs. Badger',
  },
  owl: {
    src: asset('/assets/book/owl.webp'),
    alt: 'The Owl',
  },
};

export const NpcArtwork: React.FC<NpcArtworkProps> = ({
  npcId,
  customSprites,
  className = 'w-24 h-24',
}) => {
  const customSrc = customSprites?.[`npc_${npcId}`];
  const official = OFFICIAL_NPC_ART[npcId];

  if (customSrc || official) {
    return (
      <img
        src={customSrc ?? official!.src}
        alt={official?.alt ?? npcId}
        referrerPolicy="no-referrer"
        className={`object-contain rounded-xl ${className}`}
      />
    );
  }

  return (
    <svg viewBox="0 0 110 110" className={className} role="img" aria-label={npcId}>
      {renderNpcSvg(npcId)}
    </svg>
  );
};

function renderNpcSvg(npcId: NpcId): React.ReactNode {
  switch (npcId) {
    case 'tot':
      return (
        <g>
          {/* Red/Yellow/Blue Propeller Beanie */}
          <line x1="55" y1="22" x2="55" y2="11" stroke={INK} strokeWidth="3.5" />
          <ellipse cx="42" cy="11" rx="13" ry="4" fill="#EF4444" stroke={INK} strokeWidth="2.8" />
          <ellipse cx="68" cy="11" rx="13" ry="4" fill="#3B82F6" stroke={INK} strokeWidth="2.8" />
          <circle cx="55" cy="11" r="4" fill="#FACC15" stroke={INK} strokeWidth="2.8" />
          <path d="M35 28 Q55 12 75 28 Z" fill="#EF4444" stroke={INK} strokeWidth="3.2" />
          <path d="M47 28 Q55 15 63 28 Z" fill="#3B82F6" stroke={INK} strokeWidth="2.5" />
          {/* Friendly yellow wheeled bot body */}
          <rect x="28" y="28" width="54" height="50" rx="14" fill="#FACC15" stroke={INK} strokeWidth="3.8" />
          {/* Happy cyan screen face */}
          <rect x="35" y="36" width="40" height="26" rx="7" fill="#22D3EE" stroke={INK} strokeWidth="3.2" />
          <circle cx="46" cy="47" r="3.2" fill={INK} />
          <circle cx="64" cy="47" r="3.2" fill={INK} />
          <path d="M47 54 Q55 60 63 54" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />
          {/* Wheels */}
          <rect x="30" y="78" width="50" height="8" rx="4" fill="#94A3B8" stroke={INK} strokeWidth="3" />
          <circle cx="38" cy="91" r="10" fill="#EF4444" stroke={INK} strokeWidth="3.5" />
          <circle cx="38" cy="91" r="3.5" fill="#FEF08A" stroke={INK} strokeWidth="2" />
          <circle cx="72" cy="91" r="10" fill="#3B82F6" stroke={INK} strokeWidth="3.5" />
          <circle cx="72" cy="91" r="3.5" fill="#FEF08A" stroke={INK} strokeWidth="2" />
        </g>
      );

    case 'chippy':
      return (
        <g>
          {/* Gold cane */}
          <path d="M88 58 L88 96" stroke="#FACC15" strokeWidth="6" strokeLinecap="round" />
          <path d="M88 58 L88 96" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
          <path d="M80 58 Q88 48 96 58" fill="none" stroke="#FACC15" strokeWidth="6" strokeLinecap="round" />
          {/* Purple & black striped dapper suit */}
          <path d="M30 64 L80 64 L76 96 L34 96 Z" fill="#9333EA" stroke={INK} strokeWidth="3.5" />
          <line x1="43" y1="65" x2="43" y2="95" stroke={INK} strokeWidth="4" />
          <line x1="55" y1="65" x2="55" y2="95" stroke={INK} strokeWidth="4" />
          <line x1="67" y1="65" x2="67" y2="95" stroke={INK} strokeWidth="4" />
          {/* Potato Bot head */}
          <ellipse cx="55" cy="46" rx="24" ry="22" fill="#EAB308" stroke={INK} strokeWidth="3.8" />
          {/* Cyan digital screen */}
          <rect x="37" y="34" width="36" height="20" rx="6" fill="#22D3EE" stroke={INK} strokeWidth="3" />
          <circle cx="47" cy="43" r="2.8" fill={INK} />
          <circle cx="63" cy="43" r="2.8" fill={INK} />
          {/* Monocle */}
          <circle cx="63" cy="43" r="7" fill="none" stroke="#FACC15" strokeWidth="3" />
          {/* White mustache & beard */}
          <path d="M39 54 Q47 50 55 54 Q63 50 71 54 Q66 64 55 66 Q44 64 39 54 Z" fill="#FFFFFF" stroke={INK} strokeWidth="2.8" />
          {/* Top hat with potato emblem */}
          <rect x="29" y="23" width="52" height="6" rx="3" fill="#1E293B" stroke={INK} strokeWidth="3" />
          <rect x="38" y="5" width="34" height="19" rx="3" fill="#1E293B" stroke={INK} strokeWidth="3" />
          <rect x="38" y="18" width="34" height="5" fill="#9333EA" />
          <ellipse cx="55" cy="13" rx="5" ry="4" fill="#FACC15" stroke={INK} strokeWidth="2" />
        </g>
      );

    case 'mayor':
      return (
        <g>
          {/* Green suit */}
          <path d="M28 66 L82 66 L78 98 L32 98 Z" fill="#22C55E" stroke={INK} strokeWidth="3.8" />
          <polygon points="55,66 49,88 55,95 61,88" fill="#FACC15" stroke={INK} strokeWidth="2.5" />
          {/* Potato Bot head */}
          <ellipse cx="55" cy="44" rx="25" ry="24" fill="#FACC15" stroke={INK} strokeWidth="3.8" />
          {/* Cyan face screen */}
          <rect x="36" y="31" width="38" height="23" rx="7" fill="#22D3EE" stroke={INK} strokeWidth="3.2" />
          <circle cx="47" cy="41" r="3.2" fill={INK} />
          <circle cx="63" cy="41" r="3.2" fill={INK} />
          <path d="M47 48 Q55 53 63 48" fill="none" stroke={INK} strokeWidth="2.8" strokeLinecap="round" />
          {/* Mayor ribbon badge */}
          <circle cx="40" cy="80" r="6" fill="#FACC15" stroke={INK} strokeWidth="2.5" />
          {/* Bowler hat */}
          <rect x="31" y="19" width="48" height="5" rx="2.5" fill="#15803D" stroke={INK} strokeWidth="3" />
          <path d="M38 19 C38 6 72 6 72 19 Z" fill="#15803D" stroke={INK} strokeWidth="3" />
        </g>
      );

    case 'captain':
      return (
        <g>
          {/* Red coat with gold trim */}
          <path d="M26 65 L84 65 L80 98 L30 98 Z" fill="#EF4444" stroke={INK} strokeWidth="3.8" />
          <rect x="49" y="65" width="12" height="33" fill="#FACC15" stroke={INK} strokeWidth="2.5" />
          {/* Potato Bot head */}
          <ellipse cx="55" cy="46" rx="24" ry="22" fill="#EAB308" stroke={INK} strokeWidth="3.8" />
          {/* Cyan screen face with eye patch */}
          <rect x="36" y="35" width="38" height="20" rx="6" fill="#22D3EE" stroke={INK} strokeWidth="3" />
          <circle cx="47" cy="44" r="5" fill={INK} />
          <line x1="36" y1="39" x2="74" y2="47" stroke={INK} strokeWidth="2.5" />
          <circle cx="63" cy="44" r="3" fill={INK} />
          <path d="M48 51 Q55 55 62 51" fill="none" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
          {/* Feathers */}
          <path d="M68 18 C82 5 92 14 78 24 Z" fill="#EF4444" stroke={INK} strokeWidth="2.8" />
          <path d="M62 15 C74 2 84 8 72 20 Z" fill="#9333EA" stroke={INK} strokeWidth="2.8" />
          {/* Tricorn skull hat */}
          <path d="M22 30 Q55 8 88 30 L78 36 L32 36 Z" fill="#1E293B" stroke={INK} strokeWidth="3.5" />
          <circle cx="55" cy="24" r="5" fill="#FFFFFF" stroke={INK} strokeWidth="2.2" />
        </g>
      );

    case 'badgers':
      return (
        <g>
          {/* Mr. Badger (left) */}
          <circle cx="35" cy="30" r="7" fill="#1E293B" stroke={INK} strokeWidth="3" />
          <circle cx="50" cy="30" r="7" fill="#1E293B" stroke={INK} strokeWidth="3" />
          <path d="M20 72 L60 72 L56 98 L24 98 Z" fill="#F59E0B" stroke={INK} strokeWidth="3.5" />
          <ellipse cx="38" cy="48" rx="19" ry="17" fill="#FFFFFF" stroke={INK} strokeWidth="3.5" />
          <path d="M27 36 L34 36 L36 52 L25 52 Z" fill="#1E293B" />
          <path d="M42 36 L49 36 L51 52 L40 52 Z" fill="#1E293B" />
          <circle cx="31" cy="45" r="2.6" fill="#FFFFFF" />
          <circle cx="45" cy="45" r="2.6" fill="#FFFFFF" />
          <circle cx="38" cy="54" r="3.5" fill={INK} />

          {/* Mrs. Badger (right) */}
          <circle cx="64" cy="32" r="6.5" fill="#1E293B" stroke={INK} strokeWidth="3" />
          <circle cx="80" cy="32" r="6.5" fill="#1E293B" stroke={INK} strokeWidth="3" />
          <path d="M54 73 L92 73 L89 98 L57 98 Z" fill="#9333EA" stroke={INK} strokeWidth="3.5" />
          <ellipse cx="72" cy="50" rx="18" ry="16" fill="#FFFFFF" stroke={INK} strokeWidth="3.5" />
          <path d="M62 39 L68 39 L70 53 L60 53 Z" fill="#1E293B" />
          <path d="M76 39 L82 39 L84 53 L74 53 Z" fill="#1E293B" />
          <circle cx="65" cy="47" r="2.4" fill="#FFFFFF" />
          <circle cx="79" cy="47" r="2.4" fill="#FFFFFF" />
          <circle cx="72" cy="56" r="3.2" fill={INK} />
          {/* Little flower on Mrs. Badger */}
          <circle cx="83" cy="36" r="5" fill="#EC4899" stroke={INK} strokeWidth="2.5" />
        </g>
      );

    case 'owl':
      return (
        <g>
          {/* Body */}
          <ellipse cx="55" cy="66" rx="28" ry="29" fill="#92400E" stroke={INK} strokeWidth="3.8" />
          <ellipse cx="55" cy="70" rx="17" ry="20" fill="#FEF3C7" stroke={INK} strokeWidth="3" />
          {/* Wings */}
          <path d="M27 56 C14 64 16 84 32 84 Z" fill="#78350F" stroke={INK} strokeWidth="3.5" />
          <path d="M83 56 C96 64 94 84 78 84 Z" fill="#78350F" stroke={INK} strokeWidth="3.5" />
          {/* Ear tufts */}
          <polygon points="34,26 24,10 44,20" fill="#78350F" stroke={INK} strokeWidth="3.2" />
          <polygon points="76,26 86,10 66,20" fill="#78350F" stroke={INK} strokeWidth="3.2" />
          {/* Face */}
          <ellipse cx="55" cy="38" rx="24" ry="20" fill="#B45309" stroke={INK} strokeWidth="3.8" />
          {/* Big wise spectacles */}
          <circle cx="44" cy="38" r="10" fill="#FFFFFF" stroke={INK} strokeWidth="3.5" />
          <circle cx="66" cy="38" r="10" fill="#FFFFFF" stroke={INK} strokeWidth="3.5" />
          <line x1="54" y1="38" x2="56" y2="38" stroke={INK} strokeWidth="3.5" />
          <circle cx="44" cy="38" r="4" fill={INK} />
          <circle cx="66" cy="38" r="4" fill={INK} />
          {/* Beak */}
          <polygon points="50,45 60,45 55,54" fill="#FACC15" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
        </g>
      );
  }
}
