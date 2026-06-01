import { useRef, useState, useEffect } from 'react';
import { RefreshCw } from 'lucide-react';

interface Props {
  onRefresh: () => Promise<unknown>;
  children: React.ReactNode;
  threshold?: number;
}

export default function PullToRefresh({ onRefresh, children, threshold = 70 }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [pull, setPull] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const startY = useRef<number | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    function onTouchStart(e: TouchEvent) {
      if (window.scrollY > 0) return;
      startY.current = e.touches[0].clientY;
    }
    function onTouchMove(e: TouchEvent) {
      if (startY.current === null) return;
      const dy = e.touches[0].clientY - startY.current;
      if (dy > 0 && window.scrollY === 0) {
        setPull(Math.min(dy * 0.5, threshold * 1.5));
      }
    }
    async function onTouchEnd() {
      if (pull >= threshold) {
        setRefreshing(true);
        try { await onRefresh(); } finally {
          setRefreshing(false);
        }
      }
      setPull(0);
      startY.current = null;
    }

    el.addEventListener('touchstart', onTouchStart, { passive: true });
    el.addEventListener('touchmove', onTouchMove, { passive: true });
    el.addEventListener('touchend', onTouchEnd);
    return () => {
      el.removeEventListener('touchstart', onTouchStart);
      el.removeEventListener('touchmove', onTouchMove);
      el.removeEventListener('touchend', onTouchEnd);
    };
  }, [pull, threshold, onRefresh]);

  const opacity = Math.min(pull / threshold, 1);
  const rotation = (pull / threshold) * 360;

  return (
    <div ref={ref} className="relative">
      <div
        className="flex items-center justify-center pointer-events-none"
        style={{ height: refreshing ? threshold : pull, opacity: refreshing ? 1 : opacity, transition: refreshing ? 'height 0.2s' : 'none' }}
      >
        <RefreshCw
          className={`w-4 h-4 text-green-400 ${refreshing ? 'animate-spin' : ''}`}
          style={{ transform: refreshing ? undefined : `rotate(${rotation}deg)` }}
        />
      </div>
      {children}
    </div>
  );
}
