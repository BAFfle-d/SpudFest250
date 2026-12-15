import React from 'react';

const INK = '#111827';
const S = { stroke: INK, strokeWidth: 3.5, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };

/**
 * One simple coloring-book picture per spelling word. The picture is the clue,
 * so every word the game can ask for must have a case here.
 */
export const WordPicture: React.FC<{ word: string; className?: string }> = ({
  word,
  className = 'w-full h-full',
}) => (
  <svg viewBox="0 0 80 80" className={className} role="img" aria-label={word}>
    {renderWord(word)}
  </svg>
);

function renderWord(word: string): React.ReactNode {
  switch (word) {
    case 'cat':
      return (
        <g>
          <polygon points="18,32 22,10 36,24" fill="#F97316" {...S} />
          <polygon points="62,32 58,10 44,24" fill="#F97316" {...S} />
          <circle cx="40" cy="44" r="23" fill="#FDBA74" {...S} />
          <circle cx="31" cy="40" r="3" fill={INK} />
          <circle cx="49" cy="40" r="3" fill={INK} />
          <polygon points="40,47 36,51 44,51" fill="#EC4899" stroke={INK} strokeWidth="2" />
          <path d="M14 48 L28 50 M14 56 L28 54 M66 48 L52 50 M66 56 L52 54" {...S} strokeWidth="2" fill="none" />
        </g>
      );
    case 'dog':
      return (
        <g>
          <ellipse cx="18" cy="38" rx="9" ry="16" fill="#92400E" {...S} />
          <ellipse cx="62" cy="38" rx="9" ry="16" fill="#92400E" {...S} />
          <circle cx="40" cy="40" r="22" fill="#FCD34D" {...S} />
          <circle cx="32" cy="36" r="3" fill={INK} />
          <circle cx="48" cy="36" r="3" fill={INK} />
          <ellipse cx="40" cy="47" rx="6" ry="4" fill={INK} />
          <path d="M40 51 L40 56 M34 58 Q40 62 46 58" {...S} strokeWidth="2.5" fill="none" />
        </g>
      );
    case 'pig':
      return (
        <g>
          <polygon points="20,26 22,10 34,20" fill="#F9A8D4" {...S} />
          <polygon points="60,26 58,10 46,20" fill="#F9A8D4" {...S} />
          <circle cx="40" cy="42" r="24" fill="#FBCFE8" {...S} />
          <circle cx="31" cy="35" r="3" fill={INK} />
          <circle cx="49" cy="35" r="3" fill={INK} />
          <ellipse cx="40" cy="49" rx="10" ry="7" fill="#F472B6" {...S} />
          <circle cx="36" cy="49" r="2" fill={INK} />
          <circle cx="44" cy="49" r="2" fill={INK} />
        </g>
      );
    case 'hen':
      return (
        <g>
          <path d="M34 12 Q38 4 42 12 Q46 4 50 12 Z" fill="#EF4444" {...S} />
          <ellipse cx="38" cy="50" rx="24" ry="18" fill="#FFFFFF" {...S} />
          <circle cx="46" cy="26" r="12" fill="#FFFFFF" {...S} />
          <circle cx="49" cy="24" r="2.5" fill={INK} />
          <polygon points="58,26 68,29 58,32" fill="#F59E0B" {...S} strokeWidth="2.5" />
          <path d="M26 46 Q34 56 44 48" {...S} fill="none" strokeWidth="2.5" />
          <path d="M32 68 L32 76 M44 68 L44 76" {...S} stroke="#F59E0B" strokeWidth="3.5" />
        </g>
      );
    case 'fox':
      return (
        <g>
          <polygon points="16,30 18,8 34,22" fill="#EA580C" {...S} />
          <polygon points="64,30 62,8 46,22" fill="#EA580C" {...S} />
          <path d="M14 28 Q40 16 66 28 Q62 56 40 70 Q18 56 14 28 Z" fill="#F97316" {...S} />
          <path d="M26 50 Q40 46 54 50 Q48 64 40 70 Q32 64 26 50 Z" fill="#FFFFFF" {...S} strokeWidth="2.5" />
          <circle cx="31" cy="38" r="3" fill={INK} />
          <circle cx="49" cy="38" r="3" fill={INK} />
          <circle cx="40" cy="62" r="3.5" fill={INK} />
        </g>
      );
    case 'bug':
      return (
        <g>
          <path d="M34 18 Q30 8 24 8 M46 18 Q50 8 56 8" {...S} fill="none" strokeWidth="2.5" />
          <circle cx="40" cy="24" r="9" fill={INK} />
          <ellipse cx="40" cy="48" rx="22" ry="24" fill="#EF4444" {...S} />
          <line x1="40" y1="25" x2="40" y2="72" stroke={INK} strokeWidth="3" />
          <circle cx="30" cy="42" r="4" fill={INK} />
          <circle cx="50" cy="42" r="4" fill={INK} />
          <circle cx="31" cy="58" r="4" fill={INK} />
          <circle cx="49" cy="58" r="4" fill={INK} />
        </g>
      );
    case 'sun':
      return (
        <g>
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
            const a = (i * Math.PI) / 4;
            return (
              <line
                key={i}
                x1={40 + Math.cos(a) * 24}
                y1={40 + Math.sin(a) * 24}
                x2={40 + Math.cos(a) * 34}
                y2={40 + Math.sin(a) * 34}
                {...S}
                stroke="#F59E0B"
                strokeWidth="4"
              />
            );
          })}
          <circle cx="40" cy="40" r="19" fill="#FACC15" {...S} />
          <circle cx="34" cy="37" r="2.5" fill={INK} />
          <circle cx="46" cy="37" r="2.5" fill={INK} />
          <path d="M33 45 Q40 51 47 45" {...S} fill="none" strokeWidth="2.5" />
        </g>
      );
    case 'hat':
      return (
        <g>
          <rect x="24" y="16" width="32" height="34" rx="6" fill="#9333EA" {...S} />
          <rect x="24" y="40" width="32" height="8" fill="#FACC15" {...S} strokeWidth="2.5" />
          <rect x="8" y="50" width="64" height="11" rx="5.5" fill="#9333EA" {...S} />
        </g>
      );
    case 'cup':
      return (
        <g>
          <path d="M18 24 L56 24 L52 66 L22 66 Z" fill="#60A5FA" {...S} />
          <path d="M55 32 Q70 32 68 46 Q66 56 53 56" {...S} fill="none" strokeWidth="4" />
          <path d="M30 16 Q34 10 30 4 M40 16 Q44 10 40 4" {...S} fill="none" strokeWidth="2.5" />
        </g>
      );
    case 'bus':
      return (
        <g>
          <rect x="8" y="18" width="64" height="40" rx="8" fill="#FACC15" {...S} />
          <rect x="14" y="24" width="14" height="12" rx="2" fill="#BAE6FD" {...S} strokeWidth="2.5" />
          <rect x="33" y="24" width="14" height="12" rx="2" fill="#BAE6FD" {...S} strokeWidth="2.5" />
          <rect x="52" y="24" width="14" height="12" rx="2" fill="#BAE6FD" {...S} strokeWidth="2.5" />
          <line x1="8" y1="44" x2="72" y2="44" stroke={INK} strokeWidth="2.5" />
          <circle cx="22" cy="60" r="7" fill="#374151" {...S} />
          <circle cx="58" cy="60" r="7" fill="#374151" {...S} />
        </g>
      );
    case 'bed':
      return (
        <g>
          <rect x="8" y="22" width="10" height="46" rx="3" fill="#92400E" {...S} />
          <rect x="12" y="40" width="60" height="18" rx="4" fill="#60A5FA" {...S} />
          <rect x="20" y="32" width="18" height="10" rx="5" fill="#FFFFFF" {...S} strokeWidth="2.5" />
          <line x1="68" y1="58" x2="68" y2="68" {...S} strokeWidth="5" />
        </g>
      );
    case 'box':
      return (
        <g>
          <polygon points="12,30 40,20 68,30 40,40" fill="#FDE68A" {...S} />
          <polygon points="12,30 40,40 40,70 12,60" fill="#F59E0B" {...S} />
          <polygon points="68,30 40,40 40,70 68,60" fill="#D97706" {...S} />
        </g>
      );
    case 'fish':
      return (
        <g>
          <path d="M12 40 Q32 16 56 40 Q32 64 12 40 Z" fill="#22D3EE" {...S} />
          <polygon points="56,40 72,26 72,54" fill="#0EA5E9" {...S} />
          <circle cx="24" cy="37" r="3" fill={INK} />
          <path d="M34 30 Q40 40 34 50" {...S} fill="none" strokeWidth="2.5" />
        </g>
      );
    case 'frog':
      return (
        <g>
          <circle cx="27" cy="26" r="10" fill="#22C55E" {...S} />
          <circle cx="53" cy="26" r="10" fill="#22C55E" {...S} />
          <ellipse cx="40" cy="48" rx="26" ry="19" fill="#4ADE80" {...S} />
          <circle cx="27" cy="26" r="3.5" fill={INK} />
          <circle cx="53" cy="26" r="3.5" fill={INK} />
          <path d="M28 50 Q40 60 52 50" {...S} fill="none" strokeWidth="3" />
        </g>
      );
    case 'ship':
      return (
        <g>
          <path d="M8 50 L72 50 L60 68 L20 68 Z" fill="#92400E" {...S} />
          <line x1="40" y1="50" x2="40" y2="8" stroke={INK} strokeWidth="3.5" />
          <polygon points="40,10 66,44 40,44" fill="#FFFFFF" {...S} />
          <polygon points="40,14 18,44 40,44" fill="#FFFFFF" {...S} />
          <path d="M40 8 L52 12 L40 16" fill="#EF4444" {...S} strokeWidth="2.5" />
          <path d="M4 74 Q14 68 24 74 Q34 68 44 74 Q54 68 64 74 Q72 70 78 74" {...S} stroke="#0EA5E9" fill="none" strokeWidth="2.5" />
        </g>
      );
    case 'duck':
      return (
        <g>
          <ellipse cx="38" cy="52" rx="26" ry="16" fill="#FACC15" {...S} />
          <circle cx="52" cy="28" r="13" fill="#FACC15" {...S} />
          <circle cx="55" cy="25" r="2.5" fill={INK} />
          <path d="M63 30 L75 31 L63 36 Z" fill="#F97316" {...S} strokeWidth="2.5" />
          <path d="M22 48 Q32 58 44 50" {...S} fill="none" strokeWidth="2.5" />
        </g>
      );
    case 'drum':
      return (
        <g>
          <path d="M14 32 L14 60 Q40 72 66 60 L66 32" fill="#EF4444" {...S} />
          <ellipse cx="40" cy="32" rx="26" ry="9" fill="#F8FAFC" {...S} />
          <path d="M14 40 L26 62 L40 42 L54 62 L66 40" {...S} fill="none" stroke="#FACC15" strokeWidth="3" />
          <line x1="48" y1="20" x2="70" y2="4" {...S} stroke="#92400E" strokeWidth="4" />
          <line x1="32" y1="20" x2="10" y2="4" {...S} stroke="#92400E" strokeWidth="4" />
        </g>
      );
    case 'star':
      return (
        <polygon
          points="40,6 49,29 74,30 54,45 61,70 40,56 19,70 26,45 6,30 31,29"
          fill="#FACC15"
          {...S}
        />
      );
    case 'nest':
      return (
        <g>
          <ellipse cx="32" cy="42" rx="8" ry="10" fill="#BAE6FD" {...S} strokeWidth="2.5" />
          <ellipse cx="48" cy="42" rx="8" ry="10" fill="#BAE6FD" {...S} strokeWidth="2.5" />
          <path d="M8 44 Q40 34 72 44 Q66 70 40 70 Q14 70 8 44 Z" fill="#A16207" {...S} />
          <path d="M14 52 Q40 46 66 52 M18 60 Q40 56 62 60" {...S} fill="none" strokeWidth="2" />
        </g>
      );
    case 'tent':
      return (
        <g>
          <polygon points="40,10 72,66 8,66" fill="#22C55E" {...S} />
          <polygon points="40,30 52,66 28,66" fill="#14532D" {...S} />
          <line x1="40" y1="10" x2="40" y2="4" {...S} />
        </g>
      );
    default:
      return (
        <g>
          <rect x="14" y="18" width="52" height="44" rx="12" fill="#FACC15" {...S} />
          <rect x="22" y="28" width="36" height="22" rx="6" fill="#22D3EE" {...S} strokeWidth="3" />
          <circle cx="33" cy="38" r="3" fill={INK} />
          <circle cx="47" cy="38" r="3" fill={INK} />
        </g>
      );
  }
}
