import { useEffect, useState } from 'react';

interface Props {
  expiresAt: string;
}

function formatTime(ms: number): string {
  if (ms <= 0) return 'expired';
  const totalSec = Math.floor(ms / 1000);
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m`;
  return `${s}s`;
}

export default function CountdownTimer({ expiresAt }: Props) {
  const [remaining, setRemaining] = useState(() => new Date(expiresAt).getTime() - Date.now());

  useEffect(() => {
    const id = setInterval(() => {
      setRemaining(new Date(expiresAt).getTime() - Date.now());
    }, 1000);
    return () => clearInterval(id);
  }, [expiresAt]);

  const isUrgent = remaining > 0 && remaining < 5 * 60 * 1000; // < 5 min

  return (
    <span className={isUrgent ? 'text-amber-400' : ''}>
      {formatTime(remaining)}
    </span>
  );
}
