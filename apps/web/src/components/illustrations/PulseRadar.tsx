interface Props { className?: string }

export default function PulseRadar({ className = '' }: Props) {
  return (
    <svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg" fill="none" className={className} aria-hidden="true">
      <defs>
        <radialGradient id="pulse-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#4ade80" stopOpacity="0.18" />
          <stop offset="70%" stopColor="#4ade80" stopOpacity="0.04" />
          <stop offset="100%" stopColor="#4ade80" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="160" height="160" fill="url(#pulse-glow)" />

      {/* Radar rings */}
      <circle cx="80" cy="80" r="68" stroke="#4ade80" strokeOpacity="0.08" strokeWidth="1" />
      <circle cx="80" cy="80" r="50" stroke="#4ade80" strokeOpacity="0.16" strokeWidth="1" />
      <circle cx="80" cy="80" r="32" stroke="#4ade80" strokeOpacity="0.3" strokeWidth="1">
        <animate attributeName="r" values="28;36;28" dur="3s" repeatCount="indefinite" />
        <animate attributeName="stroke-opacity" values="0.45;0.1;0.45" dur="3s" repeatCount="indefinite" />
      </circle>

      {/* Crosshair ticks */}
      <line x1="80" y1="8" x2="80" y2="20" stroke="#4ade80" strokeOpacity="0.25" strokeWidth="1" />
      <line x1="80" y1="140" x2="80" y2="152" stroke="#4ade80" strokeOpacity="0.25" strokeWidth="1" />
      <line x1="8" y1="80" x2="20" y2="80" stroke="#4ade80" strokeOpacity="0.25" strokeWidth="1" />
      <line x1="140" y1="80" x2="152" y2="80" stroke="#4ade80" strokeOpacity="0.25" strokeWidth="1" />

      {/* Sweep beam */}
      <path d="M80 80 L 80 12 A 68 68 0 0 1 144 100 Z" fill="#4ade80" fillOpacity="0.05">
        <animateTransform
          attributeName="transform"
          type="rotate"
          from="0 80 80"
          to="360 80 80"
          dur="6s"
          repeatCount="indefinite"
        />
      </path>

      {/* Pin */}
      <path d="M80 56c-7 0-12 5-12 12 0 9 12 22 12 22s12-13 12-22c0-7-5-12-12-12z" fill="#4ade80" />
      <circle cx="80" cy="67" r="4.5" fill="#0a0a0b" />
    </svg>
  );
}
