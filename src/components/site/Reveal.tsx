import { motion, useInView, useReducedMotion, animate } from "framer-motion";
import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Fades content up as it scrolls into view.
 *
 * The server renders everything visible (no `opacity:0` in the HTML), so the page reads without
 * JavaScript and paints as soon as the HTML arrives. After mount, only blocks that are still below
 * the fold are hidden (off-screen, so nobody sees it happen) and then revealed on scroll.
 */
export function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    if (reduce) return;
    const el = ref.current;
    if (el && el.getBoundingClientRect().top > window.innerHeight) setArmed(true);
  }, [reduce]);

  const hidden = armed && !inView;
  return (
    <motion.div
      ref={ref}
      className={className}
      initial={false}
      animate={hidden ? { opacity: 0, y: 28 } : { opacity: 1, y: 0 }}
      transition={hidden ? { duration: 0 } : { duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

/**
 * Counts up to `to` the first time it scrolls into view. The server renders the final number, so
 * link previews, crawlers and readers without JavaScript see the real figure, never "0".
 */
export function Counter({
  to,
  prefix = "+",
  suffix = "",
}: {
  to: number;
  prefix?: string;
  suffix?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  const [v, setV] = useState(to);
  const armed = useRef(false);

  useEffect(() => {
    if (reduce) return;
    const el = ref.current;
    // Only numbers still below the fold count up; one already on screen keeps its value.
    if (el && el.getBoundingClientRect().top > window.innerHeight) {
      armed.current = true;
      setV(0);
    }
  }, [reduce]);

  useEffect(() => {
    if (!inView || !armed.current) return;
    const c = animate(0, to, {
      duration: 2,
      ease: "easeOut",
      onUpdate: (x) => setV(Math.round(x)),
    });
    return () => c.stop();
  }, [inView, to]);

  return (
    <span ref={ref}>
      {prefix}
      {v.toLocaleString("en-US")}
      {suffix}
    </span>
  );
}
