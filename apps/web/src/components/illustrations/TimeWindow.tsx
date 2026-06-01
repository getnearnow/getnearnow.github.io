interface Props { className?: string }

export default function TimeWindow({ className = '' }: Props) {
  return (
    <svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg" fill="none" className={className} aria-hidden="true">
      <defs>
        <radialGradient id="time-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#4ade80" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#4ade80" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="160" height="160" fill="url(#time-glow)" />

      {/* Clock outer ring */}
      <circle cx="80" cy="80" r="58" stroke="#4ade80" strokeOpacity="0.18" strokeWidth="1" />

      {/* Tick marks */}
      {Array.from({ length: 12 }).map((_, i) => {
        const angle = (i / 12) * Math.PI * 2 - Math.PI / 2;
        const x1 = 80 + Math.cos(angle) * 58;
        const y1 = 80 + Math.sin(angle) * 58;
        const x2 = 80 + Math.cos(angle) * (i % 3 === 0 ? 50 : 53);
        const y2 = 80 + Math.sin(angle) * (i % 3 === 0 ? 50 : 53);
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#4ade80" strokeOpacity={i % 3 === 0 ? 0.5 : 0.22} strokeWidth="1" />;
      })}

      {/* Active arc — the "time window" */}
      <path
        d="M80 22 A 58 58 0 0 1 138 80"
        stroke="#4ade80"
        strokeOpacity="0.85"
        strokeWidth="2.5"
        strokeLinecap="round"
      />

      {/* Two people meeting (dots) + connection */}
      <line x1="60" y1="80" x2="100" y2="80" stroke="#4ade80" strokeOpacity="0.55" strokeWidth="1.2" />
      <circle cx="60" cy="80" r="5" fill="#4ade80" />
      <circle cx="100" cy="80" r="5" fill="#4ade80" />

      {/* Pulse at meeting point */}
      <circle cx="80" cy="80" r="3" fill="#4ade80">
        <animate attributeName="r" values="2;7;2" dur="2.4s" repeatCount="indefinite" />
        <animate attributeName="opacity" values="1;0;1" dur="2.4s" repeatCount="indefinite" />
      </circle>
      <circle cx="80" cy="80" r="2.5" fill="#0a0a0b" stroke="#4ade80" strokeWidth="1.2" />
    </svg>
  );
}
