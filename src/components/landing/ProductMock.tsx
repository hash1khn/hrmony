"use client";

import { motion } from "framer-motion";

const rows = [
  { name: "Ayesha Khan", dept: "Finance", shift: "09:00 - 17:00", in: "08:52", status: "On time", tone: "text-emerald-700", dot: "bg-emerald-600" },
  { name: "Bilal Ahmed", dept: "Engineering", shift: "10:00 - 18:00", in: "10:21", status: "Late", tone: "text-amber-700", dot: "bg-amber-500" },
  { name: "Sana Malik", dept: "Support", shift: "14:00 - 22:00", in: "-", status: "On leave", tone: "text-sky-800", dot: "bg-sky-600" },
  { name: "Omar Raza", dept: "Engineering", shift: "10:00 - 18:00", in: "09:58", status: "On time", tone: "text-emerald-700", dot: "bg-emerald-600" },
  { name: "Hira Siddiqui", dept: "People", shift: "09:00 - 17:00", in: "08:47", status: "On time", tone: "text-emerald-700", dot: "bg-emerald-600" },
  { name: "Daniyal Shah", dept: "Sales", shift: "09:00 - 17:00", in: "-", status: "Absent", tone: "text-red-700", dot: "bg-red-600" },
];

// Decorative preview of the attendance screen. Names and times are sample data.
export function ProductMock({ limit = rows.length, className = "" }: { limit?: number; className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`overflow-hidden rounded-xl border border-[#cfd3ca] bg-white shadow-[0_28px_60px_-30px_rgba(14,26,32,0.35)] ${className}`}
    >
      <div className="flex items-center justify-between border-b border-[#e4e7df] px-5 py-4">
        <div>
          <div className="font-mono text-[12px] font-semibold uppercase tracking-[0.12em] text-[#5f7079]">Attendance</div>
          <div className="text-lg font-extrabold text-[#0e1a20]">Today, all departments</div>
        </div>
        <div className="flex gap-2 text-xs font-bold">
          <span className="rounded-md bg-[#0e1a20] px-3 py-1.5 text-white">Daily</span>
          <span className="rounded-md bg-[#eef0ea] px-3 py-1.5 text-[#2c3d46]">Monthly</span>
        </div>
      </div>

      <div className="grid grid-cols-[1.6fr_1fr_0.8fr_0.9fr] gap-3 border-b border-[#e4e7df] bg-[#f8f9f6] px-5 py-2.5 font-mono text-[12px] font-semibold uppercase tracking-[0.1em] text-[#5f7079] max-sm:grid-cols-[1.6fr_0.9fr]">
        <span>Employee</span>
        <span className="max-sm:hidden">Shift</span>
        <span className="max-sm:hidden">Check-in</span>
        <span>Status</span>
      </div>

      {rows.slice(0, limit).map((r, i) => (
        <motion.div
          key={r.name}
          initial={{ opacity: 0, x: -14 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.45, delay: 0.25 + i * 0.12, ease: [0.22, 1, 0.36, 1] }}
          className="grid grid-cols-[1.6fr_1fr_0.8fr_0.9fr] items-center gap-3 border-b border-[#eef0ea] px-5 py-3.5 text-sm max-sm:grid-cols-[1.6fr_0.9fr]"
        >
          <div className="min-w-0">
            <div className="truncate font-bold text-[#0e1a20]">{r.name}</div>
            <div className="text-xs text-[#5f7079]">{r.dept}</div>
          </div>
          <span className="font-mono text-[13px] text-[#2c3d46] max-sm:hidden">{r.shift}</span>
          <span className="font-mono text-[13px] text-[#2c3d46] max-sm:hidden">{r.in}</span>
          <span className={`flex items-center gap-2 text-[13px] font-bold ${r.tone}`}>
            <span className={`h-2 w-2 rounded-full ${r.dot}`} />
            {r.status}
          </span>
        </motion.div>
      ))}
    </div>
  );
}
