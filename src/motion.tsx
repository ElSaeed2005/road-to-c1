import { useEffect, useRef, useState } from 'react';

export function prefersReducedMotion(): boolean {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Animate a number from its previous value to the target. Respects reduced motion. */
export function useCountUp(target: number, duration = 850): number {
    const [value, setValue] = useState<number>(() => (prefersReducedMotion() ? target : 0));
    const currentRef = useRef<number>(prefersReducedMotion() ? target : 0);

    useEffect(() => {
        if (prefersReducedMotion() || !isFinite(target)) {
            currentRef.current = target;
            setValue(target);
            return;
        }
        const from = Number.isFinite(currentRef.current) ? currentRef.current : target;
        if (Math.abs(from - target) < 0.001) {
            setValue(target);
            return;
        }
        let raf = 0;
        const start = performance.now();
        const tick = (now: number) => {
            const t = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - t, 3);
            const raw = from + (target - from) * eased;
            const lo = Math.min(from, target);
            const hi = Math.max(from, target);
            const next = Math.min(hi, Math.max(lo, raw));
            currentRef.current = next;
            setValue(next);
            if (t < 1) raf = requestAnimationFrame(tick);
            else {
                currentRef.current = target;
                setValue(target);
            }
        };
        raf = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(raf);
    }, [target, duration]);

    return value;
}

/** 0 -> value on mount, so the bar fills instead of appearing full. */
export function useFill(target: number): number {
    const [value, setValue] = useState<number>(() => (prefersReducedMotion() ? target : 0));
    useEffect(() => {
        if (prefersReducedMotion()) {
            setValue(target);
            return;
        }
        const id = requestAnimationFrame(() => setValue(target));
        return () => cancelAnimationFrame(id);
    }, [target]);
    return value;
}
