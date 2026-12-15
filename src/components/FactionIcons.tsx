import React from 'react';

// Alliance Golden Lion Emblem
export const AllianceLionIcon: React.FC<{ className?: string; size?: number }> = ({
  className = 'w-5 h-5 text-blue-400',
  size = 20
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="currentColor"
    className={`shrink-0 ${className}`}
  >
    <path d="M12 2L9.5 5.5L7 4.5L7.5 8L4.5 9.5L6.5 12.5L4 15.5L7.5 16L8 19.5L11 18L12 21.5L13 18L16 19.5L16.5 16L20 15.5L17.5 12.5L19.5 9.5L16.5 8L17 4.5L14.5 5.5L12 2ZM12 6.5C14.5 6.5 15.5 8.5 15 10.5C14.5 12.5 13.5 14 12 15C10.5 14 9.5 12.5 9 10.5C8.5 8.5 9.5 6.5 12 6.5ZM10.5 9.5C10.2 9.5 10 9.7 10 10C10 10.3 10.2 10.5 10.5 10.5C10.8 10.5 11 10.3 11 10C11 9.7 10.8 9.5 10.5 9.5ZM13.5 9.5C13.2 9.5 13 9.7 13 10C13 10.3 13.2 10.5 13.5 10.5C13.8 10.5 14 10.3 14 10C14 9.7 13.8 9.5 13.5 9.5Z" />
  </svg>
);

// Horde Crimson Crest Emblem
export const HordeCrestIcon: React.FC<{ className?: string; size?: number }> = ({
  className = 'w-5 h-5 text-red-500',
  size = 20
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="currentColor"
    className={`shrink-0 ${className}`}
  >
    <path d="M12 2C8 2 5.5 4.5 5.5 8C5.5 10.5 7 12.5 8.5 14L6 17.5L8.5 18L10 16.5L12 22L14 16.5L15.5 18L18 17.5L15.5 14C17 12.5 18.5 10.5 18.5 8C18.5 4.5 16 2 12 2ZM12 6C13.5 6 14.5 7.5 14.5 9C14.5 10.5 13.5 11.5 12 12.5C10.5 11.5 9.5 10.5 9.5 9C9.5 7.5 10.5 6 12 6ZM10.5 13.5L12 15L13.5 13.5C14.2 12.8 15 11.8 15.5 10.8C16 11.8 16.5 13 16.5 14C16.5 15.5 15 16.5 13.5 16.5L12 16L10.5 16.5C9 16.5 7.5 15.5 7.5 14C7.5 13 8 11.8 8.5 10.8C9 11.8 9.8 12.8 10.5 13.5Z" />
  </svg>
);

// Wrath of the Lich King Frost Rune Emblem
export const WotlkFrostIcon: React.FC<{ className?: string; size?: number }> = ({
  className = 'w-5 h-5 text-cyan-400',
  size = 20
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={`shrink-0 ${className}`}
  >
    <path d="M12 2v20M2 12h20" />
    <path d="m4.93 4.93 14.14 14.14M4.93 19.07 19.07 4.93" />
    <circle cx="12" cy="12" r="3" fill="currentColor" fillOpacity="0.25" />
    <path d="M12 5l-2-2m4 0l-2 2M12 19l-2 2m4 0l-2-2M5 12l-2-2m0 4l2-2M19 12l2-2m0 4l-2-2" />
  </svg>
);

// The War Within Titan Core Emblem
export const TwwTitanIcon: React.FC<{ className?: string; size?: number }> = ({
  className = 'w-5 h-5 text-amber-400',
  size = 20
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={`shrink-0 ${className}`}
  >
    <polygon points="12 2 22 8.5 22 15.5 12 22 2 15.5 2 8.5 12 2" />
    <circle cx="12" cy="12" r="4" fill="currentColor" fillOpacity="0.25" />
    <line x1="12" y1="2" x2="12" y2="8" />
    <line x1="12" y1="16" x2="12" y2="22" />
    <line x1="2" y1="12" x2="8" y2="12" />
    <line x1="16" y1="12" x2="22" y2="12" />
  </svg>
);
