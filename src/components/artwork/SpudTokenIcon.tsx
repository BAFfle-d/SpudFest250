import React from 'react';

interface SpudTokenIconProps {
  className?: string;
}

export const SpudTokenIcon: React.FC<SpudTokenIconProps> = ({ className = 'w-6 h-6' }) => {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <circle cx="16" cy="16" r="13.5" fill="#FACC15" stroke="#111827" strokeWidth="3" />
      <circle cx="16" cy="16" r="9.5" fill="#FEF08A" stroke="#111827" strokeWidth="2" />
      <ellipse cx="16" cy="16" rx="5.5" ry="4" fill="#CA8A04" stroke="#111827" strokeWidth="1.8" />
      <circle cx="14.5" cy="15" r="0.9" fill="#111827" />
      <circle cx="17.5" cy="17" r="0.9" fill="#111827" />
    </svg>
  );
};
