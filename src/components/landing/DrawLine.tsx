"use client";

import { motion } from "framer-motion";

interface DrawLineProps {
  className?: string;
  delay?: number;
}

// Hairline that draws left to right when it scrolls into view.
export function DrawLine({ className = "bg-[#d9dcd4]", delay = 0 }: DrawLineProps) {
  return (
    <motion.div
      aria-hidden="true"
      className={`h-px w-full origin-left ${className}`}
      initial={{ scaleX: 0 }}
      whileInView={{ scaleX: 1 }}
      viewport={{ once: true, margin: "-20px" }}
      transition={{ duration: 0.9, delay, ease: [0.22, 1, 0.36, 1] }}
    />
  );
}
