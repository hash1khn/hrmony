import { Sparkles } from "lucide-react";

const stats = [
  { label: "Present", value: "[00]" },
  { label: "On leave", value: "[00]" },
  { label: "Late", value: "[00]" },
];

export function ProductMock() {
  return (
    <div className="relative">
      <div className="flex flex-col gap-5 rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_30px_60px_-30px_rgba(16,34,43,0.28)]">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="text-[13px] font-semibold text-slate-500">Today</div>
            <div className="text-xl font-extrabold tracking-tight">Attendance overview</div>
          </div>
          <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">Live</span>
        </div>

        <div className="flex flex-wrap gap-3">
          {stats.map((s) => (
            <div key={s.label} className="min-w-[100px] flex-1 rounded-2xl bg-slate-100 p-3.5">
              <div className="text-xs font-semibold text-slate-500">{s.label}</div>
              <div className="text-[28px] font-extrabold">{s.value}</div>
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-2.5">
          <div className="flex items-center gap-3 rounded-2xl border border-slate-200 p-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#cfe0e7] font-extrabold text-[#2f5568]">AK</span>
            <div className="min-w-0 flex-1">
              <div className="text-[15px] font-bold">Leave request</div>
              <div className="text-[13px] text-slate-500">Annual leave, 3 days</div>
            </div>
            <span className="rounded-lg bg-[#3f6a7e] px-3 py-1.5 text-[13px] font-bold text-white">Approve</span>
          </div>
          <div className="flex items-center gap-3 rounded-2xl border border-slate-200 p-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-100 font-extrabold text-amber-900">SR</span>
            <div className="min-w-0 flex-1">
              <div className="text-[15px] font-bold">Shift swap</div>
              <div className="text-[13px] text-slate-500">Morning to evening, Friday</div>
            </div>
            <span className="rounded-lg bg-amber-100 px-3 py-1.5 text-[13px] font-bold text-amber-900">Pending</span>
          </div>
        </div>
      </div>

      <div className="absolute -bottom-6 left-3 flex items-center gap-3 rounded-2xl bg-slate-900 px-4 py-3 text-white shadow-xl sm:-left-4">
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-amber-400 text-slate-900">
          <Sparkles className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <div className="text-[13px] font-bold">Resume match</div>
          <div className="text-xs text-slate-300">Candidate scored and ranked</div>
        </div>
      </div>
    </div>
  );
}
