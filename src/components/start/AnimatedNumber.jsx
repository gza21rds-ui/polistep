import React, { useEffect, useRef, useState } from 'react';

/**
 * 数値変更時に滑らかにカウントアップ／カウントダウンする軽量アニメーションコンポーネント
 */
export default function AnimatedNumber({ value, duration = 420, formatter = (v) => v.toLocaleString() }) {
  const target = Number.isFinite(Number(value)) ? Number(value) : 0;
  const [display, setDisplay] = useState(target);
  const prevRef = useRef(target);

  useEffect(() => {
    const startVal = prevRef.current;
    if (startVal === target) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      prevRef.current = target;
      setDisplay(target);
      return;
    }

    let frameId;
    const startTime = performance.now();

    const step = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      // easeOutCubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(startVal + (target - startVal) * eased);
      setDisplay(current);
      if (progress < 1) {
        frameId = requestAnimationFrame(step);
      } else {
        prevRef.current = target;
      }
    };

    frameId = requestAnimationFrame(step);
    return () => {
      if (frameId) cancelAnimationFrame(frameId);
      prevRef.current = target;
    };
  }, [target, duration]);

  return <>{formatter(display)}</>;
}
