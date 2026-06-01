interface Props { className?: string }

export default function NoFeedIllustration({ className = '' }: Props) {
  return (
    <svg viewBox="0 0 320 120" xmlns="http://www.w3.org/2000/svg" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="feed-fade" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0%" stopColor="#4ade80" stopOpacity="0" />
          <stop offset="50%" stopColor="#4ade80" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#4ade80" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Fake feed cards stacking down */}
      <g opacity="0.35">
        <rect x="56" y="14" width="208" height="22" rx="4" stroke="#52525b" strokeWidth="1" />
        <circle cx="68" cy="25" r="5" fill="#3f3f46" />
        <rect x="80" y="20" width="60" height="3" rx="1.5" fill="#52525b" />
        <rect x="80" y="27" width="100" height="3" rx="1.5" fill="#3f3f46" />
      </g>
      <g opacity="0.5">
        <rect x="56" y="46" width="208" height="22" rx="4" stroke="#52525b" strokeWidth="1" />
        <circle cx="68" cy="57" r="5" fill="#3f3f46" />
        <rect x="80" y="52" width="80" height="3" rx="1.5" fill="#52525b" />
        <rect x="80" y="59" width="120" height="3" rx="1.5" fill="#3f3f46" />
      </g>
      <g opacity="0.7">
        <rect x="56" y="78" width="208" height="22" rx="4" stroke="#52525b" strokeWidth="1" />
        <circle cx="68" cy="89" r="5" fill="#3f3f46" />
        <rect x="80" y="84" width="70" height="3" rx="1.5" fill="#52525b" />
        <rect x="80" y="91" width="110" height="3" rx="1.5" fill="#3f3f46" />
      </g>

      {/* The strike — slash */}
      <line x1="20" y1="105" x2="300" y2="14" stroke="url(#feed-fade)" strokeWidth="3" strokeLinecap="round" />
      <line x1="20" y1="105" x2="300" y2="14" stroke="#4ade80" strokeOpacity="0.55" strokeWidth="1.5" strokeLinecap="round" />

      {/* Endpoint dots */}
      <circle cx="20" cy="105" r="4" fill="#4ade80" fillOpacity="0.5" />
      <circle cx="300" cy="14" r="4" fill="#4ade80" />
    </svg>
  );
}
