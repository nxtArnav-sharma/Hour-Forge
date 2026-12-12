import { useEffect, useRef } from 'react';
import { animate, cubicBezier, useInView, useReducedMotion } from 'framer-motion';

// React Bits CountUp, adapted to the existing Motion runtime and integer counters.
export function CountUp({ to }: { to: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const visible = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  useEffect(() => {
    const node = ref.current;
    if (!node || !visible || reduce || !to) return;
    const controls = animate(0, to, {
      duration: 0.42, ease: cubicBezier(0.33, 1, 0.68, 1),
      onUpdate: value => { node.textContent = Math.round(value).toLocaleString(); }
    });
    return () => controls.stop();
  }, [visible, reduce, to]);
  return <span aria-label={String(to)} ref={ref}>{to.toLocaleString()}</span>;
}
