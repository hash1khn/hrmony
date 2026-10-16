"use client";

import { motion, useReducedMotion, useScroll, useSpring } from "framer-motion";

// Thin page-progress line at the very top of the viewport.
export function ScrollProgress() {
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 28, restDelta: 0.001 });
  if (reduce) return null;
  return (
    <motion.div
      aria-hidden="true"
      className="fixed inset-x-0 top-0 z-50 h-[3px] origin-left bg-[#e2552d]"
      style={{ scaleX }}
    />
  );
}
