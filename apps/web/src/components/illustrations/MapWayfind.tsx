interface Props { className?: string }

export default function MapWayfind({ className = '' }: Props) {
  return (
    <svg viewBox="0 0 240 240" xmlns="http://www.w3.org/2000/svg" fill="none" className={className} aria-hidden="true">
      <defs>
        <radialGradient id="map-vignette" cx="50%" cy="50%" r="55%">
          <stop offset="60%" stopColor="#0a0a0b" stopOpacity="0" />
          <stop offset="100%" stopColor="#0a0a0b" stopOpacity="0.85" />
        </radialGradient>
        <radialGradient id="map-pulse" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#4ade80" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#4ade80" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Background tile */}
      <rect width="240" height="240" fill="#0c0c0e" />

      {/* Street grid */}
      <line x1="0" y1="48" x2="240" y2="48" stroke="#1c1c20" strokeWidth="1" />
      <line x1="0" y1="120" x2="240" y2="120" stroke="#22222a" strokeWidth="2" />
      <line x1="0" y1="184" x2="240" y2="184" stroke="#1c1c20" strokeWidth="1" />
      <line x1="56" y1="0" x2="56" y2="240" stroke="#1c1c20" strokeWidth="1" />
      <line x1="120" y1="0" x2="120" y2="240" stroke="#22222a" strokeWidth="2" />
      <line x1="190" y1="0" x2="190" y2="240" stroke="#1c1c20" strokeWidth="1" />

      {/* Diagonal accent road */}
      <line x1="0" y1="220" x2="240" y2="20" stroke="#1c1c20" strokeWidth="1" />

      {/* Building blocks */}
      <rect x="14" y="14" width="28" height="22" fill="#16161a" stroke="#26262c" strokeWidth="0.5" />
      <rect x="68" y="14" width="40" height="22" fill="#16161a" stroke="#26262c" strokeWidth="0.5" />
      <rect x="138" y="14" width="38" height="22" fill="#16161a" stroke="#26262c" strokeWidth="0.5" />
      <rect x="202" y="14" width="26" height="22" fill="#16161a" stroke="#26262c" strokeWidth="0.5" />

      <rect x="14" y="62" width="28" height="44" fill="#16161a" stroke="#26262c" strokeWidth="0.5" />
      <rect x="68" y="62" width="40" height="44" fill="#16161a" stroke="#26262c" strokeWidth="0.5" />
      <rect x="138" y="62" width="38" height="44" fill="#16161a" stroke="#26262c" strokeWidth="0.5" />
      <rect x="202" y="62" width="26" height="44" fill="#16161a" stroke="#26262c" strokeWidth="0.5" />

      <rect x="14" y="134" width="28" height="36" fill="#16161a" stroke="#26262c" strokeWidth="0.5" />
      <rect x="138" y="134" width="38" height="36" fill="#16161a" stroke="#26262c" strokeWidth="0.5" />
      <rect x="202" y="134" width="26" height="36" fill="#16161a" stroke="#26262c" strokeWidth="0.5" />

      <rect x="14" y="196" width="28" height="32" fill="#16161a" stroke="#26262c" strokeWidth="0.5" />
      <rect x="68" y="196" width="40" height="32" fill="#16161a" stroke="#26262c" strokeWidth="0.5" />
      <rect x="138" y="196" width="38" height="32" fill="#16161a" stroke="#26262c" strokeWidth="0.5" />
      <rect x="202" y="196" width="26" height="32" fill="#16161a" stroke="#26262c" strokeWidth="0.5" />

      {/* Pulse circle behind the pin */}
      <circle cx="120" cy="120" r="60" fill="url(#map-pulse)">
        <animate attributeName="r" values="30;70;30" dur="3.2s" repeatCount="indefinite" />
        <animate attributeName="opacity" values="0.6;0;0.6" dur="3.2s" repeatCount="indefinite" />
      </circle>

      {/* Secondary nearby pins (faded) */}
      <circle cx="64" cy="160" r="3" fill="#4ade80" fillOpacity="0.5" />
      <circle cx="180" cy="76" r="3" fill="#4ade80" fillOpacity="0.5" />
      <circle cx="180" cy="160" r="3" fill="#4ade80" fillOpacity="0.4" />

      {/* The central pin — a "you are here" / "host is here" marker */}
      <path d="M120 92c-9 0-16 7-16 16 0 12 16 30 16 30s16-18 16-30c0-9-7-16-16-16z" fill="#4ade80" />
      <circle cx="120" cy="108" r="6" fill="#0a0a0b" />

      {/* Vignette over edges */}
      <rect width="240" height="240" fill="url(#map-vignette)" />
    </svg>
  );
}
