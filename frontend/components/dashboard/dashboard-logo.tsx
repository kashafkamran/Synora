export function SynoraLogo({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" fill="none">
      <defs>
        <linearGradient id="hexStroke" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#a855f7" />
          <stop offset="100%" stopColor="#22d3ee" />
        </linearGradient>
        <radialGradient id="hexFill" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#1a1530" />
          <stop offset="100%" stopColor="#0a0a14" />
        </radialGradient>
        <filter id="nodeGlow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="1.2" result="blur" />
          <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      <polygon points="50,8 86,29 86,71 50,92 14,71 14,29" fill="url(#hexFill)" stroke="url(#hexStroke)" strokeWidth="3" strokeLinejoin="round" />
      <g stroke="#a855f7" strokeOpacity="0.5" strokeWidth="1.2">
        <line x1="50" y1="50" x2="50" y2="28" /><line x1="50" y1="50" x2="72" y2="40" />
        <line x1="50" y1="50" x2="72" y2="62" /><line x1="50" y1="50" x2="50" y2="72" />
        <line x1="50" y1="50" x2="28" y2="62" /><line x1="50" y1="50" x2="28" y2="40" />
        <line x1="50" y1="28" x2="72" y2="40" /><line x1="72" y1="40" x2="72" y2="62" />
        <line x1="72" y1="62" x2="50" y2="72" /><line x1="50" y1="72" x2="28" y2="62" />
        <line x1="28" y1="62" x2="28" y2="40" /><line x1="28" y1="40" x2="50" y2="28" />
      </g>
      <g filter="url(#nodeGlow)">
        <circle cx="50" cy="50" r="3.5" fill="#a855f7" />
        <circle cx="50" cy="28" r="3" fill="#22d3ee" />
        <circle cx="72" cy="40" r="3" fill="#a855f7" />
        <circle cx="72" cy="62" r="3" fill="#22d3ee" />
        <circle cx="50" cy="72" r="3" fill="#a855f7" />
        <circle cx="28" cy="62" r="3" fill="#22d3ee" />
        <circle cx="28" cy="40" r="3" fill="#a855f7" />
      </g>
    </svg>
  );
}