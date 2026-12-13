import React from 'react';

/* DocConnect logo — teal cross with S-curve, matches the brand image */
export function LogoIcon({ size = 36 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="g1" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#4eecd4"/>
          <stop offset="100%" stopColor="#10b981"/>
        </linearGradient>
        <linearGradient id="g2" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#2dd4bf"/>
          <stop offset="100%" stopColor="#059669"/>
        </linearGradient>
      </defs>
      {/* Top-left square */}
      <rect x="2"  y="2"  width="18" height="18" rx="5" fill="url(#g1)" opacity="0.9"/>
      {/* Top-right square */}
      <rect x="28" y="2"  width="18" height="18" rx="5" fill="url(#g2)" opacity="0.85"/>
      {/* Bottom-left square */}
      <rect x="2"  y="28" width="18" height="18" rx="5" fill="url(#g2)" opacity="0.85"/>
      {/* Bottom-right square */}
      <rect x="28" y="28" width="18" height="18" rx="5" fill="url(#g1)" opacity="0.9"/>
      {/* S-curve */}
      <path
        d="M18 16 C18 20 22 20 24 24 C26 28 30 28 30 32"
        stroke="white"
        strokeWidth="3.5"
        strokeLinecap="round"
        fill="none"
        opacity="0.95"
      />
    </svg>
  );
}

export function LogoFull({ size = 36, dark = false }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
      <LogoIcon size={size} />
      <span style={{
        fontFamily: "'Sora', 'Inter', sans-serif",
        fontSize: size * 0.56,
        fontWeight: 800,
        letterSpacing: '-0.02em',
        color: dark ? 'white' : '#0f172a',
        lineHeight: 1,
      }}>
        Doc<span style={{ color: '#10b981' }}>connect</span>
      </span>
    </div>
  );
}
