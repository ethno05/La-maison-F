import React from 'react';

export function MoroccanArchTop({
  className = '',
  strokeColor = '#C9A86A',
}: {
  className?: string;
  strokeColor?: string;
}) {
  return (
    <svg
      viewBox="0 0 240 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M8 62 C8 34, 48 16, 120 4 C192 16, 232 34, 232 62"
        stroke={strokeColor}
        strokeWidth="1.5"
      />
      <path
        d="M16 62 C16 38, 52 22, 120 11 C188 22, 224 38, 224 62"
        stroke={strokeColor}
        strokeWidth="0.75"
        strokeOpacity="0.65"
      />
    </svg>
  );
}

export function ZelligeDivider({
  className = '',
  color = '#C9A86A',
}: {
  className?: string;
  color?: string;
}) {
  return (
    <div className={`flex items-center justify-center gap-4 ${className}`} aria-hidden="true">
      <span className="h-px flex-1 max-w-[140px]" style={{ backgroundColor: color, opacity: 0.45 }} />
      <svg
        width="26"
        height="26"
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Moroccan 8-pointed Rub el Hizb star */}
        <rect
          x="7"
          y="7"
          width="18"
          height="18"
          stroke={color}
          strokeWidth="1.2"
        />
        <rect
          x="7"
          y="7"
          width="18"
          height="18"
          transform="rotate(45 16 16)"
          stroke={color}
          strokeWidth="1.2"
        />
        <circle cx="16" cy="16" r="2.2" fill={color} />
      </svg>
      <span className="h-px flex-1 max-w-[140px]" style={{ backgroundColor: color, opacity: 0.45 }} />
    </div>
  );
}

export function MoroccanLanternMark({
  className = 'w-6 h-9',
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 36 56"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <line x1="18" y1="0" x2="18" y2="8" stroke="#C9A86A" strokeWidth="1.2" />
      <circle cx="18" cy="10" r="2" stroke="#C9A86A" strokeWidth="1.2" />
      <path
        d="M18 12 L27 21 L27 38 L18 47 L9 38 L9 21 Z"
        fill="#6E2E32"
        stroke="#C9A86A"
        strokeWidth="1.3"
      />
      <line x1="14" y1="21" x2="14" y2="38" stroke="#C9A86A" strokeWidth="0.9" />
      <line x1="22" y1="21" x2="22" y2="38" stroke="#C9A86A" strokeWidth="0.9" />
      <line x1="18" y1="47" x2="18" y2="54" stroke="#C9A86A" strokeWidth="1.2" />
    </svg>
  );
}

export function ZelligeBorderPattern({
  className = '',
  color = '#C9A86A',
}: {
  className?: string;
  color?: string;
}) {
  return (
    <svg
      className={`w-full h-4 ${className}`}
      preserveAspectRatio="none"
      viewBox="0 0 1200 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <pattern id="zellige-frieze" width="40" height="20" patternUnits="userSpaceOnUse">
        <path
          d="M0 10 L10 2 L20 10 L30 2 L40 10 L30 18 L20 10 L10 18 Z"
          stroke={color}
          strokeWidth="0.8"
          strokeOpacity="0.4"
        />
        <circle cx="20" cy="10" r="1.3" fill={color} fillOpacity="0.45" />
      </pattern>
      <rect width="1200" height="20" fill="url(#zellige-frieze)" />
    </svg>
  );
}
