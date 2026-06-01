interface Props { className?: string }

export default function NodeCluster({ className = '' }: Props) {
  return (
    <svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg" fill="none" className={className} aria-hidden="true">
      <defs>
        <radialGradient id="cluster-glow" cx="50%" cy="50%" r="40%">
          <stop offset="0%" stopColor="#4ade80" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#4ade80" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="160" height="160" fill="url(#cluster-glow)" />

      {/* Connections */}
      <line x1="80" y1="80" x2="34" y2="48" stroke="#4ade80" strokeOpacity="0.3" strokeWidth="1" strokeDasharray="2 3" />
      <line x1="80" y1="80" x2="126" y2="42" stroke="#4ade80" strokeOpacity="0.3" strokeWidth="1" strokeDasharray="2 3" />
      <line x1="80" y1="80" x2="44" y2="118" stroke="#4ade80" strokeOpacity="0.3" strokeWidth="1" strokeDasharray="2 3" />
      <line x1="80" y1="80" x2="124" y2="120" stroke="#4ade80" strokeOpacity="0.3" strokeWidth="1" strokeDasharray="2 3" />
      <line x1="80" y1="80" x2="80" y2="22" stroke="#4ade80" strokeOpacity="0.15" strokeWidth="1" strokeDasharray="2 3" />
      <line x1="80" y1="80" x2="80" y2="138" stroke="#4ade80" strokeOpacity="0.15" strokeWidth="1" strokeDasharray="2 3" />

      {/* Outer dots — represent rooms / people nearby */}
      <circle cx="34" cy="48" r="4" fill="#4ade80" fillOpacity="0.65" />
      <circle cx="126" cy="42" r="3.5" fill="#4ade80" fillOpacity="0.5" />
      <circle cx="44" cy="118" r="3.5" fill="#4ade80" fillOpacity="0.5" />
      <circle cx="124" cy="120" r="4" fill="#4ade80" fillOpacity="0.7" />
      <circle cx="80" cy="22" r="2.5" fill="#4ade80" fillOpacity="0.3" />
      <circle cx="80" cy="138" r="2.5" fill="#4ade80" fillOpacity="0.3" />

      {/* Far-cluster faint dots */}
      <circle cx="20" cy="86" r="2" fill="#4ade80" fillOpacity="0.25" />
      <circle cx="142" cy="80" r="2" fill="#4ade80" fillOpacity="0.25" />

      {/* Center — "you" */}
      <circle cx="80" cy="80" r="14" fill="none" stroke="#4ade80" strokeOpacity="0.4" strokeWidth="1">
        <animate attributeName="r" values="12;18;12" dur="3.2s" repeatCount="indefinite" />
        <animate attributeName="stroke-opacity" values="0.55;0.1;0.55" dur="3.2s" repeatCount="indefinite" />
      </circle>
      <circle cx="80" cy="80" r="6.5" fill="#4ade80" />
    </svg>
  );
}
