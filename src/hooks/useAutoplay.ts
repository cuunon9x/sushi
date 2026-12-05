import { useEffect, useRef } from 'react';

/**
 * Autoplay: advance to the next world after 5s.
 * Uses a single setTimeout (never setInterval) so the timer resets on
 * every world change, manual navigation, and whenever the scene
 * becomes ineligible. The parent passes `enabled` false while viewing a
 * detail, while a panel or the cart is open, while the tab is hidden,
 * and under prefers-reduced-motion; `resetKey` changes whenever the
 * timer must restart (e.g. tab becomes visible again).
 */
export function useAutoplay(opts: {
  enabled: boolean;
  resetKey: unknown;
  onTick: () => void;
}) {
  const { enabled, resetKey, onTick } = opts;
  const tickRef = useRef(onTick);
  tickRef.current = onTick;

  useEffect(() => {
    if (!enabled) return;
    const t = setTimeout(() => tickRef.current(), 5000);
    return () => clearTimeout(t);
    // resetKey is intentionally part of the deps: changing it restarts the 5s.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, resetKey]);
}
