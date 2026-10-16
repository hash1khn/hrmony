"use client";

import { motion } from "framer-motion";
import { CountUp } from "./CountUp";

const candidates = [
  { name: "Candidate A", note: "Strong match on skills and experience", score: 92 },
  { name: "Candidate B", note: "Good match, missing one required skill", score: 78 },
  { name: "Candidate C", note: "Partial match", score: 54 },
];

// Ranked candidates: rows slide in, bars fill and scores count up on scroll.
export function CandidateList() {
  return (
    <>
      {candidates.map((c, i) => (
        <motion.div
          key={c.name}
          className="flex items-center gap-4 border-b border-[#eef0ea] px-5 py-4 last:border-b-0"
          initial={{ opacity: 0, x: -16 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.5, delay: i * 0.15, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="min-w-0 flex-1">
            <div className="font-bold">{c.name}</div>
            <div className="text-[13px] text-[#4a5b64]">{c.note}</div>
            <div className="mt-2.5 h-1.5 rounded-full bg-[#e4e7df]" aria-hidden="true">
              <motion.div
                className="h-1.5 w-full origin-left rounded-full bg-[#1f5f7a]"
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: c.score / 100 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 1.1, delay: 0.2 + i * 0.15, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>
          </div>
          <CountUp value={c.score} duration={1.1} className="w-12 text-right text-3xl font-extrabold tracking-tight" />
        </motion.div>
      ))}
    </>
  );
}
