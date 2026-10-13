import { CalendarDays, Check } from "lucide-react";
import { Reveal } from "./Reveal";

const candidates = [
  { score: 92, name: "Candidate A", note: "Strong match on skills and experience", chip: "bg-amber-400 text-slate-900" },
  { score: 78, name: "Candidate B", note: "Good match, missing one required skill", chip: "bg-[#7fa7b9] text-slate-900" },
  { score: 54, name: "Candidate C", note: "Partial match", chip: "bg-[#4f6d7b] text-white" },
];

const points = [
  "Parse resumes in bulk and rank candidates per role",
  "Clear reasons behind every score, not a black box",
  "Automated interview scheduling with Google Calendar and email",
];

export function AiHiring() {
  return (
    <section id="ai" className="mx-auto flex max-w-[1200px] scroll-mt-16 flex-wrap items-center gap-16 px-6 py-24">
      <Reveal className="min-w-0 flex-[1_1_420px]">
        <div className="flex flex-col gap-[18px] rounded-[28px] bg-[#10222b] p-8 text-white">
          <div className="flex items-center justify-between gap-3">
            <div className="text-lg font-extrabold">Senior Frontend Engineer</div>
            <span className="rounded-full bg-[#1f3a47] px-3 py-1 text-xs font-bold text-slate-300">[00] applicants</span>
          </div>
          <div className="flex flex-col gap-3">
            {candidates.map((c) => (
              <div key={c.name} className="flex items-center gap-3.5 rounded-2xl bg-[#183240] p-4">
                <span className={`flex h-11 w-11 items-center justify-center rounded-full font-extrabold ${c.chip}`}>{c.score}</span>
                <div className="min-w-0 flex-1">
                  <div className="font-bold">{c.name}</div>
                  <div className="text-[13px] text-slate-400">{c.note}</div>
                </div>
              </div>
            ))}
          </div>
          <div className="flex items-center gap-2.5 rounded-2xl border border-dashed border-[#4f6d7b] px-4 py-3.5 text-sm text-slate-300">
            <CalendarDays className="h-5 w-5 shrink-0" aria-hidden="true" />
            Interview invites go out automatically with calendar events
          </div>
        </div>
      </Reveal>
      <Reveal delay={0.1} className="flex min-w-0 flex-[1_1_420px] flex-col gap-5">
        <span className="text-[13px] font-extrabold tracking-[0.08em] text-[#3f6a7e]">AI HIRING</span>
        <h2 className="text-[34px] font-extrabold leading-[1.1] tracking-[-0.03em] sm:text-[42px]">
          Spend your time on people, not piles of resumes.
        </h2>
        <p className="text-[17px] leading-relaxed text-slate-600">
          Upload resumes and HRMony reads them against the job description, scores each candidate and explains the match, so shortlisting takes minutes.
        </p>
        <ul className="flex flex-col gap-3.5">
          {points.map((p) => (
            <li key={p} className="flex items-start gap-3 text-base font-semibold">
              <Check className="mt-0.5 h-[22px] w-[22px] shrink-0 text-[#3f6a7e]" strokeWidth={2.6} aria-hidden="true" />
              {p}
            </li>
          ))}
        </ul>
      </Reveal>
    </section>
  );
}
