import { Reveal } from "./Reveal";

const steps = [
  { title: "Upload", body: "Add resumes in bulk against a job description." },
  { title: "Parse", body: "Skills and experience are pulled out of each file." },
  { title: "Score", body: "Candidates are ranked, with the reasons next to each score." },
  { title: "Schedule", body: "Pick who to meet. The calendar event and email go out for you." },
];

const candidates = [
  { name: "Candidate A", note: "Strong match on skills and experience", score: 92 },
  { name: "Candidate B", note: "Good match, missing one required skill", score: 78 },
  { name: "Candidate C", note: "Partial match", score: 54 },
];

export function AiHiring() {
  return (
    <section id="ai" className="scroll-mt-24 bg-[#1f5f7a] text-white">
      <div className="mx-auto max-w-[1240px] px-6 py-24">
        <div className="grid items-center gap-14 lg:grid-cols-2 lg:gap-20">
          <Reveal className="flex flex-col gap-6">
            <p className="font-mono text-[12px] font-semibold uppercase tracking-[0.14em] text-[#bfe3f0]">02 / Hiring</p>
            <h2 className="text-[38px] font-extrabold leading-[1.02] tracking-[-0.04em] sm:text-[56px]">
              Shortlist in minutes, not days.
            </h2>
            <p className="max-w-[500px] text-[17px] leading-relaxed text-white/90">
              Screening resumes by hand is slow and inconsistent. HRMony reads each one against the job description and shows you how well it fits and why, so you decide who to interview with the evidence in front of you.
            </p>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="overflow-hidden rounded-xl bg-white text-[#0e1a20] shadow-[0_28px_60px_-30px_rgba(0,0,0,0.5)]">
              <div className="flex items-center justify-between border-b border-[#e4e7df] px-5 py-4">
                <div>
                  <div className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#5f7079]">Job opening</div>
                  <div className="text-lg font-extrabold">Senior Frontend Engineer</div>
                </div>
                <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-[#5f7079]">Ranked by match</span>
              </div>
              {candidates.map((c) => (
                <div key={c.name} className="flex items-center gap-4 border-b border-[#eef0ea] px-5 py-4 last:border-b-0">
                  <div className="min-w-0 flex-1">
                    <div className="font-bold">{c.name}</div>
                    <div className="text-[13px] text-[#4a5b64]">{c.note}</div>
                    <div className="mt-2.5 h-1.5 rounded-full bg-[#e4e7df]" aria-hidden="true">
                      <div className="h-1.5 rounded-full bg-[#1f5f7a]" style={{ width: `${c.score}%` }} />
                    </div>
                  </div>
                  <span className="w-12 text-right text-3xl font-extrabold tracking-tight">{c.score}</span>
                </div>
              ))}
            </div>
          </Reveal>
        </div>

        <ol className="mt-20 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
            <li key={s.title} className="border-t border-white/30 pt-5">
              <div className="font-mono text-sm font-semibold text-[#bfe3f0]">0{i + 1}</div>
              <h3 className="mt-3 text-xl font-extrabold">{s.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-white/85">{s.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
