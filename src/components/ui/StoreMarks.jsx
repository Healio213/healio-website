import React from 'react';

// Zeichen von App Store und Google Play für die Store-Knöpfe (Fußzeile und /tree).
export const AppleMark = () => (
  <svg viewBox="0 0 24 24" className="h-7 w-7 shrink-0" fill="currentColor" aria-hidden="true">
    <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.08-.48-3.23 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.06 7.31c1.23.07 2.09.68 2.81.73 1.08-.22 2.11-.85 3.27-.76 1.39.11 2.44.66 3.13 1.65-2.87 1.72-2.19 5.5.44 6.56-.53 1.4-1.21 2.8-1.66 4.79ZM12.03 7.25c-.15-2.08 1.55-3.79 3.49-3.95.27 2.4-2.17 4.2-3.49 3.95Z" />
  </svg>
);

export const PlayStoreMark = () => (
  <svg viewBox="0 0 32 36" className="h-7 w-7 shrink-0" aria-hidden="true">
    <path fill="#34A853" d="M1.8 1.5A3.1 3.1 0 0 0 1 3.7v28.6c0 .8.3 1.6.8 2.2l16-16.5-16-16.5Z" />
    <path fill="#FBBC04" d="m23.1 23.5-5.3-5.5-16 16.5c.9.9 2.3 1 3.5.3l17.8-11.3Z" />
    <path fill="#EA4335" d="M23.1 12.5 5.3 1.2C4.1.5 2.7.6 1.8 1.5l16 16.5 5.3-5.5Z" />
    <path fill="#4285F4" d="M30 16.9 23.1 12.5 17.8 18l5.3 5.5 6.9-4.4c1.3-.8 1.3-1.4 0-2.2Z" />
  </svg>
);
